/* ── ASISTENCIA PRO · PARTE 2: LAS NOVEDADES (15 dic 2026) ─────────────────────────────────────
   Permisos, vacaciones, horas extra, trabajos por compensar y cambios de horario. En SALAR cada
   uno tiene su pantalla, sus etiquetas y su forma de aprobar; aquí siguen la mejora que el propio
   informe propone (Fase 3): UN SOLO MODELO DE SOLICITUD con los mismos estados para todos los
   tipos —Pendiente, Aprobado, Rechazado, Anulado— y una sola bandeja de aprobación.

   Una solicitud aprobada JUSTIFICA en el procesamiento: un permiso o una vacación borran la falta,
   el atraso o el abandono que cubren; una HE aprobada llena la columna «HE aprobada»; un cambio de
   horario reemplaza la programación de esa fecha. */

import { diaSemana, fechasEntre, hmsASeg, sumarDias } from './motor'

export const TIPOS = {
  permiso: { label: 'Permiso', plural: 'Permisos', ruta: '/asistencia-pro/permisos', tono: 'azul' },
  vacacion: { label: 'Vacación', plural: 'Vacaciones', ruta: '/asistencia-pro/vacaciones', tono: 'verde' },
  he: { label: 'Horas extra', plural: 'Horas extra', ruta: '/asistencia-pro/horas-extra', tono: 'violeta' },
  compensacion: { label: 'Trabajo por compensar', plural: 'Trabajos por compensar', ruta: '/asistencia-pro/compensaciones', tono: 'ambar' },
  cambio: { label: 'Cambio de horario', plural: 'Cambios de horario', ruta: '/asistencia-pro/cambios', tono: 'gris' },
}

export const ESTADOS_SOLICITUD = {
  programada: { label: 'Programada', tono: 'gris' },
  pendiente: { label: 'Pendiente', tono: 'ambar' },
  aprobado: { label: 'Aprobado', tono: 'verde' },
  rechazado: { label: 'Rechazado', tono: 'rojo' },
  anulado: { label: 'Anulado', tono: 'gris' },
  vencida: { label: 'Vencida', tono: 'gris' },
}

/* LOS MOTIVOS DE PERMISO, agrupados como en SALAR (AJUSTE DE ASISTENCIA, BENEFICIO, LICENCIA,
   TOLERANCIA). Cada uno dice si pide adjunto y si es con goce de haber: sin goce, el día no se
   justifica y se descuenta como falta con licencia. */
const M = (id, grupo, nombre, codigo, adjunto, goce, extra = {}) => ({ id, grupo, nombre, codigo, adjunto, goce, estado: 'activo', ...extra })
export const MOTIVOS_FABRICA = [
  M('m-olvido', 'Ajuste de asistencia', 'Olvido de marcación', '23', false, true),
  M('m-biometrico', 'Ajuste de asistencia', 'Desperfecto del biométrico', '24', false, true),
  M('m-fuera', 'Ajuste de asistencia', 'Trabajo asignado fuera de la oficina', '15', false, true),
  M('m-bloqueo', 'Ajuste de asistencia', 'Bloqueos o paros', '21', false, true),
  M('m-tramite', 'Ajuste de asistencia', 'Trámites solicitados por la empresa', '25', false, true),
  M('m-cumple', 'Beneficio', 'Día de cumpleaños (1 día libre)', '30', false, true, { maxDias: 1 }),
  M('m-matrimonio', 'Beneficio', 'Matrimonio (3 días)', '31', true, true, { maxDias: 3 }),
  M('m-nacimiento', 'Beneficio', 'Nacimiento de hijo (3 días)', '32', true, true, { maxDias: 3 }),
  M('m-baja', 'Licencia', 'Baja médica (CNS)', '10', true, true),
  M('m-maternidad', 'Licencia', 'Maternidad', '11', true, true),
  M('m-duelo', 'Licencia', 'Duelo (3 días)', '12', true, true, { maxDias: 3 }),
  M('m-hijo', 'Licencia', 'Enfermedad grave de hijo menor de 12 años', '07', true, true),
  M('m-singoce', 'Licencia', 'Sin goce de haber', '40', false, false),
  M('m-examen', 'Tolerancia', 'Exámenes universitarios', '50', true, true),
  M('m-cns', 'Tolerancia', 'Consulta en la CNS', '51', true, true),
  M('m-compensa', 'Compensación', 'Compensación de horas', 'CMP', false, true, { compensa: true }),
]
export const nombreMotivo = m => (m ? `${m.grupo} · ${m.nombre}` : '—')

export const PARAMETROS_SOLICITUDES = {
  aprobacion: 'superior', // superior · administrador
  recordatorioDias: 3,
  permitirMedioDia: true,
  permitirPorHora: true,
  diasPrevios: 30,
  vencimientoProgramacion: 30,
  multiplicadorHE: 2,
  coefCompensacion: { regular: 1, domingo: 1, feriado: 1 },
  bloquearConHePendientes: true,
  movimientosDespuesDeProcesar: true,
}

// ── Vacaciones: días por antigüedad (Ley General del Trabajo, art. 44 y DS 17288) ─────────────
export const diasPorAntiguedad = anios => (anios >= 10 ? 30 : anios >= 5 ? 20 : anios >= 1 ? 15 : 0)

/* Las gestiones de un colaborador: cada año cumplido desde su ingreso le da sus días. Se cuentan
   las dos últimas (las anteriores prescriben) y la que corre, en duodécimas. */
export function gestionesDe(ingreso, hoy) {
  if (!ingreso) return []
  const out = []
  let n = 1
  for (;;) {
    const desde = sumarAnios(ingreso, n - 1), hasta = sumarAnios(ingreso, n)
    if (desde > hoy) break
    const completa = hasta <= hoy
    const dias = diasPorAntiguedad(n)
    const meses = completa ? 12 : mesesEntre(desde, hoy)
    out.push({ n, desde, hasta: sumarDias(hasta, -1), completa, dias: completa ? dias : Math.floor((diasPorAntiguedad(Math.max(n, 1)) * meses) / 12 * 2) / 2 })
    n++
    if (n > 60) break
  }
  return out.slice(-3)
}
const sumarAnios = (iso, n) => `${+iso.slice(0, 4) + n}${iso.slice(4)}`
const mesesEntre = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) - (+b.slice(8, 10) < +a.slice(8, 10) ? 1 : 0)

/* Días hábiles de una vacación: sin domingos ni feriados; sábado cuenta si el horario lo trabaja. */
export function diasHabiles(desde, hasta, { feriadoDe, trabajaSabado = true, medioDia = false }) {
  if (!desde || !hasta || hasta < desde) return 0
  if (medioDia) return 0.5
  return fechasEntre(desde, hasta).filter(d => { const w = diaSemana(d); return w !== 7 && (w !== 6 || trabajaSabado) && !feriadoDe(d) }).length
}

/* Horas de una solicitud por hora (permiso, compensación). */
export const minutosEntre = (ini, fin) => { if (!ini || !fin) return 0; const a = hmsASeg(ini), b = hmsASeg(fin); return Math.round(((b - a + 86400) % 86400) / 60) }

/* ¿Cubre esta solicitud la fecha `iso`? */
export const cubre = (s, iso) => s.desde <= iso && (s.hasta || s.desde) >= iso

// ── Las solicitudes de la demo ────────────────────────────────────────────────────────────────
function semilla(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }

/* Se arman con la gente del directorio: unas cuantas de cada tipo, de octubre a diciembre, en todos
   los estados, y en diciembre algunas pendientes para que la bandeja tenga trabajo. Hay dos HE
   pendientes en noviembre: muestran que con HE por aprobar no se puede procesar el período. */
export function solicitudesDemo(personas, hoy, jefe = 'Juan Pérez Gómez') {
  const out = []
  const ps = [...personas].sort((a, b) => semilla(String(a.id)) - semilla(String(b.id)))
  const p = i => ps[i % ps.length]
  let k = 0
  const hist = (estado, creada, por, extra = {}) => {
    const h = [{ texto: 'Pidió', por, cuando: `${creada}T09:12:00` }]
    if (estado === 'aprobado') h.push({ texto: 'Aprobó', por: jefe, cuando: `${sumarDias(creada, 1)}T10:30:00` })
    if (estado === 'rechazado') h.push({ texto: 'Rechazó', por: jefe, cuando: `${sumarDias(creada, 1)}T10:30:00`, motivo: extra.motivoRechazo || 'No corresponde.' })
    if (estado === 'anulado') h.push({ texto: 'Anuló', por, cuando: `${sumarDias(creada, 2)}T08:00:00`, motivo: 'Ya no lo necesita.' })
    return h
  }
  const add = (tipo, persona, estado, campos, creada) => {
    if (!persona || campos.desde > hoy && tipo === 'he') return
    const c = creada || sumarDias(campos.desde, -3)
    out.push({ id: `s-demo-${++k}`, tipo, colabId: persona.id, estado, creada: `${c}T09:12:00`, solicitante: persona.name, historial: hist(estado, c, persona.name, campos), ...campos })
  }
  // Permisos
  add('permiso', p(0), 'aprobado', { desde: '2026-10-08', hasta: '2026-10-09', porHora: false, motivoId: 'm-baja', adjunto: 'certificado-cns.pdf', obs: 'Gripe fuerte.' })
  add('permiso', p(1), 'aprobado', { desde: '2026-10-15', hasta: '2026-10-15', porHora: true, horaIni: '08:00', horaFin: '10:00', motivoId: 'm-cns', adjunto: 'boleta-cns.pdf', obs: 'Control en la Caja.' })
  add('permiso', p(2), 'aprobado', { desde: '2026-10-21', hasta: '2026-10-21', porHora: false, motivoId: 'm-cumple', obs: '' })
  add('permiso', p(3), 'rechazado', { desde: '2026-10-27', hasta: '2026-10-27', porHora: false, motivoId: 'm-tramite', obs: 'Trámite bancario.', motivoRechazo: 'No es un trámite de la empresa: pídelo como permiso sin goce.' })
  add('permiso', p(4), 'aprobado', { desde: '2026-11-05', hasta: '2026-11-05', porHora: false, motivoId: 'm-olvido', obs: 'Olvidé marcar la salida, estuve hasta las 17:40.' })
  add('permiso', p(5), 'aprobado', { desde: '2026-11-12', hasta: '2026-11-14', porHora: false, motivoId: 'm-duelo', adjunto: 'certificado.pdf', obs: '' })
  add('permiso', p(6), 'anulado', { desde: '2026-11-19', hasta: '2026-11-19', porHora: true, horaIni: '15:00', horaFin: '17:30', motivoId: 'm-examen', adjunto: 'rol-examenes.pdf', obs: '' })
  add('permiso', p(7), 'aprobado', { desde: '2026-11-24', hasta: '2026-11-24', porHora: false, motivoId: 'm-singoce', obs: 'Viaje familiar.' })
  add('permiso', p(8), 'pendiente', { desde: sumarDias(hoy, 2), hasta: sumarDias(hoy, 2), porHora: true, horaIni: '08:00', horaFin: '11:00', motivoId: 'm-cns', adjunto: 'orden-cns.pdf', obs: 'Estudios de laboratorio.' }, sumarDias(hoy, -1))
  add('permiso', p(9), 'pendiente', { desde: sumarDias(hoy, -5), hasta: sumarDias(hoy, -5), porHora: false, motivoId: 'm-olvido', obs: 'No marqué la entrada, llegué 07:55.' }, sumarDias(hoy, -4))
  add('permiso', p(10), 'pendiente', { desde: sumarDias(hoy, 6), hasta: sumarDias(hoy, 8), porHora: false, motivoId: 'm-matrimonio', adjunto: 'certificado-matrimonio.pdf', obs: '' }, sumarDias(hoy, -2))
  // Vacaciones
  add('vacacion', p(11), 'aprobado', { desde: '2026-10-19', hasta: '2026-10-23', medioDia: false, dias: 5, obs: '' })
  add('vacacion', p(12), 'aprobado', { desde: '2026-11-09', hasta: '2026-11-13', medioDia: false, dias: 5, obs: 'Viaje a Samaipata.' })
  add('vacacion', p(13), 'aprobado', { desde: '2026-12-01', hasta: '2026-12-01', medioDia: true, dias: 0.5, obs: 'Medio día por la mañana.' })
  add('vacacion', p(14), 'pendiente', { desde: '2026-12-21', hasta: '2026-12-31', medioDia: false, dias: 9, obs: 'Fiestas de fin de año.' }, sumarDias(hoy, -6))
  add('vacacion', p(15), 'pendiente', { desde: '2027-01-11', hasta: '2027-01-15', medioDia: false, dias: 5, obs: '' }, sumarDias(hoy, -1))
  add('vacacion', p(16), 'programada', { desde: '2027-02-08', hasta: '2027-02-19', medioDia: false, dias: 10, obs: 'Plan anual.', vence: sumarDias(hoy, 18) }, sumarDias(hoy, -12))
  add('vacacion', p(17), 'programada', { desde: '2027-03-01', hasta: '2027-03-05', medioDia: false, dias: 5, obs: 'Plan anual.', vence: sumarDias(hoy, 25) }, sumarDias(hoy, -5))
  // Horas extra (con respaldo de marcaciones: la fecha la elige el ejemplo, las horas las sugiere el motor)
  add('he', p(18), 'aprobado', { desde: '2026-10-13', hasta: '2026-10-13', minutos: 180, sugeridos: 0, obs: 'Cierre de inventario.' })
  add('he', p(19), 'aprobado', { desde: '2026-11-03', hasta: '2026-11-03', minutos: 120, sugeridos: 0, obs: 'Auditoría externa.' })
  add('he', p(20), 'rechazado', { desde: '2026-11-17', hasta: '2026-11-17', minutos: 90, sugeridos: 0, obs: '', motivoRechazo: 'No estaba autorizado con anticipación.' })
  add('he', p(21), 'pendiente', { desde: '2026-11-20', hasta: '2026-11-20', minutos: 120, sugeridos: 0, obs: 'Entrega de pedidos de fin de mes.' }, '2026-11-23')
  add('he', p(22), 'pendiente', { desde: '2026-11-27', hasta: '2026-11-27', minutos: 60, sugeridos: 0, obs: 'Reunión con proveedores.' }, '2026-11-30')
  add('he', p(23), 'pendiente', { desde: sumarDias(hoy, -3), hasta: sumarDias(hoy, -3), minutos: 90, sugeridos: 0, obs: 'Campaña navideña.' }, sumarDias(hoy, -2))
  // Trabajos por compensar
  add('compensacion', p(24), 'aprobado', { desde: '2026-10-11', hasta: '2026-10-11', horaIni: '09:00', horaFin: '13:00', minutos: 240, obs: 'Domingo de inventario.' })
  add('compensacion', p(25), 'aprobado', { desde: '2026-11-08', hasta: '2026-11-08', horaIni: '08:00', horaFin: '14:00', minutos: 360, obs: 'Feria de salud.' })
  add('compensacion', p(26), 'pendiente', { desde: sumarDias(hoy, -2), hasta: sumarDias(hoy, -2), horaIni: '18:00', horaFin: '21:00', minutos: 180, obs: 'Armado de vitrinas.' }, sumarDias(hoy, -1))
  add('permiso', p(24), 'aprobado', { desde: '2026-11-16', hasta: '2026-11-16', porHora: true, horaIni: '08:00', horaFin: '10:00', motivoId: 'm-compensa', obs: 'Uso horas del inventario.' })
  // Cambios de horario
  add('cambio', p(27), 'aprobado', { desde: '2026-10-24', hasta: '2026-10-24', horarioId: 'h-com40', obs: 'Cubre a una compañera en caja.' })
  add('cambio', p(28), 'pendiente', { desde: sumarDias(hoy, 3), hasta: sumarDias(hoy, 3), horarioId: 'h-com40', obs: 'Capacitación por la tarde.' }, sumarDias(hoy, -1))
  return out
}

/* ── ASISTENCIA PRO · PARTE 2: LAS NOVEDADES (15 dic 2026) ─────────────────────────────────────
   Permisos, vacaciones, horas extra, trabajos por compensar y cambios de horario. En SALAR cada
   uno tiene su pantalla, sus etiquetas y su forma de aprobar; aquí siguen la mejora que el propio
   informe propone (Fase 3): UN SOLO MODELO DE SOLICITUD con los mismos estados para todos los
   tipos —Pendiente, Aprobado, Rechazado, Anulado— y una sola bandeja de aprobación.

   Una solicitud aprobada JUSTIFICA en el procesamiento: un permiso o una vacación borran la falta,
   el atraso o el abandono que cubren; una HE aprobada llena la columna «HE aprobada»; un cambio de
   horario reemplaza la programación de esa fecha. */

import { diaSemana, fechasEntre, hmsASeg, sumarDias } from './motor.js'

export const TIPOS = {
  permiso: { label: 'Permiso', plural: 'Permisos', ruta: '/asistencia-pro/permisos', tono: 'azul' },
  vacacion: { label: 'Vacación', plural: 'Vacaciones', ruta: '/asistencia-pro/vacaciones', tono: 'verde' },
  he: { label: 'Horas extra', plural: 'Horas extra', ruta: '/asistencia-pro/horas-extra', tono: 'violeta' },
  compensacion: { label: 'Trabajo por compensar', plural: 'Trabajos por compensar', ruta: '/asistencia-pro/compensaciones', tono: 'ambar' },
  cambio: { label: 'Cambio de horario', plural: 'Cambios de horario', ruta: '/asistencia-pro/cambios', tono: 'gris' },
}

export const ESTADOS_SOLICITUD = {
  programada: { label: 'Programada', tono: 'gris' },
  propuesta: { label: 'Espera al colaborador', tono: 'violeta' }, // horas extra que propone el jefe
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
  aprobacion: 'superior', // la regla de antes, para todas (se lee si un tipo no tiene la suya)
  // Quién aprueba cada tipo: superior (su jefe) · administrador (RR.HH.) · ambos (su jefe y después RR.HH.)
  aprobacionPor: { permiso: 'superior', vacacion: 'superior', he: 'superior', compensacion: 'superior', cambio: 'superior' },
  recordatorioDias: 3,
  permitirMedioDia: true,
  permitirPorHora: true,
  porHoraEnHorario: true, // un permiso por horas cae dentro de su horario
  porHoraMargen: 2, // minutos a cada lado
  restringirPlazo: false, // como en SALAR: apagado, se pide hasta que se cierre el período
  permisoAntes: 0, // con cuántos días de anticipación se pide un permiso (0 = el mismo día)
  permisoDespues: 7, // hasta cuántos días después de la fecha se puede pedir
  vencimientoProgramacion: 30,
  coefCompensacion: { regular: 1, domingo: 1, feriado: 1 },
  // Fecha límite del período: hasta cuántos días después de que termina se pide y se aprueba (apagado = hasta el cierre)
  limitePedir: false, limitePedirDias: 3, limiteAprobar: false, limiteAprobarDias: 5,
  papeletaTitulo: 'Solicitud de permiso', papeletaFirma: 'Líder inmediato',
  bloquearConHePendientes: true,
  movimientosDespuesDeProcesar: true,
}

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

/* Para una vacación de ejemplo: alguien que ya cumplió el año en esa fecha y no tiene otra ausencia de
   ejemplo pegada. Sin nadie así, null y no se crea. */
function conDerecho(ps, i, desde, ya) {
  const cerca = (a, b) => Math.abs(new Date(a) - new Date(b)) < 60 * 86400000
  const sirve = x => x.ingreso && `${+x.ingreso.slice(0, 4) + 1}${x.ingreso.slice(4)}` <= desde && !ya.some(s => s.colabId === x.id && (s.tipo === 'vacacion' || cerca(s.desde, desde)))
  return ps.map((_, k) => ps[(i + k) % ps.length]).find(sirve) || null
}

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
  add('vacacion', conDerecho(ps, 11, '2026-10-19', out), 'aprobado', { desde: '2026-10-19', hasta: '2026-10-23', medioDia: false, dias: 5, obs: '' })
  add('vacacion', conDerecho(ps, 12, '2026-11-09', out), 'aprobado', { desde: '2026-11-09', hasta: '2026-11-13', medioDia: false, dias: 5, obs: 'Viaje a Samaipata.' })
  add('vacacion', conDerecho(ps, 13, '2026-12-01', out), 'aprobado', { desde: '2026-12-01', hasta: '2026-12-01', medioDia: true, dias: 0.5, obs: 'Medio día por la mañana.' })
  add('vacacion', conDerecho(ps, 14, '2026-12-21', out), 'pendiente', { desde: '2026-12-21', hasta: '2026-12-31', medioDia: false, dias: 9, obs: 'Fiestas de fin de año.' }, sumarDias(hoy, -6))
  add('vacacion', conDerecho(ps, 15, '2027-01-11', out), 'pendiente', { desde: '2027-01-11', hasta: '2027-01-15', medioDia: false, dias: 5, obs: '' }, sumarDias(hoy, -1))
  add('vacacion', conDerecho(ps, 16, '2027-02-08', out), 'programada', { desde: '2027-02-08', hasta: '2027-02-19', medioDia: false, dias: 10, obs: 'Plan anual.', vence: sumarDias(hoy, 18) }, sumarDias(hoy, -12))
  add('vacacion', conDerecho(ps, 17, '2027-03-01', out), 'programada', { desde: '2027-03-01', hasta: '2027-03-05', medioDia: false, dias: 5, obs: 'Plan anual.', vence: sumarDias(hoy, 25) }, sumarDias(hoy, -5))
  // Horas extra (con respaldo de marcaciones: la fecha la elige el ejemplo, las horas las sugiere el motor)
  add('he', p(18), 'aprobado', { desde: '2026-10-13', hasta: '2026-10-13', minutos: 180, sugeridos: 0, obs: 'Cierre de inventario.', asume: { partes: [{ clienteId: 'cli-2', cliente: 'Clínica Los Álamos', pct: 60 }] } })
  add('he', p(19), 'aprobado', { desde: '2026-11-03', hasta: '2026-11-03', minutos: 120, sugeridos: 0, obs: 'Auditoría externa.', asume: { partes: [{ clienteId: 'cli-1', cliente: 'Supermercados Andinos', pct: 100 }] } })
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
  // Horas extra que asume un cliente (al final, para no mover los ids de las de arriba)
  add('he', p(44), 'aprobado', { desde: '2026-11-10', hasta: '2026-11-10', minutos: 180, sugeridos: 0, obs: 'Inventario de la clínica.', asume: { partes: [{ clienteId: 'cli-2', cliente: 'Clínica Los Álamos', pct: 60 }] } })
  add('he', p(45), 'aprobado', { desde: '2026-11-12', hasta: '2026-11-12', minutos: 120, sugeridos: 0, obs: 'Reposición en sala.', asume: { partes: [{ clienteId: 'cli-1', cliente: 'Supermercados Andinos', pct: 100 }] } })
  add('he', p(46), 'aprobado', { desde: '2026-11-18', hasta: '2026-11-18', minutos: 150, sugeridos: 0, obs: 'Entrega de obra.', asume: { partes: [{ clienteId: 'cli-3', cliente: 'Constructora Norte', pct: 50 }, { clienteId: 'cli-1', cliente: 'Supermercados Andinos', pct: 30 }] } })
  return out
}

/* LA HISTORIA DE LA DEMO (2025 y la primera mitad de 2026), para ver solicitudes viejas de todos los
   tipos y estados. Tienen ids propios: se suman a las guardadas sin pisarlas. */
export function solicitudesHistoricas(personas, jefe = 'Juan Pérez Gómez') {
  const out = []
  const ps = [...personas].sort((a, b) => semilla(String(a.id)) - semilla(String(b.id)))
  if (!ps.length) return out
  const p = i => ps[i % ps.length]
  let k = 0
  const add = (tipo, persona, estado, campos) => {
    if (!persona) return
    const c = sumarDias(campos.desde, -4)
    const h = [{ texto: 'Pidió', por: persona.name, cuando: `${c}T09:12:00` }]
    if (estado === 'aprobado') h.push({ texto: 'Aprobó', por: jefe, cuando: `${sumarDias(c, 1)}T10:30:00` })
    if (estado === 'rechazado') h.push({ texto: 'Rechazó', por: jefe, cuando: `${sumarDias(c, 1)}T10:30:00`, motivo: campos.motivoRechazo })
    if (estado === 'anulado') h.push({ texto: 'Anuló', por: persona.name, cuando: `${sumarDias(c, 2)}T08:00:00`, motivo: 'Ya no lo necesita.' })
    out.push({ id: `s-hist-${++k}`, tipo, colabId: persona.id, estado, creada: `${c}T09:12:00`, solicitante: persona.name, historial: h, ...campos })
  }
  add('permiso', p(30), 'aprobado', { desde: '2025-02-10', hasta: '2025-02-11', porHora: false, motivoId: 'm-baja', adjunto: 'certificado-cns.pdf', obs: 'Amigdalitis.' })
  add('permiso', p(31), 'rechazado', { desde: '2025-03-20', hasta: '2025-03-20', porHora: false, motivoId: 'm-tramite', obs: 'Trámite personal.', motivoRechazo: 'Pídelo como permiso sin goce.' })
  add('vacacion', conDerecho(ps, 32, '2025-04-21', out), 'aprobado', { desde: '2025-04-21', hasta: '2025-04-25', medioDia: false, dias: 5, obs: 'Semana Santa extendida.' })
  add('he', p(33), 'aprobado', { desde: '2025-05-15', hasta: '2025-05-15', minutos: 120, sugeridos: 0, obs: 'Inventario de medio año.' })
  add('compensacion', p(34), 'aprobado', { desde: '2025-06-08', hasta: '2025-06-08', horaIni: '09:00', horaFin: '13:00', minutos: 240, obs: 'Domingo de feria.' })
  add('permiso', p(35), 'anulado', { desde: '2025-07-03', hasta: '2025-07-03', porHora: true, horaIni: '14:00', horaFin: '16:00', motivoId: 'm-examen', obs: '' })
  add('vacacion', conDerecho(ps, 36, '2025-09-15', out), 'aprobado', { desde: '2025-09-15', hasta: '2025-09-26', medioDia: false, dias: 10, obs: 'Viaje a Uyuni.' })
  add('he', p(37), 'rechazado', { desde: '2025-10-07', hasta: '2025-10-07', minutos: 90, sugeridos: 0, obs: '', motivoRechazo: 'No estaba autorizado con anticipación.' })
  add('cambio', p(38), 'aprobado', { desde: '2025-11-12', hasta: '2025-11-12', horarioId: 'h-com40', obs: 'Cubre la caja de la tarde.' })
  add('vacacion', conDerecho(ps, 39, '2025-12-22', out), 'aprobado', { desde: '2025-12-22', hasta: '2025-12-31', medioDia: false, dias: 8, obs: 'Fiestas de fin de año.' })
  add('permiso', p(40), 'aprobado', { desde: '2026-02-05', hasta: '2026-02-05', porHora: true, horaIni: '08:00', horaFin: '10:00', motivoId: 'm-cns', adjunto: 'boleta-cns.pdf', obs: 'Control médico.' })
  add('he', p(41), 'aprobado', { desde: '2026-03-12', hasta: '2026-03-12', minutos: 180, sugeridos: 0, obs: 'Cierre de trimestre.' })
  add('vacacion', conDerecho(ps, 42, '2026-07-20', out), 'aprobado', { desde: '2026-07-20', hasta: '2026-07-24', medioDia: false, dias: 5, obs: '' })
  add('permiso', p(43), 'aprobado', { desde: '2026-08-18', hasta: '2026-08-20', porHora: false, motivoId: 'm-duelo', adjunto: 'certificado.pdf', obs: '' })
  /* LAS AUSENCIAS DE CADA MES (para Inicio › Indicadores): bajas médicas y permisos de día completo, de enero de
     2025 a diciembre de 2026. Son de colaboradores que no usan los otros ejemplos, así nada se cruza. */
  const libres = ps.slice(47), ocupado = {}
  const DIAS_BAJA = [2, 5, 3, 1, 4, 7, 2, 3], OTROS = ['m-duelo', 'm-hijo', 'm-singoce', 'm-cns', 'm-matrimonio', 'm-examen']
  for (let m = 0; libres.length && m < 24; m++) {
    const mes = `${2025 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}`
    const invierno = [4, 5, 6, 7].includes(m % 12) ? 2 : 0
    for (let i = 0; i < 6 + invierno; i++) {
      const s = semilla(`${mes}|${i}`), quien = libres[s % libres.length], baja = i < 4 + invierno
      let desde = `${mes}-${String(2 + (s >>> 5) % 20).padStart(2, '0')}`
      while (diaSemana(desde) > 5) desde = sumarDias(desde, 1)
      if (ocupado[quien.id] >= desde || (quien.ingreso || '') > desde) continue
      const motivoId = baja ? 'm-baja' : OTROS[(s >>> 9) % OTROS.length]
      const hasta = sumarDias(desde, (baja ? DIAS_BAJA[(s >>> 7) % DIAS_BAJA.length] : ['m-duelo', 'm-matrimonio'].includes(motivoId) ? 3 : 1) - 1)
      ocupado[quien.id] = hasta
      add('permiso', quien, 'aprobado', { desde, hasta, porHora: false, motivoId, adjunto: ['m-singoce'].includes(motivoId) ? undefined : 'certificado.pdf', obs: '' })
    }
  }
  return out
}

/* EL PLAZO PARA PEDIR PERMISOS (Parámetros › Solicitudes): desde qué fecha se puede pedir, contando desde hoy.
   Las licencias no necesitan anticipación (nadie avisa una enfermedad); las correcciones de marcación no tienen
   plazo: van hasta el cierre del mes (null). Apagado, nada tiene plazo. `g` = parametros.solicitudes. */
// (nacimiento y matrimonio están en «Beneficio», como en SALAR, pero son licencias)
const esLicencia = m => m?.grupo === 'Licencia' || ['m-nacimiento', 'm-matrimonio'].includes(m?.id)
const anticipacion = (motivo, g) => (esLicencia(motivo) ? 0 : Math.max(0, +g.permisoAntes || 0))
export function primerDiaPermiso(motivo, g, hoy) {
  if (!g.restringirPlazo || motivo?.grupo === 'Ajuste de asistencia') return null
  const antes = anticipacion(motivo, g)
  return antes ? sumarDias(hoy, antes) : sumarDias(hoy, -Math.max(0, +g.permisoDespues || 0))
}
const nDias = n => `${n} ${n === 1 ? 'día' : 'días'}`
export function fueraDePlazo(motivo, desde, g, hoy) {
  const primero = primerDiaPermiso(motivo, g, hoy)
  if (!primero || !desde || desde >= primero) return ''
  const antes = anticipacion(motivo, g), despues = Math.max(0, +g.permisoDespues || 0)
  return antes ? `se pide con al menos ${nDias(antes)} de anticipación` : despues ? `se pide hasta ${nDias(despues)} después de la fecha` : 'no se pide después de la fecha'
}

/* MUCHAS HORAS EXTRA: los minutos pedidos o aprobados de una persona en un período, sin contar `menosId`. */
export const minutosExtra = (solicitudes, colabId, periodo, menosId) => solicitudes.reduce((t, s) =>
  (s.tipo === 'he' && s.colabId === colabId && s.id !== menosId && ['pendiente', 'aprobado'].includes(s.estado) && s.desde >= periodo.inicio && s.desde <= periodo.fin ? t + (s.minutos || 0) : t), 0)

/* LA FECHA LÍMITE del período de un día, para pedir o para aprobar (null = sin límite). */
export function fechaLimite(periodos, iso, g, cual) {
  const [activa, n] = cual === 'aprobar' ? [g.limiteAprobar, g.limiteAprobarDias] : [g.limitePedir, g.limitePedirDias]
  const per = activa && periodos.find(p => p.inicio <= iso && p.fin >= iso)
  return per ? sumarDias(per.fin, Math.max(0, +n || 0)) : null
}

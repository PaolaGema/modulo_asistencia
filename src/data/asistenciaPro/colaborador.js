/* Lo del día del colaborador en Asistencia Pro (Mi asistencia e Inicio): sus jornadas, sus marcas y
   qué marca sigue. Separado de las pantallas para que las dos lo compartan. */
import { Hourglass } from 'lucide-react'
import { jornadasDelDia, horaDeTs, fechaDeTs } from './motor'
import { nombresTramos } from './util'

export const DIAS_CORTOS = ['', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do']
export const DIAS_LARGOS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const minDe = ts => Math.floor((((ts % 86400) + 86400) % 86400) / 60)
export const hhmm = ts => horaDeTs(ts, false)
export const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const duracion = min => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min` }
export function minDeHoy(d) { return d.getHours() * 60 + d.getMinutes() }

/* El nombre de cada tramo del día: la misma regla que el editor de horarios (util.nombresTramos). */
export const nombres = js => nombresTramos(js.map(j => minDe(j.ini)))

/* Lo de un día para la persona: sus jornadas, sus marcas y qué toca ahora. */
export function diaDe(ap, yo, iso) {
  const prog = ap.programacionDe(yo.id, iso)
  const js = jornadasDelDia(prog.horario, iso)
  const marcas = ap.marcacionesDe(yo.id, iso, iso).filter(m => fechaDeTs(m.ts) === iso).map(m => m.ts)
  const vac = ap.aprobadaEn(yo.id, iso, 'vacacion').find(v => !v.medioDia)
  const permisos = ap.aprobadaEn(yo.id, iso, 'permiso')
  /* El día remoto se trabaja y se marca como cualquiera, desde donde esté: no es un día libre. */
  const remoto = permisos.some(p => p.remoto)
  const per = permisos.find(p => !p.porHora && !p.remoto)
  const libreJust = vac ? 'Vacación' : per ? (ap.motivoPorId.get(per.motivoId)?.nombre || 'Permiso') : null
  const n = nombres(js)
  const total = js.length * 2
  const k = Math.min(marcas.length, total)
  let trabajado = 0
  for (let i = 0; i + 1 < marcas.length; i += 2) {
    // Sin el descanso intermedio, igual que el motor.
    const x = js[i / 2]?.desc
    trabajado += (marcas[i + 1] - marcas[i] - (x ? Math.min(x.seg, Math.max(0, Math.min(marcas[i + 1], x.fin) - Math.max(marcas[i], x.ini))) : 0)) / 60
  }
  return { prog, js, marcas, n, total, k, trabajado: Math.round(trabajado), libreJust, remoto, feriado: ap.feriadoDe(iso, yo.regionalId) }
}

/* La marca que sigue: { i (0 a total-1), tipo, jornada, etiqueta del botón, qué se marca }. */
export function siguienteDe(d) {
  if (!d.js.length || d.libreJust || d.k >= d.total) return null
  const i = d.k, jn = Math.floor(i / 2), tipo = i % 2 ? 'salida' : 'entrada'
  const de = d.n[jn].de
  const boton = i === 0 ? 'Marcar entrada' : i === d.total - 1 ? 'Marcar salida' : `Marcar ${tipo} ${de}`
  const que = i === 0 ? 'su entrada' : i === d.total - 1 ? 'su salida' : `su ${tipo} ${de}`
  return { i, jn, tipo, boton, que, jornada: d.js[jn] }
}


/* Cómo le fue a la persona un día: el color de su punto y su etiqueta. */
export function estadoDia(ap, yo, iso, hoy) {
  const d = diaDe(ap, yo, iso)
  if (!d.js.length) return { d, tono: null }
  if (d.libreJust) return { d, tono: d.libreJust === 'Vacación' ? 'azul' : 'violeta', etiqueta: d.libreJust }
  if (iso > hoy || (iso === hoy && d.k < d.total)) return { d, tono: 'gris' }
  if (!d.marcas.length) return { d, tono: 'rojo', etiqueta: 'Faltó' }
  if (d.marcas.length < d.total) return { d, tono: 'ambar', etiqueta: 'Falta una marca' }
  const tarde = d.js.reduce((t, j, i) => t + (j.flexible ? 0 : Math.max(0, minDe(d.marcas[i * 2]) - minDe(j.ini))), 0)
  return { d, tono: tarde > 0 ? 'ambar' : 'verde', etiqueta: tarde > 0 ? `Tarde ${duracion(tarde)}` : 'A tiempo', tarde }
}


/* Minutos entre dos horas «hh:mm» del mismo día (0 si la segunda no es posterior). */
export const minutosEntreHoras = (a, b) => { if (!a || !b) return 0; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); return Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1)) }

/* El permiso del teléfono, en Pro: cada tipo del formulario va con su motivo de Asistencia Pro (los de
   SALAR). Trámite y asunto familiar no tienen uno propio: van sin motivo, con goce, y el texto los dice. */
const MOTIVO_PRO = { medico: 'm-cns', estudio: 'm-examen', 'lic-medica': 'm-baja', maternidad: 'm-maternidad', paternidad: 'm-nacimiento', duelo: 'm-duelo', matrimonio: 'm-matrimonio', cumpleanos: 'm-cumple', compensa: 'm-compensa' }
export const motivoProDe = tipo => MOTIVO_PRO[tipo] || null
export const SUBTIPO_COMPENSA = { key: 'compensa', label: 'Compensación de horas', licencia: false, info: { Icono: Hourglass, linea: 'Usa sus horas por compensar' } }

/* EL SALDO DE VACACIONES con la forma que usan el Inicio, Zona HR y el formulario: el del registro de Pro o,
   sin Pro, el del Asistencia de siempre (`deSiempre`). */
export function saldoCel(pro, deSiempre) {
  if (!pro) return deSiempre
  if (!pro.yo) return { derecho: 0, usados: 0, pedidos: 0, saldo: 0, disponible: 0 } // sin ficha: nunca el saldo del otro módulo
  const s = pro.ap.saldoVacaciones(pro.yo.id)
  return { derecho: s.puedeUsar ? s.ganados : 0, usados: s.tomados + s.porTomar, pedidos: s.pendientes, saldo: s.enteros, disponible: Math.max(0, s.libres) }
}

/* LO QUE YA TIENE PEDIDO (vacación, permiso, trabajo remoto) con la forma de siempre, para que los calendarios
   del teléfono apaguen esos días. Una corrección de marcación no ocupa el día. */
const VIVAS = { pendiente: 'pendiente', programada: 'pendiente', aprobado: 'aprobada' }
export function solicitudesDeTiempo(pro, at) {
  if (!pro) return at.solicitudes
  if (!pro.yo) return []
  return pro.ap.solicitudes
    .filter(s => s.colabId === pro.yo.id && ['vacacion', 'permiso'].includes(s.tipo) && s.motivoId !== 'm-olvido' && VIVAS[s.estado])
    .map(s => ({
      id: s.id, personaId: at.yo.id, tipo: s.remoto ? 'remoto' : s.tipo === 'vacacion' ? 'vacaciones' : 'permiso', estado: VIVAS[s.estado], desde: s.desde, hasta: s.hasta || s.desde,
      nombre: s.tipo === 'permiso' && !s.remoto ? pro.ap.motivoPorId.get(s.motivoId)?.nombre : null, ...(s.porHora ? { horaDesde: s.horaIni, horaHasta: s.horaFin } : {}),
    }))
}

/* Lo que la persona pidió en Pro, con la forma de useMisPedidos (Mis solicitudes y la línea del Inicio). */
const CORTO_PRO = { vacacion: 'vacación', permiso: 'permiso', he: 'horas extra', compensacion: 'trabajo por compensar', cambio: 'cambio de horario' }
const fCorta = iso => `${+iso.slice(8)} ${MESES[+iso.slice(5, 7) - 1].slice(0, 3)}`
const fRango = (a, b) => (!b || a === b ? fCorta(a) : `${fCorta(a)} – ${fCorta(b)}`)
export function pedidosPro(ap, yo) {
  return ap.solicitudes.filter(s => s.colabId === yo.id && s.solicitante === yo.name).map(s => {
    const mo = s.motivoId ? ap.motivoPorId.get(s.motivoId) : null
    const corto = s.remoto ? 'trabajo remoto' : s.tipo === 'permiso' && mo ? (mo.id === 'm-olvido' ? 'corrección de marcación' : mo.nombre.toLowerCase()) : CORTO_PRO[s.tipo] || 'solicitud'
    const fechas = fRango(s.desde, s.hasta)
    const ult = s.historial?.[s.historial.length - 1]
    const horas = s.horaIni && s.horaFin ? `${s.horaIni} – ${s.horaFin}` : null
    const detalle = s.tipo === 'vacacion' ? `${s.dias} ${s.dias === 1 ? 'día' : 'días'}` : s.tipo === 'cambio' ? (ap.horarioPorId.get(s.horarioId)?.nombre || '') : horas || (s.minutos ? duracion(s.minutos) : '')
    return {
      id: s.id, origen: 'asistencia-pro', tipo: s.remoto ? 'remoto' : s.tipo === 'permiso' && s.motivoId === 'm-olvido' ? 'correccion' : s.tipo, fecha: s.creada, corto, dias: s.tipo === 'vacacion' ? s.dias : 0, fechas,
      titulo: `${corto[0].toUpperCase()}${corto.slice(1)} ${fechas}`, detalle,
      estado: s.estado === 'pendiente' ? 'pendiente' : s.estado === 'aprobado' ? 'ok' : s.estado === 'anulado' ? 'cancelada' : 'no',
      nota: s.estado === 'rechazado' ? (s.motivoRechazo || ult?.motivo) : null, respondida: s.estado !== 'pendiente' && ult ? ult.cuando.slice(0, 10) : null, motivo: s.obs, original: s,
      datos: [['Días', fechas], horas && ['Horario', horas], s.tipo === 'cambio' && ['Nuevo horario', detalle], s.minutos && s.tipo !== 'cambio' && ['Horas', duracion(s.minutos)], s.obs && ['Motivo', s.obs], ['Enviada', fCorta(s.creada.slice(0, 10))]].filter(Boolean),
    }
  })
}

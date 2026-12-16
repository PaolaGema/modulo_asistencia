/* Lo del día del colaborador en Asistencia Pro (Mi asistencia e Inicio): sus jornadas, sus marcas y
   qué marca sigue. Separado de las pantallas para que las dos lo compartan. */
import { Hourglass } from 'lucide-react'
import { jornadasDelDia, horaDeTs, fechaDeTs } from './motor'

export const DIAS_CORTOS = ['', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do']
export const DIAS_LARGOS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const minDe = ts => Math.floor((((ts % 86400) + 86400) % 86400) / 60)
export const hhmm = ts => horaDeTs(ts, false)
export const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const duracion = min => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min` }
export function minDeHoy(d) { return d.getHours() * 60 + d.getMinutes() }

/* El nombre de cada jornada: con una sola, ninguno; con dos, «de la mañana» y «de la tarde» (o
   primera y segunda, si las dos caen del mismo lado del mediodía). */
export function nombres(js) {
  if (js.length < 2) return js.map(() => ({ de: '', titulo: 'Jornada' }))
  const m1 = minDe(js[0].ini) < 720, t2 = minDe(js[1].ini) >= 720
  return js.map((j, i) => (i === 0 ? (m1 && t2 ? { de: 'de la mañana', titulo: 'Mañana' } : { de: 'de la primera jornada', titulo: 'Primera jornada' })
    : (m1 && t2 ? { de: 'de la tarde', titulo: 'Tarde' } : { de: 'de la segunda jornada', titulo: 'Segunda jornada' })))
}

/* Lo de un día para la persona: sus jornadas, sus marcas y qué toca ahora. */
export function diaDe(ap, yo, iso) {
  const prog = ap.programacionDe(yo.id, iso)
  const js = jornadasDelDia(prog.horario, iso)
  const marcas = ap.marcacionesDe(yo.id, iso, iso).filter(m => fechaDeTs(m.ts) === iso).map(m => m.ts)
  const vac = ap.aprobadaEn(yo.id, iso, 'vacacion').find(v => !v.medioDia)
  const per = ap.aprobadaEn(yo.id, iso, 'permiso').find(p => !p.porHora)
  const libreJust = vac ? 'Vacación' : per ? (ap.motivoPorId.get(per.motivoId)?.nombre || 'Permiso') : null
  const n = nombres(js)
  const total = js.length * 2
  const k = Math.min(marcas.length, total)
  let trabajado = 0
  for (let i = 0; i + 1 < marcas.length; i += 2) trabajado += (marcas[i + 1] - marcas[i]) / 60
  return { prog, js, marcas, n, total, k, trabajado: Math.round(trabajado), libreJust, feriado: ap.feriadoDe(iso, yo.regionalId) }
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
  const tarde = d.js.reduce((t, j, i) => t + Math.max(0, minDe(d.marcas[i * 2]) - minDe(j.ini)), 0)
  return { d, tono: tarde > 0 ? 'ambar' : 'verde', etiqueta: tarde > 0 ? `Tarde ${duracion(tarde)}` : 'A tiempo', tarde }
}


/* Minutos entre dos horas «hh:mm» del mismo día (0 si la segunda no es posterior). */
export const minutosEntreHoras = (a, b) => { if (!a || !b) return 0; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); return Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1)) }

/* El permiso del teléfono, en Pro: cada tipo del formulario va con su motivo de Asistencia Pro (los de
   SALAR). Trámite y asunto familiar no tienen uno propio: van sin motivo, con goce, y el texto los dice. */
const MOTIVO_PRO = { medico: 'm-cns', estudio: 'm-examen', 'lic-medica': 'm-baja', maternidad: 'm-maternidad', paternidad: 'm-nacimiento', duelo: 'm-duelo', matrimonio: 'm-matrimonio', cumpleanos: 'm-cumple', compensa: 'm-compensa' }
export const motivoProDe = tipo => MOTIVO_PRO[tipo] || null
export const SUBTIPO_COMPENSA = { key: 'compensa', label: 'Compensación de horas', licencia: false, info: { Icono: Hourglass, linea: 'Usa sus horas por compensar' } }

/* Lo que la persona pidió en Pro, con la forma de useMisPedidos (Mis solicitudes y la línea del Inicio). */
const CORTO_PRO = { vacacion: 'vacación', permiso: 'permiso', he: 'horas extra', compensacion: 'trabajo por compensar', cambio: 'cambio de horario' }
const fCorta = iso => `${+iso.slice(8)} ${MESES[+iso.slice(5, 7) - 1].slice(0, 3)}`
const fRango = (a, b) => (!b || a === b ? fCorta(a) : `${fCorta(a)} – ${fCorta(b)}`)
export function pedidosPro(ap, yo) {
  return ap.solicitudes.filter(s => s.colabId === yo.id && s.solicitante === yo.name).map(s => {
    const mo = s.motivoId ? ap.motivoPorId.get(s.motivoId) : null
    const corto = s.tipo === 'permiso' && mo ? (mo.id === 'm-olvido' ? 'corrección de marcación' : mo.nombre.toLowerCase()) : CORTO_PRO[s.tipo] || 'solicitud'
    const fechas = fRango(s.desde, s.hasta)
    const ult = s.historial?.[s.historial.length - 1]
    const horas = s.horaIni && s.horaFin ? `${s.horaIni} – ${s.horaFin}` : null
    const detalle = s.tipo === 'vacacion' ? `${s.dias} ${s.dias === 1 ? 'día' : 'días'}` : s.tipo === 'cambio' ? (ap.horarioPorId.get(s.horarioId)?.nombre || '') : horas || (s.minutos ? duracion(s.minutos) : '')
    return {
      id: s.id, origen: 'asistencia-pro', tipo: s.tipo === 'permiso' && s.motivoId === 'm-olvido' ? 'correccion' : s.tipo, fecha: s.creada, corto, dias: s.tipo === 'vacacion' ? s.dias : 0, fechas,
      titulo: `${corto[0].toUpperCase()}${corto.slice(1)} ${fechas}`, detalle,
      estado: s.estado === 'pendiente' ? 'pendiente' : s.estado === 'aprobado' ? 'ok' : s.estado === 'anulado' ? 'cancelada' : 'no',
      nota: s.estado === 'rechazado' ? (s.motivoRechazo || ult?.motivo) : null, respondida: s.estado !== 'pendiente' && ult ? ult.cuando.slice(0, 10) : null, motivo: s.obs, original: s,
      datos: [['Días', fechas], horas && ['Horario', horas], s.tipo === 'cambio' && ['Nuevo horario', detalle], s.minutos && s.tipo !== 'cambio' && ['Horas', duracion(s.minutos)], s.obs && ['Motivo', s.obs], ['Enviada', fCorta(s.creada.slice(0, 10))]].filter(Boolean),
    }
  })
}

/* Textos y reglas cortas de las solicitudes de Asistencia Pro que usan varias pantallas. */
import { TIPOS, minutosEntre } from './solicitudes'
import { fmtHHMM, diaNum } from './motor'
import { fmtFecha, hoyPro } from './util'

export { TIPOS }
export const fmtRango = s => (s.hasta && s.hasta !== s.desde ? `${fmtFecha(s.desde)} – ${fmtFecha(s.hasta)}` : fmtFecha(s.desde))

/* Lo propio de cada tipo, en una línea. */
export function detalleDe(s, ap) {
  if (s.remoto) return 'Trabajo remoto'
  if (s.tipo === 'permiso') {
    const m = ap.motivoPorId.get(s.motivoId)
    return `${m?.nombre || 'Permiso'}${s.porHora ? ` · ${s.horaIni}–${s.horaFin}` : ''}${m && !m.goce ? ' · sin goce' : ''}`
  }
  if (s.tipo === 'vacacion') return `${String(s.dias).replace('.', ',')} ${s.dias === 1 ? 'día' : 'días'}${s.medioDia ? ' (medio día)' : ''}`
  if (s.tipo === 'he') return `${fmtHHMM(s.minutos)} h`
  if (s.tipo === 'compensacion') return `${s.horaIni}–${s.horaFin} · ${fmtHHMM(s.minutos || minutosEntre(s.horaIni, s.horaFin))} h por compensar`
  if (s.tipo === 'cambio') { const h = ap.horarioPorId.get(s.horarioId); return h ? `A ${h.codigo} · ${h.nombre}` : '—' }
  return ''
}

/* Cuántos días lleva esperando una pendiente. */
export const diasEsperando = s => Math.max(0, diaNum(hoyPro()) - diaNum((s.historial?.[s.historial.length - 1]?.cuando || s.creada).slice(0, 10)))

/* Una solicitud aprobada cuya fecha cae en un período cerrado ya está en la planilla: no se anula. */
export const bloqueada = (s, ap) => { const p = ap.personaPorId.get(s.colabId); return s.estado === 'aprobado' && !!p && ap.fechaCerrada(s.desde, p.regionalId) }

/* Quién aprueba cada tipo de solicitud (Parámetros › Solicitudes): su jefe, RR.HH. o los dos, en ese orden. */
export const reglaAprobacion = (ap, tipo) => ap.parametros.solicitudes.aprobacionPor?.[tipo] || ap.parametros.solicitudes.aprobacion || 'superior'
export const quienAprueba = (ap, tipo) => ({ administrador: 'RR.HH.', ambos: 'su jefe y después RR.HH.' })[reglaAprobacion(ap, tipo)] || 'su jefe inmediato'

/* RR.HH. puede registrar y aprobar pasada la fecha límite del período: solo se le avisa. */
export const avisoLimite = (ap, iso, cual = 'pedir') => { const l = ap.pasoLimite(iso, cual); return l ? ` Ojo: la fecha límite para ${cual === 'aprobar' ? 'aprobar' : 'pedir'} lo de ese período era el ${fmtFecha(l)}.` : '' }

/* ── PARA LAS TABLAS: cada celda, un dato y debajo su detalle ── */
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export const fechaCorta = iso => { const [a, m, d] = iso.slice(0, 10).split('-'); return `${+d} ${MES[m - 1]} ${a}` }
/* «3 al 5 ene 2027», «30 dic 2026 al 2 ene 2027». Debajo, cuántos días o el horario. */
export function cuandoDe(s) {
  if (!s.hasta || s.hasta === s.desde) return { t: fechaCorta(s.desde), d: s.porHora ? `${s.horaIni} a ${s.horaFin}` : s.tipo === 'compensacion' ? `${s.horaIni} a ${s.horaFin}` : '' }
  const [a, m, d] = s.desde.split('-'), [a2, m2] = s.hasta.split('-')
  return { t: `${a === a2 ? (m === m2 ? +d : `${+d} ${MES[m - 1]}`) : fechaCorta(s.desde)} al ${fechaCorta(s.hasta)}`, d: s.tipo === 'vacacion' ? '' : `${diaNum(s.hasta) - diaNum(s.desde) + 1} días` }
}
const enHoras = min => { const h = Math.floor(min / 60), m = min % 60; return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') || '0' }
/* Lo que pide, y debajo lo que ayuda a decidir. `tono`: rojo si se descuenta, verde si se paga. */
export function pideDe(s, ap) {
  if (s.remoto) return { t: 'Trabajo remoto', d: 'Marca desde donde esté' }
  if (s.tipo === 'permiso') {
    const m = ap.motivoPorId.get(s.motivoId), t = (m?.nombre || 'Permiso').replace(/\s*\(\d+ días?\)$/, '')
    return { t, d: m?.goce === false ? 'Sin goce' : 'Con goce', tono: m?.goce === false ? 'rojo' : 'verde' }
  }
  if (s.tipo === 'vacacion') return { t: detalleDe(s, ap).replace(' (medio día)', ''), d: s.medioDia ? 'Medio día' : '' }
  if (s.tipo === 'he') return { t: enHoras(s.minutos), d: '' }
  if (s.tipo === 'compensacion') return { t: enHoras(s.minutos || minutosEntre(s.horaIni, s.horaFin)), d: 'A su favor' }
  const h = ap.horarioPorId.get(s.horarioId)
  return { t: h?.nombre || '—', d: h?.codigo || '' }
}

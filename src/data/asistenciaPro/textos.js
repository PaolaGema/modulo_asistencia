/* Textos y reglas cortas de las solicitudes de Asistencia Pro que usan varias pantallas. */
import { TIPOS, minutosEntre } from './solicitudes'
import { fmtHHMM, diaNum } from './motor'
import { fmtFecha, hoyPro } from './util'

export { TIPOS }
export const fmtRango = s => (s.hasta && s.hasta !== s.desde ? `${fmtFecha(s.desde)} – ${fmtFecha(s.hasta)}` : fmtFecha(s.desde))

/* Lo propio de cada tipo, en una línea. */
export function detalleDe(s, ap) {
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

/* El aprobador según el parámetro: su jefe o RR.HH. */
export const quienAprueba = ap => (ap.parametros.solicitudes.aprobacion === 'administrador' ? 'RR.HH.' : 'su jefe inmediato')

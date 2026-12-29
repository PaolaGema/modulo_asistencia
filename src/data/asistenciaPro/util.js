/* Constantes y utilidades de Asistencia Pro que comparten el contexto y las pantallas. */

/* La demo marca desde septiembre hasta ayer. */
export const DEMO_DESDE = '2024-12-01' // la demo simula que el sistema funciona desde «Enero 2025»
/* La fecha de HOY en la hora del navegador (no en UTC: en Bolivia, después de las 20:00 UTC ya es mañana). */
const dos = n => String(n).padStart(2, '0')
export const hoyPro = () => { const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}` }
/* ¿Un feriado de «todos los años» vale en tal año? desde/hasta ('AAAA', opcionales) acotan los años
   y excepto (['AAAA']) saca años sueltos. Así eliminar uno en 2026 no borra la historia. */
export const fijoVale = (f, anio) => (!f.desde || anio >= f.desde) && (!f.hasta || anio <= f.hasta) && !(f.excepto || []).includes(anio)
export const claveFijo = f => `${f.dia}|${f.desde || ''}`
/* LA JORNADA ES EL DÍA; SUS PARTES SON TRAMOS. Con un tramo no lleva nombre de parte (es «la jornada»);
   con dos, «mañana» y «tarde», o primer y segundo tramo si los dos caen del mismo lado del mediodía.
   `inicios`: minutos desde la medianoche de cada tramo, en orden. */
export function nombresTramos(inicios) {
  if (inicios.length < 2) return inicios.map(() => ({ titulo: 'Jornada', de: '' }))
  const mt = inicios[0] < 720 && inicios[1] >= 720
  return inicios.map((_, i) => (mt
    ? (i === 0 ? { titulo: 'Mañana', de: 'de la mañana' } : { titulo: 'Tarde', de: 'de la tarde' })
    : (i === 0 ? { titulo: 'Primer tramo', de: 'del primer tramo' } : { titulo: 'Segundo tramo', de: 'del segundo tramo' })))
}
/* Para una fila de resultados (que no sabe cuántos tramos tuvo el día): solo se nombra el segundo. */
export const etiquetaTramo = (n, progEntTs) => (n > 1 ? (((progEntTs % 86400) + 86400) % 86400 >= 43200 ? 'Tarde' : 'Segundo tramo') : '')
export const nuevoId = p => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export const ESTADOS_PROCESO = {
  no_iniciado: { label: 'Sin procesar', tono: 'gris' },
  revision: { label: 'En revisión', tono: 'ambar' },
  cerrado: { label: 'Cerrado', tono: 'verde' },
}

export const fmtFecha = iso => { if (!iso) return '—'; const [a, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${a}` }
const DIAS = ['Dom.', 'Lun.', 'Mar.', 'Mié.', 'Jue.', 'Vie.', 'Sáb.']
export const fmtDia = iso => `${DIAS[new Date(`${iso}T12:00:00`).getDay()]} ${+iso.slice(8, 10)}`
export const fmtCuando = iso => (iso ? new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—')

/* Descarga un CSV (separado por «;», que Excel en español abre en columnas). */
export function descargarCsv(nombre, filas) {
  const txt = filas.map(f => f.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre })
  a.click(); URL.revokeObjectURL(url)
}

/* EL BUSCADOR de todo Asistencia Pro: no importan tildes, mayúsculas ni el orden de las palabras («herrera camila» encuentra
   a Camila Herrera). Vacío, coincide con todo. */
const llano = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const coincide = (texto, busca) => { const t = llano(texto); return llano(busca).split(/\s+/).every(p => t.includes(p)) }

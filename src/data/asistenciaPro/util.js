/* Constantes y utilidades de Asistencia Pro que comparten el contexto y las pantallas. */

/* La demo marca desde septiembre hasta ayer. */
export const DEMO_DESDE = '2026-09-01'
/* La fecha de HOY en la hora del navegador (no en UTC: en Bolivia, después de las 20:00 UTC ya es mañana). */
const dos = n => String(n).padStart(2, '0')
export const hoyPro = () => { const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}` }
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

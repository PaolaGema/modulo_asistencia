/* ── ASISTENCIA PRO · MARCADORES (28 dic 2026) ─────────────────────────────────────────────────
   Los equipos donde se marca. Nacen solos (un biométrico por sucursal y un virtual por regional) y
   RR.HH. puede sumar otros biométricos, editarlos y desactivarlos. Se guarda solo lo que cambió:
   `{ [id]: campos }`, así una sucursal nueva sigue trayendo su biométrico. */
import { sumarDias } from './motor.js'

export function juntarMarcadores(base, guardados = {}) {
  const deBase = new Set(base.map(m => m.id))
  return [
    ...base.map(m => (guardados[m.id] ? { ...m, ...guardados[m.id] } : m)),
    ...Object.entries(guardados).filter(([id, m]) => !deBase.has(id) && m.propio).map(([id, m]) => ({ id, tipo: 'biometrico', diasRetraso: 15, cuenta: true, estado: 'activo', ...m })),
  ]
}

const recibeEl = (m, iso) => !!m && (m.estado !== 'inactivo' || iso < (m.inactivoDesde || ''))

/* De qué equipo llega una marcación de ejemplo: el suyo; si está desactivado, otro de su sucursal o el
   virtual. Sin ninguno que reciba, ese día no hay marcación. */
export function equipoDe(marcadores, persona, iso, virtual) {
  const mv = marcadores.find(m => m.id === `mv-${persona.regionalId}`)
  const bios = marcadores.filter(m => m.tipo === 'biometrico' && m.sucursalId === persona.sucursalId)
  const bio = bios.find(m => m.id === `bio-${persona.sucursalId}` && recibeEl(m, iso)) || bios.find(m => recibeEl(m, iso))
  const orden = virtual ? [mv, bio] : [bio, mv]
  return orden.find(m => recibeEl(m, iso))?.id || null
}

/* Hasta qué día puede llegar lo que un biométrico todavía no envió de un período; '' si ya llegó todo. */
export function esperaHasta(marcadores, regionalId, fin, hoy) {
  const dias = Math.max(0, ...marcadores.filter(m => m.regionalId === regionalId && m.tipo === 'biometrico' && m.estado === 'activo' && m.cuenta).map(m => +m.diasRetraso || 0))
  const hasta = sumarDias(fin, dias)
  return dias && hoy <= hasta ? hasta : ''
}

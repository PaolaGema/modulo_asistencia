import { conTasas, hechosDe, mismasPartes, situacionDe, sugeridoDe, vigenteDe } from './aportesEspeciales'
import { ahora, diaLocal, mesAnterior } from './periodos'

/* LO QUE DECIDE EL BLOQUE «TASAS DE LA GESTORA» (14/12/2026), sin dibujar nada: qué enseña y qué
   se guardaría. Lo usan las dos puertas —la ficha y Aportes especiales— y el dibujo vive en
   pages/remuneracion/TasasGestora.jsx. */
const HECHOS = ['3.43', '3.48', '3.48b', '3.48c', '3.48d', '1.21']

export const hoyPer = () => diaLocal().slice(0, 7)

export const BORRADOR_TASAS = { desde: null, sin: null, motivo: null, usar: false, error: '' }

export function estadoTasas({ personaId, fichaAntes = {}, ficha = {}, lista = [], borrador = BORRADOR_TASAS }) {
  const desde = borrador.desde || hoyPer()
  const h = hechosDe(ficha, desde)
  const sug = sugeridoDe(ficha, desde)
  const rige = personaId != null ? vigenteDe(lista, personaId, desde) : null
  const base = rige?.sinCobrar || []
  const cambioHechos = HECHOS.some(k => (fichaAntes[k] || '') !== (ficha[k] || ''))
  const sigueSugerencia = borrador.sin == null && (cambioHechos || borrador.usar)
  const sin = borrador.sin ?? (sigueSugerencia ? sug : base)
  const difiere = !mismasPartes(sin, sug)
  const motivo = borrador.motivo ?? (rige?.motivo || '')
  const tocado = borrador.sin != null || borrador.usar || cambioHechos || borrador.motivo != null || (borrador.desde != null && borrador.desde !== hoyPer())
  const falta = tocado && h.afiliado && difiere && !motivo.trim() ? 'Escriba el motivo: las tasas quedan distintas de lo que sugiere Souly.' : ''
  const antesAfiliado = fichaAntes['3.43'] === 'si'
  return { antesAfiliado, desde, h, sug, rige, base, sin, difiere, motivo, tocado, falta, sigueSugerencia, pendiente: !sigueSugerencia && borrador.sin == null && !mismasPartes(base, sug) && !rige?.motivo }
}

/* Guarda lo del bloque en la lista. Devuelve la lista nueva (la misma si no hay nada que guardar). */
export function guardarTasas(lista, { personaId, ficha, estado, quien, puerta }) {
  if (!estado.tocado || personaId == null) return lista
  const comun = { personaId, desde: estado.desde, quien, cuando: ahora(), puerta, anterior: mesAnterior(estado.desde) }
  if (!estado.h.afiliado) return estado.rige ? conTasas(lista, { ...comun, quitar: true }) : lista
  // Pagar todo sin motivo es lo mismo que no estar en la lista: se sale de ella.
  if (!estado.sin.length && !estado.difiere) return estado.rige ? conTasas(lista, { ...comun, quitar: true }) : lista
  return conTasas(lista, { ...comun, sin: estado.sin, motivo: estado.difiere ? estado.motivo.trim() : '', situacion: situacionDe(ficha, estado.desde) })
}


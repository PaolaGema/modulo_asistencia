import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { diaLocal, nombreMes } from '../../data/remuneracion/periodos'
import { usePeriodos } from './useRemuneracion'

/* LO COMÚN DE LAS PESTAÑAS DE PARÁMETROS que no es componente: formatos, el piso de las fechas y
   el aviso con «Deshacer». Los componentes están en PanelParametro.jsx. */

export const bs = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
/* Una tasa tal como se escribe: «12,71 %», «1,15 %». */
export const pctTasa = n => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 })
export const pct = n => (n * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })
export const fecha = iso => iso.split('-').reverse().join('/')
export const hoyISO = () => diaLocal()
const diaSiguiente = iso => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + 1); return diaLocal(d) }
const finDeMes = periodo => { const [a, m] = periodo.split('-').map(Number); return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10) }

/* Más que esto sobre el vigente pide marcar «Revisé…». El mínimo subió 20 % de 2025 a 2026
   (2.750 → 3.300): un decreto real pasa sin aviso, un cero de más no. */
export const SALTO = 0.25

/* LAS PLANILLAS PONEN EL PISO DE LAS FECHAS. Una aprobada guarda sus números y no se mueve, así que
   un valor que diga regir ese mes mentiría; las abiertas son las que se recalculan. */
export function usePlanillasCerradas() {
  const [periodos] = usePeriodos()
  const aprobadas = Object.entries(periodos).filter(([, i]) => i.estado === 'aprobada').map(([p]) => p).sort()
  const ultimaAprobada = aprobadas.at(-1)
  const abiertas = Object.entries(periodos).filter(([, i]) => i.estado !== 'aprobada').map(([p]) => p).sort()
  return {
    /* La fecha más temprana que acepta un valor nuevo: el día después del último mes aprobado y
       del último valor cargado, lo que llegue más tarde. */
    fechaMinima: ultima => [ultimaAprobada && diaSiguiente(finDeMes(ultimaAprobada)), ultima && diaSiguiente(ultima)].filter(Boolean).sort().at(-1),
    /* Qué falta en la fecha, o null. Un aviso por vez, y el que corresponde. */
    problemaDeFecha: (desde, ultima, minima) => {
      if (!desde) return 'Falta la fecha desde la que rige.'
      if (minima && desde < minima) {
        return ultimaAprobada && desde <= finDeMes(ultimaAprobada)
          ? `La planilla de ${nombreMes(ultimaAprobada)} ya está aprobada: la fecha puede ser desde el ${fecha(minima)}.`
          : `La fecha tiene que ser posterior al ${fecha(ultima)}.`
      }
      return null
    },
    abiertasDesde: desde => abiertas.filter(per => finDeMes(per) >= desde),
  }
}

/* El aviso de abajo, con «Deshacer» cuando hay algo que deshacer. */
export function useAviso() {
  const [aviso, setAviso] = useState(null)
  const reloj = useRef(null)
  useEffect(() => () => clearTimeout(reloj.current), [])
  function mostrar(texto, deshacer) {
    clearTimeout(reloj.current)
    setAviso({ texto, deshacer })
    reloj.current = setTimeout(() => setAviso(null), deshacer ? 8000 : 2600)
  }
  const nodo = aviso && (
    <div className="pg-aviso" role="status">
      <Check size={15} className="pg-aviso-ok" />
      <span>{aviso.texto}</span>
      {aviso.deshacer && (
        <button type="button" onClick={() => { aviso.deshacer(); mostrar('Cambio deshecho: vuelve el valor anterior') }}>Deshacer</button>
      )}
    </div>
  )
  return [nodo, mostrar]
}

/* El historial de una lista con fechas (la más reciente primero), como el mínimo o la escala. */
export function filasDeLista(lista, hoy = hoyISO()) {
  const vig = lista.find(x => !x.desde || x.desde <= hoy)
  return lista.map(x => ({ ...x, estado: x.desde && x.desde > hoy ? 'prog' : x === vig ? 'vig' : 'ant' }))
}

/* Si una tasa o un número se movió más que el salto permitido. Un cero que pasa a algo, o algo que
   pasa a cero, también cuenta. */
export const saltoEntre = (antes, ahora, limite = SALTO) => (Number(antes) === 0 ? Number(ahora) !== 0 : Math.abs(Number(ahora) / Number(antes) - 1) > limite)

/* Qué cambia entre dos juegos de componentes, por nombre: la tasa o la marca de tope. */
export function cambiosDeComponentes(antes, ahora, llevaTope) {
  return ahora.flatMap((c, i) => {
    const v = antes[i]
    const out = []
    if (Number(v.pct) !== Number(c.pct)) out.push({ nombre: c.nombre, tipo: 'tasa', de: Number(v.pct), a: Number(c.pct) })
    if (llevaTope(v) !== llevaTope(c)) out.push({ nombre: c.nombre, tipo: 'tope', de: llevaTope(v), a: llevaTope(c) })
    return out
  })
}

/* Qué cambia entre dos juegos de tramos, comparando por la clave con la que empieza cada uno (el
   año de la escala, el piso del Solidario). */
export function cambiosDeTramos(antes, ahora, clave) {
  const out = []
  for (const t of ahora) {
    const v = antes.find(x => x[clave] === t[clave])
    if (!v) out.push({ tipo: 'nuevo', t })
    else if (v.pct !== t.pct) out.push({ tipo: 'cambia', t, v })
  }
  for (const v of antes) if (!ahora.some(t => t[clave] === v[clave])) out.push({ tipo: 'quita', v })
  return out.sort((a, b) => (a.t ?? a.v)[clave] - (b.t ?? b.v)[clave])
}

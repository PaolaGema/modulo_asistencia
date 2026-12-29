import { useEffect, useState } from 'react'
import { hechosDe } from '../../data/asistenciaPro/indicadores'

/* Lo comparten Indicadores y Reportes › Ranking: así los dos dicen lo mismo y lo ya calculado sirve en ambos. */
/* SE CALCULA SOLO LO QUE SE MIRA. Al abrir, el mes en curso y nada más; los otros meses, recién cuando se elige un
   rango. Lo que hace falta para comparar (lo anterior) se calcula después, con la pantalla ya lista. Se trabaja en
   pedacitos para no trabar, y lo calculado se guarda mientras no cambien los datos: filtrar no recalcula nada. */
const memoria = new WeakMap() // resultadoDe → { bajas, meses }: cambia cuando cambian los datos
const NADA = new Map()
export const hechoDe = (ap, mes, p, bajas, solicitudPorId) => hechosDe(ap.resultadoDe(mes, p.id), { solicitudPorId, motivoPorId: ap.motivoPorId, bajas: (bajas || []).filter(b => !b.anulada && b.personaId === p.id), ingreso: p.ficha?.['3.25'] || p.ingreso || '' })
export function useHechos(ap, bajas, pedidos) {
  const [, avisar] = useState(0)
  const guardado = memoria.get(ap.resultadoDe), meses = guardado?.bajas === bajas ? guardado.meses : NADA
  const siguiente = pedidos.find(p => !meses.has(p.id))
  useEffect(() => {
    if (!siguiente) return
    const solicitudPorId = new Map(ap.solicitudes.map(s => [s.id, s])), m = new Map()
    let i = 0, id = 0
    const tanda = () => {
      const hasta = performance.now() + 24
      while (i < ap.personas.length && performance.now() < hasta) { const p = ap.personas[i++]; m.set(p.id, hechoDe(ap, siguiente, p, bajas, solicitudPorId)) }
      if (i < ap.personas.length) { id = setTimeout(tanda, 0); return }
      if (meses === NADA) memoria.set(ap.resultadoDe, { bajas, meses: new Map([[siguiente.id, m]]) })
      else meses.set(siguiente.id, m)
      avisar(n => n + 1)
    }
    id = setTimeout(tanda, 0)
    return () => clearTimeout(id)
  }, [ap, bajas, meses, siguiente])
  return meses
}

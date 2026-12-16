import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import { ahora, nombreMes } from '../../data/remuneracion/periodos'
import { useQuincenaCambios, useQuincenaMes } from './useRemuneracion'
import { bs } from './bonosComunes'

/* CAMBIAR LA QUINCENA DE UNA O MUCHAS PERSONAS (05/11/2026). La usan la tabla de Quincena y las
   pantallas «Aplicar a un grupo» y «Subir Excel». «Solo este mes» va al ajuste del mes; «en
   adelante», a la ficha (los campos 3.69a, b y c). Devuelve lo necesario para deshacer como datos
   simples, para que pueda viajar de una pantalla a otra y Quincena muestre el aviso con «Deshacer». */

export const valorQuincena = a => (!a?.tipo ? 'Sin quincena' : a.tipo === 'porcentaje' ? `${String(a.valor).replace('.', ',')} %` : `Bs ${bs(Number(a.valor) || 0)}`)
const camposDe = n => (!n?.tipo ? { '3.69a': 'no', '3.69b': '', '3.69c': '' } : { '3.69a': 'si', '3.69b': n.tipo === 'monto' ? 'Monto fijo' : 'Porcentaje del haber básico', '3.69c': String(n.valor) })

export function useAplicarQuincena() {
  const { colaboradores, setColaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [quincenaMes, setQuincenaMes] = useQuincenaMes()
  const [, setCambios] = useQuincenaCambios()

  function aplicar({ per, ids, nuevo, nuevos, cuando, que }) {
    const de = id => (nuevos ? nuevos[id] : nuevo)
    const quienes = ids.length === 1 ? (colaboradores.find(c => c.id === ids[0])?.name || '').split(' ')[0] : `${ids.length} personas`
    const resumen = nuevos ? '' : nuevo?.tipo ? `: ${valorQuincena(nuevo)}` : ': sin quincena'
    if (cuando === 'mes') {
      const antesMes = { ...(quincenaMes[per] || {}) }
      setQuincenaMes(prev => ({ ...prev, [per]: { ...(prev[per] || {}), ...Object.fromEntries(ids.map(id => [id, de(id)])) } }))
      return { per, cuando, antesMes, texto: `Quincena de ${nombreMes(per)} cambiada para ${quienes}${resumen}. Las fichas no cambiaron.` }
    }
    const ponen = new Set(ids)
    const antesFichas = colaboradores.filter(c => ponen.has(c.id)).map(c => [c.id, { '3.69a': c.ficha?.['3.69a'] ?? 'no', '3.69b': c.ficha?.['3.69b'] ?? '', '3.69c': c.ficha?.['3.69c'] ?? '' }])
    setColaboradores(prev => prev.map(c => (ponen.has(c.id) ? { ...c, ficha: { ...(c.ficha || {}), ...camposDe(de(c.id)) } } : c)))
    setCambios(prev => [{ cuando: ahora(), quien: currentUser.name, desde: per, ids, que: que || (!nuevo?.tipo ? 'Quitó la quincena' : `Quincena: ${valorQuincena(nuevo)}`) }, ...(prev || [])])
    return { per, cuando, antesFichas, texto: `Ficha de ${quienes} cambiada${resumen} desde ${nombreMes(per)}.` }
  }

  function deshacer(d) {
    if (!d) return
    if (d.cuando === 'mes') { setQuincenaMes(prev => ({ ...prev, [d.per]: d.antesMes })); return }
    const antes = new Map(d.antesFichas)
    setColaboradores(prev => prev.map(c => (antes.has(c.id) ? { ...c, ficha: { ...(c.ficha || {}), ...antes.get(c.id) } } : c)))
  }

  return { aplicar, deshacer }
}

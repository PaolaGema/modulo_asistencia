import { useCallback, useMemo, useSyncExternalStore } from 'react'

/* UN DATO QUE ESCRIBEN DOS MÓDULOS A LA VEZ. `useLocalStorage` guarda una copia en cada componente: si
   Remuneración y Asistencia Pro escriben la misma llave, la copia vieja de uno pisa lo que guardó el
   otro. Aquí no hay copia: todos leen lo guardado y se enteran del cambio en el momento, también en
   otra pestaña. Usa la misma llave (`onb_demo_…`), así que lo ya guardado sirve tal cual. */
const EVENTO = 'souly-almacen'
const suscribir = cb => {
  window.addEventListener(EVENTO, cb)
  window.addEventListener('storage', cb)
  return () => { window.removeEventListener(EVENTO, cb); window.removeEventListener('storage', cb) }
}
const interpretar = (crudo, inicial) => { try { return crudo === null ? inicial : JSON.parse(crudo) ?? inicial } catch { return inicial } }

/* `inicial` tiene que ser estable (una constante del módulo, no un literal en cada dibujo). */
export function useAlmacenCompartido(llave, inicial) {
  const completa = `onb_demo_${llave}`
  const crudo = useSyncExternalStore(suscribir, () => { try { return localStorage.getItem(completa) } catch { return null } })
  const valor = useMemo(() => interpretar(crudo, inicial), [crudo, inicial])
  const guardar = useCallback(v => {
    try {
      const antes = interpretar(localStorage.getItem(completa), inicial)
      const nuevo = typeof v === 'function' ? v(antes) : v
      if (nuevo === antes) return
      localStorage.setItem(completa, JSON.stringify(nuevo))
    } catch { return /* sin espacio */ }
    window.dispatchEvent(new Event(EVENTO))
  }, [completa, inicial])
  return [valor, guardar]
}

import { useCallback } from 'react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { jefeSugerido } from '../../data/remuneracion/bonosEmpresa'
import { aprobacionDeFabrica } from '../../data/remuneracion/descuentosEmpresa'
import { resolverCadena } from '../../data/remuneracion/aprobacion'
import { ahora } from '../../data/remuneracion/periodos'
import { useConfigDescuentos } from './useRemuneracion'

/* LA APROBACIÓN DE UN PRÉSTAMO O UN ANTICIPO PUNTUAL (03/11/2026, P4): las piezas sin pantalla.
   El bloque que se ve está en `aprobacionSolicitud.jsx`. */

/* Resolver la cadena vigente para una persona: el jefe inmediato sale del organigrama. */
export function useResolverCadena() {
  const [config] = useConfigDescuentos()
  const { organigrama, colaboradores } = useOnboardingData()
  return useCallback(personaId => resolverCadena(aprobacionDeFabrica(config), personaId, {
    jefeDe: id => jefeSugerido(id, 'jefe', organigrama),
    nombreDe: id => colaboradores.find(c => c.id === id)?.name || `#${id}`,
  }), [config, organigrama, colaboradores])
}

/* Lo nuevo de una solicitud al registrarse: su cadena y su estado. `aprobado` es el estado si no
   hay pasos ('activo' en un préstamo; en un anticipo puntual RRHH igual lo aprueba con el monto). */
export function conCadena(pasos, aprobado, quien) {
  return pasos.length
    ? { estado: 'porAprobar', aprobacion: { pasos, actual: 0, hechas: [], desde: ahora(), registro: quien } }
    : { estado: aprobado }
}

/* Avanzar un paso: devuelve los cambios de la solicitud y si con eso terminó la cadena. */
export function avanzar(sol, quien, nota) {
  const ap = sol.aprobacion
  const hechas = [...(ap.hechas || []), { paso: ap.actual, quien, cuando: ahora(), ...(nota ? { nota } : {}) }]
  const fin = ap.actual + 1 >= ap.pasos.length
  return { cambios: { aprobacion: { ...ap, actual: ap.actual + 1, hechas } }, fin }
}


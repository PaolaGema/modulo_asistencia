import { useAsistencia } from '../context/AsistenciaContext'
import { useUser } from '../context/UserContext'
import { useProColaborador } from './useProColaborador'
import { reglaAprobacion } from '../data/asistenciaPro/textos'

/* ── EL EQUIPO DEL JEFE, EN ASISTENCIA PRO (30 dic 2026) ──
   La misma regla que useEquipo: quien lidera un área tiene a cargo a la gente de esa unidad. `porAprobar` son las
   solicitudes que le toca responder a él según Parámetros › Solicitudes: las de «RR.HH.» no, y en «su jefe y
   después RR.HH.» solo hasta que él apruebe. Primero la que más espera. Las suyas, nunca. */
export function useEquipoPro() {
  const at = useAsistencia()
  const { currentUser } = useUser()
  const pro = useProColaborador()
  if (!pro?.yo || currentUser?.role !== 'manager' || !currentUser.area) return { equipo: [], porAprobar: [] }
  const { ap, yo } = pro
  const equipo = at.personas.filter(p => p.unidad === currentUser.area && p.id !== yo.id).map(p => ap.personaPorId.get(p.id)).filter(Boolean)
  const ids = new Set(equipo.map(p => p.id))
  const porAprobar = ap.solicitudes
    .filter(s => s.estado === 'pendiente' && ids.has(s.colabId) && reglaAprobacion(ap, s.tipo) !== 'administrador' && !s.aprobJefe)
    .sort((a, b) => (a.creada < b.creada ? -1 : 1))
  return { equipo, porAprobar }
}

import { useAsistenciaPro } from '../context/AsistenciaProContext'
import { useConfig } from '../context/ConfigContext'

/* ── ¿EL COLABORADOR MARCA Y PIDE EN ASISTENCIA PRO? ──
   Con «Asistencia Pro» elegida en Configuración › Módulos, las pantallas del colaborador (Inicio, Mi
   asistencia, «¿Qué necesita?», Mis solicitudes) usan Pro. Devuelve { ap, yo } —el contexto de Pro y
   la ficha de la persona en su directorio— o null con el Asistencia de siempre: así cada pantalla
   sigue exactamente igual que antes cuando Pro no está elegida.
   `sinFicha`: Pro elegida pero la persona no está en el directorio (usuarios de RR.HH. de la demo). */
export function useProColaborador() {
  const { moduloAsistencia } = useConfig()
  const ap = useAsistenciaPro()
  if (moduloAsistencia !== 'pro' || !ap) return null
  return { ap, yo: ap.yoPersona, sinFicha: !ap.yoPersona }
}

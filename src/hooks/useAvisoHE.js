import { useAsistenciaPro } from '../context/AsistenciaProContext'
import { useConfigNovedades } from '../pages/remuneracion/useRemuneracion'
import { normalizarConfigNovedades } from '../data/remuneracion/novedades'
import { minutosExtra } from '../data/asistenciaPro/solicitudes'
import { fmtHHMM } from '../data/asistenciaPro/motor'

/* EL AVISO POR MUCHAS HORAS EXTRA. El tope es uno solo: «Aviso de horas extra» de Remuneración › Horas y faltas.
   Solo avisa: las horas se registran, se aprueban y se pagan igual. Con el tope en 0, no avisa. */
export function useAvisoHE() {
  const ap = useAsistenciaPro()
  const tope = Number(normalizarConfigNovedades(useConfigNovedades()[0]).topeHoras) || 0
  return (colabId, fecha, minutos, menosId) => {
    const periodo = ap.periodos.find(p => p.inicio <= fecha && p.fin >= fecha)
    if (!tope || !periodo || !minutos) return ''
    const total = minutosExtra(ap.solicitudes, colabId, periodo, menosId) + minutos
    return total > tope * 60 ? ` Ojo: con estas suma ${fmtHHMM(total)} h extra en el período, contando las pendientes, y pasa el aviso de ${String(tope).replace('.', ',')} h.` : ''
  }
}

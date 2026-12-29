import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Cabecera } from './comunes'
import { ListaSolicitudes } from './solicitudesComunes'

/* ── ASISTENCIA PRO › POR APROBAR ──────────────────────────────────────────────────────────────
   La bandeja única: todo lo pendiente de los cinco tipos, de lo más viejo a lo más nuevo. Lo que
   pasó el plazo de recordatorio se marca: en SALAR el aprobador recibe un aviso a los 3 días. */

export default function Bandeja() {
  const navegar = useNavigate()
  /* Viene de un cierre que no se pudo hacer: muestra solo lo de ese período y regional, y cómo volver. */
  const [params] = useSearchParams()
  const cierre = params.get('periodo') && { periodo: params.get('periodo'), regional: params.get('regional') || '' }
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Por aprobar" sub="Lo que piden los colaboradores y espera respuesta, de lo más antiguo a lo más nuevo." />
        <ListaSolicitudes soloPendientes key={params.toString()} inicial={cierre || undefined}
          acciones={cierre && <button type="button" className="dc-btn" onClick={() => navegar(`/asistencia-pro/procesamiento?periodo=${cierre.periodo}&regional=${cierre.regional}`)}><ArrowLeft size={14} /> Volver al cierre</button>} />
      </div>
    </div>
  )
}

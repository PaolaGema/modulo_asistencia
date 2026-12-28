import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { TIPOS } from '../../data/asistenciaPro/solicitudes'
import { Cabecera } from './comunes'
import { ListaSolicitudes } from './solicitudesComunes'
import { diasEsperando } from '../../data/asistenciaPro/textos'

/* ── ASISTENCIA PRO › POR APROBAR ──────────────────────────────────────────────────────────────
   La bandeja única: todo lo pendiente de los cinco tipos, de lo más viejo a lo más nuevo. Lo que
   pasó el plazo de recordatorio se marca: en SALAR el aprobador recibe un aviso a los 3 días. */

export default function Bandeja() {
  const ap = useAsistenciaPro()
  const pend = ap.solicitudes.filter(s => s.estado === 'pendiente')
  const tarde = pend.filter(s => diasEsperando(s) >= ap.parametros.solicitudes.recordatorioDias).length
  const porTipo = Object.keys(TIPOS).map(t => [t, pend.filter(s => s.tipo === t).length]).filter(([, n]) => n)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Por aprobar" sub="Lo que piden los colaboradores y espera respuesta. Quién aprueba cada tipo se elige en Parámetros; RR.HH. ve todo." />
        <div className="ap-cifras" style={{ gridTemplateColumns: `repeat(${porTipo.length + 2}, minmax(0, 1fr))` }}>
          <div className="dc-tarjeta ap-cifra"><p>Pendientes</p><strong>{pend.length}</strong></div>
          <div className={`dc-tarjeta ap-cifra${tarde ? ' alerta' : ''}`}><p>Con recordatorio</p><strong>{tarde}</strong><small>más de {ap.parametros.solicitudes.recordatorioDias} días esperando</small></div>
          {porTipo.map(([t, n]) => <div key={t} className="dc-tarjeta ap-cifra"><p>{TIPOS[t].plural}</p><strong>{n}</strong></div>)}
        </div>
        <ListaSolicitudes soloPendientes />
      </div>
    </div>
  )
}

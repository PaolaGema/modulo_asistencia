import { useState } from 'react'
import { Check, Clock } from 'lucide-react'
import { useConfig } from '../../context/ConfigContext'
import ConfirmarAccionModal from '../../components/layout/ConfirmarAccionModal'

/* CONFIGURACIÓN › MÓDULOS (15 dic 2026). La empresa usa UN módulo de asistencia: el de siempre o
   Asistencia Pro. Nunca los dos: el colaborador tiene que marcar en un solo lugar y el mes tiene que
   estar entero en uno solo. Lo decide RR.HH. para toda la empresa; el colaborador no elige nada.
   Las dos tarjetas son las de Remuneración › Parámetros (`pg-opcion`): elegir entre dos es compararlas. */
const OPCIONES = [
  {
    id: 'normal', titulo: 'Asistencia',
    resumen: 'El módulo de siempre: Hoy, Libro de asistencia, Solicitudes y Configuración.',
    quien: 'Los datos de Asistencia Pro no se borran: si se vuelve, siguen ahí.',
  },
  {
    id: 'pro', titulo: 'Asistencia Pro',
    resumen: 'El módulo nuevo. Reemplaza al de siempre en el menú mientras esté elegido.',
    quien: 'Viene de fábrica. Los datos de Asistencia no se borran: si se vuelve, siguen ahí.',
  },
]

export default function Modulos() {
  const { moduloAsistencia, setModuloAsistencia } = useConfig()
  const [pidiendo, setPidiendo] = useState(null)
  const nombre = id => OPCIONES.find(o => o.id === id)?.titulo

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Módulos</h1>
          <p className="pl-subtitle">Qué versión de cada módulo usa la empresa.</p>
        </div>
      </div>

      <div className="cfg-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Clock size={16} style={{ color: 'var(--navy)' }} />
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text-heading)' }}>Módulo de asistencia</h2>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 12.5, color: 'var(--text-muted)' }}>
          Uno solo para toda la empresa. Es donde marcan los colaboradores y de donde RR.HH. saca el mes.
        </p>
        <div className="pg-opciones" role="radiogroup" aria-label="Módulo de asistencia">
          {OPCIONES.map(o => {
            const sel = moduloAsistencia === o.id
            return (
              <button key={o.id} type="button" role="radio" aria-checked={sel} className={`pg-opcion${sel ? ' sel' : ''}`}
                onClick={() => !sel && setPidiendo(o.id)}>
                <span className="pg-opcion-cab">
                  <span className="pg-opcion-dias">{o.titulo}</span>
                  {sel && <Check size={15} className="pg-opcion-check" />}
                </span>
                <span className="pg-opcion-txt">{o.resumen}</span>
                <span className="pg-opcion-quien">{o.quien}</span>
              </button>
            )
          })}
        </div>
      </div>

      {pidiendo && (
        <ConfirmarAccionModal
          icono={Clock}
          tono="normal"
          titulo={`¿Pasar a ${nombre(pidiendo)}?`}
          descripcion={`Toda la empresa usará ${nombre(pidiendo)}: el menú mostrará solo ese módulo y ${nombre(moduloAsistencia)} dejará de verse. No se borra nada; se puede volver cuando quiera.`}
          textoConfirmar={`Pasar a ${nombre(pidiendo)}`}
          onConfirmar={() => { setModuloAsistencia(pidiendo); setPidiendo(null) }}
          onCancelar={() => setPidiendo(null)}
        />
      )}
    </div>
  )
}

import { Clock } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'

/* ASISTENCIA PRO (15 dic 2026): el módulo nuevo, aparte del de siempre. No importa nada de
   `pages/asistencia` ni de AsistenciaContext: tiene sus propias pantallas y sus propios datos.
   Se ve solo cuando la empresa lo elige en Configuración › Módulos. */
export default function InicioPro() {
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Asistencia Pro</h1>
          <p className="pl-subtitle">El módulo nuevo de asistencia.</p>
        </div>
      </div>
      <EmptyState icon={Clock} title="En construcción" description="Aquí va a estar Asistencia Pro. Mientras tanto, en Configuración › Módulos se puede volver a Asistencia." />
    </div>
  )
}

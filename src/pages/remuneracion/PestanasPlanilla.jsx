import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import '../../components/asistencia/asistencia.css'
import '../asistenciaPro/asistenciaPro.css'
import './remuneracion.css'

/* CARPETAS CON DIRECCIÓN PROPIA (24/12/2026). Las mismas lengüetas de Asistencia Pro (`Carpeta`), pero cada
   una es un enlace: así la pantalla se puede guardar, compartir y volver atrás. La usan Parámetros y
   Planillas. Cuando las secciones no tienen dirección, se usa `Carpeta` de Asistencia Pro. */
export function CarpetaRutas({ items, aria, children }) {
  const { pathname } = useLocation()
  const tabs = useRef(null)
  // En una ventana angosta las carpetas se desplazan: la abierta siempre queda a la vista.
  useEffect(() => {
    const caja = tabs.current, on = caja?.querySelector('.on')
    if (on) caja.scrollLeft = on.offsetLeft - (caja.clientWidth - on.offsetWidth) / 2
  }, [pathname])
  return (
    <div className="ap-carpeta pm-carpeta">
      <nav className="ap-carpeta-tabs" aria-label={aria} ref={tabs}>
        {items.map((t, i) => (
          <NavLink key={t.path} to={t.path} end={t.end} className={({ isActive }) => (isActive ? 'on' : '')} style={({ isActive }) => ({ zIndex: isActive ? items.length + 1 : items.length - i })}>{t.label}</NavLink>
        ))}
      </nav>
      <div className="ap-carpeta-hoja">{children}</div>
    </div>
  )
}

/* LAS CARPETAS DE «PLANILLAS»: sueldos, aguinaldo, prima (10/11/2026) y retroactivo (13/11/2026).
   Se pasa de una a otra sin perder el marco. */
const PLANILLAS = [
  { label: 'Sueldos', path: '/remuneracion/planilla' }, { label: 'Aguinaldo', path: '/remuneracion/aguinaldo' },
  { label: 'Prima', path: '/remuneracion/prima' }, { label: 'Retroactivo', path: '/remuneracion/retroactivo' },
]
export function PestanasPlanilla({ children }) {
  return <CarpetaRutas items={PLANILLAS} aria="Tipo de planilla">{children}</CarpetaRutas>
}

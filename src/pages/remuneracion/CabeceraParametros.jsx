import { NavLink } from 'react-router-dom'
import './remuneracion.css'

/* PARÁMETROS ES UNA SOLA ENTRADA DEL MENÚ, con sus grupos como pestañas.
   Pedido de Israel sobre la propuesta D (05/10/2026): el submenú con un renglón por parámetro
   quedaba largo; las pestañas horizontales —como las de «Planillas» en la propuesta A— lo
   resuelven sin esconder nada.

   CADA PESTAÑA ES SU PROPIA DIRECCIÓN y su propia pantalla, la misma de antes. Lo único que
   cambia arriba es el título común y esta fila; la forma de editar las escalas, los tramos y el
   historial con fecha queda exactamente como estaba. Por eso las pantallas no se juntan en un
   componente: cada una sigue siendo dueña de lo suyo.

   La UFV sigue dentro de RC-IVA, donde Israel pidió ponerla el 02/10. Aportes patronales se sumó
   el 06/10: no son descuentos, y por eso no van en esa pestaña. Y Aprobación, el mismo día: la
   cadena por la que pasa la planilla antes de quedar aprobada. */
const PESTANAS = [
  { label: 'Generales', path: '/remuneracion/parametros', end: true, n: 5 },
  // «Bonos de ley» desde el 17/10/2026: los de la empresa tienen su propio menú, «Bonos».
  { label: 'Bonos de ley', path: '/remuneracion/parametros/bonos', n: 2 },
  // «Descuentos de ley» desde el 04/11/2026: los de la empresa se configuran en Descuentos › Configuración.
  { label: 'Descuentos de ley', path: '/remuneracion/parametros/descuentos', n: 4 },
  { label: 'Aportes patronales', path: '/remuneracion/parametros/aportes-patronales', n: 2 },
  // 23/11/2026: cómo se valoran las horas, las faltas y los atrasos del paso «Novedades».
  { label: 'Horas y faltas', path: '/remuneracion/parametros/horas-y-faltas', n: 4 },
  // 23/11/2026 (D4): cómo viene el Excel del biométrico, para quien compra Planillas sin Asistencia.
  { label: 'Archivo de novedades', path: '/remuneracion/parametros/archivo-novedades', n: 2 },
  { label: 'RC-IVA', path: '/remuneracion/parametros/rc-iva', n: 2 },
  { label: 'Entidades', path: '/remuneracion/parametros/entidades', n: 3 },
  { label: 'Aprobación', path: '/remuneracion/parametros/aprobacion', n: 2 },
]

export default function CabeceraParametros({ children }) {
  return (
    <>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Parámetros</h1>
          <p className="pl-subtitle">Lo que se configura una vez, agrupado según la sección a la que pertenece.</p>
        </div>
      </div>
      <nav className="rm-tabs" aria-label="Grupos de parámetros">
        {PESTANAS.map(t => (
          <NavLink key={t.path} to={t.path} end={t.end} className={({ isActive }) => `rm-tab${isActive ? ' on' : ''}`}>
            {t.label} <span className="rm-tab-n">{t.n}</span>
          </NavLink>
        ))}
      </nav>
      {children && <p className="rm-que">{children}</p>}
    </>
  )
}

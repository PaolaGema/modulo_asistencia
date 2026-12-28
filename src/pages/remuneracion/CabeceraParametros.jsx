import { Cabecera, GrupoAjustes, Ajuste } from '../asistenciaPro/comunes'
import { CarpetaRutas } from './PestanasPlanilla'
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
   cadena por la que pasa la planilla antes de quedar aprobada.

   CARPETAS, COMO PARÁMETROS DE ASISTENCIA PRO (24/12/2026, la usuaria eligió la opción 1): con el nombre
   largo y el número entraban siete de nueve, y Entidades y Aprobación quedaban escondidas a la derecha.
   Con el nombre corto entran todas. Adentro, cada sección va en grupos (`GrupoAjustes`). `children` es
   lo que va en la hoja; `pie`, lo que flota abajo (el aviso de cambios sin guardar). */
const PESTANAS = [
  { label: 'Generales', path: '/remuneracion/parametros', end: true },
  // «Bonos de ley» desde el 17/10/2026: los de la empresa tienen su propio menú, «Bonos».
  { label: 'Bonos', path: '/remuneracion/parametros/bonos' },
  // «Descuentos de ley» desde el 04/11/2026: los de la empresa se configuran en Descuentos › Configuración.
  { label: 'Descuentos', path: '/remuneracion/parametros/descuentos' },
  { label: 'Aportes', path: '/remuneracion/parametros/aportes-patronales' },
  // 23/11/2026: cómo se valoran las horas, las faltas y los atrasos del paso «Novedades».
  { label: 'Horas y faltas', path: '/remuneracion/parametros/horas-y-faltas' },
  // 23/11/2026 (D4): cómo viene el Excel del biométrico, para quien compra Planillas sin Asistencia.
  { label: 'Novedades', path: '/remuneracion/parametros/archivo-novedades' },
  { label: 'RC-IVA', path: '/remuneracion/parametros/rc-iva' },
  { label: 'Entidades', path: '/remuneracion/parametros/entidades' },
  { label: 'Aprobación', path: '/remuneracion/parametros/aprobacion' },
]

export default function CabeceraParametros({ children, pie }) {
  return (
    <div className="ap-pagina">
      <Cabecera titulo="Parámetros" sub="Lo que se configura una vez y usa todo el módulo." />
      <CarpetaRutas items={PESTANAS} aria="Secciones de Parámetros">{children}</CarpetaRutas>
      {pie}
    </div>
  )
}

/* EL AVISO DE CAMBIOS SIN GUARDAR: aparece solo cuando hay algo que guardar. Con un error dice cuál es
   y no deja guardar. */
export function AvisoCambios({ n, error, onDescartar, onGuardar }) {
  if (!n) return null
  return (
    <div className="ap-aviso-cambios" role="status">
      <div>
        <span className="ap-aviso-txt"><i />{error || (n === 1 ? 'Tienes 1 cambio sin guardar' : `Tienes ${n} cambios sin guardar`)}</span>
        <button type="button" className="ap-aviso-descartar" onClick={onDescartar}>Descartar</button>
        <button type="button" className="ap-aviso-guardar" disabled={!!error} onClick={onGuardar}>Guardar cambios</button>
      </div>
    </div>
  )
}

/* El historial de una sección que se guarda entera (Horas y faltas, Novedades). */
export function HistorialParametros({ filas }) {
  if (!filas?.length) return null
  return (
    <GrupoAjustes titulo="Historial" desc="Quién cambió esta sección y cuándo." contar={false}>
      {filas.slice(0, 20).map((h, i) => <Ajuste key={i} titulo={h.cambios.join('. ')} desc={`${h.quien} · ${h.cuando.slice(0, 10).split('-').reverse().join('/')}`} />)}
    </GrupoAjustes>
  )
}

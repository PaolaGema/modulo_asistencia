import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import ZonaHRPhone from '../../components/layout/ZonaHRPhone'
import PanelCel from '../../components/layout/PanelCel'
import BeneficiosPhone from '../../components/layout/BeneficiosPhone'
import RemuneracionPhone from '../../components/layout/RemuneracionPhone'

/* ZONA HR — EL LANZADOR DE MÓDULOS (opción A de «Mi espacio web · Propuestas», 5 nov 2026).
   Es la Zona HR del teléfono, la misma pieza (`ZonaHRPhone`), a seis columnas y con `zoom`: el mismo
   buscador, el mismo aro menta, el número ámbar de lo que espera y el reloj de Mi asistencia. Mi asistencia
   y el calendario viven aquí, como en el teléfono; el menú deja Zona HR encendida mientras uno está en ellos.

   Cada destino del teléfono se traduce a su pantalla web. La vacación, el permiso y el trabajo remoto tienen
   su página (opción P2); los beneficios se abren en el panel del teléfono, a la derecha.
   El Organigrama es el de la persona (13 nov 2026: antes no abría para quien no administra). */
const ADMINISTRA = ['admin', 'manager', 'auxiliar']
/* Mis remuneraciones abre la del teléfono —boletas, RC-IVA, vacaciones y préstamos— en el panel, como los
   beneficios: así la web tiene lo mismo que el celular. */
const PANELES = { beneficios: 'Mis beneficios', remuneraciones: 'Mis remuneraciones' }
// La vacación, el permiso y el trabajo remoto se piden en su página, con la papeleta al lado (opción P2, 13 nov 2026).
const EN_PAGINA = ['vacacion', 'permiso', 'remoto']

export default function ZonaHR() {
  const { currentUser } = useUser()
  const navigate = useNavigate()
  const [panel, setPanel] = useState(null)
  const cerrar = () => setPanel(null)

  /* `con` son los pasos ya abiertos (un pedido, una carpeta, «¿Qué necesita?» › Permiso) que trae el
     buscador; viajan a la pantalla en el estado de la navegación, como `inicio` en el teléfono. */
  const navegar = (destino, con) => {
    if (PANELES[destino]) return setPanel(destino)
    const pedido = EN_PAGINA.includes(destino) ? destino : con?.find?.(x => EN_PAGINA.includes(x.p))?.p
    if (pedido) return navigate(`/mi-espacio/solicitar/${pedido}`, { state: { desde: 'zona' } })
    const ruta = {
      /* El organigrama de la persona (el árbol del teléfono), para todos. Dibujarlo es de Organización. */
      organigrama: '/mi-espacio/zona-hr/organigrama',
      onboarding: ADMINISTRA.includes(currentUser.role) ? '/onboarding' : '/mi-espacio/mi-onboarding',
      documentos: '/mi-espacio/zona-hr/documentos',
      solicitudes: '/mi-espacio/zona-hr/solicitudes',
      asistencia: '/mi-espacio/mi-asistencia',
      calendario: '/mi-espacio/calendario',
    }[destino]
    if (ruta) navigate(ruta, con ? { state: { inicio: con, clave: Date.now() } } : undefined)
  }

  return (
    <div className="content-scroll">
      <div style={{ zoom: 1.6, maxWidth: 720, margin: '0 auto' }}>
        <ZonaHRPhone web currentUser={currentUser} onNavegar={navegar} />
      </div>
      <PanelCel abierto={!!panel} onCerrar={cerrar} etiqueta={PANELES[panel]}>
        {panel === 'beneficios' && <BeneficiosPhone currentUser={currentUser} onVolver={cerrar} volverA="Zona HR" />}
        {panel === 'remuneraciones' && <RemuneracionPhone currentUser={currentUser} onSalir={cerrar} />}
      </PanelCel>
    </div>
  )
}

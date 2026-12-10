import { useLocation, useNavigate, useParams, Navigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { useAncho } from '../../hooks/useAncho'
import { MisSolicitudesPhone } from '../../components/layout/MisDocumentosPhone'
import MisDocumentosPhone from '../../components/layout/MisDocumentosPhone'
import OrganigramaPhone from '../../components/layout/OrganigramaPhone'
import SolicitarVacacionPhone from '../../components/layout/VacacionPhone'
import SolicitarPermisoPhone, { SolicitarRemotoPhone } from '../../components/layout/PermisoPhone'

/* ── LAS PANTALLAS DEL TELÉFONO EN LA WEB (13 nov 2026) ─────────────────────
   «Todo lo que el colaborador tiene en el celular lo tiene que tener en la web». Se montan las mismas piezas
   del teléfono, agrandadas con `zoom` (Mi espacio web = la barra del celular, 5 nov 2026).
   Con la ventana ancha se reparten en dos columnas, lista y detalle (opción B de «Colaborador web ·
   Propuestas»); con la ventana angosta son la columna del celular, tal cual.

   `location.state.inicio` trae los pasos ya abiertos cuando se llega desde el buscador de Zona HR o desde el
   Inicio (un pedido, una carpeta, «¿Qué necesita?»), igual que `inicio` en el teléfono. */
export function EnWeb({ children, dos = true }) {
  const ancho = useAncho()
  return (
    <div className="content-scroll">
      <div style={{ zoom: 1.6, width: '100%', maxWidth: dos && ancho ? 680 : 320, margin: '0 auto' }}>{children}</div>
    </div>
  )
}

/* La vacación, el permiso y el trabajo remoto se piden en su página (opción P2). */
const pedirEn = (navigate, desde) => tipo => navigate(`/mi-espacio/solicitar/${tipo}`, { state: { desde } })

export function MisSolicitudesWeb() {
  const { currentUser } = useUser()
  const navigate = useNavigate()
  const { state } = useLocation()
  return (
    <EnWeb>
      <MisSolicitudesPhone web key={`${currentUser.id}-${state?.clave || ''}`} currentUser={currentUser}
        onVolver={() => navigate(state?.desde === 'inicio' ? '/mi-espacio/mi-dia' : '/mi-espacio/zona-hr')}
        onPedir={pedirEn(navigate, 'solicitudes')}
        inicio={state?.inicio || null} />
    </EnWeb>
  )
}

export function MisDocumentosWeb() {
  const { currentUser } = useUser()
  const navigate = useNavigate()
  const { state } = useLocation()
  return (
    <EnWeb>
      <MisDocumentosPhone web key={`${currentUser.id}-${state?.clave || ''}`} currentUser={currentUser}
        onVolver={() => navigate('/mi-espacio/zona-hr')}
        inicio={state?.inicio || null}
        onPerfilDocs={() => navigate('/mi-espacio/perfil', { state: { vista: 'documentos' } })} />
    </EnWeb>
  )
}

/* El organigrama de la persona (el árbol O2 del teléfono): su área abierta y ella resaltada. Es una sola lista,
   así que va en una columna. El de toda la empresa, para dibujarlo y editarlo, sigue en Organización. */
export function OrganigramaWeb() {
  const { currentUser } = useUser()
  const navigate = useNavigate()
  const { state } = useLocation()
  const desdePerfil = state?.desde === 'perfil'
  return (
    <EnWeb dos={false}>
      <OrganigramaPhone currentUser={currentUser}
        volverA={desdePerfil ? 'Perfil' : 'Zona HR'}
        onSalir={() => navigate(desdePerfil ? '/mi-espacio/perfil' : '/mi-espacio/zona-hr')}
        onMiPerfil={() => navigate('/mi-espacio/perfil')} />
    </EnWeb>
  )
}

/* ── PEDIR, EN SU PÁGINA (opción P2, 13 nov 2026) ── el calendario a la izquierda y la papeleta a la derecha,
   armándose mientras se eligen los días. Vuelve a donde se abrió: el Inicio, Zona HR o Mis solicitudes. */
const ORIGEN = {
  inicio: ['Inicio', '/mi-espacio/mi-dia', 'Volver al inicio'],
  zona: ['Zona HR', '/mi-espacio/zona-hr', 'Volver a Zona HR'],
  solicitudes: ['Mis solicitudes', '/mi-espacio/zona-hr/solicitudes', 'Ver mis solicitudes'],
}
export function SolicitarWeb() {
  const { tipo } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const { currentUser } = useUser()
  const [texto, ruta, listo] = ORIGEN[state?.desde] || ORIGEN.inicio
  const props = { web: true, volverA: texto, onVolver: () => navigate(ruta), onListo: () => navigate(ruta), listoTexto: listo }
  const Formulario = { vacacion: SolicitarVacacionPhone, permiso: SolicitarPermisoPhone, remoto: SolicitarRemotoPhone }[tipo]
  if (!Formulario) return <Navigate to="/mi-espacio/zona-hr/solicitudes" replace />
  return <EnWeb><Formulario key={`${currentUser.id}-${tipo}`} {...props} /></EnWeb>
}


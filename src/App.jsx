import { BrowserRouter, Routes, Route, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import { ThemeProvider } from './context/ThemeContext'
import { RutaActivaProvider } from './context/RutaActivaContext'
import { ConfigProvider } from './context/ConfigContext'
import { OnboardingDataProvider } from './context/OnboardingDataContext'
import { UnsavedChangesProvider } from './context/UnsavedChangesContext'
import Layout from './components/layout/Layout'
import Home from './pages/inicio/Home'
import InicioWeb from './pages/inicio/InicioWeb'
import MiCalendarioWeb from './pages/inicio/MiCalendarioWeb'
import Calendario from './pages/calendario/Calendario'
import Dashboard from './pages/onboarding/Dashboard'
import Asignaciones from './pages/onboarding/Asignaciones'
import DetalleAsignacion from './pages/onboarding/DetalleAsignacion'
import Plantillas from './pages/onboarding/Plantillas'
import Conocimiento from './pages/onboarding/Conocimiento'
import Configuracion from './pages/onboarding/Configuracion'
import MiOnboarding from './pages/colaborador/MiOnboarding'
import MisAcompanados from './pages/onboarding/MisAcompanados'
import Chats from './pages/comunicacion/Chats'
import { Anuncios, Reconocimientos, Eventos, MensajesProgramados } from './pages/comunicacion/Proximamente'
import CanalesGrupos from './pages/comunicacion/CanalesGrupos'
import ZonaHR from './pages/colaborador/ZonaHR'
import Perfil from './pages/colaborador/Perfil'
import { MisSolicitudesWeb, MisDocumentosWeb, OrganigramaWeb, SolicitarWeb } from './pages/colaborador/EnWeb'
import Colaboradores from './pages/personas/Colaboradores'
import Modulos from './pages/configuracion/Modulos'
import InicioPro from './pages/asistenciaPro/InicioPro'
import HorariosPro from './pages/asistenciaPro/Horarios'
import HorarioEditorPro from './pages/asistenciaPro/HorarioEditor'
import GruposPro from './pages/asistenciaPro/Grupos'
import ProgramacionPro from './pages/asistenciaPro/Programacion'
import MarcacionesPro from './pages/asistenciaPro/Marcaciones'
import ProcesamientoPro from './pages/asistenciaPro/Procesamiento'
import RevisarPro from './pages/asistenciaPro/Revisar'
import ParametrosPro from './pages/asistenciaPro/Parametros'
import CalendarioPro from './pages/asistenciaPro/Calendario'
import MarcadoresPro from './pages/asistenciaPro/Marcadores'
import RostrosPro from './pages/asistenciaPro/Rostros'
import { AsistenciaProProvider } from './context/AsistenciaProContext'
import BandejaPro from './pages/asistenciaPro/Bandeja'
import PermisosPro from './pages/asistenciaPro/Permisos'
import VacacionesPro from './pages/asistenciaPro/Vacaciones'
import KardexVacacionesPro from './pages/asistenciaPro/KardexVacaciones'
import HorasExtraPro from './pages/asistenciaPro/HorasExtra'
import CompensacionesPro from './pages/asistenciaPro/Compensaciones'
import CambiosPro from './pages/asistenciaPro/Cambios'
import ReportesPro from './pages/asistenciaPro/Reportes'
import ColaboradorNuevo, { EditarColaborador } from './pages/personas/ColaboradorNuevo'
import ClientesExternos from './pages/personas/ClientesExternos'
import ConfiguracionFicha from './pages/personas/ConfiguracionFicha'
import ParametrosGenerales from './pages/remuneracion/ParametrosGenerales'
import Bonos from './pages/remuneracion/Bonos'
import Descuentos from './pages/remuneracion/Descuentos'
import AportesPatronales from './pages/remuneracion/AportesPatronales'
import Aprobacion from './pages/remuneracion/Aprobacion'
import RcIva from './pages/remuneracion/RcIva'
import InicioRemuneracion from './pages/remuneracion/InicioRemuneracion'
import Planillas from './pages/remuneracion/Planillas'
import PlanillaMes from './pages/remuneracion/PlanillaMes'
import AportesEspeciales, { AgregarPersona as AgregarAporteEspecial, AportePersona, ParaRevisar as AportesParaRevisar } from './pages/remuneracion/AportesEspeciales'
import ParametrosNovedades from './pages/remuneracion/ParametrosNovedades'
import ParametrosFormato from './pages/remuneracion/ParametrosFormato'
import VacSaldos from './pages/remuneracion/vacaciones/Saldos'
import VacKardexPersona from './pages/remuneracion/vacaciones/KardexPersona'
import VacHojaKardex from './pages/remuneracion/vacaciones/HojaKardex'
import VacRegistrar from './pages/remuneracion/vacaciones/Registrar'
import VacSolicitudes, { Solicitud as VacSolicitud } from './pages/remuneracion/vacaciones/Solicitudes'
import VacPapeleta from './pages/remuneracion/vacaciones/Papeleta'
import VacProgramacion, { Programar as VacProgramar } from './pages/remuneracion/vacaciones/Programacion'
import VacLote from './pages/remuneracion/vacaciones/Lote'
import VacTodas, { Vacacion as VacVacacion } from './pages/remuneracion/vacaciones/Todas'
import VacReportes, { Reporte as VacReporte } from './pages/remuneracion/vacaciones/Reportes'
import VacConfiguracion from './pages/remuneracion/vacaciones/Configuracion'
import Retiros from './pages/remuneracion/Retiros'
import Quinquenios from './pages/remuneracion/Quinquenios'
import ReportesIndemnizacion from './pages/remuneracion/ReportesIndemnizacion'
import BajasMedicas from './pages/remuneracion/BajasMedicas'
import CatalogoBonos from './pages/remuneracion/CatalogoBonos'
import EditorBono from './pages/remuneracion/EditorBono'
import CargaMensual, { CargaDeUnBono, MiCargaDeBonos } from './pages/remuneracion/CargaMensual'
import EntidadesRemuneracion from './pages/remuneracion/Entidades'
import CatalogoDescuentos from './pages/remuneracion/CatalogoDescuentos'
import EditorDescuento from './pages/remuneracion/EditorDescuento'
import CargaDescuentos, { CargaDeUnDescuento, MiCargaDeDescuentos } from './pages/remuneracion/CargaDescuentos'
import Prestamos, { Prestamo } from './pages/remuneracion/Prestamos'
import DescuentosIndividuales from './pages/remuneracion/DescuentosIndividuales'
import Anticipos from './pages/remuneracion/Anticipos'
import { QuincenaExcel, QuincenaGrupo } from './pages/remuneracion/QuincenaLote'
import DescuentosConfiguracion from './pages/remuneracion/DescuentosConfiguracion'
import BoletasMes from './pages/remuneracion/BoletasMes'
import Boleta from './pages/remuneracion/Boleta'
import BoletasPersona from './pages/remuneracion/BoletasPersona'
import ConfiguracionBoleta from './pages/remuneracion/ConfiguracionBoleta'
import MisBoletas from './pages/remuneracion/MisBoletas'
import VerificarBoleta from './pages/remuneracion/VerificarBoleta'
import RcIvaRegistro from './pages/remuneracion/RcIvaRegistro'
import RcIvaExcel from './pages/remuneracion/RcIvaExcel'
import RcIvaSaldos from './pages/remuneracion/RcIvaSaldos'
import RcIvaConfiguracion from './pages/remuneracion/RcIvaConfiguracion'
import MiRcIva from './pages/remuneracion/MiRcIva'
import Aguinaldo from './pages/remuneracion/Aguinaldo'
import AguinaldoPlanilla from './pages/remuneracion/AguinaldoPlanilla'
import AguinaldoConfiguracion from './pages/remuneracion/AguinaldoConfiguracion'
import Prima from './pages/remuneracion/Prima'
import PrimaPlanilla from './pages/remuneracion/PrimaPlanilla'
import PrimaConfiguracion from './pages/remuneracion/PrimaConfiguracion'
import Retroactivo from './pages/remuneracion/Retroactivo'
import RetroactivoConfiguracion from './pages/remuneracion/RetroactivoConfiguracion'
import RetroactivoPlanilla from './pages/remuneracion/RetroactivoPlanilla'
import { PendientesDescuentosProvider } from './pages/remuneracion/PorResolver'
import Subsidios from './pages/remuneracion/Subsidios'
import SubsidiosConfiguracion from './pages/remuneracion/SubsidiosConfiguracion'
import Organigrama from './pages/personas/Organigrama'
import DatosEmpresa from './pages/organizacion/DatosEmpresa'
import Sucursales from './pages/organizacion/Sucursales'
import SucursalDetalle from './pages/organizacion/SucursalDetalle'
import Estructura from './pages/organizacion/Estructura'
import { EJES } from './data/estructuraData'
import NodoDetalle from './pages/organizacion/NodoDetalle'
import ConfiguracionOrg from './pages/organizacion/ConfiguracionOrg'
import Mandos from './pages/organizacion/Mandos'
import Areas from './pages/organizacion/Areas'
import Cargos from './pages/organizacion/Cargos'
import Puestos from './pages/organizacion/Puestos'
import MisArchivos from './pages/archivos/MisArchivos'
import RecursosPersonas from './pages/archivos/RecursosPersonas'
import RecursosComunicacion from './pages/archivos/RecursosComunicacion'
import RecursosEvaluacion from './pages/archivos/RecursosEvaluacion'
import RolesPermisos from './pages/configuracion/RolesPermisos'
import { DocumentacionProvider } from './context/DocumentacionContext'
import DocLegajos from './pages/documentacion/Legajos'
import DocExpediente from './pages/documentacion/Expediente'
import DocEmitir from './pages/documentacion/Emitir'
import DocEditorPlantilla from './pages/documentacion/EditorPlantilla'
import DocContrato from './pages/documentacion/Contrato'
import DocRevisar from './pages/documentacion/Revisar'
import DocSolicitudes from './pages/documentacion/Solicitudes'
import DocAtender from './pages/documentacion/Atender'
import DocEnvios from './pages/documentacion/Envios'
import DocEnvio from './pages/documentacion/Envio'
import DocConfiguracion from './pages/documentacion/Configuracion'
import { AsistenciaProvider } from './context/AsistenciaContext'
import AtHoy from './pages/asistencia/Hoy'
import AtRegistro from './pages/asistencia/Registro'
import AtPersona from './pages/asistencia/Persona'
import AtLibroTema from './pages/asistencia/LibroTema'
import AtSolicitudes from './pages/asistencia/Solicitudes'
import AtConfiguracion from './pages/asistencia/Configuracion'
import MiAsistencia from './pages/colaborador/MiAsistencia'

/* Lleva un enlace viejo de Seguimiento (?pila=…) a donde quedó: lo que espera revisión tiene su
   pantalla; lo demás es Colaboradores visto por documento. */
function SeguimientoAColaboradores() {
  const [params] = useSearchParams()
  const pila = params.get('pila') || 'revision'
  return <Navigate to={pila === 'revision' ? '/documentos/expedientes/revisar' : `/documentos/expedientes?pend=${pila}&ver=documento`} replace />
}

/* Una dirección de antes, a la de ahora, con lo que traía detrás (el id, la carpeta, la consulta). */
/* La vieja pantalla «Envíos» se partió en dos (15 oct 2026): sus solicitudes van a Solicitudes y lo
   demás a Documentos emitidos. */
function EnviosViejo() {
  const { search } = useLocation()
  return <Navigate to={new URLSearchParams(search).get('ver') === 'solicitudes' ? '/documentos/solicitudes' : '/documentos/emitidos'} replace />
}

function CambiarPrefijo({ de, a }) {
  const { pathname, search } = useLocation()
  return <Navigate to={`${a}${pathname.slice(de.length)}${search}`} replace />
}

export default function App() {
  return (
    <ThemeProvider>
      <UserProvider>
      <OnboardingDataProvider>
      <ConfigProvider>
      <RutaActivaProvider>
      <UnsavedChangesProvider>
      <DocumentacionProvider>
      <AsistenciaProvider>
      <BrowserRouter>
        {/* Asistencia Pro vive en toda la app: Mi espacio marca y pide en Pro cuando la empresa la eligió. */}
        <AsistenciaProProvider>
        <Routes>
          {/* Lo personal vive junto y aparte de lo administrativo: Inicio y Onboarding
              quedaron solo para quien administra. Las rutas viejas siguen respondiendo
              —redirigen— porque hay enlaces y marcadores apuntando ahí. */}
          {/* Verificar una boleta por su QR (06/11/2026, P8): fuera del menú, como la ve un banco. */}
          <Route path="/verificar" element={<VerificarBoleta />} />
          <Route path="/verificar/:codigo" element={<VerificarBoleta />} />
          <Route path="/mi-espacio" element={<Layout />}>
            <Route index element={<Navigate to="/mi-espacio/mi-dia" replace />} />
            <Route path="mi-dia" element={<InicioWeb />} />
            {/* MI CALENDARIO: el de la persona —sus vacaciones y permisos, feriados, cumpleaños de
                su área—. El de toda la empresa sigue en Inicio, que es lo administrativo. */}
            <Route path="calendario" element={<MiCalendarioWeb />} />
            <Route path="mi-onboarding" element={<MiOnboarding />} />
            <Route path="mi-asistencia" element={<MiAsistencia />} />
            <Route path="acompanados" element={<MisAcompanados />} />
            {/* Las tres pestañas que el colaborador ya tenía en el móvil y no en escritorio.
                Ahora las tres existen aquí con su propia pantalla. */}
            <Route path="chats" element={<Chats />} />
            <Route path="zona-hr" element={<ZonaHR />} />
            {/* Cuelga de Zona HR, que es desde donde se abre: así el menú la deja encendida. */}
            <Route path="zona-hr/documentos" element={<MisDocumentosWeb />} />
            <Route path="zona-hr/solicitudes" element={<MisSolicitudesWeb />} />
            {/* El organigrama de la persona, como en el teléfono; el de la empresa sigue en Organización. */}
            <Route path="zona-hr/organigrama" element={<OrganigramaWeb />} />
            {/* Pedir vacación, permiso o trabajo remoto: su propia página, con la papeleta al lado (opción P2). */}
            <Route path="solicitar/:tipo" element={<SolicitarWeb />} />
            <Route path="perfil" element={<Perfil />} />
            {/* Quien carga los montos de un bono variable, o los aprueba antes de RRHH (Etapa 2). */}
            <Route path="carga-bonos" element={<MiCargaDeBonos />} />
            <Route path="montos-bonos" element={<Navigate to="/mi-espacio/carga-bonos" replace />} />
            {/* Lo mismo para los descuentos variables (Etapa 2, 20/10/2026). */}
            <Route path="carga-descuentos" element={<MiCargaDeDescuentos />} />
            {/* Las boletas de pago propias (Etapa 2, 20/10/2026): solo las publicadas. */}
            <Route path="boletas" element={<MisBoletas />} />
            <Route path="rc-iva" element={<MiRcIva />} />
          </Route>

          <Route path="/inicio" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="mi-dia" element={<Navigate to="/mi-espacio/mi-dia" replace />} />
            <Route path="calendario" element={<Calendario />} />
          </Route>
          <Route path="/calendario" element={<Navigate to="/inicio/calendario" replace />} />
          <Route path="/onboarding" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="asignaciones" element={<Asignaciones />} />
            <Route path="asignaciones/:id" element={<DetalleAsignacion />} />
            <Route path="plantillas" element={<Plantillas />} />
            <Route path="conocimiento" element={<Conocimiento />} />
            <Route path="configuracion" element={<Configuracion />} />
            <Route path="mi-onboarding" element={<Navigate to="/mi-espacio/mi-onboarding" replace />} />
            <Route path="acompanados" element={<Navigate to="/mi-espacio/acompanados" replace />} />
          </Route>
          {/* La estructura de la empresa dejó de colgar de "personas": es dato maestro del que
              ya dependen otros módulos. El organigrama se mudó aquí y su ruta vieja redirige,
              porque hay enlaces y marcadores apuntando a ella. */}
          <Route path="/organizacion" element={<Layout />}>
            <Route index element={<Navigate to="/organizacion/datos" replace />} />
            <Route path="datos" element={<DatosEmpresa />} />
            <Route path="sucursales" element={<Sucursales />} />
            {/* Crear y editar una sede tienen dirección propia: se enlaza, se marca y la
                flecha de atrás del navegador vuelve a la lista.

                LA DE CREAR AVISA POR PROP Y NO POR LA URL: es una ruta SIN `:id`, así que dentro
                del componente `useParams()` no trae nada y preguntarle a la dirección si dice
                "nueva" daba siempre que no. */}
            <Route path="sucursales/nueva" element={<SucursalDetalle nueva />} />
            <Route path="sucursales/:id" element={<SucursalDetalle />} />
            {/* YA NO SON UN ANEXO: estas dos pantallas ocupan en el menú el sitio de Sucursales
                y de Áreas, que salieron de él. Las rutas viejas siguen montadas —se llegan
                escribiendo la dirección— para poder comparar mientras dure la prueba, y los
                datos siguen separados: el árbol vive en su propia llave de localStorage. */}
            {/* LA RUTA VIEJA NO SE BORRA, REDIRIGE. «Estructura de negocio» era un eje con su
                pantalla y ahora es una pestaña de Estructura organizacional; un enlace guardado o un
                marcador tienen que seguir llegando a donde se mudó la lista, no a un 404. */}
            <Route path="negocio" element={<Navigate to="/organizacion/estructura?ver=negocios" replace />} />
            <Route path="distribucion" element={<Estructura eje={EJES.fisica} />} />
            <Route path="estructura" element={<Estructura eje={EJES.organizacional} />} />
            {/* LA FICHA DE UN NODO NO CUELGA DE NINGÚN EJE. Vivía en «estructura/:id», que es la
                ruta de la Estructura organizacional, así que crear una REGIONAL —que es del otro
                eje— marcaba en el menú la entrada equivocada. El nodo es de su tipo, no de la
                pantalla desde la que se llegó. */}
            <Route path="nodo/nuevo" element={<NodoDetalle nuevo />} />
            <Route path="nodo/:id" element={<NodoDetalle />} />
            <Route path="mandos" element={<Mandos />} />
            <Route path="configuracion" element={<ConfiguracionOrg />} />
            <Route path="areas" element={<Areas />} />
            <Route path="cargos" element={<Cargos />} />
            <Route path="puestos" element={<Puestos />} />
            <Route path="organigrama" element={<Organigrama />} />
          </Route>
          {/* COMUNICACIÓN: solo lo que RR.HH. administra. Los chats de cada uno viven en Mi espacio
              (también los de quien es de RR.HH., que además es colaborador); la ruta vieja redirige. */}
          <Route path="/comunicacion" element={<Layout />}>
            <Route index element={<Navigate to="/comunicacion/anuncios" replace />} />
            <Route path="chats" element={<Navigate to="/mi-espacio/chats" replace />} />
            <Route path="canales" element={<CanalesGrupos />} />
            <Route path="anuncios" element={<Anuncios />} />
            <Route path="reconocimientos" element={<Reconocimientos />} />
            <Route path="eventos" element={<Eventos />} />
            <Route path="programados" element={<MensajesProgramados />} />
          </Route>
          {/* REMUNERACIÓN, con el menú de la propuesta D (05/10/2026). La raíz lleva a la planilla,
              que es a lo que se entra casi siempre. Parámetros es UNA entrada con pestañas, y cada
              pestaña es su propia dirección con la misma pantalla de antes. Las direcciones viejas
              (/remuneracion/bonos, /descuentos, /rc-iva, /ufv) se redirigen para no romper enlaces. */}
          {/* Los pendientes de Descuentos se calculan una vez para todo Remuneración (11/11/2026): los
              leen el menú y la franja «Por resolver» de cada pantalla. */}
          <Route path="/remuneracion" element={<PendientesDescuentosProvider><Layout /></PendientesDescuentosProvider>}>
            <Route index element={<InicioRemuneracion />} />
            {/* La lista de meses y, adentro de cada uno, sus cinco pasos (`?paso=`). */}
            <Route path="planilla" element={<Planillas />} />
            <Route path="planilla/:periodo" element={<PlanillaMes />} />
            {/* Quién aporta distinto a la Gestora: jubilados y mayores de 65 (23/11/2026, D3). */}
            <Route path="aportes-especiales" element={<AportesEspeciales />} />
            {/* Páginas y no ventanas (14/12/2026): «Para revisar», «Agregar persona» y la página de
                cada persona, con las mismas preguntas y tasas que su ficha. */}
            <Route path="aportes-especiales/revisar" element={<AportesParaRevisar />} />
            <Route path="aportes-especiales/agregar" element={<AgregarAporteEspecial />} />
            <Route path="aportes-especiales/:personaId" element={<AportePersona />} />
            {/* El saldo de vacaciones de cada persona, con su kárdex (23/11/2026). */}
            {/* VACACIONES (05/12/2026, aviso 23): un submenú con pantallas completas, cada una con su dirección. */}
            <Route path="vacaciones" element={<Navigate to="/remuneracion/vacaciones/saldos" replace />} />
            <Route path="vacaciones/saldos" element={<VacSaldos />} />
            <Route path="vacaciones/saldos/:personaId" element={<VacKardexPersona />} />
            <Route path="vacaciones/saldos/:personaId/kardex" element={<VacHojaKardex />} />
            <Route path="vacaciones/registrar" element={<VacRegistrar />} />
            <Route path="vacaciones/solicitudes" element={<VacSolicitudes />} />
            <Route path="vacaciones/solicitudes/:id" element={<VacSolicitud />} />
            <Route path="vacaciones/solicitudes/:id/papeleta" element={<VacPapeleta />} />
            <Route path="vacaciones/programacion" element={<VacProgramacion />} />
            <Route path="vacaciones/programacion/nueva" element={<VacProgramar />} />
            <Route path="vacaciones/programacion/lote" element={<VacLote />} />
            <Route path="vacaciones/todas" element={<VacTodas />} />
            <Route path="vacaciones/todas/:id" element={<VacVacacion />} />
            <Route path="vacaciones/todas/:id/papeleta" element={<VacPapeleta />} />
            <Route path="vacaciones/reportes" element={<VacReportes />} />
            <Route path="vacaciones/reportes/:clave" element={<VacReporte />} />
            <Route path="vacaciones/configuracion" element={<VacConfiguracion />} />
            {/* Retiros y finiquito: el protocolo de retiro (23/11/2026, D9). */}
            <Route path="retiros" element={<Retiros />} />
            <Route path="retiros/:id" element={<Retiros />} />
            <Route path="quinquenio" element={<Quinquenios />} />
            <Route path="quinquenio/:id" element={<Quinquenios />} />
            <Route path="indemnizacion/reportes" element={<ReportesIndemnizacion />} />
            {/* Bajas médicas: un registro simple (23/11/2026, D11); antes, una pestaña de Subsidios. */}
            <Route path="bajas-medicas" element={<BajasMedicas />} />
            <Route path="parametros" element={<ParametrosGenerales />} />
            <Route path="parametros/bonos" element={<Bonos />} />
            <Route path="parametros/descuentos" element={<Descuentos />} />
            <Route path="parametros/aportes-patronales" element={<AportesPatronales />} />
            {/* Horas y faltas: cómo se valoran las novedades del mes (23/11/2026). */}
            <Route path="parametros/horas-y-faltas" element={<ParametrosNovedades />} />
            {/* Cómo viene el Excel del biométrico (23/11/2026, D4). */}
            <Route path="parametros/archivo-novedades" element={<ParametrosFormato />} />
            <Route path="parametros/aprobacion" element={<Aprobacion />} />
            <Route path="parametros/rc-iva" element={<RcIva />} />
            <Route path="parametros/entidades" element={<EntidadesRemuneracion />} />
            {/* El menú «Bonos» (Etapa 2): el catálogo —crear o editar un bono es su propia
                pantalla— y la carga mensual de los variables. Las rutas viejas redirigen. */}
            <Route path="bonos/catalogo" element={<CatalogoBonos />} />
            <Route path="bonos/catalogo/:id" element={<EditorBono />} />
            <Route path="bonos/carga" element={<CargaMensual />} />
            <Route path="bonos/carga/:id" element={<CargaDeUnBono />} />
            <Route path="bonos/empresa" element={<Navigate to="/remuneracion/bonos/catalogo" replace />} />
            <Route path="bonos/montos" element={<Navigate to="/remuneracion/bonos/carga" replace />} />
            {/* El menú «Descuentos» (Etapa 2, 20/10/2026): el catálogo con su editor, la carga
                mensual de los variables, los préstamos, los descuentos a una persona y los
                anticipos. */}
            <Route path="descuentos/catalogo" element={<CatalogoDescuentos />} />
            <Route path="descuentos/catalogo/:id" element={<EditorDescuento />} />
            <Route path="descuentos/carga" element={<CargaDescuentos />} />
            <Route path="descuentos/carga/:id" element={<CargaDeUnDescuento />} />
            <Route path="descuentos/prestamos" element={<Prestamos />} />
            <Route path="descuentos/prestamos/:id" element={<Prestamo />} />
            <Route path="descuentos/individuales" element={<DescuentosIndividuales />} />
            <Route path="descuentos/anticipos" element={<Anticipos />} />
            {/* 05/11/2026: la quincena a muchas personas, en pantalla entera. */}
            <Route path="descuentos/anticipos/grupo" element={<QuincenaGrupo />} />
            <Route path="descuentos/anticipos/excel" element={<QuincenaExcel />} />
            {/* 04/11/2026: lo de la empresa salió de Parámetros › Descuentos a su menú. */}
            <Route path="descuentos/configuracion" element={<DescuentosConfiguracion />} />
            {/* El menú «Boletas de pago» (Etapa 2, 20/10/2026): las del mes, una boleta, por persona
                y la configuración. La boleta es la planilla aprobada vista por una persona. */}
            <Route path="boletas" element={<BoletasMes />} />
            <Route path="boletas/persona" element={<BoletasPersona />} />
            <Route path="boletas/configuracion" element={<ConfiguracionBoleta />} />
            <Route path="boletas/:periodo/:id" element={<Boleta />} />
            {/* El menú «RC-IVA» (Etapa 2, 22/10/2026): el registro del Formulario 110 por mes, los
                saldos a favor y la configuración. «rc-iva» suelto sigue llevando a Parámetros. */}
            <Route path="rc-iva/registro" element={<RcIvaRegistro />} />
            <Route path="rc-iva/registro/excel" element={<RcIvaExcel />} />
            <Route path="rc-iva/saldos" element={<RcIvaSaldos />} />
            <Route path="rc-iva/configuracion" element={<RcIvaConfiguracion />} />
            {/* «Pagos anuales › Aguinaldo» (09/11/2026): la lista por gestión, su configuración —en
                su sección, no en Parámetros— y cada planilla con sus tres pasos (`?paso=`). */}
            {/* «Subsidios» (16/11/2026): bajas médicas, maternidad, planilla de incapacidad y saldo con
                la Caja, como pestañas; la configuración, en su sección. */}
            <Route path="subsidios" element={<Navigate to="/remuneracion/subsidios/maternidad" replace />} />
            <Route path="subsidios/bajas" element={<Navigate to="/remuneracion/bajas-medicas" replace />} />
            <Route path="subsidios/configuracion" element={<SubsidiosConfiguracion />} />
            <Route path="subsidios/:tab" element={<Subsidios />} />
            <Route path="aguinaldo" element={<Aguinaldo />} />
            <Route path="aguinaldo/configuracion" element={<AguinaldoConfiguracion />} />
            <Route path="aguinaldo/:gestion" element={<AguinaldoPlanilla />} />
            {/* «Pagos anuales › Prima» (10/11/2026): la lista por gestión, su configuración —solo el
                cierre— y cada planilla con sus cuatro pasos; «2026-2» es la segunda prima (D1). */}
            <Route path="prima" element={<Prima />} />
            <Route path="prima/configuracion" element={<PrimaConfiguracion />} />
            <Route path="prima/:clave" element={<PrimaPlanilla />} />
            {/* «Pagos anuales › Retroactivo» (13/11/2026): la lista por gestión, su configuración —a quién
                no se le sube el haber (D3)— y cada planilla con sus cuatro pasos. */}
            <Route path="retroactivo" element={<Retroactivo />} />
            <Route path="retroactivo/configuracion" element={<RetroactivoConfiguracion />} />
            <Route path="retroactivo/:gestion" element={<RetroactivoPlanilla />} />
            <Route path="bonos" element={<Navigate to="/remuneracion/parametros/bonos" replace />} />
            <Route path="descuentos" element={<Navigate to="/remuneracion/parametros/descuentos" replace />} />
            <Route path="rc-iva" element={<Navigate to="/remuneracion/parametros/rc-iva" replace />} />
            <Route path="ufv" element={<Navigate to="/remuneracion/parametros/rc-iva" replace />} />
          </Route>
          <Route path="/personas" element={<Layout />}>
            <Route path="colaboradores" element={<Colaboradores />} />
            {/* DAR DE ALTA TIENE DIRECCIÓN PROPIA, y el paso viaja en la consulta:
                `?paso=contrato` se enlaza, se marca y la flecha de atrás retrocede de paso en
                paso. Va ANTES que cualquier `:id` que llegue después, para que "nuevo" no se lea
                como el identificador de un colaborador que no existe. */}
            <Route path="colaboradores/nuevo" element={<ColaboradorNuevo />} />
            <Route path="colaboradores/:id/editar" element={<EditarColaborador />} />
            <Route path="clientes-externos" element={<ClientesExternos />} />
            <Route path="configuracion/ficha" element={<ConfiguracionFicha />} />
            <Route path="organigrama" element={<Navigate to="/organizacion/organigrama" replace />} />
          </Route>
          {/* DOCUMENTACIÓN (PRD v1.0), EN /documentos: /documentacion ya lo ocupa documentacion.html,
              la documentación de la maqueta, y el servidor de desarrollo la sirve primero. Las rutas siguen el menú por tarea de 11.2; el expediente
              lleva el id de la persona y no uno propio, porque un expediente ES una persona. */}
          {/* DOCUMENTACIÓN v3: TRES PUERTAS, como BambooHR, Humand y Talana. LEGAJOS guarda lo de cada
              persona —sus carpetas, lo que falta, lo que espera revisión—; ENVÍOS es todo lo que la
              empresa le mandó a su gente y lo que su gente le pidió; CONFIGURACIÓN, las carpetas y las
              plantillas. Lo demás —revisar, un contrato— cuelga de una de las
              tres, para que el menú encienda siempre la puerta por la que se entró. */}
          <Route path="/documentos" element={<Layout />}>
            <Route index element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="expedientes" element={<DocLegajos />} />
            <Route path="expedientes/carga" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="expedientes/reportes" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="expedientes/contrato/:id" element={<DocContrato />} />
            <Route path="expedientes/revisar" element={<DocRevisar />} />
            <Route path="expedientes/:id" element={<DocExpediente />} />
            {/* Cada carpeta del legajo es una página: se enlaza y la flecha de atrás vuelve. */}
            <Route path="expedientes/:id/:carpeta" element={<DocExpediente />} />
            <Route path="solicitudes" element={<DocSolicitudes />} />
            <Route path="solicitudes/atender" element={<Navigate to="/documentos/solicitudes" replace />} />
            <Route path="solicitudes/:id" element={<DocAtender />} />
            <Route path="emitidos" element={<DocEnvios />} />
            <Route path="emitidos/nuevo" element={<DocEmitir />} />
            <Route path="emitidos/:id" element={<DocEnvio />} />
            <Route path="envios" element={<EnviosViejo />} />
            <Route path="envios/*" element={<CambiarPrefijo de="/documentos/envios" a="/documentos/emitidos" />} />
            <Route path="configuracion" element={<DocConfiguracion />} />
            <Route path="configuracion/plantillas/:id" element={<DocEditorPlantilla />} />
            {/* LAS DIRECCIONES DE ANTES siguen respondiendo y llevan a donde quedó lo suyo, con lo que
                traían detrás: un enlace guardado a un expediente cae en ese mismo legajo. */}
            <Route path="colaboradores/*" element={<CambiarPrefijo de="/documentos/colaboradores" a="/documentos/expedientes" />} />
            <Route path="legajos/*" element={<CambiarPrefijo de="/documentos/legajos" a="/documentos/expedientes" />} />
            <Route path="contratos/*" element={<CambiarPrefijo de="/documentos/contratos" a="/documentos/expedientes/contrato" />} />
            <Route path="emitir" element={<CambiarPrefijo de="/documentos/emitir" a="/documentos/emitidos/nuevo" />} />
            <Route path="emitidos/lotes/*" element={<CambiarPrefijo de="/documentos/emitidos/lotes" a="/documentos/emitidos" />} />
            <Route path="bandeja" element={<Navigate to="/documentos/solicitudes" replace />} />
            <Route path="por-revisar" element={<Navigate to="/documentos/expedientes/revisar" replace />} />
            <Route path="carga-masiva" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="lote" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="reportes" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="seguimiento" element={<SeguimientoAColaboradores />} />
            <Route path="panel" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="configuracion/tipos" element={<Navigate to="/documentos/configuracion" replace />} />
            <Route path="configuracion/modelos/*" element={<CambiarPrefijo de="/documentos/configuracion/modelos" a="/documentos/configuracion/plantillas" />} />
            <Route path="configuracion/modelos" element={<Navigate to="/documentos/configuracion?ver=plantillas" replace />} />
            <Route path="configuracion/avisos" element={<Navigate to="/documentos/configuracion?ver=avisos" replace />} />
            <Route path="configuracion/requisitos" element={<Navigate to="/documentos/expedientes" replace />} />
            <Route path="configuracion/parametros" element={<Navigate to="/documentos/configuracion?ver=avisos" replace />} />
          </Route>
          {/* ASISTENCIA. Marca contra los lugares de Organización —sucursales y centros de trabajo— y
              agrupa por unidad organizacional. «Hoy» abre el módulo porque es lo que se mira todos
              los días; el libro, las incidencias y el cierre son el trabajo de RR.HH. con lo que pasó. */}
          <Route path="/asistencia" element={<Layout />}>
            <Route index element={<AtHoy />} />
            <Route path="registro" element={<AtRegistro />} />
            <Route path="persona/:id" element={<AtPersona />} />
            {/* Incidencias pasó a ser los temas del Libro: Faltas, Retrasos y descansos, Salidas sin marcar,
                Marcaciones rechazadas y Fuera de horario. La dirección vieja lleva a Faltas. */}
            <Route path="registro/:tema" element={<AtLibroTema />} />
            <Route path="incidencias" element={<Navigate to="/asistencia/registro/faltas" replace />} />
            <Route path="solicitudes" element={<AtSolicitudes />} />
            <Route path="horas-extra" element={<Navigate to="/asistencia/solicitudes?ver=horas-extra" replace />} />
            <Route path="cierre" element={<Navigate to="/asistencia" replace />} />
            <Route path="configuracion" element={<AtConfiguracion />} />
          </Route>
          {/* ASISTENCIA PRO: módulo aparte; se ve solo si la empresa lo eligió (Configuración › Módulos). */}
          <Route path="/asistencia-pro" element={<Layout />}>
            <Route index element={<InicioPro />} />
            <Route path="horarios" element={<HorariosPro />} />
            <Route path="horarios/:id" element={<HorarioEditorPro />} />
            <Route path="grupos" element={<GruposPro />} />
            <Route path="programacion" element={<ProgramacionPro />} />
            <Route path="marcaciones" element={<MarcacionesPro />} />
            <Route path="rostros" element={<RostrosPro />} />
            <Route path="bandeja" element={<BandejaPro />} />
            <Route path="permisos" element={<PermisosPro />} />
            <Route path="vacaciones" element={<VacacionesPro />} />
            <Route path="vacaciones/saldos/:colabId" element={<KardexVacacionesPro />} />
            <Route path="horas-extra" element={<HorasExtraPro />} />
            <Route path="compensaciones" element={<CompensacionesPro />} />
            <Route path="cambios" element={<CambiosPro />} />
            <Route path="reportes" element={<ReportesPro />} />
            <Route path="procesamiento" element={<ProcesamientoPro />} />
            <Route path="procesamiento/:periodoId/:regionalId/:colabId" element={<RevisarPro />} />
            <Route path="parametros" element={<ParametrosPro />} />
            <Route path="calendario" element={<CalendarioPro />} />
            <Route path="marcadores" element={<MarcadoresPro />} />
          </Route>
          <Route path="/archivos" element={<Layout />}>
            <Route index element={<MisArchivos />} />
            <Route path="onboarding" element={<Conocimiento />} />
            <Route path="personas" element={<RecursosPersonas />} />
            <Route path="comunicacion" element={<RecursosComunicacion />} />
            <Route path="evaluacion" element={<RecursosEvaluacion />} />
          </Route>
          {/* CONFIGURACIÓN DEL SISTEMA. Nace con una sola pantalla —Roles y permisos— y por eso
              la raíz redirige a ella: un módulo con una sola puerta no necesita recibidor. Aquí
              entrarán después las preferencias de la empresa y las integraciones.

              NO SE CONFUNDE con «Organización → Configuración», que decide qué NIVELES usa la
              empresa: eso es la forma del árbol y es dato de la organización. Esto es quién
              puede hacer qué, que es del sistema. */}
          <Route path="/configuracion" element={<Layout />}>
            <Route index element={<Navigate to="/configuracion/roles" replace />} />
            <Route path="roles" element={<RolesPermisos />} />
            <Route path="modulos" element={<Modulos />} />
          </Route>
          {/* EL LINK ABRE EN ASISTENCIA PRO (pedido el 29 dic 2026), y también una dirección que no existe. */}
          <Route path="*" element={<Navigate to="/asistencia-pro" replace />} />
        </Routes>
        </AsistenciaProProvider>
      </BrowserRouter>
      </AsistenciaProvider>
      </DocumentacionProvider>
      </UnsavedChangesProvider>
      </RutaActivaProvider>
      </ConfigProvider>
      </OnboardingDataProvider>
      </UserProvider>
    </ThemeProvider>
  )
}

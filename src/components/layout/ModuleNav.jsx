import { Fragment, useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { EJES, vistasDeEje, tipoDe } from '../../data/estructuraData'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { rostroPorAprobar } from '../../data/asistenciaData'
import { ScanFace, MonitorSmartphone, ChevronRight, FileText, Clock, Palmtree, Timer, Hourglass, Repeat, Fingerprint, Calculator, CalendarDays, Handshake, LayoutDashboard, Users, Route, Rocket, BookOpen, Settings, ShieldCheck, UserRound, Building2, Folder, MessageCircleMore, ClipboardCheck, Info, ChevronsLeft, ChevronsRight, Calendar, HeartHandshake, MapPin, Network, LayoutGrid, Megaphone, Award, CalendarClock, Send, Workflow, FolderOpen, SlidersHorizontal, Inbox, Radio, BookOpenCheck, Home, MessageCircle, User, PlusCircle, MinusCircle, Percent, Wallet, Receipt, Landmark, Gift, Baby, DoorOpen, TreePalm, FileBarChart } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useMisPedidos } from '../../hooks/useMisPedidos'
import { useUser } from '../../context/UserContext'
import { useTheme } from '../../context/ThemeContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useDocumentacion } from '../../context/DocumentacionContext'
import { versionActual } from '../../data/documentacionData'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { LLAVE_BONOS_EMPRESA, bonosQueCarga, bonosQueAprueba } from '../../data/remuneracion/bonosEmpresa'
import { LLAVE_DESCUENTOS_EMPRESA } from '../../data/remuneracion/descuentosEmpresa'
import { CuentaMenu, usePendientesDescuentos } from '../../pages/remuneracion/PorResolver'
import { usePersonasConUbicacion } from '../../pages/remuneracion/bonosComunes'
import { useParteRevision, enParte } from '../asistenciaPro/partes'

const sectionInfo = {
  'Administración': 'Las pantallas con las que se administra este módulo.',
  'Mi espacio': 'Todo lo suyo, igual que en la app del celular.',
  'Empresa': 'Quién es la empresa, dónde está y cómo se organiza por dentro. Se define una vez y casi no se toca.',
  'Puestos y personas': 'Los cargos, las plazas y el dibujo. De aquí sacan Onboarding y Evaluación el área y el cargo de cada persona.',
  'Sistema': 'Cómo se comporta Souly para toda la empresa. Se decide una vez y afecta a todos los módulos.',
  'Asistencia': 'Hoy: lo que pasa en vivo. Libro: cada jornada y, por tema, faltas, retrasos, salidas sin marcar, marcaciones rechazadas y fuera de horario. Solicitudes: vacaciones, permisos, horas extra y correcciones.',
  'Documentación': 'Expedientes: lo de cada persona. Solicitudes: lo que la gente pide a RR.HH. Documentos emitidos: lo que la empresa le envió. Configuración: carpetas y plantillas.',
}
const sectionInfoTitle = {
  'Administración': 'Administración',
  'Mi espacio': 'Mi espacio',
  'Empresa': 'Empresa',
  'Puestos y personas': 'Puestos y personas',
  'Sistema': 'Sistema',
  'Documentación': 'Documentación',
  'Asistencia': 'Asistencia',
}

/* El calendario de la empresa entra aquí y no en «Mi espacio»: lo que muestra son cumpleaños,
   aniversarios, evaluaciones y campañas de TODA la plantilla —agenda administrativa, no agenda
   propia—, y el Dashboard de Inicio ya enlazaba a él. Por eso tampoco se llama «Mi calendario»:
   el «mi» del colaborador vivirá dentro de Zona HR. */
const inicioNav = [
  { section: 'Administración', items: [
    { label: 'Dashboard', path: '/inicio', icon: LayoutDashboard, end: true },
    { label: 'Calendario', path: '/inicio/calendario', icon: Calendar },
  ]},
]

/* MI ESPACIO = LA BARRA DEL TELÉFONO (opción A de «Mi espacio web · Propuestas», 5 nov 2026). Es el
   mismo colaborador entre por donde entre, así que la web tiene las mismas cinco puertas, con los mismos
   nombres e íconos y en el mismo orden. Mi asistencia y el calendario ya no son puertas propias: viven en
   Zona HR, como en el teléfono, y mientras uno está en ellas Zona HR queda encendida (`tambien`).
   Zona HR lleva el número de lo que espera algo de la persona (sus solicitudes y documentos por hacer). */
const miEspacioItems = cuentaZona => [
  { label: 'Inicio', path: '/mi-espacio/mi-dia', icon: Home },
  { label: 'Onboarding', path: '/mi-espacio/mi-onboarding', icon: Route },
  // «Chat», no «Comunicación» (10 dic 2026): aquí solo están las conversaciones; Comunicación es el
  // módulo de RR.HH. (anuncios, canales y grupos). Adentro, estilo Slack.
  { label: 'Chat', path: '/mi-espacio/chats', icon: MessageCircle },
  { label: 'Zona HR', path: '/mi-espacio/zona-hr', icon: LayoutGrid, cuenta: cuentaZona, tambien: ['/mi-espacio/mi-asistencia', '/mi-espacio/calendario', '/mi-espacio/boletas', '/mi-espacio/rc-iva'] },
  { label: 'Perfil', path: '/mi-espacio/perfil', icon: User },
]

const miEspacioNav = cuentaZona => [
  { section: 'Mi espacio', items: miEspacioItems(cuentaZona) },
]

// El buddy suma a los suyos las personas que acompaña: acompaña, no supervisa. Va después de las
// cinco puertas, que son las mismas para todos.
const miEspacioBuddyNav = cuentaZona => [
  { section: 'Mi espacio', items: [
    ...miEspacioItems(cuentaZona),
    { label: 'Mis acompañados', path: '/mi-espacio/acompanados', icon: HeartHandshake },
  ]},
]

const onboardingAdminNav = [
  { section: 'Administración', items: [
    { label: 'Dashboard', path: '/onboarding', icon: LayoutDashboard, end: true },
    { label: 'Seguimiento', path: '/onboarding/asignaciones', icon: Users },
    { label: 'Rutas', path: '/onboarding/plantillas', icon: Route },
    { label: 'Recursos corporativos', path: '/onboarding/conocimiento', icon: BookOpen },
    { label: 'Configuración avanzada', path: '/onboarding/configuracion', icon: Settings },
  ]},
]

const onboardingManagerNav = [
  { section: 'Administración', items: [
    { label: 'Dashboard', path: '/onboarding', icon: LayoutDashboard, end: true },
    { label: 'Seguimiento', path: '/onboarding/asignaciones', icon: Users },
    { label: 'Rutas', path: '/onboarding/plantillas', icon: Route },
  ]},
]

/* ORGANIZACIÓN: el dato maestro de la empresa, fuera de "Gestión de personas".
   Va partido en dos porque son dos ritmos distintos: "Empresa" se llena el primer día y
   después se mira una vez al año; "Estructura" se toca cada vez que alguien crea un área o
   abre una plaza.

   Dentro de Estructura el orden es el del modelo, de lo general a lo concreto: el ÁREA agrupa,
   el CARGO es la definición del rol —"Ejecutiva Comercial"— y el PUESTO es la silla, con su
   código y su sede. El organigrama va último porque no es un editor más: es la vista de todo
   lo anterior junto. */
/* La segunda entrada cambia de nombre según dónde estés parado. Con el ámbito en «todas» es la
   LISTA de las ocho sedes; parado en Cochabamba es la FICHA de Cochabamba, porque la lista de las
   otras siete no contesta ninguna pregunta que tengas ahí.

   «Datos de la empresa» NO se va al estar en una sede: la razón social y el NIT siguen siendo
   verdad en Cochabamba y quien administra ahí los necesita. Es la regla del ámbito —recorta lo que
   ocurre, no lo que se define—; lo que sobra es la lista, no la identidad de la empresa. */
/* Las opciones de cada eje salen de los niveles que la empresa encendió en Configuración: el
   menú es una CONSECUENCIA del modelo y no una lista escrita a mano que se desincroniza.

   LO APAGADO NO SE MUESTRA. Salía en gris para que nadie diera por roto el programa al no
   encontrar algo que vio ayer, y eso tenía sentido cuando los niveles NACÍAN apagados: nadie
   había elegido ese estado. Ahora nacen todos encendidos, así que apagar es un acto deliberado
   —y una decisión del usuario se respeta escondiéndolo, no discutiéndosela cada día en gris—.
   Quien lo apagó sabe dónde está el interruptor: acaba de usarlo. */
function opcionesDeEje(ejeKey, niveles, busqueda, enRuta, tipoFicha) {
  const eje = EJES[ejeKey]
  const encendidas = vistasDeEje(ejeKey, niveles)

  /* NADA SE MARCA SI NO SE ESTÁ EN ESE EJE.
     Sin `?ver` en la dirección la pantalla abre en la primera opción, así que el menú tiene que
     marcar esa misma —si no, entrar por la entrada del eje dejaba las tres apagadas mientras la
     tabla mostraba una—. Pero ese respaldo se aplicaba SIEMPRE, incluso estando en otra
     pantalla: parado en «Datos de la empresa», con el grupo desplegado, «Regionales» salía
     marcada como si estuvieras dentro. Ahora el respaldo solo vale si la ruta es la del eje. */
  const puesta = new URLSearchParams(busqueda).get('ver')
  /* En la ficha de un nodo se marca la vista que LISTA ese tipo: editando una sucursal, sigue
     iluminada «Sucursales», que es de donde saliste y a donde vuelves. */
  const porFicha = tipoFicha ? encendidas.find(v => v.tipos.includes(tipoFicha))?.key : null
  const activa = porFicha || (!enRuta ? null
    : encendidas.some(v => v.key === puesta) ? puesta
      : encendidas[0]?.key)

  /* LOS CATÁLOGOS DEL EJE, AL FINAL Y EN EL MISMO SUBMENÚ.
     Los niveles de mando y los tipos de cargo no son nodos del árbol —no cuelgan de nada— pero
     pertenecen a este eje: son la otra mitad de «cómo se organiza el trabajo», y sin ellos un
     cargo no se puede terminar de definir. Vivían declarados en `EJES` y no los dibujaba nadie,
     así que la única forma de llegar era saber que estaban en Configuración.

     Se llegan desde acá porque es acá donde alguien los va a buscar, y siguen viviendo allá
     porque son una decisión que se toma una vez, no un dato de todos los días. */
  const catalogos = (eje.catalogos || []).map(c => ({
    label: c.label,
    path: c.path,
    // Nunca marcados: llevan a Configuración, que tiene su propia entrada en el menú.
    activa: false,
  }))

  return [
    ...encendidas.map(v => ({
      label: v.label,
      path: `${eje.ruta}?ver=${v.key}`,
      activa: v.key === activa,
    })),
    ...catalogos,
  ]
}

/* SE ACABÓ EL ANEXO. Las pantallas del árbol dejaron de ser una prueba al costado y ocupan
   el sitio de lo que reemplazan: «Sucursales» y «Áreas» se fueron porque una sucursal y un área
   ahora son NIVELES —dentro de Distribución física y de Estructura organizacional— y tenerlas en
   los dos lados obligaba a adivinar cuál mandaba.

   ÁREA ERA EL NOMBRE DE LA PANTALLA, NO DEL CONCEPTO. Se llama «Unidades organizacionales»
   porque un área y una sub-área son la misma cosa con distinta profundidad, y porque la empresa
   que le dice «Departamento» a lo suyo renombra ese peldaño y la entrada del menú la sigue: era
   justamente lo que una entrada fija llamada «Áreas» no podía hacer.

   Las dos siguen teniendo su ruta y se llegan escribiéndola, para poder comparar. Lo que se
   quita es la puerta del menú, que es lo que obligaba a elegir.

   La segunda sección se llamaba «Estructura» y ya no puede: ahora hay una PANTALLA que se llama
   Estructura organizacional, y una sección y una pantalla con el mismo nombre no se leen. Se
   llama por lo que de verdad hay dentro. */
const organizacionNav = () => [
  { section: 'Empresa', items: [
    { label: 'Datos de la empresa', path: '/organizacion/datos', icon: Building2 },
    { label: 'Estructura física', path: '/organizacion/distribucion', icon: MapPin, eje: 'fisica' },
    { label: 'Estructura organizacional', path: '/organizacion/estructura', icon: Workflow, eje: 'organizacional' },
  ]},
  /* «Cargos» y «Puestos» también salieron de acá: ahora es una vista de Estructura organizacional, junto a las
     unidades. Es el mismo caso que Sucursales y Áreas —la ruta vieja sigue montada— y con un
     motivo extra: la pantalla vieja no podía CREAR un cargo. Deducía el catálogo agrupando los
     puestos por nombre, así que un cargo sin puesto no existía en ningún sitio. */
  { section: 'Puestos y personas', items: [
    { label: 'Organigrama', path: '/organizacion/organigrama', icon: Network },
    { label: 'Configuración', path: '/organizacion/configuracion', icon: Settings },
  ]},
]

/* COMUNICACIÓN: el lado administrativo del muro. Aquí se REDACTA lo que en Mi día se lee y se arman
   los canales y grupos oficiales. Los chats de cada uno no están aquí: viven en Mi espacio, también
   los de quien es de RR.HH. (decisión «dividir», 30 oct 2026). */
const comunicacionNav = [
  { section: 'Administración', items: [
    { label: 'Gestión de anuncios', path: '/comunicacion/anuncios', icon: Megaphone },
    { label: 'Reconocimientos', path: '/comunicacion/reconocimientos', icon: Award },
    { label: 'Gestión de eventos', path: '/comunicacion/eventos', icon: CalendarClock },
    { label: 'Mensajes programados', path: '/comunicacion/programados', icon: Send },
    { label: 'Canales y grupos', path: '/comunicacion/canales', icon: Radio },
  ]},
]

const personasNav = [
  { section: 'Administración', items: [
    { label: 'Colaboradores', path: '/personas/colaboradores', icon: UserRound, end: true },
    { label: 'Clientes externos', path: '/personas/clientes-externos', icon: Handshake },
  ]},
  /* La ficha a la medida de la empresa: qué secciones usa y qué edita el colaborador. Aparte y
     abajo, como en los demás módulos: se entra a decidir y se sale. */
  { section: 'Configuración', items: [
    { label: 'Ficha del colaborador', path: '/personas/configuracion/ficha', icon: SlidersHorizontal },
  ]},
]

/* ── DOCUMENTACIÓN: POR TAREA, NO POR TIPO DE DOCUMENTO (PRD 11.2) ──
   El Salar ordena el menú por familia —digitales, certificados, memorándums, contratos— y obliga
   a saber de antemano en cuál vive el finiquito. Acá se ordena por lo que la persona vino a
   hacer: buscar a un colaborador y ver sus documentos, atender solicitudes, emitir y sacar un
   reporte. La configuración va aparte y abajo, porque se entra a decidir y se sale.

   SIETE ENTRADAS Y NO ONCE (revisión del módulo). El panel de cumplimiento vive ahora arriba de
   la lista de colaboradores; los requisitos, en el expediente de cada persona; los parámetros,
   junto a los tipos de documento; y la puesta en marcha se fue: repetía, con enlaces, lo que
   las demás pantallas ya dicen. Seguimiento también se fue: es Colaboradores visto por documento. */
/* DOCUMENTACIÓN: CUATRO PUERTAS (15 oct 2026). Expedientes guarda lo de cada persona; Solicitudes,
   lo que la gente le pide a RR.HH., con plazo; Documentos emitidos, lo que la empresa le mandó a su
   gente; Configuración, las carpetas y las plantillas. Son las mismas palabras que ve el
   colaborador (Mis solicitudes, De RR.HH.). El contador dice dónde hay trabajo: lo que espera
   revisión en Expedientes y los pedidos sin responder en Solicitudes. */
/* Las entradas que tienen subsecciones fijas (`subs`), para abrirlas al entrar. */
const RUTAS_CON_SUBS = ['/documentos/configuracion', '/asistencia/configuracion', '/asistencia/solicitudes']

const documentacionNav = (cuentas = {}) => [
  { section: 'Documentación', items: [
    { label: 'Expedientes', path: '/documentos/expedientes', icon: FolderOpen, cuenta: cuentas.porRevisar },
    { label: 'Solicitudes', path: '/documentos/solicitudes', icon: Inbox, cuenta: cuentas.solicitudes },
    { label: 'Documentos emitidos', path: '/documentos/emitidos', icon: Send },
    /* CONFIGURACIÓN SE DESPLIEGA (15 oct 2026): sus dos partes son subsecciones del menú, como los
       ejes de Organización, en vez de pestañas dentro de la pantalla. */
    { label: 'Configuración', path: '/documentos/configuracion', icon: Settings, subs: [
      { label: 'Plantillas', ver: 'plantillas' },
      { label: 'Notificaciones y tipos de documento', ver: 'avisos' },
    ] },
  ]},
]

/* ASISTENCIA: POR LO QUE SE VIENE A HACER. «Hoy» se mira; el libro se consulta; las incidencias se
   resuelven —por eso llevan el contador—; el cierre se hace una vez al mes. La configuración se
   despliega en sus cinco partes, como la de Documentación. */
const asistenciaNav = (cuentas = {}) => [
  { section: 'Asistencia', items: [
    { label: 'Hoy', path: '/asistencia', icon: Radio, end: true },
    /* EL LIBRO, SIN SUBMENÚ: los temas (faltas, retrasos…) son un filtro dentro del Libro. */
    { label: 'Libro de asistencia', path: '/asistencia/registro', icon: BookOpenCheck },
    /* SOLICITUDES SE DESPLIEGA: lo que la gente pide sobre su tiempo, una sub-vista por tipo. */
    { label: 'Solicitudes', path: '/asistencia/solicitudes', icon: Inbox, cuenta: cuentas.solicitudes, subs: [
      { label: 'Vacaciones', ver: 'vacaciones' },
      { label: 'Permisos y licencias', ver: 'permisos' },
      { label: 'Horas extra', ver: 'horas-extra' },
      { label: 'Justificaciones', ver: 'justificaciones' },
      { label: 'Correcciones de marcación', ver: 'correcciones' },
      { label: 'Trabajo remoto', ver: 'remoto' },
      { label: 'Cambios de turno', ver: 'cambios' },
    ] },
    { label: 'Configuración', path: '/asistencia/configuracion', icon: Settings, subs: [
      { label: 'Horarios', ver: 'horarios' },
      { label: 'Modalidades', ver: 'modalidades' },
      { label: 'Rostro', ver: 'rostro' },
      { label: 'Avisos al colaborador', ver: 'avisos' },
      { label: 'Lugares y geocercas', ver: 'lugares' },
      { label: 'Asignaciones', ver: 'asignaciones' },
    ] },
  ]},
]

const archivosNav = [
  { section: 'Carpetas', items: [
    { label: 'Todas las carpetas', path: '/archivos', icon: Folder, end: true },
    { label: 'Onboarding', path: '/archivos/onboarding', icon: Rocket },
    { label: 'Gestión de personas', path: '/archivos/personas', icon: UserRound },
    { label: 'Comunicación', path: '/archivos/comunicacion', icon: MessageCircleMore },
    { label: 'Evaluación', path: '/archivos/evaluacion', icon: ClipboardCheck },
  ]},
]

/* Configuración nace con una sola entrada. Se lista igual que si tuviera diez: el menú del
   módulo dice dónde estás parado, y una pantalla suelta sin menú se siente como un callejón. */
/* ASISTENCIA PRO: el módulo nuevo, aparte del de siempre. Su menú crece a medida que se construye. */
/* ASISTENCIA PRO: la cadena del módulo en el orden en que se trabaja, con los nombres de lo que hay
   adentro (como Talana y Buk): turnos → marcaciones → solicitudes → cierre del mes. Los ajustes
   van al final porque se tocan una vez. */
const asistenciaProNav = (porAprobar = 0, rostros = 0) => [
  { section: 'Asistencia Pro', items: [
    { label: 'Inicio', path: '/asistencia-pro', icon: Radio, end: true },
  ]},
  { section: 'Turnos', items: [
    { label: 'Horarios', path: '/asistencia-pro/horarios', icon: Clock },
    { label: 'Grupos y asignación', path: '/asistencia-pro/grupos', icon: Users },
    { label: 'Programación', path: '/asistencia-pro/programacion', icon: CalendarClock },
  ]},
  { section: 'Marcaciones', items: [
    { label: 'Registro de marcaciones', path: '/asistencia-pro/marcaciones', icon: Fingerprint },
    { label: 'Rostros', path: '/asistencia-pro/rostros', icon: ScanFace, cuenta: rostros },
  ]},
  { section: 'Solicitudes', items: [
    { label: 'Por aprobar', path: '/asistencia-pro/bandeja', icon: Inbox, cuenta: porAprobar },
    { label: 'Permisos', path: '/asistencia-pro/permisos', icon: FileText },
    { label: 'Vacaciones', path: '/asistencia-pro/vacaciones', icon: Palmtree },
    { label: 'Horas extra', path: '/asistencia-pro/horas-extra', icon: Timer },
    { label: 'Trabajos por compensar', path: '/asistencia-pro/compensaciones', icon: Hourglass },
    { label: 'Cambios de horario', path: '/asistencia-pro/cambios', icon: Repeat },
  ]},
  { section: 'Cierre del mes', items: [
    { label: 'Procesamiento', path: '/asistencia-pro/procesamiento', icon: Calculator },
    { label: 'Reportes', path: '/asistencia-pro/reportes', icon: FileBarChart },
  ]},
  { section: 'Ajustes', items: [
    { label: 'Parámetros', path: '/asistencia-pro/parametros', icon: SlidersHorizontal },
    { label: 'Períodos y feriados', path: '/asistencia-pro/calendario', icon: CalendarDays },
    { label: 'Puntos de marcación', path: '/asistencia-pro/marcadores', icon: MonitorSmartphone },
  ]},
]

/* Con una parte elegida arriba (Header), el menú muestra solo sus pantallas. La parte 3 suma el lado
   del colaborador, que vive en Mi espacio y no en el menú del módulo. */
const asistenciaProPorParte = (secciones, parte) => {
  if (!parte) return secciones
  const filtradas = secciones
    .map(g => ({ ...g, items: g.items.filter(it => enParte(parte, it.path)) }))
    .filter(g => g.items.length)
  return parte === '3'
    ? [...filtradas, { section: 'Colaborador', items: [{ label: 'Mi asistencia', path: '/mi-espacio/mi-asistencia', icon: UserRound }] }]
    : filtradas
}

const configuracionNav = [
  { section: 'Sistema', items: [
    { label: 'Roles y permisos', path: '/configuracion/roles', icon: ShieldCheck },
    // Qué versión de cada módulo usa la empresa: hoy, Asistencia o Asistencia Pro.
    { label: 'Módulos', path: '/configuracion/modulos', icon: LayoutGrid },
  ]},
]

const onboardingAuxiliarNav = [
  { section: 'Administración', items: [
    { label: 'Rutas', path: '/onboarding/plantillas', icon: Route },
    { label: 'Seguimiento', path: '/onboarding/asignaciones', icon: Users },
  ]},
]

/* El colaborador y el buddy no tienen panel de administración, así que tampoco entran al
   módulo de Onboarding: lo suyo vive todo en Mi espacio personal. */
const onboardingNavByRole = {
  admin: onboardingAdminNav,
  manager: onboardingManagerNav,
  auxiliar: onboardingAuxiliarNav,
}

/* REMUNERACIÓN, CON EL MENÚ DE LA PROPUESTA D (05/10/2026).
   Lo que se configura una vez va en UNA sola entrada —«Parámetros», con sus grupos como carpetas
   adentro—; las secciones de trabajo llevan cada una sus subentradas.

   EL ORDEN DEL TRABAJO (24/12/2026, elegido por la usuaria tras ver el flujo de una planilla):
   primero lo que se carga, después la planilla y lo que sale de ella; aparte lo de una vez al año
   y lo que depende de cada persona; lo que se ajusta, al final, como en Asistencia Pro. Solo
   cambió el orden: están las mismas pantallas y las mismas direcciones.

   LO QUE TODAVÍA NO EXISTE SE VE, APAGADO (`pronto`). El menú enseña desde ya dónde va a vivir
   cada cosa —anticipos, descargos del Form. 110, declaraciones—, y así la estructura se discute
   completa y no de a una pantalla. Las entradas con hijos llevan una ruta propia que no es
   pantalla (`/remuneracion/grupo/…`): solo sirve de clave para abrir y cerrar. */
const remuneracionNav = [
  // 24/12/2026: en qué punto va la planilla del mes, como el Inicio de Asistencia Pro.
  { section: 'Planillas y salarios', items: [
    { label: 'Inicio', path: '/remuneracion', icon: Radio, end: true },
  ]},
  // Lo que se carga antes de calcular.
  { section: 'Datos del mes', items: [
    { label: 'Bonos', path: '/remuneracion/grupo/bonos', icon: PlusCircle, hijos: [
      // 20/10/2026: nombres que dicen qué se hace en cada una. El catálogo se configura una vez;
      // la carga mensual es la tarea de cada mes (antes «Bonos de la empresa» y «Montos del mes»).
      { label: 'Catálogo de bonos', path: '/remuneracion/bonos/catalogo' },
      { label: 'Carga mensual', path: '/remuneracion/bonos/carga' },
    ]},
    { label: 'Descuentos', path: '/remuneracion/grupo/descuentos', icon: MinusCircle, hijos: [
      // 20/10/2026, del HTML «Descuentos · Ejemplo de diseño» (v1 a v7). Los descuentos a una
      // persona se entran desde el catálogo (una fila) y no llevan entrada propia.
      { label: 'Catálogo de descuentos', path: '/remuneracion/descuentos/catalogo' },
      { label: 'Carga mensual', path: '/remuneracion/descuentos/carga' },
    ]},
    { label: 'Anticipos', path: '/remuneracion/descuentos/anticipos', icon: Timer },
    { label: 'Préstamos', path: '/remuneracion/descuentos/prestamos', icon: Handshake },
    // 23/11/2026 (D11): las bajas médicas, como registro simple (antes en Subsidios).
    { label: 'Bajas médicas', path: '/remuneracion/bajas-medicas', icon: HeartHandshake },
    { label: 'RC-IVA', path: '/remuneracion/grupo/rc-iva', icon: Percent, hijos: [
      // 22/10/2026, del HTML «RC-IVA y Formulario 110» (v1 a v4).
      { label: 'Registro del Form. 110', path: '/remuneracion/rc-iva/registro' },
      { label: 'Saldos a favor', path: '/remuneracion/rc-iva/saldos' },
    ]},
  ]},
  // Lo que sale: calcular, aprobar, entregar y declarar.
  { section: 'Planilla del mes', items: [
    { label: 'Planilla de sueldos', path: '/remuneracion/grupo/planilla', icon: Wallet, hijos: [
      { label: 'Planillas', path: '/remuneracion/planilla' },
      // 23/11/2026 (D3): jubilados y mayores de 65, con las partes del aporte que paga cada uno.
      { label: 'Aportes especiales', path: '/remuneracion/aportes-especiales' },
    ]},
    { label: 'Boletas de pago', path: '/remuneracion/grupo/boletas', icon: Receipt, hijos: [
      // 20/10/2026, del HTML «Boleta · Ejemplo de diseño» (v1 a v3). La configuración no va en
      // Parámetros (pedido de Israel): no mueve ningún monto. Desde el 24/12/2026, en Ajustes.
      { label: 'Boletas del mes', path: '/remuneracion/boletas' },
      { label: 'Por persona', path: '/remuneracion/boletas/persona' },
    ]},
    { label: 'Declaraciones', path: '/remuneracion/grupo/declaraciones', icon: Landmark, hijos: [
      { label: 'Planilla del Ministerio', pronto: true },
      { label: 'Gestora', pronto: true },
      { label: 'Caja de Salud', pronto: true },
      { label: 'Planilla tributaria', pronto: true },
    ]},
    { label: 'Reportes', path: '/remuneracion/grupo/reportes', icon: FileBarChart, hijos: [
      { label: 'Totales por mes', pronto: true },
      { label: 'Por sucursal y regional', pronto: true },
      // 24/12/2026: los dos que estaban dentro de Vacaciones y de Indemnización, juntos acá.
      { label: 'Vacaciones', path: '/remuneracion/vacaciones/reportes' },
      // 08/12/2026: la provisión de indemnización por sucursal y los quinquenios de los próximos 12 meses.
      { label: 'Indemnización', path: '/remuneracion/indemnizacion/reportes' },
    ]},
  ]},
  { section: 'Pagos anuales', items: [
    { label: 'Aguinaldo', path: '/remuneracion/aguinaldo', icon: Gift },
    { label: 'Prima anual', path: '/remuneracion/prima', icon: Award },
    { label: 'Retroactivo', path: '/remuneracion/retroactivo', icon: Repeat },
  ]},
  // Lo que depende de cada persona, en cualquier momento del año.
  { section: 'Vacaciones y retiros', items: [
    // 23/11/2026: el saldo de vacaciones de cada persona (Fabiola, 21/11: «una minisección» en Planillas).
    // 05/12/2026 (aviso 23, maqueta «Vacaciones reestructuradas»): un submenú con pantallas completas.
    { label: 'Vacaciones', path: '/remuneracion/grupo/vacaciones', icon: TreePalm, hijos: [
      { label: 'Saldos', path: '/remuneracion/vacaciones/saldos', tambien: ['/remuneracion/vacaciones/registrar'] },
      { label: 'Solicitudes', path: '/remuneracion/vacaciones/solicitudes' },
      { label: 'Programación', path: '/remuneracion/vacaciones/programacion' },
      { label: 'Todas las vacaciones', path: '/remuneracion/vacaciones/todas' },
    ]},
    /* SUBSIDIOS (16/11/2026, HTML «Subsidios y bajas médicas · Para decidir», D1): las bajas
       médicas que la Caja devuelve en parte y los subsidios de maternidad, cada uno con su pestaña.
       Antes era un grupo apagado de la demo del 22/10. */
    // 23/11/2026 (Fabiola 21/11): solo maternidad. Las bajas pasan a Planilla de sueldos; la planilla
    // de incapacidad y el saldo con la Caja, para más adelante.
    { label: 'Subsidios', path: '/remuneracion/subsidios/maternidad', icon: Baby },
    { label: 'Quinquenio', path: '/remuneracion/quinquenio', icon: CalendarClock },
    /* INDEMNIZACIÓN Y RETIRO (23/11/2026, D9): los retiros con su protocolo y el finiquito adentro,
       y el quinquenio. Antes era un grupo apagado de la demo del 22/10. */
    { label: 'Retiros y finiquitos', path: '/remuneracion/retiros', icon: DoorOpen },
  ]},
  // TODO LO QUE SE AJUSTA, JUNTO Y AL FINAL, como en Asistencia Pro (24/12/2026).
  { section: 'Ajustes', items: [
    { label: 'Parámetros', path: '/remuneracion/parametros', icon: SlidersHorizontal },
    { label: 'Configuración', path: '/remuneracion/grupo/configuracion', icon: Settings, hijos: [
      // 04/11/2026: el tope, las categorías, el interés y la aprobación, antes en Parámetros.
      { label: 'Descuentos', path: '/remuneracion/descuentos/configuracion' },
      { label: 'RC-IVA', path: '/remuneracion/rc-iva/configuracion' },
      { label: 'Boletas de pago', path: '/remuneracion/boletas/configuracion' },
      // Estas tres también se abren con el botón de su pantalla.
      { label: 'Aguinaldo', path: '/remuneracion/aguinaldo/configuracion' },
      { label: 'Retroactivo', path: '/remuneracion/retroactivo/configuracion' },
      { label: 'Prima anual', path: '/remuneracion/prima/configuracion' },
      { label: 'Subsidios', path: '/remuneracion/subsidios/configuracion' },
      { label: 'Vacaciones', path: '/remuneracion/vacaciones/configuracion' },
      // 14/12/2026: la configuración de retiros y quinquenios, una pantalla protegida (antes, una ventana).
      { label: 'Retiros y quinquenio', path: '/remuneracion/retiros/configuracion' },
    ]},
  ]},
]

const moduleConfig = {
  inicio: { title: 'Inicio' },
  miEspacio: { title: 'Mi espacio personal' },
  onboarding: { title: 'Módulo de Onboarding' },
  organizacion: { title: 'Organización' },
  personas: { title: 'Gestión de Personas' },
  documentacion: { title: 'Documentación' },
  asistencia: { title: 'Asistencia' },
  asistenciaPro: { title: 'Asistencia Pro' },
  remuneracion: { title: 'Remuneración' },
  comunicacion: { title: 'Comunicación' },
  archivos: { title: 'Mis archivos' },
  configuracion: { title: 'Configuración' },
}

/* `enPanel` y `ruta` son para el menú de teléfono (`MenuPanel`): ahí cada módulo despliega su
   menú debajo de su nombre, sin la cabecera ni el ancho de la columna, y puede mostrar el de un
   módulo en el que todavía no se está —por eso la ruta se puede pasar en vez de leerla—. */
export default function ModuleNav({ enPanel = false, ruta } = {}) {
  const [expandedEstado, setExpanded] = useState(true)
  const expanded = enPanel || expandedEstado
  const { currentUser } = useUser()
  const { theme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const { guardNavigate } = useUnsavedChanges()
  const donde = ruta ?? location.pathname
  /* «Carga mensual de bonos» aparece en Mi espacio solo a quien carga los montos de un bono
     variable —por el organigrama o asignado a mano— o a quien los aprueba antes de RR.HH. Lo mismo
     con los descuentos variables. Van DESPUÉS de las cinco puertas del teléfono, como «Mis
     acompañados» del buddy: son tareas de algunos, no puertas de todos. */
  const [bonosEmpresa] = useLocalStorage(LLAVE_BONOS_EMPRESA, [])
  const { items: itemsBonos, porId: porIdBonos, organigrama: orgBonos } = usePersonasConUbicacion()
  const cargaBonos = bonosQueCarga(bonosEmpresa, currentUser.colaboradorId, itemsBonos, orgBonos, porIdBonos).length > 0
    || bonosQueAprueba(bonosEmpresa, currentUser.colaboradorId).length > 0
  const [descuentosEmpresa] = useLocalStorage(LLAVE_DESCUENTOS_EMPRESA, [])
  const cargaDesc = bonosQueCarga(descuentosEmpresa, currentUser.colaboradorId, itemsBonos, orgBonos, porIdBonos).length > 0
    || bonosQueAprueba(descuentosEmpresa, currentUser.colaboradorId).length > 0
  const extrasMontos = [cargaBonos && { label: 'Carga mensual de bonos', path: '/mi-espacio/carga-bonos', icon: Wallet }, cargaDesc && { label: 'Carga mensual de descuentos', path: '/mi-espacio/carga-descuentos', icon: MinusCircle }].filter(Boolean)
  const conMontos = nav => (extrasMontos.length ? nav.map(s => ({ ...s, items: [...s.items, ...extrasMontos] })) : nav)
  /* Los contadores de Documentación: lo que espera revisión (subido por colaboradores o sin
     clasificar) y los pedidos sin responder. Salen del mismo estado que las pantallas. */
  const doc = useDocumentacion()
  const cuentasDoc = useMemo(() => (doc ? {
    porRevisar: doc.documentos.filter(d => !d.eliminado && versionActual(d)?.revision === 'pendiente').length + doc.sinClasificar.length,
    solicitudes: doc.solicitudes.filter(q => q.estado === 'pendiente').length,
  } : {}), [doc])

  const at = useAsistencia()
  /* Lo que espera algo de la persona, para el número de Zona HR (el mismo de la Zona HR del teléfono). */
  const misPedidos = useMisPedidos(currentUser.name)
  const cuentaZona = misPedidos.pendientes.length + (misPedidos.md?.porHacer?.length || 0)
  const apPro = useAsistenciaPro()
  const [parteRevision] = useParteRevision()
  const cuentasAt = { incidencias: at?.incidencias.length || 0, solicitudes: (at?.horasExtra.filter(x => x.estado === 'pendiente').length || 0) + (at?.solicitudes.filter(x => x.estado === 'pendiente').length || 0) }

  const isPersonas = donde.startsWith('/personas')
  const isOrganizacion = donde.startsWith('/organizacion')

  /* QUÉ EJES ESTÁN DESPLEGADOS.
     Estaba atado a la ruta —abierto si estabas dentro, cerrado si no— y eso dejaba la flecha
     mintiendo: giraba, prometía que se podía plegar, y al pulsar el padre navegabas a la misma
     ruta y se quedaba abierto igual. Una flecha que no pliega es peor que no tener flecha.

     Ahora es estado propio: se abre solo al entrar al eje —que es lo que uno quiere— y a partir
     de ahí manda quien pulse. Plegado sigue plegado hasta que se vuelva a pulsar o se entre de
     nuevo al eje desde otro sitio. */
  const [ejesAbiertos, setEjesAbiertos] = useState(() => new Set())

  useEffect(() => {
    const dentro = Object.values(EJES).find(e => e.ruta === location.pathname)
    /* Una entrada con subsecciones fijas se abre igual al entrar: su clave es su ruta. */
    /* Los temas del Libro viven debajo de su ruta (/asistencia/registro/faltas): abren su grupo. */
    const clave = dentro?.key || RUTAS_CON_SUBS.find(r => location.pathname === r || location.pathname.startsWith(`${r}/`)) || null
    if (clave) setEjesAbiertos(prev => (prev.has(clave) ? prev : new Set(prev).add(clave)))
  }, [location.pathname])

  const alternarEje = key => setEjesAbiertos(prev => {
    const n = new Set(prev)
    if (n.has(key)) n.delete(key); else n.add(key)
    return n
  })

  /* Los niveles encendidos, para que las opciones del menú sean las que la empresa configuró. */

  /* EN QUÉ EJE ESTÁS, aunque la ruta no lo diga.
     Estando en la ficha de un nodo —crear o editar— la dirección es «/organizacion/nodo/…», que
     no es de ningún eje. Pero el nodo sí tiene eje: el de su tipo. Se saca del `?tipo=` al crear
     y del árbol al editar, y con eso el menú marca la entrada correcta y la opción correcta.

     Es la diferencia entre «dónde está la URL» y «qué estás haciendo». Lo segundo es lo que la
     persona quiere ver reflejado. */
  /* Del contexto, como todo lo demás de la demo. Leerlo con un `useLocalStorage` propio daba
     una copia que no se enteraba de los cambios de las pantallas: creabas una sucursal y el
     menú seguía con la lista de antes hasta recargar. */
  const { nodos: nodosNav, nivelesEstructura: nivelesNav } = useOnboardingData()

  const enFicha = location.pathname.startsWith('/organizacion/nodo')
  const tipoEnFicha = (() => {
    if (!enFicha) return null
    const q = new URLSearchParams(location.search).get('tipo')
    if (q) return q
    const id = location.pathname.split('/organizacion/nodo/')[1]
    return nodosNav.find(n => n.id === id)?.tipo || null
  })()
  /* A QUÉ EJE PERTENECE EL NODO QUE SE ESTÁ EDITANDO. Lo buscaba recorriendo los ejes y
     preguntándole a cada uno si su lista de tipos contenía este; esa lista dejó de existir
     cuando el eje pasó a ser una marca en el PELDAÑO —que es lo que permite que un nivel propio
     diga dónde vive—. Ahora se le pregunta al peldaño directamente, que además es una búsqueda
     menos. */
  const ejeDeFicha = tipoEnFicha
    ? EJES[tipoDe(tipoEnFicha, nivelesNav)?.eje] || null
    : null

  const isConfiguracion = donde.startsWith('/configuracion')
  const isArchivos = donde.startsWith('/archivos')
  const isComunicacion = donde.startsWith('/comunicacion')
  const isInicio = donde.startsWith('/inicio')
  const isMiEspacio = donde.startsWith('/mi-espacio')
  const isDocumentacion = donde.startsWith('/documentos')
  // «/asistencia-pro» también empieza por «/asistencia»: se mira primero.
  const isAsistenciaPro = donde.startsWith('/asistencia-pro')
  const isAsistencia = !isAsistenciaPro && donde.startsWith('/asistencia')
  const isRemuneracion = donde.startsWith('/remuneracion')
  // Los pendientes de Descuentos: solo existen dentro de Remuneración (el contexto, en App.jsx).
  const pendientes = usePendientesDescuentos()
  const moduleKey = isRemuneracion ? 'remuneracion' : isAsistenciaPro ? 'asistenciaPro' : isAsistencia ? 'asistencia' : isDocumentacion ? 'documentacion' : isConfiguracion ? 'configuracion' : isArchivos ? 'archivos' : isComunicacion ? 'comunicacion' : isOrganizacion ? 'organizacion' : isPersonas ? 'personas' : isMiEspacio ? 'miEspacio' : isInicio ? 'inicio' : 'onboarding'
  const config = moduleConfig[moduleKey]

  const sections = isRemuneracion
    ? remuneracionNav
    : isAsistenciaPro
    ? asistenciaProPorParte(asistenciaProNav(apPro?.solicitudes.filter(s => s.estado === 'pendiente' && apPro.personaPorId.has(s.colabId)).length || 0, at.personas.filter(p => rostroPorAprobar(p.bio, at.ajustesGenerales)).length || 0), parteRevision)
    : isAsistencia
    ? asistenciaNav(cuentasAt)
    : isDocumentacion
    ? documentacionNav(cuentasDoc)
    : isConfiguracion
    ? configuracionNav
    : isArchivos
    ? archivosNav
    : isComunicacion
      ? comunicacionNav
      : isOrganizacion
      ? organizacionNav()
      : isPersonas
        ? personasNav
        : isMiEspacio
          ? conMontos((currentUser.role === 'buddy' ? miEspacioBuddyNav : miEspacioNav)(cuentaZona))
          : isInicio
            ? inicioNav
            : (onboardingNavByRole[currentUser.role] || onboardingAdminNav)


  /* LAS ENTRADAS CON HIJOS FIJOS (`hijos`) se abren solas al entrar a uno de sus hijos, igual
     que los ejes de Organización. La clave es la ruta del padre. */
  /* Una configuración de Remuneración se marca en «Ajustes» y no, además, en el tema del que cuelga su
     dirección (/remuneracion/retiros/configuracion no enciende «Retiros y finiquitos»). */
  const enConfiguracion = /^\/remuneracion\/[^/]+\/configuracion$/.test(location.pathname)
  const hijoActivo = (h, hermanos = []) => {
    if (enConfiguracion && h.path !== location.pathname) return false
    // `tambien`: otras rutas que marcan al mismo hijo (Registrar una vacación se marca en «Saldos»).
    const en = x => !!x.path && [x.path, ...(x.tambien || [])].some(r => location.pathname === r || location.pathname.startsWith(r + '/'))
    // «Boletas del mes» (/remuneracion/boletas) no se marca en «Por persona» (/remuneracion/boletas/persona).
    return en(h) && !hermanos.some(o => o !== h && o.path?.length > h.path.length && en(o))
  }
  useEffect(() => {
    for (const g of sections) for (const it of g.items) {
      if (it.hijos?.some(h => hijoActivo(h))) setEjesAbiertos(prev => (prev.has(it.path) ? prev : new Set(prev).add(it.path)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  const cabecera = (
    <>
      {/* LA MISMA BANDA DE 56 PX QUE EL RIEL, y con su misma línea: las dos columnas empiezan por
          lo mismo —el riel con el logo, esta con el nombre del módulo— así que arrancan a la misma
          altura y la línea cruza las dos de lado a lado.

          SOLO EL TÍTULO. Tuvo un ícono y una descripción debajo; los dos se fueron. El ícono
          repetía el del módulo activo del riel, que está a 60 px y a esta misma altura. Y la
          descripción se leía una vez y después era mobiliario: ocupaba 113 px en todas las
          pantallas para explicar algo que el propio menú ya enseña con sus entradas. */}
      <header
        className={`flex items-center shrink-0 h-14 ${expanded ? 'justify-between' : 'justify-center w-full'}`}
        style={{
          paddingLeft: expanded ? '1.75rem' : 0,
          paddingRight: expanded ? '0.75rem' : 0,
          borderBottom: '1px solid var(--border-soft)',
        }}
      >
        {expanded && (
          <h2 className="text-sm font-bold text-[#0C2D40] dark:text-white truncate">
            {config.title.replace('Módulo de ', '')}
          </h2>
        )}
        <button
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? 'Minimizar menú' : 'Expandir menú'}
          title={expanded ? 'Minimizar menú' : 'Expandir menú'}
          className="p-1.5 shrink-0 text-gray-400 hover:text-gray-700 hover:bg-gray-100
            dark:text-slate-500 dark:hover:text-white dark:hover:bg-[#24586F]
            rounded-lg transition-all duration-150 cursor-pointer"
        >
          {expanded ? <ChevronsLeft size={16} /> : <ChevronsRight size={16} />}
        </button>
      </header>
    </>
  )

  /* El menú ya no arranca pegado a la línea del encabezado: mientras la descripción del
     módulo vivía aquí, ella hacía de aire; al irse, el rótulo de sección quedó lamiendo el
     borde. Este respiro es el mismo que el riel se da bajo el logo. */
  const menu = (
      <nav className="flex flex-col" style={expanded ? { paddingTop: '1rem', paddingBottom: '2rem', paddingLeft: '1.25rem', paddingRight: '1rem' } : { paddingTop: '1rem', paddingBottom: '2rem', width: '100%', alignItems: 'center' }}>
        {sections.map((group, gi) => (
          <div key={group.section} style={{ marginBottom: gi < sections.length - 1 ? '1rem' : 0, paddingTop: gi > 0 ? '0.75rem' : 0, borderTop: gi > 0 && expanded ? '1px solid var(--border-soft)' : 'none', width: expanded ? undefined : '100%', display: expanded ? undefined : 'flex', flexDirection: expanded ? undefined : 'column', alignItems: expanded ? undefined : 'center' }}>
            {expanded && (
              <div style={{
                fontSize: 12, fontWeight: 700, color: theme === 'dark' ? '#A9B7C6' : '#64748b',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                padding: '0 0.85rem', marginBottom: '0.4rem',
                display: 'flex', alignItems: 'center', gap: 4,
              }}>
                {group.section}
                {sectionInfo[group.section] && (
                  <div style={{ display: 'inline-flex' }}
                    onMouseEnter={e => {
                      const tip = e.currentTarget.querySelector('[data-tip]')
                      const rect = e.currentTarget.getBoundingClientRect()
                      tip.style.left = (rect.right + 8) + 'px'
                      tip.style.top = rect.top + 'px'
                      tip.style.opacity = '1'
                    }}
                    onMouseLeave={e => e.currentTarget.querySelector('[data-tip]').style.opacity = '0'}
                  >
                    <Info size={10} style={{ color: '#94a3b8', cursor: 'help' }} />
                    <div data-tip style={{
                      position: 'fixed',
                      background: '#0C2D40', color: '#fff', borderRadius: 8, padding: '8px 12px',
                      fontSize: 12, lineHeight: 1.5, width: 200, zIndex: 9999, textTransform: 'none', letterSpacing: 'normal',
                      boxShadow: '0 4px 16px rgba(0,0,0,.15)', opacity: 0,
                      transition: 'opacity .15s', pointerEvents: 'none',
                    }}>
                      <strong style={{ color: '#00E091', display: 'block', marginBottom: 3 }}>{sectionInfoTitle[group.section]}</strong>
                      {sectionInfo[group.section]}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col" style={{ gap: '0.3rem', alignItems: expanded ? undefined : 'center' }}>
              {group.items.map(({ label, path, icon: Icon, end, eje: ejeOrg, cuenta, subs, tambien, hijos }) => {
                /* Unas subsecciones fijas —por `?ver=` (`subs`) o con ruta propia (`hijos`, Remuneración)— se
                   pliegan igual que un eje: su clave es la ruta. */
                const eje = ejeOrg || (subs || hijos ? path : null)
                /* LOS PENDIENTES DE REMUNERACIÓN: el padre suma los de sus hijos; cada hijo, los suyos. */
                const cuentaPadre = hijos && pendientes ? hijos.reduce((n, h) => n + (pendientes.porPath[h.path] || 0), 0) : (pendientes?.porPath[path] || 0)
                /* DOS VERDES NO PUEDEN DECIR «ESTÁS AQUÍ» A LA VEZ. Estando dentro, el padre deja
                   de ser un destino y pasa a ser el nombre del sitio: se vuelve rótulo y le cede
                   el verde al hijo, que es donde uno está de verdad. */
                const abierto = !!eje && expanded && ejesAbiertos.has(eje)
    /* La entrada se marca también cuando estás en la ficha de un nodo de su eje. */
                const ejeActivo = (!!ejeOrg && ejeDeFicha?.key === ejeOrg) || !!tambien?.some(r => location.pathname.startsWith(r))
                return (
                <Fragment key={path}>
                <NavLink
                  to={path}
                  end={end || enConfiguracion}
                  /* El título va SIEMPRE y no solo con el menú plegado: "Estructura
                     organizacional" no entra en el ancho de la barra y se recorta. */
                  title={label}
                  aria-expanded={eje && expanded ? abierto : undefined}
                  /* CON HIJOS, EL PADRE PLIEGA; sin ellos, navega. Estando desplegado los
                     destinos son los de abajo, así que llevar además a una ruta propia daba dos
                     formas de hacer lo mismo —y ninguna de plegar—. Plegado del todo, el primer
                     toque abre; los siguientes eligen. */
                  onClick={e => {
                    e.preventDefault()
                    if (eje && expanded) { alternarEje(eje); return }
                    /* Plegado, un padre de hijos fijos lleva a su primer hijo que exista; si no
                       tiene ninguno todavía, despliega el menú para enseñarlos. */
                    if (hijos) {
                      const destino = hijos.find(h => !h.pronto)?.path
                      if (destino) guardNavigate(() => navigate(destino))
                      else { setExpanded(true); setEjesAbiertos(prev => new Set(prev).add(path)) }
                      return
                    }
                    guardNavigate(() => navigate(path))
                  }}
                  className={({ isActive }) =>
                    `font-medium rounded-md flex items-center cursor-pointer transition-all duration-150 text-xs
                    ${isActive || ejeActivo
                      ? 'bg-[#00E091] text-[#0C2D40] dark:bg-[#00E091] dark:text-[#06231B]'
                      : 'text-[#0C2D40] hover:bg-[#0C2D40]/10 hover:text-[#0C2D40] dark:text-[#C6D6DE] dark:hover:bg-[#24586F] dark:hover:text-white'
                    }`
                  }
                  style={expanded ? { padding: '0.6rem 0.85rem' } : { width: 36, height: 36, padding: 0, justifyContent: 'center', position: 'relative' }}
                >
                  {/* El ícono ya no lleva color propio: hereda el del ítem. Activo eso es azul
                      sobre el relleno menta —verde sobre verde se perdería— e inactivo, el azul
                      de la marca como el resto del menú. */}
                  <>
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} style={{ marginRight: expanded ? '0.65rem' : 0 }} />
                    {expanded && <span className="truncate">{label}</span>}
                    {/* El contador de lo que espera: solo cuando hay algo, y en el borde derecho. */}
                    {expanded && cuenta > 0 && (
                      <span aria-label={`${cuenta} pendientes`} style={{
                        marginLeft: 'auto', minWidth: 20, height: 18, padding: '0 6px', borderRadius: 999,
                        background: '#0C2D40', color: '#fff', fontSize: 10.5, fontWeight: 700,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontVariantNumeric: 'tabular-nums',
                      }}>{cuenta}</span>
                    )}
                    {cuentaPadre > 0 && (expanded ? <CuentaMenu n={cuentaPadre} /> : <span className="mn-cuenta-punto" aria-label={`${cuentaPadre} por resolver`} />)}
                    {/* LA FLECHA ES LO QUE HACE QUE ALGUIEN PULSE LA PRIMERA VEZ. El efecto de
                        despliegue solo se ve DESPUÉS de abrir; cerrado —que es como está el 90 %
                        del tiempo— lo único que promete que ahí abajo hay algo es esto. */}
                    {eje && expanded && (
                      <ChevronRight className={`mn-chev${abierto ? ' abierto' : ''}`} strokeWidth={2.5} />
                    )}
                  </>
                </NavLink>

                {/* LA SANGRÍA Y LA GUÍA SON LA JERARQUÍA, y alcanzan. Por eso los hijos NO se
                    achican: el submenú se dibujó como nota al pie del padre y acumuló tres
                    rebajas —cuerpo, tinta y opacidad— hasta dejar de leerse. Mientras el eje está
                    abierto, estos renglones son los únicos destinos que hay.

                    EL GRUPO SE QUEDA EN EL DOM aunque esté cerrado, y lo que cambia es una clase.
                    Montándolo y desmontándolo no hay nada que animar al cerrar: los tres
                    renglones desaparecerían de golpe, que es justo lo que la animación viene a
                    evitar. Cerrado no ocupa nada —el alto es cero— y no recibe el foco. */}
                {eje && expanded && (
                  <div className={`mn-caja${abierto ? ' abierto' : ''}`} aria-hidden={!abierto}>
                   <div className="mn-caja-dentro">
                    <div className="mn-sub">
                    {(hijos
                      ? hijos.map(h => ({ path: h.path || h.label, label: h.label, activa: hijoActivo(h, hijos), pronto: h.pronto, cuenta: pendientes?.porPath[h.path] || 0 }))
                      : subs
                      ? subs.map((sb, i) => {
                          /* Un sub-ítem con su propia dirección (los temas del Libro) se marca por la ruta. */
                          if (sb.ruta) return { label: sb.label, path: sb.ruta, activa: location.pathname === sb.ruta }
                          const ver = new URLSearchParams(location.search).get('ver')
                          return { label: sb.label, path: `${path}?ver=${sb.ver}`, activa: location.pathname === path && (ver === sb.ver || (!subs.some(x => x.ver === ver) && i === 0)) }
                        })
                      : opcionesDeEje(eje, nivelesNav, location.search, location.pathname === path, ejeActivo ? tipoEnFicha : null)).map(op => (
                      <button
                        key={op.path}
                        className={`mn-sub-item${op.activa ? ' on' : ''}${op.pronto ? ' pronto' : ''}`}
                        aria-current={op.activa ? 'page' : undefined}
                        /* Lo que todavía no existe se ve pero no lleva a ningún lado. */
                        disabled={op.pronto}
                        title={op.pronto ? 'Llega en una etapa siguiente' : undefined}
                        onClick={() => !op.pronto && guardNavigate(() => navigate(op.path))}
                        tabIndex={abierto && !op.pronto ? 0 : -1}
                      >
                        {/* El punto va DENTRO del botón, no en el contenedor: así viaja con su
                            opción en la cascada, y el conjunto se lee como una parada que llega
                            entera en vez de un texto que se acerca a una marca ya puesta. */}
                        <span className="mn-punto" aria-hidden="true" />
                        {op.label}
                        <CuentaMenu n={op.cuenta} />
                      </button>
                    ))}
                    </div>
                   </div>
                  </div>
                )}
                </Fragment>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
  )

  if (enPanel) return <div className="mn-en-panel">{menu}</div>

  return (
    <div
      className={`overflow-y-auto bg-[var(--bg-nav)] border-r border-gray-200 dark:border-white/[0.06] flex flex-col shrink-0
        transition-all duration-300 ease-in-out
        ${expanded ? 'w-60' : 'w-16 items-center'}`}
      style={{ height: '100%' }}
    >
      {cabecera}
      {menu}
    </div>
  )
}

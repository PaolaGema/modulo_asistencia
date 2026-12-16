import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Archive, ArrowRight, Check, Download, FileText, HeartPulse, History, Info, Landmark, Lock, MoreHorizontal, PiggyBank, Receipt, RefreshCw, Send, Undo2, Unlock, UserMinus, UserPlus, Building, X, Upload } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import Avatar from '../../components/personas/Avatar'
import { calcularMes, cambiosEntre, congelar, fotoDeEntradas, VACIA } from '../../data/remuneracion/mes'
import { COLUMNAS } from '../../data/remuneracion/columnasPlanilla'
import { TITULOS_OVT, descargarOVT, planillaOVT } from '../../data/remuneracion/ovt'
import { TITULOS_ANS, TITULOS_SIP, TITULOS_TRIBUTARIA, descargarDeclaracion, planillaANS, planillaSIP, planillaTributaria } from '../../data/remuneracion/declaraciones'
import { ESTADOS, ahora, ahoraLocal, diaLocal, esMesFuturo, fechaHora, hoyTxt, mesAnterior, mesSiguiente, nombreMes } from '../../data/remuneracion/periodos'
import { bloqueoReabrir, cambiaronMontos, metaAlReaprobar, resumenMontos, retirarBoletas } from '../../data/remuneracion/reabrir'
import { codigoDeMontos } from '../../data/remuneracion/verificacion'
import { ElegirPublicacion, PedidoReabrir, Presentaciones, VentanaReabrir } from './reabrirPlanilla'
import { finDePeriodo } from '../../data/remuneracion/planilla'
import { marcaDeBaja } from '../../data/remuneracion/subsidios'
import { diferenciasDeBonos } from '../../data/remuneracion/bonosEmpresa'
import { SIN_FILTROS, filtrar, hayFiltros, indiceNodos, textoDeFiltros } from '../../data/remuneracion/ubicacion'
import FiltrosPlanilla from './FiltrosPlanilla'
import { Paginacion } from './bonosComunes'
import { resumenObservaciones, tieneObs } from '../../data/remuneracion/observaciones'
import { avisoPara, estadoBoleta, metaAlAprobar, normalizarConfig, programadaPara } from '../../data/remuneracion/boletas'
import { fechaHoraCorta } from './boletasComunes'
import { useArea, useAjustes, useAnuladas, useBoletas, useConfigBoleta, useBonosEmpresa, useCadena, useMontosBonos, useEntradasDescuentos, useEntradasRcIva, useUfvs, useParametrosGuardados, usePeriodos, useCajasSalud, useSucursalesGestora, useSucursalesMinisterio, useBajas } from './useRemuneracion'
import Bitacora from './Bitacora'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'
import HojaPlanilla from './HojaPlanilla'
import { descargarHoja } from '../../data/remuneracion/hoja'
import { descargarEstandar } from '../../data/remuneracion/planillaEstandar'
import BotonesDescarga from './BotonesDescarga'
import { ChipEstado } from './Planillas'
import { CAMPOS_NOVEDADES } from '../../data/remuneracion/novedades'
import SubirNovedades from './SubirNovedades'
import './remuneracion.css'

/* UNA PLANILLA: «Planilla de sueldos › Planillas › Octubre 2026».

   CUATRO PASOS, DENTRO DE LA PLANILLA Y NO EN EL MENÚ (propuesta A, elegida por Israel el
   05/10/2026): el menú dice qué se trabaja; los pasos dicen en qué va. El paso viaja en la
   dirección (`?paso=3`), así que se enlaza y la flecha de atrás vuelve de paso en paso.

     1 Personas            quién entra solo, quién queda fuera y por qué; quitar y agregar
     2 Novedades           lo propio del mes —hoy los días; mañana lo manda Asistencia—
     3 Revisar y aprobar   la planilla desglosada («hoja de planilla» le sonaba raro a RR.HH.:
                           Fabiola, 05/10/2026), con una barra arriba que dice en qué estado
                           está y qué se puede hacer: recalcular, enviar, aprobar, devolver,
                           anular. Al aprobar, SE CONGELA
     4 Salidas             los archivos, de toda la empresa, una regional o sucursal

   ERAN CINCO, con «Aprobar» aparte. Se juntó con Revisar el 06/10/2026 (pedido de Israel, sobre
   la maqueta «Propuesta - Revisar y aprobar en un paso»): sus montos ya estaban en la cabecera,
   y se aprueba mirando lo que se aprueba. La bitácora pasó a «Historial», en la cabecera.

   Lo que se puede tocar depende del estado: en borrador todo; en revisión, nada más que aprobar o
   devolver; aprobada, solo mirar y descargar.

   SE CALCULA CONTRA SU FOTO, NO EN VIVO (06/10/2026, ver `mes.js`): si cambia una ficha, avisa y
   se recalcula a pedido. Y NO SE ELIMINA: se anula con motivo, antes de aprobar. Todo lo que se
   hace queda en la bitácora con usuario, fecha y hora. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const fecha = iso => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '')
const PASO_INICIAL = { borrador: 3, revision: 3, aprobada: 4 }
const FORMATO = { xlsx: 'Excel', pdf: 'PDF', csv: 'separado por comas' }

export default function PlanillaMes() {
  const { periodo } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { colaboradores, nodos, organigrama, empresa } = useOnboardingData()
  const { currentUser, users } = useUser()
  const [cadenaVigente] = useCadena()
  const guardados = useParametrosGuardados()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [bonosEmpresa] = useBonosEmpresa()
  const [montosBonos] = useMontosBonos()
  const entradasDesc = useEntradasDescuentos()
  const entradasRc = useEntradasRcIva()
  const [periodos, setPeriodos] = usePeriodos()
  /* LAS BAJAS MÉDICAS DEL MES (Subsidios, 16/11/2026, D3): la fila lo dice y los días pagados no
     bajan, porque el sueldo va completo; la Caja le devuelve una parte a la empresa. */
  const [bajas] = useBajas()
  const [ajustes, setAjustes] = useAjustes()
  const [, setAnuladas] = useAnuladas()
  const [boletas, setBoletas] = useBoletas()
  const [configBoleta] = useConfigBoleta()
  const area = useArea()
  const [verCambios, setVerCambios] = useState(false)
  const [anulando, setAnulando] = useState(null) // el motivo mientras se escribe
  const [diasAntes, setDiasAntes] = useState(null) // { id, valor } al entrar a una celda de días
  const [diasAviso, setDiasAviso] = useState(null) // { id, texto } si se acomodó lo escrito
  const [verHistorial, setVerHistorial] = useState(false)
  const [menuMas, setMenuMas] = useState(false)
  /* El menú «…» se cierra con Escape o al tocar fuera (antes solo al pasar el mouse por encima y salir). */
  useEffect(() => {
    if (!menuMas) return
    const fuera = e => { if (!e.target.closest?.('.rm-mas')) setMenuMas(false) }
    const esc = e => { if (e.key === 'Escape') setMenuMas(false) }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc) }
  }, [menuMas])
  const [devolviendo, setDevolviendo] = useState(null) // el comentario mientras se escribe
  const [sinRecalcular, setSinRecalcular] = useState(false) // pide confirmar el envío con datos viejos
  const [verSalida, setVerSalida] = useState(null) // qué declaración muestra «Ver cómo sale»
  const [confirmarAp, setConfirmarAp] = useState(null) // { u, opciones } mientras se confirma el último paso
  const [decidiendoAnt, setDecidiendoAnt] = useState(false) // la ventana de los anticipos mayores que el líquido
  const [pidiendoReabrir, setPidiendoReabrir] = useState(false) // la ventana «Pedir reabrir» (P7)
  const [publicacion, setPublicacion] = useState(null) // al aprobar una planilla reabierta: cuándo se publican las boletas
  const [ufvs, setUfvs] = useUfvs()
  // Un solo juego de filtros para Personas, Novedades y Revisar: se mantiene al cambiar de paso.
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [verObs, setVerObs] = useState(() => params.get('obs') === '1') // el panel de observaciones (?obs=1 lo abre, desde la lista)
  const [vista1, setVista1] = useState('en') // paso 1: en planilla · ingresos · fuera · externos
  const [verAsistencia, setVerAsistencia] = useState('horas') // paso 2: qué grupo de novedades se ve (Refero: vistas de una tabla de horas, Aboard HR)
  const [novAntes, setNovAntes] = useState(null) // paso 2: el valor de una novedad al entrar a la celda
  const [subirNov, setSubirNov] = useState(false) // paso 2: la ventana para subir el Excel de novedades
  const [pag, setPag] = useState({ k: '', n: 1 }) // la página de las tablas de los pasos 1 y 2
  const [busqueda, setBusqueda] = useState('')

  const info = periodos[periodo]
  const delMes = ajustes[periodo] || VACIA
  /* LA PLANILLA, CONTRA SU FOTO; y aparte, cómo saldría con los datos de hoy, para avisar qué
     cambió. Una planilla de antes del 06/10 no tiene foto: se le toma al abrirla. */
  const hoy = useMemo(() => ({ colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, ...entradasDesc, ...entradasRc }),
    [colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, entradasDesc, entradasRc])
  const foto = info?.foto
  const calc = useMemo(
    () => calcularMes(periodo, { ...(foto || hoy), nodos, organigrama, delMes, periodos }),
    [periodo, foto, hoy, nodos, organigrama, delMes, periodos],
  )
  const vivo = useMemo(
    () => calcularMes(periodo, { ...hoy, nodos, organigrama, delMes, periodos }),
    [periodo, hoy, nodos, organigrama, delMes, periodos],
  )
  const abierta = info && info.estado !== 'aprobada'
  const cambios = useMemo(() => (abierta && foto ? cambiosEntre(calc, vivo) : []), [abierta, foto, calc, vivo])
  useEffect(() => {
    if (abierta && !foto) setPeriodos(prev => ({ ...prev, [periodo]: { ...prev[periodo], foto: fotoDeEntradas(hoy, periodo) } }))
  }, [abierta, foto, hoy, periodo, setPeriodos])
  // Aprobada, la planilla se lee de lo que congeló, no de las fichas de hoy.
  const mes = info?.estado === 'aprobada' && info.congelada ? info.congelada : calc
  const { p, filas, suma, fuera } = mes
  const editable = info?.estado === 'borrador'
  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const paso = Math.min(4, Math.max(1, Number(params.get('paso')) || PASO_INICIAL[info?.estado] || 3))
  const irA = n => { setParams({ paso: String(n) }); document.querySelector('main')?.scrollTo({ top: 0 }) }
  // «Ver cómo sale» y la confirmación de aprobar se cierran también con Escape.
  useEffect(() => {
    if (!verSalida && !confirmarAp) return
    const k = e => { if (e.key === 'Escape') { setVerSalida(null); setConfirmarAp(null) } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [verSalida, confirmarAp])

  if (!info) {
    return (
      <div className="content-scroll">
        <div className="rm-miga"><Link to="/remuneracion/planilla">Planilla de sueldos › Planillas</Link></div>
        <div className="sec-card">
          <EmptyState icon={FileText} title={`No hay planilla de ${nombreMes(periodo)}`}
            description="Las planillas se generan desde la lista, de a un mes y en orden."
            actionLabel="Ir a Planillas" onAction={() => navigate('/remuneracion/planilla')} />
        </div>
      </div>
    )
  }

  // ── Lo que se cambia a mano en el mes ──
  const cambiarMes = cambio => setAjustes(prev => ({ ...prev, [periodo]: cambio(prev[periodo] || VACIA) }))
  // ── Cada cosa que se hace queda en la bitácora: quién, cuándo, qué y su detalle ──
  // `quien`: la cuenta que hace la acción. Es la de hoy, salvo los atajos de la demo, que actúan
  // como otra cuenta sin cambiar de usuario.
  const registrar = (que, extra = {}, detalle, quien = currentUser) => setPeriodos(prev => ({
    ...prev,
    [periodo]: { ...prev[periodo], ...extra, bitacora: [{ cuando: ahora(), quien: quien.name, que, ...(detalle?.length ? { detalle } : {}) }, ...(prev[periodo].bitacora || [])] },
  }))
  // Un botón pasa el evento del clic; los atajos de la demo pasan una cuenta.
  const cuentaDe = u => (u && u.name && u.id != null ? u : currentUser)
  const nombreDe = id => colaboradores.find(c => c.id === id)?.name || `#${id}`
  const quitar = id => {
    cambiarMes(m => ({ ...m, quitados: [...m.quitados, id], agregados: m.agregados.filter(x => x !== id) }))
    registrar(`Sacó a ${nombreDe(id)} de la planilla`)
  }
  const agregar = id => {
    cambiarMes(m => ({ ...m, agregados: [...m.agregados, id], quitados: m.quitados.filter(x => x !== id) }))
    registrar(`Agregó a ${nombreDe(id)} a la planilla`)
  }
  /* LOS ANTICIPOS MAYORES QUE EL LÍQUIDO, CASO POR CASO (03/11/2026, comentario 1 de Israel sobre
     P1b): cuánto se le paga igual este mes y en cuántas cuotas se recupera lo que falta. Vive con
     los demás ajustes del mes y queda en la bitácora. */
  const acordarAnticipos = cambios => {
    cambiarMes(m => {
      const aj = { ...m.ajustes }
      for (const c of cambios) aj[c.id] = { ...aj[c.id], anticipo: c.acuerdo }
      return { ...m, ajustes: aj }
    })
    registrar(`Decidió qué hacer con los anticipos mayores que el líquido de ${cambios.length === 1 ? nombreDe(cambios[0].id) : `${cambios.length} personas`}`, {},
      cambios.map(c => `${nombreDe(c.id)}: ${c.acuerdo ? `se le paga Bs ${bs(c.acuerdo.pagar)} este mes y el resto en ${c.acuerdo.cuotas === 1 ? 'una cuota' : `${c.acuerdo.cuotas} cuotas`}` : 'como dice Parámetros'}`))
    setDecidiendoAnt(false)
  }
  const ajustarDias = (id, v) => cambiarMes(m => ({ ...m, ajustes: { ...m.ajustes, [id]: { ...m.ajustes[id], dias: v } } }))
  // Los días se anotan al salir de la celda, no con cada tecla: un renglón por corrección.
  /* Lo imposible no se queda escrito: los días van enteros, de 0 a los del mes. Antes la celda
     mostraba 31 o −2 mientras el cálculo usaba 30 o 0, sin decir nada. */
  const anotarDias = (id, escrito) => {
    const n = Number(escrito)
    const valor = escrito === '' || !Number.isFinite(n) ? String(diasAntes?.id === id ? diasAntes.valor : p.diasMes) : String(Math.min(p.diasMes, Math.max(0, Math.round(n))))
    const deBaja = marcaDeBaja(bajas, id, periodo)
    const sugeridos = mes.filas.find(r => r.persona.id === id)?.diasSugeridos ?? p.diasMes
    if (valor !== String(escrito)) {
      ajustarDias(id, valor)
      setDiasAviso({ id, texto: escrito === '' ? 'Vacío: vuelve al valor de antes' : n > p.diasMes ? `Como mucho ${p.diasMes} días` : n < 0 ? 'No puede ser negativo' : 'Van días enteros' })
    } else if (deBaja && Number(valor) < sugeridos) {
      setDiasAviso({ id, texto: `${deBaja.texto}: el sueldo va completo. La Caja le devuelve una parte a la empresa (Subsidios)` })
    } else setDiasAviso(null)
    if (diasAntes?.id === id && String(diasAntes.valor) !== String(valor)) registrar(`Corrigió los días pagados de ${nombreDe(id)}: ${diasAntes.valor} → ${valor}`)
    setDiasAntes(null)
  }

  /* LAS NOVEDADES DEL MES (23/11/2026): horas, faltas, licencia sin goce y atrasos. Se guardan como
     los días, en los ajustes del mes, y se anotan en la bitácora al salir de la celda. */
  const ajustarNov = (id, k, v) => cambiarMes(m => ({ ...m, ajustes: { ...m.ajustes, [id]: { ...m.ajustes[id], [k]: v } } }))
  const anotarNov = (id, k, escrito) => {
    const n = Number(String(escrito).replace(',', '.'))
    const valor = escrito === '' ? '' : !Number.isFinite(n) || n < 0 ? '' : String(n)
    if (valor !== String(escrito)) ajustarNov(id, k, valor)
    const campo = CAMPOS_NOVEDADES.find(c => c.k === k)
    if (novAntes?.id === id && novAntes.k === k && String(novAntes.valor || '') !== valor) registrar(`Novedades de ${nombreDe(id)} · ${campo.t}: ${novAntes.valor || '0'} → ${valor || '0'} ${campo.u}`)
    setNovAntes(null)
  }

  /* SUBIR EL EXCEL DE NOVEDADES (23/11/2026, D4): reemplaza, en las personas del archivo, las
     columnas que trae; queda una línea en la bitácora con el archivo y cuántas personas. */
  const aplicarArchivo = (res, nombre) => {
    cambiarMes(m => {
      const aj = { ...m.ajustes }
      for (const x of res.aplicar) aj[x.persona.id] = { ...aj[x.persona.id], ...Object.fromEntries(Object.entries(x.valores).map(([k, v]) => [k, v ? String(v) : ''])) }
      return { ...m, ajustes: aj }
    })
    registrar(`Subió las novedades del archivo «${nombre}»: ${res.aplicar.length} ${res.aplicar.length === 1 ? 'persona' : 'personas'} (${res.columnas.map(c => c.t.toLowerCase()).join(', ')})`)
  }

  /* RECALCULAR: toma la foto de nuevo y anota qué cambió, persona por persona. Solo en borrador:
     en revisión el aprobador tiene que ver números quietos. */
  const recalcular = () => {
    const lineas = cambios.map(c => `${c.nombre}: ${c.texto}`)
    registrar(lineas.length ? `Recalculó la planilla: cambió ${lineas.length === 1 ? 'una persona' : `${lineas.length} personas`}` : 'Recalculó la planilla: sin cambios',
      { foto: fotoDeEntradas(hoy, periodo) }, lineas)
    setVerCambios(false)
  }

  /* ANULAR, NO ELIMINAR: la planilla sale de la lista de meses —así ese mes se puede generar de
     nuevo— pero se guarda aparte, en solo lectura, con su bitácora y el motivo. Antes de aprobar. */
  const anular = () => {
    const motivo = (anulando || '').trim()
    if (!motivo) return
    const evento = { cuando: ahora(), quien: currentUser.name, que: 'Anuló la planilla', detalle: [`Motivo: ${motivo}`] }
    const { foto: _f, ...resto } = info // eslint-disable-line no-unused-vars
    setAnuladas(prev => [{ ...resto, periodo, estadoAntes: info.estado, estado: 'anulada', anulada: evento.cuando, anuladaPor: currentUser.name, motivo,
      suma: calc.suma, personas: calc.filas.length, bitacora: [evento, ...(info.bitacora || [])] }, ...prev])
    setAjustes(prev => { const { [periodo]: _a, ...otros } = prev; return otros }) // eslint-disable-line no-unused-vars
    setPeriodos(prev => { const { [periodo]: _p, ...otros } = prev; return otros }) // eslint-disable-line no-unused-vars
    navigate('/remuneracion/planilla')
  }

  // Las descargas también: qué se bajó, en qué formato y de qué parte de la empresa.
  const anotarDescarga = (que, formato) => registrar(`Descargó ${que} (${FORMATO[formato] || formato})`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa'])
  const conRegistro = (que, descargar) => formato => { anotarDescarga(que, formato); return descargar(formato) }

  /* LA CADENA DE APROBACIÓN (06/10/2026, ver `aprobacion.js`). Al enviar, la planilla se lleva una
     copia de la cadena vigente: cambiar la configuración después no la toca. Cada paso lo aprueba
     o lo devuelve quien le toca; devolver pide un comentario y la cadena empieza de cero. */
  const nombreCuenta = id => users.find(u => u.id === id)?.name || `Cuenta ${id}`
  const cadena = cadenaDe(info)
  const pasoActual = info?.pasoActual || 0
  const permiso = info?.estado === 'revision' ? puedeAprobar(info, currentUser, nombreCuenta) : { puede: false }
  /* EL RC-IVA (22/10/2026): ninguna planilla se aprueba sin su UFV inicial y su UFV final, haya
     saldos a favor o no (decisión de Israel sobre el HTML «Escenarios a mano y con el sistema»: la
     UFV es una parametrización previa, como dijo Fabiola, y sin ella la tributaria sale incompleta).
     Los formularios sin verificar no entran: se avisa. */
  const mesAnteriorFin = finDePeriodo(mesAnterior(periodo))
  const abiertaRc = info?.estado !== 'aprobada'
  const faltaUfv = abiertaRc && !(p.ufvInicial && p.ufvFinal)
  const conSaldo = filas.filter(r => (r.rc?.anterior || 0) > 0).length
  // Lo que subió un trabajador después de generar no está en la foto: se mira contra hoy.
  const f110SinVerificar = abiertaRc ? vivo.filas.filter(r => r.rc?.porVerificar) : []
  // La UFV pudo cargarse después de generar: entonces lo que falta es recalcular, no cargarla.
  const ufvYaCargada = faltaUfv && !!(vivo.p.ufvInicial && vivo.p.ufvFinal)
  /* SOLO PARA EL PROTOTIPO: a quién cambiar para aprobar el paso actual sin ir a «Ver como»
     (pedido de Israel, 06/10/2026). Es la primera cuenta que puede aprobarlo. */
  const puedeDemo = u => puedeAprobar(info, u, nombreCuenta).puede
  const aprobadorDemo = info?.estado === 'revision' && !permiso.puede
    ? users.find(u => !u.mobile && puedeDemo(u)) || users.find(puedeDemo) || null
    : null
  /* NADIE PUEDE APROBAR ESTE PASO: pasa si el único que lo aprueba es quien envió. La planilla
     quedaría trabada, así que quien la envió siempre puede devolverla al borrador. */
  const trabada = info?.estado === 'revision' && !users.some(u => puedeAprobar(info, u, nombreCuenta).puede)
  /* SOLO PARA EL PROTOTIPO (22/10/2026, Israel: en la demo la cadena quedó trabada y no avanzaba): si
     nadie puede aprobar el paso —el único que lo aprueba es quien envió—, el atajo de la demo lo
     aprueba igual como esa cuenta, saltándose «quien envía no aprueba», y lo deja anotado. */
  const pasoTrabado = trabada ? cadena.pasos[pasoActual] : null
  const destrabadorDemo = pasoTrabado ? users.find(u => !pasoTrabado.personas || pasoTrabado.personas.includes(u.id)) || null : null
  /* Y ANTES DE ENVIAR: si quien va a enviar es el único del primer paso, después nadie podría
     aprobarlo. Se avisa, y en el prototipo se ofrece enviarla como otra cuenta. */
  const primerPaso = cadenaVigente.pasos[0]?.personas || []
  const enviariaTrabada = info?.estado === 'borrador' && cadenaVigente.separar && primerPaso.includes(currentUser.id)
    && !users.some(u => u.id !== currentUser.id && primerPaso.includes(u.id))
  const preparadorDemo = enviariaTrabada ? users.find(u => !u.mobile && u.role === 'admin' && !primerPaso.includes(u.id)) : null
  const puedeDevolver = permiso.puede || (info?.estado === 'revision' && info.envioId === currentUser.id)
  /* EL MES ANTERIOR SE REABRIÓ (06/11/2026, P7): esta planilla no se envía hasta que aquel se
     apruebe de nuevo, porque se calcula con lo que aquel deja. */
  const anteriorAbierta = !!periodos[mesAnterior(periodo)] && periodos[mesAnterior(periodo)].estado !== 'aprobada'
  /* ENVIAR SIN RECALCULAR (19/10/2026): el aviso de arriba ya dice que cambiaron datos; si igual
     se envía, se pide confirmar —el Salar recién avisa al procesar— y queda en el historial. */
  const enviar = u => {
    const quien = cuentaDe(u)
    if (anteriorAbierta) return
    if (cambios.length && !sinRecalcular) { setSinRecalcular(true); return }
    const detalle = [`Cadena: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`]
    if (cambios.length) detalle.push(`Enviada sin recalcular: ${cambios.length === 1 ? 'una persona tenía' : `${cambios.length} personas tenían`} datos nuevos`)
    registrar('Envió la planilla a aprobación',
      { estado: 'revision', cadena: cadenaVigente, envioId: quien.id, envioPor: quien.name, pasoActual: 0, aprobaciones: [] }, detalle, quien)
    setSinRecalcular(false)
  }
  const recalcularYEnviar = () => {
    if (anteriorAbierta) return
    recalcular()
    registrar('Envió la planilla a aprobación',
      { estado: 'revision', cadena: cadenaVigente, envioId: currentUser.id, envioPor: currentUser.name, pasoActual: 0, aprobaciones: [] },
      [`Cadena: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`])
    setSinRecalcular(false)
  }
  const devolver = () => {
    const comentario = (devolviendo || '').trim()
    if (!comentario || !puedeDevolver) return
    registrar(`Devolvió la planilla al borrador${cadena.pasos.length > 1 ? ` en el paso ${pasoActual + 1} · ${cadena.pasos[pasoActual].nombre}` : ''}`,
      { estado: 'borrador', pasoActual: 0, aprobaciones: [] }, [`Comentario: ${comentario}`])
    setDevolviendo(null)
  }
  /* APROBAR EL ÚLTIMO PASO CONGELA: se guardan las filas, los totales y los parámetros con los que
     se calculó. Desde acá, cambiar una ficha o el salario mínimo ya no mueve este mes. */
  /* `u`: en la demo, el atajo violeta aprueba como la cuenta a la que le toca el paso, en un clic y
     sin cambiar de usuario (22/10/2026). */
  const aprobar = (u, { saltarRegla = false } = {}) => {
    const quien = cuentaDe(u)
    const pasoAhora = cadena.pasos[pasoActual]
    const habilitado = saltarRegla ? (!pasoAhora?.personas || pasoAhora.personas.includes(quien.id)) : puedeAprobar(info, quien, nombreCuenta).puede
    if (!habilitado || faltaUfv) return
    const notaDemo = saltarRegla ? ['Solo en la demo: se saltó «quien envía la planilla no puede aprobarla»'] : undefined
    const paso = cadena.pasos[pasoActual]
    const aprobaciones = [...(info.aprobaciones || []), { paso: pasoActual, quien: quien.name, cuando: ahora() }]
    const etiqueta = cadena.pasos.length > 1 ? `Aprobó el paso ${pasoActual + 1} · ${paso.nombre}` : 'Aprobó la planilla'
    if (pasoActual < cadena.pasos.length - 1) {
      registrar(etiqueta, { pasoActual: pasoActual + 1, aprobaciones }, notaDemo, quien)
      return
    }
    /* La planilla congela también los datos de la empresa (20/10/2026): la boleta de este mes
       sigue mostrando la razón social y el NIT de hoy aunque cambien después. Y las boletas toman
       la configuración de este momento: se publican solas si así lo eligió la empresa. */
    const cuando = ahora()
    const { nombre, razonSocial, nit, direccionLegal, logo } = empresa || {}
    /* APROBADA DE NUEVO, TRAS REABRIRLA (06/11/2026, P7): «Corregida» solo para las boletas que
       estaban publicadas y a cuya persona le cambió algún monto (R1); y las boletas se publican
       como se eligió en la ventana, porque se pregunta otra vez (comentario de la v2). */
    const reab = info.reabierta
    if (reab && !publicacion) return
    const cambiaron = reab ? cambiaronMontos(reab.antes, calc.filas) : []
    const corregidas = reab ? cambiaron.filter(id => (reab.publicadas || []).includes(id)) : []
    const { antes: _antes, ...reabSinMontos } = reab || {} // eslint-disable-line no-unused-vars
    const notaReab = reab ? [
      `Reabierta el ${fechaHora(reab.cuando)} («${reab.motivo}»)`,
      cambiaron.length ? `Cambió algún monto a ${cambiaron.length === 1 ? 'una persona' : `${cambiaron.length} personas`}` : 'Ningún monto cambió',
      corregidas.length ? (corregidas.length === 1 ? 'Sale como «Corregida» una boleta que ya se había publicado' : `Salen como «Corregida» ${corregidas.length} boletas que ya se habían publicado`) : 'Ninguna boleta sale como «Corregida»',
      `Boletas: ${publicacion.modo === 'ahora' ? 'se publican ahora' : publicacion.modo === 'fecha' ? `se publican el ${fechaHoraCorta(publicacion.programada)}` : 'quedan para publicar a mano'}`,
    ] : []
    // Se congela liviano y sin la foto, que ya no se usa (03/11/2026, `congelar` en mes.js).
    registrar(`${etiqueta}: ${cadena.pasos.length > 1 ? 'la planilla quedó' : 'quedó'} aprobada y congelada`, {
      estado: 'aprobada', aprobada: cuando, aprobadaPor: quien.name, aprobaciones, foto: undefined,
      congelada: congelar(calc, { empresa: { nombre, razonSocial, nit, direccionLegal, logo } }),
      ...(reab ? { reabierta: undefined, correcciones: [...(info.correcciones || []), { ...reabSinMontos, reaprobada: cuando, cambiaron: cambiaron.length, corregidas: corregidas.length,
        // El código de cada boleta que dejó de valer: su QR dirá «Reemplazada» (P8).
        reemplazadas: Object.fromEntries(corregidas.map(id => [codigoDeMontos(periodo, id, reab.antes[id]), cuando])) }] } : {}),
    }, [...(notaDemo || []), ...notaReab], quien)
    const meta = reab
      ? metaAlReaprobar(publicacion, { cuando, quien: quien.name, aviso: normalizarConfig(configBoleta).aviso, corregidas })
      : metaAlAprobar(periodo, configBoleta, cuando, quien.name)
    setBoletas(prev => ({ ...prev, [periodo]: { ...(prev[periodo] || {}), meta, personas: prev[periodo]?.personas || {} } }))
    setPublicacion(null)
    /* Las dos UFV del mes quedan usadas: desde ahora no se corrigen (Parámetros › RC-IVA). */
    const usadas = [mesAnteriorFin, calc.p.fin]
    setUfvs(prev => prev.map(v => (usadas.includes(v.fecha) && !v.usadaEn ? { ...v, usadaEn: `Planilla de ${nombreMes(periodo)}` } : v)))
    irA(4)
  }
  /* CONFIRMAR ANTES DE CONGELAR (28/10/2026, punto 6 de la prueba): aprobar el último paso es lo único
     sin vuelta atrás —congela los montos, deja usadas las UFV y, según la configuración, publica las
     boletas y manda los correos—, así que pide confirmar en una ventana que dice todo eso. Los pasos
     intermedios siguen en un clic: no congelan nada y el paso siguiente puede devolverla. */
  const pedirAprobar = (u, opciones) => {
    if (pasoActual < cadena.pasos.length - 1) { aprobar(u, opciones); return }
    setPublicacion(null)
    setConfirmarAp({ u, opciones })
  }

  /* LAS OBSERVACIONES, AGRUPADAS POR TIPO (20/10/2026, `observaciones.js`): el panel, la franja
     de números y el filtro «Observaciones» salen de lo mismo. */
  const faltaMinisterio = new Set(planillaOVT(filas, p).conErrores.map(x => x.persona.id))
  const obs = resumenObservaciones(filas, p, faltaMinisterio)
  const pasaObs = r => !filtros.obs || tieneObs(obs.porId, r.persona.id, filtros.obs)
  const filasVistas = filtrar(filas, filtros, busqueda, porId).filter(pasaObs)
  const fueraVistos = filtrar(fuera, filtros, busqueda, porId)
  const barraFiltros = (items, extra, derecha) => (
    <FiltrosPlanilla items={items} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros}
      busqueda={busqueda} setBusqueda={setBusqueda} tiposObs={obs.tipos} derecha={derecha}>{extra}</FiltrosPlanilla>
  )
  // De a 50: con 2.500 personas las tablas de los pasos 1 y 2 se paginan (la hoja, en su componente).
  const paginar = (lista, clave) => {
    const paginas = Math.max(1, Math.ceil(lista.length / 50))
    const n = Math.min(pag.k === clave ? pag.n : 1, paginas)
    return { visibles: lista.slice((n - 1) * 50, n * 50), n, paginas, desde: lista.length ? (n - 1) * 50 + 1 : 0, hasta: Math.min(n * 50, lista.length), ir: x => setPag({ k: clave, n: x }) }
  }
  const verObservaciones = () => { setVerObs(v => (paso === 3 ? !v : true)); if (paso !== 3) irA(3) }
  const verTipoEnHoja = tipo => { setFiltros(f => ({ ...f, obs: tipo })); setVerObs(false); if (paso !== 3) irA(3) }
  const externos = fuera.filter(x => x.motivo.startsWith('Ocupa un cargo externo'))
  /* LO QUE EL AVISO DE ARRIBA DICE ES LO MISMO QUE LA HOJA PINTA: las observaciones salen de
     las mismas columnas (las celdas en ámbar), no de una lista aparte. */
  const COL = k => COLUMNAS.find(c => c.k === k)
  const sinJornada = filas.filter(r => COL('horas').ojo(r, p)).length

  /* LOS BONOS DE LA EMPRESA EN ESTA PLANILLA (Etapa 2): los montos del mes que faltan o esperan
     que RRHH los acepte, y lo distinto al mes anterior, que es lo que mira quien aprueba. */
  const bonosPendientes = filas.flatMap(r => (r.bonosEmpresa || []).filter(x => x.pendiente).map(x => ({ ...x, quien: r.persona.name })))
  const anterior = periodos[mesAnterior(periodo)]
  const filasAnteriores = anterior?.congelada?.filas
    || (anterior ? calcularMes(mesAnterior(periodo), { ...(anterior.foto || hoy), nodos, organigrama, delMes: ajustes[mesAnterior(periodo)] || VACIA, periodos }).filas : [])
  const difBonos = diferenciasDeBonos(filasAnteriores, filas)
  const hayBonos = filas.some(r => r.bonosEmpresa?.length) || filasAnteriores.some(r => r.bonosEmpresa?.length)

  /* LAS SALIDAS SE SACAN CON LOS MISMOS FILTROS DE LA PLANILLA (09/11/2026, D7b del aguinaldo).
     Antes era un desplegable de a uno: toda la empresa, una regional, una sucursal o una sucursal
     ante la Gestora o el Ministerio. Ahora es la barra de los otros pasos, con varios valores por
     nivel y los niveles cruzados —«las sucursales 1 y 2 de Ventas», «todos los de Santa Cruz»—,
     más la sucursal ante el Ministerio (la OVT se presenta por ella; Fabiola, 05/10/2026), la de la
     Gestora y el tipo de trabajador. Lo que se ve es lo que se descarga. */
  const elegidas = filasVistas
  const segmento = hayFiltros(filtros) || busqueda.trim() ? 'filtrado' : ''
  // Lo elegido, en palabras, para el archivo y el título del PDF: legible, no el código interno.
  const nombreSeg = segmento ? (textoDeFiltros(filtros, { nodos, items: filas }) || `búsqueda ${busqueda.trim()}`) : ''
  const sufijo = nombreSeg ? '-' + nombreSeg.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''
  const ovt = planillaOVT(elegidas, p)
  const aprobada = info.estado === 'aprobada'

  /* LAS DECLARACIONES QUE SALEN DE LA PLANILLA APROBADA (06/10/2026): la del Ministerio, las dos
     de la Gestora y la tributaria de Impuestos. Todas siguen la misma forma —tarjeta, revisión de
     lo que falta, «Ver cómo sale», y la descarga anotada en el historial—, así que se describen
     una vez acá. */
  const sip = planillaSIP(elegidas, periodo)
  const ans = planillaANS(elegidas)
  const trib = planillaTributaria(elegidas, p, ufvs)
  const subt = n => `${nombreMes(periodo)} · ${nombreSeg ? nombreSeg + ' · ' : ''}${n} ${n === 1 ? 'persona' : 'personas'}`
  const DECLARACIONES = [
    { key: 'ovt', ico: <Landmark size={19} />, titulo: 'Planilla del Ministerio (OVT)', corto: 'la planilla del Ministerio', ante: 'El Ministerio', salida: ovt, titulos: TITULOS_OVT, etiquetaCsv: 'Para subir a la OVT',
      que: 'Las 46 columnas oficiales con los códigos del instructivo, en el archivo que se sube a la OVT.',
      nota: 'Las 46 columnas en el orden oficial, con los códigos del instructivo: nombres sin tildes, fechas dd/mm/aaaa, sí y no como 1 y 0, números sin separador de miles. En «Haber básico» va lo ganado por los días pagados. Supuesto a confirmar con la especialista: el Aporte Nacional Solidario no va en esta planilla.',
      descargar: f => descargarOVT(f, `planilla-ovt-${periodo}${sufijo}`, ovt, { subtitulo: subt(ovt.filas.length) }) },
    { key: 'sip', ico: <PiggyBank size={19} />, titulo: 'Gestora · SIP (aportes)', corto: 'la declaración SIP de la Gestora', ante: 'La Gestora', salida: sip, titulos: TITULOS_SIP,
      que: 'Las 16 columnas de la declaración de aportes al Sistema Integral de Pensiones, como la real de julio. Entran quienes aportan.',
      nota: 'Nombre en cinco partes, con el apellido de casada. Novedades: solo «I», el ingreso del mes con su fecha (el retiro llega con el finiquito; licencias y suspensiones, más adelante). Tipo de asegurado D. Cotización adicional 0.',
      descargar: f => descargarDeclaracion('sip', f, `gestora-sip-${periodo}${sufijo}`, sip, { subtitulo: subt(sip.filas.length) }) },
    { key: 'ans', ico: <PiggyBank size={19} />, titulo: 'Gestora · Aporte Nacional Solidario', corto: 'la declaración del Solidario', ante: 'La Gestora', salida: ans, titulos: TITULOS_ANS,
      que: ans.filas.length ? 'Las 11 columnas de la declaración del Solidario. Solo quienes lo pagan, con su total ganado real (sin tope).' : 'Este mes nadie pasa de Bs 13.000: la declaración del Solidario no corresponde.',
      nota: 'Solo aparecen quienes pagan el Aporte Nacional Solidario. En «Total ganado solidario» va el ganado real: el Solidario no tiene tope.',
      descargar: f => descargarDeclaracion('ans', f, `gestora-solidario-${periodo}${sufijo}`, ans, { subtitulo: subt(ans.filas.length) }) },
    { key: 'trib', ico: <Receipt size={19} />, titulo: 'Impuestos · Planilla tributaria RC-IVA', corto: 'la planilla tributaria', ante: 'Impuestos', salida: trib, titulos: TITULOS_TRIBUTARIA,
      que: 'Las 18 columnas de la planilla tributaria, como la real de julio, con la hoja «DATOS» (período y UFV).',
      nota: `Nombre en un solo campo, apellidos primero. La casilla 693 sale del Formulario 110 verificado de cada persona y los saldos a favor, de la planilla aprobada del mes anterior (o del saldo inicial), actualizados con la UFV inicial y la final. Lo retenido es el RC-IVA de la planilla. Hoja «DATOS»: período ${trib.datos.periodo.slice(0, 7)}, UFV anterior ${trib.datos.ufvAnterior || '—'}, UFV actual ${trib.datos.ufvActual || '—'}.`,
      descargar: f => descargarDeclaracion('trib', f, `planilla-tributaria-${periodo}${sufijo}`, trib, { subtitulo: subt(trib.filas.length) }) },
  ]
  const verDecl = DECLARACIONES.find(d => d.key === verSalida)
  const conErrores = DECLARACIONES.flatMap(d => d.salida.conErrores.map(x => ({ ...x, d })))
  const conAvisos = DECLARACIONES.flatMap(d => d.salida.conAvisos.map(x => ({ ...x, d })))

  /* ══ REABRIR (06/11/2026, P7; las reglas en `reabrir.js`) ══
     Se pide con un motivo y lo aprueba la misma cadena de la planilla (P7a). Mientras el pedido va
     en camino, la planilla sigue aprobada; si alguien marca una presentación, el pedido se cae. */
  const bloqueo = bloqueoReabrir(periodos, periodo)
  const reap = info.reapertura
  const infoReap = reap ? { cadena: reap.cadena, pasoActual: reap.actual, envioId: reap.pidioId } : null
  const permisoReap = reap ? puedeAprobar(infoReap, currentUser, nombreCuenta) : { puede: false }
  const demoReap = reap && !permisoReap.puede ? users.find(u => !u.mobile && puedeAprobar(infoReap, u, nombreCuenta).puede) || null : null
  const conBoletaCong = (info.congelada?.filas || []).filter(r => !r.sinCalculo)
  const publicadaDe = id => estadoBoleta(boletas[periodo], id, conBoletaCong.find(r => r.persona.id === id)).publicada
  const nPublicadas = aprobada ? conBoletaCong.filter(r => publicadaDe(r.persona.id)).length : 0
  const siguiente = mesSiguiente(periodo)
  const avisoSiguiente = periodos[siguiente] ? `${nombreMes(siguiente).replace(/^./, c => c.toUpperCase())} está en borrador: hasta que esta se apruebe de nuevo, se calcula sin lo que esta deja (el saldo del RC-IVA, los anticipos y los préstamos) y no se puede enviar. Después hay que recalcularla.` : ''
  const pedirReabrir = motivo => {
    registrar('Pidió reabrir la planilla', { reapertura: { motivo, pidio: currentUser.name, pidioId: currentUser.id, cuando: ahora(), cadena: cadenaVigente, actual: 0, aprobaciones: [] } },
      [`Motivo: ${motivo}`, `Lo aprueba: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`])
    setPidiendoReabrir(false)
  }
  const aprobarReapertura = u => {
    const quien = cuentaDe(u)
    if (!reap || !puedeAprobar(infoReap, quien, nombreCuenta).puede) return
    const aprobaciones = [...(reap.aprobaciones || []), { paso: reap.actual, quien: quien.name, cuando: ahora() }]
    const varios = reap.cadena.pasos.length > 1
    if (reap.actual < reap.cadena.pasos.length - 1) {
      registrar(`Aprobó reabrir la planilla: paso ${reap.actual + 1} · ${reap.cadena.pasos[reap.actual].nombre}`, { reapertura: { ...reap, actual: reap.actual + 1, aprobaciones } }, undefined, quien)
      return
    }
    // Se retiran solo las boletas publicadas (comentario 1); lo que tenían queda en `antes`.
    const cuando = ahora()
    const { reg, retiradas } = retirarBoletas(boletas[periodo], conBoletaCong.map(r => r.persona.id), publicadaDe, cuando)
    setBoletas(prev => ({ ...prev, [periodo]: reg }))
    registrar(`${varios ? `Aprobó reabrir la planilla (paso ${reap.actual + 1})` : 'Aprobó reabrir la planilla'}: volvió al borrador`, {
      estado: 'borrador', reapertura: undefined, congelada: undefined, aprobada: undefined, aprobadaPor: undefined,
      aprobaciones: [], pasoActual: 0, cadena: undefined, envioId: undefined, envioPor: undefined,
      reabierta: { cuando, motivo: reap.motivo, pidio: reap.pidio, aprobaciones, aprobadaAntes: info.aprobada, aprobadaPorAntes: info.aprobadaPor,
        antes: resumenMontos(info.congelada?.filas), publicadas: retiradas.map(String) },
    }, [`Motivo: ${reap.motivo}`, `Lo pidió ${reap.pidio}`, retiradas.length ? `Se ${retiradas.length === 1 ? 'retiró una boleta publicada' : `retiraron ${retiradas.length} boletas publicadas`}` : 'No había boletas publicadas: no se retiró ninguna'], quien)
    irA(3)
  }
  const rechazarReapertura = comentario => registrar('Rechazó el pedido de reabrir', { reapertura: undefined }, [`Pedido de ${reap.pidio}: ${reap.motivo}`, `Comentario: ${comentario}`])
  const retirarPedido = () => registrar('Retiró su pedido de reabrir', { reapertura: undefined }, [`Motivo del pedido: ${reap.motivo}`])
  const marcarPresentada = (x, { fecha: dia, archivo }) => {
    const cae = !!info.reapertura
    registrar(`Marcó presentada: ${x.titulo}`, {
      presentaciones: { ...(info.presentaciones || {}), [x.key]: { fecha: dia, ...(archivo ? { archivo } : {}), por: currentUser.name, cuando: ahora() } },
      ...(cae ? { reapertura: undefined } : {}),
    }, [`Fecha: ${fecha(dia)}`, archivo ? `Comprobante: ${archivo.nombre}` : 'Sin comprobante', ...(cae ? [`Se cayó el pedido de reabrir de ${info.reapertura.pidio}: ya hay algo presentado`] : [])])
  }
  const desmarcarPresentada = x => {
    const { [x.key]: antes, ...resto } = info.presentaciones || {}
    registrar(`Desmarcó la presentación: ${x.titulo}`, { presentaciones: resto }, [`Estaba marcada como presentada el ${fecha(antes.fecha)}, por ${antes.por}`])
  }

  const PASOS = [
    { t: 'Personas', n: filas.length },
    { t: 'Novedades' },
    { t: 'Revisar y aprobar' },
    { t: 'Salidas' },
  ]
  const hechos = ESTADOS[info.estado].paso
  /* Las acciones viven en la cabecera, en todos los pasos (20/10/2026). Las que piden confirmar
     algo —enviar sin recalcular, devolver, anular— lo hacen en «Revisar y aprobar». */
  const enRevisar = fn => () => { if (paso !== 3) irA(3); fn() }
  const ingresos = filas.filter(r => r.f['3.25']?.slice(0, 7) === periodo)
  const lineaEstado = info.estado === 'borrador'
    ? `Calculada el ${fechaHora(foto?.tomada || info.generada)} · al enviarla pasa por ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`
    : info.estado === 'revision'
      ? `${cadena.pasos.length > 1 ? `Paso ${pasoActual + 1} de ${cadena.pasos.length} · ${cadena.pasos[pasoActual].nombre} · ` : ''}${cadena.pasos[pasoActual]?.personas ? `le toca a ${cadena.pasos[pasoActual].personas.map(nombreCuenta).join(' o ')}` : 'lista para aprobar'}${info.envioPor ? ` · enviada por ${info.envioPor}` : ''}`
      : `Aprobada el ${fechaHora(info.aprobada)} por ${info.aprobadaPor} · salario mínimo Bs ${bs(p.smn)}, Gestora ${String(p.tasaGestora).replace('.', ',')} %`

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/planilla">Planilla de sueldos › Planillas</Link> › {nombreMes(periodo)}</div>

      {/* LA CABECERA DEL MES (20/10/2026, HTML «Planilla de sueldos · Ejemplo de mejora»): título,
          estado, a quién pasa y las acciones en una franja; abajo, los números y lo que hay para
          revisar. Antes eran la cabecera, una barra de estado en el paso 3 y tres tarjetas. */}
      <div className="mc-cab">
        <div className="mc-tit">
          <h1 className="pl-title" style={{ margin: 0 }}>Planilla de {nombreMes(periodo)}</h1>
          <ChipEstado estado={info.estado} />
          <small>01/{periodo.slice(5)} – {fecha(p.fin)} · {lineaEstado}</small>
        </div>
        <div className="mc-acc">
          {info.estado === 'borrador' && (<>
            <button className="pl-btn-cancel" onClick={recalcular}><RefreshCw size={14} /> Recalcular</button>
            <button className="pl-btn-save" disabled={anteriorAbierta} title={anteriorAbierta ? `Primero hay que aprobar de nuevo la planilla de ${nombreMes(mesAnterior(periodo))}` : undefined} onClick={enRevisar(enviar)}><Send size={14} /> Enviar a aprobación</button>
          </>)}
          {info.estado === 'revision' && (<>
            <button className="pl-btn-cancel" disabled={!puedeDevolver} onClick={enRevisar(() => setDevolviendo(''))}><Undo2 size={14} /> Devolver al borrador</button>
            <button className="pl-btn-save" disabled={!permiso.puede || faltaUfv} title={faltaUfv ? 'Falta la UFV del mes: ver el aviso de abajo' : undefined} onClick={() => pedirAprobar()}><Check size={14} /> {cadena.pasos.length > 1 ? `Aprobar paso ${pasoActual + 1}` : 'Aprobar planilla'}</button>
          </>)}
          {info.estado === 'aprobada' && !reap && <button className="pl-btn-cancel" disabled={!!bloqueo} title={bloqueo || 'Volver al borrador para corregirla, con un motivo y la aprobación de la cadena'} onClick={() => setPidiendoReabrir(true)}><Unlock size={14} /> Pedir reabrir</button>}
          {info.estado === 'aprobada' && paso !== 4 && <button className="pl-btn-save" onClick={() => irA(4)}>Ir a las salidas <ArrowRight size={14} /></button>}
          <div className="rm-mas">
            <button className="pl-btn-cancel rm-mas-btn" aria-label="Más: historial y anular" aria-expanded={menuMas} onClick={() => setMenuMas(v => !v)}><MoreHorizontal size={16} /></button>
            {menuMas && (
              <div className="rm-mas-lista" onMouseLeave={() => setMenuMas(false)}>
                <button className="neutro" onClick={() => { setMenuMas(false); setVerHistorial(true) }}><History size={14} /> Historial</button>
                <small>Quién hizo qué y cuándo.</small>
                {info.estado !== 'aprobada' && <><button onClick={() => { setMenuMas(false); if (paso !== 3) irA(3); setAnulando('') }}><Archive size={14} /> Anular esta planilla</button>
                  <small>Solo antes de aprobar. Pide un motivo y no se borra.</small></>}
              </div>
            )}
          </div>
        </div>
      </div>
      {(enviariaTrabada || (info.estado === 'revision' && !permiso.puede && permiso.motivo)) && (
        <div className="mc-porque">
          {enviariaTrabada ? 'Si la envía usted, nadie va a poder aprobar el paso 1: le toca solo a usted, y quien envía no aprueba.' : permiso.motivo}
          {info.estado === 'revision' && trabada && <> Nadie más puede aprobar este paso: agregue a otra persona en Parámetros › Aprobación, o apague «quien envía no puede aprobarla». Mientras tanto, se puede devolver al borrador.</>}
          {/* Los atajos de la demo hacen la acción como la otra cuenta, en un clic y sin cambiar de
              usuario (22/10/2026): antes solo cambiaban de usuario y había que tocar el botón después. */}
          {preparadorDemo && <button className="rm-demo" onClick={enRevisar(() => enviar(preparadorDemo))} title="Solo en el prototipo: la envía como otra cuenta">Demo · enviar como {preparadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
          {destrabadorDemo && <button className="rm-demo" disabled={faltaUfv} onClick={() => pedirAprobar(destrabadorDemo, { saltarRegla: true })} title={faltaUfv ? 'Falta la UFV del mes' : 'Solo en el prototipo: aprueba saltándose «quien envía no aprueba»'}>Demo · aprobar {cadena.pasos.length > 1 ? `paso ${pasoActual + 1} ` : ''}igual, como {destrabadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
          {aprobadorDemo && <button className="rm-demo" disabled={faltaUfv} onClick={() => pedirAprobar(aprobadorDemo)} title={faltaUfv ? 'Falta la UFV del mes' : 'Solo en el prototipo: aprueba este paso como la cuenta a la que le toca'}>Demo · aprobar {cadena.pasos.length > 1 ? `paso ${pasoActual + 1} ` : ''}como {aprobadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
        </div>
      )}
      {reap && info.estado === 'aprobada' && (
        <PedidoReabrir reap={reap} permiso={permisoReap} nombreCuenta={nombreCuenta} esQuienPidio={reap.pidioId === currentUser.id} demo={demoReap}
          onAprobar={aprobarReapertura} onRechazar={rechazarReapertura} onRetirar={retirarPedido} />
      )}
      {info.reabierta && info.estado !== 'aprobada' && (
        <div className="est-aviso rp-reab" style={{ marginBottom: 10 }}>
          <Unlock size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>Reabierta el {fechaHora(info.reabierta.cuando)}</strong>, a pedido de {info.reabierta.pidio}: «{info.reabierta.motivo}». Estaba aprobada desde el {fechaHora(info.reabierta.aprobadaAntes)}.{' '}
            {info.reabierta.publicadas?.length ? `Se ${info.reabierta.publicadas.length === 1 ? 'retiró una boleta publicada' : `retiraron ${info.reabierta.publicadas.length} boletas publicadas`}. ` : ''}Al aprobarla de nuevo se pregunta cuándo publicar las boletas.</span>
        </div>
      )}
      {anteriorAbierta && info.estado === 'borrador' && (
        <div className="est-aviso" style={{ marginBottom: 10 }}>
          <Lock size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>La planilla de {nombreMes(mesAnterior(periodo))} se reabrió.</strong> Esta no se envía hasta que aquella se apruebe de nuevo: mientras tanto se calcula sin lo que aquella deja (el saldo del RC-IVA, los anticipos y los préstamos). Después, recalcúlela.</span>
          <Link className="pl-btn-cancel" to={`/remuneracion/planilla/${mesAnterior(periodo)}`}>Ir a {nombreMes(mesAnterior(periodo)).split(' ')[0]}</Link>
        </div>
      )}
      {(faltaUfv || f110SinVerificar.length > 0) && (
        <div className="bc-alerta" style={{ marginBottom: 10 }}>
          <AlertTriangle size={16} />
          <span>
            {faltaUfv && ufvYaCargada && <><b>La UFV ya está cargada: falta recalcular.</b> La planilla todavía se calculó sin ella: no se aprueba hasta recalcularla. </>}
            {faltaUfv && !ufvYaCargada && <><b>Falta la UFV {!p.ufvInicial && !p.ufvFinal ? `del ${fecha(mesAnteriorFin)} y la del ${fecha(p.fin)}` : !p.ufvInicial ? `inicial (${fecha(mesAnteriorFin)})` : `final (${fecha(p.fin)})`}.</b> Sin las dos la planilla no se aprueba{conSaldo ? <>: {conSaldo === 1 ? 'una persona trae' : `${conSaldo} personas traen`} saldo a favor del RC-IVA que hay que actualizar</> : ''}. Cargue la UFV en Parámetros y recalcule. </>}
            {f110SinVerificar.length > 0 && <>{f110SinVerificar.length === 1 ? 'Un Formulario 110 está' : `${f110SinVerificar.length} Formularios 110 están`} <b>por verificar</b>: {f110SinVerificar.length === 1 ? `no entra a la planilla hasta que ${area.por} lo verifique` : `no entran a la planilla hasta que ${area.por} los verifique`}.</>}
          </span>
          {faltaUfv && ufvYaCargada && info.estado === 'borrador' ? <button type="button" className="bc-link" onClick={recalcular}>Recalcular →</button>
            : faltaUfv && ufvYaCargada ? <span className="bc-tenue">Hay que devolverla al borrador para recalcular.</span>
            : faltaUfv ? <Link className="bc-link" to="/remuneracion/parametros/rc-iva">Cargar la UFV →</Link>
            : <Link className="bc-link" to={`/remuneracion/rc-iva/registro?mes=${periodo}&ver=porVerificar`}>Verificar →</Link>}
        </div>
      )}
      {/* LA CADENA: hecho (quién y cuándo), el paso actual y los que faltan. */}
      {info.cadena && info.estado !== 'borrador' && (
        <div className="rm-cadena mc-cadena">
          {cadena.pasos.map((x, i) => {
            const hecho = (info.aprobaciones || []).find(a => a.paso === i)
            const actual = info.estado === 'revision' && i === pasoActual
            return (
              <div key={i} className={`rm-eslabon${hecho ? ' hecho' : actual ? ' actual' : ''}`}>
                <span className="pt">{hecho ? <Check size={13} /> : i + 1}</span>
                <div>
                  <div className="t">{x.nombre}</div>
                  <div className="d">{hecho ? `Aprobó ${hecho.quien} · ${fechaHora(hecho.cuando)}` : actual ? `Le toca a ${(x.personas || []).map(nombreCuenta).join(' o ') || 'cualquiera'}` : 'Pendiente'}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mc-num">
        <div><span>Total ganado</span><b>{bs(suma.totalGanado)}</b></div>
        <div><span>Descuentos</span><b>{bs(suma.descuentos)}</b></div>
        <div><span>Líquido pagable</span><b>{bs(suma.liquido)}</b></div>
        {/* «A pagar» es lo que falta depositar: el líquido menos lo ya adelantado (03/11/2026, C2). */}
        <div><span>A pagar</span><b className="verde">{bs(suma.aPagar ?? suma.liquido)}</b></div>
        <div className="obs"><span>Para revisar</span>
          {obs.total
            ? <><button type="button" className="mc-obs-btn" aria-expanded={verObs} onClick={verObservaciones}>{obs.total} {obs.total === 1 ? 'observación' : 'observaciones'}</button><small>en {obs.personas.toLocaleString('es-ES')} de {filas.length.toLocaleString('es-ES')} {filas.length === 1 ? 'persona' : 'personas'}</small></>
            : <><b className="verde" style={{ fontSize: 15 }}>Sin observaciones</b><small>{filas.length.toLocaleString('es-ES')} personas</small></>}
        </div>
      </div>

      <nav className="mc-pasos" role="tablist" aria-label="Pasos de la planilla">
        {PASOS.map((x, i) => (
          <button key={x.t} role="tab" aria-selected={paso === i + 1} className={`${i < hechos ? 'hecho' : ''}${paso === i + 1 ? ' on' : ''}`} onClick={() => irA(i + 1)}>
            <i>{i < hechos ? <Check size={12} /> : i + 1}</i>{x.t}{x.n != null && <small>{x.n.toLocaleString('es-ES')}</small>}
          </button>
        ))}
      </nav>

      {/* EL PANEL DE OBSERVACIONES: por tipo, con cuántas, los primeros nombres y «Ver en la hoja». */}
      {verObs && (
        <section className="mc-obs" aria-label="Observaciones">
          <div className="mc-obs-cab">
            <b>{obs.total} {obs.total === 1 ? 'observación' : 'observaciones'} en {obs.personas} {obs.personas === 1 ? 'persona' : 'personas'}</b>
            <span className="pll-tenue">Agrupadas por tipo: se revisa un tipo a la vez.</span>
            <button type="button" className="bc-link-x" onClick={() => setVerObs(false)}>Cerrar</button>
          </div>
          {obs.tipos.filter(t => t.n).map(t => {
            /* «RESOLVER →» (11/11/2026, «Por resolver» de Descuentos): lleva a donde se arregla. La
               autorización, al catálogo («Adjuntar» en su franja); los montos variables, a la carga
               mensual de descuentos o, si solo faltan de bonos, a la de bonos. Y la observación de
               la autorización dice de qué descuento es. */
            const descSinAut = t.key === 'autorizacion' ? [...new Set(t.gente.flatMap(r => (r.descEmpresa || []).filter(x => x.pendienteCarga === 'sinRespaldo').map(x => x.nombre)))] : []
            const varDesc = t.key === 'variables' && t.gente.some(r => (r.descEmpresa || []).some(x => x.pendienteCarga && x.pendienteCarga !== 'sinRespaldo'))
            const resolver = !editable ? null : t.key === 'autorizacion' ? '/remuneracion/descuentos/catalogo'
              : t.key === 'variables' ? `/remuneracion/${varDesc ? 'descuentos' : 'bonos'}/carga?mes=${periodo}` : null
            return (
            <div key={t.key} className={`mc-obs-g${t.rojo ? ' rojo' : ''}`}>
              <span className="ico">{t.rojo ? '!' : <AlertTriangle size={14} />}</span>
              <span className="txt"><b>{t.key === 'minimo' && p.smn ? `Ganan menos que el mínimo de ${nombreMes(periodo)}: Bs ${p.smn.toLocaleString('es-ES', { useGrouping: 'always' })}` : t.titulo}</b><small>{descSinAut.length ? `${descSinAut.map(n => `«${n}»`).join(', ')}: ${t.por.charAt(0).toLowerCase()}${t.por.slice(1)}` : t.por}</small>
                <small className="nombres">{t.gente.slice(0, 3).map(r => r.persona.name.split(' ').slice(0, 2).join(' ')).join(', ')}{t.n > 3 ? ` y ${t.n - 3} más` : ''}</small></span>
              <span className="n">{t.n.toLocaleString('es-ES')}</span>
              {t.key === 'anticipo' && editable && <button type="button" className="pl-btn-save" onClick={() => setDecidiendoAnt(true)}>Decidir</button>}
              <button type="button" className="pl-btn-cancel" onClick={() => verTipoEnHoja(t.key)}>Ver en la hoja</button>
              {resolver && <button type="button" className="pl-btn-save" onClick={() => navigate(resolver)}>Resolver <ArrowRight size={13} /></button>}
            </div>
            )
          })}
          {(sinJornada > 0 || !p.clasificacion) && (
            <div className="mc-obs-todos">Para todos, sin contar como observación:{sinJornada > 0 && ` a ${sinJornada === 1 ? 'una persona' : `${sinJornada} personas`} la ficha no le dice la jornada (se asumen 8 horas)`}{sinJornada > 0 && !p.clasificacion && ' ·'}{!p.clasificacion && ' falta la clasificación laboral de la empresa en Parámetros › Generales (opcional para el Ministerio)'}.</div>
          )}
        </section>
      )}

      {/* LA QUINCENA DEL MES SIN MARCAR COMO PAGADA (03/11/2026, P1a): la planilla no la resta. */}
      {info.estado !== 'aprobada' && (suma.quinPrevista || 0) > 0 && (
        <div className="est-aviso" style={{ marginBottom: 14 }}>
          <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span style={{ flex: 1 }}><strong>La quincena de {nombreMes(periodo)} no está marcada como pagada</strong>: la planilla no la resta. Según las fichas, serían Bs {bs(suma.quinPrevista)} a {filas.filter(r => r.quinPrevista > 0).length.toLocaleString('es-ES')} personas. Si ya se pagó, márquela y recalcule.</span>
          <Link className="pl-btn-cancel" to="/remuneracion/descuentos/anticipos">Ir a Anticipos</Link>
        </div>
      )}

      {/* LOS DATOS CAMBIARON DESDE EL ÚLTIMO CÁLCULO: se avisa y se recalcula a pedido. */}
      {cambios.length > 0 && (
        <div className="est-aviso" style={{ marginBottom: 14, display: 'block' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <RefreshCw size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ flex: 1, minWidth: 220 }}>
              <strong>Cambiaron los datos de {cambios.length === 1 ? 'una persona' : `${cambios.length} personas`}</strong> desde el último cálculo ({fechaHora(foto.tomada)}).{' '}
              {editable ? 'La planilla sigue con los números anteriores hasta recalcularla.' : 'Para tomarlos, primero hay que devolverla al borrador.'}
            </span>
            <button className="pl-btn-cancel" onClick={() => setVerCambios(v => !v)}>{verCambios ? 'Ocultar' : 'Ver qué cambió'}</button>
            {editable && <button className="pl-btn-save" onClick={recalcular}><RefreshCw size={14} /> Recalcular</button>}
          </div>
          {verCambios && (
            <ul style={{ margin: '10px 0 0 25px', padding: 0, fontSize: 13 }}>
              {cambios.map(c => <li key={c.id}><b>{c.nombre}</b>: {c.texto}</li>)}
            </ul>
          )}
        </div>
      )}

      {!editable && paso <= 2 && (
        <div className="est-aviso" style={{ marginBottom: 14 }}>
          <Lock size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{info.estado === 'revision'
            ? <>La planilla está <strong>en aprobación</strong>: para cambiar algo, quien le toca aprobar tiene que devolverla al borrador.</>
            : <>La planilla está <strong>aprobada y congelada</strong>: se ve tal como se aprobó.</>}</span>
        </div>
      )}

      {/* ══ 1 · PERSONAS ══
          Las cuatro tarjetas pasaron a ser botones de la barra que, además, recortan la lista. */}
      {paso === 1 && (() => {
        const enLista = vista1 === 'ingresos' ? filasVistas.filter(r => ingresos.includes(r)) : filasVistas
        const deFuera = vista1 === 'externos' ? fueraVistos.filter(x => externos.includes(x)) : fueraVistos
        const pg = paginar(vista1 === 'fuera' || vista1 === 'externos' ? deFuera : enLista, `p1|${vista1}|${JSON.stringify(filtros)}|${busqueda}`)
        return (
          <>
            {barraFiltros(filas, (
              <div className="fp-rapidos">
                {[['en', 'En planilla', filas.length], ['ingresos', 'Ingresos del mes', ingresos.length], ['fuera', 'Fuera de la planilla', fuera.length], ['externos', 'Cargos externos', externos.length]].map(([k, t, n]) => (
                  <button key={k} type="button" className={`bc-fil${vista1 === k ? ' on' : ''}`} onClick={() => setVista1(k)} title={k === 'externos' ? 'Ocupan un cargo externo en Organización: no se liquidan' : undefined}>{t} <b>{n.toLocaleString('es-ES')}</b></button>
                ))}
              </div>
            ))}
            {vista1 === 'fuera' || vista1 === 'externos' ? (
              <section className="cfg-card">
                <p className="cfg-desc">{vista1 === 'externos' ? 'Ocupan un cargo externo en Organización: están en la estructura pero no se liquidan en planilla.' : `No se les calcula nada este mes.${editable ? ' Se agregan si corresponde pagarles.' : ''}`}</p>
                <div className="pll-fuera">
                  {!pg.visibles.length && <div className="pll-tenue" style={{ fontSize: 13 }}>Nadie{vista1 === 'externos' ? ' ocupa un cargo externo' : ' fuera de la planilla'}{Object.values(filtros).some(Boolean) || busqueda ? ' con estos filtros' : ''}.</div>}
                  {pg.visibles.map(({ persona: c, motivo }) => (
                    <div key={c.id} className="pll-fuera-fila">
                      <Avatar persona={c} size={26} clase="as-avatar" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="as-name">{c.name}</div>
                        <div className="as-ruta">{motivo}</div>
                      </div>
                      {editable && !motivo.startsWith('Ocupa un cargo externo') && (
                        <button className="pl-btn-cancel" onClick={() => agregar(c.id)}><UserPlus size={14} /> Agregar</button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
                <table className="as-table rm-tabla pll-tabla">
                  <thead><tr><th>Colaborador</th><th>Situación del mes</th><th>Sucursal</th><th>Área</th><th className="num">Días</th><th className="num">Haber básico</th><th /></tr></thead>
                  <tbody>
                    {!pg.visibles.length && (
                      <tr><td colSpan={7} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>Nadie de la planilla coincide con los filtros.</td></tr>
                    )}
                    {pg.visibles.map(r => {
                      const ingreso = r.f['3.25']?.slice(0, 7) === periodo
                      const aMano = delMes.agregados.includes(r.persona.id)
                      return (
                        <tr key={r.persona.id}>
                          <td><Persona persona={r.persona} /></td>
                          <td>{ingreso ? <span className="rm-chip revision">Ingresó el {fecha(r.f['3.25'])}</span>
                            : aMano ? <span className="rm-chip borrador">Agregado a mano</span>
                            : <span className="pll-tenue">Mes completo</span>}
                            {marcaDeBaja(bajas, r.persona.id, periodo) && <div style={{ marginTop: 4 }}><span className="rm-chip revision">{marcaDeBaja(bajas, r.persona.id, periodo).texto}</span></div>}</td>
                          <td>{r.ub.nombres.sucursal || <span className="pll-tenue">—</span>}</td>
                          <td>{r.ub.nombres.unidad || <span className="pll-tenue">—</span>}</td>
                          <td className="num">{r.dias}</td>
                          <td className="num">{r.haber ? bs(r.haber) : <span className="pll-tenue">Falta</span>}</td>
                          <td style={{ textAlign: 'right' }}>
                            {editable && <button className="cfg-ico cfg-ico-borrar" title="Quitar de esta planilla" onClick={() => quitar(r.persona.id)}><UserMinus size={14} /></button>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pie pg={pg} total={vista1 === 'fuera' || vista1 === 'externos' ? deFuera.length : enLista.length} />
            <div className="rm-acciones"><button className="pl-btn-save" onClick={() => irA(2)}>Siguiente: novedades <ArrowRight size={14} /></button></div>
          </>
        )
      })()}

      {/* ══ 2 · NOVEDADES ══ */}
      {paso === 2 && (() => {
        const pg = paginar(filasVistas, `p2|${JSON.stringify(filtros)}|${busqueda}`)
        return (
          <>
            <div className="est-aviso" style={{ marginBottom: 14 }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Acá se cargan <strong>las horas, las faltas, la licencia sin goce y los atrasos</strong> del mes, en horas, días y minutos: Souly pone los bolivianos con lo de <Link to="/remuneracion/parametros/horas-y-faltas">Parámetros › Horas y faltas</Link>. Las faltas no bajan los días pagados: van a los descuentos. Los bonos y descuentos variables se ven acá pero se cargan en <Link to="/remuneracion/bonos/carga">Bonos › Carga mensual</Link> y <Link to="/remuneracion/descuentos/carga">Descuentos › Carga mensual</Link>: un solo lugar donde se edita cada cosa.</span>
            </div>
            {bonosPendientes.length > 0 && (
              <div className="est-aviso" style={{ marginBottom: 14 }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  <strong>{[...new Set(bonosPendientes.map(x => x.nombre))].join(', ')}:</strong>{' '}
                  {bonosPendientes.length === 1 ? 'falta un monto del mes' : `faltan ${bonosPendientes.length} montos del mes`}. Hasta que estén, van en 0.{' '}
                  <Link to="/remuneracion/bonos/carga">Completarlos en la carga mensual →</Link>
                </span>
              </div>
            )}
            {barraFiltros(filas, null, (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              {editable && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setSubirNov(true)}><Upload size={13} /> Subir Excel</button>}
              <div className="dc-pest pll-nov-vista" role="tablist" aria-label="Qué novedades ver">
                {[['horas', 'Horas'], ['desc', 'Faltas y atrasos'], ['', 'Bonos y descuentos']].map(([k, t]) => (
                  <button key={k} type="button" role="tab" aria-selected={verAsistencia === k} className={verAsistencia === k ? 'on' : ''} onClick={() => setVerAsistencia(k)}>{t}</button>
                ))}
              </div>
              </div>
            ))}
            <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="as-table rm-tabla pll-tabla">
                <thead><tr>
                  <th>Colaborador</th><th className="num">Días pagados</th>
                  {verAsistencia && CAMPOS_NOVEDADES.filter(c => c.grupo === verAsistencia).map(c => <th key={c.k} className="num pll-nov-th" title={c.ayuda}>{c.t}{c.u !== 'horas' && <div className="rm-sub">{c.u}</div>}</th>)}
                  {verAsistencia && <th className="num pll-nov-suma">{verAsistencia === 'horas' ? 'Suma al total ganado' : 'Se descuenta'}</th>}
                  {!verAsistencia && <><th className="num">Otros bonos</th><th className="num">Descuentos de la empresa</th></>}
                </tr></thead>
                <tbody>
                  {!pg.visibles.length && <tr><td colSpan={verAsistencia ? 3 + CAMPOS_NOVEDADES.filter(c => c.grupo === verAsistencia).length : 4} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>Nadie de la planilla coincide con los filtros.</td></tr>}
                  {pg.visibles.map(r => (
                    <tr key={r.persona.id}>
                      <td><Persona persona={r.persona} />{marcaDeBaja(bajas, r.persona.id, periodo) && <div style={{ marginTop: 4, paddingLeft: 40 }}><span className="rm-chip revision" title="El sueldo va completo: la Caja le devuelve una parte a la empresa (Subsidios)">{marcaDeBaja(bajas, r.persona.id, periodo).texto}</span></div>}</td>
                      <td className="num">
                        {editable ? (
                          <input type="number" min="0" max={p.diasMes} step="1"
                            value={delMes.ajustes[r.persona.id]?.dias ?? r.diasSugeridos ?? r.dias}
                            onChange={e => ajustarDias(r.persona.id, e.target.value)}
                            onFocus={e => setDiasAntes({ id: r.persona.id, valor: e.target.value })}
                            onBlur={e => anotarDias(r.persona.id, e.target.value)}
                            title={r.diasSugeridos < p.diasMes ? `Ingresó el ${fecha(r.f['3.25'])}: le tocan ${r.diasSugeridos} días` : undefined}
                            aria-label={`Días pagados de ${r.persona.name}`} />
                        ) : r.dias}
                        {diasAviso?.id === r.persona.id && <small className="pll-dias-aviso">{diasAviso.texto}</small>}
                      </td>
                      {verAsistencia && CAMPOS_NOVEDADES.filter(c => c.grupo === verAsistencia).map(c => (
                        <td key={c.k} className="num">
                          {editable ? (
                            <input type="number" min="0" step={c.u === 'días' ? '0.5' : c.u === 'minutos' ? '1' : '0.5'} className="pll-nov-in"
                              value={delMes.ajustes[r.persona.id]?.[c.k] ?? ''} placeholder="0"
                              onChange={e => ajustarNov(r.persona.id, c.k, e.target.value)}
                              onFocus={e => setNovAntes({ id: r.persona.id, k: c.k, valor: e.target.value })}
                              onBlur={e => anotarNov(r.persona.id, c.k, e.target.value)}
                              aria-label={`${c.t} de ${r.persona.name} (${c.u})`} />
                          ) : (r.novedades?.q?.[c.k] || <span className="pll-tenue">—</span>)}
                        </td>
                      ))}
                      {verAsistencia === 'horas' && <>
                        <td className={`num${r.novIngresos ? '' : ' pll-tenue'}`} title={r.novedades?.ingresos.map(x => `${x.concepto}: ${x.formula} = ${bs(x.monto)}`).join('\n') || undefined}>{r.novIngresos ? bs(r.novIngresos) : '—'}{r.novedades?.avisos.length > 0 && <AlertTriangle size={11} style={{ marginLeft: 4, color: '#b45309' }} />}</td>
                      </>}
                      {verAsistencia === 'desc' && <>
                        <td className={`num${r.novDescuentos ? '' : ' pll-tenue'}`} title={r.novedades?.descuentos.map(x => `${x.concepto}: ${x.formula} = ${bs(x.monto)}`).join('\n') || undefined}>{r.novDescuentos ? bs(r.novDescuentos) : '—'}</td>
                      </>}
                      {!verAsistencia && (() => {
                        const lista = r.bonosEmpresa || []
                        return (
                          <td className={`num${lista.length ? '' : ' pll-tenue'}`} style={{ whiteSpace: 'nowrap' }} title={lista.length ? `${lista.map(x => `${x.nombre}: ${x.formula}`).join('\n')}\nSe carga en Bonos` : 'Sin bonos de la empresa'}>
                            {lista.length ? <>{bs((r.otrosBonos || 0) + (r.bonoProduccion || 0))}{lista.some(x => x.pendiente) && <AlertTriangle size={11} style={{ marginLeft: 4, color: '#b45309' }} />}</> : '—'}
                          </td>
                        )
                      })()}
                      {!verAsistencia && (() => {
                        const lista = r.descEmpresa || []
                        return (
                          <td className={`num${lista.length ? '' : ' pll-tenue'}`} style={{ whiteSpace: 'nowrap' }} title={lista.length ? `${lista.map(x => `${x.nombre}: ${x.formula}`).join('\n')}\nSe cargan en Descuentos` : 'Sin descuentos de la empresa'}>
                            {lista.length ? <>{bs(r.descEmpresaTotal || 0)}{lista.some(x => x.pendiente > 0 || x.pendienteCarga) && <AlertTriangle size={11} style={{ marginLeft: 4, color: '#b45309' }} />}</> : '—'}
                          </td>
                        )
                      })()}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pie pg={pg} total={filasVistas.length} />
            {subirNov && <SubirNovedades filas={mes.filas} onAplicar={aplicarArchivo} onCerrar={() => setSubirNov(false)} />}
            <div className="rm-acciones"><button className="pl-btn-save" onClick={() => irA(3)}>Siguiente: revisar <ArrowRight size={14} /></button></div>
          </>
        )
      })()}

      {/* ══ 3 · REVISAR Y APROBAR ══ */}
      {paso === 3 && (
        <>
          {/* NO SE RECALCULÓ: confirmar antes de enviar con los números anteriores. */}
          {sinRecalcular && info.estado === 'borrador' && (
            <section className="cfg-card" style={{ marginBottom: 14 }}>
              <h2 className="cfg-tit" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><AlertTriangle size={16} style={{ color: '#b45309' }} /> La planilla no se recalculó</h2>
              <p className="cfg-desc" style={{ marginBottom: 6 }}>
                Cambiaron los datos de {cambios.length === 1 ? 'una persona' : `${cambios.length} personas`} desde el último cálculo. Si se envía así, se aprueba con los números anteriores.
              </p>
              <ul style={{ margin: '0 0 0 20px', padding: 0, fontSize: 13 }}>
                {cambios.slice(0, 5).map(c => <li key={c.id}><b>{c.nombre}</b>: {c.texto}</li>)}
                {cambios.length > 5 && <li className="pll-tenue">y {cambios.length - 5} más</li>}
              </ul>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
                <button className="pl-btn-cancel" onClick={() => setSinRecalcular(false)}>Cancelar</button>
                <button className="pl-btn-cancel" onClick={enviar}><Send size={14} /> Enviar sin recalcular</button>
                <button className="pl-btn-save" onClick={recalcularYEnviar}><RefreshCw size={14} /> Recalcular y enviar</button>
              </div>
            </section>
          )}

          {/* DEVOLVER: con un comentario de qué hay que corregir; lo lee quien preparó la planilla. */}
          {devolviendo !== null && (
            <section className="cfg-card" style={{ marginBottom: 14 }}>
              <label className="cfg-campo" style={{ display: 'block' }}>
                <span>¿Qué hay que corregir?</span>
                <textarea rows={2} value={devolviendo} onChange={e => setDevolviendo(e.target.value)} autoFocus
                  placeholder="Por ejemplo: revisar los días de Hernán, figura con 25" style={{ width: '100%', marginTop: 6 }} />
              </label>
              <p className="cfg-desc" style={{ marginTop: 8 }}>La planilla vuelve al borrador y, al reenviarla, la cadena de aprobación empieza de cero.</p>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
                <button className="pl-btn-save" disabled={!devolviendo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver al borrador</button>
              </div>
            </section>
          )}

          {/* ANULAR: con motivo. No se borra: queda en «Ver las anuladas» con su historial. */}
          {anulando !== null && (
            <section className="cfg-card" style={{ marginBottom: 14 }}>
              <label className="cfg-campo" style={{ display: 'block' }}>
                <span>¿Por qué se anula?</span>
                <textarea rows={2} value={anulando} onChange={e => setAnulando(e.target.value)} autoFocus
                  placeholder="Por ejemplo: se generó con las fichas equivocadas" style={{ width: '100%', marginTop: 6 }} />
              </label>
              <p className="cfg-desc" style={{ marginTop: 8 }}>No se borra: queda en la lista de planillas como «Anulada», en solo lectura y con su historial, y el mes de {nombreMes(periodo)} se puede generar de nuevo.</p>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                <button className="pl-btn-cancel" onClick={() => setAnulando(null)}>No anular</button>
                <button className="pl-btn-save" disabled={!anulando.trim()} onClick={anular}><Archive size={14} /> Anular la planilla</button>
              </div>
            </section>
          )}

          {/* LOS BONOS: LO DISTINTO AL MES ANTERIOR. Se aprueban con la planilla (opción A): quien
              aprueba mira esto, no todas las filas. */}
          {hayBonos && (
            <section className="cfg-card bn-dif" style={{ marginBottom: 14 }}>
              <h2 className="cfg-tit">Bonos de la empresa: lo distinto {anterior ? `a ${nombreMes(mesAnterior(periodo))}` : 'al mes anterior'}</h2>
              {!anterior && <p className="cfg-desc" style={{ marginBottom: 6 }}>No hay planilla del mes anterior para comparar: todo se ve como nuevo.</p>}
              {!difBonos.length ? <p className="cfg-desc" style={{ marginBottom: 0 }}>Los mismos bonos, a la misma gente y por los mismos montos que el mes anterior.</p> : (
                <div>
                  {difBonos.map(x => (
                    <div key={x.id} className="bn-dif-l">
                      <span className={`rm-chip ${x.tipo === 'nuevo' ? 'revision' : x.tipo === 'yaNo' ? 'anulada' : 'borrador'}`}>{x.tipo === 'nuevo' ? 'Nuevo' : x.tipo === 'yaNo' ? 'Ya no' : 'Cambió'}</span>
                      <b>{x.nombre}</b>
                      <span>{x.personas} {x.personas === 1 ? 'persona' : 'personas'} · Bs {bs(x.total)}{x.tipo === 'cambio' && <span className="pll-tenue"> (antes {x.antes.personas} · Bs {bs(x.antes.total)})</span>}{x.tipo === 'yaNo' && <span className="pll-tenue"> el mes anterior</span>}</span>
                    </div>
                  ))}
                </div>
              )}
              {bonosPendientes.length > 0 && <p className="cfg-desc" style={{ margin: '8px 0 0', color: '#b45309' }}>Ojo: {bonosPendientes.length === 1 ? 'un monto del mes falta o no está aceptado, y va' : `${bonosPendientes.length} montos del mes faltan o no están aceptados, y van`} en 0.</p>}
            </section>
          )}

          <HojaPlanilla filas={filas} p={p} nodos={nodos} periodo={periodo} puedeDescontar={info?.estado === 'borrador'} alDescargar={f => anotarDescarga('la vista de la planilla desglosada', f)}
            filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda} tiposObs={obs.tipos} pasaObs={pasaObs} onSalidas={() => irA(4)} />
        </>
      )}

      {/* ══ 4 · SALIDAS ══ */}
      {paso === 4 && (
        <>
          {aprobada && <Presentaciones periodo={periodo} info={info} hayAns={planillaANS(filas).filas.length > 0} bloqueo={bloqueo}
            onMarcar={marcarPresentada} onDesmarcar={desmarcarPresentada} />}
          <div className="est-aviso" style={{ marginBottom: 10 }}>
            <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>Cada salida se saca de <strong>lo que muestran los filtros</strong>: toda la empresa, o las regionales, sucursales, áreas o cargos que marque, combinados. También por <strong>sucursal ante el Ministerio</strong>, que es como audita el Ministerio. La planilla sigue siendo una sola: esto solo recorta lo que se descarga.</span>
          </div>
          {barraFiltros(filas, null, <span className="pll-tenue" style={{ fontSize: 13 }}>{segmento ? `${elegidas.length.toLocaleString('es-ES')} de ${filas.length.toLocaleString('es-ES')} personas` : `Toda la empresa · ${filas.length.toLocaleString('es-ES')} personas`}</span>)}
          <div className="rm-sal-lista">
            <div className="rm-sal-grupo">{aprobada ? 'Planilla y declaraciones' : 'Para revisar antes de aprobar'}</div>
            {/* EL FORMATO ESTÁNDAR, PARA REVISAR (10/10/2026): la única salida que se baja ANTES de
                aprobar —es para revisar la planilla, no para presentarla—. */}
            <Salida ico={<FileText size={17} />} titulo="Planilla de sueldos · formato estándar"
              texto="Las 34 columnas de la planilla que se arma a mano, con su encabezado y los totales."
              estado={elegidas.length ? ['aprobada', 'Lista'] : ['gris', 'Sin personas']}
              activa={elegidas.length > 0} motivo="No hay a nadie en la planilla" boton="Excel"
              onClick={() => { anotarDescarga('la planilla de sueldos en formato estándar', 'xlsx'); descargarEstandar(`planilla-de-sueldos-estandar-${periodo}${sufijo}`, elegidas, p, { empresa, periodo }) }} />
            {!aprobada && <div className="rm-sal-grupo">Planilla y declaraciones · se habilitan al aprobar</div>}
            <Salida ico={<FileText size={17} />} titulo="Planilla de sueldos · todas las columnas" texto="Las 70 columnas de la hoja de revisión, en un archivo que abre Excel."
              estado={aprobada ? ['aprobada', 'Lista'] : ['gris', 'Al aprobar']}
              descarga={aprobada ? <BotonesDescarga
                onDescargar={conRegistro('la planilla de sueldos', f => descargarHoja(f, `planilla-de-sueldos-${periodo}${sufijo}`, COLUMNAS, elegidas, p, { titulo: `Planilla de sueldos · ${nombreMes(periodo)}`, subtitulo: `${nombreSeg ? nombreSeg + ' · ' : ''}${elegidas.length} personas` }))} /> : <span />} />
            {DECLARACIONES.map(d => {
              const sal = d.salida
              const n = sal.filas.length
              const estado = !n ? ['gris', 'No corresponde'] : sal.conErrores.length ? ['revision', `Faltan datos · ${sal.conErrores.length}`] : !aprobada ? ['gris', 'Al aprobar'] : ['aprobada', 'Lista']
              return (
                <Salida key={d.key} ico={d.ico} titulo={d.titulo} estado={estado}
                  texto={sal.conErrores.length
                    ? `${n - sal.conErrores.length} de ${n} personas listas. A ${sal.conErrores.length === 1 ? 'una le faltan datos' : `${sal.conErrores.length} les faltan datos`}: el detalle está abajo.`
                    : `${d.que}${n ? ` ${n} ${n === 1 ? 'persona lista' : 'personas listas'}.` : ''}${sal.conAvisos.length ? ` ${sal.conAvisos.length === 1 ? 'Hay un aviso' : `Hay ${sal.conAvisos.length} avisos`} para revisar.` : ''}`}
                  descarga={aprobada && n > 0 ? <BotonesDescarga activa={!sal.conErrores.length} etiquetaCsv={d.etiquetaCsv}
                    motivo={sal.conErrores.length ? 'Primero hay que completar los datos que faltan' : undefined}
                    onDescargar={conRegistro(d.corto, d.descargar)} /> : <span />}
                  extra={n > 0 && <button className="pl-btn-cancel" onClick={() => setVerSalida(d.key)}>Ver cómo sale</button>} />
              )
            })}
            {/* LAS BOLETAS (20/10/2026): un atajo a Boletas de pago › Boletas del mes, ya parado en este
                mes. Las boletas viven en un solo lugar; desde acá solo se llega. */}
            {(() => {
              const conBoleta = filas.filter(r => !r.sinCalculo)
              const publicadas = aprobada ? conBoleta.filter(r => estadoBoleta(boletas[periodo], r.persona.id, r).publicada).length : 0
              return (
                <Salida ico={<Receipt size={17} />} titulo="Boletas de pago"
                  texto={aprobada ? `Una por persona · ${publicadas} de ${conBoleta.length} publicadas` : 'Una por persona, con el mismo desglose de la planilla. Existen al aprobar.'}
                  estado={aprobada ? (publicadas === conBoleta.length ? ['aprobada', 'Publicadas'] : ['revision', publicadas ? 'A medias' : 'Sin publicar']) : ['gris', 'Al aprobar']}
                  descarga={aprobada ? <Link className="pl-btn-save" to={`/remuneracion/boletas?mes=${periodo}`} style={{ textDecoration: 'none' }}>Ver las {conBoleta.length} boletas <ArrowRight size={14} /></Link> : <span />} />
              )
            })()}
            <Salida ico={<HeartPulse size={17} />} titulo="Caja de Salud" texto="Aporte patronal. Falta el formato." pronto />
            <Salida ico={<Building size={17} />} titulo="Pago por banco" texto="El archivo de carga para el banco de la empresa." pronto />
          </div>

          {trib.avisoUfv && (
            <div className="est-aviso" style={{ marginTop: 18 }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{trib.avisoUfv}</span>
            </div>
          )}

          {/* LO QUE FALTA, declaración por declaración, persona por persona y dato por dato, con el
              camino a la ficha. Mientras haya algo, esa descarga queda apagada: la entidad
              rechazaría la carga. */}
          {conErrores.length > 0 && (
            <section className="cfg-card" style={{ marginTop: 18 }}>
              <h2 className="cfg-tit">Antes de descargar · {conErrores.length} {conErrores.length === 1 ? 'fila' : 'filas'} con datos que faltan</h2>
              <p className="cfg-desc">Cada entidad rechaza la carga si falta un dato obligatorio. Se completan en la ficha de cada persona; la planilla aprobada no cambia sus montos.</p>
              <div className="as-table-wrap">
                <table className="as-table rm-tabla pll-tabla">
                  <thead><tr><th>Colaborador</th><th>Para</th><th>Qué falta</th><th /></tr></thead>
                  <tbody>
                    {conErrores.map(x => (
                      <tr key={`${x.d.key}-${x.persona.id}`}>
                        <td><Persona persona={x.persona} /></td>
                        <td className="pll-tenue">{x.d.ante}</td>
                        <td style={{ whiteSpace: 'normal' }}>{x.errores.map(e => e.charAt(0).toUpperCase() + e.slice(1)).join(' · ')}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="pl-btn-cancel" onClick={() => navigate(`/personas/colaboradores/${x.persona.id}/editar`)}>Abrir ficha</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* LO QUE CONVIENE REVISAR, sin bloquear: la descarga sigue habilitada. */}
          {conAvisos.length > 0 && (
            <section className="cfg-card" style={{ marginTop: 18 }}>
              <h2 className="cfg-tit">Para revisar antes de subirlas · {conAvisos.length} {conAvisos.length === 1 ? 'aviso' : 'avisos'}</h2>
              <p className="cfg-desc">No impiden la descarga. Son datos que la entidad podría observar al subir el archivo.</p>
              <div className="as-table-wrap">
                <table className="as-table rm-tabla pll-tabla">
                  <thead><tr><th>Colaborador</th><th>Para</th><th>Qué revisar</th><th /></tr></thead>
                  <tbody>
                    {conAvisos.map(x => (
                      <tr key={`${x.d.key}-${x.persona.id}`}>
                        <td><Persona persona={x.persona} /></td>
                        <td className="pll-tenue">{x.d.ante}</td>
                        <td style={{ whiteSpace: 'normal' }}>{x.avisos.map(e => e.charAt(0).toUpperCase() + e.slice(1)).join(' · ')}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="pl-btn-cancel" onClick={() => navigate(`/personas/colaboradores/${x.persona.id}/editar`)}>Abrir ficha</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CÓMO SALE: las columnas tal como van en el archivo de la declaración elegida. En una
              ventana y no al pie: abajo de todo quedaba lejos del botón y había que bajar a buscarla
              (prueba del 28/10). */}
          {verDecl && (
            <div className="pl-overlay" onClick={() => setVerSalida(null)}>
              <div className="pl-modal rm-salida-modal" role="dialog" aria-modal="true" aria-label={`Así sale: ${verDecl.titulo}`} onClick={e => e.stopPropagation()}>
              <div className="pl-modal-header"><h2>Así sale: {verDecl.titulo}</h2><button className="pl-modal-close" onClick={() => setVerSalida(null)} aria-label="Cerrar"><X size={16} /></button></div>
              <div className="pl-modal-body">
              <p className="cfg-desc" style={{ margin: 0 }}>{verDecl.nota}</p>
              <div className="hj-hoja" style={{ borderRadius: 10, maxHeight: 'none', flex: 1, minHeight: 0 }}>
                <table className="hj">
                  <thead><tr className="c">{verDecl.titulos.map((t, i) => <th key={i} style={{ top: 0 }}>{t}</th>)}</tr></thead>
                  <tbody>
                    {verDecl.salida.filas.map(x => (
                      <tr key={x.persona.id}>{x.valores.map((v, i) => <td key={i} className={x.errores.length ? 'ojo' : ''}>{v}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
              </div>
            </div>
          )}
        </>
      )}

      {pidiendoReabrir && <VentanaReabrir periodo={periodo} cadena={cadenaVigente} nombreCuenta={nombreCuenta} publicadas={nPublicadas} siguiente={avisoSiguiente}
        onCerrar={() => setPidiendoReabrir(false)} onEnviar={pedirReabrir} />}
      {decidiendoAnt && <VentanaAnticipos filas={filas.filter(r => r.anticipoDeuda > 0 || r.acuerdoAnticipo)} periodo={periodo} cuotasDeFabrica={Math.max(1, parseInt(p.configDesc?.anticipos?.cuotas, 10) || 1)} onCerrar={() => setDecidiendoAnt(false)} onGuardar={acordarAnticipos} />}

      {confirmarAp && (() => {
        const cfgB = normalizarConfig(configBoleta)
        const conBoleta = calc.filas.filter(r => !r.sinCalculo)
        const conCorreo = conBoleta.filter(r => avisoPara(r, '').estado === 'enviado').length
        const n = conBoleta.length
        const lasBoletas = n === 1 ? 'La boleta' : `Las ${n} boletas`
        // Aprobada de nuevo tras reabrirla: cuántas salen «Corregida» y la pregunta de cuándo publicar.
        const reab = info.reabierta
        const corrigen = reab ? cambiaronMontos(reab.antes, calc.filas).filter(id => (reab.publicadas || []).includes(id)).length : 0
        // La fecha que propone: la de la configuración si todavía no pasó; si pasó, mañana a las 8.
        const sugerida = (x => (x > ahoraLocal() ? x : (d => { d.setDate(d.getDate() + 1); return `${diaLocal(d)}T08:00` })(new Date())))(programadaPara(periodo, cfgB))
        const falta = reab && (!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada))
        return (
          <div className="pl-overlay" onClick={() => setConfirmarAp(null)}>
            <div className="pl-modal rm-aprobar-modal" role="dialog" aria-modal="true" aria-label={`Aprobar la planilla de ${nombreMes(periodo)}`} onClick={e => e.stopPropagation()}>
              <div className="pl-modal-header"><h2>Aprobar la planilla de {nombreMes(periodo)}</h2><button className="pl-modal-close" onClick={() => setConfirmarAp(null)} aria-label="Cerrar"><X size={16} /></button></div>
              <div className="pl-modal-body">
                <div className="rm-ap-tres">
                  <div><span>Personas</span><b>{calc.filas.length.toLocaleString('es-ES')}</b></div>
                  <div><span>Total ganado</span><b>Bs {bs(calc.suma.totalGanado)}</b></div>
                  <div><span>Líquido pagable</span><b>Bs {bs(calc.suma.liquido)}</b></div>
                </div>
                {esMesFuturo(periodo) && <div className="rm-ap-aviso"><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /><span><b>{nombreMes(periodo).replace(/^./, c => c.toUpperCase())} todavía no llegó</b> (hoy es {hoyTxt()}). Revise que sea la planilla que quiere aprobar: al aprobar, sus montos quedan congelados.</span></div>}
                <p style={{ margin: 0, fontWeight: 600 }}>Al aprobar:</p>
                <ul className="rm-ap-lista">
                  <li><b>Los montos quedan congelados.</b> Si después cambia una ficha o un parámetro, {nombreMes(periodo).split(' ')[0]} ya no se mueve.</li>
                  <li><b>La UFV del {fecha(mesAnteriorFin).slice(0, 5)} y la del {fecha(calc.p.fin).slice(0, 5)} quedan usadas</b> y ya no se pueden corregir.</li>
                  {reab && <li><b>Se aprueba de nuevo, tras reabrirla</b> el {fechaHora(reab.cuando)}. {corrigen ? <>{corrigen === 1 ? 'Una boleta que ya se había publicado sale' : `${corrigen} boletas que ya se habían publicado salen`} como <b>«Corregida»</b>: a esa{corrigen === 1 ? '' : 's'} persona{corrigen === 1 ? '' : 's'} le{corrigen === 1 ? '' : 's'} cambió algún monto{cfgB.aviso ? ', y se le avisa al publicar' : ''}.</> : 'Ninguna boleta publicada cambió de monto: ninguna sale como «Corregida».'}</li>}
                  {n > 0 && !reab && (cfgB.publicar === 'aprobar'
                    ? <li><b>{lasBoletas} se publican ahora.</b>{cfgB.aviso ? ` Se manda el aviso por correo a ${conCorreo === 1 ? 'una persona' : `${conCorreo} personas`}${n - conCorreo > 0 ? `; para ${n - conCorreo === 1 ? 'la que no tiene' : `las ${n - conCorreo} que no tienen`} correo queda «Copiar aviso»` : ''}.` : ' Sin aviso por correo.'}</li>
                    : cfgB.publicar === 'fecha'
                      ? <li><b>{lasBoletas} se publican solas</b> el {fechaHoraCorta(programadaPara(periodo, cfgB)).replace(' ', ' a las ')}.</li>
                      : <li><b>{lasBoletas} quedan listas</b> para publicarlas desde Boletas de pago, cuando se decida.</li>)}
                </ul>
                {reab && n > 0 && <ElegirPublicacion valor={publicacion} onCambio={setPublicacion} fechaSugerida={sugerida} />}
                <div className="rm-ap-aviso"><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /><span>Después de aprobar ya no se anula. Solo se puede reabrir con un pedido que apruebe la cadena, y mientras no se haya presentado nada. Si algo está mal, corresponde devolverla al borrador antes.</span></div>
              </div>
              <div className="pl-modal-footer">
                <button className="pl-btn-cancel" onClick={() => setConfirmarAp(null)}>Cancelar</button>
                <button className="pl-btn-save" disabled={falta} title={falta ? 'Elija cuándo se publican las boletas' : undefined} onClick={() => { const { u, opciones } = confirmarAp; setConfirmarAp(null); aprobar(u, opciones) }}><Check size={14} /> Aprobar y congelar</button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* EL HISTORIAL: panel lateral con la bitácora entera, desde cualquier paso. */}
      {verHistorial && (<>
        <div className="rm-velo" onClick={() => setVerHistorial(false)} />
        <aside className="rm-panel" aria-label={`Historial de la planilla de ${nombreMes(periodo)}`}>
          <header>
            <h2>Historial · {nombreMes(periodo)}</h2>
            <button className="pl-btn-cancel rm-mas-btn" aria-label="Cerrar" onClick={() => setVerHistorial(false)}><X size={16} /></button>
          </header>
          <div className="cuerpo"><Bitacora items={info.bitacora} /></div>
        </aside>
      </>)}
    </div>
  )
}

/* LOS ANTICIPOS MAYORES QUE EL LÍQUIDO, CASO POR CASO (03/11/2026). De fábrica, «A pagar» queda en 0
   y lo que falta se recupera en las cuotas de Descuentos › Configuración. Si la empresa negoció con la
   persona, acá se escribe cuánto se le paga igual este mes y en cuántas cuotas se recupera: lo
   pagado se suma a lo que falta recuperar. Cada cuota respeta el tope de los descuentos. */
function VentanaAnticipos({ filas, periodo, cuotasDeFabrica, onCerrar, onGuardar }) {
  const [valores, setValores] = useState(() => Object.fromEntries(filas.map(r => [r.persona.id, {
    pagar: r.acuerdoAnticipo ? String(r.acuerdoAnticipo.pagar ?? 0) : '0',
    cuotas: String(r.acuerdoAnticipo?.cuotas ?? cuotasDeFabrica),
  }])))
  const cambiar = (id, k, v) => setValores(prev => ({ ...prev, [id]: { ...prev[id], [k]: v } }))
  const n = x => Math.max(0, Number(String(x).replace(',', '.')) || 0)
  const siguiente = nombreMes(periodo.slice(0, 4) + '-' + String(Number(periodo.slice(5)) % 12 + 1).padStart(2, '0')).split(' ')[0]
  // La deuda de fábrica: lo que falta con «A pagar» en 0. El acuerdo le suma lo que se pague igual.
  const faltaBase = r => Math.round(((r.anticipoDeuda || 0) - (Number(r.acuerdoAnticipo?.pagar) || 0)) * 100) / 100
  const cambios = filas.map(r => {
    const v = valores[r.persona.id]
    const pagar = n(v.pagar)
    const cuotas = Math.max(1, parseInt(v.cuotas, 10) || 1)
    const deFabrica = pagar === 0 && cuotas === cuotasDeFabrica
    const antes = r.acuerdoAnticipo || null
    const igual = deFabrica ? !antes : antes && Number(antes.pagar) === pagar && Number(antes.cuotas) === cuotas
    return { id: r.persona.id, acuerdo: deFabrica ? null : { pagar, cuotas }, igual }
  }).filter(c => !c.igual)
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal" style={{ maxWidth: 860, width: '94vw' }} role="dialog" aria-modal="true" aria-label="Anticipos mayores que el líquido" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Anticipos mayores que el líquido</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: '0 0 10px', fontSize: 13 }}>A estas personas se les adelantó más de lo que les toca este mes. De fábrica no se les paga nada el 30 y lo que falta se recupera desde {siguiente}, {cuotasDeFabrica === 1 ? 'en una cuota' : `en ${cuotasDeFabrica} cuotas`} (Descuentos › Configuración). Si lo acordó distinto con alguien, escríbalo aquí. Cada cuota respeta el tope de los descuentos: lo que no entra pasa al mes siguiente.</p>
          <div className="bc-tabla-x" style={{ maxHeight: 360 }}>
            <table className="bc-tb dc-tb-chica">
              <thead><tr><th>Persona</th><th className="n">Líquido</th><th className="n">Anticipos</th><th className="n">Falta</th><th className="n">Pagar igual este mes</th><th className="n">Recuperar en</th><th className="n">Por recuperar</th></tr></thead>
              <tbody>{filas.map(r => {
                const v = valores[r.persona.id]
                const total = Math.round((faltaBase(r) + n(v.pagar)) * 100) / 100
                const cuotas = Math.max(1, parseInt(v.cuotas, 10) || 1)
                return (
                  <tr key={r.persona.id}>
                    <td>{r.persona.name}</td>
                    <td className="n">{bs(r.liquido)}</td>
                    <td className="n">{bs(r.anticipo)}</td>
                    <td className="n">{bs(faltaBase(r))}</td>
                    <td className="n"><input type="number" min="0" step="0.01" value={v.pagar} onChange={e => cambiar(r.persona.id, 'pagar', e.target.value)} className="aq-in" aria-label={`Lo que se le paga igual a ${r.persona.name}`} /></td>
                    <td className="n"><input type="number" min="1" step="1" value={v.cuotas} onChange={e => cambiar(r.persona.id, 'cuotas', e.target.value)} className="aq-in corto" aria-label={`Cuotas de ${r.persona.name}`} /> {cuotas === 1 ? 'cuota' : 'cuotas'}</td>
                    <td className="n"><b>{bs(total)}</b>{cuotas > 1 && <small style={{ display: 'block', color: 'var(--text-muted)' }}>{bs(Math.round(total / cuotas * 100) / 100)} por mes</small>}</td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{cambios.length ? `${cambios.length === 1 ? 'Cambia una persona' : `Cambian ${cambios.length} personas`}` : 'Sin cambios'}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!cambios.length} onClick={() => onGuardar(cambios.map(({ id, acuerdo }) => ({ id, acuerdo })))}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}

function Persona({ persona }) {
  return (
    <div className="as-person">
      <Avatar persona={persona} size={30} clase="as-avatar" />
      <div style={{ minWidth: 0 }}>
        <div className="as-name">{persona.name}</div>
        <div className="as-ruta">{persona.cargo}</div>
      </div>
    </div>
  )
}

/* «1–50 de 2.500 personas» y las páginas, debajo de las tablas de los pasos 1 y 2. */
function Pie({ pg, total }) {
  if (total <= 50) return <div className="mc-pie">{total.toLocaleString('es-ES')} {total === 1 ? 'persona' : 'personas'}</div>
  return (
    <div className="mc-pie">
      <span>{pg.desde.toLocaleString('es-ES')}–{pg.hasta.toLocaleString('es-ES')} de {total.toLocaleString('es-ES')} personas · 50 por página</span>
      <Paginacion pagina={pg.n} paginas={pg.paginas} onPagina={pg.ir} />
    </div>
  )
}

/* UNA SALIDA, COMO FILA DE UNA LISTA (20/10/2026): el ícono, qué es, su estado escrito y la
   descarga. Antes eran tarjetas con botones grises que, apagados, parecían rotos. */
function Salida({ ico, titulo, texto, boton, onClick, activa, pronto, motivo, extra, descarga, estado }) {
  const chip = pronto ? ['gris', 'Pronto'] : estado
  return (
    <div className={`rm-sal${pronto ? ' apagada' : ''}`}>
      <span className="rm-sal-ico">{ico}</span>
      <span className="rm-sal-txt"><b>{titulo}</b><small>{texto}</small></span>
      {chip && <span className={`rm-chip ${chip[0]}`}>{chip[1]}</span>}
      <span className="rm-sal-acc">
        {extra}
        {!pronto && (descarga || (
          <button className="pl-btn-save" disabled={!activa} onClick={onClick} title={activa ? undefined : (motivo || 'Se habilita al aprobar la planilla')}
            style={activa ? undefined : { opacity: .5, cursor: 'not-allowed' }}>
            <Download size={14} /> {boton}
          </button>
        ))}
      </span>
    </div>
  )
}

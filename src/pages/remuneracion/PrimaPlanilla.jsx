import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Check, ClipboardCheck, Download, Eye, FileText, History, Landmark, MoreHorizontal, Percent, Plus, Receipt, RefreshCw, RotateCcw, Send, Undo2, Upload, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import Avatar from '../../components/personas/Avatar'
import {
  COLUMNAS_FIJAS_PRIMA, DATOS_INICIALES, MOTIVOS_RETIRO, esMotivoDiscutido, montoARepartir, Mes, calcularPrima, cambiosPrima, congelarPrima, datosBoletaPrima, datosPropuestos, decTxt,
  descargarOVTPrima, fechaTxt, fotoPrima, leerCongeladaPrima, mesesDePago, nombreDeMes, planillaOVTPrima, requisitosPrima, textoMotivo, textoTiempo,
} from '../../data/remuneracion/prima'
import { leerFilasPrevios } from '../../data/remuneracion/aguinaldo'
import { ahora, diaLocal, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'
import { avisoPara, enLetras, estadoBoleta, imprimirBoletas, normalizarConfig } from '../../data/remuneracion/boletas'
import { SIN_FILTROS, filtrar, hayFiltros, indiceNodos, textoDeFiltros } from '../../data/remuneracion/ubicacion'
import { leerPlanilla, montoDeTexto } from '../../data/remuneracion/lectura'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import {
  useBoletasPrima, useCadena, useCajasSalud, useConfigBoleta, useConfigPrima, useMesesPrevios, usePeriodos, usePrimas, useSucursalesGestora, useSucursalesMinisterio,
  useRetiros,
} from './useRemuneracion'
import FiltrosPlanilla from './FiltrosPlanilla'
import BotonesDescarga from './BotonesDescarga'
import DescargaInterna from './DescargaInterna'
import Bitacora from './Bitacora'
import { ElegirPublicacion } from './reabrirPlanilla'
import { BoletaDoc, fechaHoraCorta } from './boletasComunes'
import { Paginacion, sinTildes } from './bonosComunes'
import { esTituloCi } from './plantillaExcel'
import { ChipPrima } from './Prima'
import { VentanaConfirmar } from './confirmar'
import { conRetiros } from '../../data/remuneracion/retiros'
import './remuneracion.css'

/* UNA PLANILLA DE PRIMA: «Pagos anuales › Prima › 2026» (10/11/2026).

   CUATRO PASOS (HTML «Prima · Lo que voy a construir», v3):
     1 Generar             el monto a repartir que entrega contabilidad (S14, 14/11), la fecha del
                           balance, el mes de pago (D2) y qué retirados
                           entran, por motivo de retiro (D4b). Se puede cambiar mientras esté en
                           borrador; cada cambio queda en el historial.
     2 Quién entra         los que entran y los que no, con el porqué; el motivo de retiro que Souly
                           no sabe se elige en la fila.
     3 Revisar y aprobar   la hoja, con el cálculo de cada persona paso a paso; la misma cadena que
                           sueldos. Al aprobar se congela y se elige cuándo se publican las boletas.
     4 Salidas             el archivo de la OVT (fijo), la planilla interna (columnas a elegir, D5),
                           las boletas, el enlace al RC-IVA del mes de pago, «presentada en la OVT»,
                           reabrir (D6) y la segunda prima (D1).

   LA SEGUNDA PRIMA («2026-2») reparte lo que sobró de la primera con el mismo cálculo: misma gente,
   mismos retirados, su propio mes de pago. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const pctTxt = n => `${String(n).replace('.', ',')} %`
const FORMATO = { xlsx: 'Excel', pdf: 'PDF', csv: 'separado por comas' }
export const POR_PAGINA = 50
const mismoArreglo = (a, b) => [...(a || [])].sort().join() === [...(b || [])].sort().join()

/* Una instancia por planilla: al pasar de la prima a la segunda prima, lo elegido no se arrastra. */
export default function PrimaPlanillaRuta() {
  const { clave } = useParams()
  return <PrimaPlanilla key={clave} clave={clave} />
}

function PrimaPlanilla({ clave }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { colaboradores: fichas, setColaboradores, nodos, empresa } = useOnboardingData()
  const [retiros] = useRetiros()
  const colaboradores = useMemo(() => conRetiros(fichas, retiros), [fichas, retiros])
  const { currentUser, users } = useUser()
  const [periodos] = usePeriodos()
  const [primas, setPrimas] = usePrimas()
  const [previos, setPrevios] = useMesesPrevios()
  const [cfgHoy] = useConfigPrima()
  const [cadenaVigente] = useCadena()
  const [configBoleta] = useConfigBoleta()
  const [boletas, setBoletas] = useBoletasPrima()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [presentando, setPresentando] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [abierta, setAbierta] = useState(null)
  const [vista2, setVista2] = useState('entran')
  const [pag, setPag] = useState({ k: '', n: 1 })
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
  const [verHistorial, setVerHistorial] = useState(false)
  const [devolviendo, setDevolviendo] = useState(null)
  const [confirmarAp, setConfirmarAp] = useState(null)
  const [publicacion, setPublicacion] = useState(null)
  const [verBoleta, setVerBoleta] = useState(null)
  const [interna, setInterna] = useState(false)
  const [reabriendo, setReabriendo] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const gestion = clave.slice(0, 4)
  const esSegunda = /^\d{4}-2$/.test(clave)
  const info = primas[clave]
  const primera = esSegunda ? primas[gestion] : null
  const bolsaFija = esSegunda ? (primera?.congelada?.sobra ?? 0) : null
  const datosGuardados = info?.datos || null
  // Una prima guardada antes con la utilidad (sin «monto»): el formulario muestra su 25 % (S14).
  const conMonto = d => (d && d.monto === undefined ? { ...d, monto: d.utilidad !== undefined && d.utilidad !== '' ? String(montoARepartir(d)) : '' } : d)
  const [form, setForm] = useState(() => conMonto(datosGuardados) || (esSegunda && primera?.datos ? { ...conMonto(primera.datos), mesPago: '' } : datosPropuestos(primas, gestion)))
  // Los retirados a quienes no se les retiene el 13 % porque presentaron el Formulario 110 (S14).
  const sinRetencion = info?.sinRetencion || (esSegunda ? primera?.sinRetencion : null) || {}
  const entradas = { nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, bolsaFija, sinRetencion }
  const motivosElegidos = info?.motivosElegidos || (esSegunda ? primera?.motivosElegidos : null) || {}

  const foto = info?.foto
  const cfgUsar = foto?.cfg || cfgHoy
  const calc = useMemo(() => calcularPrima(gestion, { periodos, colaboradores: foto?.colaboradores || colaboradores, config: cfgUsar, previos: foto?.previos || previos, datos: datosGuardados || form, motivosElegidos, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, foto, colaboradores, cfgUsar, previos, datosGuardados, form, motivosElegidos, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, bolsaFija, sinRetencion])
  const vivo = useMemo(() => calcularPrima(gestion, { periodos, colaboradores, config: cfgHoy, previos, datos: datosGuardados || form, motivosElegidos, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, colaboradores, cfgHoy, previos, datosGuardados, form, motivosElegidos, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, bolsaFija, sinRetencion])
  // El paso 1 muestra lo que saldría con lo que se está eligiendo, antes de guardarlo.
  const previa = useMemo(() => calcularPrima(gestion, { periodos, colaboradores: foto?.colaboradores || colaboradores, config: cfgUsar, previos: foto?.previos || previos, datos: form, motivosElegidos, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, foto, colaboradores, cfgUsar, previos, form, motivosElegidos, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, bolsaFija, sinRetencion])
  const aprobada = info?.estado === 'aprobada' && info.congelada
  const datos = useMemo(() => (aprobada ? leerCongeladaPrima(info.congelada) : calc), [aprobada, info, calc])
  const cambios = useMemo(() => (info?.estado === 'borrador' ? cambiosPrima(calc, vivo) : []), [info, calc, vivo])
  const req = requisitosPrima(gestion, cfgUsar.cierre, periodos, foto?.previos || previos)

  if (esSegunda && !(primera?.estado === 'aprobada' && primera.congelada?.sobra > 0)) {
    return (
      <div className="content-scroll"><div className="rm-miga"><Link to="/remuneracion/prima">Pagos anuales › Prima</Link> › Segunda prima {gestion}</div>
        <div className="sec-card"><EmptyState icon={Receipt} title="No hay segunda prima" description={`Existe cuando la prima ${gestion} está aprobada al 100 % y sobra parte de la bolsa.`} /></div></div>
    )
  }

  const titulo = esSegunda ? `Segunda prima ${gestion}` : `Prima ${gestion}`
  const editable = !info || info.estado === 'borrador'
  const { filas, fuera, suma } = datos
  const paso = !info ? 1 : Math.min(4, Math.max(1, Number(params.get('paso')) || (aprobada ? 4 : 3)))
  const irA = n => { setParams({ paso: String(n) }); document.querySelector('main')?.scrollTo({ top: 0 }) }
  const registrar = (que, extra = {}, detalle, quien = currentUser) => setPrimas(prev => ({
    ...prev,
    [clave]: { ...prev[clave], ...extra, bitacora: [{ cuando: ahora(), quien: quien.name, que, ...(detalle?.length ? { detalle } : {}) }, ...(prev[clave]?.bitacora || [])] },
  }))
  const cuentaDe = u => (u && u.name && u.id != null ? u : currentUser)
  /* NO RETENER EL 13 % A UN RETIRADO QUE PRESENTÓ EL FORMULARIO 110 (Fabiola, 14/11, S14): persona
     por persona, en borrador, con su línea en la bitácora. */
  const cambiarRetencion = r => {
    const nuevo = !sinRetencion[r.persona.id]
    const lista = { ...sinRetencion }
    if (nuevo) lista[r.persona.id] = true; else delete lista[r.persona.id]
    registrar(nuevo ? `No le retiene el 13 % a ${r.persona.name}` : `Vuelve a retenerle el 13 % a ${r.persona.name}`, { sinRetencion: lista },
      [nuevo ? 'Presentó el Formulario 110: contabilidad declara su crédito fiscal aparte' : 'Se le retiene el 13 % directo'])
  }
  const recalcular = () => {
    const lineas = cambios.map(l => `${l.nombre}: ${l.texto}`)
    registrar(lineas.length ? `Recalculó la prima: ${lineas.length === 1 ? 'un cambio' : `${lineas.length} cambios`}` : 'Recalculó la prima: sin cambios',
      { foto: fotoPrima({ cfg: cfgHoy, previos, colaboradores }, gestion) }, lineas)
  }

  /* ── PASO 1 · GENERAR ── */
  const opcionesPago = mesesDePago(periodos, gestion, cfgUsar.cierre)
  const monto = montoARepartir(form)
  const bloqueoGenerar = !req.puede ? req.bloqueo
    : !esSegunda && !(monto > 0) ? 'Escriba el monto a repartir que le dio contabilidad'
    : !opcionesPago.length ? 'No hay ninguna planilla de sueldos abierta después del cierre: genere en Planillas el mes en que se paga'
    : !form.mesPago ? 'Elija el mes en que se paga'
    : !previa.filas.length ? 'Nadie entra a la prima' : ''
  const cambiosForm = info ? [
    !esSegunda && montoARepartir(form) !== montoARepartir(info.datos) && `Monto a repartir: ${bs(montoARepartir(info.datos))} → ${bs(monto)}`,
    !esSegunda && (form.fechaBalance || '') !== (info.datos.fechaBalance || '') && `Fecha del balance: ${fechaTxt(info.datos.fechaBalance) || 'sin fecha'} → ${fechaTxt(form.fechaBalance) || 'sin fecha'}`,
    form.mesPago !== info.datos.mesPago && `Mes de pago: ${info.datos.mesPago ? nombreMes(info.datos.mesPago) : '—'} → ${form.mesPago ? nombreMes(form.mesPago) : '—'}`,
    !esSegunda && form.retirados !== info.datos.retirados && `Retirados: ${info.datos.retirados === 'no' ? 'no entran' : 'entran'} → ${form.retirados === 'no' ? 'no entran' : 'entran'}`,
    !esSegunda && !mismoArreglo(form.motivos, info.datos.motivos) && `Motivos que entran: ${(form.motivos || []).slice().sort((a, b) => a - b).join(', ') || 'ninguno'}`,
  ].filter(Boolean) : []
  function generar() {
    if (bloqueoGenerar) return
    const { recordado, ...limpio } = form
    setPrimas(prev => ({
      ...prev,
      [clave]: {
        estado: 'borrador', generada: ahora(), por: currentUser.name, datos: limpio, motivosElegidos: esSegunda ? (primera?.motivosElegidos || {}) : {},
        ...(esSegunda ? { segunda: true, de: gestion } : {}),
        foto: fotoPrima({ cfg: cfgHoy, previos, colaboradores }, gestion),
        bitacora: [{ cuando: ahora(), quien: currentUser.name, que: esSegunda ? 'Generó la segunda prima' : 'Generó la prima',
          detalle: [esSegunda ? `Reparte lo que sobró de la prima ${gestion}: Bs ${bs(bolsaFija)}` : `Monto a repartir Bs ${bs(monto)} · ${pctTxt(previa.pct)} para todos`,
            `Se paga en ${nombreMes(form.mesPago)}`, ...(esSegunda ? [] : [form.retirados === 'no' ? 'Los retirados no entran' : `Retirados: entran los motivos ${(form.motivos || []).slice().sort((a, b) => a - b).join(', ') || 'ninguno'}`]),
            ...(recordado ? [`Los retirados, como en la prima ${recordado}`] : [])] }],
      },
    }))
    irA(2)
  }
  function guardarForm() {
    if (!cambiosForm.length || bloqueoGenerar) return
    const { recordado, ...limpio } = form // eslint-disable-line no-unused-vars
    registrar('Cambió lo elegido al generar', { datos: limpio }, cambiosForm)
  }
  function sinUtilidades() {
    setPrimas(prev => ({ ...prev, [clave]: { estado: 'sin-utilidades', generada: ahora(), por: currentUser.name, datos: { ...DATOS_INICIALES, monto: 0 },
      bitacora: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró que la gestión no tuvo utilidades', detalle: ['No hay prima ni nada que presentar a la OVT'] }] } }))
    navigate('/remuneracion/prima')
  }

  /* SOLO PARA EL PROTOTIPO: tres retirados de la gestión, para probar D4. Pablo (motivo 1), Sofía
     (motivo 7) y Tomás, sin motivo: el suyo se elige en «Quién entra». */
  function demoRetirados() {
    const molde = colaboradores.find(c => c.id === 75) || colaboradores.find(c => c.ficha?.['1.11'])
    if (!molde) return
    const g = gestion
    const nuevo = (id, nombre, ap1, ap2, cargo, ci, ingreso, salida, motivo, haber, tipo, extra) => ({
      ...molde, id, name: `${nombre} ${ap1} ${ap2}`, email: `${nombre.toLowerCase()}.${sinTildes(ap1).toLowerCase()}@farmavida.com.bo`, cargo, initials: `${nombre[0]}${ap1[0]}`,
      foto: extra.foto, color: extra.color, ingreso: fechaCorta(ingreso), salida, ...(motivo ? { motivoSalida: motivo } : { motivoSalida: undefined }), status: 'desvinculado', demoPrima: true,
      ficha: { ...molde.ficha, '1.1': nombre, '1.4': ap1, '1.5': ap2, '1.11': ci, '3.11': cargo, '3.12': tipo, '3.25': ingreso, '3.65': String(haber), '3.45': `${ci.slice(0, 4)}-${ci.slice(4)}`, '3.51': `CNS-${ci}`, '3.57': `RC-${ci.slice(0, 4)}` },
    })
    const lista = [
      nuevo(77, 'Pablo', 'Mendoza', 'Ríos', 'Vendedor', '5530912', '2019-03-03', `30 Jun ${g}`, 'Retiro voluntario del trabajador', 6000, 'Administrativo', { foto: 'm/33', color: '#2563eb' }),
      nuevo(78, 'Sofía', 'Arancibia', 'Luna', 'Cajera', '7720418', '2022-01-10', `15 Ago ${g}`, 'Inasistencia injustificada de más de seis días continuos', 5000, 'Administrativo', { foto: 'w/44', color: '#db2777' }),
      nuevo(79, 'Tomás', 'Villca', 'Quispe', 'Repartidor', '6205537', '2020-05-05', `31 Jul ${g}`, null, 4200, 'Obrero · Producción', { foto: 'm/41', color: '#65a30d' }),
    ]
    setColaboradores(prev => [...prev.filter(c => ![77, 78, 79].includes(c.id)), ...lista])
  }
  const hayDemoRet = colaboradores.some(c => c.demoPrima)

  /* LOS MESES DE ANTES DE SOULY que hacen falta: los del promedio que no están en Souly y los de
     cada retirado que entra. Se suben en el mismo Excel del aguinaldo (carnet y total ganado). */
  const mesesFaltan = [...new Set(previa.filas.flatMap(r => r.meses.filter(m => m.origen === 'falta' || m.origen === 'previo').map(m => m.per)))].sort()
  const conFaltaPrevia = previa.filas.filter(r => r.falta && !r.noFigura?.length)
  const noFiguranPrevia = previa.filas.filter(r => r.noFigura?.length)
  function llenarDemo() {
    const out = { ...previos }
    for (const per of mesesFaltan) {
      const filasMes = { ...(out[per]?.filas || {}) }
      for (const r of previa.filas) if (r.meses.some(m => m.per === per && m.origen === 'falta')) filasMes[String(r.f['1.11']).trim()] = Number(r.f['3.65']) || 0
      out[per] = { ...(out[per] || {}), filas: filasMes, subido: ahora(), por: currentUser.name, archivo: 'Demo: el haber de la ficha', demo: true }
    }
    setPrevios(out)
  }

  /* LA CADENA, como sueldos y el aguinaldo. */
  const nombreCuenta = id => users.find(u => u.id === id)?.name || `Cuenta ${id}`
  const cadena = info ? cadenaDe(info) : { pasos: [] }
  const pasoActual = info?.pasoActual || 0
  const permiso = info?.estado === 'revision' ? puedeAprobar(info, currentUser, nombreCuenta) : { puede: false }
  const aprobadorDemo = info?.estado === 'revision' && !permiso.puede ? users.find(u => !u.mobile && puedeAprobar(info, u, nombreCuenta).puede) || null : null
  const puedeDevolver = permiso.puede || (info?.estado === 'revision' && info.envioId === currentUser.id)
  const trabada = info?.estado === 'revision' && !users.some(u => puedeAprobar(info, u, nombreCuenta).puede)
  const pasoTrabado = trabada ? cadena.pasos[pasoActual] : null
  const destrabadorDemo = pasoTrabado ? users.find(u => !pasoTrabado.personas || pasoTrabado.personas.includes(u.id)) || null : null
  const pasoSoloMio = info?.estado === 'borrador' && cadenaVigente.separar
    ? cadenaVigente.pasos.find(x => x.personas?.includes(currentUser.id) && !users.some(u => u.id !== currentUser.id && x.personas.includes(u.id))) : null
  const preparadorDemo = pasoSoloMio ? users.find(u => !u.mobile && u.role === 'admin' && u.id !== currentUser.id && !cadenaVigente.pasos.some(x => x.personas?.length === 1 && x.personas[0] === u.id)) || null : null
  const conFalta = filas.filter(r => r.falta)
  const noFiguran = filas.filter(r => r.noFigura?.length)
  const sinMotivo = filas.filter(r => r.retirado && !r.motivo)
  const mesPago = info?.datos?.mesPago
  const mesPagoCerrado = mesPago && periodos[mesPago]?.estado === 'aprobada'
  const bloqueoEnviar = !req.puede ? req.bloqueo
    : noFiguran.length ? (noFiguran.length === 1 ? `${noFiguran[0].persona.name} no figura en la planilla aprobada de ${noFiguran[0].noFigura.map(nombreDeMes).join(' y ')} aunque ya trabajaba: reabra esa planilla y agréguelo, o corrija su fecha de ingreso` : `${noFiguran.length} personas no figuran en una planilla aprobada aunque ya trabajaban: reabra esas planillas y agréguelas, o corrija su fecha de ingreso`)
    : conFalta.length ? `A ${conFalta.length === 1 ? 'una persona le falta' : `${conFalta.length} personas les falta`} el total ganado de un mes`
    : sinMotivo.length ? `Falta el motivo de retiro de ${sinMotivo.map(r => r.persona.name.split(' ')[0]).join(', ')}: elíjalo en «Quién entra»`
    : !mesPago || !periodos[mesPago] ? 'Elija el mes de pago en «Generar»'
    : mesPagoCerrado && suma.tributaria ? `La planilla de sueldos de ${nombreMes(mesPago)} ya se aprobó: elija otro mes de pago en «Generar»`
    : ''

  const enviar = u => {
    const quien = cuentaDe(u)
    if (bloqueoEnviar) return
    if (cambios.length) recalcular()
    registrar('Envió la prima a aprobación', { estado: 'revision', cadena: cadenaVigente, envioId: quien.id, envioPor: quien.name, pasoActual: 0, aprobaciones: [] },
      [`Cadena: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`], quien)
  }
  const devolver = () => {
    const comentario = (devolviendo || '').trim()
    if (!comentario || !puedeDevolver) return
    registrar('Devolvió la prima al borrador', { estado: 'borrador', pasoActual: 0, aprobaciones: [] }, [`Comentario: ${comentario}`])
    setDevolviendo(null)
  }
  const sugerida = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${diaLocal(d)}T08:00` })()
  const pedirAprobar = (u, opciones = {}) => {
    if (bloqueoEnviar) return
    const ultimo = pasoActual >= cadena.pasos.length - 1
    if (!ultimo) return aprobar(u, opciones)
    const cfgB = normalizarConfig(configBoleta)
    setPublicacion(cfgB.publicar === 'aprobar' ? { modo: 'ahora' } : cfgB.publicar === 'fecha' ? { modo: 'fecha', programada: sugerida } : { modo: 'mano' })
    setConfirmarAp({ u, opciones })
  }
  function aprobar(u, { saltarRegla = false } = {}) {
    const quien = cuentaDe(u)
    const pasoAhora = cadena.pasos[pasoActual]
    const habilitado = saltarRegla ? (!pasoAhora?.personas || pasoAhora.personas.includes(quien.id)) : puedeAprobar(info, quien, nombreCuenta).puede
    if (!habilitado) return
    const notaDemo = saltarRegla ? ['Solo en la demo: se saltó «quien envía no puede aprobarla»'] : undefined
    const aprobaciones = [...(info.aprobaciones || []), { paso: pasoActual, quien: quien.name, cuando: ahora() }]
    const etiqueta = cadena.pasos.length > 1 ? `Aprobó el paso ${pasoActual + 1} · ${cadena.pasos[pasoActual].nombre}` : 'Aprobó la prima'
    if (pasoActual < cadena.pasos.length - 1) { registrar(etiqueta, { pasoActual: pasoActual + 1, aprobaciones }, notaDemo, quien); return }
    if (!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada)) return
    const cuando = ahora()
    const { nombre, razonSocial, nit, direccionLegal, logo } = empresa || {}
    const aviso = normalizarConfig(configBoleta).aviso
    const meta = publicacion.modo === 'ahora' ? { modo: 'aprobar', publicada: cuando, por: quien.name, aviso }
      : publicacion.modo === 'fecha' ? { modo: 'fecha', programada: publicacion.programada, aviso } : { modo: 'mano', aviso }
    registrar(`${etiqueta}: quedó aprobada y congelada`, {
      estado: 'aprobada', aprobada: cuando, aprobadaPor: quien.name, aprobaciones, foto: undefined,
      congelada: congelarPrima(calc, { empresa: { nombre, razonSocial, nit, direccionLegal, logo } }),
    }, [...(notaDemo || []), `Boletas: ${publicacion.modo === 'ahora' ? 'se publican ahora' : publicacion.modo === 'fecha' ? `se publican el ${fechaHoraCorta(publicacion.programada)}` : 'quedan para publicar a mano'}`,
      ...(calc.suma.tributaria ? [`${calc.suma.tributaria} ${calc.suma.tributaria === 1 ? 'persona pasa' : 'personas pasan'} al RC-IVA de ${nombreMes(mesPago)} como otros ingresos`] : [])], quien)
    setBoletas(prev => ({ ...prev, [clave]: { meta, personas: prev[clave]?.personas || {} } }))
    setConfirmarAp(null); setPublicacion(null)
    irA(4)
  }

  /* D6 · REABRIR, mientras no se haya presentado. Tampoco si la planilla de sueldos del mes de pago
     ya se aprobó con esta prima en su RC-IVA, ni si ya existe la segunda prima. */
  const segundaInfo = !esSegunda ? primas[`${gestion}-2`] : null
  const bloqueoReabrir = !aprobada ? '' : info.presentada ? 'Ya se presentó en la OVT: va una planilla complementaria'
    : mesPagoCerrado && suma.tributaria ? `La planilla de sueldos de ${nombreMes(mesPago)} ya se aprobó con esta prima en su RC-IVA`
    : segundaInfo ? 'Ya se generó la segunda prima' : ''
  function reabrir() {
    const motivo = (reabriendo || '').trim()
    if (!motivo || bloqueoReabrir) return
    registrar('Reabrió la prima', { estado: 'borrador', congelada: undefined, aprobada: undefined, aprobadaPor: undefined, pasoActual: 0, aprobaciones: [], foto: fotoPrima({ cfg: cfgHoy, previos, colaboradores }, gestion) },
      [`Motivo: ${motivo}`, 'Las boletas se retiran hasta que se apruebe de nuevo'])
    setBoletas(prev => { const n = { ...prev }; delete n[clave]; return n })
    setReabriendo(null)
    setForm(f => ({ ...f, ...info.datos }))
    irA(1)
  }
  function generarSegunda() {
    navigate(`/remuneracion/prima/${gestion}-2?paso=1`)
  }

  /* LOS FILTROS: los mismos de sueldos, combinables. */
  const filasVistas = filtrar(filas, filtros, busqueda, porId)
  const fueraVistos = filtrar(fuera, filtros, busqueda, porId)
  const filtrado = hayFiltros(filtros) || !!busqueda.trim()
  const nombreSeg = filtrado ? (textoDeFiltros(filtros, { nodos, items: filas }) || `búsqueda ${busqueda.trim()}`) : ''
  const sufijo = nombreSeg ? '-' + nombreSeg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''
  const barra = (items, derecha, extra) => <FiltrosPlanilla items={items} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda} derecha={derecha}>{extra}</FiltrosPlanilla>
  const paginar = (lista, k) => {
    const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
    const n = Math.min(pag.k === k ? pag.n : 1, paginas)
    return { visibles: lista.slice((n - 1) * POR_PAGINA, n * POR_PAGINA), n, paginas, desde: lista.length ? (n - 1) * POR_PAGINA + 1 : 0, hasta: Math.min(n * POR_PAGINA, lista.length), ir: x => setPag({ k, n: x }) }
  }
  const anotarDescarga = (que, formato, extra = []) => registrar(`Descargó ${que} (${FORMATO[formato] || formato})`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa', ...extra])
  const subt = n => `${titulo} · ${pctTxt(datos.pct)} para todos · ${nombreSeg ? nombreSeg + ' · ' : ''}${n} ${n === 1 ? 'persona' : 'personas'}`
  const ovt = planillaOVTPrima(filasVistas, datos.p)
  const obsTotal = filas.reduce((s, r) => s + r.obs.length, 0)

  /* LAS BOLETAS: registro propio de la prima. */
  const reg = boletas[clave]
  const estB = r => estadoBoleta(reg, r.persona.id, r)
  const publicadas = aprobada ? filas.filter(r => estB(r).publicada).length : 0
  const publicar = lista => {
    const cuando = ahora()
    setBoletas(prev => {
      const p = prev[clave] || { meta: { modo: 'mano', aviso: normalizarConfig(configBoleta).aviso }, personas: {} }
      const personas = { ...p.personas }
      for (const r of lista) if (!estB(r).publicada) personas[r.persona.id] = { ...(personas[r.persona.id] || {}), publicada: cuando, por: currentUser.name, aviso: p.meta.aviso ? avisoPara(r, cuando) : null }
      return { ...prev, [clave]: { ...p, personas } }
    })
    registrar(`Publicó ${lista.length === 1 ? 'una boleta' : `${lista.length} boletas`} de prima`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa'])
  }
  const datosDe = r => datosBoletaPrima(r, { clave, info, pct: datos.pct, empresa: datos.empresa || empresa || {}, enLetras, mesPago })
  const imprimir = lista => imprimirBoletas(lista.map(datosDe), configBoleta, { titulo: `Boletas de ${titulo.toLowerCase()}`, aprobada: info.aprobada })

  const PASOS = [{ t: 'Generar' }, { t: 'Quién entra', n: info ? filas.length : null }, { t: 'Revisar y aprobar' }, { t: 'Salidas' }]
  const hechos = !info ? 0 : info.estado === 'aprobada' ? 3 : 1
  const lineaEstado = !info ? `Gestión del ${fechaTxt(previa.rango.inicio)} al ${fechaTxt(previa.rango.fin)}`
    : info.estado === 'borrador' ? `Calculada el ${fechaHora(foto?.tomada || info.generada)} · al enviarla pasa por ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`
    : info.estado === 'revision' ? `${cadena.pasos.length > 1 ? `Paso ${pasoActual + 1} de ${cadena.pasos.length} · ` : ''}le toca a ${cadena.pasos[pasoActual]?.personas ? cadena.pasos[pasoActual].personas.map(nombreCuenta).join(' o ') : 'cualquiera'}`
    : `Aprobada el ${fechaHora(info.aprobada)} por ${info.aprobadaPor}${info.presentada ? ` · presentada en la OVT el ${fechaHora(info.presentada)}` : ''}`

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/prima">Pagos anuales › Prima</Link> › {esSegunda ? `Segunda prima ${gestion}` : gestion}</div>
      <div className="mc-cab">
        <div className="mc-tit">
          <h1 className="pl-title" style={{ margin: 0 }}>{titulo}</h1>
          {info ? <ChipPrima estado={info.estado} /> : <span className="rm-chip gris">Sin generar</span>}
          <small>{info && info.estado !== 'sin-utilidades' ? `${pctTxt(datos.pct)} para todos · ` : ''}{lineaEstado}</small>
        </div>
        {info && info.estado !== 'sin-utilidades' && (
          <div className="mc-acc">
            {info.estado === 'borrador' && (<>
              <button className="pl-btn-cancel" onClick={recalcular}><RefreshCw size={14} /> Recalcular</button>
              <button className="pl-btn-save" disabled={!!bloqueoEnviar} title={bloqueoEnviar || undefined} onClick={() => { if (paso !== 3) irA(3); enviar() }}><Send size={14} /> Enviar a aprobación</button>
            </>)}
            {info.estado === 'revision' && (<>
              <button className="pl-btn-cancel" disabled={!puedeDevolver} onClick={() => { if (paso !== 3) irA(3); setDevolviendo('') }}><Undo2 size={14} /> Devolver al borrador</button>
              <button className="pl-btn-save" disabled={!permiso.puede || !!bloqueoEnviar} title={bloqueoEnviar || undefined} onClick={() => pedirAprobar()}><Check size={14} /> {cadena.pasos.length > 1 ? `Aprobar paso ${pasoActual + 1}` : 'Aprobar'}</button>
            </>)}
            {aprobada && paso !== 4 && <button className="pl-btn-save" onClick={() => irA(4)}>Ir a las salidas <ArrowRight size={14} /></button>}
            <div className="rm-mas">
              <button className="pl-btn-cancel rm-mas-btn" aria-label="Más: historial" aria-expanded={menuMas} onClick={() => setMenuMas(v => !v)}><MoreHorizontal size={16} /></button>
              {menuMas && (
                <div className="rm-mas-lista" onMouseLeave={() => setMenuMas(false)}>
                  <button className="neutro" onClick={() => { setMenuMas(false); setVerHistorial(true) }}><History size={14} /> Historial</button>
                  <small>Quién hizo qué y cuándo.</small>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {info?.estado === 'sin-utilidades' && (
        <div className="sec-card"><EmptyState icon={Receipt} title={`La gestión ${gestion} no tuvo utilidades`} description={`Lo registró ${info.por} el ${fechaHora(info.generada)}. No hay prima ni nada que presentar a la OVT.`} /></div>
      )}

      {info && info.estado !== 'sin-utilidades' && (<>
        {(pasoSoloMio || (info.estado === 'revision' && !permiso.puede)) && (
          <div className="mc-porque">
            {pasoSoloMio ? `Si la envía usted, nadie va a poder aprobar el paso «${pasoSoloMio.nombre}»: le toca solo a usted, y quien envía no aprueba.` : permiso.motivo}
            {trabada && <> Nadie más puede aprobar este paso: agregue a otra persona en Parámetros › Aprobación, o apague «quien envía no puede aprobarla». Mientras tanto, se puede devolver al borrador.</>}
            {preparadorDemo && <button className="rm-demo" onClick={() => { if (paso !== 3) irA(3); enviar(preparadorDemo) }} title="Solo en el prototipo">Demo · enviar como {preparadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
            {destrabadorDemo && <button className="rm-demo" onClick={() => pedirAprobar(destrabadorDemo, { saltarRegla: true })} title="Solo en el prototipo">Demo · aprobar como {destrabadorDemo.name.split(' ').slice(0, 2).join(' ')} (saltando la regla)</button>}
            {aprobadorDemo && <button className="rm-demo" onClick={() => pedirAprobar(aprobadorDemo)} title="Solo en el prototipo">Demo · aprobar como {aprobadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
          </div>
        )}
        {!aprobada && bloqueoEnviar && (
          <div className="bc-alerta" style={{ marginBottom: 10 }}><AlertTriangle size={16} /><span><b>{bloqueoEnviar}.</b> Sin eso no se envía a aprobación.</span></div>
        )}
        {info.estado === 'borrador' && cambios.length > 0 && (
          <div className="est-aviso" style={{ marginBottom: 10 }}>
            <RefreshCw size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span><strong>Cambiaron datos desde que se calculó:</strong> {cambios.slice(0, 3).map(l => `${l.nombre} (${l.texto})`).join('; ')}{cambios.length > 3 ? ` y ${cambios.length - 3} más` : ''}. «Recalcular» los toma y lo anota en el historial; al enviar se recalcula sola.</span>
            <button className="pl-btn-cancel" onClick={recalcular}>Recalcular</button>
          </div>
        )}
        {info.cadena && info.estado !== 'borrador' && (
          <div className="rm-cadena mc-cadena">
            {cadena.pasos.map((x, i) => {
              const hecho = (info.aprobaciones || []).find(a => a.paso === i)
              const actual = info.estado === 'revision' && i === pasoActual
              return (
                <div key={i} className={`rm-eslabon${hecho ? ' hecho' : actual ? ' actual' : ''}`}>
                  <span className="pt">{hecho ? <Check size={13} /> : i + 1}</span>
                  <div><div className="t">{x.nombre}</div><div className="d">{hecho ? `Aprobó ${hecho.quien} · ${fechaHora(hecho.cuando)}` : actual ? `Le toca a ${(x.personas || []).map(nombreCuenta).join(' o ') || 'cualquiera'}` : 'Pendiente'}</div></div>
                </div>
              )
            })}
          </div>
        )}
        <div className="mc-num">
          <div><span>Entran</span><b>{filas.length.toLocaleString('es-ES')}</b></div>
          <div><span>El porcentaje para todos</span><b>{pctTxt(datos.pct)}</b></div>
          <div><span>Prima · líquido pagable</span><b className="verde">{bs(suma.liquido)}</b></div>
          <div className="obs"><span>Para revisar</span>{obsTotal ? <><b style={{ fontSize: 15 }}>{obsTotal} {obsTotal === 1 ? 'observación' : 'observaciones'}</b><small>en la hoja, con ⚠</small></> : <><b className="verde" style={{ fontSize: 15 }}>Sin observaciones</b><small>{filas.length} personas</small></>}</div>
        </div>
      </>)}

      {info?.estado !== 'sin-utilidades' && (
        <nav className="mc-pasos" role="tablist" aria-label="Pasos de la prima">
          {PASOS.map((x, i) => (
            <button key={x.t} role="tab" aria-selected={paso === i + 1} disabled={!info && i > 0} className={`${i < hechos ? 'hecho' : ''}${paso === i + 1 ? ' on' : ''}`} onClick={() => info && irA(i + 1)}>
              <i>{i < hechos ? <Check size={12} /> : i + 1}</i>{x.t}{x.n != null && <small>{x.n.toLocaleString('es-ES')}</small>}
            </button>
          ))}
        </nav>
      )}

      {/* ══ 1 · GENERAR ══ */}
      {paso === 1 && info?.estado !== 'sin-utilidades' && (
        <section className="cfg-card pr-gen">
          {esSegunda ? (
            <p className="pr-gen-intro">Reparte lo que sobró de la prima {gestion}: <b>Bs {bs(bolsaFija)}</b>. Con la misma gente y los mismos retirados: Bs {bs(bolsaFija)} ÷ Bs {bs(previa.costo)} al 100 % = <b>{pctTxt(previa.pct)}</b> para todos.</p>
          ) : (<>
            <div className="pr-campo">
              <span><b>Monto a repartir</b><small>El que entrega contabilidad: el 25 % de la utilidad líquida, según el balance. Souly no lo calcula.</small></span>
              <input type="number" min="0" step="0.01" inputMode="decimal" disabled={!editable} value={form.monto ?? ''} placeholder="0,00" aria-label="Monto a repartir" onChange={e => setForm(f => ({ ...f, monto: e.target.value }))} />
            </div>
            <div className="pr-campo">
              <span><b>Fecha en que se aprobó el balance</b><small>Opcional. Con ella, Souly dice hasta cuándo se paga: 30 días.</small></span>
              <span className="pr-campo-der">
                <input type="date" disabled={!editable} value={form.fechaBalance || ''} onChange={e => setForm(f => ({ ...f, fechaBalance: e.target.value }))} />
                {form.fechaBalance && <small>Pagar hasta el {fechaTxt(((d) => { d.setDate(d.getDate() + 30); return diaLocal(d) })(new Date(`${form.fechaBalance}T12:00`)))}</small>}
              </span>
            </div>
          </>)}
          <div className="pr-campo">
            <span><b>Mes en que se paga</b><small>Solo los meses con la planilla de sueldos abierta. La prima de quien sigue trabajando entra en el RC-IVA de ese mes.</small></span>
            {opcionesPago.length || form.mesPago ? (
              <select disabled={!editable} value={form.mesPago || ''} onChange={e => setForm(f => ({ ...f, mesPago: e.target.value }))}>
                <option value="">Elegir…</option>
                {[...new Set([...(form.mesPago ? [form.mesPago] : []), ...opcionesPago])].sort().map(per => <option key={per} value={per}>{nombreMes(per).replace(/^./, c => c.toUpperCase())} · {periodos[per]?.estado === 'aprobada' ? 'aprobada' : periodos[per]?.estado === 'revision' ? 'en aprobación' : 'borrador'}</option>)}
              </select>
            ) : <span className="pr-sin"><AlertTriangle size={14} /> No hay ninguna planilla de sueldos abierta después del cierre. <Link to="/remuneracion/planilla">Ir a Planillas</Link></span>}
          </div>

          {!esSegunda && (
            <div className="pr-ret">
              <div className="pr-ret-cab">
                <span><b>Quienes se retiraron en la gestión</b><small>{previa.retirados.length ? `${previa.retirados.length} ${previa.retirados.length === 1 ? 'persona' : 'personas'}. Por ley les corresponde; cada empresa decide si los paga en esta planilla.` : 'Nadie se retiró en la gestión.'}</small></span>
                {previa.retirados.length > 0 && (
                  <div className="bc-filtros pr-seg">
                    <button type="button" disabled={!editable} className={`bc-fil${form.retirados !== 'no' ? ' on' : ''}`} onClick={() => setForm(f => ({ ...f, retirados: 'entran' }))}>Entran</button>
                    <button type="button" disabled={!editable} className={`bc-fil${form.retirados === 'no' ? ' on' : ''}`} onClick={() => setForm(f => ({ ...f, retirados: 'no' }))}>No entran</button>
                  </div>
                )}
              </div>
              {previa.retirados.length > 0 && form.retirados !== 'no' && (<>
                <p className="pr-ret-t">Entran los que se retiraron por estos motivos</p>
                <div className="pr-motivos">
                  {MOTIVOS_RETIRO.map(m => {
                    const n = previa.retirados.filter(x => x.motivo === m.c).length
                    const on = (form.motivos || []).includes(m.c)
                    return (
                      <label key={m.c} className={`pr-mot${on ? ' on' : ''}`}>
                        <input type="checkbox" disabled={!editable} checked={on} onChange={() => setForm(f => ({ ...f, motivos: on ? f.motivos.filter(x => x !== m.c) : [...(f.motivos || []), m.c] }))} />
                        <span>{m.c} · {m.t}</span><small>{n ? `${n} ${n === 1 ? 'persona' : 'personas'}` : '—'}</small>
                      </label>
                    )
                  })}
                </div>
                {(n => n > 0 && (form.motivos || []).some(esMotivoDiscutido) && <p className="ag-aviso-mot"><AlertTriangle size={14} /> <span>{n === 1 ? 'Una persona se retiró' : `${n} personas se retiraron`} por un motivo del 4 al 9 y {n === 1 ? 'entra' : 'entran'}. Hay quien sostiene que esos motivos pierden la prima, pero no hay una norma clara: si la empresa decide dejarlos fuera, que lo consulte con su asesor legal y los desmarque aquí.</span></p>)(previa.retirados.filter(x => esMotivoDiscutido(x.motivo) && (form.motivos || []).includes(x.motivo)).length)}
                {previa.retirados.some(x => !x.motivo) && <p className="ag-nota">{(n => `${n} ${n === 1 ? 'persona todavía sin motivo: entra' : 'personas todavía sin motivo: entran'}`)(previa.retirados.filter(x => !x.motivo).length)}, y su motivo se elige en «Quién entra».</p>}
                {form.recordado && editable && !info && <p className="ag-nota">Como en la prima {form.recordado}. Todos marcados es lo de fábrica: Souly paga a todos los retirados.</p>}
              </>)}
              {!previa.retirados.length && !hayDemoRet && editable && <button type="button" className="rm-demo" style={{ marginLeft: 0, marginTop: 8 }} onClick={demoRetirados} title="Solo en el prototipo">Demo · agregar tres retirados de {gestion} (Pablo, Sofía y Tomás)</button>}
            </div>
          )}

          {noFiguranPrevia.length > 0 && <p className="ag-bloqueo"><AlertTriangle size={14} /> {noFiguranPrevia.length === 1 ? `${noFiguranPrevia[0].persona.name} no figura` : `${noFiguranPrevia.length} personas no figuran`} en una planilla de sueldos aprobada de los meses del promedio, aunque ya trabajaban. Dejar a alguien activo fuera de la planilla no está permitido: reabra esa planilla y agréguelos, o corrija su fecha de ingreso si se retiraron y volvieron a entrar. Mientras tanto no se calcula su prima.</p>}
          {mesesFaltan.length > 0 && (
            <div className="pr-previos">
              <span><b>Los meses de antes de Souly</b><small>{mesesFaltan.map(per => `${nombreDeMes(per)}${per.slice(0, 4) !== gestion ? ` de ${per.slice(0, 4)}` : ''}`).join(', ')}: para {(n => `${n} ${n === 1 ? 'persona' : 'personas'}`)(new Set(previa.filas.filter(r => r.meses.some(m => mesesFaltan.includes(m.per) && m.origen !== 'planilla')).map(r => r.persona.id)).size)}.{conFaltaPrevia.length ? ` A ${conFaltaPrevia.length === 1 ? 'una le falta' : `${conFaltaPrevia.length} les falta`} algún monto.` : ' Ya están todos.'}</small></span>
              <span className="pr-previos-acc">
                {editable && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setSubiendo(true)}><Upload size={13} /> {conFaltaPrevia.length ? 'Subir Excel' : 'Cambiar'}</button>}
                {editable && conFaltaPrevia.length > 0 && <button type="button" className="rm-demo" onClick={llenarDemo} title="Solo en el prototipo">Demo · llenar con el haber de la ficha</button>}
              </span>
            </div>
          )}
          {subiendo && <SubirMeses titulo={titulo} meses={mesesFaltan} personas={previa.filas} previos={previos} onCerrar={() => setSubiendo(false)}
            onGuardar={(porMes, archivo) => {
              setPrevios(prev => ({ ...prev, ...Object.fromEntries(Object.entries(porMes).map(([per, f]) => [per, { ...(prev[per] || {}), filas: { ...(prev[per]?.filas || {}), ...f }, subido: ahora(), por: currentUser.name, archivo }])) }))
              setSubiendo(false)
            }} />}

          <div className="pr-cuenta">
            <div><span>{esSegunda ? 'La bolsa: lo que sobró' : 'El monto a repartir'}</span><b>{bs(previa.bolsa)}</b></div>
            <div><span>La prima de todos, al 100 %</span><b>{bs(previa.costo)}</b><small>{previa.filas.length} {previa.filas.length === 1 ? 'persona' : 'personas'}</small></div>
            <div className="fuerte"><span>El porcentaje para todos</span><b>{pctTxt(previa.pct)}</b>{previa.pct === 100 && <small>El tope es un sueldo</small>}</div>
          </div>
          {previa.sobra > 0 && !esSegunda && <p className="pr-sobra"><Plus size={14} /><span>Sobran <b>Bs {bs(previa.sobra)}</b>. Al aprobar esta prima se pueden pagar en una segunda prima, del {pctTxt(Math.min(100, Math.floor(previa.sobra / previa.costo * 10000 + 1e-7) / 100))}.</span></p>}
          {req.bloqueo && <p className="ag-bloqueo"><AlertTriangle size={14} /> {req.bloqueo}.</p>}

          <div className="rm-acciones" style={{ justifyContent: 'space-between' }}>
            <span>{!info && !esSegunda && <button type="button" className="bc-link" onClick={sinUtilidades}>No hubo utilidades en la gestión</button>}</span>
            {!info ? <button className="pl-btn-save" disabled={!!bloqueoGenerar} title={bloqueoGenerar || undefined} onClick={generar}><Plus size={14} /> Generar la {esSegunda ? 'segunda prima' : 'prima'}</button>
              : editable ? <span style={{ display: 'flex', gap: 8 }}>
                {cambiosForm.length > 0 && <button className="pl-btn-cancel" onClick={() => setForm(f => ({ ...f, ...info.datos }))}>Deshacer</button>}
                <button className="pl-btn-save" disabled={!cambiosForm.length || !!bloqueoGenerar} title={!cambiosForm.length ? 'No hay cambios' : bloqueoGenerar || undefined} onClick={guardarForm}><Check size={14} /> Guardar los cambios</button>
                <button className="pl-btn-cancel" onClick={() => irA(2)}>Siguiente <ArrowRight size={14} /></button>
              </span>
              : <span className="pll-tenue" style={{ fontSize: 13 }}>{aprobada ? 'Aprobada: para cambiar algo, reábrala desde las salidas.' : 'En aprobación: para cambiar algo, devuélvala al borrador.'}</span>}
          </div>
          {!info && bloqueoGenerar && <p className="ag-nota" style={{ textAlign: 'right' }}>{bloqueoGenerar}.</p>}
        </section>
      )}

      {/* ══ 2 · QUIÉN ENTRA ══ */}
      {info && paso === 2 && (() => {
        const lista = vista2 === 'entran' ? filasVistas : fueraVistos
        const pg = paginar(lista, `p2|${vista2}|${JSON.stringify(filtros)}|${busqueda}`)
        const elegir = (r, c) => registrar(`Eligió el motivo de retiro de ${r.persona.name}`, { motivosElegidos: { ...(info.motivosElegidos || {}), [r.persona.id]: c } }, [c ? textoMotivo(c) : 'Sin motivo'])
        return (<>
          {barra(vista2 === 'entran' ? filas : fuera, null, (
            <div className="fp-rapidos">
              <button type="button" className={`bc-fil${vista2 === 'entran' ? ' on' : ''}`} onClick={() => setVista2('entran')}>Entran <b>{filas.length}</b></button>
              <button type="button" className={`bc-fil${vista2 === 'fuera' ? ' on' : ''}`} onClick={() => setVista2('fuera')}>No entran <b>{fuera.length}</b></button>
            </div>
          ))}
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Ingreso</th><th>Retiro</th><th>{vista2 === 'entran' ? 'Tiempo en la gestión' : 'Por qué no entra'}</th></tr></thead>
              <tbody>
                {pg.visibles.map(r => (
                  <tr key={r.persona.id}>
                    <td><PersonaPr persona={r.persona} sub={`${r.tipo === 'obr' ? 'Obrero' : 'Administrativo'} · ${r.persona.cargo || ''}`} /></td>
                    <td>{fechaTxt(r.ingreso) || <span className="pll-tenue">—</span>}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 200 }}>
                      {!r.retirado ? <span className="pll-tenue">—</span> : (<>
                        <div>{fechaTxt(r.retiro)}</div>
                        {r.motivo && !r.motivoElegido ? <div className="rm-sub">{textoMotivo(r.motivo)}</div>
                          : editable ? (
                            <select className={`pr-elegir${r.motivo ? '' : ' falta'}`} value={r.motivo || ''} onChange={e => elegir(r, Number(e.target.value) || null)} aria-label={`Motivo de retiro de ${r.persona.name}`}>
                              <option value="">Elegir el motivo…</option>
                              {MOTIVOS_RETIRO.map(m => <option key={m.c} value={m.c}>{m.c} · {m.t}</option>)}
                            </select>
                          ) : <div className="rm-sub">{r.motivo ? textoMotivo(r.motivo) : 'Sin motivo'}</div>}
                      </>)}
                    </td>
                    <td style={{ whiteSpace: 'normal' }}>{vista2 === 'entran' ? textoTiempo(r.tiempo) : <span className={r.falta ? 'ag-rojo' : ''}>{r.motivoFuera}</span>}</td>
                  </tr>
                ))}
                {!pg.visibles.length && <tr><td colSpan={4} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{vista2 === 'entran' && !filas.length ? 'Nadie entra a la prima.' : vista2 === 'fuera' && !fuera.length ? 'Todos entran.' : 'Nadie coincide con los filtros.'}</td></tr>}
              </tbody>
            </table>
          </div>
          <PiePr pg={pg} total={lista.length} />
          <p className="ag-nota">Entra la gente de la planilla de sueldos de {nombreMes(datos.base[2])} aprobada, y quienes se retiraron en la gestión con un motivo marcado al generar. Al obrero le basta 1 mes; el administrativo necesita 3. Si Souly no sabe el motivo de retiro, se elige en la fila: la OVT lo pide.</p>
          {!aprobada && <div className="rm-acciones"><button className="pl-btn-save" onClick={() => irA(3)}>Siguiente: revisar y aprobar <ArrowRight size={14} /></button></div>}
        </>)
      })()}

      {/* ══ 3 · REVISAR Y APROBAR ══ */}
      {info && paso === 3 && (() => {
        const pg = paginar(filasVistas, `p3|${JSON.stringify(filtros)}|${busqueda}`)
        return (<>
          {devolviendo !== null && (
            <section className="cfg-card" style={{ marginBottom: 14 }}>
              <label className="cfg-campo" style={{ display: 'block' }}>
                <span>¿Qué hay que corregir?</span>
                <textarea rows={2} value={devolviendo} onChange={e => setDevolviendo(e.target.value)} autoFocus placeholder="Por ejemplo: revisar el monto a repartir" style={{ width: '100%', marginTop: 6 }} />
              </label>
              <p className="cfg-desc" style={{ marginTop: 8 }}>La prima vuelve al borrador y, al reenviarla, la cadena de aprobación empieza de cero.</p>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
                <button className="pl-btn-save" disabled={!devolviendo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver al borrador</button>
              </div>
            </section>
          )}
          <p className="ag-regla">Bolsa Bs {bs(datos.bolsa)} ÷ Bs {bs(datos.costo)} al 100 % = <b>{pctTxt(datos.pct)} para todos</b>{datos.pct === 100 ? ' (el tope es un sueldo)' : ''} · se paga en {mesPago ? nombreMes(mesPago) : '—'}.</p>
          {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>Toque una fila para ver su cálculo</span>)}
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla ag-hoja">
              <thead><tr><th>Colaborador</th><th className="num">Promedio</th><th>Tiempo</th><th className="num">Al 100 %</th><th className="num">Prima</th><th className="num">RC-IVA</th><th className="num">Líquido</th></tr></thead>
              <tbody>
                {pg.visibles.map(r => [
                  <tr key={r.persona.id} className={`rm-clic${abierta === r.persona.id ? ' ag-abierta' : ''}`} onClick={() => setAbierta(x => (x === r.persona.id ? null : r.persona.id))}>
                    <td><PersonaPr persona={r.persona} sub={r.retirado ? `Se retiró el ${fechaTxt(r.retiro).slice(0, 5)}${r.motivo ? ` · motivo ${r.motivo}` : ' · sin motivo'}` : r.desvinculadoHoy ? 'Se retiró después del cierre' : `${r.tipo === 'obr' ? 'Obrero' : 'Administrativo'} · ${r.persona.cargo || ''}`} aviso={r.obs.length > 0 ? (r.falta || (r.retirado && !r.motivo) ? 'rojo' : 'amarillo') : null} /></td>
                    <td className="num">{r.falta ? <span className="ag-rojo">{r.noFigura?.length ? 'No figura' : 'Falta'}</span> : <><span className="ag-div">÷{r.n}</span>{bs(r.promedio)}</>}</td>
                    <td>{textoTiempo(r.tiempo)}</td>
                    <td className="num">{r.falta ? '—' : bs(r.al100)}</td>
                    <td className="num">{r.falta ? '—' : bs(r.prima)}</td>
                    <td className="num">{r.rcModo === 'tributaria' ? <span className="pr-trib">En la tributaria de {mesPago ? nombreDeMes(mesPago) : '—'}</span> : r.rcIva ? `−${bs(r.rcIva)}` : '0,00'}</td>
                    <td className="num pll-liquido">{r.falta ? '—' : bs(r.liquido)}</td>
                  </tr>,
                  abierta === r.persona.id && <tr key={`d${r.persona.id}`}><td colSpan={7} className="ag-det-td"><Calculo r={r} datos={datos} mesPago={mesPago} onSinRetencion={editable && r.rcModo === 'directo' ? () => cambiarRetencion(r) : null} /></td></tr>,
                ])}
                {!pg.visibles.length && <tr><td colSpan={7} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{filas.length ? 'Nadie coincide con los filtros.' : 'Nadie entra a la prima.'}</td></tr>}
              </tbody>
              {filas.length > 0 && <tfoot><tr><td colSpan={3}><b>Total{filtrado ? ' de lo filtrado' : ''} · {(n => `${n} ${n === 1 ? 'persona' : 'personas'}`)(filtrado ? filasVistas.length : filas.length)}</b></td>
                <td className="num"><b>{bs(filasVistas.reduce((s, r) => s + r.al100, 0))}</b></td><td className="num"><b>{bs(filasVistas.reduce((s, r) => s + r.prima, 0))}</b></td>
                <td className="num"><b>{(t => t ? `−${bs(t)}` : "0,00")(filasVistas.reduce((s, r) => s + r.rcIva, 0))}</b></td><td className="num pll-liquido"><b>{bs(filasVistas.reduce((s, r) => s + r.liquido, 0))}</b></td></tr></tfoot>}
            </table>
          </div>
          <PiePr pg={pg} total={filasVistas.length} />
          <p className="ag-nota">Sin aportes a la Gestora ni a la Caja. A quien sigue trabajando no se le retiene nada aquí: su prima entra como «otros ingresos» en el RC-IVA de la planilla de sueldos de {mesPago ? nombreMes(mesPago) : 'su mes de pago'}. A quien se retiró se le retiene el 13 %, usando antes el crédito fiscal que le quedó a favor; si presentó el Formulario 110, se le puede no retener (toque su fila).</p>
        </>)
      })()}

      {/* ══ 4 · SALIDAS ══ */}
      {info && paso === 4 && (<>
        <div className="est-aviso" style={{ marginBottom: 10 }}>
          <FileText size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>Cada salida se saca de <strong>lo que muestran los filtros</strong>: toda la empresa, o las regionales, sucursales, áreas o cargos que marque, combinados.</span>
        </div>
        {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>{filtrado ? `${filasVistas.length} de ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}` : `Toda la empresa · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`}</span>)}
        <div className="rm-sal-lista">
          <div className="rm-sal-grupo">{aprobada ? 'Para el Ministerio y la empresa' : 'Para revisar antes de aprobar'}</div>
          <SalidaPr ico={<FileText size={17} />} titulo={`La planilla de la ${esSegunda ? 'segunda prima' : 'prima'}`} texto="Excel interno: las columnas de siempre y las que elija la empresa. Souly recuerda su elección."
            estado={filasVistas.length ? (aprobada ? ['aprobada', 'Lista'] : ['gris', 'Sin aprobar']) : ['gris', 'Sin personas']}
            accion={<button className="pl-btn-cancel" disabled={!filasVistas.length} onClick={() => setInterna(true)}><Download size={14} /> Elegir columnas y descargar</button>} />
          {!aprobada && <div className="rm-sal-grupo">Se habilitan al aprobar</div>}
          <SalidaPr ico={<Landmark size={17} />} titulo="Archivo para la OVT"
            texto={ovt.conErrores.length ? `${filasVistas.length - ovt.conErrores.length} de ${filasVistas.length} listas. A ${ovt.conErrores.length === 1 ? 'una le faltan datos' : `${ovt.conErrores.length} les faltan datos`}: el detalle está abajo.` : `Formato oficial, 34 columnas de «Planillas › Prima». Fijo: es el mismo en todas las empresas. ${filasVistas.length} ${filasVistas.length === 1 ? 'persona lista' : 'personas listas'}.`}
            estado={!filasVistas.length ? ['gris', 'Sin personas'] : ovt.conErrores.length ? ['revision', `Faltan datos · ${ovt.conErrores.length}`] : !aprobada ? ['gris', 'Al aprobar'] : ['aprobada', 'Lista']}
            accion={<BotonesDescarga activa={aprobada && filasVistas.length > 0 && !ovt.conErrores.length} etiquetaCsv="Para subir a la OVT"
              motivo={!aprobada ? 'Se habilita al aprobar la prima' : ovt.conErrores.length ? 'Primero hay que completar los datos que faltan' : 'No hay personas con estos filtros'}
              onDescargar={f => { anotarDescarga('el archivo para la OVT', f); descargarOVTPrima(f, `prima-ovt-${clave}${sufijo}`, ovt, { subtitulo: subt(ovt.filas.length) }) }} />} />
          <SalidaPr ico={<Receipt size={17} />} titulo="Boletas"
            texto={aprobada ? (reg?.meta?.modo === 'fecha' && publicadas < filas.length ? `Se publican solas el ${fechaHoraCorta(reg.meta.programada)} · ${publicadas} de ${filas.length} publicadas` : `En Mis boletas, como «${titulo}» · ${publicadas} de ${filas.length} publicadas`) : `En Mis boletas, como «${titulo}». Existen al aprobar.`}
            estado={aprobada ? (publicadas === filas.length ? ['aprobada', 'Publicadas'] : reg?.meta?.modo === 'fecha' && !publicadas ? ['revision', 'Programadas'] : ['revision', publicadas ? 'A medias' : 'Sin publicar']) : ['gris', 'Al aprobar']}
            accion={<>
              <button className="pl-btn-cancel" disabled={!aprobada || !filasVistas.length} onClick={() => imprimir(filasVistas)}>PDF</button>
              <button className="pl-btn-save" disabled={!aprobada || !filasVistas.some(r => !estB(r).publicada)} onClick={() => publicar(filasVistas.filter(r => !estB(r).publicada))}>Publicar {filtrado ? 'las filtradas' : 'todas'}</button>
            </>} />
          <SalidaPr ico={<Percent size={17} />} titulo={`RC-IVA de ${mesPago ? nombreDeMes(mesPago) : 'su mes de pago'}`}
            texto={`${suma.tributaria} ${suma.tributaria === 1 ? 'persona' : 'personas'} con «otros ingresos» en la planilla de sueldos de ${mesPago ? nombreMes(mesPago) : '—'}. ${aprobada ? 'Ya está allí: al recalcularla, la toma.' : 'Llega al aprobar la prima.'}`}
            estado={aprobada ? (mesPagoCerrado ? ['aprobada', 'En sueldos'] : ['revision', 'En sueldos']) : ['gris', 'Al aprobar']}
            accion={mesPago ? <Link className="pl-btn-cancel" to={`/remuneracion/planilla/${mesPago}`}>Ver {nombreDeMes(mesPago)}</Link> : null} />
          <SalidaPr ico={<ClipboardCheck size={17} />} titulo="Presentada en la OVT" texto={info.presentada ? `Marcada el ${fechaHora(info.presentada)} por ${info.presentadaPor}. Ya no se puede reabrir.` : 'Dentro de los 30 días del pago. Se marca a mano cuando se sube.'}
            estado={info.presentada ? ['aprobada', 'Presentada'] : aprobada ? ['revision', 'Pendiente'] : ['gris', 'Al aprobar']}
            accion={info.presentada
              ? <button className="pl-btn-cancel" onClick={() => setPresentando('quitar')}>Desmarcar</button>
              : <button className="pl-btn-cancel" disabled={!aprobada} onClick={() => setPresentando('marcar')}>Marcar</button>} />
        </div>
        {aprobada && (
          <div className="pr-reabrir">
            {reabriendo === null ? (
              <button type="button" className="bc-link" disabled={!!bloqueoReabrir} title={bloqueoReabrir || undefined} onClick={() => setReabriendo('')}><RotateCcw size={13} /> Reabrir la prima{bloqueoReabrir ? ` · ${bloqueoReabrir}` : ' · solo mientras no se haya presentado'}</button>
            ) : (
              <div className="cfg-card">
                <label className="cfg-campo" style={{ display: 'block' }}><span>¿Por qué se reabre?</span>
                  <textarea rows={2} value={reabriendo} autoFocus onChange={e => setReabriendo(e.target.value)} placeholder="Por ejemplo: contabilidad corrigió el monto a repartir" style={{ width: '100%', marginTop: 6 }} /></label>
                <p className="cfg-desc" style={{ marginTop: 8 }}>Vuelve al borrador: se puede cambiar el monto a repartir y se recalcula el porcentaje. Las boletas se retiran hasta que se apruebe de nuevo.</p>
                <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                  <button className="pl-btn-cancel" onClick={() => setReabriendo(null)}>Cancelar</button>
                  <button className="pl-btn-save" disabled={!reabriendo.trim()} onClick={reabrir}><RotateCcw size={14} /> Reabrir</button>
                </div>
              </div>
            )}
          </div>
        )}
        {aprobada && !esSegunda && datos.sobra > 0 && (
          <div className="pr-sobra pr-sobra-caja">
            <span><Plus size={14} /> Sobran <b>Bs {bs(datos.sobra)}</b> de la bolsa. Se pagan en una segunda prima, con la misma gente.</span>
            {segundaInfo ? <Link className="pl-btn-cancel" to={`/remuneracion/prima/${gestion}-2`}>Abrir la segunda prima</Link> : <button className="pl-btn-save" onClick={generarSegunda}>Generar la segunda prima</button>}
          </div>
        )}
        {aprobada && ovt.conErrores.length > 0 && (
          <section className="cfg-card" style={{ marginTop: 14 }}>
            <h2 className="cfg-tit">Lo que falta para el archivo de la OVT</h2>
            <ul className="ag-faltas">{ovt.conErrores.slice(0, 30).map(x => <li key={x.persona.id}><b>{x.persona.name}</b>: {x.errores.join('; ')}</li>)}</ul>
          </section>
        )}
        {aprobada && (() => {
          const pg = paginar(filasVistas, `b|${JSON.stringify(filtros)}|${busqueda}`)
          return (<>
            <h3 className="rm-h3">Las boletas, una por una</h3>
            <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="as-table rm-tabla pll-tabla">
                <thead><tr><th>Colaborador</th><th className="num">Líquido</th><th>Estado</th><th /></tr></thead>
                <tbody>
                  {pg.visibles.map(r => {
                    const e = estB(r)
                    return (
                      <tr key={r.persona.id}>
                        <td><PersonaPr persona={r.persona} /></td>
                        <td className="num">{bs(r.liquido)}</td>
                        <td>{e.publicada ? <span className="rm-chip aprobada">Publicada · {fechaHoraCorta(e.publicada)}</span> : e.programada ? <span className="rm-chip revision">Programada · {fechaHoraCorta(e.programada)}</span> : <span className="rm-chip gris">Sin publicar</span>}{e.vista && <div className="rm-sub">La vio el {fechaHoraCorta(e.vista)}</div>}</td>
                        <td style={{ textAlign: 'right' }}><button className="pl-btn-cancel bc-chico" onClick={() => setVerBoleta(r.persona.id)}><Eye size={13} /> Ver</button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <PiePr pg={pg} total={filasVistas.length} />
          </>)
        })()}
      </>)}

      {interna && <DescargaInterna tipo="prima" filtrado={filtrado} alcance={filtrado ? `Solo lo filtrado: ${nombreSeg} · ${filasVistas.length} de ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}` : `Toda la empresa · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`} titulo={`Planilla de la ${esSegunda ? 'segunda prima' : 'prima'}`} fijas={COLUMNAS_FIJAS_PRIMA} filas={filasVistas}
        nombre={`planilla-prima-${clave}${sufijo}`} subtitulo={subt(filasVistas.length)} hoja="Prima" onCerrar={() => setInterna(false)}
        onDescargado={(f, elegidas) => anotarDescarga('la planilla de la prima', f, elegidas.length ? [`Con ${elegidas.length === 1 ? 'una columna elegida' : `${elegidas.length} columnas elegidas`}`] : [])} />}

      {presentando === 'marcar' && (
        <VentanaConfirmar titulo="Marcar como presentada en la OVT" no="Todavía no" si="Marcar" peligro={false} onNo={() => setPresentando(null)}
          onSi={() => { registrar('Marcó la prima como presentada en la OVT', { presentada: ahora(), presentadaPor: currentUser.name }); setPresentando(null) }}>
          <p><b>Se marca cuando ya se subió a la OVT.</b> Desde ese momento la prima ya no se puede reabrir: si hay que corregir algo, va una planilla complementaria.</p>
          <p className="dc-conf-nota">Queda en el historial. Si se marcó por error, se puede desmarcar.</p>
        </VentanaConfirmar>
      )}
      {presentando === 'quitar' && (
        <VentanaConfirmar titulo="Desmarcar «presentada en la OVT»" no="No, dejarlo" si="Desmarcar" onNo={() => setPresentando(null)}
          onSi={() => { registrar('Desmarcó «presentada en la OVT»', { presentada: undefined, presentadaPor: undefined }, [`Estaba marcada desde el ${fechaHora(info.presentada)} por ${info.presentadaPor}`]); setPresentando(null) }}>
          <p>Solo si se marcó por error y todavía no se subió a la OVT. La prima vuelve a poder reabrirse.</p>
          <p className="dc-conf-nota">Queda en el historial.</p>
        </VentanaConfirmar>
      )}
      {confirmarAp && (
        <div className="pl-overlay" onClick={() => setConfirmarAp(null)}>
          <div className="pl-modal rm-aprobar-modal" role="dialog" aria-modal="true" aria-label={`Aprobar la ${titulo.toLowerCase()}`} onClick={e => e.stopPropagation()}>
            <div className="pl-modal-header"><h2>Aprobar la {titulo.toLowerCase()}</h2><button className="pl-modal-close" onClick={() => setConfirmarAp(null)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body">
              <div className="rm-ap-tres">
                <div><span>Entran</span><b>{calc.filas.length.toLocaleString('es-ES')}</b></div>
                <div><span>Para todos</span><b>{pctTxt(calc.pct)}</b></div>
                <div><span>Líquido</span><b>Bs {bs(calc.suma.liquido)}</b></div>
              </div>
              <p style={{ margin: 0, fontSize: 13.5 }}><b>Al aprobar, los montos quedan congelados.</b>{calc.suma.tributaria ? ` La prima de ${calc.suma.tributaria} ${calc.suma.tributaria === 1 ? 'persona' : 'personas'} pasa al RC-IVA de la planilla de sueldos de ${nombreMes(mesPago)}.` : ''}</p>
              <ElegirPublicacion valor={publicacion} onCambio={setPublicacion} fechaSugerida={sugerida} dondeMano="en las salidas de la prima" />
            </div>
            <div className="pl-modal-footer">
              <button className="pl-btn-cancel" onClick={() => setConfirmarAp(null)}>Cancelar</button>
              <button className="pl-btn-save" disabled={!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada)} onClick={() => aprobar(confirmarAp.u, confirmarAp.opciones)}><Check size={14} /> Aprobar</button>
            </div>
          </div>
        </div>
      )}
      {verHistorial && info && (
        <div className="pl-overlay" onClick={() => setVerHistorial(false)}>
          <div className="pl-modal" style={{ width: 'min(760px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label="Historial" onClick={e => e.stopPropagation()}>
            <div className="pl-modal-header"><h2>Historial de la {titulo.toLowerCase()}</h2><button className="pl-modal-close" onClick={() => setVerHistorial(false)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body"><Bitacora items={info.bitacora} /></div>
          </div>
        </div>
      )}
      {verBoleta != null && (() => {
        const r = filas.find(x => x.persona.id === verBoleta)
        if (!r) return null
        return (
          <div className="pl-overlay" onClick={() => setVerBoleta(null)}>
            <div className="pl-modal" style={{ width: 'min(820px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label="Boleta de prima" onClick={e => e.stopPropagation()}>
              <div className="pl-modal-header"><h2>Boleta · {r.persona.name}</h2><button className="pl-modal-close" onClick={() => setVerBoleta(null)} aria-label="Cerrar"><X size={16} /></button></div>
              <div className="pl-modal-body"><div className="bl-papel"><BoletaDoc datos={datosDe(r)} cfg={configBoleta} aprobada={info.aprobada} /></div></div>
              <div className="pl-modal-footer"><button className="pl-btn-save" onClick={() => imprimir([r])}>Descargar PDF</button></div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const fechaCorta = iso => `${iso.slice(8, 10)} ${MESES_CORTOS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`

export function PersonaPr({ persona, sub, aviso }) {
  return (
    <div className="as-person">
      <Avatar persona={persona} size={30} clase="as-avatar" />
      <div style={{ minWidth: 0 }}>
        <div className="as-name ag-nom">{persona.name}{aviso && <AlertTriangle size={13} className={aviso === 'rojo' ? 'ag-rojo' : 'ag-amarillo'} />}</div>
        <div className="as-ruta">{sub ?? persona.cargo}</div>
      </div>
    </div>
  )
}
export function PiePr({ pg, total }) {
  if (total <= POR_PAGINA) return <div className="mc-pie">{total.toLocaleString('es-ES')} {total === 1 ? 'persona' : 'personas'}</div>
  return (
    <div className="mc-pie">
      <span>{pg.desde.toLocaleString('es-ES')}–{pg.hasta.toLocaleString('es-ES')} de {total.toLocaleString('es-ES')} personas · {POR_PAGINA} por página</span>
      <Paginacion pagina={pg.n} paginas={pg.paginas} onPagina={pg.ir} />
    </div>
  )
}
export function SalidaPr({ ico, titulo, texto, estado, accion }) {
  return (
    <div className="rm-sal ag-sal">
      <span className="rm-sal-ico">{ico}</span>
      <span className="rm-sal-txt"><b>{titulo}</b><small>{texto}</small></span>
      {estado && <span className={`rm-chip ${estado[0]}`}>{estado[1]}</span>}
      <span className="rm-sal-acc">{accion}</span>
    </div>
  )
}

/* EL CÁLCULO DE UNA PERSONA, PASO A PASO, con sus números (lo que pide Fabiola para validar). */
function Calculo({ r, datos, mesPago, onSinRetencion }) {
  const cuentan = r.meses.filter(m => m.cuenta)
  const desde = r.ingreso > datos.rango.inicio ? r.ingreso : datos.rango.inicio
  const hasta = r.retirado ? r.retiro : datos.rango.fin
  return (
    <div className="ag-det">
      <ol className="ag-pasos">
        <li><b>¿Entra?</b> {r.retirado ? `Se retiró el ${fechaTxt(r.retiro)}${r.motivo ? ` (motivo ${textoMotivo(r.motivo)})` : ', sin motivo todavía'}; su motivo está entre los que entran.` : r.desvinculadoHoy ? 'Estaba en la planilla del cierre y se retiró después: cobra con el tiempo hasta el cierre.' : `Está en la planilla de sueldos de ${nombreMes(datos.base[2])} aprobada.`}</li>
        <li><b>Tiempo:</b> del {fechaTxt(desde)} al {fechaTxt(hasta)} = {textoTiempo(r.tiempo)}{r.tiempo.dias ? ` = ${decTxt(r.tiempo.dec)} meses` : ''}. {r.tipo === 'obr' ? 'Obrero: le basta 1 mes.' : 'Administrativo: necesita 3 meses.'}</li>
        <li><b>Los tres meses{r.retirado ? ' hasta su retiro' : ''}:</b> {r.meses.map(m => `${Mes(m.per)} ${m.origen === 'noFigura' ? 'no figura en la planilla aprobada' : m.origen === 'falta' ? 'falta' : m.origen === 'vacio' ? '— (no trabajaba: no cuenta)' : `${bs(m.monto)}${m.origen === 'previo' ? ' (Excel de antes de Souly)' : ''}`}`).join(' · ')}.</li>
        <li><b>El promedio:</b> {r.falta ? (r.noFigura?.length ? 'no se calcula: no figura en una planilla aprobada' : 'no se calcula: falta un mes') : `${cuentan.map(m => bs(m.monto)).join(' + ') || '0'} = ${bs(r.suma)} ÷ ${r.n} = ${bs(r.promedio)}`}.</li>
        <li><b>Al 100 %:</b> {bs(r.promedio)} × {decTxt(r.tiempo.dec)} ÷ 12 = {bs(r.al100)}.</li>
        <li><b>El porcentaje para todos:</b> bolsa {bs(datos.bolsa)} ÷ {bs(datos.costo)} al 100 % = {pctTxt(datos.pct)}{datos.pct === 100 ? ' (el tope es un sueldo)' : ', cortado a dos decimales'}.</li>
        <li><b>La prima:</b> {bs(r.al100)} × {pctTxt(datos.pct)} = <b>Bs {bs(r.prima)}</b>. Sin aportes a la Gestora ni a la Caja.</li>
        <li><b>El RC-IVA:</b> {r.rcModo === 'tributaria'
          ? `no se retiene aquí: va como «otros ingresos» en la planilla de sueldos de ${mesPago ? nombreMes(mesPago) : 'su mes de pago'}.`
          : r.rc.sinRetencion ? 'presentó el Formulario 110: no se le retiene aquí; contabilidad lo declara aparte.'
          : `${bs(r.prima)} × ${r.rc.alicuota} % = ${bs(r.rc.impuesto)}${r.rc.usado ? ` − ${bs(r.rc.usado)} de crédito fiscal a su favor` : r.rc.saldo ? '' : ' (Souly no tiene crédito fiscal a su favor)'} = ${bs(r.rcIva)}.`}</li>
        <li><b>Líquido pagable:</b> {bs(r.prima)} − {bs(r.rcIva)} = <b>Bs {bs(r.liquido)}</b>.</li>
      </ol>
      {onSinRetencion && (
        <label className="pr-sinret" onClick={e => e.stopPropagation()}>
          <input type="checkbox" checked={!!r.rc.sinRetencion} onChange={onSinRetencion} />
          <span><b>Presentó el Formulario 110: no retenerle el 13 %</b><small>Para un caso puntual: contabilidad declara su crédito fiscal aparte, y aquí el líquido sale sin retención.</small></span>
        </label>
      )}
      {r.obs.length > 0 && <ul className="ag-obs">{r.obs.map((o, i) => <li key={i}><AlertTriangle size={13} /> {o}</li>)}</ul>}
    </div>
  )
}

/* SUBIR LOS MESES DE ANTES DE SOULY: la plantilla trae a la gente que entra con su carnet y una
   columna por mes que falta; se llena el total ganado y se sube. Se suma a lo que ya había (el
   mismo registro que usa el aguinaldo). */
export function SubirMeses({ titulo, meses, personas, previos, onCerrar, onGuardar, que = 'el total ganado' }) {
  const [leido, setLeido] = useState(null)
  const [error, setError] = useState('')
  const input = useRef(null)
  const col = per => `${Mes(per)} ${per.slice(0, 4)}`
  const plantilla = () => descargarXLSX(`${titulo.toLowerCase().replace(/\s+/g, '-')}-meses-antes-de-souly.xlsx`, ['CI', 'Nombre', ...meses.map(col)],
    personas.map(r => [String(r.f?.['1.11'] || ''), r.persona.name, ...meses.map(per => (r.meses.some(m => m.per === per) ? (previos[per]?.filas?.[String(r.f?.['1.11'] || '').trim()] ?? '') : 'no aplica'))]),
    { hoja: 'Meses', numericas: new Set(meses.map((_, i) => i + 2)) })
  async function leer(file) {
    setError(''); setLeido(null)
    try {
      const filas = await leerPlanilla(file)
      // Los títulos traen el año («Abril 2026»): se leen por el nombre del mes.
      const limpias = [filas[0].map(t => String(t || '').replace(/\s+\d{4}$/, '')), ...filas.slice(1).map(f => f.map(v => (String(v).trim() === 'no aplica' ? '' : v)))]
      const r = leerFilasPrevios(limpias, meses, { esTituloCi, montoDeTexto, sinTildes })
      if (r.errores.length) { setError(r.errores.join(' ')); return }
      setLeido({ archivo: file.name, ...r })
    } catch (e) { setError(e.message || 'No se pudo leer el archivo') }
  }
  const leidos = leido ? Object.values(leido.porMes).reduce((n, o) => n + Object.keys(o).length, 0) : 0
  return (
    <div className="ag-subir">
      <div className="ag-subir-cab"><b>Los meses de antes de Souly · {meses.map(col).join(', ')}</b><button type="button" className="ag-cerrar" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
      <ol className="ag-subir-pasos">
        <li>Baje la plantilla: trae a las {personas.length} personas que entran, con su carnet. <button type="button" className="bc-link" onClick={plantilla}><Download size={13} /> Plantilla en Excel</button></li>
        <li>Llene {que} de cada mes, como se pagó. Deje vacío el mes en que la persona todavía no trabajaba.</li>
        <li>Súbala. <button type="button" className="pl-btn-cancel bc-chico" onClick={() => input.current?.click()}><Upload size={13} /> Elegir el archivo</button>
          <input ref={input} type="file" accept=".xlsx,.csv" hidden onChange={e => e.target.files[0] && leer(e.target.files[0])} /></li>
      </ol>
      {error && <p className="ag-bloqueo"><AlertTriangle size={14} /> {error}</p>}
      {leido && (
        <div className="ag-subir-res">
          <p><b>{leido.archivo}</b>: {meses.map(per => `${Object.keys(leido.porMes[per] || {}).length} de ${nombreDeMes(per)}`).join(' · ')}.</p>
          {leido.malas.length > 0 && <p className="ag-bloqueo"><AlertTriangle size={14} /> {leido.malas.length} {leido.malas.length === 1 ? 'celda no se pudo leer' : 'celdas no se pudieron leer'}: {leido.malas.slice(0, 3).map(m => `línea ${m.linea} (${m.motivo})`).join('; ')}</p>}
          <div className="rc-cfg-acc">
            <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="pl-btn-save" disabled={!leidos} onClick={() => onGuardar(leido.porMes, leido.archivo)}><Check size={14} /> Guardar los montos</button>
          </div>
        </div>
      )}
    </div>
  )
}


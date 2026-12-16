import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Check, ClipboardCheck, Download, Eye, FileText, History, Landmark, MoreHorizontal, Percent, Plus, Receipt, RefreshCw, RotateCcw, Send, Undo2, Upload, UserCheck, Users, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import { Mes, fechaTxt, nombreDeMes } from '../../data/remuneracion/prima'
import {
  COLUMNAS_FIJAS_RETRO, QUIEN_ENTRA, calcularRetroactivo, cambiosRetro, congelarRetro, conFoto, datosBoletaRetro, datosIniciales, descargarCaja, descargarConvenio,
  descargarGestoraMes, fotoRetro, haberParaFicha, haberesParaLaFicha, leerHaberFicha, mesesDebidos, mesesDePagoRetro, pctTxt, primerMesEnSouly, requisitosRetro, sumarMeses,
} from '../../data/remuneracion/retroactivo'
import { smnVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import { ahora, diaLocal, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'
import { avisoPara, enLetras, estadoBoleta, imprimirBoletas, normalizarConfig } from '../../data/remuneracion/boletas'
import { SIN_FILTROS, filtrar, hayFiltros, indiceNodos, textoDeFiltros } from '../../data/remuneracion/ubicacion'
import {
  useBoletasRetro, useCadena, useCajasSalud, useConfigBoleta, useConfigRetro, useParametrosGuardados, usePeriodos, useRetroPrevios, useRetroactivos, useSucursalesGestora, useSucursalesMinisterio,
  useRetiros,
} from './useRemuneracion'
import FiltrosPlanilla from './FiltrosPlanilla'
import DescargaInterna from './DescargaInterna'
import Bitacora from './Bitacora'
import { ElegirPublicacion } from './reabrirPlanilla'
import { BoletaDoc, fechaHoraCorta } from './boletasComunes'
import { VentanaConfirmar } from './confirmar'
import { ChipEstado } from './Planillas'
import { PersonaPr, PiePr, POR_PAGINA, SalidaPr, SubirMeses } from './PrimaPlanilla'
import { conRetiros } from '../../data/remuneracion/retiros'
import './remuneracion.css'

/* UNA PLANILLA DE RETROACTIVO: «Pagos anuales › Retroactivo › 2027» (13/11/2026).

   CUATRO PASOS, como la prima:
     1 Cargar el decreto   el mínimo nuevo, el porcentaje del haber, desde qué mes rige, desde qué
                           planilla ya se paga con el haber nuevo y la fecha límite (D1); quién entra
                           (D2); el mes de pago, cuyo RC-IVA recibe el neto de quien sigue
                           trabajando; y el haber de los meses de antes de Souly, por Excel.
     2 Quién entra         los que entran y los que no, con el porqué y si reciben el incremento;
                           quien ya recibió uno mayor desde un mes se marca aquí (S14, 14/11).
     3 Revisar y aprobar   la hoja, con el cálculo de cada persona mes por mes; la misma cadena que
                           sueldos. Al aprobar se congela y se elige cuándo se publican las boletas.
     4 Salidas             la planilla interna, la Gestora una por mes, la Caja (todo junto o por
                           mes), la lista del convenio salarial, las boletas, el RC-IVA del mes de
                           pago, el haber nuevo a las fichas, «presentada en la OVT» y reabrir. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const FORMATO = { xlsx: 'Excel', pdf: 'PDF', csv: 'separado por comas' }
const personas = n => `${n.toLocaleString('es-ES')} ${n === 1 ? 'persona' : 'personas'}`
const igualDatos = (a, b) => ['smnNuevo', 'pct', 'rigeDesde', 'pagaDesde', 'fechaLimite', 'quienEntra', 'mesPago'].every(k => String(a?.[k] ?? '') === String(b?.[k] ?? ''))

export default function RetroactivoPlanillaRuta() {
  const { gestion } = useParams()
  return <RetroactivoPlanilla key={gestion} gestion={gestion} />
}

function RetroactivoPlanilla({ gestion }) {
  const [params, setParams] = useSearchParams()
  const { colaboradores: fichas, setColaboradores, nodos, empresa } = useOnboardingData()
  const [retiros] = useRetiros()
  const colaboradores = useMemo(() => conRetiros(fichas, retiros), [fichas, retiros])
  const { currentUser, users } = useUser()
  const [periodos] = usePeriodos()
  const [retros, setRetros] = useRetroactivos()
  const [previos, setPrevios] = useRetroPrevios()
  const [cfgHoy] = useConfigRetro()
  const guardados = useParametrosGuardados()
  const [cadenaVigente] = useCadena()
  const [configBoleta] = useConfigBoleta()
  const [boletas, setBoletas] = useBoletasRetro()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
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
  const [aFicha, setAFicha] = useState(null) // 'aplicar' | 'deshacer'
  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const info = retros[gestion]
  const datosGuardados = info?.datos || null
  /* Lo que se va cargando del decreto se guarda en esta pestaña hasta generar: si hay que ir a
     Planillas a abrir el mes de pago, al volver sigue ahí. */
  const llaveBorrador = `retro_decreto_${gestion}`
  const [form, setForm] = useState(() => {
    if (datosGuardados) return datosGuardados
    try { const b = JSON.parse(sessionStorage.getItem(llaveBorrador) || 'null'); if (b) return { ...datosIniciales(gestion), ...b } } catch { /* sin almacenamiento */ }
    return datosIniciales(gestion)
  })
  useEffect(() => {
    if (datosGuardados) { try { sessionStorage.removeItem(llaveBorrador) } catch { /* nada */ } return }
    try { sessionStorage.setItem(llaveBorrador, JSON.stringify(form)) } catch { /* sin almacenamiento */ }
  }, [form, datosGuardados, llaveBorrador])
  // Lo que se marca en la planilla, persona por persona (S14): desde qué mes ya recibió un incremento
  // mayor, y a qué retirado no se le retiene el 13 % porque presentó el Formulario 110.
  const yaSubio = info?.yaSubio || {}
  const sinRetencion = info?.sinRetencion || {}
  const entradas = { guardados, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, yaSubio, sinRetencion }
  const foto = info?.foto
  const cfgUsar = foto?.cfg || cfgHoy
  const gente = useMemo(() => conFoto(colaboradores, foto), [colaboradores, foto])
  const calc = useMemo(() => calcularRetroactivo(gestion, { periodos, colaboradores: gente, config: cfgUsar, previos: foto?.previos || previos, datos: datosGuardados || form, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, gente, cfgUsar, foto, previos, datosGuardados, form, guardados, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, yaSubio, sinRetencion])
  const vivo = useMemo(() => calcularRetroactivo(gestion, { periodos, colaboradores, config: cfgHoy, previos, datos: datosGuardados || form, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, colaboradores, cfgHoy, previos, datosGuardados, form, guardados, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, yaSubio, sinRetencion])
  // El paso 1 muestra lo que saldría con lo que se está cargando, antes de guardarlo.
  const previa = useMemo(() => calcularRetroactivo(gestion, { periodos, colaboradores: gente, config: cfgUsar, previos: foto?.previos || previos, datos: form, ...entradas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gestion, periodos, gente, cfgUsar, foto, previos, form, guardados, nodos, sucursalesMinisterio, sucursalesGestora, cajasSalud, yaSubio, sinRetencion])
  const aprobada = info?.estado === 'aprobada' && info.congelada
  const datos = aprobada ? info.congelada : calc
  const cambios = useMemo(() => (info?.estado === 'borrador' ? cambiosRetro(calc, vivo) : []), [info, calc, vivo])

  const titulo = `Retroactivo ${gestion}`
  const editable = !info || info.estado === 'borrador'
  const { filas, fuera, suma } = datos
  const paso = !info ? 1 : Math.min(4, Math.max(1, Number(params.get('paso')) || (aprobada ? 4 : 3)))
  const irA = n => { setParams({ paso: String(n) }); document.querySelector('main')?.scrollTo({ top: 0 }) }
  const registrar = (que, extra = {}, detalle, quien = currentUser) => setRetros(prev => ({
    ...prev,
    [gestion]: { ...prev[gestion], ...extra, bitacora: [{ cuando: ahora(), quien: quien.name, que, ...(detalle?.length ? { detalle } : {}) }, ...(prev[gestion]?.bitacora || [])] },
  }))
  const cuentaDe = u => (u && u.name && u.id != null ? u : currentUser)
  /* QUIEN YA RECIBIÓ UN INCREMENTO MAYOR DESDE UN MES (Fabiola, 14/11, S14): desde ese mes no se le
     sube el haber. Y A QUÉ RETIRADO NO SE LE RETIENE EL 13 % (presentó el Formulario 110). Los dos,
     en borrador y con su línea en la bitácora. */
  const marcarYaSubio = (r, per) => {
    const lista = { ...yaSubio }
    if (per) lista[r.persona.id] = per; else delete lista[r.persona.id]
    registrar(per ? `Marcó que ${r.persona.name} ya recibió un incremento mayor desde ${nombreDeMes(per)}` : `Quitó la marca de incremento mayor de ${r.persona.name}`, { yaSubio: lista },
      [per ? 'Desde ese mes no se le sube el haber: cobra la diferencia del bono de antigüedad' : 'Recibe el incremento en todos los meses'])
  }
  const cambiarRetencion = r => {
    const nuevo = !sinRetencion[r.persona.id]
    const lista = { ...sinRetencion }
    if (nuevo) lista[r.persona.id] = true; else delete lista[r.persona.id]
    registrar(nuevo ? `No le retiene el 13 % a ${r.persona.name}` : `Vuelve a retenerle el 13 % a ${r.persona.name}`, { sinRetencion: lista },
      [nuevo ? 'Presentó el Formulario 110: contabilidad declara su crédito fiscal aparte' : 'Se le retiene el 13 % directo'])
  }
  const recalcular = () => {
    const lineas = cambios.map(l => `${l.nombre}: ${l.texto}`)
    registrar(lineas.length ? `Recalculó el retroactivo: ${lineas.length === 1 ? 'un cambio' : `${lineas.length} cambios`}` : 'Recalculó el retroactivo: sin cambios',
      { foto: fotoRetro({ cfg: cfgHoy, previos, colaboradores }) }, lineas)
  }

  /* ── PASO 1 · CARGAR EL DECRETO ── */
  const meses = mesesDebidos(form)
  const req = requisitosRetro(form, periodos)
  const opcionesPago = mesesDePagoRetro(periodos, meses)
  const primero = primerMesEnSouly(periodos)
  const smnParametros = form.pagaDesde ? smnVigenteEn(guardados.smn, `${form.pagaDesde}-01`)?.valor : null
  const bloqueoGenerar = !req.puede ? req.bloqueo
    : !opcionesPago.length && !form.mesPago ? 'No hay ninguna planilla de sueldos abierta después de los meses que se deben: genere en Planillas el mes en que se paga'
    : !form.mesPago ? 'Elija el mes en que se paga'
    : !previa.filas.length ? 'Nadie entra al retroactivo' : ''
  const textoDatos = d => [`Mínimo nuevo Bs ${bs(Number(d.smnNuevo) || 0)} · ${pctTxt(Number(d.pct) || 0)} al haber`, `Se deben ${mesesDebidos(d).map(p => nombreDeMes(p)).join(', ')}`,
    `Entran: ${QUIEN_ENTRA[d.quienEntra]?.t.toLowerCase()}`, `Se paga en ${d.mesPago ? nombreMes(d.mesPago) : '—'}${d.fechaLimite ? ` · hasta el ${fechaTxt(d.fechaLimite)}` : ''}`]
  const cambiosForm = info && !igualDatos(form, info.datos) ? textoDatos(form) : []
  function generar() {
    if (bloqueoGenerar) return
    setRetros(prev => ({
      ...prev,
      [gestion]: {
        estado: 'borrador', generada: ahora(), por: currentUser.name, datos: form,
        foto: fotoRetro({ cfg: cfgHoy, previos, colaboradores }),
        bitacora: [{ cuando: ahora(), quien: currentUser.name, que: 'Generó el retroactivo', detalle: [...textoDatos(form), `${personas(previa.filas.length)} · retroactivo Bs ${bs(previa.suma.retro)}`] }],
      },
    }))
    irA(2)
  }
  function guardarForm() {
    if (!cambiosForm.length || bloqueoGenerar) return
    registrar('Cambió lo cargado del decreto', { datos: form }, cambiosForm)
  }

  /* SOLO PARA EL PROTOTIPO: Fernando, que se fue en marzo, antes del decreto (Fabiola: «no va en el
     finiquito, va en tu planilla retroactiva»). */
  function demoFernando() {
    const molde = colaboradores.find(c => c.id === 75) || colaboradores.find(c => c.ficha?.['1.11'])
    if (!molde) return
    const g = gestion
    setColaboradores(prev => [...prev.filter(c => c.id !== 80), {
      ...molde, id: 80, name: 'Fernando Quispe Mamani', email: 'fernando.quispe@farmavida.com.bo', cargo: 'Vendedor', initials: 'FQ', foto: 'm/52', color: '#0891b2',
      ingreso: '15 Ene 2020', salida: `31 Mar ${g}`, motivoSalida: 'Retiro voluntario del trabajador', status: 'desvinculado', demoRetro: true,
      ficha: { ...molde.ficha, '1.1': 'Fernando', '1.4': 'Quispe', '1.5': 'Mamani', '1.11': '6120455', '3.11': 'Vendedor', '3.12': 'Administrativo', '3.25': '2020-01-15', '3.65': '4500', '3.73': 'si', '3.43': 'si', '3.45': '6120-455' },
    }])
  }
  const hayFernando = colaboradores.some(c => c.demoRetro)
  /* LOS MESES DE ANTES DE SOULY que hacen falta: el haber básico de cada mes, por Excel. */
  const mesesFaltan = [...new Set(previa.filas.flatMap(r => r.meses.filter(m => (m.origen === 'falta' || m.origen === 'previo') && (!primero || m.per < primero)).map(m => m.per)))].sort()
  const conFaltaPrevia = previa.filas.filter(r => r.falta && !r.noFigura?.length)
  function llenarDemo() {
    const out = { ...previos }
    for (const per of mesesFaltan) {
      const filasMes = { ...(out[per]?.filas || {}) }
      for (const r of previa.filas) if (r.meses.some(m => m.per === per && m.origen === 'falta')) filasMes[String(r.f['1.11']).trim()] = Number(String(r.f['3.65'] || '').replace(/\./g, '').replace(',', '.')) || 0
      out[per] = { ...(out[per] || {}), filas: filasMes, subido: ahora(), por: currentUser.name, archivo: 'Demo: el haber de la ficha', demo: true }
    }
    setPrevios(out)
  }

  /* LA CADENA, como sueldos, el aguinaldo y la prima. */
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
  const mesPago = info?.datos?.mesPago
  const mesPagoCerrado = mesPago && periodos[mesPago]?.estado === 'aprobada'
  const reqGuardado = info ? requisitosRetro(info.datos, periodos) : req
  const bloqueoEnviar = !reqGuardado.puede ? reqGuardado.bloqueo
    : noFiguran.length ? (noFiguran.length === 1 ? `${noFiguran[0].persona.name} no figura en la planilla aprobada de ${noFiguran[0].noFigura.map(nombreDeMes).join(' y ')} aunque ya trabajaba: reabra esa planilla y agréguelo, o corrija su fecha de ingreso` : `${noFiguran.length} personas no figuran en una planilla aprobada aunque ya trabajaban: reabra esas planillas y agréguelas, o corrija su fecha de ingreso`)
    : conFalta.length ? `A ${conFalta.length === 1 ? 'una persona le falta' : `${conFalta.length} personas les falta`} el haber de un mes`
    : !mesPago || !periodos[mesPago] ? 'Elija el mes de pago en «Cargar el decreto»'
    : mesPagoCerrado && suma.tributaria ? `La planilla de sueldos de ${nombreMes(mesPago)} ya se aprobó: elija otro mes de pago`
    : ''

  const enviar = u => {
    const quien = cuentaDe(u)
    if (bloqueoEnviar) return
    if (cambios.length) recalcular()
    registrar('Envió el retroactivo a aprobación', { estado: 'revision', cadena: cadenaVigente, envioId: quien.id, envioPor: quien.name, pasoActual: 0, aprobaciones: [] },
      [`Cadena: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`], quien)
  }
  const devolver = () => {
    const comentario = (devolviendo || '').trim()
    if (!comentario || !puedeDevolver) return
    registrar('Devolvió el retroactivo al borrador', { estado: 'borrador', pasoActual: 0, aprobaciones: [] }, [`Comentario: ${comentario}`])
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
    const etiqueta = cadena.pasos.length > 1 ? `Aprobó el paso ${pasoActual + 1} · ${cadena.pasos[pasoActual].nombre}` : 'Aprobó el retroactivo'
    if (pasoActual < cadena.pasos.length - 1) { registrar(etiqueta, { pasoActual: pasoActual + 1, aprobaciones }, notaDemo, quien); return }
    if (!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada)) return
    const cuando = ahora()
    const { nombre, razonSocial, nit, direccionLegal, logo } = empresa || {}
    const aviso = normalizarConfig(configBoleta).aviso
    const meta = publicacion.modo === 'ahora' ? { modo: 'aprobar', publicada: cuando, por: quien.name, aviso }
      : publicacion.modo === 'fecha' ? { modo: 'fecha', programada: publicacion.programada, aviso } : { modo: 'mano', aviso }
    registrar(`${etiqueta}: quedó aprobado y congelado`, {
      estado: 'aprobada', aprobada: cuando, aprobadaPor: quien.name, aprobaciones, foto: undefined,
      congelada: congelarRetro(calc, { empresa: { nombre, razonSocial, nit, direccionLegal, logo } }),
    }, [...(notaDemo || []), `Boletas: ${publicacion.modo === 'ahora' ? 'se publican ahora' : publicacion.modo === 'fecha' ? `se publican el ${fechaHoraCorta(publicacion.programada)}` : 'quedan para publicar a mano'}`,
      ...(calc.suma.tributaria ? [`El neto de ${personas(calc.suma.tributaria)} pasa al RC-IVA de ${nombreMes(mesPago)} como otros ingresos`] : [])], quien)
    setBoletas(prev => ({ ...prev, [gestion]: { meta, personas: prev[gestion]?.personas || {} } }))
    setConfirmarAp(null); setPublicacion(null)
    irA(4)
  }

  /* EL HABER NUEVO A LAS FICHAS: el único pago anual que escribe en la ficha. Pide confirmar con el
     efecto, queda en el historial del retroactivo y en el de cada persona, y se puede deshacer. */
  const paraFicha = useMemo(() => (aprobada ? haberesParaLaFicha(filas, colaboradores) : { van: [], quedan: [] }), [aprobada, filas, colaboradores])
  function aplicarFichas() {
    const cuando = ahora()
    const desde = `${info.datos.pagaDesde}-01`
    const mapa = new Map(paraFicha.van.map(x => [x.r.persona.id, x]))
    setColaboradores(prev => prev.map(c => {
      const x = mapa.get(c.id)
      if (!x) return c
      return { ...c, ficha: { ...c.ficha, '3.65': haberParaFicha(x.despues) }, historialHaber: [{ desde, antes: x.antes, despues: x.despues, origen: titulo, cuando, por: currentUser.name }, ...(c.historialHaber || [])] }
    }))
    registrar(`Escribió el haber nuevo en ${paraFicha.van.length === 1 ? 'una ficha' : `${paraFicha.van.length} fichas`}`, {
      fichas: { cuando, por: currentUser.name, desde, personas: Object.fromEntries(paraFicha.van.map(x => [x.r.persona.id, { antes: x.antes, despues: x.despues }])) },
    }, [`Rige desde el ${fechaTxt(desde)}`, ...(paraFicha.quedan.length ? [`No se tocaron ${personas(paraFicha.quedan.length)}: ${paraFicha.quedan.slice(0, 5).map(x => `${x.r.persona.name} (${x.porque})`).join('; ')}`] : [])])
    setAFicha(null)
  }
  /* Al deshacer, solo vuelven las fichas que siguen con el haber que escribió el retroactivo: si
     alguien lo cambió después, esa ficha no se toca (y la confirmación la nombra). */
  const paraDeshacer = (() => {
    const reg = info?.fichas?.personas || {}
    const vuelven = []
    const cambiadas = []
    for (const [id, x] of Object.entries(reg)) {
      const c = colaboradores.find(k => String(k.id) === String(id))
      if (!c) continue
      const hoy = leerHaberFicha(c.ficha?.['3.65'])
      if (hoy === Number(x.despues)) vuelven.push(c.id); else cambiadas.push({ nombre: c.name, hoy })
    }
    return { vuelven, cambiadas }
  })()
  function deshacerFichas() {
    const reg = info.fichas?.personas || {}
    const vuelven = new Set(paraDeshacer.vuelven)
    setColaboradores(prev => prev.map(c => {
      const x = reg[c.id]
      if (!x || !vuelven.has(c.id) || leerHaberFicha(c.ficha?.['3.65']) !== Number(x.despues)) return c
      return { ...c, ficha: { ...c.ficha, '3.65': haberParaFicha(x.antes) }, historialHaber: (c.historialHaber || []).filter(h => h.origen !== titulo) }
    }))
    const n = vuelven.size
    const det = [`Vuelven al haber de antes: ${n === 1 ? 'una ficha' : `${n} fichas`}`]
    if (paraDeshacer.cambiadas.length) det.push(`No se tocan, porque su haber cambió después: ${paraDeshacer.cambiadas.map(x => x.nombre).join(', ')}`)
    registrar('Deshizo el haber nuevo en las fichas', { fichas: undefined }, det)
    setAFicha(null)
    return n
  }

  /* REABRIR, mientras no se haya presentado, no se haya escrito el haber en las fichas y la planilla
     de sueldos del mes de pago no esté aprobada con este retroactivo en su RC-IVA. */
  const [presentando, setPresentando] = useState(null)
  const bloqueoReabrir = !aprobada ? '' : info.presentada ? 'Ya se presentó en la OVT'
    : info.fichas ? 'Ya se escribió el haber nuevo en las fichas: primero deshágalo'
    : mesPagoCerrado && suma.tributaria ? `La planilla de sueldos de ${nombreMes(mesPago)} ya se aprobó con este retroactivo en su RC-IVA` : ''
  function reabrir() {
    const motivo = (reabriendo || '').trim()
    if (!motivo || bloqueoReabrir) return
    registrar('Reabrió el retroactivo', { estado: 'borrador', congelada: undefined, aprobada: undefined, aprobadaPor: undefined, pasoActual: 0, aprobaciones: [], foto: fotoRetro({ cfg: cfgHoy, previos, colaboradores }) },
      [`Motivo: ${motivo}`, 'Las boletas se retiran hasta que se apruebe de nuevo'])
    setBoletas(prev => { const n = { ...prev }; delete n[gestion]; return n })
    setReabriendo(null)
    setForm(f => ({ ...f, ...info.datos }))
    irA(1)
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
  const subt = n => `${titulo} · ${nombreSeg ? nombreSeg + ' · ' : ''}${personas(n)}`
  const obsTotal = filas.reduce((s, r) => s + r.obs.length, 0)
  const mesesDatos = datos.meses || []
  const alcance = filtrado ? `Solo lo filtrado: ${nombreSeg} · ${filasVistas.length} de ${personas(filas.length)}` : `Toda la empresa · ${personas(filas.length)}`

  /* LAS BOLETAS: registro propio del retroactivo. */
  const reg = boletas[gestion]
  const estB = r => estadoBoleta(reg, r.persona.id, r)
  const publicadas = aprobada ? filas.filter(r => estB(r).publicada).length : 0
  const publicar = lista => {
    const cuando = ahora()
    setBoletas(prev => {
      const p = prev[gestion] || { meta: { modo: 'mano', aviso: normalizarConfig(configBoleta).aviso }, personas: {} }
      const ps = { ...p.personas }
      for (const r of lista) if (!estB(r).publicada) ps[r.persona.id] = { ...(ps[r.persona.id] || {}), publicada: cuando, por: currentUser.name, aviso: p.meta.aviso ? avisoPara(r, cuando) : null }
      return { ...prev, [gestion]: { ...p, personas: ps } }
    })
    registrar(`Publicó ${lista.length === 1 ? 'una boleta' : `${lista.length} boletas`} del retroactivo`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa'])
  }
  const datosDe = r => datosBoletaRetro(r, { gestion, empresa: datos.empresa || empresa || {}, enLetras, mesPago, meses: mesesDatos })
  const imprimir = lista => imprimirBoletas(lista.map(datosDe), configBoleta, { titulo: `Boletas del ${titulo.toLowerCase()}`, aprobada: info.aprobada })

  const PASOS = [{ t: 'Cargar el decreto' }, { t: 'Quién entra', n: info ? filas.length : null }, { t: 'Revisar y aprobar' }, { t: 'Salidas' }]
  const hechos = !info ? 0 : info.estado === 'aprobada' ? 3 : 1
  const resumenDecreto = d => `Mínimo ${bs(Number(d.smnNuevo) || 0)} · ${pctTxt(Number(d.pct) || 0)} al haber · ${mesesDebidos(d).length} ${mesesDebidos(d).length === 1 ? 'mes' : 'meses'}`
  const lineaEstado = !info ? 'Se carga lo del decreto y Souly calcula la diferencia de cada mes'
    : info.estado === 'borrador' ? `Calculado el ${fechaHora(foto?.tomada || info.generada)} · al enviarlo pasa por ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`
    : info.estado === 'revision' ? `${cadena.pasos.length > 1 ? `Paso ${pasoActual + 1} de ${cadena.pasos.length} · ` : ''}le toca a ${cadena.pasos[pasoActual]?.personas ? cadena.pasos[pasoActual].personas.map(nombreCuenta).join(' o ') : 'cualquiera'}`
    : `Aprobado el ${fechaHora(info.aprobada)} por ${info.aprobadaPor}${info.presentada ? ` · presentado en la OVT el ${fechaHora(info.presentada)}` : ''}`

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/retroactivo">Pagos anuales › Retroactivo</Link> › {gestion}</div>
      <div className="mc-cab">
        <div className="mc-tit">
          <h1 className="pl-title" style={{ margin: 0 }}>{titulo}</h1>
          {info ? <ChipEstado estado={info.estado} /> : <span className="rm-chip gris">Sin generar</span>}
          <small>{info ? `${resumenDecreto(info.datos)} · ` : ''}{lineaEstado}</small>
        </div>
        {info && (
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

      {info && (<>
        {(pasoSoloMio || (info.estado === 'revision' && !permiso.puede)) && (
          <div className="mc-porque">
            {pasoSoloMio ? `Si lo envía usted, nadie va a poder aprobar el paso «${pasoSoloMio.nombre}»: le toca solo a usted, y quien envía no aprueba.` : permiso.motivo}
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
            <span><strong>Cambiaron datos desde que se calculó:</strong> {cambios.slice(0, 3).map(l => `${l.nombre} (${l.texto})`).join('; ')}{cambios.length > 3 ? ` y ${cambios.length - 3} más` : ''}. «Recalcular» los toma y lo anota en el historial; al enviar se recalcula solo.</span>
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
          <div><span>Retroactivo</span><b>{bs(suma.retro)}</b></div>
          <div><span>Líquido pagable</span><b className="verde">{bs(suma.liquido)}</b></div>
          <div className="obs"><span>Para revisar</span>{obsTotal ? <><b style={{ fontSize: 15 }}>{obsTotal} {obsTotal === 1 ? 'observación' : 'observaciones'}</b><small>en la hoja, con ⚠</small></> : <><b className="verde" style={{ fontSize: 15 }}>Sin observaciones</b><small>{personas(filas.length)}</small></>}</div>
        </div>
      </>)}

      <nav className="mc-pasos" role="tablist" aria-label="Pasos del retroactivo">
        {PASOS.map((x, i) => (
          <button key={x.t} role="tab" aria-selected={paso === i + 1} disabled={!info && i > 0} className={`${i < hechos ? 'hecho' : ''}${paso === i + 1 ? ' on' : ''}`} onClick={() => info && irA(i + 1)}>
            <i>{i < hechos ? <Check size={12} /> : i + 1}</i>{x.t}{x.n != null && <small>{x.n.toLocaleString('es-ES')}</small>}
          </button>
        ))}
      </nav>

      {/* ══ 1 · CARGAR EL DECRETO ══ */}
      {paso === 1 && (
        <section className="cfg-card pr-gen">
          <p className="pr-gen-intro">Del decreto se cargan solo los montos y las fechas que mueven el cálculo. El número y la fecha del decreto no hacen falta.</p>
          <div className="pr-campo">
            <span><b>Salario mínimo nuevo</b><small>El del decreto. Sube el mínimo y, con él, el bono de antigüedad de todos.</small></span>
            <input type="number" min="0" step="0.01" inputMode="decimal" disabled={!editable} value={form.smnNuevo} placeholder="0,00" onChange={e => setForm(f => ({ ...f, smnNuevo: e.target.value }))} />
            {form.smnNuevo !== '' && !(Number(form.smnNuevo) > 0) && <p className="re-aviso error"><AlertTriangle size={14} /> Tiene que ser mayor a cero.</p>}
            {Number(form.smnNuevo) > 0 && smnParametros != null && Number(form.smnNuevo) !== smnParametros && form.pagaDesde && (
              <p className="re-aviso"><AlertTriangle size={14} /> En Parámetros, el mínimo desde {nombreMes(form.pagaDesde)} es {bs(smnParametros)}. <Link to="/remuneracion/parametros">Cárguelo en Parámetros</Link> para que las planillas de sueldos desde ese mes usen el nuevo.</p>
            )}
          </div>
          <div className="pr-campo">
            <span><b>Incremento al haber básico</b><small>El porcentaje del decreto. Quien queda debajo del mínimo nuevo sube al mínimo.</small></span>
            <span className="re-pct"><input type="number" min="0" step="0.01" inputMode="decimal" disabled={!editable} value={form.pct} placeholder="0" onChange={e => setForm(f => ({ ...f, pct: e.target.value }))} /> %</span>
            {form.pct !== '' && Number(form.pct) < 0 && <p className="re-aviso error"><AlertTriangle size={14} /> No puede ser negativo.</p>}
            {Number(form.pct) > 30 && <p className="re-aviso"><AlertTriangle size={14} /> Revise el porcentaje: {pctTxt(Number(form.pct))} es mucho más de lo que suele subir un decreto.</p>}
          </div>
          <div className="pr-campo">
            <span><b>Rige desde</b><small>El mes desde el que vale el incremento. Casi siempre, enero.</small></span>
            <input type="month" disabled={!editable} value={form.rigeDesde} onChange={e => setForm(f => ({ ...f, rigeDesde: e.target.value }))} />
          </div>
          <div className="pr-campo">
            <span><b>Se paga con el haber nuevo desde</b><small>La primera planilla de sueldos que ya sale con el haber nuevo. Los meses de antes son los que se deben.</small></span>
            <span className="pr-campo-der">
              <input type="month" disabled={!editable} value={form.pagaDesde} onChange={e => setForm(f => ({ ...f, pagaDesde: e.target.value }))} />
              {form.rigeDesde && form.pagaDesde && !meses.length && <small className="re-error">Tiene que ser después de «rige desde».</small>}
              {meses.length > 0 && <small>Se deben {meses.length} {meses.length === 1 ? 'mes' : 'meses'}: {meses.map(p => nombreDeMes(p)).join(', ')}</small>}
            </span>
          </div>
          <div className="pr-campo">
            <span><b>Fecha límite de pago</b><small>Opcional. La fija cada decreto.</small></span>
            <input type="date" disabled={!editable} value={form.fechaLimite || ''} onChange={e => setForm(f => ({ ...f, fechaLimite: e.target.value }))} />
          </div>
          <div className="pr-ret">
            <div className="pr-ret-cab"><span><b>Quién entra</b><small>Depende de la reglamentación de cada año.</small></span></div>
            <div className="re-opciones">
              {Object.entries(QUIEN_ENTRA).map(([k, o]) => (
                <label key={k} className={`rp-pub-op${form.quienEntra === k ? ' on' : ''}`}>
                  <input type="radio" name="re-quien" disabled={!editable} checked={form.quienEntra === k} onChange={() => setForm(f => ({ ...f, quienEntra: k }))} />
                  <span><b>{o.t}{o.fabrica ? ' · de fábrica' : ''}</b><small>{o.d}</small></span>
                </label>
              ))}
            </div>
          </div>
          <div className="pr-campo">
            <span><b>Mes en que se paga</b><small>Solo los meses con la planilla de sueldos abierta. El neto de quien sigue trabajando entra en el RC-IVA de ese mes.</small></span>
            {opcionesPago.length || form.mesPago ? (
              <select disabled={!editable} value={form.mesPago || ''} onChange={e => setForm(f => ({ ...f, mesPago: e.target.value }))}>
                <option value="">Elegir…</option>
                {[...new Set([...(form.mesPago ? [form.mesPago] : []), ...opcionesPago])].sort().map(per => <option key={per} value={per}>{nombreMes(per).replace(/^./, c => c.toUpperCase())} · {periodos[per]?.estado === 'aprobada' ? 'aprobada' : periodos[per]?.estado === 'revision' ? 'en aprobación' : 'borrador'}</option>)}
              </select>
            ) : <span className="pr-sin"><AlertTriangle size={14} /> No hay ninguna planilla de sueldos abierta después de {meses.length ? nombreMes(meses[meses.length - 1]) : 'los meses que se deben'}. <Link to="/remuneracion/planilla">Ir a Planillas</Link></span>}
          </div>
          <div className="pr-ret">
            <div className="pr-ret-cab">
              <span><b>Quién no recibe el incremento del haber</b><small>{Object.keys(cfgUsar.sinIncremento || {}).length ? `${personas(Object.keys(cfgUsar.sinIncremento).length)}: cobran solo la diferencia del bono de antigüedad.` : 'Todos lo reciben.'} Se marca en la Configuración y Souly lo recuerda.</small></span>
              <Link className="pl-btn-cancel bc-chico" to="/remuneracion/retroactivo/configuracion"><UserCheck size={13} /> Configuración</Link>
            </div>
            {!hayFernando && editable && <button type="button" className="rm-demo" style={{ marginLeft: 0, marginTop: 8 }} onClick={demoFernando} title="Solo en el prototipo">Demo · agregar a Fernando, que se retiró el 31/03/{gestion}</button>}
          </div>

          {mesesFaltan.length > 0 && (
            <div className="pr-previos">
              <span><b>Los meses de antes de Souly</b><small>{mesesFaltan.map(per => `${nombreDeMes(per)}${per.slice(0, 4) !== gestion ? ` de ${per.slice(0, 4)}` : ''}`).join(', ')}: el haber básico de cada persona.{conFaltaPrevia.length ? ` A ${conFaltaPrevia.length === 1 ? 'una le falta' : `${conFaltaPrevia.length} les falta`} algún mes.` : ' Ya están todos.'}</small></span>
              <span className="pr-previos-acc">
                {editable && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setSubiendo(true)}><Upload size={13} /> {conFaltaPrevia.length ? 'Subir Excel' : 'Cambiar'}</button>}
                {editable && conFaltaPrevia.length > 0 && <button type="button" className="rm-demo" onClick={llenarDemo} title="Solo en el prototipo">Demo · llenar con el haber de la ficha</button>}
              </span>
            </div>
          )}
          {subiendo && <SubirMeses titulo={titulo} que="el haber básico" meses={mesesFaltan} personas={previa.filas.map(r => ({ ...r, meses: r.meses.filter(m => m.origen === 'falta' || m.origen === 'previo') }))} previos={previos} onCerrar={() => setSubiendo(false)}
            onGuardar={(porMes, archivo) => {
              setPrevios(prev => ({ ...prev, ...Object.fromEntries(Object.entries(porMes).map(([per, f]) => [per, { ...(prev[per] || {}), filas: { ...(prev[per]?.filas || {}), ...f }, subido: ahora(), por: currentUser.name, archivo }])) }))
              setSubiendo(false)
            }} />}

          <div className="pr-cuenta">
            <div><span>Entran</span><b>{previa.filas.length.toLocaleString('es-ES')}</b><small>{previa.fuera.length ? `${previa.fuera.length} no entran` : 'nadie queda fuera'}</small>
              {previa.suma.faltan > 0 && <small className="re-falta-cnt">A {previa.suma.faltan.toLocaleString('es-ES')} les falta algún mes: cuentan 0 hasta completarlo</small>}</div>
            <div><span>{previa.suma.faltan > 0 ? 'El retroactivo, hasta ahora' : 'El retroactivo de todos'}</span><b>{bs(previa.suma.retro)}</b><small>haber {bs(previa.suma.difHaber)} · bono de antigüedad {bs(previa.suma.difBono)}</small></div>
            <div className="fuerte"><span>Líquido pagable</span><b>{bs(previa.suma.liquido)}</b><small>Gestora {bs(previa.suma.gestora)} · Solidario {bs(previa.suma.solidario)}</small></div>
          </div>
          {req.bloqueo && <p className="ag-bloqueo"><AlertTriangle size={14} /> {req.bloqueo}.</p>}

          <div className="rm-acciones" style={{ justifyContent: 'flex-end' }}>
            {!info ? <button className="pl-btn-save" disabled={!!bloqueoGenerar} title={bloqueoGenerar || undefined} onClick={generar}><Plus size={14} /> Generar el retroactivo</button>
              : editable ? <span style={{ display: 'flex', gap: 8 }}>
                {cambiosForm.length > 0 && <button className="pl-btn-cancel" onClick={() => setForm(f => ({ ...f, ...info.datos }))}>Deshacer</button>}
                <button className="pl-btn-save" disabled={!cambiosForm.length || !!bloqueoGenerar} title={!cambiosForm.length ? 'No hay cambios' : bloqueoGenerar || undefined} onClick={guardarForm}><Check size={14} /> Guardar los cambios</button>
                <button className="pl-btn-cancel" onClick={() => irA(2)}>Siguiente <ArrowRight size={14} /></button>
              </span>
              : <span className="pll-tenue" style={{ fontSize: 13 }}>{aprobada ? 'Aprobado: para cambiar algo, reábralo desde las salidas.' : 'En aprobación: para cambiar algo, devuélvalo al borrador.'}</span>}
          </div>
          {!info && bloqueoGenerar && <p className="ag-nota" style={{ textAlign: 'right' }}>{bloqueoGenerar}.</p>}
        </section>
      )}

      {/* ══ 2 · QUIÉN ENTRA ══ */}
      {info && paso === 2 && (() => {
        const lista = vista2 === 'entran' ? filasVistas : fueraVistos
        const pg = paginar(lista, `p2|${vista2}|${JSON.stringify(filtros)}|${busqueda}`)
        return (<>
          {barra(vista2 === 'entran' ? filas : fuera, null, (
            <div className="fp-rapidos">
              <button type="button" className={`bc-fil${vista2 === 'entran' ? ' on' : ''}`} onClick={() => setVista2('entran')}>Entran <b>{filas.length}</b></button>
              <button type="button" className={`bc-fil${vista2 === 'fuera' ? ' on' : ''}`} onClick={() => setVista2('fuera')}>No entran <b>{fuera.length}</b></button>
            </div>
          ))}
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Ingreso</th><th>Retiro</th><th>Incremento del haber</th><th>{vista2 === 'entran' ? 'Meses' : 'Por qué no entra'}</th></tr></thead>
              <tbody>
                {pg.visibles.map(r => (
                  <tr key={r.persona.id}>
                    <td><PersonaPr persona={r.persona} sub={`${r.tipo === 'obr' ? 'Obrero' : 'Administrativo'} · ${r.persona.cargo || ''}`} /></td>
                    <td>{fechaTxt(r.ingreso) || <span className="pll-tenue">—</span>}</td>
                    <td>{r.retirado ? fechaTxt(r.retiro) : <span className="pll-tenue">—</span>}</td>
                    <td>{!r.sube ? <span className="ag-rojo">No</span>
                      : vista2 === 'entran' && editable ? (
                        <select className="re-yasubio" value={r.yaSubioDesde || ''} onChange={e => marcarYaSubio(r, e.target.value)} aria-label={`Incremento del haber de ${r.persona.name}`}>
                          <option value="">Sí, todos los meses</option>
                          {datos.meses.map(per => <option key={per} value={per}>Ya recibió uno mayor desde {nombreDeMes(per)}</option>)}
                        </select>
                      ) : r.yaSubioDesde ? <span className="ag-amarillo">Hasta {nombreDeMes(sumarMeses(r.yaSubioDesde, -1))}: desde {nombreDeMes(r.yaSubioDesde)} ya recibió uno mayor</span> : 'Sí'}</td>
                    <td style={{ whiteSpace: 'normal' }}>{vista2 === 'entran'
                      ? (r.falta ? <span className="ag-rojo">{r.noFigura?.length ? `No figura en la planilla aprobada de ${r.noFigura.map(nombreDeMes).join(' y ')}` : 'Falta el haber de algún mes'}</span> : `${r.n} ${r.n === 1 ? 'mes' : 'meses'}: ${r.meses.filter(m => m.cuenta).map(m => nombreDeMes(m.per).slice(0, 3)).join(', ')}`)
                      : <span className={r.falta ? 'ag-rojo' : ''}>{r.motivoFuera}</span>}</td>
                  </tr>
                ))}
                {!pg.visibles.length && <tr><td colSpan={5} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{vista2 === 'entran' && !filas.length ? 'Nadie entra al retroactivo.' : vista2 === 'fuera' && !fuera.length ? 'Todos entran.' : 'Nadie coincide con los filtros.'}</td></tr>}
              </tbody>
            </table>
          </div>
          <PiePr pg={pg} total={lista.length} />
          <p className="ag-nota">{info.datos.quienEntra === 'diciembre' ? `Entran solo los de la planilla de diciembre de ${Number(gestion) - 1}` : 'Entran todos los que trabajaron en los meses que se deben'}, también quien ya se retiró: cobra aquí, con su fecha de retiro. Quien no recibe el incremento del haber cobra la diferencia del bono de antigüedad. Si alguien ya recibió un incremento mayor al del decreto desde cierto mes, elíjalo en su fila: desde ese mes no se le sube el haber.</p>
          {!aprobada && <div className="rm-acciones"><button className="pl-btn-save" onClick={() => irA(3)}>Siguiente: revisar y aprobar <ArrowRight size={14} /></button></div>}
        </>)
      })()}

      {/* ══ 3 · REVISAR Y APROBAR ══ */}
      {info && paso === 3 && (() => {
        const pg = paginar(filasVistas, `p3|${JSON.stringify(filtros)}|${busqueda}`)
        const tot = k => filasVistas.reduce((s, r) => s + (r[k] || 0), 0)
        return (<>
          {devolviendo !== null && (
            <section className="cfg-card" style={{ marginBottom: 14 }}>
              <label className="cfg-campo" style={{ display: 'block' }}>
                <span>¿Qué hay que corregir?</span>
                <textarea rows={2} value={devolviendo} onChange={e => setDevolviendo(e.target.value)} autoFocus placeholder="Por ejemplo: revisar el porcentaje" style={{ width: '100%', marginTop: 6 }} />
              </label>
              <p className="cfg-desc" style={{ marginTop: 8 }}>El retroactivo vuelve al borrador y, al reenviarlo, la cadena de aprobación empieza de cero.</p>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
                <button className="pl-btn-save" disabled={!devolviendo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver al borrador</button>
              </div>
            </section>
          )}
          <p className="ag-regla">Mínimo {bs(datos.smnNuevo)} · {pctTxt(datos.pct)} al haber · se deben {mesesDatos.map(p => nombreDeMes(p)).join(', ')} · se paga en {mesPago ? nombreMes(mesPago) : '—'}.</p>
          {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>Toque una fila para ver su cálculo, mes por mes</span>)}
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla ag-hoja re-hoja">
              <thead><tr><th>Colaborador</th><th className="num">Haber · antes y nuevo</th><th className="num">Meses</th><th className="num">Diferencia del haber</th><th className="num">Diferencia del bono de antigüedad</th><th className="num">Retroactivo</th><th className="num">Gestora y Solidario</th><th className="num">RC-IVA</th><th className="num">Líquido</th></tr></thead>
              <tbody>
                {pg.visibles.map(r => [
                  <tr key={r.persona.id} className={`rm-clic${abierta === r.persona.id ? ' ag-abierta' : ''}`} onClick={() => setAbierta(x => (x === r.persona.id ? null : r.persona.id))}>
                    <td><PersonaPr persona={r.persona} sub={r.retirado ? `Se retiró el ${fechaTxt(r.retiro)}` : `${r.tipo === 'obr' ? 'Obrero' : 'Administrativo'} · ${r.persona.cargo || ''}`} aviso={r.obs.length > 0 ? (r.falta ? 'rojo' : 'amarillo') : null} /></td>
                    <td className="num">{r.haberAntes != null ? <>{bs(r.haberAntes)}<div className="rm-sub">→ {bs(r.haberDespues)}</div></> : '—'}</td>
                    <td className="num">{r.falta ? <span className="ag-rojo">{r.noFigura?.length ? 'No figura' : 'Falta'}</span> : r.n}</td>
                    <td className="num">{bs(r.difHaber)}</td>
                    <td className="num">{bs(r.difBono)}</td>
                    <td className="num"><b>{bs(r.retro)}</b></td>
                    <td className="num">{r.gestora + r.solidario ? `−${bs(r.gestora + r.solidario)}` : '0,00'}{r.solidario > 0 && <div className="rm-sub">Solidario {bs(r.solidario)}</div>}</td>
                    <td className="num">{r.rcModo === 'tributaria' ? <span className="pr-trib" title={`Va como «otros ingresos» en la planilla de sueldos de ${mesPago ? nombreMes(mesPago) : 'su mes de pago'}`}>En {mesPago ? nombreDeMes(mesPago) : '—'}</span> : r.rcIva ? `−${bs(r.rcIva)}` : '0,00'}</td>
                    <td className="num pll-liquido">{r.falta ? '—' : bs(r.liquido)}</td>
                  </tr>,
                  abierta === r.persona.id && <tr key={`d${r.persona.id}`}><td colSpan={9} className="ag-det-td"><CalculoRetro r={r} datos={datos} mesPago={mesPago} onSinRetencion={editable && r.retirado ? () => cambiarRetencion(r) : null} /></td></tr>,
                ])}
                {!pg.visibles.length && <tr><td colSpan={9} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{filas.length ? 'Nadie coincide con los filtros.' : 'Nadie entra al retroactivo.'}</td></tr>}
              </tbody>
              {filas.length > 0 && <tfoot><tr><td colSpan={3}><b>Total{filtrado ? ' de lo filtrado' : ''} · {personas(filtrado ? filasVistas.length : filas.length)}</b></td>
                <td className="num"><b>{bs(tot('difHaber'))}</b></td><td className="num"><b>{bs(tot('difBono'))}</b></td><td className="num"><b>{bs(tot('retro'))}</b></td>
                <td className="num"><b>−{bs(tot('gestora') + tot('solidario'))}</b></td><td className="num"><b>{tot('rcIva') ? `−${bs(tot('rcIva'))}` : '0,00'}</b></td><td className="num pll-liquido"><b>{bs(tot('liquido'))}</b></td></tr></tfoot>}
            </table>
          </div>
          <PiePr pg={pg} total={filasVistas.length} />
          <p className="ag-nota">La Gestora y el Aporte Solidario se calculan mes por mes, sobre lo que el retroactivo suma a cada mes. A quien sigue trabajando no se le retiene RC-IVA aquí: su neto entra como «otros ingresos» en la planilla de sueldos de {mesPago ? nombreMes(mesPago) : 'su mes de pago'}. A quien se retiró se le retiene el 13 % del neto, usando antes su saldo a favor. La empresa paga además la Caja ({bs(suma.caja)}) y su aporte a la Gestora ({bs(suma.patronal)}).</p>
        </>)
      })()}

      {/* ══ 4 · SALIDAS ══ */}
      {info && paso === 4 && (<>
        <div className="est-aviso" style={{ marginBottom: 10 }}>
          <FileText size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>Cada salida se saca de <strong>lo que muestran los filtros</strong>: toda la empresa, o las regionales, sucursales, áreas o cargos que marque, combinados.</span>
        </div>
        {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>{filtrado ? `${filasVistas.length} de ${personas(filas.length)}` : `Toda la empresa · ${personas(filas.length)}`}</span>)}
        <div className="rm-sal-lista">
          <div className="rm-sal-grupo">{aprobada ? 'Para la empresa' : 'Para revisar antes de aprobar'}</div>
          <SalidaPr ico={<FileText size={17} />} titulo="La planilla del retroactivo" texto="Excel interno: las columnas de siempre y las que elija la empresa. Souly recuerda su elección."
            estado={filasVistas.length ? (aprobada ? ['aprobada', 'Lista'] : ['gris', 'Sin aprobar']) : ['gris', 'Sin personas']}
            accion={<button className="pl-btn-cancel" disabled={!filasVistas.length} onClick={() => setInterna(true)}><Download size={14} /> Elegir columnas y descargar</button>} />
          <div className="rm-sal-grupo">{aprobada ? 'Para las instituciones' : 'Se habilitan al aprobar'}</div>
          <SalidaPr ico={<Landmark size={17} />} titulo="Gestora, una por mes" texto={`Una planilla por cada mes que se debe, con cada parte del aporte. ${personas(filasVistas.filter(r => r.meses.some(m => m.cuenta && m.aporta)).length)} aportan.`}
            estado={aprobada ? ['aprobada', 'Lista'] : ['gris', 'Al aprobar']}
            accion={<span className="re-meses-btn">{mesesDatos.map(per => (
              <button key={per} className="pl-btn-cancel bc-chico" disabled={!aprobada || !filasVistas.length} title={!aprobada ? 'Se habilita al aprobar' : undefined}
                onClick={() => { anotarDescarga(`la Gestora de ${nombreDeMes(per)}`, 'xlsx'); descargarGestoraMes('xlsx', `retroactivo-${gestion}-gestora-${per}${sufijo}`, filasVistas, per, { subtitulo: subt(filasVistas.length) }) }}>{Mes(per).slice(0, 3)}</button>
            ))}</span>} />
          <SalidaPr ico={<Landmark size={17} />} titulo="Caja de salud" texto={`El aporte de la empresa, ${bs(filasVistas.reduce((s, r) => s + r.caja, 0))}. Cada Caja lo pide distinto: todo junto o mes por mes.`}
            estado={aprobada ? ['aprobada', 'Lista'] : ['gris', 'Al aprobar']}
            accion={<>
              <button className="pl-btn-cancel bc-chico" disabled={!aprobada || !filasVistas.length} onClick={() => { anotarDescarga('la Caja (todo junto)', 'xlsx'); descargarCaja('xlsx', `retroactivo-${gestion}-caja${sufijo}`, filasVistas, 'junto', { subtitulo: subt(filasVistas.length) }) }}>Todo junto</button>
              <button className="pl-btn-cancel bc-chico" disabled={!aprobada || !filasVistas.length} onClick={() => { anotarDescarga('la Caja (por mes)', 'xlsx'); descargarCaja('xlsx', `retroactivo-${gestion}-caja-por-mes${sufijo}`, filasVistas, 'mes', { subtitulo: subt(filasVistas.length) }) }}>Por mes</button>
            </>} />
          <SalidaPr ico={<Users size={17} />} titulo="Convenio salarial · quienes firman" texto="La lista de quienes recibieron el incremento, con el haber antes y después. El convenio lo arma la empresa y se sube firmado a la OVT."
            estado={aprobada ? ['aprobada', 'Lista'] : ['gris', 'Al aprobar']}
            accion={<button className="pl-btn-cancel" disabled={!aprobada || !filasVistas.length} onClick={() => { anotarDescarga('la lista del convenio', 'xlsx'); descargarConvenio('xlsx', `retroactivo-${gestion}-convenio${sufijo}`, filasVistas, { subtitulo: subt(filasVistas.length) }) }}><Download size={14} /> Descargar</button>} />
          <div className="rm-sal-grupo">Para las personas</div>
          <SalidaPr ico={<Receipt size={17} />} titulo="Boletas"
            texto={aprobada ? (reg?.meta?.modo === 'fecha' && publicadas < filas.length ? `Se publican solas el ${fechaHoraCorta(reg.meta.programada)} · ${publicadas} de ${filas.length} publicadas` : `En Mis boletas, como «${titulo}» · ${publicadas} de ${filas.length} publicadas`) : `En Mis boletas, como «${titulo}». Existen al aprobar.`}
            estado={aprobada ? (publicadas === filas.length ? ['aprobada', 'Publicadas'] : reg?.meta?.modo === 'fecha' && !publicadas ? ['revision', 'Programadas'] : ['revision', publicadas ? 'A medias' : 'Sin publicar']) : ['gris', 'Al aprobar']}
            accion={<>
              <button className="pl-btn-cancel" disabled={!aprobada || !filasVistas.length} onClick={() => imprimir(filasVistas)}>PDF</button>
              <button className="pl-btn-save" disabled={!aprobada || !filasVistas.some(r => !estB(r).publicada)} onClick={() => publicar(filasVistas.filter(r => !estB(r).publicada))}>Publicar {filtrado ? 'las filtradas' : 'todas'}</button>
            </>} />
          <SalidaPr ico={<Percent size={17} />} titulo={`RC-IVA de ${mesPago ? nombreDeMes(mesPago) : 'su mes de pago'}`}
            texto={`El neto de ${personas(suma.tributaria)} entra como «otros ingresos» en la planilla de sueldos de ${mesPago ? nombreMes(mesPago) : '—'}. ${aprobada ? 'Ya está allí: al recalcularla, lo toma.' : 'Llega al aprobar el retroactivo.'}`}
            estado={aprobada ? (mesPagoCerrado ? ['aprobada', 'En sueldos'] : ['revision', 'En sueldos']) : ['gris', 'Al aprobar']}
            accion={mesPago ? <Link className="pl-btn-cancel" to={`/remuneracion/planilla/${mesPago}`}>Ver {nombreDeMes(mesPago)}</Link> : null} />
          <SalidaPr ico={<UserCheck size={17} />} titulo="El haber nuevo, a las fichas"
            texto={info.fichas ? `Escrito el ${fechaHora(info.fichas.cuando)} por ${info.fichas.por}, desde el ${fechaTxt(info.fichas.desde)}: ${personas(Object.keys(info.fichas.personas || {}).length)}.`
              : aprobada ? `A ${personas(paraFicha.van.length)} se ${paraFicha.van.length === 1 ? 'le' : 'les'} escribe el haber nuevo, desde el ${fechaTxt(`${info.datos.pagaDesde}-01`)}.${paraFicha.quedan.length ? ` ${paraFicha.quedan.length === 1 ? 'Una no se toca' : `${paraFicha.quedan.length} no se tocan`}: el detalle está en la confirmación.` : ''}` : 'Al aprobar: el haber nuevo de cada persona, en su ficha.'}
            estado={info.fichas ? ['aprobada', 'Escrito'] : aprobada ? ['revision', 'Pendiente'] : ['gris', 'Al aprobar']}
            accion={info.fichas ? <button className="pl-btn-cancel" onClick={() => setAFicha('deshacer')}><Undo2 size={14} /> Deshacer</button>
              : <button className="pl-btn-save" disabled={!aprobada || !paraFicha.van.length} onClick={() => setAFicha('aplicar')}>Escribir en las fichas</button>} />
          <SalidaPr ico={<ClipboardCheck size={17} />} titulo="Presentado en la OVT" texto={info.presentada ? `Marcado el ${fechaHora(info.presentada)} por ${info.presentadaPor}. Ya no se puede reabrir.` : `Con el convenio firmado.${info.datos.fechaLimite ? ` Pagar hasta el ${fechaTxt(info.datos.fechaLimite)}.` : ''} Se marca a mano cuando se sube.`}
            estado={info.presentada ? ['aprobada', 'Presentado'] : aprobada ? ['revision', 'Pendiente'] : ['gris', 'Al aprobar']}
            accion={info.presentada
              ? <button className="pl-btn-cancel" onClick={() => setPresentando('quitar')}>Desmarcar</button>
              : <button className="pl-btn-cancel" disabled={!aprobada} onClick={() => setPresentando('marcar')}>Marcar</button>} />
        </div>
        <p className="ag-nota">El archivo del Ministerio para el retroactivo todavía no está: falta su formato (pendiente de recibir, con la reglamentación de 2025).</p>
        {aprobada && (
          <div className="pr-reabrir">
            {reabriendo === null ? (
              <button type="button" className="bc-link" disabled={!!bloqueoReabrir} title={bloqueoReabrir || undefined} onClick={() => setReabriendo('')}><RotateCcw size={13} /> Reabrir el retroactivo{bloqueoReabrir ? ` · ${bloqueoReabrir}` : ' · solo mientras no se haya presentado'}</button>
            ) : (
              <div className="cfg-card">
                <label className="cfg-campo" style={{ display: 'block' }}><span>¿Por qué se reabre?</span>
                  <textarea rows={2} value={reabriendo} autoFocus onChange={e => setReabriendo(e.target.value)} placeholder="Por ejemplo: el porcentaje del decreto estaba mal cargado" style={{ width: '100%', marginTop: 6 }} /></label>
                <p className="cfg-desc" style={{ marginTop: 8 }}>Vuelve al borrador: se puede cambiar lo cargado del decreto y se recalcula. Las boletas se retiran hasta que se apruebe de nuevo.</p>
                <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                  <button className="pl-btn-cancel" onClick={() => setReabriendo(null)}>Cancelar</button>
                  <button className="pl-btn-save" disabled={!reabriendo.trim()} onClick={reabrir}><RotateCcw size={14} /> Reabrir</button>
                </div>
              </div>
            )}
          </div>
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

      {interna && <DescargaInterna tipo="retroactivo" sinOvt filtrado={filtrado} alcance={alcance} titulo="Planilla del retroactivo" fijas={COLUMNAS_FIJAS_RETRO} filas={filasVistas}
        nombre={`planilla-retroactivo-${gestion}${sufijo}`} subtitulo={subt(filasVistas.length)} hoja="Retroactivo" onCerrar={() => setInterna(false)}
        onDescargado={(f, elegidas) => anotarDescarga('la planilla del retroactivo', f, elegidas.length ? [`Con ${elegidas.length === 1 ? 'una columna elegida' : `${elegidas.length} columnas elegidas`}`] : [])} />}

      {presentando === 'marcar' && (
        <VentanaConfirmar titulo="Marcar como presentado en la OVT" no="Todavía no" si="Marcar" peligro={false} onNo={() => setPresentando(null)}
          onSi={() => { registrar('Marcó el retroactivo como presentado en la OVT', { presentada: ahora(), presentadaPor: currentUser.name }); setPresentando(null) }}>
          <p><b>Se marca cuando ya se subió a la OVT con el convenio firmado.</b> Desde ese momento el retroactivo ya no se puede reabrir.</p>
          <p className="dc-conf-nota">Queda en el historial. Si se marcó por error, se puede desmarcar.</p>
        </VentanaConfirmar>
      )}
      {presentando === 'quitar' && (
        <VentanaConfirmar titulo="Desmarcar «presentado en la OVT»" no="No, dejarlo" si="Desmarcar" onNo={() => setPresentando(null)}
          onSi={() => { registrar('Desmarcó «presentado en la OVT»', { presentada: undefined, presentadaPor: undefined }, [`Estaba marcado desde el ${fechaHora(info.presentada)} por ${info.presentadaPor}`]); setPresentando(null) }}>
          <p>Solo si se marcó por error y todavía no se subió a la OVT. El retroactivo vuelve a poder reabrirse.</p>
          <p className="dc-conf-nota">Queda en el historial.</p>
        </VentanaConfirmar>
      )}
      {aFicha === 'aplicar' && (
        <VentanaConfirmar titulo="Escribir el haber nuevo en las fichas" no="Todavía no" si={`Escribir en ${paraFicha.van.length === 1 ? 'una ficha' : `${paraFicha.van.length} fichas`}`} peligro={false} onNo={() => setAFicha(null)} onSi={aplicarFichas}>
          <p><b>Cambia el haber básico de {personas(paraFicha.van.length)}, desde el {fechaTxt(`${info.datos.pagaDesde}-01`)}.</b> Por ejemplo: {paraFicha.van.slice(0, 3).map(x => `${x.r.persona.name.split(' ').slice(0, 2).join(' ')} ${bs(x.antes)} → ${bs(x.despues)}`).join(' · ')}.</p>
          <p>Las planillas de sueldos que se generen o recalculen después lo toman. Las aprobadas no cambian.</p>
          {paraFicha.quedan.length > 0 && <p className="dc-conf-nota">{paraFicha.quedan.length === 1 ? 'No se toca a una persona' : `No se tocan ${paraFicha.quedan.length} personas`}: {paraFicha.quedan.slice(0, 4).map(x => `${x.r.persona.name.split(' ')[0]} (${x.porque})`).join('; ')}{paraFicha.quedan.length > 4 ? ` y ${paraFicha.quedan.length - 4} más` : ''}.</p>}
          <p className="dc-conf-nota">Queda en el historial del retroactivo y en el de cada persona, y se puede deshacer.</p>
        </VentanaConfirmar>
      )}
      {aFicha === 'deshacer' && (
        <VentanaConfirmar titulo="Deshacer el haber nuevo en las fichas" no="No, dejarlo" si="Deshacer" onNo={() => setAFicha(null)} onSi={deshacerFichas}>
          <p><b>{paraDeshacer.vuelven.length === 1 ? 'Una ficha vuelve' : `${paraDeshacer.vuelven.length} fichas vuelven`} al haber de antes.</b></p>
          {paraDeshacer.cambiadas.length > 0 && <p className="dc-conf-nota">No se {paraDeshacer.cambiadas.length === 1 ? 'toca' : 'tocan'} {paraDeshacer.cambiadas.length === 1 ? 'una ficha' : `${paraDeshacer.cambiadas.length} fichas`}, porque su haber cambió después: {paraDeshacer.cambiadas.slice(0, 4).map(x => `${x.nombre.split(' ').slice(0, 2).join(' ')} (hoy ${bs(x.hoy)})`).join('; ')}{paraDeshacer.cambiadas.length > 4 ? ` y ${paraDeshacer.cambiadas.length - 4} más` : ''}.</p>}
        </VentanaConfirmar>
      )}
      {confirmarAp && (
        <div className="pl-overlay" onClick={() => setConfirmarAp(null)}>
          <div className="pl-modal rm-aprobar-modal" role="dialog" aria-modal="true" aria-label={`Aprobar el ${titulo.toLowerCase()}`} onClick={e => e.stopPropagation()}>
            <div className="pl-modal-header"><h2>Aprobar el {titulo.toLowerCase()}</h2><button className="pl-modal-close" onClick={() => setConfirmarAp(null)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body">
              <div className="rm-ap-tres">
                <div><span>Entran</span><b>{calc.filas.length.toLocaleString('es-ES')}</b></div>
                <div><span>Retroactivo</span><b>Bs {bs(calc.suma.retro)}</b></div>
                <div><span>Líquido</span><b>Bs {bs(calc.suma.liquido)}</b></div>
              </div>
              <p style={{ margin: 0, fontSize: 13.5 }}><b>Al aprobar, los montos quedan congelados.</b>{calc.suma.tributaria ? ` El neto de ${personas(calc.suma.tributaria)} pasa al RC-IVA de la planilla de sueldos de ${nombreMes(mesPago)}.` : ''} Después se puede escribir el haber nuevo en las fichas.</p>
              <ElegirPublicacion valor={publicacion} onCambio={setPublicacion} fechaSugerida={sugerida} dondeMano="en las salidas del retroactivo" />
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
            <div className="pl-modal-header"><h2>Historial del {titulo.toLowerCase()}</h2><button className="pl-modal-close" onClick={() => setVerHistorial(false)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body"><Bitacora items={info.bitacora} /></div>
          </div>
        </div>
      )}
      {verBoleta != null && (() => {
        const r = filas.find(x => x.persona.id === verBoleta)
        if (!r) return null
        return (
          <div className="pl-overlay" onClick={() => setVerBoleta(null)}>
            <div className="pl-modal" style={{ width: 'min(820px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label="Boleta del retroactivo" onClick={e => e.stopPropagation()}>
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

/* EL CÁLCULO DE UNA PERSONA, MES POR MES, con sus números (lo que pide Fabiola para validar). */
function CalculoRetro({ r, datos, mesPago, onSinRetencion }) {
  const cuentan = r.meses.filter(m => m.cuenta)
  const nombrePartes = cuentan.find(m => m.partes?.length)?.partes || []
  return (
    <div className="ag-det">
      <ol className="ag-pasos">
        <li><b>¿Entra?</b> {r.retirado ? `Se retiró el ${fechaTxt(r.retiro)}: cobra aquí, por los meses que trabajó.` : 'Trabajó en los meses que se deben.'} {r.sube && r.yaSubioDesde ? `Recibe el incremento del haber hasta ${nombreDeMes(sumarMeses(r.yaSubioDesde, -1))}: desde ${nombreDeMes(r.yaSubioDesde)} ya recibió uno mayor.` : r.sube ? 'Recibe el incremento del haber.' : 'No recibe el incremento del haber (Configuración): solo la diferencia del bono de antigüedad, y nunca menos del mínimo.'}</li>
        <li><b>El haber nuevo:</b> {r.sube ? `el mayor entre el haber + ${pctTxt(datos.pct)} y el mínimo nuevo (${bs(datos.smnNuevo)})` : `el mayor entre su haber y el mínimo nuevo (${bs(datos.smnNuevo)})`}.</li>
        <li><b>Cada mes:</b> (haber nuevo − haber) ÷ días del mes × días trabajados, más (mínimo nuevo − mínimo de ese mes) × multiplicador × % de su bono de antigüedad.</li>
      </ol>
      <div style={{ overflowX: 'auto' }}>
        <table className="re-meses">
          <thead><tr><th>Mes</th><th className="num">Haber</th><th className="num">Haber nuevo</th><th className="num">Días</th><th className="num">Diferencia del haber</th><th className="num">Diferencia del bono de antigüedad</th><th className="num">Retroactivo</th><th className="num">Gestora{nombrePartes.length ? <div className="rm-sub" style={{ textTransform: 'none', fontWeight: 400 }}>{nombrePartes.map(x => `${String(x.pct).replace('.', ',')} %`).join(' + ')}</div> : null}</th><th className="num">Solidario</th></tr></thead>
          <tbody>
            {r.meses.map(m => m.cuenta ? (
              <tr key={m.per}>
                <td>{Mes(m.per)}{m.origen === 'previo' && <div className="rm-sub">del Excel</div>}{m.origen === 'retiro' && <div className="rm-sub">de la ficha: se retiró</div>}{r.sube && !m.sube && <div className="rm-sub">ya recibió uno mayor</div>}</td>
                <td className="num">{bs(m.haber)}</td>
                <td className="num">{bs(m.haberNuevo)}{m.alMinimo && <div className="rm-sub">sube al mínimo</div>}</td>
                <td className="num">{m.dias} de {m.diasMes}</td>
                <td className="num">{bs(m.difHaber)}</td>
                <td className="num">{m.difBono ? <>{bs(m.difBono)}<div className="rm-sub">({bs(datos.smnNuevo - m.smnMes)} × {m.mult} × {String(m.pctBono).replace('.', ',')} %)</div></> : '0,00'}</td>
                <td className="num"><b>{bs(m.retro)}</b></td>
                <td className="num">{bs(m.gestora)}{m.partes?.length > 0 && <div className="rm-sub">{m.partes.map(x => bs(x.monto)).join(' + ')}</div>}</td>
                <td className="num">{bs(m.solidario)}</td>
              </tr>
            ) : (
              <tr key={m.per} className="re-mes-no"><td>{Mes(m.per)}</td><td colSpan={8}>{m.origen === 'antes' ? 'Todavía no trabajaba' : m.origen === 'despues' ? 'Ya se había retirado' : m.origen === 'noFigura' ? 'No figura en la planilla aprobada aunque ya trabajaba: no se puede calcular' : m.origen === 'falta' ? 'Falta el haber de este mes' : 'No figura en la planilla aprobada: no cuenta'}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={4}><b>Total</b></td><td className="num"><b>{bs(r.difHaber)}</b></td><td className="num"><b>{bs(r.difBono)}</b></td><td className="num"><b>{bs(r.retro)}</b></td><td className="num"><b>{bs(r.gestora)}</b>{nombrePartes.length > 0 && <div className="rm-sub">{nombrePartes.map((x, i) => bs(cuentan.reduce((s, m) => s + (m.partes?.[i]?.monto || 0), 0))).join(' + ')}</div>}</td><td className="num"><b>{bs(r.solidario)}</b></td></tr></tfoot>
        </table>
      </div>
      <ol className="ag-pasos" start={4}>
        <li><b>Gestora:</b> mes por mes y por cada parte ({nombrePartes.map(x => `${x.nombre.toLowerCase()} ${String(x.pct).replace('.', ',')} %`).join(', ')}), cada una redondeada = <b>Bs {bs(r.gestora)}</b>.{cuentan.some(m => m.partes?.some(x => x.conTope && x.base < m.retro)) ? ` Las partes con tope llegan solo hasta 60 mínimos (${bs(cuentan[0].techo)}, con el mínimo nuevo: supuesto, pendiente de confirmar).` : ''}</li>
        <li><b>Aporte Solidario:</b> lo que sube el solidario de cada mes al sumarle el retroactivo = <b>Bs {bs(r.solidario)}</b>.</li>
        <li><b>El RC-IVA:</b> {r.rcModo === 'tributaria'
          ? `no se retiene aquí: el neto (${bs(r.retro)} − ${bs(r.gestora)} − ${bs(r.solidario)} = ${bs(r.neto)}) va como «otros ingresos» en la planilla de sueldos de ${mesPago ? nombreMes(mesPago) : 'su mes de pago'}.`
          : r.rc.sinRetencion ? 'presentó el Formulario 110: no se le retiene aquí; contabilidad lo declara aparte.'
          : `${bs(r.neto)} de neto × ${r.rc.alicuota} % = ${bs(r.rc.impuesto)}${r.rc.usado ? ` − ${bs(r.rc.usado)} de crédito fiscal a su favor` : r.rc.saldo ? '' : ' (Souly no tiene crédito fiscal a su favor)'} = ${bs(r.rcIva)}.`}</li>
        <li><b>Líquido pagable:</b> {bs(r.retro)} − {bs(r.gestora)} − {bs(r.solidario)} − {bs(r.rcIva)} = <b>Bs {bs(r.liquido)}</b>.</li>
        <li><b>Lo que paga la empresa:</b> Caja {bs(r.caja)} y su aporte a la Gestora {bs(r.patronal)}.</li>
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

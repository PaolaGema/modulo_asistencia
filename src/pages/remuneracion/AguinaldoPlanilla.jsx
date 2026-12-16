import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Check, Download, Eye, FileText, History, Landmark, MoreHorizontal, Receipt, RefreshCw, Send, Undo2, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import Avatar from '../../components/personas/Avatar'
import {
  COLUMNAS_FIJAS_AGUINALDO, calcularAguinaldo, cambiosAguinaldo, congelarAguinaldo, datosBoletaAguinaldo, descargarOVTAguinaldo,
  fechaTxt, fotoAguinaldo, leerCongelada, nombreDeMes, planillaOVTAguinaldo, requisitos,
} from '../../data/remuneracion/aguinaldo'
import { ahora, ahoraLocal, diaLocal, fechaHora } from '../../data/remuneracion/periodos'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'
import { avisoPara, enLetras, estadoBoleta, imprimirBoletas, normalizarConfig } from '../../data/remuneracion/boletas'
import { SIN_FILTROS, filtrar, hayFiltros, indiceNodos, textoDeFiltros } from '../../data/remuneracion/ubicacion'
import { useAguinaldos, useBoletasAguinaldo, useCadena, useConfigAguinaldo, useConfigBoleta, useMesesPrevios, usePeriodos, useRetiros } from './useRemuneracion'
import FiltrosPlanilla from './FiltrosPlanilla'
import BotonesDescarga from './BotonesDescarga'
import DescargaInterna from './DescargaInterna'
import Bitacora from './Bitacora'
import { ElegirPublicacion } from './reabrirPlanilla'
import { BoletaDoc, fechaHoraCorta } from './boletasComunes'
import { Paginacion } from './bonosComunes'
import { ChipEstado } from './Planillas'
import { conRetiros } from '../../data/remuneracion/retiros'
import './remuneracion.css'

/* UNA PLANILLA DE AGUINALDO: «Pagos anuales › Aguinaldo › 2026» (09/11/2026).

   TRES PASOS, como los cuatro de sueldos pero sin «Novedades» (el aguinaldo no tiene novedades: sale
   de meses ya aprobados):
     1 Quién entra         los que entran y los que no, con el motivo
     2 Revisar y aprobar   la hoja, con el cálculo de cada persona paso a paso; enviar, aprobar o
                           devolver con la misma cadena que sueldos (Parámetros › Aprobación)
     3 Salidas             la planilla, el archivo de la OVT y las boletas, recortados con los
                           filtros (D7b)

   AL APROBAR SE PREGUNTA CUÁNDO SE PUBLICAN LAS BOLETAS (D4): a mano, ahora o en una fecha. Lo que
   viene marcado sale de Boletas de pago › Configuración, como en sueldos.

   SIN «LA LISTA DE PASOS DE LA OVT» NI «PRESENTACIONES» (D4b, omitido por Israel el 09/11/2026:
   «no sabemos lo que se refería»). Queda pendiente. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const Mes = per => `${nombreDeMes(per)[0].toUpperCase()}${nombreDeMes(per).slice(1)}`
const FORMATO = { xlsx: 'Excel', pdf: 'PDF', csv: 'separado por comas' }
const POR_PAGINA = 50

/* A7 (S14): quien ya trabajaba y no figura en una planilla aprobada frena el envío. */
const textoNoFiguran = lista => (lista.length === 1
  ? `${lista[0].persona.name} no figura en la planilla aprobada de ${lista[0].noFigura.map(nombreDeMes).join(' y ')} aunque ya trabajaba`
  : `${lista.length} personas no figuran en una planilla aprobada aunque ya trabajaban`)

export default function AguinaldoPlanilla() {
  const { gestion } = useParams()
  const [params, setParams] = useSearchParams()
  const { colaboradores: fichas, nodos, empresa } = useOnboardingData()
  const [retiros] = useRetiros()
  const colaboradores = useMemo(() => conRetiros(fichas, retiros), [fichas, retiros])
  const { currentUser, users } = useUser()
  const [periodos] = usePeriodos()
  const [aguinaldos, setAguinaldos] = useAguinaldos()
  const [previos] = useMesesPrevios()
  const [cfgHoy] = useConfigAguinaldo()
  const [cadenaVigente] = useCadena()
  const [configBoleta] = useConfigBoleta()
  const [boletas, setBoletas] = useBoletasAguinaldo()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [abierta, setAbierta] = useState(null) // la fila que muestra su cálculo
  const [vista1, setVista1] = useState('entran')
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
  const [confirmarAp, setConfirmarAp] = useState(null) // { u }
  const [publicacion, setPublicacion] = useState(null)
  const [verBoleta, setVerBoleta] = useState(null) // id de persona
  const [interna, setInterna] = useState(false) // elegir las columnas de la planilla interna (D5 de la prima)
  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const info = aguinaldos[gestion]
  const foto = info?.foto
  const calc = useMemo(() => calcularAguinaldo(gestion, { periodos, colaboradores: foto?.colaboradores || colaboradores, config: foto?.cfg || cfgHoy, previos: foto?.previos || previos }),
    [gestion, periodos, foto, colaboradores, cfgHoy, previos])
  const vivo = useMemo(() => calcularAguinaldo(gestion, { periodos, colaboradores, config: cfgHoy, previos }), [gestion, periodos, colaboradores, cfgHoy, previos])
  const aprobada = info?.estado === 'aprobada' && info.congelada
  const datos = useMemo(() => (aprobada ? leerCongelada(info.congelada) : calc), [aprobada, info, calc])
  const cambios = useMemo(() => (info && !aprobada ? cambiosAguinaldo(calc, vivo) : []), [info, aprobada, calc, vivo])
  const req = requisitos(gestion, periodos, foto?.previos || previos)

  if (!info) {
    return (
      <div className="content-scroll"><div className="rm-miga"><Link to="/remuneracion/aguinaldo">Pagos anuales › Aguinaldo</Link> › {gestion}</div>
        <div className="sec-card"><EmptyState icon={Receipt} title={`El aguinaldo ${gestion} todavía no se generó`} description="Se genera desde Pagos anuales › Aguinaldo." /></div></div>
    )
  }

  const { filas, fuera, suma } = datos
  const paso = Math.min(3, Math.max(1, Number(params.get('paso')) || (aprobada ? 3 : 2)))
  const irA = n => { setParams({ paso: String(n) }); document.querySelector('main')?.scrollTo({ top: 0 }) }
  const registrar = (que, extra = {}, detalle, quien = currentUser) => setAguinaldos(prev => ({
    ...prev,
    [gestion]: { ...prev[gestion], ...extra, bitacora: [{ cuando: ahora(), quien: quien.name, que, ...(detalle?.length ? { detalle } : {}) }, ...(prev[gestion].bitacora || [])] },
  }))
  const cuentaDe = u => (u && u.name && u.id != null ? u : currentUser)

  /* RECALCULAR: toma la foto de nuevo (configuración, Excel de antes de Souly, fichas) y anota qué cambió. */
  const recalcular = () => {
    const lineas = cambios.map(l => `${l.nombre}: ${l.texto}`)
    registrar(lineas.length ? `Recalculó el aguinaldo: cambió ${lineas.length === 1 ? 'una persona' : `${lineas.length} personas`}` : 'Recalculó el aguinaldo: sin cambios',
      { foto: fotoAguinaldo({ cfg: cfgHoy, previos, colaboradores }, gestion) }, lineas)
  }

  /* LA CADENA: la misma de sueldos (Parámetros › Aprobación). Fabiola, 31/10: «parametrizable»;
     el análisis: «la aprueba la misma cadena que sueldos». */
  const nombreCuenta = id => users.find(u => u.id === id)?.name || `Cuenta ${id}`
  const cadena = cadenaDe(info)
  const pasoActual = info.pasoActual || 0
  const permiso = info.estado === 'revision' ? puedeAprobar(info, currentUser, nombreCuenta) : { puede: false }
  const aprobadorDemo = info.estado === 'revision' && !permiso.puede ? users.find(u => !u.mobile && puedeAprobar(info, u, nombreCuenta).puede) || null : null
  const puedeDevolver = permiso.puede || (info.estado === 'revision' && info.envioId === currentUser.id)
  /* NADIE PUEDE APROBAR ESTE PASO (como en sueldos): pasa si el único que lo aprueba es quien envió y
     rige «quien envía no aprueba». Quien envió puede devolverlo; en la demo, el atajo lo aprueba
     saltándose la regla y lo anota. */
  const trabada = info.estado === 'revision' && !users.some(u => puedeAprobar(info, u, nombreCuenta).puede)
  const pasoTrabado = trabada ? cadena.pasos[pasoActual] : null
  const destrabadorDemo = pasoTrabado ? users.find(u => !pasoTrabado.personas || pasoTrabado.personas.includes(u.id)) || null : null
  /* Y ANTES DE ENVIAR: si quien envía es el único de algún paso, ese paso no lo podría aprobar nadie. */
  const pasoSoloMio = info.estado === 'borrador' && cadenaVigente.separar
    ? cadenaVigente.pasos.find(x => x.personas?.includes(currentUser.id) && !users.some(u => u.id !== currentUser.id && x.personas.includes(u.id))) : null
  const preparadorDemo = pasoSoloMio ? users.find(u => !u.mobile && u.role === 'admin' && u.id !== currentUser.id && !cadenaVigente.pasos.some(x => x.personas?.length === 1 && x.personas[0] === u.id)) || null : null
  const conFalta = filas.filter(r => r.falta)
  const noFiguran = filas.filter(r => r.noFigura?.length)
  const conFaltaExcel = conFalta.filter(r => !r.noFigura?.length)
  const bloqueoEnviar = !req.puede ? req.bloqueo : noFiguran.length ? textoNoFiguran(noFiguran) : conFaltaExcel.length ? `A ${conFaltaExcel.length === 1 ? 'una persona le falta' : `${conFaltaExcel.length} personas les falta`} el total ganado de un mes de antes de Souly` : conFalta.length ? `A ${conFalta.length === 1 ? 'una persona le falta' : `${conFalta.length} personas les falta`} el total ganado de un mes de antes de Souly` : ''

  const enviar = u => {
    const quien = cuentaDe(u)
    if (bloqueoEnviar) return
    if (cambios.length) recalcular()
    registrar('Envió el aguinaldo a aprobación', { estado: 'revision', cadena: cadenaVigente, envioId: quien.id, envioPor: quien.name, pasoActual: 0, aprobaciones: [] },
      [`Cadena: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`], quien)
  }
  const devolver = () => {
    const comentario = (devolviendo || '').trim()
    if (!comentario || !puedeDevolver) return
    registrar('Devolvió el aguinaldo al borrador', { estado: 'borrador', pasoActual: 0, aprobaciones: [] }, [`Comentario: ${comentario}`])
    setDevolviendo(null)
  }
  // La fecha que propone para publicar: la de la configuración de boletas no sirve (es «el día N del
  // mes siguiente»); se propone el 18/12 a las 8, o mañana si ya pasó.
  const sugerida = (x => (x > ahoraLocal() ? x : (d => { d.setDate(d.getDate() + 1); return `${diaLocal(d)}T08:00` })(new Date())))(`${gestion}-12-18T08:00`)
  const pedirAprobar = (u, opciones = {}) => {
    const ultimo = pasoActual >= cadena.pasos.length - 1
    if (!ultimo) return aprobar(u, opciones)
    const cfgB = normalizarConfig(configBoleta)
    setPublicacion(cfgB.publicar === 'aprobar' ? { modo: 'ahora' } : cfgB.publicar === 'fecha' ? { modo: 'fecha', programada: sugerida } : { modo: 'mano' })
    setConfirmarAp({ u, opciones })
  }
  /* APROBAR EL ÚLTIMO PASO CONGELA, como sueldos: los montos ya no cambian. */
  function aprobar(u, { saltarRegla = false } = {}) {
    const quien = cuentaDe(u)
    const pasoAhora = cadena.pasos[pasoActual]
    const habilitado = saltarRegla ? (!pasoAhora?.personas || pasoAhora.personas.includes(quien.id)) : puedeAprobar(info, quien, nombreCuenta).puede
    if (!habilitado) return
    const notaDemo = saltarRegla ? ['Solo en la demo: se saltó «quien envía no puede aprobarla»'] : undefined
    const aprobaciones = [...(info.aprobaciones || []), { paso: pasoActual, quien: quien.name, cuando: ahora() }]
    const paso1 = cadena.pasos[pasoActual]
    const etiqueta = cadena.pasos.length > 1 ? `Aprobó el paso ${pasoActual + 1} · ${paso1.nombre}` : 'Aprobó el aguinaldo'
    if (pasoActual < cadena.pasos.length - 1) { registrar(etiqueta, { pasoActual: pasoActual + 1, aprobaciones }, notaDemo, quien); return }
    if (!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada)) return
    const cuando = ahora()
    const { nombre, razonSocial, nit, direccionLegal, logo } = empresa || {}
    const aviso = normalizarConfig(configBoleta).aviso
    const meta = publicacion.modo === 'ahora' ? { modo: 'aprobar', publicada: cuando, por: quien.name, aviso }
      : publicacion.modo === 'fecha' ? { modo: 'fecha', programada: publicacion.programada, aviso } : { modo: 'mano', aviso }
    registrar(`${etiqueta}: quedó aprobado y congelado`, {
      estado: 'aprobada', aprobada: cuando, aprobadaPor: quien.name, aprobaciones, foto: undefined,
      congelada: congelarAguinaldo(calc, { empresa: { nombre, razonSocial, nit, direccionLegal, logo } }),
    }, [...(notaDemo || []), `Boletas: ${publicacion.modo === 'ahora' ? 'se publican ahora' : publicacion.modo === 'fecha' ? `se publican el ${fechaHoraCorta(publicacion.programada)}` : 'quedan para publicar a mano'}`], quien)
    setBoletas(prev => ({ ...prev, [gestion]: { meta, personas: prev[gestion]?.personas || {} } }))
    setConfirmarAp(null); setPublicacion(null)
    irA(3)
  }

  /* LOS FILTROS: los mismos de sueldos, con varios valores por nivel (D7b). */
  const filasVistas = filtrar(filas, filtros, busqueda, porId)
  const fueraVistos = filtrar(fuera, filtros, busqueda, porId)
  const filtrado = hayFiltros(filtros) || !!busqueda.trim()
  const nombreSeg = filtrado ? (textoDeFiltros(filtros, { nodos, items: filas }) || `búsqueda ${busqueda.trim()}`) : ''
  const sufijo = nombreSeg ? '-' + nombreSeg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''
  const barra = (items, derecha, extra) => <FiltrosPlanilla items={items} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda} derecha={derecha}>{extra}</FiltrosPlanilla>
  const paginar = (lista, clave) => {
    const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
    const n = Math.min(pag.k === clave ? pag.n : 1, paginas)
    return { visibles: lista.slice((n - 1) * POR_PAGINA, n * POR_PAGINA), n, paginas, desde: lista.length ? (n - 1) * POR_PAGINA + 1 : 0, hasta: Math.min(n * POR_PAGINA, lista.length), ir: x => setPag({ k: clave, n: x }) }
  }
  const anotarDescarga = (que, formato) => registrar(`Descargó ${que} (${FORMATO[formato] || formato})`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa'])
  const subt = n => `Aguinaldo ${gestion} · ${nombreSeg ? nombreSeg + ' · ' : ''}${n} ${n === 1 ? 'persona' : 'personas'}`
  const ovt = planillaOVTAguinaldo(filasVistas, datos.p)
  const obsTotal = filas.reduce((s, r) => s + r.obs.length, 0)

  /* LAS BOLETAS: el registro del aguinaldo, aparte del de sueldos. */
  const reg = boletas[gestion]
  const estB = r => estadoBoleta(reg, r.persona.id, r)
  const publicadas = aprobada ? filas.filter(r => estB(r).publicada).length : 0
  const publicar = lista => {
    const cuando = ahora()
    setBoletas(prev => {
      const p = prev[gestion] || { meta: { modo: 'mano', aviso: normalizarConfig(configBoleta).aviso }, personas: {} }
      const personas = { ...p.personas }
      for (const r of lista) if (!estB(r).publicada) personas[r.persona.id] = { ...(personas[r.persona.id] || {}), publicada: cuando, por: currentUser.name, aviso: p.meta.aviso ? avisoPara(r, cuando) : null }
      return { ...prev, [gestion]: { ...p, personas } }
    })
    registrar(`Publicó ${lista.length === 1 ? 'una boleta' : `${lista.length} boletas`} de aguinaldo`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa'])
  }
  const datosDe = r => datosBoletaAguinaldo(r, { gestion, empresa: datos.empresa || empresa || {}, enLetras })
  const imprimir = lista => imprimirBoletas(lista.map(datosDe), configBoleta, { titulo: `Boletas de aguinaldo ${gestion}`, aprobada: info.aprobada })

  const PASOS = [{ t: 'Quién entra', n: filas.length }, { t: 'Revisar y aprobar' }, { t: 'Salidas' }]
  const hechos = info.estado === 'aprobada' ? 2 : 1
  const lineaEstado = info.estado === 'borrador'
    ? `Calculado el ${fechaHora(foto?.tomada || info.generada)} · al enviarlo pasa por ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}`
    : info.estado === 'revision'
      ? `${cadena.pasos.length > 1 ? `Paso ${pasoActual + 1} de ${cadena.pasos.length} · ` : ''}le toca a ${cadena.pasos[pasoActual]?.personas ? cadena.pasos[pasoActual].personas.map(nombreCuenta).join(' o ') : 'cualquiera'}`
      : `Aprobado el ${fechaHora(info.aprobada)} por ${info.aprobadaPor}`
  const cfgUsada = datos.cfg

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/aguinaldo">Pagos anuales › Aguinaldo</Link> › {gestion}</div>
      <div className="mc-cab">
        <div className="mc-tit">
          <h1 className="pl-title" style={{ margin: 0 }}>Aguinaldo {gestion}</h1>
          <ChipEstado estado={info.estado} />
          <small>Promedio de septiembre a noviembre · {lineaEstado}</small>
        </div>
        <div className="mc-acc">
          {info.estado === 'borrador' && (<>
            <button className="pl-btn-cancel" onClick={recalcular}><RefreshCw size={14} /> Recalcular</button>
            <button className="pl-btn-save" disabled={!!bloqueoEnviar} title={bloqueoEnviar || undefined} onClick={() => { if (paso !== 2) irA(2); enviar() }}><Send size={14} /> Enviar a aprobación</button>
          </>)}
          {info.estado === 'revision' && (<>
            <button className="pl-btn-cancel" disabled={!puedeDevolver} onClick={() => { if (paso !== 2) irA(2); setDevolviendo('') }}><Undo2 size={14} /> Devolver al borrador</button>
            <button className="pl-btn-save" disabled={!permiso.puede} onClick={() => pedirAprobar()}><Check size={14} /> {cadena.pasos.length > 1 ? `Aprobar paso ${pasoActual + 1}` : 'Aprobar'}</button>
          </>)}
          {aprobada && paso !== 3 && <button className="pl-btn-save" onClick={() => irA(3)}>Ir a las salidas <ArrowRight size={14} /></button>}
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
      </div>
      {(pasoSoloMio || (info.estado === 'revision' && !permiso.puede)) && (
        <div className="mc-porque">
          {pasoSoloMio ? `Si lo envía usted, nadie va a poder aprobar el paso «${pasoSoloMio.nombre}»: le toca solo a usted, y quien envía no aprueba.` : permiso.motivo.replace('Usted envió la planilla', 'Usted lo envió')}
          {trabada && <> Nadie más puede aprobar este paso: agregue a otra persona en Parámetros › Aprobación, o apague «quien envía no puede aprobarla». Mientras tanto, se puede devolver al borrador.</>}
          {preparadorDemo && <button className="rm-demo" onClick={() => { if (paso !== 2) irA(2); enviar(preparadorDemo) }} title="Solo en el prototipo: lo envía como otra cuenta">Demo · enviar como {preparadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
          {destrabadorDemo && <button className="rm-demo" onClick={() => pedirAprobar(destrabadorDemo, { saltarRegla: true })} title="Solo en el prototipo: aprueba saltándose «quien envía no aprueba», y queda anotado">Demo · aprobar como {destrabadorDemo.name.split(' ').slice(0, 2).join(' ')} (saltando la regla)</button>}
          {aprobadorDemo && <button className="rm-demo" onClick={() => pedirAprobar(aprobadorDemo)} title="Solo en el prototipo: aprueba este paso como la cuenta a la que le toca">Demo · aprobar como {aprobadorDemo.name.split(' ').slice(0, 2).join(' ')}</button>}
        </div>
      )}
      {!aprobada && !req.puede && (
        <div className="bc-alerta" style={{ marginBottom: 10 }}><AlertTriangle size={16} /><span><b>{req.bloqueo}.</b> Sin los tres meses no se envía a aprobación.</span><Link className="bc-link" to="/remuneracion/aguinaldo">Ver los meses →</Link></div>
      )}
      {!aprobada && req.puede && noFiguran.length > 0 && (
        <div className="bc-alerta" style={{ marginBottom: 10 }}><AlertTriangle size={16} />
          <span><b>{textoNoFiguran(noFiguran)}.</b> Si ya trabajaba, la planilla de ese mes tenía que traerla: dejar a alguien activo fuera de la planilla no está permitido. Reabra esa planilla de sueldos y agréguela, o corrija la fecha de ingreso de su ficha si se retiró y volvió a entrar. Hasta entonces no se calcula su aguinaldo ni se envía a aprobación.</span>
        </div>
      )}
      {!aprobada && req.puede && conFaltaExcel.length > 0 && (
        <div className="bc-alerta" style={{ marginBottom: 10 }}><AlertTriangle size={16} />
          <span><b>{conFaltaExcel.length === 1 ? `A ${conFaltaExcel[0].persona.name} le falta` : `A ${conFaltaExcel.length} personas les falta`} el total ganado de un mes de antes de Souly.</b> Sin eso no se calcula su aguinaldo ni se envía a aprobación. Corrija el Excel y recalcule.</span>
          <Link className="bc-link" to="/remuneracion/aguinaldo">Corregir el Excel →</Link>
        </div>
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
        <div><span>No entran</span><b>{fuera.length.toLocaleString('es-ES')}</b></div>
        <div><span>Aguinaldo · líquido pagable</span><b className="verde">{bs(suma.aguinaldo)}</b></div>
        <div className="obs"><span>Para revisar</span>{obsTotal ? <><b style={{ fontSize: 15 }}>{obsTotal} {obsTotal === 1 ? 'observación' : 'observaciones'}</b><small>en la hoja, con ⚠</small></> : <><b className="verde" style={{ fontSize: 15 }}>Sin observaciones</b><small>{filas.length} personas</small></>}</div>
      </div>
      <p className="ag-regla">Con lo configurado {aprobada ? 'al aprobar' : 'al calcular'}: administrativos hasta el {fechaTxt(`${gestion}-${cfgUsada.topeAdm}`).slice(0, 5)}, obreros hasta el {fechaTxt(`${gestion}-${cfgUsada.topeObr}`).slice(0, 5)}.{!aprobada && <> <Link to="/remuneracion/aguinaldo/configuracion">Configuración</Link></>}</p>

      <nav className="mc-pasos" role="tablist" aria-label="Pasos del aguinaldo">
        {PASOS.map((x, i) => (
          <button key={x.t} role="tab" aria-selected={paso === i + 1} className={`${i < hechos ? 'hecho' : ''}${paso === i + 1 ? ' on' : ''}`} onClick={() => irA(i + 1)}>
            <i>{i < hechos ? <Check size={12} /> : i + 1}</i>{x.t}{x.n != null && <small>{x.n.toLocaleString('es-ES')}</small>}
          </button>
        ))}
      </nav>

      {/* ══ 1 · QUIÉN ENTRA ══ (como «Personas» de sueldos: la barra con sus pastillas, la tabla con
          su propio marco y el pie con cuántas son; sin tarjeta alrededor) */}
      {paso === 1 && (() => {
        const lista = vista1 === 'entran' ? filasVistas : fueraVistos
        const pg = paginar(lista, `p1|${vista1}|${JSON.stringify(filtros)}|${busqueda}`)
        return (
          <>
            {barra(vista1 === 'entran' ? filas : fuera, null, (
              <div className="fp-rapidos">
                <button type="button" className={`bc-fil${vista1 === 'entran' ? ' on' : ''}`} onClick={() => setVista1('entran')}>Entran <b>{filas.length}</b></button>
                <button type="button" className={`bc-fil${vista1 === 'fuera' ? ' on' : ''}`} onClick={() => setVista1('fuera')}>No entran <b>{fuera.length}</b></button>
              </div>
            ))}
            <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="as-table rm-tabla pll-tabla">
                <thead><tr><th>Colaborador</th><th>Tipo</th><th>Ingreso</th><th>{vista1 === 'entran' ? 'Tiempo en el año' : 'Por qué no entra'}</th></tr></thead>
                <tbody>
                  {pg.visibles.map(r => (
                    <tr key={r.persona.id}>
                      <td><PersonaAg persona={r.persona} /></td>
                      <td>{r.tipo === 'obr' ? 'Obrero' : 'Administrativo'}</td>
                      <td>{fechaTxt(r.ingreso) || <span className="pll-tenue">—</span>}</td>
                      <td style={{ whiteSpace: 'normal' }}>{vista1 === 'entran' ? textoTiempo(r.tiempo) : <span className={r.falta ? 'ag-rojo' : ''}>{r.motivo}</span>}</td>
                    </tr>
                  ))}
                  {!pg.visibles.length && <tr><td colSpan={4} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{vista1 === 'entran' && !filas.length ? 'Nadie entra al aguinaldo.' : vista1 === 'fuera' && !fuera.length ? 'Todos entran.' : 'Nadie coincide con los filtros.'}</td></tr>}
                </tbody>
              </table>
            </div>
            <PieAg pg={pg} total={lista.length} />
            <p className="ag-nota">Entra la gente de la planilla de sueldos de noviembre. Quien se retiró antes no está: su aguinaldo va en el finiquito.</p>
            {!aprobada && <div className="rm-acciones"><button className="pl-btn-save" onClick={() => irA(2)}>Siguiente: revisar y aprobar <ArrowRight size={14} /></button></div>}
          </>
        )
      })()}

      {/* ══ 2 · REVISAR Y APROBAR ══ */}
      {paso === 2 && (() => {
        const pg = paginar(filasVistas, `p2|${JSON.stringify(filtros)}|${busqueda}`)
        return (
          <>
            {devolviendo !== null && (
              <section className="cfg-card" style={{ marginBottom: 14 }}>
                <label className="cfg-campo" style={{ display: 'block' }}>
                  <span>¿Qué hay que corregir?</span>
                  <textarea rows={2} value={devolviendo} onChange={e => setDevolviendo(e.target.value)} autoFocus placeholder="Por ejemplo: revisar el ingreso de Carla" style={{ width: '100%', marginTop: 6 }} />
                </label>
                <p className="cfg-desc" style={{ marginTop: 8 }}>El aguinaldo vuelve al borrador y, al reenviarlo, la cadena de aprobación empieza de cero.</p>
                <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                  <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
                  <button className="pl-btn-save" disabled={!devolviendo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver al borrador</button>
                </div>
              </section>
            )}
            {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>Toque una fila para ver su cálculo</span>)}
            <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="as-table rm-tabla pll-tabla ag-hoja">
                <thead><tr><th>Colaborador</th><th>Ingreso</th>{['Sep', 'Oct', 'Nov'].map(m => <th key={m} className="num">{m}</th>)}<th className="num">Promedio</th><th>Tiempo</th><th className="num">Aguinaldo</th></tr></thead>
                <tbody>
                  {pg.visibles.map(r => [
                    <tr key={r.persona.id} className={`rm-clic${abierta === r.persona.id ? ' ag-abierta' : ''}`} onClick={() => setAbierta(x => (x === r.persona.id ? null : r.persona.id))}>
                      <td><PersonaAg persona={r.persona} sub={`${r.tipo === 'obr' ? 'Obrero' : 'Administrativo'} · ${r.persona.cargo || ''}`} aviso={r.obs.length > 0 ? (r.falta ? 'rojo' : 'amarillo') : null} /></td>
                      <td>{fechaTxt(r.ingreso)}</td>
                      {r.meses.map(m => <td key={m.per} className={`num${m.cuenta ? '' : ' ag-tachado'}`} title={m.origen === 'previo' ? 'Del Excel de antes de Souly' : m.origen === 'vacio' ? 'Todavía no trabajaba' : undefined}>{m.origen === 'noFigura' ? <span className="ag-rojo">No figura</span> : m.origen === 'falta' ? <span className="ag-rojo">Falta</span> : m.origen === 'vacio' ? '—' : <>{bs(m.monto)}{m.origen === 'previo' && <sup>E</sup>}</>}</td>)}
                      <td className="num">{r.falta ? '—' : <><span className="ag-div">÷{r.n}</span>{bs(r.promedio)}</>}</td>
                      <td>{textoTiempo(r.tiempo)}</td>
                      <td className="num pll-liquido">{r.falta ? '—' : bs(r.aguinaldo)}</td>
                    </tr>,
                    abierta === r.persona.id && <tr key={`d${r.persona.id}`}><td colSpan={8} className="ag-det-td"><Calculo r={r} gestion={gestion} cfg={cfgUsada} /></td></tr>,
                  ])}
                  {!pg.visibles.length && <tr><td colSpan={8} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{filas.length ? 'Nadie coincide con los filtros.' : 'Nadie entra al aguinaldo.'}</td></tr>}
                </tbody>
                {filas.length > 0 && <tfoot><tr><td colSpan={7}><b>Total{filtrado ? ' de lo filtrado' : ''} · {(n => `${n} ${n === 1 ? 'persona' : 'personas'}`)(filtrado ? filasVistas.length : filas.length)}</b></td><td className="num pll-liquido"><b>{bs(filasVistas.reduce((s, r) => s + r.aguinaldo, 0))}</b></td></tr></tfoot>}
              </table>
            </div>
            <PieAg pg={pg} total={filasVistas.length} />
            <p className="ag-nota"><sup>E</sup> Del Excel de los meses de antes de Souly. «—» o tachado: el mes no cuenta en el promedio. Sin descuentos: el aguinaldo es el líquido pagable.</p>
          </>
        )
      })()}

      {/* ══ 3 · SALIDAS ══ */}
      {paso === 3 && (
        <>
          <div className="est-aviso" style={{ marginBottom: 10 }}>
            <FileText size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>Cada salida se saca de <strong>lo que muestran los filtros</strong>: toda la empresa, o las regionales, sucursales, áreas o cargos que marque, combinados; también por <strong>sucursal ante el Ministerio</strong> y por <strong>obreros o administrativos</strong>.</span>
          </div>
          {barra(filas, <span className="pll-tenue" style={{ fontSize: 13 }}>{filtrado ? `${filasVistas.length} de ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}` : `Toda la empresa · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`}</span>)}
          {/* Toda fila lleva su botón, apagado si todavía no se puede: así los estados quedan en
              la misma columna. */}
          <div className="rm-sal-lista">
            <div className="rm-sal-grupo">{aprobada ? 'Planillas y boletas' : 'Para revisar antes de aprobar'}</div>
            <SalidaAg ico={<FileText size={17} />} titulo="Planilla de aguinaldo" texto="Excel interno: una fila por persona con los tres meses, el promedio, el tiempo y el aguinaldo, y las columnas que elija la empresa. Souly recuerda su elección."
              estado={filasVistas.length ? (aprobada ? ['aprobada', 'Lista'] : ['gris', 'Sin aprobar']) : ['gris', 'Sin personas']}
              accion={<button className="pl-btn-cancel" disabled={!filasVistas.length} onClick={() => setInterna(true)}><Download size={14} /> Elegir columnas y descargar</button>} />
            {!aprobada && <div className="rm-sal-grupo">Se habilitan al aprobar</div>}
            <SalidaAg ico={<Landmark size={17} />} titulo="Planilla del Ministerio (OVT)"
              texto={ovt.conErrores.length ? `${filasVistas.length - ovt.conErrores.length} de ${filasVistas.length} ${filasVistas.length === 1 ? 'persona lista' : 'personas listas'}. A ${ovt.conErrores.length === 1 ? 'una le faltan datos' : `${ovt.conErrores.length} les faltan datos`}: el detalle está abajo.` : `Las 34 columnas de «Planillas › Aguinaldo», en el orden de la planilla real. ${filasVistas.length} ${filasVistas.length === 1 ? 'persona lista' : 'personas listas'}.`}
              estado={!filasVistas.length ? ['gris', 'Sin personas'] : ovt.conErrores.length ? ['revision', `Faltan datos · ${ovt.conErrores.length}`] : !aprobada ? ['gris', 'Al aprobar'] : ['aprobada', 'Lista']}
              accion={<BotonesDescarga activa={aprobada && filasVistas.length > 0 && !ovt.conErrores.length} etiquetaCsv="Para subir a la OVT"
                motivo={!aprobada ? 'Se habilita al aprobar el aguinaldo' : ovt.conErrores.length ? 'Primero hay que completar los datos que faltan' : 'No hay personas con estos filtros'}
                onDescargar={f => { anotarDescarga('la planilla del Ministerio', f); descargarOVTAguinaldo(f, `aguinaldo-ovt-${gestion}${sufijo}`, ovt, { subtitulo: subt(ovt.filas.length) }) }} />} />
            <SalidaAg ico={<Receipt size={17} />} titulo="Boletas de aguinaldo"
              texto={aprobada ? (reg?.meta?.modo === 'fecha' && publicadas < filas.length ? `Se publican solas el ${fechaHoraCorta(reg.meta.programada)} · ${publicadas} de ${filas.length} publicadas` : `Una por persona · ${publicadas} de ${filas.length} publicadas`) : 'Una por persona: los tres meses, el promedio y el líquido pagable. Existen al aprobar.'}
              estado={aprobada ? (publicadas === filas.length ? ['aprobada', 'Publicadas'] : reg?.meta?.modo === 'fecha' && !publicadas ? ['revision', 'Programadas'] : ['revision', publicadas ? 'A medias' : 'Sin publicar']) : ['gris', 'Al aprobar']}
              accion={<>
                <button className="pl-btn-cancel" disabled={!aprobada || !filasVistas.length} title={aprobada ? undefined : 'Se habilita al aprobar el aguinaldo'} onClick={() => imprimir(filasVistas)}>PDF</button>
                <button className="pl-btn-save" disabled={!aprobada || !filasVistas.some(r => !estB(r).publicada)} title={aprobada ? undefined : 'Se habilita al aprobar el aguinaldo'} onClick={() => publicar(filasVistas.filter(r => !estB(r).publicada))}>Publicar {filtrado ? 'las filtradas' : 'todas'}</button>
              </>} />
          </div>
          {aprobada && ovt.conErrores.length > 0 && (
            <section className="cfg-card" style={{ marginTop: 14 }}>
              <h2 className="cfg-tit">Lo que falta para la planilla del Ministerio</h2>
              <ul className="ag-faltas">{ovt.conErrores.slice(0, 30).map(x => <li key={x.persona.id}><b>{x.persona.name}</b>: {x.errores.join('; ')}</li>)}</ul>
            </section>
          )}
          {aprobada && (() => {
            const pg = paginar(filasVistas, `b|${JSON.stringify(filtros)}|${busqueda}`)
            return (<>
              <h3 className="rm-h3">Las boletas, una por una</h3>
              <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
                <table className="as-table rm-tabla pll-tabla">
                  <thead><tr><th>Colaborador</th><th className="num">Aguinaldo</th><th>Estado</th><th /></tr></thead>
                  <tbody>
                    {pg.visibles.map(r => {
                      const e = estB(r)
                      return (
                        <tr key={r.persona.id}>
                          <td><PersonaAg persona={r.persona} /></td>
                          <td className="num">{bs(r.liquido)}</td>
                          <td>{e.publicada ? <span className="rm-chip aprobada">Publicada · {fechaHoraCorta(e.publicada)}</span> : e.programada ? <span className="rm-chip revision">Programada · {fechaHoraCorta(e.programada)}</span> : <span className="rm-chip gris">Sin publicar</span>}{e.vista && <div className="rm-sub">La vio el {fechaHoraCorta(e.vista)}</div>}</td>
                          <td style={{ textAlign: 'right' }}><button className="pl-btn-cancel bc-chico" onClick={() => setVerBoleta(r.persona.id)}><Eye size={13} /> Ver</button></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <PieAg pg={pg} total={filasVistas.length} />
            </>)
          })()}
        </>
      )}

      {interna && <DescargaInterna tipo="aguinaldo" filtrado={filtrado} alcance={filtrado ? `Solo lo filtrado: ${nombreSeg} · ${filasVistas.length} de ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}` : `Toda la empresa · ${filas.length} ${filas.length === 1 ? 'persona' : 'personas'}`} titulo="Planilla de aguinaldo" fijas={COLUMNAS_FIJAS_AGUINALDO} filas={filasVistas} omitir={['tipo']}
        nombre={`planilla-aguinaldo-${gestion}${sufijo}`} subtitulo={subt(filasVistas.length)} hoja="Aguinaldo" onCerrar={() => setInterna(false)}
        onDescargado={(f, elegidas) => registrar(`Descargó la planilla de aguinaldo (${FORMATO[f] || f})`, {}, [nombreSeg ? `De: ${nombreSeg}` : 'De: toda la empresa', ...(elegidas.length ? [`Con ${elegidas.length === 1 ? 'una columna elegida' : `${elegidas.length} columnas elegidas`}`] : [])])} />}

      {/* APROBAR: lo que pasa al aprobar, y cuándo se publican las boletas (D4). */}
      {confirmarAp && (
        <div className="pl-overlay" onClick={() => setConfirmarAp(null)}>
          <div className="pl-modal rm-aprobar-modal" role="dialog" aria-modal="true" aria-label={`Aprobar el aguinaldo ${gestion}`} onClick={e => e.stopPropagation()}>
            <div className="pl-modal-header"><h2>Aprobar el aguinaldo {gestion}</h2><button className="pl-modal-close" onClick={() => setConfirmarAp(null)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body">
              <div className="rm-ap-tres">
                <div><span>Entran</span><b>{calc.filas.length.toLocaleString('es-ES')}</b></div>
                <div><span>No entran</span><b>{calc.fuera.length.toLocaleString('es-ES')}</b></div>
                <div><span>Aguinaldo</span><b>Bs {bs(calc.suma.aguinaldo)}</b></div>
              </div>
              <p style={{ margin: 0, fontSize: 13.5 }}><b>Al aprobar, los montos quedan congelados:</b> si después cambia una ficha o la configuración, este aguinaldo ya no se mueve.</p>
              <ElegirPublicacion valor={publicacion} onCambio={setPublicacion} fechaSugerida={sugerida} dondeMano="en las salidas del aguinaldo" />
            </div>
            <div className="pl-modal-footer">
              <button className="pl-btn-cancel" onClick={() => setConfirmarAp(null)}>Cancelar</button>
              <button className="pl-btn-save" disabled={!publicacion || (publicacion.modo === 'fecha' && !publicacion.programada)} onClick={() => aprobar(confirmarAp.u, confirmarAp.opciones)}><Check size={14} /> Aprobar</button>
            </div>
          </div>
        </div>
      )}
      {verHistorial && (
        <div className="pl-overlay" onClick={() => setVerHistorial(false)}>
          <div className="pl-modal" style={{ width: 'min(760px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label="Historial" onClick={e => e.stopPropagation()}>
            <div className="pl-modal-header"><h2>Historial del aguinaldo {gestion}</h2><button className="pl-modal-close" onClick={() => setVerHistorial(false)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="pl-modal-body"><Bitacora items={info.bitacora} /></div>
          </div>
        </div>
      )}
      {verBoleta != null && (() => {
        const r = filas.find(x => x.persona.id === verBoleta)
        if (!r) return null
        return (
          <div className="pl-overlay" onClick={() => setVerBoleta(null)}>
            <div className="pl-modal" style={{ width: 'min(820px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label="Boleta de aguinaldo" onClick={e => e.stopPropagation()}>
              <div className="pl-modal-header"><h2>Boleta de aguinaldo · {r.persona.name}</h2><button className="pl-modal-close" onClick={() => setVerBoleta(null)} aria-label="Cerrar"><X size={16} /></button></div>
              <div className="pl-modal-body"><div className="bl-papel"><BoletaDoc datos={datosDe(r)} cfg={configBoleta} aprobada={info.aprobada} /></div></div>
              <div className="pl-modal-footer"><button className="pl-btn-save" onClick={() => imprimir([r])}>Descargar PDF</button></div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

/* La persona como en sueldos: avatar, nombre y, debajo, el cargo (o lo que se pase). */
function PersonaAg({ persona, sub, aviso }) {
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
/* «1–50 de 2.500 personas» y las páginas, como en sueldos. */
function PieAg({ pg, total }) {
  if (total <= POR_PAGINA) return <div className="mc-pie">{total.toLocaleString('es-ES')} {total === 1 ? 'persona' : 'personas'}</div>
  return (
    <div className="mc-pie">
      <span>{pg.desde.toLocaleString('es-ES')}–{pg.hasta.toLocaleString('es-ES')} de {total.toLocaleString('es-ES')} personas · {POR_PAGINA} por página</span>
      <Paginacion pagina={pg.n} paginas={pg.paginas} onPagina={pg.ir} />
    </div>
  )
}

const textoTiempo = t => `${t.meses} ${t.meses === 1 ? 'mes' : 'meses'}${t.dias ? ` y ${t.dias} ${t.dias === 1 ? 'día' : 'días'}` : ''}`

function SalidaAg({ ico, titulo, texto, estado, accion }) {
  return (
    <div className="rm-sal ag-sal">
      <span className="rm-sal-ico">{ico}</span>
      <span className="rm-sal-txt"><b>{titulo}</b><small>{texto}</small></span>
      {estado && <span className={`rm-chip ${estado[0]}`}>{estado[1]}</span>}
      <span className="rm-sal-acc">{accion}</span>
    </div>
  )
}

/* EL CÁLCULO DE UNA PERSONA, PASO A PASO: lo mismo que el motor, con sus números (lo que pide
   Fabiola para validar cada paso). */
function Calculo({ r, gestion, cfg }) {
  const tope = r.tope || `${gestion}-${r.tipo === 'obr' ? cfg.topeObr : cfg.topeAdm}`
  const cuentan = r.meses.filter(m => m.cuenta)
  return (
    <div className="ag-det">
      <ol className="ag-pasos">
        <li><b>¿Aplica?</b> Su ficha dice que sí aplica aguinaldo.</li>
        <li><b>¿Entró a tiempo?</b> {r.tipo === 'obr' ? 'Obrero' : 'Administrativo'}: entró el {fechaTxt(r.ingreso)}; el tope de los {r.tipo === 'obr' ? 'obreros' : 'administrativos'} es el {fechaTxt(tope)}. Entra.</li>
        <li><b>Tiempo en el año:</b> del {fechaTxt(r.ingreso && r.ingreso > `${gestion}-01-01` ? r.ingreso : `${gestion}-01-01`)} al 31/12 = {textoTiempo(r.tiempo)}{r.tiempo.dias ? ` = ${String(Number(r.tiempo.dec.toFixed(4))).replace('.', ',')} meses` : ''}.</li>
        <li><b>Los tres meses:</b> {r.meses.map(m => `${Mes(m.per)} ${m.origen === 'noFigura' ? 'no figura en la planilla aprobada' : m.origen === 'falta' ? 'falta' : m.origen === 'vacio' ? '— (no trabajaba: no cuenta)' : `${bs(m.monto)}${m.origen === 'previo' ? ' (Excel de antes de Souly)' : ''}`}`).join(' · ')}.</li>
        <li><b>El promedio:</b> {r.falta ? (r.noFigura?.length ? 'no se calcula: no figura en una planilla aprobada' : 'no se calcula: falta un mes') : `${cuentan.map(m => bs(m.monto)).join(' + ') || '0'} = ${bs(r.suma)} ÷ ${r.n} = ${bs(r.promedio)}`}.</li>
        <li><b>El aguinaldo:</b> {bs(r.promedio)} ÷ 12 × {String(Number(r.tiempo.dec.toFixed(4))).replace('.', ',')} = <b>{r.falta ? (r.noFigura?.length ? 'no se calcula: no figura en una planilla aprobada' : 'no se calcula: falta un mes') : `Bs ${bs(r.aguinaldo)}`}</b>.</li>
        <li><b>Sin descuentos:</b> el líquido pagable es el aguinaldo.</li>
      </ol>
      {r.obs.length > 0 && <ul className="ag-obs">{r.obs.map((o, i) => <li key={i}><AlertTriangle size={13} /> {o}</li>)}</ul>}
    </div>
  )
}

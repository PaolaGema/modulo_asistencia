import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Check, ChevronDown, ChevronLeft, ChevronRight, Download, FileText, History, Info, Lock, Paperclip, Search, Send, Undo2, Upload, UserPlus, X, Bell } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  MES_VACIO, vigenteEn, personasDelBono, estadoMonto, mesDeReferencia, repartoDeCarga, responsablesDe,
  bonosQueCarga, bonosQueAprueba, normalizarBono,
} from '../../data/remuneracion/bonosEmpresa'
import { leerPlanilla, montoDeTexto } from '../../data/remuneracion/lectura'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { ESTADOS, ahora, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import { useArea, usePeriodos } from './useRemuneracion'
import { useConcepto } from './concepto'
import { Barrita, InfoBono, Paginacion, Persona, bs, num, sinTildes, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { PorResolver } from './PorResolver'
import { Filtro } from '../asistenciaPro/comunes'
import { BuscadorCatalogo } from './catalogoComun'
import './remuneracion.css'

/* BONOS › CARGA MENSUAL DE BONOS VARIABLES (20/10/2026; antes «Montos del mes»).

   Lo que cambia cada mes —comisiones, premios— se carga acá, bono por bono, y no en Novedades de
   la planilla: un solo lugar donde se edita (opción B, 16/10). La planilla lo muestra en «Otros
   bonos», solo para leer.

   TRES PANTALLAS, del HTML «Bonos · Ejemplo de mejora» (v3, v6 y v7):
     · RESUMEN (`CargaMensual`): todos los bonos variables del mes con su avance —con 30 bonos las
       pestañas no servían—, filtros por lo que falta o lo que espera revisión.
     · UN BONO (`CargaDeUnBono`): el nombre es un selector con buscador y flechas para pasar al
       siguiente; los responsables con su avance; las personas de a 50, con filtros y acciones en
       lote. Con 400 montos nadie escribe a mano: «Subir Excel» es el botón principal.
     · MI ESPACIO (`MiCargaDeBonos`): quien carga ve solo a su gente; quien aprueba antes de RRHH,
       lo que le enviaron.

   EL RECORRIDO DE UN MONTO de un responsable: carga → (adjunta el respaldo firmado) → (lo aprueba el
   superior) → RRHH acepta → cuenta para la planilla. Lo que carga RRHH cuenta en el acto. */

const fechaCorta = iso => (iso ? fechaHora(iso).split(' ')[0] : '')
const ESTADO_TXT = {
  falta: { t: 'Falta', c: 'borrador' }, sinMonto: { t: 'Sin descuento', c: 'borrador' }, cargado: { t: 'Cargado', c: 'aprobada' }, borrador: { t: 'Cargando', c: 'borrador' },
  esperando: { t: 'Esperando', c: 'borrador' }, porAprobar: { t: 'Por aprobar', c: 'revision' }, enviado: { t: 'Por revisar', c: 'revision' },
  aceptado: { t: 'Aceptado', c: 'aprobada' }, devuelto: { t: 'Devuelto', c: 'anulada' },
}
const Chip = ({ estado, texto }) => <span className={`rm-chip ${ESTADO_TXT[estado]?.c || 'borrador'}`}>{texto || ESTADO_TXT[estado]?.t || estado}</span>

/* Lo que se hace sobre los montos de un bono en un mes, con su renglón de historial. */
function useMesDeBono() {
  const [montos, setMontos] = useConcepto().usarMontos()
  const { currentUser } = useUser()
  const cambiar = (per, bonoId, fn, que) => setMontos(prev => {
    const mes = { ...MES_VACIO, ...(prev[per]?.[bonoId] || {}) }
    const nuevo = fn(mes)
    if (que) nuevo.historial = [{ cuando: ahora(), quien: currentUser.name, que }, ...(nuevo.historial || [])]
    return { ...prev, [per]: { ...(prev[per] || {}), [bonoId]: nuevo } }
  })
  return { montos, cambiar }
}

/* EL ESTADO DE UN BONO EN UN MES: cada persona con quién la carga y en qué está, y los totales.
   En un DESCUENTO variable (lleva categoría), lo que RRHH deja vacío no falta: es «sin descuento
   este mes» —a la mayoría no se le descuenta nada por pérdidas o atrasos—. */
function estadoDelBono(b, gente, organigrama, mes) {
  const reparto = repartoDeCarga(b, gente, organigrama)
  const vacioEsCero = b.categoria !== undefined
  const filas = gente.map(it => {
    const resp = reparto.get(it.persona.id)?.resp ?? null
    const e = estadoMonto(b, it.persona.id, mes, resp)
    return { it, resp, origen: reparto.get(it.persona.id)?.origen, ...e, ...(vacioEsCero && e.estado === 'falta' ? { estado: 'sinMonto', cuenta: true } : {}), valor: mes.montos[it.persona.id] }
  })
  const cargado = f => f.valor !== undefined && f.valor !== ''
  const cuentan = filas.filter(f => f.cuenta)
  const enCamino = filas.filter(f => !f.cuenta && cargado(f))
  const porRevisar = filas.filter(f => f.estado === 'enviado').length
  return {
    reparto, filas, cuentan: cuentan.length, enCamino: enCamino.length, faltan: filas.length - cuentan.length - enCamino.length,
    porRevisar, total: cuentan.reduce((a, f) => a + (Number(f.valor) || 0), 0), responsables: responsablesDe(reparto),
  }
}

/* LEER UN EXCEL CONTRA LA GENTE: cada fila se reconoce por el número de documento o por el
   nombre, y el monto es el último número de la fila. */
function reconocer(filas, items, puede) {
  const cargar = [], fuera = [], desconocidas = []
  for (const fila of filas) {
    const celdas = fila.map(x => String(x ?? '').trim()).filter(Boolean)
    if (!celdas.length) continue
    const monto = [...celdas].reverse().map(montoDeTexto).find(n => n !== null)
    const it = items.find(x => {
      const doc = String(x.persona.ficha?.['1.11'] || '')
      const nom = sinTildes(x.persona.name)
      return celdas.some(c => (doc && c === doc) || (c.length > 4 && (sinTildes(c) === nom || nom.includes(sinTildes(c)) || sinTildes(c).includes(nom))))
    })
    if (!it) { if (monto !== null && monto !== undefined) desconocidas.push(celdas.join(' · ')); continue }
    if (monto === null || monto === undefined) continue
    ;(puede(it.persona.id) ? cargar : fuera).push({ id: it.persona.id, nombre: it.persona.name, monto })
  }
  return { cargar, fuera, desconocidas }
}

function bajarPlantilla(bono, per, gente, mes) {
  descargarXLSX(`montos-${sinTildes(bono.nombre).replace(/[^a-z0-9]+/g, '-')}-${per}.xlsx`,
    ['Documento', 'Nombre', 'Monto'],
    gente.map(it => [it.persona.ficha?.['1.11'] || '', it.persona.name, mes.montos?.[it.persona.id] ?? '']),
    { hoja: 'Montos', numericas: new Set([2]) })
}

/* El mes que se mira: el de la URL (?mes=) o el de referencia. */
function useMesElegido() {
  const [periodos] = usePeriodos()
  const [params, setParams] = useSearchParams()
  const ref = mesDeReferencia(periodos)
  const per = params.get('mes') || ref
  const setPer = m => setParams(prev => { const n = new URLSearchParams(prev); n.set('mes', m); return n }, { replace: true })
  return { per, setPer, ref, periodos }
}

function AvisoDelMes({ per, info }) {
  if (info?.estado === 'aprobada') return <div className="est-aviso" style={{ marginBottom: 14 }}><Lock size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span>La planilla de {nombreMes(per)} está <strong>aprobada y congelada</strong>: estos montos ya se pagaron y no se cambian.</span></div>
  if (info?.estado === 'revision') return <div className="est-aviso" style={{ marginBottom: 14 }}><Info size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span>La planilla de {nombreMes(per)} está <strong>en aprobación</strong>: lo que se cambie acá entra si la devuelven al borrador y se recalcula.</span></div>
  if (!info) return <div className="est-aviso" style={{ marginBottom: 14 }}><Info size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span>La planilla de {nombreMes(per)} todavía no se generó: lo que se cargue ahora la espera.</span></div>
  return null
}

/* ═════════════════════════ EL RESUMEN DE TODOS LOS BONOS DEL MES ═════════════════════════ */
export default function CargaMensual() {
  const navigate = useNavigate()
  const k = useConcepto()
  const [bonos] = k.usarLista()
  const { montos } = useMesDeBono()
  const { per, setPer, ref, periodos } = useMesElegido()
  const { items, porId, organigrama } = usePersonasConUbicacion()
  const area = useArea()
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')
  const meses = [...new Set([ref, ...Object.keys(periodos), ...Object.keys(montos)])].sort().reverse()
  const filas = useMemo(() => bonos.filter(b => b.calculo === 'mes' && vigenteEn(b, per)).map(b => {
    const gente = personasDelBono(b, items, porId)
    const e = estadoDelBono(b, gente, organigrama, { ...MES_VACIO, ...(montos[per]?.[b.id] || {}) })
    const estado = e.faltan ? 'faltan' : e.enCamino ? 'revisar' : 'completo'
    return { b, gente, e, estado }
  }).sort((x, y) => ({ faltan: 0, revisar: 1, completo: 2 }[x.estado] - { faltan: 0, revisar: 1, completo: 2 }[y.estado]) || x.b.nombre.localeCompare(y.b.nombre)),
  [bonos, per, items, porId, organigrama, montos])
  const cuenta = k => filas.filter(x => x.estado === k).length
  const visibles = filas.filter(x => filtro === 'todos' || x.estado === filtro).filter(x => !busca || sinTildes(x.b.nombre).includes(sinTildes(busca)))
  const pag = usePaginado(visibles, 10, `${filtro}|${busca}|${per}`)
  const totalMontos = filas.reduce((a, x) => a + x.gente.length, 0)
  const cargados = filas.reduce((a, x) => a + x.e.cuentan + x.e.enCamino, 0)
  const esperan = filas.reduce((a, x) => a + x.e.porRevisar, 0)
  const limite = Math.min(...filas.filter(x => x.b.carga.modo === 'responsables').map(x => Number(x.b.carga.diaLimite) || 31), 99)

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Carga mensual de {k.unos} variables</h1>
          <p className="pl-subtitle">Los montos que cambian cada mes, {k.ejemplo}. Se cargan antes de cerrar la planilla: abra un {k.uno} para cargar o revisar.</p>
        </div>
        <label className="cfg-campo" style={{ maxWidth: 230, flex: 'none' }}>
          <span>Mes</span>
          <select value={per} onChange={e => setPer(e.target.value)}>
            {meses.map(m => <option key={m} value={m}>{nombreMes(m)}{periodos[m] ? ` · ${ESTADOS[periodos[m].estado].label.toLowerCase()}` : ''}</option>)}
          </select>
        </label>
      </div>
      <AvisoDelMes per={per} info={periodos[per]} />
      {/* Los descuentos variables con montos sin cargar o sin aceptar (11/11/2026). Solo en la de
          descuentos y en el mes de referencia, que es el que cuenta el menú. */}
      {k.tipo === 'descuento' && per === ref && <PorResolver pantalla="carga" />}

      {!filas.length ? (
        <div className="sec-card">
          <EmptyState icon={Upload} title={`No hay ${k.unos} variables en ${nombreMes(per)}`}
            description={`Acá se cargan los ${k.unos} que cambian cada mes, ${k.ejemplo}. Los fijos salen solos y no se cargan.`}
            actionLabel={`Ir al ${k.catalogo}`} onAction={() => navigate(`${k.ruta}/catalogo`)} />
        </div>
      ) : (<>
        <div className="bc-resumen">
          <div><span className="bc-r-num">{filas.length}</span><span className="bc-r-lbl">{filas.length === 1 ? `${k.uno} variable` : `${k.unos} variables`}</span></div>
          <div><span className="bc-r-num">{num(cargados)} <small>de {num(totalMontos)}</small></span><span className="bc-r-lbl">montos cargados</span></div>
          <div><span className={`bc-r-num${esperan ? ' ambar' : ''}`}>{num(esperan)}</span><span className="bc-r-lbl">enviados esperan revisión</span></div>
          {limite < 99 && <div><span className="bc-r-num">{String(limite).padStart(2, '0')}/{per.slice(5)}</span><span className="bc-r-lbl">fecha límite de los responsables</span></div>}
        </div>

        <section className="at-q-card ap-lista ct-lista">
        <div className="ap-barra ct-barra">
          <BuscadorCatalogo valor={busca} onCambio={setBusca} ph={`Buscar ${k.uno}`} />
          <Filtro valor={filtro} onCambio={setFiltro} aria="Estado" ancho={210} base="todos" opciones={[
            { valor: 'todos', etiqueta: `Todos los estados (${filas.length})` }, { valor: 'faltan', etiqueta: `Faltan montos (${cuenta('faltan')})` }, { valor: 'revisar', etiqueta: `Por revisar (${cuenta('revisar')})` }, { valor: 'completo', etiqueta: `Completos (${cuenta('completo')})` }]} />
        </div>

        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr><th>{k.Uno}</th><th>Lo cargan</th><th>Avance</th><th className="n">Por revisar</th><th className="n">Cuenta para la planilla</th><th>Estado</th><th><span className="bc-sr">Abrir</span></th></tr></thead>
            <tbody>
              {pag.visibles.map(({ b, gente, e, estado }) => (
                <tr key={b.id} className="bc-fila" onClick={() => navigate(`${k.ruta}/carga/${b.id}?mes=${per}`)} tabIndex={0} onKeyDown={ev => ev.key === 'Enter' && navigate(`${k.ruta}/carga/${b.id}?mes=${per}`)}>
                  <td><span className="bc-nom"><b>{b.nombre}</b><InfoBono titulo={b.nombre} texto={b.descripcion} /></span></td>
                  <td>{b.carga.modo === 'rrhh' ? area.firma : `${e.responsables.length} ${e.responsables.length === 1 ? 'responsable' : 'responsables'}`}</td>
                  <td><span className="bc-av-celda"><AvanceBarra e={e} ancho={110} />{num(e.cuentan + e.enCamino)}/{num(gente.length)}</span></td>
                  <td className="n">{e.porRevisar ? <b>{num(e.porRevisar)}</b> : <span className="bc-tenue">—</span>}</td>
                  <td className="n">{bs(e.total)}</td>
                  <td>{estado === 'faltan' ? <Chip estado="falta" texto={`Faltan ${num(e.faltan)}`} /> : estado === 'revisar' ? <Chip estado="enviado" /> : <Chip estado="aceptado" texto="Completo" />}</td>
                  <td className="bc-ir"><ChevronRight size={16} /></td>
                </tr>
              ))}
              {!visibles.length && <tr><td colSpan={7} className="bc-vacio">Ningún {k.uno} con este filtro.</td></tr>}
            </tbody>
          </table>
          <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {visibles.length} · primero los que tienen algo pendiente</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
        </div>
        </section>
        <p className="bc-nota">Solo aparecen los {k.unos} variables: los fijos salen solos en la planilla y no se cargan acá. Montos en bolivianos.</p>
      </>)}
    </div>
  )
}

function AvanceBarra({ e, ancho }) {
  const t = e.cuentan + e.enCamino + e.faltan || 1
  return (
    <span className="bc-avbarra" style={ancho ? { width: ancho } : undefined}>
      <i className="ok" style={{ width: `${e.cuentan / t * 100}%` }} /><i className="env" style={{ width: `${e.enCamino / t * 100}%` }} />
    </span>
  )
}

/* ═════════════════════════ UN BONO DEL MES (RRHH) ═════════════════════════ */
export function CargaDeUnBono() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { users } = useUser()
  const k = useConcepto()
  const [bonos, setBonos] = k.usarLista()
  const { montos, cambiar } = useMesDeBono()
  const { per, periodos } = useMesElegido()
  const { items, porId, organigrama } = usePersonasConUbicacion()
  const { colaboradores } = useOnboardingData()
  const delMes = bonos.filter(x => x.calculo === 'mes' && vigenteEn(x, per)).sort((x, y) => x.nombre.localeCompare(y.nombre))
  const b = delMes.find(x => x.id === id)
  const congelado = periodos[per]?.estado === 'aprobada'
  const mes = useMemo(() => ({ ...MES_VACIO, ...(montos[per]?.[id] || {}) }), [montos, per, id])
  const gente = useMemo(() => (b ? personasDelBono(b, items, porId) : []), [b, items, porId])
  const e = useMemo(() => (b ? estadoDelBono(b, gente, organigrama, mes) : null), [b, gente, organigrama, mes])
  const resumenes = useMemo(() => delMes.map(x => ({ b: x, e: estadoDelBono(x, personasDelBono(x, items, porId), organigrama, { ...MES_VACIO, ...(montos[per]?.[x.id] || {}) }) })), [delMes, items, porId, organigrama, montos, per])
  const nombre = pid => colaboradores.find(c => c.id === pid)?.name || `#${pid}`
  const quien = pid => { const it = items.find(x => x.persona.id === pid); return it ? `${it.persona.name} · ${it.puesto?.nombre || it.persona.cargo}` : nombre(pid) }
  const ir = otro => navigate(`${k.ruta}/carga/${otro}?mes=${per}`)

  if (!b) return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate(`${k.ruta}/carga?mes=${per}`)}><ChevronLeft size={15} /> Carga mensual · {nombreMes(per)}</button>
      <div className="sec-card"><EmptyState icon={Upload} title={`Este ${k.uno} no corre en el mes elegido`} description="Puede ser de otro mes, o no ser variable." actionLabel="Volver a la carga mensual" onAction={() => navigate(`${k.ruta}/carga?mes=${per}`)} /></div>
    </div>
  )
  const i = delMes.findIndex(x => x.id === id)
  return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate(`${k.ruta}/carga?mes=${per}`)}><ChevronLeft size={15} /> Carga mensual · {nombreMes(per)}</button>
      <div className="bc-sel-cab">
        <SelectorDeBono actual={b} e={e} resumenes={resumenes} onElegir={ir} />
        <div className="bc-sel-nav">
          <span className="bc-tenue">{i + 1} de {delMes.length}</span>
          <button type="button" className="bc-cuad" disabled={i <= 0} onClick={() => ir(delMes[i - 1].id)} aria-label={`${k.Uno} anterior`}><ChevronLeft size={16} /></button>
          <button type="button" className="bc-cuad" disabled={i >= delMes.length - 1} onClick={() => ir(delMes[i + 1].id)} aria-label={`${k.Uno} siguiente`}><ChevronRight size={16} /></button>
        </div>
      </div>
      <AvisoDelMes per={per} info={periodos[per]} />
      {b.descripcion && <p className="bc-desc-bono"><Info size={14} /><span>{b.descripcion}</span> <Link to={`${k.ruta}/catalogo/${b.id}`}>Editar</Link></p>}
      <DetalleDelBono key={`${b.id}-${per}`} b={b} per={per} mes={mes} e={e} gente={gente} items={items} congelado={congelado}
        cambiar={cambiar} setBonos={setBonos} nombre={nombre} quien={quien} users={users} />
    </div>
  )
}

/* EL SELECTOR: con buscador, agrupado en lo que tiene algo pendiente y lo completo (v6). */
function SelectorDeBono({ actual, e, resumenes, onElegir }) {
  const k = useConcepto()
  const [abierto, setAbierto] = useState(false)
  const [busca, setBusca] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = ev => { if (!ref.current?.contains(ev.target)) setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [abierto])
  const chip = x => (x.e.faltan ? <Chip estado="falta" texto={`${num(x.e.cuentan + x.e.enCamino)}/${num(x.e.filas.length)}`} /> : x.e.enCamino ? <Chip estado="enviado" texto="por revisar" /> : <Chip estado="aceptado" texto={`${num(x.e.cuentan)}/${num(x.e.filas.length)}`} />)
  const filtrados = resumenes.filter(x => !busca || sinTildes(x.b.nombre).includes(sinTildes(busca)))
  const pend = filtrados.filter(x => x.e.faltan || x.e.enCamino), comp = filtrados.filter(x => !x.e.faltan && !x.e.enCamino)
  return (
    <div className="bc-selector" ref={ref}>
      <button type="button" className="bc-sel-btn" aria-haspopup="listbox" aria-expanded={abierto} onClick={() => setAbierto(v => !v)}>
        <span className="bc-sel-nom">{actual.nombre}</span>{chip({ e })}<ChevronDown size={18} />
      </button>
      {abierto && (
        <div className="bc-sel-pop" role="listbox">
          <label className="bc-buscar"><Search size={14} /><input autoFocus placeholder={`Buscar entre los ${resumenes.length} ${k.unos} variables`} value={busca} onChange={ev => setBusca(ev.target.value)} /></label>
          {[['Con algo pendiente', pend], ['Completos', comp]].map(([t, l]) => l.length > 0 && (
            <div key={t}>
              <div className="bc-sel-grupo">{t} <span>{l.length}</span></div>
              {l.map(x => <button key={x.b.id} type="button" className={`bc-sel-op${x.b.id === actual.id ? ' on' : ''}`} onClick={() => { setAbierto(false); onElegir(x.b.id) }}><span>{x.b.nombre}</span>{chip(x)}</button>)}
            </div>
          ))}
          {!filtrados.length && <div className="bc-sel-mas">Ningún {k.uno} con ese nombre.</div>}
        </div>
      )}
    </div>
  )
}

function DetalleDelBono({ b, per, mes, e, gente, items, congelado, cambiar, setBonos, nombre, quien, users }) {
  const navigate = useNavigate()
  const k = useConcepto()
  const [devolviendo, setDevolviendo] = useState(null) // { resp, motivo }
  const [rechazando, setRechazando] = useState(null)
  const [verHistorial, setVerHistorial] = useState(false)
  const [lectura, setLectura] = useState(null)
  const [todosResp, setTodosResp] = useState(false)
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')
  const [suc, setSuc] = useState('')
  const [quienCarga, setQuienCarga] = useState('')
  const [elegidos, setElegidos] = useState(() => new Set())
  const [mismo, setMismo] = useState(null)
  const [aviso, setAviso] = useState('')
  const area = useArea()
  const archivo = useRef(null)
  const resp = b.carga.modo === 'responsables'
  const limite = `${String(b.carga.diaLimite || 25).padStart(2, '0')}/${per.slice(5)}`
  const pendientes = (mes.propuestas || []).filter(x => x.estado === 'pendiente')
  const envioDe = pid => mes.envios?.[pid] || { estado: 'borrador' }
  const deRRHH = pid => !e.reparto.get(pid)?.resp

  // Los responsables, primero los que esperan revisión.
  const ordenResp = { enviado: 0, porAprobar: 1, devuelto: 2, borrador: 3, aceptado: 4 }
  const responsables = e.responsables.map(r => {
    const cargados = r.ven.filter(pid => mes.montos[pid] !== undefined && mes.montos[pid] !== '').length
    return { ...r, cargados, envio: envioDe(r.personaId) }
  }).sort((x, y) => (ordenResp[x.envio.estado] ?? 3) - (ordenResp[y.envio.estado] ?? 3) || y.ven.length - x.ven.length)
  const enviados = responsables.filter(r => r.envio.estado === 'enviado')

  const aceptar = rs => cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, ...Object.fromEntries(rs.map(r => [r.personaId, { ...m.envios[r.personaId], estado: 'aceptado', cuando: ahora() }])) } }),
    rs.length === 1 ? `Aceptó los montos que envió ${nombre(rs[0].personaId)}` : `Aceptó los montos de ${rs.length} responsables: ${rs.map(r => nombre(r.personaId).split(' ')[0]).join(', ')}`)
  const devolver = () => {
    const motivo = devolviendo.motivo.trim()
    if (!motivo) return
    cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, [devolviendo.resp]: { ...m.envios[devolviendo.resp], estado: 'devuelto', cuando: ahora(), motivo, por: area.firma } } }), `Devolvió los montos a ${nombre(devolviendo.resp)}: ${motivo}`)
    setDevolviendo(null)
  }
  const recordar = pids => {
    cambiar(per, b.id, m => m, `Le recordó la fecha límite (${limite}) a ${pids.map(pid => nombre(pid).split(' ')[0]).join(', ')}`)
    setAviso(`Recordatorio enviado a ${pids.length === 1 ? nombre(pids[0]) : `${pids.length} responsables`}. Queda en el historial.`)
  }
  const ponerMonto = (pid, v) => cambiar(per, b.id, m => ({ ...m, montos: { ...m.montos, [pid]: v === '' ? '' : Number(v) }, cargadoPor: { ...m.cargadoPor, [pid]: area.firma } }))
  const anotarMonto = (pid, antes, v) => String(antes ?? '') !== String(v ?? '') && cambiar(per, b.id, m => m, `Cargó el monto de ${nombre(pid)}: ${antes === undefined || antes === '' ? '—' : bs(antes)} → ${v === '' ? '—' : bs(Number(v))}`)
  const aceptarPropuesta = x => {
    setBonos(prev => prev.map(y => (y.id !== b.id ? y : {
      ...y,
      // Si la lista viene de un Excel (08/12/2026), se suma a esa lista: es la que decide.
      asignacion: y.asignacion.modo === 'excel'
        ? { ...y.asignacion, excel: { ...y.asignacion.excel, personas: [...new Set([...(y.asignacion.excel?.personas || []), x.personaId])] } }
        : { ...y.asignacion, personas: [...new Set([...(y.asignacion.personas || []), x.personaId])], excluidas: (y.asignacion.excluidas || []).filter(z => z !== x.personaId) },
      carga: { ...y.carga, cambios: { ...(normalizarBono(y).carga.cambios), [x.personaId]: x.porId } },
      historial: [{ cuando: ahora(), quien: area.firma, que: `Sumó a ${nombre(x.personaId)} (propuesta de ${x.por})` }, ...(y.historial || [])],
    })))
    cambiar(per, b.id, m => ({ ...m, montos: { ...m.montos, [x.personaId]: x.monto }, cargadoPor: { ...m.cargadoPor, [x.personaId]: x.por },
      propuestas: m.propuestas.map(z => (z.id === x.id ? { ...z, estado: 'aceptada' } : z)) }), `Aceptó la propuesta de ${x.por}: sumar a ${nombre(x.personaId)} con Bs ${bs(x.monto)}`)
  }
  const rechazarPropuesta = () => {
    const motivo = rechazando.motivo.trim()
    if (!motivo) return
    const x = pendientes.find(z => z.id === rechazando.id)
    cambiar(per, b.id, m => ({ ...m, propuestas: m.propuestas.map(z => (z.id === x.id ? { ...z, estado: 'rechazada', respuesta: motivo } : z)) }), `Rechazó la propuesta de ${x.por} (${nombre(x.personaId)}): ${motivo}`)
    setRechazando(null)
  }
  async function subir(ev) {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    try {
      const r = reconocer(await leerPlanilla(f), items, pid => gente.some(it => it.persona.id === pid) && deRRHH(pid))
      r.ajenas = r.fuera.filter(x => gente.some(it => it.persona.id === x.id))
      r.fuera = r.fuera.filter(x => !gente.some(it => it.persona.id === x.id))
      if (r.cargar.length) {
        cambiar(per, b.id, m => ({ ...m,
          montos: { ...m.montos, ...Object.fromEntries(r.cargar.map(x => [x.id, x.monto])) },
          cargadoPor: { ...m.cargadoPor, ...Object.fromEntries(r.cargar.map(x => [x.id, area.firma])) } }),
        `Subió «${f.name}»: ${r.cargar.length} ${r.cargar.length === 1 ? 'monto' : 'montos'}`)
      }
      setLectura({ archivo: f.name, ...r })
    } catch (err) {
      setLectura({ archivo: f.name, error: err.message || 'No se pudo leer el archivo' })
    }
  }

  // Las personas: filtros, buscador, de a 50 y selección para actuar en lote.
  const enRevision = f => f.estado === 'enviado' || f.estado === 'porAprobar'
  const filasF = e.filas
    .filter(f => filtro === 'todos' || (filtro === 'faltan' && (f.estado === 'falta' || f.estado === 'esperando')) || (filtro === 'revision' && enRevision(f)) || (filtro === 'listos' && f.cuenta))
    .filter(f => !suc || f.it.ub?.sucursal === suc)
    .filter(f => !quienCarga || (quienCarga === 'rrhh' ? !f.resp : String(f.resp) === quienCarga))
    .filter(f => !busca || sinTildes(`${f.it.persona.name} ${f.it.persona.ficha?.['1.11'] || ''}`).includes(sinTildes(busca)))
  const pag = usePaginado(filasF, 50, `${filtro}|${suc}|${quienCarga}|${busca}`)
  const sucursales = [...new Map(gente.filter(it => it.ub?.sucursal).map(it => [it.ub.sucursal, it.ub.nombres.sucursal])).entries()]
  const elegidasRRHH = [...elegidos].filter(deRRHH)
  const respDeElegidos = [...new Set([...elegidos].map(pid => e.reparto.get(pid)?.resp).filter(Boolean))]
  const toggle = pid => setElegidos(s => { const n = new Set(s); n.has(pid) ? n.delete(pid) : n.add(pid); return n })
  const todosPagina = pag.visibles.length > 0 && pag.visibles.every(f => elegidos.has(f.it.persona.id))
  const exportar = () => {
    const sel = e.filas.filter(f => elegidos.has(f.it.persona.id))
    descargarXLSX(`montos-${sinTildes(b.nombre).replace(/[^a-z0-9]+/g, '-')}-${per}-seleccion.xlsx`, ['Documento', 'Nombre', 'Sucursal', 'Lo carga', 'Monto', 'Estado'],
      sel.map(f => [f.it.persona.ficha?.['1.11'] || '', f.it.persona.name, f.it.ub?.nombres?.sucursal || '', f.resp ? nombre(f.resp) : area.firma, f.valor ?? '', ESTADO_TXT[f.estado]?.t || f.estado]),
      { hoja: 'Montos', numericas: new Set([4]) })
  }
  const aplicarMismo = () => {
    const v = Number(mismo)
    if (!(v >= 0) || !elegidasRRHH.length) return
    cambiar(per, b.id, m => ({ ...m, montos: { ...m.montos, ...Object.fromEntries(elegidasRRHH.map(pid => [pid, v])) }, cargadoPor: { ...m.cargadoPor, ...Object.fromEntries(elegidasRRHH.map(pid => [pid, area.firma])) } }),
      `Puso Bs ${bs(v)} a ${elegidasRRHH.length} ${elegidasRRHH.length === 1 ? 'persona' : 'personas'} de una vez`)
    setMismo(null)
  }
  const demoDe = pid => users.find(u => u.colaboradorId === pid)

  return (<>
    <div className="bc-avance">
      <AvanceBarra e={e} />
      <div className="bc-av-ley">
        <span><i className="bc-pt ok" />{resp ? 'Aceptados' : 'Cargados'} <b>{num(e.cuentan)}</b></span>
        {resp && <span><i className="bc-pt env" />Enviados sin aceptar <b>{num(e.enCamino)}</b></span>}
        <span><i className="bc-pt falta" />Faltan <b>{num(e.faltan)}</b></span>
        <span className="bc-av-tot">Cuenta para la planilla: <b>Bs {bs(e.total)}</b>{resp && <> · fecha límite <b>{limite}</b></>}</span>
      </div>
    </div>

    {aviso && <div className="est-aviso" style={{ marginBottom: 12 }}><Bell size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span style={{ flex: 1 }}>{aviso}</span><button className="cfg-ico" onClick={() => setAviso('')} aria-label="Cerrar"><X size={14} /></button></div>}

    {resp && responsables.length > 0 && (
      <section className="bc-caja">
        <div className="bc-caja-cab">
          <b>Responsables</b> <span className="bc-tenue">· {responsables.length}{enviados.length ? ` · ${enviados.length} ${enviados.length === 1 ? 'envió y espera' : 'enviaron y esperan'} revisión` : ''}</span>
          {!congelado && enviados.length > 1 && <button className="pl-btn-save bc-chico" onClick={() => aceptar(enviados)}><Check size={14} /> Aceptar los {enviados.length} enviados</button>}
        </div>
        <div className="bc-tabla-x sin-borde">
          <table className="bc-tb chica">
            <thead><tr><th>Responsable</th><th>Avance</th><th>Estado</th><th>Respaldo</th><th /></tr></thead>
            <tbody>
              {(todosResp ? responsables : responsables.slice(0, 5)).map(r => {
                const it = items.find(x => x.persona.id === r.personaId)
                const est = r.envio.estado
                const demo = demoDe(r.personaId)
                const aprob = b.carga.aprobacion
                return (
                  <tr key={r.personaId}>
                    <td>{it ? <Persona persona={it.persona} sub={it.puesto?.nombre || it.persona.cargo} /> : nombre(r.personaId)}</td>
                    <td><span className="bc-carga"><Barrita pct={r.cargados / r.ven.length * 100} tono={r.cargados < r.ven.length ? 'ambar' : 'ok'} ancho={96} /><small>{r.cargados} de {r.ven.length}</small></span></td>
                    <td>
                      <Chip estado={est === 'borrador' ? (r.cargados ? 'borrador' : 'esperando') : est}
                        texto={est === 'enviado' ? `Enviado el ${fechaCorta(r.envio.cuando)}` : est === 'aceptado' ? `Aceptado el ${fechaCorta(r.envio.cuando)}` : est === 'porAprobar' ? `Lo aprueba ${nombre(aprob.personaId).split(' ')[0]}` : undefined} />
                      {est === 'devuelto' && <small className="bc-motivo">«{r.envio.motivo}»</small>}
                    </td>
                    <td>{r.envio.respaldo ? <Respaldo r={r.envio.respaldo} /> : b.carga.pideRespaldo ? <span className="bc-tenue">Todavía no</span> : <span className="bc-tenue">No se pide</span>}</td>
                    <td className="bc-acc-fila">
                      {!congelado && est === 'enviado' && <>
                        <button className="bc-link-x" onClick={() => setDevolviendo({ resp: r.personaId, motivo: '' })}>Devolver</button>
                        <button className="pl-btn-cancel bc-chico" onClick={() => aceptar([r])}><Check size={13} /> Aceptar</button>
                      </>}
                      {!congelado && (est === 'borrador' || est === 'devuelto') && <button className="bc-link-x" onClick={() => recordar([r.personaId])}>Recordar</button>}
                      {demo && <button className="rm-demo" onClick={() => navigate(`${k.miEspacio}?como=${demo.id}`)} title="Solo en el prototipo: entra como esta persona en Mi espacio">Demo · ver como {demo.name.split(' ')[0]}</button>}
                      {est === 'porAprobar' && demoDe(aprob.personaId) && <button className="rm-demo" onClick={() => navigate(`${k.miEspacio}?como=${demoDe(aprob.personaId).id}`)} title="Solo en el prototipo">Demo · ver como {demoDe(aprob.personaId).name.split(' ')[0]}</button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {responsables.length > 5 && <div className="bc-pie">Mostrando {todosResp ? responsables.length : 5} de {responsables.length} · <button type="button" className="bc-link" onClick={() => setTodosResp(v => !v)}>{todosResp ? 'Ver menos' : 'Ver todos'}</button> · primero los que esperan revisión</div>}
        </div>
      </section>
    )}
    {devolviendo && (
      <div className="bn-inline" style={{ marginBottom: 14 }}>
        <label className="cfg-campo" style={{ display: 'block' }}>
          <span>¿Qué tiene que corregir {nombre(devolviendo.resp).split(' ')[0]}?</span>
          <textarea rows={2} autoFocus value={devolviendo.motivo} onChange={ev => setDevolviendo(d => ({ ...d, motivo: ev.target.value }))} placeholder="Por ejemplo: la comisión de Daniela no coincide con el reporte de ventas" style={{ width: '100%', marginTop: 6 }} />
        </label>
        <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
          <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
          <button className="pl-btn-save" disabled={!devolviendo.motivo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver</button>
        </div>
      </div>
    )}

    {pendientes.length > 0 && (
      <section className="bc-caja">
        <div className="bc-caja-cab"><b>Propuestas para sumar al {k.uno}</b> <span className="bc-tenue">· {pendientes.length}</span></div>
        <div className="bc-caja-cuerpo">
          {pendientes.map(x => (
            <div key={x.id} className="bn-envio">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{nombre(x.personaId)}</b> · Bs {bs(x.monto)}
                <div className="pll-tenue" style={{ fontSize: 12 }}>Lo propone {x.porId ? quien(x.porId) : x.por}: «{x.motivo}»</div>
              </div>
              {!congelado && (<>
                <button className="pl-btn-cancel" onClick={() => setRechazando({ id: x.id, motivo: '' })}><X size={14} /> Rechazar</button>
                <button className="pl-btn-save" onClick={() => aceptarPropuesta(x)}><Check size={14} /> Sumar al {k.uno}</button>
              </>)}
            </div>
          ))}
          {rechazando && (
            <div className="bn-inline">
              <label className="cfg-campo" style={{ display: 'block' }}>
                <span>¿Por qué no se suma?</span>
                <textarea rows={2} autoFocus value={rechazando.motivo} onChange={ev => setRechazando(d => ({ ...d, motivo: ev.target.value }))} style={{ width: '100%', marginTop: 6 }} />
              </label>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
                <button className="pl-btn-cancel" onClick={() => setRechazando(null)}>Cancelar</button>
                <button className="pl-btn-save" disabled={!rechazando.motivo.trim()} onClick={rechazarPropuesta}>Rechazar</button>
              </div>
            </div>
          )}
        </div>
      </section>
    )}

    <div className="bc-barra">
      <div className="bc-filtros">
        {[['todos', 'Todos', e.filas.length], ['faltan', 'Faltan', e.filas.filter(f => f.estado === 'falta' || f.estado === 'esperando').length], ['revision', 'En revisión', e.filas.filter(enRevision).length], ['listos', resp ? 'Aceptados' : 'Cargados', e.cuentan]].map(([k, t, n]) => (
          <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{num(n)}</b></button>
        ))}
        {sucursales.length > 1 && <select className={`bc-fil-sel${suc ? ' on' : ''}`} value={suc} onChange={ev => setSuc(ev.target.value)} aria-label="Sucursal"><option value="">Sucursal</option>{sucursales.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>}
        {resp && <select className={`bc-fil-sel${quienCarga ? ' on' : ''}`} value={quienCarga} onChange={ev => setQuienCarga(ev.target.value)} aria-label="Quién carga"><option value="">Lo carga</option><option value="rrhh">{area.firma}</option>{e.responsables.map(r => <option key={r.personaId} value={r.personaId}>{nombre(r.personaId)}</option>)}</select>}
      </div>
      <div className="bc-acc">
        <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o documento" value={busca} onChange={ev => setBusca(ev.target.value)} /></label>
        {!congelado && <>
          <button className="pl-btn-cancel bc-chico" onClick={() => bajarPlantilla(b, per, gente, mes)}><Download size={14} /> Plantilla</button>
          <button className="pl-btn-save bc-chico" onClick={() => archivo.current?.click()}><Upload size={14} /> Subir Excel</button>
          <input ref={archivo} type="file" accept=".xlsx,.csv" hidden onChange={subir} />
        </>}
      </div>
    </div>
    {lectura && <ResumenLectura lectura={lectura} onCerrar={() => setLectura(null)} quien="RRHH" />}

    <div className="bc-tabla-x">
      <table className="bc-tb">
        <thead><tr>
          <th className="bc-chk"><input type="checkbox" checked={todosPagina} onChange={ev => setElegidos(s => { const n = new Set(s); pag.visibles.forEach(f => (ev.target.checked ? n.add(f.it.persona.id) : n.delete(f.it.persona.id))); return n })} aria-label="Elegir todos los de esta página" /></th>
          <th>Colaborador</th><th>Sucursal</th><th>Lo carga</th><th className="n">Monto</th><th>Estado</th>
        </tr></thead>
        <tbody>
          {pag.visibles.map(f => {
            const pid = f.it.persona.id
            const editable = !congelado && !f.resp
            return (
              <tr key={pid} className={elegidos.has(pid) ? 'bc-elegida' : ''}>
                <td className="bc-chk"><input type="checkbox" checked={elegidos.has(pid)} onChange={() => toggle(pid)} aria-label={`Elegir a ${f.it.persona.name}`} /></td>
                <td><Persona persona={f.it.persona} sub={f.it.puesto?.nombre || f.it.persona.cargo} /></td>
                <td>{f.it.ub?.nombres?.sucursal || <span className="bc-tenue">—</span>}</td>
                <td>{f.resp ? nombre(f.resp) : <span className="bc-tenue">{area.firma}{f.origen === 'propio' ? ' · su propio monto' : f.origen === 'sinJefe' ? ' · sin jefe' : ''}</span>}</td>
                <td className="n">
                  {editable
                    ? <MontoInput valor={f.valor} onCambiar={v => ponerMonto(pid, v)} onAnotar={(antes, v) => anotarMonto(pid, antes, v)} etiqueta={`Monto de ${f.it.persona.name}`} />
                    : f.valor !== undefined && f.valor !== '' ? bs(f.valor) : <span className="bc-tenue">—</span>}
                </td>
                <td><Chip estado={f.estado} /></td>
              </tr>
            )
          })}
          {!filasF.length && <tr><td colSpan={6} className="bc-vacio">Nadie con este filtro.</td></tr>}
        </tbody>
      </table>
      <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {num(filasF.length)}</span><Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} /><span className="bc-tenue">50 por página</span></div>
    </div>

    {elegidos.size > 0 && (
      <div className="bc-lote" role="region" aria-label="Acciones en lote">
        <b>{elegidos.size} {elegidos.size === 1 ? 'elegida' : 'elegidas'}</b>
        {!congelado && (mismo === null
          ? <button className="bc-lote-btn" disabled={!elegidasRRHH.length} title={elegidasRRHH.length ? undefined : 'Las elegidas las carga su responsable'} onClick={() => setMismo('')}>Poner el mismo monto{elegidasRRHH.length && elegidasRRHH.length < elegidos.size ? ` (${elegidasRRHH.length} de ${area.firma})` : ''}</button>
          : <span className="bc-lote-in"><input type="number" min="0" step="0.01" autoFocus value={mismo} onChange={ev => setMismo(ev.target.value)} placeholder="Bs" aria-label="Monto para las elegidas" /><button className="bc-lote-btn" disabled={mismo === ''} onClick={aplicarMismo}>Poner</button><button className="bc-lote-x" onClick={() => setMismo(null)}>Cancelar</button></span>)}
        {!congelado && respDeElegidos.length > 0 && <button className="bc-lote-btn" onClick={() => recordar(respDeElegidos)}>Recordar a su responsable</button>}
        <button className="bc-lote-btn" onClick={exportar}><Download size={13} /> Exportar</button>
        <button className="bc-lote-x" onClick={() => setElegidos(new Set())}>Quitar selección</button>
      </div>
    )}

    <div className="pg-pie">
      <button className="pl-btn-cancel" onClick={() => setVerHistorial(v => !v)}><History size={14} /> {verHistorial ? 'Ocultar historial' : `Historial (${(mes.historial || []).length})`}</button>
      <span className="cfg-editar-nota">Si la planilla de {nombreMes(per)} ya está generada, avisa que cambiaron los datos y toma estos montos al recalcular.</span>
    </div>
    {verHistorial && (
      <ul className="bn-historial">
        {(mes.historial || []).map((h, i) => <li key={i}><span>{fechaHora(h.cuando)}</span> <b>{h.quien}</b> {h.que}</li>)}
        {!mes.historial?.length && <li className="pll-tenue">Sin movimientos todavía.</li>}
      </ul>
    )}
  </>)
}

/* El respaldo adjunto: nombre y tamaño; se abre si el prototipo pudo guardar el archivo. */
export function Respaldo({ r }) {
  const kb = r.tamano ? `${Math.max(1, Math.round(r.tamano / 1024))} KB` : ''
  return r.url
    ? <a className="bc-respaldo" href={r.url} target="_blank" rel="noreferrer" download={r.nombre}><FileText size={13} /> {r.nombre} <small>{kb}</small></a>
    : <span className="bc-respaldo" title="En el prototipo solo se guarda el nombre de los archivos grandes"><FileText size={13} /> {r.nombre} <small>{kb}</small></span>
}

function MontoInput({ valor, onCambiar, onAnotar, etiqueta, disabled }) {
  const [antes, setAntes] = useState(null)
  return (
    <input type="number" min="0" step="0.01" className="bn-monto" disabled={disabled} value={valor ?? ''}
      onFocus={() => setAntes(valor)} onChange={ev => onCambiar(ev.target.value)}
      onBlur={ev => { onAnotar?.(antes, ev.target.value); setAntes(null) }} aria-label={etiqueta} />
  )
}

function ResumenLectura({ lectura: l, onCerrar, quien }) {
  const k = useConcepto()
  const area = useArea()
  return (
    <div className={`est-aviso${l.error ? ' alerta' : ''}`} style={{ margin: '0 0 12px', display: 'block' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        {l.error ? <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> : <Upload size={15} style={{ flexShrink: 0, marginTop: 2 }} />}
        <div style={{ flex: 1, fontSize: 13 }}>
          <b>«{l.archivo}»</b>{l.error ? `: ${l.error}.` : `: se ${l.cargar.length === 1 ? 'cargó un monto' : `cargaron ${l.cargar.length} montos`}.`}
          {!l.error && l.propuestas > 0 && <div>{l.propuestas === 1 ? 'Una persona no está en su lista: quedó como propuesta' : `${l.propuestas} personas no están en su lista: quedaron como propuestas`} para que decida {area.por}.</div>}
          {!l.error && l.fuera?.length > 0 && quien === 'RRHH' && <div>No están en este {k.uno} y no se cargaron: {l.fuera.map(x => x.nombre).join(', ')}. Para sumarlos, edite el {k.uno} en el {k.catalogo}.</div>}
          {!l.error && l.ajenas?.length > 0 && <div>Los carga su responsable y no se tocaron: {l.ajenas.map(x => x.nombre).join(', ')}.</div>}
          {!l.error && l.desconocidas?.length > 0 && <div>{l.desconocidas.length === 1 ? 'No se reconoció una fila' : `No se reconocieron ${l.desconocidas.length} filas`}: {l.desconocidas.slice(0, 3).join(' / ')}{l.desconocidas.length > 3 ? '…' : ''}</div>}
        </div>
        <button className="cfg-ico" onClick={onCerrar} aria-label="Cerrar"><X size={14} /></button>
      </div>
    </div>
  )
}

/* ═════════════════════════ MI ESPACIO › CARGA MENSUAL DE BONOS ═════════════════════════
   Quien carga ve solo a su gente; quien aprueba antes de RRHH, lo que le enviaron. */
export function MiCargaDeBonos() {
  const navigate = useNavigate()
  const { currentUser, users, setCurrentUser } = useUser()
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    const como = users.find(u => u.id === Number(params.get('como')))
    if (!como) return
    setCurrentUser(como)
    setParams({}, { replace: true })
  }, [params, users, setCurrentUser, setParams])
  const k = useConcepto()
  const [bonos] = k.usarLista()
  const [periodos] = usePeriodos()
  const { montos, cambiar } = useMesDeBono()
  const { items, porId, organigrama } = usePersonasConUbicacion()
  const per = mesDeReferencia(periodos)
  const yo = currentUser.colaboradorId
  const mios = bonosQueCarga(bonos, yo, items, organigrama, porId).filter(b => vigenteEn(b, per))
  const aprueba = bonosQueAprueba(bonos, yo).filter(b => vigenteEn(b, per))
  const rrhh = users.find(u => u.role === 'admin' && u.id !== currentUser.id) || users.find(u => u.role === 'admin')
  const congelado = periodos[per]?.estado === 'aprobada'
  const area = useArea()

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Carga mensual de {k.unos}</h1>
          <p className="pl-subtitle">{mios.length ? `${area.suj} le pide los montos de ${nombreMes(per)} de las personas a su cargo. Acá ve solo a su gente y solo esos ${k.unos}; cuando termine, envíelos.` : `Lo que le enviaron para aprobar en ${nombreMes(per)}, antes de que llegue ${area.a}.`}</p>
        </div>
        {rrhh && <button className="rm-demo" onClick={() => { setCurrentUser(rrhh); setTimeout(() => navigate(`${k.ruta}/carga`), 0) }} title="Solo en el prototipo">Demo · volver a la cuenta de planillas</button>}
      </div>
      {!mios.length && !aprueba.length && (
        <div className="sec-card"><EmptyState icon={Upload} title="No tiene montos por cargar ni por aprobar" description={`Cuando sea responsable de un ${k.uno} variable, o quien lo aprueba, aparecen acá cada mes.`} /></div>
      )}
      {aprueba.map(b => {
        const gente = personasDelBono(b, items, porId)
        const mes = { ...MES_VACIO, ...(montos[per]?.[b.id] || {}) }
        return <BonoQueApruebo key={b.id} b={b} per={per} mes={mes} gente={gente} items={items} organigrama={organigrama} cambiar={cambiar} congelado={congelado} />
      })}
      {mios.map(b => {
        const gente = personasDelBono(b, items, porId)
        return <BonoQueCargo key={b.id} bono={b} per={per} yo={yo} quien={currentUser.name} items={items} gente={gente} organigrama={organigrama}
          mes={{ ...MES_VACIO, ...(montos[per]?.[b.id] || {}) }} cambiar={cambiar} congelado={congelado} />
      })}
    </div>
  )
}

/* QUIEN APRUEBA: lo que le enviaron los responsables, con su respaldo. Aprobar lo pasa a RRHH;
   devolver lo vuelve al responsable con un motivo. */
function BonoQueApruebo({ b, per, mes, gente, items, organigrama, cambiar, congelado }) {
  const k = useConcepto()
  const [devolviendo, setDevolviendo] = useState(null)
  const area = useArea()
  const e = estadoDelBono(b, gente, organigrama, mes)
  const nombre = pid => items.find(it => it.persona.id === pid)?.persona.name || `#${pid}`
  const porAprobar = e.responsables.filter(r => mes.envios?.[r.personaId]?.estado === 'porAprobar')
  const aprobar = r => cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, [r.personaId]: { ...m.envios[r.personaId], estado: 'enviado', aprobo: { cuando: ahora() } } } }), `Aprobó los montos de ${nombre(r.personaId)} y los pasó ${area.a}`)
  const devolver = () => {
    const motivo = devolviendo.motivo.trim()
    if (!motivo) return
    cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, [devolviendo.resp]: { ...m.envios[devolviendo.resp], estado: 'devuelto', cuando: ahora(), motivo, por: 'superior' } } }), `Devolvió los montos a ${nombre(devolviendo.resp)}: ${motivo}`)
    setDevolviendo(null)
  }
  return (
    <section className="cfg-card" style={{ marginBottom: 18 }}>
      <h2 className="cfg-tit">Para aprobar · {b.nombre} · {nombreMes(per)}</h2>
      <p className="cfg-desc">{porAprobar.length ? `${porAprobar.length === 1 ? 'Un responsable le envió' : `${porAprobar.length} responsables le enviaron`} sus montos. Lo que apruebe pasa ${area.a}.` : `No tiene nada pendiente de aprobar en este ${k.uno}.`}</p>
      {porAprobar.map(r => {
        const total = r.ven.reduce((a, pid) => a + (Number(mes.montos[pid]) || 0), 0)
        const env = mes.envios[r.personaId]
        return (
          <div key={r.personaId} className="bn-envio" style={{ marginTop: 8 }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <b>{nombre(r.personaId)}</b> · {r.ven.length} {r.ven.length === 1 ? 'persona' : 'personas'} · Bs {bs(total)}
              <div className="pll-tenue" style={{ fontSize: 12 }}>{r.ven.map(pid => `${nombre(pid).split(' ')[0]}: ${bs(Number(mes.montos[pid]) || 0)}`).join(' · ')}</div>
            </div>
            {env.respaldo && <Respaldo r={env.respaldo} />}
            {!congelado && <>
              <button className="pl-btn-cancel" onClick={() => setDevolviendo({ resp: r.personaId, motivo: '' })}><Undo2 size={14} /> Devolver</button>
              <button className="pl-btn-save" onClick={() => aprobar(r)}><Check size={14} /> Aprobar</button>
            </>}
          </div>
        )
      })}
      {devolviendo && (
        <div className="bn-inline">
          <label className="cfg-campo" style={{ display: 'block' }}>
            <span>¿Qué tiene que corregir {nombre(devolviendo.resp).split(' ')[0]}?</span>
            <textarea rows={2} autoFocus value={devolviendo.motivo} onChange={ev => setDevolviendo(d => ({ ...d, motivo: ev.target.value }))} style={{ width: '100%', marginTop: 6 }} />
          </label>
          <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
            <button className="pl-btn-cancel" onClick={() => setDevolviendo(null)}>Cancelar</button>
            <button className="pl-btn-save" disabled={!devolviendo.motivo.trim()} onClick={devolver}><Undo2 size={14} /> Devolver</button>
          </div>
        </div>
      )}
    </section>
  )
}

function BonoQueCargo({ bono: b, per, yo, quien, items, gente, organigrama, mes, cambiar, congelado }) {
  const k = useConcepto()
  const [proponer, setProponer] = useState(null)
  const [lectura, setLectura] = useState(null)
  const area = useArea()
  const archivo = useRef(null)
  const pdf = useRef(null)
  const reparto = useMemo(() => repartoDeCarga(b, gente, organigrama), [b, gente, organigrama])
  const mia = gente.filter(it => reparto.get(it.persona.id)?.resp === yo)
  const propio = gente.find(it => it.persona.id === yo)
  const envio = mes.envios?.[yo] || { estado: 'borrador' }
  const abierto = !congelado && (envio.estado === 'borrador' || envio.estado === 'devuelto')
  const enBono = new Set(gente.map(it => it.persona.id))
  const faltan = mia.filter(it => mes.montos[it.persona.id] === undefined || mes.montos[it.persona.id] === '')
  const misPropuestas = (mes.propuestas || []).filter(x => x.porId === yo)
  const limite = `${String(b.carga.diaLimite || 25).padStart(2, '0')}/${per.slice(5)}/${per.slice(0, 4)}`
  const nombre = pid => items.find(it => it.persona.id === pid)?.persona.name || `#${pid}`
  const aprob = b.carga.aprobacion
  const faltaPdf = b.carga.pideRespaldo && !envio.respaldo
  const quienPropio = reparto.get(yo)?.resp ? nombre(reparto.get(yo).resp) : area.por

  const poner = (pid, v) => cambiar(per, b.id, m => ({ ...m, montos: { ...m.montos, [pid]: v === '' ? '' : Number(v) }, cargadoPor: { ...m.cargadoPor, [pid]: quien } }))
  const anotar = (pid, antes, v) => String(antes ?? '') !== String(v ?? '') && cambiar(per, b.id, m => m, `Cargó el monto de ${nombre(pid)}: ${antes === undefined || antes === '' ? '—' : bs(antes)} → ${v === '' ? '—' : bs(Number(v))}`)
  const enviar = () => cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, [yo]: { ...m.envios[yo], estado: aprob.activa ? 'porAprobar' : 'enviado', cuando: ahora(), motivo: undefined } } }),
    `Envió los montos ${aprob.activa ? `a ${nombre(aprob.personaId)} para que los apruebe` : area.a} (${mia.length} ${mia.length === 1 ? 'persona' : 'personas'})`)
  async function adjuntar(ev) {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    // En el prototipo, el archivo se guarda en el navegador solo si es chico; si no, su nombre.
    const url = f.size <= 400 * 1024 ? await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f) }) : null
    cambiar(per, b.id, m => ({ ...m, envios: { ...m.envios, [yo]: { ...(m.envios[yo] || { estado: 'borrador' }), respaldo: { nombre: f.name, tamano: f.size, url } } } }), `Adjuntó el respaldo «${f.name}»`)
  }
  const guardarPropuesta = () => {
    const x = { id: `p${Date.now().toString(36)}`, personaId: Number(proponer.personaId), monto: Number(proponer.monto), motivo: proponer.motivo.trim(), por: quien, porId: yo, estado: 'pendiente' }
    cambiar(per, b.id, m => ({ ...m, propuestas: [...(m.propuestas || []), x] }), `Propuso sumar a ${nombre(x.personaId)} con Bs ${bs(x.monto)}: ${x.motivo}`)
    setProponer(null)
  }
  async function subir(ev) {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    try {
      const misIds = new Set(mia.map(it => it.persona.id))
      const l = reconocer(await leerPlanilla(f), items, pid => misIds.has(pid))
      const nuevas = l.fuera.filter(x => x.id !== yo && !enBono.has(x.id))
      cambiar(per, b.id, m => ({ ...m,
        montos: { ...m.montos, ...Object.fromEntries(l.cargar.map(x => [x.id, x.monto])) },
        cargadoPor: { ...m.cargadoPor, ...Object.fromEntries(l.cargar.map(x => [x.id, quien])) },
        propuestas: [...(m.propuestas || []), ...nuevas.map((x, i) => ({ id: `p${Date.now().toString(36)}${i}`, personaId: x.id, monto: x.monto, motivo: `Venía en «${f.name}»`, por: quien, porId: yo, estado: 'pendiente' }))] }),
      `Subió «${f.name}»: ${l.cargar.length} ${l.cargar.length === 1 ? 'monto' : 'montos'}${nuevas.length ? ` y ${nuevas.length === 1 ? 'una propuesta' : `${nuevas.length} propuestas`}` : ''}`)
      setLectura({ archivo: f.name, cargar: l.cargar, propuestas: nuevas.length, desconocidas: l.desconocidas, ajenas: l.fuera.filter(x => x.id === yo || (enBono.has(x.id) && !misIds.has(x.id))) })
    } catch (err) {
      setLectura({ archivo: f.name, error: err.message || 'No se pudo leer el archivo' })
    }
  }

  return (
    <section className="cfg-card" style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <h2 className="cfg-tit">{b.nombre} · {nombreMes(per)}</h2>
          {b.descripcion && <p className="cfg-desc" style={{ margin: '0 0 4px' }}>{b.descripcion}</p>}
          <p className="cfg-desc" style={{ marginBottom: 0 }}>
            {envio.estado === 'porAprobar' ? `Enviado el ${fechaCorta(envio.cuando)}. Lo está revisando ${nombre(aprob.personaId)}; después pasa ${area.a}.`
              : envio.estado === 'enviado' ? `Enviado el ${fechaCorta(envio.cuando)}. ${area.suj} lo está revisando.`
              : envio.estado === 'aceptado' ? `${area.suj} lo aceptó el ${fechaCorta(envio.cuando)}. Ya está en la planilla.`
              : `Fecha límite: ${limite}. ${faltan.length ? `Faltan ${faltan.length} de ${mia.length}.` : 'Ya están todos: se pueden enviar.'}`}
          </p>
        </div>
        <Chip estado={envio.estado === 'borrador' ? 'borrador' : envio.estado} />
      </div>
      {envio.estado === 'devuelto' && (
        <div className="est-aviso alerta" style={{ marginTop: 12 }}>
          <Undo2 size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>Devuelto por {envio.por === 'superior' ? nombre(aprob.personaId) : area.por}:</strong> «{envio.motivo}». Corríjalo y vuelva a enviarlo.</span>
        </div>
      )}
      {lectura && <ResumenLectura lectura={lectura} onCerrar={() => setLectura(null)} quien="responsable" />}

      <div style={{ overflowX: 'auto', marginTop: 14 }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr><th>Colaborador</th><th className="num">Monto (Bs)</th></tr></thead>
          <tbody>
            {mia.map(it => (
              <tr key={it.persona.id}>
                <td><Persona persona={it.persona} /></td>
                <td className="num">
                  {abierto
                    ? <MontoInput valor={mes.montos[it.persona.id]} onCambiar={v => poner(it.persona.id, v)} onAnotar={(a, v) => anotar(it.persona.id, a, v)} etiqueta={`Monto de ${it.persona.name}`} />
                    : mes.montos[it.persona.id] !== undefined && mes.montos[it.persona.id] !== '' ? bs(mes.montos[it.persona.id]) : '—'}
                </td>
              </tr>
            ))}
            {/* SU PROPIA FILA, BLOQUEADA: nadie se carga plata a sí mismo. */}
            {propio && (
              <tr className="bn-propia">
                <td><Persona persona={propio.persona} /></td>
                <td className="num"><span className="pll-tenue" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><Lock size={12} /> Su monto lo carga {quienPropio}</span></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {b.carga.pideRespaldo && (
        <div className={`bc-respaldo-caja${faltaPdf ? ' falta' : ''}`}>
          <Paperclip size={15} />
          <div style={{ flex: 1 }}>
            <b>Respaldo firmado</b>
            <small>{envio.respaldo ? `Adjunto. ${area.suj} lo ve al aceptar y queda guardado para auditorías.` : 'Hace falta para enviar: el reporte que respalda estos montos, firmado. PDF, imagen o Word.'}</small>
          </div>
          {envio.respaldo && <Respaldo r={envio.respaldo} />}
          {abierto && <><button className="pl-btn-cancel bc-chico" onClick={() => pdf.current?.click()}><Paperclip size={13} /> {envio.respaldo ? 'Cambiar' : 'Adjuntar respaldo'}</button><input ref={pdf} type="file" accept=".pdf,application/pdf,image/*,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={adjuntar} /></>}
        </div>
      )}

      {misPropuestas.length > 0 && (
        <ul className="bn-historial" style={{ marginTop: 10 }}>
          {misPropuestas.map(x => (
            <li key={x.id}><b>{nombre(x.personaId)}</b> · Bs {bs(x.monto)} · {x.estado === 'pendiente' ? `propuesta, decide ${area.por}` : x.estado === 'aceptada' ? `${area.suj} lo sumó al ${k.uno}` : `${area.suj} no lo sumó: «${x.respuesta}»`}</li>
          ))}
        </ul>
      )}

      {proponer && (
        <div className="bn-inline">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <label className="cfg-campo" style={{ minWidth: 240 }}>
              <span>¿A quién falta?</span>
              <select value={proponer.personaId} onChange={ev => setProponer(p => ({ ...p, personaId: ev.target.value }))}>
                <option value="">Elegir persona…</option>
                {items.filter(it => it.persona.id !== yo && !enBono.has(it.persona.id)).map(it => <option key={it.persona.id} value={it.persona.id}>{it.persona.name} · {it.persona.cargo}</option>)}
              </select>
            </label>
            <label className="cfg-campo" style={{ maxWidth: 160 }}>
              <span>Monto (Bs)</span>
              <input type="number" min="0" step="0.01" value={proponer.monto} onChange={ev => setProponer(p => ({ ...p, monto: ev.target.value }))} />
            </label>
          </div>
          <label className="cfg-campo" style={{ display: 'block', marginTop: 10 }}>
            <span>¿Por qué?</span>
            <textarea rows={2} value={proponer.motivo} onChange={ev => setProponer(p => ({ ...p, motivo: ev.target.value }))} placeholder="Por ejemplo: entró a Ventas el 01/10" style={{ width: '100%', marginTop: 6 }} />
          </label>
          <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
            <button className="pl-btn-cancel" onClick={() => setProponer(null)}>Cancelar</button>
            <button className="pl-btn-save" disabled={!proponer.personaId || !(Number(proponer.monto) > 0) || !proponer.motivo.trim()} onClick={guardarPropuesta}><UserPlus size={14} /> Enviar propuesta</button>
          </div>
        </div>
      )}

      {abierto && (
        <div className="pg-pie">
          <button className="pl-btn-save" disabled={faltan.length > 0 || faltaPdf || !mia.length} onClick={enviar}
            title={faltan.length ? 'Faltan montos por cargar' : faltaPdf ? 'Falta adjuntar el respaldo firmado' : undefined}>
            <Send size={14} /> Enviar montos
          </button>
          <button className="pl-btn-cancel" onClick={() => archivo.current?.click()}><Upload size={14} /> Subir Excel</button>
          <input ref={archivo} type="file" accept=".xlsx,.csv" hidden onChange={subir} />
          <button className="pl-btn-cancel" onClick={() => bajarPlantilla(b, per, mia, mes)}><Download size={14} /> Plantilla</button>
          {!proponer && <button className="pl-btn-cancel" onClick={() => setProponer({ personaId: '', monto: '', motivo: '' })}><UserPlus size={14} /> Proponer una persona</button>}
          <span className="cfg-editar-nota">{faltaPdf ? 'Falta adjuntar el respaldo firmado.' : `Llegan ${aprob.activa ? `a ${nombre(aprob.personaId)}, que los aprueba` : `${area.a}, que los revisa antes de la planilla`}. Se guarda solo mientras escribe; una vez enviados, ya no se cambian, salvo que se los devuelvan.`}</span>
        </div>
      )}
    </section>
  )
}

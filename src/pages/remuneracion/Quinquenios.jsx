import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Check, ChevronRight, Circle, FileSpreadsheet, Paperclip, Plus, Printer, Undo2 } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  DIAS_PLAZO_QUINQUENIO, EN_CURSO_Q, ESTADOS_QUINQUENIO, PASOS_QUINQUENIO, REQUISITOS_CARPETA_Q, TIPOS_QUINQUENIO,
  cumplenPronto, desdeProximo, masAnios, masDias, mesesAntesDe, montoQuinquenio, plazoQuinquenio, puedenPedir,
} from '../../data/remuneracion/quinquenios'
import { conceptosDeFila, datosQuinquenio, excelFormulario, imprimirFormulario, mesTxt, nombreArchivo, promedioPorConcepto } from '../../data/remuneracion/formularioMinisterio'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'

const pl = (n, uno, varios) => `${n} ${Number(n) === 1 ? uno : varios}`
const tiempoPl = t => `${pl(t.a, 'año', 'años')}, ${pl(t.m, 'mes', 'meses')}, ${pl(t.d, 'día', 'días')}`
import { ahora, diaLocal, nombreMesCorto } from '../../data/remuneracion/periodos'
import { diasHasta, fechaTxt, plazoTxt } from '../../data/remuneracion/retiros'
import { useCadena, usePeriodos, useQuinquenios } from './useRemuneracion'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import { Adjunto, SubirChico } from './Retiros'
import './remuneracion.css'
import { TablaPaginada } from '../asistenciaPro/comunes'
import './finiquito.css'

/* INDEMNIZACIÓN Y RETIRO › QUINQUENIO (23/11/2026; 08/12/2026 con la maqueta «Flujos mejorados»).

   Lo que se paga cada 5 años de trabajo cuando la persona lo pide con una carta. Cumplir los 5
   años no dispara nada: Souly avisa quién ya cumplió y quién cumple en los próximos 60 días.
   08/12/2026:
     · REGISTRAR ES UNA PÁGINA ENTERA (sin ventana) y la persona también lo puede pedir desde su
       celular («Mi quinquenio»): llega como «Pedido · por revisar».
     · LA HISTORIA: una línea con lo cobrado antes, lo que pide y lo que sigue sumando para el finiquito.
     · EL PROMEDIO POR CONCEPTO, como lo pide el formulario (A haber básico, B lo demás), de los 3
       meses antes de la carta (decisión 8).
     · APROBAR CON LA CADENA de Parámetros › Aprobación, RECHAZAR con motivo, o CORREGIR el período.
     · El ADELANTO DE INDEMNIZACIÓN cubre hasta la fecha que se elija y PUEDE SER DE MENOS DE 5 AÑOS
       (Israel, 08/12/2026). El quinquenio es siempre de 5 (Fabiola, P7).
     · Aprobado: el FORMULARIO DEL MINISTERIO en Excel y PDF (título «QUINQUENIO» o «ADELANTO DE
       INDEMNIZACIÓN»; el grande sigue diciendo «FINIQUITO», Israel: «déjalo así»), la carpeta, el
       pago y el visado, como en el finiquito.
     · EL PLAZO: un mes desde la carta, con aviso a 7 días. No frena. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const bs0 = n => Math.round(n ?? 0).toLocaleString('es-ES', { useGrouping: 'always' })
const nuevoId = () => `qq${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const FORMAS = ['Cheque', 'Transferencia', 'Efectivo']
const numero = v => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0

export default function Quinquenios() {
  const { id } = useParams()
  if (id === 'nuevo') return <NuevoQuinquenio />
  return id ? <DetalleQuinquenio id={id} /> : <ListaQuinquenios />
}

/* Los 3 meses del promedio, con el desglose por concepto de la planilla aprobada. */
function useMesesDe() {
  const [periodos] = usePeriodos()
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  return (carta, personaId, manuales = {}) => (carta ? mesesAntesDe(carta).map(per => {
    const f = (aprobadas.get(per) || []).find(x => x.persona?.id === personaId)
    const m = manuales[per]
    return { per, monto: m ?? f?.totalGanado ?? 0, de: m != null ? 'escrito' : f ? 'planilla' : 'falta', conceptos: m == null && f ? conceptosDeFila(f) : null }
  }) : [])
}

/* ── LA LISTA ─────────────────────────────────────────────────────────────────────────────── */
function ListaQuinquenios() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const [lista] = useQuinquenios()
  const [filtro, setFiltro] = useState('curso')
  const [verPueden, setVerPueden] = useState(false)
  const hoy = diaLocal()
  const persona = id => colaboradores.find(c => c.id === id)
  const pueden = useMemo(() => puedenPedir(colaboradores, lista, hoy), [colaboradores, lista, hoy])
  const pronto = useMemo(() => cumplenPronto(colaboradores, lista, hoy, 60), [colaboradores, lista, hoy])
  const todos = [...(lista || [])].sort((a, b) => (b.carta || b.hasta || '').localeCompare(a.carta || a.hasta || ''))
  const enCurso = todos.filter(q => EN_CURSO_Q.includes(q.estado))
  const vencidos = enCurso.filter(q => plazoQuinquenio(q) < hoy)
  const porVencer = enCurso.filter(q => plazoQuinquenio(q) >= hoy && plazoTxt(plazoQuinquenio(q), hoy).tono === 'ambar')
  const grupos = {
    curso: { t: 'En curso', l: enCurso }, pagados: { t: 'Pagados', l: todos.filter(q => q.estado === 'pagado' && q.tipo !== 'previo') },
    previos: { t: 'Cobrados antes de Souly', l: todos.filter(q => q.tipo === 'previo') }, otros: { t: 'Rechazados y anulados', l: todos.filter(q => ['rechazado', 'anulado'].includes(q.estado)) }, todos: { t: 'Todos', l: todos },
  }
  const filas = grupos[filtro].l
  const corto = q => persona(q.personaId)?.name?.split(' ').slice(0, 2).join(' ') || `#${q.personaId}`
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Quinquenio</h1>
          <p className="pl-subtitle">Lo que se paga cada 5 años de trabajo cuando la persona lo pide con una carta, o un adelanto de indemnización por el tiempo que se elija. La empresa tiene un mes para pagarlo.</p>
        </div>
        <button className="pl-btn-save" onClick={() => navigate('/remuneracion/quinquenio/nuevo')}><Plus size={14} /> Registrar quinquenio</button>
      </div>

      <div className="fq-kpis">
        <div><span>Pedidos por revisar</span><b>{enCurso.filter(q => q.estado === 'solicitado').length}</b><small>{enCurso.some(q => q.origen === 'celular' && q.estado === 'solicitado') ? 'con pedidos desde el celular' : 'en pantalla o desde el celular'}</small></div>
        <div><span>Por pagar</span><b>Bs {bs0(enCurso.reduce((a, q) => a + (q.monto || 0), 0))}</b><small>{enCurso.length} en curso</small></div>
        <div className={vencidos.length ? 'rojo' : porVencer.length ? 'ambar' : ''}><span>Plazo de pago</span><b>{vencidos.length || porVencer.length}</b><small>{vencidos.length ? `pasaron el mes: ${vencidos.map(corto).join(', ')}` : porVencer.length ? `vencen en 7 días o menos: ${porVencer.map(corto).join(', ')}` : 'Ninguno vence en 7 días'}</small></div>
        <div><span>Cumplen 5 años en 60 días</span><b>{pronto.length}</b><small>{pronto[0] ? `${pronto[0].persona.name.split(' ').slice(0, 2).join(' ')}, el ${fechaTxt(pronto[0].cumple)}` : 'Nadie'}</small></div>
      </div>

      {(pueden.length > 0 || pronto.length > 0) && (
        <section className="pr-franja" aria-label="Ya pueden pedirlo">
          <div className="pr-franja-cab"><span className="pr-franja-cuenta">{pueden.length}</span> Ya cumplieron 5 años<small>Solo informa: se paga cuando la persona lo pide. Si alguien ya lo cobró antes de Souly, regístrelo como «Cobrado antes de Souly» y sale de esta lista.</small></div>
          {(verPueden ? pueden.slice(0, 100) : pueden.slice(0, 3)).map(x => (
            <div key={x.persona.id} className="pr-franja-it">
              <Check size={14} className="pr-franja-ico" />
              <span className="pr-franja-txt"><b>{x.persona.name}</b> del {fechaTxt(x.desde)} al {fechaTxt(x.hasta)}</span>
              <button type="button" className="pl-btn-cancel bc-chico" onClick={() => navigate(`/remuneracion/quinquenio/nuevo?persona=${x.persona.id}`)}>Registrar</button>
            </div>
          ))}
          {pueden.length > 3 && <button type="button" className="pr-franja-mas" onClick={() => setVerPueden(v => !v)}>{verPueden ? 'Ver menos' : `Ver los ${pueden.length}`}</button>}
          {pronto.length > 0 && <div className="bc-tenue" style={{ fontSize: 12.5, marginTop: 6 }}>En los próximos 60 días cumplen: {pronto.slice(0, 6).map(x => `${x.persona.name.split(' ').slice(0, 2).join(' ')} (${fechaTxt(x.cumple)})`).join(', ')}{pronto.length > 6 ? ` y ${pronto.length - 6} más` : ''}.</div>}
        </section>
      )}

      {!todos.length ? (
        <div className="sec-card"><EmptyState icon={Paperclip} title="Todavía no hay quinquenios" description="Registre la carta de solicitud: Souly calcula el período, el promedio y el monto. Cargue también los cobrados antes de Souly: el finiquito los necesita." /></div>
      ) : (
        <>
          <div className="fq-pills">{Object.entries(grupos).map(([k, g]) => <button key={k} type="button" className={`sl-pill${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{g.t}{k !== 'todos' && <b>{g.l.length}</b>}</button>)}</div>
          <TablaPaginada lista={filas} clave={filtro} nombre="quinquenios" nombreUno="quinquenio">{enPagina => <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th>Carta</th><th>Plazo</th><th className="num">Monto</th><th>En qué va</th><th /></tr></thead>
              <tbody>
                {enPagina.map(q => {
                  const p = persona(q.personaId)
                  const pz = EN_CURSO_Q.includes(q.estado) ? plazoTxt(plazoQuinquenio(q), hoy) : null
                  return (
                    <tr key={q.id} className="rm-clic" onClick={() => navigate(`/remuneracion/quinquenio/${q.id}`)}>
                      <td>{p ? <Persona persona={p} /> : `#${q.personaId}`}</td>
                      <td>{TIPOS_QUINQUENIO[q.tipo]?.t}{q.origen === 'celular' && <div className="rm-sub">Pedido desde el celular</div>}</td>
                      <td>{fechaTxt(q.desde)} · {fechaTxt(q.hasta)}</td>
                      <td>{q.carta ? fechaTxt(q.carta) : '—'}</td>
                      <td>{pz ? <span className={`fq-plazo ${pz.tono}`}>{pz.t}</span> : '—'}</td>
                      <td className="num"><b>{bs(q.monto)}</b></td>
                      <td><span className={`rm-chip ${ESTADOS_QUINQUENIO[q.estado]?.tono}`}>{ESTADOS_QUINQUENIO[q.estado]?.t}</span></td>
                      <td><ChevronRight size={15} /></td>
                    </tr>
                  )
                })}
                {!filas.length && <tr><td colSpan={8} className="pll-tenue" style={{ textAlign: 'center', padding: 18 }}>No hay quinquenios en «{grupos[filtro].t}».</td></tr>}
              </tbody>
            </table>
          </div>}</TablaPaginada>
        </>
      )}
      <p className="ag-nota">El quinquenio es siempre de 5 años. El adelanto de indemnización cubre el tiempo que se elija, también menos de 5 años. Todo lo cobrado lo toma en cuenta el finiquito. El plazo cuenta un mes desde la carta: Souly avisa, no frena.</p>
    </div>
  )
}

/* LA HISTORIA: del ingreso a hoy, lo cobrado, lo que pide y lo que sigue sumando. */
function Historia({ persona, lista, q }) {
  const ingreso = persona?.ficha?.['3.25']
  if (!ingreso || !q?.desde || !q?.hasta) return null
  const hoy = diaLocal()
  const fin = [hoy, q.hasta].sort().pop()
  const ms = f => Date.parse(f + 'T00:00:00Z')
  const pos = f => Math.max(0, Math.min(100, ((ms(f) - ms(ingreso)) / (ms(fin) - ms(ingreso) || 1)) * 100))
  const previos = (lista || []).filter(x => x.personaId === persona.id && x.id !== q.id && x.estado === 'pagado' && x.hasta && x.hasta < q.desde).sort((a, b) => a.desde.localeCompare(b.desde))
  const marcas = [{ f: ingreso, t: `Ingreso ${ingreso.slice(0, 4)}` }, ...previos.map(x => ({ f: x.hasta, t: x.hasta.slice(0, 4) })), { f: q.hasta, t: fechaTxt(q.hasta) }]
  return (
    <div>
      <div className="fq-hist" aria-hidden="true">
        <div className="eje" />
        {previos.map(x => <div key={x.id} className="tramo cobrado" style={{ left: `${pos(x.desde)}%`, width: `${pos(x.hasta) - pos(x.desde)}%` }} />)}
        <div className="tramo pide" style={{ left: `${pos(q.desde)}%`, width: `${Math.max(1, pos(q.hasta) - pos(q.desde))}%` }} />
        {q.hasta < hoy && <div className="tramo suma" style={{ left: `${pos(q.hasta)}%`, width: `${100 - pos(q.hasta)}%` }} />}
        {marcas.map((m, i) => <span key={i} className={`marca${pos(m.f) < 10 ? ' ini' : pos(m.f) > 90 ? ' fin' : ''}`} style={{ left: `${pos(m.f)}%` }}>{m.t}</span>)}
        <span className="lbl" style={{ left: `${(pos(q.desde) + pos(q.hasta)) / 2}%`, color: '#2563eb' }}>{q.tipo === 'adelanto' ? 'Adelanto' : 'Quinquenio'}</span>
      </div>
      <p className="bc-tenue" style={{ fontSize: 12.5, margin: 0 }}>
        {previos.length ? <><span style={{ color: '#64748B', fontWeight: 600 }}>Gris:</span> lo cobrado antes ({previos.map(x => `${x.desde.slice(0, 4)}–${x.hasta.slice(0, 4)}`).join(', ')}). </> : 'No cobró antes. '}
        <span style={{ color: '#2563eb', fontWeight: 600 }}>Azul:</span> lo que pide, del {fechaTxt(q.desde)} al {fechaTxt(q.hasta)}.{q.hasta < hoy && <> <span style={{ color: 'var(--green-fuerte)', fontWeight: 600 }}>Verde:</span> lo que sigue sumando para el finiquito.</>}
      </p>
    </div>
  )
}

/* El promedio por concepto (II y III del formulario). `editar` recibe (per, monto) si se puede escribir. */
function TablaPromedio({ meses, editar }) {
  const pc = promedioPorConcepto(meses)
  return (
    <>
      <div style={{ overflowX: 'auto' }}>
        <table className="fq-tc">
          <thead><tr><th>Concepto</th>{meses.map(m => <th key={m.per}>{mesTxt(m.per)}<small>{m.de === 'planilla' ? 'planilla aprobada' : m.de === 'escrito' ? 'escrito a mano' : 'falta'}</small></th>)}<th>Total</th></tr></thead>
          <tbody>
            {meses.some(m => m.de === 'planilla') && <tr><td>A · Haber básico</td>{pc.A.map((v, i) => <td key={i}>{meses[i].de === 'planilla' ? bs(v) : '—'}</td>)}<td>{bs(pc.totalA)}</td></tr>}
            {pc.B.filter(x => !x.c.endsWith('(escrito)')).map(x => <tr key={x.c}><td>B · {x.c}</td>{x.meses.map((v, i) => <td key={i}>{v ? bs(v) : '—'}</td>)}<td>{bs(x.total)}</td></tr>)}
            {meses.some(m => m.de !== 'planilla') && (
              <tr><td>Total escrito a mano <small className="bc-tenue">(sin planilla en Souly)</small></td>
                {meses.map(m => <td key={m.per}>{m.de === 'planilla' ? '' : editar
                  ? <input type="text" inputMode="decimal" defaultValue={m.monto ? bs(m.monto) : ''} placeholder="Escribir" onBlur={e => { const v = numero(e.target.value); e.target.value = v ? bs(v) : ''; editar(m.per, v) }} />
                  : bs(m.monto)}</td>)}<td />
              </tr>
            )}
            <tr className="tot"><td>Total del mes</td>{pc.totales.map((v, i) => <td key={i}>{bs(v)}</td>)}<td>{bs(pc.total)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="fq-prom"><span><span className="fq-rom">III</span><b>Promedio</b> = {bs(pc.total)} ÷ 3</span><b className="gr">Bs {bs(Math.round(pc.total / 3 * 100) / 100)}</b></div>
    </>
  )
}

/* ── REGISTRAR: página entera ─────────────────────────────────────────────────────────────── */
function NuevoQuinquenio() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [lista, setLista] = useQuinquenios()
  const [cadenaVigente] = useCadena()
  const mesesDe = useMesesDe()
  const hoy = diaLocal()
  const [busqueda] = useSearchParams()
  const inicial = Number(busqueda.get('persona')) || null
  const [personaId, setPersonaId] = useState(inicial)
  const [tipo, setTipo] = useState('quinquenio')
  const [carta, setCarta] = useState(hoy)
  const [hastaAdel, setHastaAdel] = useState('')
  const [previo, setPrevio] = useState({ desde: '', hasta: '', monto: '' })
  const [manuales, setManuales] = useState({})
  const [respaldo, setRespaldo] = useState(null)
  const archivo = useRef(null)
  const p = colaboradores.find(c => c.id === personaId)
  const desde = tipo === 'previo' ? previo.desde : p ? desdeProximo(p, lista) : ''
  const hasta = tipo === 'quinquenio' && desde ? masDias(masAnios(desde, 5), -1) : tipo === 'adelanto' ? hastaAdel : previo.hasta
  const meses = tipo === 'previo' ? [] : mesesDe(carta, personaId, manuales)
  const calc = tipo !== 'previo' && desde && hasta && hasta >= desde ? montoQuinquenio(tipo, meses, desde, hasta) : null
  const monto = tipo === 'previo' ? numero(previo.monto) : calc?.monto || 0
  const falta = personaId == null ? 'Elija a la persona' : !desde ? (tipo === 'previo' ? 'Escriba desde cuándo' : 'Falta la fecha de ingreso en su ficha')
    : tipo === 'quinquenio' && hasta >= carta ? `Todavía no cumple los 5 años: los cumple el ${fechaTxt(masDias(hasta, 1))}. Si quiere un adelanto por menos tiempo, elija «Adelanto».`
    : tipo === 'adelanto' && (!hastaAdel || hastaAdel < desde) ? 'Elija hasta qué fecha cubre el adelanto'
    : tipo === 'adelanto' && hastaAdel > carta ? 'El adelanto no puede cubrir tiempo después de la carta'
    : tipo === 'previo' && (!previo.hasta || !(monto > 0)) ? 'Escriba el período y el monto cobrado'
    : tipo !== 'previo' && meses.some(m => !(Number(m.monto) > 0)) ? 'Faltan sueldos para el promedio: escríbalos en la tabla' : null
  async function adjuntar(e) { const f = e.target.files?.[0]; e.target.value = ''; if (f) setRespaldo(await leerAdjunto(f)) }
  function guardar() {
    if (falta) return
    const id = nuevoId()
    const q = { id, personaId, tipo, desde, hasta, carta: tipo === 'previo' ? '' : carta, promedio: calc?.promedio || 0, monto, tiempo: calc?.tiempo, meses: tipo === 'previo' ? [] : meses,
      estado: tipo === 'previo' ? 'pagado' : 'solicitado', respaldo, origen: 'pantalla', creado: ahora(), por: currentUser.name,
      ...(tipo === 'previo' ? {} : { aprobacion: { cadena: cadenaVigente, pasoActual: 0, aprobaciones: [], envioId: currentUser.id } }),
      historial: [{ cuando: ahora(), quien: currentUser.name, que: `Registró ${TIPOS_QUINQUENIO[tipo].t.toLowerCase()}: Bs ${bs(monto)}` }] }
    setLista(prev => [...(prev || []), q])
    navigate(tipo === 'previo' ? '/remuneracion/quinquenio' : `/remuneracion/quinquenio/${id}`)
  }
  const qVista = desde && hasta ? { id: 'nuevo', desde, hasta, tipo } : null
  return (
    <div className="content-scroll">
      <Link to="/remuneracion/quinquenio" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Quinquenio</Link>
      <div className="pl-header"><div><h1 className="pl-title">Registrar quinquenio</h1><p className="pl-subtitle">Con la carta de la persona. Souly pone el período, el promedio de los 3 meses antes de la carta y el monto.</p></div></div>
      <div className="fq-nuevo">
        <div>
          <section className="cfg-card">
            <h2 className="cfg-tit">Quién lo pide y qué pide</h2>
            <div className="bc-campo"><span>Colaborador</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
            <div className="hf-rubros" style={{ marginTop: 10 }}>
              {Object.entries(TIPOS_QUINQUENIO).map(([k, x]) => <label key={k} className={`hf-rubro${tipo === k ? ' on' : ''}`}><input type="radio" checked={tipo === k} onChange={() => setTipo(k)} /><span>{x.t}</span></label>)}
            </div>
            <p className="bc-tenue" style={{ fontSize: 12.5, margin: '6px 0 0' }}>{tipo === 'quinquenio' ? 'Siempre 5 años, desde el ingreso o el último cobrado.' : tipo === 'adelanto' ? 'Voluntario: cubre hasta la fecha que elija, también menos de 5 años. Sale en el formulario con el título «ADELANTO DE INDEMNIZACIÓN».' : 'Lo que cobró antes de usar Souly: el finiquito lo necesita para contar bien.'}</p>
          </section>
          {tipo === 'previo' ? (
            <section className="cfg-card">
              <h2 className="cfg-tit">Lo que cobró</h2>
              <div className="fq-campos">
                <label className="bc-campo"><span>Desde</span><input type="date" value={previo.desde} onChange={e => setPrevio({ ...previo, desde: e.target.value })} /></label>
                <label className="bc-campo"><span>Hasta</span><input type="date" value={previo.hasta} onChange={e => setPrevio({ ...previo, hasta: e.target.value })} /></label>
                <label className="bc-campo"><span>Monto cobrado (Bs)</span><input type="text" inputMode="decimal" value={previo.monto} onChange={e => setPrevio({ ...previo, monto: e.target.value })} /></label>
              </div>
            </section>
          ) : (
            <>
              <section className="cfg-card">
                <h2 className="cfg-tit">La carta y el período</h2>
                <div className="fq-campos">
                  <label className="bc-campo"><span>Fecha de la carta</span><input type="date" value={carta} onChange={e => setCarta(e.target.value)} /></label>
                  <label className="bc-campo"><span>Desde <em>{p && desde !== p.ficha?.['3.25'] ? 'el día después del último cobrado' : 'su ingreso'}</em></span><input type="date" value={desde || ''} disabled /></label>
                  {tipo === 'adelanto'
                    ? <label className="bc-campo"><span>Hasta <em>usted elige</em></span><input type="date" value={hastaAdel} min={desde ? masDias(desde, 1) : undefined} max={carta || undefined} onChange={e => setHastaAdel(e.target.value)} /></label>
                    : <label className="bc-campo"><span>Hasta <em>5 años</em></span><input type="date" value={hasta || ''} disabled /></label>}
                </div>
                {qVista && p && <Historia persona={p} lista={lista} q={qVista} />}
              </section>
              {personaId != null && meses.length > 0 && (
                <section className="cfg-card">
                  <h2 className="cfg-tit"><span className="fq-rom">II</span>El promedio de los 3 meses antes de la carta</h2>
                  <p className="cfg-desc">Por concepto, como lo pide el formulario. Lo que vino de una planilla aprobada no se escribe a mano.</p>
                  <TablaPromedio meses={meses} editar={(per, v) => setManuales(m => ({ ...m, [per]: v }))} />
                </section>
              )}
            </>
          )}
          <section className="cfg-card">
            <div className="bc-campo">
              <span>{tipo === 'previo' ? 'Respaldo' : 'La carta de solicitud'} <em>{tipo === 'previo' ? 'el finiquito o el comprobante · opcional' : 'va en la carpeta para el Ministerio · opcional'}</em></span>
              {respaldo ? <div className="dc-adjunto"><Respaldo r={respaldo} /><button type="button" className="bc-link-x" onClick={() => setRespaldo(null)}>Quitar</button></div>
                : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
              <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
            </div>
          </section>
          <div className="fq-pie">
            <span className={`bc-tenue${falta && personaId != null ? ' ag-amarillo' : ''}`} style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || (tipo === 'previo' ? 'Queda como pagado.' : 'Queda «Pedido · por revisar»: después se aprueba.')}</span>
            <button className="pl-btn-cancel" onClick={() => navigate('/remuneracion/quinquenio')}>Cancelar</button>
            <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Registrar</button>
          </div>
        </div>
        <aside className="fq-lado">
          <section className="cfg-card">
            <h4>Así quedaría</h4>
            {falta && !(tipo === 'previo' && monto) ? <p className="cfg-desc" style={{ margin: 0 }}>{personaId == null ? 'Elija a la persona.' : falta}</p> : (
              <div className="fq-estima">
                <span className="bc-tenue" style={{ fontSize: 12 }}>{tipo === 'previo' ? 'Cobró' : 'Recibe'}</span>
                <span className="grande">Bs {bs(monto)}</span>
                {calc && <div className="fila"><span>Promedio</span><span>{bs(calc.promedio)}</span></div>}
                {calc && <div className="fila"><span>{tipo === 'quinquenio' ? 'Por 5 años' : tiempoPl(calc.tiempo)}</span><span>{calc.formula.includes('×') ? calc.formula : ''}</span></div>}
                {tipo !== 'previo' && <p className="bc-tenue" style={{ fontSize: 12, margin: '6px 0 0' }}>Pagar hasta el {fechaTxt(masDias(carta, DIAS_PLAZO_QUINQUENIO))}: un mes desde la carta.</p>}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

/* ── LA PÁGINA DE UN QUINQUENIO ───────────────────────────────────────────────────────────── */
function DetalleQuinquenio({ id }) {
  const navigate = useNavigate()
  const { colaboradores, empresa } = useOnboardingData()
  const { currentUser, users } = useUser()
  const [lista, setLista] = useQuinquenios()
  const mesesDe = useMesesDe()
  const [aviso, mostrarAviso] = useAviso()
  const [confirmar, setConfirmar] = useState(null) // 'anular' | 'pagoListo' | 'cerrar'
  const [rechazo, setRechazo] = useState(null)
  const [corregir, setCorregir] = useState(null)
  const hoy = diaLocal()
  const q = (lista || []).find(x => x.id === id)
  const p = q ? colaboradores.find(c => c.id === q.personaId) : null
  if (!q) return <div className="content-scroll"><p>No se encontró el quinquenio. <Link to="/remuneracion/quinquenio">Volver</Link></p></div>
  const paso = ESTADOS_QUINQUENIO[q.estado]?.paso || 0
  const nombreCuenta = uid => users.find(u => u.id === uid)?.name || `#${uid}`
  const cambiar = (cambio, que, detalle, quien = currentUser.name) => {
    const antes = lista
    setLista(prev => prev.map(x => (x.id === id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien, que, ...(detalle ? { detalle: [].concat(detalle).filter(Boolean) } : {}) }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setLista(antes))
  }
  const info = { cadena: q.aprobacion?.cadena, pasoActual: q.aprobacion?.pasoActual || 0, envioId: q.aprobacion?.envioId }
  const cadena = cadenaDe(info)
  const permiso = q.estado === 'solicitado' ? puedeAprobar(info, currentUser, nombreCuenta) : { puede: false }
  const atajo = q.estado === 'solicitado' && !permiso.puede ? users.find(u => !u.mobile && puedeAprobar(info, u, nombreCuenta).puede) || null : null
  function aprobar(u = currentUser) {
    const n = info.pasoActual
    const aprobaciones = [...(q.aprobacion?.aprobaciones || []), { paso: n, nombre: cadena.pasos[n]?.nombre, quien: u.name, cuando: ahora() }]
    if (n < cadena.pasos.length - 1) { cambiar({ aprobacion: { ...q.aprobacion, pasoActual: n + 1, aprobaciones } }, `Aprobó «${cadena.pasos[n]?.nombre}»`, null, u.name); return }
    cambiar({ estado: 'aprobado', aprobado: ahora(), aprobadoPor: u.name, aprobacion: { ...q.aprobacion, aprobaciones } }, `Aprobó ${q.tipo === 'adelanto' ? 'el adelanto' : 'el quinquenio'}`, `Bs ${bs(q.monto)}`, u.name)
  }
  function ejecutar() {
    const c = confirmar
    setConfirmar(null)
    if (c === 'anular') cambiar({ estado: 'anulado' }, 'Anuló el quinquenio', 'El finiquito deja de tomarlo en cuenta')
    if (c === 'pagoListo') cambiar({ estado: 'pagoListo', pago: { ...q.pago, preparado: ahora() } }, 'Preparó el pago', [q.pago?.forma, q.pago?.banco, q.pago?.cheque && `N.º ${q.pago.cheque}`].filter(Boolean).join(' · '))
    if (c === 'cerrar') cambiar({ estado: 'pagado', pagado: q.visado?.fecha || hoy, pago: { ...q.pago, fecha: q.visado?.fecha || hoy } }, 'Subió el formulario visado: pagado', q.visado?.fecha ? `Visado el ${fechaTxt(q.visado.fecha)}` : null)
  }
  const previos = (lista || []).filter(x => x.personaId === q.personaId && x.id !== q.id && x.estado === 'pagado' && x.hasta && x.hasta < q.desde).sort((a, b) => a.desde.localeCompare(b.desde))
  const datos = p && q.tipo !== 'previo' ? datosQuinquenio({ q, persona: p, empresa, previos }) : null
  const tituloArch = q.tipo === 'adelanto' ? 'Adelanto-indemnizacion' : 'Quinquenio'
  const archivoXlsx = p ? nombreArchivo(tituloArch, p, q.hasta) : ''
  async function bajarExcel() {
    try { await excelFormulario(datos, archivoXlsx); cambiar({}, 'Descargó el formulario del Ministerio en Excel', archivoXlsx) }
    catch (e) { mostrarAviso(`No se pudo armar el Excel: ${e.message}`) }
  }
  const pz = EN_CURSO_Q.includes(q.estado) ? plazoTxt(plazoQuinquenio(q), hoy) : null
  return (
    <div className="content-scroll">
      <Link to="/remuneracion/quinquenio" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Quinquenio</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>{p?.name || `#${q.personaId}`} <span className={`rm-chip ${ESTADOS_QUINQUENIO[q.estado]?.tono}`}>{ESTADOS_QUINQUENIO[q.estado]?.t}</span></h1>
          <p className="pl-subtitle">{TIPOS_QUINQUENIO[q.tipo]?.t} · del {fechaTxt(q.desde)} al {fechaTxt(q.hasta)}{q.carta ? ` · carta del ${fechaTxt(q.carta)}` : ''}{q.origen === 'celular' ? ' · pedido desde el celular' : ''} · Bs {bs(q.monto)}</p>
        </div>
        {!['pagado', 'anulado', 'rechazado'].includes(q.estado) && <button className="pl-btn-cancel ag-rojo" onClick={() => setConfirmar('anular')}><Undo2 size={13} /> Anular</button>}
      </div>
      {q.tipo !== 'previo' && <ol className="re-pasos">{PASOS_QUINQUENIO.map((t, i) => <li key={t} className={i + 1 < paso ? 'hecho' : i + 1 === paso ? 'on' : ''}><span>{i + 1 < paso ? <Check size={11} /> : i + 1}</span>{t}</li>)}</ol>}

      <div className="fq-det">
        <div>
          <section className="cfg-card">
            <h2 className="cfg-tit">La historia</h2>
            <Historia persona={p} lista={lista} q={q} />
          </section>

          {q.tipo === 'previo' ? (
            <section className="cfg-card"><h2 className="cfg-tit">Cobrado antes de Souly</h2><p className="cfg-desc" style={{ margin: 0 }}>Bs {bs(q.monto)} por el período del {fechaTxt(q.desde)} al {fechaTxt(q.hasta)}. Lo usa el finiquito: con el método A, la indemnización cuenta desde el día siguiente; con el B, se resta.</p>{q.respaldo && <div style={{ marginTop: 8 }}><Respaldo r={q.respaldo} /></div>}</section>
          ) : (
            <>
              <section className="cfg-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
                  <h2 className="cfg-tit"><span className="fq-rom">II</span>El promedio de los 3 meses antes de la carta</h2>
                  <div className="re-total">Monto <b>Bs {bs(q.monto)}</b></div>
                </div>
                <TablaPromedio meses={q.meses || []} editar={q.estado === 'solicitado' ? (per, v) => {
                  const meses = (q.meses || []).map(m => (m.per === per ? { ...m, monto: v, de: 'escrito', conceptos: null } : m))
                  const c = montoQuinquenio(q.tipo, meses, q.desde, q.hasta)
                  if (v !== (q.meses || []).find(m => m.per === per)?.monto) cambiar({ meses, promedio: c.promedio, monto: c.monto, tiempo: c.tiempo }, `Escribió el total ganado de ${nombreMesCorto(per)}`, `Bs ${bs(v)} · monto Bs ${bs(c.monto)}`)
                } : undefined} />
                {q.estado === 'solicitado' && (q.meses || []).some(m => !(m.monto > 0)) && <p className="ag-nota ag-amarillo" style={{ margin: '6px 0 0' }}><AlertTriangle size={13} /> Faltan meses en planilla para el promedio: escríbalos en la tabla antes de aprobar.</p>}
                <div className="fq-liquido">
                  <div><small>{q.tipo === 'adelanto' ? `Adelanto: ${q.tiempo ? tiempoPl(q.tiempo) : 'el período'} sobre el promedio` : `Quinquenio: ${bs(q.promedio)} × 5`}</small><b>Bs {bs(q.monto)}</b></div>
                  <span className="lit">{q.tipo === 'adelanto' && q.tiempo && q.tiempo.a < 5 ? 'Menos de 5 años: es un adelanto de indemnización, no un quinquenio. ' : ''}Lo que ya cobró antes va como texto en el formulario y no resta.</span>
                </div>
              </section>

              <section className={`cfg-card${paso < 2 ? ' fq-bloq' : ''}`}>
                <h2 className="cfg-tit">Revisar y aprobar</h2>
                <ul className="fq-cadena">{cadena.pasos.map((x, i) => {
                  const ap = (q.aprobacion?.aprobaciones || []).find(a => a.paso === i)
                  const on = q.estado === 'solicitado' && i === info.pasoActual
                  return <li key={i} className={ap ? 'hecho' : on ? 'on' : ''}>{ap ? <Check size={15} /> : <Circle size={13} />}<span><b>{x.nombre}</b>{ap ? ` · ${ap.quien} el ${fechaTxt(ap.cuando.slice(0, 10))}` : x.personas ? ` · ${x.personas.map(nombreCuenta).join(' o ')}` : ''}</span></li>
                })}</ul>
                {q.estado === 'solicitado' && (
                  <div className="rm-acciones" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                    {permiso.puede ? <button className="pl-btn-save" disabled={!(q.monto > 0)} onClick={() => aprobar()}><Check size={14} /> Aprobar</button> : <span className="bc-tenue" style={{ fontSize: 12.5 }}>{permiso.motivo}</span>}
                    {atajo && <button className="pl-btn-cancel" disabled={!(q.monto > 0)} onClick={() => aprobar(atajo)}>Aprobar como {atajo.name} (demo)</button>}
                    <button className="pl-btn-cancel" onClick={() => setCorregir({ tipo: q.tipo, hasta: q.hasta, carta: q.carta })}>Corregir el período</button>
                    <button className="pl-btn-cancel ag-rojo" onClick={() => setRechazo('')}>Rechazar</button>
                  </div>
                )}
                {q.estado === 'rechazado' && <p className="ag-nota ag-amarillo" style={{ margin: 0 }}>Rechazado: {q.motivoRechazo || 'sin motivo escrito'}.</p>}
              </section>

              {!['rechazado', 'anulado'].includes(q.estado) && <>
                <section className={`cfg-card${paso < 3 ? ' fq-bloq' : ''}`}>
                  <h2 className="cfg-tit">Formulario del Ministerio y carpeta</h2>
                  {paso < 3 ? <p className="cfg-desc" style={{ margin: 0 }}>Al aprobarlo, Souly llena el formulario del Ministerio con el título «{q.tipo === 'adelanto' ? 'ADELANTO DE INDEMNIZACIÓN' : 'QUINQUENIO'}» y arma la carpeta.</p> : <>
                    <p className="cfg-desc">La plantilla del Ministerio llena, con el título «{q.tipo === 'adelanto' ? 'ADELANTO DE INDEMNIZACIÓN' : 'QUINQUENIO'}» y «Sigue trabajando». {previos.length ? `Lo cobrado antes (${previos.length}) va como texto en las deducciones, sin restar.` : ''}</p>
                    <div className="fq-acc">
                      <button className="pl-btn-save" onClick={bajarExcel}><FileSpreadsheet size={14} /> Descargar el Excel</button>
                      <button className="pl-btn-cancel" onClick={() => imprimirFormulario(datos, { titulo: archivoXlsx.replace('.xlsx', '') })}><Printer size={14} /> PDF · 3 copias</button>
                    </div>
                    <label className="hf-chk" style={{ marginBottom: 12 }}><input type="checkbox" disabled={q.estado === 'pagado'} checked={!!q.firmado} onChange={e => cambiar({ firmado: e.target.checked ? hoy : null }, e.target.checked ? 'Marcó el formulario como firmado' : 'Desmarcó el formulario firmado')} /> Las 3 copias ya están firmadas{q.firmado ? ` · ${fechaTxt(q.firmado)}` : ''}</label>
                    <CarpetaQ q={q} p={p} empresa={empresa} cambiar={cambiar} />
                  </>}
                </section>

                <section className={`cfg-card${paso < 3 ? ' fq-bloq' : ''}`}>
                  <h2 className="cfg-tit">Pago</h2>
                  <p className="cfg-desc">Se prepara antes; se entrega en el visado.</p>
                  {paso >= 3 && <>
                    <div className="fq-campos">
                      <label className="bc-campo"><span>Forma de pago</span><select disabled={q.estado !== 'aprobado'} value={q.pago?.forma || ''} onChange={e => cambiar({ pago: { ...(q.pago || {}), forma: e.target.value } }, 'Forma de pago', e.target.value)}><option value="">Elegir…</option>{FORMAS.map(f => <option key={f}>{f}</option>)}</select></label>
                      <label className="bc-campo"><span>Banco</span><input type="text" disabled={q.estado !== 'aprobado'} defaultValue={q.pago?.banco || ''} onBlur={e => e.target.value !== (q.pago?.banco || '') && cambiar({ pago: { ...(q.pago || {}), banco: e.target.value } }, 'Banco', e.target.value)} /></label>
                      <label className="bc-campo"><span>{q.pago?.forma === 'Transferencia' ? 'N.º de transferencia' : 'N.º de cheque'}</span><input type="text" disabled={q.estado !== 'aprobado'} defaultValue={q.pago?.cheque || ''} onBlur={e => e.target.value !== (q.pago?.cheque || '') && cambiar({ pago: { ...(q.pago || {}), cheque: e.target.value } }, 'N.º de cheque o transferencia', e.target.value)} /></label>
                    </div>
                    <Adjunto etiqueta="Copia del cheque o de la transferencia" valor={q.pago?.respaldo} bloqueado={q.estado !== 'aprobado'} onCambio={v => cambiar({ pago: { ...(q.pago || {}), respaldo: v } }, v ? 'Subió la copia del pago' : 'Quitó la copia del pago', v?.nombre)} />
                    {q.estado === 'aprobado' && <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}><button className="pl-btn-save" disabled={!q.pago?.forma} onClick={() => setConfirmar('pagoListo')}><Check size={14} /> Pago preparado</button></div>}
                  </>}
                </section>

                <section className={`cfg-card${paso < 5 ? ' fq-bloq' : ''}`}>
                  <h2 className="cfg-tit">El visado en el Ministerio</h2>
                  <p className="cfg-desc">Al subir el formulario visado, queda pagado. El finiquito, el día que se retire, lo toma en cuenta.</p>
                  {paso >= 5 && <>
                    <div className="fq-campos">
                      <label className="bc-campo"><span>Fecha del visado</span><input type="date" disabled={q.estado === 'pagado'} value={q.visado?.fecha || ''} onChange={e => cambiar({ visado: { ...(q.visado || {}), fecha: e.target.value } }, 'Fecha del visado', fechaTxt(e.target.value))} /></label>
                      <label className="bc-campo"><span>N.º de trámite <em>opcional</em></span><input type="text" disabled={q.estado === 'pagado'} defaultValue={q.visado?.tramite || ''} onBlur={e => e.target.value !== (q.visado?.tramite || '') && cambiar({ visado: { ...(q.visado || {}), tramite: e.target.value } }, 'N.º de trámite', e.target.value)} /></label>
                    </div>
                    <Adjunto etiqueta="El formulario visado (PDF o foto)" valor={q.visado?.archivo} bloqueado={q.estado === 'pagado'} onCambio={v => cambiar({ visado: { ...(q.visado || {}), archivo: v } }, v ? 'Subió el formulario visado' : 'Quitó el formulario visado', v?.nombre)} />
                    {q.estado === 'pagoListo' && <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}><button className="pl-btn-save" disabled={!q.visado?.fecha || !q.visado?.archivo} onClick={() => setConfirmar('cerrar')}><Check size={14} /> Pagado</button>{(!q.visado?.fecha || !q.visado?.archivo) && <span className="bc-tenue" style={{ fontSize: 12.5 }}>Falta {[!q.visado?.fecha && 'la fecha', !q.visado?.archivo && 'el formulario visado'].filter(Boolean).join(' y ')}.</span>}</div>}
                  </>}
                </section>
              </>}
            </>
          )}
        </div>

        <aside className="fq-lado">
          <section className="cfg-card">
            <div className="fq-per"><b>{p?.name || `#${q.personaId}`}</b><span className="bc-tenue" style={{ fontSize: 12.5 }}>{p?.cargo || ''}</span></div>
            <dl className="fq-dl">
              <dt>Ingreso</dt><dd>{fechaTxt(p?.ficha?.['3.25']) || '—'}</dd>
              <dt>Período</dt><dd>{fechaTxt(q.desde)} · {fechaTxt(q.hasta)}</dd>
              {q.carta && <><dt>Carta</dt><dd>{fechaTxt(q.carta)}</dd></>}
              <dt>Monto</dt><dd>Bs {bs(q.monto)}</dd>
            </dl>
            {q.respaldo && q.tipo !== 'previo' && <div style={{ marginTop: 8 }}><Respaldo r={q.respaldo} /></div>}
          </section>
          {pz && <div className={`fq-plazo-caja ${pz.tono}`}><b>Pagar hasta el {fechaTxt(plazoQuinquenio(q))}</b>{pz.tono ? `${pz.t}. ` : `Faltan ${diasHasta(plazoQuinquenio(q), hoy)} días. `}Un mes desde la carta.</div>}
          <section className="cfg-card">
            <h4>Historial</h4>
            <ul className="ae-hist">{(q.historial || []).map((h, i) => <li key={i}><b>{h.que}</b> · {h.quien} · {fechaTxt(h.cuando.slice(0, 10))}{h.detalle?.map((x, j) => <div key={j} className="bc-tenue">{x}</div>)}</li>)}</ul>
          </section>
        </aside>
      </div>

      {confirmar && (
        <VentanaConfirmar titulo={{ anular: 'Anular', pagoListo: 'Pago preparado', cerrar: 'Pagado' }[confirmar]} no="Cancelar" si={{ anular: 'Anular', pagoListo: 'Listo', cerrar: 'Marcar pagado' }[confirmar]}
          peligro={confirmar === 'anular'} onNo={() => setConfirmar(null)} onSi={ejecutar}>
          <p style={{ margin: 0 }}>{{ anular: 'El finiquito deja de tomarlo en cuenta. Queda en el historial.', pagoListo: 'El pago queda listo para entregarse en el visado.', cerrar: `Queda pagado: Bs ${bs(q.monto)}. El finiquito lo toma en cuenta.` }[confirmar]}</p>
        </VentanaConfirmar>
      )}
      {rechazo != null && (
        <VentanaConfirmar titulo="Rechazar el pedido" no="Cancelar" si="Rechazar" onNo={() => setRechazo(null)}
          onSi={() => { if (!rechazo.trim()) return; cambiar({ estado: 'rechazado', motivoRechazo: rechazo.trim() }, 'Rechazó el pedido', `Motivo: ${rechazo.trim()}`); setRechazo(null); navigate('/remuneracion/quinquenio') }}>
          <label className="bc-campo"><span>Motivo <em>la persona lo ve en su celular</em></span><textarea rows={3} value={rechazo} onChange={e => setRechazo(e.target.value)} placeholder="Por ejemplo: todavía no cumple los 5 años" /></label>
          {!rechazo.trim() && <small className="bc-tenue">Escriba el motivo para poder rechazar.</small>}
        </VentanaConfirmar>
      )}
      {corregir && (() => {
        const desde = q.desde
        const hasta = corregir.tipo === 'quinquenio' ? masDias(masAnios(desde, 5), -1) : corregir.hasta
        const meses = mesesDe(corregir.carta, q.personaId, Object.fromEntries((q.meses || []).filter(m => m.de === 'escrito').map(m => [m.per, m.monto])))
        const c = hasta && hasta >= desde ? montoQuinquenio(corregir.tipo, meses, desde, hasta) : null
        const ok = c && hasta <= corregir.carta && meses.every(m => m.monto > 0)
        return (
          <VentanaConfirmar titulo="Corregir el período" no="Cancelar" si="Guardar" peligro={false} onNo={() => setCorregir(null)}
            onSi={() => { if (!ok) return; cambiar({ tipo: corregir.tipo, hasta, carta: corregir.carta, meses, promedio: c.promedio, monto: c.monto, tiempo: c.tiempo }, 'Corrigió el período', `${TIPOS_QUINQUENIO[corregir.tipo].t} del ${fechaTxt(desde)} al ${fechaTxt(hasta)} · Bs ${bs(q.monto)} → Bs ${bs(c.monto)}`); setCorregir(null) }}>
            <div className="hf-rubros">{['quinquenio', 'adelanto'].map(k => <label key={k} className={`hf-rubro${corregir.tipo === k ? ' on' : ''}`}><input type="radio" checked={corregir.tipo === k} onChange={() => setCorregir({ ...corregir, tipo: k })} /><span>{TIPOS_QUINQUENIO[k].t}</span></label>)}</div>
            <div className="dc-dos" style={{ marginTop: 10 }}>
              <label className="bc-campo"><span>Fecha de la carta</span><input type="date" value={corregir.carta} onChange={e => setCorregir({ ...corregir, carta: e.target.value })} /></label>
              <label className="bc-campo"><span>Hasta {corregir.tipo === 'adelanto' && <em>puede ser menos de 5 años</em>}</span><input type="date" value={hasta || ''} disabled={corregir.tipo === 'quinquenio'} min={masDias(desde, 1)} max={corregir.carta} onChange={e => setCorregir({ ...corregir, hasta: e.target.value })} /></label>
            </div>
            <p style={{ margin: '8px 0 0' }}>{ok ? <>Monto: <s className="bc-tenue">Bs {bs(q.monto)}</s> → <b>Bs {bs(c.monto)}</b></> : <span className="ag-amarillo"><AlertTriangle size={13} /> {hasta > corregir.carta ? 'No llega a los 5 años a la fecha de la carta: elija «Adelanto» o corrija la carta.' : 'Faltan sueldos para el promedio de esos meses.'}</span>}</p>
          </VentanaConfirmar>
        )
      })()}
      {aviso}
    </div>
  )
}

function CarpetaQ({ q, p, empresa, cambiar }) {
  const estado = x => {
    if (x.k === 'formulario') return { ok: !!q.firmado, d: q.firmado ? `Firmados el ${fechaTxt(q.firmado)}` : 'Falta marcarlos firmados' }
    if (x.k === 'boletas') return { ok: (q.meses || []).every(m => m.de === 'planilla'), d: (q.meses || []).map(m => nombreMesCorto(m.per)).join(', ') }
    if (x.de === 'pedido') return { ok: !!q.respaldo, d: q.respaldo ? 'Subida en el pedido' : 'Súbala aquí', subir: !q.respaldo }
    if (x.de === 'ficha') return { ok: !!p?.ficha?.['1.11'], d: p?.ficha?.['1.11'] ? 'De su ficha' : 'Falta el carnet en su ficha' }
    if (x.de === 'empresa') return { ok: !!empresa?.nit, d: x.d }
    if (x.de === 'pago') return { ok: !!q.pago?.respaldo, d: q.pago?.respaldo ? 'Del paso «Pago»' : 'Se sube en el paso «Pago»' }
    if (x.de === 'persona') return { ok: !!q.carpeta?.[x.k], d: x.d, marcar: true }
    return { ok: !!q.carpeta?.[x.k], d: x.d, subir: true }
  }
  const est = REQUISITOS_CARPETA_Q.map(x => ({ x, e: estado(x) }))
  return (
    <>
      <div className="fq-cuenta"><span><b>La carpeta para el Ministerio</b></span><b>{est.filter(y => y.e.ok).length} de {est.length}</b></div>
      <ul className="fq-carpeta">{est.map(({ x, e }) => (
        <li key={x.k} className={e.ok ? 'listo' : ''}>{e.ok ? <Check size={15} /> : <Circle size={13} />}
          <span>{x.t}<small>{e.d}</small></span>
          <span className="de">{e.subir && q.estado !== 'pagado'
            ? (q.carpeta?.[x.k] && typeof q.carpeta[x.k] === 'object' ? <Respaldo r={q.carpeta[x.k]} /> : <SubirChico onArchivo={v => cambiar(x.k === 'carta' ? { respaldo: v } : { carpeta: { ...(q.carpeta || {}), [x.k]: v } }, `Subió: ${x.t}`, v.nombre)} />)
            : e.marcar && q.estado !== 'pagado' ? <label className="hf-chk"><input type="checkbox" checked={!!q.carpeta?.[x.k]} onChange={ev => cambiar({ carpeta: { ...(q.carpeta || {}), [x.k]: ev.target.checked } }, ev.target.checked ? `Listo: ${x.t}` : `Falta: ${x.t}`)} /> Listo</label> : e.ok ? 'Souly' : ''}</span>
        </li>
      ))}</ul>
    </>
  )
}

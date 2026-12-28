import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Pencil, Plus, Search, ShieldCheck } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import EmptyState from '../../components/layout/EmptyState'
import TarjetaCampos from '../../components/organizacion/TarjetaCampos'
import { consecuenciasDe, tarjetasDe } from '../../data/fichaColaborador'
import {
  PARTES_LABORALES, PARTES_PATRONALES, avisosGestora, conTasas, edadEn, especialesDelPeriodo, finDeMes, hechosDe,
  situacionDe, situacionLarga, tasaDe,
} from '../../data/remuneracion/aportesEspeciales'
import { ahora, mesAnterior, nombreMesCorto } from '../../data/remuneracion/periodos'
import { useAportesEspeciales, useParametrosGuardados } from './useRemuneracion'
import { parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import { CambioTasas, CasillasTasas, ChipTasas, DesdeTasas } from './TasasGestora'
import Avatar from '../../components/personas/Avatar'
import SubirArchivo from '../../components/personas/SubirArchivo'
import { BORRADOR_TASAS, estadoTasas, guardarTasas, hoyPer } from '../../data/remuneracion/tasasGestora'
import './remuneracion.css'

/* PLANILLA DE SUELDOS › APORTES ESPECIALES (23/11/2026; rehecha el 14/12/2026 con las decisiones
   P1 a P7 de Israel).

   UNA SOLA INFORMACIÓN, DOS PUERTAS: lo que se guarda aquí se guarda en la ficha de la persona
   (2.3 › Datos de Gestora Pública), y al revés. Los hechos —afiliado, jubilado, si sigue
   aportando al SIP— viven en la ficha; las tasas por mes, en la lista que lee la planilla.

   SOULY AVISA, RRHH DECIDE (P2, P5): los avisos ya no se listan en esta pantalla. Con 30
   personas observadas en una empresa de 100 la lista tapaba la tabla; ahora es un botón de una
   línea que lleva a «Para revisar», con filtros, búsqueda y la opción de aplicar lo sugerido a
   varias personas a la vez —que igual es RRHH quien la toca—.

   PÁGINAS Y NO VENTANAS: agregar, ver y cambiar a alguien son páginas completas, con las mismas
   preguntas y el mismo bloque de tasas que la ficha. */

const BASE = '/remuneracion/aportes-especiales'
const LLAVE_AHORA_NO = 'remuneracion_aportes_ahora_no'
const pct = n => String(n).replace('.', ',')
const fichaUrl = (id, campo) => `/personas/colaboradores/${id}/editar?paso=remuneracion${campo ? `&campo=${campo}` : ''}`
const CLASES = { 65: 'Cumplió 65', noap: 'No aporta', dato: 'Datos', otro: 'Tasas' }
const fechaDe = iso => `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}/${String(iso).slice(0, 4)}`

/* El mes que se mira viaja en la dirección (`?mes=2027-04`): sin él, el de hoy. */
function useMes() {
  const [params, setParams] = useSearchParams()
  const m = params.get('mes')
  const mes = /^\d{4}-\d{2}$/.test(m || '') ? m : hoyPer()
  return [mes, v => setParams(v && v !== hoyPer() ? { mes: v } : {}, { replace: true })]
}
const conMes = (ruta, mes) => (mes !== hoyPer() ? `${ruta}?mes=${mes}` : ruta)

function useDatos(mes) {
  const { colaboradores, setColaboradores } = useOnboardingData()
  const guardados = useParametrosGuardados()
  const [lista, setLista] = useAportesEspeciales()
  const [ahoraNo, setAhoraNo] = useLocalStorage(LLAVE_AHORA_NO, {})
  const p = useMemo(() => parametrosDelPeriodo(mes, guardados), [mes, guardados])
  const avisos = useMemo(() => avisosGestora(colaboradores, lista || [], mes, p, ahoraNo || {}), [colaboradores, lista, mes, p, ahoraNo])
  return { colaboradores, setColaboradores, lista: lista || [], setLista, p, avisos, ahoraNo: ahoraNo || {}, setAhoraNo }
}

function SelectorMes({ mes, setMes }) {
  return <label className="bc-campo" style={{ margin: 0, minWidth: 170 }}><span>Mes</span><input type="month" value={mes} onChange={ev => setMes(ev.target.value)} /></label>
}

function BuscarNombre({ valor, onCambio }) {
  return (
    <div className="ap-buscar" style={{ position: 'relative', minWidth: 220 }}>
      <Search size={14} style={{ position: 'absolute', left: 12, top: 13, color: '#64748b' }} />
      <input className="pl-input" style={{ paddingLeft: 32 }} placeholder="Buscar por nombre…" value={valor} onChange={ev => onCambio(ev.target.value)} />
    </div>
  )
}

/* ── LA LISTA ───────────────────────────────────────────────────────────────────────── */
export default function AportesEspeciales() {
  const [mes, setMes] = useMes()
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser } = useUser()
  const { colaboradores, lista, setLista, p, avisos } = useDatos(mes)
  const [aviso, mostrarAviso] = useAviso()
  const [quitar, setQuitar] = useState(null)
  const [quitarDesde, setQuitarDesde] = useState(mes)
  const hoy = finDeMes(mes)
  const persona = id => colaboradores.find(c => c.id === id) || null

  // Lo que dejó guardado la página de una persona, para enseñarlo aquí con su «Deshacer».
  useEffect(() => {
    const a = location.state?.aviso
    if (!a) return
    mostrarAviso(a.texto, a.antes ? () => setLista(a.antes) : undefined)
    navigate(location.pathname + location.search, { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state])

  const vigentes = especialesDelPeriodo(lista, mes)
  const filas = Object.values(vigentes).map(e => ({ e, persona: persona(e.personaId) })).filter(x => x.persona)
    .sort((a, b) => a.persona.name.localeCompare(b.persona.name))
  const futuras = lista.filter(e => e.desde > mes && !vigentes[e.personaId]).map(e => ({ e, persona: persona(e.personaId) })).filter(x => x.persona)
  const porPersona = Object.fromEntries(avisos.map(a => [a.c.id, a]))
  const cuenta = cl => avisos.filter(a => a.cl === cl).length
  const resumen = [cuenta('65') && `${cuenta('65')} cumplieron 65`, cuenta('noap') && `${cuenta('noap')} decidieron no aportar`, cuenta('otro') && `${cuenta('otro')} con tasas distintas`, cuenta('dato') && `${cuenta('dato')} con datos que faltan`].filter(Boolean)

  function confirmarQuitar() {
    const antes = lista
    setLista(conTasas(lista, { personaId: quitar.persona.id, desde: quitarDesde, quitar: true, quien: currentUser.name, cuando: ahora(), puerta: 'Aportes especiales', anterior: mesAnterior(quitarDesde) }))
    setQuitar(null)
    mostrarAviso(`${quitar.persona.name} sale de la lista desde ${nombreMesCorto(quitarDesde)}`, () => setLista(antes))
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Aportes especiales</h1>
          <p className="pl-subtitle">Quién aporta a la Gestora distinto que todos: jubilados y mayores de 65. Es lo mismo que dice su ficha: lo que cambie aquí se guarda allá, y al revés.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <SelectorMes mes={mes} setMes={setMes} />
          <button className="pl-btn-save" onClick={() => navigate(conMes(`${BASE}/agregar`, mes))}><Plus size={14} /> Agregar persona</button>
        </div>
      </div>

      {avisos.length > 0 && (
        <button type="button" className="ap-alerta" onClick={() => navigate(conMes(`${BASE}/revisar`, mes))}>
          <AlertTriangle size={16} />
          <b>{avisos.length} {avisos.length === 1 ? 'persona para revisar' : 'personas para revisar'}</b>
          <span>{resumen.join(' · ')}</span>
          <em>Ver y resolver ›</em>
        </button>
      )}

      {!filas.length && !futuras.length ? (
        <div className="sec-card"><EmptyState icon={ShieldCheck} title={`Nadie aporta distinto en ${nombreMesCorto(mes)}`} description="Agregue a quien está jubilado o tiene 65 o más, aquí o desde su ficha. Mientras no esté aquí, la planilla le cobra lo que dice su ficha." /></div>
      ) : (
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Situación</th><th>Paga la persona</th><th>Paga la empresa</th><th>Último cambio</th><th /></tr></thead>
            <tbody>
              {[...filas, ...futuras].map(({ e, persona: pe }) => {
                const edad = edadEn(pe.ficha?.['1.21'], hoy)
                const sinTxt = partes => { const no = partes.filter(x => e.sinCobrar.includes(x.nombre)).map(x => x.corto.toLowerCase()); return no.length ? `sin ${no.join(' ni ')}` : 'todo' }
                const a = porPersona[pe.id]
                const ult = e.historial?.[0]
                return (
                  <tr key={e.id}>
                    <td><Persona persona={pe} sub={`${edad != null ? `${edad} años` : 'sin fecha de nacimiento'}${pe.status !== 'activo' ? ' · ya no trabaja' : ''}`} /></td>
                    <td style={{ whiteSpace: 'normal', minWidth: 220 }}>{situacionLarga(pe.ficha, mes)}
                      <div className="rm-sub" style={{ whiteSpace: 'normal' }}>{e.desde > mes ? `empieza en ${nombreMesCorto(e.desde)}` : `tasas desde ${nombreMesCorto(e.desde)}`}{e.hasta ? ` hasta ${nombreMesCorto(e.hasta)}` : ''}{e.motivo ? ` · motivo: «${e.motivo}»` : ''}</div>
                      {a && <div className="ap-ambar">{a.cl === 'dato' ? 'Faltan datos en su ficha' : 'Tasas por revisar'}</div>}
                    </td>
                    <td><b>{pct(tasaDe(p.componentesGestora, e.sinCobrar))} %</b><div className="rm-sub">{sinTxt(PARTES_LABORALES)}</div></td>
                    <td><b>{pct(tasaDe(p.componentesPatronal, e.sinCobrar))} %</b><div className="rm-sub">{sinTxt(PARTES_PATRONALES)}</div></td>
                    <td style={{ whiteSpace: 'normal', minWidth: 150 }}><div className="rm-sub" style={{ maxWidth: 190, whiteSpace: 'normal' }}>{ult ? `${ult.que} · ${ult.quien} · ${fechaDe(ult.cuando)}` : '—'}</div></td>
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                      <Link className="bc-link" to={conMes(`${BASE}/${pe.id}`, mes)}><Pencil size={13} /> Ver · Cambiar</Link>
                      <button type="button" className="bc-link ag-rojo" style={{ marginLeft: 12 }} onClick={() => { setQuitarDesde(mes); setQuitar({ e, persona: pe }) }}>Quitar</button>
                      <div><Link className="bc-link" style={{ color: '#64748b' }} to={fichaUrl(pe.id)}>Ver ficha ›</Link></div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="ag-nota">El Aporte Nacional Solidario (por tramos, sobre lo que pasa de Bs 13.000) no lleva casilla: se cobra siempre. Las tasas son las que rigen en Parámetros. Ya no hay «Otro caso»: cualquier ajuste es cambiar una casilla y escribir el motivo. Pendiente de confirmar con Fabiola: si por el dependiente jubilado la empresa sigue pagando la provivienda (viene marcada).</p>

      {quitar && (
        <VentanaConfirmar titulo={`Quitar a ${quitar.persona.name}`} no="Cancelar" si="Quitar de la lista" onNo={() => setQuitar(null)} onSi={confirmarQuitar}>
          <p style={{ marginTop: 0 }}>Desde el mes que elija, la planilla le cobra lo que dice su ficha{quitar.persona.ficha?.['3.43'] === 'si' ? ' (todo el aporte)' : ' (no está afiliado: nada)'}. Los meses anteriores y las planillas aprobadas no cambian. Si su ficha dice que es jubilado, Souly lo volverá a avisar.</p>
          <label className="bc-campo"><span>Desde qué mes</span><input type="month" value={quitarDesde} onChange={ev => setQuitarDesde(ev.target.value || mes)} /></label>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

/* ── PARA REVISAR: LAS PERSONAS OBSERVADAS, EN SU PROPIA PANTALLA ───────────────────────── */
export function ParaRevisar() {
  const [mes, setMes] = useMes()
  const { currentUser } = useUser()
  const { lista, setLista, avisos, ahoraNo, setAhoraNo } = useDatos(mes)
  const [aviso, mostrarAviso] = useAviso()
  const [cl, setCl] = useState('todos')
  const [busca, setBusca] = useState('')
  const [sel, setSel] = useState({})
  const q = busca.trim().toLowerCase()
  const visibles = avisos.filter(a => (cl === 'todos' || a.cl === cl) && (!q || a.c.name.toLowerCase().includes(q)))
  const deTasas = visibles.filter(a => a.cl !== 'dato')
  const marcadas = deTasas.filter(a => sel[a.k])
  const cuenta = c => avisos.filter(a => c === 'todos' || a.cl === c).length
  const FILTROS = [['todos', 'Todos'], ['65', 'Cumplieron 65'], ['noap', 'Decidieron no aportar'], ['otro', 'Tasas distintas'], ['dato', 'Faltan datos']]

  function aplicar() {
    const antes = lista
    let nueva = lista
    for (const a of marcadas) nueva = conTasas(nueva, { personaId: a.c.id, desde: mes, sin: a.sin, situacion: situacionDe(a.c.ficha, mes), quien: currentUser.name, cuando: ahora(), puerta: 'Para revisar', anterior: mesAnterior(mes) })
    setLista(nueva)
    setSel({})
    mostrarAviso(`${marcadas.length} ${marcadas.length === 1 ? 'persona actualizada' : 'personas actualizadas'} desde ${nombreMesCorto(mes)}. Se ve igual en su ficha.`, () => setLista(antes))
  }

  return (
    <div className="content-scroll">
      <Link className="bc-link ap-volver" to={conMes(BASE, mes)}><ArrowLeft size={13} /> Aportes especiales</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Para revisar · {nombreMesCorto(mes)}</h1>
          <p className="pl-subtitle">Las personas que Souly observó. Souly sugiere las tasas; nada cambia hasta que usted lo guarde.</p>
        </div>
        <SelectorMes mes={mes} setMes={setMes} />
      </div>

      {!avisos.length ? (
        <div className="sec-card"><EmptyState icon={ShieldCheck} title="Nada para revisar" description={`Nadie tiene tasas ni datos pendientes en ${nombreMesCorto(mes)}.`} /></div>
      ) : (
        <>
          <div className="ap-filtros">
            {FILTROS.filter(([c]) => c === 'todos' || cuenta(c)).map(([c, t]) => (
              <button key={c} type="button" className={`ap-fil${cl === c ? ' on' : ''}`} onClick={() => { setCl(c); setSel({}) }}>{t} <b>{cuenta(c)}</b></button>
            ))}
            <BuscarNombre valor={busca} onCambio={setBusca} />
          </div>

          {avisos.some(a => a.cl !== 'dato') && <div className="ap-lote">
            <label><input type="checkbox" checked={!!deTasas.length && marcadas.length === deTasas.length} onChange={ev => setSel(ev.target.checked ? Object.fromEntries(deTasas.map(a => [a.k, true])) : {})} /> Seleccionar todas las de tasas ({deTasas.length})</label>
            <span>{marcadas.length ? `${marcadas.length} seleccionadas` : ''}</span>
            <button type="button" className="pl-btn-save" disabled={!marcadas.length} onClick={aplicar}>Aplicar lo sugerido desde {nombreMesCorto(mes)}</button>
          </div>}

          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th style={{ width: 34 }} /><th>Colaborador</th><th>Qué pasa</th><th>Hoy</th><th>Sugerido</th><th /></tr></thead>
              <tbody>
                {!visibles.length && <tr><td colSpan={6}><div className="rm-sub">Nadie con ese filtro.</div></td></tr>}
                {visibles.map(a => {
                  const edad = edadEn(a.c.ficha?.['1.21'], finDeMes(mes))
                  return (
                    <tr key={a.k}>
                      <td>{a.cl !== 'dato' && <input type="checkbox" aria-label={`Seleccionar a ${a.c.name}`} checked={!!sel[a.k]} onChange={ev => setSel(s => ({ ...s, [a.k]: ev.target.checked }))} />}</td>
                      <td><Persona persona={a.c} sub={edad != null ? `${edad} años` : 'sin fecha de nacimiento'} /></td>
                      <td style={{ maxWidth: 380, minWidth: 260, whiteSpace: 'normal' }}><span className={`ap-tag t${a.cl}`}>{CLASES[a.cl]}</span><div className="rm-sub" style={{ whiteSpace: 'normal' }}>{a.texto.replace(/^./, x => x.toUpperCase())}</div></td>
                      <td>{a.hoy ? <><b>{pct(a.hoy[0])} %</b><div className="rm-sub">empresa {pct(a.hoy[1])} %</div></> : '—'}</td>
                      <td>{a.sug ? <><b className="ap-verde">{pct(a.sug[0])} %</b><div className="rm-sub">empresa {pct(a.sug[1])} %</div></> : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                        {a.cl === 'dato'
                          ? <Link className="pl-btn-cancel bc-chico" to={fichaUrl(a.c.id, '3.43')}>Completar en la ficha</Link>
                          : <>
                            <button type="button" className="bc-link" style={{ color: '#64748b', marginRight: 10 }} onClick={() => setAhoraNo({ ...ahoraNo, [a.k]: true })}>Ahora no</button>
                            <Link className="pl-btn-cancel bc-chico" to={conMes(`${BASE}/${a.c.id}`, mes)} state={{ sugerido: true }}>Revisar y guardar</Link>
                          </>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="ag-nota">«Ahora no» esconde el aviso solo en {nombreMesCorto(mes)}: el mes siguiente vuelve. «Aplicar lo sugerido» guarda, para cada persona marcada, las tasas que sugiere Souly desde este mes, con su nombre en el historial: es lo mismo que entrar una por una y tocar Guardar.</p>
        </>
      )}
      {aviso}
    </div>
  )
}

/* ── AGREGAR PERSONA: elegir a quién; después, su página ───────────────────────────────── */
export function AgregarPersona() {
  const [mes] = useMes()
  const { colaboradores, lista } = useDatos(mes)
  const [busca, setBusca] = useState('')
  const vig = especialesDelPeriodo(lista, mes)
  const q = busca.trim().toLowerCase()
  const fin = finDeMes(mes)
  const fuera = colaboradores.filter(c => c.status === 'activo' && !vig[c.id] && (!q || c.name.toLowerCase().includes(q)))
    .sort((a, b) => (edadEn(b.ficha?.['1.21'], fin) ?? 0) - (edadEn(a.ficha?.['1.21'], fin) ?? 0))
  return (
    <div className="content-scroll">
      <Link className="bc-link ap-volver" to={conMes(BASE, mes)}><ArrowLeft size={13} /> Aportes especiales</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Agregar persona</h1>
          <p className="pl-subtitle">Elija a quién. Se abre la misma información que en su ficha: lo que guarde se ve en los dos lados. Arriba, los de más edad.</p>
        </div>
        <BuscarNombre valor={busca} onCambio={setBusca} />
      </div>
      <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr><th>Colaborador</th><th>Gestora en {nombreMesCorto(mes)}</th><th /></tr></thead>
          <tbody>
            {!fuera.length && <tr><td colSpan={3}><div className="rm-sub">Nadie con ese nombre.</div></td></tr>}
            {fuera.slice(0, 200).map(c => {
              const edad = edadEn(c.ficha?.['1.21'], fin)
              const afi = c.ficha?.['3.43'] === 'si'
              return (
                <tr key={c.id}>
                  <td><Persona persona={c} sub={edad != null ? `${edad} años` : 'sin fecha de nacimiento'} /></td>
                  <td>{situacionLarga(c.ficha, mes)}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{afi
                    ? <Link className="pl-btn-cancel bc-chico" to={conMes(`${BASE}/${c.id}`, mes)}>Elegir</Link>
                    : <><span className="rm-sub" style={{ marginRight: 10 }}>No afiliado: primero la ficha</span><Link className="bc-link" to={fichaUrl(c.id, '3.43')}>Ir a la ficha ›</Link></>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ── LA PERSONA: las mismas preguntas y tasas que su ficha ──────────────────────────────
   REHECHA EL 14/12/2026 (Israel: «está todo desproporcional»). Dos columnas, como una ficha de
   detalle: a la izquierda lo que se cambia —la situación y las tasas, compactas, con los
   respaldos como adjuntos de una línea y no como recuadros de 200 px— y el historial; a la
   derecha, fijo al bajar, lo que pasa al guardar y el botón. */
const CLAVES_JUBILADO = ['3.48', '3.48b', '3.48e', '3.48c', '3.48d', '3.48f']

export function AportePersona() {
  const { personaId } = useParams()
  const [mes] = useMes()
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const { colaboradores, setColaboradores, lista, setLista, p } = useDatos(mes)
  const pe = colaboradores.find(c => String(c.id) === personaId) || null
  const [ficha, setFicha] = useState(() => pe?.ficha || {})
  const location = useLocation()
  // Desde «Para revisar › Revisar y guardar» se llega con la sugerencia ya puesta: Guardar la aplica
  // (lo mismo que «Aplicar lo sugerido» para una sola persona). Desde «Ver · Cambiar», no.
  const [borrador, setBorrador] = useState({ ...BORRADOR_TASAS, desde: mes, usar: !!location.state?.sugerido })
  if (!pe) {
    return <div className="content-scroll"><Link className="bc-link ap-volver" to={BASE}><ArrowLeft size={13} /> Aportes especiales</Link><div className="sec-card"><EmptyState icon={ShieldCheck} title="No se encontró a esa persona" description="Vuelva a la lista y elíjala de nuevo." /></div></div>
  }
  const antes = pe.ficha || {}
  const estado = estadoTasas({ personaId: pe.id, fichaAntes: antes, ficha, lista, borrador })
  const set = (k, v) => setFicha(prev => ({ ...prev, [k]: v, ...consecuenciasDe(k, v, prev) }))
  const aplicar = parche => setFicha(prev => ({ ...prev, ...parche }))
  const gestora = tarjetasDe('remuneracion', ficha, {}, 'Completo').find(t => t.id === 'gestora')
  const visibles = (gestora?.campos || []).filter(c => CLAVES_JUBILADO.includes(c.key))
  // Las preguntas en dos columnas; los papeles, aparte y en una línea cada uno.
  const preguntas = visibles.filter(c => c.tipo !== 'archivo').map(c => ({ ...c, col: 'c-medio' }))
  const papeles = visibles.filter(c => c.tipo === 'archivo')
  const vig = especialesDelPeriodo(lista, mes)[pe.id]
  const historial = vig?.historial || lista.filter(e => e.personaId === pe.id).sort((a, b) => (a.desde < b.desde ? 1 : -1))[0]?.historial || []
  const edad = edadEn(ficha['1.21'], finDeMes(mes))
  const afiliado = ficha['3.43'] === 'si'

  function guardar() {
    if (estado.falta) { setBorrador(b => ({ ...b, error: estado.falta })); return }
    const cambiosFicha = CLAVES_JUBILADO.filter(k => JSON.stringify(antes[k] ?? '') !== JSON.stringify(ficha[k] ?? ''))
    const previa = lista
    const nueva = guardarTasas(lista, { personaId: pe.id, ficha, estado, quien: currentUser.name, puerta: 'Aportes especiales' })
    if (cambiosFicha.length) setColaboradores(prev => prev.map(c => (c.id !== pe.id ? c : { ...c, ficha: { ...c.ficha, ...Object.fromEntries(cambiosFicha.map(k => [k, ficha[k]])) } })))
    if (nueva !== lista) setLista(nueva)
    const texto = nueva === lista && !cambiosFicha.length ? `${pe.name}: no había cambios para guardar` : `${pe.name}: guardado. Se ve igual en su ficha${nueva !== lista ? '; las planillas abiertas piden recalcular' : ''}.`
    navigate(conMes(BASE, mes), { state: { aviso: { texto, antes: nueva !== lista && !cambiosFicha.length ? previa : null } } })
  }

  return (
    <div className="content-scroll">
      <Link className="bc-link ap-volver" to={conMes(BASE, mes)}><ArrowLeft size={13} /> Aportes especiales</Link>
      <div className="ap-cab">
        <Avatar persona={pe} size={48} clase="as-avatar" />
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 className="pl-title" style={{ margin: 0 }}>{pe.name}</h1>
          <div className="ap-cab-sub">
            <span>{pe.cargo || 'Sin cargo'}</span>
            {edad != null && <span>{edad} años en {nombreMesCorto(mes)}</span>}
            <span className={`ap-pill${vig ? ' en' : ''}`}>{vig ? 'En Aportes especiales' : 'Todavía no está en la lista'}</span>
          </div>
        </div>
        <Link className="pl-btn-cancel" to={fichaUrl(pe.id)}>Ver ficha completa</Link>
      </div>

      {!afiliado ? (
        <div className="sec-card ap-sec" style={{ maxWidth: 760 }}>
          <div className="tg-error">{pe.name} no está afiliado a la Gestora{hechosDe(ficha, mes).legado ? ' (su ficha dice que es jubilado, guardado a la antigua: «¿Aporta?» = No)' : ''}. Primero corrija la afiliación en su ficha.</div>
          <div className="ap-pie"><button type="button" className="pl-btn-cancel" onClick={() => navigate(conMes(BASE, mes))}>Volver</button><Link className="pl-btn-save" to={fichaUrl(pe.id, '3.43')}>Ir a la ficha</Link></div>
        </div>
      ) : (
        <div className="ap-grid">
          <div className="ap-main">
            <section className="sec-card ap-sec">
              <div className="ap-h"><h2>Situación en la Gestora</h2><p>Lo mismo que su ficha (2.3 › Datos de Gestora Pública): lo que cambie aquí se guarda allá.</p></div>
              <TarjetaCampos campos={preguntas} form={ficha} set={set} aplicar={aplicar} editando prefijo="ae" marcarFaltas={false} desnudo />
              {papeles.length > 0 && (
                <div className="ap-papeles">
                  <span className="ap-papeles-tit">Respaldos <em>opcionales</em></span>
                  {papeles.map(c => (
                    <div key={c.key} className="ap-papel">
                      <span>{c.label}</span>
                      <SubirArchivo id={`ae-${c.key}`} valor={ficha[c.key]} onCambio={v => set(c.key, v)} acepta={c.acepta} pista="PDF o imagen" ariaLabel={c.label} />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="sec-card ap-sec">
              <div className="ap-h ap-h-fila"><div><h2>Tasas de la Gestora</h2><p>Marcadas, las partes que se cobran. Souly las sugiere; usted decide.</p></div><ChipTasas estado={estado} /></div>
              <div className="tg-compacto"><CasillasTasas estado={estado} p={p} setBorrador={setBorrador} /></div>
            </section>
            <section className="sec-card ap-sec">
              <div className="ap-h"><h2>Historial</h2></div>
              {historial.length ? (
                <ol className="ap-hist">{historial.map((x, i) => (
                  <li key={i}><b>{x.que}</b><span>{x.quien} · {fechaDe(x.cuando)}</span>{x.detalle?.map((d, j) => <span key={j} className="ap-hist-d">{d}</span>)}</li>
                ))}</ol>
              ) : <p className="tg-nota">Todavía no tiene cambios guardados.</p>}
            </section>
          </div>

          <aside className="ap-aside">
            <section className="sec-card ap-sec">
              <div className="ap-h"><h2>Al guardar</h2></div>
              <DesdeTasas estado={estado} setBorrador={setBorrador} className="bc-campo" />
              <CambioTasas estado={estado} p={p} ficha={ficha} vertical />
              {borrador.error && <div className="tg-error">{borrador.error}</div>}
              <div className="ap-acciones">
                <button type="button" className="pl-btn-save" onClick={guardar}>Guardar</button>
                <button type="button" className="pl-btn-cancel" onClick={() => navigate(conMes(BASE, mes))}>Cancelar</button>
              </div>
              <p className="tg-nota">Los meses anteriores y las planillas aprobadas no cambian; las abiertas piden recalcular.</p>
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}

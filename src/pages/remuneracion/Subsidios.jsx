import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Check, ChevronDown, ChevronRight, Paperclip, Plus, Settings, ShieldAlert, Undo2, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  SUBSIDIOS_MAT, TIPOS_BAJA, bajasDelMes, beneficiariaTxt, calcularBaja, descargarIncapacidad, estadoBaja, etapaMaternidad, fechaTxt, finLactancia, hijosDe, inamovilidadDe, leTocaEnElMes,
  mesesLactancia, mesesPrenatal, montoSubsidio, nombreMesCorto, planillaIncapacidad, saldoConLaCaja, seCruza, sumarDias, sumarMesesIso, textoFalta,
} from '../../data/remuneracion/subsidios'
import { ahora, diaLocal } from '../../data/remuneracion/periodos'
import { SIN_FILTROS, filtrar, indiceNodos, ubicacionDe } from '../../data/remuneracion/ubicacion'
import { useBajas, useConfigSubsidios, useMaternidad, useRetiros, useSepelios } from './useRemuneracion'
import { retiroDe } from '../../data/remuneracion/retiros'
import { usePendientesDescuentos } from './PorResolver'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Paginacion, Persona, usePaginado } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import FiltrosPlanilla from './FiltrosPlanilla'
import BotonesDescarga from './BotonesDescarga'
import Bitacora from './Bitacora'
import './remuneracion.css'

/* REMUNERACIÓN › SUBSIDIOS (16/11/2026, HTML «Subsidios y bajas médicas · Para decidir», D1 a D8).

   CUATRO PESTAÑAS (D1), cada una con su ruta para que el menú las marque:
     bajas         las bajas médicas: registrar (D2), el cálculo de lo que devuelve la Caja paso a
                   paso, y su seguimiento en tres estados (D4) con historial
     maternidad    los subsidios de maternidad: la lista del mes con «Entregado» (D7), los
                   registros por embarazo (prenatal → natalidad → lactancia) y los sepelios
     incapacidad   la planilla de incapacidad de un mes, en Excel, PDF o separado por comas, hasta
                   tener el formato de la Caja
     saldo         lo que la Caja reconoció y lo que se espera (D5: solo se muestra)
   Arriba, la franja «Por resolver» de la pestaña (D8). Todo se revisa con Fabiola, caso por caso. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
/* 23/11/2026 (Fabiola, 21/11, decisión 1; D11 de Israel): las bajas médicas salen de Subsidios y
   quedan como un registro simple en Planilla de sueldos › Bajas médicas. La planilla de
   incapacidad y el saldo con la Caja quedan para después: no se muestran. */
const TABS = [
  { k: 'maternidad', t: 'Subsidios de maternidad' },
]
const TABS_DESPUES = [
  { k: 'bajas', t: 'Bajas médicas' },
  { k: 'incapacidad', t: 'Planilla de incapacidad' },
  { k: 'saldo', t: 'Saldo con la Caja' },
]
const TONO = { ambar: 'borrador', azul: 'revision', verde: 'aprobada', gris: 'gris' }
const FORMAS = ['Transferencia', 'Efectivo', 'Cheque']
const nuevoId = p => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const corto = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '')

/* Los dados de baja también tienen bajas viejas: la lista los busca entre todos. */
function useGente() {
  const { colaboradores, nodos } = useOnboardingData()
  const porId = useMemo(() => indiceNodos(nodos), [nodos])
  const persona = id => colaboradores.find(c => c.id === id) || null
  const item = id => { const p = persona(id); return p ? { persona: p, ub: ubicacionDe(p, nodos, porId) } : { persona: { id, name: `Persona ${id}` }, ub: null } }
  return { colaboradores, nodos, porId, persona, item }
}

export default function Subsidios() {
  const { tab = 'maternidad' } = useParams()
  const navigate = useNavigate()
  const [nueva, setNueva] = useState(null) // 'baja' | 'embarazo' | 'sepelio'
  const actual = TABS.some(t => t.k === tab) ? tab : 'maternidad'
  const pend = usePendientesDescuentos()?.subsidios
  const cuenta = k => pend?.porPantalla?.[k]?.length || 0
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Subsidios</h1>
          <p className="pl-subtitle">Los subsidios de maternidad: un caso por embarazo, con su línea de tiempo (prenatal, natalidad, lactancia) y la inamovilidad. No cambian lo que se paga en la planilla de sueldos. Las bajas médicas van aparte, en Datos del mes › Bajas médicas.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link className="pl-btn-cancel" to="/remuneracion/subsidios/configuracion"><Settings size={14} /> Configuración</Link>
          {actual === 'maternidad' && <>
            <button className="pl-btn-cancel" onClick={() => setNueva('sepelio')}><Plus size={14} /> Sepelio</button>
            <button className="pl-btn-save" onClick={() => setNueva('embarazo')}><Plus size={14} /> Registrar un embarazo</button>
          </>}
        </div>
      </div>
      {TABS.length > 1 && <div className="ap-carpeta-tabs" role="tablist" aria-label="Subsidios">
        {TABS.map(t => (
          <button key={t.k} type="button" role="tab" aria-selected={actual === t.k} className={actual === t.k ? 'on' : ''} onClick={() => navigate(`/remuneracion/subsidios/${t.k}`)}>
            {t.t}{cuenta(t.k) > 0 && <span className="rm-chip borrador">{cuenta(t.k)}</span>}
          </button>
        ))}
      </div>}
      <p className="su-fabi"><AlertTriangle size={13} /> Pendiente de confirmar: si el mes del parto lleva prenatal, si la lactancia empieza el mes del nacimiento y si las 2 entregas tras el retiro van juntas o mes a mes.</p>
      <DemoSubsidios />
      {(actual === 'bajas' || actual === 'maternidad') && <FranjaSubsidios lista={pend?.porPantalla?.[actual] || []} />}
      {actual === 'bajas' && <TabBajas />}
      {actual === 'maternidad' && <TabMaternidad />}
      {actual === 'incapacidad' && <TabIncapacidad />}
      {actual === 'saldo' && <TabSaldo />}
      {nueva === 'baja' && <VentanaBaja onCerrar={() => setNueva(null)} />}
      {nueva === 'embarazo' && <VentanaEmbarazo onCerrar={() => setNueva(null)} />}
      {nueva === 'sepelio' && <VentanaSepelio onCerrar={() => setNueva(null)} />}
    </div>
  )
}

/* SOLO PARA EL PROTOTIPO: los ejemplos del HTML «Subsidios y bajas médicas · Para decidir» con las
   personas de «Colaboradores para Remuneración», para revisarlos con Fabiola. No pisa nada: suma. */
function DemoSubsidios() {
  const [regs, setRegs] = useMaternidad()
  const { persona } = useGente()
  const { currentUser } = useUser()
  if ((regs || []).some(r => r.demo) || !persona(75)) return null
  const cargar = () => setRegs(prev => [...(prev || []), { id: 'demo-m1', personaId: 75, beneficiaria: null, hijos: 1, controlDesde: 5, fechaControl: '2026-12-01', inicio5: '2026-12-01', fpp: '2027-04-15', nacimiento: null, natalidad: null, entregas: {}, demo: true, creada: ahora(), por: currentUser.name,
    historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró el embarazo (demo)' }] }])
  return <button type="button" className="rm-demo" style={{ margin: '0 0 12px' }} onClick={cargar} title="Solo en el prototipo">Demo · cargar el embarazo de Daniela (5.º control en diciembre, parto el 15/04/2027)</button>
}

void TABS_DESPUES

/* «POR RESOLVER» DE LA PESTAÑA (D8): las primeras 5 y «Ver los N». Tocar una lleva a su fila. */
function FranjaSubsidios({ lista }) {
  const [todos, setTodos] = useState(false)
  if (!lista.length) return null
  const visibles = todos ? lista.slice(0, 100) : lista.slice(0, 5)
  const ir = it => { const el = document.getElementById(`su-${it.bajaId || it.regId}`); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.click() }
  return (
    <section className="pr-franja" aria-label="Por resolver">
      <div className="pr-franja-cab"><span className="pr-franja-cuenta">{lista.length}</span> Por resolver<small>Las entregas del mes, el parto que se acerca y la natalidad por registrar.</small></div>
      {visibles.map(it => (
        <div key={it.id} className="pr-franja-it">
          <AlertTriangle size={14} className="pr-franja-ico" />
          <span className="pr-franja-txt"><b>{it.titulo}</b> {it.texto}<small>{it.detalle}</small></span>
          <button type="button" className="pl-btn-cancel bc-chico" onClick={() => ir(it)}>Ver <ArrowRight size={13} /></button>
        </div>
      ))}
      {lista.length > 5 && <button type="button" className="pr-franja-mas" onClick={() => setTodos(v => !v)}>{todos ? 'Ver menos' : `Ver los ${lista.length}`}</button>}
    </section>
  )
}

/* ═════════════════════════ BAJAS MÉDICAS ═════════════════════════ */
const FILTROS_ESTADO = [
  { k: 'todas', t: 'Todas' }, { k: 'porPresentar', t: 'Por presentar' }, { k: 'curso', t: 'En curso' },
  { k: 'presentada', t: 'Presentadas' }, { k: 'devuelta', t: 'Devueltas' }, { k: 'nada', t: 'Nada que devolver' }, { k: 'anulada', t: 'Anuladas' },
]
function TabBajas() {
  const [bajas, setBajas] = useBajas()
  const [cfg] = useConfigSubsidios()
  const { nodos, porId, item } = useGente()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('todas')
  const [abierta, setAbierta] = useState(null)
  const [editando, setEditando] = useState(null)
  const hoy = diaLocal()
  const filas = useMemo(() => (bajas || []).map(b => { const it = item(b.personaId); const calc = calcularBaja(b, it.persona, cfg); return { ...it, baja: b, calc, estado: estadoBaja(b, hoy, calc) } })
    .sort((a, b) => b.baja.desde.localeCompare(a.baja.desde)), [bajas, cfg, hoy]) // eslint-disable-line react-hooks/exhaustive-deps
  const vistas = filtrar(filas, filtros, busqueda, porId).filter(x => estado === 'todas' || x.estado.k === estado)
  const pg = usePaginado(vistas, 10, `${estado}|${busqueda}|${JSON.stringify(filtros)}`)
  const n = k => filas.filter(x => x.estado.k === k).length

  /* Un cambio de una baja, con su línea en el historial y «Deshacer». */
  const cambiar = (b, cambio, que, detalle) => {
    const antes = bajas
    setBajas(prev => prev.map(x => (x.id === b.id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que, ...(detalle ? { detalle: [detalle] } : {}) }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setBajas(antes))
  }

  if (!filas.length) return (
    <div className="sec-card"><EmptyState icon={Paperclip} title="Todavía no hay bajas médicas" description="Registre la baja con sus fechas y el certificado: Souly calcula cuánto devuelve la Caja y le recuerda presentarla." /></div>
  )
  return (
    <>
      <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda}>
        <div className="fp-rapidos">
          {FILTROS_ESTADO.map(f => (f.k === 'todas' || n(f.k) > 0) && (
            <button key={f.k} type="button" className={`bc-fil${estado === f.k ? ' on' : ''}`} onClick={() => setEstado(f.k)}>{f.t} <b>{f.k === 'todas' ? filas.length : n(f.k)}</b></button>
          ))}
        </div>
      </FiltrosPlanilla>
      <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr><th>Colaborador</th><th>Tipo</th><th>Del · al</th><th className="num">Días que cubre la Caja</th><th className="num">Devuelve la Caja</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {pg.visibles.map(x => [
              <tr key={x.baja.id} id={`su-${x.baja.id}`} className={`rm-clic${abierta === x.baja.id ? ' ag-abierta' : ''}`} onClick={() => setAbierta(v => (v === x.baja.id ? null : x.baja.id))}>
                <td><Persona persona={x.persona} sub={`${x.persona.cargo || ''}${x.persona.status === 'desvinculado' ? ' · ya no trabaja' : ''}`} /></td>
                <td>{TIPOS_BAJA[x.baja.tipo]?.t}{!x.baja.certificado && !x.baja.anulada && <div className="rm-sub ag-amarillo">sin certificado</div>}</td>
                <td>{fechaTxt(x.baja.desde)} · {fechaTxt(x.baja.hasta)}</td>
                <td className="num">{x.calc.cubiertos} de {x.calc.dias}</td>
                <td className="num">{x.baja.anulada ? '—' : x.baja.estado === 'devuelta' ? <>{bs(x.baja.devuelta?.monto)}<div className="rm-sub">reconoció la Caja</div></> : x.calc.falta ? <span className="ag-rojo">{x.calc.falta === 'pct' ? 'Falta el %' : 'Falta el haber'}</span> : bs(x.calc.monto)}</td>
                <td><span className={`rm-chip ${TONO[x.estado.tono]}`}>{x.estado.t}</span></td>
                <td>{abierta === x.baja.id ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</td>
              </tr>,
              abierta === x.baja.id && <tr key={`d${x.baja.id}`}><td colSpan={7} className="ag-det-td"><DetalleBaja x={x} cfg={cfg} hoy={hoy} cambiar={cambiar} onEditar={() => setEditando(x.baja)} /></td></tr>,
            ])}
            {!pg.visibles.length && <tr><td colSpan={7} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>Ninguna baja coincide con los filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mc-pie">
        <span>{vistas.length ? `${pg.desde}–${pg.hasta} de ${vistas.length} ${vistas.length === 1 ? 'baja' : 'bajas'}` : '0 bajas'}</span>
        {pg.paginas > 1 && <Paginacion pagina={pg.pagina} paginas={pg.paginas} onPagina={pg.setPagina} />}
      </div>
      <p className="ag-nota">La empresa le paga el sueldo completo durante la baja: la Gestora y la Caja se declaran normal. Lo que devuelve la Caja = haber básico ÷ 30 × días que cubre × el porcentaje del tipo de baja (Configuración).</p>
      {editando && <VentanaBaja baja={editando} onCerrar={() => setEditando(null)} />}
      {aviso}
    </>
  )
}

/* EL CÁLCULO PASO A PASO Y EL SEGUIMIENTO (D4). */
function DetalleBaja({ x, cfg, hoy, cambiar, onEditar }) {
  const { baja: b, calc: c } = x
  const [paso, setPaso] = useState(null) // 'presentada' | 'devuelta' | 'volver' | 'anular'
  const [fecha, setFecha] = useState(hoy)
  const [monto, setMonto] = useState(String(c.monto || ''))
  const [motivo, setMotivo] = useState('')
  const archivo = useRef(null)
  const nombre = x.persona.name.split(' ')[0]
  const tipo = cfg.tipos[b.tipo]
  async function adjuntar(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) cambiar(b, { certificado: await leerAdjunto(f) }, `Adjuntó el certificado de ${x.persona.name}`, f.name)
  }
  const m = Number(String(monto).replace(',', '.'))
  return (
    <div className="ag-det" onClick={e => e.stopPropagation()}>
      <ol className="ag-pasos">
        <li><b>La baja:</b> {TIPOS_BAJA[b.tipo]?.t.toLowerCase()}, del {fechaTxt(b.desde)} al {fechaTxt(b.hasta)} = {c.dias} {c.dias === 1 ? 'día' : 'días'}.</li>
        <li><b>Lo que no cubre la Caja:</b> {c.carencia ? `los primeros ${c.carencia} ${c.carencia === 1 ? 'día' : 'días'}, que paga la empresa sola` : 'nada: este tipo de baja se cubre desde el primer día'}. Cubre {c.cubiertos} {c.cubiertos === 1 ? 'día' : 'días'}{c.desdeCubre ? `, desde el ${fechaTxt(c.desdeCubre)}` : ''}.</li>
        <li><b>El haber por día:</b> {c.haber ? `${bs(c.haber)} ÷ 30 = ${bs(c.porDia)}` : 'falta el haber básico en su ficha'}.</li>
        <li><b>Lo que devuelve la Caja:</b> {c.falta ? <span className="ag-rojo">{textoFalta(c.falta)}</span> : <>{bs(c.porDia)} × {c.cubiertos} × {String(tipo.pct).replace('.', ',')} % = <b>Bs {bs(c.monto)}</b></>}.</li>
        {c.porMes.length > 1 && <li><b>Por mes</b> (cada planilla de incapacidad lleva lo suyo): {c.porMes.map(p => `${nombreMesCorto(p.per)}: ${p.dias} días, cubre ${p.cubiertos}${c.falta ? '' : ` = ${bs(p.monto)}`}`).join(' · ')}.</li>}
        {!c.falta && <li><b>Para la empresa:</b> le pagó a {nombre} {bs(c.empresaPaga)} por esos días; la Caja devuelve {bs(c.monto)}; pone {bs(c.empresaPone)}.</li>}
      </ol>
      <p className="ag-nota" style={{ marginTop: 6 }}>Pendiente de confirmar: el porcentaje, los días que no cubre la Caja en este tipo de baja y que se cuentan días calendario sobre el haber básico ÷ 30.</p>

      <div className="su-det-fila">
        <span><b>Certificado:</b> </span>
        {b.certificado ? <Respaldo r={b.certificado} /> : <span className="ag-amarillo">Sin certificado: la Caja no devuelve nada.</span>}
        {!b.anulada && b.estado !== 'devuelta' && <><button type="button" className="bc-link" onClick={() => archivo.current?.click()}><Paperclip size={13} /> {b.certificado ? 'Cambiar' : 'Adjuntar'}</button>
          <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} /></>}
      </div>
      {b.estado === 'presentada' && <p className="su-det-fila">Presentada a la Caja el {fechaTxt(b.presentada)}.</p>}
      {b.estado === 'devuelta' && <p className="su-det-fila">Presentada el {fechaTxt(b.presentada)} · la Caja reconoció <b>Bs {bs(b.devuelta?.monto)}</b> el {fechaTxt(b.devuelta?.fecha)}{Math.abs((b.devuelta?.monto || 0) - c.monto) > 0.004 && !c.falta ? ` (${(b.devuelta?.monto || 0) > c.monto ? 'más' : 'menos'} de lo calculado: ${bs(Math.abs((b.devuelta?.monto || 0) - c.monto))})` : ''}.</p>}
      {b.anulada && <p className="su-det-fila">Anulada: {b.anulada.motivo}</p>}

      {!b.anulada && !paso && (
        <div className="rm-acciones" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
          {b.estado !== 'presentada' && b.estado !== 'devuelta' && <>
            <button className="pl-btn-save bc-chico" onClick={() => setPaso('presentada')}><Check size={13} /> Marcar presentada a la Caja</button>
            <button className="pl-btn-cancel bc-chico" onClick={onEditar}>Editar</button>
          </>}
          {b.estado === 'presentada' && <button className="pl-btn-save bc-chico" onClick={() => setPaso('devuelta')}><Check size={13} /> La Caja la reconoció</button>}
          {(b.estado === 'presentada' || b.estado === 'devuelta') && <button className="pl-btn-cancel bc-chico" onClick={() => setPaso('volver')}><Undo2 size={13} /> {b.estado === 'devuelta' ? 'Volver a «presentada»' : 'Volver a «por presentar»'}</button>}
          {b.estado !== 'devuelta' && <button className="bc-link ag-rojo" onClick={() => setPaso('anular')}>Anular</button>}
        </div>
      )}
      {paso === 'presentada' && (
        <div className="su-paso">
          <label className="bc-campo"><span>Fecha en que se presentó a la Caja</span><input type="date" value={fecha} max={hoy} onChange={e => setFecha(e.target.value)} /></label>
          {!b.certificado && <p className="ag-amarillo" style={{ margin: 0, fontSize: 13 }}>No tiene certificado: sin él, la Caja no devuelve nada.</p>}
          <div className="rm-acciones"><button className="pl-btn-cancel bc-chico" onClick={() => setPaso(null)}>Cancelar</button>
            <button className="pl-btn-save bc-chico" disabled={!fecha} onClick={() => { cambiar(b, { estado: 'presentada', presentada: fecha }, `Marcó presentada a la Caja la baja de ${x.persona.name}`, `El ${fechaTxt(fecha)}`); setPaso(null) }}>Guardar</button></div>
        </div>
      )}
      {paso === 'devuelta' && (
        <div className="su-paso">
          <div className="dc-dos">
            <label className="bc-campo"><span>Lo que reconoció la Caja (Bs)</span><input type="number" min="0" step="0.01" value={monto} onChange={e => setMonto(e.target.value)} /></label>
            <label className="bc-campo"><span>Fecha</span><input type="date" value={fecha} max={hoy} onChange={e => setFecha(e.target.value)} /></label>
          </div>
          {m >= 0 && !c.falta && Math.abs(m - c.monto) > 0.004 && <p className="ag-amarillo" style={{ margin: 0, fontSize: 13 }}>Souly calculó {bs(c.monto)}: {m > c.monto ? 'más' : 'menos'} {bs(Math.abs(m - c.monto))}. Se guarda lo que reconoció la Caja.</p>}
          <div className="rm-acciones"><button className="pl-btn-cancel bc-chico" onClick={() => setPaso(null)}>Cancelar</button>
            <button className="pl-btn-save bc-chico" disabled={!(m >= 0) || monto === '' || !fecha} onClick={() => { cambiar(b, { estado: 'devuelta', devuelta: { monto: Math.round(m * 100) / 100, fecha } }, `La Caja reconoció la baja de ${x.persona.name}`, `Bs ${bs(m)} el ${fechaTxt(fecha)}`); setPaso(null) }}>Guardar</button></div>
        </div>
      )}
      {paso === 'volver' && (
        <VentanaConfirmar titulo={b.estado === 'devuelta' ? 'Volver a «presentada»' : 'Volver a «por presentar»'} no="No, dejarla así" si="Sí, volver" onNo={() => setPaso(null)}
          onSi={() => { cambiar(b, b.estado === 'devuelta' ? { estado: 'presentada', devuelta: null } : { estado: 'porPresentar', presentada: null }, b.estado === 'devuelta' ? `Quitó lo reconocido por la Caja en la baja de ${x.persona.name}` : `Volvió a «por presentar» la baja de ${x.persona.name}`); setPaso(null) }}>
          <p style={{ margin: 0 }}>{b.estado === 'devuelta' ? `Se borra lo que reconoció la Caja (Bs ${bs(b.devuelta?.monto)}) y el saldo con la Caja baja en ese monto.` : 'Se borra la fecha en que se presentó.'} Queda en el historial.</p>
        </VentanaConfirmar>
      )}
      {paso === 'anular' && (
        <VentanaConfirmar titulo={`Anular la baja de ${x.persona.name}`} no="No, dejarla" si="Sí, anular" onNo={() => setPaso(null)}
          onSi={() => { if (!motivo.trim()) return; cambiar(b, { anulada: { motivo: motivo.trim(), cuando: ahora() } }, `Anuló la baja de ${x.persona.name}`, motivo.trim()); setPaso(null) }}>
          <p style={{ margin: '0 0 8px' }}>Sale de la planilla de incapacidad y de la marca en la planilla de sueldos. Queda en la lista como anulada, con su historial.</p>
          <label className="bc-campo"><span>Motivo</span><input value={motivo} autoFocus onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: se registró a la persona equivocada" /></label>
          {!motivo.trim() && <small className="pll-tenue">Escriba el motivo para anular.</small>}
        </VentanaConfirmar>
      )}
      <details className="su-hist"><summary>Historial · {(b.historial || []).length}</summary><Bitacora items={b.historial || []} /></details>
    </div>
  )
}

/* REGISTRAR O EDITAR UNA BAJA (D2): el cálculo en vivo, como el Formulario 110. */
function VentanaBaja({ baja = null, onCerrar }) {
  const [bajas, setBajas] = useBajas()
  const [cfg] = useConfigSubsidios()
  const { persona } = useGente()
  const { currentUser } = useUser()
  const [personaId, setPersonaId] = useState(baja?.personaId ?? null)
  const [tipo, setTipo] = useState(baja?.tipo || 'comun')
  const [desde, setDesde] = useState(baja?.desde || '')
  const [hasta, setHasta] = useState(baja?.hasta || '')
  const [certificado, setCertificado] = useState(baja?.certificado || null)
  const archivo = useRef(null)
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])
  const p = personaId != null ? persona(personaId) : null
  const borrador = { id: baja?.id || 'nueva', personaId, tipo, desde, hasta }
  const c = desde && hasta ? calcularBaja(borrador, p, cfg) : null
  const cruce = personaId != null && desde && hasta && hasta >= desde ? seCruza(borrador, bajas) : null
  const falta = personaId == null ? 'Elija a la persona' : !desde || !hasta ? 'Escriba las dos fechas' : hasta < desde ? '«Hasta» no puede ser antes de «desde»'
    : cruce ? `Se cruza con su baja del ${fechaTxt(cruce.desde)} al ${fechaTxt(cruce.hasta)}` : null
  async function adjuntar(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) setCertificado(await leerAdjunto(f))
  }
  function guardar() {
    if (falta) return
    const detalle = `${TIPOS_BAJA[tipo].t}, del ${fechaTxt(desde)} al ${fechaTxt(hasta)}${c && !c.falta ? ` · la Caja devolvería Bs ${bs(c.monto)}` : ''}`
    if (baja) {
      const cambios = [baja.tipo !== tipo && `Tipo: ${TIPOS_BAJA[baja.tipo].t} → ${TIPOS_BAJA[tipo].t}`, (baja.desde !== desde || baja.hasta !== hasta) && `Fechas: ${fechaTxt(baja.desde)}–${fechaTxt(baja.hasta)} → ${fechaTxt(desde)}–${fechaTxt(hasta)}`,
        baja.certificado?.nombre !== certificado?.nombre && `Certificado: ${baja.certificado?.nombre || 'sin'} → ${certificado?.nombre || 'sin'}`].filter(Boolean)
      if (cambios.length) setBajas(prev => prev.map(x => (x.id === baja.id ? { ...x, tipo, desde, hasta, certificado, historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Editó la baja', detalle: cambios }, ...(x.historial || [])] } : x)))
    } else {
      setBajas(prev => [...(prev || []), { id: nuevoId('ba'), personaId, tipo, desde, hasta, certificado, estado: 'porPresentar', creada: ahora(), por: currentUser.name,
        historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró la baja', detalle: [detalle] }] }])
    }
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={baja ? 'Editar la baja' : 'Registrar una baja'} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{baja ? 'Editar la baja' : 'Registrar una baja'}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span>
            {baja ? <Persona persona={p || { id: personaId, name: `Persona ${personaId}` }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}
          </div>
          <div className="bc-campo"><span>Tipo de baja</span>
            <select value={tipo} onChange={e => setTipo(e.target.value)}>
              {Object.entries(TIPOS_BAJA).map(([k, x]) => <option key={k} value={k}>{x.t} · {cfg.tipos[k].pct === null ? 'sin porcentaje' : `${String(cfg.tipos[k].pct).replace('.', ',')} %`}</option>)}
            </select>
            {tipo === 'accidente' && <small className="bc-tenue">Lleva el formulario de la Gestora sellado por la Caja.</small>}
          </div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Desde</span><input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
            <label className="bc-campo"><span>Hasta</span><input type="date" value={hasta} min={desde || undefined} onChange={e => setHasta(e.target.value)} /></label>
          </div>
          <div className="bc-campo">
            <span>Certificado de la Caja <em>PDF o foto · opcional</em></span>
            {certificado ? <div className="dc-adjunto"><Respaldo r={certificado} /><button type="button" className="bc-link-x" onClick={() => setCertificado(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar el certificado</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
            {!certificado && <small className="ag-amarillo">Sin el certificado, la Caja no devuelve nada. Se puede adjuntar después.</small>}
          </div>
          {c && !falta && (
            <div className="su-calc">
              {c.dias} {c.dias === 1 ? 'día' : 'días'}{c.carencia ? ` · los primeros ${c.carencia} no los cubre la Caja` : ''} · cubre {c.cubiertos}{c.desdeCubre ? ` (desde el ${corto(c.desdeCubre)})` : ''}
              {c.falta ? <div className="ag-rojo">{textoFalta(c.falta)}</div>
                : <div>Devuelve <b>Bs {bs(c.monto)}</b> ({bs(c.porDia)} × {c.cubiertos} × {String(cfg.tipos[tipo].pct).replace('.', ',')} %) · la empresa pone {bs(c.empresaPone)}</div>}
            </div>
          )}
          {p && <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>En la planilla de sueldos se paga el mes completo: la fila dirá «De baja del {corto(desde) || '…'} al {corto(hasta) || '…'}».</p>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> {baja ? 'Guardar los cambios' : 'Registrar la baja'}</button>
        </div>
      </div>
    </div>
  )
}

/* ═════════════════════════ SUBSIDIOS DE MATERNIDAD ═════════════════════════ */
const sumarMesPer = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}` }
function TabMaternidad() {
  const [regs, setRegs] = useMaternidad()
  const [sepelios] = useSepelios()
  const [retiros] = useRetiros()
  const [cfg] = useConfigSubsidios()
  const { item } = useGente()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const hoy = diaLocal()
  const [per, setPer] = useState(hoy.slice(0, 7))
  const [nacimiento, setNacimiento] = useState(null) // el registro
  const [editar, setEditar] = useState(null)
  const [cerrar, setCerrar] = useState(null)
  const [perdida, setPerdida] = useState(null) // { x, tipo: 'embarazo' | 'bebe' }
  const [motivo, setMotivo] = useState('')
  const [abierto, setAbierto] = useState(null)
  const [aEntregar, setAEntregar] = useState(null) // ERROR DE DEDO (25/11): marcar o quitar una entrega pide confirmar
  const meses = Array.from({ length: 19 }, (_, i) => sumarMesPer(hoy.slice(0, 7), i - 6))
  const retiroDel = id => retiroDe(retiros, id)?.fechaRetiro || null
  const cambiar = (r, cambio, que, detalle) => {
    const antes = regs
    setRegs(prev => prev.map(x => (x.id === r.id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que, ...(detalle ? { detalle: [detalle] } : {}) }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setRegs(antes))
  }
  const ctxDe = r => ({ hoyPer: hoy.slice(0, 7), retiro: retiroDel(r.personaId) })
  const delMes = (regs || []).map(r => ({ r, ...item(r.personaId), toca: leTocaEnElMes(r, per, ctxDe(r)) })).filter(x => x.toca)
  const todos = (regs || []).map(r => ({ r, ...item(r.personaId), etapa: etapaMaternidad(r, hoy), inam: inamovilidadDe(r, hoy) })).sort((a, b) => String(b.r.fechaControl || b.r.inicio5).localeCompare(String(a.r.fechaControl || a.r.inicio5)))
  const entregar = x => {
    const e = { ...(x.r.entregas || {}) }
    if (x.toca.entregado) delete e[per]; else e[per] = { quien: currentUser.name, cuando: ahora(), monto: montoSubsidio(x.toca.k, cfg) * x.toca.hijos }
    cambiar(x.r, { entregas: e }, x.toca.entregado ? `Quitó la entrega de ${SUBSIDIOS_MAT[x.toca.k].t.toLowerCase()} de ${nombreMesCorto(per)} a ${x.persona.name}` : `Entregó el ${SUBSIDIOS_MAT[x.toca.k].t.toLowerCase()} de ${nombreMesCorto(per)} a ${x.persona.name}${x.toca.k === 'prenatal' ? ' (con su control del mes)' : ''}`)
  }
  if (!todos.length && !(sepelios || []).length) return (
    <div className="sec-card"><EmptyState icon={Plus} title="Todavía no hay subsidios de maternidad" description="Registre el embarazo con el control prenatal en que está (5.º a 9.º mes): Souly dice cada mes a quién le toca el prenatal y después la lactancia, y avisa antes del parto." /></div>
  )
  return (
    <>
      <section className="cfg-card">
        <div className="su-cab-sec">
          <h2 className="cfg-tit" style={{ margin: 0 }}>Lo que toca en</h2>
          <select value={per} onChange={e => setPer(e.target.value)} aria-label="Mes">{meses.map(m => <option key={m} value={m}>{nombreMesCorto(m)}</option>)}</select>
          <small className="bc-tenue">Prenatal y lactancia, en especie: Bs {bs(montoSubsidio('prenatal', cfg))} y Bs {bs(montoSubsidio('lactancia', cfg))} al mes por cada hijo. El prenatal se entrega con el control del mes: sin control, ese mes se pierde.</small>
        </div>
        {delMes.length ? (
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Le toca</th><th className="num">Bs</th><th>Entrega</th></tr></thead>
              <tbody>{delMes.map(x => (
                <tr key={x.r.id}>
                  <td><Persona persona={x.persona} sub={beneficiariaTxt(x.r) ? `Para ${beneficiariaTxt(x.r)}` : x.persona.cargo} /></td>
                  <td>{SUBSIDIOS_MAT[x.toca.k].t}{x.toca.hijos > 1 && <div className="rm-sub">{x.toca.hijos} hijos</div>}</td>
                  <td className="num">{bs(montoSubsidio(x.toca.k, cfg) * x.toca.hijos)}</td>
                  <td>{x.toca.entregado
                    ? <span className="su-entregado"><span className="rm-chip aprobada">Entregado</span><small>{x.toca.entregado.quien}</small><button type="button" className="bc-link" onClick={() => setAEntregar(x)}>Quitar</button></span>
                    : x.toca.noCorresponde ? <span className="pll-tenue" style={{ fontSize: 12.5 }}>{x.toca.noCorresponde}</span>
                    : x.toca.perdido ? <span className="ag-amarillo" style={{ fontSize: 12.5 }}>{x.toca.perdido}</span>
                    : <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setAEntregar(x)}><Check size={13} /> {x.toca.k === 'prenatal' ? 'Trajo el control: entregado' : 'Marcar entregado'}</button>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="pll-tenue" style={{ fontSize: 13, margin: '10px 0 0' }}>En {nombreMesCorto(per)} no le toca a nadie.</p>}
      </section>

      <section className="cfg-card">
        <h2 className="cfg-tit">Los embarazos registrados</h2>
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Etapa</th><th>Entregado</th><th>Nacimiento · natalidad</th><th>Inamovilidad</th><th /></tr></thead>
            <tbody>{todos.map(x => [
              <tr key={x.r.id} id={`su-${x.r.id}`} className={`rm-clic${abierto === x.r.id ? ' ag-abierta' : ''}`} onClick={() => setAbierto(v => (v === x.r.id ? null : x.r.id))}>
                <td><Persona persona={x.persona} sub={beneficiariaTxt(x.r) ? `Para ${beneficiariaTxt(x.r)}` : x.persona.cargo} /></td>
                <td><span className={`rm-chip ${x.etapa.k === 'cerrado' || x.etapa.k === 'terminado' ? 'gris' : 'revision'}`}>{x.etapa.t}</span>{hijosDe(x.r) > 1 && <div className="rm-sub">{hijosDe(x.r)} hijos</div>}</td>
                <td>{(() => { const d = desgloseCaso(x.r, cfg, hoy, ctxDe(x.r)); const pct = d.previsto ? Math.min(100, d.entregado / d.previsto * 100) : 0; return <div className="su-avance" title={`Entregado Bs ${bs(d.entregado)} de Bs ${bs(d.previsto)} previstos`}><span><b>{bs0(d.entregado)}</b> de {bs0(d.previsto)}</span><i><em style={{ width: `${pct}%` }} /></i></div> })()}</td>
                <td>{x.r.nacimiento ? <>{fechaTxt(x.r.nacimiento)}<div className={`rm-sub${x.r.natalidad ? '' : ' ag-amarillo'}`}>{x.r.natalidad ? `natalidad Bs ${bs(x.r.natalidad.monto)}${x.r.natalidad.forma ? ` · ${x.r.natalidad.forma.toLowerCase()}` : ''}` : 'falta registrar la natalidad'}</div></> : <span className="pll-tenue">parto el {fechaTxt(x.r.fpp)}</span>}</td>
                <td>{x.inam.activa ? <span className="rm-chip borrador">{x.inam.hasta ? `hasta ${fechaTxt(x.inam.hasta)}` : 'activa'}</span> : <span className="pll-tenue">—</span>}</td>
                <td>{abierto === x.r.id ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</td>
              </tr>,
              abierto === x.r.id && <tr key={`d${x.r.id}`}><td colSpan={6} className="ag-det-td"><div className="ag-det" onClick={e => e.stopPropagation()}>
                <CasoMaternidad r={x.r} cfg={cfg} hoy={hoy} ctx={ctxDe(x.r)} inam={x.inam} retiro={retiroDel(x.r.personaId)} />
                {x.r.cerrado && <p className="su-det-fila">Cerrado: {x.r.cerrado.motivo}</p>}
                {!x.r.cerrado && (
                  <div className="rm-acciones" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                    {(!x.r.nacimiento || !x.r.natalidad) && <button className="pl-btn-save bc-chico" onClick={() => setNacimiento(x.r)}><Plus size={13} /> {x.r.nacimiento ? 'Registrar el pago de la natalidad' : 'Registrar el nacimiento (pasa a lactancia)'}</button>}
                    <button className="pl-btn-cancel bc-chico" onClick={() => setEditar(x.r)}>Editar</button>
                    <button className="pl-btn-cancel bc-chico" onClick={() => setPerdida({ x, tipo: x.r.nacimiento ? 'bebe' : 'embarazo' })}>{x.r.nacimiento ? 'Falleció el bebé' : 'Pérdida del embarazo'}</button>
                    <button className="bc-link ag-rojo" onClick={() => { setMotivo(''); setCerrar(x) }}>Cerrar</button>
                  </div>
                )}
                <details className="su-hist"><summary>Historial · {(x.r.historial || []).length}</summary><Bitacora items={x.r.historial || []} /></details>
              </div></td></tr>,
            ])}
            {!todos.length && <tr><td colSpan={6} className="pll-tenue" style={{ textAlign: 'center', padding: 18 }}>Ningún embarazo registrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <Sepelios />
      <p className="ag-nota">Souly no presenta estos subsidios: la planilla la arma el SEDES (Servicio Departamental de Salud), con pago hasta el día 10. Aquí se registran, se avisan y se listan.</p>
      {nacimiento && <VentanaNacimiento reg={nacimiento} onCerrar={() => setNacimiento(null)} onGuardar={(cambio, que, det) => { cambiar(nacimiento, cambio, que, det); setNacimiento(null) }} />}
      {editar && <VentanaEmbarazo reg={editar} onCerrar={() => setEditar(null)} />}
      {aEntregar && (() => {
        const x = aEntregar, quitar = !!x.toca.entregado, sub = SUBSIDIOS_MAT[x.toca.k].t.toLowerCase()
        const monto = Number(x.toca.entregado?.monto) || montoSubsidio(x.toca.k, cfg) * x.toca.hijos
        return (
          <VentanaConfirmar titulo={quitar ? 'Quitar la entrega' : `Entregar el ${sub}`} no={quitar ? 'No, dejarla' : 'Cancelar'} si={quitar ? 'Sí, quitar' : 'Sí, entregado'} peligro={quitar}
            onNo={() => setAEntregar(null)} onSi={() => { entregar(x); setAEntregar(null) }}>
            <p style={{ margin: 0 }}><b>{x.persona.name}</b>{beneficiariaTxt(x.r) ? ` (para ${beneficiariaTxt(x.r)})` : ''} · {sub} de {nombreMesCorto(per)} · Bs {bs(monto)}{x.toca.hijos > 1 ? ` (${x.toca.hijos} hijos)` : ''}</p>
            <p className="bc-tenue" style={{ margin: '8px 0 0', fontSize: 12.5 }}>{quitar
              ? `Vuelve a «por entregar». Lo marcó ${x.toca.entregado.quien}. Queda en el historial.`
              : x.toca.k === 'prenatal' ? 'Solo si trajo el control prenatal de este mes: sin control, el prenatal de ese mes se pierde. Queda en el historial.' : 'Queda en el historial con su nombre y la fecha.'}</p>
          </VentanaConfirmar>
        )
      })()}
      {perdida && <VentanaSepelio inicial={{ personaId: perdida.x.r.personaId, fallecido: perdida.tipo === 'bebe' ? 'Su bebé' : 'Pérdida del embarazo', beneficiario: beneficiariaTxt(perdida.x.r) || perdida.x.persona.name }}
        onCerrar={() => setPerdida(null)}
        onGuardado={() => { cambiar(perdida.x.r, { cerrado: { motivo: perdida.tipo === 'bebe' ? 'Falleció el bebé: se pagó el sepelio y termina la inamovilidad' : 'Pérdida del embarazo: se pagó el sepelio y termina la inamovilidad', cuando: ahora(), perdida: true } }, perdida.tipo === 'bebe' ? 'Falleció el bebé' : 'Pérdida del embarazo', 'Se cierra el caso con sepelio y sin inamovilidad'); setPerdida(null) }} />}
      {cerrar && (
        <VentanaConfirmar titulo={`Cerrar el registro de ${cerrar.persona.name}`} no="No, dejarlo" si="Sí, cerrar" onNo={() => setCerrar(null)}
          onSi={() => { if (!motivo.trim()) return; cambiar(cerrar.r, { cerrado: { motivo: motivo.trim(), cuando: ahora() } }, `Cerró el registro de ${cerrar.persona.name}`, motivo.trim()); setCerrar(null) }}>
          <p style={{ margin: '0 0 8px' }}>Deja de aparecer en la lista del mes y en los avisos. Lo entregado queda en su historial.</p>
          <label className="bc-campo"><span>Motivo</span><input value={motivo} autoFocus onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: dejó de trabajar en la empresa" /></label>
        </VentanaConfirmar>
      )}
      {aviso}
    </>
  )
}

/* EL DESGLOSE DE UN EMBARAZO (24/11/2026, pedido de Israel: «no me gusta la forma del desglose»).
   Arriba, la plata del caso (previsto, entregado, por entregar), como el «Payment schedule» de
   Square. Abajo, una línea de tiempo con un casillero por mes, agrupada por etapa (prenatal,
   natalidad, lactancia), como la grilla mensual de pagos de ShareWillow: lleno = entregado, con
   borde = por entregar, gris = no se entregó, punteado = estimado (la lactancia antes del
   nacimiento se cuenta desde la fecha probable de parto). El mes de hoy lleva un anillo. Debajo,
   la inamovilidad como franja de aviso (Souly avisa, no bloquea). */
const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const bs0 = n => (n ?? 0).toLocaleString('es-ES', { maximumFractionDigits: 2, useGrouping: 'always' })
function desgloseCaso(r, cfg, hoy, ctx) {
  const hijos = hijosDe(r)
  const monto = k => montoSubsidio(k, cfg) * hijos
  const pren = mesesPrenatal(r)
  const estimada = !r.nacimiento
  const base = r.nacimiento || (/^\d{4}-\d{2}-\d{2}$/.test(r.fpp || '') ? r.fpp : null)
  // Un caso cerrado sin nacimiento (pérdida del embarazo) no tiene lactancia: no se estima.
  const lac = r.nacimiento ? mesesLactancia(r) : base && !r.cerrado ? Array.from({ length: 12 }, (_, i) => sumarMesPer(base.slice(0, 7), i)) : []
  const corte = r.cerrado ? String(r.cerrado.cuando || hoy).slice(0, 7) : null
  /* ok: entregado · no: le tocaba y no se entregó · fuera: ya no le toca (después del retiro o del
     cierre), no cuenta en lo previsto · est: lactancia estimada · pend: por entregar (24/11). */
  const celda = (m, k) => {
    const t = estimada && k === 'lactancia' ? null : leTocaEnElMes(r, m, ctx)
    const est = t?.entregado ? 'ok' : t?.noCorresponde ? 'fuera' : r.cerrado ? (m > corte ? 'fuera' : 'no') : t?.perdido ? 'no' : estimada && k === 'lactancia' ? 'est' : 'pend'
    const tip = t?.entregado ? `Entregado · ${t.entregado.quien}` : est === 'fuera' ? t?.noCorresponde || 'El caso se cerró: ya no le toca' : est === 'no' ? t?.perdido || 'No se entregó' : est === 'est' ? 'Estimado: empieza con el nacimiento' : 'Por entregar'
    return { m, k, est, tip }
  }
  const celdasPre = pren.map(m => celda(m, 'prenatal'))
  const celdasLac = lac.map(m => celda(m, 'lactancia'))
  const nat = { est: r.natalidad ? 'ok' : r.cerrado ? (r.nacimiento ? 'no' : 'fuera') : r.nacimiento ? 'pend' : 'est' }
  const natVal = r.natalidad ? Number(r.natalidad.monto) || monto('natalidad') : monto('natalidad')
  // Lo entregado sale de las celdas: las entregas guardadas antes del 23/11 no traen el monto, se usa el del subsidio.
  const valorDe = c => { const e = r.entregas?.[c.m]; return Number(e?.monto) || monto(c.k) }
  const celdas = [...celdasPre, ...celdasLac]
  // Lo previsto usa lo que de verdad se pagó donde ya se pagó; lo que ya no le toca no cuenta.
  const previsto = celdas.filter(c => c.est !== 'fuera').reduce((s, c) => s + (c.est === 'ok' ? valorDe(c) : monto(c.k)), 0) + (nat.est === 'fuera' ? 0 : natVal)
  const entregado = celdas.filter(c => c.est === 'ok').reduce((s, c) => s + valorDe(c), 0) + (r.natalidad ? natVal : 0)
  const perdido = celdas.filter(c => c.est === 'no').reduce((s, c) => s + monto(c.k), 0) + (nat.est === 'no' ? natVal : 0)
  const fuera = celdas.some(c => c.est === 'fuera') || nat.est === 'fuera'
  return { hijos, monto, pren, lac, estimada, celdasPre, celdasLac, nat, previsto, entregado, perdido, fuera, porEntregar: Math.max(0, previsto - entregado - perdido) }
}
function CasoMaternidad({ r, cfg, hoy, ctx, inam, retiro }) {
  const hoyPer = hoy.slice(0, 7)
  const { hijos, monto, pren, lac, estimada, celdasPre, celdasLac, nat, previsto, entregado, perdido, porEntregar } = desgloseCaso(r, cfg, hoy, ctx)
  // La leyenda muestra solo los estados que aparecen en este caso.
  const hay = new Set([...celdasPre, ...celdasLac, nat].map(c => c.est))
  if ([...celdasPre, ...celdasLac].some(c => c.m === hoyPer)) hay.add('hoy')
  const Mes = ({ c, primero }) => {
    const anio = primero || c.m.endsWith('-01')
    return (
      <div className={`su-mes ${c.est}${c.m === hoyPer ? ' hoy' : ''}`} title={`${nombreMesCorto(c.m)} · ${c.tip}`} role="listitem">
        <span>{MES3[Number(c.m.slice(5, 7)) - 1]}</span>
        <i>{c.est === 'ok' ? <Check size={13} strokeWidth={3} /> : c.est === 'no' ? '–' : ''}</i>
        <small>{c.m === hoyPer ? 'hoy' : anio ? c.m.slice(0, 4) : ''}</small>
      </div>
    )
  }
  return (
    <div className="su-caso">
      <div className="su-resumen">
        <div><span>Previsto</span><b>Bs {bs(previsto)}</b>{(hijos > 1 || (estimada && lac.length > 0)) && <small>{[hijos > 1 && `${hijos} hijos`, estimada && lac.length > 0 && 'lactancia estimada'].filter(Boolean).join(' · ')}</small>}</div>
        <div><span>Entregado</span><b className={entregado ? 'verde' : ''}>Bs {bs(entregado)}</b></div>
        {perdido > 0 && <div><span>No se entregó</span><b className="tenue">Bs {bs(perdido)}</b></div>}
        <div><span>Por entregar</span><b>Bs {bs(porEntregar)}</b></div>
      </div>
      <div className="su-tl" role="list" aria-label="Línea de tiempo del subsidio">
        {pren.length > 0 && <div className="su-fase pre">
          <div className="su-fase-cab"><b>Prenatal</b>{pren.length} × Bs {bs0(monto('prenatal'))}</div>
          <div className="su-meses">{celdasPre.map((c, i) => <Mes key={c.m} c={c} primero={i === 0} />)}</div>
        </div>}
        <div className="su-fase nat">
          <div className="su-fase-cab"><b>Natalidad</b>Bs {bs0(monto('natalidad'))}</div>
          <div className="su-meses">
            <div className={`su-mes ancho ${nat.est}`} role="listitem" title={nat.est === 'fuera' ? 'No nació: no corresponde' : r.natalidad ? `Pagada el ${fechaTxt(r.natalidad.fecha)}${r.natalidad.forma ? ` · ${r.natalidad.forma.toLowerCase()}` : ''}` : r.nacimiento ? 'Falta registrar el pago' : 'Se paga al nacer'}>
              <span>{fechaTxt(r.nacimiento || r.fpp).slice(0, 5) || '—'}</span>
              <i>{nat.est === 'ok' ? <Check size={13} strokeWidth={3} /> : nat.est === 'no' ? '–' : ''}</i>
              <small>{r.nacimiento ? 'nació' : 'parto'}</small>
            </div>
          </div>
        </div>
        {lac.length > 0 && <div className="su-fase lac">
          <div className="su-fase-cab"><b>Lactancia</b>{lac.length} × Bs {bs0(monto('lactancia'))}{estimada && <em> · desde el nacimiento</em>}</div>
          <div className="su-meses">{celdasLac.map((c, i) => <Mes key={c.m} c={c} primero={i === 0} />)}</div>
        </div>}
      </div>
      <div className="su-leyenda" aria-hidden="true">
        {[['ok', 'Entregado'], ['pend', 'Por entregar'], ['no', 'No se entregó'], ['fuera', 'Ya no le toca'], ['est', 'Estimado']].filter(([k]) => hay.has(k)).map(([k, t]) => <span key={k}><i className={k} />{t}</span>)}{hay.has('hoy') && <span><i className="hoy" />Mes de hoy</span>}
      </div>
      <div className={`su-inam${inam.activa ? '' : ' off'}`}>
        <ShieldAlert size={15} />
        <span><b>{inam.activa ? 'Inamovilidad' : 'Sin inamovilidad'}</b> · {inam.activa
          ? (inam.hasta ? `hasta el ${fechaTxt(inam.hasta)}, cuando el bebé cumple un año.` : `desde el registro${r.creada ? ` (${fechaTxt(String(r.creada).slice(0, 10))})` : ''} hasta que el bebé cumpla un año${r.fpp ? ` (si nace el ${fechaTxt(r.fpp)}, hasta el ${fechaTxt(sumarDias(sumarMesesIso(r.fpp, 12), -1))})` : ''}.`)
          : String(inam.texto || '').replace(/^Sin inamovilidad:\s*/, '').replace(/^./, c => c.toUpperCase()) + '.'}
          {inam.activa && <small>Es un aviso: retirarla o bajarle el sueldo puede tener consecuencias legales.</small>}
          {retiro && !r.cerrado && <small>Se retira el {fechaTxt(retiro)}: como mucho 2 entregas después del retiro.</small>}
        </span>
      </div>
    </div>
  )
}

function Sepelios() {
  const [sepelios] = useSepelios()
  const { item } = useGente()
  if (!(sepelios || []).length) return null
  return (
    <section className="cfg-card">
      <h2 className="cfg-tit">Sepelios</h2>
      <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr><th>Colaborador</th><th>Falleció</th><th>Lo recibe</th><th className="num">Monto</th><th>Pago</th></tr></thead>
          <tbody>{sepelios.map(s => { const x = item(s.personaId); return (
            <tr key={s.id}><td><Persona persona={x.persona} /></td><td>{s.fallecido}<div className="rm-sub">el {fechaTxt(s.fecha)}</div></td><td>{s.beneficiario}</td><td className="num">{bs(s.monto)}</td><td>{fechaTxt(s.fechaPago)}<div className="rm-sub">{s.forma}</div></td></tr>
          ) })}</tbody>
        </table>
      </div>
    </section>
  )
}

/* REGISTRAR O EDITAR UN EMBARAZO (23/11/2026, Fabiola 21/11: «recursos humanos no va a querer
   completar tanto»): pocos campos. Quién trabaja en la empresa; si es el papá, la beneficiaria
   (nombre, carnet, nacimiento); cuántos hijos; en qué control prenatal está (5.º a 9.º) y su fecha;
   la fecha probable de parto, que se corrige si el parto se adelanta. Desde el registro corre la
   inamovilidad (D10 de Israel). */
function VentanaEmbarazo({ reg = null, onCerrar }) {
  const [regs, setRegs] = useMaternidad()
  const { persona } = useGente()
  const { currentUser } = useUser()
  const b0 = typeof reg?.beneficiaria === 'string' ? { nombre: reg.beneficiaria } : reg?.beneficiaria || null
  const [personaId, setPersonaId] = useState(reg?.personaId ?? null)
  const [esPapa, setEsPapa] = useState(!!b0?.nombre)
  const [ben, setBen] = useState({ nombre: b0?.nombre || '', ci: b0?.ci || '', nacimiento: b0?.nacimiento || '' })
  const [hijos, setHijos] = useState(String(reg?.hijos || 1))
  const [control, setControl] = useState(String(reg?.controlDesde || 5))
  const [fechaControl, setFechaControl] = useState(reg?.fechaControl || reg?.inicio5 || '')
  const [fpp, setFpp] = useState(reg?.fpp || '')
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])
  const p = personaId != null ? persona(personaId) : null
  const ya = !reg && personaId != null && (regs || []).find(r => r.personaId === personaId && !r.cerrado && etapaMaternidad(r, diaLocal()).k !== 'terminado')
  const falta = personaId == null ? 'Elija a la persona' : esPapa && !ben.nombre.trim() ? 'Escriba el nombre de la beneficiaria' : !fechaControl ? 'Escriba la fecha del control' : !fpp ? 'Escriba la fecha probable de parto' : fpp <= fechaControl ? 'El parto tiene que ser después del control'
    : ya ? `${p?.name.split(' ')[0]} ya tiene un registro abierto` : null
  const borrador = { controlDesde: Number(control), fechaControl, inicio5: fechaControl, fpp }
  const meses = !falta || falta.startsWith('Elija') ? mesesPrenatal(borrador) : []
  function guardar() {
    if (falta) return
    const beneficiaria = esPapa ? { nombre: ben.nombre.trim(), ci: ben.ci.trim(), nacimiento: ben.nacimiento } : null
    const datos = { ...borrador, hijos: Math.max(1, Number(hijos) || 1), beneficiaria }
    if (reg) {
      const cambios = [(reg.fechaControl || reg.inicio5) !== fechaControl && `Control: ${fechaTxt(reg.fechaControl || reg.inicio5)} → ${fechaTxt(fechaControl)}`, String(reg.controlDesde || 5) !== control && `Desde el ${reg.controlDesde || 5}.º → ${control}.º control`,
        reg.fpp !== fpp && `Parto: ${fechaTxt(reg.fpp)} → ${fechaTxt(fpp)}`, (reg.hijos || 1) !== datos.hijos && `Hijos: ${reg.hijos || 1} → ${datos.hijos}`, beneficiariaTxt(reg) !== (beneficiaria?.nombre || '') && `Para: ${beneficiariaTxt(reg) || 'la trabajadora'} → ${beneficiaria?.nombre || 'la trabajadora'}`].filter(Boolean)
      if (cambios.length) setRegs(prev => prev.map(x => (x.id === reg.id ? { ...x, ...datos, historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Editó el registro', detalle: cambios }, ...(x.historial || [])] } : x)))
    } else {
      setRegs(prev => [...(prev || []), { id: nuevoId('ma'), personaId, ...datos, nacimiento: null, natalidad: null, entregas: {}, creada: ahora(), por: currentUser.name,
        historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró el embarazo', detalle: [`${control}.º control el ${fechaTxt(fechaControl)} · parto el ${fechaTxt(fpp)}${datos.hijos > 1 ? ` · ${datos.hijos} hijos` : ''} · desde hoy corre la inamovilidad`] }] }])
    }
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar un embarazo" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{reg ? 'Editar el embarazo' : 'Registrar un embarazo'}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Quién trabaja en la empresa</span>{reg ? <Persona persona={p || { id: personaId, name: `Persona ${personaId}` }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}</div>
          <label className="hf-chk"><input type="checkbox" checked={esPapa} onChange={e => setEsPapa(e.target.checked)} /> Es el papá: la beneficiaria es su esposa o conviviente</label>
          {esPapa && (
            <div className="dc-dos">
              <label className="bc-campo"><span>Nombre de la beneficiaria</span><input value={ben.nombre} onChange={e => setBen({ ...ben, nombre: e.target.value })} maxLength={80} /></label>
              <label className="bc-campo"><span>Carnet <em>opcional</em></span><input value={ben.ci} onChange={e => setBen({ ...ben, ci: e.target.value })} maxLength={20} /></label>
            </div>
          )}
          <div className="dc-dos">
            <label className="bc-campo"><span>En qué control prenatal está</span>
              <select value={control} onChange={e => setControl(e.target.value)}>{[5, 6, 7, 8, 9].map(n => <option key={n} value={n}>{n}.º mes</option>)}</select>
            </label>
            <label className="bc-campo"><span>Fecha de ese control</span><input type="date" value={fechaControl} onChange={e => setFechaControl(e.target.value)} /></label>
          </div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Fecha probable de parto</span><input type="date" value={fpp} min={fechaControl || undefined} onChange={e => setFpp(e.target.value)} /></label>
            <label className="bc-campo"><span>Hijos que espera</span><select value={hijos} onChange={e => setHijos(e.target.value)}>{[1, 2, 3].map(n => <option key={n} value={n}>{n === 1 ? 'Uno' : n === 2 ? 'Dos (mellizos)' : 'Tres'}</option>)}</select></label>
          </div>
          {meses.length > 0 && <div className="su-calc">Prenatal: {meses.length} {meses.length === 1 ? 'mes' : 'meses'} ({meses.map(m => nombreMesCorto(m).replace(/ de \d+$/, '')).join(', ')}), cada uno con su control. Desde el registro corre la inamovilidad.</div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> {reg ? 'Guardar los cambios' : 'Registrar'}</button>
        </div>
      </div>
    </div>
  )
}

/* EL NACIMIENTO Y EL PAGO DE LA NATALIDAD (un pago, fuera de planilla). */
function VentanaNacimiento({ reg, onCerrar, onGuardar }) {
  const [cfg] = useConfigSubsidios()
  const hoy = diaLocal()
  const [fecha, setFecha] = useState(reg.nacimiento || '')
  const [monto, setMonto] = useState('')
  const [fechaPagoEscrita, setFechaPago] = useState('')
  const fechaPago = fechaPagoEscrita || (fecha && fecha > hoy ? fecha : hoy) // de entrada, hoy o el nacimiento si es después
  const [forma, setForma] = useState(FORMAS[0])
  const montoUsar = monto === '' ? montoSubsidio('natalidad', cfg) * hijosDe(reg) : Number(monto)
  const falta = !fecha ? 'Escriba la fecha de nacimiento' : fecha < (reg.fechaControl || reg.inicio5) ? 'El nacimiento no puede ser antes del control registrado' : !(montoUsar >= 0) ? 'Revise el monto'
    : fechaPago < fecha ? 'El pago no puede ser antes del nacimiento' : null
  function guardar() {
    if (falta) return
    const nat = { monto: Math.round(montoUsar * 100) / 100, fecha: fechaPago, forma }
    onGuardar({ nacimiento: fecha, natalidad: nat }, reg.nacimiento ? 'Registró el pago de la natalidad' : 'Registró el nacimiento y la natalidad', `Nació el ${fechaTxt(fecha)} · natalidad Bs ${bs(nat.monto)} (${forma.toLowerCase()}) el ${fechaTxt(fechaPago)}`)
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar el nacimiento" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{reg.nacimiento ? 'El pago de la natalidad' : 'Registrar el nacimiento'}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <label className="bc-campo"><span>Fecha de nacimiento</span><input type="date" value={fecha} disabled={!!reg.nacimiento} onChange={e => setFecha(e.target.value)} /></label>
          <div className="dc-dos">
            <label className="bc-campo"><span>Natalidad (Bs)</span><input type="number" min="0" step="0.01" value={monto} placeholder={bs(montoSubsidio('natalidad', cfg) * hijosDe(reg))} onChange={e => setMonto(e.target.value)} /></label>
            <label className="bc-campo"><span>Se pagó el</span><input type="date" value={fechaPago} onChange={e => setFechaPago(e.target.value)} /></label>
          </div>
          <div className="bc-campo"><span>Cómo</span><select value={forma} onChange={e => setForma(e.target.value)}>{FORMAS.map(f => <option key={f}>{f}</option>)}</select></div>
          <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>Bs {bs(montoSubsidio('natalidad', cfg))} por cada hijo (Configuración). Va fuera de planilla. Con el nacimiento se «libera» a lactancia: se corta el prenatal.</p>
          {fecha && <div className="su-calc">La lactancia corre del {fechaTxt(fecha)} al {fechaTxt(finLactancia(fecha))}.</div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* EL SEPELIO: un pago, con quién lo recibe. Nunca hablado con Fabiola. */
function VentanaSepelio({ onCerrar, inicial = null, onGuardado = null }) {
  const { persona } = useGente()
  const [, setSepelios] = useSepelios()
  const [cfg] = useConfigSubsidios()
  const { currentUser } = useUser()
  const hoy = diaLocal()
  const [personaId, setPersonaId] = useState(inicial?.personaId ?? null)
  const [fallecido, setFallecido] = useState(inicial?.fallecido || '')
  const [fecha, setFecha] = useState('')
  const [beneficiario, setBeneficiario] = useState(inicial?.beneficiario || '')
  const [monto, setMonto] = useState('')
  const [fechaPago, setFechaPago] = useState(hoy)
  const [forma, setForma] = useState(FORMAS[0])
  const montoUsar = monto === '' ? montoSubsidio('sepelio', cfg) : Number(monto)
  const falta = personaId == null ? 'Elija al colaborador' : !fallecido.trim() ? 'Escriba quién falleció' : !fecha ? 'Escriba la fecha' : !beneficiario.trim() ? 'Escriba quién lo recibe' : null
  function guardar() {
    if (falta) return
    setSepelios(prev => [...(prev || []), { id: nuevoId('se'), personaId, fallecido: fallecido.trim(), fecha, beneficiario: beneficiario.trim(), monto: Math.round(montoUsar * 100) / 100, fechaPago, forma, creada: ahora(), por: currentUser.name }])
    if (onGuardado) onGuardado(); else onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar un sepelio" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Registrar un sepelio</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Colaborador</span>{inicial ? <Persona persona={persona(personaId) || { id: personaId, name: '' }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}</div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Quién falleció</span><input value={fallecido} onChange={e => setFallecido(e.target.value)} placeholder="Por ejemplo: su hijo menor de un año" /></label>
            <label className="bc-campo"><span>Fecha</span><input type="date" value={fecha} max={hoy} onChange={e => setFecha(e.target.value)} /></label>
          </div>
          <label className="bc-campo"><span>Quién recibe el pago</span><input value={beneficiario} onChange={e => setBeneficiario(e.target.value)} placeholder="Nombre" /></label>
          <div className="dc-dos">
            <label className="bc-campo"><span>Monto (Bs)</span><input type="number" min="0" step="0.01" value={monto} placeholder={bs(montoSubsidio('sepelio', cfg))} onChange={e => setMonto(e.target.value)} /></label>
            <label className="bc-campo"><span>Se pagó el</span><input type="date" value={fechaPago} onChange={e => setFechaPago(e.target.value)} /></label>
          </div>
          <div className="bc-campo"><span>Cómo</span><select value={forma} onChange={e => setForma(e.target.value)}>{FORMAS.map(f => <option key={f}>{f}</option>)}</select></div>
          <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>Por ley, hasta los 19 años del hijo; en la práctica, el primer año. Con la pérdida del embarazo o si fallece el bebé, se paga el sepelio y termina la inamovilidad.</p>
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> Registrar</button>
        </div>
      </div>
    </div>
  )
}

/* ═════════════════════════ PLANILLA DE INCAPACIDAD ═════════════════════════ */
function TabIncapacidad() {
  const [bajas, setBajas] = useBajas()
  const [cfg] = useConfigSubsidios()
  const { colaboradores, nodos, porId, item } = useGente()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const hoy = diaLocal()
  const meses = useMemo(() => {
    const s = new Set([hoy.slice(0, 7)])
    for (const b of bajas || []) if (!b.anulada && b.desde && b.hasta) for (const m of calcularBaja(b, null, {}).porMes) s.add(m.per)
    return [...s].sort().reverse()
  }, [bajas, hoy])
  // De entrada, el mes de hoy; si no tiene bajas, el último mes pasado que sí tenga.
  const [per, setPer] = useState(() => { const m0 = hoy.slice(0, 7); return bajasDelMes(bajas, m0).length ? m0 : meses.find(m => m < m0 && bajasDelMes(bajas, m).length) || m0 })
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const filas = useMemo(() => planillaIncapacidad(bajas, per, colaboradores, cfg).map(x => ({ ...x, ...item(x.baja.personaId) })), [bajas, per, colaboradores, cfg]) // eslint-disable-line react-hooks/exhaustive-deps
  const vistas = filtrar(filas, filtros, busqueda, porId)
  const total = vistas.reduce((s, x) => s + (x.calc.falta ? 0 : x.mes.monto), 0)
  const sinCalc = vistas.filter(x => x.calc.falta)
  const porPresentar = vistas.filter(x => estadoBaja(x.baja, hoy, x.calc).k === 'porPresentar')
  const presentarTodas = () => {
    const ids = new Set(porPresentar.map(x => x.baja.id))
    const antes = bajas
    setBajas(prev => prev.map(b => (ids.has(b.id) ? { ...b, estado: 'presentada', presentada: hoy, historial: [{ cuando: ahora(), quien: currentUser.name, que: `Marcó presentada a la Caja (planilla de incapacidad de ${nombreMesCorto(per)})` }, ...(b.historial || [])] } : b)))
    setConfirmar(false)
    mostrarAviso(`${ids.size} ${ids.size === 1 ? 'baja marcada' : 'bajas marcadas'} como presentadas`, () => setBajas(antes))
  }
  return (
    <>
      <section className="cfg-card">
        <div className="su-cab-sec">
          <h2 className="cfg-tit" style={{ margin: 0 }}>Planilla de incapacidad de</h2>
          <select value={per} onChange={e => setPer(e.target.value)} aria-label="Mes">{meses.map(m => <option key={m} value={m}>{nombreMesCorto(m)}</option>)}</select>
        </div>
        <p className="bc-tenue" style={{ margin: '6px 0 0', fontSize: 13 }}>Las bajas con días en este mes y lo que la Caja debe devolver por esos días. <b>Es el formato de Souly</b>: el de la Caja está pendiente y se arma igual cuando llegue.</p>
      </section>
      {filas.length ? (<>
        <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda}
          derecha={<BotonesDescarga onDescargar={f => descargarIncapacidad(f, `Planilla de incapacidad ${per}`, vistas, { subtitulo: `${nombreMesCorto(per)} · ${vistas.length} ${vistas.length === 1 ? 'baja' : 'bajas'} · devuelve la Caja Bs ${bs(total)}`, hoy })} />} />
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Tipo</th><th>En el mes</th><th className="num">Días</th><th className="num">Cubre la Caja</th><th className="num">Haber</th><th className="num">%</th><th className="num">Devuelve</th><th>Estado</th></tr></thead>
            <tbody>{vistas.map(x => { const e = estadoBaja(x.baja, hoy, x.calc); return (
              <tr key={x.baja.id}>
                <td><Persona persona={x.persona} sub={x.persona.ficha?.['1.11'] ? `CI ${x.persona.ficha['1.11']}` : x.persona.cargo} /></td>
                <td>{TIPOS_BAJA[x.baja.tipo]?.t}{!x.baja.certificado && <div className="rm-sub ag-amarillo">sin certificado</div>}</td>
                <td>{corto(x.mes.desde)} · {corto(x.mes.hasta)}{x.calc.porMes.length > 1 && <div className="rm-sub">baja del {fechaTxt(x.baja.desde)} al {fechaTxt(x.baja.hasta)}</div>}</td>
                <td className="num">{x.mes.dias}</td>
                <td className="num">{x.mes.cubiertos}</td>
                <td className="num">{x.calc.haber ? bs(x.calc.haber) : <span className="ag-rojo">Falta</span>}</td>
                <td className="num">{x.calc.pct === null ? <span className="ag-rojo">Falta</span> : String(x.calc.pct).replace('.', ',')}</td>
                <td className="num pll-liquido">{x.calc.falta ? '—' : bs(x.mes.monto)}</td>
                <td><span className={`rm-chip ${TONO[e.tono]}`}>{e.t}</span></td>
              </tr>
            ) })}</tbody>
            <tfoot><tr><td colSpan={7}><b>Total · {vistas.length} {vistas.length === 1 ? 'baja' : 'bajas'}</b></td><td className="num pll-liquido"><b>{bs(total)}</b></td><td /></tr></tfoot>
          </table>
        </div>
        {sinCalc.length > 0 && <p className="ag-bloqueo"><AlertTriangle size={14} /> {sinCalc.length === 1 ? 'Una baja no se puede calcular' : `${sinCalc.length} bajas no se pueden calcular`}: {sinCalc.map(x => `${x.persona.name.split(' ')[0]} (${x.calc.falta === 'pct' ? 'falta el porcentaje del tipo de baja, en Configuración' : x.calc.falta === 'haber' ? 'falta el haber en su ficha' : 'faltan las fechas'})`).join(', ')}.</p>}
        {porPresentar.length > 0 && (
          <div className="rm-acciones" style={{ justifyContent: 'space-between' }}>
            <span className="bc-tenue" style={{ fontSize: 13 }}>{porPresentar.length} {porPresentar.length === 1 ? 'baja terminada sin presentar' : 'bajas terminadas sin presentar'}.</span>
            <button className="pl-btn-save" onClick={() => setConfirmar(true)}><Check size={14} /> Marcarlas presentadas hoy</button>
          </div>
        )}
      </>) : <div className="sec-card"><EmptyState icon={Paperclip} title={`Sin bajas en ${nombreMesCorto(per)}`} description="Cuando haya bajas con días en este mes, aparecen aquí con lo que debe devolver la Caja." /></div>}
      {confirmar && (
        <VentanaConfirmar titulo="Marcar presentadas a la Caja" no="No, todavía no" si={`Sí, marcar ${porPresentar.length}`} peligro={false} onNo={() => setConfirmar(false)} onSi={presentarTodas}>
          <p style={{ margin: 0 }}>{porPresentar.map(x => x.persona.name.split(' ')[0]).join(', ')}: quedan presentadas con fecha de hoy. Se puede deshacer y cada una lo anota en su historial.{porPresentar.some(x => !x.baja.certificado) ? ' Ojo: alguna no tiene certificado.' : ''}</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </>
  )
}

/* ═════════════════════════ SALDO CON LA CAJA (D5) ═════════════════════════ */
function TabSaldo() {
  const [bajas] = useBajas()
  const [cfg] = useConfigSubsidios()
  const { colaboradores } = useGente()
  const hoy = diaLocal()
  const s = useMemo(() => saldoConLaCaja(bajas, colaboradores, cfg, hoy), [bajas, colaboradores, cfg, hoy])
  const devueltas = s.filas.filter(x => x.baja.estado === 'devuelta').sort((a, b) => String(b.baja.devuelta?.fecha).localeCompare(String(a.baja.devuelta?.fecha)))
  return (
    <>
      <div className="mc-num su-saldo">
        <div><span>Reconoció la Caja</span><b className="verde">{bs(s.reconocido)}</b><small>a favor de la empresa</small></div>
        <div><span>Presentado, esperando</span><b>{bs(s.esperando)}</b><small>lo que calculó Souly</small></div>
        <div><span>Por presentar</span><b>{bs(s.porPresentar)}</b><small>incluye las bajas en curso</small></div>
        {s.diferencia !== 0 && <div><span>Diferencia con lo calculado</span><b className={s.diferencia < 0 ? 'ag-rojo' : ''}>{s.diferencia > 0 ? '+' : '−'}{bs(Math.abs(s.diferencia))}</b><small>en las devueltas</small></div>}
      </div>
      <div className="bc-alerta" style={{ margin: '12px 0' }}><span><b>Solo se muestra.</b> Este saldo se descuenta de los aportes a la Caja de los meses siguientes, pero falta confirmar cómo se aplica: por ahora Souly no lo resta del aporte en Aportes patronales.</span></div>
      <section className="cfg-card">
        <h2 className="cfg-tit">Lo que reconoció la Caja</h2>
        {devueltas.length ? (
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Baja</th><th className="num">Calculó Souly</th><th className="num">Reconoció la Caja</th><th>Fecha</th></tr></thead>
              <tbody>{devueltas.map(x => (
                <tr key={x.baja.id}><td><Persona persona={x.persona || { id: x.baja.personaId, name: `Persona ${x.baja.personaId}` }} /></td><td>{TIPOS_BAJA[x.baja.tipo]?.t}<div className="rm-sub">{fechaTxt(x.baja.desde)} · {fechaTxt(x.baja.hasta)}</div></td>
                  <td className="num">{x.calc.falta ? '—' : bs(x.calc.monto)}</td><td className="num pll-liquido">{bs(x.baja.devuelta?.monto)}</td><td>{fechaTxt(x.baja.devuelta?.fecha)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="pll-tenue" style={{ fontSize: 13 }}>Todavía la Caja no reconoció ninguna baja. Se marca en la baja: «La Caja la reconoció».</p>}
      </section>
    </>
  )
}

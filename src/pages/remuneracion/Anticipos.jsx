import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Check, Download, Info, Plus, Search, Undo2, Upload, UserPlus, Users, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { mesDeReferencia, sumarMeses } from '../../data/remuneracion/bonosEmpresa'
import { anticipoQuincena } from '../../data/remuneracion/descuentosEmpresa'
import { datosDeFicha } from '../../data/remuneracion/planilla'
import { ahora, diaLocal, nombreMes } from '../../data/remuneracion/periodos'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { usePeriodos, usePrestamos, usePuntuales, useQuincenaMes, useQuincenaPagos } from './useRemuneracion'
import { Paginacion, Persona, Segmentado, bs, num, sinTildes, usePaginado, usePersonasConUbicacion, pisoDeMeses } from './bonosComunes'
import { BuscarPersona } from './descuentosComunes'
import { useAplicarQuincena } from './useQuincenaLote'
import { avanzar, useResolverCadena } from './useAprobacionSolicitud'
import { cuentaParaPaso, leTocaPaso, quienAprueba } from '../../data/remuneracion/aprobacion'
import { PorResolver } from './PorResolver'
import './remuneracion.css'

/* DESCUENTOS › ANTICIPOS (20/10/2026; HTML «Descuentos · Ejemplo de diseño», v1 a v7).

   Lo que se adelanta del sueldo. Se resta en la planilla del mes, DESPUÉS del líquido pagable: no
   es un descuento ni va a la planilla del Ministerio (03/11/2026, C1 y C2). No cuenta para el
   tope (a confirmar con Fabiola).

   LA QUINCENA SE PAGA DESDE EL SISTEMA (03/11/2026, P1a): el 15 sale su lista y su archivo del
   banco, y al marcarla como pagada queda fija. Lo que dice esa lista es lo que se resta el 30; un
   mes sin su quincena marcada como pagada no resta nada.

   QUINCENA: es EL MISMO DATO DE LA FICHA (Remuneración › «¿Recibe anticipo de quincena?»). Lo que
   se cambia acá se guarda en la ficha, salvo un cambio «solo por un mes», que no la toca y se marca
   en la tabla. Para 860 personas: filtros, buscador y cambios en lote. Un cambio en lote obliga a
   decir para cuándo —sin opción marcada— y, si toca las fichas, lo avisa; después, «Deshacer» (v7).
   05/11/2026 (decisión Q1 = D, HTML «Qué cambia fuera de Planillas» v2): la ficha no cambia y esta
   pantalla es la otra puerta al mismo dato. Suma el filtro «Sin quincena» (quien entra viene sin
   quincena y antes no aparecía en ningún lado; los recién ingresados llevan su marca), «Aplicar a un
   grupo» por organigrama y «Subir Excel», en pantalla entera (`QuincenaLote.jsx`). «Sumar a alguien» pasa del pie de la
   tabla, donde no se veía, a los botones de arriba.

   PUNTUALES: se registran el día que se dan, se aprueban (también por menos de lo pedido) y se
   descuentan enteros en la planilla de su mes. Si son grandes, pasan a préstamo. */

export default function Anticipos() {
  /* La pestaña puede venir en la dirección (`?tab=puntuales`), desde «Por resolver» (11/11/2026). */
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'puntuales' ? 'puntuales' : 'quincena'
  const setTab = t => setParams(prev => { const n = new URLSearchParams(prev); n.set('tab', t); n.delete('filtro'); n.delete('ver'); return n }, { replace: true })
  // «Ver la quincena» de «Por resolver» lleva hasta el bloque para marcarla como pagada.
  const ver = params.get('ver')
  useEffect(() => { if (ver === 'pago') document.getElementById('quincena-pago')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [ver])
  const [puntuales] = usePuntuales()
  const [periodos] = usePeriodos()
  const ref = mesDeReferencia(periodos)
  const delMes = puntuales.filter(x => x.per === ref && x.estado !== 'rechazado').length
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Anticipos</h1>
          <p className="pl-subtitle">Lo que se adelanta del sueldo. Se resta en la planilla del mes después del líquido pagable: no es un descuento ni va a la planilla del Ministerio.</p>
        </div>
        {tab === 'puntuales' && <button className="pl-btn-save" onClick={() => setNuevo(true)}><Plus size={14} /> Nuevo anticipo puntual</button>}
      </div>
      <div className="dc-pest" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'quincena'} className={tab === 'quincena' ? 'on' : ''} onClick={() => setTab('quincena')}>Quincena</button>
        <button type="button" role="tab" aria-selected={tab === 'puntuales'} className={tab === 'puntuales' ? 'on' : ''} onClick={() => setTab('puntuales')}>Puntuales {delMes > 0 && <span className="rm-chip revision">{delMes} este mes</span>}</button>
      </div>
      <PorResolver pantalla="anticipos" />
      {tab === 'quincena' ? <Quincena per={ref} /> : <Puntuales per={ref} nuevo={nuevo} setNuevo={setNuevo} filtroInicial={params.get('filtro') === 'esperan' ? 'esperan' : 'mes'} />}
    </div>
  )
}

/* ═════════════════════════ QUINCENA ═════════════════════════ */
const TIPO = { porcentaje: '% del haber básico', monto: 'Monto fijo' }
const valorTxt = a => (!a?.tipo ? '—' : a.tipo === 'porcentaje' ? `${String(a.valor).replace('.', ',')} %` : `Bs ${bs(Number(a.valor) || 0)}`)

function Quincena({ per }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser } = useUser()
  const lote = useAplicarQuincena()
  const { items, nodos } = usePersonasConUbicacion()
  const [quincenaMes, setQuincenaMes] = useQuincenaMes()
  const [pagos, setPagos] = useQuincenaPagos()
  const [periodos] = usePeriodos()
  const pago = pagos[per] || null
  const [marcando, setMarcando] = useState(false)
  const [deshaciendoPago, setDeshaciendoPago] = useState(false)
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')
  const [suc, setSuc] = useState('')
  const [elegidos, setElegidos] = useState(() => new Set())
  const [accion, setAccion] = useState(null) // { tipo: 'pct'|'monto'|'quitar'|'editar', ids }
  const [sumando, setSumando] = useState(false)
  /* Al volver de «Aplicar a un grupo» o «Subir Excel», el aviso con «Deshacer» llega en el estado
     de la navegación (como datos), y se limpia para que no vuelva a salir al recargar. */
  const [deshacer, setDeshacer] = useState(() => {
    const d = location.state?.deshacerQuincena
    return d ? { texto: d.texto, volver: () => lote.deshacer(d) } : null
  })
  useEffect(() => { if (location.state?.deshacerQuincena) navigate(location.pathname, { replace: true, state: null }) }, [location, navigate])
  useEffect(() => { if (!deshacer) return undefined; const t = setTimeout(() => setDeshacer(null), 10000); return () => clearTimeout(t) }, [deshacer])

  const delMes = useMemo(() => quincenaMes[per] || {}, [quincenaMes, per])
  const todasLasFilas = useMemo(() => items.map(it => {
    const d = datosDeFicha(it.persona)
    const over = delMes[it.persona.id] || null
    const a = anticipoQuincena(d, over)
    return { it, d, ficha: d.anticipo, over, a }
  }), [items, delMes])
  const filas = todasLasFilas.filter(x => x.ficha?.tipo || x.over)
  const sinQuincena = todasLasFilas.filter(x => !x.ficha?.tipo && !x.over)
  const conPct = filas.filter(x => (x.over || x.ficha)?.tipo === 'porcentaje')
  const conMonto = filas.filter(x => (x.over || x.ficha)?.tipo === 'monto')
  const base = { todas: filas, porcentaje: conPct, monto: conMonto, sin: sinQuincena }[filtro]
  /* Quien ingresó este mes o el anterior lleva su marca en «Sin quincena», para que no se olvide. */
  const reciente = p => String(p.ficha?.['3.25'] || '').slice(0, 7) >= sumarMeses(per, -1)
  const lista = base.filter(x => !suc || x.it.ub?.sucursal === suc)
    .filter(x => !busca || sinTildes(x.it.persona.name).includes(sinTildes(busca)) || sinTildes(x.it.persona.ficha?.['1.11']).includes(sinTildes(busca)))
    .sort((a, b) => a.it.persona.name.localeCompare(b.it.persona.name))
  const pag = usePaginado(lista, 25, `${filtro}|${busca}|${suc}`)
  /* LA LISTA DEL 15: quienes tienen quincena este mes, con su monto. Quien ingresó este mes se
     cuenta aparte: muchas empresas no le pagan la primera quincena (se le quita «solo este mes»). */
  const aPagar = filas.filter(x => x.a.monto > 0)
  const totalAPagar = aPagar.reduce((a, x) => a + x.a.monto, 0)
  const ingresaron = aPagar.filter(x => String(x.it.persona.ficha?.['3.25'] || '').slice(0, 7) === per)
  const aprobadoElMes = periodos[per]?.estado === 'aprobada'
  const enPlanilla = periodos[per] && !aprobadoElMes
  function bajarBanco() {
    const lista = pago ? items.filter(it => pago.montos[it.persona.id] > 0).map(it => ({ it, monto: pago.montos[it.persona.id] })) : aPagar.map(x => ({ it: x.it, monto: x.a.monto }))
    const f = it => it.persona.ficha || {}
    descargarXLSX(`Quincena ${nombreMes(per)} - archivo del banco.xlsx`,
      ['N°', 'CI', 'Nombre', 'Forma de pago', 'Banco', 'Tipo de cuenta', 'Número de cuenta', 'Monto (Bs)'],
      lista.sort((a, b) => a.it.persona.name.localeCompare(b.it.persona.name)).map(({ it, monto }, i) => [i + 1, f(it)['1.11'] || '', it.persona.name, f(it)['3.88'] || '', f(it)['3.89'] || '', f(it)['3.90'] || '', String(f(it)['3.91'] || ''), monto]),
      { hoja: 'Quincena', numericas: new Set([0, 7]) })
  }
  function marcarPagada(fecha) {
    const montos = Object.fromEntries(aPagar.map(x => [x.it.persona.id, x.a.monto]))
    setPagos(prev => ({ ...prev, [per]: { fecha, quien: currentUser.name, cuando: ahora(), montos, total: Math.round(totalAPagar * 100) / 100, personas: aPagar.length } }))
    setMarcando(false)
  }
  const deshacerPago = () => { setPagos(prev => { const { [per]: _x, ...resto } = prev; return resto }); setDeshaciendoPago(false) } // eslint-disable-line no-unused-vars

  const alternar = id => setElegidos(prev => { const s = new Set(prev); if (s.has(id)) s.delete(id); else s.add(id); return s })
  const todosPag = pag.visibles.length > 0 && pag.visibles.every(x => elegidos.has(x.it.persona.id))

  /* APLICAR UN CAMBIO: «solo este mes» va al ajuste del mes; «en adelante», a la ficha. Se guarda
     lo de antes para poder deshacer. */
  function aplicar(args) {
    const d = lote.aplicar({ per, ...args })
    setDeshacer({ texto: d.texto, volver: () => lote.deshacer(d) })
    setAccion(null)
    setElegidos(new Set())
  }
  const quitarAjuste = id => setQuincenaMes(prev => { const m = { ...(prev[per] || {}) }; delete m[id]; return { ...prev, [per]: m } })

  return (<>
    {/* LA QUINCENA DEL MES: su lista, el archivo del banco y «Marcar como pagada» (P1a). */}
    <div id="quincena-pago" className={`aq-pago${pago ? ' pagada' : ''}`}>
      <div className="aq-pago-t">
        <b>Quincena de {nombreMes(per)}</b>
        <span>{pago
          ? <>Pagada el {pago.fecha.split('-').reverse().join('/')} · {pago.quien}. Esta lista es la que se resta en la planilla de {nombreMes(per).split(' ')[0]}.</>
          : <>Sin pagar. Al marcarla como pagada, esta lista queda fija y es la que se resta en la planilla del mes. Hasta entonces la planilla no resta ninguna quincena.</>}</span>
      </div>
      <div className="aq-pago-n"><b>{num(pago ? pago.personas : aPagar.length)}</b><small>personas</small></div>
      <div className="aq-pago-n"><b>Bs {bs(pago ? pago.total : totalAPagar)}</b><small>{pago ? 'pagados' : 'a pagar el 15'}</small></div>
      {!pago && ingresaron.length > 0 && <div className="aq-pago-n" title="Si su empresa no paga la primera quincena, quítesela solo por este mes desde la tabla"><b>{num(ingresaron.length)}</b><small>ingresaron este mes</small></div>}
      <div className="aq-pago-acc">
        <button type="button" className="pl-btn-cancel" disabled={!(pago ? pago.personas : aPagar.length)} onClick={bajarBanco}><Download size={14} /> Archivo del banco</button>
        {!pago && <button type="button" className="pl-btn-save" disabled={!aPagar.length} onClick={() => setMarcando(true)}><Check size={14} /> Marcar como pagada</button>}
        {pago && !aprobadoElMes && <button type="button" className="bc-link-x" onClick={() => setDeshaciendoPago(true)}><Undo2 size={13} /> Deshacer el pago</button>}
      </div>
    </div>
    <div className="est-aviso" style={{ marginBottom: 12 }}><Info size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span><b>Es el mismo dato de la ficha</b> (Remuneración › «¿Recibe anticipo de quincena?»). Lo que se cambie aquí se guarda en la ficha de la persona, y al revés: nunca dicen cosas distintas. La excepción es un cambio «solo por un mes», que no toca la ficha y se marca en la tabla.</span></div>
    <div className="aq-cab">
      <b>Quién recibe quincena</b>
      <div className="aq-cab-acc">
        <button type="button" className="pl-btn-cancel bc-chico" onClick={() => navigate('/remuneracion/descuentos/anticipos/excel')}><Upload size={14} /> Subir Excel</button>
        <button type="button" className="pl-btn-cancel bc-chico" onClick={() => navigate('/remuneracion/descuentos/anticipos/grupo')}><Users size={14} /> Aplicar a un grupo</button>
        <button type="button" className="pl-btn-save bc-chico" onClick={() => setSumando(true)}><UserPlus size={14} /> Sumar a alguien</button>
      </div>
    </div>
    <div className="bc-barra">
      <div className="bc-filtros">
        {[['todas', 'Con quincena', filas.length], ['porcentaje', '% del básico', conPct.length], ['monto', 'Monto fijo', conMonto.length], ['sin', 'Sin quincena', sinQuincena.length]].map(([k, t, n]) => (
          <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
        ))}
        <select className={`bc-fil-sel${suc ? ' on' : ''}`} value={suc} onChange={e => setSuc(e.target.value)} aria-label="Filtrar por sucursal">
          <option value="">Todas las sucursales</option>
          {(nodos || []).filter(n => n.tipo === 'sucursal').map(n => <option key={n.id} value={n.id}>{n.nombre}</option>)}
        </select>
      </div>
      <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o CI" value={busca} onChange={e => setBusca(e.target.value)} /></label>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb">
        <thead><tr>
          <th className="bc-chk"><input type="checkbox" aria-label="Elegir las de esta página" checked={todosPag} onChange={e => setElegidos(prev => { const s = new Set(prev); for (const x of pag.visibles) { if (e.target.checked) s.add(x.it.persona.id); else s.delete(x.it.persona.id) } return s })} /></th>
          <th>Persona</th><th>Cómo se calcula</th><th className="n">Valor</th><th className="n">{nombreMes(per).split(' ')[0].replace(/^./, c => c.toUpperCase())}</th><th />
        </tr></thead>
        <tbody>
          {pag.visibles.map(x => {
            const id = x.it.persona.id
            const ver = x.over || x.ficha
            return (
              <tr key={id} className={elegidos.has(id) ? 'dc-sel-fila' : ''}>
                <td className="bc-chk"><input type="checkbox" aria-label={`Elegir a ${x.it.persona.name}`} checked={elegidos.has(id)} onChange={() => alternar(id)} /></td>
                <td><Persona persona={x.it.persona} sub={x.it.puesto?.nombre || x.it.persona.cargo} />{filtro === 'sin' && reciente(x.it.persona) && <span className="dc-chip-mes aq-nuevo">ingresó el {String(x.it.persona.ficha['3.25']).slice(0, 10).split('-').reverse().join('/')}</span>}</td>
                <td>{ver?.tipo ? TIPO[ver.tipo] : x.over ? 'Sin quincena este mes' : 'Sin quincena'}</td>
                <td className="n">{valorTxt(ver)}{x.over && <span className="dc-chip-mes" title={`En la ficha: ${valorTxt(x.ficha)}`}>solo {nombreMes(per).split(' ')[0]}</span>}</td>
                <td className="n"><b>{bs(pago ? pago.montos[id] || 0 : x.a.monto)}</b>{pago && Math.abs((pago.montos[id] || 0) - x.a.monto) > 0.005 && <span className="dc-chip-mes" title="La ficha cambió después de pagar: lo pagado no cambia">hoy {bs(x.a.monto)}</span>}</td>
                <td className="bc-acc-fila">
                  {x.over && <button type="button" className="bc-link-x" onClick={() => quitarAjuste(id)}>Volver a la ficha</button>}
                  <button type="button" className="bc-link-x" onClick={() => setAccion({ tipo: 'editar', ids: [id], nueva: !ver?.tipo })}>{ver?.tipo ? 'Editar' : 'Configurar'}</button>
                </td>
              </tr>
            )
          })}
          {!lista.length && <tr><td colSpan={6} className="bc-vacio">{filas.length ? 'Nadie con este filtro.' : 'Nadie recibe quincena. Se activa en la ficha de cada persona, con «Sumar a alguien», «Aplicar a un grupo» o «Subir Excel».'}</td></tr>}
        </tbody>
      </table>
      <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {num(lista.length)}</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
    </div>
    {elegidos.size > 0 && (
      <div className="bc-lote">
        <b>{elegidos.size} {elegidos.size === 1 ? 'elegida' : 'elegidas'}</b>
        <button type="button" className="bc-lote-btn" onClick={() => setAccion({ tipo: 'pct', ids: [...elegidos] })}>Cambiar el %</button>
        <button type="button" className="bc-lote-btn" onClick={() => setAccion({ tipo: 'monto', ids: [...elegidos] })}>Pasar a monto fijo</button>
        {[...elegidos].some(id => sinQuincena.every(x => x.it.persona.id !== id)) && <button type="button" className="bc-lote-btn" onClick={() => setAccion({ tipo: 'quitar', ids: [...elegidos] })}>Quitar la quincena</button>}
        <button type="button" className="bc-lote-x" onClick={() => setElegidos(new Set())}>Cancelar</button>
      </div>
    )}
    {accion && <VentanaQuincena accion={accion} per={per} items={items} delMes={delMes} pagada={!!pago} onCerrar={() => setAccion(null)} onAplicar={aplicar} />}
    {marcando && <VentanaPagada per={per} personas={aPagar.length} total={totalAPagar} ingresaron={ingresaron.length} enPlanilla={enPlanilla} onCerrar={() => setMarcando(false)} onOk={marcarPagada} />}
    {deshaciendoPago && (
      <div className="pl-overlay" onClick={() => setDeshaciendoPago(false)}>
        <div className="pl-modal pl-modal-sm" role="dialog" aria-modal="true" aria-label="Deshacer el pago de la quincena" onClick={e => e.stopPropagation()}>
          <div className="pl-modal-header"><h2>Deshacer el pago de la quincena</h2><button className="pl-modal-close" onClick={() => setDeshaciendoPago(false)} aria-label="Cerrar"><X size={16} /></button></div>
          <div className="pl-modal-body dc-modal-body"><p style={{ margin: 0 }}>La quincena de {nombreMes(per)} vuelve a «sin pagar» y la planilla del mes deja de restarla. Úselo solo si el pago no se hizo o se marcó por error.</p></div>
          <div className="pl-modal-footer"><button className="pl-btn-cancel" onClick={() => setDeshaciendoPago(false)}>Cancelar</button><button className="pl-btn-save" onClick={deshacerPago}>Deshacer el pago</button></div>
        </div>
      </div>
    )}
    {sumando && <VentanaSumar onCerrar={() => setSumando(false)} onElegir={id => { setSumando(false); setAccion({ tipo: 'editar', ids: [id], nueva: true }) }} />}
    {deshacer && <div className="dc-toast" role="status"><span>{deshacer.texto}</span><button type="button" onClick={() => { deshacer.volver(); setDeshacer(null) }}>Deshacer</button></div>}
  </>)
}

/* CAMBIAR LA QUINCENA DE UNA O VARIAS PERSONAS: el nuevo valor, PARA CUÁNDO (obligatorio, sin
   opción marcada) y lo de antes y después de cada una. */
function VentanaQuincena({ accion, per, items, delMes, pagada, onCerrar, onAplicar }) {
  const gente = accion.ids.map(id => items.find(x => x.persona.id === id)).filter(Boolean)
  const primero = gente[0] ? (delMes[gente[0].persona.id] || datosDeFicha(gente[0].persona).anticipo) : null
  const [tipo, setTipo] = useState(accion.tipo === 'monto' ? 'monto' : accion.tipo === 'pct' ? 'porcentaje' : (primero?.tipo || 'porcentaje'))
  const [valor, setValor] = useState(accion.tipo === 'editar' && primero?.valor ? String(primero.valor) : accion.tipo === 'monto' ? '' : '30')
  // Con la quincena del mes ya pagada, un cambio «solo este mes» no tendría efecto: solo la ficha.
  const [cuando, setCuando] = useState(accion.nueva || pagada ? 'ficha' : null)
  const quitar = accion.tipo === 'quitar'
  const nuevo = quitar ? { tipo: null, valor: 0 } : { tipo, valor: Number(String(valor).replace(',', '.')) || 0 }
  const varias = gente.length > 1
  const titulo = quitar ? `Quitar la quincena${varias ? ` de ${gente.length} personas` : ''}` : accion.tipo === 'editar' ? `Quincena de ${gente[0]?.persona.name.split(' ').slice(0, 2).join(' ')}` : `Cambiar la quincena de ${gente.length} ${varias ? 'personas' : 'persona'}`
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  const falta = !cuando ? 'Elija para cuándo es el cambio' : !quitar && !(nuevo.valor > 0) ? 'Escriba el valor' : null
  const etiqueta = !cuando ? 'Aplicar' : cuando === 'mes' ? `Aplicar solo a ${nombreMes(per).split(' ')[0]}` : `Cambiar la ficha de ${varias ? `${gente.length} personas` : gente[0]?.persona.name.split(' ')[0]}`
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          {!quitar && (
            <div className="dc-dos">
              {accion.tipo === 'editar' && <div className="bc-campo"><span>Cómo se calcula</span><Segmentado opciones={[{ id: 'porcentaje', label: '% del básico' }, { id: 'monto', label: 'Monto fijo' }]} valor={tipo} onCambio={setTipo} /></div>}
              <label className="bc-campo"><span>{tipo === 'monto' ? 'Monto (Bs)' : 'Porcentaje del haber básico'}</span><input type="number" min="0" step="0.01" value={valor} onChange={e => setValor(e.target.value)} autoFocus /></label>
            </div>
          )}
          <div className="bc-campo">
            <span>¿Para cuándo?</span>
            {pagada
              ? <small>La quincena de {nombreMes(per)} ya se pagó: el cambio va a la ficha y se nota desde la quincena siguiente.</small>
              : <Segmentado opciones={[{ id: 'mes', label: `Solo ${nombreMes(per)}` }, { id: 'ficha', label: `De ${nombreMes(per).split(' ')[0]} en adelante` }]} valor={cuando} onCambio={setCuando} />}
            <small>{pagada ? '' : !cuando ? 'Elija una: el cambio no se aplica hasta decir para cuándo.' : cuando === 'mes' ? 'Para un mes especial, como un adelanto mayor por fiestas.' : 'Para un cambio que se queda: un nuevo acuerdo con la persona.'}</small>
          </div>
          <div className="bc-tabla-x" style={{ maxHeight: 220 }}>
            <table className="bc-tb dc-tb-chica">
              <thead><tr><th>Persona</th><th className="n">Antes</th><th className="n">Después</th></tr></thead>
              <tbody>{gente.map(it => {
                const d = datosDeFicha(it.persona)
                const antes = anticipoQuincena(d, delMes[it.persona.id] || null)
                const despues = anticipoQuincena(d, nuevo)
                return <tr key={it.persona.id}><td>{it.persona.name}</td><td className="n dc-tachado">{valorTxt(delMes[it.persona.id] || d.anticipo)} · {bs(antes.monto)}</td><td className="n"><b>{quitar ? 'Sin quincena' : valorTxt(nuevo)} · {bs(despues.monto)}</b></td></tr>
              })}</tbody>
            </table>
          </div>
          {cuando === 'mes' && <div className="dc-aviso ok"><Check size={15} /><span><b>No toca la ficha.</b> Es un ajuste solo de la quincena de {nombreMes(per)}: el mes siguiente vuelve{varias ? 'n' : ''} a su valor. En la tabla se marca «solo {nombreMes(per).split(' ')[0]}».</span></div>}
          {cuando === 'ficha' && <div className="dc-aviso"><AlertTriangle size={15} /><span><b>Se modifica la ficha de {varias ? `${gente.length} personas` : gente[0]?.persona.name.split(' ')[0]}</b> (Remuneración › Anticipo de quincena) desde {nombreMes(per)}. Queda anotado con tu nombre y la fecha.</span></div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onAplicar({ ids: accion.ids, nuevo, cuando })}><Check size={14} /> {etiqueta}</button>
        </div>
      </div>
    </div>
  )
}

/* MARCAR LA QUINCENA COMO PAGADA: con la fecha del pago. Desde ahí la lista queda fija. */
function VentanaPagada({ per, personas, total, ingresaron, enPlanilla, onCerrar, onOk }) {
  const [fecha, setFecha] = useState(() => `${per}-15`)
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Marcar la quincena como pagada" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Marcar la quincena de {nombreMes(per)} como pagada</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="dc-dos">
            <div className="bc-campo"><span>Se pagó a</span><b style={{ fontSize: 15 }}>{num(personas)} {personas === 1 ? 'persona' : 'personas'} · Bs {bs(total)}</b></div>
            <label className="bc-campo"><span>Fecha del pago</span><input type="date" value={fecha} onChange={e => setFecha(e.target.value)} /></label>
          </div>
          <div className="dc-aviso ok"><Check size={15} /><span>La lista queda fija: es lo que se resta en la planilla de {nombreMes(per).split(' ')[0]}. Si después cambia una ficha, lo pagado no cambia.</span></div>
          {ingresaron > 0 && <div className="dc-aviso"><AlertTriangle size={15} /><span>{ingresaron === 1 ? 'Una persona ingresó' : `${ingresaron} personas ingresaron`} este mes y está{ingresaron === 1 ? '' : 'n'} en la lista. Si su empresa no paga la primera quincena, quítesela «solo este mes» antes de marcar.</span></div>}
          {enPlanilla && <div className="dc-aviso"><Info size={15} /><span>La planilla de {nombreMes(per).split(' ')[0]} ya está generada: va a pedir recalcular para restar la quincena.</span></div>}
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!fecha} onClick={() => onOk(fecha)}><Check size={14} /> Marcar como pagada</button>
        </div>
      </div>
    </div>
  )
}

function VentanaSumar({ onCerrar, onElegir }) {
  const [id, setId] = useState(null)
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Sumar a alguien a la quincena" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Sumar a alguien a la quincena</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body"><div className="bc-campo"><span>Persona</span><BuscarPersona personaId={id} onCambio={setId} /></div></div>
        <div className="pl-modal-footer"><button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button className="pl-btn-save" disabled={!id} onClick={() => onElegir(id)}>Seguir</button></div>
      </div>
    </div>
  )
}

/* ═════════════════════════ PUNTUALES ═════════════════════════ */
const EST = { pendiente: ['revision', 'Esperando aprobación'], aprobado: ['aprobada', 'Aprobado · se descuenta'], rechazado: ['anulada', 'Rechazado'], prestamo: ['borrador', 'Pasó a préstamo'] }

function Puntuales({ per, nuevo, setNuevo, filtroInicial = 'mes' }) {
  const { currentUser, users } = useUser()
  const resolver = useResolverCadena()
  const nombreCuenta = id => users.find(u => u.id === id)?.name || `Cuenta ${id}`
  const { items } = usePersonasConUbicacion()
  const [puntuales, setPuntuales] = usePuntuales()
  const [, setPrestamos] = usePrestamos()
  const [filtro, setFiltro] = useState(filtroInicial)
  const [busca, setBusca] = useState('')
  const [aprobando, setAprobando] = useState(null) // { id, monto }
  const [aPrestamo, setAPrestamo] = useState(null) // { id, cuotas }
  const delMes = puntuales.filter(x => x.per === per)
  const esperan = puntuales.filter(x => x.estado === 'pendiente')
  const base = { mes: delMes, esperan, todos: puntuales }[filtro]
  const lista = base.filter(x => !busca || sinTildes(items.find(i => i.persona.id === x.personaId)?.persona.name).includes(sinTildes(busca)))
    .slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
  const pag = usePaginado(lista, 25, `${filtro}|${busca}`)
  const cambiar = (id, fn, que, quien = currentUser.name) => setPuntuales(prev => prev.map(x => (x.id === id ? { ...fn(x), historial: [{ cuando: ahora(), quien, que }, ...(x.historial || [])] } : x)))
  /* LA CADENA (03/11/2026, P4): si la empresa la configuró, el anticipo recorre sus pasos antes de
     que el área de planillas lo apruebe con su monto. */
  const enCadena = x => x.estado === 'pendiente' && x.aprobacion && x.aprobacion.actual < x.aprobacion.pasos.length
  const aprobarPaso = (x, quien, nota) => {
    const paso = x.aprobacion.pasos[x.aprobacion.actual]
    const { cambios } = avanzar(x, quien, nota)
    cambiar(x.id, y => ({ ...y, ...cambios }), `Aprobó «${paso.nombre}»${nota ? ` (${nota})` : ''}`, quien)
  }
  const aprobar = () => { const m = Number(String(aprobando.monto).replace(',', '.')) || 0; cambiar(aprobando.id, x => ({ ...x, aprobado: m, estado: 'aprobado' }), `Aprobó Bs ${bs(m)}`); setAprobando(null) }
  const pasarAPrestamo = () => {
    const x = puntuales.find(p => p.id === aPrestamo.id)
    const n = Math.max(2, parseInt(aPrestamo.cuotas, 10) || 2)
    const pr = { id: `pr${Date.now().toString(36)}`, personaId: x.personaId, capital: x.aprobado || x.pedido, cuotas: n, desde: x.per, otorgado: x.fecha, motivo: `Anticipo del ${x.fecha.split('-').reverse().join('/')}`, aprobo: '', respaldo: null, pagos: [], estado: 'activo',
      historial: [{ cuando: ahora(), quien: currentUser.name, que: `Creó el préstamo desde un anticipo puntual: Bs ${bs(x.aprobado || x.pedido)} en ${n} cuotas` }] }
    setPrestamos(prev => [...(prev || []), pr])
    cambiar(x.id, y => ({ ...y, estado: 'prestamo', prestamoId: pr.id }), `Lo pasó a préstamo en ${n} cuotas`)
    setAPrestamo(null)
  }
  return (<>
    <div className="bc-barra">
      <div className="bc-filtros">
        {[['mes', 'Este mes', delMes.length], ['esperan', 'Esperando aprobación', esperan.length], ['todos', 'Todos', puntuales.length]].map(([k, t, n]) => (
          <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
        ))}
      </div>
      <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona" value={busca} onChange={e => setBusca(e.target.value)} /></label>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb">
        <thead><tr><th>Persona</th><th>Se dio</th><th className="n">Pedido</th><th className="n">Aprobado</th><th>Se descuenta en</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {pag.visibles.map(x => {
            const it = items.find(i => i.persona.id === x.personaId)
            return (
              <tr key={x.id}>
                <td>{it ? <Persona persona={it.persona} sub={x.motivo || it.persona.cargo} /> : `#${x.personaId}`}</td>
                <td>{x.fecha?.split('-').reverse().join('/')}</td>
                <td className="n">{bs(x.pedido)}</td>
                <td className="n"><b>{x.aprobado != null ? bs(x.aprobado) : '—'}</b></td>
                <td>{x.estado === 'prestamo' ? 'en cuotas del préstamo' : nombreMes(x.per)}</td>
                <td><span className={`rm-chip ${EST[x.estado][0]}`}>{EST[x.estado][1]}</span>{enCadena(x) && <small className="aq-le-toca">Le toca a {quienAprueba(x.aprobacion.pasos[x.aprobacion.actual], nombreCuenta)}</small>}</td>
                <td className="bc-acc-fila">
                  {enCadena(x) && (() => {
                    const paso = x.aprobacion.pasos[x.aprobacion.actual]
                    if (leTocaPaso(paso, currentUser)) return <><button type="button" className="bc-link-x" onClick={() => aprobarPaso(x, currentUser.name)}>Aprobar «{paso.nombre}»</button><button type="button" className="bc-link-x" onClick={() => cambiar(x.id, y => ({ ...y, estado: 'rechazado' }), `Lo rechazó en «${paso.nombre}»`)}>Rechazar</button></>
                    const cuenta = cuentaParaPaso(paso, users)
                    const nombre = cuenta?.name || (paso.tipo === 'jefe' ? paso.quien : null)
                    return nombre ? <button type="button" className="rm-demo" onClick={() => aprobarPaso(x, nombre, cuenta ? null : 'solo en la demo')} title="Solo en el prototipo">Demo · aprobar como {nombre.split(' ').slice(0, 2).join(' ')}</button> : null
                  })()}
                  {x.estado === 'pendiente' && !enCadena(x) && <><button type="button" className="bc-link-x" onClick={() => setAprobando({ id: x.id, monto: String(x.pedido) })}>Aprobar</button><button type="button" className="bc-link-x" onClick={() => cambiar(x.id, y => ({ ...y, estado: 'rechazado' }), 'Lo rechazó')}>Rechazar</button></>}
                  {x.estado === 'aprobado' && <button type="button" className="bc-link-x" onClick={() => setAPrestamo({ id: x.id, cuotas: '3' })}>Pasar a préstamo</button>}
                </td>
              </tr>
            )
          })}
          {!lista.length && <tr><td colSpan={7} className="bc-vacio">{puntuales.length ? 'Nada con este filtro.' : 'Todavía no hay anticipos puntuales.'}</td></tr>}
        </tbody>
      </table>
      <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {num(lista.length)}</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
    </div>
    <p className="bc-nota">Un anticipo puntual se registra el día que se da, con su motivo. Si se aprueba por menos, se descuenta lo aprobado. Si es grande y se cobra en varias veces, pasa a préstamo.</p>
    {aprobando && <VentanaChica titulo="Aprobar el anticipo" etiqueta="Monto aprobado (Bs)" valor={aprobando.monto} onValor={v => setAprobando(a => ({ ...a, monto: v }))} ayuda="Puede ser menos de lo pedido." boton="Aprobar" onCerrar={() => setAprobando(null)} onOk={aprobar} />}
    {aPrestamo && <VentanaChica titulo="Pasar a préstamo" etiqueta="Cuotas" valor={aPrestamo.cuotas} onValor={v => setAPrestamo(a => ({ ...a, cuotas: v }))} ayuda="Deja de descontarse entero este mes: se descuenta en las cuotas del préstamo, desde el mes del anticipo." boton="Crear el préstamo" onCerrar={() => setAPrestamo(null)} onOk={pasarAPrestamo} />}
    {nuevo && <VentanaPuntual per={per} onCerrar={() => setNuevo(false)} onGuardar={x => {
      const pasos = resolver(x.personaId)
      setPuntuales(prev => [...(prev || []), { ...x, ...(pasos.length ? { aprobacion: { pasos, actual: 0, hechas: [], desde: ahora(), registro: currentUser.name } } : {}),
        historial: [{ cuando: ahora(), quien: currentUser.name, que: pasos.length ? `Lo registró. Pasa por: ${pasos.map(y => y.nombre).join(' → ')}, y después el área de planillas lo aprueba con su monto` : 'Lo registró' }] }])
      setNuevo(false)
    }} />}
  </>)
}

function VentanaChica({ titulo, etiqueta, valor, onValor, ayuda, boton, onCerrar, onOk }) {
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal pl-modal-sm" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body"><label className="bc-campo"><span>{etiqueta}</span><input type="number" min="0" step="0.01" value={valor} onChange={e => onValor(e.target.value)} autoFocus /><small>{ayuda}</small></label></div>
        <div className="pl-modal-footer"><button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button className="pl-btn-save" disabled={!(Number(valor) > 0)} onClick={onOk}><Check size={14} /> {boton}</button></div>
      </div>
    </div>
  )
}

function VentanaPuntual({ per, onCerrar, onGuardar }) {
  const [periodos] = usePeriodos()
  const { piso } = pisoDeMeses(periodos, per)
  const [personaId, setPersonaId] = useState(null)
  const [fecha, setFecha] = useState(() => diaLocal())
  const [pedido, setPedido] = useState('')
  const [motivo, setMotivo] = useState('')
  const [mes, setMes] = useState(piso)
  const meses = Array.from({ length: 6 }, (_, i) => sumarMeses(piso, i))
  const m = Number(String(pedido).replace(',', '.')) || 0
  const falta = !personaId ? 'Elija a la persona' : !(m > 0) ? 'Escriba el monto pedido' : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Nuevo anticipo puntual" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Nuevo anticipo puntual</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Monto pedido (Bs)</span><input type="number" min="0" step="0.01" value={pedido} onChange={e => setPedido(e.target.value)} placeholder="1500" /></label>
            <label className="bc-campo"><span>Fecha en que se da</span><input type="date" value={fecha} onChange={e => setFecha(e.target.value)} /></label>
          </div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Se descuenta en la planilla de</span><select value={mes} onChange={e => setMes(e.target.value)}>{meses.map(x => <option key={x} value={x}>{nombreMes(x)}</option>)}</select></label>
            <label className="bc-campo"><span>Motivo <em>opcional</em></span><input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Emergencia familiar" maxLength={100} /></label>
          </div>
          <small className="bc-tenue">Queda esperando aprobación; se aprueba desde la lista, también por menos de lo pedido.</small>
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ id: `an${Date.now().toString(36)}`, personaId, fecha, per: mes, pedido: m, aprobado: null, motivo: motivo.trim(), estado: 'pendiente' })}><Check size={14} /> Registrar</button>
        </div>
      </div>
    </div>
  )
}

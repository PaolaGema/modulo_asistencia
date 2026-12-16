import { useEffect, useMemo, useRef, useState } from 'react'
import { Columns3, Download, Plus } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { COLUMNAS, GRUPOS, VISTAS, r2, titulo, columnasDeCategorias } from '../../data/remuneracion/columnasPlanilla'
import { descargarHoja, textoDe, valorDe } from '../../data/remuneracion/hoja'
import BotonesDescarga from './BotonesDescarga'
import { filtrar, indiceNodos } from '../../data/remuneracion/ubicacion'
import FiltrosPlanilla from './FiltrosPlanilla'
import { Paginacion, Segmentado } from './bonosComunes'
import { VentanaDescuentoPersona } from './descuentosComunes'
import './remuneracion.css'

/* LA HOJA DE REVISIÓN DE LA PLANILLA.

   Una fila por persona y una columna por concepto, con aspecto de Excel: encabezados y nombre
   fijos, totales fijos abajo. Pedido de Israel sobre la propuesta D (05/10/2026): ver la
   planilla desglosada con TODAS sus columnas y poder ocultar las que no se usan.

   QUÉ SE VE: las vistas rápidas cambian el juego entero de columnas (el cálculo, el desglose de
   la Gestora y del RC-IVA, la ubicación, el formato del Ministerio, todas); los chips de grupo
   prenden o apagan un grupo de un toque; «Columnas» deja elegir una por una. Lo elegido se
   recuerda.

   LOS DESCUENTOS DE LA EMPRESA (20/10/2026): la columna «Descuentos de la empresa» se abre en
   UNA COLUMNA POR CATEGORÍA (opción A del análisis), solo las que tienen montos en el mes; con
   «Comprimidos» se juntan en una, con el detalle en la barra de fórmula. Es solo cómo se ve: no
   cambia el cálculo ni las descargas. En borrador, «+ Descuento» junto al nombre abre la ventana
   del descuento a una persona, con la persona ya elegida.

   DE DÓNDE SALE CADA NÚMERO: tocar una celda escribe arriba, en la barra de fórmula, la cuenta
   que lo produjo. Es para poder verificarla a mano.

   LOS FILTROS SON LOS NIVELES DE ORGANIZACIÓN —regional, sucursal, centro, unidad de negocio,
   unidad organizacional— y SOLO CAMBIAN LO QUE SE MIRA: la planilla sigue siendo una, de toda la
   empresa (decisión del 05/10/2026, falta confirmarla con Fabiola). */

const POR_PAGINA = 50
const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

/* Los filtros llegan de la pantalla del mes: son los mismos en Personas, Novedades y Revisar. */
export default function HojaPlanilla({ filas, p, nodos, periodo, filtros, setFiltros, busqueda, setBusqueda, alDescargar, puedeDescontar = false, tiposObs = [], pasaObs = () => true, onSalidas }) {
  const [visiblesGuardadas, setVisibles] = useLocalStorage('remuneracion_hoja_columnas', VISTAS[0].cols)
  const [vista, setVista] = useLocalStorage('remuneracion_hoja_vista', 'calculo')
  /* Una vista rápida guardada antes del 03/11/2026 no trae «A pagar»: se toma la de hoy (C2). */
  const visibles = useMemo(() => (vista && VISTAS.some(v => v.key === vista) ? VISTAS.find(v => v.key === vista).cols : visiblesGuardadas), [vista, visiblesGuardadas])
  const [panel, setPanel] = useState(false)
  const [sel, setSel] = useState(null)
  const [comprimir, setComprimir] = useLocalStorage('remuneracion_hoja_comprimir', false)
  const [descontarA, setDescontarA] = useState(null)
  const [verDesc, setVerDesc] = useState(false)
  const [unaPorUna, setUnaPorUna] = useState(false)
  const [pag, setPag] = useState({ k: '', n: 1 })
  const descRef = useRef(null)
  useEffect(() => {
    if (!verDesc) return
    const cerrar = e => { if (descRef.current && !descRef.current.contains(e.target)) setVerDesc(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [verDesc])
  const panelRef = useRef(null)

  useEffect(() => {
    if (!panel) return
    const cerrar = e => { if (panelRef.current && !panelRef.current.contains(e.target)) setPanel(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [panel])

  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const visiblesSet = useMemo(() => new Set(visibles), [visibles])
  /* «Descuentos de la empresa»: por categoría (las que tienen montos) o comprimidos. Una vista
     guardada antes de los descuentos no trae la columna: entra detrás del líquido. */
  const deCategorias = useMemo(() => columnasDeCategorias(p).filter(c => filas.some(r => (r.porCategoria?.[c.cat] || 0) > 0)), [p, filas])
  const hayEmpresa = filas.some(r => (r.descEmpresa || []).length > 0)
  const conEmpresa = visiblesSet.has('dEmp') || (!visibles.some(k => k === 'dEmp') && visiblesSet.has('liquido') && hayEmpresa)
  const cols = COLUMNAS.filter(c => visiblesSet.has(c.k) || (c.k === 'dEmp' && conEmpresa))
    .flatMap(c => (c.k === 'dEmp' && !comprimir && deCategorias.length ? deCategorias : c.k === 'dEmp' && !hayEmpresa ? [] : [c]))
  const todasCols = [...COLUMNAS, ...deCategorias]
  const vistaFilas = filtrar(filas, filtros, busqueda, porId).filter(pasaObs)
  const hayFiltro = Object.values(filtros).some(Boolean) || !!busqueda.trim()
  const claveVista = `${JSON.stringify(filtros)}|${busqueda}`

  const elegirVista = v => { setVista(v.key); setVisibles(v.cols) }
  const alternarCol = k => { setVista(null); setVisibles(visibles.includes(k) ? visibles.filter(x => x !== k) : [...visibles, k]) }
  const alternarGrupo = g => {
    const delGrupo = COLUMNAS.filter(c => c.g === g).map(c => c.k)
    const alguna = delGrupo.some(k => visiblesSet.has(k))
    setVista(null)
    setVisibles(alguna ? visibles.filter(k => !delGrupo.includes(k)) : [...visibles, ...delGrupo.filter(k => !visiblesSet.has(k))])
  }

  // La fila de arriba: un tramo de color por cada grupo de columnas consecutivas.
  const tramos = []
  for (const c of cols) {
    const ult = tramos[tramos.length - 1]
    if (ult && ult.g === c.g) ult.n++
    else tramos.push({ g: c.g, n: 1 })
  }

  const fx = (() => {
    if (!sel) return null
    const r = filas.find(x => x.persona.id === sel.id)
    const c = todasCols.find(x => x.k === sel.k)
    if (!r || !c) return null
    const v = valorDe(c, r, p)
    let txt = v === null ? (typeof c.falta === 'function' ? c.falta(r, p) : c.falta) : (v === '' || v === undefined) ? (c.vacio || 'Sin dato') : c.f ? c.f(r, p) : 'Dato de la ficha del colaborador'
    const ojo = c.ojo && c.ojo(r, p)
    if (ojo) txt += ` · ⚠ ${ojo}`
    return { ref: `${r.persona.name.split(' ')[0]} · ${titulo(c, p)}`, txt }
  })()

  const pagina = Math.min(pag.k === claveVista ? pag.n : 1, Math.max(1, Math.ceil(vistaFilas.length / POR_PAGINA)))
  const paginas = Math.max(1, Math.ceil(vistaFilas.length / POR_PAGINA))
  const filasPagina = vistaFilas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
  const irPagina = n => setPag({ k: claveVista, n })

  return (
    <div>
      {/* UNA SOLA BARRA (20/10/2026): buscar · Filtros · Vista · Por categoría/Comprimidos · Descargar. */}
      <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros}
        busqueda={busqueda} setBusqueda={setBusqueda} tiposObs={tiposObs}
        derecha={(
          <div className="fp-menu" ref={descRef}>
            <button type="button" className="fp-btn" aria-expanded={verDesc} onClick={() => setVerDesc(v => !v)}><Download size={14} /> Descargar ▾</button>
            {verDesc && (
              <div className="fp-pop fp-pop-der">
                <div className="fp-pop-tit">Esta vista{hayFiltro ? ', con los filtros' : ''} · {vistaFilas.length} {vistaFilas.length === 1 ? 'persona' : 'personas'}</div>
                <BotonesDescarga enLinea onDescargar={f => { setVerDesc(false); alDescargar?.(f); return descargarHoja(f, `planilla-de-sueldos-${periodo}-vista`, cols, vistaFilas, p, { subtitulo: `Período ${periodo} · ${vistaFilas.length} personas` }) }} />
                {onSalidas && <><div className="fp-pop-tit" style={{ marginTop: 8 }}>Las salidas del mes</div><button type="button" className="hj-pop-op" onClick={() => { setVerDesc(false); onSalidas() }}>Ir a «Salidas» →</button></>}
              </div>
            )}
          </div>
        )}>
        <span className="fp-sep" />
        <div className="fp-menu" ref={panelRef}>
          <button type="button" className="fp-btn" aria-expanded={panel} onClick={() => setPanel(x => !x)}>
            <Columns3 size={14} /> Vista: <b>{VISTAS.find(v => v.key === vista)?.label || 'Personalizada'}</b> ▾
          </button>
          {panel && (
            <div className="fp-pop hj-pop-vista">
              <div className="fp-pop-tit">Vistas rápidas</div>
              {VISTAS.map(v => (
                <button key={v.key} type="button" className={`hj-pop-op${vista === v.key ? ' on' : ''}`} onClick={() => elegirVista(v)}>
                  {v.label}<small>{v.cols.length} columnas</small>
                </button>
              ))}
              <div className="fp-pop-tit" style={{ marginTop: 6 }}>Grupos de columnas</div>
              <div className="hj-pop-grupos">
                {Object.entries(GRUPOS).map(([g, gr]) => {
                  const todas = COLUMNAS.filter(c => c.g === g)
                  const on = todas.filter(c => visiblesSet.has(c.k)).length
                  return (
                    <label key={g}><input type="checkbox" checked={on > 0} onChange={() => alternarGrupo(g)} /><i style={{ background: gr.color }} />{gr.t}<small>{on}/{todas.length}</small></label>
                  )
                })}
              </div>
              <button type="button" className="hj-pop-op" onClick={() => setUnaPorUna(v => !v)}>{unaPorUna ? 'Ocultar la lista de columnas' : 'Elegir columnas una por una…'}<small>{cols.length} de {COLUMNAS.length}</small></button>
              {unaPorUna && (
                <div className="hj-pop-cols">
                  {Object.entries(GRUPOS).map(([g, gr]) => (
                    <div key={g}>
                      <h4><span style={{ color: gr.color }}>{gr.t}</span></h4>
                      {COLUMNAS.filter(c => c.g === g).map(c => (
                        <label key={c.k}>
                          <input type="checkbox" checked={visiblesSet.has(c.k)} onChange={() => alternarCol(c.k)} />
                          {titulo(c, p)}{c.ovt && <span className="hj-ovt">OVT</span>}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {hayEmpresa && conEmpresa && (
          <Segmentado className="hj-comprimir" opciones={[{ id: 'cat', label: 'Por categoría' }, { id: 'comp', label: 'Comprimidos' }]} valor={comprimir ? 'comp' : 'cat'} onCambio={v => setComprimir(v === 'comp')} />
        )}
      </FiltrosPlanilla>

      <div className="hj-fx">
        <div className="ref">{fx ? fx.ref : 'Toque una celda'}</div>
        <div className="fx">fx</div>
        <div className="txt">{fx ? fx.txt : 'Aquí se ve de dónde sale cada número.'}</div>
      </div>
      <div className="hj-hoja">
        <table className="hj">
          <thead>
            <tr className="g">
              <th className="f1" />
              <th className="f2" style={{ color: 'var(--text-heading)' }}>Colaborador</th>
              {tramos.map((t, i) => <th key={i} colSpan={t.n} style={{ background: GRUPOS[t.g].color }}>{GRUPOS[t.g].t}</th>)}
            </tr>
            <tr className="c">
              <th className="f1">#</th>
              <th className="f2">Nombre y cargo</th>
              {cols.map(c => <th key={c.k} className={c.n ? 'num' : ''}>{titulo(c, p)}{c.ovt && <span className="hj-ovt">OVT</span>}</th>)}
            </tr>
          </thead>
          <tbody>
            {filasPagina.map((r, i) => (
              <tr key={r.persona.id}>
                <td className="f1">{(pagina - 1) * POR_PAGINA + i + 1}</td>
                <td className="f2 persona"><b>{r.persona.name}</b><span>{r.persona.cargo}</span>
                  {puedeDescontar && <button type="button" className="hj-mas-desc" title="Descuento a esta persona" onClick={() => setDescontarA(r.persona.id)}><Plus size={11} /> Descuento</button>}</td>
                {cols.map(c => {
                  const v = valorDe(c, r, p)
                  const ojo = c.ojo && c.ojo(r, p)
                  const clase = [
                    c.n ? 'num' : '', c.c ? 'calc' : '', c.fuerte ? 'fuerte' : '', c.liq ? 'liq' : '', ojo ? 'ojo' : '',
                    v === null ? 'falta' : (v === '' || v === undefined) ? 'vacio' : '',
                    sel && sel.id === r.persona.id && sel.k === c.k ? 'sel' : '',
                  ].filter(Boolean).join(' ')
                  return <td key={c.k} data-k={c.k} className={clase} onClick={() => setSel({ id: r.persona.id, k: c.k })}>{textoDe(c, v)}</td>
                })}
              </tr>
            ))}
            {!vistaFilas.length && (
              <tr><td colSpan={cols.length + 2} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Nadie coincide con los filtros.</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td className="f1" />
              <td className="f2">Total · {vistaFilas.length} {vistaFilas.length === 1 ? 'persona' : 'personas'}{hayFiltro ? ` de ${filas.length}` : ''}</td>
              {cols.map(c => (
                <td key={c.k} className={c.n ? `num${c.liq ? ' liq' : ''}` : ''}>
                  {c.n && !c.ent ? bs(r2(vistaFilas.reduce((a, r) => a + (Number(valorDe(c, r, p)) || 0), 0))) : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="hj-pie">
        <span>{vistaFilas.length ? `${(pagina - 1) * POR_PAGINA + 1}–${Math.min(pagina * POR_PAGINA, vistaFilas.length)} de ${vistaFilas.length.toLocaleString('es-ES')}` : '0'} {vistaFilas.length === 1 ? 'persona' : 'personas'}{hayFiltro ? ` (de ${filas.length.toLocaleString('es-ES')} en la planilla)` : ''}</span>
        {paginas > 1 && <Paginacion pagina={pagina} paginas={paginas} onPagina={irPagina} />}
        <span className="pll-tenue" style={{ marginLeft: 'auto' }}>Los totales son de {hayFiltro ? 'todas las personas del filtro' : 'toda la planilla'}, no solo de esta página.</span>
      </div>
      {descontarA && <VentanaDescuentoPersona personaId={descontarA} onCerrar={() => setDescontarA(null)} />}
      <div className="hj-ley">
        <span><i /> Dato de la ficha</span>
        <span><i style={{ borderColor: '#93c5fd' }} /><b style={{ color: '#1d4ed8', fontWeight: 500 }}>Azul</b> = calculado</span>
        <span><i style={{ background: 'rgba(245,158,11,.25)' }} /> Con observación</span>
        <span><i style={{ background: 'rgba(220,38,38,.15)' }} /> Falta en la ficha</span>
        <span><span className="hj-ovt" style={{ marginLeft: 0 }}>OVT</span> Va a la planilla del Ministerio</span>
        {hayFiltro && <span style={{ marginLeft: 'auto' }}>El filtro solo cambia lo que se mira: la planilla sigue siendo una.</span>}
      </div>
    </div>
  )
}

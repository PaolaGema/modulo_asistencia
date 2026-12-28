import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, Check, Info, MinusCircle, Plus, Search, X } from 'lucide-react'
import Avatar from '../../components/personas/Avatar'
import { tipoDeClave } from '../../data/remuneracion/bonosEmpresa'
import { Paginacion, num, sinTildes, nombreValor, opcionesCriterio, usePaginado } from './bonosComunes'
import { useEnPasos } from './pasos'

/* A QUIÉN LE TOCA: LAS PIEZAS (21/10/2026, HTML «Bonos · Elegir personas · Ejemplo de mejora»,
   v1 a v5, aprobado por Israel). Las usan los bonos y los descuentos de la empresa.

     · CriteriosOrg     los criterios de «Según Organización»: un renglón por criterio, unidos por
                        «y»; adentro, varios valores unidos por «o», elegidos en una lista con
                        buscador y cuántas personas hay (ref. Mailchimp, Intercom). Los criterios
                        son los niveles que la empresa encendió en Organización, con su nombre.
     · TablaPersonas    la lista de las personas, directo y sin pastillas (v2: «las pastillas
                        verdes se ven feas»), con buscador, filtros y páginas de a 10. Los filtros
                        solo cambian lo que se ve, no a quién le toca (v5).
     · VentanaPersonas  para agregar o excluir entre 1.000 personas: buscador, filtros, casillas,
                        «Elegir las N que coinciden» y «Pegar una lista» de CI o códigos
                        (ref. Rox, Luma, Clay). Reemplaza al desplegable con todas las personas. */

const EJES = [['fisica', 'Estructura física'], ['organizacional', 'Estructura organizacional'], ['cargo', 'Del cargo']]
const POR_TABLA = 10
const MAX_VENTANA = 60

export const ciDe = it => it.persona.ficha?.['1.11'] || ''
export const codigoDe = it => it.persona.ficha?.['3.1'] || ''
const cargoDe = it => it.puesto?.nombre || it.persona.cargo || ''
/* El valor de una persona en un criterio, para filtrar y para la columna de lugar. */
export function valorDe(it, key) {
  if (key === 'cargo') return cargoDe(it)
  if (key === 'nivelMando') return it.puesto?.grado || ''
  if (key === 'tipoCargo') return it.puesto?.tipo || 'colaborador'
  return it.ub?.tipos?.[tipoDeClave(key)] ?? it.ub?.[key] ?? ''
}
/* La columna de lugar de las tablas: la sucursal con el nombre de la empresa («Agencia», «Sede»),
   o el nivel físico más bajo que tenga encendido. */
export function columnaLugar(criterios) {
  const fis = (criterios || []).filter(c => c.eje === 'fisica' && c.on)
  return fis.find(c => c.tipo === 'sucursal') || fis[fis.length - 1] || null
}

/* ── LOS CRITERIOS ─────────────────────────────────────────────────────────────────────────── */
export function CriteriosOrg({ criterios: valoresPorClave, ctx, onCambio }) {
  const lista = ctx.criterios || []
  const [nuevo, setNuevo] = useState('') // el criterio recién agregado, todavía sin valores
  const [abierto, setAbierto] = useState('')
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const cerrar = e => { if (ref.current && !ref.current.contains(e.target)) { setAbierto(''); setMenu(false) } }
    const esc = e => { if (e.key === 'Escape') { setAbierto(''); setMenu(false) } }
    document.addEventListener('mousedown', cerrar); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc) }
  }, [])
  const conValores = Object.keys(valoresPorClave).filter(k => (valoresPorClave[k] || []).length)
  // En el orden de Organización; los que ya no existen en la lista, al final.
  const usados = [...lista.map(c => c.key).filter(k => conValores.includes(k) || k === nuevo), ...conValores.filter(k => !lista.some(c => c.key === k))]
  const libres = lista.filter(c => c.on && !usados.includes(c.key))
  const setVals = (k, vals) => { onCambio({ ...valoresPorClave, [k]: vals }); if (vals.length && k === nuevo) setNuevo('') }
  const quitar = k => { onCambio({ ...valoresPorClave, [k]: [] }); if (k === nuevo) setNuevo(''); setAbierto('') }
  const cuantos = (c, vals) => (ctx.items || []).filter(it => it.puesto?.tipo !== 'outsourcing' && (c.key === 'unidad' || c.anidable
    ? vals.some(v => { let n = ctx.porId.get(valorDe(it, c.key)); for (let i = 0; n && i < 30; i++) { if (n.id === v) return true; n = ctx.porId.get(n.padreId) } return false })
    : vals.includes(valorDe(it, c.key)))).length

  return (
    <div className="qp-crit" ref={ref}>
      {usados.map((k, i) => {
        const c = lista.find(x => x.key === k) || { key: k, label: k, eje: 'fisica', on: false, perdido: true }
        const vals = valoresPorClave[k] || []
        return (
          <div key={k} style={{ display: 'contents' }}>
            {i > 0 && <div className="qp-y">y</div>}
            <div className={`qp-cr${c.on ? '' : ' off'}`}>
              <span className="qp-cr-l">{c.label}{c.propio && <small>nivel propio</small>}</span>
              <span className="qp-cr-es">{vals.length > 1 ? 'es una de' : 'es'}</span>
              <button type="button" className={`qp-cr-v${vals.length ? '' : ' vacio'}`} aria-expanded={abierto === k} onClick={() => { setAbierto(x => (x === k ? '' : k)); setMenu(false) }}>
                <span className="qp-cr-vt">{vals.length ? vals.slice(0, 2).map(v => nombreValor(k, v, ctx)).join(', ') + (vals.length > 2 ? ` y ${vals.length - 2} más` : '') : 'Elegir…'}</span> <span className="qp-fl">▾</span>
              </button>
              <span className="qp-cr-n">{vals.length ? `${num(cuantos(c, vals))} personas` : ''}</span>
              <button type="button" className="qp-cr-x" aria-label={`Quitar el criterio ${c.label}`} onClick={() => quitar(k)}><X size={13} /></button>
              {!c.on && <p className="qp-cr-aviso"><AlertTriangle size={13} /> {c.perdido ? 'Este nivel ya no existe en Organización.' : `«${c.label}» está apagado en Organización.`} El criterio sigue valiendo hasta que lo quites, para que nadie gane o pierda el {ctx.uno || 'bono'} sin que lo decidas.</p>}
              {abierto === k && <ValoresCriterio c={c} valores={vals} ctx={ctx} onCambio={v => setVals(k, v)} onListo={() => setAbierto('')} />}
            </div>
          </div>
        )
      })}
      {libres.length > 0 && (
        <div className="qp-cr-add">
          <button type="button" className="pl-btn-cancel bc-chico" aria-expanded={menu} onClick={() => { setMenu(m => !m); setAbierto('') }}><Plus size={14} /> Agregar criterio</button>
          {menu && (
            <div className="qp-pop qp-pop-add" role="menu">
              {EJES.map(([eje, titulo]) => {
                const ls = libres.filter(c => c.eje === eje)
                return ls.length ? (
                  <div key={eje}>
                    <div className="qp-pop-g">{titulo}</div>
                    {ls.map(c => (
                      <button key={c.key} type="button" role="menuitem" className="qp-pop-op" onClick={() => { setNuevo(c.key); setAbierto(c.key); setMenu(false) }}>
                        {c.label}{(c.anidable || c.key === 'unidad') ? <small>incluye lo de adentro</small> : c.propio ? <small>nivel propio de la empresa</small> : null}
                      </button>
                    ))}
                  </div>
                ) : null
              })}
            </div>
          )}
        </div>
      )}
      {!usados.length && <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>Agregue un criterio —{lista.filter(c => c.on && c.eje !== 'cargo').slice(0, 3).map(c => c.label.toLowerCase()).join(', ')}, cargo…—. Entre criterios es «y»; dentro de uno, «o».</p>}
    </div>
  )
}

/* Los valores de un criterio: una lista con buscador, casillas y cuántas personas hay. La unidad
   (y todo nivel que se anida) se elige en el árbol, que incluye lo de adentro. */
function ValoresCriterio({ c, valores, ctx, onCambio, onListo }) {
  const [busca, setBusca] = useState('')
  const opciones = useMemo(() => opcionesCriterio(c.key, ctx), [c.key, ctx])
  const arbol = c.key === 'unidad' || c.anidable
  const vis = opciones.filter(o => !busca || sinTildes(o.nombre).includes(sinTildes(busca)))
  return (
    <div className="qp-pop" role="dialog" aria-label={`Elegir ${c.label}`}>
      {arbol ? <ArbolNodos opciones={opciones} valores={valores} onCambio={onCambio} /> : (<>
        {opciones.length > 6 && <label className="bc-buscar qp-pop-busca"><Search size={14} /><input autoFocus placeholder={`Buscar ${c.label.toLowerCase()}`} value={busca} onChange={e => setBusca(e.target.value)} /></label>}
        <div className="qp-pop-lista">
          {vis.map(o => (
            <label key={o.id} className="qp-pop-op qp-pop-ck">
              <input type="checkbox" checked={valores.includes(o.id)} onChange={e => onCambio(e.target.checked ? [...valores, o.id] : valores.filter(v => v !== o.id))} />
              <span>{o.nombre}{o.palabra && <small className="qp-pal"> {o.palabra}</small>}</span><small>{num(o.n)}</small>
            </label>
          ))}
          {!vis.length && <div className="qp-pop-nada">{opciones.length ? 'Ninguno se llama así.' : `No hay ${c.plural?.toLowerCase() || 'opciones'} cargadas en Organización.`}</div>}
        </div>
      </>)}
      <div className="qp-pop-pie"><span>{valores.length ? `${valores.length} ${valores.length === 1 ? 'elegido' : 'elegidos'}` : 'Elija uno o varios'}</span><button type="button" className="pl-btn-save bc-chico" onClick={onListo}>Listo</button></div>
    </div>
  )
}

function ArbolNodos({ opciones, valores, onCambio }) {
  const [busca, setBusca] = useState('')
  const ids = new Set(opciones.map(o => o.id))
  const hijos = id => opciones.filter(o => (o.padreId || null) === id)
  const raices = opciones.filter(o => !o.padreId || !ids.has(o.padreId))
  const arriba = o => { let x = opciones.find(y => y.id === o.padreId); for (let i = 0; x && i < 30; i++) { if (valores.includes(x.id)) return true; x = opciones.find(y => y.id === x.padreId) } return false }
  const coincide = o => !busca || sinTildes(o.nombre).includes(sinTildes(busca)) || hijos(o.id).some(coincide)
  const fila = (o, nivel) => {
    if (!coincide(o)) return null
    const heredada = arriba(o)
    const marcada = valores.includes(o.id)
    return (
      <div key={o.id}>
        <label className={`qp-pop-op qp-pop-ck${heredada ? ' heredado' : ''}`} style={{ paddingLeft: 10 + nivel * 16 }}>
          <input type="checkbox" checked={marcada || heredada} disabled={heredada}
            onChange={e => onCambio(e.target.checked ? [...valores.filter(v => !hijos(o.id).some(x => x.id === v)), o.id] : valores.filter(v => v !== o.id))} />
          <span>{o.nombre}{o.palabra && <small className="qp-pal"> {o.palabra}</small>}</span><small>{num(o.n)}</small>
        </label>
        {hijos(o.id).map(x => fila(x, nivel + 1))}
      </div>
    )
  }
  return (<>
    <label className="bc-buscar qp-pop-busca"><Search size={14} /><input autoFocus placeholder="Buscar" value={busca} onChange={e => setBusca(e.target.value)} /></label>
    <div className="qp-pop-lista">{raices.map(o => fila(o, 0))}</div>
    <small className="bc-tenue" style={{ padding: '2px 8px' }}>Elegir una incluye lo de adentro.</small>
  </>)
}

/* ── LA TABLA DE PERSONAS ───────────────────────────────────────────────────────────────────── */
/* `columnas` (05/11/2026, prueba de UX de «Subir Excel»): en vez de Cargo, lugar y CI, la tabla muestra
   CI y esas columnas ({ id, label, de(it), n }): así la lista dice lo mismo que la plantilla que baja. */
export function TablaPersonas({ titulo, gente, ctx, accion, boton, vacio, ayuda, todo, sinFiltros = false, columnas = null }) {
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState({})
  const [mas, setMas] = useState(false)
  const lugar = columnaLugar(ctx.criterios)
  const base = [lugar?.key, 'cargo'].filter(Boolean)
  const resto = (ctx.criterios || []).filter(c => c.on && !base.includes(c.key))
  const activos = Object.keys(filtros).filter(k => filtros[k])
  const dentro = (it, k, v) => {
    const c = (ctx.criterios || []).find(x => x.key === k)
    if (c && (c.key === 'unidad' || c.anidable)) { let n = ctx.porId.get(valorDe(it, k)); for (let i = 0; n && i < 30; i++) { if (n.id === v) return true; n = ctx.porId.get(n.padreId) } return false }
    return String(valorDe(it, k)) === String(v)
  }
  const ordenada = useMemo(() => [...gente].sort((a, b) => a.persona.name.localeCompare(b.persona.name)), [gente])
  const filtradas = ordenada.filter(it => (!busca || sinTildes(`${it.persona.name} ${cargoDe(it)} ${ciDe(it)}`).includes(sinTildes(busca)))
    && activos.every(k => dentro(it, k, filtros[k])))
  const pag = usePaginado(filtradas, POR_TABLA, `${busca}|${JSON.stringify(filtros)}|${gente.length}`)
  const nombreLugar = it => (lugar ? ctx.porId.get(valorDe(it, lugar.key))?.nombre || it.ub?.nombres?.sucursal || '—' : '')
  const select = c => {
    const ops = opcionesCriterio(c.key, { ...ctx, items: gente }).filter(o => o.n > 0)
    return (
      <select key={c.key} className={`qp-fsel${filtros[c.key] ? ' on' : ''}`} value={filtros[c.key] || ''} aria-label={`Filtrar por ${c.label}`} onChange={e => setFiltros(f => ({ ...f, [c.key]: e.target.value }))}>
        <option value="">{c.label}: todas</option>
        {ops.map(o => <option key={o.id} value={o.id}>{o.nombre} ({num(o.n)})</option>)}
      </select>
    )
  }
  const verResto = mas || resto.some(c => filtros[c.key])
  return (
    <div className="qp-t">
      <div className="qp-t-cab">
        <span className="qp-t-tit">{titulo} <span>{num(gente.length)}</span></span>
        {gente.length > POR_TABLA && <label className="bc-buscar qp-t-busca"><Search size={14} /><input placeholder="Buscar nombre, CI o cargo" value={busca} onChange={e => setBusca(e.target.value)} /></label>}
        {boton && <button type="button" className={gente.length ? 'pl-btn-cancel bc-chico' : 'pl-btn-save bc-chico'} onClick={boton.onClick}>{boton.icono}{boton.label}</button>}
      </div>
      {/* `sinFiltros`: donde lo que se elige se arma afuera (la plantilla de la quincena), filtrar
          solo la vista confundiría. */}
      {gente.length > POR_TABLA && !sinFiltros && (
        <div className="qp-t-fil">
          <span className="qp-t-fil-l">Filtrar</span>
          {base.map(k => (ctx.criterios || []).find(c => c.key === k)).filter(Boolean).map(select)}
          {verResto && resto.map(select)}
          {!verResto && resto.length > 0 && <button type="button" className="bc-link" onClick={() => setMas(true)}>+ Más filtros</button>}
          {activos.length > 0 && <><button type="button" className="bc-link qp-gris" onClick={() => { setFiltros({}); setMas(false) }}>Limpiar</button><span className="qp-t-fil-n">{num(filtradas.length)} de {num(gente.length)}</span></>}
        </div>
      )}
      {!gente.length ? (
        <div className="qp-t-vacio"><b>{vacio}</b><span>{ayuda}</span></div>
      ) : (<>
        <div className="bc-tabla-x qp-t-x">
          <table className="bc-tb qp-tb">
            <thead><tr><th>Colaborador</th>{columnas ? <><th>CI</th>{columnas.map(c => <th key={c.id} className={c.n ? 'n' : ''}>{c.label}</th>)}</> : <><th>Cargo</th>{lugar && <th>{lugar.label}</th>}<th>CI</th></>}{!columnas && <th><span className="bc-sr">Acción</span></th>}</tr></thead>
            <tbody>
              {pag.visibles.map(it => (
                <tr key={it.persona.id}>
                  <td><span className="qp-tc"><Avatar persona={it.persona} size={26} clase="as-avatar" /><b>{it.persona.name}</b></span></td>
                  {columnas ? <>
                    <td className="qp-ci">{ciDe(it) || '—'}</td>
                    {columnas.map(c => { const v = c.de(it); return <td key={c.id} className={c.n ? 'n' : ''}>{v === '' || v == null ? <span className="bc-tenue">—</span> : v}</td> })}
                  </> : <>
                    <td>{cargoDe(it)}</td>
                    {lugar && <td>{nombreLugar(it)}</td>}
                    <td className="qp-ci">{ciDe(it) || '—'}</td>
                    <td className="qp-acc">{accion && <button type="button" className="bc-link qp-gris" onClick={() => accion.onClick(it.persona.id)}>{accion.label}</button>}</td>
                  </>}
                </tr>
              ))}
              {!filtradas.length && <tr><td colSpan={columnas ? columnas.length + 2 : 5} className="bc-vacio">Nadie coincide con la búsqueda o los filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="bc-pie bc-pie-pag">
          <span>{filtradas.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(filtradas.length)}` : '0'}</span>
          <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />
          {todo && <button type="button" className="bc-link qp-gris" onClick={todo.onClick}>{todo.label}</button>}
        </div>
      </>)}
    </div>
  )
}

/* ── LA VENTANA PARA AGREGAR O EXCLUIR ──────────────────────────────────────────────────────── */
export function VentanaPersonas({ titulo, subtitulo, candidatos, yaEstan, etiquetaYa = 'Ya está', verbo = 'Agregar', ctx, onConfirmar, onCerrar }) {
  const [tab, setTab] = useState('buscar')
  const [q, setQ] = useState('')
  const [fl, setFl] = useState('')
  const [fc, setFc] = useState('')
  const [pick, setPick] = useState(() => new Set())
  const [pega, setPega] = useState('')
  const [res, setRes] = useState(null)
  const lugar = columnaLugar(ctx.criterios)
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onCerrar])
  const lugares = lugar ? opcionesCriterio(lugar.key, { ...ctx, items: candidatos }).filter(o => o.n > 0) : []
  const cargos = [...new Set(candidatos.map(cargoDe).filter(Boolean))].sort()
  const coinciden = candidatos.filter(it => (!q || sinTildes(`${it.persona.name} ${cargoDe(it)} ${ciDe(it)} ${codigoDe(it)}`).includes(sinTildes(q)))
    && (!fl || valorDe(it, lugar.key) === fl) && (!fc || cargoDe(it) === fc)).sort((a, b) => a.persona.name.localeCompare(b.persona.name))
  const libres = coinciden.filter(it => !yaEstan.has(it.persona.id))
  const todas = libres.length > 0 && libres.every(it => pick.has(it.persona.id))
  const hayFiltro = q || fl || fc
  const alternar = (id, on) => setPick(p => { const n = new Set(p); on ? n.add(id) : n.delete(id); return n })
  const buscarLista = () => {
    const toks = pega.split(/[\s,;]+/).map(t => t.trim()).filter(Boolean)
    const enc = []; const no = []; let rep = 0
    for (const t of toks) {
      const it = candidatos.find(x => ciDe(x) === t || codigoDe(x) === t)
      if (!it) no.push(t); else if (enc.includes(it)) rep++; else enc.push(it)
    }
    const ya = enc.filter(it => yaEstan.has(it.persona.id))
    const nuevas = enc.filter(it => !yaEstan.has(it.persona.id))
    setPick(new Set(nuevas.map(it => it.persona.id)))
    setRes({ nuevas, ya, no, rep, vacio: !toks.length })
  }
  const lugarDe = it => (lugar ? ctx.porId.get(valorDe(it, lugar.key))?.nombre || it.ub?.nombres?.sucursal : '')
  // Va directo a la página (no dentro del bloque), para que no herede los estilos del bloque.
  return createPortal(
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal qp-modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body qp-modal-body">
          <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>{subtitulo}</p>
          <div className="bc-seg corto qp-tabs" role="tablist">
            {[['buscar', 'Buscar'], ['pegar', 'Pegar una lista']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
          </div>
          {tab === 'buscar' ? (<>
            <div className="qp-busca-fila">
              <label className="bc-buscar qp-busca"><Search size={15} /><input autoFocus placeholder="Buscar por nombre, CI, código o cargo" value={q} onChange={e => setQ(e.target.value)} /></label>
              {lugar && <select className="qp-sel" value={fl} onChange={e => setFl(e.target.value)} aria-label={lugar.label}><option value="">{lugar.plural}: todas</option>{lugares.map(o => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>}
              <select className="qp-sel" value={fc} onChange={e => setFc(e.target.value)} aria-label="Cargo"><option value="">Cargos: todos</option>{cargos.map(c => <option key={c} value={c}>{c}</option>)}</select>
            </div>
            <div className="qp-todas">
              {hayFiltro && libres.length > 0 ? (
                <label><input type="checkbox" checked={todas} onChange={e => setPick(p => { const n = new Set(p); libres.forEach(it => (e.target.checked ? n.add(it.persona.id) : n.delete(it.persona.id))); return n })} /> {todas ? 'Quitar' : 'Elegir'} las {num(libres.length)} que coinciden</label>
              ) : <span />}
              <span className="bc-tenue">{num(coinciden.length)} {coinciden.length === 1 ? 'coincide' : 'coinciden'}</span>
            </div>
            <div className="qp-lista" role="listbox" aria-multiselectable="true">
              {coinciden.slice(0, MAX_VENTANA).map(it => {
                const ya = yaEstan.has(it.persona.id)
                const on = pick.has(it.persona.id)
                return (
                  <label key={it.persona.id} className={`qp-op${on ? ' on' : ''}${ya ? ' ya' : ''}`} role="option" aria-selected={on || ya}>
                    <input type="checkbox" checked={on || ya} disabled={ya} onChange={e => alternar(it.persona.id, e.target.checked)} />
                    <Avatar persona={it.persona} size={28} clase="as-avatar" />
                    <span className="qp-op-t"><b>{it.persona.name}</b><small>{[cargoDe(it), lugarDe(it), ciDe(it) && `CI ${ciDe(it)}`].filter(Boolean).join(' · ')}</small></span>
                    {ya && <span className="qp-ya">{etiquetaYa}</span>}
                  </label>
                )
              })}
              {coinciden.length > MAX_VENTANA && <div className="qp-mas">Se ven las primeras {MAX_VENTANA} de {num(coinciden.length)}. Escriba un poco más o filtre.</div>}
              {!coinciden.length && <div className="qp-mas">Nadie coincide. Pruebe con el CI o con otra parte del nombre.</div>}
            </div>
          </>) : (<>
            <label className="bc-campo"><span>CI o código, uno por línea o separados por coma</span>
              <textarea rows={6} value={pega} onChange={e => setPega(e.target.value)} placeholder={'Copie la columna de CI de su Excel y péguela acá\n6543210\n8812307'} /></label>
            <div><button type="button" className="pl-btn-cancel bc-chico" onClick={buscarLista}>Buscar en la lista</button></div>
            {res && (res.vacio ? <p className="bc-tenue" style={{ margin: 0 }}>Pegue al menos un CI o un código.</p> : (<>
              {res.nuevas.length > 0 && <div className="qp-r ok"><Check size={14} /><span><b>{num(res.nuevas.length)} {res.nuevas.length === 1 ? 'encontrada' : 'encontradas'}.</b> {res.nuevas.slice(0, 4).map(it => it.persona.name).join(', ')}{res.nuevas.length > 4 ? ` y ${num(res.nuevas.length - 4)} más` : ''}.</span></div>}
              {res.ya.length > 0 && <p className="bc-tenue" style={{ margin: 0, fontSize: 12 }}>{num(res.ya.length)} {res.ya.length === 1 ? 'ya estaba' : 'ya estaban'}: no se suman de nuevo.</p>}
              {res.no.length > 0 && <div className="qp-r no"><AlertTriangle size={14} /><span><b>{num(res.no.length)} {res.no.length === 1 ? 'no se encontró' : 'no se encontraron'}:</b> {res.no.slice(0, 6).join(', ')}{res.no.length > 6 ? '…' : ''}. Revise que sean CI o códigos de personas activas.</span></div>}
              {res.rep > 0 && <p className="bc-tenue" style={{ margin: 0, fontSize: 12 }}>{num(res.rep)} repetidos en la lista: se cuentan una vez.</p>}
            </>))}
          </>)}
        </div>
        <div className="pl-modal-footer qp-pie">
          <span className="bc-tenue">{pick.size ? `${num(pick.size)} ${pick.size === 1 ? 'elegida' : 'elegidas'}` : 'Ninguna elegida'}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!pick.size} onClick={() => onConfirmar([...pick])}>{verbo === 'Excluir' ? <MinusCircle size={14} /> : <Plus size={14} />} {verbo} {pick.size ? num(pick.size) : ''}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* La sugerencia (v1, en gris desde la v2): si todas las elegidas con nombre comparten el cargo o el
   lugar, «Según Organización» haría entrar sola a la gente nueva. Solo con 8 o más. */
export function sugerenciaOrg(gente, ctx) {
  if (gente.length < 8) return null
  const c = cargoDe(gente[0])
  if (c && gente.every(it => cargoDe(it) === c)) return { texto: `Las ${num(gente.length)} son ${c.toLowerCase()}. Si el bono es por el cargo, con «Según Organización» entra solo quien tenga ese cargo después.`, criterios: { cargo: [c] } }
  const lugar = columnaLugar(ctx.criterios)
  const l = lugar && valorDe(gente[0], lugar.key)
  if (l && gente.every(it => valorDe(it, lugar.key) === l)) return { texto: `Las ${num(gente.length)} están en ${ctx.porId.get(l)?.nombre || l}. Si es por el lugar, con «Según Organización» entra solo quien llegue después.`, criterios: { [lugar.key]: [l] } }
  return null
}

export function NotaSugerencia({ sug, onUsar }) {
  const opcion = useEnPasos() ? 'Un área o un cargo' : 'Según Organización'
  if (!sug) return null
  return <p className="qp-sug"><Info size={14} /><span>{sug.texto.replace('Según Organización', opcion)}</span> <button type="button" className="bc-link" onClick={onUsar}>Usar «{opcion}»</button></p>
}

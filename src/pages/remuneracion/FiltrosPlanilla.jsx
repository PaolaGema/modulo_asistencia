import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Filter, Search, X } from 'lucide-react'
import { NIVELES_FILTRO, SIN_FILTROS, TIPOS_TRABAJADOR, opcionesDeFiltro, tipoDeFila, valoresDe } from '../../data/remuneracion/ubicacion'
import './remuneracion.css'

/* LOS FILTROS DE UNA PLANILLA: buscar por nombre o cargo, y recortar por las variables de
   Organización —regional, sucursal, centro de trabajo, unidad de negocio, unidad organizacional
   (el área)—, por el cargo y por las observaciones del mes. Pedido de Israel (05/10/2026): «toma
   en cuenta nombre de las personas, el filtro que se puede llegar a tener con las variables de
   Organigrama».

   EN UNA SOLA BARRA (20/10/2026, HTML «Planilla de sueldos · Ejemplo de mejora», v1 a v3): eran
   siete desplegables en dos renglones antes de la tabla. Ahora: el buscador, un botón «Filtros»
   que abre un panel con los desplegables, y lo elegido como chips que se quitan. Al lado, lo que
   cada paso necesite (`children`) y, a la derecha, `derecha`.

   LAS OPCIONES SON LAS DE ORGANIZACIÓN, no una lista propia: los nodos que la empresa cargó, con
   cuántas personas de esta planilla hay en cada uno. Un lugar sin nadie se ofrece apagado.

   NINGÚN RECORTE INVISIBLE (la regla de Organización, BR-ORG-033): cada filtro activo se ve como
   chip y se quita desde ahí.

   UN SOLO JUEGO DE FILTROS PARA LOS PASOS DE UNA PLANILLA: lo que se filtra en Personas se sigue
   viendo filtrado en Novedades y en Revisar. El estado vive en la pantalla del mes.

   VARIOS VALORES POR NIVEL Y TRES FILTROS MÁS (09/11/2026, D7b del aguinaldo): cada nivel es una
   lista para marcar —«Sucursal 1 y Sucursal 2»— y los niveles se cruzan. Debajo, lo que sirve para
   sacar los archivos: la sucursal ante el Ministerio, la sucursal ante la Gestora y el tipo de
   trabajador. Salen de las filas mismas, así que aparecen solo si hay de dónde. Un nivel vacío se
   guarda como '' y no como lista vacía. */
const nombresDe = (ops, vals) => vals.map(v => ops.find(o => o.id === v)?.nombre || v)
const resumen = nombres => (nombres.length <= 2 ? nombres.join(' y ') : `${nombres.slice(0, 2).join(', ')} y ${nombres.length - 2} más`)

/* Un nivel: un botón con lo elegido que abre su lista para marcar. Con muchas opciones (15+
   sucursales) la lista se desplaza. */
function Nivel({ titulo, todas, ops, valor, onCambio, ancho }) {
  const [abierto, setAbierto] = useState(false)
  const vals = valoresDe(valor)
  const marcar = id => {
    const sig = vals.includes(id) ? vals.filter(x => x !== id) : [...vals, id]
    onCambio(sig.length ? sig : '')
  }
  return (
    <div className={`fp-nivel${ancho ? ' fp-ancho' : ''}`}>
      <span className="fp-nivel-t">{titulo}</span>
      <button type="button" className={`fp-nivel-btn${vals.length ? ' on' : ''}`} aria-expanded={abierto} onClick={() => setAbierto(a => !a)}>
        <span>{vals.length ? resumen(nombresDe(ops, vals)) : todas}</span><ChevronDown size={13} />
      </button>
      {abierto && (
        <div className="fp-lista" role="group" aria-label={titulo}>
          {ops.map(o => (
            <label key={o.id} className={o.n ? '' : 'apagada'}>
              <input type="checkbox" checked={vals.includes(o.id)} disabled={!o.n && !vals.includes(o.id)} onChange={() => marcar(o.id)} />
              <span>{o.nombre}</span><small>{o.n}</small>
            </label>
          ))}
          {!ops.length && <span className="pll-tenue" style={{ fontSize: 12 }}>No hay opciones.</span>}
        </div>
      )}
    </div>
  )
}

export default function FiltrosPlanilla({ items, nodos, porId, filtros, setFiltros, busqueda, setBusqueda, tiposObs = [], children, derecha, sinArchivos = false }) {
  const [abierto, setAbierto] = useState(false)
  const [borrador, setBorrador] = useState(filtros)
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    const esc = e => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc) }
  }, [abierto])
  const ubicaciones = useMemo(() => items.map(it => it.ub).filter(Boolean), [items])
  const opciones = useMemo(() => NIVELES_FILTRO.map(nv => ({ ...nv, ops: opcionesDeFiltro(nv, nodos, ubicaciones, porId) })), [nodos, ubicaciones, porId])
  const cargos = useMemo(() => {
    const m = new Map()
    for (const it of items) if (it.persona.cargo) m.set(it.persona.cargo, (m.get(it.persona.cargo) || 0) + 1)
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([c, n]) => ({ id: c, nombre: c, n }))
  }, [items])
  /* Los tres de las salidas, contados en las filas. */
  const extras = useMemo(() => {
    const cuenta = (de, nombre) => {
      const m = new Map()
      for (const it of items) { const x = de(it); if (x?.codigo) m.set(x.codigo, { id: x.codigo, nombre: nombre(x), n: (m.get(x.codigo)?.n || 0) + 1 }) }
      return [...m.values()].sort((a, b) => a.id.localeCompare(b.id))
    }
    const tipos = Object.entries(TIPOS_TRABAJADOR).map(([id, nombre]) => ({ id, nombre, n: items.filter(it => tipoDeFila(it) === id).length }))
    return [
      { key: 'ovt', label: 'Sucursal ante el Ministerio', todas: 'Todas', ops: cuenta(it => it.ovt, x => `${x.codigo} · ${x.nombre}`) },
      { key: 'gst', label: 'Sucursal ante la Gestora', todas: 'Todas', ops: cuenta(it => it.gst, x => `${x.codigo} · ${x.nombre}`) },
      { key: 'tipo', label: 'Tipo de trabajador', todas: 'Obreros y administrativos', ops: tipos.filter(t => t.n) },
    ].filter(x => x.ops.length && !sinArchivos)
  }, [items, sinArchivos])

  const chip = (key, label, ops) => (valoresDe(filtros[key]).length ? [{ key, texto: `${label}: ${resumen(nombresDe(ops, valoresDe(filtros[key])))}` }] : [])
  const puestos = [
    ...opciones.flatMap(nv => chip(nv.key, nv.label.replace(' (área)', ''), nv.ops)),
    ...chip('cargo', 'Cargo', cargos),
    ...extras.flatMap(x => chip(x.key, x.label, x.ops)),
    ...(filtros.obs ? [{ key: 'obs', texto: `Observación: ${filtros.obs === 'todas' ? 'con alguna' : tiposObs.find(t => t.key === filtros.obs)?.corto || filtros.obs}`, obs: true }] : []),
  ]
  const abrir = () => { setBorrador(filtros); setAbierto(a => !a) }
  const aplicar = () => { setFiltros(borrador); setAbierto(false) }
  const poner = key => v => setBorrador(f => ({ ...f, [key]: v }))

  return (
    <div className="fp-barra">
      <label className="pll-buscar fp-buscar">
        <Search size={14} />
        <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar persona o cargo" />
        {busqueda && <button type="button" className="fp-x" aria-label="Quitar la búsqueda" onClick={() => setBusqueda('')}><X size={12} /></button>}
      </label>
      <div className="fp-menu" ref={ref}>
        <button type="button" className={`fp-btn${puestos.length ? ' on' : ''}`} aria-expanded={abierto} onClick={abrir}>
          <Filter size={14} /> Filtros {puestos.length > 0 && <span className="fp-cnt">{puestos.length}</span>}
        </button>
        {abierto && (
          <div className="fp-pop" role="dialog" aria-label="Filtros">
            <div className="fp-pop-tit">Filtrar por Organización · se puede marcar más de uno</div>
            <div className="fp-grid">
              {opciones.map(nv => <Nivel key={nv.key} titulo={nv.label.replace(' (área)', '')} todas={nv.todas} ops={nv.ops} valor={borrador[nv.key]} onCambio={poner(nv.key)} />)}
              <Nivel titulo="Cargo" todas="Todos los cargos" ops={cargos} valor={borrador.cargo} onCambio={poner('cargo')} />
            </div>
            {extras.length > 0 && (<>
              <div className="fp-pop-tit" style={{ marginTop: 8 }}>Para sacar los archivos</div>
              <div className="fp-grid">
                {extras.map(x => <Nivel key={x.key} titulo={x.label} todas={x.todas} ops={x.ops} valor={borrador[x.key]} onCambio={poner(x.key)} />)}
              </div>
            </>)}
            {tiposObs.length > 0 && (
              <div className="fp-grid" style={{ marginTop: 8 }}>
                <label className="fp-ancho">Observaciones
                  <select value={borrador.obs || ''} onChange={e => setBorrador(f => ({ ...f, obs: e.target.value }))}>
                    <option value="">Todas las personas</option>
                    <option value="todas">Con alguna observación</option>
                    {tiposObs.map(t => <option key={t.key} value={t.key} disabled={!t.n}>{t.titulo} · {t.n}</option>)}
                  </select>
                </label>
              </div>
            )}
            <div className="fp-pie">
              <button type="button" className="bc-link-x" onClick={() => setBorrador(SIN_FILTROS)}>Limpiar</button>
              <button type="button" className="pl-btn-save" onClick={aplicar}><Check size={14} /> Aplicar</button>
            </div>
          </div>
        )}
      </div>
      {puestos.map(f => (
        <button key={f.key} type="button" className={`fp-chip${f.obs ? ' obs' : ''}`} onClick={() => setFiltros(x => ({ ...x, [f.key]: '' }))} title="Quitar este filtro">
          {f.texto} <X size={12} />
        </button>
      ))}
      {puestos.length > 1 && <button type="button" className="fp-quitar" onClick={() => setFiltros(SIN_FILTROS)}>Quitar todos</button>}
      {children}
      {derecha && <div className="fp-der">{derecha}</div>}
    </div>
  )
}

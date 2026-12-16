import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Building2, ChevronRight, Plus, Search, User } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { vigenteEn, personasDelBono, mesDeReferencia, cumplenLaRegla } from '../../data/remuneracion/bonosEmpresa'
import { CALCULOS_DESCUENTO } from '../../data/remuneracion/descuentosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useDescuentosEmpresa, useIndividuales, usePeriodos, usePrestamos } from './useRemuneracion'
import { Barrita, InfoBono, bs, num, mesCorto, sinTildes, textoRegla, textoVigencia, avanceVigencia, usePersonasConUbicacion } from './bonosComunes'
import { CatTxt, VentanaDescuentoPersona, colorCat, resumenDelTope, useCategorias, useMesCalculado } from './descuentosComunes'
import { PorResolver, usePendientesDescuentos } from './PorResolver'
import { useDeshacerAlVolver } from './confirmar'
import './remuneracion.css'

/* DESCUENTOS › CATÁLOGO DE DESCUENTOS (20/10/2026).

   Los descuentos que hace la empresa: qué son, a quién le tocan y cuánto duran. Se configuran una
   vez y salen solos en cada planilla. Igual que el catálogo de bonos, más lo propio de los
   descuentos (HTML «Descuentos · Ejemplo de diseño», v1 a v7):
     · La columna «Categoría», con un punto de color; el filtro de categoría con buscador y varias
       a la vez (v6: con 19 categorías).
     · Los préstamos y los descuentos a una persona aparecen como UNA fila cada uno, que lleva a su
       pantalla: son de una persona cada uno y llenarían el catálogo.
     · Arriba, quiénes pasan el tope del 20 % en el mes y cuánto queda para el siguiente.
     · Sin «costo para la empresa»: un descuento no cuesta.
     · «Nuevo descuento» pregunta si es para un grupo o a una persona (v3).
   NO SE BORRAN: se desactivan, como los bonos. */

const POR_GRUPO = 8

export default function CatalogoDescuentos() {
  const navigate = useNavigate()
  const [descuentos, setDescuentos] = useDescuentosEmpresa()
  /* Al volver de guardar, desactivar o activar un descuento: qué se hizo y «Deshacer» (11/11/2026). */
  const aviso = useDeshacerAlVolver('deshacerDescuento', setDescuentos)
  const [prestamos] = usePrestamos()
  const [individuales] = useIndividuales()
  const [periodos] = usePeriodos()
  const ctx = usePersonasConUbicacion()
  const { items } = ctx
  const { cats } = useCategorias()
  const [filtro, setFiltro] = useState('activos')
  const [busca, setBusca] = useState('')
  const [catFiltro, setCatFiltro] = useState([])
  const [verTodos, setVerTodos] = useState({})
  const [menu, setMenu] = useState(false)
  const [ventana, setVentana] = useState(false)

  const per = mesDeReferencia(periodos)
  const mes = useMesCalculado(per)
  const tope = resumenDelTope(mes)
  const ctxRegla = useMemo(() => ({ items, porId: ctx.porId, organigrama: ctx.organigrama, criterios: ctx.criterios }), [items, ctx.porId, ctx.organigrama, ctx.criterios])
  const cat = id => cats.find(c => c.id === id) || cats.find(c => c.id === 'otros')

  // Lo de cada descuento en el mes, sumado de las filas de la planilla calculada.
  const delMes = useMemo(() => {
    const m = new Map()
    for (const r of mes?.filas || []) for (const x of r.descEmpresa || []) {
      const k = x.origen === 'prestamo' ? 'prestamos' : x.origen === 'individual' ? 'individuales' : x.origen === 'arrastre' ? x.id.split('·')[0] : x.id
      const v = m.get(k) || { programado: 0, aplicado: 0, personas: new Set(), faltan: 0 }
      v.programado += x.programado; v.aplicado += x.aplicado; v.personas.add(r.persona.id)
      if (x.pendienteCarga) v.faltan++
      m.set(k, v)
    }
    return m
  }, [mes])

  const resumen = useMemo(() => descuentos.map(d => {
    const gente = personasDelBono(d, items, ctx.porId)
    const corre = vigenteEn(d, per)
    const v = delMes.get(d.id)
    return { d, gente, corre, total: v?.programado || 0, faltan: corre && d.calculo === 'mes' ? v?.faltan || 0 : 0, regla: textoRegla(d, ctxRegla), cumplen: cumplenLaRegla(d, items, ctx.porId).length }
  }), [descuentos, items, ctx.porId, per, delMes, ctxRegla])
  const activos = resumen.filter(x => x.d.estado === 'activo')
  const variables = activos.filter(x => x.d.calculo === 'mes')
  const pendientes = variables.filter(x => x.corre && x.faltan > 0)
  const prestActivos = prestamos.filter(x => x.estado === 'activo')
  const indActivos = individuales.filter(x => x.estado === 'activo')
  const conDescuento = new Set((mes?.filas || []).filter(r => r.descEmpresaTotal > 0).map(r => r.persona.id)).size
  const totalMes = (mes?.filas || []).reduce((a, r) => a + (r.descEmpresa || []).reduce((b, x) => b + x.programado, 0), 0)
  const faltanTotal = pendientes.reduce((a, x) => a + x.faltan, 0)

  const base = { activos, variables, pendientes, desactivados: resumen.filter(x => x.d.estado !== 'activo') }[filtro]
  const visibles = base
    .filter(x => !busca || sinTildes(x.d.nombre).includes(sinTildes(busca)) || sinTildes(x.d.descripcion).includes(sinTildes(busca)))
    .filter(x => !catFiltro.length || catFiltro.includes(x.d.categoria))
    .sort((a, c) => a.d.nombre.localeCompare(c.d.nombre))
  const conDeudas = filtro === 'activos' && !busca
  const filaPrest = conDeudas && prestActivos.length > 0 && (!catFiltro.length || catFiltro.includes('prestamos'))
  const filaInd = conDeudas && indActivos.length > 0 && !catFiltro.length
  const grupos = filtro === 'desactivados'
    ? [{ id: 'des', titulo: 'Desactivados', filas: visibles }]
    : [{ id: 'corren', titulo: `Corren en ${nombreMes(per).replace(' de ', ' ')}`, filas: visibles.filter(x => x.corre) },
      { id: 'no', titulo: `No corren en ${nombreMes(per).replace(' de ', ' ')}`, filas: visibles.filter(x => !x.corre) }]
  const totalVisible = visibles.filter(x => x.corre && x.d.estado === 'activo').reduce((a, x) => a + x.total, 0)
    + (filaPrest ? delMes.get('prestamos')?.programado || 0 : 0) + (filaInd ? delMes.get('individuales')?.programado || 0 : 0)
  const vacio = !descuentos.length && !prestamos.length && !individuales.length

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Catálogo de descuentos</h1>
          <p className="pl-subtitle">Los descuentos que hace la empresa: qué son, a quién le tocan y cuánto duran. Se configuran una vez y salen solos en cada planilla. Los de ley están en <Link to="/remuneracion/parametros/descuentos">Parámetros › Descuentos de ley</Link>.</p>
        </div>
        <MenuNuevo abierto={menu} setAbierto={setMenu} onGrupo={() => navigate('/remuneracion/descuentos/catalogo/nuevo')} onPersona={() => { setMenu(false); setVentana(true) }} />
      </div>

      {vacio ? (
        <div className="sec-card">
          <EmptyState icon={Plus} title="Todavía no hay descuentos en el catálogo"
            description="Cree el primero —un monto fijo o uno variable que se carga cada mes— o cargue los de ejemplo desde «Datos de la demo» › «Descuentos de la empresa de ejemplo»."
            actionLabel="Nuevo descuento" onAction={() => navigate('/remuneracion/descuentos/catalogo/nuevo')} />
        </div>
      ) : (<>
        <div className="bc-resumen dc-resumen-4">
          <div><span className="bc-r-num">{activos.length}{indActivos.length > 0 && <small> + {indActivos.length} a una persona</small>}</span><span className="bc-r-lbl">descuentos activos</span></div>
          <div><span className="bc-r-num">{num(conDescuento)} <small>de {num(items.length)}</small></span><span className="bc-r-lbl">personas con descuento en {nombreMes(per).replace(' de ', ' ')}</span></div>
          <div><span className="bc-r-num">Bs {bs(totalMes)}</span><span className="bc-r-lbl">se descuentan en {nombreMes(per).replace(' de ', ' ')}</span></div>
          <div><span className={`bc-r-num${tope.topadas.length ? ' dc-ambar' : ''}`}>{num(tope.topadas.length)}</span><span className="bc-r-lbl">personas topadas por el {mes?.p?.configDesc?.tope?.pct ?? 20} %</span></div>
        </div>

        {/* LO QUE FALTA RESOLVER AQUÍ (11/11/2026): las autorizaciones, con «Adjuntar» sin salir. */}
        <PorResolver pantalla="catalogo" />
        {(tope.topadas.length > 0 || pendientes.length > 0) && (
          <div className="bc-alerta">
            <AlertTriangle size={16} />
            <span>
              {tope.topadas.length > 0 && <><b>{tope.topadas.length === 1 ? 'Una persona pasa' : `${num(tope.topadas.length)} personas pasan`} el tope del {mes.p.configDesc.tope.pct} % en {nombreMes(per).replace(' de ', ' ')}:</b> se descontó hasta el tope y quedan Bs {bs(tope.pendiente)} para el mes siguiente, en el orden de <Link to="/remuneracion/descuentos/configuracion">Descuentos › Configuración</Link>. </>}
              {pendientes.length > 0 && <><b>Faltan {num(faltanTotal)} {faltanTotal === 1 ? 'monto' : 'montos'}</b> por cargar en {pendientes.map(x => `«${x.d.nombre}»`).join(', ')}.</>}
            </span>
            {pendientes.length > 0 && <Link to={`/remuneracion/descuentos/carga?mes=${per}`}>Ir a la carga mensual →</Link>}
          </div>
        )}

        <div className="bc-barra">
          <div className="bc-filtros">
            {[['activos', 'Activos', activos.length], ['variables', 'Variables', variables.length], ['pendientes', 'Con montos pendientes', pendientes.length], ['desactivados', 'Desactivados', resumen.length - activos.length]].map(([k, t, n]) => (
              <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
            ))}
            <FiltroCategorias cats={cats} valor={catFiltro} onCambio={setCatFiltro} />
          </div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar descuento" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>

        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr>
              <th>Descuento</th><th>Categoría</th><th>Cálculo</th><th>Vigencia</th><th className="n">Personas</th>
              <th className="n">{mesCorto(per)}</th><th><span className="bc-sr">Abrir</span></th>
            </tr></thead>
            <tbody>
              {grupos.map(g => {
                const extra = g.id === 'corren' ? [
                  filaInd && <tr key="ind" className="bc-fila dc-fila-deuda" onClick={() => navigate('/remuneracion/descuentos/individuales')} tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate('/remuneracion/descuentos/individuales')}>
                    <td><span className="bc-nom"><b>Descuentos a una persona</b><InfoBono titulo="Descuentos a una persona" texto="Lo único de alguien (multas, daños), juntos en una fila para que no llenen el catálogo." /></span></td>
                    <td><span className="dc-cat"><i style={{ background: '#F97316' }} />Varias</span></td><td><span className="bc-tipo dc-cuo">Uno por persona</span></td><td><span className="bc-vig">Cada uno el suyo</span></td>
                    <td className="n"><span className="bc-pers">{num(indActivos.length)}</span></td><td className="n"><b>{bs(delMes.get('individuales')?.programado || 0)}</b></td><td className="bc-ir"><ChevronRight size={16} /></td></tr>,
                  filaPrest && <tr key="prest" className="bc-fila dc-fila-deuda" onClick={() => navigate('/remuneracion/descuentos/prestamos')} tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate('/remuneracion/descuentos/prestamos')}>
                    <td><span className="bc-nom"><b>Préstamos de la empresa</b></span></td>
                    <td><CatTxt cat={cat('prestamos')} /></td><td><span className="bc-tipo dc-cuo">Cuotas</span></td><td><span className="bc-vig">Hasta cancelar</span></td>
                    <td className="n"><span className="bc-pers" title={`${prestActivos.length} préstamos activos`}>{num(prestActivos.length)}</span></td><td className="n"><b>{bs(delMes.get('prestamos')?.programado || 0)}</b></td><td className="bc-ir"><ChevronRight size={16} /></td></tr>,
                ].filter(Boolean) : []
                if (!g.filas.length && !extra.length) return null
                const todos = verTodos[g.id]
                const filas = todos ? g.filas : g.filas.slice(0, POR_GRUPO)
                return [
                  <tr key={`${g.id}-cab`} className="bc-grupo"><td colSpan={7}>{g.titulo} <span>{g.filas.length + extra.length}</span></td></tr>,
                  ...extra,
                  ...filas.map(x => <FilaDescuento key={x.d.id} x={x} per={per} cat={cat(x.d.categoria)} onAbrir={() => navigate(`/remuneracion/descuentos/catalogo/${x.d.id}`)} />),
                  g.filas.length > POR_GRUPO && (
                    <tr key={`${g.id}-mas`} className="bc-mas"><td colSpan={7}><button type="button" className="bc-link" onClick={() => setVerTodos(v => ({ ...v, [g.id]: !todos }))}>{todos ? 'Ver menos' : `Ver ${g.filas.length - POR_GRUPO} más`}</button></td></tr>
                  ),
                ]
              })}
              {!visibles.length && !filaPrest && !filaInd && <tr><td colSpan={7} className="bc-vacio">Ningún descuento con este filtro.</td></tr>}
            </tbody>
            {filtro !== 'desactivados' && totalVisible > 0 && (
              <tfoot><tr><td colSpan={5}>Total de {nombreMes(per).replace(' de ', ' ')} <small className="bc-tenue">lo programado; lo que pasa el tope queda para el mes siguiente</small></td><td className="n">Bs {bs(totalVisible)}</td><td /></tr></tfoot>
            )}
          </table>
        </div>
        <p className="bc-nota">Montos en bolivianos. Al pasar el mouse sobre «Personas» se ve a quién le toca. Los préstamos y los descuentos a una persona se manejan en su propia pantalla. Los anticipos no están acá: tienen su pantalla y no cuentan para el tope. Un descuento no se borra: se desactiva.</p>
      </>)}
      {ventana && <VentanaDescuentoPersona onCerrar={() => setVentana(false)} onGuardado={() => navigate('/remuneracion/descuentos/individuales')} />}
      {aviso}
    </div>
  )
}

function FilaDescuento({ x, per, cat, onAbrir }) {
  const { d, gente, corre, total, regla } = x
  // Cuántas autorizaciones faltan en este descuento este mes (las de «Por resolver»).
  const pend = usePendientesDescuentos()
  const sinAut = corre && d.pideRespaldo ? (pend?.porPantalla?.catalogo || []).filter(it => it.descuentoId === d.id).length : 0
  const av = avanceVigencia(d.vigencia, per)
  const apagada = !corre || d.estado !== 'activo'
  return (
    <tr className={`bc-fila${apagada ? ' apagada' : ''}`} onClick={onAbrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onAbrir()}>
      <td><span className="bc-nom"><b>{d.nombre}</b><InfoBono titulo={d.nombre} texto={d.descripcion} /></span></td>
      <td><CatTxt cat={cat} /></td>
      <td>
        <span className={`bc-tipo ${d.calculo}`}>{CALCULOS_DESCUENTO[d.calculo].corto}</span>
        {d.calculo === 'fijo' && <span className="bc-valor">{num(Number(d.monto))}</span>}
      </td>
      <td>
        <span className="bc-vig" title={av ? `Mes ${av.va} de ${av.total}` : undefined}>{textoVigencia(d.vigencia)}</span>
        {av && <Barrita pct={av.va / av.total * 100} ancho={110} />}
      </td>
      <td className="n"><span className="bc-pers" title={regla}>{num(gente.length)}</span>{sinAut > 0 && <span className="pr-fila-falta">{num(sinAut)} sin autorización</span>}</td>
      <td className="n">{apagada ? '—' : <b>{bs(total)}</b>}{!apagada && x.faltan > 0 && <span className="bc-mini-av" title={`Faltan ${x.faltan} montos`}><Barrita pct={(gente.length - x.faltan) / Math.max(1, gente.length) * 100} tono="ambar" ancho={56} />{gente.length - x.faltan}/{gente.length}</span>}</td>
      <td className="bc-ir"><ChevronRight size={16} /></td>
    </tr>
  )
}

/* «Nuevo descuento»: para un grupo (el editor) o a una persona (la ventana corta). */
function MenuNuevo({ abierto, setAbierto, onGrupo, onPersona }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [abierto, setAbierto])
  return (
    <div className="dc-menu" ref={ref}>
      <button className="pl-btn-save" aria-haspopup="true" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}><Plus size={14} /> Nuevo descuento ▾</button>
      {abierto && (
        <div className="dc-menu-pop">
          <button type="button" className="dc-menu-op" onClick={onGrupo}><span className="dc-menu-ico"><Building2 size={15} /></span><span><b>Para un grupo</b><small>Según Organización, toda la empresa o una lista con nombre. Se configura una vez y corre cada mes.</small></span></button>
          <button type="button" className="dc-menu-op" onClick={onPersona}><span className="dc-menu-ico"><User size={15} /></span><span><b>A una persona</b><small>Algo único de alguien: una multa, un daño. Un formulario corto, en un mes o en cuotas.</small></span></button>
          <div className="dc-menu-pie">¿Se repite con otras personas, como las pérdidas de ítems? Va en <Link to="/remuneracion/descuentos/carga">Carga mensual</Link>, con una línea.</div>
        </div>
      )}
    </div>
  )
}

/* El filtro de categoría: con buscador y varias a la vez (v6 del HTML). */
function FiltroCategorias({ cats, valor, onCambio }) {
  const [abierto, setAbierto] = useState(false)
  const [busca, setBusca] = useState('')
  const [marcadas, setMarcadas] = useState(valor)
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [abierto])
  const abrir = () => { setMarcadas(valor); setBusca(''); setAbierto(a => !a) }
  const lista = cats.filter(c => !busca || sinTildes(c.nombre).includes(sinTildes(busca)))
  return (
    <div className="dc-menu" ref={ref}>
      <button type="button" className={`bc-fil${valor.length ? ' on' : ''}`} onClick={abrir}>{valor.length ? `Categoría · ${valor.length}` : 'Categoría'} ▾</button>
      {abierto && (
        <div className="dc-menu-pop dc-fcat">
          <label className="bc-buscar"><Search size={14} /><input autoFocus placeholder={`Buscar entre ${cats.length} categorías`} value={busca} onChange={e => setBusca(e.target.value)} /></label>
          <div className="dc-fcat-lista">
            {lista.map(c => (
              <label key={c.id}><input type="checkbox" checked={marcadas.includes(c.id)} onChange={e => setMarcadas(m => (e.target.checked ? [...m, c.id] : m.filter(x => x !== c.id)))} /><i style={{ background: colorCat(c.id) }} />{c.nombre}</label>
            ))}
          </div>
          <div className="dc-fcat-pie"><button type="button" className="bc-link-x" onClick={() => setMarcadas([])}>Limpiar</button><button type="button" className="pl-btn-save" onClick={() => { onCambio(marcadas); setAbierto(false) }}>Aplicar</button></div>
        </div>
      )}
    </div>
  )
}

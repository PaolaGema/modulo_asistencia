import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Building2, ChevronDown, ChevronRight, Plus, Search, User } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { vigenteEn, personasDelBono, mesDeReferencia, cumplenLaRegla } from '../../data/remuneracion/bonosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useDescuentosEmpresa, useIndividuales, usePeriodos, usePrestamos } from './useRemuneracion'
import { InfoBono, bs, num, mayuscula, sinTildes, textoRegla, textoVigencia, avanceVigencia, usePersonasConUbicacion } from './bonosComunes'
import { CatTxt, VentanaDescuentoPersona, colorCat, resumenDelTope, useCategorias, useMesCalculado } from './descuentosComunes'
import { PorResolver, usePendientesDescuentos } from './PorResolver'
import { useDeshacerAlVolver } from './confirmar'
import { Filtro, TablaPaginada } from '../asistenciaPro/comunes'
import AyudaCampo from '../../components/personas/AyudaCampo'
import { BuscadorCatalogo, CifrasCatalogo, FaltanMontos } from './catalogoComun'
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
  const [filtro, setFiltro] = useState('') // '' = activos
  const [tipo, setTipo] = useState('')
  const [busca, setBusca] = useState('')
  const [catFiltro, setCatFiltro] = useState([])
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

  const base = filtro === 'pendientes' ? pendientes : filtro === 'desactivados' ? resumen.filter(x => x.d.estado !== 'activo') : activos
  const visibles = base
    .filter(x => !busca || sinTildes(x.d.nombre).includes(sinTildes(busca)) || sinTildes(x.d.descripcion).includes(sinTildes(busca)))
    .filter(x => !tipo || x.d.calculo === tipo)
    .filter(x => !catFiltro.length || catFiltro.includes(x.d.categoria))
    .sort((a, c) => (a.corre === c.corre ? 0 : a.corre ? -1 : 1) || a.d.nombre.localeCompare(c.d.nombre))
  const conDeudas = !filtro && !tipo && !busca
  const filaPrest = conDeudas && prestActivos.length > 0 && (!catFiltro.length || catFiltro.includes('prestamos'))
  const filaInd = conDeudas && indActivos.length > 0 && !catFiltro.length
  // Los que son de una persona cada uno, primero y en una fila cada grupo.
  const lista = [filaInd && 'ind', filaPrest && 'prest', ...visibles].filter(Boolean)
  const totalVisible = visibles.filter(x => x.corre && x.d.estado === 'activo').reduce((a, x) => a + x.total, 0)
    + (filaPrest ? delMes.get('prestamos')?.programado || 0 : 0) + (filaInd ? delMes.get('individuales')?.programado || 0 : 0)
  const mesTxt = nombreMes(per).replace(' de ', ' ')
  const vacio = !descuentos.length && !prestamos.length && !individuales.length

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Catálogo de descuentos</h1>
          <p className="pl-subtitle">Los descuentos que hace la empresa. Se configuran una vez y salen solos en cada planilla. Los de ley van en Parámetros.</p>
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
        <CifrasCatalogo principal={[bs(totalMes), `Se descuenta · ${mesTxt}`]}
          otros={[[`${num(conDescuento)} de ${num(items.length)}`, 'Personas con descuento'], [num(tope.topadas.length), `${tope.topadas.length === 1 ? 'Persona que pasa' : 'Personas que pasan'} el tope del ${mes?.p?.configDesc?.tope?.pct ?? 20} %`]]} />

        {/* LO QUE FALTA RESOLVER AQUÍ (11/11/2026): las autorizaciones, con «Adjuntar» sin salir. */}
        <PorResolver pantalla="catalogo" />
        {tope.topadas.length > 0 && (
          <div className="bc-alerta">
            <AlertTriangle size={16} />
            <span><b>{tope.topadas.length === 1 ? 'Una persona pasa' : `${num(tope.topadas.length)} personas pasan`} el tope del {mes.p.configDesc.tope.pct} % en {mesTxt}:</b> se descontó hasta el tope y quedan Bs {bs(tope.pendiente)} para el mes siguiente, en el orden de <Link to="/remuneracion/descuentos/configuracion">Configuración › Descuentos</Link>.</span>
          </div>
        )}

        <section className="at-q-card ap-lista ct-lista">
        <div className="ap-barra ct-barra">
          <BuscadorCatalogo valor={busca} onCambio={setBusca} ph="Buscar descuento" />
          <Filtro valor={filtro} onCambio={setFiltro} aria="Estado" ancho={200} opciones={[
            { valor: '', etiqueta: 'Activos' }, { valor: 'pendientes', etiqueta: 'Con montos pendientes' }, { valor: 'desactivados', etiqueta: 'Desactivados' }]} />
          <Filtro valor={tipo} onCambio={setTipo} aria="Tipo de cálculo" ancho={170} opciones={[
            { valor: '', etiqueta: 'Todos los tipos' }, { valor: 'fijo', etiqueta: 'Monto fijo' }, { valor: 'mes', etiqueta: 'Variable' }]} />
          <FiltroCategorias cats={cats} valor={catFiltro} onCambio={setCatFiltro} />
        </div>

        <TablaPaginada lista={lista} clave={[filtro, tipo, catFiltro.join(), busca].join('|')} nombre="descuentos" nombreUno="descuento"
          vacio={<div className="bc-tabla-x ct-vacio">Ningún descuento con este filtro.</div>}>
          {filas => (
            <div className="bc-tabla-x">
              <table className="bc-tb ct-tb">
                <thead><tr>
                  <th>Descuento</th><th>Categoría</th><th>Cuánto se descuenta</th><th>Vigencia</th><th className="n">Personas</th>
                  <th className="n">{mayuscula(mesTxt)} <AyudaCampo ancho={300}>Lo programado, en bolivianos: lo que pasa el tope queda para el mes siguiente. Los préstamos y los descuentos a una persona se manejan en su propia pantalla. Los anticipos no están acá: tienen su pantalla y no cuentan para el tope. Un descuento no se borra: se desactiva.</AyudaCampo></th>
                  <th><span className="bc-sr">Abrir</span></th>
                </tr></thead>
                <tbody>{filas.map(x => x === 'ind'
                  ? <FilaAparte key="ind" nombre="Descuentos a una persona" info="Lo único de alguien (multas, daños), juntos en una fila para que no llenen el catálogo."
                      categoria={<span className="dc-cat"><i style={{ background: '#F97316' }} />Varias</span>} cuanto="Uno por persona" vigencia="Cada uno el suyo"
                      n={indActivos.length} total={delMes.get('individuales')?.programado || 0} onAbrir={() => navigate('/remuneracion/descuentos/individuales')} />
                  : x === 'prest'
                    ? <FilaAparte key="prest" nombre="Préstamos de la empresa" categoria={<CatTxt cat={cat('prestamos')} />} cuanto="Cuotas" vigencia="Hasta cancelar"
                        n={prestActivos.length} titulo={`${prestActivos.length} préstamos activos`} total={delMes.get('prestamos')?.programado || 0} onAbrir={() => navigate('/remuneracion/descuentos/prestamos')} />
                    : <FilaDescuento key={x.d.id} x={x} per={per} cat={cat(x.d.categoria)} onAbrir={() => navigate(`/remuneracion/descuentos/catalogo/${x.d.id}`)} />)}</tbody>
                {filtro !== 'desactivados' && totalVisible > 0 && (
                  <tfoot><tr><td colSpan={5}>Total</td><td className="n">{bs(totalVisible)}</td><td /></tr></tfoot>
                )}
              </table>
            </div>
          )}
        </TablaPaginada>
        </section>
      </>)}
      {ventana && <VentanaDescuentoPersona onCerrar={() => setVentana(false)} onGuardado={() => navigate('/remuneracion/descuentos/individuales')} />}
      {aviso}
    </div>
  )
}

/* Los préstamos y los descuentos a una persona: una fila que lleva a su pantalla. */
function FilaAparte({ nombre, info, categoria, cuanto, vigencia, n, titulo, total, onAbrir }) {
  return (
    <tr className="bc-fila" onClick={onAbrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onAbrir()}>
      <td><span className="bc-nom"><b>{nombre}</b><InfoBono titulo={nombre} texto={info} /></span></td>
      <td>{categoria}</td><td>{cuanto}</td><td>{vigencia}</td>
      <td className="n"><span className={titulo ? 'ct-pers' : undefined} title={titulo}>{num(n)}</span></td>
      <td className="n">{bs(total)}</td>
      <td className="bc-ir"><ChevronRight size={16} /></td>
    </tr>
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
      <td>{d.calculo === 'fijo' ? `Bs ${num(Number(d.monto))} por persona` : 'Se carga cada mes'}</td>
      <td><span title={av ? `Mes ${av.va} de ${av.total}` : undefined}>{mayuscula(textoVigencia(d.vigencia))}</span></td>
      <td className="n"><span className="ct-pers" title={regla}>{num(gente.length)}</span>{sinAut > 0 && <span className="pr-fila-falta">{num(sinAut)} sin autorización</span>}</td>
      <td className="n">
        {d.estado !== 'activo' ? '—' : !corre ? 'No corre' : bs(total)}
        {!apagada && <FaltanMontos n={x.faltan} de={gente.length} a={`/remuneracion/descuentos/carga/${d.id}?mes=${per}`} />}
      </td>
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
      <button type="button" className={`ct-cat${valor.length ? ' on' : ''}`} aria-haspopup="true" aria-expanded={abierto} onClick={abrir}>{valor.length ? `Categoría · ${valor.length}` : 'Todas las categorías'} <ChevronDown size={14} /></button>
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

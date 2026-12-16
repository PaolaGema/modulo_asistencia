import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ChevronRight, Plus, Search } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import {
  CALCULOS, MES_VACIO, vigenteEn, personasDelBono, montoDelBono, costoParaLaEmpresa, mesDeReferencia,
  repartoDeCarga, estadoMonto, cumplenLaRegla,
} from '../../data/remuneracion/bonosEmpresa'
import { datosDeFicha, parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { NIVELES_FILTRO } from '../../data/remuneracion/ubicacion'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useBonosEmpresa, useMontosBonos, useParametrosGuardados, usePeriodos } from './useRemuneracion'
import { Barrita, InfoBono, bs, num, mesCorto, sinTildes, textoRegla, textoVigencia, avanceVigencia, usePersonasConUbicacion } from './bonosComunes'
import { useDeshacerAlVolver } from './confirmar'
import './remuneracion.css'

/* BONOS › CATÁLOGO DE BONOS (20/10/2026; antes «Bonos de la empresa»).

   Los bonos que paga la empresa: qué son, a quién le tocan y cuánto duran. Se configuran una vez
   y salen solos en cada planilla. Crear o editar un bono es OTRA pantalla (`EditorBono`): pedido
   de Israel, v2 del HTML «Bonos · Ejemplo de mejora».

   PENSADA PARA EMPRESAS DE 100 A 2.500 PERSONAS (v3 a v5 del HTML):
     · Una fila por bono, un dato por columna, sin rayas verticales. «Personas» es solo el número:
       la regla se lee al pasar el mouse. La descripción, en el ícono ⓘ.
     · Agrupados: corren este mes / no corren. Con muchos bonos, cada grupo muestra los primeros
       y «Ver N más».
     · Lo que falta cargar de los bonos variables se avisa arriba, sumado.
     · Cada bono dice lo que le cuesta a la empresa: el monto más la Caja de Salud y el aporte
       patronal a la Gestora (lo único de los «opcionales» que Israel eligió sumar).

   NO SE BORRAN: se desactivan, desde el bono. Un bono que ya se pagó tiene que poder verse en las
   planillas aprobadas, y esas guardan su nombre y su monto en la fila congelada. */

const POR_GRUPO = 8
const tasasDe = p => ({ pctCaja: p.pctCaja, pctPatronal: (p.componentesPatronal || []).reduce((a, c) => a + c.pct, 0) })

/* Lo de un bono en un mes: su gente, lo que suma y, si es variable, cuánto falta cargar. */
export function resumenDelBono(b, { items, porId, organigrama }, per, p, montosMes) {
  const gente = personasDelBono(b, items, porId)
  const corre = vigenteEn(b, per)
  const mes = montosMes?.[b.id] || MES_VACIO
  let total = 0, cuentan = 0, conGestora = 0
  if (corre && b.calculo === 'mes') {
    const reparto = repartoDeCarga(b, gente, organigrama)
    for (const it of gente) {
      const e = estadoMonto(b, it.persona.id, mes, reparto.get(it.persona.id)?.resp)
      if (e.cuenta) { cuentan++; const m = Number(mes.montos[it.persona.id]) || 0; total += m; if (datosDeFicha(it.persona).aportaGestora) conGestora += m }
    }
  } else if (corre) {
    for (const it of gente) {
      const d = datosDeFicha(it.persona)
      const m = montoDelBono(b, { personaId: it.persona.id, haber: d.haber || 0, dias: p.diasMes, diasMes: p.diasMes }, mes).monto
      total += m
      if (d.aportaGestora) conGestora += m
    }
  }
  return { b, gente, corre, total, conGestora, cuentan, faltan: corre && b.calculo === 'mes' ? gente.length - cuentan : 0 }
}

export default function CatalogoBonos() {
  const navigate = useNavigate()
  const [bonos, setBonos] = useBonosEmpresa()
  // Al volver de guardar, desactivar o activar un bono: qué se hizo y «Deshacer» (11/11/2026).
  const aviso = useDeshacerAlVolver('deshacerBono', setBonos)
  const [montos] = useMontosBonos()
  const [periodos] = usePeriodos()
  const guardados = useParametrosGuardados()
  const ctx = usePersonasConUbicacion()
  const { items, nodos } = ctx
  const [filtro, setFiltro] = useState('activos')
  const [busca, setBusca] = useState('')
  const [sucursal, setSucursal] = useState('')
  const [orden, setOrden] = useState({ col: 'nombre', asc: true })
  const [verTodos, setVerTodos] = useState({})

  const per = mesDeReferencia(periodos)
  const p = useMemo(() => parametrosDelPeriodo(per, guardados), [per, guardados])
  const tasas = tasasDe(p)
  const ctxRegla = useMemo(() => ({ items, porId: ctx.porId, organigrama: ctx.organigrama, criterios: ctx.criterios }), [items, ctx.porId, ctx.organigrama, ctx.criterios])

  const resumen = useMemo(() => bonos.map(b => {
    const r = resumenDelBono(b, ctx, per, p, montos[per])
    return { ...r, costo: costoParaLaEmpresa(r.total, tasas, r.conGestora), regla: textoRegla(b, ctxRegla), cumplen: cumplenLaRegla(b, items, ctx.porId).length }
  }), [bonos, ctx, per, p, montos, tasas, ctxRegla, items])
  const activos = resumen.filter(x => x.b.estado === 'activo')
  const variables = activos.filter(x => x.b.calculo === 'mes')
  const pendientes = variables.filter(x => x.faltan > 0)
  const conBono = new Set(activos.filter(x => x.corre).flatMap(x => x.gente.map(it => it.persona.id))).size
  const costoMes = activos.filter(x => x.corre).reduce((a, x) => a + x.costo.total, 0)
  const faltanTotal = pendientes.reduce((a, x) => a + x.faltan, 0)

  const base = { activos, variables: variables, pendientes, desactivados: resumen.filter(x => x.b.estado !== 'activo') }[filtro]
  const visibles = base
    .filter(x => !busca || sinTildes(x.b.nombre).includes(sinTildes(busca)) || sinTildes(x.b.descripcion).includes(sinTildes(busca)))
    .filter(x => !sucursal || x.gente.some(it => it.ub?.sucursal === sucursal))
    .sort((a, c) => {
      const v = orden.col === 'mes' ? a.total - c.total : a.b.nombre.localeCompare(c.b.nombre)
      return orden.asc ? v : -v
    })
  const grupos = filtro === 'desactivados'
    ? [{ id: 'des', titulo: 'Desactivados', filas: visibles }]
    : [{ id: 'corren', titulo: `Corren en ${nombreMes(per).replace(' de ', ' ')}`, filas: visibles.filter(x => x.corre) },
      { id: 'no', titulo: `No corren en ${nombreMes(per).replace(' de ', ' ')}`, filas: visibles.filter(x => !x.corre) }]
  const totalMes = visibles.filter(x => x.corre && x.b.estado === 'activo').reduce((a, x) => a + x.total, 0)
  const totalCosto = visibles.filter(x => x.corre && x.b.estado === 'activo').reduce((a, x) => a + x.costo.total, 0)
  const sucursales = NIVELES_FILTRO.find(n => n.key === 'sucursal')
  const ordenar = col => setOrden(o => ({ col, asc: o.col === col ? !o.asc : col === 'nombre' }))
  const flecha = col => (orden.col === col ? (orden.asc ? '↑' : '↓') : '↕')

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Catálogo de bonos</h1>
          <p className="pl-subtitle">Los bonos que paga la empresa: qué son, a quién le tocan y cuánto duran. Se configuran una vez y salen solos en cada planilla. Los de ley están en <Link to="/remuneracion/parametros/bonos">Parámetros › Bonos de ley</Link>.</p>
        </div>
        <button className="pl-btn-save" onClick={() => navigate('/remuneracion/bonos/catalogo/nuevo')}><Plus size={14} /> Nuevo bono</button>
      </div>

      {!bonos.length ? (
        <div className="sec-card">
          <EmptyState icon={Plus} title="Todavía no hay bonos en el catálogo"
            description="Cree el primero —un monto fijo, un porcentaje del haber básico o uno variable que se carga cada mes— o cargue los de ejemplo desde «Datos de la demo» › «Bonos de la empresa de ejemplo»."
            actionLabel="Nuevo bono" onAction={() => navigate('/remuneracion/bonos/catalogo/nuevo')} />
        </div>
      ) : (<>
        <div className="bc-resumen">
          <div><span className="bc-r-num">{activos.length}</span><span className="bc-r-lbl">bonos activos</span></div>
          <div><span className="bc-r-num">{num(conBono)} <small>de {num(items.length)}</small></span><span className="bc-r-lbl">personas con bono en {nombreMes(per).replace(' de ', ' ')}</span></div>
          <div><span className="bc-r-num">Bs {bs(costoMes)}</span><span className="bc-r-lbl">le cuestan a la empresa en {nombreMes(per).replace(' de ', ' ')}</span></div>
        </div>

        {pendientes.length > 0 && (
          <div className="bc-alerta">
            <AlertTriangle size={16} />
            <span><b>Faltan {num(faltanTotal)} {faltanTotal === 1 ? 'monto' : 'montos'} por cargar en {pendientes.length === 1 ? 'un bono variable' : `${pendientes.length} bonos variables`}:</b> {pendientes.map(x => `${x.b.nombre} (${num(x.faltan)})`).join(', ')}. Hasta que se carguen, van en 0.</span>
            <Link to={`/remuneracion/bonos/carga?mes=${per}`}>Ir a la carga mensual →</Link>
          </div>
        )}

        <div className="bc-barra">
          <div className="bc-filtros">
            {[['activos', 'Activos', activos.length], ['variables', 'Variables', variables.length], ['pendientes', 'Con montos pendientes', pendientes.length], ['desactivados', 'Desactivados', resumen.length - activos.length]].map(([k, t, n]) => (
              <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
            ))}
            <select className={`bc-fil-sel${sucursal ? ' on' : ''}`} value={sucursal} onChange={e => setSucursal(e.target.value)} aria-label="Filtrar por sucursal">
              <option value="">{sucursales?.todas || 'Todas las sucursales'}</option>
              {(nodos || []).filter(n => n.tipo === 'sucursal').map(n => <option key={n.id} value={n.id}>{n.nombre}</option>)}
            </select>
          </div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar bono" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>

        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr>
              <th><button type="button" className="bc-ord" onClick={() => ordenar('nombre')}>Bono <span>{flecha('nombre')}</span></button></th>
              <th>Cálculo</th><th>Vigencia</th><th className="n">Personas</th>
              <th className="n"><button type="button" className="bc-ord" onClick={() => ordenar('mes')}>{mesCorto(per)} <span>{flecha('mes')}</span></button></th>
              <th className="n">Costo</th><th><span className="bc-sr">Abrir</span></th>
            </tr></thead>
            <tbody>
              {grupos.map(g => {
                if (!g.filas.length) return null
                const todos = verTodos[g.id]
                const filas = todos ? g.filas : g.filas.slice(0, POR_GRUPO)
                return [
                  <tr key={`${g.id}-cab`} className="bc-grupo"><td colSpan={7}>{g.titulo} <span>{g.filas.length}</span></td></tr>,
                  ...filas.map(x => <FilaBono key={x.b.id} x={x} per={per} onAbrir={() => navigate(`/remuneracion/bonos/catalogo/${x.b.id}`)} />),
                  g.filas.length > POR_GRUPO && (
                    <tr key={`${g.id}-mas`} className="bc-mas"><td colSpan={7}><button type="button" className="bc-link" onClick={() => setVerTodos(v => ({ ...v, [g.id]: !todos }))}>{todos ? 'Ver menos' : `Ver ${g.filas.length - POR_GRUPO} más`}</button></td></tr>
                  ),
                ]
              })}
              {!visibles.length && <tr><td colSpan={7} className="bc-vacio">Ningún bono con este filtro.</td></tr>}
            </tbody>
            {filtro !== 'desactivados' && visibles.some(x => x.corre) && (
              <tfoot><tr><td colSpan={4}>Total de {nombreMes(per).replace(' de ', ' ')}</td><td className="n">Bs {bs(totalMes)}</td><td className="n">Bs {bs(totalCosto)}</td><td /></tr></tfoot>
            )}
          </table>
        </div>
        <p className="bc-nota">Montos en bolivianos, de un mes completo; en la planilla, los fijos y los de porcentaje se prorratean a quien tiene menos días pagados. Pasá el mouse sobre «Personas» para ver a quién le toca. El costo suma Caja de Salud ({String(tasas.pctCaja).replace('.', ',')} %) y aporte patronal ({String(Math.round(tasas.pctPatronal * 100) / 100).replace('.', ',')} %). Un bono no se borra: se desactiva.</p>
      </>)}
      {aviso}
    </div>
  )
}

function FilaBono({ x, per, onAbrir }) {
  const { b, gente, corre, total, costo, cuentan, regla } = x
  const av = avanceVigencia(b.vigencia, per)
  const apagada = !corre || b.estado !== 'activo'
  return (
    <tr className={`bc-fila${apagada ? ' apagada' : ''}`} onClick={onAbrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onAbrir()}>
      <td><span className="bc-nom"><b>{b.nombre}</b><InfoBono titulo={b.nombre} texto={b.descripcion} /></span></td>
      <td>
        <span className={`bc-tipo ${b.calculo}`}>{CALCULOS[b.calculo].corto}</span>
        {b.calculo === 'fijo' && <span className="bc-valor">{num(Number(b.monto))}</span>}
        {b.calculo === 'pct' && <span className="bc-valor">{String(b.pct).replace('.', ',')} %</span>}
      </td>
      <td>
        <span className="bc-vig" title={av ? `Mes ${av.va} de ${av.total}` : undefined}>{textoVigencia(b.vigencia)}</span>
        {av && <Barrita pct={av.va / av.total * 100} ancho={110} />}
      </td>
      <td className="n"><span className="bc-pers" title={regla}>{num(gente.length)}</span></td>
      <td className="n">
        {apagada ? '—' : b.calculo === 'mes'
          ? <><b>{bs(total)}</b><span className="bc-mini-av" title={`${cuentan} de ${gente.length} aceptados`}><Barrita pct={gente.length ? cuentan / gente.length * 100 : 0} tono={cuentan < gente.length ? 'ambar' : 'ok'} ancho={56} />{cuentan}/{gente.length}</span></>
          : <b>{bs(total)}</b>}
      </td>
      <td className="n bc-tenue">{apagada || !total ? '—' : bs(costo.total)}</td>
      <td className="bc-ir"><ChevronRight size={16} /></td>
    </tr>
  )
}

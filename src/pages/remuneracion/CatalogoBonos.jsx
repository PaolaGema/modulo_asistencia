import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Plus } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import {
  MES_VACIO, vigenteEn, personasDelBono, montoDelBono, costoParaLaEmpresa, mesDeReferencia,
  repartoDeCarga, estadoMonto, cumplenLaRegla,
} from '../../data/remuneracion/bonosEmpresa'
import { datosDeFicha, parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { NIVELES_FILTRO } from '../../data/remuneracion/ubicacion'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useBonosEmpresa, useMontosBonos, useParametrosGuardados, usePeriodos } from './useRemuneracion'
import { InfoBono, bs, num, mayuscula, sinTildes, textoRegla, textoVigencia, avanceVigencia, usePersonasConUbicacion } from './bonosComunes'
import { useDeshacerAlVolver } from './confirmar'
import { Filtro, TablaPaginada } from '../asistenciaPro/comunes'
import AyudaCampo from '../../components/personas/AyudaCampo'
import { BuscadorCatalogo, CifrasCatalogo, FaltanMontos } from './catalogoComun'
import './remuneracion.css'

/* BONOS › CATÁLOGO DE BONOS (20/10/2026; antes «Bonos de la empresa»).

   Los bonos que paga la empresa: qué son, a quién le tocan y cuánto duran. Se configuran una vez
   y salen solos en cada planilla. Crear o editar un bono es OTRA pantalla (`EditorBono`): pedido
   de Israel, v2 del HTML «Bonos · Ejemplo de mejora».

   PENSADA PARA EMPRESAS DE 100 A 2.500 PERSONAS (v3 a v5 del HTML):
     · Una fila por bono, un dato por columna, sin rayas verticales. «Personas» es solo el número:
       la regla se lee al pasar el mouse. La descripción, en el ícono ⓘ.
     · Primero los que corren este mes; los que no, al final, en gris y con «No corre».
     · De a 10 por página, como las tablas de Asistencia Pro (24/12/2026).
     · Lo que falta cargar de un bono variable se dice en su fila.
     · Cada bono dice lo que le cuesta a la empresa: el monto más la Caja de Salud y el aporte
       patronal a la Gestora (lo único de los «opcionales» que Israel eligió sumar).

   NO SE BORRAN: se desactivan, desde el bono. Un bono que ya se pagó tiene que poder verse en las
   planillas aprobadas, y esas guardan su nombre y su monto en la fila congelada. */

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
  const [filtro, setFiltro] = useState('') // '' = activos
  const [tipo, setTipo] = useState('')
  const [busca, setBusca] = useState('')
  const [sucursal, setSucursal] = useState('')
  const [orden, setOrden] = useState({ col: 'nombre', asc: true })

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

  const base = filtro === 'pendientes' ? pendientes : filtro === 'desactivados' ? resumen.filter(x => x.b.estado !== 'activo') : activos
  const visibles = base
    .filter(x => !busca || sinTildes(x.b.nombre).includes(sinTildes(busca)) || sinTildes(x.b.descripcion).includes(sinTildes(busca)))
    .filter(x => !tipo || x.b.calculo === tipo)
    .filter(x => !sucursal || x.gente.some(it => it.ub?.sucursal === sucursal))
    .sort((a, c) => {
      if (a.corre !== c.corre) return a.corre ? -1 : 1
      const v = orden.col === 'mes' ? a.total - c.total : a.b.nombre.localeCompare(c.b.nombre)
      return orden.asc ? v : -v
    })
  const totalMes = visibles.filter(x => x.corre && x.b.estado === 'activo').reduce((a, x) => a + x.total, 0)
  const totalCosto = visibles.filter(x => x.corre && x.b.estado === 'activo').reduce((a, x) => a + x.costo.total, 0)
  const sucursales = NIVELES_FILTRO.find(n => n.key === 'sucursal')
  const ordenar = col => setOrden(o => ({ col, asc: o.col === col ? !o.asc : col === 'nombre' }))
  const flecha = col => (orden.col === col ? (orden.asc ? '↑' : '↓') : '')
  const mesTxt = nombreMes(per).replace(' de ', ' ')
  const pctTxt = v => String(Math.round(v * 100) / 100).replace('.', ',')

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Catálogo de bonos</h1>
          <p className="pl-subtitle">Los bonos que paga la empresa. Se configuran una vez y salen solos en cada planilla. Los de ley van en Parámetros.</p>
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
        <CifrasCatalogo principal={[bs(costoMes), `Costo para la empresa · ${mesTxt}`]}
          otros={[[`${num(conBono)} de ${num(items.length)}`, 'Personas con bono']]} />

        <section className="at-q-card ap-lista ct-lista">
        <div className="ap-barra ct-barra">
          <BuscadorCatalogo valor={busca} onCambio={setBusca} ph="Buscar bono" />
          <Filtro valor={filtro} onCambio={setFiltro} aria="Estado" ancho={200} opciones={[
            { valor: '', etiqueta: 'Activos' }, { valor: 'pendientes', etiqueta: 'Con montos pendientes' }, { valor: 'desactivados', etiqueta: 'Desactivados' }]} />
          <Filtro valor={tipo} onCambio={setTipo} aria="Tipo de cálculo" ancho={170} opciones={[
            { valor: '', etiqueta: 'Todos los tipos' }, { valor: 'fijo', etiqueta: 'Monto fijo' }, { valor: 'pct', etiqueta: 'Porcentaje' }, { valor: 'mes', etiqueta: 'Variable' }]} />
          <Filtro valor={sucursal} onCambio={setSucursal} aria="Sucursal" ancho={210} opciones={[
            { valor: '', etiqueta: sucursales?.todas || 'Todas las sucursales' }, ...(nodos || []).filter(n => n.tipo === 'sucursal').map(n => ({ valor: n.id, etiqueta: n.nombre }))]} />
        </div>

        <TablaPaginada lista={visibles} clave={[filtro, tipo, sucursal, busca, orden.col, orden.asc].join('|')} nombre="bonos" nombreUno="bono"
          vacio={<div className="bc-tabla-x ct-vacio">Ningún bono con este filtro.</div>}>
          {filas => (
            <div className="bc-tabla-x">
              <table className="bc-tb ct-tb">
                <thead><tr>
                  <th><button type="button" className="bc-ord" onClick={() => ordenar('nombre')}>Bono <span>{flecha('nombre')}</span></button></th>
                  <th>Cuánto se paga</th><th>Vigencia</th><th className="n">Personas</th>
                  <th className="n"><button type="button" className="bc-ord" onClick={() => ordenar('mes')}>{mayuscula(mesTxt)} <span>{flecha('mes')}</span></button></th>
                  <th className="n">Costo empresa <AyudaCampo ancho={300}>El monto más la Caja de Salud ({pctTxt(tasas.pctCaja)} %) y el aporte patronal ({pctTxt(tasas.pctPatronal)} %). En bolivianos y de un mes completo: en la planilla, los fijos y los de porcentaje se prorratean a quien tiene menos días pagados. Un bono no se borra: se desactiva.</AyudaCampo></th>
                  <th><span className="bc-sr">Abrir</span></th>
                </tr></thead>
                <tbody>{filas.map(x => <FilaBono key={x.b.id} x={x} per={per} onAbrir={() => navigate(`/remuneracion/bonos/catalogo/${x.b.id}`)} />)}</tbody>
                {filtro !== 'desactivados' && visibles.some(x => x.corre) && (
                  <tfoot><tr><td colSpan={4}>Total</td><td className="n">{bs(totalMes)}</td><td className="n">{bs(totalCosto)}</td><td /></tr></tfoot>
                )}
              </table>
            </div>
          )}
        </TablaPaginada>
        </section>
      </>)}
      {aviso}
    </div>
  )
}

function FilaBono({ x, per, onAbrir }) {
  const { b, gente, corre, total, costo, faltan, regla } = x
  const av = avanceVigencia(b.vigencia, per)
  const apagada = !corre || b.estado !== 'activo'
  return (
    <tr className={`bc-fila${apagada ? ' apagada' : ''}`} onClick={onAbrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onAbrir()}>
      <td><span className="bc-nom"><b>{b.nombre}</b><InfoBono titulo={b.nombre} texto={b.descripcion} /></span></td>
      <td>{b.calculo === 'fijo' ? `Bs ${num(Number(b.monto))} por persona` : b.calculo === 'pct' ? `${String(b.pct).replace('.', ',')} % del haber básico` : 'Se carga cada mes'}</td>
      <td><span title={av ? `Mes ${av.va} de ${av.total}` : undefined}>{mayuscula(textoVigencia(b.vigencia))}</span></td>
      <td className="n"><span className="ct-pers" title={regla}>{num(gente.length)}</span></td>
      <td className="n">
        {b.estado !== 'activo' ? '—' : !corre ? 'No corre' : bs(total)}
        {!apagada && <FaltanMontos n={faltan} de={gente.length} a={`/remuneracion/bonos/carga/${b.id}?mes=${per}`} />}
      </td>
      <td className="n">{apagada || !total ? '—' : bs(costo.total)}</td>
      <td className="bc-ir"><ChevronRight size={16} /></td>
    </tr>
  )
}

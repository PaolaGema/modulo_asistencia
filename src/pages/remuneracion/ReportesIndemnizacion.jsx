import { Fragment, useMemo, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { EN_CURSO_Q, cumplenPronto, puedenPedir } from '../../data/remuneracion/quinquenios'
import { CONFIG_RETIROS_INICIAL, diasParaFiniquito, fechaTxt, tiempoTrabajado } from '../../data/remuneracion/retiros'
import { descargarXLSX, imprimirPDF } from '../../data/remuneracion/descargas'
import { diaLocal, nombreMesCorto } from '../../data/remuneracion/periodos'
import { useConfigRetiros, usePeriodos, useQuinquenios } from './useRemuneracion'
import { Persona } from './bonosComunes'
import { Carpeta } from '../asistenciaPro/comunes'
import './remuneracion.css'
import './finiquito.css'

/* INDEMNIZACIÓN Y RETIRO › REPORTES (08/12/2026, maqueta «Flujos mejorados»).

   Dos reportes para la gerencia y contabilidad:
     · LA PROVISIÓN DE INDEMNIZACIÓN a hoy, por sucursal: lo que costaría pagar la indemnización de
       cada persona si se fuera hoy. El promedio sale de las 3 últimas planillas aprobadas; quien no
       está en las 3 usa las que tenga, y sin ninguna, el haber básico del contrato; se marca. Cuenta desde el ingreso o desde el día
       siguiente al último quinquenio pagado (método A). No incluye desahucio, aguinaldo ni vacación:
       eso depende de cómo y cuándo se vaya.
     · LOS QUINQUENIOS de los próximos 12 meses: quién cumple 5 años y cuánto sería, para prever caja.
   Los dos se descargan en Excel y en PDF. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const r2 = n => Math.round(n * 100) / 100
const estadoQ = x => (x.pedido === 'adelanto' ? 'Pidió un adelanto' : x.pedido ? 'Ya lo pidió' : x.ya ? 'Ya puede pedirlo' : 'Cumple pronto')

export default function ReportesIndemnizacion() {
  const { colaboradores } = useOnboardingData()
  const [periodos] = usePeriodos()
  const [quinquenios] = useQuinquenios()
  const [cfgR] = useConfigRetiros()
  const [vista, setVista] = useState('provision')
  const [abierta, setAbierta] = useState(null)
  const hoy = diaLocal()
  const base = { ...CONFIG_RETIROS_INICIAL, ...(cfgR || {}) }.anio || 360
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  /* Error 3 (QA 09/12, aprobado 11/12): las 3 ÚLTIMAS PLANILLAS APROBADAS, sean del mes que sean, y no
     los 3 meses antes de hoy (si noviembre aún no se aprobó, todos caían al haber del contrato). Quien
     no está en las 3 usa las que tenga; si no está en ninguna, el haber del contrato. Ambos en ámbar. */
  const meses = useMemo(() => [...aprobadas.keys()].sort().slice(-3), [aprobadas])

  const filas = useMemo(() => colaboradores.filter(c => c.status === 'activo' && c.ficha?.['3.25']).map(c => {
    const vals = meses.map(per => (aprobadas.get(per) || []).find(x => x.persona?.id === c.id)?.totalGanado ?? null).filter(v => v != null)
    const completo = meses.length === 3 && vals.length === 3
    const promedio = vals.length ? r2(vals.reduce((a, b) => a + b, 0) / vals.length) : Number(c.ficha['3.65']) || 0
    const deMeses = vals.length
    const ultimo = (quinquenios || []).filter(q => q.personaId === c.id && q.estado === 'pagado' && q.hasta).sort((a, b) => a.hasta.localeCompare(b.hasta)).pop()
    const desde = ultimo ? new Date(Date.parse(ultimo.hasta + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10) : c.ficha['3.25']
    const t = tiempoTrabajado(desde, hoy)
    const monto = diasParaFiniquito(t, { ...CONFIG_RETIROS_INICIAL, ...(cfgR || {}) }) >= 90 ? r2(promedio * t.a + promedio / 12 * t.m + promedio / base * t.d) : 0
    return { c, sucursal: c.ficha['3.8'] || 'Sin sucursal', desde, t, promedio, completo, deMeses, monto, desdeQuinquenio: !!ultimo }
  }), [colaboradores, aprobadas, quinquenios, hoy, base, meses, cfgR])

  const porSucursal = useMemo(() => {
    const m = new Map()
    for (const f of filas) { const s = m.get(f.sucursal) || { sucursal: f.sucursal, filas: [], total: 0, sinPlanilla: 0 }; s.filas.push(f); s.total = r2(s.total + f.monto); if (!f.completo) s.sinPlanilla++; m.set(f.sucursal, s) }
    return [...m.values()].sort((a, b) => b.total - a.total)
  }, [filas])
  const total = r2(filas.reduce((a, f) => a + f.monto, 0))
  const sinPlanilla = filas.filter(f => !f.completo).length
  const conHaber = filas.filter(f => !f.deMeses).length

  const proximos = useMemo(() => {
    const ya = puedenPedir(colaboradores, quinquenios, hoy).map(x => ({ persona: x.persona, desde: x.desde, cumple: new Date(Date.parse(x.hasta + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10), ya: true }))
    const pronto = cumplenPronto(colaboradores, quinquenios, hoy, 365)
    /* Error 4 (QA 09/12): quien ya pidió su quinquenio o un adelanto sale de «ya pueden» (su próximo
       quinquenio empieza después del pedido), así que el reporte decía «Ya lo pidieron: 0». Los pedidos
       en camino (por revisar, aprobados, pago preparado) se muestran con su propio monto. */
    const enCamino = (quinquenios || []).filter(q => EN_CURSO_Q.includes(q.estado)).map(q => {
      const persona = colaboradores.find(c => c.id === q.personaId)
      return persona ? { persona, desde: q.desde, cumple: q.hasta ? new Date(Date.parse(q.hasta + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10) : q.carta, hasta: q.hasta, promedio: q.promedio || 0, completo: true, monto: q.monto || 0, pedido: q.tipo === 'adelanto' ? 'adelanto' : 'quinquenio', ya: true } : null
    }).filter(Boolean)
    const conPedido = new Set(enCamino.map(x => x.persona.id))
    return [...enCamino, ...[...ya, ...pronto].filter(x => !conPedido.has(x.persona.id)).map(x => { const f = filas.find(y => y.c.id === x.persona.id); return { ...x, promedio: f?.promedio || 0, completo: f?.completo, monto: r2((f?.promedio || 0) * 5), pedido: null } })]
      .sort((a, b) => a.cumple.localeCompare(b.cumple))
  }, [colaboradores, quinquenios, hoy, filas])
  const porMes = useMemo(() => {
    const m = new Map()
    for (const x of proximos) { const k = x.pedido ? 'pedido' : x.ya ? 'ya' : x.cumple.slice(0, 7); const s = m.get(k) || { k, n: 0, total: 0 }; s.n++; s.total = r2(s.total + x.monto); m.set(k, s) }
    return [...m.values()]
  }, [proximos])

  const bajarProvision = (pdf = false) => {
    const tit = ['Sucursal', 'Colaborador', 'CI', 'Cuenta desde', 'Años', 'Meses', 'Días', 'Promedio', 'De dónde', 'Provisión']
    const fil = [...filas].sort((a, b) => a.sucursal.localeCompare(b.sucursal) || b.monto - a.monto).map(f => [f.sucursal, f.c.name, f.c.ficha?.['1.11'] || '', fechaTxt(f.desde) + (f.desdeQuinquenio ? ' (último quinquenio)' : ''), f.t.a, f.t.m, f.t.d, pdf ? bs(f.promedio) : f.promedio, f.completo ? 'Planillas aprobadas' : f.deMeses ? `Promedio de ${f.deMeses} planilla(s)` : 'Haber del contrato', pdf ? bs(f.monto) : f.monto])
    if (pdf) return imprimirPDF({ titulo: 'Provisión de indemnización', subtitulo: `Al ${fechaTxt(hoy)} · ${filas.length} personas · total Bs ${bs(total)} · promedio de ${meses.map(nombreMesCorto).join(', ')}`, titulos: tit, filas: fil, numericas: new Set([4, 5, 6, 7, 9]) })
    descargarXLSX(`Provision-indemnizacion_${hoy}.xlsx`, tit, fil, { hoja: 'Por persona', numericas: new Set([4, 5, 6, 7, 9]),
      otras: [{ hoja: 'Por sucursal', titulos: ['Sucursal', 'Personas', 'Sin las 3 planillas', 'Provisión'], filas: porSucursal.map(s => [s.sucursal, s.filas.length, s.sinPlanilla, s.total]), numericas: new Set([1, 2, 3]) }] })
  }
  const bajarQuinquenios = (pdf = false) => {
    const tit = ['Colaborador', 'Desde', 'Cumple 5 años', 'Promedio', 'Monto estimado (× 5)', 'Estado']
    const fil = proximos.map(x => [x.persona.name, fechaTxt(x.desde), fechaTxt(x.cumple), pdf ? bs(x.promedio) : x.promedio, pdf ? bs(x.monto) : x.monto, x.pedido ? estadoQ(x) : x.ya ? 'Ya puede pedirlo' : 'Cumple en los próximos 12 meses'])
    if (pdf) return imprimirPDF({ titulo: 'Quinquenios de los próximos 12 meses', subtitulo: `Al ${fechaTxt(hoy)} · ${proximos.length} personas · Bs ${bs(proximos.reduce((a, x) => a + x.monto, 0))}`, titulos: tit, filas: fil, numericas: new Set([3, 4]) })
    descargarXLSX(`Quinquenios-12-meses_${hoy}.xlsx`, tit, fil, { hoja: 'Quinquenios', numericas: new Set([3, 4]) })
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Reportes de indemnización</h1>
          <p className="pl-subtitle">Lo que la empresa debería tener previsto: la indemnización de todos a hoy, por sucursal, y los quinquenios que vienen en los próximos 12 meses.</p>
        </div>
      </div>
      <Carpeta className="pm-carpeta" valor={vista} onCambio={setVista} aria="Reporte"
        items={[['provision', 'Provisión de indemnización'], ['quinquenios', <>Quinquenios en 12 meses {proximos.length > 0 && <span className="pm-cuenta">{proximos.length}</span>}</>]]}>
      {vista === 'provision' ? (
        <>
          <div className="fq-kpis">
            <div><span>Provisión a hoy</span><b>Bs {Math.round(total).toLocaleString('es-ES', { useGrouping: 'always' })}</b><small>{filas.length} personas activas</small></div>
            <div><span>Sucursales</span><b>{porSucursal.length}</b><small>{porSucursal[0] ? `La mayor: ${porSucursal[0].sucursal}` : ''}</small></div>
            <div><span>Promedio de</span><b style={{ fontSize: 17 }}>{meses.length ? meses.map(nombreMesCorto).join(', ') : 'Ninguna planilla aprobada'}</b><small>{meses.length === 3 ? 'las 3 últimas planillas aprobadas' : `solo hay ${meses.length} ${meses.length === 1 ? 'planilla aprobada' : 'planillas aprobadas'}`}</small></div>
            <div className={sinPlanilla ? 'ambar' : ''}><span>Sin las 3 planillas</span><b>{sinPlanilla}</b><small>{conHaber ? `${conHaber} con el haber del contrato` : 'promedio de las que tienen'}</small></div>
          </div>
          <div className="fq-acc">
            <button className="pl-btn-save" onClick={() => bajarProvision(false)}><Download size={14} /> Excel</button>
            <button className="pl-btn-cancel" onClick={() => bajarProvision(true)}><FileText size={14} /> PDF</button>
          </div>
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Sucursal</th><th className="num">Personas</th><th className="num">Sin las 3 planillas</th><th className="num">Provisión</th><th className="num">% del total</th></tr></thead>
              <tbody>
                {porSucursal.map(s => (
                  <Fragment key={s.sucursal}>
                    <tr className="rm-clic" onClick={() => setAbierta(abierta === s.sucursal ? null : s.sucursal)}>
                      <td><b>{s.sucursal}</b> <span className="bc-tenue" style={{ fontSize: 12 }}>{abierta === s.sucursal ? 'ocultar' : 'ver personas'}</span></td>
                      <td className="num">{s.filas.length}</td><td className="num">{s.sinPlanilla || '—'}</td><td className="num"><b>{bs(s.total)}</b></td><td className="num">{total ? `${(s.total / total * 100).toFixed(1).replace('.', ',')} %` : '—'}</td>
                    </tr>
                    {abierta === s.sucursal && [...s.filas].sort((a, b) => b.monto - a.monto).map(f => (
                      <tr key={`${s.sucursal}-${f.c.id}`} style={{ background: 'var(--surface-hover)' }}>
                        <td style={{ paddingLeft: 28 }}><Persona persona={f.c} /></td>
                        <td className="num" colSpan={2} style={{ fontSize: 12.5 }}>{f.t.a} a, {f.t.m} m, {f.t.d} d desde el {fechaTxt(f.desde)}{f.desdeQuinquenio ? ' (último quinquenio)' : ''}</td>
                        <td className="num">{bs(f.monto)}</td>
                        <td className="num" style={{ fontSize: 12 }}>{f.completo ? `prom. ${bs(f.promedio)}` : <span className="ag-amarillo">{f.deMeses ? `prom. de ${f.deMeses} ${f.deMeses === 1 ? 'mes' : 'meses'} ${bs(f.promedio)}` : `haber ${bs(f.promedio)}`}</span>}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
                <tr className="tot"><td><b>Total</b></td><td className="num"><b>{filas.length}</b></td><td className="num">{sinPlanilla || '—'}</td><td className="num"><b>{bs(total)}</b></td><td className="num">100 %</td></tr>
              </tbody>
            </table>
          </div>
          <p className="ag-nota">Solo la indemnización por tiempo de trabajo (años + meses ÷ 12 + días ÷ {base}), con menos de 90 días en cero. No incluye desahucio, aguinaldo ni vacación: dependen de cómo y cuándo se vaya cada persona. Quien ya cobró un quinquenio cuenta desde el día siguiente (método A).</p>
        </>
      ) : (
        <>
          <div className="fq-kpis">
            <div><span>Ya pueden pedirlo</span><b>{proximos.filter(x => x.ya && !x.pedido).length}</b><small>Bs {bs(proximos.filter(x => x.ya && !x.pedido).reduce((a, x) => a + x.monto, 0))}</small></div>
            <div><span>Cumplen en 12 meses</span><b>{proximos.filter(x => !x.ya).length}</b><small>Bs {bs(proximos.filter(x => !x.ya).reduce((a, x) => a + x.monto, 0))}</small></div>
            <div><span>Ya lo pidieron</span><b>{proximos.filter(x => x.pedido).length}</b><small>Bs {bs(proximos.filter(x => x.pedido).reduce((a, x) => a + x.monto, 0))} en camino</small></div>
            <div><span>Si todos lo piden</span><b>Bs {Math.round(proximos.reduce((a, x) => a + x.monto, 0)).toLocaleString('es-ES', { useGrouping: 'always' })}</b><small>estimado con el promedio de hoy</small></div>
          </div>
          <div className="fq-acc">
            <button className="pl-btn-save" onClick={() => bajarQuinquenios(false)}><Download size={14} /> Excel</button>
            <button className="pl-btn-cancel" onClick={() => bajarQuinquenios(true)}><FileText size={14} /> PDF</button>
          </div>
          <div className="fq-pills">{porMes.map(m => <span key={m.k} className="fq-plazo">{m.k === 'pedido' ? 'Ya lo pidieron' : m.k === 'ya' ? 'Ya cumplieron' : nombreMesCorto(m.k)}: {m.n} · Bs {Math.round(m.total).toLocaleString('es-ES', { useGrouping: 'always' })}</span>)}</div>
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Desde</th><th>Cumple 5 años</th><th className="num">Promedio</th><th className="num">Monto estimado</th><th>Estado</th></tr></thead>
              <tbody>
                {proximos.map(x => (
                  <tr key={x.persona.id}>
                    <td><Persona persona={x.persona} /></td><td>{fechaTxt(x.desde)}</td><td>{x.pedido === 'adelanto' ? <span className="bc-tenue">Adelanto hasta el {fechaTxt(x.hasta)}</span> : fechaTxt(x.cumple)}</td>
                    <td className="num">{x.completo ? bs(x.promedio) : <span className="ag-amarillo" title="Sin las 3 planillas aprobadas: promedio de las que tiene o, si no tiene ninguna, el haber del contrato">{bs(x.promedio)}</span>}</td>
                    <td className="num"><b>{bs(x.monto)}</b></td>
                    <td><span className={`fq-plazo ${x.pedido ? '' : x.ya ? 'ambar' : ''}`}>{estadoQ(x)}</span></td>
                  </tr>
                ))}
                {!proximos.length && <tr><td colSpan={6} className="pll-tenue" style={{ textAlign: 'center', padding: 18 }}>Nadie cumple 5 años en los próximos 12 meses.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="ag-nota">El monto es una estimación: promedio de hoy × 5. El real sale del promedio de los 3 meses antes de la carta.</p>
        </>
      )}
      </Carpeta>
    </div>
  )
}

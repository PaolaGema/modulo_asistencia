import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Check, ChevronRight, Coins, Plus, Settings } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import EmptyState from '../../components/layout/EmptyState'
import { Mes, fechaTxt, montoARepartir, nombreCierre, mesesBase, rangoGestion, requisitosPrima, tituloPrima } from '../../data/remuneracion/prima'
import { fechaHora } from '../../data/remuneracion/periodos'
import { useConfigPrima, useMesesPrevios, usePeriodos, usePrimas } from './useRemuneracion'
import { ChipEstado } from './Planillas'
import { PestanasPlanilla } from './PestanasPlanilla'
import './remuneracion.css'

/* PAGOS ANUALES › PRIMA (10/11/2026).

   Una planilla de prima por gestión, de toda la empresa. Se genera cuando la planilla de sueldos
   del mes de cierre está aprobada. La gestión sale del cierre de la Configuración (diciembre de
   fábrica). Si una gestión no tuvo utilidades, queda anotada y no se genera nada para la OVT
   (Fabiola, 31/10: «no presentas nada, no hay nada»). */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const pctTxt = n => `${String(n).replace('.', ',')} %`

export function ChipPrima({ estado }) {
  if (estado === 'sin-utilidades') return <span className="rm-chip gris">Sin utilidades</span>
  return <ChipEstado estado={estado} />
}

export default function Prima() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const [periodos] = usePeriodos()
  const [primas] = usePrimas()
  const [previos] = useMesesPrevios()
  const [cfg] = useConfigPrima()

  /* LA GESTIÓN QUE TOCA: la del último mes de cierre con planilla, o la del año en curso. */
  const mm = String(cfg.cierre).padStart(2, '0')
  const gestion = useMemo(() => {
    const conCierre = [...new Set(Object.keys(periodos).map(p => p.slice(0, 4)))].filter(a => periodos[`${a}-${mm}`]).sort().reverse()[0]
    return conCierre || String(new Date().getFullYear())
  }, [periodos, mm])
  const rango = rangoGestion(gestion, cfg.cierre)
  const req = requisitosPrima(gestion, cfg.cierre, periodos, previos)
  const info = primas[gestion]
  // De la gestión más nueva a la más vieja; dentro de una gestión, la prima y después la segunda.
  const lista = Object.keys(primas).sort((a, b) => b.slice(0, 4).localeCompare(a.slice(0, 4)) || a.localeCompare(b)).filter(g => g !== gestion || (primas[g].estado !== 'borrador'))
  const base = mesesBase(gestion, cfg.cierre)
  const hayGente = colaboradores.some(c => c.status !== 'desvinculado')

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Prima anual</h1>
          <p className="pl-subtitle">Una planilla por gestión, de toda la empresa, cuando hubo utilidades. El monto a repartir, que entrega contabilidad, se reparte con el mismo porcentaje para todos.</p>
        </div>
        <Link className="pl-btn-cancel" to="/remuneracion/prima/configuracion"><Settings size={14} /> Configuración</Link>
      </div>
      <PestanasPlanilla>

      {(!info || info.estado === 'borrador') && (
        <section className="ag-gen">
          <div className="ag-gen-cab">
            <div>
              <h2>Prima de la gestión {gestion}{info ? <ChipPrima estado={info.estado} /> : <span className="rm-chip gris">Sin generar</span>}</h2>
              <small>Gestión del {fechaTxt(rango.inicio)} al {fechaTxt(rango.fin)} · el promedio: {base.map(p => Mes(p).toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')} · cierre en {nombreCierre(cfg.cierre).toLowerCase()}. <Link to="/remuneracion/prima/configuracion">Cambiar</Link></small>
            </div>
            <button className="pl-btn-save" disabled={!info && !req.puede} title={!info && req.bloqueo ? req.bloqueo : undefined} style={!info && !req.puede ? { opacity: .5, cursor: 'not-allowed' } : undefined}
              onClick={() => navigate(`/remuneracion/prima/${gestion}${info ? '' : '?paso=1'}`)}>
              {info ? <>Abrir la prima {gestion} <ChevronRight size={14} /></> : <><Plus size={14} /> Generar la prima {gestion}</>}
            </button>
          </div>
          {info && <div className="ag-gen-num"><span>Generada el {fechaHora(info.generada)} por {info.por}</span></div>}
          <p className="ag-gen-t">Los tres meses del promedio</p>
          <div className="ag-meses">
            {req.meses.map(m => (
              <div key={m.per} className={`ag-mes ${m.estado}`}>
                <span className="ag-mes-ico">{m.estado === 'aprobada' || m.estado === 'previo' ? <Check size={14} /> : <AlertTriangle size={14} />}</span>
                <span className="ag-mes-txt">
                  <b>{Mes(m.per)} {m.per.slice(0, 4)}</b>
                  <small>
                    {m.estado === 'aprobada' && `Planilla de sueldos aprobada · ${m.personas} personas`}
                    {m.estado === 'abierta' && <>La planilla de sueldos no está aprobada. <Link to={`/remuneracion/planilla/${m.per}`}>Ir a la planilla</Link></>}
                    {m.estado === 'previo' && `De antes de Souly · del Excel · ${m.personas} personas`}
                    {m.estado === 'falta' && (m.per === base[2] ? 'Falta la planilla de sueldos del mes de cierre: se genera y se aprueba en Planillas.' : 'Es de antes de Souly: se sube en Excel al generar la prima.')}
                  </small>
                </span>
              </div>
            ))}
          </div>
          {req.bloqueo && <p className="ag-bloqueo"><AlertTriangle size={14} /> {req.bloqueo}.</p>}
        </section>
      )}

      {lista.length > 0 ? (
        <div className="as-table-wrap" style={{ overflowX: 'auto', marginTop: 16 }}>
          <table className="as-table rm-tabla pll-tabla rm-meses">
            <thead><tr><th>Gestión</th><th>Estado</th><th className="num">A repartir</th><th className="num">Porcentaje</th><th className="num">Personas</th><th className="num">Prima</th><th /></tr></thead>
            <tbody>
              {lista.map(g => {
                const x = primas[g]
                const c = x.congelada
                return (
                  <tr key={g} className="rm-clic" onClick={() => navigate(`/remuneracion/prima/${g}`)}>
                    <td><div className="pll-fuerte">{tituloPrima(g, x)}</div><div className="rm-sub">{x.estado === 'aprobada' ? `Aprobada el ${fechaHora(x.aprobada)} por ${x.aprobadaPor}${x.presentada ? ' · presentada en la OVT' : ''}` : x.estado === 'sin-utilidades' ? 'No hubo prima: no se presenta nada a la OVT' : `Generada el ${fechaHora(x.generada)} por ${x.por}`}</div></td>
                    <td><ChipPrima estado={x.estado} /></td>
                    <td className="num">{x.estado === 'sin-utilidades' ? '0,00' : x.segunda ? <span className="pll-tenue">lo que sobró</span> : bs(montoARepartir(x.datos))}</td>
                    <td className="num">{c ? pctTxt(c.pct) : '—'}</td>
                    <td className="num">{c ? c.filas.length : '—'}</td>
                    <td className="num pll-liquido">{c ? bs(c.suma.prima) : '—'}</td>
                    <td className="num"><ChevronRight size={16} style={{ color: 'var(--text-muted)' }} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : !hayGente && (
        <div className="sec-card" style={{ marginTop: 16 }}>
          <EmptyState icon={Coins} title="Todavía no hay primas" description="Se genera cuando la planilla de sueldos del mes de cierre esté aprobada." />
        </div>
      )}
      </PestanasPlanilla>
    </div>
  )
}

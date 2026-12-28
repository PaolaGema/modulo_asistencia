import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Check, ChevronRight, Plus, Scale, Settings } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { Mes, fechaTxt } from '../../data/remuneracion/prima'
import { datosIniciales, gestionPropuesta, pctTxt, requisitosRetro } from '../../data/remuneracion/retroactivo'
import { fechaHora } from '../../data/remuneracion/periodos'
import { useConfigRetro, usePeriodos, useRetroactivos } from './useRemuneracion'
import { ChipEstado } from './Planillas'
import { PestanasPlanilla } from './PestanasPlanilla'
import './remuneracion.css'

/* PAGOS ANUALES › RETROACTIVO (13/11/2026).

   Una planilla de retroactivo por gestión, de toda la empresa, cuando sale el decreto del
   incremento salarial (lo normal: el 1 de mayo, con efecto desde enero). Se genera cuando las
   planillas de sueldos de los meses que se deben están aprobadas; los meses de antes de Souly se
   suben por Excel. Si un año no hay decreto con efecto hacia atrás, no hay nada que generar
   (Fabiola: «pasó una sola vez» que saliera en diciembre). */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export default function Retroactivo() {
  const navigate = useNavigate()
  const [periodos] = usePeriodos()
  const [retros] = useRetroactivos()
  const [cfg] = useConfigRetro()
  const propuesta = useMemo(() => gestionPropuesta(periodos), [periodos])
  const [gestion, setGestion] = useState(propuesta)
  const info = retros[gestion]
  const datos = info?.datos || datosIniciales(gestion)
  const req = requisitosRetro({ ...datos, smnNuevo: datos.smnNuevo || 1, pct: datos.pct === '' ? 0 : datos.pct }, periodos)
  const anios = [...new Set([String(Number(propuesta) - 1), propuesta, String(Number(propuesta) + 1), ...Object.keys(retros)])].sort().reverse()
  const lista = Object.keys(retros).sort().reverse().filter(g => g !== gestion || retros[g].estado !== 'borrador')
  const sinIncremento = Object.keys(cfg.sinIncremento || {}).length

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Retroactivo</h1>
          <p className="pl-subtitle">Cuando el decreto sube el salario mínimo y el haber básico con efecto hacia atrás, se paga la diferencia de cada mes. Una planilla por gestión, de toda la empresa.</p>
        </div>
        <Link className="pl-btn-cancel" to="/remuneracion/retroactivo/configuracion"><Settings size={14} /> Configuración</Link>
      </div>
      <PestanasPlanilla>

      {(!info || info.estado === 'borrador') && (
        <section className="ag-gen">
          <div className="ag-gen-cab">
            <div>
              <h2>
                Retroactivo de la gestión{' '}
                <select className="re-anio" value={gestion} onChange={e => setGestion(e.target.value)} aria-label="Gestión">
                  {anios.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {info ? <ChipEstado estado={info.estado} /> : <span className="rm-chip gris">Sin generar</span>}
              </h2>
              <small>
                De fábrica rige desde enero y se paga con el haber nuevo desde mayo: se deben {req.meses.map(m => Mes(m.per).toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Se cambia al cargar el decreto.
                {sinIncremento > 0 && <> · {sinIncremento} {sinIncremento === 1 ? 'persona no recibe' : 'personas no reciben'} el incremento del haber. <Link to="/remuneracion/retroactivo/configuracion">Ver</Link></>}
              </small>
            </div>
            <button className="pl-btn-save" onClick={() => navigate(`/remuneracion/retroactivo/${gestion}${info ? '' : '?paso=1'}`)}>
              {info ? <>Abrir el retroactivo {gestion} <ChevronRight size={14} /></> : <><Plus size={14} /> Cargar el decreto de {gestion}</>}
            </button>
          </div>
          {info && <div className="ag-gen-num"><span>Generado el {fechaHora(info.generada)} por {info.por}</span></div>}
          <p className="ag-gen-t">Los meses que se deben</p>
          <div className="ag-meses">
            {req.meses.map(m => (
              <div key={m.per} className={`ag-mes ${m.estado === 'antes' ? 'previo' : m.estado === 'falta' ? 'falta' : m.estado}`}>
                <span className="ag-mes-ico">{m.estado === 'aprobada' || m.estado === 'antes' ? <Check size={14} /> : <AlertTriangle size={14} />}</span>
                <span className="ag-mes-txt">
                  <b>{Mes(m.per)} {m.per.slice(0, 4)}</b>
                  <small>
                    {m.estado === 'aprobada' && `Planilla de sueldos aprobada · ${m.personas} personas`}
                    {m.estado === 'abierta' && <>La planilla de sueldos no está aprobada. <Link to={`/remuneracion/planilla/${m.per}`}>Ir a la planilla</Link></>}
                    {m.estado === 'falta' && 'Falta la planilla de sueldos: se genera y se aprueba en Planillas.'}
                    {m.estado === 'antes' && 'De antes de Souly: el haber de ese mes se sube en Excel al cargar el decreto.'}
                  </small>
                </span>
              </div>
            ))}
          </div>
          {req.bloqueo && !/mínimo|porcentaje/.test(req.bloqueo) && <p className="ag-bloqueo"><AlertTriangle size={14} /> {req.bloqueo}. Elija otra gestión o cambie los meses al cargar el decreto.</p>}
        </section>
      )}

      {lista.length > 0 ? (
        <div className="as-table-wrap" style={{ overflowX: 'auto', marginTop: 16 }}>
          <table className="as-table rm-tabla pll-tabla rm-meses">
            <thead><tr><th>Gestión</th><th>Estado</th><th className="num">Mínimo nuevo</th><th className="num">Al haber</th><th className="num">Personas</th><th className="num">Retroactivo</th><th className="num">Líquido</th><th /></tr></thead>
            <tbody>
              {lista.map(g => {
                const x = retros[g]
                const c = x.congelada
                return (
                  <tr key={g} className="rm-clic" onClick={() => navigate(`/remuneracion/retroactivo/${g}`)}>
                    <td><div className="pll-fuerte">Retroactivo {g}</div><div className="rm-sub">{x.estado === 'aprobada' ? `Aprobado el ${fechaHora(x.aprobada)} por ${x.aprobadaPor}${x.presentada ? ' · presentado en la OVT' : ''}` : `Generado el ${fechaHora(x.generada)} por ${x.por}`}{x.datos?.fechaLimite ? ` · pagar hasta el ${fechaTxt(x.datos.fechaLimite)}` : ''}</div></td>
                    <td><ChipEstado estado={x.estado} /></td>
                    <td className="num">{bs(Number(x.datos?.smnNuevo) || 0)}</td>
                    <td className="num">{pctTxt(Number(x.datos?.pct) || 0)}</td>
                    <td className="num">{c ? c.filas.length : '—'}</td>
                    <td className="num">{c ? bs(c.suma.retro) : '—'}</td>
                    <td className="num pll-liquido">{c ? bs(c.suma.liquido) : '—'}</td>
                    <td className="num"><ChevronRight size={16} style={{ color: 'var(--text-muted)' }} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="sec-card" style={{ marginTop: 16 }}>
          <EmptyState icon={Scale} title="Todavía no hay retroactivos" description="Se genera cuando sale el decreto del incremento salarial: se cargan el mínimo nuevo, el porcentaje y los meses que se deben." />
        </div>
      )}
      </PestanasPlanilla>
    </div>
  )
}

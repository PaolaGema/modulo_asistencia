import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Check, ChevronRight, DoorOpen, Plus, Settings, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  ART16, CONFIG_RETIROS_INICIAL, ESTADOS_RETIRO, MOTIVOS, RC_VACACION, calcularFiniquito, esContrato, esForzoso, fechaTxt, mesesDelPromedio, nombreMotivo, tiempoEntre, tiempoTxt,
} from '../../data/remuneracion/retiros'
import { vacacionAlRetiro } from '../../data/remuneracion/vacaciones'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { saldoDe } from '../../data/remuneracion/descuentosEmpresa'
import { ahora, diaLocal, nombreMesCorto } from '../../data/remuneracion/periodos'
import { useConfigRetiros, useConfigVacaciones, useMaternidad, usePeriodos, usePrestamos, useQuinquenios, useRetiros, useSmnHoy, useVacaciones } from './useRemuneracion'
import { BuscarPersona } from './descuentosComunes'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* INDEMNIZACIÓN Y RETIRO › RETIROS (23/11/2026, decisión D9 de Israel).

   El protocolo, paso a paso, en una sola página por retiro:
     1 · El aviso             quién, desde cuándo, por qué motivo
     2 · Lo que corresponde   Souly revisa: 90 días, inamovilidad, préstamos, vacación, quinquenio
     3 · La planilla del mes  cobra hasta su día; desde el mes siguiente ya no entra
     4 · El finiquito         calculado, con cada cuenta a la vista; se aprueba
     5 · El pago y el visado  fecha, forma de pago, banco, cheque y visado
     6 · La ficha             la baja en la ficha llega con los desarrolladores (está en producción)
   Souly AVISA y no bloquea (Israel, 23/11): con menos de 90 días o con inamovilidad, dice lo que
   pasa y deja seguir. Todo cambio queda en el historial del retiro. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const nuevoId = () => `re${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const FORMAS = ['Transferencia', 'Cheque', 'Efectivo']

/* LO QUE SOULY REVISA ANTES DE SEGUIR (paso 2). Solo avisos: nada frena. */
function revisar({ persona, fechaRetiro, motivo, maternidad, prestamos, aprobadas, movsVac, cfgVac }) {
  const out = []
  const ingreso = persona?.ficha?.['3.25']
  const t = tiempoEntre(ingreso, fechaRetiro)
  if (!ingreso) out.push({ tono: 'rojo', t: 'Falta la fecha de ingreso en su ficha: no se puede calcular el tiempo.' })
  else if (t.total < 90) out.push({ tono: 'amarillo', t: `Trabajó ${t.total} días: con menos de 90 no corresponde finiquito. Se cobra lo del mes en la planilla. Si la empresa quiere, puede generarlo igual.` })
  else out.push({ tono: 'ok', t: `Trabajó ${tiempoTxt(t)}: corresponde finiquito.` })
  if (motivo && ART16.includes(Number(motivo))) out.push({ tono: 'amarillo', t: `Motivo ${motivo} (art. 16): no se pagan indemnización ni desahucio.` })
  if (motivo && esForzoso(motivo)) out.push({ tono: 'ok', t: 'Retiro forzoso: se pagan 3 promedios de desahucio.' })
  const emb = (maternidad || []).find(r => r.personaId === persona?.id && !r.cerrado && (!r.nacimiento || fechaRetiro <= `${Number(r.nacimiento.slice(0, 4)) + 1}${r.nacimiento.slice(4)}`))
  if (emb) out.push({ tono: 'rojo', t: 'Tiene inamovilidad (embarazo o lactancia registrados en Subsidios). Retirarla puede traer consecuencias legales para la empresa: Souly solo avisa, la decisión es suya.' })
  const pagado = new Map()
  for (const [, filas] of aprobadas) for (const r of filas) for (const x of r.descEmpresa || []) if (x.deuda) pagado.set(x.deuda, (pagado.get(x.deuda) || 0) + (x.aplicado || 0))
  const pr = (prestamos || []).filter(d => d.personaId === persona?.id && !['cancelado', 'anulado', 'rechazado'].includes(d.estado)).map(d => ({ d, saldo: saldoDe(d, pagado.get(d.id) || 0) })).filter(x => x.saldo > 0)
  if (pr.length) out.push({ tono: 'amarillo', t: `Tiene ${pr.length === 1 ? 'un préstamo' : `${pr.length} préstamos`} con saldo de Bs ${bs(pr.reduce((a, x) => a + x.saldo, 0))}. No se descuenta del finiquito: queda «Por resolver» en Descuentos.` })
  const v = persona ? vacacionAlRetiro(persona, movsVac, fechaRetiro, cfgVac) : null
  if (v) out.push({ tono: 'ok', t: v.dias ? `Vacación: ${bs(v.dias)} días de su saldo (Vacaciones) van al finiquito.` : v.nota || 'Sin días de vacación pendientes.' })
  return out
}

export default function Retiros() {
  const { id } = useParams()
  return id ? <DetalleRetiro id={id} /> : <ListaRetiros />
}

function ListaRetiros() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const [retiros] = useRetiros()
  const [nuevo, setNuevo] = useState(false)
  const [config, setConfig] = useState(false)
  const persona = id => colaboradores.find(c => c.id === id)
  const lista = [...(retiros || [])].sort((a, b) => (b.fechaRetiro || '').localeCompare(a.fechaRetiro || ''))
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Retiros</h1>
          <p className="pl-subtitle">Cuando alguien se va: el aviso, lo que le corresponde, su último mes en la planilla, el finiquito y el pago. Quien se retira ya no entra a las planillas siguientes.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="pl-btn-cancel" onClick={() => setConfig(true)}><Settings size={14} /> Configuración</button>
          <button className="pl-btn-save" onClick={() => setNuevo(true)}><Plus size={14} /> Registrar un retiro</button>
        </div>
      </div>
      {!lista.length ? (
        <div className="sec-card"><EmptyState icon={DoorOpen} title="Todavía no hay retiros" description="Registre el aviso de retiro: Souly revisa qué le corresponde, lo saca de las planillas siguientes y arma el finiquito si corresponde." /></div>
      ) : (
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Se retira</th><th>Motivo</th><th>Estado</th><th className="num">A pagar</th><th /></tr></thead>
            <tbody>
              {lista.map(r => {
                const p = persona(r.personaId)
                return (
                  <tr key={r.id} className="rm-clic" onClick={() => navigate(`/remuneracion/retiros/${r.id}`)}>
                    <td>{p ? <Persona persona={p} /> : `#${r.personaId}`}</td>
                    <td>{fechaTxt(r.fechaRetiro)}</td>
                    <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{r.motivo} · {nombreMotivo(r.motivo)}</td>
                    <td><span className={`rm-chip ${ESTADOS_RETIRO[r.estado]?.tono}`}>{ESTADOS_RETIRO[r.estado]?.t}</span></td>
                    <td className="num">{r.finiquito?.aPagar != null ? bs(r.finiquito.aPagar) : r.estado === 'borrador' || r.estado === 'avisado' ? <span className="pll-tenue" style={{ fontSize: 12.5 }}>al aprobar</span> : '—'}</td>
                    <td><ChevronRight size={15} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {nuevo && <VentanaRetiro onCerrar={() => setNuevo(false)} onCreado={idNuevo => navigate(`/remuneracion/retiros/${idNuevo}`)} />}
      {config && <VentanaConfigRetiros onCerrar={() => setConfig(false)} />}
    </div>
  )
}

/* PASO 1 · EL AVISO, y antes de guardar, lo que Souly revisa (paso 2). */
function VentanaRetiro({ onCerrar, onCreado }) {
  const { colaboradores } = useOnboardingData()
  const [retiros, setRetiros] = useRetiros()
  const [maternidad] = useMaternidad()
  const [prestamos] = usePrestamos()
  const [periodos] = usePeriodos()
  const [movsVac] = useVacaciones()
  const [cfgVac] = useConfigVacaciones()
  const { currentUser } = useUser()
  const hoy = diaLocal()
  const [personaId, setPersonaId] = useState(null)
  const [aviso, setAviso] = useState(hoy)
  const [fechaRetiro, setFechaRetiro] = useState('')
  const [motivo, setMotivo] = useState('')
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  const p = colaboradores.find(c => c.id === personaId)
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  const ya = personaId != null && (retiros || []).some(r => r.personaId === personaId && r.estado !== 'anulado')
  const checks = p && fechaRetiro && motivo ? revisar({ persona: p, fechaRetiro, motivo, maternidad, prestamos, aprobadas, movsVac, cfgVac }) : []
  const falta = personaId == null ? 'Elija a la persona' : ya ? 'Ya tiene un retiro registrado' : !fechaRetiro ? 'Escriba la fecha de retiro' : fechaRetiro < (p?.ficha?.['3.25'] || '') ? 'La fecha de retiro es antes de su ingreso' : !motivo ? 'Elija el motivo' : null
  function guardar() {
    if (falta) return
    const id = nuevoId()
    setRetiros(prev => [...(prev || []), { id, personaId, fechaAviso: aviso, fechaRetiro, motivo: Number(motivo), estado: 'avisado', creado: ahora(), por: currentUser.name,
      historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró el aviso de retiro', detalle: [`Se retira el ${fechaTxt(fechaRetiro)} · motivo ${motivo} · ${nombreMotivo(motivo)}`] }] }])
    onCerrar(); onCreado(id)
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar un retiro" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Registrar un retiro</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Fecha del aviso</span><input type="date" value={aviso} onChange={e => setAviso(e.target.value)} /></label>
            <label className="bc-campo"><span>Fecha de retiro <em>su último día</em></span><input type="date" value={fechaRetiro} onChange={e => setFechaRetiro(e.target.value)} /></label>
          </div>
          <label className="bc-campo"><span>Motivo <em>catálogo del Ministerio</em></span>
            <select value={motivo} onChange={e => setMotivo(e.target.value)}>
              <option value="">Elegir…</option>
              {MOTIVOS.map(m => <option key={m.c} value={m.c}>{m.c} · {m.t}</option>)}
            </select>
          </label>
          {checks.length > 0 && (
            <div className="bc-campo"><span>Lo que Souly revisa</span>
              <ul className="re-checks">{checks.map(c => <li key={c.t} className={c.tono}>{c.tono === 'ok' ? <Check size={14} /> : <AlertTriangle size={14} />}<span>{c.t}</span></li>)}</ul>
            </div>
          )}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || 'Desde el mes siguiente ya no entra a las planillas. Los avisos no frenan: decide la empresa.'}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Registrar</button>
        </div>
      </div>
    </div>
  )
}

/* LA PÁGINA DE UN RETIRO: los seis pasos del protocolo. */
function DetalleRetiro({ id }) {
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [retiros, setRetiros] = useRetiros()
  const [cfg] = useConfigRetiros()
  const [quinquenios] = useQuinquenios()
  const [periodos] = usePeriodos()
  const [movsVac] = useVacaciones()
  const [cfgVac] = useConfigVacaciones()
  const [maternidad] = useMaternidad()
  const [prestamos] = usePrestamos()
  const [aviso, mostrarAviso] = useAviso()
  const [confirmar, setConfirmar] = useState(null) // 'aprobar' | 'pagar' | 'anular' | 'sinFiniquito' | 'reabrir'
  const [pendiente, setPendiente] = useState(null) // un cambio del finiquito que espera confirmar: { cambio, que, detalle }
  const r = (retiros || []).find(x => x.id === id)
  const p = r ? colaboradores.find(c => c.id === r.personaId) : null
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  const smn = useSmnHoy(r?.fechaRetiro || diaLocal())
  const config = { ...CONFIG_RETIROS_INICIAL, ...(cfg || {}) }
  if (!r) return <div className="content-scroll"><p>No se encontró el retiro. <Link to="/remuneracion/retiros">Volver a Retiros</Link></p></div>

  /* El promedio: los 3 meses de las planillas aprobadas; lo que falte, escrito a mano. */
  const filaDe = per => (aprobadas.get(per) || []).find(x => x.persona?.id === r.personaId) || null
  const meses = mesesDelPromedio(r.fechaRetiro).map(per => {
    const f = filaDe(per)
    const manual = r.mesesManuales?.[per]
    return { per, monto: manual ?? f?.totalGanado ?? 0, de: manual != null ? 'escrito' : f ? 'planilla' : 'falta' }
  })
  const ultima = [...mesesDelPromedio(r.fechaRetiro)].reverse().map(filaDe).find(Boolean)
  const netoMes = ultima ? ultima.totalGanado - (ultima.gestora || 0) - (ultima.solidario || 0) : 0
  const vac = p ? vacacionAlRetiro(p, movsVac, r.fechaRetiro, cfgVac) : { dias: 0 }
  const congelado = r.estado === 'aprobado' || r.estado === 'pagado'
  const fin = p ? (congelado && r.finiquito ? r.finiquito : calcularFiniquito({ persona: p, retiro: r, promedioMeses: meses, quinquenios, diasVacacion: vac.dias, cfg: config, smn, netoMes })) : null
  const checks = p ? revisar({ persona: p, fechaRetiro: r.fechaRetiro, motivo: r.motivo, maternidad, prestamos, aprobadas, movsVac, cfgVac }) : []
  const editable = r.estado === 'avisado' || r.estado === 'borrador'

  const cambiar = (cambio, que, detalle) => {
    const antes = retiros
    setRetiros(prev => prev.map(x => (x.id === id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que, ...(detalle ? { detalle: [].concat(detalle) } : {}) }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setRetiros(antes))
  }
  const ajustar = (k, v, txt) => cambiar({ ajustes: { ...(r.ajustes || {}), [k]: v }, estado: r.estado === 'avisado' ? 'borrador' : r.estado }, txt)
  /* ERROR DE DEDO (25/11, Israel): lo que mueve la plata del finiquito con un clic —las casillas, el
     método, el RC-IVA, quitar un renglón— no se guarda directo: primero dice cuánto cambia «A pagar». */
  const pedir = (cambio, que, detalle) => setPendiente({ cambio: { ...cambio, estado: r.estado === 'avisado' ? 'borrador' : r.estado }, que, detalle })
  const pedirAjuste = (k, v, txt) => pedir({ ajustes: { ...(r.ajustes || {}), [k]: v } }, txt)
  const finCon = c => calcularFiniquito({ persona: p, retiro: { ...r, ...c }, promedioMeses: meses, quinquenios, diasVacacion: vac.dias, cfg: config, smn, netoMes })
  const paso = ESTADOS_RETIRO[r.estado]?.paso || 0
  const PASOS = ['El aviso', 'Lo que corresponde', 'La planilla del mes', 'El finiquito', 'El pago y el visado', 'La ficha']

  function ejecutar() {
    const c = confirmar
    setConfirmar(null)
    if (c === 'aprobar') cambiar({ estado: 'aprobado', finiquito: { ...fin, aprobado: ahora(), por: currentUser.name } }, 'Aprobó el finiquito', `A pagar Bs ${bs(fin.aPagar)}`)
    if (c === 'sinFiniquito') cambiar({ estado: 'sinFiniquito' }, 'Cerró el retiro sin finiquito', fin?.corresponde ? 'La empresa decidió no generarlo' : 'Menos de 90 días')
    if (c === 'reabrir') cambiar({ estado: 'borrador', finiquito: null }, 'Reabrió el finiquito para corregirlo')
    if (c === 'pagar') cambiar({ estado: 'pagado' }, 'Marcó el finiquito como pagado', [r.pago?.fecha && `Pagado el ${fechaTxt(r.pago.fecha)}`, r.pago?.forma, r.pago?.banco, r.pago?.cheque && `cheque ${r.pago.cheque}`, r.visado && `visado el ${fechaTxt(r.visado)}`].filter(Boolean).join(' · '))
    if (c === 'anular') cambiar({ estado: 'anulado' }, 'Anuló el retiro: vuelve a entrar a las planillas')
  }

  return (
    <div className="content-scroll">
      <Link to="/remuneracion/retiros" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Retiros</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{p?.name || `#${r.personaId}`} <span className={`rm-chip ${ESTADOS_RETIRO[r.estado]?.tono}`}>{ESTADOS_RETIRO[r.estado]?.t}</span></h1>
          <p className="pl-subtitle">Se retira el {fechaTxt(r.fechaRetiro)} · motivo {r.motivo} · {nombreMotivo(r.motivo)} · aviso del {fechaTxt(r.fechaAviso)}</p>
        </div>
        {r.estado !== 'pagado' && r.estado !== 'anulado' && <button className="pl-btn-cancel ag-rojo" onClick={() => setConfirmar('anular')}>Anular el retiro</button>}
      </div>

      <ol className="re-pasos">{PASOS.map((t, i) => <li key={t} className={i + 1 < paso || (i + 1 === paso && r.estado === 'pagado') ? 'hecho' : i + 1 === paso ? 'on' : ''}><span>{i + 1}</span>{t}</li>)}</ol>

      <section className="cfg-card">
        <h2 className="cfg-tit">2 · Lo que corresponde</h2>
        <ul className="re-checks">{checks.map(c => <li key={c.t} className={c.tono}>{c.tono === 'ok' ? <Check size={14} /> : <AlertTriangle size={14} />}<span>{c.t}</span></li>)}</ul>
      </section>

      <section className="cfg-card">
        <h2 className="cfg-tit">3 · La planilla del mes</h2>
        <p className="cfg-desc" style={{ margin: 0 }}>En la planilla de {nombreMesCorto(r.fechaRetiro.slice(0, 7))} cobra hasta el {fechaTxt(r.fechaRetiro)}, con sus días y su fila dice «Se retira». Desde el mes siguiente ya no entra. {config.bonoProrrateo === true ? 'El bono de antigüedad se prorratea por sus días.' : config.bonoProrrateo === false ? 'El bono de antigüedad va entero.' : 'Falta elegir si el bono de antigüedad se prorratea en el mes del retiro (Configuración); mientras, va entero.'}</p>
      </section>

      <section className="cfg-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
          <h2 className="cfg-tit">4 · El finiquito</h2>
          {fin && <div className="re-total">A pagar <b>Bs {bs(fin.aPagar)}</b></div>}
        </div>
        {r.estado === 'sinFiniquito' ? <p className="cfg-desc">Cerrado sin finiquito. Se cobra solo lo del mes en la planilla.</p> : fin && <>
          {fin.avisos.map(a => <p key={a} className="ag-nota ag-amarillo" style={{ margin: '0 0 8px', display: 'flex', gap: 6, alignItems: 'flex-start' }}><AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 2 }} /><span>{a}</span></p>)}
          <div className="re-promedio">
            <span className="re-prom-tit"><b>Promedio</b> de los 3 meses antes del retiro</span>
            {fin.meses.map(m => (
              <label key={m.per} className="re-mes">{nombreMesCorto(m.per)}
                {editable && meses.find(x => x.per === m.per)?.de !== 'planilla'
                  ? <input type="text" inputMode="decimal" defaultValue={m.monto ? bs(m.monto) : ''} placeholder="Escribir" onBlur={e => { const v = Number(String(e.target.value).replace(/\./g, '').replace(',', '.')); e.target.value = v ? bs(v) : ''; if (v !== (r.mesesManuales?.[m.per] ?? 0)) cambiar({ mesesManuales: { ...(r.mesesManuales || {}), [m.per]: v || 0 }, estado: r.estado === 'avisado' ? 'borrador' : r.estado }, `Escribió el total ganado de ${nombreMesCorto(m.per)}`, `Bs ${bs(v || 0)}`) }} />
                  : <b>{bs(m.monto)}</b>}
                <small className="bc-tenue">{meses.find(x => x.per === m.per)?.de === 'planilla' ? 'planilla aprobada' : 'escrito'}</small>
              </label>
            ))}
            <span>= <b>{bs(fin.promedio)}</b></span>
          </div>
          <table className="as-table rm-tabla pll-tabla re-tabla">
            <tbody>
              {fin.lineas.map((l, i) => (
                <tr key={l.k + i}>
                  <td><b>{l.t}</b><div className="rm-sub" style={{ whiteSpace: 'normal' }}>{l.formula}</div></td>
                  <td className="num" style={{ verticalAlign: 'top' }}>{bs(l.monto)}</td>
                  <td style={{ verticalAlign: 'top', width: 260, whiteSpace: 'nowrap' }}>
                    {editable && l.k === 'indem' && (esContrato(r.motivo) || r.ajustes?.indemnizacion != null) && <label className="hf-chk"><input type="checkbox" checked={l.monto > 0 || r.ajustes?.indemnizacion === true} onChange={e => pedirAjuste('indemnizacion', e.target.checked, `Indemnización: ${e.target.checked ? 'se paga' : 'no se paga'}`)} /> Se paga</label>}
                    {editable && l.k === 'desahucio' && (esContrato(r.motivo) || r.ajustes?.desahucio != null) && <label className="hf-chk"><input type="checkbox" checked={r.ajustes?.desahucio ?? esForzoso(r.motivo)} onChange={e => pedirAjuste('desahucio', e.target.checked, `Desahucio: ${e.target.checked ? 'se paga' : 'no se paga'}`)} /> Se paga</label>}
                    {editable && l.k === 'aguinaldo' && (r.fechaRetiro.slice(5, 7) === '12' || r.ajustes?.aguinaldo === false) && <label className="hf-chk"><input type="checkbox" checked={r.ajustes?.aguinaldo === false} onChange={e => pedirAjuste('aguinaldo', e.target.checked ? false : null, `Aguinaldo: ${e.target.checked ? 'ya se pagó, no va en el finiquito' : 'va en el finiquito'}`)} /> Ya se pagó</label>}
                    {editable && l.k === 'vacacion' && <label className="hf-chk">Días <input type="text" inputMode="decimal" defaultValue={String(Math.round((r.ajustes?.diasVacacion ?? vac.dias) * 100) / 100).replace('.', ',')} style={{ width: 64 }} onBlur={e => { const v = Number(String(e.target.value).replace(',', '.')); if (Number.isFinite(v) && v !== (r.ajustes?.diasVacacion ?? vac.dias)) ajustar('diasVacacion', v, 'Corrigió los días de vacación', `${bs(v)} días (Vacaciones decía ${bs(vac.dias)})`) }} /></label>}
                  </td>
                </tr>
              ))}
              <tr className="re-sub"><td>Total ingresos</td><td className="num"><b>{bs(fin.ingresos)}</b></td><td /></tr>
              {fin.descuentos.map((l, i) => (
                <tr key={l.k + i}>
                  <td><b>{l.t}</b><div className="rm-sub" style={{ whiteSpace: 'normal' }}>{l.formula}</div>
                    {editable && l.k === 'rc' && <label className="re-rc">Cómo se descuenta <select value={r.rcVacacion || config.rcVacacion} onChange={e => pedir({ rcVacacion: e.target.value }, 'Cambiar el RC-IVA de la vacación', RC_VACACION[e.target.value].t)}>{Object.entries(RC_VACACION).map(([k, x]) => <option key={k} value={k}>{x.t}</option>)}</select></label>}
                  </td>
                  <td className="num" style={{ verticalAlign: 'top' }}>{l.monto ? `−${bs(l.monto)}` : bs(0)}</td>
                  <td />
                </tr>
              ))}
              <tr className="re-sub"><td>A pagar</td><td className="num"><b>{bs(fin.aPagar)}</b></td><td /></tr>
            </tbody>
          </table>
          {fin.ultimoQuinquenio && editable && (
            <div className="hf-rubros" style={{ marginTop: 10 }}>
              <span className="bc-tenue" style={{ fontSize: 12.5 }}>Ya cobró un quinquenio (hasta el {fechaTxt(fin.ultimoQuinquenio.hasta)}). La indemnización se cuenta:</span>
              {[['A', 'Desde el último quinquenio'], ['B', 'Desde el ingreso, restando lo cobrado']].map(([k, t]) => <label key={k} className={`hf-rubro${fin.metodo === k ? ' on' : ''}`}><input type="radio" checked={fin.metodo === k} onChange={() => pedir({ metodo: k }, 'Cambiar el método de la indemnización', t)} /><span>{t}</span></label>)}
            </div>
          )}
          {editable && <OtrosRenglones r={r} cambiar={cambiar} pedir={pedir} />}
          <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 12, flexWrap: 'wrap' }}>
            {editable && <button className="pl-btn-save" onClick={() => setConfirmar('aprobar')}><Check size={14} /> Aprobar el finiquito</button>}
            {editable && <button className="pl-btn-cancel" onClick={() => setConfirmar('sinFiniquito')}>Cerrar sin finiquito</button>}
            {r.estado === 'aprobado' && <button className="pl-btn-cancel" onClick={() => setConfirmar('reabrir')}>Reabrir para corregir</button>}
          </div>
          {congelado && <p className="ag-nota" style={{ marginTop: 6 }}>Aprobado el {fechaTxt(r.finiquito?.aprobado?.slice(0, 10))} por {r.finiquito?.por}: los números quedaron fijos.</p>}
        </>}
      </section>

      {(r.estado === 'aprobado' || r.estado === 'pagado') && (
        <section className="cfg-card">
          <h2 className="cfg-tit">5 · El pago y el visado</h2>
          <div className="re-pago">
            <label className="bc-campo"><span>Fecha de pago</span><input type="date" disabled={r.estado === 'pagado'} value={r.pago?.fecha || ''} onChange={e => cambiar({ pago: { ...(r.pago || {}), fecha: e.target.value } }, 'Fecha de pago', fechaTxt(e.target.value))} /></label>
            <label className="bc-campo"><span>Forma de pago</span><select disabled={r.estado === 'pagado'} value={r.pago?.forma || ''} onChange={e => cambiar({ pago: { ...(r.pago || {}), forma: e.target.value } }, 'Forma de pago', e.target.value)}><option value="">Elegir…</option>{FORMAS.map(f => <option key={f}>{f}</option>)}</select></label>
            <label className="bc-campo"><span>Banco <em>opcional</em></span><input type="text" disabled={r.estado === 'pagado'} defaultValue={r.pago?.banco || ''} onBlur={e => e.target.value !== (r.pago?.banco || '') && cambiar({ pago: { ...(r.pago || {}), banco: e.target.value } }, 'Banco', e.target.value)} /></label>
            <label className="bc-campo"><span>N.º de cheque <em>opcional</em></span><input type="text" disabled={r.estado === 'pagado'} defaultValue={r.pago?.cheque || ''} onBlur={e => e.target.value !== (r.pago?.cheque || '') && cambiar({ pago: { ...(r.pago || {}), cheque: e.target.value } }, 'N.º de cheque', e.target.value)} /></label>
            <label className="bc-campo"><span>Visado en el Ministerio <em>opcional</em></span><input type="date" disabled={r.estado === 'pagado'} value={r.visado || ''} onChange={e => cambiar({ visado: e.target.value }, 'Fecha del visado', fechaTxt(e.target.value))} /></label>
          </div>
          {r.estado === 'aprobado' && <div className="rm-acciones" style={{ justifyContent: 'flex-start' }}><button className="pl-btn-save" disabled={!r.pago?.fecha || !r.pago?.forma} onClick={() => setConfirmar('pagar')}><Check size={14} /> Marcar como pagado</button>{(!r.pago?.fecha || !r.pago?.forma) && <span className="bc-tenue" style={{ fontSize: 12.5 }}>Falta la fecha y la forma de pago. El resto se completa después.</span>}</div>}
        </section>
      )}

      <section className="cfg-card">
        <h2 className="cfg-tit">6 · La ficha</h2>
        <p className="cfg-desc" style={{ margin: 0 }}>La ficha no se toca desde aquí (está en producción): la baja en la ficha llega con los desarrolladores. Mientras tanto, Remuneración ya lo saca de las planillas siguientes.</p>
      </section>

      <section className="cfg-card">
        <h2 className="cfg-tit">Historial</h2>
        <ul className="ae-hist">{(r.historial || []).map((h, i) => <li key={i}><b>{h.que}</b> · {h.quien} · {fechaTxt(h.cuando.slice(0, 10))}{h.detalle?.map((d, j) => <div key={j} className="bc-tenue">{d}</div>)}</li>)}</ul>
      </section>

      {confirmar && (
        <VentanaConfirmar
          titulo={{ aprobar: 'Aprobar el finiquito', pagar: 'Marcar como pagado', anular: 'Anular el retiro', sinFiniquito: 'Cerrar sin finiquito', reabrir: 'Reabrir el finiquito' }[confirmar]}
          no="Cancelar" si={{ aprobar: 'Aprobar', pagar: 'Marcar pagado', anular: 'Anular', sinFiniquito: 'Cerrar', reabrir: 'Reabrir' }[confirmar]}
          peligro={confirmar === 'anular'} onNo={() => setConfirmar(null)} onSi={ejecutar}>
          <p style={{ margin: 0 }}>{{
            aprobar: `Quedan fijos los números: a pagar Bs ${bs(fin?.aPagar)}. Después se registra el pago.`,
            pagar: 'El retiro queda cerrado. Se puede ver, pero ya no se cambia.',
            anular: 'El retiro se anula y la persona vuelve a entrar a las planillas. Queda en el historial.',
            sinFiniquito: fin?.corresponde ? 'Le corresponde finiquito: ¿la empresa decidió no generarlo? Se cobra solo lo del mes en la planilla.' : 'Con menos de 90 días no corresponde finiquito. Se cobra solo lo del mes en la planilla.',
            reabrir: 'El finiquito vuelve a borrador y se recalcula con los datos de hoy.',
          }[confirmar]}</p>
        </VentanaConfirmar>
      )}
      {pendiente && fin && (() => {
        const d = finCon(pendiente.cambio)
        const dif = Math.round((d.aPagar - fin.aPagar) * 100) / 100
        return (
          <VentanaConfirmar titulo="Cambiar el finiquito" no="No, dejarlo como está" si="Sí, cambiar" peligro={dif < 0} onNo={() => setPendiente(null)}
            onSi={() => { cambiar(pendiente.cambio, pendiente.que.replace(/^Cambiar /, 'Cambió ').replace(/^Quitar /, 'Quitó '), pendiente.detalle); setPendiente(null) }}>
            <p style={{ margin: '0 0 8px' }}><b>{pendiente.que}</b>{pendiente.detalle && !pendiente.que.includes(pendiente.detalle) ? `: ${pendiente.detalle}` : ''}</p>
            <p style={{ margin: 0 }}>A pagar: <s className="bc-tenue">Bs {bs(fin.aPagar)}</s> → <b>Bs {bs(d.aPagar)}</b> {dif ? <span className={dif < 0 ? 'ag-rojo' : ''}>({dif > 0 ? '+' : '−'}Bs {bs(Math.abs(dif))})</span> : <span className="bc-tenue">(no cambia)</span>}</p>
            <p className="bc-tenue" style={{ margin: '8px 0 0', fontSize: 12.5 }}>Queda en el historial. Mientras el finiquito esté en borrador se puede volver a cambiar.</p>
          </VentanaConfirmar>
        )
      })()}
      {aviso}
    </div>
  )
}

/* OTROS INGRESOS PACTADOS Y DEDUCCIONES LIBRES (Fabiola, 21/11). */
function OtrosRenglones({ r, cambiar, pedir }) {
  const [tipo, setTipo] = useState(null)
  const [concepto, setConcepto] = useState('')
  const [monto, setMonto] = useState('')
  const lista = k => r[k] || []
  const agregar = () => {
    const k = tipo === 'ing' ? 'otrosIngresos' : 'deducciones'
    const v = Number(String(monto).replace(/\./g, '').replace(',', '.'))
    if (!concepto.trim() || !(v > 0)) return
    cambiar({ [k]: [...lista(k), { concepto: concepto.trim(), monto: v }], estado: r.estado === 'avisado' ? 'borrador' : r.estado }, tipo === 'ing' ? 'Agregó un ingreso pactado' : 'Agregó una deducción', `${concepto.trim()}: Bs ${bs(v)}`)
    setTipo(null); setConcepto(''); setMonto('')
  }
  const quitar = (k, i) => pedir({ [k]: lista(k).filter((_, j) => j !== i) }, `${k === 'otrosIngresos' ? 'Quitar el ingreso pactado' : 'Quitar la deducción'} «${lista(k)[i]?.concepto}» (Bs ${bs(lista(k)[i]?.monto)})`, lista(k)[i]?.concepto)
  return (
    <div style={{ marginTop: 10 }}>
      {['otrosIngresos', 'deducciones'].map(k => lista(k).map((x, i) => <div key={k + i} className="bc-tenue" style={{ fontSize: 12.5 }}>{k === 'otrosIngresos' ? 'Ingreso pactado' : 'Deducción'}: {x.concepto} · Bs {bs(x.monto)} <button type="button" className="bc-link ag-rojo" onClick={() => quitar(k, i)}>Quitar</button></div>))}
      {tipo ? (
        <div className="re-otro">
          <input type="text" placeholder={tipo === 'ing' ? 'Por ejemplo: 3 sueldos pactados por la renuncia' : 'Por ejemplo: equipo no devuelto'} value={concepto} onChange={e => setConcepto(e.target.value)} />
          <input type="text" inputMode="decimal" placeholder="Bs" value={monto} onChange={e => setMonto(e.target.value)} style={{ width: 110 }} />
          <button className="pl-btn-save bc-chico" onClick={agregar}>Agregar</button>
          <button className="pl-btn-cancel bc-chico" onClick={() => setTipo(null)}>Cancelar</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          <button type="button" className="bc-link" onClick={() => setTipo('ing')}><Plus size={13} /> Otro ingreso pactado</button>
          <button type="button" className="bc-link" onClick={() => setTipo('ded')}><Plus size={13} /> Una deducción</button>
        </div>
      )}
    </div>
  )
}

/* LA CONFIGURACIÓN: año de 360 o 365, método con quinquenio, RC-IVA de la vacación y el bono. */
function VentanaConfigRetiros({ onCerrar }) {
  const [cfg, setCfg] = useConfigRetiros()
  const { currentUser } = useUser()
  const c0 = { ...CONFIG_RETIROS_INICIAL, ...(cfg || {}) }
  const [c, setC] = useState(c0)
  const cambios = [c.anio !== c0.anio && `Año: ${c0.anio} → ${c.anio} días`, c.metodo !== c0.metodo && `Con quinquenio cobrado: método ${c0.metodo} → ${c.metodo}`,
    c.rcVacacion !== c0.rcVacacion && `RC-IVA de la vacación: ${RC_VACACION[c0.rcVacacion].t} → ${RC_VACACION[c.rcVacacion].t}`,
    c.bonoProrrateo !== c0.bonoProrrateo && `Bono en el mes del retiro: ${c0.bonoProrrateo === true ? 'se prorratea' : c0.bonoProrrateo === false ? 'va entero' : 'sin elegir'} → ${c.bonoProrrateo ? 'se prorratea' : 'va entero'}`].filter(Boolean)
  return (
    <VentanaConfirmar titulo="Configuración de retiros" no="Cancelar" si="Guardar" peligro={false} onNo={onCerrar}
      onSi={() => { if (cambios.length) setCfg({ ...c, historial: [{ cuando: ahora(), quien: currentUser.name, cambios }, ...(c0.historial || [])] }); onCerrar() }}>
      <div className="bc-campo"><span>Año para los días</span>
        <div className="hf-rubros">{[[360, '360 días (formato del Ministerio)'], [365, '365 días']].map(([v, t]) => <label key={v} className={`hf-rubro${c.anio === v ? ' on' : ''}`}><input type="radio" checked={c.anio === v} onChange={() => setC({ ...c, anio: v })} /><span>{t}</span></label>)}</div>
      </div>
      <div className="bc-campo"><span>Si ya cobró un quinquenio, la indemnización se cuenta</span>
        <div className="hf-rubros">{[['A', 'Desde el último quinquenio'], ['B', 'Desde el ingreso, restando lo cobrado']].map(([v, t]) => <label key={v} className={`hf-rubro${c.metodo === v ? ' on' : ''}`}><input type="radio" checked={c.metodo === v} onChange={() => setC({ ...c, metodo: v })} /><span>{t}</span></label>)}</div>
      </div>
      <label className="bc-campo"><span>RC-IVA de la vacación</span>
        <select value={c.rcVacacion} onChange={e => setC({ ...c, rcVacacion: e.target.value })}>{Object.entries(RC_VACACION).map(([k, x]) => <option key={k} value={k}>{x.t}</option>)}</select>
        <small className="bc-tenue">{RC_VACACION[c.rcVacacion].d}. Pendiente de confirmar cuál va de fábrica.</small>
      </label>
      <div className="bc-campo"><span>El bono de antigüedad en el mes del retiro</span>
        <div className="hf-rubros">{[[true, 'Se prorratea por los días'], [false, 'Va entero']].map(([v, t]) => <label key={String(v)} className={`hf-rubro${c.bonoProrrateo === v ? ' on' : ''}`}><input type="radio" checked={c.bonoProrrateo === v} onChange={() => setC({ ...c, bonoProrrateo: v })} /><span>{t}</span></label>)}</div>
        <small className="bc-tenue">Política de cada empresa: sin opción de fábrica.</small>
      </div>
      {cambios.length > 0 && <ul style={{ margin: '8px 0 0 18px', padding: 0, fontSize: 13 }}>{cambios.map(x => <li key={x}>{x}</li>)}</ul>}
    </VentanaConfirmar>
  )
}

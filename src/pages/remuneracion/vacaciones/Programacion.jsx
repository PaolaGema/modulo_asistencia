import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { acumula, acumulaTxt, cuentaDias, dec, masDias, papeletasNuevas, r5 } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { BuscarPersona } from '../descuentosComunes'
import { AnioCalendario, BarraAcc, Chip, Miga, Per, RAIZ, fd, fechasTxt, fk, ft, nombre1, nuevoId, useVac, useVer } from './comunes'
import { proximoLunes, seCruza } from './Registrar'
import '../remuneracion.css'
import { TablaPaginada } from '../../asistenciaPro/comunes'
import './vacaciones.css'

/* VACACIONES › PROGRAMACIÓN (aviso 23): el plan del año. RRHH (o el jefe) programa con anticipación.
   Aprobada, la persona la confirma desde su celular; si no la confirma, se anula sola y los días vuelven
   al saldo. Arriba, la franja del plan: cuántos ya tienen algo programado, en qué paso está cada uno y
   quién falta. Se ve en lista o en calendario.
   11/12/2026 (aviso 26): «sin programar» ya no lista nombres sueltos (se repetían: «Adriana, Adriana»);
   dice cuántos son y «Ver quiénes» abre la lista de los que faltan, con su saldo y «Programar». */
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

export const anioPlanDe = hoy => (Number(hoy.slice(5, 7)) >= 10 ? Number(hoy.slice(0, 4)) + 1 : Number(hoy.slice(0, 4)))
const vivo = v => !['anulada', 'rechazada', 'cancelada'].includes(v.estado)

/* El cumplimiento de un año: lo programado frente a lo tomado de eso programado. */
export function cumplimiento(vacs, anio, hoy) {
  const prg = vacs.filter(v => v.origen === 'programacion' && v.desde.startsWith(String(anio)) && !['rechazada', 'cancelada'].includes(v.estado))
  const programados = prg.reduce((a, v) => a + v.dias, 0)
  const tomados = prg.filter(v => ['aprobada', 'confirmada'].includes(v.estado) && v.hasta < hoy).reduce((a, v) => a + v.dias, 0)
  return { programados, tomados, pct: programados ? Math.round(100 * tomados / programados) : null }
}

export default function Programacion() {
  const V = useVac()
  const { gente, porPersona, kdx, vacs, cfg, hoy } = V
  const navigate = useNavigate()
  const [ver] = useVer(cfg)
  const [vista, setVista] = useState('lista')
  const [anio, setAnio] = useState(anioPlanDe(hoy))
  const [estado, setEstado] = useState('')
  const [unidad, setUnidad] = useState('')
  const est = v => V.estadoDe(v)[0]
  const prg = vacs.filter(v => v.origen === 'programacion' && porPersona.has(v.personaId)).sort((a, b) => a.desde.localeCompare(b.desde))
  const plan = prg.filter(v => v.desde.startsWith(String(anio)) && vivo(v))
  const cand = gente.filter(g => kdx.get(g.p.id)?.cumplioAnio)
  const conPlan = cand.filter(g => plan.some(v => v.personaId === g.p.id))
  const faltan = cand.filter(g => !conPlan.includes(g))
  const etapa = g => { const m = plan.filter(v => v.personaId === g.p.id); return m.some(v => v.estado === 'pendiente') ? 'pend' : m.some(v => est(v).includes('falta')) ? 'falta' : 'conf' }
  const c = e => conPlan.filter(g => etapa(g) === e).length
  const w = x => `${cand.length ? (100 * x / cand.length).toFixed(1) : 0}%`
  const antes = cumplimiento(vacs, anio - 1, hoy)
  const vencidas = prg.filter(v => v.motivo === 'Venció sin confirmar' && v.desde.startsWith(String(anio - 1))).length
  const unidades = [...new Set(gente.map(g => g.unidad))].sort()
  const sinPlan = faltan.filter(g => !unidad || g.unidad === unidad)
  const lista = prg.filter(v => (!unidad || porPersona.get(v.personaId)?.unidad === unidad)
    && (!estado || (estado === 'pend' ? v.estado === 'pendiente' : estado === 'falta' ? est(v).includes('falta') : estado === 'conf' ? v.estado === 'confirmada' : v.estado === 'anulada')))
  const anios = [Number(hoy.slice(0, 4)), Number(hoy.slice(0, 4)) + 1]

  return (
    <div className="content-scroll vc">
      <Miga items={[['Programación']]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Programación · el plan del año</h1><p className="pl-subtitle">RRHH (o el jefe) programa con anticipación. Aprobada, la persona la confirma desde su celular{cfg.confirmar ? `; si no la confirma ${cfg.diasVence} días antes del inicio, se anula sola y los días vuelven al saldo` : ''}.</p></div>
        <div className="vc-acciones">
          <Link className="pl-btn-cancel" to={`${RAIZ}/programacion/lote`}>Programar por lote (Excel)</Link>
          <Link className="pl-btn-cancel" to={`${RAIZ}/reportes/plan?anio=${anio}`}>Cumplimiento del plan</Link>
          <Link className="pl-btn-save" to={`${RAIZ}/programacion/nueva`}><Plus size={14} /> Programar</Link>
        </div>
      </div>
      <div className="vc-plan">
        <div><b>Plan de vacaciones {anio}</b> <select value={anio} onChange={e => setAnio(Number(e.target.value))} style={{ marginLeft: 6, border: '1px solid var(--border-dark)', borderRadius: 7, padding: '2px 6px', background: 'var(--surface-card)', color: 'var(--text-heading)' }}>{anios.map(a => <option key={a}>{a}</option>)}</select>
          <div className="barrita"><span style={{ width: w(c('conf')), background: 'var(--vc-verde)' }} /><span style={{ width: w(c('falta')), background: '#93b7f5' }} /><span style={{ width: w(c('pend')), background: '#f6c26b' }} /></div>
          <small><b style={{ color: 'var(--text-heading)' }}>{conPlan.length} de {cand.length}</b> personas con vacaciones programadas · {c('pend')} por aprobar · {c('falta')} por confirmar · {plural(c('conf'), 'confirmada', 'confirmadas')}
            {faltan.length > 0 && <> · <b className="vc-ambar">{plural(faltan.length, 'persona sin programar', 'personas sin programar')}</b> <button type="button" className="vc-link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 'inherit' }} onClick={() => { setVista('lista'); setEstado('sin') }}>Ver quiénes ›</button></>}
            <br />Cuentan quienes ya cumplieron el año.{vencidas ? ` Vencidas sin confirmar en ${anio - 1}: ${vencidas}.` : ''}{antes.pct != null ? ` Cumplimiento del plan ${anio - 1}: ${antes.pct} %.` : ''}</small>
        </div>
        <div className="vc-acciones">{faltan.length > 0 && <Link className="pl-btn-save" to={`${RAIZ}/programacion/nueva?persona=${faltan[0].p.id}`}>Programar a quien falta ({faltan.length})</Link>}</div>
      </div>
      <div className="vc-filtros">
        <div className="bc-seg corto">{[['lista', 'Lista'], ['calendario', `Calendario ${anio}`]].map(([x, t]) => <button key={x} type="button" className={vista === x ? 'on' : ''} onClick={() => setVista(x)}>{t}</button>)}</div>
        {vista === 'lista' && <select value={estado} onChange={e => setEstado(e.target.value)}><option value="">● Todos los estados</option><option value="pend">Por aprobar</option><option value="falta">Falta confirmar</option><option value="conf">Confirmadas</option><option value="anul">Anuladas</option><option value="sin">Sin programar ({faltan.length})</option></select>}
        <select value={unidad} onChange={e => setUnidad(e.target.value)}><option value="">Todas las unidades</option>{unidades.map(u => <option key={u}>{u}</option>)}</select>
      </div>
      {vista === 'lista' && estado === 'sin' ? (
        <TablaPaginada lista={sinPlan} clave={`sin|${unidad}`} nombre="colaboradores" nombreUno="colaborador">{enPagina => <div className="vc-tw"><table>
          <thead><tr><th>Colaborador</th><th>Unidad</th><th className="num">Saldo hoy</th><th /></tr></thead>
          <tbody>
            {enPagina.map(g => (
              <tr key={g.p.id} className="clic" onClick={() => navigate(`${RAIZ}/programacion/nueva?persona=${g.p.id}`)}>
                <td><Per persona={g.p} /></td><td>{g.unidad}</td><td className="num">{fk(kdx.get(g.p.id).saldo, kdx.get(g.p.id), ver)}</td>
                <td style={{ whiteSpace: 'nowrap' }}><span className="pl-btn-save bc-chico">Programar ›</span></td>
              </tr>
            ))}
            {!sinPlan.length && <tr><td colSpan={4} className="vc-tenue" style={{ textAlign: 'center', padding: 22 }}>Todos los que cumplieron el año tienen algo programado en {anio}.</td></tr>}
          </tbody>
        </table></div>}</TablaPaginada>
      ) : vista === 'calendario'
        ? <AnioCalendario gente={gente.filter(g => !unidad || g.unidad === unidad)} vacs={vacs} kdx={kdx} anio={anio} ver={ver} estadoDe={V.estadoDe} conBoton />
        : (
          <TablaPaginada lista={lista} clave={`${estado}|${unidad}|${anio}`} nombre="vacaciones" nombreUno="vacación">{enPagina => <div className="vc-tw"><table>
            <thead><tr><th>Colaborador</th><th>Fechas</th><th className="num">Días</th><th>Retorno</th><th>Estado</th><th>Qué falta</th><th /></tr></thead>
            <tbody>
              {enPagina.map(v => (
                <tr key={v.id} className="clic" onClick={() => navigate(v.estado === 'pendiente' ? `${RAIZ}/solicitudes/${v.id}` : `${RAIZ}/todas/${v.id}`)}>
                  <td><Per persona={porPersona.get(v.personaId).p} /></td>
                  <td>{fechasTxt(v)}<span className="vc-rs">{v.desde.slice(0, 4)}{v.nota ? ` · ${v.nota}` : ''}</span></td>
                  <td className="num">{dec(v.dias, v.dias % 1 ? 1 : 0)}</td><td>{fd(v.retorno)}</td><td><Chip est={V.estadoDe(v)} /></td>
                  <td style={{ fontSize: 12.5 }}>{v.estado === 'pendiente' ? 'Que la aprueben' : est(v).includes('falta') ? `Que la confirme · se anula el ${ft(v.vence)} si no` : v.estado === 'anulada' ? <span className="vc-tenue">{v.motivo}</span> : '—'}</td>
                  <td>{v.estado === 'pendiente' ? <span className="pl-btn-save bc-chico">Revisar ›</span> : <span className="vc-tenue">Ver ›</span>}</td>
                </tr>
              ))}
              {!lista.length && <tr><td colSpan={7} className="vc-tenue" style={{ textAlign: 'center', padding: 22 }}>{prg.length ? 'Nada en este estado.' : 'Todavía no hay vacaciones programadas. Use «Programar» o «Programar por lote (Excel)».'}</td></tr>}
            </tbody>
          </table></div>}</TablaPaginada>
        )}
      {V.aviso}
    </div>
  )
}

/* PROGRAMAR (pantalla completa): una o varias vacaciones para una persona. El saldo se encadena: lo
   que queda después de una fila es lo que tiene antes de la siguiente. */
export function Programar() {
  const [sp] = useSearchParams()
  const V = useVac()
  const { gente, kdx, vacs, cfg, hoy } = V
  const [ver] = useVer(cfg)
  const ini = sp.get('persona')
  const lunes = proximoLunes(masDias(hoy, 28))
  const [pid, setPid] = useState(ini ? Number(ini) || ini : null)
  const [modo, setModo] = useState('aprobacion')
  const [filas, setFilas] = useState([{ desde: lunes, hasta: masDias(lunes, 4), nota: '' }])
  const g = gente.find(x => x.p.id === pid)
  const k = g ? kdx.get(g.p.id) : null
  // El saldo encadenado: cada fila parte de lo que dejó la anterior.
  // Los días y el retorno con el calendario de feriados de la empresa (aviso 26).
  const cuentas = filas.map(f => cuentaDias(f.desde, f.hasta, cfg))
  const totales = cuentas.map(x => x.total)
  const antesDe = totales.reduce((acc, d) => [...acc, r5(acc[acc.length - 1] - d)], [k?.saldo || 0])
  const calc = filas.map((f, i) => {
    const d = totales[i], a = antesDe[i], s = antesDe[i + 1]
    const err = !f.desde || !f.hasta ? 'Faltan las fechas' : f.hasta < f.desde ? '«Hasta» es antes que «Desde»' : f.desde <= hoy ? 'Solo se programa a futuro' : !d ? 'Sin días hábiles' : g && seCruza(vacs, g.p.id, f.desde, f.hasta) ? `Se cruza con ${fechasTxt(seCruza(vacs, g.p.id, f.desde, f.hasta))}` : filas.some((o, j) => j < i && o.desde && o.hasta && o.desde <= f.hasta && o.hasta >= f.desde) ? `Se cruza con la fila ${filas.findIndex((o, j) => j < i && o.desde <= f.hasta && o.hasta >= f.desde) + 1}` : null
    return { ...f, d, r: cuentas[i].retorno, fer: cuentas[i].feriados, a, b: s, i, err }
  })
  const ok = calc.filter(f => !f.err)
  const setFila = (i, c) => setFilas(prev => prev.map((f, j) => (j === i ? { ...f, ...c } : f)))
  const falta = !g ? 'Elija a la persona' : !ok.length ? 'Ninguna fila está lista' : calc.some(f => f.err) ? 'Corrija las filas marcadas' : null

  function guardar() {
    if (falta) return
    const auto = modo === 'ahora'
    const paps = papeletasNuevas(V.movs, hoy.slice(0, 4), ok.length)
    V.agregar(ok.map((f, j) => ({
      id: nuevoId(), personaId: g.p.id, tipo: 'tomada', origen: 'programacion', forma: 'dias', desde: f.desde, hasta: f.hasta, dias: f.d, retorno: f.r, feriados: f.fer, nota: f.nota.trim(), pap: paps[j],
      estado: auto ? 'aprobada' : 'pendiente', vence: masDias(f.desde, -cfg.diasVence), excepcion: auto && f.b < 0 ? true : undefined, creado: ahora(), por: V.yo,
      eventos: [V.evento('Programación', f.nota.trim() || (auto ? '' : 'Enviada a aprobación')), ...(auto ? [V.evento('Aprobación', 'Aprobada al programar')] : [])],
    })), `${ok.length} ${ok.length === 1 ? 'vacación programada' : 'vacaciones programadas'} para ${nombre1(g.p)}${auto ? (cfg.confirmar ? ': le llega para confirmarla' : '') : ': van a aprobación'}.`, `${RAIZ}/programacion`)
  }

  return (
    <div className="content-scroll vc">
      <Miga items={[['Programación', `${RAIZ}/programacion`], ['Programar vacaciones']]} />
      <div className="vc-cabeza"><div><h1 className="pl-title">Programar vacaciones</h1><p className="pl-subtitle">Una o varias vacaciones para una persona. El saldo se encadena: lo que queda después de una fila es lo que tiene antes de la siguiente.</p></div></div>
      <div className="vc-card" style={{ marginBottom: 14 }}>
        <div className="dc-dos">
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={pid} onCambio={setPid} /></div>
          {g && <div className="bc-campo"><span>Datos</span><div style={{ fontSize: 13 }}>{g.p.cargo}{k.ingreso ? ` · ingresó el ${ft(k.ingreso)}` : ''}<br /><span className="vc-tenue">Saldo hoy {fk(k.saldo, k, ver)} días{acumula(k, V.cfg.avisoGestiones) ? <> · <span className="vc-ambar">{acumulaTxt(V.cfg.avisoGestiones)}</span></> : ''} · <Link to={`${RAIZ}/saldos/${g.p.id}`} className="vc-link">ver su kárdex</Link></span></div></div>}
        </div>
      </div>
      <div className="vc-tw"><table>
        <thead><tr><th>#</th><th>Desde</th><th>Hasta</th><th>Retorno</th><th className="num">Saldo antes</th><th className="num">Días</th><th className="num">Saldo después</th><th>Comentario</th><th /></tr></thead>
        <tbody>
          {calc.map(f => (
            <tr key={f.i} className={f.err ? 'f-error' : ''}>
              <td>{f.i + 1}</td>
              <td><input type="date" value={f.desde} onChange={e => setFila(f.i, { desde: e.target.value })} className="vc-in" /></td>
              <td><input type="date" value={f.hasta} min={f.desde || undefined} onChange={e => setFila(f.i, { hasta: e.target.value })} className="vc-in" /></td>
              <td>{fd(f.r)}</td>
              <td className="num">{g ? fk(f.a, k, ver) : '—'}</td>
              <td className="num">{dec(f.d, f.d % 1 ? 1 : 0)}{f.fer?.length > 0 && <span className="vc-rs vc-tenue">sin {f.fer.length === 1 ? 'el feriado' : `${f.fer.length} feriados`} {f.fer.map(x => fd(x)).join(', ')}</span>}</td>
              <td className="num">{g ? <b className={f.b < 0 ? 'vc-rojo' : ''}>{fk(f.b, k, ver)}</b> : '—'}{f.err && <span className="vc-rs vc-rojo">{f.err}</span>}</td>
              <td><input type="text" value={f.nota} placeholder="opcional" onChange={e => setFila(f.i, { nota: e.target.value })} className="vc-in" /></td>
              <td>{filas.length > 1 && <button type="button" className="vc-link" onClick={() => setFilas(prev => prev.filter((_, j) => j !== f.i))}>Quitar</button>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div style={{ margin: '10px 0 16px' }}><button type="button" className="pl-btn-cancel bc-chico" onClick={() => setFilas(prev => [...prev, { desde: '', hasta: '', nota: '' }])}>+ Agregar otra</button></div>
      <div className="vc-card"><div className="bc-campo"><span>Al guardar</span>
        <div className="vc-radio">
          <label className={modo === 'aprobacion' ? 'on' : ''}><input type="radio" checked={modo === 'aprobacion'} onChange={() => setModo('aprobacion')} /> Enviar a aprobación</label>
          <label className={modo === 'ahora' ? 'on' : ''}><input type="radio" checked={modo === 'ahora'} onChange={() => setModo('ahora')} /> Aprobar automáticamente <span className="vc-tenue">(tiene permiso)</span></label>
        </div>
        <small>{modo === 'aprobacion' ? 'Le llega a quien aprueba (Configuración › C).' : ''}{cfg.confirmar ? ` Aprobada, ${g ? nombre1(g.p) : 'la persona'} la confirma desde su celular; si no la confirma ${cfg.diasVence} días antes del inicio, se anula sola.` : ' Aprobada ya vale: no hace falta que la confirme.'}</small>
      </div></div>
      <BarraAcc msg={falta || `${ok.length} ${ok.length === 1 ? 'vacación' : 'vacaciones'} · ${dec(ok.reduce((a, f) => a + f.d, 0), 0)} días`}>
        <Link className="pl-btn-cancel" to={`${RAIZ}/programacion`}>Cancelar</Link>
        <button type="button" className="pl-btn-save" disabled={!!falta} onClick={guardar}>Guardar</button>
      </BarraAcc>
      {V.aviso}
    </div>
  )
}

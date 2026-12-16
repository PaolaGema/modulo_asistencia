import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, PencilLine, Lock } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, fmtCuando } from '../../data/asistenciaPro/util'
import { fmtMMSS, fmtHHMM, fmtFalta, horaDeTs } from '../../data/asistenciaPro/motor'
import { Cabecera, Modal, Campo, PersonaCelda, EstadoProceso, Vacio, Etiqueta, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › REVISAR ASISTENCIA DE UN COLABORADOR ─────────────────────────────────────
   El corazón del módulo (informe SALAR, §8). Una fila por jornada con lo PROGRAMADO al lado de lo
   EFECTIVO, y cada resultado en dos columnas: CAL (lo que calculó el motor, no se toca) y EFE (lo
   que va a la planilla). RR.HH. ajusta EFE con un motivo; CAL queda como respaldo y el ajuste se
   pinta en azul. Con el período cerrado todo es de solo lectura. */

const mmss = seg => fmtMMSS(seg)
const leerMMSS = t => { const [m, s] = String(t).split(':').map(Number); return (m || 0) * 60 + (s || 0) }
const leerHHMM = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }

export default function Revisar() {
  const { periodoId, regionalId, colabId } = useParams()
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const periodo = ap.periodos.find(p => p.id === periodoId)
  const pr = ap.procesoDe(periodoId, regionalId)
  const id = ap.personas.find(x => String(x.id) === colabId)?.id
  const r = useMemo(() => (periodo ? ap.resultadoDe(periodo, id) : null), [ap, periodo, id])
  const [editar, setEditar] = useState(null)

  const gente = ap.personas.filter(p => p.regionalId === regionalId)
  const i = gente.findIndex(p => p.id === id)
  const ir = p => navegar(`/asistencia-pro/procesamiento/${periodoId}/${regionalId}/${p.id}`)
  const volver = () => navegar(`/asistencia-pro/procesamiento?periodo=${periodoId}&regional=${regionalId}`)

  if (!periodo || !r || pr.estado === 'no_iniciado') {
    return <div className="content-scroll"><div className="dc-tarjeta"><Vacio titulo="No hay nada que revisar" texto="El período no existe o todavía no se procesó para esta regional."><button type="button" className="dc-btn" onClick={volver}>Ir a Procesamiento</button></Vacio></div></div>
  }
  const soloLeer = pr.estado === 'cerrado'
  const p = r.persona
  const celda = (cal, efe, fmt, malo = true) => {
    const aj = cal !== efe
    return [
      <td key="c" className={`num borde${cal ? (malo ? ' ap-mal' : '') : ' ap-cero'}`}>{fmt(cal)}</td>,
      <td key="e" className={`num${aj ? ' ap-ajustada' : efe ? (malo ? ' ap-mal' : '') : ' ap-cero'}`}>{fmt(efe)}</td>,
    ]
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <div className="ap-barra">
          <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={volver}><ArrowLeft size={14} /> Procesamiento</button>
          <div className="ap-barra-der ap-navcolab">
            <span className="dc-muted" style={{ fontSize: 12 }}>{i + 1} de {gente.length}</span>
            <button type="button" className="dc-btn dc-btn-sm" disabled={i <= 0} onClick={() => ir(gente[i - 1])} aria-label="Colaborador anterior"><ChevronLeft size={14} /></button>
            <button type="button" className="dc-btn dc-btn-sm" disabled={i >= gente.length - 1} onClick={() => ir(gente[i + 1])} aria-label="Colaborador siguiente"><ChevronRight size={14} /></button>
          </div>
        </div>
        <Cabecera titulo="Revisar asistencia" sub={soloLeer ? 'Período cerrado: solo lectura.' : 'Toca una jornada para ajustar lo que va a la planilla.'} />

        <div className="dc-tarjeta">
          <div className="dc-tarjeta-cab"><PersonaCelda persona={p} sub={`${p.cargo} · ${p.codigo}`} /><EstadoProceso estado={pr.estado} /></div>
          <dl className="ap-info" style={{ margin: 0 }}>
            <div><dt>Período</dt><dd>{periodo.nombre}</dd></div>
            <div><dt>Fechas</dt><dd>{fmtFecha(periodo.inicio)} – {fmtFecha(periodo.fin)}</dd></div>
            <div><dt>Regional · sucursal</dt><dd>{p.regionalNombre} · {p.sucursalNombre}</dd></div>
            <div><dt>Procesado</dt><dd>{fmtCuando(pr.procesadoEl)}</dd></div>
          </dl>
        </div>

        <div className="ap-cifras">
          <div className={`dc-tarjeta ap-cifra${r.efe.falta ? ' alerta' : ''}`}><p>Faltas</p><strong>{fmtFalta(r.efe.falta)}</strong><small>días · CAL {fmtFalta(r.cal.falta)}</small></div>
          <div className={`dc-tarjeta ap-cifra${r.efe.atraso ? ' alerta' : ''}`}><p>Atraso</p><strong>{mmss(r.efe.atraso)}</strong><small>min:seg · CAL {mmss(r.cal.atraso)}</small></div>
          <div className="dc-tarjeta ap-cifra"><p>Abandono</p><strong>{mmss(r.efe.abandono)}</strong><small>min:seg</small></div>
          <div className="dc-tarjeta ap-cifra"><p>Horas extra</p><strong>{fmtHHMM(r.heApr)}</strong><small>aprobadas · potencial {fmtHHMM(r.cal.heMin)}</small></div>
          <div className="dc-tarjeta ap-cifra"><p>Trabajado</p><strong>{fmtHHMM(r.efe.tefMin)}</strong><small>de {fmtHHMM(r.efe.tpMin)} programadas</small></div>
          <div className="dc-tarjeta ap-cifra"><p>Ajustes</p><strong>{r.editadas}</strong><small>jornadas con EFE ≠ CAL</small></div>
        </div>

        <div className="as-table-wrap ap-tabla-scroll">
          <table className="as-table ap-tabla">
            <thead>
              <tr>
                <th rowSpan={2}>Día</th>
                <th colSpan={2} className="grupo">Entrada</th>
                <th colSpan={2} className="grupo">Salida</th>
                <th colSpan={2} className="grupo">Faltas</th>
                <th colSpan={2} className="grupo">Atraso</th>
                <th colSpan={2} className="grupo">Abandono</th>
                <th colSpan={2} className="grupo">Horas extra</th>
                <th rowSpan={2} className="num borde">Rec. noct.</th>
                <th rowSpan={2} className="num">TP</th>
                <th rowSpan={2} className="num">TEF</th>
              </tr>
              <tr>
                <th className="sub num borde">Prog.</th><th className="sub num">Efe.</th>
                <th className="sub num borde">Prog.</th><th className="sub num">Efe.</th>
                <th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde">Pot.</th><th className="sub num">Apr.</th>
              </tr>
            </thead>
            <tbody>
              <tr className="ap-total">
                <td>Totales</td><td className="borde" /><td /><td className="borde" /><td />
                <td className="num borde">{fmtFalta(r.cal.falta)}</td><td className="num">{fmtFalta(r.efe.falta)}</td>
                <td className="num borde">{mmss(r.cal.atraso)}</td><td className="num">{mmss(r.efe.atraso)}</td>
                <td className="num borde">{mmss(r.cal.abandono)}</td><td className="num">{mmss(r.efe.abandono)}</td>
                <td className="num borde">{fmtHHMM(r.cal.heMin)}</td><td className="num">{fmtHHMM(r.heApr)}</td>
                <td className="num borde">{fmtHHMM(r.efe.rnMin)}</td><td className="num">{fmtHHMM(r.efe.tpMin)}</td><td className="num">{fmtHHMM(r.efe.tefMin)}</td>
              </tr>
              {r.filas.map(f => f.sinJornada ? (
                <tr key={f.fecha} className="ap-apagada">
                  <td>{fmtDia(f.fecha)}</td>
                  <td colSpan={15} style={{ fontSize: 12 }}>{f.futuro ? 'Todavía no llega' : f.feriado ? `Feriado · ${f.feriado}` : f.libre ? 'Libre (reprogramado)' : 'Libre'}</td>
                </tr>
              ) : (
                <tr key={`${f.fecha}-${f.n}`} className={soloLeer ? '' : 'ap-clic'} onClick={() => !soloLeer && setEditar(f)} title={f.editada?.motivo ? `Ajuste: ${f.editada.motivo}` : undefined}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDia(f.fecha)}{f.n > 1 ? ' · H2' : ''}{f.feriado && <> <Etiqueta tono="ambar">Feriado</Etiqueta></>}{f.justificada && <div className={`ap-justificada${f.justificada.goce === false ? ' sin-goce' : ''}`}>{f.justificada.texto}{f.justificada.goce === false ? ' · sin goce' : ''}</div>}{f.origen === 'cambio' && <div className="ap-justificada" style={{ color: 'var(--dc-violeta)' }}>Cambio de horario</div>}</td>
                  <td className="num borde">{horaDeTs(f.progEnt)}</td>
                  <td className={`num${f.ent == null ? (f.justificada ? ' ap-cero' : ' ap-mal') : f.atraso ? ' ap-mal' : ' ap-bien'}`}>{f.ent == null ? '—' : horaDeTs(f.ent)}</td>
                  <td className="num borde">{horaDeTs(f.progSal)}</td>
                  <td className={`num${f.sal == null ? (f.justificada ? ' ap-cero' : ' ap-mal') : f.abandono ? ' ap-mal' : ' ap-bien'}`}>{f.sal == null ? '—' : horaDeTs(f.sal)}</td>
                  {celda(f.cal.falta, f.efe.falta, fmtFalta)}
                  {celda(f.cal.atraso, f.efe.atraso, mmss)}
                  {celda(f.cal.abandono, f.efe.abandono, mmss)}
                  <td className={`num borde${f.cal.heMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.cal.heMin)}</td>
                  <td className={`num${f.efe.heApr ? ' ap-ajustada' : ' ap-cero'}`}>{fmtHHMM(f.efe.heApr)}</td>
                  <td className={`num borde${f.rnMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.rnMin)}</td>
                  <td className="num">{fmtHHMM(f.tpMin)}</td>
                  <td className={`num${f.tefMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.tefMin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ap-leyenda">
          <span><i style={{ background: 'var(--dc-azul-bg)' }} /> Ajustado por RR.HH. (EFE distinto de CAL)</span>
          <span>Atraso y abandono en minutos:segundos · Horas extra, TP y TEF en horas:minutos</span>
        </div>
      </div>
      {editar && <AjustarJornada f={editar} periodo={periodo} persona={p} onCerrar={() => setEditar(null)} />}
    </div>
  )
}

function AjustarJornada({ f, periodo, persona, onCerrar }) {
  const ap = useAsistenciaPro()
  const [v, setV] = useState({ falta: String(f.efe.falta), atraso: mmss(f.efe.atraso), abandono: mmss(f.efe.abandono), heApr: fmtHHMM(f.efe.heApr) })
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const marcas = ap.marcacionesDe(persona.id, f.fecha, f.fecha)
  const nuevos = { falta: Number(String(v.falta).replace(',', '.')) || 0, atraso: leerMMSS(v.atraso), abandono: leerMMSS(v.abandono), heApr: leerHHMM(v.heApr) }
  const cambios = Object.keys(nuevos).filter(k => nuevos[k] !== f.efe[k])
  const nombres = { falta: 'faltas', atraso: 'atraso', abandono: 'abandono', heApr: 'horas extra aprobadas' }
  const heMax = f.cal.heMin
  const errorHe = nuevos.heApr > heMax ? `No puede pasar de las ${fmtHHMM(heMax)} potenciales.` : ''

  const fila = (k, label, cal, ph) => (
    <>
      <span>{label}</span>
      <span className="cal">{cal}</span>
      <input className="pl-input" value={v[k]} onChange={e => setV(x => ({ ...x, [k]: e.target.value }))} placeholder={ph} aria-label={`${label} EFE`} />
    </>
  )
  return (
    <Modal titulo="Ajustar jornada" Icono={PencilLine} onCerrar={onCerrar} ancho={560}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!cambios.length || !motivo.trim() || !!errorHe} onClick={() => setConfirmar(true)}>Guardar ajuste</button></>}>
      <PersonaCelda persona={persona} sub={`${fmtDia(f.fecha)} ${fmtFecha(f.fecha)} · jornada ${f.n} · ${horaDeTs(f.progEnt, false)}–${horaDeTs(f.progSal, false)}`} />

      {f.justificada && <div className={`ap-aviso ${f.justificada.goce === false ? '' : 'ok'}`} style={{ marginTop: 14 }}><p>Justificada por <strong>{f.justificada.texto}</strong>{f.justificada.goce === false ? ': sin goce de haber, la falta se mantiene.' : ' (solicitud aprobada).'}</p></div>}
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Marcaciones del día</p>
      <div className="ap-marcas">{marcas.length ? marcas.map(m => <span key={m.key} className="ap-marca">{horaDeTs(m.ts)}</span>) : <span className="dc-muted" style={{ fontSize: 12.5 }}>No marcó.</span>}</div>

      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Lo que va a la planilla</p>
      <div className="ap-efe-grid">
        <span className="cab">Concepto</span><span className="cab" style={{ textAlign: 'right' }}>CAL</span><span className="cab">EFE</span>
        {fila('falta', 'Faltas (días)', fmtFalta(f.cal.falta), '0')}
        {fila('atraso', 'Atraso (mm:ss)', mmss(f.cal.atraso), '00:00')}
        {fila('abandono', 'Abandono (mm:ss)', mmss(f.cal.abandono), '00:00')}
        {fila('heApr', 'Horas extra aprobadas (hh:mm)', `${fmtHHMM(f.cal.heApr)} · pot. ${fmtHHMM(f.cal.heMin)}`, '00:00')}
      </div>
      {errorHe && <p style={{ color: 'var(--dc-rojo)', fontSize: 12, margin: '8px 0 0' }}>{errorHe}</p>}

      <div className="ap-form" style={{ marginTop: 14 }}>
        <Campo label="Motivo del ajuste"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Presentó certificado médico, el jefe autorizó las horas extra, etc." /></Campo>
      </div>

      {f.editada?.traza?.length > 0 && (
        <>
          <p className="ap-modal-sec" style={{ marginTop: 16 }}>Ajustes anteriores</p>
          <ul className="ap-traza">
            {[...f.editada.traza].reverse().map((t, i) => <li key={i}><strong>{Object.keys(t.valores || {}).map(k => nombres[k]).join(', ')}</strong> · {t.por} · {fmtCuando(t.cuando)}<br />{t.motivo}</li>)}
          </ul>
        </>
      )}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Lock} zIndex={1100}
          titulo="¿Guardar el ajuste?"
          descripcion={`Cambia ${cambios.map(k => nombres[k]).join(', ')} de ${persona.name} el ${fmtFecha(f.fecha)}. Lo calculado (CAL) queda como respaldo y el ajuste queda con tu nombre y el motivo.`}
          textoConfirmar="Sí, guardar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.editarEfe(periodo.id, persona.id, f.fecha, f.n, Object.fromEntries(cambios.map(k => [k, nuevos[k]])), motivo.trim(), f.cal); onCerrar() }} />
      )}
    </Modal>
  )
}


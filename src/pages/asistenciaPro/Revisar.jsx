import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, PencilLine, Lock, Timer, AlertTriangle } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, fmtCuando, etiquetaTramo } from '../../data/asistenciaPro/util'
import { fmtMMSS, fmtHHMM, fmtFalta, horaDeTs, textoDescuentoAtrasos, sumarDias } from '../../data/asistenciaPro/motor'
import { Modal, Campo, PersonaCelda, EstadoProceso, Vacio, TablaPaginada, Etiqueta, ConfirmarAccionModal } from './comunes'
import { EstadoSolicitud, ModoEnvio, CampoClasificacion } from './solicitudesComunes'
import QuienAsume from './QuienAsume'
import { Pastillas } from './TablaCierre'
import { nombreMarca } from '../../data/asistenciaPro/reporteDias'
import { conProblema, sinAprobar } from '../../data/asistenciaPro/cierre'
import { ASUME_EMPRESA, asumeDe, asumeListo } from '../../data/asistenciaPro/clientes'
import { quienAprueba, avisoLimite } from '../../data/asistenciaPro/textos'
import { useAvisoHE } from '../../hooks/useAvisoHE'
import './procesamiento.css'

/* ── ASISTENCIA PRO › REVISAR ASISTENCIA DE UN COLABORADOR ─────────────────────────────────────
   El corazón del módulo (informe SALAR, §8). Una fila por jornada con lo PROGRAMADO al lado de lo
   EFECTIVO, y cada resultado en dos columnas: CAL (lo que calculó el motor, no se toca) y EFE (lo
   que va a la planilla). RR.HH. ajusta EFE con un motivo; CAL queda como respaldo y el ajuste se
   pinta en azul. Con el período cerrado todo es de solo lectura.
   Desde el 17 dic 2026, la HE POTENCIAL de un día sin horas extra pedidas se puede CONVERTIR en una
   solicitud desde aquí («Convertir en horas extra»): se envía a aprobación o se aprueba directamente,
   igual que «Ya las trabajó» en Horas extra. */

const mmss = seg => fmtMMSS(seg)
const enHoras = m => (m ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : '0')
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
  const [convertir, setConvertir] = useState(null)
  const [ver, setVer] = useState('problemas') // se queda al pasar de un colaborador a otro

  const gente = ap.personas.filter(p => p.regionalId === regionalId)
  const i = gente.findIndex(p => p.id === id)
  const ir = p => navegar(`/asistencia-pro/procesamiento/${periodoId}/${regionalId}/${p.id}`)
  const volver = () => navegar(`/asistencia-pro/procesamiento?periodo=${periodoId}&regional=${regionalId}`)

  if (!periodo || !r || pr.estado === 'no_iniciado') {
    return <div className="content-scroll"><div className="dc-tarjeta"><Vacio titulo="No hay nada que revisar" texto="El período no existe o todavía no se procesó para esta regional."><button type="button" className="dc-btn" onClick={volver}>Ir a Procesamiento</button></Vacio></div></div>
  }
  const soloLeer = pr.estado === 'cerrado'
  const p = r.persona
  /* El domingo que pierde también es algo que mirar: sin él, los días de arriba no cuadran con las faltas de la tabla. */
  const domingos = new Map((r.efe.dominicalSemanas || []).map(x => [sumarDias(x.lunes, 6), x.valor]))
  const problemas = r.filas.filter(f => conProblema(f) || domingos.has(f.fecha))
  const nDias = l => new Set(l.map(f => f.fecha)).size
  const cifras = [
    ['A descontar', r.efe.descuentoDias > 0 ? `${fmtFalta(r.efe.descuentoDias)} ${r.efe.descuentoDias <= 1 ? 'día' : 'días'}` : '0', r.efe.descuentoDias > 0],
    ['Atraso', textoDescuentoAtrasos(r.efe.dtoAtraso) || '0', !!textoDescuentoAtrasos(r.efe.dtoAtraso)],
    ...(r.heApr > 0 ? [['Extra aprobadas', enHoras(r.heApr), false]] : []),
    ['De más sin aprobar', enHoras(sinAprobar(r)), false],
  ]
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
        <div className="at-q-card pc-quien">
          <PersonaCelda persona={p} size={54} sub={`Asistencia del ${fmtFecha(periodo.inicio).slice(0, 5)} al ${fmtFecha(periodo.fin).slice(0, 5)}, para la planilla de ${periodo.nombre.toLowerCase()}`} />
          <EstadoProceso estado={pr.estado} />
          <dl>{cifras.map(([t, v, malo]) => <div key={t}><dt>{t}</dt><dd className={malo ? 'pc-rojo' : ''}>{v}</dd></div>)}</dl>
        </div>

        <section className="at-q-card ap-lista">
        <Pastillas aria="Mostrar" valor={ver} onCambio={setVer} items={[['problemas', 'Con problemas', nDias(problemas)], ['todos', 'Todos los días', nDias(r.filas)]]} />
        <TablaPaginada lista={ver === 'problemas' ? problemas : r.filas} clave={`${periodoId}|${colabId}|${ver}`} nombre="jornadas" nombreUno="jornada" vacio={<Vacio Icono={CheckCircle2} titulo="Sin problemas en el mes" texto="No tiene faltas, atrasos ni marcas pendientes." />}>
          {visibles => <table className="as-table ap-tabla ap-reporte pc-junta">
            <thead>
              <tr className="ap-grupos">
                <th aria-hidden="true" />
                <th colSpan={2} className="grupo">Entrada</th>
                <th colSpan={2} className="grupo">Salida</th>
                <th colSpan={2} className="grupo">Faltas</th>
                <th colSpan={3} className="grupo">Atraso</th>
                <th colSpan={2} className="grupo">Abandono</th>
                <th colSpan={2} className="grupo">Horas extra</th>
                <th colSpan={3} className="grupo">Horas</th>
              </tr>
              <tr>
                <th>Día</th><th className="sub num borde">Prog.</th><th className="sub num">Efe.</th>
                <th className="sub num borde">Prog.</th><th className="sub num">Efe.</th>
                <th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde" title="Lo que perdonó la tolerancia de su horario">Toler.</th><th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde">CAL</th><th className="sub num">EFE</th>
                <th className="sub num borde">Pot.</th><th className="sub num">Apr.</th>
                <th className="sub num borde">Rec. noct.</th><th className="sub num">TP</th><th className="sub num">TEF</th>
              </tr>
            </thead>
            <tbody>
              <tr className="ap-total">
                <td>{ver === 'problemas' ? 'Totales del mes' : 'Totales'}</td><td className="borde" /><td /><td className="borde" /><td />
                <td className="num borde">{fmtFalta(r.cal.falta)}</td><td className="num">{fmtFalta(r.efe.falta)}</td>
                <td className="num borde">{mmss(r.filas.reduce((t, f) => t + (f.sinJornada || f.justificada ? 0 : f.graciaSeg || 0), 0))}</td><td className="num borde">{mmss(r.cal.atraso)}</td><td className="num">{mmss(r.efe.atraso)}</td>
                <td className="num borde">{mmss(r.cal.abandono)}</td><td className="num">{mmss(r.efe.abandono)}</td>
                <td className="num borde">{fmtHHMM(r.cal.heMin)}</td><td className="num">{fmtHHMM(r.heApr)}</td>
                <td className="num borde">{fmtHHMM(r.efe.rnMin)}</td><td className="num">{fmtHHMM(r.efe.tpMin)}</td><td className="num">{fmtHHMM(r.efe.tefMin)}</td>
              </tr>
              {visibles.map(f => f.sinJornada ? (
                <tr key={f.fecha} className="ap-apagada">
                  <td>{fmtDia(f.fecha)}</td>
                  <td colSpan={16} style={{ fontSize: 12 }}>{f.futuro ? 'Todavía no llega' : f.feriado ? `Feriado · ${f.feriado}` : f.libre ? 'Libre (reprogramado)' : 'Libre'}{domingos.has(f.fecha) && <span className="pc-rojo"> · Pierde el domingo: {fmtFalta(domingos.get(f.fecha))} de dominical</span>}</td>
                </tr>
              ) : (
                <tr key={`${f.fecha}-${f.n}`} className={soloLeer ? '' : 'ap-clic'} onClick={() => !soloLeer && setEditar(f)} title={f.editada?.motivo ? `Ajuste: ${f.editada.motivo}` : undefined}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDia(f.fecha)}{f.n > 1 ? ` · ${etiquetaTramo(f.n, f.progEnt).toLowerCase()}` : ''}{f.feriado && <> <Etiqueta tono="ambar">Feriado</Etiqueta></>}{/* Una sola marca: por revisar antes del cierre. Si el parámetro la completó con el horario, se dice. */}{f.incompleta && !f.justificada && !f.editada && <> <Etiqueta tono="ambar">{f.completada ? 'Completada con el horario' : `Falta su ${nombreMarca(f.n, f.ent == null ? 'ent' : 'sal', f.tramosDia).toLowerCase()}`}</Etiqueta></>}{f.justificada && <div className={`ap-justificada${f.justificada.goce === false ? ' sin-goce' : ''}`}>{f.justificada.texto}{f.justificada.goce === false ? ' · sin goce' : ''}</div>}{f.origen === 'cambio' && <div className="ap-justificada" style={{ color: 'var(--dc-violeta)' }}>Cambio de horario</div>}</td>
                  <td className="num borde">{horaDeTs(f.progEnt, false)}</td>
                  <td className={`num${f.ent == null ? (f.justificada ? ' ap-cero' : ' ap-mal') : f.atraso ? ' ap-mal' : ' ap-bien'}`}>{f.ent == null ? '—' : horaDeTs(f.ent)}</td>
                  <td className="num borde">{horaDeTs(f.progSal, false)}</td>
                  <td className={`num${f.sal == null ? (f.justificada ? ' ap-cero' : ' ap-mal') : f.abandono ? ' ap-mal' : ' ap-bien'}`}>{f.sal == null ? '—' : horaDeTs(f.sal)}</td>
                  {celda(f.cal.falta, f.efe.falta, fmtFalta)}
                  <td className={`num borde${!f.justificada && f.graciaSeg ? ' ap-bien' : ' ap-cero'}`}>{mmss(f.justificada ? 0 : f.graciaSeg)}</td>
                  {celda(f.cal.atraso, f.efe.atraso, mmss)}
                  {celda(f.cal.abandono, f.efe.abandono, mmss)}
                  <td className={`num borde${f.cal.heMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.cal.heMin)}</td>
                  <td className={`num${f.efe.heApr + f.rnPasa ? ' ap-ajustada' : ' ap-cero'}`}>{fmtHHMM(f.efe.heApr + f.rnPasa)}</td>
                  <td className={`num borde${f.efe.rnMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.efe.rnMin)}</td>
                  <td className="num">{fmtHHMM(f.tpMin)}</td>
                  <td className={`num${f.tefMin ? '' : ' ap-cero'}`}>{fmtHHMM(f.tefMin)}</td>
                </tr>
              ))}
            </tbody>
          </table>}
        </TablaPaginada>
        <div className="ap-leyenda">
          <span><i style={{ background: 'var(--dc-azul-bg)' }} /> Ajustado por RR.HH. (EFE distinto de CAL)</span>
          <span>Atraso y abandono en minutos:segundos · Horas extra, TP y TEF en horas:minutos</span>
        </div>
        </section>
      </div>
      {editar && <AjustarJornada f={editar} periodo={periodo} persona={p} heDia={heDelDia(r, editar.fecha)} onCerrar={() => setEditar(null)} onConvertir={() => { setConvertir(editar); setEditar(null) }} />}
      {convertir && <ConvertirHE f={convertir} persona={p} heDia={heDelDia(r, convertir.fecha)} horario={r.filas.filter(x => x.fecha === convertir.fecha && !x.sinJornada).map(x => `${horaDeTs(x.progEnt, false)}–${horaDeTs(x.progSal, false)}`).join(' · ')} onCerrar={() => setConvertir(null)} />}
    </div>
  )
}

/* La HE potencial de un DÍA (sus dos tramos juntos): las horas extra se piden por día. */
const heDelDia = (r, fecha) => r.filas.filter(x => x.fecha === fecha && !x.sinJornada).reduce((t, x) => t + (x.cal.heMin || 0), 0)
/* Las horas extra vivas de ese día (pedidas, propuestas o aprobadas): con una, no se convierte otra vez. */
const heViva = (ap, colabId, fecha) => ap.solicitudes.find(s => s.tipo === 'he' && s.colabId === colabId && s.desde === fecha && ['pendiente', 'aprobado', 'propuesta'].includes(s.estado))

function AjustarJornada({ f, periodo, persona, heDia, onCerrar, onConvertir }) {
  const ap = useAsistenciaPro()
  const [v, setV] = useState({ falta: fmtFalta(f.efe.falta), atraso: mmss(f.efe.atraso), abandono: mmss(f.efe.abandono), heApr: fmtHHMM(f.efe.heApr) })
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const marcas = ap.marcacionesDe(persona.id, f.fecha, f.fecha)
  const hecha = heViva(ap, persona.id, f.fecha)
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
    <Modal titulo="Ajustar marcas" Icono={PencilLine} onCerrar={onCerrar} ancho={560}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!cambios.length || !motivo.trim() || !!errorHe} onClick={() => setConfirmar(true)}>Guardar ajuste</button></>}>
      <PersonaCelda persona={persona} sub={`${fmtDia(f.fecha)} ${fmtFecha(f.fecha)} ${f.n > 1 ? `· ${etiquetaTramo(f.n, f.progEnt).toLowerCase()} ` : ''}· ${horaDeTs(f.progEnt, false)}–${horaDeTs(f.progSal, false)}`} />

      {f.justificada && <div className={`ap-aviso ${f.justificada.goce === false ? '' : 'ok'}`} style={{ marginTop: 14 }}><p>Justificada por <strong>{f.justificada.texto}</strong>{f.justificada.goce === false ? ': sin goce de haber, la falta se mantiene.' : ' (solicitud aprobada).'}</p></div>}
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Marcaciones del día</p>
      <div className="ap-marcas">{marcas.length ? marcas.map(m => <span key={m.key} className="ap-marca">{horaDeTs(m.ts)}</span>) : <span className="dc-muted" style={{ fontSize: 12.5 }}>No marcó.</span>}</div>

      {/* Horas extra del día: si ya hay una solicitud, su estado; si solo hay potencial, convertirla. */}
      {(hecha || heDia > 0) && (
        <>
          <p className="ap-modal-sec" style={{ marginTop: 16 }}>Horas extra</p>
          {hecha ? (
            <div className="ap-he-linea"><span>{fmtHHMM(hecha.minutos)} h pedidas para este día</span><EstadoSolicitud estado={hecha.estado} /></div>
          ) : (
            <div className="ap-he-linea">
              <span>Las marcaciones muestran <strong>{fmtHHMM(heDia)} h</strong> de más y no hay horas extra pedidas.</span>
              <button type="button" className="dc-btn dc-btn-sm" onClick={onConvertir}><Timer size={14} /> Convertir en horas extra</button>
            </div>
          )}
        </>
      )}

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
            {[...f.editada.traza].reverse().map((t, i) => <li key={i}><strong>{Object.keys(t.valores || {}).map(k => nombres[k]).join(', ') || t.texto}</strong> · {t.por} · {fmtCuando(t.cuando)}{t.motivo && <><br />{t.motivo}</>}</li>)}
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

/* CONVERTIR LA HE POTENCIAL EN HORAS EXTRA: la misma regla que «Ya las trabajó» en Horas extra. Las
   horas vienen llenas con la potencial del día y no pueden pasarla (más el margen de Parámetros);
   se dice para qué fueron y se envía a aprobación o se aprueba directamente. Pendientes, bloquean
   volver a procesar el período hasta que se decidan (BR‑ASP‑020). */
function ConvertirHE({ f, persona, heDia, horario, onCerrar }) {
  const ap = useAsistenciaPro()
  const avisoHE = useAvisoHE()
  const [horas, setHoras] = useState(fmtHHMM(heDia))
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState('enviar')
  const [asume, setAsume] = useState(ASUME_EMPRESA)
  const [clasif, setClasif] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const margen = ap.parametros.generales.toleranciaValidacionHE || 0
  const min = leerHHMM(horas)
  const marcas = ap.marcacionesDe(persona.id, f.fecha, f.fecha)
  const errores = []
  if (min > heDia + margen) errores.push(`No pueden pasar de las ${fmtHHMM(heDia)} que muestran las marcaciones${margen ? ` más ${margen} min de margen` : ''}.`)
  if (heViva(ap, persona.id, f.fecha)) errores.push('Ya hay horas extra pedidas o propuestas para ese día.')
  const listo = min > 0 && obs.trim().length >= 4 && !errores.length && asumeListo(asume)
  const reparto = asumeDe(asume, ap.parametros.clientes.lista)
  return (
    <Modal titulo="Convertir en horas extra" Icono={Timer} onCerrar={onCerrar} ancho={520}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'}</button></>}>
      <PersonaCelda persona={persona} sub={`${fmtDia(f.fecha)} ${fmtFecha(f.fecha)}`} />
      <div className="ap-saldo" style={{ marginTop: 14 }}>
        <span>Horario<strong>{horario}</strong></span>
        <span>Marcó<strong>{marcas.map(m => horaDeTs(m.ts, false)).join(' · ') || 'Nada'}</strong></span>
        <span>Potencial<strong>{fmtHHMM(heDia)} h</strong></span>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Horas extra (hh:mm)" ancho={180}><input className="pl-input" value={horas} onChange={e => setHoras(e.target.value)} placeholder="01:00" /></Campo>
      </div>
      {ap.parametros.clientes.activo && <QuienAsume valor={asume} onCambio={setAsume} minutos={min} />}
      <CampoClasificacion valor={clasif} onCambio={setClasif} />
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Para qué fueron"><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} placeholder="Cierre de inventario, entrega de pedidos…" /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Timer} zIndex={1100}
          titulo={modo === 'auto' ? '¿Registrar y aprobar las horas extra?' : '¿Enviar las horas extra a aprobación?'}
          descripcion={`${fmtHHMM(min)} h de ${persona.name} el ${fmtFecha(f.fecha)}. ${modo === 'auto' ? 'Pasan a «HE aprobada» en esta revisión.' : `Las aprueba ${quienAprueba(ap, 'he')}. Mientras estén pendientes, el período no se puede volver a procesar.`}${avisoHE(persona.id, f.fecha, min)}${avisoLimite(ap, f.fecha)}`}
          textoConfirmar={modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.crearSolicitud({ tipo: 'he', colabId: persona.id, desde: f.fecha, hasta: f.fecha, minutos: min, sugeridos: heDia, obs: obs.trim(), origen: 'revision', ...(clasif ? { clasif } : {}), ...(reparto ? { asume: reparto } : {}) }, modo === 'auto'); onCerrar() }} />
      )}
    </Modal>
  )
}

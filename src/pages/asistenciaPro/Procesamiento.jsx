import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Play, Lock, LockOpen, Download, Calculator, AlertTriangle, CheckCircle2, ChevronRight, History, Ban } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtCuando, descargarCsv, hoyPro } from '../../data/asistenciaPro/util'
import { fmtMMSS, fmtHHMM, fmtFalta, textoDescuentoAtrasos, sumarDias } from '../../data/asistenciaPro/motor'
import { Cabecera, Buscador, Filtro, Modal, Campo, PersonaCelda, EstadoProceso, Vacio, ConfirmarAccionModal, TablaPaginada } from './comunes'

/* ── ASISTENCIA PRO › PROCESAMIENTO ────────────────────────────────────────────────────────────
   Se procesa por PERÍODO y REGIONAL. Sin procesar → En revisión ↔ Cerrado:
     · Procesar: el motor cruza horarios y marcaciones y deja el resultado en revisión (CAL = EFE).
       Se puede volver a procesar cuantas veces haga falta; los ajustes de RR.HH. se conservan.
     · Cerrar: congela el período; ya no se registran ni anulan marcaciones ni se reprograma en esas
       fechas, y su resumen queda listo para la planilla.
     · Reabrir: con motivo, vuelve a revisión. Todo queda en el historial. */


export default function Procesamiento() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [params, setParams] = useSearchParams()
  const hoy = hoyPro()
  const porDefecto = [...ap.periodos].sort((a, b) => a.inicio.localeCompare(b.inicio)).filter(p => p.fin < hoy).pop() || ap.periodos[0]
  const periodo = ap.periodos.find(p => p.id === params.get('periodo')) || porDefecto
  const regionalId = params.get('regional') || ap.regionales[0]?.id
  const regional = ap.regionalPorId.get(regionalId)
  const pr = ap.procesoDe(periodo?.id, regionalId)
  const cambiar = (k, v) => { const n = new URLSearchParams(params); n.set(k, v); setParams(n, { replace: true }) }

  const [busca, setBusca] = useState('')
  const [solo, setSolo] = useState('')
  const [accion, setAccion] = useState(null)
  const [verHistorial, setVerHistorial] = useState(false)

  const gente = useMemo(() => ap.personas.filter(p => p.regionalId === regionalId), [ap.personas, regionalId])
  /* El resultado de cada colaborador. Cerrado, se lee el resumen congelado al cerrar. */
  const resultados = useMemo(() => {
    if (!periodo || pr.estado === 'no_iniciado') return []
    return gente.map(p => {
      if (pr.estado === 'cerrado' && pr.resumen?.[p.id]) return { persona: p, efe: pr.resumen[p.id], cal: pr.resumen[p.id].cal, editadas: pr.resumen[p.id].editadas, heApr: pr.resumen[p.id].heApr }
      return ap.resultadoDe(periodo, p.id)
    }).filter(Boolean)
  }, [ap, gente, periodo, pr])

  const filas = resultados.filter(r => `${r.persona.name} ${r.persona.codigo}`.toLowerCase().includes(busca.toLowerCase())
    && (!solo || (solo === 'faltas' ? r.efe.falta > 0 : solo === 'atrasos' ? r.efe.atraso > 0 : solo === 'he' ? r.cal.heMin > 0 : r.editadas > 0)))
  const tot = resultados.reduce((t, r) => ({ falta: t.falta + r.efe.falta, atraso: t.atraso + r.efe.atraso, he: t.he + r.cal.heMin, aj: t.aj + r.editadas }), { falta: 0, atraso: 0, he: 0, aj: 0 })

  /* Lo que conviene mirar antes de procesar. */
  const previos = useMemo(() => {
    if (!periodo) return []
    const sinHorario = gente.filter(p => ap.programacionDe(p.id, periodo.inicio).origen === null && ap.programacionDe(p.id, periodo.fin).origen === null)
    const out = []
    if (periodo.fin >= hoy) out.push({ mal: true, txt: `El período todavía no terminó (cierra el ${fmtFecha(periodo.fin)}). Se procesa hasta ayer y los días que faltan quedan sin calcular.` })
    out.push(sinHorario.length ? { mal: true, txt: `${sinHorario.length} colaboradores sin horario: no se les calculan faltas ni atrasos.` } : { txt: `Los ${gente.length} colaboradores tienen horario.` })
    out.push({ txt: `${ap.marcadores.filter(m => m.regionalId === regionalId).length} marcadores de ${regional?.nombre} recibidos.` })
    const heP = ap.hePendientes(periodo, regionalId)
    if (heP.length && ap.parametros.solicitudes.bloquearConHePendientes) out.push({ bloquea: true, txt: `${heP.length} ${heP.length === 1 ? 'solicitud' : 'solicitudes'} de horas extra sin aprobar en el período. Hay que aprobarlas o rechazarlas antes de procesar (Por aprobar).` })
    const otras = ap.solicitudes.filter(s => s.estado === 'pendiente' && s.tipo !== 'he' && s.desde <= periodo.fin && (s.hasta || s.desde) >= periodo.inicio && ap.personaPorId.get(s.colabId)?.regionalId === regionalId)
    if (otras.length) out.push({ mal: true, txt: `${otras.length} permisos, vacaciones u otras solicitudes siguen pendientes: no justifican hasta que se aprueben.` })
    return out
  }, [ap, gente, periodo, hoy, regionalId, regional])

  /* Lo cerrado antes del 28 dic no traía las horas por tipo, el dominical ni lo que se descuenta por atrasos: esas columnas van vacías. */
  const dias = v => (v == null ? '' : fmtFalta(v).replace('.', ','))
  const horas = v => (v == null ? '' : (v / 60).toFixed(2).replace('.', ','))
  const exportar = () => descargarCsv(`asistencia-pro-${periodo.id}-${regional?.nombre}.csv`.toLowerCase(), [
    ['Código', 'Colaborador', 'Regional', 'Sucursal', 'Período', 'Faltas (días)', 'Dominical perdido (días)', 'Días a descontar', 'De ellos, por atrasos (días)', 'Atraso marcado (min)', 'Abandono marcado (min)', 'Atraso a descontar (min)', 'Abandono a descontar (min)', 'Descuento por atrasos (Bs)', 'HE aprobadas (h)', 'HE día normal (h)', 'HE de noche (h)', 'HE domingo (h)', 'HE feriado (h)', 'Domingo de su horario (h)', 'Feriado de su horario (h)', 'Recargo nocturno (h)', 'Tiempo programado (h)', 'Tiempo trabajado (h)'],
    ...resultados.map(r => [r.persona.codigo, r.persona.name, r.persona.regionalNombre, r.persona.sucursalNombre, periodo.nombre, fmtFalta(r.efe.falta).replace('.', ','), dias(r.efe.dominical), dias(r.efe.descuentoDias), dias(r.efe.dtoAtraso?.dias), Math.floor(r.efe.atraso / 60), Math.floor(r.efe.abandono / 60), r.efe.dtoAtraso?.minutos ?? '', r.efe.dtoAtraso?.abandono ?? '', r.efe.dtoAtraso ? r.efe.dtoAtraso.monto.toFixed(2).replace('.', ',') : '', (r.heApr / 60).toFixed(2).replace('.', ','), ...['normal', 'noche', 'dom', 'fer'].map(k => horas(r.efe.tipos?.[k])), horas(r.efe.domTurnoMin), horas(r.efe.ferTurnoMin), (r.efe.rnMin / 60).toFixed(2).replace('.', ','), (r.efe.tpMin / 60).toFixed(2).replace('.', ','), (r.efe.tefMin / 60).toFixed(2).replace('.', ',')]),
  ])

  /* El plazo para revisar (Parámetros › Generales): cerrar antes avisa, no lo impide. */
  const plazo = pr.estado === 'revision' && pr.procesadoEl ? sumarDias(pr.procesadoEl.slice(0, 10), +ap.parametros.generales.diasLimiteRevision || 0) : null
  const enPlazo = !!plazo && hoy <= plazo && +ap.parametros.generales.diasLimiteRevision > 0

  const confirmarCierre = () => {
    const resumen = Object.fromEntries(resultados.map(r => [r.persona.id, { ...r.efe, cal: r.cal, heApr: r.heApr, editadas: r.editadas }]))
    ap.cerrar(periodo.id, regionalId, resumen); setAccion(null)
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Procesamiento" sub="Procesar, revisar y cerrar la asistencia de cada regional, período por período." />

        <div className="ap-barra">
          <Filtro valor={periodo?.id} onCambio={v => cambiar('periodo', v)} ph="Período" ancho={200} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} />
          <Filtro valor={regionalId} onCambio={v => cambiar('regional', v)} ph="Regional" ancho={190} opciones={ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))} />
          <span className="dc-muted" style={{ fontSize: 12.5 }}>{fmtFecha(periodo?.inicio)} – {fmtFecha(periodo?.fin)}</span>
        </div>

        <div className="dc-tarjeta">
          <div className="dc-tarjeta-cab">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2>{periodo?.nombre} · {regional?.nombre}</h2>
              <EstadoProceso estado={pr.estado} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {pr.historial?.length > 0 && <button type="button" className="dc-btn" onClick={() => setVerHistorial(true)}><History size={14} /> Historial</button>}
              {pr.estado === 'cerrado' && <button type="button" className="dc-btn" onClick={exportar}><Download size={14} /> Resumen para planilla</button>}
              {pr.estado === 'cerrado' && <button type="button" className="dc-btn" onClick={() => setAccion('reabrir')}><LockOpen size={14} /> Reabrir</button>}
              {pr.estado === 'revision' && <button type="button" className="dc-btn" onClick={() => setAccion('procesar')}><Play size={14} /> Volver a procesar</button>}
              {pr.estado === 'revision' && <button type="button" className="pl-btn-new" onClick={() => setAccion('cerrar')}><Lock size={14} /> Cerrar período</button>}
              {pr.estado === 'no_iniciado' && <button type="button" className="pl-btn-new" onClick={() => setAccion('procesar')}><Play size={14} /> Procesar</button>}
            </div>
          </div>
          <div className="dc-tarjeta-cuerpo" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {pr.estado === 'no_iniciado' && <>Todavía no se procesó. Al procesar, el motor cruza el horario de cada uno de los {gente.length} colaboradores con sus marcaciones y deja el resultado en revisión.</>}
            {pr.estado === 'revision' && <>Procesado por {pr.procesadoPor} el {fmtCuando(pr.procesadoEl)}. Revisa a cada colaborador y ajusta lo que vaya a la planilla (EFE); cuando esté todo, cierra el período.{enPlazo && <> Plazo para revisar: hasta el <strong>{fmtFecha(plazo)}</strong>.</>}</>}
            {pr.estado === 'cerrado' && <>Cerrado por {pr.cerradoPor} el {fmtCuando(pr.cerradoEl)}. Las fechas del período ya no admiten cambios; el resumen está listo para la planilla.</>}
          </div>
        </div>

        {pr.estado !== 'no_iniciado' && (
          <>
            <div className="ap-cifras" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
              <div className="dc-tarjeta ap-cifra"><p>Colaboradores</p><strong>{resultados.length}</strong></div>
              <div className={`dc-tarjeta ap-cifra${tot.falta ? ' alerta' : ''}`}><p>Faltas (días)</p><strong>{fmtFalta(tot.falta)}</strong></div>
              <div className="dc-tarjeta ap-cifra"><p>Atraso</p><strong>{fmtMMSS(tot.atraso)}</strong><small>minutos</small></div>
              <div className="dc-tarjeta ap-cifra"><p>Ajustes de RR.HH.</p><strong>{tot.aj}</strong><small>jornadas con EFE distinto de CAL</small></div>
            </div>

            <section className="at-q-card ap-lista">
            <div className="ap-barra">
              <Buscador valor={busca} onCambio={v => { setBusca(v) }} />
              <Filtro valor={solo} onCambio={v => { setSolo(v) }} ph="Mostrar" ancho={210} opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'faltas', etiqueta: 'Con faltas' }, { valor: 'atrasos', etiqueta: 'Con atrasos' }, { valor: 'he', etiqueta: 'Con horas extra potenciales' }, { valor: 'ajustes', etiqueta: 'Con ajustes de RR.HH.' }]} />
              {pr.estado === 'revision' && <div className="ap-barra-der"><button type="button" className="dc-btn" onClick={exportar}><Download size={14} /> Exportar</button></div>}
            </div>

            <TablaPaginada lista={filas} clave={`${periodo?.id}|${regionalId}|${busca}|${solo}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Calculator} titulo="Nadie con ese filtro" />}>
              {visibles => <table className="as-table ap-tabla">
                <thead>
                  <tr>
                    <th>Colaborador</th>
                    <th className="num" title="Días de falta (EFE)">Faltas</th>
                    <th className="num" title="Días de dominical perdidos: como máximo uno por semana">Dominical</th>
                    <th className="num" title="Minutos y segundos (EFE)">Atraso</th>
                    <th className="num" title="Salida anticipada, minutos y segundos (EFE)">Abandono</th>
                    <th className="num" title="Lo que se descuenta por atrasos, según Parámetros › Atrasos">A descontar</th>
                    <th className="num borde" title="Horas extra potenciales: llegó antes o se quedó después">HE potencial</th>
                    <th className="num" title="Horas extra que van a la planilla">HE aprobada</th>
                    <th className="num" title="Recargo nocturno">Rec. nocturno</th>
                    <th className="num borde" title="Tiempo programado">T. programado</th>
                    <th className="num" title="Tiempo trabajado efectivo">T. trabajado</th>
                    <th className="num">Ajustes</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visibles.map(r => (
                    <tr key={r.persona.id} className="ap-clic" onClick={() => navegar(`/asistencia-pro/procesamiento/${periodo.id}/${regionalId}/${r.persona.id}`)}>
                      <td><PersonaCelda persona={r.persona} sub={`${r.persona.codigo} · ${r.persona.sucursalNombre}`} size={28} /></td>
                      <td className={`num${r.efe.falta ? ' ap-mal' : ' ap-cero'}`}>{fmtFalta(r.efe.falta)}</td>
                      <td className={`num${r.efe.dominical ? ' ap-mal' : ' ap-cero'}`}>{fmtFalta(r.efe.dominical)}</td>
                      <td className={`num${r.efe.atraso ? ' ap-mal' : ' ap-cero'}`}>{fmtMMSS(r.efe.atraso)}</td>
                      <td className={`num${r.efe.abandono ? ' ap-mal' : ' ap-cero'}`}>{fmtMMSS(r.efe.abandono)}</td>
                      <td className={`num${textoDescuentoAtrasos(r.efe.dtoAtraso) ? '' : ' ap-cero'}`} style={{ whiteSpace: 'nowrap' }}>{textoDescuentoAtrasos(r.efe.dtoAtraso) || (r.efe.dtoAtraso ? '0' : '—')}</td>
                      <td className={`num borde${r.cal.heMin ? '' : ' ap-cero'}`}>{fmtHHMM(r.cal.heMin)}</td>
                      <td className={`num${r.heApr ? ' ap-bien' : ' ap-cero'}`}>{fmtHHMM(r.heApr)}</td>
                      <td className={`num${r.efe.rnMin ? '' : ' ap-cero'}`}>{fmtHHMM(r.efe.rnMin)}</td>
                      <td className="num borde">{fmtHHMM(r.efe.tpMin)}</td>
                      <td className="num">{fmtHHMM(r.efe.tefMin)}</td>
                      <td className={`num${r.editadas ? '' : ' ap-cero'}`}>{r.editadas || 0}</td>
                      <td style={{ width: 36 }}><ChevronRight size={16} className="dc-muted" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>}
            </TablaPaginada>
            </section>
          </>
        )}
      </div>

      {accion === 'procesar' && (
        <Modal titulo={pr.estado === 'no_iniciado' ? 'Procesar asistencia' : 'Volver a procesar'} Icono={Play} onCerrar={() => setAccion(null)}
          pie={<><button type="button" className="pl-btn-cancel" onClick={() => setAccion(null)}>Cancelar</button>{previos.some(x => x.bloquea) ? <button type="button" className="pl-btn-save" onClick={() => navegar('/asistencia-pro/bandeja')}>Ir a Por aprobar</button> : <button type="button" className="pl-btn-save" onClick={() => { ap.procesar(periodo.id, regionalId); setAccion(null) }}>Sí, procesar</button>}</>}>
          <p style={{ margin: '0 0 12px', fontSize: 13 }}>Se calcula <strong>{periodo.nombre}</strong> de <strong>{regional?.nombre}</strong> ({fmtFecha(periodo.inicio)} – {fmtFecha(periodo.fin)}) para {gente.length} colaboradores.{pr.estado === 'revision' && ' Los ajustes que ya hiciste se conservan.'}</p>
          <p className="ap-modal-sec">Antes de procesar</p>
          <ul className="ap-lista-prev">
            {previos.map((x, i) => <li key={i}>{x.bloquea ? <Ban size={14} color="var(--dc-rojo)" /> : x.mal ? <AlertTriangle size={14} color="var(--dc-ambar)" /> : <CheckCircle2 size={14} color="var(--dc-verde)" />}{x.txt}</li>)}
          </ul>
        </Modal>
      )}
      {accion === 'cerrar' && (
        <ConfirmarAccionModal tono="normal" icono={Lock}
          titulo={`¿Cerrar ${periodo.nombre} de ${regional?.nombre}?`}
          descripcion={`${enPlazo ? `Ojo: el plazo para revisar termina el ${fmtFecha(plazo)}. ` : ''}Se congela el resultado de ${resultados.length} colaboradores (${fmtFalta(tot.falta)} días de falta, ${tot.aj} ajustes). Desde ese momento no se registran ni anulan marcaciones ni se reprograma en esas fechas. Se puede reabrir.`}
          textoConfirmar="Sí, cerrar" onCancelar={() => setAccion(null)} onConfirmar={confirmarCierre} />
      )}
      {accion === 'reabrir' && <Reabrir periodo={periodo} regional={regional} onCerrar={() => setAccion(null)} />}
      {verHistorial && (
        <Modal titulo="Historial del período" Icono={History} onCerrar={() => setVerHistorial(false)}>
          <ul className="ap-traza">
            {[...pr.historial].reverse().map((h, i) => <li key={i}><strong>{h.texto}</strong> · {h.por} · {fmtCuando(h.cuando)}{h.motivo && <><br />Motivo: {h.motivo}</>}</li>)}
          </ul>
        </Modal>
      )}
    </div>
  )
}

function Reabrir({ periodo, regional, onCerrar }) {
  const ap = useAsistenciaPro()
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  return (
    <Modal titulo="Reabrir período" Icono={LockOpen} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!motivo.trim()} onClick={() => setConfirmar(true)}>Reabrir</button></>}>
      <p style={{ margin: '0 0 12px', fontSize: 13 }}>{periodo.nombre} de {regional?.nombre} vuelve a revisión. Si la planilla ya se calculó con este resumen, habrá que volver a calcularla.</p>
      <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Llegó un permiso tarde, había una marcación mal cargada, etc." /></Campo>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={LockOpen} zIndex={1100} titulo="¿Reabrir el período?"
          descripcion="Vuelve a «En revisión». Queda en el historial con tu nombre y el motivo."
          textoConfirmar="Sí, reabrir" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.reabrir(periodo.id, regional.id, motivo.trim()); onCerrar() }} />
      )}
    </Modal>
  )
}

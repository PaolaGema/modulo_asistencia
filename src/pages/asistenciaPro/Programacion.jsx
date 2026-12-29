import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarClock } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, hoyPro, coincide } from '../../data/asistenciaPro/util'
import { horariosPara, esDeNoche } from '../../data/asistenciaPro/horarios'
import { sumarDias, diaSemana } from '../../data/asistenciaPro/motor'
import { Cabecera, Buscador, Filtro, Modal, Campo, PersonaCelda, ConfirmarAccionModal, TablaPaginada, Vacio } from './comunes'

/* ── ASISTENCIA PRO › PROGRAMACIÓN ─────────────────────────────────────────────────────────────
   Lo que cada colaborador tiene que trabajar cada día: la programación que sale de su grupo o de
   su horario individual, a la vista por semana. Un día se puede reprogramar (otro horario o día
   libre) con su motivo; eso manda sobre todo lo demás y se ve en violeta. Se dibuja como Horarios (24 dic
   2026): el código en su columna, las horas exactas en cada día y el color según el turno. */

const esAparte = prog => prog.origen === 'reprogramado' || prog.origen === 'cambio'
const lunesDe = iso => sumarDias(iso, 1 - diaSemana(iso))

export default function Programacion() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [lunes, setLunes] = useState(lunesDe(hoy))
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [grupo, setGrupo] = useState('')
  const [ver, setVer] = useState(null)
  const [celda, setCelda] = useState(null)
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))

  const personas = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && (!grupo || ap.grupoDe.get(p.id)?.id === grupo) && coincide(`${p.name} ${p.codigo}`, busca)), [ap, regional, grupo, busca])

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Programación" sub="Qué tiene que trabajar cada colaborador, día por día." />

        <section className="at-q-card ap-lista">
        <div className="ap-barra">
          <Buscador valor={busca} onCambio={v => { setBusca(v) }} />
          <Filtro valor={regional} onCambio={v => { setRegional(v); setGrupo('') }} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
          <Filtro valor={grupo} onCambio={v => { setGrupo(v) }} ph="Grupo" ancho={230} opciones={[{ valor: '', etiqueta: 'Todos los grupos' }, ...ap.grupos.filter(g => !regional || g.regionalId === regional).map(g => ({ valor: g.id, etiqueta: g.nombre }))]} />
          <div className="ap-barra-der">
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(sumarDias(lunes, -7))} aria-label="Semana anterior"><ChevronLeft size={14} /></button>
            <span style={{ fontSize: 12.5, fontWeight: 600, minWidth: 170, textAlign: 'center' }}>{fmtFecha(dias[0])} – {fmtFecha(dias[6])}</span>
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(sumarDias(lunes, 7))} aria-label="Semana siguiente"><ChevronRight size={14} /></button>
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(lunesDe(hoy))}>Esta semana</button>
          </div>
        </div>

        <div className="ap-leyenda ap-horarios-ley">
          <span><i className="dia" /> Diurno</span>
          <span><i className="noche" /> Nocturno</span>
          <span><i className="reprog" /> Reprogramado</span>
          <span><i className="feriado" /> Feriado</span>
        </div>

        <TablaPaginada lista={personas} clave={`${busca}|${regional}|${grupo}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={CalendarClock} titulo="Nadie con ese filtro" />}>
          {visibles => <table className="as-table ap-tabla ap-prog ap-programa">
            <thead>
              <tr>
                <th className="ap-programa-col">Colaborador</th>
                <th className="ap-programa-hor">Horario</th>
                {dias.map(d => <th key={d} className={`ap-dia${diaSemana(d) >= 6 ? ' finde' : ''}`}>{fmtDia(d)}{d === hoy ? ' · hoy' : ''}</th>)}
              </tr>
            </thead>
            <tbody>
              {visibles.map(p => {
                // El suyo de esa semana; si cambia a mitad de semana, los dos. Lo reprogramado se dice en su día.
                const progs = dias.map(d => ap.programacionDe(p.id, d))
                const suyos = [...new Map(progs.filter(x => x.horario && !esAparte(x)).map(x => [x.horario.id, x.horario])).values()]
                return (
                <tr key={p.id}>
                  <td className="ap-programa-col"><PersonaCelda persona={p} sub={ap.grupoDe.get(p.id)?.nombre || 'Sin grupo'} size={28} /></td>
                  <td className="ap-programa-hor">{suyos.length ? suyos.map(h => <span key={h.id} title={h.nombre}>{h.codigo}</span>) : '—'}</td>
                  {dias.map((d, i) => {
                    const prog = progs[i]
                    const fer = ap.feriadoDe(d, p.regionalId)
                    const js = prog.horario?.dias?.[diaSemana(d)] || []
                    const libre = !js.length || (fer && !prog.horario?.programarFeriados)
                    const aparte = esAparte(prog)
                    const clase = aparte ? 'reprog' : fer ? 'feriado' : libre ? 'libre' : esDeNoche(js, ap.parametros.rn) ? 'noche' : 'dia'
                    const cerrada = ap.fechaCerrada(d, p.regionalId)
                    return (
                      <td key={d} className="ap-dia">
                        <button type="button" className={`ap-turno ${clase}`} title={fer ? fer.nombre : prog.horario?.nombre || 'Libre'} onClick={() => setVer({ p, d, prog, fer, js, libre, cerrada })}>
                          {libre ? (fer ? 'Feriado' : 'Libre') : <>{aparte && <b>{prog.horario.codigo}</b>}{js.map((j, n) => <span key={n}>{j.inicio}–{j.fin}</span>)}</>}
                        </button>
                      </td>
                    )
                  })}
                </tr>
                )
              })}
            </tbody>
          </table>}
        </TablaPaginada>
        </section>
      </div>
      {ver && <VerDia {...ver} onCerrar={() => setVer(null)} onReprogramar={() => { setCelda(ver); setVer(null) }} />}
      {celda && <Reprogramar {...celda} onCerrar={() => setCelda(null)} />}
    </div>
  )
}

/* Tocar un día solo lo muestra, como en Horarios y Grupos: reprogramar es aparte, con su botón.
   En un período cerrado se puede ver, pero no cambiar. */
function VerDia({ p, d, prog, fer, js, libre, cerrada, onCerrar, onReprogramar }) {
  const ap = useAsistenciaPro()
  const motivo = prog.origen === 'reprogramado' ? ap.reprog[`${p.id}|${d}`]?.motivo : ''
  const sale = { grupo: `De su grupo, ${prog.grupo?.nombre}`, individual: 'Horario individual', cambio: 'Cambio de horario aprobado', reprogramado: 'Reprogramado' }[prog.origen] || 'Sin horario asignado'
  const fila = (a, b) => <div><dt>{a}</dt><dd>{b}</dd></div>
  return (
    <Modal titulo={`${fmtDia(d)} · ${fmtFecha(d)}`} Icono={CalendarClock} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>{!cerrada && <button type="button" className="pl-btn-save" onClick={onReprogramar}>Reprogramar este día</button>}</>}>
      <PersonaCelda persona={p} sub={p.cargo} />
      <dl className="ap-ficha" style={{ marginTop: 14 }}>
        {fila('Ese día', libre ? (fer ? 'Feriado, no trabaja' : 'Libre') : js.map(j => `${j.inicio}–${j.fin}`).join(' · '))}
        {fer && fila('Feriado', fer.nombre)}
        {prog.horario && fila('Horario', `${prog.horario.codigo} · ${prog.horario.nombre}`)}
        {fila('Sale de', sale)}
        {motivo && fila('Motivo', motivo)}
      </dl>
      {cerrada && <div className="ap-aviso" style={{ marginTop: 12 }}><p>El período está cerrado: este día ya no se puede reprogramar.</p></div>}
    </Modal>
  )
}

function Reprogramar({ p, d, prog, onCerrar }) {
  const ap = useAsistenciaPro()
  const actual = ap.reprog[`${p.id}|${d}`]
  const [horarioId, setHorarioId] = useState(actual?.horarioId || '')
  const [motivo, setMotivo] = useState(actual?.motivo || '')
  const [confirmar, setConfirmar] = useState(null)
  const opciones = [{ valor: 'libre', etiqueta: 'Día libre' }, ...horariosPara(ap.horarios, p.regionalId).map(h => ({ valor: h.id, etiqueta: `${h.codigo} · ${h.nombre}` }))]
  const nombreDe = id => (id === 'libre' ? 'día libre' : ap.horarioPorId.get(id)?.nombre)

  const aplicar = () => {
    ap.setReprog(prev => {
      const n = { ...prev }
      if (confirmar === 'quitar') delete n[`${p.id}|${d}`]
      else n[`${p.id}|${d}`] = { horarioId, motivo: motivo.trim(), cuando: new Date().toISOString() }
      return n
    })
    onCerrar()
  }

  return (
    <Modal titulo="Reprogramar un día" Icono={CalendarClock} onCerrar={onCerrar}
      pie={<>
        {actual && <button type="button" className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={() => setConfirmar('quitar')}>Volver a su horario</button>}
        <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="pl-btn-save" disabled={!horarioId || !motivo.trim()} onClick={() => setConfirmar('poner')}>Reprogramar</button>
      </>}>
      <PersonaCelda persona={p} sub={`${fmtDia(d)} · ${fmtFecha(d)}`} />
      <p className="dc-muted" style={{ fontSize: 12.5, margin: '14px 0' }}>
        {prog.origen === 'reprogramado' ? 'Ese día ya está reprogramado.' : `Ese día le toca ${prog.horario ? `«${prog.horario.nombre}»` : 'libre'}${prog.origen === 'grupo' ? ` (de ${prog.grupo.nombre})` : prog.origen === 'individual' ? ' (individual)' : ''}.`}
      </p>
      <div className="ap-form">
        <Campo label="Ese día trabaja"><Desplegable valor={horarioId} onCambio={setHorarioId} opciones={opciones} placeholder="Elige" ariaLabel="Horario de ese día" /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Cubre el turno de un compañero, inventario, etc." /></Campo>
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={CalendarClock} zIndex={1100}
          titulo={confirmar === 'quitar' ? '¿Volver a su horario de siempre?' : `¿Reprogramar el ${fmtFecha(d)}?`}
          descripcion={confirmar === 'quitar' ? `${p.name} vuelve a trabajar ese día con el horario de su grupo o el individual.` : `${p.name} trabaja ese día con ${nombreDe(horarioId)}. Las faltas y atrasos de ese día se calculan con eso.`}
          textoConfirmar={confirmar === 'quitar' ? 'Sí, volver' : 'Sí, reprogramar'}
          onCancelar={() => setConfirmar(null)} onConfirmar={aplicar} />
      )}
    </Modal>
  )
}

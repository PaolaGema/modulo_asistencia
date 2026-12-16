import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarClock } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, hoyPro } from '../../data/asistenciaPro/util'
import { sumarDias, diaSemana, jornadasDelDia, horaDeTs } from '../../data/asistenciaPro/motor'
import { Cabecera, Buscador, Filtro, Modal, Campo, PersonaCelda, ConfirmarAccionModal, Paginacion } from './comunes'

/* ── ASISTENCIA PRO › PROGRAMACIÓN ─────────────────────────────────────────────────────────────
   Lo que cada colaborador tiene que trabajar cada día: la programación que sale de su grupo o de
   su horario individual, a la vista por semana. Un día se puede reprogramar (otro horario o día
   libre) con su motivo; eso manda sobre todo lo demás y se ve en violeta. */

const POR_PAGINA = 20
const lunesDe = iso => sumarDias(iso, 1 - diaSemana(iso))

export default function Programacion() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [lunes, setLunes] = useState(lunesDe(hoy))
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [grupo, setGrupo] = useState('')
  const [pagina, setPagina] = useState(1)
  const [celda, setCelda] = useState(null)
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))

  const personas = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && (!grupo || ap.grupoDe.get(p.id)?.id === grupo) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase())), [ap, regional, grupo, busca])
  const visibles = personas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Programación" sub="Qué tiene que trabajar cada colaborador, día por día." />

        <div className="ap-barra">
          <Buscador valor={busca} onCambio={v => { setBusca(v); setPagina(1) }} />
          <Filtro valor={regional} onCambio={v => { setRegional(v); setGrupo(''); setPagina(1) }} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
          <Filtro valor={grupo} onCambio={v => { setGrupo(v); setPagina(1) }} ph="Grupo" ancho={230} opciones={[{ valor: '', etiqueta: 'Todos los grupos' }, ...ap.grupos.filter(g => !regional || g.regionalId === regional).map(g => ({ valor: g.id, etiqueta: g.nombre }))]} />
          <div className="ap-barra-der">
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(sumarDias(lunes, -7))} aria-label="Semana anterior"><ChevronLeft size={14} /></button>
            <span style={{ fontSize: 12.5, fontWeight: 600, minWidth: 170, textAlign: 'center' }}>{fmtFecha(dias[0])} – {fmtFecha(dias[6])}</span>
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(sumarDias(lunes, 7))} aria-label="Semana siguiente"><ChevronRight size={14} /></button>
            <button type="button" className="dc-btn dc-btn-sm" onClick={() => setLunes(lunesDe(hoy))}>Esta semana</button>
          </div>
        </div>

        <div className="ap-leyenda">
          <span><i style={{ background: 'var(--bg-canal)' }} /> Su horario</span>
          <span><i style={{ background: 'var(--dc-violeta-bg)' }} /> Reprogramado</span>
          <span><i style={{ background: 'var(--dc-ambar-bg)' }} /> Feriado</span>
          <span><i style={{ border: '1px solid var(--border-soft)' }} /> Libre</span>
        </div>

        <div className="as-table-wrap ap-tabla-scroll">
          <table className="as-table ap-tabla ap-prog">
            <thead>
              <tr>
                <th>Colaborador</th>
                {dias.map(d => <th key={d} className={`ap-dia${diaSemana(d) >= 6 ? ' finde' : ''}`}>{fmtDia(d)}{d === hoy ? ' · hoy' : ''}</th>)}
              </tr>
            </thead>
            <tbody>
              {visibles.map(p => (
                <tr key={p.id}>
                  <td style={{ minWidth: 230 }}><PersonaCelda persona={p} sub={ap.grupoDe.get(p.id)?.nombre || 'Sin grupo'} size={28} /></td>
                  {dias.map(d => {
                    const prog = ap.programacionDe(p.id, d)
                    const fer = ap.feriadoDe(d, p.regionalId)
                    const js = jornadasDelDia(prog.horario, d)
                    const libre = !js.length || (fer && !prog.horario?.programarFeriados)
                    const clase = prog.origen === 'reprogramado' || prog.origen === 'cambio' ? ' reprog' : fer ? ' feriado' : libre ? ' libre' : ''
                    const cerrada = ap.fechaCerrada(d, p.regionalId)
                    return (
                      <td key={d} className="ap-dia">
                        <button type="button" className={`ap-turno${clase}`} disabled={cerrada} title={cerrada ? 'Período cerrado' : fer ? fer.nombre : prog.horario?.nombre || 'Libre'} onClick={() => setCelda({ p, d, prog })}>
                          {libre ? (fer ? 'Feriado' : 'Libre') : prog.horario.codigo}
                          {!libre && <small>{horaDeTs(js[0].ini, false)}–{horaDeTs(js[js.length - 1].fin, false)}</small>}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Paginacion page={pagina} setPage={setPagina} total={personas.length} perPage={POR_PAGINA} nombre="colaboradores" nombreUno="colaborador" />
      </div>
      {celda && <Reprogramar {...celda} onCerrar={() => setCelda(null)} />}
    </div>
  )
}

function Reprogramar({ p, d, prog, onCerrar }) {
  const ap = useAsistenciaPro()
  const actual = ap.reprog[`${p.id}|${d}`]
  const [horarioId, setHorarioId] = useState(actual?.horarioId || '')
  const [motivo, setMotivo] = useState(actual?.motivo || '')
  const [confirmar, setConfirmar] = useState(null)
  const opciones = [{ valor: 'libre', etiqueta: 'Día libre' }, ...ap.horarios.filter(h => h.estado === 'activo').map(h => ({ valor: h.id, etiqueta: `${h.codigo} · ${h.nombre}` }))]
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

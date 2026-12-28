import { useState } from 'react'
import { Plus, Repeat, AlertTriangle } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { horariosParaCambio } from '../../data/asistenciaPro/horarios'
import { sumarDias, jornadasDelDia, horaDeTs } from '../../data/asistenciaPro/motor'
import { fmtFecha, fmtDia, hoyPro } from '../../data/asistenciaPro/util'
import { Cabecera, Modal, Campo, ConfirmarAccionModal } from './comunes'
import { ListaSolicitudes, ModoEnvio } from './solicitudesComunes'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { quienAprueba } from '../../data/asistenciaPro/textos'

/* ── ASISTENCIA PRO › CAMBIOS DE HORARIO ───────────────────────────────────────────────────────
   El colaborador o su jefe piden trabajar una fecha con otro horario. Aprobado, reemplaza la
   programación de ese día y el procesamiento calcula con el horario nuevo. A diferencia de la
   reprogramación de RR.HH. (Programación), este pasa por aprobación. Los horarios restringidos no
   se ofrecen. */

const turno = (h, iso) => { const js = jornadasDelDia(h, iso); return js.length ? js.map(j => `${horaDeTs(j.ini, false)}–${horaDeTs(j.fin, false)}`).join(' · ') : 'Libre' }

export default function Cambios() {
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Cambios de horario" sub="Trabajar un día con otro horario, con aprobación." />
        <ListaSolicitudes tipo="cambio" columna="Horario nuevo" acciones={<button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Pedir cambio</button>} />
      </div>
      {nuevo && <PedirCambio onCerrar={() => setNuevo(false)} />}
    </div>
  )
}

function PedirCambio({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [colabId, setColabId] = useState('')
  const [fecha, setFecha] = useState(sumarDias(hoyPro(), 1))
  const [horarioId, setHorarioId] = useState('')
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState('enviar')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const prog = p ? ap.programacionDe(p.id, fecha) : null
  const nuevo = ap.horarioPorId.get(horarioId)
  const opciones = p ? horariosParaCambio(ap.horarios, prog?.horario, p.regionalId) : []
  const errores = []
  if (p && nuevo && !opciones.some(h => h.id === horarioId)) errores.push('Ese horario no se puede pedir para ese colaborador ese día. Elige otro.')
  if (p && !opciones.some(h => h.id !== prog?.horario?.id)) errores.push('Su horario de ese día no permite pedir cambios.')
  if (p && ap.fechaCerrada(fecha, p.regionalId)) errores.push('Esa fecha cae en un período cerrado.')
  if (p && prog?.horario?.id === horarioId) errores.push('Ese día ya le toca ese horario.')
  if (p && ap.solicitudes.some(s => s.tipo === 'cambio' && s.colabId === p.id && s.desde === fecha && ['pendiente', 'aprobado'].includes(s.estado))) errores.push('Ya hay un cambio pedido para ese día.')
  const listo = p && nuevo && obs.trim() && !errores.length
  return (
    <Modal titulo="Pedir cambio de horario" Icono={Repeat} onCerrar={onCerrar} ancho={560}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'}</button></>}>
      <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={setColabId} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>
        <Campo label="Fecha" ancho={170}><SelectorFecha valor={fecha} onCambio={setFecha} obligatorio /></Campo>
      </div>
      {p && (
        <div className="ap-saldo" style={{ marginTop: 12 }}>
          <span>{fmtDia(fecha)} le toca<strong>{prog.horario ? `${prog.horario.codigo} · ${turno(prog.horario, fecha)}` : 'Libre'}</strong></span>
          {nuevo && <span>Pasaría a<strong>{nuevo.codigo} · {turno(nuevo, fecha)}</strong></span>}
        </div>
      )}
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Horario nuevo"><Desplegable valor={horarioId} onCambio={setHorarioId} placeholder={p ? 'Elige el horario' : 'Primero elige al colaborador'} ariaLabel="Horario nuevo" opciones={opciones.map(h => ({ valor: h.id, etiqueta: `${h.codigo} · ${h.nombre}` }))} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Justificación"><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} placeholder="Cubre a un compañero, capacitación…" /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Repeat} zIndex={1100}
          titulo={modo === 'auto' ? '¿Registrar y aprobar el cambio?' : '¿Enviar el cambio a aprobación?'}
          descripcion={`${p.name} trabajaría el ${fmtFecha(fecha)} con «${nuevo.nombre}». ${modo === 'auto' ? 'Reemplaza la programación de ese día desde ahora.' : `Lo aprueba ${quienAprueba(ap, 'cambio')}.`}`}
          textoConfirmar={modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.crearSolicitud({ tipo: 'cambio', colabId: p.id, desde: fecha, hasta: fecha, horarioId, obs: obs.trim() }, modo === 'auto'); onCerrar() }} />
      )}
    </Modal>
  )
}

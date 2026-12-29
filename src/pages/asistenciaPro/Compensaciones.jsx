import { useMemo, useState } from 'react'
import { Plus, Hourglass, AlertTriangle } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { minutosEntre } from '../../data/asistenciaPro/solicitudes'
import { fmtHHMM, sumarDias, diaSemana } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro, coincide } from '../../data/asistenciaPro/util'
import { Cabecera, Carpeta, Modal, Campo, PersonaCelda, Buscador, Filtro, Vacio, ConfirmarAccionModal, TablaPaginada } from './comunes'
import './procesamiento.css'
import { ListaSolicitudes, ModoEnvio } from './solicitudesComunes'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { quienAprueba, avisoLimite } from '../../data/asistenciaPro/textos'

/* ── ASISTENCIA PRO › TRABAJOS POR COMPENSAR ───────────────────────────────────────────────────
   La otra forma de reconocer tiempo extra: en vez de pagarlo, se acumula en un SALDO DE HORAS que
   el colaborador usa después con un permiso de motivo «Compensación de horas». Las horas valen
   × coeficiente (regular, domingo o feriado; de fábrica, 1). */

export default function Compensaciones() {
  const [vista, setVista] = useState('solicitudes')
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Trabajos por compensar" sub="Tiempo trabajado fuera de horario que se devuelve en horas libres." />
        <Carpeta valor={vista} onCambio={setVista} items={[['solicitudes', 'Solicitudes'], ['saldos', 'Saldos']]} aria="Solicitudes o saldos">
          {vista === 'solicitudes'
            ? <ListaSolicitudes tipo="compensacion" columna="Horas" acciones={<button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Registrar trabajo</button>} />
            : <Saldos />}
        </Carpeta>
      </div>
      {nuevo && <Registrar onCerrar={() => setNuevo(false)} />}
    </div>
  )
}

function Registrar({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [colabId, setColabId] = useState('')
  const [fecha, setFecha] = useState(sumarDias(hoyPro(), -1))
  const [horaIni, setHoraIni] = useState('09:00')
  const [horaFin, setHoraFin] = useState('13:00')
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState('enviar')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const coef = ap.parametros.solicitudes.coefCompensacion
  const tipoDia = p && ap.feriadoDe(fecha, p.regionalId) ? 'feriado' : diaSemana(fecha) === 7 ? 'domingo' : 'regular'
  const trabajadas = minutosEntre(horaIni, horaFin)
  const porCompensar = Math.round(trabajadas * (coef[tipoDia] ?? 1))
  const errores = []
  if (trabajadas <= 0) errores.push('La hora final tiene que ser posterior a la inicial.')
  if (fecha > hoyPro()) errores.push('Se registra después de trabajarlo.')
  if (p && ap.fechaCerrada(fecha, p.regionalId)) errores.push('Esa fecha cae en un período cerrado.')
  const listo = p && obs.trim() && !errores.length
  return (
    <Modal titulo="Registrar trabajo por compensar" Icono={Hourglass} onCerrar={onCerrar} ancho={580}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'}</button></>}>
      <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={setColabId} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Fecha"><SelectorFecha valor={fecha} max={hoyPro()} onCambio={setFecha} obligatorio /></Campo>
        <Campo label="De"><input type="time" className="pl-input" value={horaIni} onChange={e => setHoraIni(e.target.value)} /></Campo>
        <Campo label="A"><input type="time" className="pl-input" value={horaFin} onChange={e => setHoraFin(e.target.value)} /></Campo>
      </div>
      <div className="ap-saldo" style={{ marginTop: 12 }}>
        <span>Trabajadas<strong>{fmtHHMM(trabajadas)} h</strong></span>
        <span>Día<strong>{tipoDia === 'regular' ? 'Hábil' : tipoDia === 'domingo' ? 'Domingo' : 'Feriado'} × {coef[tipoDia] ?? 1}</strong></span>
        <span>Por compensar<strong>{fmtHHMM(porCompensar)} h</strong></span>
        {p && <span>Saldo actual<strong>{fmtHHMM(ap.saldoCompensacion(p.id).saldo)} h</strong></span>}
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Qué se hizo"><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} placeholder="Inventario de fin de mes, feria…" /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Hourglass} zIndex={1100}
          titulo={modo === 'auto' ? '¿Registrar y aprobar?' : '¿Enviar a aprobación?'}
          descripcion={`${fmtHHMM(porCompensar)} h por compensar para ${p.name} (${fmtFecha(fecha)}, ${horaIni}–${horaFin}). ${modo === 'auto' ? 'Se suman a su saldo ahora.' : `Las aprueba ${quienAprueba(ap, 'compensacion')}.`}${avisoLimite(ap, fecha)}`}
          textoConfirmar={modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.crearSolicitud({ tipo: 'compensacion', colabId: p.id, desde: fecha, hasta: fecha, horaIni, horaFin, minutos: porCompensar, obs: obs.trim() }, modo === 'auto'); onCerrar() }} />
      )}
    </Modal>
  )
}

function Saldos() {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [solo, setSolo] = useState('con')
  const filas = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca))
    .map(p => ({ p, s: ap.saldoCompensacion(p.id) })).filter(({ s }) => solo !== 'con' || s.ganados || s.usados), [ap, regional, busca, solo])
  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={v => { setBusca(v) }} />
        <Filtro valor={regional} onCambio={v => { setRegional(v) }} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro base="con" valor={solo} onCambio={v => { setSolo(v) }} ph="Mostrar" opciones={[{ valor: 'con', etiqueta: 'Con movimientos' }, { valor: '', etiqueta: 'Todos' }]} />
      </div>
      <TablaPaginada lista={filas} clave={`${busca}|${regional}|${solo}`} nombre="colaboradores" nombreUno="colaborador"
        vacio={<Vacio Icono={Hourglass} titulo="Nadie tiene horas por compensar" texto="Aparecen aquí cuando se aprueba un trabajo por compensar." />}>
        {visibles => <table className="as-table ap-tabla ap-simple">
          <thead><tr><th>Colaborador</th><th>Regional</th><th className="num">Ganadas</th><th className="num">Usadas</th><th className="num">Saldo</th></tr></thead>
          <tbody>{visibles.map(({ p, s }) => (
            <tr key={p.id}><td><PersonaCelda persona={p} sub={p.codigo} size={28} /></td><td>{p.regionalNombre}</td><td className="num">{fmtHHMM(s.ganados)}</td><td className={`num${s.usados ? '' : ' ap-cero'}`}>{fmtHHMM(s.usados)}</td><td className="num"><strong>{fmtHHMM(s.saldo)}</strong></td></tr>
          ))}</tbody>
        </table>}
      </TablaPaginada>
      </section>
    </>
  )
}

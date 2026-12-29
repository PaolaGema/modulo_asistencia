import { useMemo, useState } from 'react'
import { Plus, Timer, AlertTriangle, Wand2 } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtHHMM, sumarDias, procesarDia, horaDeTs } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro } from '../../data/asistenciaPro/util'
import { Cabecera, Modal, Campo, ConfirmarAccionModal, Pestanas, Hora } from './comunes'
import { ListaSolicitudes, ModoEnvio, CampoClasificacion } from './solicitudesComunes'
import QuienAsume from './QuienAsume'
import { ASUME_EMPRESA, asumeDe, asumeListo, textoAsume } from '../../data/asistenciaPro/clientes'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { quienAprueba, avisoLimite } from '../../data/asistenciaPro/textos'
import { useAvisoHE } from '../../hooks/useAvisoHE'

/* ── ASISTENCIA PRO › HORAS EXTRA ──────────────────────────────────────────────────────────────
   El motor solo calcula la HE POTENCIAL (lo que llegó antes y lo que se quedó). Para pagarse, una
   HE se pide y se aprueba. Al registrarla, el sistema SUGIERE las horas según las marcaciones de
   ese día y las efectivas no pueden pasar de lo sugerido más un margen: sin respaldo en
   marcaciones, no hay HE. Y con HE pendientes en un período, ese período no se procesa.
   Desde el 17 dic 2026 también se PROPONEN: el jefe (o RR.HH.) propone un día y un horario, y la persona
   acepta o no desde su celular o la web. Sin su sí no hay hora extra. */

const leerHHMM = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }

export default function HorasExtra() {
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Horas extra" sub="Se piden, se aprueban y se pagan solo si las marcaciones las respaldan." />
        <ListaSolicitudes tipo="he" columna="Horas" acciones={<button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Registrar horas extra</button>} />
      </div>
      {nuevo && <RegistrarHE onCerrar={() => setNuevo(false)} />}
    </div>
  )
}

function RegistrarHE({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [colabId, setColabId] = useState('')
  const [fecha, setFecha] = useState(sumarDias(hoyPro(), -1))
  const [efectivas, setEfectivas] = useState('')
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState('enviar')
  const [cuando, setCuando] = useState('despues')
  const [hIni, setHIni] = useState('18:00')
  const [hFin, setHFin] = useState('20:00')
  const [asume, setAsume] = useState(ASUME_EMPRESA)
  const [clasif, setClasif] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const proponer = cuando === 'antes'
  const minProp = Math.max(0, leerHHMM(hFin) - leerHHMM(hIni))
  const margen = ap.parametros.generales.toleranciaValidacionHE || 0

  /* LO QUE SUGIERE EL SISTEMA: la HE potencial del día, con sus marcaciones a la vista. */
  const sug = useMemo(() => {
    if (proponer || !p || !fecha || fecha >= hoyPro()) return null
    const prog = ap.programacionDe(p.id, fecha)
    const marcas = ap.marcacionesDe(p.id, fecha, fecha).map(m => m.ts)
    const js = procesarDia({ iso: fecha, horario: prog.horario, marcas, feriado: ap.feriadoDe(fecha, p.regionalId), p: { ...ap.parametros.generales } })
    return { minutos: js.reduce((t, j) => t + j.heMin, 0), marcas, prog, js }
  }, [ap, p, fecha, proponer])
  const min = leerHHMM(efectivas)
  const errores = []
  if (p && !proponer && fecha >= hoyPro()) errores.push('Lo que ya trabajó se registra desde ayer hacia atrás. Para hoy o después, propóngaselas.')
  if (p && proponer && fecha < hoyPro()) errores.push('Se proponen para hoy o después.')
  if (proponer && p && !minProp) errores.push('La hora de fin tiene que ser después de la de inicio.')
  if (sug && !sug.minutos) errores.push('Las marcaciones de ese día no muestran horas extra: no hay respaldo.')
  if (sug && min > sug.minutos + margen) errores.push(`No pueden pasar de las sugeridas (${fmtHHMM(sug.minutos)}) más ${margen} min de margen.`)
  if (p && ap.fechaCerrada(fecha, p.regionalId)) errores.push('Esa fecha cae en un período cerrado.')
  if (p && ap.solicitudes.some(s => s.tipo === 'he' && s.colabId === p.id && s.desde === fecha && ['pendiente', 'aprobado', 'propuesta'].includes(s.estado))) errores.push('Ya hay horas extra pedidas o propuestas para ese día.')
  const avisoHE = useAvisoHE()
  const muchas = p ? avisoHE(p.id, fecha, proponer ? minProp : min) + avisoLimite(ap, fecha) : ''
  const reparto = asumeDe(asume, ap.parametros.clientes.lista)
  const conReparto = { ...(reparto ? { asume: reparto } : {}), ...(clasif ? { clasif } : {}) }
  const listo = asumeListo(asume) && (proponer ? p && minProp > 0 && obs.trim().length >= 4 && !errores.length : p && sug && min > 0 && !errores.length)
  const boton = proponer ? 'Proponer' : modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'
  const elegir = v => { setCuando(v); setFecha(v === 'antes' ? hoyPro() : sumarDias(hoyPro(), -1)); setEfectivas('') }

  return (
    <Modal titulo="Registrar horas extra" Icono={Timer} onCerrar={onCerrar} ancho={580}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{boton}</button></>}>
      <div style={{ marginBottom: 14 }}><Pestanas valor={cuando} onCambio={elegir} aria="Cuándo" items={[['despues', 'Ya las trabajó'], ['antes', 'Proponer al colaborador']]} /></div>
      <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={v => { setColabId(v); setEfectivas('') }} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>
        <Campo label="Fecha" ancho={170}><SelectorFecha key={cuando} valor={fecha} {...(proponer ? { min: hoyPro() } : { max: sumarDias(hoyPro(), -1) })} onCambio={v => { setFecha(v); setEfectivas('') }} obligatorio /></Campo>
      </div>
      {proponer && (
        <div className="ap-form" style={{ marginTop: 12, alignItems: 'flex-end' }}>
          <Campo label="Desde" ancho={130}><Hora valor={hIni} onCambio={setHIni} aria="Desde" /></Campo>
          <Campo label="Hasta" ancho={130}><Hora valor={hFin} onCambio={setHFin} aria="Hasta" /></Campo>
          {minProp > 0 && <p className="dc-muted" style={{ margin: '0 0 10px', fontSize: 13 }}>Serían {fmtHHMM(minProp)} h. Se pagan las que muestre su marca, hasta ese tope.</p>}
        </div>
      )}
      {sug && (
        <>
          <p className="ap-modal-sec" style={{ marginTop: 16 }}>Lo que muestran las marcaciones</p>
          <div className="ap-saldo">
            <span>Horario<strong>{sug.prog.horario ? sug.js.map(j => `${horaDeTs(j.progEnt, false)}–${horaDeTs(j.progSal, false)}`).join(' · ') || 'Libre' : 'Sin horario'}</strong></span>
            <span>Marcó<strong>{sug.marcas.length ? sug.marcas.map(t => horaDeTs(t, false)).join(' · ') : 'Nada'}</strong></span>
            <span>Sugeridas<strong>{fmtHHMM(sug.minutos)} h</strong></span>
          </div>
          <div className="ap-form" style={{ marginTop: 12, alignItems: 'flex-end' }}>
            <Campo label="Horas efectivas (hh:mm)" ancho={180}><input className="pl-input" value={efectivas} onChange={e => setEfectivas(e.target.value)} placeholder="02:00" /></Campo>
            <button type="button" className="dc-btn" style={{ height: 36 }} disabled={!sug.minutos} onClick={() => setEfectivas(fmtHHMM(sug.minutos))}><Wand2 size={14} /> Usar las sugeridas</button>
          </div>
        </>
      )}
      {ap.parametros.clientes.activo && <QuienAsume valor={asume} onCambio={setAsume} minutos={proponer ? minProp : min} />}
      <CampoClasificacion valor={clasif} onCambio={setClasif} />
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label={proponer ? 'Para qué' : 'Para qué fueron'}><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} placeholder="Cierre de inventario, entrega de pedidos…" /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      {!proponer && <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Timer} zIndex={1100}
          titulo={proponer ? '¿Proponer las horas extra?' : modo === 'auto' ? '¿Registrar y aprobar las horas extra?' : '¿Enviar las horas extra a aprobación?'}
          descripcion={(proponer ? `${p.name}, el ${fmtFecha(fecha)} de ${hIni} a ${hFin} (${fmtHHMM(minProp)} h). Le llega a su celular y a la web: solo valen si acepta.` : `${fmtHHMM(min)} h de ${p.name} el ${fmtFecha(fecha)}. ${modo === 'auto' ? 'Pasan a «HE aprobada» en el próximo procesamiento.' : `Las aprueba ${quienAprueba(ap, 'he')}. Mientras estén pendientes, ese período no se puede procesar.`}${reparto ? ` Asume ${textoAsume(reparto, min, ap.parametros.clientes.lista)}.` : ''}`) + muchas}
          textoConfirmar={proponer ? 'Sí, proponer' : modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => {
            if (proponer) ap.crearSolicitud({ tipo: 'he', colabId: p.id, desde: fecha, hasta: fecha, horaIni: hIni, horaFin: hFin, minutos: minProp, obs: obs.trim(), estado: 'propuesta', propuesta: { por: ap.yo }, ...conReparto })
            else ap.crearSolicitud({ tipo: 'he', colabId: p.id, desde: fecha, hasta: fecha, minutos: min, sugeridos: sug.minutos, obs: obs.trim(), ...conReparto }, modo === 'auto')
            onCerrar()
          }} />
      )}
    </Modal>
  )
}


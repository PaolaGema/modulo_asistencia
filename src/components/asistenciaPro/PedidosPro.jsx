import { useState } from 'react'
import { Check } from 'lucide-react'
import BarraVolver from '../layout/BarraVolver'
import FechaCel from '../layout/FechaCel'
import HoraCel from '../layout/HoraCel'
import { useProColaborador } from '../../hooks/useProColaborador'
import { useEquipoPro } from '../../hooks/useEquipoPro'
import { useAvisoHE } from '../../hooks/useAvisoHE'
import { sumarDias, diaSemana } from '../../data/asistenciaPro/motor'
import { hhmm, duracion, diaDe, DIAS_LARGOS, MESES, minutosEntreHoras } from '../../data/asistenciaPro/colaborador'
import { horariosParaCambio } from '../../data/asistenciaPro/horarios'
import { hoyPro } from '../../data/asistenciaPro/util'

/* ── LO QUE EL COLABORADOR PIDE EN ASISTENCIA PRO, DESDE EL TELÉFONO (Parte 3 · B1) ─────────────
   Cuatro formularios con la regla de los formularios del teléfono (DISENO_MOBILE.md): título 600, la
   etiqueta gris arriba, campos sin borde en `--in-fondo`, fecha y hora con FechaCel y HoraCel, opciones en
   píldora, el botón menta al pie (apagado mientras falte algo) y, debajo, lo que ya pidió con su estado.
   Todo llega a Asistencia Pro › Por aprobar y lo aprueba su jefe (o RR.HH., según Parámetros).
   · Horas extra — antes del día, o después («ya las trabajé») mientras el mes esté abierto; y responder
     a lo que el jefe le propone.
   · Cambio de horario — un día con otro horario; dice qué le toca y ofrece los no restringidos.
   · Trabajo por compensar — después de trabajarlo; calcula las horas con el coeficiente del día.
   · Corregir una marcación — en Pro es un permiso «Olvido de marcación», como en SALAR. */

const NAVY = '#0C2D40'
const TARJETA = { background: 'var(--in-carta)', borderRadius: 13, padding: '10px 11px', boxShadow: 'var(--in-sombra)' }
const CAMPO = { width: '100%', boxSizing: 'border-box', height: 26, padding: '0 9px', borderRadius: 10, border: 'none', background: 'var(--in-fondo)', fontFamily: 'inherit', fontSize: 8.4, fontWeight: 500, color: 'var(--in-texto)', outline: 'none' }
const ROTULO = { fontSize: 7.2, fontWeight: 400, color: 'var(--in-mute)', display: 'grid', gap: 3 }
const ESTADO = { espera: ['Espera su respuesta', 'var(--tn-violeta)', 'var(--tx-violeta)'], nopuede: ['No puede', 'var(--tn-gris)', 'var(--tx-gris)'], propuesta: ['Le proponen', 'var(--tn-violeta)', 'var(--tx-violeta)'], pendiente: ['Por aprobar', 'var(--tn-ambar)', 'var(--tx-ambar)'], aprobado: ['Aprobada', 'var(--tn-verde)', 'var(--tx-verde)'], rechazado: ['No aprobada', 'var(--in-rojo-bg)', 'var(--in-rojo)'], anulado: ['Cancelada', 'var(--tn-gris)', 'var(--tx-gris)'] }
const fechaCorta = iso => `${DIAS_LARGOS[diaSemana(iso)].slice(0, 3).toLowerCase()} ${+iso.slice(8)} ${MESES[+iso.slice(5, 7) - 1].slice(0, 3)}`

function Marco({ titulo, sub, volverA, onVolver, listo, boton = 'Enviar a aprobación', onEnviar, mias, rotulo = 'Lo que ya pidió', children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      <BarraVolver texto={volverA} onVolver={onVolver} conTema />
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>{titulo}</b>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 0', lineHeight: 1.5 }}>{sub}</span>
      <div style={{ ...TARJETA, display: 'grid', gap: 8 }}>{children}</div>
      <button type="button" disabled={!listo} onClick={onEnviar} style={{ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, background: listo ? '#00E091' : 'var(--in-plomo)', color: listo ? NAVY : 'var(--in-suave)', cursor: listo ? 'pointer' : 'default' }}>{boton}</button>
      {mias.length > 0 && (
        <>
          <span style={{ fontSize: 8.3, fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase', margin: '6px 2px -2px' }}>{rotulo}</span>
          {mias.map(([id, tit, linea, estado]) => {
            const [t, bg, tx] = ESTADO[estado] || ESTADO.anulado
            return (
              <div key={id} style={{ ...TARJETA, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'grid', minWidth: 0 }}><b style={{ fontSize: 8.2 }}>{tit}</b><small style={{ fontSize: 6.4, color: 'var(--in-mute)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{linea}</small></span>
                <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', background: bg, color: tx, whiteSpace: 'nowrap' }}>{t}</em>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
const Menta = ({ izq, der }) => <div style={{ background: 'var(--tn-verde)', color: 'var(--tx-verde)', borderRadius: 11, padding: '7px 9px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, fontSize: 7.4 }}><span>{izq}</span><b style={{ fontSize: 9.6, whiteSpace: 'nowrap' }}>{der}</b></div>
const Pildoras = ({ opciones, valor, onCambio }) => (
  <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
    {opciones.map(([v, t]) => (
      <button key={v} type="button" aria-pressed={valor === v} onClick={() => onCambio(v)} style={{ height: 22, padding: '0 9px', borderRadius: 99, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 7.4, fontWeight: 600, background: valor === v ? 'var(--in-pill)' : 'var(--in-fondo)', color: valor === v ? 'var(--in-pill-txt)' : 'var(--in-texto)' }}>{t}</button>
    ))}
  </span>
)
const misDe = (ap, yo, tipo) => ap.solicitudes.filter(s => s.colabId === yo.id && s.tipo === tipo).sort((a, b) => (a.creada < b.creada ? 1 : -1)).slice(0, 6)

/* Las horas de cada jornada del día, para los atajos y para ver qué le toca. */
const turnoDe = d => d.js.map(j => `${hhmm(j.ini)}–${hhmm(j.fin)}`).join(' · ')

/* HORAS EXTRA (17 dic 2026): una hora extra es un acuerdo entre la persona y su jefe, respaldado por la marca.
   · «Me voy a quedar»: se pide antes (hoy o después), con desde y hasta.
   · «Ya las trabajé»: el jefe se lo pidió de palabra y no se cargó nada. Se pide después, mientras el mes
     no esté cerrado; las horas salen de su marca de salida (no se escriben a mano).
   Al procesar se paga lo menor entre lo aprobado y lo marcado. */
const textoLimite = l => `Se podía pedir hasta el ${fechaCorta(l)}. Hable con RR.HH.`

export function PedirExtraPro({ volverA, onVolver, onEnviada, cuando: cuandoIni = 'antes', fecha: fechaIni }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const [cuando, setCuando] = useState(cuandoIni)
  const [fecha, setFecha] = useState(fechaIni || (cuandoIni === 'despues' ? sumarDias(hoy, -1) : hoy))
  const d = diaDe(ap, yo, fecha)
  const salida = d.js.length ? hhmm(d.js[d.js.length - 1].fin) : '18:00'
  const [desde, setDesde] = useState(salida)
  const [hasta, setHasta] = useState(() => { const [h, m] = salida.split(':').map(Number); return `${String(Math.min(23, h + 2)).padStart(2, '0')}:${String(m).padStart(2, '0')}` })
  const [motivo, setMotivo] = useState('')
  const despues = cuando === 'despues'
  const ultima = d.marcas.length ? hhmm(d.marcas[d.marcas.length - 1]) : null
  const deMas = despues && ultima && d.js.length ? minutosEntreHoras(salida, ultima) : 0
  const min = despues ? deMas : minutosEntreHoras(desde, hasta)
  const limite = ap.pasoLimite(fecha)
  const cerrada = ap.fechaCerrada(fecha, yo.regionalId) || !!limite
  const ya = ap.solicitudes.some(s => s.tipo === 'he' && s.colabId === yo.id && s.desde === fecha && ['pendiente', 'aprobado', 'propuesta'].includes(s.estado))
  const problema = ya ? 'Ya tiene horas extra pedidas para ese día.'
    : despues && limite ? textoLimite(limite)
      : despues && cerrada ? 'Ese mes ya se cerró: ya no se pueden pedir. Hable con RR.HH.'
      : despues && !d.js.length ? 'Ese día no tenía horario.'
        : despues && deMas > 0 && deMas < (ap.parametros.generales.minMinutosHE || 0) ? `Ese día se quedó ${deMas} min después de su salida. Para contar como horas extra, tienen que ser al menos ${ap.parametros.generales.minMinutosHE} min.`
        : despues && deMas <= 0 ? `Ese día su salida era ${salida} y su última marca fue ${ultima || 'ninguna'}: no hay horas de más. Si se quedó y no marcó, primero corrija la marcación.`
          : null
  const listo = !problema && min > 0 && motivo.trim().length >= 4 && (despues ? fecha <= hoy : fecha >= hoy)
  const elegir = v => { setCuando(v); setFecha(v === 'despues' ? sumarDias(hoy, -1) : hoy) }
  const enviar = () => {
    ap.crearSolicitud({ tipo: 'he', colabId: yo.id, solicitante: yo.name, desde: fecha, hasta: fecha, horaIni: despues ? salida : desde, horaFin: despues ? ultima : hasta, minutos: min, obs: motivo.trim(), desdeApp: true, ...(despues ? { despues: true, sugeridos: deMas } : {}) })
    onEnviada()
  }
  const mias = misDe(ap, yo, 'he').map(s => [s.id, `${fechaCorta(s.desde)} · ${duracion(s.minutos || 0)}`, s.obs, s.estado])
  return (
    <Marco titulo="Pedir horas extra" sub={despues ? 'Su jefe se lo pidió y no se cargó antes. Se puede pedir hasta que se cierre el mes; las horas salen de su marca de salida.' : 'Se piden antes del día. Solo se pagan las que muestran sus marcaciones.'} volverA={volverA} onVolver={onVolver} listo={listo} onEnviar={enviar} mias={mias}>
      <Pildoras opciones={[['antes', 'Me voy a quedar'], ['despues', 'Ya las trabajé']]} valor={cuando} onCambio={elegir} />
      <div style={ROTULO}>Día<FechaCel key={cuando} valor={fecha} {...(despues ? { max: hoy } : { min: hoy })} hoy={hoy} onCambio={setFecha} estilo={CAMPO} ariaLabel="Día" /></div>
      {despues ? (
        d.js.length > 0 && <Menta izq={`Su salida era ${salida}`} der={ultima ? `marcó ${ultima}` : 'no marcó'} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div style={ROTULO}>Desde<HoraCel valor={desde} onCambio={setDesde} estilo={CAMPO} ariaLabel="Desde" titulo="Desde" alinear="izq" atajos={[{ hora: salida, texto: 'su salida' }]} /></div>
          <div style={ROTULO}>Hasta<HoraCel valor={hasta} onCambio={setHasta} estilo={CAMPO} ariaLabel="Hasta" titulo="Hasta" alinear="der" /></div>
        </div>
      )}
      <label style={ROTULO}>Para qué<input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder={despues ? 'Por ejemplo: mi jefe me pidió cerrar el inventario' : 'Por ejemplo: cierre de inventario'} style={CAMPO} /></label>
      {problema ? <span style={{ fontSize: 7, lineHeight: 1.5, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 10, padding: '7px 9px' }}>{problema}</span>
        : min > 0 && <Menta izq="Serían" der={`${duracion(min)} de horas extra`} />}
    </Marco>
  )
}

/* HORAS EXTRA PARA SU EQUIPO (30 dic 2026): el jefe las propone desde su celular, una por persona, igual que
   «Proponer» en Asistencia Pro › Horas extra. Cada una acepta o no; sin su sí no hay hora extra. */
export function PedirExtraEquipoPro({ volverA, onVolver, onEnviada }) {
  const { ap, yo } = useProColaborador()
  const { equipo } = useEquipoPro()
  const avisoHE = useAvisoHE()
  const hoy = hoyPro()
  const [para, setPara] = useState(() => new Set())
  const alternar = id => setPara(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const [fecha, setFecha] = useState(sumarDias(hoy, 1))
  const d = diaDe(ap, yo, fecha)
  const salida = d.js.length ? hhmm(d.js[d.js.length - 1].fin) : '18:00'
  const [desde, setDesde] = useState(salida)
  const [hasta, setHasta] = useState(() => { const [h, m] = salida.split(':').map(Number); return `${String(Math.min(23, h + 2)).padStart(2, '0')}:${String(m).padStart(2, '0')}` })
  const [motivo, setMotivo] = useState('')
  const min = minutosEntreHoras(desde, hasta)
  const corto = p => p.name.split(' ').slice(0, 2).join(' ')
  const elegidos = equipo.filter(p => para.has(p.id))
  const yaTienen = elegidos.filter(p => ap.solicitudes.some(s => s.tipo === 'he' && s.colabId === p.id && s.desde === fecha && ['pendiente', 'aprobado', 'propuesta'].includes(s.estado)))
  const ausentes = elegidos.filter(p => ap.aprobadaEn(p.id, fecha, 'vacacion').length || ap.aprobadaEn(p.id, fecha, 'permiso').some(x => !x.porHora && !x.remoto))
  const problema = yaTienen.length ? `${yaTienen.map(corto).join(', ')} ya ${yaTienen.length === 1 ? 'tiene' : 'tienen'} horas extra ese día.`
    : ausentes.length ? `${ausentes.map(corto).join(', ')} no ${ausentes.length === 1 ? 'trabaja' : 'trabajan'} ese día: tiene vacación o permiso.`
      : ap.fechaCerrada(fecha, yo.regionalId) ? 'Ese mes ya se cerró.' : null
  const muchas = problema ? [] : elegidos.filter(p => avisoHE(p.id, fecha, min))
  const listo = !problema && min > 0 && motivo.trim().length >= 4 && fecha >= hoy && para.size > 0
  const enviar = () => {
    elegidos.forEach(p => ap.crearSolicitud({ tipo: 'he', colabId: p.id, desde: fecha, hasta: fecha, horaIni: desde, horaFin: hasta, minutos: min, obs: motivo.trim(), estado: 'propuesta', propuesta: { por: yo.name }, desdeApp: true }))
    onEnviada(elegidos.length)
  }
  const mias = ap.solicitudes.filter(s => s.tipo === 'he' && s.propuesta?.por === yo.name && s.desde >= hoy).sort((a, b) => (a.desde < b.desde ? -1 : 1)).slice(0, 8)
    .map(s => [s.id, ap.personaPorId.get(s.colabId)?.name || '', `${fechaCorta(s.desde)} · ${s.horaIni} a ${s.horaFin}`, s.estado === 'propuesta' ? 'espera' : s.estado === 'rechazado' ? 'nopuede' : s.estado])
  return (
    <Marco titulo="Horas extra para mi equipo" sub="Cada uno las acepta o no en su celular. Solo se pagan las que muestran sus marcaciones." volverA={volverA} onVolver={onVolver} listo={listo} boton="Proponer" onEnviar={enviar} mias={mias} rotulo="Lo que propuso">
      <div style={ROTULO}>Para quién
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {equipo.map(p => {
            const si = para.has(p.id)
            return (
              <button key={p.id} type="button" aria-pressed={si} onClick={() => alternar(p.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 20, padding: '0 8px 0 3px', borderRadius: 99, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 7, fontWeight: 600, background: si ? 'var(--tn-verde)' : 'var(--in-fondo)', color: si ? 'var(--tx-verde)' : 'var(--in-texto)', boxShadow: si ? 'inset 0 0 0 1.2px #00E091' : 'none' }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: si ? '#00B876' : 'var(--in-campo)', color: '#fff', display: 'grid', placeItems: 'center' }}>{si ? <Check size={8} strokeWidth={3} /> : null}</span>
                {corto(p)}
              </button>
            )
          })}
        </span>
      </div>
      <div style={ROTULO}>Día<FechaCel valor={fecha} min={hoy} hoy={hoy} onCambio={setFecha} estilo={CAMPO} ariaLabel="Día" /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div style={ROTULO}>Desde<HoraCel valor={desde} onCambio={setDesde} estilo={CAMPO} ariaLabel="Desde" titulo="Desde" alinear="izq" atajos={[{ hora: salida, texto: 'su salida' }]} /></div>
        <div style={ROTULO}>Hasta<HoraCel valor={hasta} onCambio={setHasta} estilo={CAMPO} ariaLabel="Hasta" titulo="Hasta" alinear="der" /></div>
      </div>
      <label style={ROTULO}>Para qué<input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: cierre de inventario" style={CAMPO} /></label>
      {problema ? <span style={{ fontSize: 7, lineHeight: 1.5, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 10, padding: '7px 9px' }}>{problema}</span>
        : min > 0 && <Menta izq={para.size > 1 ? `Para cada uno · ${duracion(min * para.size)} en total` : 'Serían'} der={duracion(min)} />}
      {muchas.length > 0 && <span style={{ fontSize: 6.8, lineHeight: 1.5, color: 'var(--tx-ambar)' }}>{muchas.map(corto).join(', ')}: con estas {muchas.length === 1 ? 'pasa' : 'pasan'} el aviso de muchas horas extra del mes.</span>}
    </Marco>
  )
}

/* Lo que el jefe le propone: la persona acepta o no. Sin su sí no hay hora extra (es un acuerdo). */
export function ResponderPropuestaPro({ id, volverA, onVolver, onListo }) {
  const { ap } = useProColaborador()
  const s = ap.solicitudes.find(x => x.id === id)
  if (!s) return null
  const quien = s.propuesta?.por || 'Su jefe'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      <BarraVolver texto={volverA} onVolver={onVolver} conTema />
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>{quien} le propone horas extra</b>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 0', lineHeight: 1.5 }}>Solo cuentan si usted acepta. Si ese día no puede, puede decir que no.</span>
      <div style={{ ...TARJETA, display: 'grid', gap: 8 }}>
        <Menta izq={`${DIAS_LARGOS[diaSemana(s.desde)]} ${+s.desde.slice(8)} de ${MESES[+s.desde.slice(5, 7) - 1]}`} der={`${s.horaIni} a ${s.horaFin} · ${duracion(s.minutos || 0)}`} />
        {s.obs && <span style={ROTULO}>Para qué<b style={{ fontSize: 8.4, fontWeight: 500, color: 'var(--in-texto)' }}>{s.obs}</b></span>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <button type="button" onClick={() => { ap.responderPropuesta(s.id, false); onListo('Le avisamos a su jefe que no puede.') }} style={{ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, background: 'var(--in-fondo)', color: 'var(--in-texto)', cursor: 'pointer' }}>No puedo</button>
        <button type="button" onClick={() => { ap.responderPropuesta(s.id, true); onListo('Aceptó las horas extra.') }} style={{ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, background: '#00E091', color: NAVY, cursor: 'pointer' }}>Acepto</button>
      </div>
    </div>
  )
}

export function CambioHorarioPro({ fecha: inicial, volverA, onVolver, onEnviada }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const [fecha, setFecha] = useState(inicial && inicial > hoy ? inicial : sumarDias(hoy, 1))
  const [horarioId, setHorarioId] = useState('')
  const [obs, setObs] = useState('')
  const d = diaDe(ap, yo, fecha)
  const opciones = horariosParaCambio(ap.horarios, d.prog.horario, yo.regionalId).filter(h => h.id !== d.prog.horario?.id)
  const ya = ap.solicitudes.some(s => s.tipo === 'cambio' && s.colabId === yo.id && s.desde === fecha && ['pendiente', 'aprobado'].includes(s.estado))
  const cerrada = ap.fechaCerrada(fecha, yo.regionalId)
  const listo = horarioId && !ya && !cerrada && fecha > hoy
  const enviar = () => { ap.crearSolicitud({ tipo: 'cambio', colabId: yo.id, solicitante: yo.name, desde: fecha, hasta: fecha, horarioId, obs: obs.trim() || 'Pedido desde la app', desdeApp: true }); onEnviada() }
  const mias = misDe(ap, yo, 'cambio').map(s => [s.id, `${fechaCorta(s.desde)} · ${ap.horarioPorId.get(s.horarioId)?.nombre || 'Otro horario'}`, s.obs, s.estado])
  return (
    <Marco titulo="Cambio de horario" sub="Para trabajar un día con otro horario. Aprobado, ese día marca con el horario nuevo." volverA={volverA} onVolver={onVolver} listo={listo} onEnviar={enviar} mias={mias}>
      <div style={ROTULO}>¿Qué día?<FechaCel valor={fecha} min={sumarDias(hoy, 1)} hoy={hoy} onCambio={f => { setFecha(f); setHorarioId('') }} estilo={CAMPO} ariaLabel="Día" /></div>
      <Menta izq="Ese día le toca" der={d.js.length ? turnoDe(d) : 'Libre'} />
      {opciones.length ? <div style={ROTULO}>¿Con qué horario?<Pildoras valor={horarioId} onCambio={setHorarioId} opciones={opciones.map(h => [h.id, h.nombre])} /></div>
        : <span style={{ fontSize: 6.8, color: 'var(--tx-ambar)' }}>Su horario de ese día no permite pedir cambios. Consulte con RR.HH.</span>}
      <label style={ROTULO}>¿Por qué? (opcional)<input value={obs} onChange={e => setObs(e.target.value)} placeholder="Cubre a un compañero, capacitación…" style={CAMPO} /></label>
      {(ya || cerrada) && <span style={{ fontSize: 6.8, color: 'var(--tx-ambar)' }}>{ya ? 'Ya pidió un cambio para ese día.' : 'Ese día ya está cerrado: no se puede cambiar.'}</span>}
    </Marco>
  )
}

export function CompensarPro({ volverA, onVolver, onEnviada }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const [fecha, setFecha] = useState(sumarDias(hoy, -1))
  const [desde, setDesde] = useState('09:00')
  const [hasta, setHasta] = useState('13:00')
  const [obs, setObs] = useState('')
  const coef = ap.parametros.solicitudes.coefCompensacion
  const tipoDia = ap.feriadoDe(fecha, yo.regionalId) ? 'feriado' : diaSemana(fecha) === 7 ? 'domingo' : 'regular'
  const trab = minutosEntreHoras(desde, hasta)
  const vale = Math.round(trab * (coef[tipoDia] ?? 1))
  const limite = ap.pasoLimite(fecha)
  const cerrada = ap.fechaCerrada(fecha, yo.regionalId) || !!limite
  const listo = trab > 0 && obs.trim().length >= 4 && fecha <= hoy && !cerrada
  const enviar = () => { ap.crearSolicitud({ tipo: 'compensacion', colabId: yo.id, solicitante: yo.name, desde: fecha, hasta: fecha, horaIni: desde, horaFin: hasta, minutos: vale, obs: obs.trim(), desdeApp: true }); onEnviada() }
  const mias = misDe(ap, yo, 'compensacion').map(s => [s.id, `${fechaCorta(s.desde)} · ${duracion(s.minutos || 0)}`, s.obs, s.estado])
  return (
    <Marco titulo="Trabajo por compensar" sub="Horas que trabajó fuera de su horario y se le devuelven libres. Se registran después de trabajarlas." volverA={volverA} onVolver={onVolver} listo={listo} onEnviar={enviar} mias={mias}>
      <div style={ROTULO}>¿Qué día trabajó?<FechaCel valor={fecha} max={hoy} hoy={hoy} onCambio={setFecha} estilo={CAMPO} ariaLabel="Día" /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <div style={ROTULO}>Desde<HoraCel valor={desde} onCambio={setDesde} estilo={CAMPO} ariaLabel="Desde" titulo="Desde" alinear="izq" /></div>
        <div style={ROTULO}>Hasta<HoraCel valor={hasta} onCambio={setHasta} estilo={CAMPO} ariaLabel="Hasta" titulo="Hasta" alinear="der" /></div>
      </div>
      {trab > 0 && <Menta izq={`Por compensar · ${tipoDia === 'regular' ? 'hábil' : tipoDia} × ${coef[tipoDia] ?? 1}`} der={duracion(vale)} />}
      <label style={ROTULO}>¿Qué hizo?<input value={obs} onChange={e => setObs(e.target.value)} placeholder="Inventario de fin de mes…" style={CAMPO} /></label>
      <span style={{ fontSize: 6.8, color: 'var(--in-mute)' }}>Hoy tiene <b style={{ color: 'var(--in-texto)' }}>{duracion(ap.saldoCompensacion(yo.id).saldo)}</b> para usar. Se usan pidiendo un permiso «Compensación de horas».</span>
      {cerrada && <span style={{ fontSize: 6.8, color: 'var(--tx-ambar)' }}>{limite ? textoLimite(limite) : 'Ese día ya está cerrado: no se puede registrar.'}</span>}
    </Marco>
  )
}

export function CorregirPro({ fecha: inicial, volverA, onVolver, onEnviada }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const [fecha, setFecha] = useState(inicial && inicial <= hoy ? inicial : hoy)
  const d = diaDe(ap, yo, fecha)
  const marcasEsperadas = d.js.flatMap((j, i) => [[`e${i}`, `Entrada${d.js.length > 1 ? ` ${d.n[i].de.replace(/^de la /, '')}` : ''}`, hhmm(j.ini)], [`s${i}`, `Salida${d.js.length > 1 ? ` ${d.n[i].de.replace(/^de la /, '')}` : ''}`, hhmm(j.fin)]])
  const [cual, setCual] = useState('')
  const elegida = marcasEsperadas.find(m => m[0] === cual)
  const [hora, setHora] = useState('')
  const [que, setQue] = useState('')
  const limite = ap.pasoLimite(fecha)
  const cerrada = ap.fechaCerrada(fecha, yo.regionalId) || !!limite
  const listo = elegida && hora && que.trim().length >= 4 && !cerrada
  const enviar = () => {
    ap.crearSolicitud({ tipo: 'permiso', colabId: yo.id, solicitante: yo.name, desde: fecha, hasta: fecha, porHora: false, motivoId: 'm-olvido', obs: `${elegida[1]} a las ${hora}. ${que.trim()}`, marca: { cual, hora }, desdeApp: true })
    onEnviada()
  }
  const mias = ap.solicitudes.filter(s => s.colabId === yo.id && s.tipo === 'permiso' && s.motivoId === 'm-olvido').sort((a, b) => (a.creada < b.creada ? 1 : -1)).slice(0, 6).map(s => [s.id, fechaCorta(s.desde), s.obs, s.estado])
  return (
    <Marco titulo="Corregir una marcación" sub="Si olvidó marcar o marcó mal. Llega a su jefe como permiso por olvido de marcación." volverA={volverA} onVolver={onVolver} listo={listo} onEnviar={enviar} mias={mias}>
      <div style={ROTULO}>Día<FechaCel valor={fecha} max={hoy} hoy={hoy} onCambio={f => { setFecha(f); setCual(''); setHora('') }} estilo={CAMPO} ariaLabel="Día" /></div>
      {d.js.length ? (
        <>
          <div style={ROTULO}>¿Qué marca?<Pildoras valor={cual} onCambio={v => { setCual(v); setHora(marcasEsperadas.find(m => m[0] === v)?.[2] || '') }} opciones={marcasEsperadas.map(([v, t]) => [v, t])} /></div>
          {elegida && <div style={ROTULO}>¿A qué hora fue?<HoraCel valor={hora} onCambio={setHora} estilo={CAMPO} ariaLabel="Hora" titulo={elegida[1]} atajos={[{ hora: elegida[2], texto: 'su horario' }]} /></div>}
          <label style={ROTULO}>¿Qué pasó?<input value={que} onChange={e => setQue(e.target.value)} placeholder="Se me acabó la batería del celular" style={CAMPO} /></label>
        </>
      ) : <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>Ese día no tenía jornada.</span>}
      {cerrada && <span style={{ fontSize: 6.8, color: 'var(--tx-ambar)' }}>{limite ? textoLimite(limite) : 'Ese día ya está cerrado: no se puede corregir.'}</span>}
    </Marco>
  )
}

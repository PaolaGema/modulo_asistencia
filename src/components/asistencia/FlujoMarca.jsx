import { useState } from 'react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { ahora as relojAhora, aMin, hhmm, duracion, accionDelMomento, rostroBloquea } from '../../data/asistenciaData'
import { RegistroRostroPro, EsperaRostroPro } from '../asistenciaPro/RostroPro'
import Terminal from '../asistenciaPro/Terminal'
import './asistencia.css'

/* ── MARCAR EN ASISTENCIA (31 dic 2026) ── el mismo biométrico de Asistencia Pro (Terminal.jsx): busca la ubicación,
   confirma, lee el rostro y despide, todo en un solo equipo. Reemplaza la ventana «Va a marcar…» y el flujo claro
   de tres pasos. Aquí solo va lo propio de Asistencia: el descanso, la tolerancia y las reglas de cada política. */
const QUE = { entrada: 'su entrada', pausa_inicio: 'el inicio de su descanso', pausa_fin: 'la vuelta de su descanso', salida: 'su salida' }
const BOTON = { entrada: 'Marcar entrada', pausa_inicio: 'Iniciar descanso', pausa_fin: 'Volver del descanso', salida: 'Marcar salida' }
const HECHO = { entrada: 'Entrada registrada', pausa_inicio: 'Descanso iniciado', pausa_fin: 'Volvió de su descanso', salida: 'Salida registrada' }
const SEGUIR = { entrada: 'entrada', salida: 'salida', pausa_inicio: 'descanso', pausa_fin: 'vuelta' }
const SALUDO = { entrada: n => `¡Que tenga un gran día, ${n}! ☀️`, pausa_inicio: n => `¡Disfrute su descanso, ${n}! ☕`, pausa_fin: n => `¡Qué bueno verlo de vuelta, ${n}! 💪`, salida: n => `¡Buen trabajo hoy, ${n}! 🌙` }
const vigente = m => !m.anulada && !m.rechazada

export default function FlujoMarca({ tipo: tipoInicial, onCerrar }) {
  const at = useAsistencia()
  const yo = at.yo
  const [tipo, setTipo] = useState(tipoInicial)
  const ex = at.exigenciasDe(yo, at.hoy)
  const g = at.ajustesGenerales
  const bio = yo.bio
  const [previo, setPrevio] = useState(ex.rostro && (!bio?.consentimiento || !bio?.enrolado) ? 'aviso' : null)
  /* Cómo estaba el día al abrir: al guardar la marca cambia, y lo que se está mostrando no debe cambiar con él. */
  const [{ j, h }] = useState(() => ({ j: at.jornadaDe(yo, at.hoy), h: at.horarioDe(yo, at.hoy) || yo.horario }))

  if (previo === 'registro') {
    const aprueba = !!g.aprobarRostro?.on
    const rostro = { bio, aprueba, espera: aprueba && g.aprobarRostro.mientras === 'espera', diasSelfie: g.retencionSelfies, guardar: datos => at.actualizarBio(yo.id, datos) }
    return <RegistroRostroPro yo={yo} rostro={rostro} tipo={SEGUIR[tipo]} onSeguir={() => setPrevio(null)} onVolver={() => setPrevio('aviso')} onCerrar={onCerrar} />
  }
  if (!previo && ex.rostro && rostroBloquea(bio, g)) return <EsperaRostroPro onCerrar={onCerrar} />

  const acc = accionDelMomento(j, h, relojAhora().getHours() * 60 + relojAhora().getMinutes())
  const sinDescanso = (h?.pausa || 0) > 0 && !(j.marcas || []).some(m => m.tipo === 'pausa_inicio' && vigente(m))
  const llega = min => comoLlega(tipo, { h, j, min, tolerancia: yo.politica?.tolerancia ?? 10, acc })
  const marca = {
    que: QUE[tipo], boton: BOTON[tipo], titulo: HECHO[tipo].split(' ')[0] === 'Volvió' ? 'Vuelta del descanso' : tipo === 'pausa_inicio' ? 'Descanso' : HECHO[tipo].split(' ')[0],
    hecho: HECHO[tipo], saludo: SALUDO[tipo](yo.name.split(' ')[0]), llega,
    datos: min => {
      const { dato, ojo } = llega(min)
      return [h?.modo === 'fijo' && ['Turno', `${h.entrada} – ${h.salida}`], dato && [...dato, ojo]].filter(Boolean)
    },
    /* Salir antes sin haber descansado: casi siempre quería iniciar su descanso. */
    alterna: tipo === 'salida' && acc.temprano && sinDescanso ? { texto: 'Mejor, iniciar su descanso', onClick: () => setTipo('pausa_inicio') } : null,
  }
  const puntos = (yo.lugares?.length ? yo.lugares : [yo.lugar]).filter(l => l?.geo).map(l => ({ nombre: l.nombre, geo: l.geo, radio: yo.politica?.radio || l.geo.radio || 150 }))
  const marcar = ({ ubicacion, revisar, enSuLugar }) => {
    if (enSuLugar && bio?.porAprobar?.dentro === null) at.actualizarBio(yo.id, { porAprobar: { ...bio.porAprobar, dentro: true } })
    const m = at.marcar(yo, tipo, { ...ubicacion, revisar, score: ex.rostro ? +(0.86 + Math.random() * 0.1).toFixed(2) : null })
    return { min: m.min, hora: hhmm(m.min) }
  }
  /* Demo: como quien nunca registró su rostro. Borra el suyo, solo en este navegador. */
  const primeraVez = () => { at.actualizarBio(yo.id, { consentimiento: null, enrolado: null, porAprobar: null, aprobado: null, rechazado: null, pedidoRegistro: null }); setPrevio('aviso') }
  return (
    <Terminal key={previo || 'marcar'} marca={marca} yo={yo} puntos={puntos} exige={ex.geocerca} remoto={ex.remotoHoy} conRostro={ex.rostro} falta={previo === 'aviso'} bio={bio}
      reloj={relojAhora} hoy={at.hoy} onRegistrar={() => setPrevio('registro')} onPrimeraVez={ex.rostro ? primeraVez : null} onMarcar={marcar} onCerrar={onCerrar} />
  )
}

/* Lo que esa marca significa: igual antes de marcar que al reconocerlo. */
function comoLlega(tipo, { h, j, min, tolerancia, acc }) {
  const fijo = h?.modo === 'fijo'
  if (tipo === 'entrada') {
    if (!fijo) return { chip: 'Horario flexible', dato: ['Horario', 'Flexible'] }
    if (min >= aMin(h.salida)) return { ojo: true, chip: 'Fuera de su horario', dato: ['Entrada', 'Fuera de horario'], nota: 'Su turno ya terminó. Si tiene horas extra autorizadas, márquela igual: RR.HH. la va a revisar.' }
    const tarde = min - aMin(h.entrada)
    if (tarde > tolerancia) return { ojo: true, chip: `${duracion(tarde)} tarde`, dato: ['Llegada', `${duracion(tarde)} tarde`], nota: 'Se registra como atraso. Si tuvo un motivo, puede justificarlo después.' }
    if (tarde > 0) return { chip: 'Dentro de la tolerancia', dato: ['Llegada', 'En tolerancia'] }
    return { chip: tarde ? `A tiempo · ${duracion(-tarde)} antes` : 'A tiempo', dato: ['Llegada', tarde ? `${duracion(-tarde)} antes` : 'A tiempo'] }
  }
  if (tipo === 'pausa_inicio') return h?.pausa ? { chip: `Tiene ${h.pausa} min · vuelve a las ${hhmm(min + h.pausa)}`, dato: ['Vuelve a las', hhmm(min + h.pausa)] } : { chip: 'Inicio del descanso' }
  if (tipo === 'pausa_fin') {
    const ini = [...(j.marcas || [])].reverse().find(m => m.tipo === 'pausa_inicio' && vigente(m))
    const dura = ini ? Math.max(0, min - ini.min) : 0
    const pasado = h?.pausa && dura > h.pausa
    return { ojo: !!pasado, chip: pasado ? `Se pasó ${duracion(dura - h.pausa)} de su descanso` : `Lleva ${duracion(dura)} de descanso`, dato: ['Descansó', duracion(dura)], nota: pasado ? 'Se descuentan de su jornada.' : null }
  }
  if (acc.temprano) return { ojo: true, chip: `Le faltan ${duracion(acc.falta)} de jornada`, dato: ['Trabajó', duracion(j.trabajado)], nota: 'Si marca la salida, su día se cierra y ya no podrá volver a marcar hoy.' }
  return { chip: 'Jornada completa', dato: ['Trabajó', duracion(j.trabajado)] }
}


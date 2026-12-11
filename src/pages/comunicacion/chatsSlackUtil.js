import { colaboradoresData } from '../personas/colaboradoresData'
import { ahora, hoyISO, iso, sumarDias, aFecha, diaISO, esHabil, FERIADOS, HORARIOS_SEED, DIAS_LARGOS, MESES } from '../../data/asistenciaData'

/* Constantes y ayudas del chat estilo Slack (aparte de los componentes, para que Vite recargue bien). */

export const APP = 'Souly Asistencia'
export const CAL = 'Calendario'
export const esApp = n => n === APP || n === CAL
export const RRHH = 'Recursos Humanos'
export const CONECTADOS = new Set(['Ana Martínez Ruiz', 'Diego Morales', 'Carolina Vega', 'Daniela Flores', 'Vania Sabrina Vargas', 'Martín Solano', 'Paola Arce'])
export const AUSENTES_AHORA = new Set(['Paola Arce'])
export const RAPIDAS = ['✅', '👀', '🙌']
export const EMOJIS = ['👍', '❤️', '😂', '🎉', '🙌', '✅', '👀', '🙏', '🔥', '👏', '😮', '💯', '😊', '🤔', '🚀', '📌', '☕', '🎄']

export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const iniciales = n => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()
export const esHora = h => /\d:\d/.test(h || '')
export const horaAhora = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const nuevoId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
export const conectado = n => CONECTADOS.has(n) && !AUSENTES_AHORA.has(n) && !estadoDe(n)?.fuera
export const peso = b => (b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${Math.round(b / 1024)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)

// La ficha de una persona: del directorio, o lo que diga su conversación.
export function infoPersona(nombre, conversaciones = []) {
  const p = colaboradoresData.find(x => x.name === nombre)
  if (p) return { nombre, cargo: p.cargo, depto: p.depto, email: p.email }
  const c = conversaciones.find(x => x.tipo === 'personal' && x.nombre === nombre)
  const [cargo, depto] = (c?.detalle || '').split(/\s+[—-]\s+/)
  return { nombre, cargo: cargo || '', depto: depto || '', email: '' }
}

export const adjuntosDe = m => m.adjuntos || (m.adjunto ? [m.adjunto] : [])

/* ── FECHAS CORTAS PARA EL CHAT ── */
const diaMes = s => { const d = aFecha(s); return `${DIAS_LARGOS[diaISO(s)]} ${d.getDate()}` }
const diaMesLargo = s => { const d = aFecha(s); return `${DIAS_LARGOS[diaISO(s)]} ${d.getDate()} de ${MESES[d.getMonth()]}` }
export const proximoHabil = s => { let d = sumarDias(s, 1); while (!esHabil(d)) d = sumarDias(d, 1); return d }
const hh = d => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
// «hoy a las 15:20», «mañana a las 9:00», «el lunes 15 a las 8:00».
export function cuandoTexto(ms) {
  const d = new Date(ms)
  const dia = iso(d)
  const hoy = hoyISO()
  if (dia === hoy) return `hoy a las ${hh(d)}`
  if (dia === sumarDias(hoy, 1)) return `mañana a las ${hh(d)}`
  return `el ${diaMes(dia)} a las ${hh(d)}`
}
const a = (dia, h, m = 0) => { const d = aFecha(dia); d.setHours(h, m, 0, 0); return d.getTime() }
const proximoLunes = () => { const h = hoyISO(); return sumarDias(h, 8 - diaISO(h)) }
// Las opciones de «Recordarme» y «Programar envío», como en Slack.
export function opcionesRecordar() {
  const t = ahora().getTime()
  return [
    { label: 'En 20 minutos', cuando: t + 20 * 60000 },
    { label: 'En 1 hora', cuando: t + 60 * 60000 },
    { label: 'Mañana a las 9:00', cuando: a(sumarDias(hoyISO(), 1), 9) },
    { label: 'El lunes a las 9:00', cuando: a(proximoLunes(), 9) },
  ]
}
export function opcionesProgramar() {
  const man = sumarDias(hoyISO(), 1)
  const lun = proximoLunes()
  return [
    { label: 'Mañana a las 9:00', sub: diaMes(man), cuando: a(man, 9) },
    { label: 'El lunes a las 8:00', sub: diaMes(lun), cuando: a(lun, 8) },
  ]
}
export const ahoraMs = () => ahora().getTime()
// Para el campo «Elegir fecha y hora…» (datetime-local) y de vuelta.
export const paraCampo = ms => { const d = new Date(ms); return `${iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
export const deCampo = v => { const [f, h] = v.split('T'); const [H, M] = h.split(':').map(Number); return a(f, H, M) }

/* ── EL ESTADO DE CADA PERSONA, AUTOMÁTICO ──
   En SoulyHR no lo escribe nadie: sale de Zona HR (vacaciones y permisos aprobados, cumpleaños de la
   ficha) y de Asistencia (si ya marcó su salida). En la demo, cuatro personas lo muestran, con fechas
   que se mueven con el día de hoy. «fuera» apaga el punto verde de conectado. */
const ESTADOS_DEMO = {
  'Daniela Flores': { tipo: 'vacaciones', dias: 1 },
  'Paola Arce': { tipo: 'permiso', hasta: '14:00' },
  'Nicolás Zapata': { tipo: 'salida' },
  'Carolina Vega': { tipo: 'cumple' },
}
export function estadoDe(nombre) {
  const e = ESTADOS_DEMO[nombre]
  if (!e) return null
  const n = nombre.split(' ')[0]
  if (e.tipo === 'vacaciones') {
    const hasta = sumarDias(hoyISO(), e.dias)
    const vuelve = proximoHabil(hasta)
    return {
      emoji: '🌴', corto: 'De vacaciones', fuera: true,
      largo: `De vacaciones hasta el ${diaMes(hasta)} · vuelve el ${diaMesLargo(vuelve)}`,
      aviso: [`${n} está de vacaciones`, ` hasta el ${diaMes(hasta)}. Puede escribirle igual: lo verá a la vuelta, el ${diaMes(vuelve)}.`],
    }
  }
  if (e.tipo === 'permiso') {
    return {
      emoji: '📝', corto: 'Con permiso', fuera: true,
      largo: `Con permiso hoy hasta las ${e.hasta}`,
      aviso: [`${n} tiene permiso`, ` hasta las ${e.hasta}. Puede escribirle igual: lo verá a la vuelta.`],
    }
  }
  if (e.tipo === 'salida') {
    return {
      emoji: '🌙', corto: 'Fuera de horario', fuera: true,
      largo: 'Fuera de horario · ya marcó su salida',
      aviso: [`${n} ya terminó su jornada.`, ` Puede escribirle igual, o programar el mensaje con la flecha junto a enviar.`],
    }
  }
  return { emoji: '🎂', corto: 'Cumpleaños', largo: 'Hoy es su cumpleaños 🎉', fuera: false }
}

/* ── LA APP CALENDARIO ──
   Cada mañana manda la agenda del día con lo que ya sabe SoulyHR: su horario, cumpleaños, quién no
   está y lo que viene (eventos y el próximo feriado). Las invitaciones llegan con Asistiré / No podré. */
export function conversacionCalendario() {
  const hoy = hoyISO()
  const d = aFecha(hoy)
  const hor = HORARIOS_SEED[0]
  const trabaja = esHabil(hoy, hor)
  const town = (() => { let x = sumarDias(hoy, 6); while (diaISO(x) !== 5) x = sumarDias(x, 1); return x })()
  const feriado = Object.keys(FERIADOS).sort().find(f => f > hoy)
  const vac = estadoDe('Daniela Flores')
  const bloques = [
    {
      filas: [
        { e: '🕘', t: trabaja ? `Su horario: *${hor.entrada} – ${hor.salida}*` : 'Hoy no le toca trabajar', s: trabaja ? `${hor.nombre} · pausa de ${hor.pausaDesde} a ${hor.pausaHasta}` : 'Disfrute el día' },
        { e: '🎂', t: 'Cumpleaños de *Carolina Vega*', s: 'Marketing', boton: { label: 'Saludar', accion: 'saludar', nombre: 'Carolina Vega' } },
        { e: '🌴', t: '*Daniela Flores* está de vacaciones', s: vac.largo.split(' · ')[1].replace(/^./, c => c.toUpperCase()) },
      ],
    },
    {
      titulo: 'Lo que viene:',
      filas: [
        { e: '📣', t: 'Town Hall trimestral', s: `${diaMesLargo(town).replace(/^./, c => c.toUpperCase())} · 16:00 · auditorio y videollamada` },
        feriado && { e: '🎉', t: `${FERIADOS[feriado]} · feriado`, s: diaMesLargo(feriado).replace(/^./, c => c.toUpperCase()) },
      ].filter(Boolean),
    },
  ]
  return {
    id: 'app-calendario', tipo: 'app', app: CAL, nombre: CAL, detalle: 'App de SoulyHR · su agenda de Zona HR › Calendario y Asistencia',
    hora: '8:00 AM', noLeidos: 2, miembros: [], esApp: true,
    mensajes: [
      {
        id: `agenda-${hoy}`, autor: CAL, dia: 'Hoy', hora: '8:00 AM', reacciones: {}, respuestas: [],
        texto: `Buenos días. Esto es lo suyo para hoy, *${DIAS_LARGOS[diaISO(hoy)]} ${d.getDate()} de ${MESES[d.getMonth()]}*:`,
        bloques, botones: [{ label: 'Ver mi calendario', to: '/mi-espacio/calendario' }],
      },
      {
        id: 'inv-townhall', autor: CAL, dia: 'Hoy', hora: '8:01 AM', reacciones: {}, respuestas: [],
        texto: `*Recursos Humanos* lo invitó a *Town Hall trimestral* · ${diaMes(town)} a las 16:00.`,
        invitacion: true,
      },
    ],
  }
}

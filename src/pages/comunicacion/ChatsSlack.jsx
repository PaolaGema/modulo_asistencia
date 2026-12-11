import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Plus, Archive, Hash, Lock, ChevronDown, AtSign, MessageSquareText, MessageSquare,
  Pin, FileText, Headphones, X, Bookmark, PencilLine, Users, Info, Star, BellOff, Bell,
  LogOut, CheckCheck, ArchiveRestore, Compass, Reply, Smile, Mail, AlarmClock, Clock, CalendarDays, Send,
} from 'lucide-react'
import { conversacionesSeed } from './chatsData'
import { useCanales, canalesPara } from '../../hooks/useCanales'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUser } from '../../context/UserContext'
import { colaboradoresData } from '../personas/colaboradoresData'
import { Modal, MenuAcciones } from '../../components/documentacion/comunes'
import ConfirmarAccionModal from '../../components/layout/ConfirmarAccionModal'
import {
  APP, CAL, RRHH, slug, esHora, horaAhora, nuevoId, conectado, infoPersona, adjuntosDe, estadoDe,
  conversacionCalendario, opcionesRecordar, cuandoTexto, ahoraMs, paraCampo, deCampo,
} from './chatsSlackUtil'
import { Foto, Texto, Mensaje, Escribir, ElegirPersonas, Adjunto, EmojiEstado } from './chatsSlackPiezas'
import './chatsSlack.css'

/* MIS CHATS, ESTILO SLACK (opción A de «Comunicación estilo Slack · Propuestas», 10 dic 2026).
   Tres tarjetas con las piezas de SoulyHR y el orden de Slack:
   · izquierda, la barra: Hilos, Menciones, Guardados y Borradores; Destacados, Canales (# públicos,
     candado privados), Mensajes directos (de a dos o de a varios) y Apps. Cada sección se pliega.
   · centro, la conversación: mensajes en filas, reacciones, hilos, fijados, archivos, reunión rápida.
   · derecha, un panel a la vez: el hilo, el perfil de una persona o los detalles de la conversación.
   Agenda, estados y recordatorios (opciones 1A + 2A + 3 de «Agenda, estados y recordatorios», 11 dic):
   · la app Calendario manda cada mañana la agenda del día y las invitaciones con Asistiré / No podré;
   · al lado de cada nombre, el estado que sale solo de Zona HR y Asistencia (🌴 📝 🌙 🎂), y un aviso
     antes de escribirle a quien no está;
   · «Recordarme…» en el menú de cada mensaje y «Programar envío» en la flecha junto a enviar.
   Todo lo que la persona hace (mensajes, canales nuevos, archivar, silenciar…) se guarda en el
   navegador, como el resto de la demo. Lo que borra o saca de una conversación pide confirmación. */

/* ── las conversaciones de la demo ── */

const reac = obj => Object.fromEntries(Object.entries(obj || {}).map(([e, v]) => [e, typeof v === 'number' ? { n: v } : v]))

const EXTRAS = {
  'g-onboarding': {
    miembros: ['Paola Arce', 'Diego Morales', 'Ana Martínez Ruiz', 'Martín Solano', 'Daniela Flores'],
    descripcion: 'Ruta de ingreso de la camada de junio: buddies y RR.HH.',
    reacciones: { 1: { '👋': { n: 4 } }, 3: { '🙌': { n: 2 } }, 4: { '👍': { n: 3, mia: true }, '✅': { n: 1 } } },
    adjuntos: { 4: { nombre: 'Checklist ingreso — junio.pdf', peso: '240 KB' } },
    fijados: [1],
    hilos: {
      2: [
        { autor: 'Paola Arce', texto: 'Me suena bien el primero. @Juan Pérez ¿le sumamos también la charla de seguridad?', hora: '11:20 AM' },
        { autor: 'Ana Martínez Ruiz', texto: 'La charla la doy yo ese mismo día 🙌', hora: '11:24 AM', reacciones: { '❤️': { n: 2 } } },
      ],
    },
  },
  'g-trabajito': {
    miembros: ['Ana Martínez Ruiz', 'Roberto Peña', 'Vania Sabrina Vargas', 'Carolina Vega', 'Nicolás Zapata', 'Andrea Núñez'],
    descripcion: 'Todo el equipo: avisos del día a día, eventos y fotos.',
    reacciones: { 1: { '☀️': { n: 9 } }, 4: { '❤️': { n: 1 } }, 5: { '📸': { n: 4 }, '❤️': { n: 6 } } },
    hilos: { 2: [{ autor: 'Ana Martínez Ruiz', texto: 'Te guardamos un café para después del cierre ☕', hora: '9:25 AM' }] },
  },
  'g-tecnologia': {
    miembros: ['Alejandro Ríos', 'Martín Solano', 'Facundo Medina', 'Diego Morales'],
    descripcion: 'Despliegues, pruebas y guardias del área de Tecnología.',
    reacciones: { 2: { '✅': { n: 3 } } }, fijados: [1],
  },
  'p-carolina': { reacciones: { 2: { '🎉': { n: 1 } } } },
}

const APP_CONV = {
  id: 'app-souly', tipo: 'app', nombre: APP, detalle: 'App de SoulyHR · avisos de Asistencia y Zona HR',
  hora: 'Ayer', noLeidos: 1, miembros: [],
  mensajes: [
    { id: 1, autor: APP, dia: 'Ayer', hora: '6:05 PM', texto: 'Su salida era a las 18:00 y todavía no la marca. ¿Ya terminó su jornada?', botones: [{ label: 'Ir a Mi asistencia', to: '/mi-espacio/mi-asistencia' }] },
    { id: 2, autor: APP, dia: 'Hoy', hora: '8:40 AM', texto: 'Tiene un documento nuevo en Zona HR › Mis documentos.', botones: [{ label: 'Ver mis documentos', to: '/mi-espacio/zona-hr/documentos' }] },
  ],
}

function semilla() {
  return [...conversacionesSeed.map(c => {
    const x = EXTRAS[c.id] || {}
    const dia = esHora(c.hora) ? 'Hoy' : c.hora
    return {
      ...c,
      privado: c.tipo === 'grupo',
      descripcion: x.descripcion || '',
      miembros: c.tipo === 'personal' ? [c.nombre] : (x.miembros || [...new Set(c.mensajes.filter(m => !m.mio).map(m => m.autor))]),
      mensajes: c.mensajes.map(m => ({
        ...m,
        dia,
        reacciones: reac(x.reacciones?.[m.id]),
        adjunto: x.adjuntos?.[m.id],
        fijado: x.fijados?.includes(m.id) || false,
        respuestas: (x.hilos?.[m.id] || []).map((r, i) => ({ ...r, id: `${m.id}-r${i}`, reacciones: reac(r.reacciones) })),
      })),
    }
  }), APP_CONV]
}
const SEMILLA = semilla()

// Los canales y grupos que arma RR.HH. en Comunicación › Canales y grupos.
function comoConversacion(c) {
  const canal = c.tipo === 'canal'
  return {
    id: `oficial-${c.id}`, tipo: canal ? 'canal' : 'grupo', oficial: true, privado: false, nombre: c.nombre,
    detalle: canal ? 'Canal de la empresa · solo publica Recursos Humanos' : `Canal oficial · ${c.para}`,
    descripcion: canal ? 'Anuncios oficiales de Recursos Humanos para toda la empresa.' : `Canal de ${c.para}, armado por RR.HH.`,
    personas: c.personas, hora: c.publicaciones?.at(-1)?.hora || '', noLeidos: 0, miembros: [],
    mensajes: (c.publicaciones || []).map((p, i) => ({
      id: `p${i}`, autor: RRHH, titulo: p.titulo, texto: p.texto, hora: p.hora, dia: p.dia,
      reacciones: reac(p.reacciones), respuestas: [], fijado: !!c.fijado && i === (c.publicaciones.length - 1),
    })),
  }
}

// Las menciones, respuestas y reacciones que le llegan a quien mira la demo.
const ACTIVIDAD = [
  { id: 'a1', tipo: 'mencion', conv: 'g-onboarding', hilo: 2, autor: 'Paola Arce', texto: 'Me suena bien el primero. @Juan Pérez ¿le sumamos también la charla de seguridad?', hora: '11:20 AM', nuevo: true },
  { id: 'a2', tipo: 'hilo', conv: 'g-onboarding', hilo: 2, autor: 'Ana Martínez Ruiz', texto: 'La charla la doy yo ese mismo día 🙌', hora: '11:24 AM', nuevo: true },
  { id: 'a3', tipo: 'reaccion', conv: 'g-onboarding', msg: 3, autor: 'Diego Morales', emoji: '🙌', texto: 'El primero, junto con la entrega de equipos. El segundo día ya entra a las tareas de su área.', hora: '11:31 AM' },
  { id: 'a4', tipo: 'mencion', conv: 'oficial-rrhh', autor: RRHH, texto: '@canal Canasta navideña 🎄 — Se entrega la segunda semana de diciembre en cada sucursal.', hora: 'Ayer' },
  { id: 'a5', tipo: 'reaccion', conv: 'g-trabajito', msg: 4, autor: 'Ana Martínez Ruiz', emoji: '❤️', texto: 'Perfecto, ahí confirmo la lista de los que ingresan esta semana.', hora: 'Ayer' },
]
const TIPO_ACT = { mencion: ['Lo mencionó', AtSign], hilo: ['Respondió en un hilo que usted sigue', Reply], reaccion: ['Reaccionó', Smile] }

/* ── ayudas ── */

const esCanal = c => c.tipo === 'canal' || c.tipo === 'grupo'
const primerNombre = n => n.split(' ')[0]
const nombreConv = c => (esCanal(c) ? slug(c.nombre) : c.tipo === 'mpdm' ? c.miembros.map(primerNombre).join(', ') : c.nombre)
function IconoConv({ conv, size = 15 }) {
  if (conv.tipo === 'mpdm') return <Users size={size} />
  return conv.privado ? <Lock size={size} /> : <Hash size={size} />
}
const totalMiembros = c => c.personas || Math.max(Number((c.detalle || '').match(/(\d+)\s*miembros/)?.[1]) || 0, (c.miembros?.length || 0) + 1)

/* ── la pantalla ── */

export default function ChatsSlack() {
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const yo = currentUser?.name || 'Juan Pérez Gómez'
  const [canales] = useCanales()
  const area = currentUser?.area || colaboradoresData.find(p => p.name === currentUser?.name)?.depto

  // Lo que la persona cambia se guarda; los canales de RR.HH. llegan siempre frescos hasta que los toca.
  const [propiasGuardadas, setPropias] = useLocalStorage('chat_slack_v1', SEMILLA)
  const propias = propiasGuardadas || SEMILLA
  const [borradores, setBorradores] = useLocalStorage('chat_slack_borradores', {})
  const [guardados, setGuardados] = useLocalStorage('chat_slack_guardados', [])
  const [vistas, setVistas] = useLocalStorage('chat_slack_actividad_vista', [])
  const [plegadas, setPlegadas] = useLocalStorage('chat_slack_plegadas', {})
  const [programados, setProgramados] = useLocalStorage('chat_slack_programados', [])
  const [recordatorios, setRecordatorios] = useLocalStorage('chat_slack_recordatorios', [])
  const calendario = useMemo(conversacionCalendario, [])

  const conversaciones = useMemo(() => [
    ...canalesPara(canales, area).map(comoConversacion).filter(c => !propias.some(p => p.id === c.id)),
    ...propias,
    ...(propias.some(p => p.id === calendario.id) ? [] : [calendario]),
  ], [canales, area, propias, calendario])

  const [vista, setVista] = useState('conv') // conv · menciones · hilos · guardados · borradores · archivados · busqueda
  const [activaId, setActivaId] = useState('g-onboarding')
  const [panel, setPanel] = useState(null) // { tipo: 'hilo', id } · { tipo: 'perfil', nombre } · { tipo: 'detalles', tab }
  const [tab, setTab] = useState('mensajes')
  const [busqueda, setBusqueda] = useState('')
  const [nuevosDesde, setNuevosDesde] = useState({})
  const [filtroAct, setFiltroAct] = useState('todo')
  const [reunion, setReunion] = useState(null)
  const [resaltado, setResaltado] = useState(null) // id del mensaje al que se salta
  const [editarId, setEditarId] = useState(null)
  const [modal, setModal] = useState(null) // nuevo · canal · explorar · agregar · { tipo: 'recordar', conv, m }
  const [confirmar, setConfirmar] = useState(null) // { titulo, descripcion, textoConfirmar, icono, accion }
  const [aviso, setAviso] = useState('')
  const finRef = useRef(null)

  const visibles = conversaciones.filter(c => !c.archivado && !c.salio)
  const activa = conversaciones.find(c => c.id === activaId) || visibles[0]
  const hilo = panel?.tipo === 'hilo' ? activa?.mensajes.find(m => m.id === panel.id) : null

  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 2200); return () => clearTimeout(t) }, [aviso])
  useEffect(() => { if (!resaltado) finRef.current?.scrollIntoView({ block: 'end' }) }, [activaId, vista, tab, activa?.mensajes.length, resaltado])
  useEffect(() => { if (!resaltado) return; const t = setTimeout(() => setResaltado(null), 2400); return () => clearTimeout(t) }, [resaltado])

  // Cada 20 segundos: sale lo programado y llegan los recordatorios cuya hora ya pasó.
  const revisarRef = useRef(null)
  const yaSalieron = useRef(new Set()) // cada uno sale una sola vez, aunque la revisión corra dos veces seguidas
  useEffect(() => {
    revisarRef.current = () => {
      const t = ahoraMs()
      const salen = (programados || []).filter(p => p.cuando <= t && !yaSalieron.current.has(p.id))
      const llegan = (recordatorios || []).filter(r => r.cuando <= t && !yaSalieron.current.has(r.id))
      ;[...salen, ...llegan].forEach(x => yaSalieron.current.add(x.id))
      if (!salen.length && !llegan.length) return
      const h = horaAhora()
      salen.forEach(p => actualizar(p.conv, c => ({
        ...c, hora: h, archivado: false,
        mensajes: [...c.mensajes, { id: nuevoId(), autor: 'yo', mio: true, texto: p.texto, adjuntos: p.adjuntos, hora: h, dia: 'Hoy', reacciones: {}, respuestas: [], programado: true }],
      })))
      if (llegan.length) {
        actualizar(calendario.id, c => ({
          ...c, hora: h, noLeidos: (c.noLeidos || 0) + llegan.length,
          mensajes: [...c.mensajes, ...llegan.map(r => ({
            id: nuevoId(), autor: CAL, dia: 'Hoy', hora: h, reacciones: {}, respuestas: [],
            texto: `⏰ Recordatorio: lo que dijo ${r.autor} en ${r.lugar}: «${r.texto}»`,
            botones: [{ label: 'Ver el mensaje', accion: 'ir', conv: r.conv, msg: r.msg }],
          }))],
        }))
      }
      setProgramados(prev => (prev || []).filter(p => p.cuando > t))
      setRecordatorios(prev => (prev || []).filter(r => r.cuando > t))
      setAviso(llegan.length ? `⏰ Recordatorio: ${llegan[0].texto.slice(0, 50)}` : `Se envió su mensaje programado${salen.length > 1 ? ` (${salen.length})` : ''}`)
    }
  })
  useEffect(() => {
    revisarRef.current?.()
    const t = setInterval(() => revisarRef.current?.(), 20000)
    return () => clearInterval(t)
  }, [])

  /* ── cambiar el estado ── */

  // Cambiar una conversación; un canal de RR.HH. que todavía no es «suyo» se copia primero.
  function actualizar(id, fn) {
    setPropias(prev => {
      const base = prev || SEMILLA
      if (base.some(c => c.id === id)) return base.map(c => (c.id === id ? fn(c) : c))
      const oficial = conversaciones.find(c => c.id === id)
      return oficial ? [...base, fn(oficial)] : base
    })
  }
  const agregar = conv => setPropias(prev => [...(prev || SEMILLA), conv])
  const cambiarMensaje = (convId, msgId, fn, rootId) => actualizar(convId, c => ({
    ...c,
    mensajes: c.mensajes.map(m => {
      if (rootId != null) return m.id === rootId ? { ...m, respuestas: m.respuestas.map(r => (r.id === msgId ? fn(r) : r)) } : m
      return m.id === msgId ? fn(m) : m
    }),
  }))
  const quitarMensaje = (convId, msgId, rootId) => actualizar(convId, c => ({
    ...c,
    mensajes: rootId != null
      ? c.mensajes.map(m => (m.id === rootId ? { ...m, respuestas: m.respuestas.filter(r => r.id !== msgId) } : m))
      : c.mensajes.filter(m => m.id !== msgId),
  }))
  const alternarReaccion = (m, e) => {
    const r = { ...(m.reacciones || {}) }
    const v = r[e] || { n: 0 }
    r[e] = v.mia ? { n: v.n - 1 } : { n: v.n + 1, mia: true }
    return { ...m, reacciones: r }
  }
  const setBorrador = (clave, texto) => setBorradores(prev => {
    const n = { ...(prev || {}) }
    if (texto) n[clave] = texto; else delete n[clave]
    return n
  })
  const esGuardado = (convId, msgId) => (guardados || []).some(g => g.conv === convId && g.msg === msgId)
  const alternarGuardado = (convId, msgId) => {
    const ya = esGuardado(convId, msgId)
    setGuardados(prev => (ya ? prev.filter(g => !(g.conv === convId && g.msg === msgId)) : [...(prev || []), { conv: convId, msg: msgId }]))
    setAviso(ya ? 'Quitado de Guardados' : 'Guardado para después')
  }
  const copiar = texto => {
    navigator.clipboard?.writeText(texto).then(() => setAviso('Texto copiado'), () => setAviso('No se pudo copiar'))
  }

  function abrir(id, { hiloDe = null, msg = null } = {}) {
    // Recién creada, la conversación todavía no está en esta lista: se abre igual.
    const c = conversaciones.find(x => x.id === id)
    setVista('conv')
    setActivaId(id)
    setPanel(hiloDe != null ? { tipo: 'hilo', id: hiloDe } : null)
    setTab('mensajes')
    setEditarId(null)
    setResaltado(msg)
    if (c?.noLeidos) {
      setNuevosDesde(prev => ({ ...prev, [id]: c.mensajes.length - c.noLeidos }))
      actualizar(id, x => ({ ...x, noLeidos: 0 }))
    } else {
      setNuevosDesde(prev => ({ ...prev, [id]: null }))
    }
  }

  function enviar(texto, adjuntos) {
    const h = horaAhora()
    actualizar(activa.id, c => ({
      ...c, hora: h,
      mensajes: [...c.mensajes, { id: nuevoId(), autor: 'yo', mio: true, texto, adjuntos, hora: h, dia: 'Hoy', reacciones: {}, respuestas: [] }],
    }))
    setNuevosDesde(prev => ({ ...prev, [activa.id]: null }))
  }
  function responder(texto, adjuntos, tambien) {
    const h = horaAhora()
    const r = { id: nuevoId(), autor: 'yo', mio: true, texto, adjuntos, hora: h, reacciones: {} }
    actualizar(activa.id, c => ({
      ...c,
      mensajes: [
        ...c.mensajes.map(m => (m.id === hilo.id ? { ...m, respuestas: [...m.respuestas, r] } : m)),
        ...(tambien ? [{ id: nuevoId(), autor: 'yo', mio: true, texto, adjuntos, hora: h, dia: 'Hoy', tambien: true, reacciones: {}, respuestas: [] }] : []),
      ],
    }))
  }

  function programarEnvio(texto, adjuntos, cuando) {
    setProgramados(prev => [...(prev || []), { id: nuevoId(), conv: activa.id, texto, adjuntos, cuando }])
    setAviso(`Programado para ${cuandoTexto(cuando)}`)
  }
  const recordatorioDe = (convId, msgId) => (recordatorios || []).find(r => r.conv === convId && r.msg === msgId)
  function recordar(conv, m, cuando) {
    setRecordatorios(prev => [
      ...(prev || []).filter(r => !(r.conv === conv.id && r.msg === m.id)),
      ...(cuando ? [{ id: nuevoId(), conv: conv.id, msg: m.id, cuando, autor: m.mio ? 'usted' : m.autor, lugar: nombreConv(conv), texto: (m.titulo || m.texto || '').slice(0, 140) }] : []),
    ])
    setModal(null)
    setAviso(cuando ? `Se lo recuerdo ${cuandoTexto(cuando)}` : 'Recordatorio quitado')
  }
  // Los botones de las apps: saludar por el cumpleaños, responder una invitación, ir a un mensaje.
  function botonApp(c, m, b) {
    if (b.accion === 'saludar') {
      const id = abrirDirecto([b.nombre])
      if (id) setBorrador(`conv:${id}`, `¡Feliz cumpleaños, ${primerNombre(b.nombre)}! 🎂 `)
    } else if (b.accion === 'rsvp') {
      cambiarMensaje(c.id, m.id, x => ({ ...x, respuesta: b.valor }))
      if (b.valor) setAviso(b.valor === 'si' ? 'Respondió que asistirá' : 'Respondió que no podrá')
    } else if (b.accion === 'ir') {
      abrir(b.conv, { msg: b.msg })
    }
  }

  // Abre el mensaje directo con alguien, o lo crea si no existe todavía.
  function abrirDirecto(nombres, primerMensaje) {
    const otros = nombres.filter(n => n !== yo)
    if (!otros.length) return
    const existente = conversaciones.find(c => (otros.length === 1
      ? c.tipo === 'personal' && c.nombre === otros[0]
      : c.tipo === 'mpdm' && c.miembros.length === otros.length && otros.every(n => c.miembros.includes(n))))
    const id = existente?.id || `dm-${slug(otros.join('-'))}`
    const h = horaAhora()
    const msg = primerMensaje ? [{ id: nuevoId(), autor: 'yo', mio: true, texto: primerMensaje, hora: h, dia: 'Hoy', reacciones: {}, respuestas: [] }] : []
    if (existente) {
      actualizar(id, c => ({ ...c, archivado: false, mensajes: [...c.mensajes, ...msg], hora: msg.length ? h : c.hora }))
    } else {
      const info = infoPersona(otros[0], conversaciones)
      agregar({
        id, tipo: otros.length === 1 ? 'personal' : 'mpdm', nombre: otros.length === 1 ? otros[0] : otros.join(', '),
        detalle: otros.length === 1 ? [info.cargo, info.depto].filter(Boolean).join(' — ') : `${otros.length + 1} personas`,
        miembros: otros, hora: msg.length ? h : '', noLeidos: 0, mensajes: msg,
      })
    }
    setModal(null)
    setTimeout(() => abrir(id), 0)
    return id
  }

  function crearCanal({ nombre, descripcion, privado, miembros }) {
    const id = `c-${slug(nombre)}-${Date.now().toString(36)}`
    const h = horaAhora()
    agregar({
      id, tipo: 'grupo', nombre: slug(nombre), privado, descripcion, creadoPor: yo, creado: new Date().toLocaleDateString('es-BO'),
      detalle: `${privado ? 'Canal privado' : 'Canal público'} · ${miembros.length + 1} miembros`,
      miembros, hora: h, noLeidos: 0,
      mensajes: [{ id: nuevoId(), autor: 'yo', mio: true, sistema: true, texto: `creó el canal${miembros.length ? ` y sumó a ${miembros.map(primerNombre).join(', ')}` : ''}.`, hora: h, dia: 'Hoy', reacciones: {}, respuestas: [] }],
    })
    setModal(null)
    setTimeout(() => abrir(id), 0)
  }

  /* ── confirmaciones ── */
  const pedirEliminar = (convId, m, rootId) => setConfirmar({
    titulo: 'Eliminar mensaje',
    descripcion: <>Se borra para todos en <strong>{nombreConv(activa)}</strong>{m.respuestas?.length ? <> junto con sus <strong>{m.respuestas.length} respuestas</strong></> : ''}. No se puede deshacer.</>,
    textoConfirmar: 'Sí, eliminar',
    accion: () => { quitarMensaje(convId, m.id, rootId); if (panel?.tipo === 'hilo' && panel.id === m.id) setPanel(null); setAviso('Mensaje eliminado') },
  })
  const pedirArchivar = c => setConfirmar({
    titulo: 'Archivar conversación',
    descripcion: <>«<strong>{nombreConv(c)}</strong>» deja de verse en su barra. La encuentra en Archivados y puede desarchivarla cuando quiera.</>,
    textoConfirmar: 'Sí, archivar', icono: Archive,
    accion: () => { actualizar(c.id, x => ({ ...x, archivado: true })); setPanel(null); setVista('archivados'); setAviso('Conversación archivada') },
  })
  const pedirSalir = c => setConfirmar({
    titulo: 'Salir del canal',
    descripcion: c.privado
      ? <>Deja de ver <strong>{nombreConv(c)}</strong>. Es privado: para volver, alguien de adentro tiene que sumarlo.</>
      : <>Deja de ver <strong>#{nombreConv(c)}</strong>. Como es público, puede volver desde «Explorar canales».</>,
    textoConfirmar: 'Sí, salir', icono: LogOut,
    accion: () => { actualizar(c.id, x => ({ ...x, salio: true })); setPanel(null); const sig = visibles.find(x => x.id !== c.id); if (sig) abrir(sig.id); setAviso(`Salió de ${nombreConv(c)}`) },
  })
  const pedirCancelarProgramado = p => setConfirmar({
    titulo: 'Cancelar mensaje programado',
    descripcion: <>El mensaje para <strong>{lugarDe(p.conv)}</strong> de {cuandoTexto(p.cuando)} no se enviará. No se puede deshacer.</>,
    textoConfirmar: 'Sí, cancelar envío',
    accion: () => { setProgramados(prev => prev.filter(x => x.id !== p.id)); setAviso('Envío cancelado') },
  })
  const pedirQuitarRecordatorio = r => setConfirmar({
    titulo: 'Quitar recordatorio',
    descripcion: <>Ya no le recordaremos el mensaje de <strong>{r.autor}</strong> {cuandoTexto(r.cuando)}.</>,
    textoConfirmar: 'Sí, quitar', icono: AlarmClock,
    accion: () => { setRecordatorios(prev => prev.filter(x => x.id !== r.id)); setAviso('Recordatorio quitado') },
  })
  const pedirQuitarMiembro = (c, n) => setConfirmar({
    titulo: 'Quitar del canal',
    descripcion: <><strong>{n}</strong> deja de ver <strong>{nombreConv(c)}</strong> y sus mensajes.</>,
    textoConfirmar: 'Sí, quitar', icono: LogOut,
    accion: () => actualizar(c.id, x => ({ ...x, miembros: x.miembros.filter(y => y !== n) })),
  })

  /* ── la barra de la izquierda ── */
  const q = busqueda.trim().toLowerCase()
  const coincide = c => !q || nombreConv(c).toLowerCase().includes(q) || c.nombre.toLowerCase().includes(q)
  const destacadas = visibles.filter(c => c.destacado)
  const secciones = [
    destacadas.length > 0 && { key: 'destacados', label: 'Destacados', items: destacadas },
    { key: 'canales', label: 'Canales', items: visibles.filter(c => esCanal(c) && !c.destacado), mas: 'canal' },
    { key: 'directos', label: 'Mensajes directos', items: visibles.filter(c => (c.tipo === 'personal' || c.tipo === 'mpdm') && !c.destacado), mas: 'nuevo' },
    { key: 'apps', label: 'Apps', items: visibles.filter(c => c.tipo === 'app' && !c.destacado) },
  ].filter(Boolean)
  const totalNoLeidos = visibles.filter(c => !c.silenciado).reduce((s, c) => s + (c.noLeidos || 0), 0)
  const actNuevas = ACTIVIDAD.filter(a => a.nuevo && !(vistas || []).includes(a.id)).length
  const archivadas = conversaciones.filter(c => c.archivado && !c.salio)
  const lugarDe = id => { const c = conversaciones.find(x => x.id === id); return c ? nombreConv(c) : 'una conversación' }
  const pendientes = (programados || []).length + (recordatorios || []).length
  const conBorrador = Object.keys(borradores || {}).filter(k => k.startsWith('conv:')).map(k => conversaciones.find(c => c.id === k.slice(5))).filter(Boolean)

  function Fila({ c }) {
    const on = vista === 'conv' && c.id === activa?.id
    const borrador = !on && borradores?.[`conv:${c.id}`]
    const clase = `sk-fil${on ? ' on' : c.noLeidos && !c.silenciado ? ' b' : ''}${c.silenciado ? ' mudo' : ''}`
    return (
      <button type="button" className={clase} onClick={() => abrir(c.id)}>
        {c.tipo === 'personal' ? <Foto nombre={c.nombre} size={22} presencia />
          : c.tipo === 'app' ? <Foto nombre={c.app || APP} size={22} />
          : c.tipo === 'mpdm' ? <span className="sk-mpdm-num">{c.miembros.length}</span>
          : <IconoConv conv={c} />}
        <span className="sk-nom">{nombreConv(c)}{c.tipo === 'personal' && <> <EmojiEstado nombre={c.nombre} /></>}</span>
        {(programados || []).some(p => p.conv === c.id) && <Clock size={12} className="sk-fil-ico" aria-label="Tiene un mensaje programado" />}
        {c.silenciado && <BellOff size={12} className="sk-fil-ico" />}
        {borrador && <PencilLine size={13} className="sk-fil-ico" aria-label="Tiene un borrador" />}
        {c.noLeidos > 0 && !on && !c.silenciado && <span className="sk-num">{c.noLeidos}</span>}
      </button>
    )
  }
  const irA = v => { setVista(v); setPanel(null) }

  const lateral = (
    <div className="sk-card sk-lat">
      <div className="sk-lat-hd">
        <h2>Mensajes {totalNoLeidos > 0 && <span className="sk-badge">{totalNoLeidos}</span>}</h2>
        <button type="button" className={`sk-btn-ico${vista === 'archivados' ? ' on' : ''}`} title={`Archivados${archivadas.length ? ` (${archivadas.length})` : ''}`} onClick={() => irA('archivados')}><Archive size={14} /></button>
        <button type="button" className="pl-btn-new" style={{ height: 30, padding: '0 12px', fontSize: 12 }} onClick={() => setModal('nuevo')}><Plus size={14} /> Nuevo</button>
      </div>
      <form className="sk-buscar" onSubmit={e => { e.preventDefault(); if (q) irA('busqueda') }}>
        <Search size={14} />
        <input className="pl-search" placeholder="Buscar en mensajes" value={busqueda}
          onChange={e => { setBusqueda(e.target.value); if (e.target.value.trim()) irA('busqueda'); else if (vista === 'busqueda') setVista('conv') }}
          aria-label="Buscar en mensajes" />
        {busqueda && <button type="button" className="sk-buscar-x" aria-label="Limpiar búsqueda" onClick={() => { setBusqueda(''); if (vista === 'busqueda') setVista('conv') }}><X size={13} /></button>}
      </form>
      <div className="sk-lista">
        {[
          ['hilos', 'Hilos', MessageSquareText, 0],
          ['menciones', 'Menciones y reacciones', AtSign, actNuevas],
          ['guardados', 'Guardados', Bookmark, 0, (guardados || []).length],
          ['borradores', 'Borradores y programados', PencilLine, 0, conBorrador.length + pendientes],
        ].map(([k, l, I, n, cuenta]) => (
          <button key={k} type="button" className={`sk-fil${vista === k ? ' on' : n ? ' b' : ''}`} onClick={() => irA(k)}>
            <I size={15} /><span className="sk-nom">{l}</span>
            {n > 0 && vista !== k && <span className="sk-num">{n}</span>}
            {!n && cuenta > 0 && <span className="sk-cuenta">{cuenta}</span>}
          </button>
        ))}
        {secciones.map(s => {
          const items = s.items.filter(coincide)
          if (q && !items.length) return null
          const plegada = plegadas?.[s.key]
          return (
            <div key={s.key} style={{ display: 'contents' }}>
              <div className="sk-sec">
                <button type="button" className={`sk-sec-tog${plegada ? ' plegada' : ''}`} onClick={() => setPlegadas(p => ({ ...(p || {}), [s.key]: !p?.[s.key] }))} aria-expanded={!plegada}>
                  <ChevronDown size={12} />{s.label}
                </button>
                {s.mas === 'canal' && (
                  <span className="sk-sec-mas">
                    <MenuAcciones etiqueta="Agregar canales" items={[
                      { label: 'Crear un canal', Icono: Plus, onClick: () => setModal('canal') },
                      { label: 'Explorar canales', Icono: Compass, onClick: () => setModal('explorar') },
                    ]} />
                  </span>
                )}
                {s.mas === 'nuevo' && <button type="button" className="sk-btn-ico" title="Nuevo mensaje directo" onClick={() => setModal('nuevo')}><Plus size={13} /></button>}
              </div>
              {!plegada && items.map(c => <Fila key={c.id} c={c} />)}
              {/* Plegada, la sección sigue mostrando lo no leído y lo abierto, como en Slack. */}
              {plegada && items.filter(c => (c.noLeidos && !c.silenciado) || (vista === 'conv' && c.id === activa?.id)).map(c => <Fila key={c.id} c={c} />)}
              {!plegada && s.mas === 'canal' && !q && (
                <button type="button" className="sk-fil sk-fil-add" onClick={() => setModal('canal')}><span className="sk-add-ico"><Plus size={13} /></span><span className="sk-nom">Agregar canales</span></button>
              )}
              {!plegada && s.mas === 'nuevo' && !q && (
                <button type="button" className="sk-fil sk-fil-add" onClick={() => setModal('nuevo')}><span className="sk-add-ico"><Plus size={13} /></span><span className="sk-nom">Escribirle a alguien</span></button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  /* ── la conversación ── */
  function Conversacion() {
    const c = activa
    if (!c) return <div className="sk-card sk-conv"><div className="sk-vacio"><b>No tiene conversaciones abiertas</b>Empiece una con «Nuevo».</div></div>
    const directo = c.tipo === 'personal'
    const soloLee = c.tipo === 'canal' || c.tipo === 'app'
    const desde = nuevosDesde[c.id]
    const fijados = c.mensajes.filter(m => m.fijado)
    const archivos = c.mensajes.flatMap(m => [m, ...(m.respuestas || [])].flatMap(x => adjuntosDe(x).map(a => ({ a, m: x }))))
    const lista = tab === 'fijados' ? fijados : c.mensajes
    const caras = (c.miembros || []).slice(0, 3)
    const ultimoMio = [...c.mensajes].reverse().find(m => m.mio && !m.sistema)
    const menu = [
      { label: directo ? 'Ver perfil' : 'Ver detalles', Icono: Info, onClick: () => setPanel(directo ? { tipo: 'perfil', nombre: c.nombre } : { tipo: 'detalles', tab: 'info' }) },
      esCanal(c) && c.tipo !== 'canal' && { label: 'Agregar personas', Icono: Users, onClick: () => setModal('agregar') },
      { label: c.destacado ? 'Quitar de Destacados' : 'Destacar', Icono: Star, onClick: () => { actualizar(c.id, x => ({ ...x, destacado: !x.destacado })); setAviso(c.destacado ? 'Quitado de Destacados' : 'Agregado a Destacados') } },
      { label: c.silenciado ? 'Activar notificaciones' : 'Silenciar', Icono: c.silenciado ? Bell : BellOff, onClick: () => { actualizar(c.id, x => ({ ...x, silenciado: !x.silenciado })); setAviso(c.silenciado ? 'Notificaciones activadas' : 'Conversación silenciada') } },
      { label: 'Marcar todo como leído', Icono: CheckCheck, onClick: () => { actualizar(c.id, x => ({ ...x, noLeidos: 0 })); setNuevosDesde(p => ({ ...p, [c.id]: null })) } },
      { label: 'Copiar nombre', Icono: FileText, onClick: () => copiar(esCanal(c) ? `#${nombreConv(c)}` : nombreConv(c)) },
      { label: 'Archivar conversación', Icono: Archive, onClick: () => pedirArchivar(c) },
      esCanal(c) && c.tipo !== 'canal' && { label: 'Salir del canal', Icono: LogOut, peligro: true, onClick: () => pedirSalir(c) },
    ]

    return (
      <div className="sk-card sk-conv">
        <div className="sk-ch">
          <div style={{ minWidth: 0 }}>
            <button type="button" className="sk-ch-nom" onClick={() => setPanel(directo ? { tipo: 'perfil', nombre: c.nombre } : { tipo: 'detalles', tab: 'info' })}>
              {directo ? <Foto nombre={c.nombre} size={22} presencia /> : c.tipo === 'app' ? <Foto nombre={c.app || APP} size={22} /> : <IconoConv conv={c} size={16} />}
              <span className="sk-nom">{nombreConv(c)}</span>
              {directo && <EmojiEstado nombre={c.nombre} />}
              <ChevronDown size={14} />
            </button>
            <div className="sk-ch-det">{(directo && estadoDe(c.nombre)?.largo) || c.descripcion || c.detalle}</div>
          </div>
          <div className="sk-ch-der">
            {!directo && c.tipo !== 'app' && (
              <button type="button" className="sk-pila" title="Ver miembros" onClick={() => setPanel({ tipo: 'detalles', tab: 'miembros' })}>
                {caras.length > 0 && <span>{caras.map(n => <Foto key={n} nombre={n} size={22} />)}</span>}
                {totalMiembros(c)}
              </button>
            )}
            {!soloLee && (
              <button type="button" className={`sk-bout${reunion === c.id ? ' on' : ''}`} onClick={() => setReunion(reunion === c.id ? null : c.id)} title="Reunión rápida" aria-label="Reunión rápida">
                <Headphones size={14} />{!panel && (reunion === c.id ? ' En la reunión' : ' Reunión rápida')}
              </button>
            )}
            <MenuAcciones items={menu} etiqueta="Opciones de la conversación" />
          </div>
        </div>
        <div className="sk-tabs" role="tablist">
          {[['mensajes', 'Mensajes', MessageSquare], ['fijados', `Fijados${fijados.length ? ` ${fijados.length}` : ''}`, Pin], ['archivos', `Archivos${archivos.length ? ` ${archivos.length}` : ''}`, FileText]].map(([k, l, I]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`sk-tab${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}><I size={14} />{l}</button>
          ))}
        </div>
        {c.archivado && (
          <div className="sk-reunion"><Archive size={16} /><span><b>Conversación archivada.</b> No aparece en su barra.</span>
            <button type="button" className="sk-bout" onClick={() => { actualizar(c.id, x => ({ ...x, archivado: false })); setAviso('Conversación desarchivada') }}>Desarchivar</button></div>
        )}
        {reunion === c.id && (
          <div className="sk-reunion"><Headphones size={16} /><span><b>Reunión rápida en curso</b> · usted está conectado; los demás la ven y pueden sumarse.</span>
            <button type="button" className="sk-bout" onClick={() => setReunion(null)}>Salir</button></div>
        )}
        <div className="sk-msgs">
          {tab === 'archivos' ? (
            archivos.length === 0
              ? <div className="sk-vacio"><b>Sin archivos</b>Lo que se comparta con el clip aparece aquí.</div>
              : <div className="sk-archivos">{archivos.map(({ a, m }, i) => (
                <div key={i} className="sk-archivo-fila">
                  <Adjunto a={a} />
                  <small>Compartido por {m.mio ? yo : m.autor} · {m.dia || ''} {m.hora}</small>
                </div>
              ))}</div>
          ) : lista.length === 0 ? (
            <div className="sk-vacio">
              {tab === 'fijados' ? <><b>Nada fijado todavía</b>Pase el mouse sobre un mensaje, abra «Más acciones» y elija «Fijar».</>
                : directo ? <><Foto nombre={c.nombre} size={64} /><b>{c.nombre}</b>Este es el comienzo de su conversación con {primerNombre(c.nombre)}.</>
                : <><b>Todavía no hay mensajes</b>Escriba el primero.</>}
            </div>
          ) : lista.map((m, i) => {
            const prev = lista[i - 1]
            const otroDia = tab === 'mensajes' && (!prev || prev.dia !== m.dia)
            const sigue = tab === 'mensajes' && !otroDia && prev && prev.autor === m.autor && !m.titulo && !m.tambien && !m.sistema && !prev.sistema && !(prev.respuestas?.length) && i !== desde
            if (m.sistema) {
              return (
                <div key={m.id} style={{ display: 'contents' }}>
                  {otroDia && <div className="sk-dia"><span>{m.dia}</span></div>}
                  <div className="sk-sistema"><Foto nombre={yo} yo={yo} size={20} /><b>{yo}</b> {m.texto}<i>{m.hora}</i></div>
                </div>
              )
            }
            return (
              <div key={m.id} style={{ display: 'contents' }}>
                {otroDia && m.dia && <div className="sk-dia"><span>{m.dia}</span></div>}
                {tab === 'mensajes' && desde != null && i === desde && <div className="sk-nuevos">Nuevos</div>}
                <Mensaje
                  m={m} sigue={sigue} yoNombre={yo} navigate={navigate} soloLee={soloLee && !m.mio}
                  abierto={panel?.tipo === 'hilo' && panel.id === m.id}
                  resaltado={resaltado === m.id}
                  guardado={esGuardado(c.id, m.id)}
                  editarAhora={editarId === m.id}
                  onReaccion={e => cambiarMensaje(c.id, m.id, x => alternarReaccion(x, e))}
                  onHilo={() => setPanel({ tipo: 'hilo', id: m.id })}
                  onFijar={() => { cambiarMensaje(c.id, m.id, x => ({ ...x, fijado: !x.fijado })); setAviso(m.fijado ? 'Mensaje desfijado' : 'Mensaje fijado') }}
                  onGuardar={() => alternarGuardado(c.id, m.id)}
                  onEditar={t => { if (t) cambiarMensaje(c.id, m.id, x => ({ ...x, texto: t, editado: true })); setEditarId(null) }}
                  onEliminar={() => pedirEliminar(c.id, m)}
                  onNoLeido={() => { const n = c.mensajes.length - c.mensajes.indexOf(m); actualizar(c.id, x => ({ ...x, noLeidos: n })); setNuevosDesde(p => ({ ...p, [c.id]: c.mensajes.indexOf(m) })); setAviso('Marcado como no leído') }}
                  onCopiar={() => copiar(m.texto)}
                  onPerfil={n => setPanel({ tipo: 'perfil', nombre: n })}
                  onBoton={b => botonApp(c, m, b)}
                  recordatorio={recordatorioDe(c.id, m.id) && cuandoTexto(recordatorioDe(c.id, m.id).cuando)}
                  onRecordar={c.tipo === 'app' ? undefined : () => setModal({ tipo: 'recordar', conv: c, m })}
                />
              </div>
            )
          })}
          <div ref={finRef} />
        </div>
        {c.tipo === 'app' ? (
          <div className="sk-solo">Esta app solo envía avisos. Use sus botones para ir a cada lugar.</div>
        ) : c.tipo === 'canal' ? (
          <div className="sk-solo">Solo Recursos Humanos publica en este canal. Puede reaccionar o responder en un hilo.</div>
        ) : (
          <>
            {(() => {
              const fuera = (directo ? [c.nombre] : c.miembros || []).map(n => [n, estadoDe(n)]).filter(([, e]) => e?.fuera)
              if (!fuera.length) return null
              if (directo) return <div className="sk-aviso-est"><span>{fuera[0][1].emoji}</span><span><b>{fuera[0][1].aviso[0]}</b>{fuera[0][1].aviso[1]}</span></div>
              return <div className="sk-aviso-est"><span>{fuera[0][1].emoji}</span><span><b>{fuera.map(([n]) => primerNombre(n)).join(', ')}</b> {fuera.length === 1 ? 'no está' : 'no están'} ahora ({fuera.map(([, e]) => e.corto.toLowerCase()).join(', ')}). Lo verán a la vuelta.</span></div>
            })()}
            {(programados || []).some(p => p.conv === c.id) && (() => {
              const mios = programados.filter(p => p.conv === c.id).sort((a, b) => a.cuando - b.cuando)
              return (
                <div className="sk-aviso-prog"><Clock size={14} />
                  <span>{mios.length === 1 ? `1 mensaje programado para ${cuandoTexto(mios[0].cuando)}` : `${mios.length} mensajes programados · el primero ${cuandoTexto(mios[0].cuando)}`}</span>
                  <button type="button" className="sk-link" onClick={() => irA('borradores')}>Ver</button>
                </div>
              )
            })()}
            <Escribir
              key={c.id}
              onProgramar={programarEnvio}
              placeholder={`Escribe un mensaje ${directo ? `a ${c.nombre}` : c.tipo === 'mpdm' ? `a ${nombreConv(c)}` : `en ${nombreConv(c)}`}`}
              onEnviar={enviar}
              borrador={borradores?.[`conv:${c.id}`] || ''}
              onBorrador={t => setBorrador(`conv:${c.id}`, t)}
              gente={c.miembros?.length ? c.miembros : colaboradoresData.map(p => p.name)}
              onEditarUltimo={ultimoMio ? () => setEditarId(ultimoMio.id) : undefined}
            />
            <div className="sk-ayuda">Enter envía · Mayús + Enter, nueva línea · ↑ edita su último mensaje · @ menciona</div>
          </>
        )}
      </div>
    )
  }

  /* ── el panel de la derecha ── */
  function PanelDerecho() {
    if (vista !== 'conv' || !panel || !activa) return null
    if (panel.tipo === 'hilo' && hilo) {
      return (
        <div className="sk-card sk-hilo">
          <div className="sk-hh">
            <b>Hilo</b>
            <small>{activa.tipo === 'personal' ? activa.nombre : <><IconoConv conv={activa} size={12} />{nombreConv(activa)}</>}</small>
            <button type="button" className="sk-btn-ico sin-borde" aria-label="Cerrar hilo" onClick={() => setPanel(null)}><X size={16} /></button>
          </div>
          <div className="sk-msgs">
            <Mensaje m={{ ...hilo, respuestas: [], fijado: false }} yoNombre={yo} enHilo navigate={navigate}
              onReaccion={e => cambiarMensaje(activa.id, hilo.id, x => alternarReaccion(x, e))}
              onCopiar={() => copiar(hilo.texto)}
              onEditar={t => { if (t) cambiarMensaje(activa.id, hilo.id, x => ({ ...x, texto: t, editado: true })) }}
              onEliminar={() => pedirEliminar(activa.id, hilo)}
              onPerfil={n => setPanel({ tipo: 'perfil', nombre: n })} />
            <div className="sk-rn">{hilo.respuestas.length ? `${hilo.respuestas.length} ${hilo.respuestas.length === 1 ? 'respuesta' : 'respuestas'}` : 'Sin respuestas todavía'}</div>
            {hilo.respuestas.map((r, i) => (
              <Mensaje key={r.id} m={r} enHilo yoNombre={yo} navigate={navigate}
                sigue={i > 0 && hilo.respuestas[i - 1].autor === r.autor}
                onReaccion={e => cambiarMensaje(activa.id, r.id, x => alternarReaccion(x, e), hilo.id)}
                onCopiar={() => copiar(r.texto)}
                onEditar={t => { if (t) cambiarMensaje(activa.id, r.id, x => ({ ...x, texto: t, editado: true }), hilo.id) }}
                onEliminar={() => pedirEliminar(activa.id, r, hilo.id)}
                onPerfil={n => setPanel({ tipo: 'perfil', nombre: n })} />
            ))}
          </div>
          <Escribir key={`${activa.id}-${hilo.id}`} placeholder="Responder…" onEnviar={responder} conTambien={activa.tipo !== 'canal'} autoFocus
            borrador={borradores?.[`hilo:${activa.id}:${hilo.id}`] || ''} onBorrador={t => setBorrador(`hilo:${activa.id}:${hilo.id}`, t)}
            gente={activa.miembros?.length ? activa.miembros : colaboradoresData.map(p => p.name)} />
        </div>
      )
    }
    if (panel.tipo === 'perfil') {
      const n = panel.nombre
      const p = n === yo ? { nombre: yo, cargo: currentUser?.cargo || currentUser?.role || '', depto: area || '', email: currentUser?.email || '' } : infoPersona(n, conversaciones)
      const especial = n === RRHH || n === APP || n === CAL
      return (
        <div className="sk-card sk-hilo">
          <div className="sk-hh"><b>Perfil</b><button type="button" className="sk-btn-ico sin-borde" aria-label="Cerrar perfil" onClick={() => setPanel(null)}><X size={16} /></button></div>
          <div className="sk-perfil">
            <div className="sk-perfil-foto"><Foto nombre={n} yo={yo} size={132} /></div>
            <b className="sk-perfil-nom">{n}{n === yo && <span className="sk-tu"> (usted)</span>}</b>
            {especial ? <span className="sk-perfil-sub">{n === RRHH ? 'Cuenta oficial de RR.HH.' : 'App de SoulyHR'}</span> : <>
              {(p.cargo || p.depto) && <span className="sk-perfil-sub">{[p.cargo, p.depto].filter(Boolean).join(' · ')}</span>}
              <span className={`sk-perfil-est${conectado(n) || n === yo ? ' on' : ''}`}><i />{conectado(n) || n === yo ? 'Conectado' : 'Ausente'}</span>
              {estadoDe(n) && <span className="sk-perfil-estado">{estadoDe(n).emoji} {estadoDe(n).largo}</span>}
            </>}
            {n !== yo && !especial && (
              <div className="sk-perfil-bts">
                <button type="button" className="pl-btn-save" onClick={() => abrirDirecto([n])}><MessageSquare size={14} /> Mensaje</button>
                <button type="button" className="pl-btn-cancel" onClick={() => { const id = abrirDirecto([n]); setTimeout(() => setReunion(id), 0) }}><Headphones size={14} /> Reunión rápida</button>
              </div>
            )}
            {p.email && <div className="sk-perfil-dato"><small>Correo</small><span><Mail size={13} /> {p.email}</span></div>}
            {p.depto && <div className="sk-perfil-dato"><small>Área</small><span>{p.depto}</span></div>}
          </div>
        </div>
      )
    }
    if (panel.tipo === 'detalles') {
      const c = activa
      const editable = esCanal(c) && c.tipo !== 'canal' && !c.oficial
      const miembros = [yo, ...(c.miembros || [])]
      const extra = totalMiembros(c) - miembros.length
      return (
        <div className="sk-card sk-hilo">
          <div className="sk-hh"><b>{c.tipo === 'mpdm' ? 'Conversación' : 'Detalles'}</b><small><IconoConv conv={c} size={12} />{nombreConv(c)}</small>
            <button type="button" className="sk-btn-ico sin-borde" aria-label="Cerrar detalles" onClick={() => setPanel(null)}><X size={16} /></button></div>
          <div className="sk-tabs" role="tablist">
            {[['info', 'Información'], ['miembros', `Miembros ${totalMiembros(c)}`]].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={panel.tab === k} className={`sk-tab${panel.tab === k ? ' on' : ''}`} onClick={() => setPanel({ tipo: 'detalles', tab: k })}>{l}</button>
            ))}
          </div>
          <div className="sk-msgs sk-detalles">
            {panel.tab === 'info' ? (
              <>
                <DatoEditable etiqueta="Nombre" valor={nombreConv(c)} editable={editable}
                  onGuardar={v => actualizar(c.id, x => ({ ...x, nombre: slug(v) || x.nombre }))} />
                <DatoEditable etiqueta="Descripción" valor={c.descripcion || ''} vacio="Sin descripción" editable={c.tipo !== 'canal' && c.tipo !== 'app'} largo
                  onGuardar={v => actualizar(c.id, x => ({ ...x, descripcion: v }))} />
                <div className="sk-dato"><small>Tipo</small><span>{c.tipo === 'canal' ? 'Canal de anuncios de RR.HH.' : c.tipo === 'mpdm' ? 'Mensaje directo de grupo' : c.privado ? 'Canal privado' : 'Canal público'}</span></div>
                {c.creadoPor && <div className="sk-dato"><small>Creado</small><span>por {c.creadoPor} el {c.creado}</span></div>}
                <div className="sk-detalles-acc">
                  <button type="button" className="sk-bout" onClick={() => { actualizar(c.id, x => ({ ...x, silenciado: !x.silenciado })) }}>{c.silenciado ? <Bell size={14} /> : <BellOff size={14} />}{c.silenciado ? 'Activar notificaciones' : 'Silenciar'}</button>
                  <button type="button" className="sk-bout" onClick={() => pedirArchivar(c)}><Archive size={14} />Archivar</button>
                  {esCanal(c) && c.tipo !== 'canal' && <button type="button" className="sk-bout peligro" onClick={() => pedirSalir(c)}><LogOut size={14} />Salir del canal</button>}
                </div>
              </>
            ) : (
              <>
                {c.tipo !== 'canal' && <button type="button" className="sk-fil sk-fil-add" onClick={() => setModal('agregar')}><span className="sk-add-ico"><Plus size={13} /></span><span className="sk-nom">Agregar personas</span></button>}
                {c.tipo === 'canal' && <div className="sk-dato"><span>Están todas las personas de la empresa ({totalMiembros(c)}). Solo RR.HH. publica.</span></div>}
                {c.tipo !== 'canal' && miembros.map(n => (
                  <div key={n} className="sk-miembro">
                    <Foto nombre={n} yo={yo} size={28} presencia onClick={() => setPanel({ tipo: 'perfil', nombre: n })} />
                    <span className="sk-nom">{n}{n === yo && <span className="sk-tu"> (usted)</span>}</span>
                    {n !== yo && editable && c.creadoPor === yo && (
                      <button type="button" className="sk-btn-ico sin-borde" title={`Quitar a ${n}`} onClick={() => pedirQuitarMiembro(c, n)}><X size={14} /></button>
                    )}
                  </div>
                ))}
                {extra > 0 && <div className="sk-dato"><span>y {extra} personas más</span></div>}
              </>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  /* ── las otras vistas del centro ── */
  function Lista({ titulo, filtros, children, vacio }) {
    return (
      <div className="sk-card sk-conv">
        <div className="sk-ver-hd"><h2>{titulo}</h2></div>
        {filtros}
        <div className="sk-msgs" style={{ padding: 0 }}>
          {children}
          {vacio}
        </div>
      </div>
    )
  }
  const lugar = c => (c.tipo === 'personal' ? c.nombre : c.tipo === 'mpdm' ? nombreConv(c) : nombreConv(c))

  function Centro() {
    if (vista === 'conv') return Conversacion()
    if (vista === 'menciones') {
      const items = ACTIVIDAD.filter(a => filtroAct === 'todo' || a.tipo === filtroAct)
      return (
        <Lista titulo="Menciones y reacciones" filtros={
          <div className="sk-filtros">
            {[['todo', 'Todo'], ['mencion', 'Menciones'], ['hilo', 'Hilos'], ['reaccion', 'Reacciones']].map(([k, l]) => (
              <button key={k} type="button" className={filtroAct === k ? 'on' : ''} onClick={() => setFiltroAct(k)}>{l}</button>
            ))}
            {actNuevas > 0 && <button type="button" className="sk-filtros-der" onClick={() => setVistas(ACTIVIDAD.map(a => a.id))}><CheckCheck size={13} /> Marcar todo como visto</button>}
          </div>
        }>
          {items.map(a => {
            const c = conversaciones.find(x => x.id === a.conv)
            if (!c) return null
            const [verbo, I] = TIPO_ACT[a.tipo]
            return (
              <button key={a.id} type="button" className={`sk-act${a.nuevo && !(vistas || []).includes(a.id) ? ' nuevo' : ''}`}
                onClick={() => { setVistas(v => [...new Set([...(v || []), a.id])]); abrir(a.conv, { hiloDe: a.hilo ?? null, msg: a.msg ?? null }) }}>
                <Foto nombre={a.autor} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="sk-act-tp"><I size={13} />{verbo}{a.emoji ? ` ${a.emoji} a su mensaje` : ''} en {lugar(c)}<i>{a.hora}</i></div>
                  <b>{a.autor}</b>
                  <div className="sk-tx"><Texto texto={a.texto} /></div>
                </div>
              </button>
            )
          })}
        </Lista>
      )
    }
    if (vista === 'hilos') {
      const conHilos = visibles.flatMap(c => c.mensajes.filter(m => m.respuestas?.length).map(m => ({ c, m })))
      return (
        <Lista titulo="Hilos" vacio={conHilos.length === 0 && <div className="sk-vacio"><b>No sigue ningún hilo</b>Responda a un mensaje en un hilo y aparecerá aquí.</div>}>
          {conHilos.map(({ c, m }) => {
            const ult = m.respuestas.at(-1)
            return (
              <button key={`${c.id}-${m.id}`} type="button" className="sk-act" onClick={() => abrir(c.id, { hiloDe: m.id })}>
                <Foto nombre={m.mio ? yo : m.autor} yo={yo} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="sk-act-tp"><IconoConv conv={c} size={12} />{lugar(c)}<i>{m.respuestas.length} {m.respuestas.length === 1 ? 'respuesta' : 'respuestas'}</i></div>
                  <b>{m.mio ? yo : m.autor}</b>
                  <div className="sk-tx"><Texto texto={m.texto} /></div>
                  <div className="sk-act-tp" style={{ marginTop: 4 }}><Reply size={12} />{ult.mio ? 'Usted' : ult.autor}: {ult.texto}</div>
                </div>
              </button>
            )
          })}
        </Lista>
      )
    }
    if (vista === 'guardados') {
      const items = (guardados || []).map(g => {
        const c = conversaciones.find(x => x.id === g.conv)
        const m = c?.mensajes.find(x => x.id === g.msg)
        return c && m ? { c, m } : null
      }).filter(Boolean)
      return (
        <Lista titulo="Guardados" vacio={items.length === 0 && <div className="sk-vacio"><Bookmark size={28} /><b>Nada guardado todavía</b>Pase el mouse sobre un mensaje y toque el marcador para leerlo después.</div>}>
          {items.map(({ c, m }) => (
            <div key={`${c.id}-${m.id}`} className="sk-act" role="button" tabIndex={0} onClick={() => abrir(c.id, { msg: m.id })} onKeyDown={e => { if (e.key === 'Enter') abrir(c.id, { msg: m.id }) }}>
              <Foto nombre={m.mio ? yo : m.autor} yo={yo} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp"><IconoConv conv={c} size={12} />{lugar(c)}<i>{m.dia} {m.hora}</i></div>
                <b>{m.mio ? yo : m.autor}</b>
                <div className="sk-tx">{m.titulo && <span className="tit">{m.titulo}</span>}<Texto texto={m.texto} /></div>
              </div>
              <button type="button" className="sk-btn-ico sin-borde" title="Quitar de Guardados" onClick={e => { e.stopPropagation(); alternarGuardado(c.id, m.id) }}><X size={14} /></button>
            </div>
          ))}
        </Lista>
      )
    }
    if (vista === 'borradores') {
      const progs = [...(programados || [])].sort((a, b) => a.cuando - b.cuando)
      const recs = [...(recordatorios || [])].sort((a, b) => a.cuando - b.cuando)
      return (
        <Lista titulo="Borradores y programados" vacio={conBorrador.length + progs.length + recs.length === 0 && <div className="sk-vacio"><PencilLine size={28} /><b>Nada pendiente</b>Aquí quedan lo que deje escrito sin enviar, los mensajes programados con la flecha junto a enviar y sus recordatorios.</div>}>
          {progs.length > 0 && <div className="sk-grupo-tit">Programados · {progs.length}</div>}
          {progs.map(p => (
            <div key={p.id} className="sk-act" role="button" tabIndex={0} onClick={() => abrir(p.conv)} onKeyDown={e => { if (e.key === 'Enter') abrir(p.conv) }}>
              <span className="sk-act-ico"><Send size={15} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp">Para {lugarDe(p.conv)}<i>Sale {cuandoTexto(p.cuando)}</i></div>
                <div className="sk-tx"><Texto texto={p.texto || (p.adjuntos || []).map(a => a.nombre).join(', ')} /></div>
              </div>
              <button type="button" className="sk-bout" onClick={e => { e.stopPropagation(); setProgramados(prev => prev.map(x => (x.id === p.id ? { ...x, cuando: ahoraMs() } : x))); setTimeout(() => revisarRef.current?.(), 0) }}><Send size={13} /> Enviar ya</button>
              <button type="button" className="sk-btn-ico sin-borde" title="Cancelar envío" onClick={e => { e.stopPropagation(); pedirCancelarProgramado(p) }}><X size={14} /></button>
            </div>
          ))}
          {recs.length > 0 && <div className="sk-grupo-tit">Recordatorios · {recs.length}</div>}
          {recs.map(r => (
            <div key={r.id} className="sk-act" role="button" tabIndex={0} onClick={() => abrir(r.conv, { msg: r.msg })} onKeyDown={e => { if (e.key === 'Enter') abrir(r.conv, { msg: r.msg }) }}>
              <span className="sk-act-ico"><AlarmClock size={15} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp">{r.autor} en {r.lugar}<i>{cuandoTexto(r.cuando)}</i></div>
                <div className="sk-tx"><Texto texto={r.texto} /></div>
              </div>
              <button type="button" className="sk-btn-ico sin-borde" title="Quitar recordatorio" onClick={e => { e.stopPropagation(); pedirQuitarRecordatorio(r) }}><X size={14} /></button>
            </div>
          ))}
          {conBorrador.length > 0 && (progs.length > 0 || recs.length > 0) && <div className="sk-grupo-tit">Borradores · {conBorrador.length}</div>}
          {conBorrador.map(c => (
            <div key={c.id} className="sk-act" role="button" tabIndex={0} onClick={() => abrir(c.id)} onKeyDown={e => { if (e.key === 'Enter') abrir(c.id) }}>
              <span className="sk-act-ico"><IconoConv conv={c} size={16} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp">Para {lugar(c)}</div>
                <div className="sk-tx"><Texto texto={borradores[`conv:${c.id}`]} /></div>
              </div>
              <button type="button" className="sk-btn-ico sin-borde" title="Descartar borrador" onClick={e => { e.stopPropagation(); setBorrador(`conv:${c.id}`, '') }}><X size={14} /></button>
            </div>
          ))}
        </Lista>
      )
    }
    if (vista === 'archivados') {
      return (
        <Lista titulo="Archivados" vacio={archivadas.length === 0 && <div className="sk-vacio"><Archive size={28} /><b>No hay conversaciones archivadas</b>Desde el menú de una conversación puede archivarla para sacarla de su barra.</div>}>
          {archivadas.map(c => (
            <div key={c.id} className="sk-act" role="button" tabIndex={0} onClick={() => abrir(c.id)} onKeyDown={e => { if (e.key === 'Enter') abrir(c.id) }}>
              {c.tipo === 'personal' ? <Foto nombre={c.nombre} size={38} /> : <span className="sk-act-ico"><IconoConv conv={c} size={16} /></span>}
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{nombreConv(c)}</b>
                <div className="sk-act-tp">{c.mensajes.at(-1)?.texto || 'Sin mensajes'}</div>
              </div>
              <button type="button" className="sk-bout" onClick={e => { e.stopPropagation(); actualizar(c.id, x => ({ ...x, archivado: false })); setAviso('Conversación desarchivada') }}><ArchiveRestore size={14} /> Desarchivar</button>
            </div>
          ))}
        </Lista>
      )
    }
    if (vista === 'busqueda') {
      const convs = conversaciones.filter(c => !c.salio && coincide(c))
      const mensajes = conversaciones.filter(c => !c.salio).flatMap(c => c.mensajes.flatMap(m => [m, ...(m.respuestas || []).map(r => ({ ...r, raiz: m.id }))])
        .filter(m => `${m.titulo || ''} ${m.texto || ''}`.toLowerCase().includes(q) || adjuntosDe(m).some(a => a.nombre.toLowerCase().includes(q)))
        .map(m => ({ c, m })))
      return (
        <Lista titulo={`Resultados para «${busqueda.trim()}»`} vacio={!convs.length && !mensajes.length && <div className="sk-vacio"><Search size={28} /><b>Nada coincide</b>Pruebe con otra palabra o con el nombre de una persona.</div>}>
          {convs.length > 0 && <div className="sk-grupo-tit">Conversaciones</div>}
          {convs.map(c => (
            <button key={c.id} type="button" className="sk-act" onClick={() => abrir(c.id)}>
              {c.tipo === 'personal' ? <Foto nombre={c.nombre} size={30} presencia /> : <span className="sk-act-ico"><IconoConv conv={c} size={15} /></span>}
              <div style={{ flex: 1, minWidth: 0 }}><b>{nombreConv(c)}</b><div className="sk-act-tp">{c.descripcion || c.detalle}{c.archivado ? ' · archivada' : ''}</div></div>
            </button>
          ))}
          {mensajes.length > 0 && <div className="sk-grupo-tit">Mensajes · {mensajes.length}</div>}
          {mensajes.map(({ c, m }) => (
            <button key={`${c.id}-${m.id}`} type="button" className="sk-act" onClick={() => abrir(c.id, m.raiz != null ? { hiloDe: m.raiz } : { msg: m.id })}>
              <Foto nombre={m.mio ? yo : m.autor} yo={yo} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp"><IconoConv conv={c} size={12} />{lugar(c)}{m.raiz != null ? ' · en un hilo' : ''}<i>{m.dia} {m.hora}</i></div>
                <b>{m.mio ? yo : m.autor}</b>
                <div className="sk-tx"><Texto texto={`${m.titulo ? `${m.titulo} — ` : ''}${m.texto || adjuntosDe(m).map(a => a.nombre).join(', ')}`} resaltar={busqueda.trim()} /></div>
              </div>
            </button>
          ))}
        </Lista>
      )
    }
    return null
  }

  return (
    <div className="sk">
      {lateral}
      {Centro()}
      {PanelDerecho()}

      {modal === 'nuevo' && <ModalNuevo yo={yo} onCerrar={() => setModal(null)} onAbrir={abrirDirecto} />}
      {modal === 'canal' && <ModalCanal yo={yo} existentes={conversaciones.filter(esCanal).map(c => slug(c.nombre))} onCerrar={() => setModal(null)} onCrear={crearCanal} />}
      {modal === 'explorar' && (
        <ModalExplorar canales={conversaciones.filter(c => esCanal(c) && (!c.privado || !c.salio))} onCerrar={() => setModal(null)}
          onAbrir={c => { if (c.salio || c.archivado) actualizar(c.id, x => ({ ...x, salio: false, archivado: false })); setModal(null); setTimeout(() => abrir(c.id), 0) }} />
      )}
      {modal === 'agregar' && activa && (
        <ModalAgregar conv={activa} yo={yo} onCerrar={() => setModal(null)}
          onAgregar={nombres => {
            const h = horaAhora()
            actualizar(activa.id, x => ({
              ...x, miembros: [...new Set([...(x.miembros || []), ...nombres])],
              mensajes: [...x.mensajes, { id: nuevoId(), autor: 'yo', mio: true, sistema: true, texto: `sumó a ${nombres.map(primerNombre).join(', ')} a la conversación.`, hora: h, dia: 'Hoy', reacciones: {}, respuestas: [] }],
            }))
            setModal(null)
            setAviso(nombres.length === 1 ? `${primerNombre(nombres[0])} ya está en la conversación` : `${nombres.length} personas sumadas`)
          }} />
      )}
      {modal?.tipo === 'recordar' && (
        <ModalRecordar m={modal.m} autor={modal.m.mio ? yo : modal.m.autor} actual={recordatorioDe(modal.conv.id, modal.m.id)}
          onCerrar={() => setModal(null)} onElegir={cuando => recordar(modal.conv, modal.m, cuando)} />
      )}
      {confirmar && (
        <ConfirmarAccionModal
          titulo={confirmar.titulo} descripcion={confirmar.descripcion} textoConfirmar={confirmar.textoConfirmar} icono={confirmar.icono}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => { confirmar.accion(); setConfirmar(null) }}
        />
      )}
      {aviso && <div className="sk-toast" role="status">{aviso}</div>}
    </div>
  )
}

/* ── piezas de los paneles y ventanas ── */

function DatoEditable({ etiqueta, valor, vacio, editable, largo, onGuardar }) {
  const [editando, setEditando] = useState(false)
  const [v, setV] = useState(valor)
  if (editando) {
    const Campo = largo ? 'textarea' : 'input'
    return (
      <div className="sk-dato">
        <small>{etiqueta}</small>
        <Campo className="pl-input" autoFocus value={v} rows={3} onChange={e => setV(e.target.value)}
          onKeyDown={e => { if (e.key === 'Escape') setEditando(false); if (e.key === 'Enter' && !largo) { onGuardar(v.trim()); setEditando(false) } }} />
        <div className="sk-editar-pie">
          <button type="button" className="pl-btn-cancel" onClick={() => setEditando(false)}>Cancelar</button>
          <button type="button" className="pl-btn-save" onClick={() => { onGuardar(v.trim()); setEditando(false) }}>Guardar</button>
        </div>
      </div>
    )
  }
  return (
    <div className="sk-dato">
      <small>{etiqueta}{editable && <button type="button" className="sk-link" onClick={() => { setV(valor); setEditando(true) }}>Editar</button>}</small>
      <span className={valor ? '' : 'sk-muted'}>{valor || vacio}</span>
    </div>
  )
}

function ModalNuevo({ yo, onCerrar, onAbrir }) {
  const [para, setPara] = useState([])
  const [texto, setTexto] = useState('')
  return (
    <Modal titulo="Nuevo mensaje" Icono={MessageSquare} onCerrar={onCerrar} ancho={520}
      pie={<>
        <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="pl-btn-save" disabled={!para.length} onClick={() => onAbrir(para, texto.trim())}>
          {texto.trim() ? 'Enviar' : 'Abrir conversación'}
        </button>
      </>}>
      <div className="sk-form">
        <label className="pl-label">Para</label>
        <ElegirPersonas elegidas={para} onCambiar={setPara} excluir={[yo]} autoFocus placeholder="Busque por nombre, cargo o área…" />
        <span className="sk-ayuda-campo">{para.length > 1 ? `Un mensaje directo de grupo con ${para.length} personas.` : 'Elija una persona, o varias para un mensaje directo de grupo.'}</span>
        <label className="pl-label" htmlFor="sk-nuevo-texto">Mensaje <span className="sk-muted">(opcional)</span></label>
        <textarea id="sk-nuevo-texto" className="pl-input" rows={3} value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escriba algo para empezar…" />
      </div>
    </Modal>
  )
}

function ModalCanal({ yo, existentes, onCerrar, onCrear }) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [privado, setPrivado] = useState(false)
  const [miembros, setMiembros] = useState([])
  const s = slug(nombre)
  const error = !s ? '' : existentes.includes(s) ? 'Ya existe un canal con ese nombre.' : s.length > 40 ? 'Máximo 40 caracteres.' : ''
  return (
    <Modal titulo="Crear un canal" Icono={Hash} onCerrar={onCerrar} ancho={540}
      pie={<>
        <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="pl-btn-save" disabled={!s || !!error} onClick={() => onCrear({ nombre: s, descripcion: descripcion.trim(), privado, miembros })}>Crear canal</button>
      </>}>
      <div className="sk-form">
        <label className="pl-label" htmlFor="sk-canal-nom">Nombre</label>
        <div className="sk-campo-pre">{privado ? <Lock size={14} /> : <Hash size={14} />}
          <input id="sk-canal-nom" className="pl-input" autoFocus value={nombre} onChange={e => setNombre(e.target.value)} placeholder="por ejemplo, ventas-santa-cruz" maxLength={60} />
        </div>
        <span className={`sk-ayuda-campo${error ? ' error' : ''}`}>{error || (s ? `Se verá como ${privado ? '🔒' : '#'}${s}` : 'En minúsculas y con guiones, como en Slack. Se arma solo mientras escribe.')}</span>
        <label className="pl-label" htmlFor="sk-canal-desc">Descripción <span className="sk-muted">(opcional)</span></label>
        <input id="sk-canal-desc" className="pl-input" value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="¿De qué se habla aquí?" />
        <span className="pl-label">Quién lo ve</span>
        <div className="sk-opciones">
          <button type="button" className={!privado ? 'on' : ''} onClick={() => setPrivado(false)}><Hash size={16} /><span><b>Público</b><small>Cualquiera de la empresa lo encuentra y se une.</small></span></button>
          <button type="button" className={privado ? 'on' : ''} onClick={() => setPrivado(true)}><Lock size={16} /><span><b>Privado</b><small>Solo lo ven las personas que usted sume.</small></span></button>
        </div>
        <span className="pl-label">Sumar personas <span className="sk-muted">(opcional)</span></span>
        <ElegirPersonas elegidas={miembros} onCambiar={setMiembros} excluir={[yo]} />
      </div>
    </Modal>
  )
}

function ModalExplorar({ canales, onCerrar, onAbrir }) {
  const [q, setQ] = useState('')
  const lista = canales.filter(c => !q || `${c.nombre} ${c.descripcion || ''}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Modal titulo="Explorar canales" Icono={Compass} onCerrar={onCerrar} ancho={560}>
      <div className="sk-form">
        <div className="sk-elegir-q sk-elegir-campo"><Search size={14} /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar canales" /></div>
        <div className="sk-explorar">
          {lista.map(c => (
            <div key={c.id} className="sk-explorar-fila">
              <span className="sk-act-ico">{c.privado ? <Lock size={15} /> : <Hash size={15} />}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{nombreConv(c)}</b>
                <small>{c.salio ? 'No es miembro' : c.archivado ? 'Unido · archivado' : 'Unido'} · {totalMiembros(c)} miembros{c.descripcion ? ` · ${c.descripcion}` : ''}</small>
              </div>
              <button type="button" className={c.salio ? 'pl-btn-save' : 'sk-bout'} onClick={() => onAbrir(c)}>{c.salio ? 'Unirse' : 'Abrir'}</button>
            </div>
          ))}
          {lista.length === 0 && <div className="sk-vacio-lista">Ningún canal coincide con «{q}».</div>}
        </div>
      </div>
    </Modal>
  )
}

function ModalAgregar({ conv, yo, onCerrar, onAgregar }) {
  const [elegidas, setElegidas] = useState([])
  return (
    <Modal titulo={`Agregar personas a ${nombreConv(conv)}`} Icono={Users} onCerrar={onCerrar} ancho={520}
      pie={<>
        <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="pl-btn-save" disabled={!elegidas.length} onClick={() => onAgregar(elegidas)}>Agregar{elegidas.length > 1 ? ` (${elegidas.length})` : ''}</button>
      </>}>
      <div className="sk-form">
        <ElegirPersonas elegidas={elegidas} onCambiar={setElegidas} excluir={[yo, ...(conv.miembros || [])]} autoFocus />
        {conv.privado && <span className="sk-ayuda-campo">Es un canal privado: las personas que sume verán todo lo que se habló antes.</span>}
      </div>
    </Modal>
  )
}

function ModalRecordar({ m, autor, actual, onCerrar, onElegir }) {
  const [otra, setOtra] = useState(false)
  const [fecha, setFecha] = useState(() => paraCampo(ahoraMs() + 2 * 60 * 60000))
  const valida = fecha && deCampo(fecha) > ahoraMs()
  return (
    <Modal titulo="Recordarme este mensaje" Icono={AlarmClock} onCerrar={onCerrar} ancho={460}
      pie={<>
        {actual && <button type="button" className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={() => onElegir(null)}>Quitar recordatorio</button>}
        <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
        {otra && <button type="button" className="pl-btn-save" disabled={!valida} onClick={() => onElegir(deCampo(fecha))}>Recordarme</button>}
      </>}>
      <div className="sk-form">
        <div className="sk-recordar-msg"><b>{autor}</b><span>{m.titulo || m.texto}</span></div>
        {actual && <span className="sk-ayuda-campo">Ya tiene un recordatorio {cuandoTexto(actual.cuando)}. Elegir otro lo reemplaza.</span>}
        <span className="pl-label">¿Cuándo?</span>
        <div className="sk-recordar-ops">
          {opcionesRecordar().map(o => (
            <button key={o.label} type="button" onClick={() => onElegir(o.cuando)}><Clock size={14} />{o.label}<small>{cuandoTexto(o.cuando)}</small></button>
          ))}
          <button type="button" className={otra ? 'on' : ''} onClick={() => setOtra(true)}><CalendarDays size={14} />Elegir fecha y hora…</button>
        </div>
        {otra && <input type="datetime-local" className="pl-input" value={fecha} min={paraCampo(ahoraMs())} onChange={e => setFecha(e.target.value)} aria-label="Fecha y hora del recordatorio" autoFocus />}
        <span className="sk-ayuda-campo">A esa hora la app Calendario le escribe con el mensaje y un botón para volver a él.</span>
      </div>
    </Modal>
  )
}

import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Plus, Archive, Hash, Lock, ChevronDown, AtSign, MessageSquareText, MessageSquare,
  Pin, FileText, Headphones, MoreVertical, X, Send, Smile, Paperclip, Bold, Italic,
  Strikethrough, Reply, Bell,
} from 'lucide-react'
import { conversacionesSeed } from './chatsData'
import { useCanales, canalesPara } from '../../hooks/useCanales'
import { useUser } from '../../context/UserContext'
import { colaboradoresData } from '../personas/colaboradoresData'
import './chatsSlack.css'

/* MIS CHATS, ESTILO SLACK (opción A de «Comunicación estilo Slack · Propuestas», 10 dic 2026).
   Tres tarjetas, como Slack pero con las piezas de SoulyHR:
   · izquierda, la barra de canales: Hilos y Menciones arriba; Canales (# los de la empresa,
     candado los grupos privados), Mensajes directos con su punto de conectado, y Apps.
   · centro, el canal: mensajes en filas con foto, nombre y hora; reacciones; «N respuestas»;
     la línea «Nuevos»; pestañas Mensajes · Fijados · Archivos y la reunión rápida.
   · derecha, el hilo: aparece solo al abrir uno.
   Los canales de RR.HH. siguen siendo de solo publicar, pero se puede reaccionar y preguntar en
   el hilo. Las conversaciones son las mismas de la versión WhatsApp (chatsData). */

const YO = 'yo'
const APP = 'Souly Asistencia'
const RRHH = 'Recursos Humanos'
const CONECTADOS = new Set(['Ana Martínez Ruiz', 'Diego Morales', 'Carolina Vega', 'Daniela Flores', 'Vania Sabrina Vargas'])
const RAPIDAS = ['✅', '👀', '🙌']
const EMOJIS = ['👍', '❤️', '😂', '🎉', '🙌', '✅', '👀', '🙏', '🔥', '👏', '😮', '💯']

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const iniciales = n => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()
const esHora = h => /\d:\d/.test(h || '')
const reac = obj => Object.fromEntries(Object.entries(obj || {}).map(([e, v]) => [e, typeof v === 'number' ? { n: v } : v]))

/* Lo que la versión WhatsApp no tiene: reacciones, hilos, fijados y adjuntos de ejemplo. */
const EXTRAS = {
  'g-onboarding': {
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
    reacciones: { 1: { '☀️': { n: 9 } }, 4: { '❤️': { n: 1 } }, 5: { '📸': { n: 4 }, '❤️': { n: 6 } } },
    hilos: { 2: [{ autor: 'Ana Martínez Ruiz', texto: 'Te guardamos un café para después del cierre ☕', hora: '9:25 AM' }] },
  },
  'g-tecnologia': { reacciones: { 2: { '✅': { n: 3 } } }, fijados: [1] },
  'p-carolina': { reacciones: { 2: { '🎉': { n: 1 } } } },
}

const APP_CONV = {
  id: 'app-souly', tipo: 'app', nombre: APP, detalle: 'App de SoulyHR · avisos de Asistencia y Zona HR',
  hora: 'Ayer', noLeidos: 1,
  mensajes: [
    { id: 1, autor: APP, dia: 'Ayer', hora: '6:05 PM', texto: 'Su salida era a las 18:00 y todavía no la marca. ¿Ya terminó su jornada?', botones: [{ label: 'Ir a Mi asistencia', to: '/mi-espacio/mi-asistencia' }] },
    { id: 2, autor: APP, dia: 'Hoy', hora: '8:40 AM', texto: 'Tiene un documento nuevo en Zona HR › Mis documentos.', botones: [{ label: 'Ver mis documentos', to: '/mi-espacio/zona-hr/documentos' }] },
  ],
}

function semilla() {
  return [...conversacionesSeed.map(c => {
    const x = EXTRAS[c.id] || {}
    return {
      ...c,
      mensajes: c.mensajes.map(m => ({
        ...m,
        reacciones: reac(x.reacciones?.[m.id]),
        adjunto: x.adjuntos?.[m.id],
        fijado: x.fijados?.includes(m.id) || false,
        respuestas: (x.hilos?.[m.id] || []).map((r, i) => ({ ...r, id: `${m.id}-r${i}`, reacciones: reac(r.reacciones) })),
      })),
    }
  }), APP_CONV]
}

// Los canales y grupos que arma RR.HH. en Comunicación › Canales y grupos.
function comoConversacion(c) {
  const canal = c.tipo === 'canal'
  return {
    id: `oficial-${c.id}`, tipo: canal ? 'canal' : 'grupo', oficial: true, nombre: c.nombre,
    detalle: canal ? 'Canal de la empresa · solo publica Recursos Humanos' : `Grupo oficial · ${c.para}`,
    personas: c.personas, hora: c.publicaciones?.at(-1)?.hora || '', noLeidos: 0,
    mensajes: (c.publicaciones || []).map((p, i) => ({
      id: `p${i}`, autor: RRHH, titulo: p.titulo, texto: p.texto, hora: p.hora, dia: p.dia,
      reacciones: reac(p.reacciones), respuestas: [], fijado: false,
    })),
  }
}

// Las menciones, respuestas y reacciones que le llegan a quien mira la demo.
const ACTIVIDAD = [
  { id: 'a1', tipo: 'mencion', conv: 'g-onboarding', hilo: 2, autor: 'Paola Arce', texto: 'Me suena bien el primero. @Juan Pérez ¿le sumamos también la charla de seguridad?', hora: '11:20 AM', nuevo: true },
  { id: 'a2', tipo: 'hilo', conv: 'g-onboarding', hilo: 2, autor: 'Ana Martínez Ruiz', texto: 'La charla la doy yo ese mismo día 🙌', hora: '11:24 AM', nuevo: true },
  { id: 'a3', tipo: 'reaccion', conv: 'g-onboarding', autor: 'Diego Morales', emoji: '🙌', texto: 'El primero, junto con la entrega de equipos. El segundo día ya entra a las tareas de su área.', hora: '11:31 AM' },
  { id: 'a4', tipo: 'mencion', conv: 'oficial-rrhh', autor: RRHH, texto: '@canal Canasta navideña 🎄 — Se entrega la segunda semana de diciembre en cada sucursal.', hora: 'Ayer' },
  { id: 'a5', tipo: 'reaccion', conv: 'g-trabajito', autor: 'Ana Martínez Ruiz', emoji: '❤️', texto: 'Perfecto, ahí confirmo la lista de los que ingresan esta semana.', hora: 'Ayer' },
]
const TIPO_ACT = { mencion: ['Lo mencionó', AtSign], hilo: ['Respondió en un hilo que usted sigue', Reply], reaccion: ['Reaccionó', Smile] }

/* ── piezas ── */

function Foto({ nombre, size = 36, yo, presencia }) {
  const [falló, setFalló] = useState(false)
  let el
  if (nombre === RRHH) {
    el = <span className="sk-ini" style={{ width: size, height: size, background: 'var(--navy)', color: 'var(--green)' }}><Bell size={size * .44} /></span>
  } else if (nombre === APP) {
    el = <span className="sk-app-logo" style={{ width: size, height: size, borderRadius: size * .28, fontSize: size * .45 }}>S</span>
  } else if (nombre === yo || falló) {
    el = <span className="sk-ini" style={{ width: size, height: size, background: nombre === yo ? 'var(--navy)' : '#64748b', fontSize: size * .36 }}>{iniciales(nombre)}</span>
  } else {
    el = <img className="sk-foto" src={`https://i.pravatar.cc/80?u=${encodeURIComponent(nombre)}`} alt="" width={size} height={size} onError={() => setFalló(true)} />
  }
  if (!presencia) return el
  return <span className={`sk-vivo${CONECTADOS.has(nombre) || nombre === yo ? '' : ' aus'}`}>{el}</span>
}

// *negrita*, _cursiva_, ~tachado~ y @menciones, como en Slack.
const FORMATO = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|@canal|@[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/g
function Texto({ texto }) {
  const partes = texto.split(FORMATO)
  return partes.map((p, i) => {
    if (i % 2 === 0) return p
    if (p.startsWith('@')) return <span key={i} className="sk-men">{p}</span>
    const inner = p.slice(1, -1)
    if (p[0] === '*') return <strong key={i}>{inner}</strong>
    if (p[0] === '_') return <em key={i}>{inner}</em>
    return <s key={i}>{inner}</s>
  })
}

function Selector({ onElegir, onCerrar, arriba }) {
  return (
    <>
      <div className="sk-velo" onClick={onCerrar} />
      <div className="sk-picker" role="dialog" aria-label="Elegir emoji" style={arriba ? { top: 'auto', bottom: 32, left: 0, right: 'auto' } : undefined}>
        {EMOJIS.map(e => <button key={e} type="button" onClick={() => { onElegir(e); onCerrar() }}>{e}</button>)}
      </div>
    </>
  )
}

function Reacciones({ reacciones, onToggle }) {
  const [abierto, setAbierto] = useState(false)
  const lista = Object.entries(reacciones || {}).filter(([, v]) => v.n > 0)
  if (!lista.length) return null
  return (
    <div className="sk-reac">
      {lista.map(([e, v]) => (
        <button key={e} type="button" className={v.mia ? 'mia' : ''} onClick={() => onToggle(e)}
          title={v.mia ? 'Quitar su reacción' : 'Reaccionar igual'}>{e} {v.n}</button>
      ))}
      <span style={{ position: 'relative' }}>
        <button type="button" className="mas" aria-label="Agregar reacción" onClick={() => setAbierto(true)}><Smile size={14} /></button>
        {abierto && <Selector onElegir={onToggle} onCerrar={() => setAbierto(false)} />}
      </span>
    </div>
  )
}

function Mensaje({ m, sigue, yoNombre, enHilo, abierto, onReaccion, onHilo, onFijar, navigate }) {
  const [picker, setPicker] = useState(false)
  const nombre = m.mio ? yoNombre : m.autor
  const resp = m.respuestas || []
  return (
    <div className={`sk-m${sigue ? ' sigue' : ''}${abierto ? ' abierto' : ''}`}>
      {!sigue && <Foto nombre={nombre} yo={yoNombre} size={enHilo ? 32 : 38} />}
      <div className="sk-m-cuerpo">
        {m.fijado && !enHilo && <div className="sk-fijado"><Pin size={11} /> Fijado en este canal</div>}
        {m.tambien && <div className="sk-tambien">respondió en un hilo</div>}
        {!sigue && (
          <div className="sk-who">
            {nombre}
            {m.autor === APP && <span className="sk-etq">APP</span>}
            <i>{m.hora}</i>
          </div>
        )}
        <div className="sk-tx">
          {m.titulo && <span className="tit">{m.titulo}</span>}
          <Texto texto={m.texto} />
        </div>
        {m.adjunto && (
          <div className="sk-adj"><span className="sk-adj-ico">PDF</span><div><b>{m.adjunto.nombre}</b><small>{m.adjunto.peso}</small></div></div>
        )}
        {m.botones && (
          <div className="sk-botones">
            {m.botones.map(b => <button key={b.label} type="button" className="sk-bout" onClick={() => navigate(b.to)}>{b.label}</button>)}
          </div>
        )}
        <Reacciones reacciones={m.reacciones} onToggle={onReaccion} />
        {!enHilo && resp.length > 0 && (
          <button type="button" className="sk-resp" onClick={onHilo}>
            <span>{[...new Set(resp.map(r => (r.mio ? yoNombre : r.autor)))].slice(0, 3).map(n => <Foto key={n} nombre={n} yo={yoNombre} size={20} />)}</span>
            {resp.length} {resp.length === 1 ? 'respuesta' : 'respuestas'}
            <i>· última {esHora(resp.at(-1).hora) ? `a las ${resp.at(-1).hora}` : resp.at(-1).hora}</i>
          </button>
        )}
      </div>
      {m.autor !== APP && (
        <div className={`sk-tool${picker ? ' fija' : ''}`}>
          {RAPIDAS.map(e => <button key={e} type="button" title={`Reaccionar ${e}`} onClick={() => onReaccion(e)}>{e}</button>)}
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <button type="button" title="Más reacciones" onClick={() => setPicker(true)}><Smile size={15} /></button>
            {picker && <Selector onElegir={onReaccion} onCerrar={() => setPicker(false)} />}
          </span>
          {!enHilo && <button type="button" title="Responder en un hilo" onClick={onHilo}><MessageSquareText size={15} /></button>}
          {!enHilo && <button type="button" className={m.fijado ? 'on' : ''} title={m.fijado ? 'Dejar de fijar' : 'Fijar en el canal'} onClick={onFijar}><Pin size={15} /></button>}
        </div>
      )}
    </div>
  )
}

function Escribir({ placeholder, onEnviar, conTambien, autoFocus }) {
  const [texto, setTexto] = useState('')
  const [tambien, setTambien] = useState(false)
  const [picker, setPicker] = useState(false)
  const ref = useRef(null)

  function envolver(marca) {
    const t = ref.current
    const a = t.selectionStart, b = t.selectionEnd
    const nuevo = texto.slice(0, a) + marca + texto.slice(a, b) + marca + texto.slice(b)
    setTexto(nuevo)
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(a + 1, b + 1) })
  }
  function insertar(s) {
    const t = ref.current
    const a = t?.selectionStart ?? texto.length
    setTexto(texto.slice(0, a) + s + texto.slice(a))
    requestAnimationFrame(() => { t?.focus(); t?.setSelectionRange(a + s.length, a + s.length) })
  }
  function enviar(e) {
    e?.preventDefault()
    const limpio = texto.trim()
    if (!limpio) return
    onEnviar(limpio, tambien)
    setTexto('')
    setTambien(false)
  }

  return (
    <form className="sk-comp" onSubmit={enviar}>
      <div className="sk-fmt">
        <button type="button" title="Negrita (*texto*)" onClick={() => envolver('*')}><Bold size={14} /></button>
        <button type="button" title="Cursiva (_texto_)" onClick={() => envolver('_')}><Italic size={14} /></button>
        <button type="button" title="Tachado (~texto~)" onClick={() => envolver('~')}><Strikethrough size={14} /></button>
      </div>
      <textarea
        ref={ref}
        rows={2}
        value={texto}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={e => setTexto(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) enviar(e) }}
      />
      {conTambien && (
        <label className="sk-chk"><input type="checkbox" checked={tambien} onChange={e => setTambien(e.target.checked)} /> Enviar también al canal</label>
      )}
      <div className="sk-bt">
        <button type="button" title="Adjuntar archivo"><Paperclip size={16} /></button>
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <button type="button" title="Emoji" onClick={() => setPicker(true)}><Smile size={16} /></button>
          {picker && <Selector arriba onElegir={insertar} onCerrar={() => setPicker(false)} />}
        </span>
        <button type="button" title="Mencionar a alguien" onClick={() => insertar('@')}><AtSign size={16} /></button>
        <button type="submit" className={`sk-env${texto.trim() ? ' listo' : ''}`} disabled={!texto.trim()} aria-label="Enviar"><Send size={15} /></button>
      </div>
    </form>
  )
}

function IconoConv({ conv, size = 15 }) {
  if (conv.tipo === 'canal' || (conv.tipo === 'grupo' && conv.oficial)) return <Hash size={size} />
  return <Lock size={size} />
}
const nombreCanal = c => (c.tipo === 'canal' || c.tipo === 'grupo' ? slug(c.nombre) : c.nombre)

/* ── la pantalla ── */

export default function ChatsSlack() {
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const yoNombre = currentUser?.name || 'Juan Pérez Gómez'
  const [canales] = useCanales()
  const area = currentUser?.area || colaboradoresData.find(p => p.name === currentUser?.name)?.depto
  const [propias, setPropias] = useState(semilla)
  const conversaciones = useMemo(() => [
    ...canalesPara(canales, area).map(comoConversacion).filter(c => !propias.some(p => p.id === c.id)),
    ...propias,
  ], [canales, area, propias])

  const [vista, setVista] = useState('conv') // conv · menciones · hilos
  const [activaId, setActivaId] = useState('g-onboarding')
  const [hiloId, setHiloId] = useState(null)
  const [tab, setTab] = useState('mensajes')
  const [plegadas, setPlegadas] = useState({})
  const [busqueda, setBusqueda] = useState('')
  const [nuevosDesde, setNuevosDesde] = useState({})
  const [vistas, setVistas] = useState([]) // actividad ya vista
  const [filtroAct, setFiltroAct] = useState('todo')
  const [reunion, setReunion] = useState(null)
  const finRef = useRef(null)
  const finHiloRef = useRef(null)

  const activa = conversaciones.find(c => c.id === activaId) || conversaciones[0]
  const hilo = hiloId != null ? activa?.mensajes.find(m => m.id === hiloId) : null

  // Cambiar una conversación; si es un canal oficial que todavía no es «suyo», se copia.
  function actualizar(id, fn) {
    setPropias(prev => {
      if (prev.some(c => c.id === id)) return prev.map(c => (c.id === id ? fn(c) : c))
      const base = conversaciones.find(c => c.id === id)
      return base ? [...prev, fn(base)] : prev
    })
  }
  const cambiarMensaje = (convId, msgId, fn, rootId) => actualizar(convId, c => ({
    ...c,
    mensajes: c.mensajes.map(m => {
      if (rootId != null) return m.id === rootId ? { ...m, respuestas: m.respuestas.map(r => (r.id === msgId ? fn(r) : r)) } : m
      return m.id === msgId ? fn(m) : m
    }),
  }))
  const alternarReaccion = (m, e) => {
    const r = { ...(m.reacciones || {}) }
    const v = r[e] || { n: 0 }
    r[e] = v.mia ? { n: v.n - 1 } : { n: v.n + 1, mia: true }
    return { ...m, reacciones: r }
  }

  function abrir(id, rootId = null) {
    const c = conversaciones.find(x => x.id === id)
    setVista('conv')
    setActivaId(id)
    setHiloId(rootId)
    setTab('mensajes')
    if (c?.noLeidos) {
      setNuevosDesde(prev => ({ ...prev, [id]: c.mensajes.length - c.noLeidos }))
      actualizar(id, x => ({ ...x, noLeidos: 0 }))
    } else {
      setNuevosDesde(prev => ({ ...prev, [id]: null }))
    }
  }

  const hora = () => new Date().toLocaleTimeString('es-BO', { hour: 'numeric', minute: '2-digit' })
  function enviar(texto) {
    actualizar(activa.id, c => ({ ...c, hora: hora(), mensajes: [...c.mensajes, { id: Date.now(), autor: YO, mio: true, texto, hora: hora(), reacciones: {}, respuestas: [] }] }))
  }
  function responder(texto, tambien) {
    const h = hora()
    const r = { id: `r${Date.now()}`, autor: YO, mio: true, texto, hora: h, reacciones: {} }
    actualizar(activa.id, c => ({
      ...c,
      mensajes: [
        ...c.mensajes.map(m => (m.id === hiloId ? { ...m, respuestas: [...m.respuestas, r] } : m)),
        ...(tambien ? [{ id: Date.now(), autor: YO, mio: true, texto, hora: h, tambien: true, reacciones: {}, respuestas: [] }] : []),
      ],
    }))
  }

  useEffect(() => { finRef.current?.scrollIntoView({ block: 'end' }) }, [activaId, vista, tab, activa?.mensajes.length])
  useEffect(() => { finHiloRef.current?.scrollIntoView({ block: 'end' }) }, [hiloId, hilo?.respuestas.length])

  // ── la barra de canales ──
  const q = busqueda.trim().toLowerCase()
  const coincide = c => !q || c.nombre.toLowerCase().includes(q) || slug(c.nombre).includes(q)
    || c.mensajes.some(m => m.texto.toLowerCase().includes(q))
  const secciones = [
    { key: 'canales', label: 'Canales', items: conversaciones.filter(c => c.tipo === 'canal' || c.tipo === 'grupo') },
    { key: 'directos', label: 'Mensajes directos', items: conversaciones.filter(c => c.tipo === 'personal') },
    { key: 'apps', label: 'Apps', items: conversaciones.filter(c => c.tipo === 'app') },
  ]
  const totalNoLeidos = conversaciones.reduce((s, c) => s + (c.noLeidos || 0), 0)
  const actNuevas = ACTIVIDAD.filter(a => a.nuevo && !vistas.includes(a.id)).length
  const conHilos = conversaciones.flatMap(c => c.mensajes.filter(m => m.respuestas?.length).map(m => ({ c, m })))

  function Fila({ c }) {
    const on = vista === 'conv' && c.id === activa?.id
    const directo = c.tipo === 'personal'
    return (
      <button type="button" className={`sk-fil${on ? ' on' : c.noLeidos ? ' b' : ''}`} onClick={() => abrir(c.id)}>
        {directo ? <Foto nombre={c.nombre} size={22} presencia /> : c.tipo === 'app' ? <Foto nombre={APP} size={22} /> : <IconoConv conv={c} />}
        <span className="sk-nom">{nombreCanal(c)}</span>
        {c.noLeidos > 0 && !on && <span className="sk-num">{c.noLeidos}</span>}
      </button>
    )
  }

  const lateral = (
    <div className="sk-card sk-lat">
      <div className="sk-lat-hd">
        <h2>Mensajes {totalNoLeidos > 0 && <span className="sk-badge">{totalNoLeidos}</span>}</h2>
        <button type="button" className="sk-btn-ico" title="Conversaciones archivadas"><Archive size={14} /></button>
        <button type="button" className="pl-btn-new" style={{ height: 30, padding: '0 12px', fontSize: 12 }}><Plus size={14} /> Nuevo</button>
      </div>
      <div className="sk-buscar">
        <Search size={14} />
        <input className="pl-search" placeholder="Buscar en mensajes" value={busqueda} onChange={e => setBusqueda(e.target.value)} aria-label="Buscar en mensajes" />
      </div>
      <div className="sk-lista">
        {!q && (
          <>
            <button type="button" className={`sk-fil${vista === 'hilos' ? ' on' : ''}`} onClick={() => { setVista('hilos'); setHiloId(null) }}>
              <MessageSquareText size={15} /><span className="sk-nom">Hilos</span>
            </button>
            <button type="button" className={`sk-fil${vista === 'menciones' ? ' on' : actNuevas ? ' b' : ''}`} onClick={() => { setVista('menciones'); setHiloId(null) }}>
              <AtSign size={15} /><span className="sk-nom">Menciones y reacciones</span>
              {actNuevas > 0 && vista !== 'menciones' && <span className="sk-num">{actNuevas}</span>}
            </button>
          </>
        )}
        {secciones.map(s => {
          const items = s.items.filter(coincide)
          if (q && !items.length) return null
          const plegada = plegadas[s.key] && !q
          return (
            <div key={s.key} style={{ display: 'contents' }}>
              <div className="sk-sec">
                <button type="button" className={`sk-sec-tog${plegada ? ' plegada' : ''}`} onClick={() => setPlegadas(p => ({ ...p, [s.key]: !p[s.key] }))} aria-expanded={!plegada}>
                  <ChevronDown size={12} />{s.label}
                </button>
                {s.key !== 'apps' && <button type="button" className="sk-btn-ico" title={s.key === 'canales' ? 'Agregar canal' : 'Nuevo mensaje directo'}><Plus size={13} /></button>}
              </div>
              {!plegada && items.map(c => <Fila key={c.id} c={c} />)}
              {/* Plegada, la sección sigue mostrando lo no leído, como en Slack. */}
              {plegada && items.filter(c => c.noLeidos || c.id === activa?.id).map(c => <Fila key={c.id} c={c} />)}
            </div>
          )
        })}
        {q && secciones.every(s => !s.items.some(coincide)) && (
          <div className="sk-vacio-lista">Nada coincide con «{busqueda}».</div>
        )}
      </div>
    </div>
  )

  // ── el canal ──
  function Canal() {
    const c = activa
    const directo = c.tipo === 'personal'
    const soloLee = c.tipo === 'canal'
    const autores = [...new Set(c.mensajes.filter(m => !m.mio && m.autor !== RRHH && m.autor !== APP).map(m => m.autor))].slice(0, 3)
    const miembros = c.personas || Number((c.detalle || '').match(/(\d+)\s*miembros/)?.[1]) || null
    const desde = nuevosDesde[c.id]
    const defDia = esHora(c.hora) ? 'Hoy' : c.hora
    const lista = tab === 'fijados' ? c.mensajes.filter(m => m.fijado) : tab === 'archivos' ? c.mensajes.filter(m => m.adjunto) : c.mensajes
    return (
      <div className="sk-card sk-conv">
        <div className="sk-ch">
          <div style={{ minWidth: 0 }}>
            <div className="sk-ch-nom">
              {directo ? <Foto nombre={c.nombre} size={22} presencia /> : c.tipo === 'app' ? <Foto nombre={APP} size={22} /> : <IconoConv conv={c} size={16} />}
              <span className="sk-nom">{nombreCanal(c)}</span>
            </div>
            <div className="sk-ch-det">{c.detalle}</div>
          </div>
          <div className="sk-ch-der">
            {!directo && c.tipo !== 'app' && (
              <span className="sk-pila" title="Miembros">
                {autores.length > 0 && <span>{autores.map(n => <Foto key={n} nombre={n} size={22} />)}</span>}
                {miembros || autores.length + 1}
              </span>
            )}
            {c.tipo !== 'app' && !soloLee && (
              <button type="button" className={`sk-bout${reunion === c.id ? ' on' : ''}`} onClick={() => setReunion(reunion === c.id ? null : c.id)}
                title="Reunión rápida" aria-label="Reunión rápida">
                {/* Con el hilo abierto el canal se angosta: queda solo el ícono para que el nombre entre. */}
                <Headphones size={14} />{!hilo && (reunion === c.id ? ' En la reunión' : ' Reunión rápida')}
              </button>
            )}
            <button type="button" className="sk-btn-ico sin-borde" aria-label="Opciones del canal"><MoreVertical size={16} /></button>
          </div>
        </div>
        <div className="sk-tabs" role="tablist">
          {[['mensajes', 'Mensajes', MessageSquare], ['fijados', `Fijados${c.mensajes.some(m => m.fijado) ? ` ${c.mensajes.filter(m => m.fijado).length}` : ''}`, Pin], ['archivos', 'Archivos', FileText]].map(([k, l, I]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`sk-tab${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}><I size={14} />{l}</button>
          ))}
        </div>
        {reunion === c.id && (
          <div className="sk-reunion"><Headphones size={16} /><span><b>Reunión rápida en curso</b> · usted está conectado. Los demás la ven y pueden sumarse.</span>
            <button type="button" className="sk-bout" onClick={() => setReunion(null)}>Salir</button></div>
        )}
        <div className="sk-msgs">
          {lista.length === 0 && (
            <div className="sk-vacio">
              {tab === 'fijados' ? <><b>Nada fijado todavía</b>Pase el mouse sobre un mensaje y toque el alfiler para fijarlo aquí.</>
                : tab === 'archivos' ? <><b>Sin archivos</b>Lo que se comparta en esta conversación aparece aquí.</>
                : <><b>Todavía no hay mensajes</b>Escriba el primero.</>}
            </div>
          )}
          {lista.map((m, i) => {
            const prev = lista[i - 1]
            const dia = m.dia || defDia
            const otroDia = !prev || (prev.dia || defDia) !== dia
            const sigue = tab === 'mensajes' && !otroDia && prev && prev.autor === m.autor && !m.titulo && !m.tambien && !(prev.respuestas?.length) && i !== desde
            return (
              <div key={m.id} style={{ display: 'contents' }}>
                {tab === 'mensajes' && otroDia && <div className="sk-dia"><span>{dia}</span></div>}
                {tab === 'mensajes' && desde != null && i === desde && <div className="sk-nuevos">Nuevos</div>}
                <Mensaje
                  m={m} sigue={sigue} yoNombre={yoNombre} navigate={navigate}
                  abierto={hiloId === m.id}
                  onReaccion={e => cambiarMensaje(c.id, m.id, x => alternarReaccion(x, e))}
                  onHilo={() => setHiloId(m.id)}
                  onFijar={() => cambiarMensaje(c.id, m.id, x => ({ ...x, fijado: !x.fijado }))}
                />
              </div>
            )
          })}
          <div ref={finRef} />
        </div>
        {c.tipo === 'app' ? (
          <div className="sk-solo">Esta app solo envía avisos. Use sus botones para ir a cada lugar.</div>
        ) : soloLee ? (
          <div className="sk-solo">Solo Recursos Humanos publica en este canal. Puede reaccionar o responder en un hilo.</div>
        ) : (
          <>
            <Escribir key={c.id} placeholder={`Escribe un mensaje ${directo ? `a ${c.nombre}` : `en ${nombreCanal(c)}`}`} onEnviar={enviar} />
            <div className="sk-ayuda">Enter envía · Mayús + Enter, nueva línea</div>
          </>
        )}
      </div>
    )
  }

  // ── el hilo ──
  const panelHilo = vista === 'conv' && hilo && (
    <div className="sk-card sk-hilo">
      <div className="sk-hh">
        <b>Hilo</b>
        <small>{activa.tipo === 'personal' ? activa.nombre : <><IconoConv conv={activa} size={12} />{nombreCanal(activa)}</>}</small>
        <button type="button" className="sk-btn-ico sin-borde" aria-label="Cerrar hilo" onClick={() => setHiloId(null)}><X size={16} /></button>
      </div>
      <div className="sk-msgs">
        <Mensaje m={{ ...hilo, respuestas: [], fijado: false }} yoNombre={yoNombre} enHilo navigate={navigate}
          onReaccion={e => cambiarMensaje(activa.id, hilo.id, x => alternarReaccion(x, e))} />
        <div className="sk-rn">{hilo.respuestas.length ? `${hilo.respuestas.length} ${hilo.respuestas.length === 1 ? 'respuesta' : 'respuestas'}` : 'Sin respuestas todavía'}</div>
        {hilo.respuestas.map((r, i) => (
          <Mensaje key={r.id} m={r} enHilo yoNombre={yoNombre} navigate={navigate}
            sigue={i > 0 && hilo.respuestas[i - 1].autor === r.autor}
            onReaccion={e => cambiarMensaje(activa.id, r.id, x => alternarReaccion(x, e), hilo.id)} />
        ))}
        <div ref={finHiloRef} />
      </div>
      <Escribir key={`${activa.id}-${hilo.id}`} placeholder="Responder…" onEnviar={responder} conTambien={activa.tipo !== 'canal'} autoFocus />
    </div>
  )

  // ── menciones y reacciones ──
  const menciones = (
    <div className="sk-card sk-conv">
      <div className="sk-ver-hd"><h2>Menciones y reacciones</h2></div>
      <div className="sk-filtros">
        {[['todo', 'Todo'], ['mencion', 'Menciones'], ['hilo', 'Hilos'], ['reaccion', 'Reacciones']].map(([k, l]) => (
          <button key={k} type="button" className={filtroAct === k ? 'on' : ''} onClick={() => setFiltroAct(k)}>{l}</button>
        ))}
      </div>
      <div className="sk-msgs" style={{ padding: 0 }}>
        {ACTIVIDAD.filter(a => filtroAct === 'todo' || a.tipo === filtroAct).map(a => {
          const c = conversaciones.find(x => x.id === a.conv)
          if (!c) return null
          const [verbo, I] = TIPO_ACT[a.tipo]
          return (
            <button key={a.id} type="button" className={`sk-act${a.nuevo && !vistas.includes(a.id) ? ' nuevo' : ''}`}
              onClick={() => { setVistas(v => [...new Set([...v, a.id])]); abrir(a.conv, a.hilo ?? null) }}>
              <Foto nombre={a.autor} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp"><I size={13} />{verbo}{a.emoji ? ` ${a.emoji} a su mensaje` : ''} en {c.tipo === 'personal' ? c.nombre : nombreCanal(c)}<i>{a.hora}</i></div>
                <b>{a.autor}</b>
                <div className="sk-tx"><Texto texto={a.texto} /></div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )

  // ── hilos ──
  const hilos = (
    <div className="sk-card sk-conv">
      <div className="sk-ver-hd"><h2>Hilos</h2></div>
      <div className="sk-msgs" style={{ padding: 0 }}>
        {conHilos.length === 0 && <div className="sk-vacio"><b>No sigue ningún hilo</b>Responda a un mensaje en un hilo y aparecerá aquí.</div>}
        {conHilos.map(({ c, m }) => {
          const ult = m.respuestas.at(-1)
          return (
            <button key={`${c.id}-${m.id}`} type="button" className="sk-act" onClick={() => abrir(c.id, m.id)}>
              <Foto nombre={m.mio ? yoNombre : m.autor} yo={yoNombre} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sk-act-tp"><IconoConv conv={c} size={12} />{c.tipo === 'personal' ? c.nombre : nombreCanal(c)}<i>{m.respuestas.length} {m.respuestas.length === 1 ? 'respuesta' : 'respuestas'}</i></div>
                <b>{m.mio ? yoNombre : m.autor}</b>
                <div className="sk-tx"><Texto texto={m.texto} /></div>
                <div className="sk-act-tp" style={{ marginTop: 4 }}><Reply size={12} />{ult.mio ? 'Usted' : ult.autor}: {ult.texto}</div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="sk">
      {lateral}
      {vista === 'menciones' ? menciones : vista === 'hilos' ? hilos : activa && Canal()}
      {panelHilo}
    </div>
  )
}

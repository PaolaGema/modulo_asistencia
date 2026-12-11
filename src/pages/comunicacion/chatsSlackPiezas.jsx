import { useState, useRef, useEffect } from 'react'
import {
  Pin, Smile, MessageSquareText, Bookmark, Pencil, Trash2, Copy, EyeOff, Paperclip, AtSign,
  Bold, Italic, Strikethrough, Code, Send, X, Bell, Search, Check, FileText, Download, CalendarDays,
  AlarmClock, ChevronDown, Clock, CheckCircle2, XCircle,
} from 'lucide-react'
import { MenuAcciones } from '../../components/documentacion/comunes'
import { colaboradoresData } from '../personas/colaboradoresData'
import {
  APP, CAL, RRHH, RAPIDAS, EMOJIS, iniciales, esHora, nuevoId, conectado, peso, adjuntosDe, esApp, estadoDe,
  opcionesProgramar, ahoraMs, paraCampo, deCampo,
} from './chatsSlackUtil'

/* LAS PIEZAS DEL CHAT ESTILO SLACK: foto, texto con formato, reacciones, un mensaje, la caja de
   escribir y el selector de personas. La pantalla (ChatsSlack.jsx) solo las arma y guarda el estado. */

export function Foto({ nombre, size = 36, yo, presencia, onClick }) {
  const [falló, setFalló] = useState(false)
  let el
  if (nombre === RRHH) {
    el = <span className="sk-ini" style={{ width: size, height: size, background: 'var(--navy)', color: 'var(--green)' }}><Bell size={size * .44} /></span>
  } else if (nombre === APP) {
    el = <span className="sk-app-logo" style={{ width: size, height: size, borderRadius: size * .28, fontSize: size * .45 }}>S</span>
  } else if (nombre === CAL) {
    el = <span className="sk-app-logo cal" style={{ width: size, height: size, borderRadius: size * .28 }}><CalendarDays size={size * .55} /></span>
  } else if (nombre === yo || falló) {
    el = <span className="sk-ini" style={{ width: size, height: size, background: nombre === yo ? 'var(--navy)' : '#64748b', fontSize: size * .36 }}>{iniciales(nombre)}</span>
  } else {
    el = <img className="sk-foto" src={`https://i.pravatar.cc/80?u=${encodeURIComponent(nombre)}`} alt="" width={size} height={size} style={{ width: size, height: size }} onError={() => setFalló(true)} />
  }
  if (presencia) el = <span className={`sk-vivo${conectado(nombre) || nombre === yo ? '' : ' aus'}`}>{el}</span>
  if (onClick) return <button type="button" className="sk-foto-btn" onClick={onClick} aria-label={`Ver el perfil de ${nombre}`}>{el}</button>
  return el
}

// *negrita*, _cursiva_, ~tachado~, `código`, enlaces y @menciones, como en Slack.
const FORMATO = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|`[^`\n]+`|https?:\/\/[^\s]+|@canal|@[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/g
// El emoji del estado al lado de un nombre (🌴 de vacaciones, 📝 con permiso, 🌙 fuera de horario, 🎂).
export function EmojiEstado({ nombre }) {
  const e = estadoDe(nombre)
  return e ? <span className="sk-emoji-est" title={e.largo} aria-label={e.largo}>{e.emoji}</span> : null
}

export function Texto({ texto, resaltar }) {
  const partes = (texto || '').split(FORMATO)
  return partes.map((p, i) => {
    if (i % 2 === 0) return resaltar ? <Resaltado key={i} texto={p} q={resaltar} /> : p
    if (p.startsWith('@')) return <span key={i} className="sk-men">{p}</span>
    if (p.startsWith('http')) return <a key={i} href={p} target="_blank" rel="noreferrer" className="sk-enlace">{p}</a>
    const inner = p.slice(1, -1)
    if (p[0] === '*') return <strong key={i}>{inner}</strong>
    if (p[0] === '_') return <em key={i}>{inner}</em>
    if (p[0] === '`') return <code key={i} className="sk-code">{inner}</code>
    return <s key={i}>{inner}</s>
  })
}
function Resaltado({ texto, q }) {
  const i = texto.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return texto
  return <>{texto.slice(0, i)}<mark className="sk-mark">{texto.slice(i, i + q.length)}</mark>{texto.slice(i + q.length)}</>
}

export function Selector({ onElegir, onCerrar, arriba }) {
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

const extension = n => (n.split('.').pop() || '').slice(0, 4).toUpperCase()

export function Adjunto({ a }) {
  if (a.imagen && a.url) {
    return (
      <a className="sk-img" href={a.url} download={a.nombre} title={`Descargar ${a.nombre}`}>
        <img src={a.url} alt={a.nombre} />
      </a>
    )
  }
  return (
    <div className="sk-adj">
      <span className="sk-adj-ico">{extension(a.nombre) || <FileText size={14} />}</span>
      <div style={{ minWidth: 0, flex: 1 }}><b>{a.nombre}</b><small>{a.peso}</small></div>
      {a.url && <a className="sk-btn-ico sin-borde" href={a.url} download={a.nombre} aria-label={`Descargar ${a.nombre}`}><Download size={14} /></a>}
    </div>
  )
}

/* UN MENSAJE. Al pasar el mouse aparece la barrita: tres reacciones rápidas, más emojis, responder en
   hilo, guardar y «Más» (editar, fijar, copiar, marcar como no leído, eliminar). Lo propio se edita
   en el lugar; eliminar pide confirmación afuera, en la pantalla. */
export function Mensaje({
  m, sigue, yoNombre, enHilo, abierto, resaltado, guardado, soloLee, navigate, editarAhora, recordatorio,
  onReaccion, onHilo, onFijar, onGuardar, onEditar, onEliminar, onNoLeido, onCopiar, onPerfil, onBoton, onRecordar,
}) {
  const [picker, setPicker] = useState(false)
  const [editandoMenu, setEditando] = useState(false)
  // ↑ en la caja vacía abre la edición del último mensaje propio (editarAhora).
  const editando = editandoMenu || !!editarAhora
  const [borrador, setBorrador] = useState(m.texto)
  const ref = useRef(null)
  const nombre = m.mio ? yoNombre : m.autor
  const resp = m.respuestas || []
  const est = !m.mio ? estadoDe(nombre) : null
  const app = esApp(m.autor)
  const boton = b => (b.to ? navigate(b.to) : onBoton?.(b))

  useEffect(() => { if (resaltado) ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [resaltado])

  function guardar() {
    const t = borrador.trim()
    if (t && t !== m.texto) onEditar(t)
    else onEditar(null)
    setEditando(false)
  }

  const menu = [
    m.mio && !soloLee && { label: 'Editar mensaje', Icono: Pencil, onClick: () => { setBorrador(m.texto); setEditando(true) } },
    onRecordar && { label: recordatorio ? 'Cambiar recordatorio' : 'Recordarme…', Icono: AlarmClock, onClick: onRecordar },
    onFijar && { label: m.fijado ? 'Dejar de fijar' : 'Fijar en la conversación', Icono: Pin, onClick: onFijar },
    { label: 'Copiar texto', Icono: Copy, onClick: onCopiar },
    onNoLeido && !m.mio && { label: 'Marcar como no leído', Icono: EyeOff, onClick: onNoLeido },
    m.mio && { label: 'Eliminar mensaje', Icono: Trash2, peligro: true, onClick: onEliminar },
  ]

  return (
    <div ref={ref} className={`sk-m${sigue ? ' sigue' : ''}${abierto ? ' abierto' : ''}${resaltado ? ' resaltado' : ''}`}>
      {!sigue && <Foto nombre={nombre} yo={yoNombre} size={enHilo ? 32 : 38} onClick={() => onPerfil(nombre)} />}
      <div className="sk-m-cuerpo">
        {m.fijado && !enHilo && <div className="sk-fijado"><Pin size={11} /> Fijado en esta conversación</div>}
        {guardado && <div className="sk-fijado guardado"><Bookmark size={11} /> Guardado para después</div>}
        {recordatorio && <div className="sk-fijado recordar"><AlarmClock size={11} /> Se lo recuerdo {recordatorio}</div>}
        {m.tambien && <div className="sk-tambien">respondió en un hilo</div>}
        {!sigue && (
          <div className="sk-who">
            <button type="button" className="sk-who-nom" onClick={() => onPerfil(nombre)}>{nombre}</button>
            {app && <span className="sk-etq">APP</span>}
            {est && <span className="sk-est" title={est.largo}>{est.emoji} {est.corto}</span>}
            <i>{m.hora}</i>
          </div>
        )}
        {editando ? (
          <div className="sk-editar">
            <textarea
              autoFocus rows={2} value={borrador} onChange={e => setBorrador(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); guardar() }
                if (e.key === 'Escape') { setEditando(false); setBorrador(m.texto); onEditar(null) }
              }}
              aria-label="Editar mensaje"
            />
            <div className="sk-editar-pie">
              <span>Esc para cancelar · Enter para guardar</span>
              <button type="button" className="pl-btn-cancel" onClick={() => { setEditando(false); setBorrador(m.texto); onEditar(null) }}>Cancelar</button>
              <button type="button" className="pl-btn-save" onClick={guardar} disabled={!borrador.trim()}>Guardar</button>
            </div>
          </div>
        ) : (
          (m.texto || m.titulo) && (
            <div className="sk-tx">
              {m.titulo && <span className="tit">{m.titulo}</span>}
              <Texto texto={m.texto} />
              {m.editado && <span className="sk-editado"> (editado)</span>}
            </div>
          )
        )}
        {adjuntosDe(m).map((a, i) => <Adjunto key={i} a={a} />)}
        {m.bloques?.map((bl, i) => (
          <div key={i}>
            {bl.titulo && <div className="sk-tx" style={{ marginTop: 10 }}>{bl.titulo}</div>}
            <div className="sk-agenda">
              {bl.filas.map((f, j) => (
                <div key={j} className="sk-agenda-fila">
                  <span className="sk-agenda-e">{f.e}</span>
                  <span className="sk-agenda-tx"><Texto texto={f.t} /><small>{f.s}</small></span>
                  {f.boton && <button type="button" className="sk-bout" onClick={() => boton(f.boton)}>{f.boton.label}</button>}
                </div>
              ))}
            </div>
          </div>
        ))}
        {m.invitacion && (m.respuesta ? (
          <div className="sk-rsvp">
            {m.respuesta === 'si' ? <CheckCircle2 size={15} className="si" /> : <XCircle size={15} className="no" />}
            <span>Respondió: <b>{m.respuesta === 'si' ? 'asistirá' : 'no podrá'}</b>. RR.HH. ya lo ve en la lista.</span>
            <button type="button" className="sk-link" onClick={() => onBoton?.({ accion: 'rsvp', valor: null })}>Cambiar</button>
          </div>
        ) : (
          <div className="sk-botones">
            <button type="button" className="pl-btn-save sk-bt-chico" onClick={() => onBoton?.({ accion: 'rsvp', valor: 'si' })}>Asistiré</button>
            <button type="button" className="sk-bout" onClick={() => onBoton?.({ accion: 'rsvp', valor: 'no' })}>No podré</button>
          </div>
        ))}
        {m.botones && (
          <div className="sk-botones">
            {m.botones.map(b => <button key={b.label} type="button" className="sk-bout" onClick={() => boton(b)}>{b.label}</button>)}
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
      {!app && !editando && (
        <div className={`sk-tool${picker ? ' fija' : ''}`}>
          {RAPIDAS.map(e => <button key={e} type="button" title={`Reaccionar ${e}`} onClick={() => onReaccion(e)}>{e}</button>)}
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <button type="button" title="Más reacciones" onClick={() => setPicker(true)}><Smile size={15} /></button>
            {picker && <Selector onElegir={onReaccion} onCerrar={() => setPicker(false)} />}
          </span>
          {!enHilo && onHilo && <button type="button" title="Responder en un hilo" onClick={onHilo}><MessageSquareText size={15} /></button>}
          {onGuardar && <button type="button" className={guardado ? 'on' : ''} title={guardado ? 'Quitar de Guardados' : 'Guardar para después'} onClick={onGuardar}><Bookmark size={15} /></button>}
          <MenuAcciones items={menu} etiqueta="Más acciones del mensaje" />
        </div>
      )}
    </div>
  )
}

/* LA CAJA DE ESCRIBIR. Formato con botones o con *asteriscos*, emojis, adjuntos (las imágenes y los
   archivos chicos se guardan con el mensaje; los grandes solo hasta recargar), menciones con @ que
   sugieren a la gente de la conversación, y borrador por conversación que sobrevive a cambiar de canal. */
const LIMITE_GUARDADO = 450 * 1024
export function Escribir({ placeholder, onEnviar, onProgramar, conTambien, autoFocus, borrador = '', onBorrador, gente = [], onEditarUltimo, aviso }) {
  const [texto, setTexto] = useState(borrador)
  const [tambien, setTambien] = useState(false)
  const [picker, setPicker] = useState(false)
  const [archivos, setArchivos] = useState([])
  const [caret, setCaret] = useState(0)
  const [sel, setSel] = useState(0)
  const [prog, setProg] = useState(null) // null · 'menu' · 'fecha'
  const [fecha, setFecha] = useState('')
  const ref = useRef(null)
  const fileRef = useRef(null)

  const cambiar = v => { setTexto(v); onBorrador?.(v) }
  const antes = texto.slice(0, caret)
  const consulta = antes.match(/(?:^|\s)@([A-Za-zÁÉÍÓÚÑáéíóúñ ]{0,20})$/)?.[1]
  const sugerencias = consulta == null ? [] : gente.filter(n => n.toLowerCase().includes(consulta.toLowerCase().trim())).slice(0, 6)

  function mencionar(n) {
    const inicio = antes.lastIndexOf('@')
    const corto = n.split(' ').slice(0, 2).join(' ')
    const nuevo = `${texto.slice(0, inicio)}@${corto} ${texto.slice(caret)}`
    cambiar(nuevo)
    const pos = inicio + corto.length + 2
    requestAnimationFrame(() => { ref.current?.focus(); ref.current?.setSelectionRange(pos, pos); setCaret(pos) })
  }
  function envolver(marca) {
    const t = ref.current
    const a = t.selectionStart, b = t.selectionEnd
    cambiar(texto.slice(0, a) + marca + texto.slice(a, b) + marca + texto.slice(b))
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(a + 1, b + 1) })
  }
  function insertar(s) {
    const t = ref.current
    const a = t?.selectionStart ?? texto.length
    cambiar(texto.slice(0, a) + s + texto.slice(a))
    requestAnimationFrame(() => { t?.focus(); t?.setSelectionRange(a + s.length, a + s.length); setCaret(a + s.length) })
  }
  function elegirArchivos(e) {
    const lista = [...e.target.files]
    e.target.value = ''
    lista.forEach(f => {
      const base = { id: nuevoId(), nombre: f.name, peso: peso(f.size), imagen: f.type.startsWith('image/') }
      if (f.size <= LIMITE_GUARDADO) {
        const r = new FileReader()
        r.onload = () => setArchivos(prev => [...prev, { ...base, url: r.result }])
        r.readAsDataURL(f)
      } else {
        setArchivos(prev => [...prev, { ...base, url: URL.createObjectURL(f), temporal: true }])
      }
    })
  }
  function enviar(e) {
    e?.preventDefault()
    const limpio = texto.trim()
    if (!limpio && !archivos.length) return
    onEnviar(limpio, archivos.map(a => { const c = { ...a }; delete c.id; return c }), tambien)
    cambiar('')
    setArchivos([])
    setTambien(false)
  }
  // Programar: el mensaje se guarda y sale solo a la hora elegida (se ve en «Borradores y programados»).
  function programar(cuando) {
    const limpio = texto.trim()
    if ((!limpio && !archivos.length) || !cuando) return
    onProgramar(limpio, archivos.map(a => { const c = { ...a }; delete c.id; return c }), cuando)
    cambiar('')
    setArchivos([])
    setProg(null)
  }
  function tecla(e) {
    if (sugerencias.length) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => (s + 1) % sugerencias.length); return }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => (s - 1 + sugerencias.length) % sugerencias.length); return }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); mencionar(sugerencias[Math.min(sel, sugerencias.length - 1)]); return }
    }
    if (e.key === 'ArrowUp' && !texto && onEditarUltimo) { e.preventDefault(); onEditarUltimo(); return }
    if (e.key === 'Enter' && !e.shiftKey) enviar(e)
  }
  const listo = texto.trim() || archivos.length

  return (
    <form className="sk-comp" onSubmit={enviar}>
      {sugerencias.length > 0 && (
        <div className="sk-sugerencias" role="listbox" aria-label="Mencionar a">
          <div className="sk-sug-tit">Mencionar a</div>
          {sugerencias.map((n, i) => (
            <button key={n} type="button" role="option" aria-selected={i === sel} className={i === sel ? 'on' : ''}
              onMouseDown={e => { e.preventDefault(); mencionar(n) }} onMouseEnter={() => setSel(i)}>
              <Foto nombre={n} size={22} presencia /> {n} <EmojiEstado nombre={n} />
            </button>
          ))}
        </div>
      )}
      <div className="sk-fmt">
        <button type="button" title="Negrita (*texto*)" onClick={() => envolver('*')}><Bold size={14} /></button>
        <button type="button" title="Cursiva (_texto_)" onClick={() => envolver('_')}><Italic size={14} /></button>
        <button type="button" title="Tachado (~texto~)" onClick={() => envolver('~')}><Strikethrough size={14} /></button>
        <button type="button" title="Código (`texto`)" onClick={() => envolver('`')}><Code size={14} /></button>
      </div>
      <textarea
        ref={ref}
        rows={2}
        value={texto}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={e => { cambiar(e.target.value); setCaret(e.target.selectionStart); setSel(0) }}
        onSelect={e => setCaret(e.target.selectionStart)}
        onKeyDown={tecla}
      />
      {archivos.length > 0 && (
        <div className="sk-adjuntando">
          {archivos.map(a => (
            <span key={a.id} className="sk-chip-arch">
              {a.imagen && a.url ? <img src={a.url} alt="" /> : <FileText size={14} />}
              <span>{a.nombre}<small>{a.peso}{a.temporal ? ' · no se guarda al recargar' : ''}</small></span>
              <button type="button" aria-label={`Quitar ${a.nombre}`} onClick={() => setArchivos(prev => prev.filter(x => x.id !== a.id))}><X size={12} /></button>
            </span>
          ))}
        </div>
      )}
      {conTambien && (
        <label className="sk-chk"><input type="checkbox" checked={tambien} onChange={e => setTambien(e.target.checked)} /> Enviar también a la conversación</label>
      )}
      <div className="sk-bt">
        <input ref={fileRef} type="file" multiple hidden onChange={elegirArchivos} />
        <button type="button" title="Adjuntar archivo" onClick={() => fileRef.current?.click()}><Paperclip size={16} /></button>
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <button type="button" title="Emoji" onClick={() => setPicker(true)}><Smile size={16} /></button>
          {picker && <Selector arriba onElegir={insertar} onCerrar={() => setPicker(false)} />}
        </span>
        <button type="button" title="Mencionar a alguien" onClick={() => insertar(texto && !/\s$/.test(antes) ? ' @' : '@')}><AtSign size={16} /></button>
        {aviso && <span className="sk-aviso-comp">{aviso}</span>}
        <span className="sk-env-grupo">
          <button type="submit" className={`sk-env${listo ? ' listo' : ''}${onProgramar ? ' con-flecha' : ''}`} disabled={!listo} aria-label="Enviar"><Send size={15} /></button>
          {onProgramar && (
            <button type="button" className={`sk-env-flecha${listo ? ' listo' : ''}`} disabled={!listo} aria-label="Programar envío" title="Programar envío"
              onClick={() => { setProg(p => (p ? null : 'menu')); setFecha(paraCampo(ahoraMs() + 60 * 60000)) }}><ChevronDown size={13} /></button>
          )}
          {prog && (
            <>
              <div className="sk-velo" onClick={() => setProg(null)} />
              <div className="sk-prog" role="dialog" aria-label="Programar envío">
                <div className="sk-sug-tit">Programar envío</div>
                {prog === 'menu' ? (
                  <>
                    {opcionesProgramar().map(o => (
                      <button key={o.label} type="button" onClick={() => programar(o.cuando)}><Clock size={14} />{o.label}<small>{o.sub}</small></button>
                    ))}
                    <button type="button" className="sep" onClick={() => setProg('fecha')}><CalendarDays size={14} />Elegir fecha y hora…</button>
                  </>
                ) : (
                  <div className="sk-prog-fecha">
                    <input type="datetime-local" className="pl-input" value={fecha} min={paraCampo(ahoraMs())} onChange={e => setFecha(e.target.value)} aria-label="Fecha y hora de envío" />
                    <div className="sk-editar-pie">
                      <button type="button" className="pl-btn-cancel" onClick={() => setProg('menu')}>Volver</button>
                      <button type="button" className="pl-btn-save" disabled={!fecha || deCampo(fecha) <= ahoraMs()} onClick={() => programar(deCampo(fecha))}>Programar</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </span>
      </div>
    </form>
  )
}

/* ELEGIR PERSONAS: buscador con la gente del directorio; lo elegido queda como fichas arriba. */
export function ElegirPersonas({ elegidas, onCambiar, excluir = [], placeholder = 'Escriba un nombre…', autoFocus }) {
  const [q, setQ] = useState('')
  const lista = colaboradoresData
    .filter(p => !excluir.includes(p.name) && !elegidas.includes(p.name))
    .filter(p => !q || `${p.name} ${p.cargo} ${p.depto}`.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 7)
  return (
    <div className="sk-elegir">
      <div className="sk-elegir-campo" onClick={e => e.currentTarget.querySelector('input')?.focus()}>
        {elegidas.map(n => (
          <span key={n} className="sk-ficha"><Foto nombre={n} size={18} />{n}
            <button type="button" aria-label={`Quitar a ${n}`} onClick={() => onCambiar(elegidas.filter(x => x !== n))}><X size={12} /></button>
          </span>
        ))}
        <span className="sk-elegir-q"><Search size={14} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={elegidas.length ? 'Agregar a alguien más…' : placeholder} autoFocus={autoFocus}
            onKeyDown={e => {
              if (e.key === 'Enter' && lista[0]) { e.preventDefault(); onCambiar([...elegidas, lista[0].name]); setQ('') }
              if (e.key === 'Backspace' && !q && elegidas.length) onCambiar(elegidas.slice(0, -1))
            }} />
        </span>
      </div>
      <div className="sk-elegir-lista">
        {lista.map(p => (
          <button key={p.id} type="button" onClick={() => { onCambiar([...elegidas, p.name]); setQ('') }}>
            <Foto nombre={p.name} size={28} presencia />
            <span><b>{p.name} <EmojiEstado nombre={p.name} /></b><small>{p.cargo} · {p.depto}</small></span>
            <Check size={14} className="sk-elegir-ok" />
          </button>
        ))}
        {lista.length === 0 && <div className="sk-vacio-lista">Nadie coincide con «{q}».</div>}
      </div>
    </div>
  )
}

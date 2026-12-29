import { Children, Fragment, useEffect, useRef, useState } from 'react'
import { Search, Clock, Check } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import Paginacion from '../../components/layout/Paginacion'
import AyudaCampo from '../../components/personas/AyudaCampo'
import { Etiqueta } from '../../components/documentacion/comunes'
import { ESTADOS_PROCESO } from '../../data/asistenciaPro/util'
// La general va primero: Pro la ajusta y, con el mismo peso, gana la última que carga (24/12/2026).
import '../../components/asistencia/asistencia.css'
import './asistenciaPro.css'

/* ── LAS PIEZAS QUE COMPARTEN LAS PANTALLAS DE ASISTENCIA PRO ──────────────────────────────────
   El dibujo es el de la casa (Documentación y Remuneración): cabecera, tarjeta, tabla, chips y
   desplegables. Lo único propio es lo que el módulo necesita y la casa no tenía: la celda doble
   PROG/EFE · CAL/EFE de la revisión y los campos de hora. */

export { Cabecera, Modal, Vacio, Etiqueta, PersonaCelda, MenuAcciones } from '../../components/documentacion/comunes'
export { default as ConfirmarAccionModal } from '../../components/layout/ConfirmarAccionModal'

export const EstadoProceso = ({ estado }) => {
  const e = ESTADOS_PROCESO[estado] || ESTADOS_PROCESO.no_iniciado
  return <Etiqueta tono={e.tono}>{e.label}</Etiqueta>
}

/* EL AVANCE DEL CIERRE DE UNA REGIONAL: Procesar → Revisar → Cerrar → Planilla, lo hecho en verde y el
   paso que toca en ámbar. Lo usan el Inicio y Períodos. `mini` lo achica para una celda chica: sin los
   nombres de los pasos, con el estado escrito debajo. */
export const AVANCE = ['Procesar', 'Revisar', 'Cerrar', 'Planilla']
export const pasoDeEstado = { no_iniciado: 0, revision: 1, cerrado: 3 }
export function AvanceProceso({ estado, mini }) {
  const paso = pasoDeEstado[estado] ?? 0
  const e = ESTADOS_PROCESO[estado] || ESTADOS_PROCESO.no_iniciado
  return (
    <span className={`ap-avance-caja${mini ? ' mini' : ''}`}>
      <span className="ap-avance" aria-label={`${e.label}. Paso: ${AVANCE[paso]}`} title={e.label}>
        {AVANCE.map((a, i) => (
          <Fragment key={a}>
            {i > 0 && <span className={`linea${i <= paso ? ' ok' : ''}`} />}
            <span className={`nodo${i < paso || (estado === 'cerrado' && i <= paso) ? ' ok' : i === paso ? ' ahora' : ''}`}><i />{!mini && <small>{a}</small>}</span>
          </Fragment>
        ))}
      </span>
      {mini && <small className={`ap-avance-txt t-${e.tono}`}>{e.label}</small>}
    </span>
  )
}

/* EL ANILLITO DE UN PERÍODO: se llena de verde con las regionales cerradas y de ámbar con las que
   están en revisión; con todas cerradas, un ✓. Mide lo mismo con 3 que con 30 regionales. */
export function AnilloEstados({ estados }) {
  const c = estados.filter(x => x === 'cerrado').length, r = estados.filter(x => x === 'revision').length, n = estados.length || 1
  const etiqueta = `${c} de ${estados.length} cerradas`
  if (estados.length && c === estados.length) return <span className="ap-anillo ok" role="img" aria-label="Todas cerradas" title="Todas cerradas"><Check size={12} strokeWidth={3} /></span>
  const L = 2 * Math.PI * 8, v = (c / n) * L, a = (r / n) * L
  return (
    <svg className="ap-anillo" viewBox="0 0 22 22" role="img" aria-label={etiqueta}>
      <circle cx="11" cy="11" r="8" className="pista" />
      {v > 0 && <circle cx="11" cy="11" r="8" className="ve" strokeDasharray={`${v} ${L}`} transform="rotate(-90 11 11)" />}
      {a > 0 && <circle cx="11" cy="11" r="8" className="am" strokeDasharray={`${a} ${L}`} strokeDashoffset={-v} transform="rotate(-90 11 11)" />}
    </svg>
  )
}

/* LA BARRA DE UN PERÍODO: el reparto de sus regionales (verde cerradas, ámbar en revisión, gris sin
   procesar) y, debajo, «4 de 10 cerradas». Mide lo mismo con 3 que con 30 regionales. */
export function BarraEstados({ estados }) {
  const n = e => estados.filter(x => x === e).length
  const c = n('cerrado'), r = n('revision'), s = estados.length - c - r
  return (
    <span className="ap-barra-est" aria-label={`${c} de ${estados.length} cerradas`}>
      <span className="pista">{c > 0 && <i className="ve" style={{ flex: c }} />}{r > 0 && <i className="am" style={{ flex: r }} />}{s > 0 && <i className="gr" style={{ flex: s }} />}</span>
      <small>{c === estados.length ? 'Todas cerradas' : `${c} de ${estados.length} cerradas`}</small>
    </span>
  )
}

/* El buscador, siempre a la izquierda y con los filtros a su lado (como Expedientes). */
export function Buscador({ valor, onCambio, ph = 'Nombre o código…', ancho, aria = 'Buscar colaborador' }) {
  return (
    <div className="pl-search-wrap xa-busca" style={ancho ? { minWidth: ancho } : undefined}>
      <Search size={13} className="pl-search-ico" />
      <input type="search" className="pl-search" placeholder={ph} value={valor} aria-label={aria} onChange={e => onCambio(e.target.value)} />
    </div>
  )
}

/* EL BORDE OSCURO DICE «FILTRO EN USO»: solo cuando se puede volver a «Todos» (hay una opción
   vacía) y se eligió otra cosa. Lo que la pantalla trae de entrada (`base`, p. ej. «Activos») tampoco se marca. Un selector que siempre tiene algo elegido —el período, la
   regional de Procesamiento— no está «filtrando»: se ve como un campo normal. Y como en Pro no va
   la × de quitar, el relleno derecho que ese estilo le guarda se devuelve (asistenciaPro.css). */
export function Filtro({ valor, opciones, onCambio, ph, ancho = 190, aria, base = '' }) {
  const enUso = !!valor && valor !== base && opciones.some(o => o.valor === '')
  return (
    <div className={`dc-filtro ap-filtro${enUso ? ' on' : ''}`} style={{ width: ancho }}>
      <Desplegable valor={valor} opciones={opciones} onCambio={onCambio} placeholder={ph} ariaLabel={aria || ph} />
    </div>
  )
}

/* Las pestañas de una pantalla (el segmento de la casa). */
/* UNA HORA (Parámetros y editor de horarios). Se escribe la hora y los minutos exactos en el campo, o se
   eligen en una lista propia, redondeada como la de los selectores: horas a la izquierda, todos los
   minutos a la derecha, lo elegido en verde. Se abre con el relojito y se cierra al tocar afuera. */
const DOS = n => String(n).padStart(2, '0')
const HORAS = Array.from({ length: 24 }, (_, i) => DOS(i))
const MINUTOS = Array.from({ length: 60 }, (_, i) => DOS(i))
export function Hora({ valor, onCambio, aria }) {
  const caja = useRef(null)
  const [abierta, setAbierta] = useState(false)
  const [pos, setPos] = useState(null)
  const [hh = '00', mm = '00'] = (valor || '').split(':')
  // La lista flota sobre toda la página (no la corta ninguna tarjeta) y, si abajo no entra, sube.
  const abrir = () => {
    if (abierta) { setAbierta(false); return }
    const r = caja.current.getBoundingClientRect(), alto = 228
    setPos(window.innerHeight - r.bottom < alto + 12 ? { left: r.left, bottom: window.innerHeight - r.top + 6 } : { left: r.left, top: r.bottom + 6 })
    setAbierta(true)
  }
  useEffect(() => {
    if (!abierta) return
    const fuera = e => { if (!caja.current?.contains(e.target)) setAbierta(false) }
    const tecla = e => { if (e.key === 'Escape') setAbierta(false) }
    const mover = e => { if (!caja.current?.contains(e.target)) setAbierta(false) }
    document.addEventListener('mousedown', fuera); document.addEventListener('keydown', tecla); window.addEventListener('scroll', mover, true)
    // La hora y el minuto elegidos, a la vista en su columna.
    caja.current?.querySelectorAll('.ap-hora-col .on').forEach(b => b.scrollIntoView({ block: 'center' }))
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); window.removeEventListener('scroll', mover, true) }
  }, [abierta])
  return (
    <span className={`ap-hora${abierta ? ' abierta' : ''}`} ref={caja}>
      <button type="button" aria-label={`Elegir ${aria || 'hora'}`} aria-expanded={abierta} onClick={abrir}><Clock size={15} /></button>
      <input type="time" value={valor} aria-label={aria} onChange={e => onCambio(e.target.value)} />
      {abierta && (
        <span className="ap-hora-lista" style={pos} role="dialog" aria-label={`Elegir ${aria || 'hora'}`}>
          <span className="ap-hora-col" aria-label="Hora">
            {HORAS.map(h => <button key={h} type="button" className={h === hh ? 'on' : ''} onClick={() => onCambio(`${h}:${mm}`)}>{h}</button>)}
          </span>
          <span className="ap-hora-col" aria-label="Minutos">
            {MINUTOS.map(m => <button key={m} type="button" className={m === mm ? 'on' : ''} onClick={() => { onCambio(`${hh}:${m}`); setAbierta(false) }}>{m}</button>)}
          </span>
        </span>
      )}
    </span>
  )
}

/* UN NÚMERO CON − Y + (Parámetros). La unidad va dentro del mismo campo («3 min»); los botones suben o
   bajan de a un paso y nunca pasan del mínimo. También se puede escribir el número. */
export function Numero({ valor, onCambio, unidad, paso = 1, min = 0, aria }) {
  const n = valor === '' ? min : +valor
  const mover = d => onCambio(Math.max(min, Math.round((n + d * paso) * 100) / 100))
  return (
    <span className="ap-numero">
      <button type="button" onClick={() => mover(-1)} disabled={n <= min} aria-label={`Bajar${aria ? ' ' + aria : ''}`}>−</button>
      <label>
        <input type="number" min={min} step={paso} value={valor} aria-label={aria} onChange={e => onCambio(e.target.value === '' ? '' : +e.target.value)} />
        {unidad && <small>{unidad}</small>}
      </label>
      <button type="button" onClick={() => mover(1)} aria-label={`Subir${aria ? ' ' + aria : ''}`}>+</button>
    </span>
  )
}

/* PESTAÑAS TIPO CARPETA. Las secciones son lengüetas que se montan un poco una sobre otra, como carpetas
   en un archivador; la elegida pasa al frente y se une a la hoja donde va el contenido. */
/* `className` ajusta la hoja (Remuneración usa `pm-carpeta`). `bloqueada` deja abierta solo la actual, mientras
   se está cambiando algo en ella. */
export function Carpeta({ valor, onCambio, items, aria = 'Sección', className = '', bloqueada = false, children }) {
  return (
    <div className={`ap-carpeta ${className}`}>
      <div className="ap-carpeta-tabs" role="tablist" aria-label={aria}>
        {items.map(([k, label], i) => (
          <button key={k} type="button" role="tab" aria-selected={valor === k} className={valor === k ? 'on' : ''} disabled={bloqueada && valor !== k} style={{ zIndex: valor === k ? items.length + 1 : items.length - i }} onClick={() => onCambio(k)}>{label}</button>
        ))}
      </div>
      <div className="ap-carpeta-hoja" role="tabpanel">{children}</div>
    </div>
  )
}

export function Pestanas({ valor, onCambio, items, aria = 'Vista' }) {
  return (
    <div className="at-segmento" role="tablist" aria-label={aria}>
      {items.map(([k, label]) => (
        <button key={k} type="button" role="tab" aria-selected={valor === k} className={valor === k ? 'on' : ''} onClick={() => onCambio(k)}>{label}</button>
      ))}
    </div>
  )
}

export function Interruptor({ on, onCambio, label, disabled }) {
  return <button type="button" role="switch" aria-checked={!!on} aria-label={label} disabled={disabled} className={`at-switch${on ? ' on' : ''}`} onClick={() => onCambio(!on)} />
}

/* Un campo con su rótulo arriba, como en Configuración. */
export function Campo({ label, ayuda, children, ancho }) {
  return (
    <label className="cfg-campo ap-campo" style={ancho ? { flex: `0 0 ${ancho}px`, minWidth: 0 } : undefined}>
      <span>{label}</span>
      {children}
      {ayuda && <small className="ap-ayuda">{ayuda}</small>}
    </label>
  )
}

/* Una fila de ajuste en una tarjeta de parámetros: qué es a la izquierda, el control a la derecha. */
/* `hijo`: un ajuste que depende del de arriba (aparece solo si aquel está prendido), con sangría y una línea. */
/* `ayuda`: el ejemplo, detrás de un «?» junto al título (el mismo AyudaCampo de Organización): la línea gris
   dice qué es; el globo, cómo se vive con un caso. */
/* El globo del «?»: primero qué hace (una o dos frases), después un ejemplo: el caso y qué pasa en cada opción. */
function EjemploAyuda({ que, caso, si = [] }) {
  return (
    <span className="ap-ej">
      {que && <span className="ap-ej-que">{que}</span>}
      <span className="ap-ej-tit">Ejemplo</span>
      <span className="ap-ej-caso">{caso}</span>
      {si.map(([k, v]) => <span key={k} className="ap-ej-fila"><strong>{k}</strong><span>{v}</span></span>)}
    </span>
  )
}

export function Ajuste({ titulo, desc, hijo, ayuda, children }) {
  return (
    <div className={`ap-ajuste${hijo ? ' ap-ajuste-hijo' : ''}`}>
      <div><p className="ap-ajuste-tit">{titulo}{ayuda && <AyudaCampo ancho={300}><EjemploAyuda {...ayuda} /></AyudaCampo>}</p>{desc && <p className="ap-ajuste-desc">{desc}</p>}</div>
      <div className="ap-ajuste-ctl">{children}</div>
    </div>
  )
}

/* UN GRUPO DE AJUSTES (Parámetros y editor de horarios). Sin ícono: cabecera del color de las pestañas,
   más suave, título oscuro y una línea gruesa del color de las pestañas; a la derecha, cuántos ajustes tiene en texto simple.
   Así el grupo no se confunde con los ajustes que lleva adentro. */
export function GrupoAjustes({ titulo, desc, children, contar = true }) {
  const n = contar ? Children.toArray(children).filter(h => h?.type === Ajuste).length : 0
  return (
    <section className="cfg-card ap-grupo">
      <div className="ap-grupo-cab">
        <div><p className="ap-grupo-tit">{titulo}</p>{desc && <p className="ap-grupo-desc">{desc}</p>}</div>
        {n > 0 && <span className="ap-grupo-n">{n} {n === 1 ? 'ajuste' : 'ajustes'}</span>}
      </div>
      <div className="ap-grupo-cuerpo">{children}</div>
    </section>
  )
}

export { default as Paginacion } from '../../components/layout/Paginacion'

/* LA TABLA DE TODA PANTALLA DE PRO (24 dic 2026, la usuaria: «todas las tablas deberían tener paginación y
   el mismo diseño»; el modelo es Feriados). De a 10 filas, con la cuenta y las páginas abajo. `children`
   recibe las filas de la página y dibuja la <table>. `clave` junta los filtros: cuando cambia, vuelve a la
   página 1. Si la página se queda sin filas (se aprobó la última), retrocede sola.
   La tarjeta que la encierra, con su barra de filtros adentro, es `section.at-q-card.ap-lista`. */
export function TablaPaginada({ lista, clave = '', nombre, nombreUno, vacio, children }) {
  const [e, setE] = useState({ clave, pagina: 1 })
  const pagina = Math.min(e.clave === clave ? e.pagina : 1, Math.max(1, Math.ceil(lista.length / 10)))
  const irA = p => setE({ clave, pagina: typeof p === 'function' ? p(pagina) : p })
  if (!lista.length && vacio) return vacio
  return (
    <>
      <div className="ap-tabla-pag">{children(lista.slice((pagina - 1) * 10, pagina * 10))}</div>
      <Paginacion page={pagina} setPage={irA} total={lista.length} perPage={10} nombre={nombre} nombreUno={nombreUno} />
    </>
  )
}

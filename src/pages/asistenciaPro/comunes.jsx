import { Search } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { Etiqueta } from '../../components/documentacion/comunes'
import { ESTADOS_PROCESO } from '../../data/asistenciaPro/util'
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

/* El buscador, siempre a la izquierda y con los filtros a su lado (como Expedientes). */
export function Buscador({ valor, onCambio, ph = 'Nombre o código…', ancho }) {
  return (
    <div className="pl-search-wrap xa-busca" style={ancho ? { minWidth: ancho } : undefined}>
      <Search size={13} className="pl-search-ico" />
      <input type="search" className="pl-search" placeholder={ph} value={valor} aria-label="Buscar colaborador" onChange={e => onCambio(e.target.value)} />
    </div>
  )
}

export function Filtro({ valor, opciones, onCambio, ph, ancho = 190, aria }) {
  return (
    <div className={`dc-filtro${valor ? ' on' : ''}`} style={{ width: ancho }}>
      <Desplegable valor={valor} opciones={opciones} onCambio={onCambio} placeholder={ph} ariaLabel={aria || ph} />
    </div>
  )
}

/* Las pestañas de una pantalla (el segmento de la casa). */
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
export function Ajuste({ titulo, desc, children }) {
  return (
    <div className="ap-ajuste">
      <div><p className="ap-ajuste-tit">{titulo}</p>{desc && <p className="ap-ajuste-desc">{desc}</p>}</div>
      <div className="ap-ajuste-ctl">{children}</div>
    </div>
  )
}

export { default as Paginacion } from '../../components/layout/Paginacion'

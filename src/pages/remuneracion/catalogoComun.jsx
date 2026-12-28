import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { num } from './bonosComunes'

/* LO QUE COMPARTEN EL CATÁLOGO DE BONOS Y EL DE DESCUENTOS (24/12/2026, elegido por la usuaria:
   «la misma tabla, con lo importante primero»).
     · Arriba, en recuadros: el monto del mes en verde y cuántas personas.
     · Los filtros, desplegables como en Asistencia Pro.
     · Lo que falta cargar o aceptar se dice en la fila del bono o descuento, y lleva a cargarlo. */

/* Recuadros como los del Inicio del módulo: solo el principal lleva color. `principal` y `otros`:
   [valor, texto]; el principal es un monto y lleva «Bs». */
export function CifrasCatalogo({ principal, otros }) {
  return (
    <div className="ct-cifras">
      <div className="final"><span>{principal[1]}</span><b><small>Bs</small> {principal[0]}</b></div>
      {otros.map(([v, t]) => <div key={t}><span>{t}</span><b>{v}</b></div>)}
    </div>
  )
}

export function BuscadorCatalogo({ valor, onCambio, ph }) {
  return (
    <div className="pl-search-wrap ct-busca">
      <Search size={13} className="pl-search-ico" />
      <input type="search" className="pl-search" placeholder={ph} aria-label={ph} value={valor} onChange={e => onCambio(e.target.value)} />
    </div>
  )
}

/* La fila entera abre el bono: este enlace va a su carga del mes y no la abre. */
export function FaltanMontos({ n, a, de }) {
  if (!n) return null
  return (
    <Link className="ct-faltan" to={a} title={`${num(de - n)} de ${num(de)} listos. Los demás faltan cargar o aceptar: hasta entonces van en 0.`}
      onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
      {n === 1 ? '1 monto pendiente' : `${num(n)} montos pendientes`}
    </Link>
  )
}

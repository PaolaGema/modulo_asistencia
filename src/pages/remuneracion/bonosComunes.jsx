import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import Avatar from '../../components/personas/Avatar'
import { indiceNodos, ubicacionDe } from '../../data/remuneracion/ubicacion'
import { ocupantesDe, nivelesDe } from '../../data/organigramaData'
import { TIPOS_CARGO_BONO, hayCriterios, normalizarBono, hastaDe, mesesEntre, sumarMeses, criteriosDe, tipoDeClave } from '../../data/remuneracion/bonosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'

/* LAS PIEZAS QUE COMPARTEN LAS PANTALLAS DE BONOS (20/10/2026): Catálogo de bonos, el bono abierto
   y la Carga mensual. Salen del HTML «Bonos · Ejemplo de mejora», versiones 1 a 10, aprobado por
   Israel. */

export const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
export const num = n => (n ?? 0).toLocaleString('es-ES', { useGrouping: 'always' })
export const mesCorto = per => (per ? nombreMes(per).replace(' de ', ' ').replace(/^(\w{3})\w*/, '$1') : '')
export const sinTildes = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/* Las personas activas con su lugar en Organización y el cuadro del organigrama que ocupan:
   con eso se asignan los bonos y se sabe quién es el jefe de cada una. */
export function usePersonasConUbicacion() {
  const { colaboradores, nodos, organigrama, nivelesEstructura } = useOnboardingData()
  // Los criterios de «Según Organización»: los niveles de la empresa, con su nombre y su orden.
  const criterios = useMemo(() => criteriosDe(nivelesEstructura), [nivelesEstructura])
  const porId = useMemo(() => indiceNodos(nodos), [nodos])
  const items = useMemo(() => colaboradores
    .filter(c => c.status === 'activo')
    .map(c => ({
      persona: c,
      ub: ubicacionDe(c, nodos, porId),
      puesto: (organigrama?.cargos || []).find(x => ocupantesDe(x).includes(c.id)) || null,
    })), [colaboradores, nodos, porId, organigrama])
  return { items, porId, nodos, organigrama, criterios }
}

/* LOS VALORES QUE PUEDE TOMAR CADA CRITERIO, con cuánta gente tiene cada uno. La unidad cuenta
   también a la gente de sus unidades de adentro. */
export function opcionesCriterio(key, { items, nodos, porId, organigrama }) {
  const contar = pred => items.filter(it => it.puesto?.tipo !== 'outsourcing' && pred(it)).length
  if (key === 'nivelMando') return nivelesDe(organigrama).map(n => ({ id: n.id, nombre: n.nombre, n: contar(it => it.puesto?.grado === n.id) }))
  if (key === 'tipoCargo') return TIPOS_CARGO_BONO.map(t => ({ id: t.id, nombre: t.nombre, n: contar(it => (it.puesto?.tipo || 'colaborador') === t.id) }))
  if (key === 'cargo') {
    const nombres = [...new Set(items.map(it => it.puesto?.nombre || it.persona.cargo).filter(Boolean))].sort()
    return nombres.map(c => ({ id: c, nombre: c, n: contar(it => (it.puesto?.nombre || it.persona.cargo) === c) }))
  }
  const tipo = tipoDeClave(key)
  const dentroDe = (unidadId, id) => { let n = porId.get(unidadId); for (let i = 0; n && i < 30; i++) { if (n.id === id) return true; n = porId.get(n.padreId) } return false }
  return (nodos || []).filter(n => n.tipo === tipo).map(n => ({
    id: n.id, nombre: n.nombre, padreId: n.padreId, palabra: n.palabra || n.etiqueta || '',
    n: contar(it => (key === 'unidad' ? dentroDe(it.ub?.unidad, n.id) : (it.ub?.tipos?.[tipo] ?? it.ub?.[key]) === n.id)),
  })).sort((a, b) => a.nombre.localeCompare(b.nombre))
}

/* El nombre de un valor de un criterio, para escribir la regla. */
export function nombreValor(key, id, ctx) {
  if (key === 'cargo') return id
  if (key === 'nivelMando') return nivelesDe(ctx.organigrama).find(n => n.id === id)?.nombre || id
  if (key === 'tipoCargo') return TIPOS_CARGO_BONO.find(t => t.id === id)?.nombre || id
  return ctx.porId.get(id)?.nombre || '(ya no existe en Organización)'
}

/* LA REGLA EN PALABRAS. Dentro de un criterio, «o»; entre criterios, «y».
   «Gerencia de Ventas (y sus unidades) y Oriente o Valles; más 5 con nombre, menos 3» */
export function textoRegla(bono, ctx, { corto = false } = {}) {
  const a = normalizarBono(bono).asignacion
  const lista = l => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} o ${l[l.length - 1]}`)
  const exc = []
  if (a.modo === 'excel') {
    const n = a.excel?.personas?.length || 0
    return n ? `${n} ${n === 1 ? 'persona' : 'personas'} de una lista de Excel${a.excel.archivo && !corto ? ` (${a.excel.archivo})` : ''}` : 'Nadie todavía: falta subir el Excel'
  }
  if (a.modo !== 'nombre' && a.personas.length) exc.push(`más ${a.personas.length} con nombre`)
  if (a.excluidas.length) exc.push(`menos ${a.excluidas.length}`)
  const cola = exc.length ? `; ${exc.join(', ')}` : ''
  if (a.modo === 'todos') return `Toda la empresa${cola}`
  if (a.modo === 'nombre') {
    const nombres = a.personas.map(id => ctx.items.find(it => it.persona.id === id)?.persona.name || `#${id}`)
    return nombres.length ? (corto && nombres.length > 3 ? `${nombres.length} personas con nombre` : lista(nombres)) : 'Nadie todavía'
  }
  if (!hayCriterios(a)) return a.personas.length ? `Solo ${a.personas.length} con nombre${a.excluidas.length ? `, menos ${a.excluidas.length}` : ''}` : 'Sin regla todavía'
  const crits = ctx.criterios || []
  const partes = Object.keys(a.criterios).filter(k => a.criterios[k].length).map(k => {
    const c = crits.find(x => x.key === k) || { key: k, label: k, eje: 'fisica' }
    const vals = a.criterios[k].map(id => nombreValor(k, id, ctx))
    if (c.anidable || k === 'unidad') return `${lista(vals)} (y lo de adentro)`
    if (c.eje === 'fisica') return lista(vals)
    return `${c.label}: ${lista(vals)}`
  })
  return partes.join(' y ') + cola
}

/* LA VIGENCIA EN PALABRAS: «Desde oct 2026», «oct 2026 – mar 2027», «Solo nov 2026». */
export const mayuscula = t => t.charAt(0).toUpperCase() + t.slice(1)
export function textoVigencia(v, { largo = false } = {}) {
  const m = largo ? nombreMes : mesCorto
  if (!v?.desde) return '—'
  if (v.tipo === 'unaVez') return `Solo ${m(v.desde)}`
  const hasta = hastaDe(v)
  if (hasta) {
    const n = mesesEntre(v.desde, hasta)
    return `${m(v.desde)} – ${m(hasta)}${largo ? ` · ${n} ${n === 1 ? 'mes' : 'meses'}` : ''}`
  }
  return `Desde ${m(v.desde)}${largo ? ' · indefinido' : ''}`
}

/* Cuánto avanzó un bono con fin: mes 2 de 6. */
export function avanceVigencia(v, per) {
  const hasta = hastaDe(v)
  if (v?.tipo !== 'rango' || !hasta || per < v.desde) return null
  const total = mesesEntre(v.desde, hasta)
  const va = Math.min(total, mesesEntre(v.desde, per))
  return { va, total }
}

/* EL PISO DE FECHAS: un bono no puede empezar en un mes cuya planilla ya está aprobada. */
export function pisoDeMeses(periodos, ref) {
  const aprobados = Object.entries(periodos || {}).filter(([, i]) => i.estado === 'aprobada').map(([k]) => k).sort()
  return { piso: aprobados.length ? sumarMeses(aprobados[aprobados.length - 1], 1) : ref, ultimoAprobado: aprobados[aprobados.length - 1] || null }
}

export function Persona({ persona, sub }) {
  return (
    <div className="bc-persona">
      <Avatar persona={persona} size={26} clase="as-avatar" />
      <div style={{ minWidth: 0 }}>
        <div className="as-name">{persona.name}</div>
        <div className="as-ruta">{sub ?? persona.cargo}</div>
      </div>
    </div>
  )
}

export function Barrita({ pct, tono = 'ok', ancho }) {
  return <span className={`bc-barrita ${tono}`} style={ancho ? { width: ancho } : undefined}><i style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} /></span>
}

export function Paginacion({ pagina, paginas, onPagina }) {
  if (paginas <= 1) return null
  const ver = [...new Set([1, pagina - 1, pagina, pagina + 1, paginas])].filter(n => n >= 1 && n <= paginas).sort((a, b) => a - b)
  return (
    <div className="bc-pag">
      <button type="button" disabled={pagina <= 1} onClick={() => onPagina(pagina - 1)} aria-label="Página anterior"><ChevronLeft size={14} /></button>
      {ver.map((n, i) => (
        <span key={n} style={{ display: 'contents' }}>
          {i > 0 && n - ver[i - 1] > 1 && <span className="bc-pag-sep">…</span>}
          {n === pagina ? <b>{n}</b> : <button type="button" onClick={() => onPagina(n)}>{n}</button>}
        </span>
      ))}
      <button type="button" disabled={pagina >= paginas} onClick={() => onPagina(pagina + 1)} aria-label="Página siguiente"><ChevronRight size={14} /></button>
    </div>
  )
}

/* La descripción de un bono en un globo: el ícono ⓘ al lado del nombre (v5 del HTML). */
export function InfoBono({ titulo, texto }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    const esc = e => e.key === 'Escape' && setAbierto(false)
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc) }
  }, [abierto])
  if (!texto) return null
  return (
    <span className="bc-info-wrap" ref={ref} onClick={e => e.stopPropagation()}>
      <button type="button" className="bc-info" aria-label={`Descripción de ${titulo}`} aria-expanded={abierto} onClick={() => setAbierto(v => !v)}><Info size={14} /></button>
      {abierto && <span className="bc-popo" role="dialog"><b>{titulo}</b><span>{texto}</span></span>}
    </span>
  )
}

/* El control segmentado de Souly para elegir una opción entre pocas. */
export function Segmentado({ opciones, valor, onCambio, className = '' }) {
  return (
    <div className={`bc-seg ${className}`} role="radiogroup">
      {opciones.map(o => (
        <button key={o.id} type="button" role="radio" aria-checked={valor === o.id} className={valor === o.id ? 'on' : ''} onClick={() => onCambio(o.id)}>{o.label}</button>
      ))}
    </div>
  )
}

/* Paginar una lista en memoria. Vuelve a la primera página si cambia lo que se busca. */
export function usePaginado(lista, porPagina, clave) {
  const [estado, setEstado] = useState({ clave, pagina: 1 })
  const pagina = estado.clave === clave ? estado.pagina : 1
  const setPagina = n => setEstado({ clave, pagina: n })
  const paginas = Math.max(1, Math.ceil(lista.length / porPagina))
  const p = Math.min(pagina, paginas)
  return { pagina: p, paginas, setPagina, visibles: lista.slice((p - 1) * porPagina, p * porPagina), desde: lista.length ? (p - 1) * porPagina + 1 : 0, hasta: Math.min(p * porPagina, lista.length) }
}

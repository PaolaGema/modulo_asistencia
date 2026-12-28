/* ── QUIÉN ASUME LAS HORAS EXTRA (28 dic 2026) ─────────────────────────────────────────────────
   Como «Cliente que asume» y «Horas que asume» de SALAR, con porcentaje además de horas y con uno o
   varios clientes. La solicitud guarda `asume: { partes: [{ clienteId, cliente, pct }] }`; sin
   `asume`, las asume la empresa, y lo que falta para el 100 % también es de ella. El reparto solo dice a
   quién se le cobran: al colaborador se le pagan todas igual, y por eso no entra en el motor ni en el
   resumen para la planilla. */
import { fmtHHMM } from './motor.js'

export const CLIENTES_DEMO = [
  { id: 'cli-1', nombre: 'Supermercados Andinos', pct: 100 },
  { id: 'cli-2', nombre: 'Clínica Los Álamos', pct: 60 },
  { id: 'cli-3', nombre: 'Constructora Norte', pct: 50 },
]

/* Las partes de un reparto (las primeras guardaban un solo cliente, sin la lista). */
export const partesDe = asume => (!asume ? [] : asume.partes || [asume])

/* Los minutos de cada parte. Se redondea lo acumulado, así las partes y la empresa siempre suman el total. */
export function repartir(minutos, asume) {
  let pct = 0, antes = 0
  const partes = partesDe(asume).map(x => {
    pct = Math.min(100, pct + (+x.pct || 0))
    const hasta = Math.round(minutos * pct / 100), suyo = hasta - antes
    antes = hasta
    return suyo
  })
  return { partes, clientes: antes, empresa: minutos - antes }
}

export const fmtPct = p => `${String(p).replace('.', ',')} %`

/* El nombre de hoy del cliente; si ya no está en la lista, el que tenía al registrarse. */
export const nombreCliente = (parte, lista) => lista.find(c => c.id === parte.clienteId)?.nombre || parte.cliente

export function textoAsume(asume, minutos, lista) {
  const partes = partesDe(asume)
  if (!partes.length) return 'La empresa'
  if (partes.length === 1 && partes[0].pct >= 100) return `${nombreCliente(partes[0], lista)}: todas`
  const r = repartir(minutos, asume)
  return [...partes.map((x, i) => `${nombreCliente(x, lista)}: ${fmtHHMM(r.partes[i])} h (${fmtPct(x.pct)})`), r.empresa > 0 && `la empresa: ${fmtHHMM(r.empresa)} h`].filter(Boolean).join(' · ')
}
/* Lo mismo en corto, para la lista de solicitudes. */
export const resumenAsume = (asume, lista) => partesDe(asume).map(x => `${nombreCliente(x, lista)}${x.pct < 100 ? ` · ${fmtPct(x.pct)}` : ''}`).join(', ')

/* Lo que impide guardar la lista de clientes, o null. */
export function errorClientes(lista) {
  const nombres = lista.map(c => c.nombre.trim().toLowerCase())
  if (nombres.some(n => !n)) return 'Hay un cliente sin nombre.'
  if (new Set(nombres).size < nombres.length) return 'Hay dos clientes con el mismo nombre.'
  if (lista.some(c => !(+c.pct > 0 && +c.pct <= 100))) return 'La parte de cada cliente va de 1 a 100 %.'
  return null
}

/* Las horas extra que asumen los clientes: una línea por cliente y solicitud aprobada, sobre las horas que de
   verdad se pagan (lo aprobado que cubren las marcaciones, con los ajustes de RR.HH.).
   minutos = cliente + otros (los demás clientes de esas horas) + empresa. `resultados` = resultadoDe(). */
export function horasDeClientes(resultados, solicitudes, desde, hasta) {
  return resultados.flatMap(x => solicitudes
    .filter(s => s.tipo === 'he' && s.estado === 'aprobado' && s.asume && s.colabId === x.persona.id && s.desde >= desde && s.desde <= hasta)
    .flatMap(s => {
      const minutos = x.filas.filter(f => f.fecha === s.desde && !f.sinJornada).reduce((t, f) => t + (f.efe.heApr || 0), 0)
      const r = repartir(minutos, s.asume)
      return partesDe(s.asume).map((parte, i) => ({ id: `${s.id}:${i}`, solicitud: s.id, p: x.persona, fecha: s.desde, obs: s.obs, parte, minutos, cliente: r.partes[i], otros: r.clientes - r.partes[i], empresa: r.empresa }))
    })).filter(f => f.minutos > 0)
}
/* El total de varias líneas: las horas que comparten dos clientes se cuentan una sola vez. */
export function totalDeClientes(lineas) {
  const vistas = new Set(), t = { minutos: 0, cliente: 0, empresa: 0 }
  lineas.forEach(f => {
    t.cliente += f.cliente
    if (vistas.has(f.solicitud)) return
    vistas.add(f.solicitud); t.minutos += f.minutos; t.empresa += f.empresa
  })
  return { ...t, otros: t.minutos - t.cliente - t.empresa }
}

/* La pregunta «¿Quién asume estas horas?» mientras se llena: { modo, partes: [{ clienteId, pct }] }. */
export const ASUME_EMPRESA = { modo: 'empresa', partes: [{ clienteId: '', pct: 50 }] }
export const sumaPct = partes => Math.round(partes.reduce((t, x) => t + (+x.pct || 0), 0) * 100) / 100
export const asumeListo = v => v.modo === 'empresa' || (v.modo === 'cliente' ? !!v.partes[0].clienteId : v.partes.every(x => x.clienteId && x.pct > 0) && sumaPct(v.partes) <= 100)
export const asumeDe = (v, lista) => (v.modo === 'empresa' ? null : { partes: (v.modo === 'cliente' ? [{ ...v.partes[0], pct: 100 }] : v.partes).map(x => ({ clienteId: x.clienteId, cliente: nombreCliente(x, lista), pct: +x.pct })) })
export const asumeAForma = asume => { const partes = partesDe(asume).map(x => ({ ...x })); return !partes.length ? ASUME_EMPRESA : { modo: partes.length === 1 && partes[0].pct >= 100 ? 'cliente' : 'compartido', partes } }

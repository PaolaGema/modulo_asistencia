import { fechaCorta } from './textos'

/* ── MARCAR EN MÁS DE UNA SUCURSAL (31 dic 2026) ────────────────────────────────────────────────
   Cada colaborador marca en la sucursal de su ficha. Aquí van solo las excepciones: { [colabId]: { todas, sucursales: [id],
   desde, hasta } }. `todas` incluye las que se abran después; `desde` y `hasta` vacíos = siempre. Una sola por persona. */
export const terminada = (x, hoy) => !!x.hasta && x.hasta < hoy
export const vale = (x, hoy) => !!x && (!x.desde || x.desde <= hoy) && !terminada(x, hoy)

/* Los ids de las sucursales donde puede marcar ese día: la suya primero. */
export const dondeMarca = (persona, extra, sucursales, dia) => {
  const otras = !vale(extra, dia) ? [] : extra.todas ? sucursales.map(s => s.id) : extra.sucursales
  return [persona.sucursalId, ...otras.filter(id => id !== persona.sucursalId && sucursales.some(s => s.id === id))]
}

export const textoCuando = x => !x.desde && !x.hasta ? 'Siempre' : x.desde === x.hasta ? `Solo el ${fechaCorta(x.desde)}` : `Del ${fechaCorta(x.desde)} al ${fechaCorta(x.hasta)}`

/* La demo trae dos: quien dirige la empresa marca en todas, y una jefatura en otra sucursal de su regional. */
export function extrasDemo(personas, sucursales) {
  const gg = personas.find(p => /^Gerente General/i.test(p.cargo || ''))
  const otra = p => sucursales.find(s => s.regionalId === p.regionalId && s.id !== p.sucursalId)
  const go = personas.find(p => p !== gg && /^Gerente de Operaciones/i.test(p.cargo || '') && otra(p))
  return { ...(gg ? { [gg.id]: { todas: true, sucursales: [], desde: null, hasta: null } } : {}), ...(go ? { [go.id]: { todas: false, sucursales: [otra(go).id], desde: null, hasta: null } } : {}) }
}

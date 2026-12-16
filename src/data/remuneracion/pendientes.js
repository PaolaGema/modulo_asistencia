/* LOS PENDIENTES DE DESCUENTOS (11/11/2026, HTML «Descuentos · Los pendientes y cómo verlos»:
   P1 = A, P2 = solo lo que deja algo sin descontar).

   Israel encontró en la planilla «Sin autorización de un descuento · Andrés Montenegro» y no sabía
   de dónde salía ni dónde se arreglaba: el aviso estaba en cuatro lugares que no se conectaban.
   Ahora cada pendiente tiene SU pantalla, y el menú cuenta cuántos hay en cada una.

   «POR RESOLVER» ES SOLO LO QUE HACE QUE ALGO NO SE DESCUENTE O SALGA EN 0 este mes (P2):
     autorizacion  un descuento que pide autorización firmada y a esa persona le falta
                   → Catálogo de descuentos, con «Adjuntar» ahí mismo
     monto         un descuento variable con montos sin cargar o sin aceptar
                   → Carga mensual, a la carga de ese descuento
     prestamo      un préstamo por aprobar → Préstamos
     anticipo      un anticipo puntual esperando aprobación → Anticipos › Puntuales
     quincena      la quincena del mes no marcada como pagada → Anticipos › Quincena
   «Pasa el tope» NO cuenta: se descontó lo que se pudo y el resto pasa solo al mes siguiente; es
   un aviso de la planilla.

   SALE DE LO MISMO QUE LA PLANILLA: el mes de referencia calculado con los datos de hoy
   (`useMesCalculado`), así lo que cuenta el menú es lo que la planilla va a observar.
   El contador cuenta pendientes, no personas: una autorización por persona y descuento, un
   descuento variable con N montos es uno. */
const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const fechaTxt = iso => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10).split('-').reverse().join('/') : '')
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const nombreMes = per => `${MESES[Number(per.slice(5, 7)) - 1]} de ${per.slice(0, 4)}`

export const PANTALLAS_PENDIENTES = {
  catalogo: '/remuneracion/descuentos/catalogo',
  carga: '/remuneracion/descuentos/carga',
  prestamos: '/remuneracion/descuentos/prestamos',
  anticipos: '/remuneracion/descuentos/anticipos',
}
const ORDEN = { autorizacion: 0, monto: 1, prestamo: 2, anticipo: 3, quincena: 4 }

export function pendientesDescuentos({ per, mes, estadoMes = null, descuentos = [], prestamos = [], puntuales = [], quincenaPagos = {}, personas = [] }) {
  const items = []
  const persona = id => personas.find(p => p.id === id) || { id, name: `Persona ${id}` }
  const desc = id => descuentos.find(d => d.id === id) || null
  const montos = new Map()
  for (const r of mes?.filas || []) {
    for (const x of r.descEmpresa || []) {
      if (x.origen !== 'catalogo' || !x.pendienteCarga) continue
      const d = desc(x.id)
      if (!d || d.estado !== 'activo') continue
      if (x.pendienteCarga === 'sinRespaldo') {
        items.push({ id: `aut|${d.id}|${r.persona.id}`, tipo: 'autorizacion', pantalla: 'catalogo', descuentoId: d.id, descuento: d.nombre, monto: Number(d.monto) || 0, personaId: r.persona.id, persona: r.persona,
          titulo: r.persona.name, texto: `no tiene la autorización firmada del «${d.nombre}»`, detalle: `No se le descuentan Bs ${bs(Number(d.monto) || 0)} hasta adjuntarla` })
      } else {
        const v = montos.get(d.id) || { d, n: 0 }
        v.n++
        montos.set(d.id, v)
      }
    }
  }
  for (const { d, n } of montos.values()) {
    items.push({ id: `monto|${d.id}`, tipo: 'monto', pantalla: 'carga', descuentoId: d.id, titulo: d.nombre,
      texto: n === 1 ? 'tiene 1 monto sin cargar o sin aceptar' : `tiene ${n} montos sin cargar o sin aceptar`, detalle: 'Van en 0 en la planilla hasta que se carguen y se acepten', n })
  }
  for (const pr of prestamos || []) {
    if (pr.estado !== 'porAprobar') continue
    const p = persona(pr.personaId)
    items.push({ id: `prest|${pr.id}`, tipo: 'prestamo', pantalla: 'prestamos', prestamoId: pr.id, personaId: p.id, persona: p, titulo: p.name,
      texto: `tiene un préstamo de Bs ${bs(Number(pr.capital ?? pr.monto) || 0)} por aprobar`, detalle: 'No se descuenta hasta que se apruebe' })
  }
  for (const x of puntuales || []) {
    if (x.estado !== 'pendiente') continue
    const p = persona(x.personaId)
    items.push({ id: `ant|${x.id}`, tipo: 'anticipo', pantalla: 'anticipos', anticipoId: x.id, personaId: p.id, persona: p, titulo: p.name,
      texto: `pidió un anticipo de Bs ${bs(Number(x.pedido) || 0)}${x.fecha ? ` el ${fechaTxt(x.fecha)}` : ''}`, detalle: 'No se descuenta hasta que se apruebe' })
  }
  const quinPrevista = Number(mes?.suma?.quinPrevista) || 0
  if (per && estadoMes !== 'aprobada' && !quincenaPagos?.[per] && quinPrevista > 0) {
    const n = (mes?.filas || []).filter(r => (r.quinPrevista || 0) > 0).length
    items.push({ id: `quin|${per}`, tipo: 'quincena', pantalla: 'anticipos', titulo: `La quincena de ${nombreMes(per)}`, texto: 'no está marcada como pagada',
      detalle: `La planilla no la resta. Según las fichas, serían Bs ${bs(quinPrevista)} a ${n === 1 ? 'una persona' : `${n} personas`}` })
  }
  items.sort((a, b) => ORDEN[a.tipo] - ORDEN[b.tipo] || String(a.titulo).localeCompare(String(b.titulo)))
  const porPantalla = Object.fromEntries(Object.keys(PANTALLAS_PENDIENTES).map(k => [k, items.filter(x => x.pantalla === k)]))
  const porPath = Object.fromEntries(Object.entries(PANTALLAS_PENDIENTES).map(([k, path]) => [path, porPantalla[k].length]))
  return { per, items, porPantalla, porPath, total: items.length }
}

/* CÓMO SE GUARDAN LAS PLANILLAS EN EL NAVEGADOR (24/12/2026).

   Una planilla aprobada congela cada fila entera, y casi todo se repite de un mes a otro: la ficha, la
   ubicación, la sucursal, el desglose de la Gestora de quien gana lo mismo. Con doce meses de 80 personas
   eran 3,5 millones de caracteres de los 5 que da el navegador. Aquí cada pieza repetida se guarda UNA
   vez, en `piezas`, y la fila apunta a ella.

   NO SE PIERDE NI CAMBIA NADA: `abrirPeriodos` devuelve lo mismo que entró a `cerrarPeriodos`. Las
   pantallas ven siempre la planilla completa (`usePeriodos`), y lo guardado antes se lee tal cual. */
export const PIEZAS = '_piezas'
const MARCA = '$p'
const MINIMO = 40 // más corto que esto, apuntar ocupa casi lo mismo

export function cerrarPeriodos(periodos) {
  const piezas = []
  const lugar = new Map()
  const out = {}
  for (const [per, info] of Object.entries(periodos || {})) {
    if (per === PIEZAS) continue
    if (!info?.congelada?.filas) { out[per] = info; continue }
    const filas = info.congelada.filas.map(fila => {
      const f = {}
      for (const [k, v] of Object.entries(fila)) {
        const texto = v && typeof v === 'object' ? JSON.stringify(v) : ''
        if (texto.length < MINIMO) { f[k] = v; continue }
        if (!lugar.has(texto)) { lugar.set(texto, piezas.length); piezas.push(v) }
        f[k] = { [MARCA]: lugar.get(texto) }
      }
      return f
    })
    out[per] = { ...info, congelada: { ...info.congelada, filas } }
  }
  return piezas.length ? { ...out, [PIEZAS]: piezas } : out
}

export function abrirPeriodos(guardado) {
  const piezas = guardado?.[PIEZAS]
  if (!piezas) return guardado || {}
  const out = {}
  for (const [per, info] of Object.entries(guardado)) {
    if (per === PIEZAS) continue
    if (!info?.congelada?.filas) { out[per] = info; continue }
    out[per] = { ...info, congelada: { ...info.congelada, filas: info.congelada.filas.map(fila => {
      const f = {}
      for (const [k, v] of Object.entries(fila)) f[k] = v && typeof v === 'object' && MARCA in v ? piezas[v[MARCA]] : v
      return f
    }) } }
  }
  return out
}

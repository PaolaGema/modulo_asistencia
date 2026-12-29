/* ── ASISTENCIA PRO · EL DÍA COMO SE MARCA ─────────────────────────────────────────────────────
   Quien trabaja mañana y tarde marca cuatro veces: entra, sale al descanso, vuelve y sale. El cálculo mira cada tramo por su
   lado; los reportes juntan los dos en UNA fila por día. */

/* `filas`: las jornadas de una persona (sin los días libres). Una por fecha, con sus cuatro marcas; `doble` si tiene dos tramos. */
export function porDia(filas) {
  const dias = new Map()
  for (const f of filas) dias.set(f.fecha, [...(dias.get(f.fecha) || []), f])
  return [...dias].map(([fecha, fs]) => {
    const js = [...fs].sort((a, b) => a.n - b.n), a = js[0], z = js.at(-1), doble = js.length > 1
    const suma = k => js.reduce((t, f) => t + (f.cal[k] || 0), 0)
    return {
      fecha, tramos: js, doble,
      ent: marca(a, 'ent'), saleDesc: doble ? marca(a, 'sal') : null, vuelve: doble ? marca(z, 'ent') : null, sal: marca(z, 'sal'),
      atraso: suma('atraso'), abandono: suma('abandono'), falta: suma('falta'),
    }
  })
}
/* Una marca: su hora (`ts`), o si faltó. En un feriado o con permiso no se esperaba ninguna. */
const marca = (f, k) => ({ ts: f[k], falto: f[k] == null && !f.justificada && !(f.feriado && f.ent == null && f.sal == null) })

/* Cómo se llama la marca que falta, dicho como la vive el colaborador. `tramos`: cuántos tiene ese día. */
export function nombreMarca(n, lado, tramos) {
  if (tramos < 2) return lado === 'ent' ? 'Entrada' : 'Salida'
  if (n === 1) return lado === 'ent' ? 'Entrada' : 'Salida al descanso'
  return lado === 'ent' ? 'Vuelta del descanso' : 'Salida'
}

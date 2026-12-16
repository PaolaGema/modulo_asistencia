/* LOS 12 CASOS DE OCTUBRE DE 2026 CONTRA EL MOTOR (17/11/2026). Es la prueba de aceptación de la
   entrega 1 a TI: su motor tiene que dar lo mismo, al centavo, que `esperado` en
   entrega-1-TI/casos-de-prueba/12-casos-octubre-2026.json. Correr con:
   node herramientas/probar-12-casos.mjs */
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const pl = await server.ssrLoadModule('/src/data/remuneracion/planilla.js')
const de = await server.ssrLoadModule('/src/data/remuneracion/descuentosEmpresa.js')
const D = JSON.parse(readFileSync(`${ROOT}/entrega-1-TI/casos-de-prueba/12-casos-octubre-2026.json`, 'utf8'))

const c1 = D.casos[0].esperado
const p = {
  ...D.parametros, baseAnio: 360,
  componentesGestora: c1.partesGestora.map(x => ({ nombre: x.nombre, pct: x.pct, conTope: x.conTope })),
  componentesPatronal: c1.partesPatronal.map(x => ({ nombre: x.nombre, pct: x.pct, conTope: false })),
  configDesc: de.CONFIG_INICIAL,
}
let ok = 0, mal = 0
const fallas = []
for (const c of D.casos) {
  const e = c.entrada
  const ficha = { '3.65': String(e.haber_basico), '3.25': e.fecha_ingreso, '3.73': e.sujeto_bono_antiguedad ? 'si' : 'no', '3.43': e.aporta_gestora ? 'si' : 'no', '3.47': 'D · Dependiente' }
  if (e.anticipo_quincena_pct) Object.assign(ficha, { '3.69a': 'si', '3.69b': 'Porcentaje del haber básico', '3.69c': String(e.anticipo_quincena_pct * 100) })
  const persona = { id: c.n, name: c.nombre, ficha }
  // La quincena se resta solo si está marcada como pagada (03/11/2026): se marca pagada la del caso.
  const anticipo = Math.round(e.haber_basico * e.anticipo_quincena_pct * 100) / 100
  const desc = anticipo ? { ctx: {}, quincenaPago: { fecha: '2026-10-15', montos: { [c.n]: anticipo } } } : null
  const f = pl.calcularFila(persona, null, p, [], desc, null)
  const got = { ...f, anticipoMonto: f.anticipo, partesGestora: f.partesGestora.map(x => x.monto), partesPatronal: f.partesPatronal.map(x => x.monto) }
  for (const [k, v] of Object.entries(c.esperado)) {
    const esp = Array.isArray(v) ? v.map(x => x.monto) : v
    const g = got[k]
    if (JSON.stringify(g) === JSON.stringify(esp)) ok++
    else { mal++; fallas.push(`Caso ${c.n} (${c.nombre}) · ${k}: da ${JSON.stringify(g)}, esperaba ${JSON.stringify(esp)}`) }
  }
}
console.log(`${ok} bien, ${mal} mal`)
fallas.forEach(x => console.log('  ✗ ' + x))
await server.close()
process.exit(mal ? 1 : 0)

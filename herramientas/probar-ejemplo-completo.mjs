/* PRUEBAS DE «CARGAR DATOS DE EJEMPLO» EN PLANILLAS Y SALARIOS (24/12/2026): que en cualquier fecha del
   año salgan doce meses cerrados y uno abierto, sin personas sin calcular, y que guardar las planillas
   sin repetir piezas (`guardarPeriodos.js`) devuelva exactamente lo mismo.
   Se corre desde la raíz: node herramientas/probar-ejemplo-completo.mjs */
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const L = p => server.ssrLoadModule(`/src/${p}`)
const { colaboradoresData } = await L('pages/personas/colaboradoresData')
const { organigramaDeCasos } = await L('data/remuneracion/casosOrganigrama')
const { estructuraEjemplo } = await L('data/estructuraData')
const { sucursales, empresa } = await L('data/organigramaData')
const { remuneracionDeEjemplo } = await L('data/remuneracion/ejemploCompleto')
const { abrirPeriodos, cerrarPeriodos } = await L('data/remuneracion/guardarPeriodos')
let ok = 0, mal = 0
const es = (n, x, detalle = '') => { if (x) ok++; else { mal++; console.log('MAL', n, detalle) } }
const org = organigramaDeCasos({ conservar: true })
const nodos = estructuraEjemplo(sucursales, org.unidades, org.cargos)
for (const hoy of ['2026-12-24', '2026-12-02', '2027-01-05', '2027-03-31', '2027-05-20', '2027-08-09']) {
  const e = remuneracionDeEjemplo({ hoy, colaboradores: colaboradoresData, nodos, organigrama: org, empresa })
  const K = e.llaves
  const per = abrirPeriodos(K.remuneracion_periodos)
  const meses = Object.keys(per).sort()
  es(`${hoy}: trece meses`, meses.length === 13 && meses[12] === hoy.slice(0, 7), meses.join())
  es(`${hoy}: doce aprobados y uno en borrador`, meses.every((m, i) => per[m].estado === (i < 12 ? 'aprobada' : 'borrador')))
  const filas = meses.slice(0, 12).flatMap(m => per[m].congelada.filas.map(r => ({ m, r })))
  es(`${hoy}: nadie sin calcular`, filas.every(x => !x.r.sinCalculo))
  es(`${hoy}: ningún líquido negativo ni vacío`, filas.every(x => Number.isFinite(x.r.liquido) && x.r.liquido >= 0), filas.filter(x => !(x.r.liquido >= 0)).slice(0, 3).map(x => `${x.m} ${x.r.persona.name}`).join())
  es(`${hoy}: boletas de cada mes cerrado`, meses.slice(0, 12).every(m => K.remuneracion_boletas[m]?.meta.publicada))
  es(`${hoy}: hay aguinaldo y no falta ningún dato`, Object.values(K.remuneracion_aguinaldos).some(a => a.congelada.filas.length && a.congelada.filas.every(r => !r.falta)))
  es(`${hoy}: nada aprobado después de hoy`, meses.slice(0, 12).every(m => per[m].aprobada.slice(0, 10) <= hoy))
  es(`${hoy}: abrir y cerrar devuelve lo mismo`, JSON.stringify(abrirPeriodos(cerrarPeriodos(per))) === JSON.stringify(per))
  const total = Object.values(K).reduce((a, v) => a + JSON.stringify(v).length, JSON.stringify(e.colaboradores).length)
  es(`${hoy}: entra en el navegador con lugar para seguir (da 5,2 millones; el resto de la demo ocupa 0,6)`, total < 3700000, total)
  if (hoy === '2026-12-24') es('prima y retroactivo del año', K.remuneracion_primas['2025'] && K.remuneracion_retroactivos['2026'])
}
es('lo guardado antes se lee tal cual', JSON.stringify(abrirPeriodos({ '2026-10': { estado: 'borrador' } })) === '{"2026-10":{"estado":"borrador"}}')
console.log(`${ok} bien, ${mal} mal`)
await server.close()
process.exit(mal ? 1 : 0)

/* PRUEBAS DEL REGISTRO ÚNICO DE VACACIONES (24/12/2026): lo que pide y aprueba Asistencia Pro baja el
   mismo saldo que paga el finiquito. Se corre desde la raíz: node herramientas/probar-registro-vacaciones.mjs */
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, cacheDir: join(tmpdir(), 'souly-prueba-vacaciones'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const R = await server.ssrLoadModule('/src/data/asistenciaPro/registroVacaciones.js')
const V = await server.ssrLoadModule('/src/data/remuneracion/vacaciones.js')
const K = await server.ssrLoadModule('/src/data/asistenciaPro/kardexVacaciones.js')
let ok = 0, mal = 0
const eq = (n, g, e) => { const G = JSON.stringify(g), E = JSON.stringify(e); if (G === E) ok++; else { mal++; console.log('MAL', n, '\n  obtuvo', G, '\n  esperaba', E) } }
const HOY = '2026-12-24', cfg = V.normalizarConfigVacaciones(null)
const p = { id: 5, name: 'X <b>', ingreso: '2020-01-01', ficha: { '3.25': '2020-01-01' } }
const sol = (id, estado, dias, extra = {}) => ({ id, tipo: 'vacacion', colabId: 5, desde: '2026-10-05', hasta: '2026-10-09', medioDia: false, dias, obs: 'Viaje', estado, creada: '2026-10-01T09:00:00', solicitante: 'X', historial: [{ texto: 'Pidió', por: 'X', cuando: '2026-10-01T09:00:00' }], ...extra })
const saldo = l => R.saldoDe(p, l, HOY, cfg)
// 1. Ir y volver no pierde nada
const s0 = sol('a', 'pendiente', 5, { vence: '2026-11-01', aprobJefe: { cuando: 'x' }, desdeApp: true })
const v0 = R.aSolicitud(R.aMovimiento(s0))
for (const c of ['id', 'colabId', 'desde', 'hasta', 'medioDia', 'dias', 'obs', 'estado', 'creada', 'solicitante', 'historial', 'vence', 'aprobJefe', 'desdeApp']) eq(`ida y vuelta: ${c}`, v0[c], s0[c])
for (const e of ['pendiente', 'aprobado', 'rechazado', 'anulado', 'programada']) eq(`estado ${e}`, R.aSolicitud(R.aMovimiento(sol('b', e, 1))).estado, e)
eq('una confirmada sigue confirmada', R.aMovimiento({ ...sol('c', 'aprobado', 1) }, { ...R.aMovimiento(sol('c', 'aprobado', 1)), estado: 'confirmada' }).estado, 'confirmada')
// 2. Solo lo aprobado baja el saldo
const base = saldo([]).saldo
for (const [e, baja] of [['pendiente', 0], ['programada', 0], ['rechazado', 0], ['anulado', 0], ['aprobado', 5]]) eq(`${e} baja ${baja}`, V.r5(base - saldo([R.aMovimiento(sol('d', e, 5))]).saldo), baja)
eq('lo pendiente se reserva', V.r5(saldo([]).libres - saldo([R.aMovimiento(sol('d', 'pendiente', 5))]).libres), 5)
// 3. El mismo saldo que Remuneración y que el finiquito
const libro = [R.aMovimiento(sol('e', 'aprobado', 5)), { id: 'i', personaId: 5, tipo: 'inicial', desde: '2026-01-01', dias: 20 }]
eq('igual que el kárdex de Remuneración', saldo(libro).saldo, V.kardex(p, libro, HOY, cfg, { conProgramadas: true }).saldo)
eq('igual que el finiquito', saldo(libro).saldo, V.vacacionAlRetiro(p, libro, HOY, cfg).dias)
// 4. Pasar al registro: una vez, con papeleta propia; los ejemplos esperan al directorio
const lista = [sol('s-demo-1', 'aprobado', 5), sol('mia', 'pendiente', 2), { ...sol('z', 'aprobado', 1), tipo: 'permiso' }]
const l1 = R.sembrarEnRegistro([], lista, { hayDirectorio: true })
eq('entran solo vacaciones', l1.map(m => m.id), ['s-demo-1', 'mia'])
eq('papeletas distintas', l1.map(m => m.pap), ['2026-0001', '2026-0002'])
eq('repetir no duplica', R.sembrarEnRegistro(l1, lista, { hayDirectorio: true }) === l1, true)
eq('sin directorio, solo las propias', R.sembrarEnRegistro([], lista, { hayDirectorio: false, propias: [lista[1]] }).map(m => m.id), ['mia'])
// 5. Antes del año no se puede usar, aunque se vea lo ganado
const nuevo = { id: 6, ingreso: '2026-06-24' }
const sn = R.saldoDe(nuevo, [], HOY, cfg); eq('antes del año: libres 0', [sn.libres, sn.puedeUsar, sn.saldo], [0, false, 7.5])
// 6. El kárdex: las filas suman el saldo, en las dos vistas
for (const ver of ['duo', 'ent']) {
  const F = K.filasKardex(saldo(libro).k, ver), num = t => Number(t.replace(/\./g, '').replace(',', '.'))
  eq(`filas = total (${ver})`, V.r5(F.filas.reduce((a, f) => a + num(f.dispTxt), 0) + F.sobra + F.ajustes), num(F.total.disp))
}
eq('el papel escapa el HTML', K.htmlKardex(p, saldo(libro), { ver: 'duo', hoy: HOY, empresa: 'E', escala: cfg.escala }).includes('X <b>'), false)
await server.close()
console.log(`${ok} bien, ${mal} mal`)
process.exit(mal ? 1 : 0)

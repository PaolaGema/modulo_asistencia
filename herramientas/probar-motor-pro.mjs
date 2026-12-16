/* Prueba el motor de Asistencia Pro con los 5 casos reales del relevamiento de SALAR (12/12/2026).
   Desde la raíz: node herramientas/probar-motor-pro.mjs — cada línea tiene que dar lo «esperado». */
import { procesarDia, tsDe, fmtMMSS, fmtHHMM } from '../src/data/asistenciaPro/motor.js'
const J = (inicio, fin, extra = {}) => ({ inicio, fin, valorFalta: 0.5, ...extra })
const L = [J('08:00', '12:00'), J('13:00', '17:30', { ventSalFin: 300 })]
const h = { toleranciaAtraso: 0, toleranciaAdelanto: 0, tmHeEnt: 0, tmHeSal: 0, deteccionFalta: 'una', dias: { 1: L, 2: L, 3: L, 4: L, 5: L, 6: [J('08:00', '13:30', { ventSalFin: 300 })] } }
const p = { minEntreMarcaciones: 3 }
const casos = [
  ['2026-10-01', ['07:32:21', '12:04:30'], 1, 'HE POT 00:31'],
  ['2026-10-03', ['06:49:56', '17:29:08'], 1, 'HE POT 05:09'],
  ['2026-10-02', ['07:49:19', '12:01:21', '13:01:45', '17:42:20'], 2, 'Atraso 01:45 · HE 00:12'],
  ['2026-10-07', ['07:46:59', '11:53:26'], 1, 'Abandono 06:34 · HE 00:13'],
  ['2026-10-13', ['07:50:00', '12:01:00', '12:47:50', '21:17:24'], 2, 'HE POT 03:59'],
]
for (const [iso, hs, n, esperado] of casos) {
  const r = procesarDia({ iso, horario: h, marcas: hs.map(x => tsDe(iso, x)), p }).find(x => x.n === n)
  console.log(iso, 'J' + n, '→ atraso', fmtMMSS(r.atraso), '| abandono', fmtMMSS(r.abandono), '| HE', fmtHHMM(r.heMin), '| falta', r.falta, '   esperado:', esperado)
}
const sin = procesarDia({ iso: '2026-10-05', horario: h, marcas: [tsDe('2026-10-05', '07:55:00')], p })
console.log('solo entrada H1 →', sin.map(x => `J${x.n} falta ${x.falta}`).join(' · '), '  (esperado: 0.5 y 0.5)')

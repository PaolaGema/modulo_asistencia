/* Prueba el motor de Asistencia Pro con los 5 casos reales del relevamiento de SALAR (12/12/2026).
   Desde la raíz: node herramientas/probar-motor-pro.mjs — cada línea tiene que dar lo «esperado». */
import { erroresSemana, horasSemana, horariosParaCambio, valeEn } from '../src/data/asistenciaPro/horarios.js'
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

/* Descanso, flexible, validaciones, regionales y cambios permitidos (24 dic 2026). */
const D = '2026-10-05' // lunes
const uno = (j, hs, extra = {}) => { const r = procesarDia({ iso: D, horario: { ...h, ...extra, dias: { 1: [j] } }, marcas: hs.map(x => tsDe(D, x)), p })[0]; return `atraso ${fmtMMSS(r.atraso)} abandono ${fmtMMSS(r.abandono)} HE ${fmtHHMM(r.heMin)} TP ${fmtHHMM(r.tpMin)} TEF ${fmtHHMM(r.tefMin)}` }
const desc = { hab: true, min: 30, desde: '12:00', hasta: '14:00' }
const igual = (que, da, espera) => { const bien = JSON.stringify(da) === JSON.stringify(espera); console.log(bien ? 'OK ' : 'MAL', que, bien ? '' : JSON.stringify(da) + ' · esperado ' + JSON.stringify(espera)); if (!bien) process.exitCode = 1 }
igual('descanso: día exacto', uno(J('08:00', '16:30', { descanso: desc }), ['08:00:00', '16:30:00']), 'atraso 0 abandono 0 HE 0 TP 08:00 TEF 08:00')
igual('descanso: se fue antes del descanso', uno(J('08:00', '16:30', { descanso: desc, ventSalIni: 400 }), ['08:00:00', '11:30:00']), 'atraso 0 abandono 300:00 HE 0 TP 08:00 TEF 03:30')
igual('flexible: llega tarde y completa', uno(J('09:00', '13:00', { flexible: true }), ['10:00:00', '14:00:00']), 'atraso 0 abandono 0 HE 0 TP 04:00 TEF 04:00')
igual('flexible: trabaja 30 min menos', uno(J('09:00', '13:00', { flexible: true }), ['10:00:00', '13:30:00']), 'atraso 0 abandono 30:00 HE 0 TP 04:00 TEF 03:30')
igual('flexible: trabaja 1 h de más', uno(J('09:00', '13:00', { flexible: true }), ['08:30:00', '13:30:00']), 'atraso 0 abandono 0 HE 01:00 TP 04:00 TEF 05:00')
const V = { ventIngIni: 180, ventIngFin: 180, ventSalIni: 180, ventSalFin: 180 }
const err = dias => erroresSemana({ dias }).length
igual('válido: partido y de noche', [err({ 1: L.map(j => ({ ...V, ...j })) }), err({ 1: [J('22:00', '06:00', V)], 2: [J('22:00', '06:00', V)] })], [0, 0])
igual('tarde antes de la salida de la mañana', err({ 1: [J('08:00', '12:00', V), J('11:00', '17:00', V)] }), 1)
igual('noche que pisa el día siguiente', err({ 7: [J('22:00', '08:00', V)], 1: [J('07:00', '12:00', V)] }), 1)
igual('ventana menor a 5', err({ 1: [J('08:00', '12:00', { ...V, ventIngFin: 0 })] }), 1)
igual('descanso fuera, sin espacio y pegado a la entrada', ['18:00-19:00', '12:00-12:15', '10:00-12:00'].map(r => err({ 1: [J('08:00', '16:30', { ...V, descanso: { ...desc, desde: r.slice(0, 5), hasta: r.slice(6) } })] })), [1, 1, 1])
igual('horas por semana sin el descanso', horasSemana({ dias: { 1: [J('08:00', '16:30', { descanso: desc })] } }), 8)
const cat = [{ id: 'a', estado: 'activo' }, { id: 'b', estado: 'activo', regionales: ['r1'] }, { id: 'c', estado: 'activo', restringido: true }, { id: 'd', estado: 'inactivo' }]
igual('cambios: sin lista, por regional', [horariosParaCambio(cat, null, 'r1').length, horariosParaCambio(cat, null, 'r2').length, valeEn(cat[1], 'r2')], [2, 1, false])
igual('cambios: con lista y con lista vacía', [horariosParaCambio(cat, { id: 'z', cambiosA: ['b', 'c'] }, 'r1').map(x => x.id), horariosParaCambio(cat, { id: 'z', cambiosA: [] }, 'r1').length], [['b'], 0])

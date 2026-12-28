import { fueraDePlazo, primerDiaPermiso, minutosExtra } from '../src/data/asistenciaPro/solicitudes.js'
/* Prueba el motor de Asistencia Pro con los 5 casos reales del relevamiento de SALAR (12/12/2026).
   Desde la raíz: node herramientas/probar-motor-pro.mjs — cada línea tiene que dar lo «esperado». */
import { erroresSemana, horasSemana, horariosParaCambio, valeEn } from '../src/data/asistenciaPro/horarios.js'
import { repartir, horasDeClientes, totalDeClientes } from '../src/data/asistenciaPro/clientes.js'
import { avisoSemana, pasanDelTope } from '../src/data/asistenciaPro/horarios.js'
import { separarDominical } from '../src/data/asistenciaPro/semilla.js'
import { procesarDia, tsDe, fmtMMSS, fmtHHMM, fmtFalta, diaSemana, separarHE, dominicalesPerdidos, diasDescuento, descuentoAtrasos, textoDescuentoAtrasos, errorAtrasos, tiempoTrabajado, permisoFueraDeHorario } from '../src/data/asistenciaPro/motor.js'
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

/* Horas extra por tipo, noche y dominical (28 dic 2026). */
const rn = { habilitado: true, inicio: '20:00', fin: '06:00' }
const he = (iso, j, hs, min, q = {}, extra = {}) => {
  const r = procesarDia({ iso, horario: { ...h, ...extra, programarFeriados: true, dias: { [diaSemana(iso)]: [j] } }, marcas: hs.map(x => tsDe(iso, x)), feriado: q.feriado, p: { ...p, rn } })[0]
  return { rn: r.rnMin, ...separarHE(r, min ?? r.heMin, { rn, ...q }) }
}
const tarde = J('09:00', '17:30', { ventSalFin: 400 })
igual('HE: hasta las 21:30, 90 min son de noche', he('2026-10-05', tarde, ['09:00:00', '21:30:00']), { rn: 0, normal: 150, dom: 0, fer: 0, noche: 90 })
igual('HE: aprobadas 2 h, ninguna llega a la noche', he('2026-10-05', tarde, ['09:00:00', '21:30:00'], 120), { rn: 0, normal: 120, dom: 0, fer: 0, noche: 0 })
igual('HE: domingo, todas de domingo', he('2026-10-04', tarde, ['09:00:00', '21:30:00']), { rn: 0, normal: 0, dom: 240, fer: 0, noche: 0 })
igual('HE: domingo que se paga como día normal', he('2026-10-04', tarde, ['09:00:00', '18:30:00'], null, { domingoTrabajado: 'normal' }), { rn: 0, normal: 60, dom: 0, fer: 0, noche: 0 })
igual('HE: feriado de día y de noche', he('2026-10-05', tarde, ['09:00:00', '21:00:00'], null, { feriado: { nombre: 'X' } }), { rn: 0, normal: 0, dom: 0, fer: 150, noche: 60 })
igual('noche: el recargo es solo de su horario', he('2026-10-05', J('12:00', '22:00', { ventSalFin: 400 }), ['12:00:00', '23:00:00'], null, {}, { rn: true }), { rn: 120, normal: 0, dom: 0, fer: 0, noche: 60 })
const reglas = { pierdeSinLicencia: true, pierdeConLicencia: false, pierdePorAtrasos: false, minutosAtraso: 60 }
const F1 = { multSinLicencia: { regular: 1, domingo: 1, feriado: 1 }, multConLicencia: 1 }
const dto = (dias, r = reglas, desde = '2026-10-01', hasta = '2026-10-31') => diasDescuento(dias.filter(d => d.fecha >= desde && d.fecha <= hasta), F1, dominicalesPerdidos(dias, r, desde, hasta).reduce((t, s) => t + s.valor, 0))
const f = (fecha, falta = 1, x = {}) => ({ fecha, falta, atraso: 0, ...x })
igual('dominical: un martes = 2 días', dto([f('2026-10-06')]), 2)
igual('dominical: martes y jueves = 3 días', dto([f('2026-10-06'), f('2026-10-08')]), 3)
igual('dominical: dos semanas = 4 días', dto([f('2026-10-06'), f('2026-10-13')]), 4)
igual('dominical: medio día = 1 día', dto([f('2026-10-06', 0.5)]), 1)
igual('dominical: sin goce, apagado y prendido', [dto([f('2026-10-06', 1, { conLicencia: true })]), dto([f('2026-10-06', 1, { conLicencia: true })], { ...reglas, pierdeConLicencia: true })], [1, 2])
igual('dominical: domingo y feriado de turno no lo pierden', dto([f('2026-10-04'), f('2026-10-06', 1, { feriado: 'X' })]), 2)
igual('dominical: 61 min de atraso, no 60', [60, 61].map(m => dto([f('2026-10-06', 0, { atraso: m * 60 })], { ...reglas, pierdePorAtrasos: true })), [0, 1])
const cruza = [f('2026-09-30'), f('2026-10-01')]
igual('dominical: semana partida, uno solo', [dto(cruza, reglas, '2026-09-01', '2026-09-30'), dto(cruza)], [1, 2])
igual('guardado antes: 2 → 1 y dominical; 1 → 1 sin dominical', [2, 1].map(regular => { const x = separarDominical({ faltas: { multSinLicencia: { regular, domingo: 1, feriado: 1 } } }); return [x.faltas.multSinLicencia.regular, x.domingos.pierdeSinLicencia] }), [[1, true], [1, false]])
const fer = c => { const r = procesarDia({ iso: '2026-10-05', horario: { ...h }, marcas: [], feriado: { nombre: 'X' }, p: { ...p, feriadoCuenta: c } }); return r.reduce((t, x) => t + x.tefMin, 0) }
igual('feriado cuenta como trabajado: sí y no', [fer(true), fer(false)], [510, 0])

/* El valor de falta, en número y libre por tramo (28 dic 2026). */
const sinSalida = (valorFalta, marcaIncompleta) => procesarDia({ iso: D, horario: { ...h, dias: { 1: [J('14:00', '18:00', { valorFalta })] } }, marcas: [tsDe(D, '14:00:00')], p: { ...p, marcaIncompleta } })[0].falta
igual('valor de falta 0,5: toda, mitad, cuarto', ['falta', 'media', 'cuarto'].map(m => fmtFalta(sinSalida(0.5, m))), ['0,5', '0,25', '0,125'])
igual('valor de falta 0,4: toda y mitad', ['falta', 'media'].map(m => fmtFalta(sinSalida(0.4, m))), ['0,4', '0,2'])
igual('valor de falta: 0,6 + 0,4 vale; 0,6 + 0,5, 0 y vacío no', [[0.6, 0.4], [0.6, 0.5], [0, 0.5], ['', 0.5]].map(v => err({ 1: L.map((j, i) => ({ ...V, ...j, valorFalta: v[i] })) })), [0, 1, 1, 1])

/* Quién asume las horas extra (28 dic 2026). */
const cl = (...pcts) => ({ partes: pcts.map((pct, i) => ({ clienteId: 'abc'[i], pct })) })
igual('reparto: 4 h al 60 %, todo el cliente y solo la empresa', [repartir(240, cl(60)), repartir(240, cl(100)), repartir(240, null)], [{ partes: [144], clientes: 144, empresa: 96 }, { partes: [240], clientes: 240, empresa: 0 }, { partes: [], clientes: 0, empresa: 240 }])
igual('reparto: 1 h de 3 (33,33 %) vuelve a ser 1 h', repartir(180, cl(33.33)), { partes: [60], clientes: 60, empresa: 120 })
igual('reparto: dos clientes (50 y 30 %) y tres partes iguales de 100 min', [repartir(150, cl(50, 30)), repartir(100, cl(33.33, 33.33, 33.34))], [{ partes: [75, 45], clientes: 120, empresa: 30 }, { partes: [33, 34, 33], clientes: 100, empresa: 0 }])
let malos = 0
for (let m = 0; m <= 600; m++) for (const ps of [[50, 30], [33.33, 33.33, 33.34], [12.5, 87.5], [1, 1, 1]]) { const r = repartir(m, cl(...ps)); if (r.partes.reduce((x, y) => x + y, 0) + r.empresa !== m || r.partes.some(x => x < 0)) malos++ }
igual('reparto: las partes siempre suman el total', malos, 0)
igual('reparto: lo guardado con un solo cliente se sigue leyendo', repartir(240, { clienteId: 'a', pct: 60 }).empresa, 96)
const resHe = [{ persona: { id: 1 }, filas: [{ fecha: D, efe: { heApr: 180 } }] }], heDe = x => [{ id: 's', tipo: 'he', estado: 'aprobado', colabId: 1, desde: D, minutos: 240, asume: cl(60, 20), ...x }]
igual('reparto: sobre lo que se paga (3 h), no lo aprobado (4 h); pendientes no', [heDe(), heDe({ estado: 'pendiente' })].map(s => horasDeClientes(resHe, s, D, D).map(f => [f.minutos, f.cliente, f.otros, f.empresa])), [[[180, 108, 36, 36], [180, 36, 108, 36]], []])
igual('reparto: en el total, las horas compartidas cuentan una vez', totalDeClientes(horasDeClientes(resHe, heDe(), D, D)), { minutos: 180, cliente: 144, empresa: 36, otros: 0 })

/* El descuento por atrasos del mes (28 dic 2026). */
const RA = { modo: 'haber_basico', tolerancia: 15, toleranciaMesCuenta: true, coeficiente: 1, juntarAbandonos: true, minutosFalta: 60, diasFalta: 1, montoMinuto: 0.5 }
const at = (min, r = {}, aban = 0) => textoDescuentoAtrasos(descuentoAtrasos(Math.round(min * 60), Math.round(aban * 60), { ...RA, ...r })) || '0'
igual('atraso: 12, 15 y 20 min con 15 de tolerancia', [12, 15, 20].map(m => at(m)), ['0', '0', '20 min'])
igual('atraso: un segundo de más ya pasa', at(15 + 1 / 60), '15 min')
igual('atraso: solo lo que pasa, y sin tolerancia', [at(20, { toleranciaMesCuenta: false }), at(0.5, { tolerancia: 0 }), at(1, { tolerancia: '' })], ['5 min', '0', '1 min'])
igual('atraso: salida anticipada junta y aparte', [at(10, {}, 10), at(10, { juntarAbandonos: false }, 10)], ['20 min', '10 min'])
igual('atraso: coeficiente 2 y 1,5', [at(20, { coeficiente: 2 }), at(21, { coeficiente: 1.5 })], ['40 min', '31 min'])
igual('atraso: en faltas, solo grupos completos', [50, 60, 130].map(m => at(m, { modo: 'minutos_a_faltas' })), ['0', '1 día', '2 días'])
igual('atraso: monto por minuto', at(25, { modo: 'monto_por_minuto' }), 'Bs 12,50')
igual('atraso: en Bs, la salida aparte va en minutos', at(25, { modo: 'monto_por_minuto', juntarAbandonos: false }, 8), '8 min + Bs 12,50')
igual('atraso: no deja guardar sin su valor', [{}, { coeficiente: 0 }, { modo: 'monto_por_minuto', montoMinuto: '' }, { modo: 'minutos_a_faltas', minutosFalta: 0 }].map(x => !!errorAtrasos({ ...RA, ...x })), [false, true, true, true])

/* Tiempo trabajado y tope semanal (28 dic 2026). */
const jt = { ent: 1, sal: 2, tpMin: 480, tefMin: 450 }, nada = { ent: null, sal: null, tpMin: 480, tefMin: 0 }, gm = { tiempoTrabajado: 'marcaciones', sumarVacPermisos: true }
igual('TEF: marcaciones y horario; sin venir, 0', [tiempoTrabajado(jt, false, gm), tiempoTrabajado(jt, false, { ...gm, tiempoTrabajado: 'programado' }), tiempoTrabajado(nada, false, { ...gm, tiempoTrabajado: 'programado' })], [450, 480, 0])
igual('TEF: vacación suma, apagado no; permiso de 2 h; nunca pasa lo programado', [tiempoTrabajado(nada, true, gm), tiempoTrabajado(nada, true, { ...gm, sumarVacPermisos: false }), tiempoTrabajado({ ...jt, tefMin: 300 }, true, gm, 120), tiempoTrabajado(jt, true, gm, 120)], [480, 0, 420, 480])
const h48 = { dias: { 1: [J('08:00', '16:00')], 2: [J('08:00', '16:00')], 3: [J('08:00', '16:00')], 4: [J('08:00', '16:00')], 5: [J('08:00', '16:00')], 6: [J('08:00', '16:00')], 7: [] } }, tope = { horasSemanaHombres: 48, horasSemanaMujeres: 40 }
igual('tope: 48 h pasa solo para mujeres; sin ficha no se sabe', [avisoSemana(h48, tope), pasanDelTope(h48, [{ id: 1, ficha: { '1.27': 'F · Femenino' } }, { id: 2, ficha: { '1.27': 'M · Masculino' } }, { id: 3 }], tope).map(x => x.id)], ['pasa el tope de 40 h para mujeres', [1]])

/* Plazo para pedir permisos y suma de horas extra (28 dic 2026). */
const lic = { grupo: 'Licencia' }, tol = { grupo: 'Tolerancia' }, aju = { grupo: 'Ajuste de asistencia' }, g0 = { permisoAntes: 0, permisoDespues: 7 }, g2 = { permisoAntes: 2, permisoDespues: 7 }
igual('plazo: 7 días después; el octavo, no', [fueraDePlazo(tol, '2026-03-01', g0, '2026-03-08'), fueraDePlazo(tol, '2026-03-01', g0, '2026-03-09')], ['', 'se pide hasta 7 días después de la fecha'])
igual('plazo: 2 días de anticipación, salvo licencias; corregir marcas, sin plazo', [primerDiaPermiso(tol, g2, '2026-02-27'), primerDiaPermiso(lic, g2, '2026-03-08'), primerDiaPermiso({ id: 'm-nacimiento', grupo: 'Beneficio' }, g2, '2026-03-08'), primerDiaPermiso(aju, g2, '2026-03-08')], ['2026-03-01', '2026-03-01', '2026-03-01', null])
const ex = (id, estado, desde, minutos, colabId = 1) => ({ id, tipo: 'he', estado, desde, minutos, colabId })
igual('horas extra del período: aprobadas y pendientes, sin la propia', minutosExtra([ex('a', 'aprobado', '2026-03-02', 60), ex('b', 'pendiente', '2026-03-31', 30), ex('c', 'rechazado', '2026-03-05', 500), ex('d', 'aprobado', '2026-04-01', 500), ex('e', 'aprobado', '2026-03-05', 500, 2), ex('f', 'pendiente', '2026-03-06', 99)], 1, { inicio: '2026-03-01', fin: '2026-03-31' }, 'f'), 90)

/* Tope de faltas y permiso por horas dentro del horario (28 dic 2026). */
const f12 = Array.from({ length: 12 }, (_, i) => ({ fecha: `2026-10-${String(i + 5).padStart(2, '0')}`, falta: 1 })), fT = n => ({ multSinLicencia: { regular: 1, domingo: 1, feriado: 1 }, multConLicencia: 1, limiteDias: n })
igual('tope de faltas: 12 con 99 y con 10; licencia y dominical van aparte', [diasDescuento(f12, fT(99)), diasDescuento(f12, fT(10)), diasDescuento([...f12, { fecha: '2026-10-20', falta: 1, conLicencia: true }], fT(10), 2), diasDescuento(f12, fT(''))], [12, 10, 13, 12])
const hN = { dias: { 1: [J('22:00', '06:00')] } }, lu = '2026-03-02'
igual('permiso por horas: dentro, margen de 2, fuera, turno de noche, sin horario', [permisoFueraDeHorario(h48, lu, '10:00', '12:00', 2), permisoFueraDeHorario(h48, lu, '07:58', '09:00', 2), permisoFueraDeHorario(h48, lu, '07:57', '09:00', 2), permisoFueraDeHorario(hN, lu, '02:00', '04:00', 2), permisoFueraDeHorario(null, lu, '10:00', '11:00', 2)], ['', '', 'su horario ese día es de 08:00 a 16:00', '', 'ese día no tiene horario'])

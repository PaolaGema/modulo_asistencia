import { numeroSolicitud } from '../src/data/asistenciaPro/solicitudPdf.js'
import { porDia, nombreMarca } from '../src/data/asistenciaPro/reporteDias.js'
import { coincide } from '../src/data/asistenciaPro/util.js'
import { esNumerica, anchos } from '../src/data/asistenciaPro/reportePdf.js'
import { detalle, porRevisar, tsCompletar, errorCompletar, atrasoEnMinutos, repartirMinutos, sinMarcas, erroresVino, conProblema } from '../src/data/asistenciaPro/cierre.js'
import { filasPlanilla, perdonado } from '../src/data/asistenciaPro/planilla.js'
import { hechosDe, sumar, total, tasa, demografia, hallazgos, cumplimiento, losMejores, noSalio } from '../src/data/asistenciaPro/indicadores.js'
import { juntarMarcadores, equipoDe, esperaHasta } from '../src/data/asistenciaPro/marcadores.js'
import { fueraDePlazo, primerDiaPermiso, minutosExtra, fechaLimite } from '../src/data/asistenciaPro/solicitudes.js'
/* Prueba el motor de Asistencia Pro con los 5 casos reales del relevamiento de SALAR (12/12/2026).
   Desde la raíz: node herramientas/probar-motor-pro.mjs — cada línea tiene que dar lo «esperado». */
import { erroresSemana, horasSemana, horariosParaCambio, valeEn, aDosMarcaciones, aCuatroMarcaciones, admiteCuatro, minutosJornada } from '../src/data/asistenciaPro/horarios.js'
import { repartir, horasDeClientes, totalDeClientes } from '../src/data/asistenciaPro/clientes.js'
import { avisoSemana, pasanDelTope } from '../src/data/asistenciaPro/horarios.js'
import { separarDominical } from '../src/data/asistenciaPro/semilla.js'
import { procesarDia, tsDe, fmtMMSS, fmtHHMM, fmtFalta, diaSemana, separarHE, dominicalesPerdidos, diasDescuento, descuentoAtrasos, textoDescuentoAtrasos, errorAtrasos, tiempoTrabajado, permisoFueraDeHorario, redondear } from '../src/data/asistenciaPro/motor.js'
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
const lic = { grupo: 'Licencia' }, tol = { grupo: 'Tolerancia' }, aju = { grupo: 'Ajuste de asistencia' }, g0 = { restringirPlazo: true, permisoAntes: 0, permisoDespues: 7 }, g2 = { restringirPlazo: true, permisoAntes: 2, permisoDespues: 7 }
igual('plazo: 7 días después; el octavo, no', [fueraDePlazo(tol, '2026-03-01', g0, '2026-03-08'), fueraDePlazo(tol, '2026-03-01', g0, '2026-03-09')], ['', 'se pide hasta 7 días después de la fecha'])
igual('plazo: 2 días de anticipación, salvo licencias; corregir marcas, sin plazo', [primerDiaPermiso(tol, g2, '2026-02-27'), primerDiaPermiso(lic, g2, '2026-03-08'), primerDiaPermiso({ id: 'm-nacimiento', grupo: 'Beneficio' }, g2, '2026-03-08'), primerDiaPermiso(aju, g2, '2026-03-08')], ['2026-03-01', '2026-03-01', '2026-03-01', null])
const ex = (id, estado, desde, minutos, colabId = 1) => ({ id, tipo: 'he', estado, desde, minutos, colabId })
igual('horas extra del período: aprobadas y pendientes, sin la propia', minutosExtra([ex('a', 'aprobado', '2026-03-02', 60), ex('b', 'pendiente', '2026-03-31', 30), ex('c', 'rechazado', '2026-03-05', 500), ex('d', 'aprobado', '2026-04-01', 500), ex('e', 'aprobado', '2026-03-05', 500, 2), ex('f', 'pendiente', '2026-03-06', 99)], 1, { inicio: '2026-03-01', fin: '2026-03-31' }, 'f'), 90)

/* Tope de faltas y permiso por horas dentro del horario (28 dic 2026). */
const f12 = Array.from({ length: 12 }, (_, i) => ({ fecha: `2026-10-${String(i + 5).padStart(2, '0')}`, falta: 1 })), fT = n => ({ multSinLicencia: { regular: 1, domingo: 1, feriado: 1 }, multConLicencia: 1, limiteDias: n })
igual('tope de faltas: 12 con 99 y con 10; licencia y dominical van aparte', [diasDescuento(f12, fT(99)), diasDescuento(f12, fT(10)), diasDescuento([...f12, { fecha: '2026-10-20', falta: 1, conLicencia: true }], fT(10), 2), diasDescuento(f12, fT(''))], [12, 10, 13, 12])
const hN = { dias: { 1: [J('22:00', '06:00')] } }, lu = '2026-03-02'
igual('permiso por horas: dentro, margen de 2, fuera, turno de noche, sin horario', [permisoFueraDeHorario(h48, lu, '10:00', '12:00', 2), permisoFueraDeHorario(h48, lu, '07:58', '09:00', 2), permisoFueraDeHorario(h48, lu, '07:57', '09:00', 2), permisoFueraDeHorario(hN, lu, '02:00', '04:00', 2), permisoFueraDeHorario(null, lu, '10:00', '11:00', 2)], ['', '', 'su horario ese día es de 08:00 a 16:00', '', 'ese día no tiene horario'])

/* Redondeo y fecha límite del período (28 dic 2026). */
igual('redondeo: 1 h 50 cada 15 (abajo, cercano, arriba) y sin redondear', [redondear(110, 15), redondear(110, 15, 'cercano'), redondear(110, 15, 'arriba'), redondear(110, 0)], [105, 105, 120, 110])
const heR = extra => procesarDia({ iso: lu, horario: h48, marcas: [tsDe(lu, '08:00'), tsDe(lu, '17:50')], p: { minMinutosHE: 0, ...extra } })[0].heMin
igual('redondeo en el motor: 1 h 50 de más queda en 1 h 45 y no toca lo demás', [heR({}), heR({ redondeoHE: 15 }), heR({ redondeoHE: 15, redondeoHEModo: 'arriba' })], [110, 105, 120])
const nov = [{ inicio: '2026-11-01', fin: '2026-11-30' }]
igual('fecha límite: 3 días después del período; apagada, sin límite', [fechaLimite(nov, '2026-11-10', { limitePedir: true, limitePedirDias: 3 }, 'pedir'), fechaLimite(nov, '2026-11-10', { limitePedir: false, limitePedirDias: 3 }, 'pedir'), fechaLimite(nov, '2026-11-10', { limiteAprobar: true, limiteAprobarDias: 5 }, 'aprobar')], ['2026-12-03', null, '2026-12-05'])
igual('plazo apagado (de fábrica, como SALAR): sin límite', [primerDiaPermiso(tol, { ...g2, restringirPlazo: false }, '2026-03-08'), fueraDePlazo(tol, '2026-01-01', { ...g2, restringirPlazo: false }, '2026-03-08')], [null, ''])

/* Marcadores (28 dic 2026). */
const mBase = [{ id: 'bio-a', tipo: 'biometrico', sucursalId: 'a', regionalId: 'r', diasRetraso: 15, cuenta: true, estado: 'activo' }, { id: 'mv-r', tipo: 'virtual', sucursalId: null, regionalId: 'r', diasRetraso: 2, cuenta: true, estado: 'activo' }], mP = { regionalId: 'r', sucursalId: 'a' }
const mOff = { 'bio-a': { estado: 'inactivo', inactivoDesde: '2026-03-10' } }, mDos = { x: { propio: true, regionalId: 'r', sucursalId: 'a' } }
const mEq = (g, iso, v = false) => equipoDe(juntarMarcadores(mBase, g), mP, iso, v)
igual('marcador desactivado: antes el suyo; después otro de la sucursal, o el virtual, o ninguno', [mEq(mOff, '2026-03-09'), mEq({ ...mOff, ...mDos }, '2026-03-10'), mEq(mOff, '2026-03-10'), mEq({ ...mOff, 'mv-r': { estado: 'inactivo', inactivoDesde: '2026-03-10' } }, '2026-03-10')], ['bio-a', 'x', 'mv-r', null])
igual('espera de marcaciones: 15 días tras el período; el que no cuenta no hace esperar', [esperaHasta(mBase, 'r', '2026-03-31', '2026-04-15'), esperaHasta(mBase, 'r', '2026-03-31', '2026-04-16'), esperaHasta(juntarMarcadores(mBase, { 'bio-a': { cuenta: false } }), 'r', '2026-03-31', '2026-04-01')], ['2026-04-15', '', ''])

/* Indicadores (28 dic 2026): qué es ausencia y qué no. Del lunes 2 al sábado 7 de marzo de 2026, dos tramos por día. */
const jI = (fecha, falta = 0, x = {}) => [1, 2].map(n => ({ fecha, n, efe: { falta, atraso: x.atraso || 0, heMin: x.he || 0, heApr: 0 }, rnPasa: 0, justificada: x.just || null, feriado: x.feriado || null }))
const permisoI = (id, goce = true) => ({ tipo: 'permiso', goce, solicitudId: id })
const resI = { filas: [...jI('2026-03-02', 0.5), ...jI('2026-03-03', 0, { just: permisoI('s1') }), ...jI('2026-03-04', 0.5, { just: permisoI('s2', false) }), ...jI('2026-03-05', 0, { just: { tipo: 'vacacion' } }), ...jI('2026-03-06', 0, { feriado: 'Feriado' }), ...jI('2026-03-07', 0, { atraso: 300, he: 30 })] }
const motI = new Map([['m-baja', { id: 'm-baja', grupo: 'Licencia', nombre: 'Baja médica (CNS)' }], ['m-singoce', { id: 'm-singoce', grupo: 'Licencia', nombre: 'Sin goce de haber' }], ['m-olvido', { id: 'm-olvido', grupo: 'Ajuste de asistencia', nombre: 'Olvido' }]])
const solI = new Map([['s1', { motivoId: 'm-baja' }], ['s2', { motivoId: 'm-singoce' }], ['s3', { motivoId: 'm-olvido' }]])
const mesI = (extra, res = resI) => sumar([{ id: 'c', saldo: 12 }], ['m'], new Map([['m', new Map([['c', hechosDe(res, { solicitudPorId: solI, motivoPorId: motI, ...extra })]])]]))
const cuatro = t => ['f', 'b', 'p'].map(k => total(k, t)).concat(t.prog.reduce((a, b) => a + b, 0))
igual('indicadores: falta, baja y permiso sin goce, un día cada uno; vacación y feriado no son días que debía trabajar', cuatro(mesI({})), [1, 1, 1, 4])
igual('indicadores: la misma baja en Pro y en Remuneración se cuenta una vez', cuatro(mesI({ bajas: [{ desde: '2026-03-03', hasta: '2026-03-03' }] })), [1, 1, 1, 4])
igual('indicadores: una baja solo en Remuneración deja de ser falta sin permiso', cuatro(mesI({ bajas: [{ desde: '2026-03-02', hasta: '2026-03-02' }] })), [0, 2, 1, 4])
igual('indicadores: ausentismo 75 %, un día tarde aunque sean dos tramos, y 1 h de más', [tasa('x', mesI({})), total('a', mesI({})), total('h', mesI({}))], [75, 1, 1])
igual('indicadores: antes de su ingreso no cuenta; corregir una marcación no es ausencia', [cuatro(mesI({ ingreso: '2026-03-04' })), cuatro(mesI({}, { filas: jI('2026-03-02', 0, { just: permisoI('s3') }) }))], [[0, 0, 1, 2], [0, 0, 0, 1]])
igual('indicadores: sin sexo ni nacimiento en la ficha, «Sin dato»; 9 años y 364 días es de 5 a 10', (d => [d.sexo, d.edad, d.antiguedad])(demografia({ name: 'Ana', ingreso: '2016-03-11' }, '2026-03-10')), ['Sin dato', 'Sin dato', '5 a 10 años'])
igual('indicadores: sin casos, no inventa hallazgos', hallazgos({ gente: [], meses: ['m'], ultimos3: [], hechos: new Map(), t: sumar([], ['m'], new Map()) }), [])

igual('ranking: la vacación suma un día tomado; el feriado dentro de ella, no; medio día vale 0,5', [mesI({}).vac, mesI({}, { filas: [...jI('2026-03-05', 0, { just: { tipo: 'vacacion' }, feriado: 'Feriado' }), jI('2026-03-06', 0, { just: { tipo: 'vacacion' } })[0], jI('2026-03-06')[0]] }).vac], [1, 0.5])

/* Reconocer y atender (29 dic 2026). La semana de arriba: falta el lunes, baja el martes, sin goce el miércoles, tarde el sábado. */
const hechosRA = (...rs) => new Map([['m', new Map(rs.map((res, i) => [`c${i}`, hechosDe(res, { solicitudPorId: solI, motivoPorId: motI })]))]])
const genteRA = n => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, saldo: 0, p: { name: `C${i}` } }))
const bienRA = { filas: ['02', '03', '04', '05'].flatMap(d => jI(`2026-03-${d}`)) }
igual('reconocer: la baja y el permiso no bajan el puntaje; faltar y llegar tarde, sí', (c => [c.debia, c.puntual, c.asiste, c.racha])(cumplimiento(genteRA(1)[0], ['m'], hechosRA(resI))), [2, 0, 50, 0])
igual('reconocer: la baja no corta la racha ni suma días', cumplimiento(genteRA(1)[0], ['m'], hechosRA({ filas: [...jI('2026-03-02'), ...jI('2026-03-03', 0, { just: permisoI('s1') }), ...jI('2026-03-04')] })).racha, 2)
igual('reconocer: iguales comparten el puesto; con muy pocos días no entra', losMejores('puntual', genteRA(3), ['m'], hechosRA(bienRA, bienRA, { filas: jI('2026-03-02') })).map(x => [x.g.id, x.puesto]), [['c0', 1], ['c1', 1]])
const salRA = (movimientos, x = {}) => ({ saldo: 15, k: { gestiones: [{ cumplida: true }] }, movimientos, ...x })
igual('atender: no salió = año cumplido, con saldo y 12 meses sin vacaciones; la programada no cuenta como salida', [noSalio(salRA([]), '2026-12-29'), noSalio(salRA([{ estado: 'aprobado', desde: '2025-06-02', hasta: '2025-06-06' }, { estado: 'aprobado', desde: '2027-02-01', hasta: '2027-02-05' }]), '2026-12-29'), noSalio(salRA([{ estado: 'aprobado', desde: '2026-03-02', hasta: '2026-03-06' }]), '2026-12-29'), noSalio(salRA([], { k: { gestiones: [{ cumplida: false }] } }), '2026-12-29'), noSalio(salRA([], { saldo: 0 }), '2026-12-29')], [{ ultima: null, proxima: null }, { ultima: '2025-06-06', proxima: '2027-02-01' }, null, null, null])

/* El detalle de los atrasos y el cierre por pasos (28 dic 2026): entrada 08:00 con 15 minutos de tolerancia. */
const h15 = { ...h, toleranciaAtraso: 15 }
const llega = (hora, cuenta = true) => { const x = procesarDia({ iso: D, horario: h15, marcas: [hora, '12:00', '13:00', '17:30'].map(t => tsDe(D, t)), p: { ...p, toleranciaCuenta: cuenta } })[0]; return [x.tardeSeg / 60, x.graciaSeg / 60, x.atraso / 60, x.antesMin] }
igual('tolerancia: llega 07:30, no es atraso y son 30 min antes', llega('07:30'), [0, 0, 0, 30])
igual('tolerancia: llega 08:10 con 15 de tolerancia: 10 tarde, 10 perdonados, 0 cuentan', llega('08:10'), [10, 10, 0, 0])
igual('tolerancia: llega 08:15 justo: se perdona todo', llega('08:15'), [15, 15, 0, 0])
igual('tolerancia: llega 08:20: se pasó, cuentan los 20 o solo los 5', [llega('08:20'), llega('08:20', false)], [[20, 0, 20, 0], [20, 15, 5, 0]])
igual('tolerancia del mes: perdona 12 de 12; pasada, nada o los 15', [descuentoAtrasos(720, 0, { ...RA, tolerancia: 15 }).perdonado, descuentoAtrasos(1200, 0, { ...RA, tolerancia: 15, toleranciaMesCuenta: true }).perdonado, descuentoAtrasos(1200, 0, { ...RA, tolerancia: 15, toleranciaMesCuenta: false }).perdonado], [720, 0, 900])
igual('tolerancia: lo perdonado suma la del horario y la del mes', perdonado({ graciaSeg: 600, dtoAtraso: { perdonado: 720 } }), 1320)
const enM = (t, sal, tol, dto) => Object.values(atrasoEnMinutos({ tardeSeg: t, antesSalSeg: sal, dtoAtraso: dto == null ? null : { minutos: dto, abandono: 0 } }, tol))
igual('tabla: tarde + salió − tolerancia da justo lo que se descuenta', [enM(2723, 1225, 38, 65), enM(2151, 1259, 279, 52), enM(703, 220, 923, 0)].map(([a, b, c, d]) => a + b - c - d), [0, 0, 0])
igual('tabla: cada minuto queda a menos de uno del real; con coeficiente no se fuerza', [enM(2723, 1225, 38, 65), enM(600, 0, 0, 20)], [[45, 21, 1, 65], [10, 0, 0, 20]])
igual('tabla: un cierre viejo sin el dato sigue sin el dato', enM(600, null, null, 10), [10, null, null, 10])
igual('ventana: los minutos de cada día suman lo mismo que la tabla', [repartirMinutos([1089, 59, 647, 343, 718], 47), repartirMinutos([217, 250, 69], 9), repartirMinutos([], 0)], [[18, 1, 11, 5, 12], [4, 4, 1], []])
const falto = procesarDia({ iso: D, horario: h, marcas: [], p }).map(x => ({ ...x, efe: { falta: x.falta } }))
igual('sí vino: sin marcas son faltas que se pueden corregir; con permiso, no', [falto.map(sinMarcas), sinMarcas({ ...falto[0], justificada: { goce: true } })], [[true, true], false])
igual('sí vino: con las horas de su horario no hay error; salida antes de entrar y tramos encimados, sí', [erroresVino([{ f: falto[0], ent: '08:00', sal: '12:00' }, { f: falto[1], ent: '13:00', sal: '17:30' }]).every(x => !x.ent && !x.sal), erroresVino([{ f: falto[0], ent: '10:30', sal: '10:00' }])[0].sal !== '', erroresVino([{ f: falto[0], ent: '08:00', sal: '13:30' }, { f: falto[1], ent: '13:00', sal: '17:30' }])[1].ent !== ''], [true, true, true])
igual('revisar: con problemas son la falta, el atraso y la marca que falta; un día normal, un libre o uno justificado con goce, no', [{ efe: { falta: 0.5 } }, { efe: { falta: 0, atraso: 60 } }, { efe: { falta: 0 }, incompleta: true }, { efe: { falta: 0 } }, { sinJornada: true }, { efe: { falta: 0 }, incompleta: true, justificada: { goce: true } }].map(conProblema), [true, true, true, false, false, false])
igual('buscador: sin tildes, en mayúsculas, al revés, con espacios o vacío', ['hernan', 'HERNÁN ', 'salazar hernán', '  ', '1562', 'lucia'].map(b => coincide('Hernán Salazar 1562249', b)), [true, true, true, true, true, false])
igual('pdf: números, horas y vacíos a la derecha; código, fecha y texto a la izquierda; el ancho siempre llena la hoja', [esNumerica('Atraso', ['03:13', '0']), esNumerica('A', ['—', '1.200,5']), esNumerica('Código', ['12']), esNumerica('Fecha', ['01/12/2026']), [anchos([50, 20], [false, true], 100), anchos([200, 20], [false, true], 100)].map(w => Math.round(w[0] + w[1]))], [true, true, false, false, [100, 100]])
const d4 = porDia(procesarDia({ iso: D, horario: h, marcas: ['08:00', '12:01', '13:10'].map(t => tsDe(D, t)), p }).map(x => ({ ...x, cal: x })))
igual('reporte: mañana y tarde son una fila con sus cuatro marcas, y dice cuál falta', [d4.length, d4[0].doble, [d4[0].ent, d4[0].saleDesc, d4[0].vuelve].map(m => m.ts - tsDe(D, '00:00')), d4[0].sal.falto, d4[0].falta], [1, true, [28800, 43260, 47400], true, 0.5])
igual('reporte: la marca que falta se nombra como se vive', [nombreMarca(1, 'sal', 2), nombreMarca(2, 'ent', 2), nombreMarca(1, 'sal', 1)], ['Salida al descanso', 'Vuelta del descanso', 'Salida'])
const jx = (inicio, fin, m = {}) => ({ inicio, fin, ventIngIni: 180, ventIngFin: 180, ventSalIni: 180, ventSalFin: 180, descanso: { hab: false, min: 0 }, valorFalta: 0.5, ...m })
const ocho = [jx('08:00', '13:00'), jx('14:00', '18:00')], en2 = aDosMarcaciones(ocho), en4 = aCuatroMarcaciones(en2), min = js => js.reduce((t, j) => t + minutosJornada(j), 0)
igual('4 o 2 marcaciones: ida y vuelta conserva horas y corte, y vale un día de falta', [en2.map(j => [j.inicio, j.fin, j.descanso.min, j.valorFalta]), en4.map(j => [j.inicio, j.fin]), [min(ocho), min(en2), min(en4)]], [[['08:00', '18:00', 60, 1]], [['08:00', '13:00'], ['14:00', '18:00']], [540, 540, 540]])
igual('4 marcaciones: de noche no; sin descanso puesto, corta de 12 a 13', [admiteCuatro([jx('22:00', '06:00')]), aCuatroMarcaciones([jx('08:00', '17:00')]).map(j => [j.inicio, j.fin]), erroresSemana({ dias: { 1: en2, 2: en4 } })], [false, [['08:00', '12:00'], ['13:00', '17:00']], []])
const sn = [{ id: 'b', tipo: 'permiso', creada: '2026-02-01T10:00' }, { id: 'a', tipo: 'permiso', creada: '2026-01-05T10:00', estado: 'anulado' }, { id: 'c', tipo: 'he', creada: '2026-01-01T10:00' }, { id: 'd', tipo: 'permiso', creada: '2027-01-02T10:00' }, { id: 'v', tipo: 'vacacion', papeleta: '2025-0001' }]
igual('solicitud: número por año y tipo, cuenta las anuladas y respeta el de la papeleta', sn.map(x => numeroSolicitud(x, sn)), ['2026-0002', '2026-0001', '2026-0001', '2027-0001', '2025-0001'])
const media = procesarDia({ iso: D, horario: h, marcas: [tsDe(D, '07:55')], p }).map(x => ({ ...x, efe: { falta: x.falta } }))
igual('por revisar: la mañana sin salida sí; la tarde sin marcas, no', media.map(porRevisar), [true, false])
igual('por revisar: justificada, ajustada o «Dejar la falta» ya no', [{ justificada: { goce: true } }, { editada: { valores: { falta: 0 } } }, { editada: { valores: {}, revisada: true } }].map(x => porRevisar({ ...media[0], ...x })), [false, false, false])
igual('completar: la hora de su horario sirve; antes de su entrada o lejos de su horario, no', [errorCompletar(media[0], 'sal', '12:00'), errorCompletar(media[0], 'sal', '07:50') !== '', errorCompletar(media[0], 'sal', '20:00')], ['', true, 'fuera'])
igual('completar: con la salida puesta ya no hay falta', procesarDia({ iso: D, horario: h, marcas: [tsDe(D, '07:55'), tsCompletar(media[0], 'sal', '12:00')], p })[0].falta, 0)
igual('completar: un turno que sale a las 06:00 cae en el día siguiente', tsCompletar({ progEnt: tsDe(D, '22:00'), progSal: tsDe(D, '06:00') + 86400 }, 'sal', '06:10'), tsDe(D, '06:10') + 86400)
const jd = (fecha, n, justificada, falta = 0, mas = {}) => ({ fecha, n, justificada, efe: { falta }, ...mas })
igual('detalle: vacación, baja y licencia sin goce, cada una en lo suyo; un permiso por horas y un feriado no son días', (d => [d.vac, d.baja, d.perm, d.lsg])(detalle([jd('a', 1, { tipo: 'vacacion', goce: undefined }), jd('a', 2, { tipo: 'vacacion' }), jd('b', 1, { tipo: 'permiso', goce: true, motivoId: 'm-baja' }), jd('c', 1, { tipo: 'permiso', goce: false }, 0.5), jd('c', 2, { tipo: 'permiso', goce: false }, 0.5), jd('d', 1, { tipo: 'permiso', goce: true, porHora: true }), jd('e', 1, { tipo: 'vacacion' }, 0, { feriado: 'X' })])), [1, 1, 0, 1])
const fp = filasPlanilla([{ persona: {}, heApr: 0, efe: { falta: 2, lsg: 1, descuentoDias: 2 } }], { nombre: 'P' }, [])
igual('planilla: la licencia sin goce sale aparte de las faltas', ['Faltas (días)', 'Licencia sin goce (días)'].map(t => fp[1][fp[0].indexOf(t)]), ['1', '1'])

/* PRUEBAS DE SUBSIDIOS Y BAJAS MÉDICAS (16/11/2026): los ejemplos del HTML «Subsidios y bajas
   médicas · Para decidir». Se corre desde la raíz: node herramientas/probar-subsidios.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const su = await server.ssrLoadModule('/src/data/remuneracion/subsidios.js')
let ok = 0, mal = 0; const fallas = []
const eq = (nombre, got, esp) => { const g = JSON.stringify(got), e = JSON.stringify(esp); if (g === e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }
const p = (id, name, haber) => ({ id, name, status: 'activo', ficha: { '3.65': haber, '1.11': `C${id}` } })
const daniela = p(75, 'Daniela', '5.800,00'), ruben = p(74, 'Rubén', 3500), ximena = p(70, 'Ximena', 7600), hernan = p(71, 'Hernán', 38500)
const gente = [daniela, ruben, ximena, hernan]
const cfg = {}
const baja = (id, personaId, tipo, desde, hasta, extra = {}) => ({ id, personaId, tipo, desde, hasta, estado: 'porPresentar', ...extra })

// B1 · enfermedad común, 14 días
const b1 = su.calcularBaja(baja('b1', 75, 'comun', '2026-11-03', '2026-11-16'), daniela, cfg)
eq('B1 días, carencia, cubiertos', [b1.dias, b1.carencia, b1.cubiertos, b1.desdeCubre], [14, 3, 11, '2026-11-06'])
eq('B1 devuelve, la empresa pagó y pone', [b1.monto, b1.empresaPaga, b1.empresaPone], [1595, 2706.67, 1111.67])
// B2 · tres días
const b2 = su.calcularBaja(baja('b2', 74, 'comun', '2026-11-10', '2026-11-12'), ruben, cfg)
eq('B2 nada que devolver', [b2.dias, b2.cubiertos, b2.monto, b2.falta], [3, 0, 0, null])
// B3 · cruza dos meses
const b3 = su.calcularBaja(baja('b3', 74, 'comun', '2026-11-25', '2026-12-10'), ruben, cfg)
eq('B3 por mes', b3.porMes.map(m => [m.per, m.dias, m.cubiertos, m.monto]), [['2026-11', 6, 3, 262.5], ['2026-12', 10, 10, 875]])
eq('B3 total', [b3.dias, b3.cubiertos, b3.monto], [16, 13, 1137.5])
// B4 · maternidad 90 días, con y sin los tres días
const b4 = baja('b4', 70, 'maternidad', '2026-12-01', '2027-02-28')
eq('B4 con los 3 días', [su.calcularBaja(b4, ximena, cfg).dias, su.calcularBaja(b4, ximena, cfg).monto], [90, 19836])
eq('B4 sin los 3 días', su.calcularBaja(b4, ximena, { tipos: { maternidad: { carencia: false } } }).monto, 20520)
eq('B4 por mes suma lo mismo', su.calcularBaja(b4, ximena, cfg).porMes.map(m => m.cubiertos), [28, 31, 28])
// B5 · accidente sin porcentaje
const b5 = su.calcularBaja(baja('b5', 71, 'accidente', '2026-11-05', '2026-11-20'), hernan, cfg)
eq('B5 falta el %', [b5.falta, b5.monto, b5.cubiertos], ['pct', 0, 13])
eq('B5 con 90 % cargado', su.calcularBaja(baja('b5', 71, 'accidente', '2026-11-05', '2026-11-20'), hernan, { tipos: { accidente: { pct: 90 } } }).monto, 15015)
// Sin haber en la ficha
eq('sin haber', su.calcularBaja(baja('x', 1, 'comun', '2026-11-01', '2026-11-10'), { ficha: {} }, cfg).falta, 'haber')
// Fechas al revés
eq('fechas al revés', su.calcularBaja(baja('x', 75, 'comun', '2026-11-10', '2026-11-01'), daniela, cfg).falta, 'fechas')

// Estados
eq('estados', [su.estadoBaja({ hasta: '2026-11-30' }, '2026-11-16').t, su.estadoBaja({ hasta: '2026-11-10' }, '2026-11-16').t, su.estadoBaja({ hasta: '2026-11-10', estado: 'presentada' }, '2026-11-16').t, su.estadoBaja({ estado: 'devuelta' }, 'x').t, su.estadoBaja({ anulada: true }, 'x').t], ['En curso', 'Por presentar', 'Presentada', 'Devuelta', 'Anulada'])
// Cruce
const lista = [baja('b1', 75, 'comun', '2026-11-03', '2026-11-16')]
eq('se cruza', !!su.seCruza(baja('n', 75, 'comun', '2026-11-16', '2026-11-20'), lista), true)
eq('no se cruza al día siguiente', !!su.seCruza(baja('n', 75, 'comun', '2026-11-17', '2026-11-20'), lista), false)
eq('otra persona no se cruza', !!su.seCruza(baja('n', 74, 'comun', '2026-11-03', '2026-11-16'), lista), false)
// Marca en la planilla
eq('marca de noviembre', su.marcaDeBaja(lista, 75, '2026-11').texto, 'De baja del 03/11 al 16/11')
eq('sin marca en diciembre', su.marcaDeBaja(lista, 75, '2026-12'), null)
// Planilla de incapacidad de diciembre: Rubén (parte de B3) y Ximena
const todas = [baja('b3', 74, 'comun', '2026-11-25', '2026-12-10'), b4, baja('b1', 75, 'comun', '2026-11-03', '2026-11-16')]
const inc = su.planillaIncapacidad(todas, '2026-12', gente, cfg)
eq('incapacidad de diciembre', inc.map(x => [x.persona.name, x.mes.dias, x.mes.cubiertos, x.mes.monto]), [['Rubén', 10, 10, 875], ['Ximena', 31, 28, 6384]])
eq('archivo: fila de Rubén', su.filasIncapacidad(inc, '2026-12-20')[0], ['1', 'C74', 'Rubén', 'Enfermedad común', '01/12/2026', '10/12/2026', '10', '10', '3500', '75', '875', 'No', 'Por presentar'])
// Saldo con la Caja: B1 devuelta con 1.540, B3 presentada
const conEstados = [{ ...todas[2], estado: 'devuelta', devuelta: { fecha: '2026-12-20', monto: 1540 } }, { ...todas[0], estado: 'presentada' }, todas[1]]
const sal = su.saldoConLaCaja(conEstados, gente, cfg, '2026-12-20')
eq('saldo con la Caja', [sal.reconocido, sal.esperando, sal.porPresentar, sal.diferencia], [1540, 1137.5, 19836, -55])

// Maternidad
const reg = { id: 'm1', personaId: 75, inicio5: '2026-12-01', fpp: '2027-04-15' }
// 23/11: el mes del parto no lleva prenatal (supuesto «pendiente de confirmar»): de diciembre a marzo.
eq('prenatal: meses', su.mesesPrenatal(reg), ['2026-12', '2027-01', '2027-02', '2027-03'])
eq('etapa prenatal', su.etapaMaternidad(reg, '2026-12-10').k, 'prenatal')
const nacio = { ...reg, nacimiento: '2027-04-12' }
eq('con el nacimiento, prenatal hasta marzo', su.mesesPrenatal(nacio).slice(-1)[0], '2027-03')
eq('lactancia: del 12/04/2027 al 11/04/2028', [su.finLactancia('2027-04-12'), su.mesesLactancia(nacio)[0], su.mesesLactancia(nacio).length], ['2028-04-11', '2027-04', 12])
eq('le toca en abril: lactancia', su.leTocaEnElMes(nacio, '2027-04').k, 'lactancia')
eq('no le toca en noviembre', su.leTocaEnElMes(reg, '2026-11'), null)
eq('nacimiento con fecha futura: sigue prenatal', su.etapaMaternidad(nacio, '2026-12-10').k, 'prenatal')
eq('etapa al terminar', su.etapaMaternidad(nacio, '2028-04-12').k, 'terminado')
// 21/11: montos fijos en bolivianos (Bs 2.000 de fábrica), ya no en salarios mínimos.
eq('monto natalidad de fábrica: Bs 2.000', su.montoSubsidio('natalidad', {}), 2000)
eq('monto si la empresa pone Bs 2.500', su.montoSubsidio('natalidad', { montosBs: { natalidad: 2500 } }), 2500)

// Pendientes
const pend = su.pendientesSubsidios({ bajas: [baja('b1', 75, 'comun', '2026-11-03', '2026-11-10'), baja('b5', 71, 'accidente', '2026-11-05', '2026-11-30', { certificado: { nombre: 'x.pdf' } })], maternidad: [{ ...reg, fpp: '2026-11-20' }], colaboradores: gente, config: {}, hoy: '2026-11-16' })
// D11 (23/11): las bajas médicas ya no generan pendientes; queda el nacimiento por registrar.
eq('pendientes', pend.items.map(x => x.tipo).sort(), ['nacimiento'])
eq('pendientes por pantalla', [pend.porPath['/remuneracion/subsidios/bajas'] || 0, pend.porPath['/remuneracion/subsidios/maternidad']], [0, 1])

const nada = su.pendientesSubsidios({ bajas: [baja('b2', 74, 'comun', '2026-11-10', '2026-11-12')], maternidad: [], colaboradores: gente, config: {}, hoy: '2026-11-16' })
eq('una baja de 3 días no pide presentarse', nada.items.length, 0)

console.log(`${ok} bien · ${mal} mal`)
if (fallas.length) console.log(fallas.join('\n'))
await server.close()
process.exit(mal ? 1 : 0)

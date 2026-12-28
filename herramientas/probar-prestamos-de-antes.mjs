/* PRUEBAS DE LOS PRÉSTAMOS QUE VIENEN DE ANTES DE SOULY (17/12/2026, aviso 30; punto 2 de las
   preguntas de TI, flujo C). Se registran por lo que falta, sin interés nuevo: el cálculo de cada mes
   es el de siempre y solo la numeración suma las cuotas ya pagadas («cuota 3 de 4»).
   Correr con: node herramientas/probar-prestamos-de-antes.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const de = await server.ssrLoadModule('/src/data/remuneracion/descuentosEmpresa.js')
let ok = 0, mal = 0; const fallas = []
const eq = (nombre, got, esp) => { const g = JSON.stringify(got), e = JSON.stringify(esp); if (g === e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }
const resumen = plan => plan.map(x => [x.nro, x.de, x.per, x.cuota])

// El ejemplo de Israel: un total de Bs 845 (con su interés), ya pagado Bs 245, 2 cuotas pagadas.
const pr = { id: 'pa1', personaId: 74, capital: 600, cuotas: 2, desde: '2026-10', interes: { forma: 'no', tasa: 0 }, pagos: [], estado: 'activo', deAntes: { total: 845, pagado: 245, cuotas: 2 } }
eq('cronograma: cuotas 3 y 4 de 4, de Bs 300', resumen(de.cronograma(pr)), [[3, 4, '2026-10', 300], [4, 4, '2026-11', 300]])
eq('octubre: cuota 3 de 4', de.cuotaDelMes(pr, '2026-10', 0), { monto: 300, nro: 3, de: 4, saldo: 600, atrasada: false })
eq('noviembre: cuota 4 de 4', de.cuotaDelMes(pr, '2026-11', 300), { monto: 300, nro: 4, de: 4, saldo: 300, atrasada: false })
eq('diciembre: ya no hay cuota', de.cuotaDelMes(pr, '2026-12', 600), null)
eq('septiembre (antes de Souly): no se cobra nada', de.cuotaDelMes(pr, '2026-09', 0), null)
eq('saldo: lo que falta, no el total', de.saldoDe(pr, 0), 600)
eq('total de la deuda en Souly: lo que falta', de.totalDeDeuda(pr), 600)
eq('estado en octubre: al día', de.estadoPrestamo(pr, 0, '2026-10').k, 'aldia')
eq('estado en noviembre: termina este mes', de.estadoPrestamo(pr, 300, '2026-11').k, 'termina')

// La línea de la planilla y de la boleta.
const linea = de.descuentosDeLaPersona(74, '2026-10', { prestamos: [pr] })[0]
eq('planilla: nombre y fórmula', [linea.nombre, linea.formula, linea.cuota], ['Préstamo (cuota 3 de 4)', 'Cuota 3 de 4: Bs 300,00 · saldo Bs 600,00', { nro: 3, de: 4, saldo: 600 }])

// Topada por el 20 % en octubre: en noviembre va todo lo que falta, nunca más que el saldo.
eq('octubre topada en 0: noviembre cobra las dos', de.cuotaDelMes(pr, '2026-11', 0), { monto: 600, nro: 4, de: 4, saldo: 600, atrasada: true })

// Pago adelantado «baja la cuota»: igual que hoy.
const conPago = { ...pr, pagos: [{ id: 'pg1', monto: 100, fecha: '2026-10-20', modo: 'baja' }] }
eq('pago adelantado de Bs 100 (baja): noviembre Bs 200', de.cuotaDelMes(conPago, '2026-11', 300), { monto: 200, nro: 4, de: 4, saldo: 200, atrasada: false })

// Sin saber cuántas se pagaron: numera desde 1.
const sinCuenta = { ...pr, deAntes: { total: null, pagado: null, cuotas: 0 } }
eq('sin las cuotas pagadas: cuota 1 de 2', de.cuotaDelMes(sinCuenta, '2026-10', 0), { monto: 300, nro: 1, de: 2, saldo: 600, atrasada: false })

// Si no da exacto, la última ajusta los centavos.
const centavos = { ...pr, capital: 1000, cuotas: 3, deAntes: { cuotas: 2 } }
eq('Bs 1.000 en 3: 333,33 + 333,33 + 333,34, cuotas 3 a 5 de 5', resumen(de.cronograma(centavos)), [[3, 5, '2026-10', 333.33], [4, 5, '2026-11', 333.33], [5, 5, '2026-12', 333.34]])

// La numeración también con interés mensual (por si TI lo usa en la segunda entrega).
const mensual = { ...pr, capital: 917.76, cuotas: 3, interes: { forma: 'mensual', tasa: 2 } }
eq('interés mensual: cuotas 3 a 5 de 5, iguales al contrato', resumen(de.cronograma(mensual)), [[3, 5, '2026-10', 318.24], [4, 5, '2026-11', 318.24], [5, 5, '2026-12', 318.24]])

// Un préstamo normal no cambia.
const normal = { id: 'pn', personaId: 74, capital: 1500, cuotas: 5, desde: '2026-10', interes: { forma: 'no', tasa: 0 }, pagos: [], estado: 'activo' }
eq('préstamo normal: cuota 1 de 5', de.cuotaDelMes(normal, '2026-10', 0), { monto: 300, nro: 1, de: 5, saldo: 1500, atrasada: false })
eq('cuotasDeAntes: vacío, texto, negativo', [de.cuotasDeAntes(normal), de.cuotasDeAntes({ deAntes: { cuotas: '2' } }), de.cuotasDeAntes({ deAntes: { cuotas: -1 } })], [0, 2, 0])

// La trampa del flujo B no puede pasar: aunque el préstamo empezó en agosto, Souly solo ve desde octubre.
eq('nunca cobra lo pagado antes: octubre no pasa de Bs 300', de.cuotaDelMes(pr, '2026-10', 0).monto <= 300, true)

await server.close()
console.log(`Préstamos de antes de Souly: ${ok} bien, ${mal} mal`)
if (fallas.length) { console.log(fallas.join('\n')); process.exit(1) }

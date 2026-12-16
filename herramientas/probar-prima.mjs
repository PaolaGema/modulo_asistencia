/* PRUEBAS DE LA PRIMA ANUAL (10/11/2026): el tiempo, el mínimo, el promedio (también del retirado y
   del obrero que entró tarde), la bolsa y el porcentaje, el tope y lo que sobra (segunda prima), los
   retirados por motivo, el motivo elegido en la fila, el RC-IVA (tributaria o 13 % con saldo a favor),
   lo que llega al RC-IVA de sueldos, la OVT, la planilla interna y la boleta.
   Los números son los del HTML «Prima · Lo que voy a construir» (v3): 76,58 %, Lucía 10.178,76…
   Correr con: node herramientas/probar-prima.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const pr = await server.ssrLoadModule('/src/data/remuneracion/prima.js')
const ci = await server.ssrLoadModule('/src/data/remuneracion/columnasInternas.js')
const bol = await server.ssrLoadModule('/src/data/remuneracion/boletas.js')
let ok = 0, mal = 0; const fallas = []
const eq = (nombre, got, esp) => { const g = JSON.stringify(got), e = JSON.stringify(esp); if (g === e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }

// 1 · EL TIEMPO, con meses de 30 días
const T = (a, b) => { const t = pr.tiempoEntre(a, b); return [t.meses, t.dias] }
eq('año entero', T('2026-01-01', '2026-12-31'), [12, 0]); eq('Lucía 01/02', T('2026-02-01', '2026-12-31'), [11, 0])
eq('Ximena 15/10', T('2026-10-15', '2026-12-31'), [2, 16]); eq('Pablo al 30/06', T('2026-01-01', '2026-06-30'), [6, 0])
eq('Sofía al 15/08', T('2026-01-01', '2026-08-15'), [7, 15]); eq('Tomás al 31/07', T('2026-01-01', '2026-07-31'), [7, 0])
eq('retiro 28/02 cuenta el mes', T('2026-01-01', '2026-02-28'), [2, 0]); eq('01/10 = 90 días', pr.tiempoEntre('2026-10-01', '2026-12-31').total, 90)
eq('cierre junio', pr.rangoGestion('2026', 6), { inicio: '2025-07-01', fin: '2026-06-30', cierre: '2026-06' })
eq('meses del promedio junio', pr.mesesBase('2026', 6), ['2026-04', '2026-05', '2026-06'])
eq('meses del promedio marzo', pr.mesesBase('2026', 3), ['2026-01', '2026-02', '2026-03'])
eq('meses hasta agosto', pr.mesesHasta('2026-08'), ['2026-06', '2026-07', '2026-08'])
eq('meses hasta enero', pr.mesesHasta('2026-01'), ['2025-11', '2025-12', '2026-01'])
eq('fecha de retiro corta', pr.fechaRetiroDe({ salida: '15 Ago 2026' }), '2026-08-15')
eq('motivo por nombre', pr.motivoConocido({ motivoSalida: 'Inasistencia injustificada de más de seis días continuos' }), 7)
eq('motivo por código', pr.motivoConocido({ motivoRetiro: 10 }), 10)
eq('motivo de texto libre no se adivina', pr.motivoConocido({ motivoSalida: 'Renuncia voluntaria' }), null)

// 2 · LA EMPRESA DEL HTML
const fila = (id, nombre, tg, ing, tipo = 'Administrativo', ciN) => ({ persona: { id, name: nombre, cargo: 'Cargo' }, totalGanado: tg, haberGanado: tg, bono: 0, bonoProduccion: 0, otrosBonos: 0,
  f: { '3.25': ing, '3.12': tipo, '1.11': ciN || String(100 + id), '1.10': 'Documento nacional de identidad', '1.21': '1990-01-01', '1.4': nombre.toUpperCase(), '1.1': nombre, '1.24': 'si', '1.27': 'F · Femenino', '3.32': '1 · Tiempo indefinido', '3.33': '1 · Escrito', '3.43': 'si', '3.44': 'Gestora Pública', '3.45': '1234', '3.49': 'si' },
  ub: { nombres: { sucursal: 'Central', unidad: 'Ventas' } }, ovt: { codigo: '001', nombre: 'La Paz' }, caja: { codigo: '1' } })
const LUCIA = 1, MARIO = 2, RUBEN = 3, RESTO = 4, XIMENA = 5, JORGE = 6, ROSA = 7
// El resto de la empresa, para que la suma al 100 % sea la del HTML: 326.438,53.
const resto = Math.round((326438.53 - (13291.67 + 10500 + 4744.12 + 3000 + 3125 + 111.68 + 55.84)) * 100) / 100
const meses = {
  '2026-10': [fila(LUCIA, 'Lucía', 14500, '2026-02-01'), fila(MARIO, 'Mario', 10000, '2010-05-03'), fila(RUBEN, 'Rubén', 4744.12, '2019-08-01', 'Obrero · Producción'), fila(RESTO, 'Resto', resto, '2000-01-01'), fila(XIMENA, 'Ximena', 4053.33, '2026-10-15')],
  '2026-11': [fila(LUCIA, 'Lucía', 14500, '2026-02-01'), fila(MARIO, 'Mario', 10500, '2010-05-03'), fila(RUBEN, 'Rubén', 4744.12, '2019-08-01', 'Obrero · Producción'), fila(RESTO, 'Resto', resto, '2000-01-01'), fila(XIMENA, 'Ximena', 7600, '2026-10-15'), fila(JORGE, 'Jorge', 670.08, '2026-11-01', 'Obrero · Producción')],
  '2026-12': [fila(LUCIA, 'Lucía', 14500, '2026-02-01'), fila(MARIO, 'Mario', 11000, '2010-05-03'), fila(RUBEN, 'Rubén', 4744.12, '2019-08-01', 'Obrero · Producción'), fila(RESTO, 'Resto', resto, '2000-01-01'), fila(XIMENA, 'Ximena', 7600, '2026-10-15'), fila(JORGE, 'Jorge', 670.08, '2026-11-01', 'Obrero · Producción'), fila(ROSA, 'Rosa', 670.08, '2026-12-01', 'Obrero · Producción')],
}
const periodos = Object.fromEntries(Object.entries(meses).map(([per, filas]) => [per, { estado: 'aprobada', congelada: { p: { smn: 3300, alicuota: 13 }, filas } }]))
periodos['2027-01'] = { estado: 'borrador' }
const ret = (id, nombre, ingreso, salida, motivoSalida, tipo = 'Administrativo') => ({ id, name: nombre, cargo: 'Vendedor', status: 'desvinculado', salida, motivoSalida,
  ficha: { ...fila(id, nombre, 0, ingreso, tipo).f, '1.11': `C${id}` } })
const PABLO = 11, SOFIA = 12, TOMAS = 13
const cols = [ret(PABLO, 'Pablo', '2019-03-03', '30 Jun 2026', 'Retiro voluntario del trabajador'), ret(SOFIA, 'Sofía', '2022-01-10', '15 Ago 2026', 'Inasistencia injustificada de más de seis días continuos'),
  ret(TOMAS, 'Tomás', '2020-05-05', '31 Jul 2026', undefined, 'Obrero · Producción'), ret(14, 'De otro año', '2015-01-01', '30 Jun 2023', 'Retiro voluntario del trabajador')]
const previos = { '2026-04': { filas: { C11: 6000 } }, '2026-05': { filas: { C11: 6000 } }, '2026-06': { filas: { C11: 6000, C12: 5000 } }, '2026-07': { filas: { C12: 5000 } }, '2026-08': { filas: { C12: 5000 } } }
const datos = { utilidad: 1000000, mesPago: '2027-01', retirados: 'entran', motivos: pr.TODOS_LOS_MOTIVOS }
const calc = (o = {}) => pr.calcularPrima('2026', { periodos, colaboradores: o.cols || cols, config: o.cfg || {}, previos: o.prev || previos, datos: { ...datos, ...(o.datos || {}) }, motivosElegidos: o.mot || {}, bolsaFija: o.bolsa ?? null })
const de = (c, id) => c.filas.find(r => r.persona.id === id)
const fueraDe = (c, id) => c.fuera.find(r => r.persona.id === id)
// Tomás no tiene sus meses: para el primer cálculo, sin él (motivo 2 desmarcado no lo saca: no tiene motivo).
const sinTomas = cols.filter(c => c.id !== TOMAS)
let c = calc({ cols: sinTomas })
eq('bolsa', c.bolsa, 250000); eq('suma al 100 %', c.costo, 326438.53); eq('porcentaje', c.pct, 76.58); eq('sin sobra', c.sobra, 0)
eq('Lucía al 100 %', de(c, LUCIA).al100, 13291.67); eq('Lucía prima', de(c, LUCIA).prima, 10178.76); eq('Lucía RC-IVA va a la tributaria', [de(c, LUCIA).rcModo, de(c, LUCIA).rcIva, de(c, LUCIA).liquido], ['tributaria', 0, 10178.76])
eq('Mario promedio (sueldo que cambió)', de(c, MARIO).promedio, 10500); eq('Mario prima', de(c, MARIO).prima, 8040.90)
eq('Rubén obrero', [de(c, RUBEN).tipo, de(c, RUBEN).prima], ['obr', 3633.05])
eq('Pablo promedio de abril a junio', [de(c, PABLO).meses.map(m => m.per), de(c, PABLO).promedio], [['2026-04', '2026-05', '2026-06'], 6000])
eq('Pablo', [de(c, PABLO).al100, de(c, PABLO).prima, de(c, PABLO).rcIva, de(c, PABLO).liquido], [3000, 2297.40, 298.66, 1998.74])
eq('Sofía', [de(c, SOFIA).motivo, de(c, SOFIA).al100, de(c, SOFIA).prima, de(c, SOFIA).rcIva, de(c, SOFIA).liquido], [7, 3125, 2393.13, 311.11, 2082.02])
eq('Ximena no entra', fueraDe(c, XIMENA)?.motivoFuera, 'No entra: 2 meses y 16 días en la gestión; el administrativo necesita 3 meses')
eq('el de otro año no aparece', !!(de(c, 14) || fueraDe(c, 14)), false)
eq('retirados de la gestión', c.retirados.map(x => x.c.id), [PABLO, SOFIA])
eq('cuántos van a la tributaria', c.suma.tributaria, 6)

// 3 · EL MES EN QUE NO TRABAJABA · regla fija
eq('Jorge entró el 01/11: octubre no cuenta', [de(c, JORGE).meses[0].origen, de(c, JORGE).n, de(c, JORGE).promedio], ['vacio', 2, 670.08])
eq('Jorge tiempo y al 100 %', [de(c, JORGE).tiempo.meses, de(c, JORGE).al100], [2, 111.68])
eq('Rosa entró el 01/12: solo diciembre', [de(c, ROSA).n, de(c, ROSA).tiempo.meses, de(c, ROSA).al100], [1, 1, 55.84])

// 4 · EL TOPE Y LA SEGUNDA PRIMA (D1)
const c2 = calc({ cols: sinTomas, datos: { utilidad: 2000000 } })
eq('con 2 millones: 100 %', [c2.bolsa, c2.pct, c2.sobra], [500000, 100, 173561.47])
eq('Lucía al 100 % cobra un sueldo × tiempo', de(c2, LUCIA).prima, 13291.67)
const seg = calc({ cols: sinTomas, datos: { utilidad: 2000000 }, bolsa: c2.sobra })
eq('segunda prima: 53,16 %', [seg.bolsa, seg.pct, seg.sobra], [173561.47, 53.16, 0])
eq('segunda prima de Lucía', de(seg, LUCIA).prima, 7065.85)
eq('utilidad 0 → 0 %', calc({ cols: sinTomas, datos: { utilidad: 0 } }).pct, 0)

// 5 · LOS RETIRADOS POR MOTIVO (D4 y D4b)
const sinSiete = calc({ cols: sinTomas, datos: { motivos: pr.TODOS_LOS_MOTIVOS.filter(m => m !== 7) } })
eq('motivo 7 desmarcado: Sofía fuera', fueraDe(sinSiete, SOFIA)?.motivoFuera, 'No entra: motivo 7, desmarcado al generar')
eq('y el porcentaje sube', sinSiete.pct, 77.32)
const sinRet = calc({ cols: sinTomas, datos: { retirados: 'no' } })
eq('no entran los retirados', [!!fueraDe(sinRet, PABLO), !!fueraDe(sinRet, SOFIA), sinRet.filas.some(r => r.retirado)], [true, true, false])
const ninguno = calc({ cols: sinTomas, datos: { motivos: [] } })
eq('ningún motivo marcado: ningún retirado con motivo', ninguno.filas.filter(r => r.retirado).length, 0)
// Tomás: sin motivo, entra; su motivo se elige en la fila.
const conTomas = calc({ prev: { ...previos, '2026-05': { filas: { C11: 6000, C13: 4200 } }, '2026-06': { filas: { C11: 6000, C12: 5000, C13: 4200 } }, '2026-07': { filas: { C12: 5000, C13: 4200 } } } })
eq('Tomás sin motivo entra', [!!de(conTomas, TOMAS), de(conTomas, TOMAS).motivo, de(conTomas, TOMAS).obs.some(o => o.startsWith('Falta su motivo'))], [true, null, true])
eq('Tomás con sus meses de mayo a julio', [de(conTomas, TOMAS).promedio, de(conTomas, TOMAS).tiempo.meses, de(conTomas, TOMAS).al100], [4200, 7, 2450])
const elegido = calc({ mot: { [TOMAS]: 2 }, prev: conTomas && { ...previos, '2026-05': { filas: { C11: 6000, C13: 4200 } }, '2026-06': { filas: { C11: 6000, C12: 5000, C13: 4200 } }, '2026-07': { filas: { C12: 5000, C13: 4200 } } } })
eq('motivo elegido en la fila', [de(elegido, TOMAS).motivo, de(elegido, TOMAS).motivoElegido], [2, true])
const elegidoFuera = calc({ mot: { [TOMAS]: 9 }, datos: { motivos: [1, 2, 3, 7, 10] } })
eq('motivo elegido desmarcado: no entra', fueraDe(elegidoFuera, TOMAS)?.motivoFuera, 'No entra: motivo 9, desmarcado al generar')
const faltaTomas = calc()
eq('Tomás sin sus meses: falta', [de(faltaTomas, TOMAS).falta, de(faltaTomas, TOMAS).prima, faltaTomas.suma.faltan], [true, 0, 1])
eq('lo que se propone la 2.ª vez', pr.datosPropuestos({ 2026: { datos: { retirados: 'entran', motivos: [1, 2, 3, 10] } } }, '2027').motivos, [1, 2, 3, 10])
eq('la primera vez: todos marcados', pr.datosPropuestos({}, '2026').motivos.length, 10)

// 6 · EL RC-IVA DEL RETIRADO CON SALDO A FAVOR, Y QUIEN SE RETIRÓ DESPUÉS DEL CIERRE
const conSaldo = { ...periodos, '2026-03': { estado: 'aprobada', congelada: { p: {}, filas: [{ persona: { id: PABLO }, rc: { siguiente: 100 } }] } } }
const cs = pr.calcularPrima('2026', { periodos: conSaldo, colaboradores: sinTomas, config: {}, previos, datos })
eq('Pablo usa su saldo a favor', [de(cs, PABLO).rc.impuesto, de(cs, PABLO).rc.usado, de(cs, PABLO).rcIva, de(cs, PABLO).liquido], [298.66, 100, 198.66, 2098.74])
const despues = calc({ cols: [...sinTomas, { id: MARIO, status: 'desvinculado', salida: '15 Ene 2027' }] })
eq('Mario se retiró después del cierre: cobra y RC-IVA directo', [!!de(despues, MARIO), de(despues, MARIO).rcModo, de(despues, MARIO).rcIva], [true, 'directo', 1045.32])

// 7 · LO QUE LLEGA AL RC-IVA DE SUELDOS
const aprob = { estado: 'aprobada', datos, congelada: pr.congelarPrima(c) }
const otros = pr.otrosIngresosPorMes({ 2026: aprob, 2025: { estado: 'borrador', datos } })
eq('otros ingresos en enero', Object.keys(otros), ['2027-01']); eq('Lucía 10.178,76 en enero', otros['2027-01'][LUCIA], { monto: 10178.76, concepto: 'Prima 2026' })
eq('el retirado no va a sueldos', otros['2027-01'][PABLO], undefined)
const conSeg = pr.otrosIngresosPorMes({ 2026: aprob, '2026-2': { estado: 'aprobada', segunda: true, de: '2026', datos, congelada: pr.congelarPrima(seg) } })
eq('primera y segunda en el mismo mes se suman', conSeg['2027-01'][LUCIA], { monto: 10178.76 + 7065.85, concepto: 'Prima 2026 y Segunda prima 2026' })

// 8 · LO QUE SE PUEDE GENERAR
eq('meses de pago', pr.mesesDePago(periodos, '2026', 12), ['2027-01'])
eq('requisitos ok', pr.requisitosPrima('2026', 12, periodos, {}).puede, true)
eq('sin diciembre aprobado', pr.requisitosPrima('2026', 12, { ...periodos, '2026-12': { estado: 'revision' } }, {}).bloqueo, 'Primero hay que aprobar la planilla de sueldos de diciembre de 2026, el mes de cierre')
eq('sin cierre: vacío', pr.calcularPrima('2026', { periodos: { ...periodos, '2026-12': { estado: 'revision' } }, colaboradores: cols, datos }).filas.length, 0)
eq('octubre de antes de Souly', pr.requisitosPrima('2026', 12, { '2026-11': periodos['2026-11'], '2026-12': periodos['2026-12'] }, { '2026-10': { filas: { a: 1 } } }).meses[0].estado, 'previo')

// 9 · CONGELAR, LA OVT, LA PLANILLA INTERNA Y LA BOLETA
const cong = pr.leerCongeladaPrima(pr.congelarPrima(c))
eq('congelada guarda el porcentaje', [cong.pct, cong.filas.length, !!cong.filas[0].ref], [76.58, c.filas.length, true])
const ovt = pr.planillaOVTPrima(cong.filas, cong.p)
const oP = ovt.filas.find(x => x.persona.id === PABLO).valores, oL = ovt.filas.find(x => x.persona.id === LUCIA).valores
eq('OVT 34 columnas', oL.length, 34)
eq('OVT Pablo: fecha y motivo de retiro', [oP[15], oP[16]], ['30/06/2026', '1'])
eq('OVT Lucía: sin retiro', [oL[15], oL[16]], ['', ''])
eq('OVT: promedio, meses y prima', [oL[31], oL[32], oL[33]], ['14500', '11', '10178.76'])
eq('OVT Sofía: meses con decimales', ovt.filas.find(x => x.persona.id === SOFIA).valores[32], '7.5')
eq('OVT del retirado sin motivo: error', pr.planillaOVTPrima(pr.leerCongeladaPrima(pr.congelarPrima(conTomas)).filas, {}).conErrores.some(x => x.persona.id === TOMAS && x.errores.some(e => e.includes('motivo de retiro'))), true)
const int = ci.armarPlanillaInterna(cong.filas, pr.COLUMNAS_FIJAS_PRIMA, ['sucursal', 'unidad'])
eq('interna: fijas + elegidas', int.titulos, ['Nro', 'Carnet', 'Nombre', 'Cargo', 'Ingreso', 'Retiro', 'Promedio', 'Tiempo (meses)', 'Al 100 %', 'Prima', 'RC-IVA', 'Líquido pagable', 'Sucursal', 'Unidad organizacional (área)'])
eq('interna: fila de Sofía', int.datos[cong.filas.findIndex(r => r.persona.id === SOFIA)].slice(5, 12), ['15/08/2026 · motivo 7', '5000', '7.5', '3125', '2393.13', '311.11', '2082.02'])
eq('interna: columnas elegidas al final', int.datos[0].slice(-2), ['Central', 'Ventas'])
eq('interna: sin elegir, solo las fijas', ci.armarPlanillaInterna(cong.filas, pr.COLUMNAS_FIJAS_PRIMA, []).titulos.length, 12)
const b = pr.datosBoletaPrima(de(c, SOFIA), { clave: '2026', info: {}, pct: 76.58, empresa: { nombre: 'FarmaVida' }, enLetras: bol.enLetras, mesPago: '2027-01' })
eq('boleta de Sofía', [b.mes, b.ingresos[0].monto, b.descuentos[0].monto, b.liquido, b.codigo], ['prima 2026', 2393.13, 311.11, 2082.02, 'PR-2026-12'])
const bL = pr.datosBoletaPrima(de(c, LUCIA), { clave: '2026', info: {}, pct: 76.58, empresa: {}, enLetras: bol.enLetras, mesPago: '2027-01' })
eq('boleta de Lucía: sin descuentos y con la nota', [bL.descuentos.length, bL.nota], [0, 'El RC-IVA de esta prima se calcula en la planilla de sueldos de enero.'])
eq('título de la segunda prima', pr.tituloPrima('2026-2', { segunda: true, de: '2026' }), 'Segunda prima 2026')
eq('boleta HTML con la nota', bol.boletaHTML(bL, {}).includes('planilla de sueldos de enero'), true)

// ── Revisión de los 35 casos con Fabiola (S14, 14/11/2026) ──
{
  // El monto a repartir que entrega contabilidad; la utilidad vieja se lee como su 25 %
  const cm = calc({ cols: sinTomas, datos: { utilidad: undefined, monto: '250000' } })
  const cu = calc({ cols: sinTomas })
  eq('monto a repartir = la bolsa', [cm.bolsa, cm.monto, cm.pct], [250000, 250000, cu.pct])
  eq('utilidad vieja = su 25 %', [cu.bolsa, cu.monto], [250000, 250000])
  eq('sin monto: 0 %', calc({ cols: sinTomas, datos: { utilidad: undefined, monto: '' } }).pct, 0)
  // Cualquier mes de cierre
  eq('cierre en agosto', [pr.normalizarConfigPrima({ cierre: 8 }).cierre, pr.mesesBase('2026', 8), pr.rangoGestion('2026', 8).inicio, pr.nombreCierre(8)], [8, ['2026-06', '2026-07', '2026-08'], '2025-09-01', 'Agosto'])
  eq('cierre inválido → diciembre', pr.normalizarConfigPrima({ cierre: 0 }).cierre, 12)
  // Los motivos 4 a 9 entran con aviso
  eq('Sofía (motivo 7) entra con aviso', [!!de(cu, SOFIA), de(cu, SOFIA).obs.some(o => /motivos del 4 al 9/.test(o))], [true, true])
  eq('Pablo (motivo 1) sin ese aviso', de(cu, PABLO).obs.some(o => /motivos del 4 al 9/.test(o)), false)
  // No retener el 13 % a quien presentó el Formulario 110
  const cs = pr.calcularPrima('2026', { periodos, colaboradores: sinTomas, config: {}, previos, datos, sinRetencion: { [PABLO]: true } })
  eq('Pablo sin retención', [de(cs, PABLO).rcIva, de(cs, PABLO).liquido, de(cs, PABLO).prima, de(cs, PABLO).rc.sinRetencion], [0, de(cu, PABLO).prima, de(cu, PABLO).prima, true])
  eq('sin retención no toca a Sofía', de(cs, SOFIA).rcIva, de(cu, SOFIA).rcIva)
  // La boleta habla de crédito fiscal
  eq('boleta: crédito fiscal, no saldo a favor', JSON.stringify(pr.datosBoletaPrima({ ...de(cu, PABLO), rc: { ...de(cu, PABLO).rc, usado: 10, impuesto: 20 }, rcIva: 10 }, { clave: '2026', pct: 50, enLetras: () => '' }).descuentos).includes('crédito fiscal'), true)
}

// 9b · YA TRABAJABA Y NO FIGURA EN UN MES APROBADO: como el aguinaldo, ese mes no cuenta
const sinOct = { ...periodos, '2026-10': { estado: 'aprobada', congelada: { p: {}, filas: meses['2026-10'].filter(r => r.persona.id !== MARIO) } } }
const cso = pr.calcularPrima('2026', { periodos: sinOct, colaboradores: sinTomas, previos, datos })
eq('Mario sin octubre: no se calcula y frena (S14, P6)', [de(cso, MARIO).meses[0].origen, de(cso, MARIO).al100, de(cso, MARIO).falta, de(cso, MARIO).noFigura.join(), de(cso, MARIO).obs[0]?.startsWith('No figura en la planilla aprobada de octubre')], ['noFigura', 0, true, '2026-10', true])

// 10 · ESCALA: 2.500 personas
const muchas = Array.from({ length: 2500 }, (_, i) => fila(1000 + i, `P${i}`, 5000 + i, '2015-01-01'))
const perM = Object.fromEntries(['2026-10', '2026-11', '2026-12'].map(p => [p, { estado: 'aprobada', congelada: { p: {}, filas: muchas } }]))
const t0 = Date.now(); const cm = pr.calcularPrima('2026', { periodos: perM, colaboradores: [], datos: { ...datos, utilidad: 20000000 } })
eq('2.500 personas', cm.filas.length, 2500); eq('2.500 en menos de 2 s', Date.now() - t0 < 2000, true)

console.log(`${ok} bien · ${mal} mal`)
if (fallas.length) console.log(fallas.join('\n'))
await server.close()
process.exit(mal ? 1 : 0)

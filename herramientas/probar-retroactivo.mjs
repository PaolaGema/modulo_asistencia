/* PRUEBAS DEL RETROACTIVO (13/11/2026): los casos que Fabiola revisó el 01/11 (sesión 13) y los del
   HTML para ella del 13/11. Decreto de ejemplo de 2027: mínimo 3.300 → 3.500 y +5 % al haber, rige
   desde enero y se paga con el haber nuevo desde mayo (se deben enero a abril).
     Mario 2.116,00 y Gestora 269,00 · Natalia 720 · Gabriel 800 · Lucía 2.900 y Solidario 33,36 ·
     Fernando 873, Gestora 111,00, 13 % sobre el neto 99,06 y líquido 662,94 · Valeria 506,67.
   Correr con: node herramientas/probar-retroactivo.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const re = await server.ssrLoadModule('/src/data/remuneracion/retroactivo.js')
const pl = await server.ssrLoadModule('/src/data/remuneracion/planilla.js')
const pg = await server.ssrLoadModule('/src/data/remuneracion/parametrosGenerales.js')
const bo = await server.ssrLoadModule('/src/data/remuneracion/bonos.js')
const de = await server.ssrLoadModule('/src/data/remuneracion/descuentos.js')
const rc = await server.ssrLoadModule('/src/data/remuneracion/rcIva.js')
const ap = await server.ssrLoadModule('/src/data/remuneracion/aportesPatronales.js')
const bol = await server.ssrLoadModule('/src/data/remuneracion/boletas.js')
let ok = 0, mal = 0; const fallas = []
const eq = (nombre, got, esp) => { const g = JSON.stringify(got), e = JSON.stringify(esp); if (g === e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }

const guardados = {
  baseAnio: 360, baseMes: 30, smn: [{ valor: 3300, desde: '2026-01-01' }], multiplicadores: bo.MULTIPLICADOR_INICIAL, escalas: bo.ESCALA_INICIAL,
  gestora: de.APORTE_GESTORA_INICIAL, topes: de.TOPE_INICIAL, solidario: de.TRAMOS_SOLIDARIO_INICIAL, alicuotas: rc.ALICUOTA_INICIAL, clasificaciones: [],
  cajaPatronal: ap.APORTE_CAJA_INICIAL, gestoraPatronal: ap.APORTE_PATRONAL_GESTORA_INICIAL, descuentosConfig: undefined,
}
const MESES = ['2027-01', '2027-02', '2027-03', '2027-04']
const pDe = per => pl.parametrosDelPeriodo(per, guardados)
eq('mínimo de enero', pDe('2027-01').smn, 3300)

/* La gente. `pct` es el % del bono de antigüedad que trae la fila de la planilla aprobada. */
const ficha = (ci, ingreso, extra = {}) => ({ '1.11': ci, '3.25': ingreso, '3.43': 'si', '3.73': 'si', '3.12': 'Administrativo', '3.45': `NUA${ci}`, ...extra })
const gente = [
  { id: 1, name: 'Mario', haber: 6500, pct: 34, ingreso: '2010-05-03' },
  { id: 2, name: 'Natalia', haber: 3320, pct: 0, ingreso: '2025-06-01' },
  { id: 3, name: 'Gabriel', haber: 3300, pct: 0, ingreso: '2025-06-01' },
  { id: 4, name: 'Lucía', haber: 14500, pct: 0, ingreso: '2026-02-01' },
  { id: 5, name: 'Fernando', haber: 4500, pct: 11, ingreso: '2020-01-15', retiro: '2027-03-31' },
  { id: 6, name: 'Valeria', haber: 3300, pct: 0, ingreso: '2027-02-15' },
  { id: 7, name: 'Gerente', haber: 20000, pct: 11, ingreso: '2020-01-01' },
  { id: 8, name: 'Ana', haber: 5000, pct: 0, ingreso: '2024-01-01', retiro: '2027-05-15' },
]
const salida = iso => { const M = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']; return `${iso.slice(8, 10)} ${M[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` }
const cols = gente.map(g => ({ id: g.id, name: g.name, cargo: 'Cargo', status: g.retiro ? 'desvinculado' : 'activo', ...(g.retiro ? { salida: salida(g.retiro) } : {}), ficha: ficha(`C${g.id}`, g.ingreso, { '3.65': String(g.haber) }) }))
const filaDe = (g, per) => {
  const p = pDe(per)
  if (g.ingreso > pl.finDePeriodo(per) || (g.retiro && g.retiro < `${per}-01`)) return null
  const dias = pl.diasPorIngreso(g.ingreso, p)
  const haberGanado = Math.round(g.haber / 30 * dias * 100) / 100
  const bono = Math.round(p.smn * p.multiplicador * g.pct) / 100
  return { persona: { id: g.id, name: g.name }, haber: g.haber, dias, pctBono: g.pct, totalGanado: Math.round((haberGanado + bono) * 100) / 100, datos: { aportaGestora: true }, f: (cols.find(c => c.id === g.id) || { ficha: ficha(`C${g.id}`, g.ingreso) }).ficha }
}
const periodos = Object.fromEntries(MESES.map(per => [per, { estado: 'aprobada', congelada: { p: pDe(per), filas: gente.map(g => filaDe(g, per)).filter(Boolean) } }]))
periodos['2027-05'] = { estado: 'borrador' }
const datos = { ...re.datosIniciales('2027'), smnNuevo: '3500', pct: '5', mesPago: '2027-05' }
const calc = (o = {}) => re.calcularRetroactivo('2027', { periodos: o.periodos || periodos, colaboradores: o.cols || cols, config: o.cfg || {}, previos: o.previos || {}, datos: { ...datos, ...(o.datos || {}) }, guardados })
const filaR = (c, id) => c.filas.find(r => r.persona.id === id)

eq('meses debidos', re.mesesDebidos(datos), MESES)
eq('sin «se paga desde» después de «rige desde»', re.mesesDebidos({ rigeDesde: '2027-05', pagaDesde: '2027-05' }), [])
eq('mes de pago: mayo abierto', re.mesesDePagoRetro(periodos, MESES), ['2027-05'])
eq('requisitos ok', re.requisitosRetro(datos, periodos).puede, true)
eq('requisito: mínimo', re.requisitosRetro({ ...datos, smnNuevo: '' }, periodos).bloqueo, 'Escriba el salario mínimo nuevo')
eq('requisito: mes abierto', re.requisitosRetro(datos, { ...periodos, '2027-03': { estado: 'borrador' } }).puede, false)

let c = calc()
const M = filaR(c, 1)
eq('Mario · haber por mes', M.meses[0].difHaber, 325); eq('Mario · bono por mes', M.meses[0].difBono, 204)
eq('Mario · retroactivo', M.retro, 2116); eq('Mario · Gestora mes por mes y por parte', M.gestora, 269); eq('Mario · partes de enero', M.meses[0].partes.map(x => x.monto), [52.9, 9.05, 2.65, 2.65])
eq('Mario · sin solidario', M.solidario, 0); eq('Mario · tributaria', M.rcModo, 'tributaria'); eq('Mario · neto a otros ingresos', M.neto, 1847)
eq('Mario · Caja de la empresa', M.caja, 211.6); eq('Mario · haber nuevo', [M.haberAntes, M.haberDespues], [6500, 6825])
eq('Natalia sube al mínimo', filaR(c, 2).retro, 720); eq('Natalia · aviso del mínimo', filaR(c, 2).obs.some(o => /debajo del mínimo/.test(o)), true)
eq('Gabriel', filaR(c, 3).retro, 800)
const L = filaR(c, 4)
eq('Lucía · retroactivo', L.retro, 2900); eq('Lucía · Solidario mes por mes', L.solidario, 33.36); eq('Lucía · Gestora mes por mes (92,16 × 4)', L.gestora, 368.64)
const F = filaR(c, 5)
eq('Fernando · tres meses', F.n, 3); eq('Fernando · retroactivo', F.retro, 873); eq('Fernando · Gestora', F.gestora, 111)
eq('Fernando · 13 % sobre el neto', F.rcIva, 99.06); eq('Fernando · líquido', F.liquido, 662.94); eq('Fernando · directo', F.rcModo, 'directo')
eq('Valeria · desde el 15/02', filaR(c, 6).retro, 506.67); eq('Valeria · febrero', filaR(c, 6).meses[1].difHaber, 106.67)
eq('Ana · se retira después del decreto: entra', filaR(c, 8)?.retro, 1000); eq('Ana · aviso D5', filaR(c, 8).obs.some(o => /después del decreto/.test(o)), true)
eq('Ana · 13 % directo', filaR(c, 8).rcModo, 'directo')
eq('Gerente con incremento', filaR(c, 7).retro, 4264)

// D3 · al gerente no se le sube el haber: solo la diferencia del bono de antigüedad (200 × 3 × 11 % × 4)
c = calc({ cfg: { sinIncremento: { 7: { cuando: 'x' } } } })
eq('Gerente sin incremento: solo el bono', filaR(c, 7).retro, 264); eq('Gerente · haber nuevo igual', filaR(c, 7).haberDespues, 20000)
eq('Gerente · aviso', filaR(c, 7).obs.some(o => /No recibe el incremento/.test(o)), true)
// Sin incremento y sin bono: no se le debe nada
c = calc({ cfg: { sinIncremento: { 4: { cuando: 'x' } } } })
eq('Lucía sin incremento: fuera', !!c.fuera.find(x => x.persona.id === 4 && /no se le debe nada/.test(x.motivoFuera)), true)

// D2 · solo la planilla de diciembre anterior (por la ficha: no hay diciembre de 2026 en Souly)
c = calc({ datos: { quienEntra: 'diciembre' } })
eq('D2 diciembre: Valeria no entra', !!c.fuera.find(x => x.persona.id === 6), true); eq('D2 diciembre: Mario sí', !!filaR(c, 1), true)

// Los meses de antes de Souly (Excel con el haber básico)
const soloEnero = { '2027-01': undefined }
const perSin = Object.fromEntries(Object.entries(periodos).filter(([k]) => !(k in soloEnero)))
c = calc({ periodos: perSin })
eq('falta enero: Mario sin retroactivo', filaR(c, 1).falta, true); eq('falta enero · aviso', filaR(c, 1).obs.some(o => /Falta su haber básico de enero/.test(o)), true)
c = calc({ periodos: perSin, previos: { '2027-01': { filas: { C1: 6500, C2: 3320, C3: 3300, C4: 14500, C5: 4500, C7: 20000, C8: 5000 } } } })
eq('enero del Excel: Mario igual', filaR(c, 1).retro, 2116); eq('enero del Excel: Mario Gestora igual', filaR(c, 1).gestora, 269)
eq('enero del Excel: origen', filaR(c, 1).meses[0].origen, 'previo')

// No figura en la planilla aprobada aunque trabajaba
const perSinMario = { ...periodos, '2027-02': { ...periodos['2027-02'], congelada: { ...periodos['2027-02'].congelada, filas: periodos['2027-02'].congelada.filas.filter(r => r.persona.id !== 1) } } }
c = calc({ periodos: perSinMario })
eq('Mario sin febrero: 3 meses', filaR(c, 1).n, 3); eq('Mario sin febrero · aviso', filaR(c, 1).obs.some(o => /No figura en la planilla aprobada de febrero/.test(o)), true)

// ── Revisión de los 35 casos con Fabiola (S14, 14/11/2026) ──
// R8: quien ya trabajaba y no figura no se calcula y frena
eq('R8 · Mario sin febrero: no figura y frena', [filaR(c, 1).falta, filaR(c, 1).noFigura, filaR(c, 1).retro, c.suma.noFiguran], [true, ['2027-02'], 0, 1])
// R10: se retiró el 20/02 y la planilla de febrero no lo trae: cuenta por sus días con el haber de la ficha
{
  const alv = { id: 11, name: 'Álvaro', haber: 7700, pct: 18, ingreso: '2018-01-08', retiro: '2027-02-20' }
  const colsAlv = [...cols, { id: 11, name: 'Álvaro', cargo: 'Cargo', status: 'desvinculado', salida: salida(alv.retiro), ficha: ficha('C11', alv.ingreso, { '3.65': '7700' }) }]
  const perAlv = { ...periodos, '2027-01': { ...periodos['2027-01'], congelada: { ...periodos['2027-01'].congelada, filas: [...periodos['2027-01'].congelada.filas, filaDe(alv, '2027-01')] } } }
  const cA = calc({ periodos: perAlv, cols: colsAlv })
  const A10 = filaR(cA, 11)
  eq('R10 · Álvaro: febrero de la ficha por 20 días', [A10.meses[1].origen, A10.meses[1].dias, A10.meses[1].difHaber, A10.meses[1].difBono, A10.meses[1].retro], ['retiro', 20, 256.67, 108, 364.67])
  eq('R10 · Álvaro: 857,67 y no frena', [A10.retro, A10.falta, A10.noFigura], [857.67, false, []])
  const sinHaber = colsAlv.map(x => (x.id === 11 ? { ...x, ficha: { ...x.ficha, '3.65': '' } } : x))
  eq('R10 · sin haber en la ficha: falta', filaR(calc({ periodos: perAlv, cols: sinHaber }), 11).falta, true)
}
// Ya recibió un incremento mayor desde marzo: desde ahí solo el bono
{
  const cY = re.calcularRetroactivo('2027', { periodos, colaboradores: cols, config: {}, previos: {}, datos, guardados, yaSubio: { 1: '2027-03' } })
  const MY = filaR(cY, 1)
  eq('ya subió desde marzo · por mes', MY.meses.map(m => [m.retro, m.sube]), [[529, true], [529, true], [204, false], [204, false]])
  eq('ya subió desde marzo · total y aviso', [MY.retro, MY.yaSubioDesde, MY.obs.some(o => /Desde marzo ya recibió/.test(o))], [1466, '2027-03', true])
  eq('ya subió con un mes fuera de los que se deben: se ignora', filaR(re.calcularRetroactivo('2027', { periodos, colaboradores: cols, config: {}, previos: {}, datos, guardados, yaSubio: { 1: '2027-07' } }), 1).retro, 2116)
}
// R11 y no retener el 13 % con el Formulario 110
{
  const c0 = calc()
  eq('R11 · Ana: aviso del mes de pago', filaR(c0, 8).obs.some(o => /Se retira en mayo, el mes de pago/.test(o)), true)
  eq('R11 · Ana: ya no dice «supuesto»', filaR(c0, 8).obs.some(o => /supuesto/.test(o)), false)
  const cS = re.calcularRetroactivo('2027', { periodos, colaboradores: cols, config: {}, previos: {}, datos, guardados, sinRetencion: { 8: true } })
  eq('sin retención · Ana', [filaR(cS, 8).rcIva, filaR(cS, 8).liquido, filaR(cS, 8).rc.sinRetencion, filaR(cS, 8).obs.some(o => /mes de pago/.test(o))], [0, 872.88, true, false])
  eq('sin retención no toca a quien sigue', filaR(re.calcularRetroactivo('2027', { periodos, colaboradores: cols, config: {}, previos: {}, datos, guardados, sinRetencion: { 1: true } }), 1).rcModo, 'tributaria')
}

// El tope de 60 mínimos con el mínimo nuevo (210.000): Andrés gana 250.000
const andres = { id: 9, name: 'Andrés', haber: 250000, pct: 0, ingreso: '2026-01-01' }
const colsA = [...cols, { id: 9, name: 'Andrés', cargo: 'Gerente', status: 'activo', ficha: ficha('C9', andres.ingreso, { '3.65': '250000' }) }]
const perA = Object.fromEntries(Object.entries(periodos).map(([k, v]) => [k, v.estado === 'aprobada' ? { ...v, congelada: { ...v.congelada, filas: [...v.congelada.filas, filaDe(andres, k)] } } : v]))
c = calc({ periodos: perA, cols: colsA })
const A = filaR(c, 9)
eq('Andrés · retroactivo', A.retro, 50000); eq('Andrés · vejez solo hasta el techo nuevo', A.meses[0].partes[0].monto, 0)
eq('Andrés · riesgo común sin tope', A.meses[0].partes[1].monto, 213.75)

// Lo que llega al RC-IVA de sueldos
c = calc()
const retros = { 2027: { estado: 'aprobada', datos: { mesPago: '2027-05' }, congelada: re.congelarRetro(c) } }
const oi = re.otrosIngresosRetro(retros)
eq('otros ingresos de Mario en mayo', oi['2027-05'][1], { monto: 1847, concepto: 'Retroactivo 2027' })
eq('Fernando no va a otros ingresos', oi['2027-05'][5], undefined)
const junto = re.juntarOtrosIngresos({ '2027-05': { 1: { monto: 100, concepto: 'Prima 2026' } } }, oi)
eq('prima y retroactivo el mismo mes', junto['2027-05'][1], { monto: 1947, concepto: 'Prima 2026 y Retroactivo 2027' })

// El haber nuevo a la ficha
const fichaHoy = cols.map(x => (x.id === 3 ? { ...x, ficha: { ...x.ficha, '3.65': '3400' } } : x))
const h = re.haberesParaLaFicha(c.filas, fichaHoy)
eq('a la ficha: Mario', h.van.find(x => x.r.persona.id === 1)?.despues, 6825)
eq('a la ficha: Gabriel no, alguien lo cambió', /alguien lo cambió/.test(h.quedan.find(x => x.r.persona.id === 3)?.porque || ''), true)
eq('a la ficha: Fernando no', h.van.some(x => x.r.persona.id === 5), false)

// El haber en la ficha, con coma decimal (con punto se leería mal)
eq('haber entero a la ficha', re.haberParaFicha(6825), '6825'); eq('haber con decimales a la ficha', re.haberParaFicha(5995.5), '5995,50')
eq('se lee igual que lo escribe', re.leerHaberFicha(re.haberParaFicha(5995.5)), 5995.5)

// La boleta
const b = re.datosBoletaRetro(filaR(c, 5), { gestion: '2027', enLetras: bol.enLetras, mesPago: '2027-05', meses: MESES })
eq('boleta · meses de Fernando (se fue en marzo)', b.persona.tiempo, '3 meses (enero a marzo)')
const conMeses = per => ({ ...filaR(c, 5), meses: filaR(c, 5).meses.map(m => ({ ...m, cuenta: per.includes(m.per) })) })
eq('boleta · un solo mes', re.datosBoletaRetro(conMeses(['2027-01']), { gestion: '2027', enLetras: bol.enLetras, mesPago: '2027-05' }).persona.tiempo, '1 mes (enero)')
eq('boleta · meses salteados', re.datosBoletaRetro(conMeses(['2027-01', '2027-04']), { gestion: '2027', enLetras: bol.enLetras, mesPago: '2027-05' }).persona.tiempo, '2 meses (enero y abril)')
eq('boleta · la nota del RC-IVA lleva el año', /mayo de 2027/.test(re.datosBoletaRetro(filaR(c, 1), { gestion: '2027', enLetras: bol.enLetras, mesPago: '2027-05' }).nota), true)
eq('requisito: mínimo negativo', re.requisitosRetro({ ...datos, smnNuevo: '-100' }, periodos).bloqueo, 'El salario mínimo nuevo tiene que ser mayor a cero')
eq('a la ficha: el monto de «alguien lo cambió» con formato', /3\.400,00/.test(h.quedan.find(x => x.r.persona.id === 3)?.porque || ''), true)
eq('boleta · total', b.totalGanado, 873); eq('boleta · descuentos', b.descuentos.map(x => x.monto), [111, 99.06]); eq('boleta · líquido', b.liquido, 662.94)

// Los meses después del primero en Souly no van por Excel: falta su planilla
const perDemo = { '2026-10': { estado: 'aprobada', congelada: { p: pDe('2026-10'), filas: [] } }, '2027-01': { estado: 'borrador' } }
eq('2027: enero abierto bloquea', re.requisitosRetro({ ...datos }, perDemo).puede, false)
eq('2027: febrero falta', re.requisitosRetro({ ...datos }, perDemo).meses[1].estado, 'falta')
eq('2026: todo de antes de Souly', re.requisitosRetro({ ...datos, rigeDesde: '2026-01', pagaDesde: '2026-05' }, perDemo).meses.map(m => m.estado), ['antes', 'antes', 'antes', 'antes'])
eq('gestión propuesta en la demo', re.gestionPropuesta(perDemo), '2026')
eq('gestión propuesta con enero a abril aprobados', re.gestionPropuesta(periodos), '2027')

console.log(`${ok} bien · ${mal} mal`)
if (fallas.length) console.log(fallas.join('\n'))
await server.close()
process.exit(mal ? 1 : 0)

/* PRUEBAS DEL FINIQUITO (24/11/2026, aviso 11): la fórmula sin términos en cero, el aguinaldo
   «ya se pagó» (solo en diciembre) y el aviso de los sueldos que faltan. Se corre desde la raíz:
   node herramientas/probar-finiquito.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const R = await server.ssrLoadModule('/src/data/remuneracion/retiros.js')
let ok = 0, mal = 0
const eq = (n, g, e) => { const G = JSON.stringify(g), E = JSON.stringify(e); if (G === E) ok++; else { mal++; console.log('MAL', n, '\n  obtuvo', G, '\n  esperaba', E) } }
const per = (ing) => ({ id: 1, name: 'X', ficha: { '3.25': ing } })
const prom = fr => R.mesesDelPromedio(fr).map(p => ({ per: p, monto: 6000, de: 'planilla' }))
const fin = (ing, fr, motivo = 1, ajustes = {}) => R.calcularFiniquito({ persona: per(ing), retiro: { fechaRetiro: fr, motivo, ajustes }, promedioMeses: prom(fr), diasVacacion: 0 })
const L = (f, k) => f.lineas.find(l => l.k === k)
// Desde el 09/12/2026 se cuenta el último día trabajado (Israel): del 15/11/2021 al 14/11/2026 son 5 años justos.
// 1. Fórmula sin términos en cero: 5 años exactos
let f = fin('2021-11-15', '2026-11-14'); eq('5 años exactos: fórmula', L(f, 'indem').formula, '5 años, 0 días: 6.000,00 × 5 = 30.000,00'); eq('5 años: monto', L(f, 'indem').monto, 30000)
// 2. Solo meses y días
f = fin('2026-03-01', '2026-11-15'); eq('8 meses 15 días: fórmula', L(f, 'indem').formula, '8 meses, 15 días: 6.000,00 ÷ 12 × 8 + 6.000,00 ÷ 360 × 15 = 4.250,00')
// 3. Aguinaldo fuera de diciembre: va, sin aviso
f = fin('2020-01-01', '2026-11-30'); eq('nov: aguinaldo va', L(f, 'aguinaldo').monto > 0, true); eq('nov: sin aviso de diciembre', f.avisos.some(a => a.includes('diciembre')), false)
// 4. Diciembre: aviso; marcado «ya se pagó» → 0, texto correcto, sin aviso
f = fin('2020-01-01', '2026-12-15'); eq('dic: aviso', f.avisos.some(a => a.includes('Ya se pagó')), true)
const conAg = f.ingresos
f = fin('2020-01-01', '2026-12-15', 1, { aguinaldo: false }); eq('dic ya pagado: 0', L(f, 'aguinaldo').monto, 0); eq('dic ya pagado: texto', L(f, 'aguinaldo').formula, 'Ya se pagó en la planilla de aguinaldo: no va en el finiquito'); eq('dic ya pagado: sin aviso', f.avisos.some(a => a.includes('diciembre')), false)
eq('dic ya pagado: baja el total en lo del aguinaldo', Math.round((conAg - f.ingresos) * 100) / 100, L(fin('2020-01-01', '2026-12-15'), 'aguinaldo').monto)
// 5. Desmarcar (null) vuelve a la regla de fábrica
f = fin('2020-01-01', '2026-12-15', 1, { aguinaldo: null }); eq('null = de fábrica', L(f, 'aguinaldo').monto > 0, true)
// 6. Menos de 90 días: texto «Menos de 90 días»
f = fin('2026-10-01', '2026-11-15'); eq('<90 días: texto', L(f, 'aguinaldo').formula, 'Menos de 90 días: no corresponde'); eq('<90: monto 0', L(f, 'aguinaldo').monto, 0)
// 7. Retiro antiguo con ajustes.aguinaldo true (como el de la demo) sigue pagando
f = fin('2020-01-01', '2026-11-24', 1, { aguinaldo: true }); eq('true viejo: paga', L(f, 'aguinaldo').monto > 0, true)
// 8. Diciembre y menos de 90 días: sin aviso de diciembre
f = fin('2026-11-01', '2026-12-10'); eq('dic <90: sin aviso', f.avisos.some(a => a.includes('diciembre')), false)
// 9. Aviso de sueldos que faltan, en palabras
const sin = (fr) => R.calcularFiniquito({ persona: per('2020-01-01'), retiro: { fechaRetiro: fr, motivo: 1, ajustes: {} }, promedioMeses: R.mesesDelPromedio(fr).map(p => ({ per: p, monto: 0 })) })
eq('faltan: mismo año', sin('2026-11-24').avisos.find(a => a.startsWith('Faltan')).split(' para')[0], 'Faltan los sueldos de agosto, septiembre y octubre de 2026')
eq('faltan: cruza el año', sin('2027-02-10').avisos.find(a => a.startsWith('Faltan')).split(' para')[0], 'Faltan los sueldos de noviembre, diciembre de 2026 y enero de 2027')
// 10. El retiro de Retiros cuenta como baja para aguinaldo, prima y retroactivo (la ficha sigue «activa»)
const gente = [{ id: 1, status: 'activo', ficha: {} }, { id: 2, status: 'activo', ficha: {} }]
const cr = R.conRetiros(gente, [{ personaId: 1, fechaRetiro: '2026-11-20', estado: 'aprobado' }, { personaId: 2, fechaRetiro: '2026-11-30', estado: 'anulado' }])
eq('con retiro: queda desvinculado con su fecha', [cr[0].status, cr[0].fechaRetiro], ['desvinculado', '2026-11-20'])
eq('retiro anulado: sigue activo', cr[1].status, 'activo')
// 11. La baja con fecha de la ficha cuenta como retiro en la planilla mensual (entra hasta su día)
const M = await server.ssrLoadModule('/src/data/remuneracion/mes.js')
const bf = M.conBajasDeFicha([{ id: 5, status: 'desvinculado', fechaRetiro: '2027-01-20' }, { id: 6, status: 'desvinculado' }, { id: 7, status: 'activo' }], [])
eq('baja con fecha: se calcula activa con su retiro', [bf.gente.map(c => c.status), bf.retiros.map(r => [r.personaId, r.fechaRetiro])], [['activo', 'desvinculado', 'activo'], [[5, '2027-01-20']]])
// 12. Configuración de retiros (14-15/12/2026): los 90 días, el redondeo de la vacación y el bono prorrateado de fábrica
const fc = (ing, fr, cfg, dias = 0) => R.calcularFiniquito({ persona: per(ing), retiro: { fechaRetiro: fr, motivo: 1 }, promedioMeses: prom(fr), diasVacacion: dias, cfg: { ...R.CONFIG_RETIROS_INICIAL, ...cfg } })
eq('90 días en el calendario: del 12/11 al 09/02 corresponde', fc('2026-11-12', '2027-02-09', {}).corresponde, true)
eq('90 días en meses de 30: del 12/11 al 09/02 son 88, no corresponde', fc('2026-11-12', '2027-02-09', { dias90: 'com' }).corresponde, false)
eq('vacación redondeada (de fábrica): 25,78 × 6.000 ÷ 30', L(fc('2020-01-01', '2026-11-30', {}, 25.77778), 'vacacion').monto, 5156)
eq('vacación exacta: 25,77778 × 6.000 ÷ 30', L(fc('2020-01-01', '2026-11-30', { redondeoVac: 'ex' }, 25.77778), 'vacacion').monto, 5155.56)
eq('bono: de fábrica se prorratea; lo guardado sin elegir también', [R.CONFIG_RETIROS_INICIAL.bonoProrrateo, R.normalizarConfigRetiros({ bonoProrrateo: null }).bonoProrrateo, R.normalizarConfigRetiros({ bonoProrrateo: false }).bonoProrrateo], [true, true, false])
console.log(`${ok} bien, ${mal} mal`); await server.close()

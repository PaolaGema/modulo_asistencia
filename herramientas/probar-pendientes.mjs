/* PRUEBAS DE «POR RESOLVER» EN DESCUENTOS (11/11/2026): qué cuenta como pendiente (P2: solo lo que
   deja algo sin descontar o en 0), en qué pantalla va, cómo se cuenta y el texto.
   Correr con: node herramientas/probar-pendientes.mjs */
import { fileURLToPath } from 'node:url'
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { pendientesDescuentos, PANTALLAS_PENDIENTES } = await server.ssrLoadModule('/src/data/remuneracion/pendientes.js')
let ok = 0, mal = 0; const fallas = []
const eq = (nombre, got, esp) => { const g = JSON.stringify(got), e = JSON.stringify(esp); if (g === e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }

const descuentos = [
  { id: 'd-seguro', nombre: 'Seguro de salud privado (50 %)', monto: '150', estado: 'activo', pideRespaldo: true },
  { id: 'd-atrasos', nombre: 'Atrasos', estado: 'activo', calculo: 'mes' },
  { id: 'd-viejo', nombre: 'Viejo', monto: '50', estado: 'desactivado', pideRespaldo: true },
]
const fila = (id, name, desc = [], extra = {}) => ({ persona: { id, name }, descEmpresa: desc, ...extra })
const sinAut = (id, nombre) => ({ id, nombre, origen: 'catalogo', programado: 0, pendienteCarga: 'sinRespaldo' })
const sinCargar = (id, nombre, estado = 'enviado') => ({ id, nombre, origen: 'catalogo', programado: 0, pendienteCarga: estado })
const mes = {
  filas: [
    fila(76, 'Andrés Montenegro Lagos', [sinAut('d-seguro', 'Seguro de salud privado (50 %)')], { quinPrevista: 4000 }),
    fila(71, 'Hernán Salazar Vargas', [{ id: 'd-seguro', origen: 'catalogo', programado: 150, pendienteCarga: null }, sinCargar('d-atrasos', 'Atrasos')], { quinPrevista: 3000 }),
    fila(72, 'Mario Quiroga Arce', [sinCargar('d-atrasos', 'Atrasos', 'porAprobar'), sinAut('d-viejo', 'Viejo'), { id: 'p1', origen: 'prestamo', programado: 500, pendiente: 100 }]),
  ],
  suma: { quinPrevista: 7000 },
}
const personas = [{ id: 74, name: 'Rubén Condori Mamani' }, { id: 75, name: 'Daniela Rocha Claros' }]
const prestamos = [{ id: 'pr-1', personaId: 74, capital: 6000, estado: 'porAprobar' }, { id: 'pr-2', personaId: 75, capital: 1000, estado: 'activo' }]
const puntuales = [{ id: 'a1', personaId: 75, pedido: 800, fecha: '2026-12-10', estado: 'pendiente' }, { id: 'a2', personaId: 74, pedido: 300, estado: 'aprobado' }]
const base = { per: '2026-12', mes, descuentos, prestamos, puntuales, quincenaPagos: {}, personas }
const p = pendientesDescuentos(base)

eq('total', p.total, 5)
eq('por pantalla', Object.fromEntries(Object.entries(p.porPantalla).map(([k, v]) => [k, v.length])), { catalogo: 1, carga: 1, prestamos: 1, anticipos: 2 })
eq('por ruta del menú', p.porPath, { [PANTALLAS_PENDIENTES.catalogo]: 1, [PANTALLAS_PENDIENTES.carga]: 1, [PANTALLAS_PENDIENTES.prestamos]: 1, [PANTALLAS_PENDIENTES.anticipos]: 2 })
const aut = p.porPantalla.catalogo[0]
eq('autorización de Andrés', [aut.tipo, aut.titulo, aut.texto, aut.detalle, aut.descuentoId, aut.personaId], ['autorizacion', 'Andrés Montenegro Lagos', 'no tiene la autorización firmada del «Seguro de salud privado (50 %)»', 'No se le descuentan Bs 150,00 hasta adjuntarla', 'd-seguro', 76])
eq('un descuento desactivado no cuenta', p.items.some(x => x.descuentoId === 'd-viejo'), false)
const monto = p.porPantalla.carga[0]
eq('montos: uno por descuento, con cuántos', [monto.tipo, monto.titulo, monto.n, monto.texto], ['monto', 'Atrasos', 2, 'tiene 2 montos sin cargar o sin aceptar'])
eq('préstamo por aprobar', [p.porPantalla.prestamos[0].titulo, p.porPantalla.prestamos[0].texto], ['Rubén Condori Mamani', 'tiene un préstamo de Bs 6.000,00 por aprobar'])
eq('anticipo esperando', p.porPantalla.anticipos.find(x => x.tipo === 'anticipo').texto, 'pidió un anticipo de Bs 800,00 el 10/12/2026')
const q = p.porPantalla.anticipos.find(x => x.tipo === 'quincena')
eq('quincena sin marcar', [q.titulo, q.texto, q.detalle], ['La quincena de diciembre de 2026', 'no está marcada como pagada', 'La planilla no la resta. Según las fichas, serían Bs 7.000,00 a 2 personas'])
eq('«pasa el tope» no cuenta', p.items.some(x => x.texto.includes('tope')), false)
eq('orden: autorización, monto, préstamo, anticipo, quincena', p.items.map(x => x.tipo), ['autorizacion', 'monto', 'prestamo', 'anticipo', 'quincena'])

eq('quincena marcada como pagada: no cuenta', pendientesDescuentos({ ...base, quincenaPagos: { '2026-12': { fecha: '2026-12-15' } } }).porPantalla.anticipos.map(x => x.tipo), ['anticipo'])
eq('mes aprobado: la quincena no cuenta', pendientesDescuentos({ ...base, estadoMes: 'aprobada' }).items.some(x => x.tipo === 'quincena'), false)
eq('sin quincena prevista: no cuenta', pendientesDescuentos({ ...base, mes: { ...mes, suma: { quinPrevista: 0 } } }).items.some(x => x.tipo === 'quincena'), false)
const resuelto = pendientesDescuentos({ ...base, mes: { ...mes, filas: mes.filas.map(r => (r.persona.id === 76 ? { ...r, descEmpresa: [] } : r)) } })
eq('adjuntada la autorización: el número baja', [resuelto.total, resuelto.porPantalla.catalogo.length], [4, 0])
eq('sin nada: cero', pendientesDescuentos({ per: '2026-12', mes: { filas: [], suma: {} } }).total, 0)
eq('sin mes calculado: no falla', pendientesDescuentos({ per: '2026-12', mes: null }).total, 0)

// Escala: 2.500 personas sin la autorización de un descuento.
const muchas = { filas: Array.from({ length: 2500 }, (_, i) => fila(1000 + i, `P${String(i).padStart(4, '0')}`, [sinAut('d-seguro', 'Seguro')])), suma: {} }
const t0 = Date.now(); const m = pendientesDescuentos({ per: '2026-12', mes: muchas, descuentos })
eq('2.500 autorizaciones', m.porPantalla.catalogo.length, 2500); eq('2.500 en menos de 1 s', Date.now() - t0 < 1000, true)

console.log(`${ok} bien · ${mal} mal`)
if (fallas.length) console.log(fallas.join('\n'))
await server.close()
process.exit(mal ? 1 : 0)

/* CAPTURAS DEL PROTOTIPO PARA LA DOCUMENTACIÓN (07/10/2026).

   Recorre el prototipo solo, con Playwright, como lo haría una persona —carga los datos de
   prueba, genera la planilla, la envía, la aprueba y saca las salidas—, y en
   cada parte toma una captura y anota DÓNDE está lo que se explica (el recuadro que después se
   ilumina). Pedido de Israel: «mini animaciones que indiquen de qué parte del prototipo se está
   hablando», una para cada explicación. Cuando cambia el diseño, se vuelve a correr y se
   actualizan solas.

   Uso, con el prototipo levantado (npx vite):
     node herramientas/capturar-prototipo.mjs [http://localhost:5173]
     node herramientas/generar-documentacion-remuneracion.mjs

   Usa un Chromium: el de Playwright si está instalado (npx playwright install chromium) o, si no,
   Brave o Chrome del sistema, sin abrir ventanas. Arranca con el navegador vacío, así que no toca
   los datos de nadie. Escribe en documentacion-remuneracion/capturas/ una imagen por captura y
   capturas.json: para cada una, en qué sección de la documentación va, antes de qué título, y el
   recuadro (en % de la imagen). */
import { chromium } from 'playwright'
import { existsSync, mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

const BASE = process.argv[2] || 'http://localhost:5173'
const SALIDA = join(process.cwd(), 'documentacion-remuneracion', 'capturas')
const NAVEGADORES = [
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]

async function lanzar() {
  try { return await chromium.launch({ headless: true }) } catch { /* sin el Chromium de Playwright */ }
  const ruta = NAVEGADORES.find(existsSync)
  if (!ruta) throw new Error('No hay un Chromium: instala el de Playwright con «npx playwright install chromium».')
  return chromium.launch({ executablePath: ruta, headless: true })
}

const navegador = await lanzar()
const p = await navegador.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
p.setDefaultTimeout(15000)
mkdirSync(SALIDA, { recursive: true })
for (const f of readdirSync(SALIDA)) if (f.endsWith('.jpg')) unlinkSync(join(SALIDA, f))

const espera = ms => p.waitForTimeout(ms)
const OCULTAR = '.rm-demo{display:none!important}'
const ir = async ruta => { await p.goto(`${BASE}${ruta}`); await p.addStyleTag({ content: OCULTAR }); await espera(500) }
const boton = nombre => p.getByRole('button', { name: nombre }).first()
/* Parámetros › Generales: una fila por parámetro (17/10/2026). */
const parametro = texto => p.locator('.pg-fila', { has: p.locator('.pg-fila-nom', { hasText: texto }) }).first()
const tarjeta = texto => p.locator('.cfg-card', { has: p.locator('.cfg-tit', { hasText: texto }) }).first()
/* El atajo violeta de la demo no es parte del producto: se oculta en las capturas y se usa por
   detrás para cambiar de usuario (OCULTAR, más arriba). */
const demo = async () => { if (await p.locator('.rm-demo').count()) { await p.evaluate(() => document.querySelector('.rm-demo').click()); await espera(300) } }

/* LAS CAPTURAS (versión 2, 07/10/2026). Cada una es una secuencia de PASOS: una imagen, un
   recuadro y un texto que explica qué se está mirando. La documentación las muestra con la
   imagen entera, el resto oscurecido y un globo con el texto; si hay varios pasos, el recuadro
   pasa de uno a otro.
     · capturar(id, …)  una pantalla, una parte                     → 1 paso
     · varias(id, …)    una pantalla, varias partes en orden         → N pasos, la misma imagen
     · flujo(id, …)     varias pantallas en orden (un caso de QA)    → N pasos, una imagen cada uno
   `seccion` y `antes` dicen dónde va en la documentación; `caso`, en qué caso de QA. */
const datos = {}
let orden = 0
const pct = (v, total) => Math.round(Math.max(0, v) / total * 10000) / 100
async function caja(foco, desplazar = true) {
  const el = typeof foco === 'string' ? p.locator(foco).first() : foco
  await el.waitFor({ timeout: 5000 })
  if (desplazar) await el.scrollIntoViewIfNeeded()
  await espera(350)
  const c = await el.boundingBox()
  const { width, height } = p.viewportSize()
  const y = Math.max(0, c.y)
  return { x: pct(c.x, width), y: pct(y, height), w: pct(Math.min(c.width, width - c.x), width), h: pct(Math.min(c.height - (y - c.y), height - y), height) }
}
async function foto(nombre) {
  // El puntero, fuera de la pantalla: si queda sobre un botón, sale con el color de «pasar por encima».
  await p.mouse.move(1, 1)
  await espera(150)
  await p.screenshot({ path: join(SALIDA, `${nombre}.jpg`), type: 'jpeg', quality: 80 })
  return `capturas/${nombre}.jpg`
}
function guardar(id, meta, pasos) {
  datos[id] = { orden: orden++, seccion: meta.seccion || null, antes: meta.antes || null, caso: meta.caso || null, titulo: meta.titulo, pasos }
  console.log(`· ${id}: ${meta.titulo}${pasos.length > 1 ? ` (${pasos.length} pasos)` : ''}`)
}
const fallas = []
const anotar = (id, e) => { fallas.push(id); console.log(`✗ ${id}: ${e.message.split('\n')[0]}`) }
/* Una acción que falla (un botón que cambió de nombre) se anota y el recorrido sigue. */
/* LA BARRA DE LA PLANILLA (20/10/2026): «Filtros» y «Vista» son menús que se abren. */
const abrirFiltros = async () => { await p.locator('.fp-btn', { hasText: 'Filtros' }).first().click(); await espera(250) }
const marcarNivel = async (titulo, opcion) => {
  const nivel = p.locator('.fp-pop .fp-nivel', { has: p.locator('.fp-nivel-t', { hasText: titulo }) }).first()
  await nivel.locator('.fp-nivel-btn').click(); await espera(200)
  await nivel.locator('.fp-lista label', { hasText: opcion }).first().click(); await espera(200)
}
const aplicarFiltros = async () => { await p.locator('.fp-pop .fp-pie .pl-btn-save').click(); await espera(400) }
const quitarFiltros = async () => { while (await p.locator('.fp-chip').count()) { await p.locator('.fp-chip').first().click(); await espera(200) } }
const abrirVista = async () => { await p.locator('.fp-btn', { hasText: 'Vista:' }).first().click(); await espera(250) }
const elegirVista = async nombre => { await abrirVista(); await p.locator('.hj-pop-vista .hj-pop-op', { hasText: nombre }).first().click(); await espera(400) }
const intentar = async fn => { try { await fn() } catch (e) { fallas.push('acción'); console.log(`✗ acción: ${e.message.split('\n')[0]}`) } }
async function capturar(id, { foco, texto, ...meta }) {
  let f
  try { f = await caja(foco) } catch (e) { return anotar(id, e) }
  guardar(id, meta, [{ imagen: await foto(id), foco: f, texto: texto || meta.titulo }])
}
async function varias(id, { focos, ...meta }) {
  // Una sola imagen: se ubica la primera parte y las demás se miden sin mover la página.
  const cajas = []
  try {
    await caja(focos[0].foco)
    for (const x of focos) cajas.push(await caja(x.foco, false))
  } catch (e) { return anotar(id, e) }
  const imagen = await foto(id)
  guardar(id, meta, focos.map((x, i) => ({ imagen, foco: cajas[i], texto: x.texto })))
}
function flujo(id, meta) {
  const pasos = []
  return {
    paso: async (foco, texto) => { let f; try { f = await caja(foco) } catch (e) { return anotar(`${id} · paso ${pasos.length + 1}`, e) } pasos.push({ imagen: await foto(`${id}-${pasos.length + 1}`), foco: f, texto }) },
    fin: () => guardar(id, meta, pasos),
  }
}

// ── Los datos de prueba (CU-REM-08) ──────────────────────────────────────────────────────────
await ir('/remuneracion/planilla')
const f08 = flujo('flujo-cu08', { caso: 'CU-REM-08', seccion: 'recorrido', antes: 'Cargar los datos de prueba', titulo: 'Cargar los casos de prueba' })
await f08.paso(boton('Datos de la demo'), '1 · Abajo en el menú, «Datos de la demo»')
await boton('Datos de la demo').click()
await f08.paso(boton(/Colaboradores para Remuneración/), '2 · «Colaboradores para Remuneración» carga los 7 casos y la estructura de Organización')
await boton(/Colaboradores para Remuneración/).click()
await espera(600)
await f08.paso(boton(/^Generar planilla de/), '3 · Y lleva a Planillas, lista para generar la del mes')
f08.fin()

// ── Parámetros ──────────────────────────────────────────────────────────────────────────────
await ir('/remuneracion/parametros')
await capturar('estructura-menu', { seccion: 'estructura', antes: 'El menú', titulo: 'El menú de Remuneración', foco: p.locator('nav', { hasText: 'Planilla de sueldos' }).first() })
const f01 = flujo('flujo-cu01', { caso: 'CU-REM-01', seccion: 'estructura', antes: 'Parámetros: una entrada', titulo: 'Parámetros: una entrada, siete pestañas' })
await f01.paso('.rm-tabs', '1 · Parámetros es una sola entrada, con sus pestañas')
await f01.paso(parametro('Salario mínimo nacional'), '2 · Cada parámetro muestra el valor que rige y desde cuándo')
await p.locator('a.rm-tab', { hasText: 'Descuentos' }).click(); await espera(500)
await f01.paso('.rm-tabs', '3 · Cada pestaña es su propia pantalla: aquí, Descuentos')
f01.fin()
await ir('/remuneracion/parametros')
await capturar('generales-anio', { seccion: 'generales', antes: 'Base de cálculo del año', titulo: 'Base de cálculo del año', foco: parametro('Base de cálculo del año') })
/* EL CAMBIO DEL MÍNIMO CON SUS CUIDADOS (CU-REM-58). Se carga un cero de más a propósito y no se
   confirma: se descarta al final, para que las capturas que siguen se calculen con Bs 3.300. */
const fsmn = flujo('generales-smn', { caso: 'CU-REM-58', seccion: 'generales', antes: 'Salario mínimo nacional', titulo: 'Cambiar un parámetro sin error de dedo' })
await fsmn.paso(parametro('Salario mínimo nacional'), '1 · La fila muestra el mínimo vigente; solo «Cambiar» abre la edición')
await p.getByRole('button', { name: 'Cambiar: Salario mínimo nacional' }).click(); await espera(300)
await p.locator('.pg-panel input[type=number]').fill('33000')
await p.locator('.pg-panel input[type=date]').fill('2025-12-01'); await espera(200)
await fsmn.paso('.pg-lectura', '2 · Lo tipeado se lee de vuelta, con miles y la variación: el cero de más salta a la vista')
await fsmn.paso('.pg-ayuda', '3 · La fecha tiene que ser posterior a la del último valor, y no puede caer en un mes aprobado')
await p.locator('.pg-panel input[type=date]').fill('2027-01-01'); await espera(200)
await boton('Revisar el cambio').click(); await espera(300)
await fsmn.paso('.pg-rev', '4 · Nada se guarda de un clic: primero la revisión, con lo de antes tachado y lo nuevo')
await fsmn.paso('.pg-cuidado', '5 · Un salto de más del 25 % pide marcar que se revisó el monto')
await fsmn.paso('.pg-toca', '6 · Y dice qué toca y qué planillas se recalculan')
await p.keyboard.press('Escape'); await espera(200)
await fsmn.paso('.pg-sin-guardar', '7 · Cerrar con algo cargado pregunta antes de tirarlo')
await boton('Descartar el cambio').click(); await espera(300)
fsmn.fin()
await capturar('base-mes', { seccion: 'base-mes', titulo: 'Base de cálculo del mes', foco: parametro('Base de cálculo del mes') })
const f28 = flujo('flujo-cu28', { caso: 'CU-REM-28', seccion: 'clasificacion', titulo: 'Configurar la clasificación laboral de la empresa' })
await f28.paso(parametro('Clasificación laboral'), '1 · Arranca sin configurar: es opcional para el Ministerio')
await p.getByRole('button', { name: /^Configurar: Clasificación laboral/ }).click(); await espera(300)
await f28.paso('.pg-panel', '2 · Se elige uno de los 10 códigos oficiales, con la fecha desde la que rige')
await p.keyboard.press('Escape'); await espera(300)
f28.fin()
await ir('/remuneracion/parametros/bonos')
await varias('bonos-escala', { seccion: 'bonos', antes: 'Cómo está armada la tabla', titulo: 'La escala del bono de antigüedad', focos: [
  { foco: p.locator('.pg-fila-debajo table').first(), texto: 'Cada tramo de años con su porcentaje y el bono que da' },
  { foco: p.getByRole('button', { name: 'Cambiar: Escala del bono de antigüedad' }), texto: 'La escala se cambia entera en el panel, con fecha de vigencia y revisión' },
] })
/* EL CAMBIO DE LA ESCALA CON SU REVISIÓN (CU-REM-59). Se sube un tramo y no se confirma. */
const fesc = flujo('flujo-cu59', { caso: 'CU-REM-59', seccion: 'bonos', antes: 'Base del bono', titulo: 'Cambiar la escala con revisión' })
await p.getByRole('button', { name: 'Cambiar: Escala del bono de antigüedad' }).click(); await espera(300)
await p.locator('input[aria-label="Porcentaje, tramo 4"]').fill('20')
await p.locator('.pg-panel input[type=date]').fill('2027-01-01'); await espera(200)
await fesc.paso('.pg-tabla-edit', '1 · En el panel se editan los años y el porcentaje; el monto se ve al lado')
await boton('Revisar el cambio').click(); await espera(300)
await fesc.paso(p.locator('.pg-toca').first(), '2 · La revisión dice tramo por tramo qué cambia, con el monto de antes y el nuevo')
await p.keyboard.press('Escape'); await espera(200)
await boton('Descartar el cambio').click(); await espera(300)
fesc.fin()
await capturar('bonos-base', { seccion: 'bonos', antes: 'Base del bono', titulo: 'La base del bono: cuántos salarios mínimos', foco: parametro('Base del bono') })

await ir('/remuneracion/parametros/descuentos')
const filaPar = nombre => p.locator('.pg-fila-caja', { has: p.locator('.pg-fila-nom', { hasText: nombre }) }).first()
await varias('descuentos-gestora', { seccion: 'descuentos', antes: 'Parámetro 1', titulo: 'El aporte del colaborador a la Gestora', focos: [
  { foco: filaPar('Aporte del colaborador a la Gestora').locator('.pg-fila-val'), texto: 'El 12,71 % no se guarda: es la suma de los componentes' },
  { foco: filaPar('Aporte del colaborador a la Gestora').locator('table'), texto: 'Cada componente con su tasa y su marca de tope' },
  { foco: p.getByRole('button', { name: 'Cambiar: Aporte del colaborador a la Gestora' }), texto: 'Se cambian los componentes en el panel, con fecha y revisión; el total se recalcula solo' },
] })
/* EL CAMBIO DE UN COMPONENTE CON SU REVISIÓN (CU-REM-60). No se confirma. */
const f60 = flujo('flujo-cu60', { caso: 'CU-REM-60', seccion: 'descuentos', antes: 'Parámetro 2', titulo: 'Cambiar un componente de la Gestora con revisión' })
await p.getByRole('button', { name: 'Cambiar: Aporte del colaborador a la Gestora' }).click(); await espera(300)
await p.locator('input[aria-label="Tasa de Renta de vejez"]').fill('15')
await p.locator('.pg-panel input[type=date]').fill('2027-01-01'); await espera(200)
await f60.paso('.pg-panel .pg-tabla-edit', '1 · En el panel se edita la tasa de cada componente y su marca de tope; abajo, el total nuevo')
await boton('Revisar el cambio').click(); await espera(300)
await f60.paso(p.locator('.pg-panel .pg-toca').first(), '2 · La revisión dice qué componente cambia y cómo')
await f60.paso('.pg-cuidado', '3 · Una tasa que se mueve más de un 25 %, o un cambio de tope, pide marcar que se revisó')
await p.keyboard.press('Escape'); await espera(200)
await boton('Descartar el cambio').click(); await espera(300)
f60.fin()
await varias('descuentos-solidario', { seccion: 'descuentos', antes: 'Parámetro 2', titulo: 'Los tramos del Aporte Nacional Solidario', focos: [
  { foco: filaPar('Tramos del Aporte Nacional Solidario').locator('table'), texto: 'Cada tramo sobre lo que pasa de su piso, y la tasa real acumulada' },
  { foco: p.getByRole('button', { name: 'Cambiar: Tramos del Aporte Nacional Solidario' }), texto: 'Los tramos se cambian con fecha: las tasas anteriores quedan para los meses viejos' },
] })
await varias('descuentos-tope', { seccion: 'descuentos', antes: 'Parámetro 3', titulo: 'El tope de la base de aportes', focos: [
  { foco: filaPar('Tope de la base de aportes').locator('.pg-fila-val'), texto: '60 salarios mínimos: sube solo cuando sube el mínimo' },
  { foco: filaPar('Tope de la base de aportes').locator('.pg-fila-desc'), texto: 'Dice a qué componentes alcanza, leído de sus marcas' },
] })

await ir('/remuneracion/parametros/aportes-patronales')
const filaAp = nombre => p.locator('.pg-fila-caja', { has: p.locator('.pg-fila-nom', { hasText: nombre }) }).first()
await capturar('aportes-caja', { seccion: 'aportes', antes: 'Parámetro 1', titulo: 'El aporte patronal a la Caja de Salud', foco: filaAp('Caja de Salud') })
await varias('aportes-gestora', { seccion: 'aportes', antes: 'Parámetro 2', titulo: 'El aporte patronal a la Gestora', focos: [
  { foco: filaAp('Aporte patronal a la Gestora').locator('.pg-fila-val'), texto: 'El 7,21 %, la suma de los tres componentes' },
  { foco: filaAp('Aporte patronal a la Gestora').locator('table'), texto: 'Riesgo profesional, provivienda y patronal solidario, cada uno con su marca de tope' },
] })

await ir('/remuneracion/parametros/rc-iva')
const filaRc = nombre => p.locator('.pg-fila-caja', { has: p.locator('.pg-fila-nom', { hasText: nombre }) }).first()
await varias('rciva-alicuota', { seccion: 'rciva', antes: 'Alícuota del RC-IVA', titulo: 'La alícuota del RC-IVA', focos: [
  { foco: filaRc('Alícuota del RC-IVA').locator('.pg-fila-val'), texto: 'El 13 % vigente' },
  { foco: p.getByRole('button', { name: 'Cambiar: Alícuota del RC-IVA' }), texto: 'Una nueva, con su fecha y revisión' },
] })
await capturar('rciva-ufv', { seccion: 'rciva', antes: 'Fecha del valor', titulo: 'La UFV y su histórico', foco: filaRc('Unidad de Fomento') })
/* LA UFV CON UN DÍGITO CORRIDO (CU-REM-61). No se confirma. */
const f61 = flujo('flujo-cu61', { caso: 'CU-REM-61', seccion: 'rciva', antes: 'Fecha del valor', titulo: 'Registrar una UFV sin dígito corrido' })
await p.getByRole('button', { name: 'Registrar: Unidad de Fomento a la Vivienda (UFV)' }).click(); await espera(300)
await p.locator('.pg-panel input[type=number]').fill('33.2'); await espera(200)
await f61.paso('.pg-lectura', '1 · Lo tipeado se lee de vuelta y se compara con la UFV del día más cercano')
await boton('Revisar el cambio').click(); await espera(300)
await f61.paso('.pg-cuidado', '2 · Más de un 2 % de diferencia es casi seguro un dígito corrido: hay que marcar que se revisó')
await p.keyboard.press('Escape'); await espera(200)
await boton('Descartar el cambio').click(); await espera(300)
f61.fin()

await ir('/remuneracion/parametros/entidades')
await varias('entidades', { seccion: 'entidades', antes: 'Tres tablas iguales', titulo: 'Entidades: tres tablas iguales', focos: [
  { foco: p.locator('.cfg-card').nth(0), texto: 'Las sucursales ante el Ministerio de Trabajo' },
  { foco: p.locator('.cfg-card').nth(1), texto: 'Las cajas de salud' },
  { foco: p.locator('.cfg-card').nth(2), texto: 'Las sucursales de la Gestora' },
] })

await ir('/remuneracion/parametros/aprobacion')
/* LA CADENA DE APROBACIÓN (CU-REM-35). Desde el 20/10/2026 es una lista simple con «Editar», y de
   fábrica, desde el 22/10, un solo paso. Se muestra la de fábrica y cómo se edita; no se guarda. */
const f35 = flujo('flujo-cu35', { caso: 'CU-REM-35', seccion: 'planillas', antes: 'La cadena de aprobación', titulo: 'Configurar la cadena de aprobación' })
await f35.paso('.ap5-caja', '1 · De fábrica, un paso: prepara y envía quien tenga acceso a Planillas, y aprueba quien está en el paso (o su suplente)')
await intentar(async () => { await p.locator('.ap5-editar').click(); await espera(300) })
await f35.paso('.ap5-caja', '2 · «Editar»: en cada paso se elige quién aprueba y un suplente; las flechas cambian el orden')
await intentar(async () => { await p.locator('.ap5-add').click(); await espera(300) })
await f35.paso('.ap5-acc', '3 · Un paso nuevo sin nadie no deja guardar: dice qué falta')
f35.fin()
await intentar(async () => { await boton('Cancelar').click(); await espera(200) })

/* LA UFV DE CADA MES: desde el 22/10/2026 una planilla no se aprueba sin la UFV del último día del
   mes anterior y la del mes. Se cargan valores de ejemplo de 2025 a 2027 (solo en este navegador). */
await p.evaluate(() => {
  const k = 'onb_demo_remuneracion_ufv'
  const hoy = JSON.parse(localStorage.getItem(k) || 'null') || []
  const hay = new Set(hoy.map(x => x.fecha))
  let v = 3.10000
  for (let a = 2025; a <= 2027; a++) for (let m = 1; m <= 12; m++) {
    const fin = new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10)
    v = Math.round((v + 0.00905) * 100000) / 100000
    if (!hay.has(fin)) hoy.push({ fecha: fin, valor: v, usadaEn: null })
  }
  hoy.sort((x, y) => y.fecha.localeCompare(x.fecha))
  localStorage.setItem(k, JSON.stringify(hoy))
})

// ── La planilla del mes (CU-REM-09) ─────────────────────────────────────────────────────────
await ir('/remuneracion/planilla')
/* Ximena ingresa el 15 del mes que se va a generar, para que se vea el ingreso a mitad de mes (CU-REM-14). */
await p.evaluate(() => {
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const txt = [...document.querySelectorAll('button')].map(b => b.textContent).find(x => /Generar planilla de/.test(x)) || ''
  const m = txt.match(/de (\w+) de (\d{4})/)
  if (!m) return
  const per = `${m[2]}-${String(MESES.indexOf(m[1]) + 1).padStart(2, '0')}`
  const k = 'onb_demo_colaboradores'
  const lista = JSON.parse(localStorage.getItem(k) || '[]')
  const x = lista.find(c => /^Ximena/.test(c.name || ''))
  if (x) { x.ficha = { ...x.ficha, '3.25': `${per}-15` }; localStorage.setItem(k, JSON.stringify(lista)) }
})
await ir('/remuneracion/planilla')
const f09 = flujo('flujo-cu09', { caso: 'CU-REM-09', seccion: 'planillas', antes: 'La lista de planillas', titulo: 'Generar la planilla del mes' })
await f09.paso(boton(/^Generar planilla de/), '1 · El sistema propone el mes que sigue: no se puede saltear uno ni generarlo dos veces')
await boton(/^Generar planilla de/).click()
await p.waitForURL(/\/remuneracion\/planilla\/\d{4}-\d{2}/)
const periodo = p.url().match(/planilla\/(\d{4}-\d{2})/)[1]
const planilla = paso => ir(`/remuneracion/planilla/${periodo}?paso=${paso}`)
await espera(500)
await f09.paso('.mc-pasos', '2 · Se abre en el paso 1, Personas: quién entra solo a la planilla')
f09.fin()

await planilla(1)
await capturar('planillas-pasos', { seccion: 'planillas', antes: 'Los cuatro pasos', titulo: 'La cabecera del mes y sus cuatro pasos', foco: '.mc-cab' })
await capturar('planillas-filtros', { seccion: 'planillas', antes: 'Filtrar a las personas', titulo: 'Buscar y filtrar con los niveles de Organización', foco: '.fp-barra' })
const fila = (nombre, en = 'table') => p.locator(`${en} tbody tr`, { hasText: nombre }).first()
const f10 = flujo('flujo-cu10', { caso: 'CU-REM-10', seccion: 'planillas', antes: 'Quién entra a la planilla', titulo: 'Quién entra a la planilla, y sacar o agregar a alguien' })
await f10.paso('.fp-rapidos', '1 · Cuántos entran, cuántos ingresan este mes y cuántos quedan fuera')
await f10.paso(fila('Rubén').locator('button[title="Quitar de esta planilla"]'), '2 · En borrador se puede sacar a alguien de la planilla')
await intentar(async () => {
  await fila('Rubén').locator('button[title="Quitar de esta planilla"]').click(); await espera(300)
  await p.locator('.fp-rapidos .bc-fil', { hasText: 'Fuera de la planilla' }).click(); await espera(300)
})
await f10.paso('.pll-fuera', '3 · Queda en «Fuera de la planilla», con su motivo, y se puede volver a agregar')
await intentar(async () => {
  await p.locator('.pll-fuera-fila', { hasText: 'Rubén' }).getByRole('button', { name: 'Agregar' }).click(); await espera(300)
  await p.locator('.fp-rapidos .bc-fil', { hasText: 'En planilla' }).click(); await espera(300)
})
f10.fin()
const f14 = flujo('flujo-cu14', { caso: 'CU-REM-14', titulo: 'Quien entra a mitad de mes cobra desde su día de ingreso' })
await f14.paso(fila('Ximena'), '1 · Ximena ingresó el 15 del mes: entra con 16 días, del 15 al 30')

await planilla(2)
const f11 = flujo('flujo-cu11', { caso: 'CU-REM-11', titulo: 'Corregir los días pagados en Novedades' })
const dias = p.locator('input[aria-label="Días pagados de Hernán Salazar Vargas"]')
await f11.paso(dias, '1 · Los días pagados se corrigen a mano, persona por persona')
await intentar(async () => { await dias.fill('25'); await dias.blur(); await espera(300) })
await f11.paso(dias, '2 · El cambio queda en la planilla y en el Historial: «30 → 25»')
await intentar(async () => { await dias.fill('31'); await dias.blur(); await espera(300) })
await f11.paso(p.locator('.pll-dias-aviso').first(), '3 · Un número imposible se acomoda solo y se dice por qué: «Como mucho 30 días»')
await intentar(async () => { await dias.fill('30'); await dias.blur(); await espera(300) })
f11.fin()

await planilla(3)
await varias('desglosada-barra', { seccion: 'desglosada', titulo: 'La cabecera de la planilla: estado y acciones', focos: [
  { foco: '.mc-tit', texto: 'En qué estado está la planilla, cuándo se calculó y por qué pasos va a pasar' },
  { foco: boton('Recalcular'), texto: '«Recalcular» toma los cambios de las fichas y los parámetros, si los hubo' },
  { foco: boton('Enviar a aprobación'), texto: '«Enviar a aprobación» la pasa al primer paso de la cadena' },
  { foco: p.getByRole('button', { name: 'Más: historial y anular' }), texto: 'En «⋯» están el Historial y «Anular»: se usan poco, por eso no van a la vista' },
] })
await capturar('planillas-estados', { seccion: 'planillas', antes: 'Los estados', titulo: 'En borrador: recalcular y enviar a aprobación', foco: '.mc-cab' })
await intentar(abrirVista)
await varias('desglosada-vistas', { seccion: 'desglosada', antes: 'Elegir qué se ve', titulo: 'Elegir qué se ve', focos: [
  { foco: p.locator('.fp-btn', { hasText: 'Vista:' }).first(), texto: '«Vista» abre las opciones de qué columnas se ven' },
  { foco: p.locator('.hj-pop-vista .hj-pop-op').first(), texto: 'Las vistas rápidas: Cálculo, Desglose, Ubicación, Formato Ministerio, Todas' },
  { foco: '.hj-pop-grupos', texto: 'O por grupos: identificación, haberes, descuentos, aportes patronales…' },
] })
await intentar(async () => { await p.keyboard.press('Escape'); await p.locator('.fp-btn', { hasText: 'Vista:' }).first().click(); await espera(200) })
if (await p.locator('.hj-pop-vista').count()) await intentar(async () => { await p.locator('.fp-btn', { hasText: 'Vista:' }).first().click(); await espera(200) })
const celda = (nombre, k) => fila(nombre, 'table.hj').locator(`td[data-k="${k}"]`)
await intentar(() => celda('Hernán', 'gestora').click())
await varias('desglosada-formula', { seccion: 'desglosada', antes: 'La barra de fórmula', titulo: 'La barra de fórmula', focos: [
  { foco: celda('Hernán', 'gestora'), texto: 'Se toca una celda…' },
  { foco: '.hj-fx', texto: '…y arriba se ve la cuenta que produjo ese número' },
] })
await intentar(() => celda('Ximena', 'hg').click())
await f14.paso('.hj-fx', '2 · Su haber ganado: 7.600 ÷ 30 × 16 días = 4.053,33, que es lo que va al Ministerio como haber básico')
f14.fin()
await intentar(() => elegirVista('Desglose'))
const f02 = flujo('flujo-cu02', { caso: 'CU-REM-02', titulo: 'El tope de 60 mínimos, solo en dos componentes' })
await intentar(() => celda('Andrés', 'gc0').click())
await f02.paso('.hj-fx', '1 · Andrés gana 250.000: la renta de vejez se calcula sobre el tope, 198.000')
await intentar(() => celda('Andrés', 'gc1').click())
await f02.paso('.hj-fx', '2 · El riesgo común, en cambio, sobre los 250.000: no lleva tope')
await intentar(() => celda('Andrés', 'solidario').click())
await f02.paso('.hj-fx', '3 · Y el Aporte Nacional Solidario, también sobre los 250.000')
f02.fin()
await intentar(() => celda('Andrés', 'gc0').click())
await capturar('calculo-formula', { seccion: 'calculo', antes: 'Los aportes', titulo: 'Cada componente de la Gestora, con su base (vista Desglose)', foco: '.hj-fx' })
await intentar(() => elegirVista('Todas'))
const f31 = flujo('flujo-cu31', { caso: 'CU-REM-31', titulo: 'Los aportes patronales en la planilla' })
await intentar(() => celda('Hernán', 'patronal').click())
await f31.paso('.hj-fx', '1 · El aporte patronal a la Gestora de Hernán: lo paga la empresa, no toca su líquido')
await intentar(() => celda('Hernán', 'caja10').click())
await f31.paso('.hj-fx', '2 · Y la Caja de Salud: 10 % de su total ganado')
f31.fin()
await intentar(() => elegirVista('Cálculo'))

// Filtros (CU-REM-21)
const f21 = flujo('flujo-cu21', { caso: 'CU-REM-21', titulo: 'Filtrar la planilla con los niveles de Organización' })
await f21.paso(p.locator('.fp-btn', { hasText: 'Filtros' }).first(), '1 · «Filtros» abre los niveles de Organización')
await intentar(async () => { await abrirFiltros(); await marcarNivel('Regional', 'Occidente') })
await f21.paso('.fp-pop', '2 · Se marcan una o varias regionales, sucursales, áreas o cargos, combinados')
await intentar(aplicarFiltros)
await f21.paso('.fp-barra', '3 · La planilla muestra solo esa parte, y el filtro queda a la vista: se quita con un toque')
f21.fin()
await intentar(quitarFiltros)

await intentar(async () => { await p.getByRole('button', { name: 'Más: historial y anular' }).click(); await espera(200) })
await capturar('planillas-anular', { seccion: 'planillas', antes: 'Anular, no eliminar', titulo: 'El Historial y «Anular», en el menú «⋯» de la cabecera', foco: '.rm-mas-lista' })
await p.keyboard.press('Escape'); await espera(200)

// Recalcular (CU-REM-32): se cambia el haber de Hernán como si se hubiera corregido su ficha.
await p.evaluate(() => {
  const k = 'onb_demo_colaboradores'
  const lista = JSON.parse(localStorage.getItem(k) || '[]')
  const h = lista.find(c => c.id === 71)
  if (h) { h.ficha = { ...h.ficha, '3.65': '39000' }; localStorage.setItem(k, JSON.stringify(lista)) }
})
await planilla(3)
const aviso = p.locator('.est-aviso', { hasText: 'Cambiaron los datos' }).first()
if (await aviso.count()) {
  const f32 = flujo('flujo-cu32', { caso: 'CU-REM-32', seccion: 'planillas', antes: 'Recalcular', titulo: 'Recalcular: la planilla no cambia sola' })
  await f32.paso(aviso, '1 · Se corrigió el haber de Hernán en su ficha: la planilla avisa, pero no cambia sola')
  await intentar(async () => { await boton('Ver qué cambió').click(); await espera(300) })
  await f32.paso(aviso, '2 · «Ver qué cambió» muestra el antes y el después')
  await intentar(async () => { await boton('Recalcular').click(); await espera(400) })
  await f32.paso('.mc-cab', '3 · Al recalcular, la planilla toma el haber nuevo y lo anota en el Historial')
  f32.fin()
}

// ── Devolver (CU-REM-12) y aprobar (CU-REM-36), con la cadena de fábrica: un paso ───────────
await boton('Enviar a aprobación').click(); await espera(500)
const f12 = flujo('flujo-cu12', { caso: 'CU-REM-12', titulo: 'Devolver la planilla al borrador' })
await f12.paso(boton('Devolver al borrador'), '1 · A quien le toca aprobar también puede devolverla')
await intentar(async () => {
  await boton('Devolver al borrador').click(); await espera(300)
  await p.locator('textarea').fill('Revisar los días de Hernán')
})
await f12.paso(p.locator('.cfg-card', { has: p.locator('textarea') }).first(), '2 · Con un comentario de qué hay que corregir: lo lee quien la preparó')
await intentar(async () => { await p.locator('.cfg-card', { has: p.locator('textarea') }).getByRole('button', { name: 'Devolver al borrador' }).click(); await espera(400) })
await f12.paso('.mc-cab', '3 · Vuelve al borrador; al reenviarla, la cadena empieza de cero')
f12.fin()

const f36 = flujo('flujo-cu36', { caso: 'CU-REM-36', seccion: 'planillas', antes: 'La cadena de aprobación', titulo: 'Enviar y aprobar la planilla' })
await f36.paso(boton('Enviar a aprobación'), '1 · Quien preparó la planilla la envía a aprobación')
await boton('Enviar a aprobación').click(); await espera(500)
await f36.paso('.mc-tit', '2 · Pasa a «En aprobación», y dice a quién le toca aprobarla')
await capturar('planillas-cadena', { seccion: 'planillas', antes: 'La cadena de aprobación', titulo: 'En aprobación: a quién le toca, aprobar o devolver', foco: '.mc-cab' })
const f34 = flujo('flujo-cu34', { caso: 'CU-REM-34', seccion: 'planillas', antes: 'La bitácora', titulo: 'El Historial: quién hizo qué, y cuándo' })
await intentar(async () => { await p.getByRole('button', { name: 'Más: historial y anular' }).click(); await espera(200) })
await f34.paso(p.locator('.rm-mas-lista button', { hasText: 'Historial' }), '1 · «Historial», en el menú «⋯» de la cabecera, desde cualquier paso')
await intentar(async () => { await p.locator('.rm-mas-lista button', { hasText: 'Historial' }).click(); await espera(300) })
await f34.paso('.rm-panel', '2 · Cada evento con fecha, hora y usuario: generar, corregir días, recalcular, enviar, devolver…')
f34.fin()
await intentar(async () => { await p.locator('.rm-velo').click(); await espera(200) })
const aprobarBtn = p.locator('.mc-acc .pl-btn-save', { hasText: 'Aprobar' }).first()
await f36.paso(aprobarBtn, '3 · «Aprobar planilla»: solo para quien está en el paso. Pide la UFV del mes cargada')
await intentar(async () => { await aprobarBtn.click(); await espera(400) })
await f36.paso('.rm-aprobar-modal', '4 · Antes de aprobar, una confirmación con los totales y lo que pasa: los montos quedan congelados')
await intentar(async () => { await p.locator('.rm-aprobar-modal .pl-btn-save').click(); await espera(600) })
await f36.paso('.mc-cab', '5 · La planilla queda aprobada y congelada, y se abren las Salidas')
f36.fin()

await planilla(3)
await capturar('planillas-aprobada', { caso: 'CU-REM-13', titulo: 'Aprobada y congelada', foco: '.mc-cab' })

// ── Salidas ─────────────────────────────────────────────────────────────────────────────────
await planilla(4)
const salida = texto => p.locator('.rm-sal', { has: p.locator('.rm-sal-txt b', { hasText: texto }) }).first()
const asiSale = '.rm-salida-modal'
const verComo = texto => salida(texto).getByRole('button', { name: 'Ver cómo sale' })
const cerrarAsi = async () => { await p.keyboard.press('Escape'); await espera(250) }
await varias('salidas-ministerio', { seccion: 'salida-ministerio', titulo: 'La planilla del Ministerio, en Salidas', focos: [
  { foco: salida('Planilla del Ministerio'), texto: 'La tarjeta: cuántas personas están listas, o a cuántas les faltan datos' },
  { foco: salida('Planilla del Ministerio').locator('.rm-sal-acc'), texto: 'Excel, PDF y el archivo para subir a la OVT' },
  { foco: verComo('Planilla del Ministerio'), texto: '«Ver cómo sale» muestra las 46 columnas antes de descargar' },
] })
await capturar('salidas-sacar-de', { seccion: 'salida-ministerio', antes: 'Por sucursal', titulo: 'Cada salida se saca de lo que muestran los filtros', foco: '.fp-barra' })
const f30 = flujo('flujo-cu30', { caso: 'CU-REM-30', titulo: 'Sacar la planilla del Ministerio de una sucursal' })
await intentar(async () => { await abrirFiltros(); await marcarNivel('Sucursal ante el Ministerio', '003') })
await f30.paso('.fp-pop', '1 · En «Filtros», «Para sacar los archivos»: la sucursal ante el Ministerio, 003 · Cochabamba')
await intentar(aplicarFiltros)
await f30.paso(salida('Planilla del Ministerio'), '2 · La tarjeta cuenta solo a esa sucursal')
await intentar(async () => { await verComo('Planilla del Ministerio').click(); await espera(400) })
await f30.paso(asiSale, '3 · Y el archivo trae solo a Daniela, numerada como 1, con su sucursal 003')
f30.fin()
await intentar(cerrarAsi)
await intentar(quitarFiltros)
await intentar(async () => { await verComo('Planilla del Ministerio').click(); await espera(400) })
await capturar('salidas-ver-ovt', { seccion: 'salida-ministerio', antes: 'Ver cómo sale', titulo: 'Así sale: las 46 columnas', foco: asiSale })
await intentar(cerrarAsi)

await capturar('salidas-gestora', { seccion: 'salidas-gestora', titulo: 'Las tarjetas de la Gestora y de Impuestos', foco: salida('Gestora · SIP') })
for (const [cu, texto, nombre, antes, que] of [
  ['37', 'Gestora · SIP', 'la declaración SIP de la Gestora', 'Gestora · SIP', 'Entran quienes aportan: 6 de los 7 (Mario, jubilado, no aporta)'],
  ['38', 'Gestora · Aporte Nacional', 'la declaración del Aporte Nacional Solidario', 'Gestora · Aporte Nacional Solidario', 'Solo quienes lo pagan, con su ganado real'],
  ['39', 'Impuestos', 'la planilla tributaria del RC-IVA', 'Impuestos', 'Una fila por persona, con el nombre en un solo campo y el cálculo del RC-IVA'],
]) {
  const f = flujo(`flujo-cu${cu}`, { caso: `CU-REM-${cu}`, seccion: 'salidas-gestora', antes, titulo: `Sacar ${nombre}` })
  await f.paso(salida(texto), `1 · La tarjeta de ${nombre}`)
  await intentar(async () => { await verComo(texto).click(); await espera(400) })
  await f.paso(asiSale, `2 · ${que}`)
  f.fin()
  await intentar(cerrarAsi)
}

// La lista de planillas, con el mes aprobado.
await ir('/remuneracion/planilla')
await capturar('planillas-lista', { seccion: 'planillas', antes: 'La lista de planillas', titulo: 'La lista de planillas, mes por mes', foco: '.rm-meses' })

// ── Anular (CU-REM-33): con la planilla del mes siguiente, para no perder la aprobada ──────
await intentar(async () => {
  await boton(/^Generar planilla de/).click()
  await p.waitForURL(/\/remuneracion\/planilla\/\d{4}-\d{2}/)
  const siguiente = p.url().match(/planilla\/(\d{4}-\d{2})/)[1]
  await ir(`/remuneracion/planilla/${siguiente}?paso=3`)
})
const f33 = flujo('flujo-cu33', { caso: 'CU-REM-33', seccion: 'planillas', antes: 'Anular, no eliminar', titulo: 'Anular una planilla, no eliminarla' })
await intentar(async () => { await p.getByRole('button', { name: 'Más: historial y anular' }).click(); await espera(200) })
await f33.paso('.rm-mas-lista', '1 · En el menú «⋯» de la cabecera, «Anular esta planilla»')
await intentar(async () => {
  await boton('Anular esta planilla').click(); await espera(200)
  await p.locator('textarea').fill('Se generó con las fichas equivocadas')
})
await f33.paso(p.locator('.cfg-card', { has: p.locator('textarea') }).first(), '2 · Pide el motivo: sin motivo no se anula')
await intentar(async () => {
  await boton('Anular la planilla').click()
  await p.waitForURL(/\/remuneracion\/planilla$/); await espera(400)
})
await f33.paso(boton(/Ver las anuladas/), '3 · Sale de la lista de meses —el mes se puede generar de nuevo— y queda en «Ver las anuladas»')
await intentar(async () => { await boton(/Ver las anuladas/).click(); await espera(300); await p.locator('.rm-anulada').first().click(); await espera(300) })
await f33.paso(p.locator('.rm-anulada').first().locator('xpath=ancestor::table'), '4 · Con su motivo, quién la anuló y su historial entero')
f33.fin()

writeFileSync(join(SALIDA, 'capturas.json'), JSON.stringify({ tomadas: new Date().toISOString(), base: BASE, capturas: datos }, null, 2))
await navegador.close()
if (fallas.length) console.log(`Fallaron: ${fallas.join(', ')}`)
console.log(`Listo: ${Object.keys(datos).length} capturas (${Object.values(datos).filter(d => d.caso).length} flujos de casos de QA) en documentacion-remuneracion/capturas/`)

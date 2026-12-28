/* GENERA LA DOCUMENTACIÓN UNIFICADA DE REMUNERACIÓN (07/10/2026).

   Un solo HTML navegable —índice, buscador, una sección por vez— con toda la documentación del
   módulo, para que diseño, desarrollo o QA no tengan que ir de archivo en archivo. Maqueta
   aprobada por Israel: `documentacion-remuneracion/maquetas/Propuesta - Documentacion unificada.html`.

   SE GENERA, NO SE EDITA A MANO. Las fuentes siguen siendo los archivos de siempre:
     · `documentacion-remuneracion/PRD Etapa 1/*.html`   las secciones del PRD (las que se pegan
                                                          en el Google Doc)
     · `documentacion-remuneracion/Casos-de-usuario-QA.md`
     · `documentacion-remuneracion/Etapa-1-PRD-de-Trabajo.md`  (el documento y su bitácora)
     · `documentacion-remuneracion/PRD Etapa 2/*.html` y `Etapa-2-PRD-de-Trabajo.md` (los bonos de
                                                          la empresa, desde el 17/10/2026)
     · `documentacion-remuneracion/Parametros-de-Empresa-Remuneracion.md`
     · `documentacion-remuneracion/portal/*.md`           inicio, recorrido, pendientes, glosario
     · `documentacion-remuneracion/maquetas/`             las maquetas, que se enlazan

   Se corre desde la raíz del proyecto:  node herramientas/generar-documentacion-remuneracion.mjs
   Escribe `documentacion-remuneracion/Documentacion-Remuneracion.html` y una copia, con las
   maquetas, en `public/documentacion-remuneracion/` (se abre en la app: /documentacion-remuneracion/index.html).

   Sin dependencias: el Markdown se convierte con el conversor chico de abajo, que cubre lo que
   usan estos documentos (títulos, párrafos, listas, tablas, citas, código, negrita, enlaces). */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { execSync } from 'node:child_process'

const RAIZ = process.cwd()
const DOC = join(RAIZ, 'documentacion-remuneracion')
const leer = p => readFileSync(join(DOC, p), 'utf8')

/* ── MARKDOWN → HTML ─────────────────────────────────────────────────────────────────────── */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function enLinea(t) {
  const codigos = []
  t = esc(t).replace(/`([^`]+)`/g, (_, c) => { codigos.push(c); return `@@COD${codigos.length - 1}@@` })
  t = t
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, href) => `<a href="${href}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`)
    .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/~~([^~]+?)~~/g, '<del>$1</del>')
    .replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[\s(«])_([^_\n]+?)_(?=[\s.,;:)»]|$)/g, '$1<em>$2</em>')
  return t.replace(/@@COD(\d+)@@/g, (_, i) => `<code>${codigos[i]}</code>`)
}
const fila = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'))
export function md(texto) {
  const L = texto.replace(/\r/g, '').split('\n')
  let i = 0
  const out = []
  const sangria = l => l.match(/^ */)[0].length
  while (i < L.length) {
    const l = L[i]
    if (!l.trim()) { i++; continue }
    if (/^```/.test(l)) {
      const buf = []; i++
      while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++])
      i++; out.push(`<pre class="formula">${esc(buf.join('\n'))}</pre>`); continue
    }
    const h = l.match(/^(#{1,6})\s+(.*)$/)
    if (h) { const n = Math.min(6, h[1].length + 1); out.push(`<h${n}>${enLinea(h[2])}</h${n}>`); i++; continue }
    if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); i++; continue }
    if (/^\s*>/.test(l)) {
      const buf = []
      while (i < L.length && /^\s*>/.test(L[i])) buf.push(L[i++].replace(/^\s*> ?/, ''))
      out.push(`<blockquote>${md(buf.join('\n'))}</blockquote>`); continue
    }
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{3,}/.test(L[i + 1])) {
      const cab = fila(l); i += 2
      const filas = []
      while (i < L.length && /^\s*\|/.test(L[i])) filas.push(fila(L[i++]))
      out.push(`<div class="tabla"><table><thead><tr>${cab.map(c => `<th>${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${enLinea(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
      continue
    }
    const li = l.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/)
    if (li) {
      // Una lista: cada ítem junta sus líneas de continuación (más sangradas) y sus sublistas.
      const base = li[1].length
      const ordenada = /\d/.test(li[2])
      const items = []
      while (i < L.length) {
        const m = L[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/)
        if (m && m[1].length === base) { items.push([m[3]]); i++; continue }
        if (L[i].trim() && sangria(L[i]) > base && items.length) { items[items.length - 1].push(L[i].slice(Math.min(sangria(L[i]), base + 2))); i++; continue }
        if (!L[i].trim() && i + 1 < L.length && sangria(L[i + 1]) > base && items.length && !/^\s*$/.test(L[i + 1])) { items[items.length - 1].push(''); i++; continue }
        break
      }
      const cuerpo = items.map(lineas => {
        const [primera, ...resto] = lineas
        const sub = resto.findIndex(x => /^\s*([-*+]|\d+[.)])\s+/.test(x))
        const texto = sub < 0 ? [primera, ...resto] : [primera, ...resto.slice(0, sub)]
        const anidado = sub < 0 ? '' : md(resto.slice(sub).join('\n'))
        return `<li>${enLinea(texto.map(x => x.trim()).join(' '))}${anidado}</li>`
      }).join('')
      out.push(ordenada ? `<ol>${cuerpo}</ol>` : `<ul>${cuerpo}</ul>`)
      continue
    }
    const buf = []
    while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|\s*>|\s*\||\s*([-*+]|\d+[.)])\s)/.test(L[i]) && !/^\s*---\s*$/.test(L[i])) buf.push(L[i++].trim())
    if (buf.length) out.push(`<p>${enLinea(buf.join(' '))}</p>`)
    else i++
  }
  return out.join('\n')
}

/* ── LAS FUENTES ─────────────────────────────────────────────────────────────────────────── */
const PRD = 'PRD Etapa 1'
const PRD2 = 'PRD Etapa 2'
function prd(nombre, carpeta = PRD) {
  const html = leer(join(carpeta, nombre))
  let cuerpo = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'))
  cuerpo = cuerpo.replace(/<h1>[\s\S]*?<\/h1>/, '').replace(/<p class="sub">[\s\S]*?<\/p>/, '')
  // Los títulos del PRD bajan un nivel: el título de la sección lo pone el documento.
  cuerpo = cuerpo.replace(/<(\/?)h3>/g, '<$1h4>').replace(/<(\/?)h2>/g, '<$1h3>')
  return `<div class="prd">${cuerpo.trim()}</div>`
}

// Casos de QA: la introducción, y cada caso con su flujo, su pantalla y su estado.
function casosQA() {
  const texto = leer('Casos-de-usuario-QA.md')
  const primero = texto.search(/^# FL-REM-1/m)
  const intro = texto.slice(texto.indexOf('\n') + 1, primero)
  const casos = []
  let flujo = ''
  for (const bloque of texto.slice(primero).split(/^(?=# |## CU-REM-)/m)) {
    if (/^# /.test(bloque)) { flujo = bloque.match(/^# (.*)$/m)[1]; continue }
    const m = bloque.match(/^## (CU-REM-\d+) · (.*)$/m)
    if (!m) continue
    const info = bloque.match(/^\|\s*CU-REM-\d+\s*\|(.*)$/m)
    const [flujos = '', pantalla = '', estado = '', origen = ''] = info ? fila('|' + info[1]) : []
    const cuerpo = bloque.replace(/^## .*$/m, '').replace(/\*\*1 · Información básica\*\*[\s\S]*?\n\n(?=\*\*Descripción)/, '').replace(/\n---\s*$/, '')
    casos.push({
      id: m[1], titulo: m[2].trim(), flujo, flujos, pantalla, origen,
      estado: /^Construido/i.test(estado) ? (/en parte|solo/i.test(estado) ? 'En parte' : 'Construido') : (estado ? 'Pendiente' : (/Pendientes/.test(flujo) ? 'Pendiente' : 'Construido')),
      estadoTexto: estado, html: md(cuerpo),
    })
  }
  return { intro: md(intro), casos }
}

// La bitácora del documento de trabajo, una entrada por fecha.
function bitacora() {
  const texto = leer('Etapa-1-PRD-de-Trabajo.md')
  const i = texto.search(/^## Bitácora/m)
  const entradas = texto.slice(i).split(/\n(?=- \*\*\d{2}\/\d{2}\/\d{4}\*\*)/).slice(1).map(e => {
    const f = e.match(/\*\*(\d{2}\/\d{2}\/\d{4})\*\*/)[1]
    return { fecha: f, html: md(e.replace(/^- \*\*\d{2}\/\d{2}\/\d{4}\*\* — /, '').replace(/\n {2}/g, '\n')) }
  })
  return { documento: md(texto.slice(texto.indexOf('\n') + 1, i)), entradas: entradas.reverse() }
}

/* ── LAS SECCIONES, EN EL ORDEN DEL ÍNDICE ───────────────────────────────────────────────── */
const qa = casosQA()
const bit = bitacora()
const CU = id => qa.casos.find(c => c.id === `CU-REM-${id}`)
const MAQ = {
  D: ['Propuesta D - Combinada.html', 'Propuesta D · el menú del módulo'],
  RA: ['Propuesta - Revisar y aprobar en un paso.html', 'Revisar y aprobar en un paso'],
  CA: ['Propuesta - Cadena de aprobacion.html', 'Cadena de aprobación'],
  FQ: ['Propuesta - Finiquito y quinquenio flujos mejorados.html', 'Finiquito y quinquenio · Flujos mejorados'],
  VR: ['Propuesta - Vacaciones reestructuradas.html', 'Vacaciones reestructuradas'],
  AX: ['Propuesta - A quien le toca desde un Excel.html', 'A quién le toca desde un Excel'],
}

/* Cada sección: id, grupo, título, html, de qué archivo sale, y con qué maquetas y casos de QA
   se relaciona (lo que arma los recuadros de arriba). */
const S = [
  { id: 'inicio', g: 'Empezar', t: 'Inicio', h: md(leer('portal/Inicio.md')), src: 'portal/Inicio.md' },
  { id: 'recorrido', ver: '/remuneracion/planilla', g: 'Empezar', t: 'Cómo recorrer el prototipo', h: md(leer('portal/Recorrido.md')), src: 'portal/Recorrido.md' },

  { id: 'estructura', ver: '/remuneracion/parametros', g: 'El producto', t: 'Estructura del módulo', h: prd('Estructura del modulo - Menu y parametros.html'), src: `${PRD}/Estructura del modulo - Menu y parametros.html`, maq: ['D'], cu: ['01'] },
  { id: 'planillas', ver: '/remuneracion/planilla', g: 'El producto', t: 'Planillas por mes', h: prd('Planilla de sueldos - Planillas por mes.html'), src: `${PRD}/Planilla de sueldos - Planillas por mes.html`, maq: ['D', 'RA', 'CA'], cu: ['09', '10', '11', '29', '12', '13', '32', '33', '34', '35', '36'] },
  { id: 'desglosada', ver: 'planilla:3', g: 'El producto', t: 'Planilla desglosada', h: prd('Planilla de sueldos - Planilla desglosada.html'), src: `${PRD}/Planilla de sueldos - Planilla desglosada.html`, maq: ['RA'], cu: ['19', '20', '21', '78', '79'] },
  { id: 'salida-ministerio', ver: 'planilla:4', g: 'El producto', t: 'Salida · Ministerio de Trabajo', h: prd('Salida Planilla del Ministerio.html'), src: `${PRD}/Salida Planilla del Ministerio.html`, cu: ['22', '30'] },
  { id: 'salidas-gestora', ver: 'planilla:4', g: 'El producto', t: 'Salidas · Gestora e Impuestos', h: prd('Salidas Gestora e Impuestos.html'), src: `${PRD}/Salidas Gestora e Impuestos.html`, cu: ['37', '38', '39'] },
  { id: 'salida-estandar', ver: 'planilla:4', g: 'El producto', t: 'Salida · Planilla de sueldos en formato estándar', h: prd('Salida Planilla de sueldos formato estandar.html'), src: `${PRD}/Salida Planilla de sueldos formato estandar.html`, cu: ['40'] },

  { id: 'bonos-empresa', ver: '/remuneracion/bonos/catalogo', g: 'Etapa 2 · Bonos', t: 'Catálogo de bonos y un bono', h: prd('Bonos de la empresa - Crear y asignar.html', PRD2), src: `${PRD2}/Bonos de la empresa - Crear y asignar.html`, cu: ['41', '42', '43', '44', '45', '46', '63'] },
  { id: 'montos-mes', ver: '/remuneracion/bonos/carga', g: 'Etapa 2 · Bonos', t: 'Carga mensual de bonos variables', h: prd('Bonos - Montos del mes y quien carga.html', PRD2), src: `${PRD2}/Bonos - Montos del mes y quien carga.html`, cu: ['47', '48', '49', '50', '64', '65', '66', '67'] },
  { id: 'a-quien', ver: '/remuneracion/bonos/catalogo', g: 'Etapa 2 · Bonos', t: 'Bonos y descuentos: a quién le toca', h: prd('Bonos y descuentos - A quien le toca.html', PRD2), src: `${PRD2}/Bonos y descuentos - A quien le toca.html`, cu: ['91', '92', '93', '94', '95', '96', '97', '149'] },
  { id: 'a-quien-excel', ver: '/remuneracion/bonos/catalogo', g: 'Etapa 2 · Bonos', t: 'A quién le toca desde un Excel', h: prd('Bonos y descuentos - A quien le toca desde un Excel.html', PRD2), src: `${PRD2}/Bonos y descuentos - A quien le toca desde un Excel.html`, maq: ['AX'], cu: ['288', '289', '290', '291', '292', '293', '294'] },
  { id: 'bonos-planilla', ver: 'planilla:3', g: 'Etapa 2 · Bonos', t: 'Los bonos en la planilla y la aprobación', h: prd('Bonos en la planilla y la aprobacion.html', PRD2), src: `${PRD2}/Bonos en la planilla y la aprobacion.html`, cu: ['51', '52'] },
  { id: 'descuentos-empresa', ver: '/remuneracion/descuentos/catalogo', g: 'Etapa 2 · Descuentos', t: 'Descuentos de la empresa: catálogo, tope y categorías', h: prd('Descuentos de la empresa - Catalogo, tope y categorias.html', PRD2), src: `${PRD2}/Descuentos de la empresa - Catalogo, tope y categorias.html`, cu: ['68', '69', '70', '71', '76', '77'] },
  { id: 'prestamos-anticipos', ver: '/remuneracion/descuentos/prestamos', g: 'Etapa 2 · Descuentos', t: 'Préstamos, descuentos a una persona y anticipos', h: prd('Descuentos - Prestamos, a una persona y anticipos.html', PRD2), src: `${PRD2}/Descuentos - Prestamos, a una persona y anticipos.html`, cu: ['72', '73', '74', '75'] },
  { id: 'boleta', ver: '/remuneracion/boletas', g: 'Etapa 2 · Boleta', t: 'Boleta de pago: boletas del mes, configuración y Mis boletas', h: prd('Boleta de pago - Boletas del mes, configuracion y Mis boletas.html', PRD2), src: `${PRD2}/Boleta de pago - Boletas del mes, configuracion y Mis boletas.html`, cu: ['80', '81', '82', '83', '84', '85', '86', '87', '88', '89', '90'] },
  { id: 'rciva-f110', ver: '/remuneracion/rc-iva/registro', g: 'Etapa 2 · RC-IVA', t: 'RC-IVA: Formulario 110, saldo a favor y UFV', h: prd('RC-IVA - Formulario 110, saldo a favor y UFV.html', PRD2), src: `${PRD2}/RC-IVA - Formulario 110, saldo a favor y UFV.html`, cu: ['98', '99', '100', '101', '102', '103', '104', '105', '106', '107', '108'] },
  { id: 'rciva-resultado', ver: '/remuneracion/rc-iva/registro', g: 'Etapa 2 · RC-IVA', t: 'RC-IVA: el resultado a la vista', h: prd('RC-IVA - El resultado a la vista.html', PRD2), src: `${PRD2}/RC-IVA - El resultado a la vista.html`, cu: ['116', '117', '118', '119', '120', '121', '122', '123', '124', '125', '126'] },
  { id: 'saldos-panel', ver: '/remuneracion/rc-iva/saldos', g: 'Etapa 2 · RC-IVA', t: 'Saldos a favor: el panel de cada persona', h: prd('Saldos a favor - El panel de cada persona.html', PRD2), src: `${PRD2}/Saldos a favor - El panel de cada persona.html`, cu: ['127', '128'] },
  { id: 'rciva-excel-05-11', ver: '/remuneracion/rc-iva/registro', g: 'Etapa 2 · RC-IVA', t: 'RC-IVA: subir la casilla 693 desde Excel y el respaldo opcional', h: prd('RC-IVA - Subir Excel y respaldo opcional.html', PRD2), src: `${PRD2}/RC-IVA - Subir Excel y respaldo opcional.html`, cu: ['147', '148'] },
  { id: 'reabrir-06-11', ver: '/remuneracion/planilla', g: 'Etapa 2 · Ajustes', t: 'Planilla: reabrir una planilla aprobada y las presentaciones', h: prd('Planilla - Reabrir y presentaciones.html', PRD2), src: `${PRD2}/Planilla - Reabrir y presentaciones.html`, cu: ['150', '151', '152', '153', '154'] },
  { id: 'qr-06-11', ver: '/remuneracion/boletas/configuracion', g: 'Etapa 2 · Ajustes', t: 'Boleta: QR para verificar que es auténtica', h: prd('Boleta - QR para verificar.html', PRD2), src: `${PRD2}/Boleta - QR para verificar.html`, cu: ['155', '156'] },
  { id: 'rcsaldo-26-11', ver: '/remuneracion/boletas/configuracion', g: 'Etapa 2 · Ajustes', t: 'Boleta: el saldo a favor del RC-IVA en el encabezado', h: prd('Boleta - Saldo a favor del RC-IVA en el encabezado.html', PRD2), src: `${PRD2}/Boleta - Saldo a favor del RC-IVA en el encabezado.html`, cu: ['267'] },
  { id: 'app-26-11', ver: '/inicio', g: 'Etapa 2 · Ajustes', t: 'La app del celular: Mis remuneraciones', h: prd('App celular - Mis remuneraciones.html', PRD2), src: `${PRD2}/App celular - Mis remuneraciones.html`, cu: ['268', '269', '270', '271', '272', '273', '274', '275'] },
  { id: 'aguinaldo-09-11', ver: '/remuneracion/aguinaldo', g: 'Etapa 2 · Pagos anuales', t: 'Aguinaldo: la planilla de aguinaldo y los filtros de las salidas', h: prd('Aguinaldo - La planilla de aguinaldo.html', PRD2), src: `${PRD2}/Aguinaldo - La planilla de aguinaldo.html`, cu: ['157', '158', '159', '160', '161', '162', '163', '164', '165', '166', '167', '168'] },
  { id: 'prima-10-11', ver: '/remuneracion/prima', g: 'Etapa 2 · Pagos anuales', t: 'Prima: la planilla de la prima anual y la planilla interna con columnas a elegir', h: prd('Prima - La planilla de la prima anual.html', PRD2), src: `${PRD2}/Prima - La planilla de la prima anual.html`, cu: ['169', '170', '171', '172', '173', '174', '175', '176', '177', '178', '179', '180', '181', '182', '183', '207'] },
  { id: 'retroactivo-13-11', ver: '/remuneracion/retroactivo', g: 'Etapa 2 · Pagos anuales', t: 'Retroactivo: la planilla del retroactivo, quién recibe el incremento y el haber nuevo a las fichas', h: prd('Retroactivo - La planilla del retroactivo.html', PRD2), src: `${PRD2}/Retroactivo - La planilla del retroactivo.html`, cu: ['193', '194', '195', '196', '197', '198', '199', '200', '201', '202', '203', '204', '205', '206', '208', '209'] },
  { id: 'subsidios-16-11', ver: '/remuneracion/subsidios/bajas', g: 'Etapa 2 · Subsidios', t: 'Subsidios: bajas médicas, planilla de incapacidad, saldo con la Caja y subsidios de maternidad', h: prd('Subsidios - Bajas medicas y subsidios de maternidad.html', PRD2), src: `${PRD2}/Subsidios - Bajas medicas y subsidios de maternidad.html`, cu: ['220', '221', '222', '223', '224', '225', '226', '227', '228', '229', '230'] },
  { id: 'vacaciones-saldo', ver: '/remuneracion/vacaciones/saldos', g: 'Etapa 2 · Vacaciones', t: 'Vacaciones: el saldo y el kárdex', h: prd('Vacaciones - El saldo y el kardex.html', PRD2), src: `${PRD2}/Vacaciones - El saldo y el kardex.html`, cu: ['240', '241', '242', '243', '264'] },
  { id: 'vacaciones-05-12', ver: '/remuneracion/vacaciones/solicitudes', g: 'Etapa 2 · Vacaciones', t: 'Vacaciones: submenú, solicitudes, programación y reportes (con la escala y los feriados del 11/12)', h: prd('Vacaciones - Submenu, solicitudes, programacion y reportes.html', PRD2), src: `${PRD2}/Vacaciones - Submenu, solicitudes, programacion y reportes.html`, maq: ['VR'], cu: ['276', '277', '278', '279', '280', '281', '282', '283', '284', '285', '286', '287', '307', '308', '309', '310', '311', '312', '313', '327'] },
  { id: 'retiros', ver: '/remuneracion/retiros', g: 'Etapa 2 · Indemnización y retiro', t: 'Retiros: el protocolo y el finiquito', h: prd('Retiros - El protocolo y el finiquito.html', PRD2), src: `${PRD2}/Retiros - El protocolo y el finiquito.html`, cu: ['244', '245', '246', '247', '248'] },
  { id: 'quinquenio', ver: '/remuneracion/quinquenio', g: 'Etapa 2 · Indemnización y retiro', t: 'Quinquenio: la carta, el período y el monto', h: prd('Quinquenio - La carta, el periodo y el monto.html', PRD2), src: `${PRD2}/Quinquenio - La carta, el periodo y el monto.html`, cu: ['249', '250', '251'] },
  { id: 'finiquito-quinquenio-08-12', ver: '/remuneracion/retiros', g: 'Etapa 2 · Indemnización y retiro', t: 'Finiquito y quinquenio: los nueve pasos y el formulario del Ministerio (con la Configuración protegida del 14-15/12)', h: prd('Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio.html', PRD2), src: `${PRD2}/Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio.html`, maq: ['FQ'], cu: ['295', '296', '297', '298', '299', '300', '301', '302', '303', '304', '305', '306', '319', '320', '321', '322', '323', '324', '325', '326', '327'] },
  { id: 'pendientes-11-11', ver: '/remuneracion/descuentos/catalogo', g: 'Etapa 2 · Ajustes', t: 'Descuentos: lo que falta resolver', h: prd('Descuentos - Lo que falta resolver.html', PRD2), src: `${PRD2}/Descuentos - Lo que falta resolver.html`, cu: ['184', '185', '186', '187', '189', '190', '191', '192'] },
  { id: 'guardado-30-10', ver: '/remuneracion/descuentos/prestamos', g: 'Etapa 2 · Ajustes', t: 'El guardado de préstamos y descuentos', h: prd('Ajustes del 30-10 - El guardado de prestamos y descuentos.html', PRD2), src: `${PRD2}/Ajustes del 30-10 - El guardado de prestamos y descuentos.html`, cu: ['129', '130'] },
  { id: 'anticipos-03-11', ver: '/remuneracion/descuentos/anticipos', g: 'Etapa 2 · Ajustes', t: 'Anticipos: líquido pagable, a pagar y la quincena pagada', h: prd('Anticipos - Liquido pagable, a pagar y la quincena pagada.html', PRD2), src: `${PRD2}/Anticipos - Liquido pagable, a pagar y la quincena pagada.html`, cu: ['131', '132', '133', '134', '135', '136'] },
  { id: 'prestamos-03-11', ver: '/remuneracion/descuentos/prestamos', g: 'Etapa 2 · Ajustes', t: 'Préstamos: interés y aprobación', h: prd('Prestamos - Interes y aprobacion.html', PRD2), src: `${PRD2}/Prestamos - Interes y aprobacion.html`, cu: ['137', '138', '139', '140', '146'] },
  { id: 'quincena-05-11', ver: '/remuneracion/descuentos/anticipos', g: 'Etapa 2 · Ajustes', t: 'Quincena: un dato en la ficha, dos puertas', h: prd('Quincena - Un dato en la ficha, dos puertas.html', PRD2), src: `${PRD2}/Quincena - Un dato en la ficha, dos puertas.html`, cu: ['143', '144', '145'] },
  { id: 'ajustes-28-10', ver: 'planilla:3', g: 'Etapa 2 · Ajustes', t: 'Ajustes de la prueba del 28/10: aprobar, área, trato y RC-IVA', h: prd('Ajustes de la prueba del 28-10 - Aprobar, area, trato y RC-IVA.html', PRD2), src: `${PRD2}/Ajustes de la prueba del 28-10 - Aprobar, area, trato y RC-IVA.html`, cu: ['109', '110', '111', '112', '113', '114', '115'] },

  { id: 'calculo', ver: 'planilla:3', g: 'Reglas y parámetros', t: 'El cálculo', h: prd('Planilla de sueldos - El calculo.html'), src: `${PRD}/Planilla de sueldos - El calculo.html`, cu: ['14', '15', '16', '17', '18'] },
  { id: 'generales', ver: '/remuneracion/parametros', g: 'Reglas y parámetros', t: 'Generales · año y salario mínimo', h: prd('Parametros Generales - Base del anio y salario minimo.html'), src: `${PRD}/Parametros Generales - Base del anio y salario minimo.html`, cu: ['01'] },
  { id: 'cambiar-parametro', ver: '/remuneracion/parametros', g: 'Reglas y parámetros', t: 'Generales · cómo se cambia un parámetro', h: prd('Parametros Generales - Como se cambia un parametro.html'), src: `${PRD}/Parametros Generales - Como se cambia un parametro.html`, cu: ['58'] },
  { id: 'base-mes', ver: '/remuneracion/parametros', g: 'Reglas y parámetros', t: 'Base de cálculo del mes', h: prd('Parametro Base de calculo del mes.html'), src: `${PRD}/Parametro Base de calculo del mes.html`, cu: ['14'] },
  { id: 'clasificacion', ver: '/remuneracion/parametros', g: 'Reglas y parámetros', t: 'Clasificación laboral', h: prd('Parametro Clasificacion laboral de la empresa.html'), src: `${PRD}/Parametro Clasificacion laboral de la empresa.html`, cu: ['28'] },
  { id: 'bonos', ver: '/remuneracion/parametros/bonos', g: 'Reglas y parámetros', t: 'Bono de antigüedad', h: prd('Seccion Bonos - Bono de antiguedad.html'), src: `${PRD}/Seccion Bonos - Bono de antiguedad.html`, cu: ['15', '59'] },
  { id: 'descuentos', ver: '/remuneracion/parametros/descuentos', g: 'Reglas y parámetros', t: 'Descuentos de ley', h: prd('Seccion Descuentos de ley.html'), src: `${PRD}/Seccion Descuentos de ley.html`, cu: ['02', '16', '60'] },
  { id: 'aportes', ver: '/remuneracion/parametros/aportes-patronales', g: 'Reglas y parámetros', t: 'Aportes patronales', h: prd('Seccion Aportes patronales.html'), src: `${PRD}/Seccion Aportes patronales.html`, cu: ['31', '62'] },
  { id: 'rciva', ver: '/remuneracion/parametros/rc-iva', g: 'Reglas y parámetros', t: 'RC-IVA y UFV', h: prd('Parametros RC-IVA y UFV.html'), src: `${PRD}/Parametros RC-IVA y UFV.html`, cu: ['17', '61'] },
  { id: 'entidades', ver: '/remuneracion/parametros/entidades', g: 'Reglas y parámetros', t: 'Entidades', h: prd('Parametros Entidades - Ministerio, Cajas y Gestora.html'), src: `${PRD}/Parametros Entidades - Ministerio, Cajas y Gestora.html`, cu: ['03', '04', '05'] },
  { id: 'aprobacion', ver: '/remuneracion/parametros/aprobacion', g: 'Reglas y parámetros', t: 'La cadena de aprobación', h: prd('Parametros Aprobacion - La cadena de aprobacion.html'), src: `${PRD}/Parametros Aprobacion - La cadena de aprobacion.html`, cu: ['35', '36', '109'] },
  { id: 'fichas', ver: '/remuneracion/parametros', g: 'Reglas y parámetros', t: 'Fichas de parámetros', h: md(leer('Parametros-de-Empresa-Remuneracion.md').replace(/^# .*\n/, '')), src: 'Parametros-de-Empresa-Remuneracion.md' },

  { id: 'qa', g: 'Calidad', t: 'Casos de QA', n: qa.casos.length, h: '', src: 'Casos-de-usuario-QA.md' },

  { id: 'bitacora', g: 'Historia', t: 'Decisiones y bitácora', n: bit.entradas.length, h: '', src: 'Etapa-1-PRD-de-Trabajo.md · Bitácora' },
  { id: 'trabajo', g: 'Historia', t: 'Documento de trabajo', h: bit.documento, src: 'Etapa-1-PRD-de-Trabajo.md' },
  { id: 'trabajo-e2', g: 'Historia', t: 'Documento de trabajo · Etapa 2', h: md(leer('Etapa-2-PRD-de-Trabajo.md').replace(/^# .*\n/, '')), src: 'Etapa-2-PRD-de-Trabajo.md' },
  { id: 'pendientes', g: 'Historia', t: 'Pendientes', h: md(leer('portal/Pendientes.md')), src: 'portal/Pendientes.md' },

  { id: 'maquetas', g: 'Anexos', t: 'Maquetas', h: '', src: 'maquetas/' },
  { id: 'glosario', g: 'Anexos', t: 'Glosario', h: md(leer('portal/Glosario.md')), src: 'portal/Glosario.md' },
]

/* ── LAS CAPTURAS Y LOS ENLACES AL PROTOTIPO ───────────────────────────────────────────────
   `ver`: a qué pantalla del prototipo lleva «Abrir en el prototipo». Una ruta, o «planilla:N»
   para el paso N de la planilla del mes en curso (se resuelve al hacer clic).
   LAS CAPTURAS, de `herramientas/capturar-prototipo.mjs`: cada una dice en qué sección va y antes
   de qué título (`antes`); sin título, va arriba de todo. Se muestran con su recuadro animado.
   Sin capturas tomadas, el documento sale igual, sin imágenes. */
let CAPS = {}
try { CAPS = JSON.parse(leer('capturas/capturas.json')).capturas } catch { /* todavía no se tomaron */ }
const boton = s => (s.ver ? `<a class="abrir" data-ver="${s.ver}" href="#" title="Necesita el prototipo levantado">Abrir en el prototipo →</a>` : '')
/* EL REPRODUCTOR: la imagen entera, el resto oscurecido, un recuadro que pasa de un paso al
   otro y un globo con el texto de cada paso. Los datos van en el atributo; el script de la página
   lo anima. */
const figura = (c, clase = '') => {
  const pasos = c.pasos.map(x => ({ i: x.imagen, f: x.foco, t: x.texto }))
  const imagenes = [...new Set(pasos.map(x => x.i))]
  return `<figure class="captura${clase}" data-pasos='${JSON.stringify(pasos).replace(/'/g, '&#39;')}'>
    <div class="escena">${imagenes.map((im, k) => `<img src="${im}" alt="" loading="lazy" class="${k ? '' : 'on'}" data-src="${im}">`).join('')}<div class="foco"></div><div class="globo"><b></b><span></span></div></div>
    <figcaption><span class="en">${c.caso ? 'Flujo' : 'En el prototipo'}</span> <span class="tit">${esc(c.titulo)}${c.caso && !clase ? ` · <a href="#${c.caso}">${c.caso}</a>` : ''}</span>
      <span class="ctl"><button data-a="prev" title="Paso anterior">◀</button><button data-a="pausa" title="Pausar">❚❚</button><button data-a="next" title="Paso siguiente">▶</button><span class="puntos">${pasos.map(() => '<i></i>').join('')}</span></span></figcaption></figure>`
}
const capsDe = id => Object.values(CAPS).filter(c => c.seccion === id).sort((a, b) => a.orden - b.orden)
const sinTilde = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/* LAS DIVISIONES: cada explicación (un título h3 y lo que sigue hasta el próximo) es un bloque
   propio, con su animación adentro, debajo del título. Así se ve qué animación es de qué. Las
   capturas sin título que las ubique van arriba de la sección. */
function conCapturas(id, html) {
  const partes = html.split(/(?=<h3>)/)
  const arriba = []
  const tit = x => sinTilde((x.match(/^<h3>([\s\S]*?)<\/h3>/) || [, ''])[1].replace(/<[^>]+>/g, ''))
  const extra = partes.map(() => [])
  for (const c of capsDe(id)) {
    const k = c.antes ? partes.findIndex(x => tit(x).includes(sinTilde(c.antes))) : -1
    if (k >= 0) extra[k].push(figura(c)); else arriba.push(figura(c))
  }
  const cuerpo = partes.map((x, k) => {
    if (!/^<h3>/.test(x)) return x
    const fin = x.indexOf('</h3>') + 5
    return `<div class="bloque${extra[k].length ? ' con-captura' : ''}">${x.slice(0, fin)}${extra[k].join('')}${x.slice(fin)}</div>`
  }).join('')
  return { arriba: arriba.join(''), html: cuerpo }
}

// Las secciones con contenido propio.
S.find(s => s.id === 'qa').h = `
  <details class="intro"><summary>Cómo están escritos los casos y cómo preparar los datos de prueba</summary>${qa.intro}</details>
  <div class="filtros" id="fFlujo"><button data-f="" class="on">Todos los flujos</button>${[...new Set(qa.casos.map(c => c.flujo))].map(f => `<button data-f="${f}">${esc(f.replace(/ · /, ' · '))}</button>`).join('')}</div>
  <div class="filtros" id="fEstado"><button data-e="" class="on">Cualquier estado</button><button data-e="Construido">Construido</button><button data-e="En parte">En parte</button><button data-e="Pendiente">Pendiente</button></div>
  <div id="casos">${qa.casos.map(c => `
    <details class="caso" id="${c.id}" data-flujo="${c.flujo}" data-estado="${c.estado}">
      <summary><span class="id">${c.id}</span><span class="t">${enLinea(c.titulo)}</span><span class="chip ${c.estado === 'Construido' ? 'ok' : c.estado === 'En parte' ? 'info' : 'pend'}">${c.estado}</span></summary>
      <div class="meta">${c.pantalla ? `<span><b>Pantalla:</b> ${enLinea(c.pantalla)}</span>` : ''}${c.estadoTexto ? `<span><b>Estado:</b> ${enLinea(c.estadoTexto)}</span>` : ''}${c.origen ? `<span><b>Origen:</b> ${enLinea(c.origen)}</span>` : ''}</div>
      <div class="esc">${Object.values(CAPS).filter(k => k.caso === c.id).map(k => figura(k, ' flujo')).join('')}${c.html}</div>
    </details>`).join('')}</div>
  <p class="cuenta" id="cuenta"></p>`

S.find(s => s.id === 'bitacora').h = `
  <p class="lead">Cada decisión y cada cambio del módulo, con su fecha. Lo más nuevo arriba.</p>
  <input class="filtrar" id="fBit" type="search" placeholder="Filtrar la bitácora: tope, aprobación, Fabiola…">
  <div id="bit">${bit.entradas.map(e => `<div class="entrada"><div class="fecha">${e.fecha}</div><div>${e.html}</div></div>`).join('')}</div>`

const maquetas = readdirSync(join(DOC, 'maquetas')).filter(f => f.endsWith('.html'))
const aprobadas = Object.values(MAQ).map(m => m[0])
S.find(s => s.id === 'maquetas').h = `
  <p class="lead">Las maquetas que se aprobaron antes de construir cada parte. Se abren en una pestaña nueva.</p>
  <div class="tabla"><table><thead><tr><th>Maqueta</th><th>Qué decidió</th></tr></thead><tbody>
    <tr><td><a href="maquetas/${MAQ.D[0]}" target="_blank">Propuesta D · Combinada</a></td><td>El menú del módulo: secciones, Parámetros con pestañas, la lista de planillas y el detalle de cada mes (05/10)</td></tr>
    <tr><td><a href="maquetas/${MAQ.RA[0]}" target="_blank">Revisar y aprobar en un paso</a></td><td>La planilla en cuatro pasos, la barra de estado y el Historial en la cabecera (06/10)</td></tr>
    <tr><td><a href="maquetas/${MAQ.CA[0]}" target="_blank">Cadena de aprobación</a></td><td>La pestaña Aprobación y la planilla aprobándose paso a paso (06/10)</td></tr>
    <tr><td><a href="maquetas/Propuesta - Documentacion unificada.html" target="_blank">Documentación unificada</a></td><td>Este documento (07/10)</td></tr>
    <tr><td><a href="maquetas/${MAQ.VR[0]}" target="_blank">Vacaciones reestructuradas</a></td><td>Vacaciones como submenú de pantallas completas: solicitudes desde el celular, papeleta, programación y por lote, todas las vacaciones, reportes y la configuración A a E (05/12)</td></tr>
    <tr><td><a href="maquetas/${MAQ.AX[0]}" target="_blank">A quién le toca desde un Excel</a></td><td>La cuarta forma de decir a quién le toca un bono o un descuento: una lista fija desde un Excel (08/12)</td></tr>
    <tr><td><a href="maquetas/${MAQ.FQ[0]}" target="_blank">Finiquito y quinquenio · Flujos mejorados</a></td><td>Los nueve pasos del retiro, el formulario del Ministerio en Excel, la carpeta, el pago y el visado; el quinquenio en página entera, Mi quinquenio en la app y los reportes (08/12)</td></tr>
  </tbody></table></div>
  <h3>Alternativas que no se eligieron</h3>
  <p>Quedan como contexto de cómo se llegó a la Propuesta D.</p>
  <ul>${maquetas.filter(f => !aprobadas.includes(f) && !/Documentacion/.test(f)).map(f => `<li><a href="maquetas/${f}" target="_blank">${esc(f.replace(/\.html$/, ''))}</a></li>`).join('')}</ul>`

/* ── EL HTML ─────────────────────────────────────────────────────────────────────────────── */
let version = ''
try { version = execSync('git rev-parse --short HEAD', { cwd: RAIZ }).toString().trim() } catch { /* sin git */ }
const hoy = new Date()
const fechaGen = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`

const relaciones = s => {
  const maq = (s.maq || []).map(k => `<a href="maquetas/${MAQ[k][0]}" target="_blank">${MAQ[k][1]}</a>`).join('')
  const cus = (s.cu || []).map(CU).filter(Boolean).map(c => `<a href="#${c.id}">${c.id} · ${esc(c.titulo)}</a>`).join('')
  if (!maq && !cus) return ''
  return `<div class="relacion">${maq ? `<div class="rel"><b>Maquetas</b>${maq}</div>` : ''}${cus ? `<div class="rel"><b>Casos de QA</b>${cus}</div>` : ''}</div>`
}

const grupos = [...new Set(S.map(s => s.g))]
const nav = grupos.map(g => `<div class="grupo">${g}</div>${S.filter(s => s.g === g).map(s => `<a href="#${s.id}">${s.t}${s.n ? ` <span class="n">${s.n}</span>` : ''}</a>`).join('')}`).join('')
const secciones = S.map(s => {
  const { arriba, html: cuerpo } = conCapturas(s.id, s.h)
  return `
<section class="sec" id="${s.id}" data-titulo="${esc(s.t)}" data-grupo="${s.g}">
  <div class="miga">${s.g}</div>
  <div class="titulo"><h2>${s.id === 'inicio' ? 'Remuneración · Etapas 1 y 2' : s.t}</h2>${boton(s)}</div>
  ${arriba}
  ${relaciones(s)}
  ${cuerpo}
  <div class="fuente">Sale de <code>documentacion-remuneracion/${esc(s.src)}</code></div>
</section>`
}).join('')

const CSS = `
:root{--navy:#0C2D40;--green:#00E091;--green-fuerte:#00875A;--green-tint:#F3FFF9;--text:#334155;--text-muted:#64748b;--text-heading:#0C2D40;--border:#e8ecf0;--border-soft:#dfe5ea;--bg-app:#F2F5FB;--surface-card:#fff;--surface-hover:#F6F8FB;--amber-bg:rgba(245,158,11,.14);--amber:#b45309;--blue-bg:rgba(59,130,246,.12);--blue:#2563eb;--ok-bg:rgba(0,224,145,.14);--red:#b91c1c;--red-bg:#FDECEA;--mark:#fff3a3}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--text:#cbd5e1;--text-muted:#A9B7C6;--text-heading:#F5F7FA;--border:rgba(255,255,255,.08);--border-soft:rgba(255,255,255,.12);--bg-app:#0D1117;--surface-card:#161B22;--surface-hover:#1c2330;--green-tint:rgba(0,224,145,.08);--amber:#fbbf24;--blue:#93c5fd;--red:#fca5a5;--red-bg:rgba(185,28,28,.18);--mark:#5c4b00}}
:root[data-theme="dark"]{--text:#cbd5e1;--text-muted:#A9B7C6;--text-heading:#F5F7FA;--border:rgba(255,255,255,.08);--border-soft:rgba(255,255,255,.12);--bg-app:#0D1117;--surface-card:#161B22;--surface-hover:#1c2330;--green-tint:rgba(0,224,145,.08);--amber:#fbbf24;--blue:#93c5fd;--red:#fca5a5;--red-bg:rgba(185,28,28,.18);--mark:#5c4b00}
*{box-sizing:border-box}html,body{margin:0}
body{background:var(--bg-app);color:var(--text);font:14px/1.6 'Poppins',system-ui,-apple-system,sans-serif}
a{color:var(--blue)}
.top{position:sticky;top:0;z-index:10;background:var(--navy);color:#fff;display:flex;gap:14px;align-items:center;padding:10px 16px;flex-wrap:wrap}
.top .marca{font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--green);text-transform:uppercase}
.top h1{font-size:15px;margin:0;font-weight:600}
.top .gen{font-size:11.5px;opacity:.7}
.buscar{margin-left:auto;position:relative;flex:0 1 380px;min-width:200px}
.buscar input{width:100%;font:inherit;font-size:13px;padding:7px 12px 7px 32px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff}
.buscar input::placeholder{color:rgba(255,255,255,.55)}
.buscar span{position:absolute;left:10px;top:6px;opacity:.6}
.resultados{position:absolute;top:calc(100% + 6px);left:0;right:0;background:var(--surface-card);color:var(--text);border:1px solid var(--border);border-radius:10px;box-shadow:0 12px 30px rgba(12,45,64,.2);padding:6px;display:none;max-height:420px;overflow:auto}
.resultados.on{display:block}
.resultados a{display:block;padding:7px 9px;border-radius:7px;text-decoration:none;color:var(--text)}
.resultados a:hover,.resultados a.sel{background:var(--surface-hover)}
.resultados b{color:var(--text-heading)}
.resultados small{display:block;color:var(--text-muted);font-size:11.5px}
.resultados mark{background:var(--mark);color:inherit}
.resultados .nada{padding:8px;color:var(--text-muted);font-size:12.5px}
.menuBtn{display:none;background:none;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:8px;padding:5px 9px;font:inherit;cursor:pointer}
.cuerpo{display:grid;grid-template-columns:270px minmax(0,1fr);max-width:1320px;margin:0 auto}
nav.lado{position:sticky;top:52px;align-self:start;height:calc(100vh - 52px);overflow:auto;padding:18px 10px 30px 16px;border-right:1px solid var(--border)}
.grupo{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);margin:16px 8px 6px}
.grupo:first-child{margin-top:0}
nav.lado a{display:flex;justify-content:space-between;gap:6px;padding:6px 10px;border-radius:8px;text-decoration:none;color:var(--text);font-size:13px}
nav.lado a:hover{background:var(--surface-hover)}
nav.lado a.on{background:var(--green-tint);color:var(--text-heading);font-weight:600;box-shadow:inset 3px 0 0 var(--green)}
nav.lado a .n{font-size:11px;color:var(--text-muted)}
main{padding:24px 28px 80px;min-width:0}
.sec{display:none;max-width:900px}.sec.on{display:block}
.miga{font-size:12px;color:var(--text-muted);margin-bottom:4px}
h2{font-size:24px;color:var(--text-heading);margin:0 0 10px;letter-spacing:-.2px}
h3{font-size:17px;color:var(--text-heading);margin:28px 0 8px}
h4,h5,h6{font-size:14.5px;color:var(--text-heading);margin:20px 0 6px}
.lead{color:var(--text-muted);margin:0 0 16px}
p,li{max-width:80ch}
code{font-family:ui-monospace,Menlo,monospace;font-size:12px;background:var(--surface-hover);border:1px solid var(--border);border-radius:5px;padding:0 4px}
.tabla{overflow-x:auto;margin:10px 0}
table{width:100%;border-collapse:collapse;font-size:13px;background:var(--surface-card)}
th,td{text-align:left;padding:8px 10px;border:1px solid var(--border);vertical-align:top}
th{background:var(--surface-hover);font-size:12px;color:var(--text-heading)}
td.et{background:var(--surface-hover);font-weight:600;width:30%}
blockquote{margin:12px 0;padding:8px 14px;border-left:4px solid #E0A800;background:var(--amber-bg);border-radius:0 10px 10px 0}
.prd .aviso{border-left:4px solid #E0A800;background:var(--amber-bg);padding:10px 14px;margin:12px 0;border-radius:0 10px 10px 0}
.prd .alerta{border-left:4px solid #C0392B;background:var(--red-bg);padding:10px 14px;margin:12px 0;border-radius:0 10px 10px 0}
.prd .nota{border-left:4px solid #8fa3ae;background:var(--surface-hover);padding:10px 14px;margin:12px 0;border-radius:0 10px 10px 0}
.prd .bien{border-left:4px solid var(--green-fuerte);background:var(--ok-bg);padding:10px 14px;margin:12px 0;border-radius:0 10px 10px 0}
.formula,.prd .formula{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;background:var(--surface-hover);border:1px solid var(--border);border-radius:10px;padding:10px 12px;white-space:pre-wrap;overflow-x:auto}
.prd table{border-radius:8px;overflow:hidden}
hr{border:none;border-top:1px solid var(--border);margin:22px 0}
.chip{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}
.chip.ok{background:var(--ok-bg);color:var(--green-fuerte)}.chip.pend{background:var(--amber-bg);color:var(--amber)}.chip.info{background:var(--blue-bg);color:var(--blue)}
.relacion{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:4px 0 18px}
.rel{border:1px dashed var(--border-soft);border-radius:12px;padding:10px 12px;font-size:12.5px;background:var(--surface-card)}
.rel b{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);margin-bottom:4px}
.rel a{display:block;line-height:1.5}
.fuente{font-size:11.5px;color:var(--text-muted);border-top:1px solid var(--border);margin-top:28px;padding-top:8px}
.filtros{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 10px}
.filtros button{font:inherit;font-size:12px;padding:4px 11px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);color:var(--text-muted);cursor:pointer}
.filtros button.on{background:var(--navy);border-color:var(--navy);color:#fff}
details.intro{background:var(--surface-card);border:1px solid var(--border);border-radius:12px;padding:0 14px;margin:0 0 12px}
details.intro summary{cursor:pointer;padding:10px 0;font-weight:600;color:var(--text-heading)}
details.caso{background:var(--surface-card);border:1px solid var(--border);border-radius:12px;margin:8px 0;padding:0 14px}
details.caso summary{cursor:pointer;padding:11px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;list-style:none}
details.caso summary::-webkit-details-marker{display:none}
details.caso summary .id{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--text-muted)}
details.caso summary .t{font-weight:600;color:var(--text-heading);flex:1;min-width:200px}
details.caso .meta{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--text-muted);padding-bottom:6px;border-bottom:1px solid var(--border)}
details.caso .esc{font-size:13px;padding:4px 0 12px}
details.caso[open]{box-shadow:0 4px 16px rgba(12,45,64,.08)}
.cuenta{font-size:12px;color:var(--text-muted)}
.filtrar{width:100%;max-width:420px;font:inherit;font-size:13px;padding:7px 12px;border-radius:9px;border:1px solid var(--border-soft);background:var(--surface-card);color:var(--text);margin:0 0 10px}
.entrada{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;border-bottom:1px solid var(--border);padding:10px 0;font-size:13px}
.entrada .fecha{font-weight:700;color:var(--text-heading);font-variant-numeric:tabular-nums}
.entrada p{margin:0 0 6px}
.titulo{display:flex;gap:12px;align-items:baseline;justify-content:space-between;flex-wrap:wrap}
.abrir{font-size:12.5px;font-weight:600;text-decoration:none;background:var(--navy);color:#fff;padding:6px 12px;border-radius:9px;white-space:nowrap}
.abrir:hover{background:var(--green-fuerte)}
/* LAS DIVISIONES: cada explicación en su bloque. */
.bloque{background:var(--surface-card);border:1px solid var(--border);border-radius:14px;padding:4px 18px 10px;margin:16px 0}
.bloque>h3{margin-top:14px;padding-bottom:8px;border-bottom:1px solid var(--border)}
.bloque.con-captura{border-left:4px solid var(--green)}
/* EL REPRODUCTOR: imagen entera, el resto oscurecido, recuadro que se mueve, globo con el texto. */
.captura{margin:12px 0 16px}
.captura .escena{position:relative;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:#fff;aspect-ratio:16/10;box-shadow:0 6px 24px rgba(12,45,64,.10)}
.captura .escena img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:0;transition:opacity .6s}
.captura .escena img.on{opacity:1}
.captura .foco{position:absolute;border:2px solid var(--green);border-radius:10px;box-shadow:0 0 0 0 rgba(0,224,145,.55),0 0 0 9999px rgba(12,45,64,.42);opacity:0;transition:left .7s ease,top .7s ease,width .7s ease,height .7s ease,opacity .5s;pointer-events:none}
.captura .foco.on{opacity:1;animation:latir 1.8s ease-out infinite}
/* El recuadro va POR FUERA de lo que señala (con aire alrededor) y el halo crece hacia afuera:
   así no tapa los bordes ni las partes finas, como una línea de texto. */
@keyframes latir{0%{box-shadow:0 0 0 0 rgba(0,224,145,.55),0 0 0 9999px rgba(12,45,64,.42)}70%,100%{box-shadow:0 0 0 12px rgba(0,224,145,0),0 0 0 9999px rgba(12,45,64,.42)}}
.captura .globo{position:absolute;max-width:min(380px,70%);background:var(--navy);color:#fff;font-size:13px;line-height:1.4;padding:8px 12px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s,left .7s,top .7s;pointer-events:none;display:flex;gap:8px;align-items:flex-start}
.captura .globo.on{opacity:1;transform:none}
.captura .globo b{flex:none;background:var(--green);color:var(--navy);border-radius:999px;min-width:22px;height:22px;display:grid;place-items:center;font-size:12px}
.captura figcaption{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--text-muted);margin-top:8px}
.captura .tit{flex:1;min-width:160px}
.captura .en{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--green-fuerte);background:var(--ok-bg);padding:1px 7px;border-radius:999px}
.captura.flujo .en{color:var(--blue);background:var(--blue-bg)}
.captura .ctl{display:flex;gap:4px;align-items:center}
.captura .ctl button{font:inherit;font-size:11px;border:1px solid var(--border-soft);background:var(--surface-card);color:var(--text-muted);border-radius:7px;width:28px;height:24px;cursor:pointer}
.captura .ctl button:hover{border-color:var(--green)}
.captura .puntos{display:flex;gap:4px;margin-left:6px}
.captura .puntos i{width:7px;height:7px;border-radius:50%;background:var(--border-soft);cursor:pointer}
.captura .puntos i.on{background:var(--green-fuerte)}
.captura.flujo{background:var(--surface-hover);border:1px solid var(--border);border-radius:12px;padding:10px}
@media (prefers-reduced-motion:reduce){.captura .foco.on{animation:none}.captura .foco,.captura .globo,.captura .escena img{transition:none}}
.resalte{animation:resalte 2s ease-out}@keyframes resalte{from{background:var(--mark)}to{background:transparent}}
@media (max-width:860px){.cuerpo{grid-template-columns:1fr}nav.lado{position:fixed;top:0;left:0;bottom:0;width:280px;height:100vh;background:var(--surface-card);z-index:30;transform:translateX(-100%);transition:transform .2s;box-shadow:10px 0 30px rgba(0,0,0,.2);padding-top:60px}nav.lado.abierto{transform:none}.menuBtn{display:inline-block}main{padding:18px 16px 60px}.buscar{flex-basis:100%;margin-left:0}.entrada{grid-template-columns:1fr;gap:2px}}
@media print{.top,nav.lado,.filtros,.filtrar{display:none}.cuerpo{display:block}.sec{display:block!important;page-break-after:always}details{display:block}details>*{display:block}}
`

const JS = `
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const norm = s => (s || '').normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase()

// Casos de QA: filtros por flujo y por estado.
let fFlujo = '', fEstado = ''
function filtrarCasos() {
  let n = 0
  $$('#casos .caso').forEach(c => { const ve = (!fFlujo || c.dataset.flujo === fFlujo) && (!fEstado || c.dataset.estado === fEstado); c.style.display = ve ? '' : 'none'; if (ve) n++ })
  $('#cuenta').textContent = 'Viendo ' + n + ' de ' + $$('#casos .caso').length + ' casos.'
}
const filtro = (id, k, set) => $$('#' + id + ' button').forEach(b => b.onclick = () => { $$('#' + id + ' button').forEach(x => x.classList.toggle('on', x === b)); set(b.dataset[k]); filtrarCasos() })
filtro('fFlujo', 'f', v => { fFlujo = v }); filtro('fEstado', 'e', v => { fEstado = v })
filtrarCasos()

// Bitácora: filtro de texto.
$('#fBit').addEventListener('input', e => { const t = norm(e.target.value); $$('#bit .entrada').forEach(x => { x.style.display = !t || norm(x.textContent).includes(t) ? '' : 'none' }) })

// Navegación: una sección por vez, según el #. Un caso de QA abre su sección y se despliega.
function ir() {
  const id = decodeURIComponent((location.hash || '#inicio').slice(1))
  const el = document.getElementById(id)
  const sec = el?.classList.contains('sec') ? el : el?.closest('.sec') || document.getElementById('inicio')
  $$('.sec').forEach(s => s.classList.toggle('on', s === sec))
  $$('nav.lado a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id))
  $('#lado').classList.remove('abierto')
  if (el && el.tagName === 'DETAILS') {
    if (el.style.display === 'none') { fFlujo = ''; fEstado = ''; $$('#fFlujo button, #fEstado button').forEach(x => x.classList.toggle('on', !(x.dataset.f || x.dataset.e))); filtrarCasos() }
    el.open = true; el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); el.classList.remove('resalte'); void el.offsetWidth; el.classList.add('resalte')
  } else if (el && !el.classList.contains('sec')) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70) }
  else window.scrollTo(0, 0)
}
window.addEventListener('hashchange', ir)
$('#menuBtn').onclick = () => $('#lado').classList.toggle('abierto')

// El buscador: secciones, títulos dentro de ellas, casos de QA y entradas de la bitácora.
const INDICE = []
$$('.sec').forEach(s => {
  INDICE.push({ href: '#' + s.id, t: s.dataset.titulo, d: s.dataset.grupo, txt: norm(s.textContent), raw: s.textContent })
})
$$('#casos .caso').forEach(c => INDICE.push({ href: '#' + c.id, t: c.querySelector('.id').textContent + ' · ' + c.querySelector('.t').textContent, d: 'Caso de QA · ' + c.dataset.flujo, txt: norm(c.textContent), raw: c.textContent, prio: 1 }))
const q = $('#q'), res = $('#res')
function fragmento(raw, t) {
  const n = norm(raw), i = n.indexOf(t)
  if (i < 0) return ''
  const a = Math.max(0, i - 50), b = Math.min(raw.length, i + t.length + 70)
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return (a ? '…' : '') + esc(raw.slice(a, i)) + '<mark>' + esc(raw.slice(i, i + t.length)) + '</mark>' + esc(raw.slice(i + t.length, b)) + (b < raw.length ? '…' : '')
}
q.addEventListener('input', () => {
  const t = norm(q.value.trim())
  if (t.length < 2) { res.classList.remove('on'); return }
  // Primero lo que lo tiene en el título; después, lo que más habla del tema.
  const puntaje = x => (norm(x.t).includes(t) ? 1000 : 0) + Math.min(200, x.txt.split(t).length - 1)
  const hits = INDICE.filter(x => x.txt.includes(t)).map(x => ({ ...x, p: puntaje(x) })).sort((x, y) => y.p - x.p)
  res.innerHTML = hits.length ? hits.slice(0, 15).map(h => '<a href="' + h.href + '"><b>' + h.t + '</b><small>' + h.d + '</small><small>' + fragmento(h.raw.replace(/\\s+/g, ' '), t) + '</small></a>').join('') + (hits.length > 15 ? '<div class="nada">y ' + (hits.length - 15) + ' más: afina la búsqueda.</div>' : '') : '<div class="nada">Nada con «' + q.value.replace(/</g, '&lt;') + '».</div>'
  res.classList.add('on')
})
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); res.classList.remove('on'); q.blur() } } if (e.key === 'Escape') { res.classList.remove('on'); q.blur() } })
res.addEventListener('click', () => { res.classList.remove('on') })
document.addEventListener('click', e => { if (!e.target.closest('.buscar')) res.classList.remove('on') })
document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus() } })
// «Abrir en el prototipo»: desde la app, la ruta tal cual; como archivo suelto, en localhost.
const BASE = location.protocol.startsWith('http') ? '' : 'http://localhost:5173'
$$('.abrir').forEach(a => a.addEventListener('click', e => {
  e.preventDefault()
  let ruta = a.dataset.ver
  const m = ruta.match(/^planilla:(\d)$/)
  if (m) { const h = new Date(); ruta = '/remuneracion/planilla/' + h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '?paso=' + m[1] }
  window.open(BASE + ruta, '_blank')
}))
// EL REPRODUCTOR. Cada captura recorre sus pasos: primero la imagen entera, después cada parte
// recuadrada con su globo, y vuelve a empezar. Corre solo mientras está a la vista.
function reproductor(fig) {
  const pasos = JSON.parse(fig.dataset.pasos)
  const imgs = [...fig.querySelectorAll('.escena img')], foco = fig.querySelector('.foco'), globo = fig.querySelector('.globo')
  const puntos = [...fig.querySelectorAll('.puntos i')], pausa = fig.querySelector('[data-a="pausa"]')
  let k = -1, timer = null, pausado = false, visible = false
  const DUR = 4200, ENTERA = 1600
  function mostrar(n) {
    k = n
    puntos.forEach((p, j) => p.classList.toggle('on', j === k))
    if (k < 0) { foco.classList.remove('on'); globo.classList.remove('on'); return }
    const x = pasos[k]
    imgs.forEach(im => im.classList.toggle('on', im.dataset.src === x.i))
    // Con aire: 7px por lado, sin salirse de la imagen.
    const A = 7
    Object.assign(foco.style, { left: 'max(2px, calc(' + x.f.x + '% - ' + A + 'px))', top: 'max(2px, calc(' + x.f.y + '% - ' + A + 'px))', width: 'calc(' + x.f.w + '% + ' + 2 * A + 'px)', height: 'calc(' + x.f.h + '% + ' + 2 * A + 'px)' })
    foco.classList.add('on')
    globo.querySelector('b').textContent = pasos.length > 1 ? k + 1 : '•'
    globo.querySelector('span').textContent = x.t.replace(/^\\d+ · /, '')
    // El globo, debajo del recuadro si entra; si no, arriba. Nunca afuera de la imagen.
    const abajo = x.f.y + x.f.h < 72
    globo.style.top = abajo ? 'calc(' + (x.f.y + x.f.h) + '% + 20px)' : 'auto'
    globo.style.bottom = abajo ? 'auto' : 'calc(' + (100 - x.f.y) + '% + 20px)'
    globo.style.left = Math.min(Math.max(x.f.x, 1), 55) + '%'
    globo.classList.remove('on'); void globo.offsetWidth; globo.classList.add('on')
  }
  function siguiente() { clearTimeout(timer); if (pausado || !visible) return
    const n = k + 1 >= pasos.length ? -1 : k + 1
    mostrar(n); timer = setTimeout(siguiente, n < 0 ? ENTERA : DUR) }
  fig.querySelector('[data-a="next"]').onclick = () => { clearTimeout(timer); mostrar(Math.min(pasos.length - 1, k + 1)); if (!pausado) timer = setTimeout(siguiente, DUR) }
  fig.querySelector('[data-a="prev"]').onclick = () => { clearTimeout(timer); mostrar(Math.max(0, k - 1)); if (!pausado) timer = setTimeout(siguiente, DUR) }
  pausa.onclick = () => { pausado = !pausado; pausa.textContent = pausado ? '▶︎' : '❚❚'; pausa.title = pausado ? 'Seguir' : 'Pausar'; if (!pausado) siguiente(); else clearTimeout(timer) }
  puntos.forEach((p, j) => p.onclick = () => { clearTimeout(timer); mostrar(j); if (!pausado) timer = setTimeout(siguiente, DUR) })
  fig.querySelector('.escena').onclick = () => pausa.click()
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible && !timer) { k = -1; siguiente() } else if (!visible) { clearTimeout(timer); timer = null } }), { threshold: 0.35 }).observe(fig)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausado = true; pausa.textContent = '▶︎'; mostrar(0) }
}
$$('.captura').forEach(reproductor)
ir()
`

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Documentación de Remuneración</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<!-- GENERADO por herramientas/generar-documentacion-remuneracion.mjs el ${fechaGen}. No editar a mano: se corrige la fuente y se vuelve a generar. -->
<style>${CSS}</style>
</head>
<body>
<header class="top">
  <button class="menuBtn" id="menuBtn" aria-label="Abrir el índice">☰</button>
  <div><div class="marca">Souly HR · Remuneración</div><h1>Documentación · Etapas 1 y 2</h1></div>
  <div class="gen">Generado el ${fechaGen}${version ? ` · versión ${version}` : ''}</div>
  <div class="buscar"><span>⌕</span><input id="q" type="search" placeholder="Buscar (tecla /): tope, Solidario, CU-REM-36, anular…" autocomplete="off"><div class="resultados" id="res"></div></div>
</header>
<div class="cuerpo">
  <nav class="lado" id="lado" aria-label="Índice">${nav}</nav>
  <main>${secciones}</main>
</div>
<script>${JS}</script>
</body>
</html>
`

/* ── ESCRIBIR ────────────────────────────────────────────────────────────────────────────── */
writeFileSync(join(DOC, 'Documentacion-Remuneracion.html'), html)
const PUB = join(RAIZ, 'public', 'documentacion-remuneracion')
mkdirSync(join(PUB, 'maquetas'), { recursive: true })
writeFileSync(join(PUB, 'index.html'), html)
for (const f of readdirSync(join(DOC, 'maquetas'))) copyFileSync(join(DOC, 'maquetas', f), join(PUB, 'maquetas', f))
if (existsSync(join(DOC, 'capturas'))) {
  mkdirSync(join(PUB, 'capturas'), { recursive: true })
  for (const f of readdirSync(join(DOC, 'capturas'))) copyFileSync(join(DOC, 'capturas', f), join(PUB, 'capturas', f))
}
console.log(`Listo: ${S.length} secciones, ${qa.casos.length} casos de QA, ${bit.entradas.length} entradas de bitácora.`)
console.log('  documentacion-remuneracion/Documentacion-Remuneracion.html')
console.log('  public/documentacion-remuneracion/index.html  (en la app: /documentacion-remuneracion/index.html)')
if (!existsSync(join(DOC, 'maquetas', MAQ.D[0]))) console.log('⚠️  Falta la maqueta de la Propuesta D en documentacion-remuneracion/maquetas/')

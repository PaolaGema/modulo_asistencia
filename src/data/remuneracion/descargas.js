/* LAS DESCARGAS DE REMUNERACIÓN: Excel, PDF y texto separado por comas.

   Pedido de Israel (05/10/2026): la planilla del Ministerio «no sale bien» y tiene que poder
   bajarse en PDF, Excel y separado por comas. Sin librerías nuevas en el prototipo:

   · EXCEL es un .xlsx de verdad, armado acá: un zip con las piezas mínimas de un libro. Los
     montos van como NÚMEROS (se pueden sumar), y los códigos con ceros adelante —«001», el
     NUA— como TEXTO, para que Excel no se los coma.
   · PDF es la impresión del navegador sobre un documento hecho para eso (A4 apaisado), en un
     marco oculto: el cuadro de impresión ofrece «Guardar como PDF».
   · SEPARADO POR COMAS lleva al principio la marca de UTF-8, que es lo que hace que Excel lea
     bien los acentos.

   Y LA DESCARGA EN SÍ: el enlace se agrega a la página y la dirección del archivo se libera un
   rato después. Liberarla en el mismo instante cortaba la descarga en algunos navegadores. */

export function descargarBlob(nombre, blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url) }, 4000)
}

/* ── SEPARADO POR COMAS ── */
export function csv(titulos, filas, separador = ',') {
  const celda = v => {
    const t = v === null || v === undefined ? '' : String(v)
    return new RegExp(`["\\n\\r${separador}]`).test(t) ? `"${t.replace(/"/g, '""')}"` : t
  }
  return [titulos, ...filas].map(l => l.map(celda).join(separador)).join('\r\n')
}
export function descargarCSV(nombre, titulos, filas) {
  descargarBlob(nombre, new Blob(['\ufeff' + csv(titulos, filas)], { type: 'text/csv;charset=utf-8' }))
}

/* ── EXCEL (.xlsx) ── */
const xml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const columnaLetra = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26) } return s }

const TABLA_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 }
  return t
})()
function crc32(bytes) {
  let c = 0xFFFFFFFF
  for (let i = 0; i < bytes.length; i++) c = TABLA_CRC[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8)
  return (c ^ 0xFFFFFFFF) >>> 0
}

/* Un zip sin comprimir: alcanza para un .xlsx y no necesita ninguna librería. */
/* Cada parte puede ser texto o bytes (08/12/2026: el formulario del Ministerio lleva imágenes). */
export const zipPartes = archivos => zip(archivos)
function zip(archivos) {
  const enc = new TextEncoder()
  const partes = []
  const central = []
  let offset = 0
  for (const { nombre, contenido } of archivos) {
    const datos = typeof contenido === 'string' ? enc.encode(contenido) : contenido
    const nom = enc.encode(nombre)
    const crc = crc32(datos)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true)
    local.setUint16(8, 0, true); local.setUint32(14, crc, true)
    local.setUint32(18, datos.length, true); local.setUint32(22, datos.length, true); local.setUint16(26, nom.length, true)
    partes.push(new Uint8Array(local.buffer), nom, datos)
    const cen = new DataView(new ArrayBuffer(46))
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true)
    cen.setUint32(16, crc, true); cen.setUint32(20, datos.length, true); cen.setUint32(24, datos.length, true)
    cen.setUint16(28, nom.length, true); cen.setUint32(42, offset, true)
    central.push(new Uint8Array(cen.buffer), nom)
    offset += 30 + nom.length + datos.length
  }
  const tamCentral = central.reduce((a, b) => a + b.length, 0)
  const fin = new DataView(new ArrayBuffer(22))
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true)
  fin.setUint32(12, tamCentral, true); fin.setUint32(16, offset, true)
  return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

/* `numericas`: los índices de columna que van como número. El resto, como texto.
   `otras`: hojas más, cada una { hoja, titulos, filas, numericas } —la planilla tributaria lleva
   una hoja «DATOS» con el período y las UFV, como la real `[F15]`—.
   `arriba`: filas de encabezado antes de los títulos —empresa, mes, ciudad—, como las lleva la
   planilla de sueldos que se arma a mano. Los títulos quedan debajo y la vista se congela ahí.
   `validaciones` (08/12/2026, «Desde un Excel»): listas desplegables en la primera hoja, cada una
   { col, formula, filas }: `formula` es un rango de otra hoja ('Listas de Souly'!$A$2:$A$9) o una
   lista entre comillas ("Sí,No"). Avisa si se escribe otra cosa, pero deja escribirla. */
export function xlsx(titulos, filas, { hoja = 'Hoja1', numericas = new Set(), otras = [], arriba = [], validaciones = [] } = {}) {
  const listas = (vals, desde) => (vals.length ? `<dataValidations count="${vals.length}">` + vals.map(v => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorStyle="warning" errorTitle="No está en la lista" error="Ese valor no está como en Souly. Elíjalo de la lista." sqref="${columnaLetra(v.col)}${desde}:${columnaLetra(v.col)}${desde + Math.max(v.filas || 0, 500)}"><formula1>${xml(v.formula)}</formula1></dataValidation>`).join('') + '</dataValidations>' : '')
  const hojaXml = (tit, fil, num, arr = [], vals = []) => {
    const fila = (valores, r, esTitulo) => `<row r="${r}">` + valores.map((v, c) => {
      const ref = `${columnaLetra(c)}${r}`
      const vacio = v === null || v === undefined || v === ''
      if (vacio) return ''
      if (!esTitulo && num.has(c) && !Number.isNaN(Number(v))) return `<c r="${ref}"><v>${Number(v)}</v></c>`
      return `<c r="${ref}" t="inlineStr"${esTitulo ? ' s="1"' : ''}><is><t xml:space="preserve">${xml(v)}</t></is></c>`
    }).join('') + '</row>'
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${arr.length + 1}" topLeftCell="A${arr.length + 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      + `<cols><col min="1" max="${Math.max(1, tit.length)}" width="16" customWidth="1"/></cols>`
      + '<sheetData>' + arr.map((f, i) => fila(f, i + 1, true)).join('') + fila(tit, arr.length + 1, true)
      + fil.map((f, i) => fila(f, arr.length + i + 2, false)).join('') + '</sheetData>' + listas(vals, arr.length + 2) + '</worksheet>'
  }
  const hojas = [{ hoja, titulos, filas, numericas, arriba, validaciones }, ...otras.map(o => ({ numericas: new Set(), ...o }))]
  const n = hojas.length
  const tipos = hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
  const lista = hojas.map((h, i) => `<sheet name="${xml(h.hoja).slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')
  const rels = hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
  return zip([
    { nombre: '[Content_Types].xml', contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${tipos}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
    { nombre: '_rels/.rels', contenido: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { nombre: 'xl/workbook.xml', contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${lista}</sheets></workbook>` },
    { nombre: 'xl/_rels/workbook.xml.rels', contenido: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { nombre: 'xl/styles.xml', contenido: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
    ...hojas.map((h, i) => ({ nombre: `xl/worksheets/sheet${i + 1}.xml`, contenido: hojaXml(h.titulos, h.filas, h.numericas, h.arriba, h.validaciones) })),
  ])
}
export function descargarXLSX(nombre, titulos, filas, opciones) {
  descargarBlob(nombre, xlsx(titulos, filas, opciones))
}

/* ── PDF, por la impresión del navegador ── */
export function imprimirPDF({ titulo, subtitulo, titulos, filas, numericas = new Set() }) {
  const cab = titulos.map(t => `<th>${xml(t)}</th>`).join('')
  const cuerpo = filas.map(f => '<tr>' + f.map((v, c) => `<td${numericas.has(c) ? ' class="n"' : ''}>${xml(v)}</td>`).join('') + '</tr>').join('')
  const chica = titulos.length > 20
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${xml(titulo)}</title><style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; }
    h1 { font-size: 13pt; margin: 0 0 2px; } p { font-size: 8.5pt; color: #555; margin: 0 0 8px; }
    table { border-collapse: collapse; width: 100%; table-layout: auto; }
    th, td { border: 1px solid #999; padding: ${chica ? '2px 2px' : '3px 5px'}; font-size: ${chica ? '5.2pt' : '8pt'}; vertical-align: top; }
    th { background: #e8edf3; font-weight: bold; text-align: left; }
    td.n { text-align: right; white-space: nowrap; }
    thead { display: table-header-group; } tr { page-break-inside: avoid; }
  </style></head><body><h1>${xml(titulo)}</h1><p>${xml(subtitulo || '')}</p>
  <table><thead><tr>${cab}</tr></thead><tbody>${cuerpo}</tbody></table></body></html>`
  const marco = document.createElement('iframe')
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(marco)
  const doc = marco.contentWindow.document
  doc.open(); doc.write(html); doc.close()
  setTimeout(() => {
    marco.contentWindow.focus()
    marco.contentWindow.print()
    setTimeout(() => marco.remove(), 60000)
  }, 250)
}

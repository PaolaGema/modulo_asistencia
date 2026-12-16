/* LEER UNA PLANILLA QUE SUBE EL USUARIO: Excel (.xlsx) o separado por comas (.csv).

   Para «Montos del mes» (Etapa 2): Ventas manda sus comisiones en un Excel y se suben tal cual.
   Sin librerías, como las descargas (`descargas.js`): un .xlsx es un zip con XML adentro. Se
   busca la primera hoja, se descomprime con lo que trae el navegador (DecompressionStream) y se
   lee con DOMParser. Devuelve las filas como listas de textos, la primera incluida. */

async function inflar(bytes) {
  const ds = new DecompressionStream('deflate-raw')
  const flujo = new Blob([bytes]).stream().pipeThrough(ds)
  return new Uint8Array(await new Response(flujo).arrayBuffer())
}

/* Las entradas del zip, desde su directorio central. */
async function archivosDelZip(buf) {
  const v = new DataView(buf)
  let fin = buf.byteLength - 22
  while (fin >= 0 && v.getUint32(fin, true) !== 0x06054b50) fin--
  if (fin < 0) throw new Error('No es un archivo de Excel válido')
  const cuantos = v.getUint16(fin + 10, true)
  let pos = v.getUint32(fin + 16, true)
  const dec = new TextDecoder()
  const salida = {}
  for (let i = 0; i < cuantos; i++) {
    const metodo = v.getUint16(pos + 10, true)
    const tam = v.getUint32(pos + 20, true)
    const largoNombre = v.getUint16(pos + 28, true)
    const largoExtra = v.getUint16(pos + 30, true)
    const largoComent = v.getUint16(pos + 32, true)
    const local = v.getUint32(pos + 42, true)
    const nombre = dec.decode(new Uint8Array(buf, pos + 46, largoNombre))
    const inicio = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true)
    const datos = new Uint8Array(buf, inicio, tam)
    salida[nombre] = async () => dec.decode(metodo === 0 ? datos : await inflar(datos))
    pos += 46 + largoNombre + largoExtra + largoComent
  }
  return salida
}

const columna = ref => [...ref.replace(/\d+/g, '')].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1

async function leerXLSX(buf) {
  const zip = await archivosDelZip(buf)
  const xml = txt => new DOMParser().parseFromString(txt, 'application/xml')
  const compartidos = zip['xl/sharedStrings.xml']
    ? [...xml(await zip['xl/sharedStrings.xml']()).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join(''))
    : []
  const hoja = Object.keys(zip).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0]
  if (!hoja) throw new Error('El Excel no tiene hojas')
  const filas = []
  for (const row of xml(await zip[hoja]()).getElementsByTagName('row')) {
    const fila = []
    for (const c of row.getElementsByTagName('c')) {
      const t = c.getAttribute('t')
      const vEl = c.getElementsByTagName('v')[0]
      const valor = t === 's' ? compartidos[Number(vEl?.textContent)] ?? ''
        : t === 'inlineStr' ? [...c.getElementsByTagName('t')].map(x => x.textContent).join('')
        : vEl?.textContent ?? ''
      fila[columna(c.getAttribute('r') || 'A1')] = valor
    }
    filas.push([...fila].map(x => x ?? ''))
  }
  return filas
}

function leerCSV(txt) {
  const limpio = txt.replace(/^\uFEFF/, '') // la marca invisible (BOM) que Excel pone al inicio de algunos CSV
  const sep = (limpio.split('\n')[0].match(/;/g) || []).length > (limpio.split('\n')[0].match(/,/g) || []).length ? ';' : ','
  return limpio.split(/\r?\n/).filter(l => l.trim()).map(l => {
    const out = []
    let cur = '', dentro = false
    for (let i = 0; i < l.length; i++) {
      const ch = l[i]
      if (ch === '"') { if (dentro && l[i + 1] === '"') { cur += '"'; i++ } else dentro = !dentro }
      else if (ch === sep && !dentro) { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur)
    return out.map(x => x.trim())
  })
}

/* Solo Excel (.xlsx) o texto separado por comas (.csv, .txt). Un Excel antiguo (.xls) o cualquier
   otro archivo se leía como texto y salía «0 filas» sin decir por qué (prueba de UX, 05/11/2026). */
export async function leerPlanilla(archivo) {
  const nombre = archivo.name || ''
  if (/\.xls$/i.test(nombre)) throw new Error('Es un Excel antiguo (.xls). Ábralo en Excel y guárdelo como «Libro de Excel (.xlsx)».')
  if (!/\.(xlsx|csv|txt)$/i.test(nombre)) throw new Error(`«${nombre}» no es un Excel. Suba un archivo .xlsx o .csv.`)
  const buf = await archivo.arrayBuffer()
  if (/\.xlsx$/i.test(nombre)) return leerXLSX(buf)
  return leerCSV(new TextDecoder().decode(buf))
}

/* Un monto escrito a la boliviana o a la inglesa: «1.240,50», «1,240.50», «1240.5», «1240». */
export function montoDeTexto(t) {
  const s = String(t ?? '').replace(/[^\d.,-]/g, '')
  if (!s) return null
  // Un solo separador seguido de grupos de tres cifras es de miles: «1.240» y «1,240» son 1240.
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(s) && !(s.includes('.') && s.includes(','))) return Number(s.replace(/[.,]/g, ''))
  const coma = s.lastIndexOf(','), punto = s.lastIndexOf('.')
  const decimal = coma > punto ? ',' : '.'
  const n = Number(decimal === ',' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

/* ── ASISTENCIA PRO · REPORTES EN PDF ──────────────────────────────────────────────────────────
   La misma tabla que va a Excel, en una hoja para imprimir o mandar: A4 horizontal, siempre en blanco, con la empresa, el
   título, los filtros, los títulos de columna repetidos en cada hoja y «Página n de N». Es texto de verdad (se busca y se
   copia), no una foto. La librería se baja recién al pedirlo. */
const NAVY = [12, 45, 64], GRIS = [82, 99, 111], LINEA = [225, 232, 238], SUAVE = [247, 249, 251]
const M = 12, ANCHO = 297, ALTO = 210, PIE = 14, PAD = 2, LH = 3.7
/* Lo que la letra del PDF no tiene. */
const limpio = v => String(v ?? '').replace(/−/g, '-').replace(/[→›]/g, '>').replace(/≤/g, '<=').replace(/\u202f|\u00a0/g, ' ')
/* Números, horas y porcentajes a la derecha; el código no es una cantidad. */
export const esNumerica = (titulo, valores) => !/^c[óo]digo$/i.test(titulo) && valores.some(v => /\d/.test(v)) && valores.every(v => /^[\d.,:%\s-]*$|^—$|^No marcó$/.test(limpio(v)))

/* Reparte el ancho: cada columna pide lo de su texto más largo; si no entran, ceden las de texto. */
export function anchos(pedidos, numericas, total) {
  const suma = pedidos.reduce((a, b) => a + b, 0)
  if (suma <= total) { const n = numericas.filter(x => !x).length || pedidos.length; return pedidos.map((w, i) => w + (!numericas[i] || n === pedidos.length ? (total - suma) / n : 0)) }
  const fijas = pedidos.reduce((a, w, i) => a + (numericas[i] ? w : 0), 0), texto = suma - fijas
  if (fijas > total * 0.75) return pedidos.map(w => w * total / suma)
  return pedidos.map((w, i) => (numericas[i] ? w : w * (total - fijas) / texto))
}

export async function armarPdf({ titulo, detalle, nota, cols, filas, total, empresa, nit, emitido, logo }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape', compress: true })
  const W = ANCHO - M * 2
  const datos = filas.map(f => f.map(limpio)), titulos = cols.map(limpio), pieT = total?.map(limpio)
  const num = titulos.map((t, i) => esNumerica(t, datos.map(f => f[i])))
  const letra = (n, negrita, color = [31, 41, 51]) => { doc.setFont('helvetica', negrita ? 'bold' : 'normal'); doc.setFontSize(n); doc.setTextColor(...color) }
  letra(8.5, true)
  const palabra = t => Math.max(...t.split(' ').map(x => doc.getTextWidth(x)))
  const cab = titulos.map((t, i) => (num[i] ? Math.max(palabra(t), doc.getTextWidth(t) * 0.6) : doc.getTextWidth(t)))
  letra(8.5, false)
  const pedidos = titulos.map((_, i) => { let m = cab[i]; for (const f of datos) m = Math.max(m, doc.getTextWidth(f[i])); if (pieT) m = Math.max(m, doc.getTextWidth(pieT[i]) * 1.08); return m + PAD * 2 + 0.6 })
  const w = anchos(pedidos, num, W), x = w.reduce((a, v) => [...a, a.at(-1) + v], [M])
  const partir = (f, negrita) => { letra(8.5, negrita); return f.map((t, i) => doc.splitTextToSize(t, w[i] - PAD * 2)) }
  const pintar = (celdas, y, alto) => celdas.forEach((ls, i) => ls.forEach((l, k) => doc.text(l, num[i] ? x[i + 1] - PAD : x[i] + PAD, y + (alto - ls.length * LH) / 2 + LH * (k + 0.76), { align: num[i] ? 'right' : 'left' })))
  let y = M

  /* El logo de Souly a la izquierda; la empresa, a la derecha. `logo`: { img, prop } o nada, si no se pudo leer. */
  if (logo) doc.addImage(logo.img, 'PNG', M, y - 1, 32, 32 / logo.prop, 'logo', 'FAST')
  letra(9, true, NAVY); doc.text(limpio(empresa), ANCHO - M, y + 2.5, { align: 'right' })
  letra(8, false, GRIS); doc.text([nit && `NIT ${limpio(nit)}`, `Emitido el ${emitido}`].filter(Boolean), ANCHO - M, y + 6.6, { align: 'right' })
  y += 21; letra(15, true, NAVY); doc.text(limpio(titulo), M, y)
  y += 5.5; letra(9, false, GRIS)
  for (const t of [detalle, nota].filter(Boolean)) for (const l of doc.splitTextToSize(limpio(t), W)) { doc.text(l, M, y); y += 4.3 }
  y += 1.5

  const cabeza = partir(titulos, true), altoCab = Math.max(...cabeza.map(c => c.length)) * LH + 3.6
  const encabezar = () => { doc.setFillColor(...NAVY); doc.rect(M, y, W, altoCab, 'F'); letra(8.5, true, [255, 255, 255]); pintar(cabeza, y, altoCab); y += altoCab }
  const fila = (f, { negrita, par }) => {
    const celdas = partir(f, negrita), alto = Math.max(...celdas.map(c => c.length)) * LH + 2.6
    if (y + alto > ALTO - PIE) { doc.addPage(); y = M; encabezar() }
    if (par || negrita) { doc.setFillColor(...(negrita ? [240, 251, 246] : SUAVE)); doc.rect(M, y, W, alto, 'F') }
    letra(8.5, negrita); pintar(celdas, y, alto)
    y += alto; doc.setDrawColor(...LINEA); doc.setLineWidth(0.15); doc.line(M, y, M + W, y)
  }
  encabezar()
  if (pieT) fila(pieT, { negrita: true })
  datos.forEach((f, i) => fila(f, { par: i % 2 === 1 }))

  const n = doc.getNumberOfPages()
  for (let i = 1; i <= n; i++) { doc.setPage(i); letra(8, false, GRIS); doc.text(`SoulyHR · ${limpio(titulo)}`, M, ALTO - 7); doc.text(`Página ${i} de ${n}`, ANCHO - M, ALTO - 7, { align: 'right' }) }
  doc.setProperties({ title: limpio(titulo), author: limpio(empresa) })
  return doc
}

/* ── ASISTENCIA PRO · LA SOLICITUD COMO DOCUMENTO FORMAL ────────────────────────────────────────
   Una hoja A4 vertical, siempre en blanco, con la estructura de la papeleta de Asistencia: empresa y número, datos del
   trabajador, lo que pide y las firmas. La misma para los cinco tipos. Es texto de verdad y es lo mismo que se ve en pantalla. */
const NAVY = [12, 45, 64], GRIS = [82, 99, 111], LINEA = [225, 232, 238], VERDE = [10, 127, 85]
const SELLO = { ambar: [[254, 244, 226], [154, 74, 6]], verde: [[230, 249, 241], VERDE], rojo: [[253, 236, 234], [180, 35, 24]], gris: [[238, 242, 245], [71, 85, 105]], violeta: [[243, 236, 253], [107, 63, 184]] }
const A = 210, ALTO = 297, M = 20, W = A - M * 2
const limpio = v => String(v ?? '').replace(/−/g, '-').replace(/[→›]/g, '>').replace(/\u202f|\u00a0/g, ' ')

/* El número: año y orden en que se pidió dentro de su tipo. Las anuladas siguen contando, así no se repite ni cambia. */
export function numeroSolicitud(s, solicitudes) {
  if (s.papeleta) return s.papeleta
  const anio = String(s.creada || s.desde).slice(0, 4)
  const orden = solicitudes.filter(x => x.tipo === s.tipo && String(x.creada || x.desde).startsWith(anio)).sort((a, b) => String(a.creada || a.desde).localeCompare(String(b.creada || b.desde)) || String(a.id).localeCompare(String(b.id)))
  return `${anio}-${String(orden.findIndex(x => x.id === s.id) + 1).padStart(4, '0')}`
}

/* `trabajador` y `pedido`: [[rótulo, valor, destacado]]. `firmas`: [{ nombre, rol, nota }]. `estado`: { label, tono }. */
export async function armarSolicitudPdf({ titulo, pedidoTitulo, numero, estado, trabajador, pedido, obs, respuesta, firmas, empresa, nit, emitido, logo }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const letra = (n, negrita, color = NAVY) => { doc.setFont('helvetica', negrita ? 'bold' : 'normal'); doc.setFontSize(n); doc.setTextColor(...color) }
  const linea = (y, color = LINEA, ancho = 0.2) => { doc.setDrawColor(...color); doc.setLineWidth(ancho); doc.line(M, y, A - M, y) }
  let y = 18
  if (logo) doc.addImage(logo.img, 'PNG', M, y - 2, 36, 36 / logo.prop, 'logo', 'FAST')
  letra(11, true); doc.text(limpio(empresa), A - M, y + 2.5, { align: 'right' })
  letra(8.5, false, GRIS); doc.text([nit && `NIT ${limpio(nit)}`, 'Recursos Humanos'].filter(Boolean).join(' · '), A - M, y + 7.4, { align: 'right' })
  y += 17; linea(y, NAVY, 0.6)

  y += 12; letra(17, true); doc.text(limpio(titulo), M, y)
  letra(9.5, true); const tx = limpio(estado.label), an = doc.getTextWidth(tx) + 8, [fondo, tinta] = SELLO[estado.tono] || SELLO.gris
  doc.setFillColor(...fondo); doc.roundedRect(A - M - an, y - 5.6, an, 7.6, 3.8, 3.8, 'F'); doc.setTextColor(...tinta); doc.text(tx, A - M - an / 2, y - 0.4, { align: 'center' })
  y += 6; letra(9.5, false, GRIS); doc.text(`N.° ${limpio(numero)} · Emitida el ${emitido}`, M, y)

  const seccion = (n, t) => {
    y += 12; doc.setFillColor(...NAVY); doc.circle(M + 2.6, y - 1.3, 2.6, 'F')
    letra(8.5, true, [255, 255, 255]); doc.text(String(n), M + 2.6, y - 0.25, { align: 'center' })
    letra(10.5, true); doc.text(limpio(t), M + 8, y); y += 3.6
  }
  seccion(1, 'Datos del trabajador')
  /* Dos columnas; una celda sola al final ocupa su mitad. */
  const alto = 12.4, filas = Math.ceil(trabajador.length / 2)
  doc.setDrawColor(...LINEA); doc.setLineWidth(0.25); doc.roundedRect(M, y, W, alto * filas, 2.5, 2.5)
  trabajador.forEach(([k, v], i) => {
    const cx = M + (i % 2) * (W / 2), cy = y + Math.floor(i / 2) * alto
    if (i % 2 === 0 && i > 1) linea(cy)
    letra(7.8, false, GRIS); doc.text(limpio(k), cx + 4, cy + 4.6)
    letra(10, true); doc.text(doc.splitTextToSize(limpio(v || '—'), W / 2 - 8)[0], cx + 4, cy + 9.4)
  })
  y += alto * filas

  seccion(2, pedidoTitulo)
  const cuerpo = pedido.map(([k, v, destacado]) => { letra(10, true); const ls = doc.splitTextToSize(limpio(v || '—'), W - 66); return { k, ls, destacado, h: Math.max(9.4, ls.length * 4.6 + 4.8) } })
  const total = cuerpo.reduce((t, f) => t + f.h, 0), arriba = y
  cuerpo.forEach((f, i) => {
    if (f.destacado) { doc.setFillColor(243, 251, 247); doc.rect(M + 0.2, y + 0.1, W - 0.4, f.h - 0.2, 'F') }
    if (i) linea(y)
    letra(9, false, GRIS); doc.text(limpio(f.k), M + 4, y + 6)
    letra(10, true, f.destacado ? VERDE : NAVY); doc.text(f.ls, M + 60, y + 6)
    y += f.h
  })
  doc.setDrawColor(...LINEA); doc.setLineWidth(0.25); doc.roundedRect(M, arriba, W, total, 2.5, 2.5)

  let n = 3
  const parrafo = (t, texto) => { seccion(n++, t); y += 3.2; letra(10, false, [31, 41, 51]); for (const l of doc.splitTextToSize(limpio(texto), W).slice(0, 8)) { doc.text(l, M, y); y += 4.8 } }
  if (obs) parrafo('Observaciones', obs)
  if (respuesta) parrafo('Respuesta', respuesta)

  /* Las firmas, abajo; si lo de arriba es muy largo, pasan a otra hoja. */
  let fy = Math.max(y + 34, ALTO - 58)
  if (fy > ALTO - 34) { doc.addPage(); fy = 70 }
  const hueco = 10, fw = (W - hueco * (firmas.length - 1)) / firmas.length
  firmas.forEach((f, i) => {
    const x = M + i * (fw + hueco), c = x + fw / 2
    doc.setDrawColor(...NAVY); doc.setLineWidth(0.3); doc.line(x, fy, x + fw, fy)
    letra(9.5, true); const nombre = doc.splitTextToSize(limpio(f.nombre), fw).slice(0, 2); doc.text(nombre, c, fy + 5, { align: 'center' })
    letra(8.2, false, GRIS); doc.text(doc.splitTextToSize(limpio([f.rol, f.nota].filter(Boolean).join('\n')), fw), c, fy + 5 + nombre.length * 4.2, { align: 'center' })
  })
  const hojas = doc.getNumberOfPages()
  for (let i = 1; i <= hojas; i++) { doc.setPage(i); linea(ALTO - 16); letra(7.8, false, GRIS); doc.text('Generada por SoulyHR con los datos del expediente', M, ALTO - 11); doc.text(`N.° ${limpio(numero)}${hojas > 1 ? ` · Hoja ${i} de ${hojas}` : ''}`, A - M, ALTO - 11, { align: 'right' }) }
  doc.setProperties({ title: `${limpio(titulo)} ${limpio(numero)}`, author: limpio(empresa) })
  return doc
}

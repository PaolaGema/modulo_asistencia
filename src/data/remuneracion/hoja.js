/* LO QUE LA HOJA DE REVISIÓN Y LAS SALIDAS COMPARTEN: leer el valor de una celda, escribirlo y
   bajar la hoja. */
import { r2, titulo as titulo_ } from './columnasPlanilla'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export function valorDe(c, r, p) {
  return c.v ? c.v(r, p) : r[c.k]
}
export function textoDe(c, v) {
  if (v === null) return 'Falta'
  if (v === '' || v === undefined) return '—'
  if (c.n && typeof v === 'number') return c.ent ? String(v) : bs(v)
  return String(v)
}

/* LA HOJA EN TRES FORMATOS: Excel, PDF o separado por comas. Los montos van con punto decimal y
   sin miles —es un archivo para seguir calculando—, y en Excel como números que se suman. La
   última fila lleva los totales. */
export function descargarHoja(formato, nombre, cols, filas, p, { titulo = 'Planilla de sueldos', subtitulo = '' } = {}) {
  const n = v => (v === null || v === undefined ? '' : v)
  const titulos = ['Colaborador', ...cols.map(c => titulo_(c, p))]
  const lineas = filas.map(r => [r.persona.name, ...cols.map(c => n(valorDe(c, r, p)))])
  lineas.push(['TOTAL', ...cols.map(c => (c.n && !c.ent ? r2(filas.reduce((a, r) => a + (Number(valorDe(c, r, p)) || 0), 0)) : ''))])
  const numericas = new Set(cols.map((c, i) => (c.n ? i + 1 : -1)).filter(i => i > 0))
  if (formato === 'xlsx') return descargarXLSX(`${nombre}.xlsx`, titulos, lineas, { hoja: 'Planilla', numericas })
  if (formato === 'pdf') return imprimirPDF({ titulo, subtitulo, titulos, filas: lineas.map(l => l.map((v, i) => (numericas.has(i) && v !== '' ? bs(Number(v)) : v))), numericas })
  return descargarCSV(`${nombre}.csv`, titulos, lineas)
}

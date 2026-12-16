/* LA PLANILLA DE SUELDOS EN FORMATO ESTÁNDAR, PARA REVISAR.

   Pedido de Israel (10/10/2026): una descarga con la forma de la planilla de sueldos que se arma
   a mano —el Excel «Planilla de sueldos» de la especialista, hoja «Sueldos» `[BANDEJA]`—, para
   revisarla ANTES de aprobar. Es una opción más en Salidas; la «Planilla de sueldos» con todas
   las columnas del sistema sigue como estaba.

   La forma es la del Excel, columna por columna y en el mismo orden (34):
     · encabezado: empresa, número de empleador, «Correspondiente al mes de …», ciudad, fecha de
       cierre y «Expresado en Bolivianos»; arriba de los títulos, «Dato», «Cantidad» y
       «Asistencia / opcional», donde los pone el Excel;
     · una fila por persona y al final la de TOTALES.

   VAN VALORES, NO FÓRMULAS: lo que calculó el sistema, para que quien revisa compare contra lo
   suyo. Copiar las fórmulas del Excel habría copiado también sus dos diferencias con lo que la
   especialista confirmó el 05/10: el Solidario a 1 / 5 / 10 % por tramo único (las vigentes son
   1,15 / 5,74 / 11,48 y se suman) y el RC-IVA que mira el total ganado de la fila de abajo.

   Los descuentos de la empresa (Etapa 2, 20/10/2026) caen en su columna por categoría: «Faltas y
   atrasos», «Préstamos», «Seguro de salud» (la categoría Seguros) y, en «Otros descuentos», la
   categoría Otros y las propias de la empresa. Lo que el prototipo todavía
   no calcula sale en 0: las horas del feriado. Las horas extra, nocturnas y dominicales salen de las mismas
   columnas que la hoja de revisión (hoy, 0: llegan con Asistencia). En «Otros bonos» van el bono
   de producción, el subsidio de frontera y los otros bonos.

   EL ANTICIPO VA EN SU PROPIA COLUMNA (03/11/2026, C3), después del líquido y separado de «Otros
   descuentos»: «Anticipos» (lo ya pagado en el mes: la quincena y los puntuales, más lo que se
   recupera de otro mes) y «Líquido a pagar» (lo que falta depositar). Las 34 columnas del Excel
   quedan como estaban; estas dos se agregan al final. */
import { COLUMNAS, r2 } from './columnasPlanilla'
import { valorDe } from './hoja'
import { descargarXLSX } from './descargas'
import { desglose } from './parametrosGenerales'
import { nombreMesCorto } from './periodos'

export const TITULOS_ESTANDAR = [
  '#', 'Empleado', 'Documento', 'Extensión', 'Fecha ingreso', 'Cargo', 'Fecha de retiro',
  'Haber básico', 'Jornal diario', 'Días trabajados', 'Haber básico ganado', 'Tiempo de antigüedad',
  'Año de antigüedad', 'Importe BA', 'Bono de antigüedad',
  'Horas extras', 'Recargo nocturno', 'Horas dominicales', 'Horas feriado',
  'Horas extras Bs', 'Recargo nocturno Bs', 'Horas dominicales Bs', 'Horas feriado Bs',
  'Otros bonos', 'Total ganado', 'AFP', 'Aporte nacional solidario', 'RC-IVA',
  'Faltas y atrasos', 'Préstamos', 'Seguro de salud', 'Otros descuentos', 'Total descuentos',
  'Líquido pagable total', 'Anticipos', 'Líquido a pagar',
]
// Las que van como número. «Tiempo de antigüedad» es texto («22 años, 7 meses y 30 días»).
const NUMERICAS = new Set([0, 7, 8, 9, 10, 12, 13, 14, ...Array.from({ length: 21 }, (_, i) => 15 + i)])
// Las que NO se suman en TOTALES: el número de fila y los años.
const SIN_TOTAL = new Set([0, 12])

const fecha = iso => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '')
const col = k => COLUMNAS.find(c => c.k === k)
const num = (k, r, p) => Number(valorDe(col(k), r, p)) || 0

function tiempo(ingreso, fin) {
  if (!ingreso || ingreso > fin) return ''
  const { anios, meses, dias } = desglose(ingreso, fin)
  return `${anios} años, ${meses} meses y ${dias} días`
}

/* Una fila por persona. Quien no tiene calcular (le falta el haber en la ficha) sale con sus
   datos y los montos vacíos, para que se vea en la revisión. */
function fila(r, i, p) {
  const f = r.f || {}
  const empleado = [f['1.4'], f['1.5'], f['1.1'], f['1.2'], f['1.3']].filter(Boolean).join(' ') || r.persona.name
  const ext = f['1.10'] === 'Documento nacional de identidad' ? f['1.12'] || '' : ''
  const ingreso = f['3.25'] || ''
  const ident = [i + 1, empleado, f['1.11'] || '', ext, fecha(ingreso), r.persona.cargo || '', '']
  if (r.sinCalculo) return [...ident, r.haber ?? '', ...Array(28).fill('')]
  return [
    ...ident,
    r.haber, r2(r.haber / p.diasMes), r.dias, r.haberGanado, tiempo(ingreso, p.fin),
    r.anios ?? '', r.bono, r.bono,
    num('he', r, p), num('hrn', r, p), num('hed', r, p), 0,
    num('mhe', r, p), num('mrn', r, p), r2(num('mhed', r, p) + num('mdt', r, p)), 0,
    r2(num('bp', r, p) + num('sf', r, p) + num('ob', r, p)),
    r.totalGanado, r.gestora, r.solidario, r.rcIva,
    ...descuentosEstandar(r), r.descuentos, r.liquido,
    // Una planilla aprobada antes del 03/11/2026 ya restaba el anticipo en el líquido.
    r.aPagar === undefined ? 0 : r2((r.anticipo || 0) + (r.recupero || 0)), r.aPagar ?? r.liquido,
  ]
}

/* Faltas y atrasos, Préstamos, Seguro de salud y Otros descuentos. El anticipo ya no (C3), salvo
   en una planilla aprobada antes del 03/11/2026, que lo tenía en el total de descuentos. */
function descuentosEstandar(r) {
  const pc = r.porCategoria || {}
  const fijas = ['faltas', 'prestamos', 'seguros']
  const otros = Object.entries(pc).filter(([k]) => !fijas.includes(k)).reduce((a, [, v]) => a + v, 0)
  return [pc.faltas || 0, pc.prestamos || 0, pc.seguros || 0, r2((r.aPagar === undefined ? r.anticipo || 0 : 0) + otros)]
}

export function planillaEstandar(filas, p) {
  const lineas = filas.map((r, i) => fila(r, i, p))
  const totales = TITULOS_ESTANDAR.map((_, c) => (NUMERICAS.has(c) && !SIN_TOTAL.has(c)
    ? r2(lineas.reduce((a, l) => a + (Number(l[c]) || 0), 0)) : ''))
  totales[5] = 'TOTALES'
  return { titulos: TITULOS_ESTANDAR, filas: [...lineas, totales] }
}

/* El encabezado, en las mismas celdas que el Excel: lo de la izquierda en A, la fecha de cierre
   en L y el título en W. El número de empleador del Ministerio todavía no existe en el sistema
   (lo pidió la especialista el 05/10): sale marcado para que se note. */
function encabezado(empresa, periodo, p) {
  const fila = pares => { const f = Array(TITULOS_ESTANDAR.length).fill(''); pares.forEach(([c, v]) => { f[c] = v }); return f }
  const ciudad = (empresa?.direccionLegal || '').split(',').pop().trim()
  return [
    fila([[0, empresa?.razonSocial || empresa?.nombre || ''], [22, 'Planilla de sueldos']]),
    fila([[0, 'N° EMPLEADOR MINISTERIO DE TRABAJO: (falta cargarlo)'], [22, `Correspondiente al mes de ${nombreMesCorto(periodo)}`]]),
    fila([[0, ciudad], [11, fecha(p.fin)], [22, 'Expresado en Bolivianos']]),
    fila([[7, 'Dato'], [15, 'Cantidad'], [28, 'Asistencia'], [29, 'opcional'], [30, 'opcional']]),
  ]
}

export function descargarEstandar(nombre, filas, p, { empresa, periodo }) {
  const { titulos, filas: lineas } = planillaEstandar(filas, p)
  descargarXLSX(`${nombre}.xlsx`, titulos, lineas, { hoja: 'Sueldos', numericas: NUMERICAS, arriba: encabezado(empresa, periodo, p) })
}

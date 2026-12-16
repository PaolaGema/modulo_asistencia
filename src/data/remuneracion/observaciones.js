/* LAS OBSERVACIONES DE UNA PLANILLA, AGRUPADAS POR TIPO (20/10/2026).

   Con 400, 1.000 o 3.000 personas, «3 observaciones» pueden ser 90 o 200, y una lista plana no se
   revisa (Israel, sobre el HTML «Planilla de sueldos · Ejemplo de mejora», v2). Se revisan de a
   un tipo: cuántas hay, por qué importa, los primeros nombres y «Ver en la hoja», que filtra la
   hoja a ese tipo. También son un filtro más de la barra.

   SALEN DE LO MISMO QUE LA HOJA PINTA (las celdas en ámbar o en rojo y los avisos de cada fila),
   no de una lista aparte: lo que dice el panel es lo que se ve en la hoja. Lo que vale para todos
   —la jornada que la ficha no dice, la clasificación laboral de la empresa— no cuenta como
   observación de una persona: va en una línea aparte. */
import { COLUMNAS } from './columnasPlanilla'

export const TIPOS_OBS = [
  { key: 'falta', titulo: 'Falta un dato en la ficha', corto: 'falta un dato', por: 'No se calculan bien o no salen en la planilla del Ministerio hasta completarlo', rojo: true },
  { key: 'minimo', titulo: 'Ganan menos que el salario mínimo', corto: 'debajo del mínimo', por: 'La planilla del Ministerio no lo acepta: corrija el haber en la ficha (o con el retroactivo del decreto)' },
  { key: 'tope', titulo: 'Pasan el tope de descuentos', corto: 'pasan el tope', por: 'Se descontó hasta el tope; lo que no entra pasa al mes siguiente' },
  { key: 'ingreso', titulo: 'Ingresaron a mitad de mes', corto: 'ingreso del mes', por: 'Se les pagan los días desde su ingreso' },
  { key: 'jubilado', titulo: 'Jubilados que no aportan', corto: 'jubilado sin aporte', por: 'Supuesto por confirmar' },
  { key: 'anticipo', titulo: 'Anticipos mayores que el líquido', corto: 'anticipo mayor', por: '«A pagar» queda en 0 y lo que falta se recupera desde el mes siguiente. Se puede decidir caso por caso' },
  { key: 'autorizacion', titulo: 'Sin autorización de un descuento', corto: 'sin autorización', por: 'A esas personas no se les descuenta hasta adjuntarla' },
  { key: 'rciva', titulo: 'RC-IVA: Formulario 110 o UFV', corto: 'RC-IVA', por: 'Un formulario por verificar no entra; sin la UFV del mes no se actualiza el saldo ni se aprueba' },
  { key: 'variables', titulo: 'Bonos o descuentos variables pendientes', corto: 'variables pendientes', por: 'Van en 0 hasta que se carguen o se acepten en la carga mensual' },
  { key: 'otros', titulo: 'Otros avisos', corto: 'otros avisos', por: 'El detalle está en la fórmula de la celda' },
]

const COL = k => COLUMNAS.find(c => c.k === k)
const bs = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

/* Las observaciones de una fila: [{ tipo, texto }]. `faltaMinisterio` son los ids que la
   planilla del Ministerio no puede declarar por un dato que falta. */
export function observacionesDe(r, p, faltaMinisterio = new Set()) {
  const out = []
  const sinIngreso = (r.avisos || []).find(a => a.startsWith('Sin fecha de ingreso'))
  if (r.sinCalculo) return [{ tipo: 'falta', texto: (r.avisos || [])[0] || 'Falta un dato en la ficha' }]
  if (faltaMinisterio.has(r.persona.id) || sinIngreso) out.push({ tipo: 'falta', texto: sinIngreso || 'Le falta un dato para la planilla del Ministerio' })
  const min = COL('haber').ojo?.(r, p)
  if (min) out.push({ tipo: 'minimo', texto: min })
  const pend = (r.descEmpresa || []).filter(x => x.pendiente > 0)
  if (pend.length) out.push({ tipo: 'tope', texto: `pasa el tope: quedan Bs ${bs(pend.reduce((a, x) => a + x.pendiente, 0))} para el mes siguiente` })
  if (r.anticipoDeuda > 0) out.push({ tipo: 'anticipo', texto: `los anticipos superan el líquido: quedan Bs ${bs(r.anticipoDeuda)} por recuperar` })
  const ing = COL('dias').ojo?.(r, p)
  if (ing) out.push({ tipo: 'ingreso', texto: ing })
  const jub = COL('gestora').ojo?.(r, p)
  if (jub) out.push({ tipo: 'jubilado', texto: jub })
  const sinAut = (r.descEmpresa || []).filter(x => x.pendienteCarga === 'sinRespaldo')
  if (sinAut.length) out.push({ tipo: 'autorizacion', texto: `${sinAut.map(x => x.nombre).join(', ')}: falta su autorización firmada` })
  if (r.rc?.porVerificar) out.push({ tipo: 'rciva', texto: 'su Formulario 110 está por verificar' })
  if (r.rc?.sinUfv) out.push({ tipo: 'rciva', texto: 'trae saldo a favor y falta la UFV del mes' })
  const varPend = [...(r.bonosEmpresa || []).filter(x => x.pendiente), ...(r.descEmpresa || []).filter(x => x.pendienteCarga && x.pendienteCarga !== 'sinRespaldo')]
  if (varPend.length) out.push({ tipo: 'variables', texto: `${varPend.map(x => x.nombre).join(', ')}: el monto del mes falta o no está aceptado` })
  for (const a of r.avisos || []) {
    if (/^Pasa el tope|^Sin fecha de ingreso|^Falta en la ficha|^Los anticipos \(/.test(a)) continue
    out.push({ tipo: 'otros', texto: a })
  }
  return out
}

/* Los tipos con cuántas personas tiene cada uno y sus nombres, para el panel y el filtro. */
export function resumenObservaciones(filas, p, faltaMinisterio) {
  const porId = new Map(filas.map(r => [r.persona.id, observacionesDe(r, p, faltaMinisterio)]))
  const tipos = TIPOS_OBS.map(t => {
    const gente = filas.filter(r => porId.get(r.persona.id).some(o => o.tipo === t.key))
    return { ...t, n: gente.length, gente }
  })
  const personas = filas.filter(r => porId.get(r.persona.id).length).length
  const total = [...porId.values()].reduce((a, l) => a + l.length, 0)
  return { porId, tipos, personas, total }
}

export const tieneObs = (porId, id, tipo) => {
  const l = porId.get(id) || []
  return tipo === 'todas' ? l.length > 0 : l.some(o => o.tipo === tipo)
}

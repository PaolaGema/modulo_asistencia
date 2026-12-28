/* LOS DESCUENTOS DE LA EMPRESA (Etapa 2, 20/10/2026).

   Lo que la empresa le descuenta a su gente, aparte de los de ley (Gestora, Solidario, RC-IVA,
   que viven en `descuentos.js` y en Parámetros › Descuentos de ley; los de la empresa se configuran en Descuentos › Configuración). Sale del HTML «Descuentos ·
   Ejemplo de diseño», versiones 1 a 7, aprobado por Israel el 20/10/2026, y del análisis de los
   días anteriores (v1 a v5). Lo decidido:

     · CUATRO PIEZAS, cada una con su pantalla en el menú «Descuentos»:
         descuentos    los del catálogo, para un grupo: fijos o variables (se cargan cada mes,
                       con la misma carga mensual de los bonos)
         préstamos     de una persona, en cuotas, con cronograma, pago adelantado y cancelación
         a una persona lo único de alguien (una multa, un daño), en un mes o en cuotas
         anticipos     la quincena (el dato de la ficha) y los puntuales
     · LA CATEGORÍA ubica cada descuento: en qué columna cae en la descarga estándar y en qué
       lugar del orden del tope. Cuatro de base y las que cree la empresa (las propias caen en
       «Otros descuentos» de la descarga estándar).
     · EL TOPE: los descuentos de la empresa de un mes no pasan de un % del total ganado (20 %,
       configurable; la norma y la base están por confirmar con Fabiola, verificación V28). Lo que
       no entra queda para el mes siguiente, nunca se pierde. Se aplica en el orden de las
       categorías (Parámetros) y, dentro de una categoría, primero lo más antiguo.
     · NO CUENTAN PARA EL TOPE los descuentos de ley ni los anticipos (a confirmar con Fabiola).
     · UN DESCUENTO NO SE PRORRATEA: no depende de los días pagados.
     · A LA PLANILLA DEL MINISTERIO, todos los descuentos de la empresa van a «Otros descuentos»
       (decidido con Israel; a confirmar con Fabiola). EL ANTICIPO NO (03/11/2026, C1): es un
       adelanto del mismo sueldo, no un descuento (Fabiola, 24/10).

   LO QUE YA SE DESCONTÓ NO SE GUARDA APARTE: sale de las planillas aprobadas, que congelan sus
   filas con cada descuento aplicado y lo que quedó pendiente. Así el saldo de un préstamo y lo que
   pasa de un mes al otro se calculan, no se escriben dos veces. */

import { redondear } from './redondeo'
import { normalizarBono, sumarMeses, mesesEntre, hastaDe, MES_VACIO, estadoMonto } from './bonosEmpresa'
import { nombreMes } from './periodos'
import { textosArea } from './areaPlanillas'

export const LLAVE_DESCUENTOS_EMPRESA = 'remuneracion_descuentos_empresa'
export const LLAVE_MONTOS_DESCUENTOS = 'remuneracion_descuentos_montos'
export const LLAVE_CONFIG_DESCUENTOS = 'remuneracion_descuentos_config'
export const LLAVE_PRESTAMOS = 'remuneracion_prestamos'
export const LLAVE_INDIVIDUALES = 'remuneracion_descuentos_individuales'
export const LLAVE_ANTICIPOS_PUNTUALES = 'remuneracion_anticipos_puntuales'
export const LLAVE_QUINCENA_MES = 'remuneracion_quincena_mes'
export const LLAVE_QUINCENA_CAMBIOS = 'remuneracion_quincena_cambios'
// La quincena pagada de cada mes (03/11/2026, P1a): { [per]: { fecha, quien, montos: { [id]: Bs }, total } }.
export const LLAVE_QUINCENA_PAGOS = 'remuneracion_quincena_pagos'

/* ── LAS CATEGORÍAS ─────────────────────────────────────────────────────────────────────────────

   Las cuatro de base son las columnas fijas de la descarga en formato estándar (el Excel
   «Sueldos» que las empresas arman a mano): no se borran ni se renombran. Las propias se crean
   desde el descuento o desde Parámetros; una propia que algo usa no se borra, se desactiva. */
export const CATEGORIAS_BASE = [
  { id: 'prestamos', nombre: 'Préstamos', columna: 'Préstamos', base: true },
  { id: 'seguros', nombre: 'Seguros', columna: 'Seguro de salud', base: true },
  { id: 'faltas', nombre: 'Faltas y atrasos', columna: 'Faltas y atrasos', base: true },
  { id: 'otros', nombre: 'Otros', columna: 'Otros descuentos', base: true },
]
export const CONFIG_INICIAL = {
  tope: { activo: true, pct: 20 },
  propias: [],          // [{ id, nombre, activa }]
  orden: ['prestamos', 'seguros', 'faltas', 'otros'],
  // Lo adelantado que no alcanzó a cubrir el líquido de un mes: en cuántas cuotas se recupera,
  // desde el mes siguiente (03/11/2026, P1b). Cada planilla puede cambiarlo persona por persona.
  anticipos: { cuotas: 1 },
  // Los préstamos (03/11/2026, P3 y P4): el interés de fábrica y la cadena de aprobación.
  prestamos: { interes: { forma: 'no', tasa: 2.5 }, aprobacion: { pasos: [] } },
}
/* EL INTERÉS DE LOS PRÉSTAMOS (03/11/2026, P3: «las dos formas en Parámetros»). Cada empresa elige:
     'no'       no cobra interés
     'unaVez'   un % una sola vez sobre el capital, repartido en las cuotas
     'mensual'  un % mensual sobre lo que se debe, con cuota fija (como un banco)
   La tasa de fábrica se puede cambiar en cada préstamo, que guarda la suya. */
export const FORMAS_INTERES = {
  no: { label: 'No cobra', corto: 'Sin interés' },
  unaVez: { label: 'Una vez sobre el capital', corto: 'una vez' },
  mensual: { label: 'Mensual sobre el saldo', corto: 'mensual' },
}
export const interesDeFabrica = config => ({ forma: 'no', tasa: 2.5, ...(config?.prestamos?.interes || {}) })
export const aprobacionDeFabrica = config => ({ pasos: [], ...(config?.prestamos?.aprobacion || {}) })
export const cuotasAnticipoDe = config => Math.max(1, parseInt(config?.anticipos?.cuotas, 10) || 1)

/* Todas las categorías, en el orden del tope, cada una con su lugar (1, 2, …). Una propia que
   no figura en el orden (guardada antes de tenerlo) entra antes de «Otros». */
export function categoriasDe(config = CONFIG_INICIAL) {
  const c = { ...CONFIG_INICIAL, ...config }
  const todas = [...CATEGORIAS_BASE, ...(c.propias || []).map(x => ({ ...x, columna: 'Otros descuentos', base: false }))]
  const orden = [...(c.orden || [])].filter(id => todas.some(x => x.id === id))
  for (const x of todas) if (!orden.includes(x.id)) orden.splice(Math.max(0, orden.indexOf('otros')), 0, x.id)
  return orden.map((id, i) => ({ ...todas.find(x => x.id === id), lugar: i + 1 }))
}
export const categoriaDe = (id, config) => categoriasDe(config).find(x => x.id === id) || categoriasDe(config).find(x => x.id === 'otros')

/* Crear una categoría propia: entra antes de «Otros». Devuelve la config nueva y el id. */
export function agregarCategoria(config, nombre) {
  const c = { ...CONFIG_INICIAL, ...config }
  const id = `cat${Date.now().toString(36)}`
  const orden = [...categoriasDe(c).map(x => x.id)]
  orden.splice(orden.indexOf('otros'), 0, id)
  return { config: { ...c, propias: [...(c.propias || []), { id, nombre: nombre.trim(), activa: true }], orden }, id }
}

/* ── UN DESCUENTO DEL CATÁLOGO ──────────────────────────────────────────────────────────────────

   La misma forma que un bono —vigencia, a quién le toca, quién carga— más la categoría. Dos
   formas de calcularse: 'fijo' (un monto igual todos los meses) o 'mes' (variable, se carga cada
   mes). Con `pideRespaldo`, a quien todavía no tiene su autorización firmada no se le descuenta:
   `respaldos` guarda el archivo de cada persona. */
export const CALCULOS_DESCUENTO = {
  fijo: { label: 'Monto fijo', corto: 'Fijo', ayuda: 'El mismo monto todos los meses. No se prorratea: un descuento no depende de los días pagados.' },
  mes: { label: 'Variable', corto: 'Variable', ayuda: 'Cambia cada mes: se carga en «Carga mensual», a mano o con Excel, o la mandan responsables.' },
}

export const descuentoNuevo = () => ({ ...normalizarBono({
  id: `d${Date.now().toString(36)}`, nombre: '', descripcion: '', calculo: 'fijo', monto: '', pct: '',
  vigencia: { tipo: 'siempre', desde: '', hasta: '' }, asignacion: undefined, carga: undefined, estado: 'activo',
}), categoria: 'otros', pideRespaldo: false, respaldos: {} })

export function normalizarDescuento(d) {
  if (!d) return d
  const b = normalizarBono(d)
  return { categoria: 'otros', pideRespaldo: false, respaldos: {}, ...b, calculo: b.calculo === 'mes' ? 'mes' : 'fijo' }
}

export function faltaEnDescuento(d, cuantos, area = textosArea('')) {
  if (!d.nombre.trim()) return 'Agregue un nombre al descuento'
  if (d.calculo === 'fijo' && !(Number(d.monto) > 0)) return 'Escriba el monto del descuento'
  if (!d.vigencia.desde) return 'Elija desde qué mes corre'
  if (d.vigencia.tipo === 'rango' && (!d.vigencia.hasta || d.vigencia.hasta < d.vigencia.desde)) return 'Elija hasta qué mes corre (igual o después del primero)'
  if (d.asignacion.modo === 'org' && !d.asignacion.personas.length && !Object.values(d.asignacion.criterios).some(l => l.length)) return 'Agregue al menos un criterio de Organización, o una persona con nombre'
  if (d.asignacion.modo === 'excel' && !d.asignacion.excel?.personas?.length) return 'Suba la lista desde un Excel'
  if (!cuantos) return 'Elija a quién le toca: hoy no le toca a nadie'
  if (d.calculo === 'mes' && d.carga.modo === 'responsables') {
    if (!(Number(d.carga.diaLimite) >= 1 && Number(d.carga.diaLimite) <= 31)) return 'Escriba el día límite del mes (1 a 31)'
    if (d.carga.aprobacion.activa && !d.carga.aprobacion.personaId) return `Elija quién aprueba antes de que llegue ${area.a}`
  }
  return null
}

/* Lo programado de un descuento del catálogo para una persona en un mes (antes del tope). */
export function programadoDelDescuento(d, personaId, mes = MES_VACIO, resp = null) {
  if (d.calculo === 'mes') {
    const e = estadoMonto(d, personaId, mes, resp)
    // Lo que RRHH deja vacío no está pendiente: ese mes no se le descuenta nada.
    if (e.estado === 'falta') return { monto: 0, pendiente: null, formula: 'Variable: nada este mes' }
    const monto = e.cuenta ? redondear(Number(mes.montos[personaId]) || 0) : 0
    return { monto, pendiente: e.cuenta ? null : e.estado,
      formula: e.estado === 'falta' ? 'Variable: todavía no se cargó' : !e.cuenta ? 'Variable: todavía no está aceptado' : `Variable, cargado: Bs ${bsTxt(monto)}` }
  }
  if (d.pideRespaldo && !d.respaldos?.[personaId]) {
    return { monto: 0, pendiente: 'sinRespaldo', formula: 'Falta su autorización firmada: no se le descuenta hasta adjuntarla' }
  }
  const monto = redondear(Number(d.monto) || 0)
  return { monto, pendiente: null, formula: `Bs ${bsTxt(monto)} fijo` }
}

/* ── LO QUE SE DEBE EN CUOTAS: PRÉSTAMOS Y DESCUENTOS A UNA PERSONA ─────────────────────────────

   Un préstamo:            { id, personaId, capital, cuotas, desde, otorgado, motivo, respaldo,
                             aprobo, pagos: [{ id, monto, fecha, modo }], estado, historial }
   Un descuento individual:{ id, personaId, motivo, categoria, monto, cuotas, desde, respaldo,
                             estado, historial }

   EL MES DE CADA CUOTA: la del mes es lo que el cronograma dice que ya debería estar pagado por
   planilla, menos lo que de verdad se pagó por planilla. Si una cuota llegó topada por el 20 %,
   lo que faltó se suma a la del mes siguiente («cuota incompleta»). Nunca más que el saldo.

   UN PAGO ADELANTADO (por caja o transferencia) baja el saldo, y según su modo:
     'acorta'  las cuotas siguen iguales: el préstamo termina antes
     'baja'    el saldo se reparte en las cuotas que quedan: la cuota baja
   Cancelar es un pago adelantado por todo el saldo.

   UN PRÉSTAMO QUE VIENE DE ANTES DE SOULY (17/12/2026, aviso 30; punto 2 de las preguntas de TI,
   flujo C): se registra como un préstamo nuevo por LO QUE FALTA, sin interés nuevo (si tenía, ya va
   dentro de lo que falta) y sin cadena de aprobación, con
     deAntes: { total, pagado, cuotas }   el total del préstamo y lo ya pagado antes de Souly (de
                                          referencia, pueden faltar) y cuántas cuotas se pagaron
   El cálculo de cada mes es el de siempre: solo la numeración suma las cuotas ya pagadas, para que
   la planilla, la boleta y el celular digan «cuota 3 de 5». Por eso no puede cobrar dos veces lo
   que se pagó antes. */
const bsTxt = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const mesDe = fecha => String(fecha || '').slice(0, 7)

const capitalDe = d => redondear(Number(d.capital ?? d.monto) || 0)
/* Las cuotas pagadas antes de Souly (solo para numerar). */
export const cuotasDeAntes = d => Math.max(0, Math.round(Number(d?.deAntes?.cuotas) || 0))
const formaDe = d => (d.interes?.forma === 'unaVez' || d.interes?.forma === 'mensual') && Number(d.interes?.tasa) > 0 ? d.interes.forma : 'no'

/* Lo que se debe en total: el capital más el interés. Con interés mensual, el de su cronograma (que
   ya tiene en cuenta los pagos adelantados, porque bajan el capital sobre el que se cobra). */
export function totalDeDeuda(d) {
  const capital = capitalDe(d)
  if (formaDe(d) === 'mensual') return redondear(capital + cronogramaMensual(d).reduce((a, x) => a + x.interes, 0))
  if (formaDe(d) === 'unaVez') return redondear(capital + capital * Number(d.interes.tasa) / 100)
  return capital
}
export const interesTotal = d => redondear(totalDeDeuda(d) - capitalDe(d))

/* La cuota fija de un préstamo con interés mensual (sistema francés). */
function cuotaFija(capital, i, n) {
  if (n <= 0) return capital
  return redondear(i > 0 ? capital * i / (1 - (1 + i) ** -n) : capital / n)
}

/* EL CRONOGRAMA CON INTERÉS MENSUAL: cada mes se cobra la tasa sobre lo que todavía se debe, y la
   cuota es fija. Un pago adelantado baja el capital: con 'acorta' la cuota sigue igual y termina
   antes; con 'baja' la cuota se recalcula para las que quedan. Lo atrasado por el tope no genera
   más interés (supuesto del prototipo, a confirmar con Fabiola). */
function cronogramaMensual(d) {
  const n = Math.max(1, Number(d.cuotas) || 1)
  const i = Number(d.interes.tasa) / 100
  const pagos = (d.pagos || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))
  const contados = new Set()
  let pend = capitalDe(d)
  let cuota = cuotaFija(pend, i, n)
  const filas = []
  for (let k = 0; k < n; k++) {
    const per = sumarMeses(d.desde, k)
    pagos.forEach((pg, j) => {
      if (contados.has(j) || mesDe(pg.fecha) >= per) return
      contados.add(j)
      pend = redondear(Math.max(0, pend - Number(pg.monto)))
      if (pg.modo === 'baja') cuota = cuotaFija(pend, i, n - k)
    })
    if (pend <= 0.005) break
    const interes = redondear(pend * i)
    const capital = k === n - 1 ? pend : redondear(Math.min(pend, Math.max(0, cuota - interes)))
    filas.push({ nro: k + 1 + cuotasDeAntes(d), de: n + cuotasDeAntes(d), per, cuota: redondear(capital + interes), capital, interes })
    pend = redondear(pend - capital)
    if (pend <= 0.005) break
  }
  return filas
}

/* El cronograma: la cuota de cada mes según el plan (con los pagos 'baja' ya repartidos). Con
   interés «una vez», cada cuota lleva su parte de capital y de interés, en proporción. */
export function cronograma(d) {
  if (formaDe(d) === 'mensual') return cronogramaMensual(d)
  const total = totalDeDeuda(d)
  const parteInteres = total > 0 ? (total - capitalDe(d)) / total : 0
  let interesAcum = 0
  const n = Math.max(1, Number(d.cuotas) || 1)
  const pagos = (d.pagos || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))
  const filas = []
  let programado = 0
  let adelantos = 0
  let cuota = redondear(total / n)
  for (let i = 0; i < n; i++) {
    const per = sumarMeses(d.desde, i)
    // Los pagos adelantados hechos antes de este mes.
    for (const pg of pagos.filter(x => mesDe(x.fecha) < per && !x._contado)) {
      adelantos = redondear(adelantos + Number(pg.monto))
      pg._contado = true
      if (pg.modo === 'baja') cuota = redondear(Math.max(0, total - programado - adelantos) / (n - i))
    }
    const resta = redondear(Math.max(0, total - programado - adelantos))
    const esta = i === n - 1 ? resta : Math.min(resta, cuota)
    programado = redondear(programado + esta)
    const ultima = i === n - 1 || resta - esta <= 0
    const interes = ultima ? redondear(Math.min(esta, Math.max(0, total - capitalDe(d) - interesAcum))) : redondear(esta * parteInteres)
    interesAcum = redondear(interesAcum + interes)
    filas.push({ nro: i + 1 + cuotasDeAntes(d), de: n + cuotasDeAntes(d), per, cuota: esta, ...(parteInteres ? { capital: redondear(esta - interes), interes } : {}) })
    if (resta - esta <= 0) break
  }
  pagos.forEach(x => delete x._contado)
  return filas
}

/* La cuota de un mes, sabiendo lo pagado por planilla hasta el mes anterior. El cronograma ya
   tiene en cuenta los pagos adelantados; acá se pone al día lo que faltó por el tope. */
export function cuotaDelMes(d, per, pagadoPlanilla = 0) {
  // Un préstamo que espera su aprobación, o que se rechazó, no se descuenta (03/11/2026, P4).
  if (['cancelado', 'anulado', 'porAprobar', 'rechazado'].includes(d.estado) || !d.desde || per < d.desde) return null
  const adelantado = redondear((d.pagos || []).filter(x => mesDe(x.fecha) <= per).reduce((a, x) => a + Number(x.monto), 0))
  const saldo = redondear(totalDeDeuda(d) - pagadoPlanilla - adelantado)
  if (saldo <= 0) return null
  const plan = cronograma(d)
  const hasta = plan.filter(x => x.per <= per)
  const debido = redondear(hasta.reduce((a, x) => a + x.cuota, 0))
  const monto = redondear(Math.max(0, Math.min(saldo, debido - pagadoPlanilla)))
  const esteMes = plan.find(x => x.per === per)?.cuota || 0
  return { monto, nro: Math.max(1, hasta.length) + cuotasDeAntes(d), de: plan.length + cuotasDeAntes(d), saldo, atrasada: monto - esteMes > 0.005 }
}

/* El saldo de una deuda hoy: lo que falta, con lo pagado por planilla y lo adelantado. */
export function saldoDe(d, pagadoPlanilla = 0) {
  const adelantado = (d.pagos || []).reduce((a, x) => a + Number(x.monto), 0)
  return redondear(Math.max(0, totalDeDeuda(d) - pagadoPlanilla - adelantado))
}

/* El estado de un préstamo hoy (estaba en Prestamos.jsx; desde el 26/11/2026 también lo usa la
   app del celular, Mis préstamos y anticipos). */
export function estadoPrestamo(pr, pagado, ref) {
  if (pr.estado === 'porAprobar') return { k: 'porAprobar', t: 'Por aprobar', c: 'revision' }
  if (pr.estado === 'rechazado') return { k: 'rechazado', t: 'Rechazado', c: 'anulada' }
  if (pr.estado === 'cancelado') return { k: 'cancelado', t: 'Cancelado', c: 'borrador' }
  const saldo = saldoDe(pr, pagado)
  if (saldo <= 0) return { k: 'cancelado', t: 'Pagado', c: 'aprobada' }
  const c = cuotaDelMes(pr, ref, pagado)
  if (c?.atrasada) return { k: 'incompleta', t: 'Cuota incompleta', c: 'revision' }
  const plan = cronograma(pr)
  if (plan[plan.length - 1]?.per === ref) return { k: 'termina', t: 'Termina este mes', c: 'revision' }
  return { k: 'aldia', t: 'Al día', c: 'aprobada' }
}

/* Lo que una persona ya pagó por planilla de cada deuda: de las planillas aprobadas antes de
   `per`, que congelaron cada descuento aplicado. */
export function pagadoPorPlanilla(aprobadas, per) {
  const m = new Map()
  for (const [mes, filas] of aprobadas) {
    if (mes >= per) continue
    // También lo recuperado de un anticipo que no alcanzó (`recuperos`, 03/11/2026).
    for (const r of filas) for (const x of [...(r.descEmpresa || []), ...(r.recuperos || [])]) {
      if (!x.deuda) continue
      m.set(x.deuda, redondear((m.get(x.deuda) || 0) + (x.aplicado || 0)))
    }
  }
  return m
}

/* ── LO ADELANTADO QUE NO ALCANZÓ (03/11/2026, decisión P1b y comentario 1 de Israel) ──────────

   Si en un mes los anticipos (quincena + puntuales) superan el líquido pagable, «A pagar» queda
   en 0 —o en lo que la empresa decida pagar igual, si lo negoció con la persona— y lo que falta
   queda POR RECUPERAR, en una o más cuotas desde el mes siguiente. Las cuotas respetan el tope de
   los descuentos de la empresa (20 %): lo que no entra en un mes se suma al siguiente, como la
   cuota topada de un préstamo.

   No se guarda aparte: sale de las planillas aprobadas, que congelan en cada fila
   `anticipoDeuda` (lo que quedó por recuperar) y `anticipoCuotas`, y en `recuperos` lo que ya se
   recuperó de cada deuda. Una deuda se identifica `a:<mes>:<persona>`. */
export function deudasDeAnticipo(aprobadas, per) {
  const lista = []
  for (const [mes, filas] of aprobadas) {
    if (mes >= per) continue
    for (const r of filas) {
      if (!(r.anticipoDeuda > 0)) continue
      lista.push({ id: `a:${mes}:${r.persona.id}`, personaId: r.persona.id, de: mes, monto: r.anticipoDeuda, cuotas: r.anticipoCuotas || 1, desde: sumarMeses(mes, 1), estado: 'activo', pagos: [] })
    }
  }
  return lista
}

/* Lo que se recupera este mes, deuda por deuda, hasta `libre` (lo que queda del tope después de
   los descuentos de la empresa, y nunca más que lo que queda del líquido después de los
   anticipos de este mes). */
export function recuperosDelMes(deudas, personaId, per, pagado, libre) {
  let queda = Math.max(0, libre)
  const out = []
  for (const d of deudas.filter(x => x.personaId === personaId).sort((a, b) => a.de.localeCompare(b.de))) {
    const c = cuotaDelMes(d, per, pagado?.get(d.id) || 0)
    if (!c || c.monto <= 0) continue
    const aplicado = redondear(Math.min(c.monto, queda))
    queda = redondear(queda - aplicado)
    out.push({ deuda: d.id, de: d.de, nro: c.nro, cuotas: c.de, programado: c.monto, aplicado, pendiente: redondear(c.monto - aplicado), saldo: c.saldo })
  }
  return out
}

/* Lo que quedó pendiente por el tope en la última planilla aprobada antes de `per` (solo de los
   descuentos del catálogo: las deudas se ponen al día solas con su cronograma). */
export function arrastresDe(aprobadas, per) {
  const ant = sumarMeses(per, -1)
  const filas = aprobadas.get(ant) || []
  const m = new Map()
  for (const r of filas) {
    const lista = (r.descEmpresa || []).filter(x => !x.deuda && x.pendiente > 0)
    if (lista.length) m.set(r.persona.id, lista.map(x => ({ ...x, de: ant })))
  }
  return m
}

/* ── EL TOPE ────────────────────────────────────────────────────────────────────────────────────

   Recibe lo programado del mes —cada item con su categoría y su fecha de origen— y devuelve cada
   uno con lo aplicado y lo pendiente. */
export function aplicarTope(lista, totalGanado, config = CONFIG_INICIAL) {
  const cats = categoriasDe(config)
  const lugar = id => cats.find(c => c.id === id)?.lugar ?? cats.length
  const orden = lista.slice().sort((a, b) => lugar(a.categoria) - lugar(b.categoria) || String(a.desde || '').localeCompare(String(b.desde || '')))
  const tope = config?.tope?.activo === false ? Infinity : redondear(totalGanado * (Number(config?.tope?.pct ?? 20)) / 100)
  let libre = tope
  const fuera = orden.map(x => {
    const aplicado = redondear(Math.max(0, Math.min(x.programado, libre)))
    libre = redondear(libre - aplicado)
    return { ...x, aplicado, pendiente: redondear(x.programado - aplicado) }
  })
  return { items: fuera, tope: Number.isFinite(tope) ? tope : null, topado: fuera.some(x => x.pendiente > 0) }
}

/* ── LOS DESCUENTOS DE UNA PERSONA EN UN MES ────────────────────────────────────────────────────

   Junta todo lo programado: los del catálogo que le tocan, los arrastres del mes anterior, la
   cuota de sus préstamos y de sus descuentos individuales. `ctx` trae lo ya armado por mes:
   { descuentos (con su `mes` de montos y `resp`), prestamos, individuales, pagado, arrastres }. */
export function descuentosDeLaPersona(personaId, per, ctx) {
  const lista = []
  for (const { desc: d, mes, resp } of ctx.descuentos || []) {
    const x = programadoDelDescuento(d, personaId, mes, resp)
    lista.push({ id: d.id, nombre: d.nombre, categoria: d.categoria, desde: d.vigencia?.desde || '', programado: x.monto, pendienteCarga: x.pendiente, formula: x.formula, origen: 'catalogo' })
  }
  for (const a of ctx.arrastres?.get(personaId) || []) {
    lista.push({ id: `${a.id}·${a.de}`, nombre: `${a.nombre.replace(/ \(saldo.*\)$/, '')} (saldo de ${nombreMes(a.de)})`, categoria: a.categoria, desde: a.desde, programado: a.pendiente, formula: `Lo que no entró por el tope en ${nombreMes(a.de)}`, origen: 'arrastre' })
  }
  for (const pr of (ctx.prestamos || []).filter(x => x.personaId === personaId)) {
    const c = cuotaDelMes(pr, per, ctx.pagado?.get(`p:${pr.id}`) || 0)
    if (!c || c.monto <= 0) continue
    // La cuota y el saldo también como datos (20/10/2026): la boleta dice «cuota 4 de 10 · saldo Bs 3.000».
    lista.push({ id: `p:${pr.id}`, deuda: `p:${pr.id}`, nombre: `Préstamo (cuota ${c.nro} de ${c.de})`, categoria: 'prestamos', desde: pr.desde, programado: c.monto, cuota: { nro: c.nro, de: c.de, saldo: c.saldo },
      formula: `Cuota ${c.nro} de ${c.de}: Bs ${bsTxt(c.monto)}${c.atrasada ? ' (incluye lo que faltó de la anterior)' : ''} · saldo Bs ${bsTxt(c.saldo)}`, origen: 'prestamo' })
  }
  for (const di of (ctx.individuales || []).filter(x => x.personaId === personaId)) {
    const c = cuotaDelMes({ ...di, capital: di.monto }, per, ctx.pagado?.get(`i:${di.id}`) || 0)
    if (!c || c.monto <= 0) continue
    lista.push({ id: `i:${di.id}`, deuda: `i:${di.id}`, nombre: di.motivo + (c.de > 1 ? ` (cuota ${c.nro} de ${c.de})` : ''), categoria: di.categoria || 'otros', desde: di.desde, programado: c.monto, cuota: { nro: c.nro, de: c.de, saldo: c.saldo },
      formula: c.de > 1 ? `Cuota ${c.nro} de ${c.de}: Bs ${bsTxt(c.monto)} · saldo Bs ${bsTxt(c.saldo)}` : `Bs ${bsTxt(c.monto)} en un mes`, origen: 'individual' })
  }
  return lista.filter(x => x.programado > 0 || x.pendienteCarga)
}

/* ── LOS ANTICIPOS ──────────────────────────────────────────────────────────────────────────────

   LA QUINCENA es el dato de la ficha (3.69a/b/c). Un cambio «solo por un mes» no toca la ficha:
   vive en `quincenaMes[per][personaId] = { tipo, valor }` y gana sobre la ficha ese mes.

   UN ANTICIPO PUNTUAL: { id, personaId, fecha, per, pedido, aprobado, motivo, estado:
   'pendiente' | 'aprobado' | 'rechazado' | 'prestamo', prestamoId }. Se descuenta entero en la
   planilla de su mes; si pasa a préstamo, se descuenta en las cuotas del préstamo. */
export function anticipoQuincena(datosFicha, override) {
  const a = override || datosFicha.anticipo
  if (!a || !a.tipo) return { monto: 0, solo: false }
  const haber = datosFicha.haber || 0
  const monto = a.tipo === 'porcentaje' ? redondear(haber * Math.min(100, Number(a.valor) || 0) / 100) : redondear(Math.min(haber, Number(a.valor) || 0))
  return { monto, solo: !!override, tipo: a.tipo, valor: a.valor }
}
export const puntualesDelMes = (puntuales, personaId, per) => (puntuales || []).filter(x => x.personaId === personaId && x.per === per && x.estado === 'aprobado')

/* ── LOS DE EJEMPLO ─────────────────────────────────────────────────────────────────────────────

   Los casos del HTML, con la gente de prueba (ids 70–76). Se cargan desde «Datos de la demo ›
   Descuentos de la empresa de ejemplo». */
export function descuentosDeEjemplo(periodo, nodos = []) {
  const nodo = (tipo, nombre) => nodos.find(n => n.tipo === tipo && n.nombre === nombre)?.id
  const base = normalizarDescuento(descuentoNuevo())
  const desde = { tipo: 'siempre', desde: periodo, hasta: '' }
  const crit = extra => ({ ...base.asignacion.criterios, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, v ? [v] : []])) })
  const config = agregarCategoria(CONFIG_INICIAL, 'Cooperativa')
  const coop = config.id
  return {
    config: config.config,
    descuentos: [
      { ...base, id: 'd-seguro', nombre: 'Seguro de salud privado (50 %)', descripcion: 'La empresa paga el otro 50 % de la prima directamente a la aseguradora: eso no pasa por planilla.', categoria: 'seguros', monto: '150', vigencia: desde,
        asignacion: { ...base.asignacion, modo: 'nombre', personas: [70, 71, 73, 76] }, pideRespaldo: true, respaldos: Object.fromEntries([70, 71, 73].map(id => [id, { nombre: `autorizacion-seguro-${id}.pdf`, tipo: 'application/pdf' }])) },
      { ...base, id: 'd-coop', nombre: 'Cooperativa de ahorro', descripcion: 'Aporte mensual a la cooperativa de los trabajadores, autorizado por cada socio.', categoria: coop, monto: '100', vigencia: desde,
        asignacion: { ...base.asignacion, modo: 'nombre', personas: [72, 74] } },
      { ...base, id: 'd-uniforme', nombre: 'Uniformes', descripcion: '', categoria: 'otros', monto: '120', vigencia: { tipo: 'rango', desde: periodo, hasta: sumarMeses(periodo, 2) },
        asignacion: { ...base.asignacion, criterios: crit({ unidad: nodo('unidad', 'Ventas') }) } },
      { ...base, id: 'd-perdidas', nombre: 'Pérdida de ítems', descripcion: 'Lo que se perdió o se dañó por descuido, con el acta firmada.', categoria: 'otros', calculo: 'mes', vigencia: desde,
        asignacion: { ...base.asignacion, modo: 'todos' } },
      { ...base, id: 'd-atrasos', nombre: 'Atrasos', descripcion: 'Hasta que exista el módulo de Asistencia, se cargan a mano cada mes.', categoria: 'faltas', calculo: 'mes', vigencia: desde,
        asignacion: { ...base.asignacion, modo: 'todos' } },
    ],
    montos: { [periodo]: {
      'd-perdidas': { ...MES_VACIO, montos: { 74: '600', 75: '140' }, cargadoPor: { 74: 'Área de planillas', 75: 'Área de planillas' } },
      'd-atrasos': { ...MES_VACIO, montos: { 75: '35' }, cargadoPor: { 75: 'Área de planillas' } },
    } },
    prestamos: [
      { id: 'pr-74', personaId: 74, capital: 6000, cuotas: 12, desde: periodo, otorgado: `${periodo}-01`, motivo: 'Gastos médicos', respaldo: { nombre: 'autorizacion-prestamo.pdf', tipo: 'application/pdf' }, aprobo: 'Andrés Montenegro', pagos: [], estado: 'activo', historial: [] },
    ],
    individuales: [
      { id: 'in-72', personaId: 72, motivo: 'Daño al equipo de cómputo', categoria: 'otros', monto: 900, cuotas: 3, desde: periodo, respaldo: { nombre: 'acta-dano.pdf', tipo: 'application/pdf' }, estado: 'activo', historial: [] },
    ],
  }
}

export { hastaDe, mesesEntre }

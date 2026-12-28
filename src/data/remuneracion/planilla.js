/* LA PLANILLA DE SALARIOS — EL CÁLCULO.

   Junta las dos mitades que hasta ahora vivían separadas: los parámetros de la empresa (las
   tasas, las escalas, los topes, que se cargan en las otras pantallas del módulo) y los datos de
   cada persona, que vienen de SU FICHA. La planilla no inventa ni guarda datos de la persona:
   los lee. Si el haber básico cambia en la ficha, la planilla en borrador cambia con él.

   La boleta, de arriba abajo:

     haber ganado    = haber básico ÷ días del mes × días trabajados
     bono antigüedad = salario mínimo × multiplicador × %escala(años)     (si está sujeto)
     bonos empresa   = los que la empresa paga (Etapa 2, `bonosEmpresa.js`): fijos y % por días
                       pagados; los del mes, lo cargado y aceptado
     total ganado    = haber ganado + bono antigüedad + bonos de la empresa
     base topada     = min(total ganado, salario mínimo × tope)
     Gestora         = base topada × (10 % + 0,5 %)                      (si aporta)
                     + total ganado × (1,71 % + 0,5 %)
     A. Solidario    = acumulativo por tramos sobre el total ganado      (si aporta; sin tope)
     RC-IVA          = (total ganado − Gestora − Solidario − 2 mínimos) × 13 % − 13 % de 1 mínimo
     desc. empresa   = los del catálogo, préstamos, a una persona y saldos del mes anterior,
                       hasta el tope (20 % del total ganado), en el orden de las categorías
                       (Etapa 2, `descuentosEmpresa.js`)
     líquido pagable = total ganado − Gestora − Solidario − RC-IVA − desc. empresa
     anticipos       = la quincena PAGADA (la lista del 15, marcada como pagada) + los puntuales
                       aprobados del mes. Ya se pagaron: NO son un descuento (03/11/2026, C2)
     recupero        = lo que quedó por recuperar de un anticipo de otro mes, en sus cuotas y
                       dentro de lo que queda del tope
     a pagar         = líquido pagable − anticipos − recupero. Si da negativo, «A pagar» queda en
                       0 (o en lo que la empresa decida pagar igual) y lo que falta pasa a
                       recuperarse desde el mes siguiente (P1b)

   ⚠️ EL BONO NO SE PRORRATEA POR DÍAS: quien faltó cobra el bono entero. Solo se prorratea en el
   mes de retiro, y eso todavía no está en esta pantalla (ver `bonos.js`).

   EL RC-IVA CON EL FORMULARIO 110 (22/10/2026, `formulario110.js`): la casilla 693 verificada
   del mes y el saldo a favor que viene de la planilla aprobada del mes anterior, actualizado con
   la UFV inicial y la final. Sin formulario ni saldo, es el RC-IVA de quien no presenta nada.

   ⚠️ QUIEN ENTRA A MITAD DE MES cobra desde su día de ingreso, no el mes entero. */

import { aniosPorBase, diasDelMes, smnVigenteEn, clasificacionVigenteEn } from './parametrosGenerales'
import { alicuotaVigenteEn } from './rcIva'
import { rcIvaDelMes } from './formulario110'
import { APORTE_CAJA_INICIAL, aporteCajaVigenteEn, APORTE_PATRONAL_GESTORA_INICIAL, aportePatronalVigenteEn } from './aportesPatronales'
import { especialesDelPeriodo, situacionTxt, tasaDe } from './aportesEspeciales'
import { calcularNovedades, normalizarConfigNovedades } from './novedades'
import { fechaTxt as fechaRet } from './retiros'
import { escalaVigenteEn, multiplicadorVigenteEn, tramoDe } from './bonos'
import { montoDelBono } from './bonosEmpresa'
import { CONFIG_INICIAL, categoriasDe, descuentosDeLaPersona, aplicarTope, anticipoQuincena, recuperosDelMes, cuotasAnticipoDe } from './descuentosEmpresa'
import {
  aporteGestoraVigenteEn, totalGestora, topeVigenteEn, baseAportable, aporteGestora, llevaTope,
  tramosSolidarioVigentesEn, aporteSolidario,
} from './descuentos'

// El redondeo de montos vive en `redondeo.js` (06/10/2026: el medio centavo).
export { redondear } from './redondeo'
import { redondear } from './redondeo'

/* El último día del período: es la fecha con la que se eligen los parámetros vigentes y la que
   corta la antigüedad. `periodo` es «AAAA-MM». */
export function finDePeriodo(periodo) {
  const [a, m] = periodo.split('-').map(Number)
  const dia = new Date(Date.UTC(a, m, 0)).getUTCDate()
  return `${periodo}-${String(dia).padStart(2, '0')}`
}

/* El haber básico se escribe en la ficha como texto —«9800», «9.800», «9.800,50»—. Se lee igual
   que lo lee la ficha para topar el anticipo: la parte entera, sin separadores de miles. */
function numero(txt) {
  if (txt === undefined || txt === null || txt === '') return null
  const [entero, dec] = String(txt).split(',')
  const n = Number(entero.replace(/\D/g, '') + (dec ? '.' + dec.replace(/\D/g, '') : ''))
  return Number.isFinite(n) && n > 0 ? n : null
}

/* LO QUE LA PLANILLA LE PIDE A LA FICHA. Un solo lugar para leerlo, con los ids de campo de la
   ficha a la vista: 3.25 fecha de ingreso legal, 3.65 haber básico, 3.73 bono de antigüedad,
   3.43/3.47 Gestora y tipo de asegurado, 3.69a/b/c anticipo de quincena. */
export function datosDeFicha(persona) {
  const f = persona.ficha || {}
  const haber = numero(f['3.65'])
  const ingreso = /^\d{4}-\d{2}-\d{2}$/.test(f['3.25'] || '') ? f['3.25'] : null
  const anticipo = f['3.69a'] === 'si'
    ? { tipo: f['3.69b'] === 'Monto fijo' ? 'monto' : f['3.69b'] ? 'porcentaje' : null, valor: Number(f['3.69c']) || 0 }
    : null
  const faltan = []
  if (!haber) faltan.push('haber básico')
  if (!ingreso) faltan.push('fecha de ingreso')
  return {
    haber,
    ingreso,
    sujetoBono: f['3.73'] === 'si',
    aportaGestora: f['3.43'] === 'si',
    // El catálogo de la ficha escribe «D · Dependiente»; la tasa conocida es solo la del dependiente.
    dependiente: !f['3.47'] || String(f['3.47']).startsWith('D'),
    tipoAsegurado: f['3.47'] || null,
    anticipo,
    faltan,
  }
}

/* LOS PARÁMETROS QUE RIGEN EN UN PERÍODO. Se resuelven una vez por planilla y no por fila: todas
   las personas de un mes se calculan con el mismo mínimo, la misma escala y las mismas tasas. */
export function parametrosDelPeriodo(periodo, guardados) {
  const fin = finDePeriodo(periodo)
  const [a, m] = periodo.split('-').map(Number)
  const smn = smnVigenteEn(guardados.smn, fin).valor
  const tope = topeVigenteEn(guardados.topes, fin).salariosMinimos
  return {
    fin,
    baseAnio: guardados.baseAnio,
    diasMes: diasDelMes(guardados.baseMes, a, m),
    smn,
    multiplicador: multiplicadorVigenteEn(guardados.multiplicadores, fin).valor,
    tramosBono: escalaVigenteEn(guardados.escalas, fin).tramos.map(t => ({ desde: Number(t.desde), pct: Number(t.pct) })),
    tasaGestora: totalGestora(aporteGestoraVigenteEn(guardados.gestora, fin).componentes),
    // Los componentes, para enseñar el desglose en la hoja de revisión.
    componentesGestora: aporteGestoraVigenteEn(guardados.gestora, fin).componentes.map(c => ({ nombre: c.nombre, pct: Number(c.pct), conTope: llevaTope(c) })),
    techo: smn * tope,
    tope,
    tramosSolidario: tramosSolidarioVigentesEn(guardados.solidario, fin).tramos.map(t => ({ piso: Number(t.piso), pct: Number(t.pct) })),
    alicuota: alicuotaVigenteEn(guardados.alicuotas, fin).valor,
    // Los aportes patronales: no tocan el líquido, son costo de la empresa. Quien abrió el
    // prototipo antes del 06/10 no los tiene guardados: se usan los iniciales.
    pctCaja: Number(aporteCajaVigenteEn(guardados.cajaPatronal || APORTE_CAJA_INICIAL, fin).pct),
    componentesPatronal: aportePatronalVigenteEn(guardados.gestoraPatronal || APORTE_PATRONAL_GESTORA_INICIAL, fin).componentes.map(c => ({ nombre: c.nombre, pct: Number(c.pct), conTope: llevaTope(c) })),
    // La clasificación laboral de la empresa que regía ese mes, o null si no está configurada.
    clasificacion: clasificacionVigenteEn(guardados.clasificaciones, fin),
    // Los descuentos de la empresa (Etapa 2): el tope, el orden y las categorías de ese mes. Se
    // guardan con la planilla, así una aprobada sigue mostrando sus columnas aunque cambien.
    configDesc: { ...CONFIG_INICIAL, ...(guardados.descuentosConfig || {}) },
    categoriasDesc: categoriasDe(guardados.descuentosConfig || CONFIG_INICIAL),
    // Quién aporta distinto este mes (Aportes especiales, 23/11/2026): { personaId: entrada }.
    especiales: especialesDelPeriodo(guardados.aportesEspeciales, periodo),
    // Cómo se convierten las horas, faltas y atrasos en bolivianos (Parámetros › Horas y faltas).
    novedades: normalizarConfigNovedades(guardados.novedadesConfig),
    // Los retiros (Remuneración › Retiros, 23/11/2026): quien se retira este mes cobra hasta su día.
    retiros: Object.fromEntries((guardados.retiros || []).filter(r => r.estado !== 'anulado' && r.fechaRetiro && r.fechaRetiro.slice(0, 7) === periodo).map(r => [r.personaId, r])),
    // De fábrica se prorratea (15/12/2026); solo va entero si la empresa lo eligió.
    bonoProrrateo: guardados.configRetiros?.bonoProrrateo ?? true,
  }
}

/* LOS DÍAS QUE LE TOCAN A QUIEN ENTRÓ ESTE MES: desde su día de ingreso hasta el fin del mes,
   contados con la misma base del mes que el resto. Con base 30, quien entra el 15 cobra 16
   días (del 15 al 30), también en febrero y en los meses de 31. Nunca menos de uno: quien entra
   el 31 trabajó ese día. Si no entró en este período, le toca el mes entero. */
export function diasPorIngreso(ingreso, p) {
  if (!ingreso || ingreso.slice(0, 7) !== p.fin.slice(0, 7)) return p.diasMes
  return Math.max(1, Math.min(p.diasMes, p.diasMes - Number(ingreso.slice(8, 10)) + 1))
}

/* EL RC-IVA DE UN DEPENDIENTE QUE NO PRESENTÓ FACTURAS.

     neto              = total ganado − aportes laborales (Gestora + Solidario)
     sujeto a impuesto = neto − 2 mínimos                     (nunca negativo)
     impuesto          = sujeto × alícuota
     crédito mínimo    = 1 mínimo × alícuota                  (lo recibe todo trabajador)
     a retener         = impuesto − crédito mínimo            (nunca negativo)

   En la práctica paga solo quien tiene un neto por encima de 3 mínimos. Comprobado al centavo
   con el ejemplo del Excel de Fabiola: total ganado 13.667 → Bs 262,89. Devuelve el paso a paso
   para enseñarlo en la fila. */
export function rcIvaSinFacturas(totalGanado, aportes, p) {
  const neto = redondear(totalGanado - aportes)
  const sujeto = redondear(Math.max(0, neto - 2 * p.smn))
  const impuesto = redondear(sujeto * p.alicuota / 100)
  const credito = redondear(p.smn * p.alicuota / 100)
  return { neto, sujeto, impuesto, credito, rcIva: redondear(Math.max(0, impuesto - credito)) }
}

/* EL APORTE SIN LAS PARTES QUE NO SE COBRAN (Aportes especiales): se calcula solo con las que sí,
   y se devuelven todas en su orden —las que no, en 0 y marcadas— porque la hoja y las salidas
   leen cada parte por su posición. */
function aporteConPartes(totalGanado, techo, componentes, sinCobrar = []) {
  if (!sinCobrar.length) return aporteGestora(totalGanado, techo, componentes)
  const ap = aporteGestora(totalGanado, techo, componentes.filter(c => !sinCobrar.includes(c.nombre)))
  const partes = componentes.map(c => ap.partes.find(x => x.nombre === c.nombre)
    || { nombre: c.nombre, pct: Number(c.pct), conTope: llevaTope(c), base: 0, exacto: 0, monto: 0, sinCobrar: true })
  return { total: ap.total, partes }
}

/* UNA FILA DE LA PLANILLA. `ajuste` es lo que se corrige a mano en el mes: los días trabajados.
   `bonosEmp` son los bonos de la empresa que le tocan este mes, cada uno con lo cargado en
   «Montos del mes» (lo arma `bonosDeLaPersona`). `desc` trae lo de los descuentos de la empresa
   y los anticipos de ese mes (lo arma `calcularMes`). `rcCtx`, lo del RC-IVA: la casilla 693
   verificada, el saldo anterior y las dos UFV. Devuelve los montos y, aparte, los avisos de lo
   que no se pudo calcular bien. */
export function calcularFila(persona, ajuste, p, bonosEmp = [], desc = null, rcCtx = null) {
  const d = datosDeFicha(persona)
  const avisos = []
  /* EL MES DEL RETIRO (Retiros, 23/11/2026; D1 del 14/11): cobra hasta su día de retiro, con la
     misma base del mes. Si además entró este mes, del ingreso al retiro. */
  const retiro = p.retiros?.[persona.id] || null
  const hastaRetiro = retiro ? Math.min(p.diasMes, Number(retiro.fechaRetiro.slice(8, 10))) : null
  const diasSugeridos = retiro ? Math.max(1, hastaRetiro - (p.diasMes - diasPorIngreso(d.ingreso, p))) : diasPorIngreso(d.ingreso, p)
  if (retiro) avisos.push(`Se retira el ${fechaRet(retiro.fechaRetiro)}: cobra ${diasSugeridos} días (Retiros)`)
  const dias = Math.min(p.diasMes, Math.max(0, Number(ajuste?.dias ?? diasSugeridos)))

  if (!d.haber) {
    return { persona, datos: d, dias, diasSugeridos, sinCalculo: true, avisos: [`Falta en la ficha: ${d.faltan.join(' y ')}`] }
  }

  const haberGanado = redondear(d.haber / p.diasMes * dias)

  let anios = null
  let pctBono = 0
  if (d.ingreso && d.ingreso <= p.fin) {
    anios = aniosPorBase(d.ingreso, p.fin, p.baseAnio)
    pctBono = d.sujetoBono ? (tramoDe(p.tramosBono, anios)?.pct || 0) : 0
  } else if (!d.ingreso && d.sujetoBono) {
    avisos.push('Sin fecha de ingreso: no se le puede calcular el bono de antigüedad')
  }
  const bonoEntero = redondear(p.smn * p.multiplicador * pctBono / 100)
  /* El bono solo se prorratea en el mes de retiro (Fabiola, 12/09: «solo el bono de antigüedad lo
     podés disminuir siempre y cuando sean retiros»). De fábrica, prorrateado (Israel, 15/12/2026);
     va entero solo si la empresa lo eligió en Configuración de retiros. */
  const bono = retiro && p.bonoProrrateo !== false ? redondear(bonoEntero / p.diasMes * dias) : bonoEntero

  /* LOS BONOS DE LA EMPRESA. Todo bono va al total ganado: cotiza y entra al RC-IVA (Ley 065; no
     hay bonos «no cotizables»). Y todos van a «Otros bonos y pagos» (Fabiola, 19/10/2026), aunque
     el bono se haya guardado antes con «Bono producción»: esa columna del Ministerio queda en 0. */
  const bonosEmpresa = bonosEmp.map(({ bono: b, mes, resp }) => ({
    id: b.id, nombre: b.nombre, columna: 'ob', calculo: b.calculo,
    ...montoDelBono(b, { personaId: persona.id, haber: d.haber, dias, diasMes: p.diasMes, resp }, mes),
  }))
  const sumaCol = col => redondear(bonosEmpresa.filter(x => x.columna === col).reduce((a, x) => a + x.monto, 0))
  const bonoProduccion = sumaCol('bp')
  const otrosBonos = sumaCol('ob')
  const bonosEmpresaTotal = redondear(bonoProduccion + otrosBonos)
  /* LAS NOVEDADES DEL MES (23/11/2026): las horas suman al total ganado —llevan Gestora, Caja y
     RC-IVA—; las faltas, la licencia sin goce y los atrasos van aparte, en los descuentos, sin
     tocar los días pagados ni el total ganado (Fabiola, 21/11: bajar los días «es ilegal»). */
  const nov = calcularNovedades(d.haber, ajuste, p.novedades, persona.ficha)
  avisos.push(...nov.avisos)
  const totalGanado = redondear(haberGanado + bono + bonosEmpresaTotal + nov.totalIngresos)

  /* El tope no es una base única: alcanza a algunos componentes de la Gestora y no al Solidario.
     `base` queda como la base topada, para mostrarla. */
  const base = baseAportable(totalGanado, p.smn, p.tope)
  let gestora = 0
  let partesGestora = []
  let solidario = 0
  /* APORTES ESPECIALES (23/11/2026, D3): si la persona está en la lista este mes, manda la lista y
     no la ficha. Paga solo las partes marcadas; el Aporte Nacional Solidario se cobra siempre. */
  const especial = p.especiales?.[persona.id] || null
  const sinCobrar = especial?.sinCobrar || []
  const aporta = d.aportaGestora || !!especial
  if (aporta) {
    if (!d.dependiente) avisos.push(`Tipo de asegurado «${d.tipoAsegurado}»: se usa la tasa del dependiente hasta tener su catálogo`)
    const ap = aporteConPartes(totalGanado, p.techo, p.componentesGestora, sinCobrar)
    gestora = ap.total
    partesGestora = ap.partes
    solidario = redondear(aporteSolidario(totalGanado, p.tramosSolidario))
  }
  const aporteEspecial = especial ? {
    situacion: especial.situacion, texto: situacionTxt(especial.situacion), sinCobrar,
    tasa: tasaDe(p.componentesGestora, sinCobrar), tasaPatronal: tasaDe(p.componentesPatronal, sinCobrar),
  } : null
  /* LA PRIMA DEL MES (10/11/2026, D2 de la prima): la de quien sigue trabajando no se retiene en la
     planilla de prima; entra aquí como «otros ingresos», sumada al neto del RC-IVA del mes de pago
     (Fabiola, 31/10). No toca el total ganado ni los aportes: solo el impuesto. */
  const otros = redondear(Number(rcCtx?.otros?.monto) || 0)
  const rc = rcIvaDelMes(rcIvaSinFacturas(totalGanado + otros, gestora + solidario, p), rcCtx || {})
  if (otros) { rc.otros = otros; rc.otrosConcepto = rcCtx.otros.concepto }
  const rcIva = rc.rcIva
  if (rcCtx?.porVerificar) rc.porVerificar = true

  /* La quincena se calcula sobre el haber básico, no sobre el ganado: es lo que dice la ficha
     («porcentaje del haber básico») y lo que se adelantó a mitad de mes, antes de saber las faltas.
     SE RESTA LO QUE DICE LA LISTA PAGADA (03/11/2026, P1a): la quincena se paga desde el sistema,
     y lo marcado como pagado el 15 es lo que se resta el 30. Si el mes no tiene su quincena
     marcada como pagada, no se resta nada y la planilla lo avisa (`quinPrevista`). */
  const quin = anticipoQuincena(d, desc?.quincena)
  const pagoQuin = desc?.quincenaPago || null
  const anticipoQuin = pagoQuin ? redondear(Number(pagoQuin.montos?.[persona.id]) || 0) : 0
  const quinPrevista = pagoQuin ? 0 : quin.monto
  const anticipoPuntual = redondear((desc?.puntuales || []).reduce((a, x) => a + (Number(x.aprobado) || 0), 0))
  const anticipo = redondear(anticipoQuin + anticipoPuntual)

  /* LOS DESCUENTOS DE LA EMPRESA, hasta el tope y en el orden de las categorías. Lo que no entra
     queda pendiente y pasa al mes siguiente (`arrastresDe`, desde la planilla aprobada). */
  const programados = desc ? descuentosDeLaPersona(persona.id, p.fin.slice(0, 7), desc.ctx) : []
  const tope = aplicarTope(programados, totalGanado, p.configDesc)
  const descEmpresa = tope.items
  const descEmpresaTotal = redondear(descEmpresa.reduce((a, x) => a + x.aplicado, 0))
  const porCategoria = {}
  for (const x of descEmpresa) porCategoria[x.categoria] = redondear((porCategoria[x.categoria] || 0) + x.aplicado)
  /* El 20 % con las faltas y los atrasos: solo aviso (Fabiola, 21/11: «darle la alerta»). */
  if (!tope.topado && tope.tope != null && descEmpresaTotal + nov.totalDescuentos > tope.tope) avisos.push(`Los descuentos de la empresa con faltas y atrasos (Bs ${redondear(descEmpresaTotal + nov.totalDescuentos).toLocaleString('es-ES', { minimumFractionDigits: 2 })}) pasan el ${p.configDesc.tope.pct} % del total ganado (solo aviso)`)
  if (tope.topado) avisos.push(`Pasa el tope del ${p.configDesc.tope.pct} % (Bs ${tope.tope.toLocaleString('es-ES', { minimumFractionDigits: 2 })}): quedan Bs ${redondear(descEmpresa.reduce((a, x) => a + x.pendiente, 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 })} para el mes siguiente`)

  /* LO QUE PAGA LA EMPRESA, aparte: la Caja de Salud y el aporte patronal a la Gestora, sobre el
     total ganado. Supuesto: el patronal a la Gestora se calcula solo para quien aporta, como el
     laboral (el jubilado que no aporta, sin patronal). No está confirmado. */
  const cajaPatronal = redondear(totalGanado * p.pctCaja / 100)
  let patronalGestora = 0
  let partesPatronal = []
  if (aporta && p.componentesPatronal?.length) {
    const ap = aporteConPartes(totalGanado, p.techo, p.componentesPatronal, sinCobrar)
    patronalGestora = ap.total
    partesPatronal = ap.partes
  }

  /* LÍQUIDO PAGABLE Y A PAGAR (03/11/2026, C2). El líquido es lo que la planilla reconoce como
     sueldo del mes, sin mirar los anticipos: va a la boleta y al Excel de sueldos. «A pagar» es lo
     único que falta depositar: el líquido menos lo ya adelantado. */
  const descuentos = redondear(gestora + solidario + rcIva + descEmpresaTotal + nov.totalDescuentos)
  const liquido = redondear(totalGanado - descuentos)
  if (liquido < 0) avisos.push('Los descuentos superan lo ganado: revise el RC-IVA o los descuentos de la empresa')

  /* LO ADELANTADO EN OTRO MES QUE TODAVÍA FALTA RECUPERAR: en sus cuotas, dentro de lo que queda
     del tope después de los descuentos de la empresa y sin pasar lo que queda del líquido después
     de los anticipos de este mes (así recuperar nunca deja otra deuda). */
  const libreTope = tope.tope == null ? Infinity : redondear(tope.tope - descEmpresaTotal)
  const recuperos = desc?.deudasAnticipo?.length
    ? recuperosDelMes(desc.deudasAnticipo, persona.id, p.fin.slice(0, 7), desc.ctx?.pagado, Math.min(libreTope, Math.max(0, liquido - anticipo)))
    : []
  const recupero = redondear(recuperos.reduce((a, x) => a + x.aplicado, 0))
  const recuperoPendiente = redondear(recuperos.reduce((a, x) => a + x.pendiente, 0))
  if (recuperoPendiente > 0) avisos.push(`Del anticipo por recuperar quedan Bs ${recuperoPendiente.toLocaleString('es-ES', { minimumFractionDigits: 2 })} para el mes siguiente (no entran en el tope o en el líquido)`)

  /* SI LOS ANTICIPOS SUPERAN EL LÍQUIDO: «A pagar» queda en lo que la empresa decida pagar igual
     (de fábrica, 0) y lo que falta se recupera desde el mes siguiente, en las cuotas de
     Descuentos › Configuración o en las que se acordaron con la persona en esta planilla. */
  const neto = redondear(Math.max(0, liquido) - anticipo - recupero)
  const acuerdo = ajuste?.anticipo || null
  let aPagar = neto
  let anticipoDeuda = 0
  let anticipoCuotas = 0
  if (neto < 0) {
    const pagar = redondear(Math.max(0, Number(acuerdo?.pagar) || 0))
    aPagar = pagar
    anticipoDeuda = redondear(-neto + pagar)
    anticipoCuotas = Math.max(1, parseInt(acuerdo?.cuotas, 10) || cuotasAnticipoDe(p.configDesc))
    avisos.push(`Los anticipos (Bs ${anticipo.toLocaleString('es-ES', { minimumFractionDigits: 2 })}) superan el líquido pagable: ${pagar > 0 ? `se le pagan Bs ${pagar.toLocaleString('es-ES', { minimumFractionDigits: 2 })} y ` : ''}quedan Bs ${anticipoDeuda.toLocaleString('es-ES', { minimumFractionDigits: 2 })} por recuperar en ${anticipoCuotas === 1 ? 'una cuota' : `${anticipoCuotas} cuotas`}`)
  }

  return {
    // Con Aportes especiales cuenta como que aporta (aunque la ficha diga que no): va a la Gestora.
    persona, datos: especial ? { ...d, aportaGestora: true } : d, dias, diasSugeridos, anios, pctBono, rc,
    haber: d.haber, haberGanado, bono, bonosEmpresa, bonoProduccion, otrosBonos, bonosEmpresaTotal, totalGanado, base, gestora, partesGestora, solidario, rcIva, anticipo,
    anticipoQuin, anticipoPuntual, anticipoSolo: quin.solo, quinPrevista, puntuales: (desc?.puntuales || []).map(x => ({ fecha: x.fecha, monto: Number(x.aprobado) || 0 })), quinFecha: pagoQuin?.fecha || null,
    descEmpresa, descEmpresaTotal, porCategoria, topeDesc: tope.tope,
    cajaPatronal, patronalGestora, partesPatronal, aporteEspecial,
    novedades: nov, novIngresos: nov.totalIngresos, novDescuentos: nov.totalDescuentos,
    retiro: retiro ? { fecha: retiro.fechaRetiro, motivo: retiro.motivo, id: retiro.id } : null,
    descuentos, liquido, recuperos, recupero, aPagar, anticipoDeuda, anticipoCuotas, acuerdoAnticipo: acuerdo, avisos,
  }
}

export function totales(filas) {
  const suma = k => redondear(filas.reduce((a, f) => a + (f.sinCalculo ? 0 : f[k] || 0), 0))
  return {
    haber: suma('haber'), haberGanado: suma('haberGanado'), bono: suma('bono'),
    bonoProduccion: suma('bonoProduccion'), otrosBonos: suma('otrosBonos'), bonosEmpresaTotal: suma('bonosEmpresaTotal'),
    totalGanado: suma('totalGanado'), gestora: suma('gestora'), solidario: suma('solidario'),
    rcIva: suma('rcIva'), anticipo: suma('anticipo'), descEmpresaTotal: suma('descEmpresaTotal'), descuentos: suma('descuentos'), liquido: suma('liquido'),
    recupero: suma('recupero'), aPagar: suma('aPagar'), anticipoDeuda: suma('anticipoDeuda'), quinPrevista: suma('quinPrevista'),
    cajaPatronal: suma('cajaPatronal'), patronalGestora: suma('patronalGestora'),
    novIngresos: suma('novIngresos'), novDescuentos: suma('novDescuentos'),
  }
}

/* QUIÉN ENTRA SOLO A LA PLANILLA DE UN MES: los activos que ya habían ingresado al cerrar el
   mes. Los suspendidos no entran solos —una suspensión sin goce no paga— pero se ofrecen para
   agregarlos a mano. Los desvinculados no aparecen. */
export function entraSola(persona, fin) {
  if (persona.status !== 'activo') return false
  const ingreso = persona.ficha?.['3.25']
  return !ingreso || ingreso <= fin
}

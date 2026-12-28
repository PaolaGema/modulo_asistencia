/* RETIROS Y FINIQUITO (23/11/2026).

   Decisiones de Israel del 23/11 sobre la sesión con Fabiola del 21/11:
     · D9: el retiro empieza en Remuneración, «Retiros», con un PROTOCOLO: el aviso → Souly revisa
       qué corresponde → la planilla del mes (con sus días) → el finiquito → el pago y el visado.
       Quien se retira sale de las planillas siguientes. La ficha no se toca (está en producción):
       la baja en la ficha llega después, con los desarrolladores.
     · Menos de 90 días: Souly avisa que no corresponde finiquito, pero la empresa puede generarlo.
     · Inamovilidad (embarazo registrado en Subsidios): solo alerta; la empresa puede seguir.
     · D1 (RC-IVA de la vacación): de fábrica, como en la planilla tributaria del mes y descontado
       del finiquito; la empresa elige entre las cuatro opciones del Salar (Fabiola, 21/11).
   Y lo que Fabiola validó el 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5):
     · Tiempo = resta simple de fechas (años, meses de 30, días), como el formato del Ministerio.
     · Promedio = el total ganado de los 3 meses completos antes del mes de retiro.
     · Indemnización desde 90 días: promedio × años + promedio ÷ 12 × meses + promedio ÷ 360 × días.
     · Desahucio: 3 promedios, en el retiro forzoso (ya no existe el preaviso).
     · Aguinaldo del año: promedio × (meses ÷ 12 + días ÷ 360), del 1 de enero (o el ingreso) al retiro.
     · Vacación: los días del saldo (Vacaciones) × promedio ÷ 30; antes del año, nada.
     · Los motivos 4 a 9 (art. 16) apagan la indemnización y el desahucio; vencimiento de contrato y
       conclusión de obra: casillas Sí / No (P1).
     · Si ya cobró un quinquenio: método A (desde el último) de fábrica, B (desde el ingreso, restando
       lo cobrado) a elección (D5).
     · Préstamos: no se descuentan, solo aviso (D6). Otros ingresos pactados y deducciones libres.
     · Año de 360 o 365 por empresa. */

import { MOTIVOS_RETIRO, nombreMotivo } from './prima'

export const LLAVE_RETIROS = 'remuneracion_retiros'
export const LLAVE_CONFIG_RETIROS = 'remuneracion_config_retiros'
export const LLAVE_QUINQUENIOS = 'remuneracion_quinquenios'

export const RC_VACACION = {
  tributariaFiniquito: { t: 'Planilla tributaria del mes, descuento en el finiquito', d: 'Se suma al sueldo del mes; se descuenta lo que sube el impuesto' },
  tributariaSueldo: { t: 'Planilla tributaria del mes, descuento en el sueldo', d: 'Igual, pero se descuenta en la planilla del mes y no aquí' },
  finiquito13: { t: '13 % directo en el finiquito', d: 'El 13 % de la vacación, sin mirar el sueldo' },
  ninguna: { t: 'Ninguna', d: 'No se descuenta' },
}
export const CONFIG_RETIROS_INICIAL = { anio: 360, metodo: 'A', rcVacacion: 'tributariaFiniquito', bonoProrrateo: true, dias90: 'cal', redondeoVac: '2', historial: [] }
/* DOS REGLAS NUEVAS (14/12/2026, Israel aprobó la pantalla «Configuración de retiros y quinquenios»):
   · dias90: los 90 días mínimos se cuentan en días de CALENDARIO ('cal', de fábrica) o en meses de 30
     ('com', como se resta a mano).
   · redondeoVac: los días de vacación del finiquito se REDONDEAN a 2 decimales antes de multiplicar
     ('2', de fábrica: la cuenta de la pantalla y del formulario se rehace con una calculadora, como la
     revisa el Ministerio) o van EXACTOS ('ex', 5 decimales como el kárdex). Error 5 de la prueba del 09/12. */
/* EL BONO DE ANTIGÜEDAD EN EL MES DEL RETIRO (15/12/2026, Israel: «pongámoslo en prorrateado por
   defecto»): de fábrica se prorratea por los días trabajados; la empresa puede elegir «va entero».
   Antes no tenía opción de fábrica y, sin elegir, iba entero: lo guardado sin elegir (null) ahora se
   lee como prorrateado. */
export const normalizarConfigRetiros = c => {
  const x = { ...CONFIG_RETIROS_INICIAL, ...(c || {}) }
  if (x.bonoProrrateo == null) x.bonoProrrateo = CONFIG_RETIROS_INICIAL.bonoProrrateo
  return x
}
export const diasParaFiniquito = (t, cfg) => ((cfg?.dias90 ?? CONFIG_RETIROS_INICIAL.dias90) === 'com' ? t.total : t.corridos)
export const diasParaFiniquitoTxt = (t, cfg) => `${diasParaFiniquito(t, cfg)} días${(cfg?.dias90 ?? CONFIG_RETIROS_INICIAL.dias90) === 'com' ? ' (en meses de 30)' : ' en el calendario'}`

/* LOS NUEVE PASOS (08/12/2026, maqueta «Finiquito y quinquenio · Flujos mejorados»): el aviso, lo que
   Souly revisa, el último mes, el finiquito, aprobarlo (la cadena de Parámetros › Aprobación, la misma
   de la planilla), el formulario del Ministerio y la carpeta, el pago, el visado y el cierre. El pago
   se PREPARA antes del visado (el Ministerio pide la copia del cheque) y queda pagado al subir el
   finiquito visado: el cheque se entrega ahí, no antes (Fabiola). `paso` = el paso en que va. */
export const PASOS_RETIRO = ['Aviso', 'Revisar', 'Último mes', 'El finiquito', 'Aprobar', 'Formulario y carpeta', 'Pago', 'Visado', 'Cierre']
export const ESTADOS_RETIRO = {
  avisado: { t: 'Avisado', tono: 'borrador', paso: 4 },
  borrador: { t: 'Finiquito en borrador', tono: 'borrador', paso: 4 },
  revision: { t: 'Para aprobar', tono: 'revision', paso: 5 },
  aprobado: { t: 'Formulario y carpeta', tono: 'revision', paso: 6 },
  pagoListo: { t: 'Pago preparado · falta el visado', tono: 'revision', paso: 8 },
  pagado: { t: 'Pagado y cerrado', tono: 'aprobada', paso: 10 },
  sinFiniquito: { t: 'Sin finiquito', tono: 'gris', paso: 10 },
  anulado: { t: 'Anulado', tono: 'gris', paso: 0 },
}
export const congeladoRetiro = estado => ['aprobado', 'pagoListo', 'pagado'].includes(estado)

/* EL PLAZO DE PAGO (decisión 5): 15 días desde el último día de trabajo, lo que usa Salar; la norma,
   a confirmar con Fabiola. Souly cuenta los días y avisa a los 7; no frena. */
export const DIAS_PLAZO_FINIQUITO = 15
export const plazoRetiro = r => (r?.fechaRetiro ? masDiasR(r.fechaRetiro, DIAS_PLAZO_FINIQUITO) : null)
export function diasHasta(fecha, hoy) {
  if (!fecha || !hoy) return null
  return Math.round((Date.parse(fecha + 'T00:00:00Z') - Date.parse(hoy + 'T00:00:00Z')) / 86400000)
}
export function plazoTxt(fecha, hoy) {
  const d = diasHasta(fecha, hoy)
  if (d == null) return { t: '', tono: '' }
  if (d < 0) return { t: `Venció hace ${-d} ${d === -1 ? 'día' : 'días'}`, tono: 'rojo' }
  if (d === 0) return { t: 'Vence hoy', tono: 'rojo' }
  if (d <= 7) return { t: `Faltan ${d} ${d === 1 ? 'día' : 'días'}`, tono: 'ambar' }
  return { t: `Hasta el ${fechaTxt(fecha)}`, tono: '' }
}

/* LA CARPETA PARA EL MINISTERIO: lo que pide la Jefatura de Trabajo para visar (RM 840/21 y RM
   1104/22, requisitos numerados como en la lámina [F46]). `de` dice quién lo pone: Souly lo arma,
   sale de la ficha, de la empresa, del paso del pago, o lo sube la empresa. `cuando` limita el
   requisito a un caso (los que no aplican se muestran aparte). */
export const REQUISITOS_CARPETA = [
  { k: 'formulario', n: 5, t: '3 finiquitos originales firmados', d: 'Souly los arma: el Excel y el PDF de arriba', de: 'souly' },
  { k: 'boletas', n: 11, t: 'Últimas 3 boletas de pago firmadas', d: 'De las planillas aprobadas del promedio', de: 'souly' },
  { k: 'ovt', n: 15, t: 'Última planilla OVT presentada', d: 'La del último mes aprobado', de: 'souly' },
  { k: 'carta', n: 8, t: 'Carta de renuncia', d: 'La que se subió en el aviso', de: 'aviso', cuando: 'voluntario' },
  { k: 'ci', n: 7, t: 'Carnet de la persona', d: 'De su ficha', de: 'ficha' },
  { k: 'empresa', n: '2, 3, 4', t: 'ROE actualizado, poder y carnet del representante legal', d: 'De Parámetros › Empresa', de: 'empresa' },
  { k: 'pago', n: 6, t: 'Respaldo del pago', d: 'El cheque o la transferencia del paso «Pago»', de: 'pago' },
  { k: 'deposito', n: 1, t: 'Depósito de Bs 39 al Ministerio', d: 'Banco Unión, cuenta del Ministerio', de: 'subir' },
  { k: 'gestora', n: 13, t: 'Extracto de aportes de la Gestora', d: 'Hasta el último día de trabajo', de: 'subir' },
  { k: 'folder', n: 14, t: 'Folder amarillo', d: 'Se lleva en persona', de: 'persona' },
]
export const REQUISITOS_NO_APLICAN = 'Herencia (9), contrato refrendado (10) y finiquitos anteriores (12): solo en esos casos'
export const MOTIVOS = MOTIVOS_RETIRO
export const ART16 = [4, 5, 6, 7, 8, 9]
export const esForzoso = c => Number(c) === 10
export const esContrato = c => [2, 3].includes(Number(c))
export { nombreMotivo }

const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
const dos = n => String(n).padStart(2, '0')

/* EL TIEMPO ENTRE DOS FECHAS, como se resta a mano: días, meses de 30 y años. */
export function tiempoEntre(desde, hasta) {
  if (!desde || !hasta || hasta < desde) return { a: 0, m: 0, d: 0, total: 0 }
  let [a1, m1, d1] = desde.split('-').map(Number)
  let [a2, m2, d2] = hasta.split('-').map(Number)
  d1 = Math.min(d1, 30); d2 = Math.min(d2, 30)
  let d = d2 - d1, m = m2 - m1, a = a2 - a1
  if (d < 0) { d += 30; m -= 1 }
  if (m < 0) { m += 12; a -= 1 }
  return { a, m, d, total: a * 360 + m * 30 + d }
}
/* EL TIEMPO TRABAJADO: del ingreso al último día de trabajo, CONTANDO ese último día (como el
   quinquenio). Israel, 09/12/2026: «sí se cuente el último día». Del 01/08/2019 al 30/11/2026 son
   7 años y 4 meses justos; del 1 al 20 de enero, 20 días. Pendiente confirmarlo con Fabiola. */
export function tiempoTrabajado(desde, hasta) {
  const t = tiempoEntre(desde, hasta ? masUnDia(hasta) : hasta)
  /* Los 90 días se cuentan, de fábrica, en el CALENDARIO (días corridos, con el primero y el último),
     no con meses de 30; desde el 14/12/2026 la empresa lo elige (`dias90`, ver `diasParaFiniquito`): del 12/11/2026 al 10/02/2027 son 91 días y sí corresponde finiquito. */
  const corridos = desde && hasta && hasta >= desde ? Math.round((Date.parse(hasta + 'T00:00:00Z') - Date.parse(desde + 'T00:00:00Z')) / 86400000) + 1 : 0
  return { ...t, corridos }
}
export const tiempoTxt = t => [t.a && `${t.a} ${t.a === 1 ? 'año' : 'años'}`, t.m && `${t.m} ${t.m === 1 ? 'mes' : 'meses'}`, `${t.d} ${t.d === 1 ? 'día' : 'días'}`].filter(Boolean).join(', ')

const masDiasR = (f, n) => { const x = new Date(f + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
const masUnDia = f => { const x = new Date(f + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10) }
const mesMenos = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) - n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }

/* Los 3 meses del promedio: los completos antes del mes de retiro. */
export const mesesDelPromedio = fechaRetiro => [3, 2, 1].map(n => mesMenos(fechaRetiro.slice(0, 7), n))

/* EL RC-IVA DE UN NETO, sin formularios (como `rcIvaSinFacturas`). */
const rcDe = (neto, smn, alicuota = 13) => r2(Math.max(0, Math.max(0, neto - 2 * smn) * alicuota / 100 - smn * alicuota / 100))

/* EL FINIQUITO. `ent` trae: persona (con su ficha), retiro, promedioMeses [{per, monto, de}],
   quinquenios cobrados, diasVacacion (del kárdex o escritos), cfg, smn, netoMes (total ganado −
   aportes del mes de retiro, para el RC-IVA tributario). Devuelve cada renglón con su cuenta. */
export function calcularFiniquito(ent) {
  const { persona, retiro, promedioMeses = [], quinquenios = [], diasVacacion = 0, cfg = CONFIG_RETIROS_INICIAL, smn = 3300, netoMes = 0 } = ent
  const ingreso = persona?.ficha?.['3.25'] || null
  const fr = retiro.fechaRetiro
  const motivo = Number(retiro.motivo)
  const avisos = []
  const t = tiempoTrabajado(ingreso, fr)
  const corresponde = diasParaFiniquito(t, cfg) >= 90
  // Los meses antes del ingreso no cuentan: con menos de 3, el promedio es de los que trabajó.
  const meses = promedioMeses.filter(x => !ingreso || x.per >= ingreso.slice(0, 7)).map(x => ({ ...x, monto: r2(Number(x.monto) || 0) }))
  const faltanMeses = meses.filter(x => !(x.monto > 0)).map(x => x.per)
  const promedio = meses.length ? r2(meses.reduce((a, x) => a + x.monto, 0) / meses.length) : 0
  const base = cfg.anio === 365 ? 365 : 360
  const lineas = []
  const ajustes = retiro.ajustes || {}

  // INDEMNIZACIÓN: se apaga con los motivos del art. 16; en contrato y obra, casilla.
  const cobrados = (quinquenios || []).filter(q => q.personaId === persona.id && q.estado === 'pagado' && q.hasta && q.hasta < fr).sort((a, b) => a.hasta.localeCompare(b.hasta))
  const ultimo = cobrados[cobrados.length - 1] || null
  const metodo = retiro.metodo || cfg.metodo
  let periodo = t
  let restar = 0
  if (ultimo && metodo === 'A') periodo = tiempoTrabajado(masUnDia(ultimo.hasta), fr)
  if (ultimo && metodo === 'B') restar = r2(cobrados.reduce((a, q) => a + Number(q.monto || 0), 0))
  // En vencimiento de contrato y conclusión de obra «debería», pero hay empresas que no (P1): casilla, de fábrica sí.
  const pagaIndem = ajustes.indemnizacion ?? (corresponde && !ART16.includes(motivo))
  if (pagaIndem) {
    const bruto = r2(promedio * periodo.a + promedio / 12 * periodo.m + promedio / base * periodo.d)
    const indem = r2(Math.max(0, bruto - restar))
    lineas.push({ k: 'indem', t: 'Indemnización', monto: indem, bruto, restar,
      formula: `${tiempoTxt(periodo)}${ultimo && metodo === 'A' ? ` (desde el quinquenio que cerró el ${fechaTxt(ultimo.hasta)})` : ''}: ${[periodo.a && `${bs(promedio)} × ${periodo.a}`, periodo.m && `${bs(promedio)} ÷ 12 × ${periodo.m}`, periodo.d && `${bs(promedio)} ÷ ${base} × ${periodo.d}`].filter(Boolean).join(' + ') || '0'} = ${bs(bruto)}${restar ? ` − ${bs(restar)} de quinquenios cobrados` : ''}` })
  } else {
    lineas.push({ k: 'indem', t: 'Indemnización', monto: 0, formula: !corresponde ? 'Menos de 90 días: no corresponde' : ART16.includes(motivo) ? `Motivo ${motivo} (art. 16): no corresponde` : 'La empresa marcó que no se paga' })
  }
  // DESAHUCIO: de fábrica, solo en el retiro forzoso. RR.HH. decide con la casilla «Se paga» en
  // cualquier motivo salvo los del art. 16 (Israel, 11/12/2026: «el usuario o RR.HH. debe saber qué
  // pagar»); p. ej., no pagarlo si avisó el despido con 3 meses (preaviso, a confirmar con Fabiola).
  const pagaDesahucio = ajustes.desahucio ?? (corresponde && esForzoso(motivo))
  lineas.push({ k: 'desahucio', t: 'Desahucio', monto: pagaDesahucio ? r2(3 * promedio) : 0,
    formula: pagaDesahucio ? `3 × ${bs(promedio)}${!esForzoso(motivo) ? ' (RR.HH. marcó que se paga)' : ''}` : esForzoso(motivo) && !corresponde ? 'Menos de 90 días: no corresponde' : ajustes.desahucio === false && esForzoso(motivo) ? 'RR.HH. marcó que no se paga (por ejemplo, avisó el despido con 3 meses de anticipación)' : 'De fábrica, solo en el retiro forzoso' })
  // AGUINALDO del año: del 1 de enero (o el ingreso, si es de este año) al retiro.
  const desdeAg = ingreso && ingreso > `${fr.slice(0, 4)}-01-01` ? ingreso : `${fr.slice(0, 4)}-01-01`
  const tAg = tiempoTrabajado(desdeAg, fr)
  // Solo en diciembre puede haberse pagado ya (en la planilla de aguinaldo): la empresa lo marca como «ya se pagó» (24/11).
  const agYaPagado = ajustes.aguinaldo === false
  const pagaAg = ajustes.aguinaldo ?? corresponde
  const ag = pagaAg ? r2(promedio * (tAg.m / 12 + tAg.d / base) + promedio * tAg.a) : 0
  lineas.push({ k: 'aguinaldo', t: 'Aguinaldo de Navidad', monto: ag, tiempo: tAg, formula: pagaAg ? `Del ${fechaTxt(desdeAg)} al ${fechaTxt(fr)} = ${tiempoTxt(tAg)} → ${bs(promedio)} × (${tAg.m}/12 + ${tAg.d}/${base})` : agYaPagado ? 'Ya se pagó en la planilla de aguinaldo: no va en el finiquito' : 'Menos de 90 días: no corresponde' })
  if (fr.slice(5, 7) === '12' && corresponde && !agYaPagado) avisos.push('Se retira en diciembre: si el aguinaldo ya se pagó en su planilla, marque «Ya se pagó» para no pagarlo dos veces')
  // VACACIÓN: los días del saldo × promedio ÷ 30.
  const dExactos = Math.round((Number(ajustes.diasVacacion ?? diasVacacion) || 0) * 100000) / 100000
  const exactos = (cfg.redondeoVac ?? CONFIG_RETIROS_INICIAL.redondeoVac) === 'ex'
  const dVac = exactos ? dExactos : r2(dExactos)
  const vac = r2(promedio / 30 * dVac)
  const diasVacTxt = dVac.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: exactos ? 5 : 2 })
  lineas.push({ k: 'vacacion', t: 'Vacación', monto: vac, dias: dVac, diasTxt: diasVacTxt, formula: dVac ? `${diasVacTxt} días × ${bs(promedio)} ÷ 30` : t.total < 360 ? 'No cumplió el año: no le corresponde vacación' : 'Sin días pendientes' })
  // OTROS INGRESOS PACTADOS.
  const otros = (retiro.otrosIngresos || []).filter(x => Number(x.monto) > 0).map(x => ({ k: 'otro', t: x.concepto || 'Otro ingreso', monto: r2(Number(x.monto)), formula: 'Pactado con la persona' }))
  lineas.push(...otros)
  const ingresos = r2(lineas.reduce((a, x) => a + x.monto, 0))
  // RC-IVA DE LA VACACIÓN (y de los otros ingresos), según la opción de la empresa (D1).
  const sujetoRc = r2(vac + otros.reduce((a, x) => a + x.monto, 0))
  const opRc = retiro.rcVacacion || cfg.rcVacacion
  let rc = 0
  let rcFormula
  if (!sujetoRc) rcFormula = 'Sin vacación ni otros ingresos'
  else if (opRc === 'finiquito13') { rc = r2(sujetoRc * 0.13); rcFormula = `${bs(sujetoRc)} × 13 %` }
  else if (opRc === 'ninguna') rcFormula = 'La empresa no lo descuenta'
  else {
    const con = rcDe(netoMes + sujetoRc, smn)
    const sin = rcDe(netoMes, smn)
    const inc = r2(con - sin)
    rcFormula = `Sueldo neto del mes ${bs(netoMes)} + ${bs(sujetoRc)}: impuesto ${bs(con)} − ${bs(sin)} sin la vacación = ${bs(inc)}`
    if (opRc === 'tributariaSueldo') { rcFormula += ' · se descuenta en la planilla del mes, no aquí'; } else rc = inc
  }
  const descuentos = []
  descuentos.push({ k: 'rc', t: 'RC-IVA de la vacación', monto: rc, formula: rcFormula })
  for (const x of retiro.deducciones || []) if (Number(x.monto) > 0) descuentos.push({ k: 'ded', t: x.concepto || 'Deducción', monto: r2(Number(x.monto)), formula: 'Escrita por la empresa' })
  /* PRÉSTAMOS (decisión 3, 08/12): se descuentan SOLO si la persona firmó una autorización que lo
     diga; sin ella, aviso y queda «Por resolver» en Descuentos (D6). */
  for (const x of retiro.prestamosFiniquito || []) if (Number(x.saldo) > 0) descuentos.push({ k: 'prestamo', t: `Saldo del préstamo${x.concepto ? ` · ${x.concepto}` : ''}`, monto: r2(Number(x.saldo)), formula: 'Con la autorización firmada por la persona para descontarlo del finiquito' })
  const totalDesc = r2(descuentos.reduce((a, x) => a + x.monto, 0))
  if (faltanMeses.length) {
    // «agosto, septiembre y octubre de 2026» (o «… de 2025 y enero de 2026» si cruza el año).
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
    const txt = faltanMeses.map((p, i) => MES[Number(p.slice(5, 7)) - 1] + (faltanMeses[i + 1]?.slice(0, 4) === p.slice(0, 4) ? '' : ` de ${p.slice(0, 4)}`))
    const lista = txt.length > 1 ? `${txt.slice(0, -1).join(', ')} y ${txt[txt.length - 1]}` : txt[0]
    avisos.push(`Faltan los sueldos de ${lista} para el promedio: escríbalos (la planilla de esos meses no está aprobada en Souly)`)
  }
  if (!corresponde) avisos.push(`Trabajó ${diasParaFiniquitoTxt(t, cfg)}: con menos de 90 no corresponde finiquito. Se puede generar igual, si la empresa lo decide`)
  return { tiempo: t, corresponde, promedio, meses, periodoIndem: periodo, metodo, ultimoQuinquenio: ultimo, cobrados, lineas, ingresos, descuentos, totalDesc, aPagar: r2(ingresos - totalDesc), avisos, opRc, base }
}

/* EN LA PLANILLA DEL MES: hasta qué día cobra y si sale de las siguientes. */
export function retiroDe(retiros = [], personaId) {
  return (retiros || []).filter(r => r.personaId === personaId && r.estado !== 'anulado' && r.fechaRetiro).sort((a, b) => b.fechaRetiro.localeCompare(a.fechaRetiro))[0] || null
}

/* EL RETIRO DE RETIROS, COMO SI YA ESTUVIERA EN LA FICHA (25/11/2026). Aguinaldo, prima y
   retroactivo reconocen a quien se fue por la ficha («desvinculado» y su fecha de retiro). Pero la
   ficha está en producción y Remuneración no la toca: la baja llega con los desarrolladores. Sin
   esto, quien tiene un retiro registrado y la ficha todavía «activa» entraba al aguinaldo (y lo
   cobraba también en el finiquito), se quedaba sin prima o frenaba el retroactivo. Solo se usa
   para calcular; no se escribe en la ficha. Cuando la ficha reciba la baja, sobra. */
export function conRetiros(colaboradores = [], retiros = []) {
  if (!(retiros || []).length) return colaboradores
  return (colaboradores || []).map(c => {
    if (c.status === 'desvinculado') return c
    const r = retiroDe(retiros, c.id)
    return r ? { ...c, status: 'desvinculado', fechaRetiro: r.fechaRetiro } : c
  })
}

export const fechaTxt = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '')
const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

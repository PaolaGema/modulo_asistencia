/* SUBSIDIOS: BAJAS MÉDICAS Y SUBSIDIOS DE MATERNIDAD (16/11/2026).

   Sale del HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026). Israel: «construyamos
   sabiendo que debe ser revisado cada proceso de subsidio y cálculo, cada caso con Fabiola». Se
   construyó con lo recomendado en D1 a D8:

     D1  UN MENÚ «SUBSIDIOS» CON PESTAÑAS: Bajas médicas, Subsidios de maternidad, Planilla de
         incapacidad y Saldo con la Caja; la configuración, en su sección.
     D2  LA BAJA LA REGISTRA EL ÁREA DE PLANILLAS; el certificado es opcional, con aviso («sin el
         certificado, la Caja no devuelve nada»).
     D3  EN LA PLANILLA DE SUELDOS, solo una marca en la fila y un aviso si se bajan los días
         pagados: el sueldo va completo.
     D4  TRES ESTADOS por baja: por presentar → presentada → devuelta (con lo que reconoció la Caja).
     D5  EL SALDO CON LA CAJA SE MUESTRA; descontarlo del aporte espera a Fabiola.
     D6  LOS MONTOS DE LOS SUBSIDIOS DE MATERNIDAD, EN SALARIOS MÍNIMOS (1 de fábrica).
     D7  PRENATAL Y LACTANCIA: la lista del mes con «Entregado» por persona.
     D8  LOS AVISOS, en «Por resolver» y el número del menú, 7 días antes.

   LO QUE DIJO FABIOLA (libro, RN-26 y V23; sesiones 04, 05, 06 y 11):
     · La empresa paga el sueldo completo durante la baja; la Gestora y la Caja se declaran normal.
     · La Caja devuelve el 75 % del haber básico en enfermedad común y el 90 % en maternidad.
     · Los tres primeros días no los cubre la Caja: desde el cuarto.
     · Lo devuelto queda como saldo a favor de la empresa, contra sus aportes futuros.
     · Subsidios de maternidad: prenatal del 5.º al 9.º mes en especie, natalidad un pago fuera de
       planilla, lactancia mes a mes hasta el año en especie; la planilla la arma el SEDES.

   TODO ESTO SE REVISA CON FABIOLA, CASO POR CASO. Supuestos de Souly hasta que ella diga: el % del
   accidente de trabajo (sin valor de fábrica), los tres días también en maternidad y accidente,
   el % sobre el haber básico ÷ 30 por día calendario, una planilla de incapacidad por mes (la baja
   que cruza dos meses se reparte), la natalidad de 1 salario mínimo (ella dijo Bs 2.000) y el
   sepelio (nunca hablado). */
import { r2 } from './columnasPlanilla'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'

export const LLAVE_BAJAS = 'remuneracion_bajas_medicas'
export const LLAVE_MATERNIDAD = 'remuneracion_subsidios_maternidad'
export const LLAVE_SEPELIOS = 'remuneracion_subsidios_sepelio'
export const LLAVE_CONFIG_SUBSIDIOS = 'remuneracion_subsidios_config'

/* ── LA CONFIGURACIÓN ───────────────────────────────────────────────────────────────────────── */
export const TIPOS_BAJA = {
  comun: { t: 'Enfermedad común', corto: 'Enf. común' },
  maternidad: { t: 'Maternidad', corto: 'Maternidad' },
  accidente: { t: 'Accidente de trabajo', corto: 'Accidente' },
}
export const SUBSIDIOS_MAT = {
  prenatal: { t: 'Prenatal', d: 'Del 5.º al 9.º mes de embarazo, cada mes, en especie' },
  natalidad: { t: 'Natalidad', d: 'Un pago al nacer, fuera de planilla' },
  lactancia: { t: 'Lactancia', d: 'Desde el nacimiento hasta el año, cada mes, en especie' },
  sepelio: { t: 'Sepelio', d: 'Un pago por fallecimiento' },
}
export const CONFIG_SUBSIDIOS_INICIAL = {
  tipos: { comun: { pct: 75, carencia: true }, maternidad: { pct: 90, carencia: true }, accidente: { pct: null, carencia: true } },
  diasCarencia: 3,
  montos: { prenatal: 1, natalidad: 1, lactancia: 1, sepelio: 1 }, // en salarios mínimos (D6 del 16/11; ya no se usa)
  // 23/11/2026, Fabiola (21/11): «en 2000 bolivianos es la planilla». Montos fijos en Bs, no en mínimos.
  montosBs: { prenatal: 2000, natalidad: 2000, lactancia: 2000, sepelio: 2000 },
  avisoDias: 7,
  historial: [],
}
export function normalizarConfigSubsidios(c) {
  const b = CONFIG_SUBSIDIOS_INICIAL
  const tipos = Object.fromEntries(Object.keys(b.tipos).map(k => [k, { ...b.tipos[k], ...(c?.tipos?.[k] || {}) }]))
  return { ...b, ...(c || {}), tipos, montos: { ...b.montos, ...(c?.montos || {}) }, montosBs: { ...b.montosBs, ...(c?.montosBs || {}) }, historial: c?.historial || [] }
}

/* ── FECHAS ─────────────────────────────────────────────────────────────────────────────────── */
const ISO = /^\d{4}-\d{2}-\d{2}$/
const dos = n => String(n).padStart(2, '0')
const aFecha = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d)) }
const aIso = f => `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`
export const sumarDias = (iso, n) => { const f = aFecha(iso); f.setUTCDate(f.getUTCDate() + n); return aIso(f) }
export const diasEntre = (desde, hasta) => (ISO.test(desde || '') && ISO.test(hasta || '') && hasta >= desde ? Math.round((aFecha(hasta) - aFecha(desde)) / 86400000) + 1 : 0)
export const sumarMesesIso = (iso, n) => { const [a, m, d] = iso.split('-').map(Number); const t = a * 12 + (m - 1) + n; const ultimo = new Date(Date.UTC(Math.floor(t / 12), t % 12 + 1, 0)).getUTCDate(); return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}-${dos(Math.min(d, ultimo))}` }
const sumarMesPer = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }
export const mesesEntre = (desde, hasta) => { const out = []; for (let p = desde.slice(0, 7); p <= hasta.slice(0, 7) && out.length < 36; p = sumarMesPer(p, 1)) out.push(p); return out }
export const fechaTxt = iso => (ISO.test(iso || '') ? iso.split('-').reverse().join('/') : '')
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const nombreMesCorto = per => `${MESES[Number(per.slice(5, 7)) - 1]} de ${per.slice(0, 4)}`
const numeroFicha = txt => { if (txt === undefined || txt === null || txt === '') return null; if (typeof txt === 'number') return txt; const [e, d] = String(txt).split(','); const n = Number(e.replace(/\D/g, '') + (d ? '.' + d.replace(/\D/g, '') : '')); return Number.isFinite(n) && n > 0 ? n : null }
export const haberDeFicha = persona => numeroFicha(persona?.ficha?.['3.65'])

/* ── LA BAJA: CUÁNTO DEVUELVE LA CAJA ───────────────────────────────────────────────────────────

   Lo que devuelve = haber básico ÷ 30 × días cubiertos × porcentaje del tipo. Días cubiertos = los
   días de la baja (calendario) menos los primeros, que no cubre la Caja. Se reparte por mes: cada
   planilla de incapacidad lleva los días que caen en su mes, y los primeros días son los del inicio
   de la baja. Cada mes se redondea; el total es la suma. */
export function calcularBaja(baja, persona, config) {
  const cfg = normalizarConfigSubsidios(config)
  const tipo = cfg.tipos[baja?.tipo] || cfg.tipos.comun
  const dias = diasEntre(baja?.desde, baja?.hasta)
  const carencia = tipo.carencia ? Math.min(dias, Number(cfg.diasCarencia) || 0) : 0
  const cubiertos = dias - carencia
  const haber = haberDeFicha(persona)
  const pct = tipo.pct === null || tipo.pct === undefined || tipo.pct === '' ? null : Number(tipo.pct)
  const falta = !dias ? 'fechas' : !haber ? 'haber' : pct === null ? 'pct' : null
  const porDia = haber ? haber / 30 : 0
  const porMes = []
  if (dias) {
    let i = 0
    for (const per of mesesEntre(baja.desde, baja.hasta)) {
      const ini = per === baja.desde.slice(0, 7) ? baja.desde : `${per}-01`
      const finMes = aIso(new Date(Date.UTC(Number(per.slice(0, 4)), Number(per.slice(5, 7)), 0)))
      const fin = baja.hasta < finMes ? baja.hasta : finMes
      const d = diasEntre(ini, fin)
      const sinCubrir = Math.max(0, Math.min(d, carencia - i))
      i += d
      const c = d - sinCubrir
      porMes.push({ per, desde: ini, hasta: fin, dias: d, cubiertos: c, monto: falta ? 0 : r2(porDia * c * pct / 100) })
    }
  }
  const monto = falta ? 0 : r2(porMes.reduce((s, m) => s + m.monto, 0))
  const empresaPaga = haber ? r2(porDia * dias) : 0
  return { dias, carencia, cubiertos, desdeCubre: dias > carencia ? sumarDias(baja.desde, carencia) : null, haber, porDia, pct, falta, porMes, monto, empresaPaga, empresaPone: falta ? null : r2(empresaPaga - monto) }
}
export const textoFalta = f => ({ fechas: 'Faltan las fechas', haber: 'Falta el haber básico en su ficha', pct: 'Falta el porcentaje de este tipo de baja (Configuración)' }[f] || '')

/* EL ESTADO QUE SE MUESTRA (D4): los tres guardados, más «En curso» mientras la baja no terminó. */
export function estadoBaja(baja, hoy, calc = null) {
  if (baja.anulada) return { k: 'anulada', t: 'Anulada', tono: 'gris' }
  if (baja.estado === 'devuelta') return { k: 'devuelta', t: 'Devuelta', tono: 'verde' }
  if (baja.estado === 'presentada') return { k: 'presentada', t: 'Presentada', tono: 'azul' }
  if (baja.hasta >= hoy) return { k: 'curso', t: 'En curso', tono: 'azul' }
  // No pasó de los primeros días: la Caja no cubre nada y no hay que presentarla.
  if (calc && !calc.falta && calc.cubiertos === 0) return { k: 'nada', t: 'Nada que devolver', tono: 'gris' }
  return { k: 'porPresentar', t: 'Por presentar', tono: 'ambar' }
}

/* DOS BAJAS DE LA MISMA PERSONA NO SE CRUZAN. */
export function seCruza(baja, bajas) {
  return (bajas || []).find(b => b.id !== baja.id && !b.anulada && b.personaId === baja.personaId && b.desde <= baja.hasta && baja.desde <= b.hasta) || null
}

/* LAS BAJAS QUE TOCAN UN MES: para la marca en la planilla de sueldos (D3) y para la planilla de
   incapacidad. */
export function bajasDelMes(bajas, per) {
  const ini = `${per}-01`
  const fin = aIso(new Date(Date.UTC(Number(per.slice(0, 4)), Number(per.slice(5, 7)), 0)))
  return (bajas || []).filter(b => !b.anulada && ISO.test(b.desde || '') && ISO.test(b.hasta || '') && b.desde <= fin && b.hasta >= ini)
}
export function marcaDeBaja(bajas, personaId, per) {
  const b = bajasDelMes(bajas, per).filter(x => x.personaId === personaId)
  if (!b.length) return null
  const corto = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7)
  return { texto: b.map(x => `De baja del ${corto(x.desde)} al ${corto(x.hasta)}`).join(' · '), bajas: b, dias: b.reduce((s, x) => s + (calcularBaja(x, null, {}).porMes.find(m => m.per === per)?.dias || 0), 0) }
}

/* ── LA PLANILLA DE INCAPACIDAD DEL MES ─────────────────────────────────────────────────────── */
export function planillaIncapacidad(bajas, per, colaboradores, config) {
  const persona = id => (colaboradores || []).find(c => c.id === id) || null
  return bajasDelMes(bajas, per).map(b => {
    const p = persona(b.personaId)
    const calc = calcularBaja(b, p, config)
    const mes = calc.porMes.find(m => m.per === per) || { dias: 0, cubiertos: 0, monto: 0 }
    return { baja: b, persona: p, calc, mes }
  }).sort((a, b) => String(a.persona?.name || '').localeCompare(String(b.persona?.name || '')))
}
export const TITULOS_INCAPACIDAD = ['Nro', 'Carnet', 'Nombre', 'Tipo de baja', 'Desde', 'Hasta', 'Días de baja en el mes', 'Días que cubre la Caja', 'Haber básico', 'Porcentaje', 'Devuelve la Caja', 'Certificado', 'Estado']
const num = n => (n === null || n === undefined ? '' : String(Number(r2(Number(n) || 0).toFixed(2))))
export function filasIncapacidad(filas, hoy) {
  return filas.map((x, i) => [
    String(i + 1), String(x.persona?.ficha?.['1.11'] || ''), x.persona?.name || '', TIPOS_BAJA[x.baja.tipo]?.t || '', fechaTxt(x.mes.desde || x.baja.desde), fechaTxt(x.mes.hasta || x.baja.hasta),
    String(x.mes.dias), String(x.mes.cubiertos), num(x.calc.haber), x.calc.pct === null ? '' : String(x.calc.pct), x.calc.falta ? '' : num(x.mes.monto),
    x.baja.certificado ? 'Sí' : 'No', estadoBaja(x.baja, hoy, x.calc).t,
  ])
}
const NUM_INC = new Set([0, 6, 7, 8, 9, 10])
export function descargarIncapacidad(formato, nombre, filas, { subtitulo = '', hoy } = {}) {
  const datos = filasIncapacidad(filas, hoy)
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Planilla de incapacidad temporal', subtitulo, titulos: TITULOS_INCAPACIDAD, filas: datos, numericas: NUM_INC })
  if (formato === 'csv') return descargarCSV(`${nombre}.csv`, TITULOS_INCAPACIDAD, datos)
  return descargarXLSX(`${nombre}.xlsx`, TITULOS_INCAPACIDAD, datos, { hoja: 'Incapacidad', numericas: NUM_INC })
}

/* ── EL SALDO CON LA CAJA (D5): solo se muestra ─────────────────────────────────────────────── */
export function saldoConLaCaja(bajas, colaboradores, config, hoy) {
  const persona = id => (colaboradores || []).find(c => c.id === id) || null
  const vivas = (bajas || []).filter(b => !b.anulada)
  const conCalc = vivas.map(b => ({ baja: b, persona: persona(b.personaId), calc: calcularBaja(b, persona(b.personaId), config) })).map(x => ({ ...x, estado: estadoBaja(x.baja, hoy, x.calc) }))
  const suma = f => r2(conCalc.filter(f).reduce((s, x) => s + (x.baja.estado === 'devuelta' ? Number(x.baja.devuelta?.monto) || 0 : x.calc.monto), 0))
  return {
    filas: conCalc,
    reconocido: suma(x => x.baja.estado === 'devuelta'),
    esperando: suma(x => x.baja.estado === 'presentada'),
    porPresentar: suma(x => x.baja.estado !== 'devuelta' && x.baja.estado !== 'presentada'),
    diferencia: r2(conCalc.filter(x => x.baja.estado === 'devuelta').reduce((s, x) => s + (Number(x.baja.devuelta?.monto) || 0) - x.calc.monto, 0)),
  }
}

/* ── LOS SUBSIDIOS DE MATERNIDAD ─────────────────────────────────────────────────────────────

   Un registro por embarazo, que pasa de una etapa a la otra: prenatal (desde el 5.º mes hasta el
   nacimiento) → natalidad (un pago) → lactancia (doce meses desde el nacimiento). Souly no
   calcula: registra, dice cada mes a quién le toca, avisa y lista. El sepelio va aparte. */
/* EL MONTO DE CADA SUBSIDIO, EN BS FIJOS (23/11/2026, Fabiola: Bs 2.000). Ya no depende del mínimo. */
export const montoSubsidio = (k, config) => r2(Number(normalizarConfigSubsidios(config).montosBs[k]) || 0)
export const finLactancia = nacimiento => (ISO.test(nacimiento || '') ? sumarDias(sumarMesesIso(nacimiento, 12), -1) : null)

export function etapaMaternidad(reg, hoy) {
  if (reg.cerrado) return { k: 'cerrado', t: 'Cerrado' }
  if (!reg.nacimiento || reg.nacimiento > hoy) return { k: 'prenatal', t: 'Prenatal' }
  if (hoy <= finLactancia(reg.nacimiento)) return { k: 'lactancia', t: 'Lactancia' }
  return { k: 'terminado', t: 'Terminó' }
}
/* EL PRENATAL (23/11/2026, Fabiola 21/11): desde el control con que se registra (5.º a 9.º mes),
   uno por mes hasta el mes antes del parto (supuesto: el mes del parto no lleva prenatal; a validar).
   Como mucho, los meses que le quedan hasta el 9.º. */
export function mesesPrenatal(reg) {
  const desde = ISO.test(reg.fechaControl || '') ? reg.fechaControl : reg.inicio5
  if (!ISO.test(desde || '')) return []
  const ref = reg.nacimiento || (ISO.test(reg.fpp || '') ? reg.fpp : null)
  if (!ref) return []
  const hasta = sumarMesPer(ref.slice(0, 7), -1) + '-01'
  if (hasta.slice(0, 7) < desde.slice(0, 7)) return []
  const max = 10 - (Number(reg.controlDesde) || 5)
  return mesesEntre(desde, hasta).slice(0, Math.max(1, max))
}
export const hijosDe = reg => Math.max(1, Number(reg.hijos) || 1)
export const beneficiariaTxt = reg => (typeof reg.beneficiaria === 'string' ? reg.beneficiaria : reg.beneficiaria?.nombre || '')

/* LA INAMOVILIDAD (D10 de Israel: desde que RRHH registra el embarazo; solo alerta). Hasta que el
   bebé cumple un año. Se pierde con la pérdida del embarazo o si fallece el bebé (Fabiola, 21/11). */
export function inamovilidadDe(reg, hoy) {
  if (reg.cerrado?.perdida) return { activa: false, texto: 'Sin inamovilidad: se perdió el embarazo o falleció el bebé' }
  if (reg.nacimiento) { const hasta = sumarDias(sumarMesesIso(reg.nacimiento, 12), -1); return { activa: hoy <= hasta, hasta, texto: hoy <= hasta ? `Inamovilidad hasta el ${fechaTxt(hasta)} (un año del bebé)` : 'La inamovilidad terminó' } }
  if (reg.cerrado) return { activa: false, texto: 'Registro cerrado' }
  return { activa: true, hasta: null, texto: 'Inamovilidad desde el registro, hasta que el bebé cumpla un año' }
}
/* Doce entregas, desde el mes del nacimiento (supuesto de Souly: a validar con Fabiola). */
export const mesesLactancia = reg => (reg.nacimiento ? Array.from({ length: 12 }, (_, i) => sumarMesPer(reg.nacimiento.slice(0, 7), i)) : [])
/* LO QUE LE TOCA EN UN MES (D7): prenatal o lactancia, y si ya se entregó. */
/* LO QUE LE TOCA EN UN MES (D7), con lo que dijo Fabiola el 21/11:
     · El prenatal pide el control del mes: sin control, ese mes no corresponde; un mes pasado sin
       entregar se pierde (no hay atrasados).
     · Si la persona se retira, como mucho 2 entregas después del retiro (supuesto: mes a mes).
     · Mellizos: todo por cada hijo. */
export function leTocaEnElMes(reg, per, ctx = {}) {
  if (reg.cerrado && !(reg.entregas || {})[per]) return null
  const k = mesesPrenatal(reg).includes(per) ? 'prenatal' : mesesLactancia(reg).includes(per) ? 'lactancia' : null
  if (!k) return null
  const entregado = reg.entregas?.[per] || null
  const retiro = ctx.retiro || null
  const tras = retiro ? [1, 2].map(n => sumarMesPer(retiro.slice(0, 7), n)) : []
  const noCorresponde = retiro && per > retiro.slice(0, 7) && !tras.includes(per) ? 'Se retiró: ya pasaron las 2 entregas que corresponden después del retiro' : null
  const perdido = !entregado && ctx.hoyPer && per < ctx.hoyPer ? (k === 'prenatal' ? 'Sin control ese mes: se pierde' : 'No se entregó ese mes') : null
  return { k, entregado, hijos: hijosDe(reg), noCorresponde, perdido }
}

/* ── LO QUE FALTA RESOLVER (D8) ─────────────────────────────────────────────────────────────── */
export const PANTALLAS_SUBSIDIOS = {
  bajas: '/remuneracion/subsidios/bajas',
  maternidad: '/remuneracion/subsidios/maternidad',
}
export function pendientesSubsidios({ bajas = [], maternidad = [], colaboradores = [], config, hoy }) {
  const cfg = normalizarConfigSubsidios(config)
  const persona = id => colaboradores.find(c => c.id === id) || { id, name: `Persona ${id}` }
  const items = []
  /* Las bajas médicas ya no generan pendientes (D11 de Israel, 23/11): son un registro simple. */
  void bajas
  const aviso = Number(cfg.avisoDias) || 7
  const per = hoy.slice(0, 7)
  for (const r of maternidad) {
    if (r.cerrado) continue
    const p = persona(r.personaId)
    if (!r.nacimiento && ISO.test(r.fpp || '') && sumarDias(r.fpp, -aviso) <= hoy) items.push({ id: `nac|${r.id}`, tipo: 'nacimiento', pantalla: 'maternidad', regId: r.id, titulo: p.name, texto: `· el parto era el ${fechaTxt(r.fpp)}: registre el nacimiento`, detalle: 'Con el nacimiento empieza la lactancia y se paga la natalidad' })
    if (r.nacimiento && !r.natalidad) items.push({ id: `natpago|${r.id}`, tipo: 'natalidad', pantalla: 'maternidad', regId: r.id, titulo: p.name, texto: '· falta registrar el pago de la natalidad', detalle: `Nació el ${fechaTxt(r.nacimiento)}` })
    const fin = finLactancia(r.nacimiento)
    if (fin && sumarDias(fin, -aviso) <= hoy && hoy <= fin) items.push({ id: `lac|${r.id}`, tipo: 'lactancia', pantalla: 'maternidad', regId: r.id, titulo: p.name, texto: `· la lactancia termina el ${fechaTxt(fin)}`, detalle: 'Después ya no le toca' })
    const toca = leTocaEnElMes(r, per, { hoyPer: per })
    if (toca && !toca.entregado && !toca.noCorresponde) items.push({ id: `ent|${r.id}|${per}`, tipo: 'entrega', pantalla: 'maternidad', regId: r.id, titulo: p.name, texto: `· ${SUBSIDIOS_MAT[toca.k].t.toLowerCase()} de ${nombreMesCorto(per)} sin entregar`, detalle: 'Se marca en la lista del mes' })
  }
  const porPantalla = Object.fromEntries(Object.keys(PANTALLAS_SUBSIDIOS).map(k => [k, items.filter(x => x.pantalla === k)]))
  const porPath = Object.fromEntries(Object.entries(PANTALLAS_SUBSIDIOS).map(([k, path]) => [path, porPantalla[k].length]))
  return { items, porPantalla, porPath, total: items.length }
}

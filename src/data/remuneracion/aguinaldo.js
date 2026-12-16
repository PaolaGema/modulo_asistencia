/* EL AGUINALDO DE NAVIDAD (Pagos anuales, 09/11/2026).

   Sale de la revisión con Fabiola del 31/10/2026 (sesión 11) y de las decisiones de Israel del
   09/11/2026 sobre el HTML «Aguinaldo · D2 a D7 · Para decidir» (v1 y v2):

     D1  QUIÉN ENTRA, POR UNA FECHA TOPE de ingreso por tipo de trabajador, editable: de fábrica
         administrativos hasta el 01/10 y obreros hasta el 30/11. Antes se pedía «3 meses y 1 día».
     D2  EL MES EN QUE LA PERSONA TODAVÍA NO TRABAJABA no cuenta: se promedian los meses que
         trabajó. Hasta el 14/11 era un parámetro con la opción «se divide entre 3, con 0 en ese
         mes»; Fabiola la descartó en la revisión de los 35 casos (S14, A5): «le estás bajando su
         promediado cuando su tasa no es cero, sino que no ingresó en esos periodos». Ya no es
         parámetro.
     A7  QUIEN YA TRABAJABA Y NO FIGURA en la planilla aprobada de uno de los tres meses no se
         calcula: frena el envío (S14: «Souly no debería estar calculando estas cosas, debería
         impedirte»; dejar a un trabajador activo fuera de la planilla es ilegal).
     D4  Las boletas se publican con el mismo control que las de sueldos: a mano, al aprobar o en
         una fecha.
     D6  El segundo aguinaldo («Esfuerzo por Bolivia») no está: se agrega cuando se decrete.
     D7  Se genera todo; se descarga según los filtros de Organización (D7b, combinables).

   EL CÁLCULO, paso a paso (lo mismo que muestra la pantalla al tocar una fila):
     1  ¿Aplica?           la ficha: «¿Aplica aguinaldo de Navidad?» (3.74).
     2  ¿Entró a tiempo?   la fecha de ingreso contra el tope de su tipo de trabajador (3.12).
     3  Tiempo en el año   del ingreso al 31/12, con meses de 30 días y el día de ingreso contado.
     4  Los tres meses     el total ganado de septiembre, octubre y noviembre, de las planillas
                           APROBADAS; los meses de antes de Souly, de lo que se subió en Excel.
     5  El promedio        la suma de los meses que cuentan ÷ cuántos cuentan.
     6  El aguinaldo       promedio ÷ 12 × meses trabajados (meses + días ÷ 30).
     7  Sin descuentos     la ley no deja descontar nada: el líquido es el aguinaldo.

   VALIDADO CON FABIOLA el 14/11 (S14): el tope por fecha, el mes de ingreso incompleto (cuenta tal
   cual), el bono de una sola vez (cuenta) y la base de 360 días. LA LICENCIA SIN GOCE no baja el
   total ganado: va en descuentos (A8), y eso se corrige en la planilla de sueldos, no aquí. Falta
   la columna «Meses trabajados» de la OVT con decimales. La baja médica va con el mes completo (Fabiola, 31/10),
   pero el prototipo todavía no sabe qué días fueron de baja: llega con Subsidios. */
import { r2 } from './columnasPlanilla'
import { filaOVT } from './ovt'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'
import { finDePeriodo } from './planilla'

export const LLAVE_CONFIG_AGUINALDO = 'remuneracion_aguinaldo_config'
export const LLAVE_AGUINALDOS = 'remuneracion_aguinaldos'
export const LLAVE_MESES_PREVIOS = 'remuneracion_aguinaldo_previos'
export const LLAVE_BOLETAS_AGUINALDO = 'remuneracion_boletas_aguinaldo'

/* LA CONFIGURACIÓN DEL AGUINALDO vive en su propia sección (pedido de Israel, 09/11: «lo
   podríamos tener en la sección de aguinaldo como configuración de esa sección»), no en
   Parámetros. Cada cambio queda en el historial con su fecha. */
/* `mesVacio` ya no es parámetro (S14, A5): una configuración guardada antes con «tres» se ignora. */
export const CONFIG_AGUINALDO_INICIAL = { topeAdm: '10-01', topeObr: '11-30', historial: [] }
export const normalizarConfigAguinaldo = c => { const { mesVacio, ...resto } = c || {}; void mesVacio; return { ...CONFIG_AGUINALDO_INICIAL, ...resto, historial: c?.historial || [] } }

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const nombreDeMes = per => MESES[Number(per.slice(5, 7)) - 1]
export const mesesBase = gestion => [`${gestion}-09`, `${gestion}-10`, `${gestion}-11`]
export const fechaTope = (gestion, mmdd) => `${gestion}-${mmdd}`
export const fechaTxt = iso => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10).split('-').reverse().join('/') : '')
const esObrero = f => String(f?.['3.12'] || '').toLowerCase().startsWith('obrero')

/* PASO 3 · EL TIEMPO EN EL AÑO, del ingreso al 31/12 con meses de 30 días. El día de ingreso se
   cuenta: quien entra el 30/09 tiene 1 día de septiembre y 3 meses; quien entra el 01/10, 3 meses.
   Quien entró antes del año, los 12 meses. */
export function tiempoEnElAnio(ingreso, gestion) {
  if (!ingreso || Number(ingreso.slice(0, 4)) < Number(gestion)) return { meses: 12, dias: 0, dec: 12 }
  const m = Number(ingreso.slice(5, 7)), d = Number(ingreso.slice(8, 10))
  let dias = 30 - Math.min(d, 30) + 1
  let meses = 12 - m
  if (dias === 30) { meses++; dias = 0 }
  return { meses, dias, dec: meses + dias / 30 }
}

/* ¿SE PUEDE GENERAR? Noviembre aprobada, y cada uno de los tres meses en Souly (aprobado) o, si es
   de antes de Souly, con su Excel subido. */
export function requisitos(gestion, periodos = {}, previos = {}) {
  const meses = mesesBase(gestion).map(per => {
    const info = periodos[per]
    if (info?.estado === 'aprobada' && info.congelada) return { per, estado: 'aprobada', personas: (info.congelada.filas || []).length }
    if (info) return { per, estado: 'abierta' }
    if (previos[per]?.filas) return { per, estado: 'previo', personas: Object.keys(previos[per].filas).length }
    return { per, estado: 'falta' }
  })
  const nov = meses[2]
  const bloqueo = nov.estado !== 'aprobada' ? (periodos[nov.per]?.reabierta ? `La planilla de sueldos de noviembre de ${gestion} se reabrió: el aguinaldo espera a que se apruebe de nuevo` : `Primero hay que aprobar la planilla de sueldos de noviembre de ${gestion}`)
    : meses.find(m => m.estado === 'abierta') ? `La planilla de ${nombreDeMes(meses.find(m => m.estado === 'abierta').per)} no está aprobada`
    : meses.find(m => m.estado === 'falta') ? `Falta ${nombreDeMes(meses.find(m => m.estado === 'falta').per)}: es de antes de Souly, súbalo en Excel`
    : ''
  return { meses, bloqueo, puede: !bloqueo }
}

/* LA FICHA DE HOY manda en lo que se decide hoy (si aplica, si se retiró); la de noviembre, en lo
   que se declara (lo que la planilla congeló). */
function fichaHoy(id, colaboradores) {
  return (colaboradores || []).find(c => c.id === id) || null
}

/* PASO 1 A 7 PARA TODA LA EMPRESA. La gente es la de la planilla de noviembre aprobada: quien no
   estaba en noviembre no tiene aguinaldo en esta planilla (un retiro anterior va en su finiquito). */
export function calcularAguinaldo(gestion, { periodos = {}, colaboradores = [], config, previos = {} }) {
  const cfg = normalizarConfigAguinaldo(config)
  const base = mesesBase(gestion)
  // Solo noviembre APROBADO: al reabrirla, sueldos borra lo congelado y el aguinaldo espera (P7).
  const nov = periodos[base[2]]?.estado === 'aprobada' ? periodos[base[2]].congelada : null
  if (!nov) return { gestion, filas: [], fuera: [], p: null, suma: { aguinaldo: 0, personas: 0 }, cfg }
  const p = nov.p
  const filasMes = base.map(per => (periodos[per]?.estado === 'aprobada' ? periodos[per].congelada?.filas || null : null))
  const filas = []
  const fuera = []
  for (const ref of nov.filas || []) {
    const id = ref.persona.id
    const hoy = fichaHoy(id, colaboradores)
    const fHoy = hoy?.ficha || ref.f || {}
    const f = ref.f || {}
    const tipo = esObrero(fHoy) || esObrero(f) ? 'obr' : 'adm'
    const ingreso = /^\d{4}-\d{2}-\d{2}$/.test(f['3.25'] || '') ? f['3.25'] : null
    const comun = { persona: ref.persona, f, ub: ref.ub, ovt: ref.ovt, gst: ref.gst, caja: ref.caja, ref, tipo, ingreso }
    // Paso 1 · ¿Aplica?
    if (hoy?.status === 'desvinculado') { fuera.push({ ...comun, motivo: 'Se retiró: el aguinaldo va en su finiquito' }); continue }
    if ((fHoy['3.74'] || f['3.74']) === 'no') { fuera.push({ ...comun, motivo: 'Su ficha dice que no aplica aguinaldo' }); continue }
    // Paso 2 · ¿Entró a tiempo?
    const tope = fechaTope(gestion, tipo === 'obr' ? cfg.topeObr : cfg.topeAdm)
    if (!ingreso) { fuera.push({ ...comun, motivo: 'Falta la fecha de ingreso en su ficha', falta: true }); continue }
    if (ingreso > tope) { fuera.push({ ...comun, motivo: `Entró el ${fechaTxt(ingreso)}, después del tope de los ${tipo === 'obr' ? 'obreros' : 'administrativos'} (${fechaTxt(tope)})` }); continue }
    // Paso 3 · Tiempo en el año
    const tiempo = tiempoEnElAnio(ingreso, gestion)
    // Paso 4 · Los tres meses
    const obs = []
    const noFigura = []
    let falta = false
    const meses = base.map((per, i) => {
      const fin = finDePeriodo(per)
      const noEstaba = ingreso > fin
      const incompleto = ingreso.slice(0, 7) === per && ingreso.slice(8, 10) !== '01'
      if (filasMes[i]) {
        const r = filasMes[i].find(x => x.persona.id === id)
        if (r) return { per, monto: r2(r.totalGanado || 0), origen: 'planilla', fila: r, incompleto }
        if (noEstaba) return { per, monto: 0, origen: 'vacio' }
        // A7 (S14): no se calcula. Frena el envío hasta que se corrija la planilla o la ficha.
        falta = true
        noFigura.push(per)
        obs.push(`No figura en la planilla aprobada de ${nombreDeMes(per)} aunque ya trabajaba: no se puede calcular. Reabra esa planilla y agréguelo, o corrija su fecha de ingreso si se retiró y volvió a entrar`)
        return { per, monto: 0, origen: 'noFigura', sinFila: true }
      }
      const carnet = String(f['1.11'] || '').trim()
      const previo = previos[per]?.filas?.[carnet]
      if (previo !== undefined) return { per, monto: r2(previo), origen: 'previo', incompleto }
      if (noEstaba) return { per, monto: 0, origen: 'vacio' }
      falta = true
      obs.push(`Falta su total ganado de ${nombreDeMes(per)}: no está en el Excel de los meses de antes de Souly`)
      return { per, monto: 0, origen: 'falta' }
    })
    // Paso 5 · El promedio
    meses.forEach(m => { m.cuenta = m.origen === 'planilla' || m.origen === 'previo' })
    meses.forEach(m => {
      if (m.incompleto && m.cuenta) obs.push(`${nombreDeMes(m.per)[0].toUpperCase()}${nombreDeMes(m.per).slice(1)} es su mes de ingreso, incompleto: cuenta tal cual`)
    })
    const cuentan = meses.filter(m => m.cuenta)
    const n = cuentan.length
    const suma = r2(cuentan.reduce((s, m) => s + m.monto, 0))
    const promedio = n ? suma / n : 0
    if (!n && !falta) obs.push('No tiene ningún mes con total ganado: revise su planilla de noviembre')
    // Paso 6 · El aguinaldo
    const aguinaldo = falta ? 0 : r2(promedio / 12 * tiempo.dec)
    // El promedio por componente, para la OVT: solo si los meses que cuentan salen de planillas de Souly.
    const deSouly = cuentan.length && cuentan.every(m => m.origen === 'planilla')
    const prom = k => (deSouly ? r2(cuentan.reduce((s, m) => s + (m.fila?.[k] || 0), 0) / n) : null)
    const componentes = { haber: prom('haberGanado'), bono: prom('bono'), bonoProduccion: prom('bonoProduccion'), otrosBonos: prom('otrosBonos') }
    filas.push({ ...comun, entra: true, tope, tiempo, meses, n, suma, promedio, aguinaldo, liquido: aguinaldo, obs, falta, noFigura, componentes })
  }
  const suma = { aguinaldo: r2(filas.reduce((s, r) => s + r.aguinaldo, 0)), personas: filas.length, fuera: fuera.length, faltan: filas.filter(r => r.falta).length, noFiguran: filas.filter(r => r.noFigura.length).length }
  return { gestion, p, filas, fuera, suma, cfg }
}

/* LA FOTO, COMO EN SUELDOS (06/10/2026, `mes.js`): una planilla de aguinaldo en borrador se
   calcula contra lo que tomó al generarse o al recalcular —la configuración, los meses de antes de
   Souly y, de cada persona, si sigue activa, si le aplica el aguinaldo y su tipo de trabajador—.
   Si algo de eso cambia después, la planilla avisa y «Recalcular» lo toma: los números no se mueven
   solos, menos mientras alguien la aprueba (lo que pidió Fabiola para sueldos). Los meses de
   sueldos ya están congelados. */
export function fotoAguinaldo({ cfg, previos = {}, colaboradores = [] }, gestion) {
  return {
    tomada: new Date().toISOString(),
    cfg: normalizarConfigAguinaldo(cfg),
    previos: Object.fromEntries(mesesBase(gestion).filter(m => previos[m]).map(m => [m, previos[m]])),
    colaboradores: colaboradores.map(c => ({ id: c.id, status: c.status, ficha: { '3.74': c.ficha?.['3.74'], '3.12': c.ficha?.['3.12'] } })),
  }
}

/* QUÉ CAMBIARÍA SI SE RECALCULA: una línea por persona, para el aviso y la bitácora. */
export function cambiosAguinaldo(antes, despues) {
  const bsC = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
  const a = new Map(antes.filas.map(r => [r.persona.id, r]))
  const d = new Map(despues.filas.map(r => [r.persona.id, r]))
  const lineas = []
  for (const [id, r] of d) {
    const v = a.get(id)
    if (!v) lineas.push({ id, nombre: r.persona.name, texto: 'entra al aguinaldo' })
    else if (Math.round(v.aguinaldo * 100) !== Math.round(r.aguinaldo * 100)) lineas.push({ id, nombre: r.persona.name, texto: `aguinaldo ${bsC(v.aguinaldo)} → ${bsC(r.aguinaldo)}` })
  }
  for (const [id, v] of a) if (!d.has(id)) lineas.push({ id, nombre: v.persona.name, texto: `sale del aguinaldo: ${despues.fuera.find(x => x.persona.id === id)?.motivo || 'ya no entra'}` })
  return lineas
}

/* LO QUE SE GUARDA AL APROBAR: como la planilla de sueldos, se congela liviano. */
export function congelarAguinaldo(calc, extra = {}) {
  const liviana = r => ({ ...r, ref: undefined, meses: r.meses?.map(m => ({ ...m, fila: m.fila ? { haberGanado: m.fila.haberGanado, bono: m.fila.bono, bonoProduccion: m.fila.bonoProduccion, otrosBonos: m.fila.otrosBonos } : undefined })) })
  return { gestion: calc.gestion, p: calc.p, cfg: calc.cfg, filas: calc.filas.map(liviana), fuera: calc.fuera.map(liviana), suma: calc.suma, refs: Object.fromEntries(calc.filas.map(r => [r.persona.id, r.ref])), ...extra }
}
/* Una planilla aprobada se lee de lo congelado, con su fila de noviembre de vuelta (la OVT la usa). */
export function leerCongelada(cong) {
  return { ...cong, filas: (cong.filas || []).map(r => ({ ...r, ref: cong.refs?.[r.persona.id] || null })) }
}

/* ── LA PLANILLA DEL MINISTERIO DEL AGUINALDO (OVT, «Planillas › Aguinaldo») ──────────────────

   34 columnas, en el orden de la planilla real de 2025 de Fabiola (libro, fuente F11). Las 24
   primeras son las mismas de la planilla de sueldos —se arman con la misma función, desde la fila
   de noviembre—; después, los promedios.

   Los promedios por componente pueden ir vacíos si se llena el total: la OVT los acepta así
   (Fabiola, 31/10, minuto 71:14; su planilla 2025 lleva solo el haber básico). Souly llena el haber,
   el bono de antigüedad, el bono producción y los otros bonos cuando los tres meses son de Souly; si
   alguno vino del Excel de antes de Souly, solo el total. Horas extra, dominicales y frontera,
   vacíos hasta que exista Asistencia.

   SUPUESTO A VALIDAR CON FABIOLA: «Meses trabajados» con decimales (3 meses y 1 día = 3.03); su
   planilla 2025 solo trae gente con el año completo (12). */
export const TITULOS_OVT_AGUINALDO = [
  'NRO', 'TIPO DE DOCUMENTO DE IDENTIDAD', 'NÚMERO DE DOCUMENTO DE IDENTIDAD', 'LUGAR DE EXPEDICIÓN',
  'FECHA DE NACIMIENTO', 'APELLIDO PATERNO', 'APELLIDO MATERNO', 'NOMBRES', 'PAÍS DE NACIONALIDAD',
  'SEXO', 'JUBILADO', '¿APORTA A LA AFP?', '¿PERSONA CON DISCAPACIDAD?', 'TUTOR DE PERSONA CON DISCAPACIDAD',
  'FECHA DE INGRESO', 'FECHA DE RETIRO', 'MOTIVO RETIRO', 'CAJA DE SALUD', 'AFP A LA QUE APORTA', 'NUA/CUA',
  'SUCURSAL O UBICACIÓN ADICIONAL', 'CLASIFICACIÓN LABORAL', 'CARGO', 'MODALIDAD DE CONTRATO',
  'PROMEDIO HABER BÁSICO', 'PROMEDIO BONO DE ANTIGÜEDAD', 'PROMEDIO BONO PRODUCCIÓN', 'PROMEDIO SUBSIDIO FRONTERA',
  'PROMEDIO TRABAJO EXTRAORDINARIO Y NOCTURNO', 'PROMEDIO PAGO DOMINICAL TRABAJADO', 'PROMEDIO OTROS BONOS',
  'PROMEDIO TOTAL GANADO', 'MESES TRABAJADOS', 'TOTAL GANADO DESPUÉS DE DUODÉCIMAS',
]
const num = n => (n === null || n === undefined ? '' : String(Number(r2(Number(n) || 0).toFixed(2))))

export function planillaOVTAguinaldo(filas, p) {
  const salida = filas.map((r, i) => {
    const base = r.ref ? filaOVT(r.ref, p || {}, i + 1) : { valores: Array(24).fill(''), errores: ['no se encontró su fila de noviembre'], avisos: [] }
    // El haber menor al mínimo es aviso de la planilla del mes: acá no aplica.
    const errores = base.errores.filter(e => !/no se pudo calcular/.test(e))
    if (r.falta) errores.push('falta el total ganado de algún mes de antes de Souly')
    const c = r.componentes || {}
    const valores = [
      ...base.valores.slice(0, 24),
      num(c.haber), num(c.bono), num(c.bonoProduccion), '', '', '', num(c.otrosBonos),
      num(r.promedio), String(Number(r.tiempo.dec.toFixed(2))), num(r.aguinaldo),
    ]
    return { persona: r.persona, valores, errores, avisos: [] }
  })
  return { filas: salida, conErrores: salida.filter(x => x.errores.length), conAvisos: [] }
}
const NUMERICAS_AG = new Set([0, ...Array.from({ length: 10 }, (_, i) => 24 + i)])
export function descargarOVTAguinaldo(formato, nombre, salida, { subtitulo = '' } = {}) {
  const filas = salida.filas.map(x => x.valores)
  if (formato === 'xlsx') return descargarXLSX(`${nombre}.xlsx`, TITULOS_OVT_AGUINALDO, filas, { hoja: 'Aguinaldo', numericas: NUMERICAS_AG })
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Planilla de aguinaldo · Ministerio de Trabajo', subtitulo, titulos: TITULOS_OVT_AGUINALDO, filas, numericas: NUMERICAS_AG })
  return descargarCSV(`${nombre}.csv`, TITULOS_OVT_AGUINALDO, filas)
}

/* LA PLANILLA PARA LA EMPRESA: una fila por persona con todo el cálculo, para revisar o archivar. */
export const TITULOS_PLANILLA_AGUINALDO = ['Nro', 'Carnet', 'Nombre', 'Cargo', 'Tipo', 'Ingreso', 'Septiembre', 'Octubre', 'Noviembre', 'Meses que cuentan', 'Promedio', 'Meses', 'Días', 'Aguinaldo', 'Líquido pagable']
export function filasPlanillaAguinaldo(filas) {
  return filas.map((r, i) => [
    String(i + 1), String(r.f['1.11'] || ''), r.persona.name, r.persona.cargo || '', r.tipo === 'obr' ? 'Obrero' : 'Administrativo', fechaTxt(r.ingreso),
    ...r.meses.map(m => (m.origen === 'vacio' || m.origen === 'falta' || m.origen === 'noFigura' ? '' : num(m.monto))), String(r.n), num(r.promedio), String(r.tiempo.meses), String(r.tiempo.dias), num(r.aguinaldo), num(r.liquido),
  ])
}
/* LAS MISMAS COLUMNAS, como columnas fijas de la planilla interna (D5 de la prima, 10/11/2026):
   se descargan desde «Elegir columnas», con las que la empresa sume (`columnasInternas.js`). */
const NUMERICAS_PLANILLA_AG = new Set([0, 6, 7, 8, 9, 10, 11, 12, 13, 14])
export const COLUMNAS_FIJAS_AGUINALDO = TITULOS_PLANILLA_AGUINALDO.map((l, j) => ({
  l, n: NUMERICAS_PLANILLA_AG.has(j), v: (r, i) => (j === 0 ? String(i + 1) : filasPlanillaAguinaldo([r])[0][j]),
}))
export function descargarPlanillaAguinaldo(formato, nombre, filas, { subtitulo = '' } = {}) {
  const datos = filasPlanillaAguinaldo(filas)
  const numericas = new Set([0, 6, 7, 8, 9, 10, 11, 12, 13, 14])
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Planilla de aguinaldo', subtitulo, titulos: TITULOS_PLANILLA_AGUINALDO, filas: datos, numericas })
  if (formato === 'csv') return descargarCSV(`${nombre}.csv`, TITULOS_PLANILLA_AGUINALDO, datos)
  return descargarXLSX(`${nombre}.xlsx`, TITULOS_PLANILLA_AGUINALDO, datos, { hoja: 'Aguinaldo', numericas })
}

/* ── LOS MESES DE ANTES DE SOULY ─────────────────────────────────────────────────────────────

   Una empresa que empezó con Souly en octubre no tiene septiembre: se sube en un Excel con el
   carnet y el total ganado de cada mes que falta. Se guarda por mes y por carnet:
   { '2026-09': { filas: { '1234567': 6000 }, subido, por, archivo } }. */
export function leerFilasPrevios(filas, meses, { esTituloCi, montoDeTexto, sinTildes }) {
  const titulos = (filas[0] || []).map(t => sinTildes(String(t || '')).toLowerCase().trim())
  const iCi = (filas[0] || []).findIndex(esTituloCi)
  const iMes = meses.map(per => titulos.findIndex(t => t.startsWith(nombreDeMes(per))))
  const errores = []
  if (iCi < 0) errores.push('No encontré la columna del carnet («CI» o «Carnet»).')
  meses.forEach((per, k) => { if (iMes[k] < 0) errores.push(`No encontré la columna «${nombreDeMes(per)[0].toUpperCase()}${nombreDeMes(per).slice(1)}».`) })
  if (errores.length) return { errores, porMes: {}, malas: [] }
  const porMes = Object.fromEntries(meses.map(per => [per, {}]))
  const malas = []
  filas.slice(1).forEach((fila, i) => {
    const ci = String(fila[iCi] || '').replace(/\s/g, '')
    if (!ci) return
    meses.forEach((per, k) => {
      const crudo = fila[iMes[k]]
      if (crudo === '' || crudo === undefined) return
      const v = montoDeTexto(crudo)
      if (v === null || v < 0) malas.push({ linea: i + 2, ci, motivo: `${nombreDeMes(per)}: «${crudo}» no es un monto` })
      else porMes[per][ci] = v
    })
  })
  return { errores: [], porMes, malas }
}

/* ── LA BOLETA DEL AGUINALDO ──────────────────────────────────────────────────────────────────

   La misma boleta que la de sueldos (`boletaHTML`), con lo que dijo Fabiola el 31/10: los totales
   de septiembre a noviembre, el promedio y el líquido pagable. Sin descuentos. Se lee de la
   planilla de aguinaldo APROBADA, como la de sueldos. */
const bsA = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
export const codigoBoletaAguinaldo = (gestion, fila) => `AG-${gestion}-${String(fila.f?.['3.1'] || fila.persona.id).replace(/\s/g, '')}`
export function datosBoletaAguinaldo(fila, { gestion, empresa = {}, enLetras }) {
  const f = fila.f || {}
  const ub = fila.ub?.nombres || {}
  const t = fila.tiempo
  const meses = fila.meses.map(m => `${nombreDeMes(m.per).slice(0, 3)} ${m.origen === 'vacio' ? '—' : bsA(m.monto)}`).join(' · ')
  const tiempo = `${t.meses} ${t.meses === 1 ? 'mes' : 'meses'}${t.dias ? ` y ${t.dias} ${t.dias === 1 ? 'día' : 'días'}` : ''}`
  const cuenta = String(f['3.91'] || '').replace(/\D/g, '')
  return {
    periodo: `${gestion}-12`, codigo: codigoBoletaAguinaldo(gestion, fila), mes: `aguinaldo de Navidad ${gestion}`,
    empresa: { nombre: empresa.razonSocial || empresa.nombre || 'La empresa', nit: empresa.nit || '', direccion: empresa.direccionLegal || '', logo: empresa.logo || '', corto: (empresa.nombre || 'E').slice(0, 2).toUpperCase() },
    persona: {
      id: fila.persona.id, nombre: fila.persona.name, ci: [f['1.11'], f['1.12']].filter(Boolean).join(' '), codigo: f['3.1'] || '',
      cargo: fila.persona.cargo || f['3.11'] || '', sucursal: ub.sucursal || f['3.8'] || '', ingreso: fechaTxt(f['3.25'] || ''),
      // La boleta del aguinaldo dice el tiempo en el año en vez de la antigüedad (`boletaHTML`).
      anios: null, dias: null, tiempo, nua: f['3.45'] || '',
      pago: [f['3.88'], f['3.89'], cuenta ? `****${cuenta.slice(-4)}` : ''].filter(Boolean).join(' · '),
    },
    // Una sola línea suma: el aguinaldo. Los tres meses y el promedio van como su detalle, para que
    // el total cuadre a la vista.
    ingresos: [
      { concepto: 'Aguinaldo de Navidad', detalle: `${meses} · promedio ${bsA(fila.promedio)} (÷ ${fila.n}) ÷ 12 × ${tiempo}`, monto: fila.aguinaldo },
    ],
    descuentos: [],
    totalGanado: fila.aguinaldo, totalDescuentos: 0, liquido: fila.liquido, letras: enLetras(fila.liquido),
    yaPagado: [], aPagar: null, porRecuperar: null,
  }
}

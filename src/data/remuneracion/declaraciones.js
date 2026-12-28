/* LAS DECLARACIONES DE LA GESTORA Y DE IMPUESTOS (06/10/2026).

   Salen de una planilla APROBADA, como la del Ministerio (`ovt.js`), y copian los archivos reales
   de julio de 2026 que pasó Fabiola (libro, D-03 y D-04):

     · Gestora · SIP   16 columnas `[F14 SIP]`  aportes al Sistema Integral de Pensiones
     · Gestora · ANS   11 columnas `[F14 ANS]`  el Aporte Nacional Solidario; solo quien lo paga
     · Impuestos       18 columnas `[F15]`      la planilla tributaria del RC-IVA, con su hoja
                                                «DATOS»: el período y las UFV

   EL NOMBRE SE ESCRIBE DISTINTO EN CADA UNA: la Gestora lo pide en cinco partes —con el apellido
   de casada—; Impuestos, en un solo campo, apellidos primero. La ficha guarda las partes y de
   ahí se compone cada forma (libro, «Los tres formatos del nombre»).

   LO QUE TODAVÍA NO SALE:
     · Novedades del SIP: «I», el ingreso del mes, y «R», el retiro del mes (desde el 08/12/2026),
       con su fecha; «L» y «S» (licencia, suspensión) no se registran todavía por mes.
     · Tipo de asegurado: solo D, el dependiente; los demás esperan sus tasas.
     · Cotización adicional: 0, la ficha no la tiene.
     · (Desde el 22/10/2026 la tributaria lleva la casilla 693 y los saldos a favor de la planilla:
       `formulario110.js`.)

   Cómo se SUBE cada archivo a su plataforma (si aceptan el Excel tal cual o piden otro formato,
   quizás el TXT que mencionó Fabiola) está preguntado: por eso salen en Excel, PDF y CSV, como la
   del Ministerio. */
import { paraSegip } from './ovt'
import { redondear } from './redondeo'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'
import { ufvAnteriorA, ufvDe } from './ufv'

const numero = n => String(Number(redondear(Number(n) || 0).toFixed(2)))
const digitos = v => String(v || '').replace(/\D/g, '')
const segundoNombre = f => [f['1.2'], f['1.3']].filter(Boolean).join(' ')
const esCI = f => f['1.10'] === 'Documento nacional de identidad'
const ingresoDelMes = (f, periodo) => (f['3.25'] || '').slice(0, 7) === periodo

/* La identificación que comparten el SIP y el ANS: documento, CUA y nombre en cinco partes. */
function identificacion(r) {
  const f = r.f
  const errores = []
  const avisos = []
  if (!f['1.10']) errores.push('falta el tipo de documento en su ficha')
  if (!f['1.11']) errores.push('falta el número de documento en su ficha')
  if (!f['1.4'] && !f['1.5']) errores.push('falta el apellido en su ficha')
  if (!f['1.1']) errores.push('falta el nombre en su ficha')
  const cua = digitos(f['3.45'])
  // La declaración real de julio trae una fila sin CUA: se avisa, no se bloquea.
  if (!cua) avisos.push('no tiene CUA en su ficha: la Gestora puede observar la fila')
  const valores = [
    // El carnet, solo con sus dígitos; el pasaporte tal cual, porque lleva letras.
    esCI(f) ? 'I' : 'E', esCI(f) ? digitos(f['1.11']) : String(f['1.11'] || '').toUpperCase(), f['1.13'] || '', cua,
    paraSegip(f['1.4']), paraSegip(f['1.5']), paraSegip(f['1.6']), paraSegip(f['1.1']), paraSegip(segundoNombre(f)),
  ]
  return { valores, errores, avisos }
}

const armar = filas => ({ filas, conErrores: filas.filter(x => x.errores.length), conAvisos: filas.filter(x => x.avisos.length) })

/* ── GESTORA · SIP ─────────────────────────────────────────────────────────────────────────── */
export const TITULOS_SIP = [
  'NRO', 'TIPO DE DOCUMENTO DE IDENTIDAD (I / E)', 'NÚMERO DE DOCUMENTO DE IDENTIDAD', 'COMPLEMENTO CI.', 'CUA',
  '(A) PRIMER APELLIDO', '(B) SEGUNDO APELLIDO', '(C) APELLIDO CASADA', '(D) PRIMER NOMBRE', '(E) SEGUNDO NOMBRE',
  'TIPO DE NOVEDAD (I/R/L/S)', 'FECHA NOVEDAD (AAAA-MM-DD)', 'DÍAS COTIZADOS',
  'TIPO DE ASEGURADO (MINERO-M, ESTACIONAL-E, CONSULTOR DE LÍNEA-CL)', 'TOTAL GANADO', 'COTIZACIÓN ADICIONAL',
]
const NUMERICAS_SIP = new Set([0, 12, 14, 15])

/* Entran quienes aportan a la Gestora: el jubilado que no aporta, no. */
export function planillaSIP(filas, periodo) {
  const salida = filas.filter(r => !r.sinCalculo && r.datos?.aportaGestora).map((r, i) => {
    const id = identificacion(r)
    // «R», el retiro del mes con su fecha (08/12/2026, con el finiquito). Si entró y se fue el mismo
    // mes, va la «R»: la Gestora pide una novedad por fila y la del retiro es la que cierra.
    const nov = r.retiro?.fecha ? ['R', r.retiro.fecha] : ingresoDelMes(r.f, periodo) ? ['I', r.f['3.25']] : ['', '']
    const tipo = String(r.f['3.47'] || 'D').split(' · ')[0].trim() || 'D'
    if (tipo !== 'D') id.avisos.push(`tipo de asegurado «${tipo}»: el aporte se calculó con la tasa del dependiente`)
    return { persona: r.persona, valores: [String(i + 1), ...id.valores, ...nov, String(r.dias), tipo, numero(r.totalGanado), '0'], errores: id.errores, avisos: id.avisos }
  })
  return armar(salida)
}

/* ── GESTORA · ANS ─────────────────────────────────────────────────────────────────────────── */
export const TITULOS_ANS = [
  'N°', 'TIPO DE DOC. IDENT.', 'NÚMERO DE DOC. DE IDENT.', 'COMPLEMENTO CI.', 'CUA',
  'PRIMER APELLIDO', 'SEGUNDO APELLIDO', 'APELLIDO CASADA', 'PRIMER NOMBRE', 'SEGUNDO NOMBRE',
  'TOTAL GANADO SOLIDARIO (SIN CONSIDERAR TOPE DE 60 SALARIOS MÍNIMOS NACIONALES)',
]
const NUMERICAS_ANS = new Set([0, 10])

/* Solo quienes pagan el Solidario, con su ganado real: el Solidario no tiene tope (reunión del
   05/10). Si nadie lo paga, la declaración no corresponde ese mes. */
export function planillaANS(filas) {
  const salida = filas.filter(r => !r.sinCalculo && r.solidario > 0).map((r, i) => {
    const id = identificacion(r)
    return { persona: r.persona, valores: [String(i + 1), ...id.valores, numero(r.totalGanado)], errores: id.errores, avisos: id.avisos }
  })
  return armar(salida)
}

/* ── IMPUESTOS · PLANILLA TRIBUTARIA RC-IVA ────────────────────────────────────────────────── */
export const TITULOS_TRIBUTARIA = [
  'Nro.', 'CUR Dependiente', 'Nombres y Apellidos', 'Monto Ingreso Neto', 'Dos (2) SMN Imponibles',
  'Importe Sujeto a Impuesto (Base Imponible)', 'Impuesto RC-IVA', '13% de Un (1) SMN', 'Impuesto Neto RC-IVA',
  'F-110 Casilla 693', 'Saldo a Favor del Fisco', 'Saldo a Favor del Dependiente',
  'Saldo a Favor del Dependiente Período Anterior', 'Mntto de Valor Saldo Periodo Anterior',
  'Saldo del Periodo Anterior Actualizado', 'Saldo Utilizado', 'Impuesto RC-IVA Retenido',
  'Saldo de CF-IVA a Favor del Dependiente para el Mes Siguiente',
]
const NUMERICAS_TRIB = new Set([0, ...Array.from({ length: 15 }, (_, i) => 3 + i)])

/* Una fila por persona de la planilla. Las columnas de saldos son las de la planilla real —el
   impuesto neto se cubre primero con el Formulario 110 y después con el saldo del mes anterior
   actualizado por UFV—, y salen tal cual de la fila (`rcIvaDelMes`, 22/10/2026). Una planilla
   aprobada antes no las guardó: van como se calculaban entonces, sin formulario ni saldo. */
export function planillaTributaria(filas, p, ufvs = []) {
  const salida = filas.filter(r => !r.sinCalculo).map((r, i) => {
    const f = r.f
    const rc = r.rc || { neto: r.totalGanado, sujeto: 0, impuesto: 0, credito: 0, rcIva: 0 }
    const impuestoNeto = rc.impuestoNeto ?? redondear(Math.max(0, rc.impuesto - rc.credito))
    const f110 = rc.f110 ?? 0
    const aFavorFisco = rc.aFavorFisco ?? redondear(Math.max(0, impuestoNeto - f110))
    const aFavorDependiente = rc.aFavorDependiente ?? redondear(Math.max(0, f110 - impuestoNeto))
    const anterior = rc.anterior ?? 0
    const mantenimiento = rc.mantenimiento ?? 0
    const actualizado = rc.actualizado ?? redondear(anterior + mantenimiento)
    const utilizado = rc.utilizado ?? redondear(Math.min(aFavorFisco, actualizado))
    const retenido = redondear(aFavorFisco - utilizado)
    const siguiente = rc.siguiente ?? redondear(aFavorDependiente + actualizado - utilizado)
    const nombre = paraSegip([f['1.4'], f['1.5'], f['1.6'], f['1.1'], segundoNombre(f)].filter(Boolean).join(' '))
    const errores = []
    if (!nombre) errores.push('falta el nombre en su ficha')
    // La planilla real trae filas sin CUR: se avisa, no se bloquea.
    const avisos = f['3.57'] ? [] : ['no tiene «Código dependiente RC-IVA» en su ficha']
    return {
      persona: r.persona, errores, avisos,
      valores: [String(i + 1), String(f['3.57'] || ''), nombre, numero(rc.neto), numero(2 * p.smn), numero(rc.sujeto), numero(rc.impuesto),
        numero(rc.credito), numero(impuestoNeto), numero(f110), numero(aFavorFisco), numero(aFavorDependiente), numero(anterior),
        numero(mantenimiento), numero(actualizado), numero(utilizado), numero(retenido), numero(siguiente)],
    }
  })
  // La hoja «DATOS»: el período y las dos UFV del mes, las que usó la planilla (las guarda con sus
  // parámetros). Una aprobada antes del 22/10 no las guardó: se buscan en la lista.
  const ufvActual = p.ufvFinal != null ? { valor: p.ufvFinal } : ufvDe(ufvs, p.fin)
  const ufvAnterior = p.ufvInicial != null ? { valor: p.ufvInicial } : ufvAnteriorA(ufvs, p.fin)
  const datos = { periodo: `${p.fin.slice(0, 7)}-01`, ufvAnterior: ufvAnterior?.valor ?? '', ufvActual: ufvActual?.valor ?? '' }
  const avisoUfv = ufvActual ? null : `Falta la UFV del ${p.fin.split('-').reverse().join('/')} en Parámetros › RC-IVA: la hoja «DATOS» la lleva vacía.`
  return { ...armar(salida), datos, avisoUfv }
}

/* ── LAS DESCARGAS, en los mismos tres formatos que la del Ministerio ──────────────────────── */
const DEF = {
  sip: { titulos: TITULOS_SIP, numericas: NUMERICAS_SIP, hoja: 'Registro', titulo: 'Gestora Pública · SIP' },
  ans: { titulos: TITULOS_ANS, numericas: NUMERICAS_ANS, hoja: 'Registro', titulo: 'Gestora Pública · Aporte Nacional Solidario' },
  trib: { titulos: TITULOS_TRIBUTARIA, numericas: NUMERICAS_TRIB, hoja: 'Tributaria', titulo: 'Planilla tributaria RC-IVA' },
}

export function descargarDeclaracion(cual, formato, nombre, salida, { subtitulo = '' } = {}) {
  const d = DEF[cual]
  const filas = salida.filas.map(x => x.valores)
  if (formato === 'xlsx') {
    const otras = cual === 'trib'
      ? [{ hoja: 'DATOS', titulos: ['Dato', 'Valor'], filas: [['Período', salida.datos.periodo], ['UFV anterior', salida.datos.ufvAnterior], ['UFV actual', salida.datos.ufvActual]], numericas: new Set([1]) }]
      : []
    return descargarXLSX(`${nombre}.xlsx`, d.titulos, filas, { hoja: d.hoja, numericas: d.numericas, otras })
  }
  if (formato === 'pdf') return imprimirPDF({ titulo: d.titulo, subtitulo, titulos: d.titulos, filas, numericas: d.numericas })
  return descargarCSV(`${nombre}.csv`, d.titulos, filas)
}

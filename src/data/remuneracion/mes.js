/* UN MES DE PLANILLA, CALCULADO ENTERO.

   Lo usan la lista de planillas (para los totales de cada fila) y el detalle de un mes, así que
   vive aparte y es una función pura: con los mismos datos, el mismo resultado en las dos.

   QUIÉN ENTRA SOLO: los activos que ya habían ingresado al cierre del mes, MENOS los que ocupan
   un cargo externo (tipo «outsourcing» en Organización). Esa es la regla de Organización (BR-ORG-014 y su sección 2.7): un cargo
   externo está en la estructura pero no en la nómina, y si Planillas no lo filtra, intenta
   liquidar a personal de una empresa tercerizada. Los suspendidos no entran solos pero se
   pueden agregar; los desvinculados no aparecen. */
import { parametrosDelPeriodo, calcularFila, totales, entraSola, finDePeriodo } from './planilla'
import { ubicacionDe, indiceNodos } from './ubicacion'
import { ocupantesDe } from '../organigramaData'
import { sucursalDeFicha } from './entidades'
import { bonosDeLaPersona, personasDelBono, repartoDeCarga, vigenteEn, leToca, MES_VACIO } from './bonosEmpresa'
import { normalizarDescuento, pagadoPorPlanilla, arrastresDe, puntualesDelMes, deudasDeAnticipo } from './descuentosEmpresa'
import { saldoAnteriorDe } from './formulario110'
import { ufvDe } from './ufv'
import { mesAnterior } from './periodos'
import { retiroDe, fechaTxt as fechaRet } from './retiros'
import { fechaRetiroDe } from './prima'

/* LA BAJA DE LA FICHA CON SU FECHA (25/11/2026, revisión antes del envío a TI): quien la ficha
   dice «desvinculado» trabajó hasta su fecha de retiro. Antes quedaba fuera de TODA planilla, también
   de los meses que sí trabajó (al recalcular octubre, salía alguien que se fue en enero). Ahora
   cuenta como un retiro: entra hasta su último día y desde el mes siguiente ya no, igual que un
   retiro de Remuneración › Retiros. Sin fecha en la ficha, sigue sin entrar. */
export function conBajasDeFicha(colaboradores = [], retiros = []) {
  const bajas = []
  const gente = colaboradores.map(c => {
    const f = c.status === 'desvinculado' ? fechaRetiroDe(c) : null
    if (!f) return c
    if (!retiroDe(retiros, c.id)) bajas.push({ personaId: c.id, fechaRetiro: f, estado: 'ficha' })
    return { ...c, status: 'activo' }
  })
  return { gente, retiros: bajas.length ? [...(retiros || []), ...bajas] : retiros }
}

/* Quien se retiró antes de que empiece el mes (Retiros, 23/11/2026) ya no entra. */
export function retiroAntesDe(retiros, id, fin) {
  const r = retiroDe(retiros, id)
  return r && r.fechaRetiro < `${fin.slice(0, 7)}-01` ? r : null
}

export const VACIA = { quitados: [], agregados: [], ajustes: {} }

export function cargoExternoDe(id, organigrama) {
  return (organigrama?.cargos || []).find(c => c.tipo === 'outsourcing' && ocupantesDe(c).includes(id)) || null
}

export function motivoFuera(c, fin, delMes, organigrama, retiros = []) {
  if (cargoExternoDe(c.id, organigrama)) return 'Ocupa un cargo externo: no se liquida en planilla'
  const r = retiroAntesDe(retiros, c.id, fin)
  if (r) return `Se retiró el ${fechaRet(r.fechaRetiro)} (Retiros): ya no entra a las planillas`
  if (delMes.quitados.includes(c.id)) return 'Quitado a mano de esta planilla'
  if (c.status === 'suspendido') return 'Suspendido: revise si la suspensión es con goce de haber'
  if (c.ficha?.['3.25'] > fin) return 'Ingresa después del cierre de este mes'
  return 'No está activo'
}

/* LO QUE SE GUARDA AL APROBAR, MÁS LIVIANO (03/11/2026). El prototipo guarda en el navegador, que da
   unos 5 millones de caracteres; un mes de 333 personas ocupaba 2,6 millones. Dos cosas sobraban:
     · LA FOTO de lo que usó el cálculo: sirve mientras la planilla está abierta (avisar qué cambió
       y recalcular). Aprobada, se lee de sus filas congeladas: la foto ya no se usa.
     · LA FICHA DOS VECES en cada fila: en `f` y dentro de `persona`. Queda solo en `f`, que es la
       que leen la hoja, las salidas y la boleta.
   `aliviarPeriodos` hace lo mismo con las planillas aprobadas antes de este cambio. */
export const personaSinFicha = p => { if (!p?.ficha) return p; const { ficha: _f, ...resto } = p; return resto } // eslint-disable-line no-unused-vars
export const filaLiviana = r => (r.f && r.persona?.ficha ? { ...r, persona: personaSinFicha(r.persona) } : r)
export function congelar(calc, extra = {}) {
  return { p: calc.p, filas: calc.filas.map(filaLiviana), suma: calc.suma, fuera: (calc.fuera || []).map(x => ({ ...x, persona: personaSinFicha(x.persona) })), ...extra }
}
export function aliviarPeriodos(periodos) {
  let cambio = false
  const out = {}
  for (const [per, info] of Object.entries(periodos || {})) {
    // Abierta: su foto se queda, pero solo con lo de su mes (ver `fotoDeEntradas`).
    if (info?.estado !== 'aprobada' || !info.congelada) {
      const f = info?.foto
      const otros = f && ['montosBonos', 'montosDescuentos', 'quincenaMes', 'quincenaPagos', 'f110'].some(k => Object.keys(f[k] || {}).some(m => m !== per))
      if (otros) { cambio = true; out[per] = { ...info, foto: { ...fotoDeEntradas(f, per), tomada: f.tomada } } } else out[per] = info
      continue
    }
    const pesada = info.foto || info.congelada.filas?.some(r => r.f && r.persona?.ficha) || info.congelada.fuera?.some(x => x.persona?.ficha)
    if (!pesada) { out[per] = info; continue }
    cambio = true
    const { foto: _foto, ...resto } = info // eslint-disable-line no-unused-vars
    out[per] = { ...resto, congelada: { ...info.congelada, filas: (info.congelada.filas || []).map(filaLiviana), fuera: (info.congelada.fuera || []).map(x => ({ ...x, persona: personaSinFicha(x.persona) })) } }
  }
  return cambio ? out : null
}

/* Las planillas aprobadas, mes por mes, con sus filas congeladas: de ahí sale lo ya descontado
   de cada préstamo y lo que quedó pendiente por el tope. */
export function aprobadasDe(periodos = {}) {
  return new Map(Object.entries(periodos).filter(([, i]) => i.estado === 'aprobada' && i.congelada).map(([per, i]) => [per, i.congelada.filas || []]))
}

export function calcularMes(periodo, { colaboradores, nodos, organigrama, guardados, delMes = VACIA, sucursalesMinisterio = [], sucursalesGestora = [], cajasSalud = [], bonosEmpresa = [], montosBonos = {},
  descuentosEmpresa = [], montosDescuentos = {}, prestamos = [], individuales = [], puntuales = [], quincenaMes = {}, quincenaPagos = {}, periodos = {},
  f110 = {}, saldosIniciales = [], ufvs = [], otrosIngresos = {} }) {
  /* LAS DOS UFV DEL MES (RC-IVA, 22/10/2026): la inicial es la del cierre del mes anterior; la
     final, la del cierre de este. Van con los parámetros, así la planilla aprobada las guarda. */
  // Las bajas con fecha de la ficha cuentan como retiros (conBajasDeFicha): sin tocar lo que llega.
  const conBajas = conBajasDeFicha(colaboradores, guardados.retiros)
  colaboradores = conBajas.gente
  guardados = { ...guardados, retiros: conBajas.retiros }
  const p0 = parametrosDelPeriodo(periodo, guardados)
  const p = { ...p0, ufvInicial: ufvDe(ufvs, finDePeriodo(mesAnterior(periodo)))?.valor ?? null, ufvFinal: ufvDe(ufvs, p0.fin)?.valor ?? null }
  const porId = indiceNodos(nodos)
  const dentro = []
  const fuera = []
  for (const c of colaboradores) {
    if (c.status === 'desvinculado') continue
    const externo = !!cargoExternoDe(c.id, organigrama)
    const retirado = !!retiroAntesDe(guardados.retiros, c.id, p.fin)
    const sola = entraSola(c, p.fin) && !externo && !retirado
    const incluido = !externo && !retirado && ((sola && !delMes.quitados.includes(c.id)) || delMes.agregados.includes(c.id))
    ;(incluido ? dentro : fuera).push(c)
  }
  /* Los bonos de la empresa se asignan por Organización: hace falta la ubicación —y el cuadro del
     organigrama, para el cargo, el nivel de mando y el tipo de cargo— antes de calcular. */
  const items = dentro.map(c => ({ persona: c, ub: ubicacionDe(c, nodos, porId), puesto: (organigrama?.cargos || []).find(x => ocupantesDe(x).includes(c.id)) || null }))
  /* Quién carga a cada persona en los bonos variables: decide si su monto ya cuenta. */
  const repartos = new Map((bonosEmpresa || []).filter(b => b.calculo === 'mes' && vigenteEn(b, periodo))
    .map(b => [b.id, repartoDeCarga(b, personasDelBono(b, items, porId), organigrama)]))
  /* Los descuentos de la empresa: los del catálogo que corren, con quién carga a cada persona en
     los variables, igual que los bonos; y lo ya descontado, de las planillas aprobadas. */
  const descs = (descuentosEmpresa || []).map(normalizarDescuento).filter(d => vigenteEn(d, periodo))
  const repartosDesc = new Map(descs.filter(d => d.calculo === 'mes').map(d => [d.id, repartoDeCarga(d, personasDelBono(d, items, porId), organigrama)]))
  const aprobadas = aprobadasDe(periodos)
  const pagado = pagadoPorPlanilla(aprobadas, periodo)
  const arrastres = arrastresDe(aprobadas, periodo)
  // Lo adelantado en otros meses que todavía falta recuperar (03/11/2026, P1b).
  const deudasAnticipo = deudasDeAnticipo(aprobadas, periodo)
  // La quincena del mes, si ya se marcó como pagada (P1a): lo que dice esa lista es lo que se resta.
  const quincenaPago = quincenaPagos?.[periodo] || null
  /* El RC-IVA de cada persona: la casilla 693 del mes, solo si está verificada, y el saldo que
     viene de la planilla aprobada del mes anterior (o el saldo inicial). */
  const filasAnt = aprobadas.get(mesAnterior(periodo)) || []
  const f110Mes = f110?.[periodo] || {}
  const rcDe = id => {
    const reg = f110Mes[id]
    return { casilla693: reg?.verificado ? reg.casilla693 : 0, porVerificar: !!reg && !reg.verificado && !reg.rechazado,
      anterior: saldoAnteriorDe(id, filasAnt, saldosIniciales, periodo).monto, ufvInicial: p.ufvInicial, ufvFinal: p.ufvFinal,
      // La prima aprobada que se paga este mes (`otrosIngresosPorMes`, prima.js).
      otros: otrosIngresos?.[periodo]?.[id] || null }
  }
  const descDe = it => ({
    ctx: {
      descuentos: descs.filter(d => leToca(d, it, porId)).map(d => ({ desc: d, mes: (montosDescuentos[periodo] || {})[d.id] || MES_VACIO, resp: repartosDesc.get(d.id)?.get(it.persona.id)?.resp ?? null })),
      prestamos: (prestamos || []).filter(x => x.estado !== 'anulado'), individuales: (individuales || []).filter(x => x.estado !== 'anulado'), pagado, arrastres,
    },
    quincena: quincenaMes?.[periodo]?.[it.persona.id] || null,
    quincenaPago,
    deudasAnticipo,
    puntuales: puntualesDelMes(puntuales, it.persona.id, periodo),
  })
  const filas = items.map(({ persona: c, ub, puesto }) => ({
    ...calcularFila(c, delMes.ajustes[c.id], p, bonosDeLaPersona({ persona: c, ub, puesto }, bonosEmpresa, periodo, montosBonos[periodo], porId, repartos), descDe({ persona: c, ub, puesto }), rcDe(c.id)),
    ub,
    // La sucursal ante el Ministerio: la de la ficha, leída por su código en Entidades.
    ovt: sucursalDeFicha(c.ficha?.['3.55'], sucursalesMinisterio),
    // Y la de la Gestora, igual.
    gst: sucursalDeFicha(c.ficha?.['3.46'], sucursalesGestora),
    // Y la caja de salud, por su código oficial.
    caja: sucursalDeFicha(c.ficha?.['3.50'], cajasSalud),
    f: c.ficha || {},
  }))
  return {
    p, filas, suma: totales(filas), dentro, quincenaPago,
    // Los de afuera también llevan su ubicación: los filtros de Personas los recortan igual.
    fuera: fuera.map(c => ({ persona: c, ub: ubicacionDe(c, nodos, porId), motivo: motivoFuera(c, p.fin, delMes, organigrama, guardados.retiros) })),
  }
}

/* ── LA FOTO DEL ÚLTIMO CÁLCULO ─────────────────────────────────────────────────────────────

   UNA PLANILLA EN BORRADOR YA NO SE RECALCULA SOLA (06/10/2026). Antes cambiaba en vivo con cada
   ficha o parámetro, y eso tenía dos problemas que señaló Fabiola: los números se movían sin que
   nadie lo decidiera —incluso mientras el aprobador revisaba— y no quedaba rastro de qué cambió
   ni de quién.

   AHORA LA PLANILLA GUARDA LO QUE USÓ PARA CALCULARSE: la gente con su ficha, los parámetros y
   los catálogos de Entidades, tal como estaban. Se calcula siempre contra esa foto, más lo que se
   corrigió a mano en el mes. Si después cambia una ficha, la planilla lo avisa, y «Recalcular»
   toma la foto de nuevo y anota en la bitácora qué cambió.

   La ubicación (nodos) y el organigrama se leen al día: no mueven montos, solo filtros y quién es
   cargo externo. */
export function fotoDeEntradas({ colaboradores, guardados, sucursalesMinisterio = [], sucursalesGestora = [], cajasSalud = [], bonosEmpresa = [], montosBonos = {},
  descuentosEmpresa = [], montosDescuentos = {}, prestamos = [], individuales = [], puntuales = [], quincenaMes = {}, quincenaPagos = {}, f110 = {}, saldosIniciales = [], ufvs = [], otrosIngresos = {} }, periodo = null) {
  /* SOLO LO DE SU MES (03/11/2026): lo que va por mes —los formularios del RC-IVA, los montos
     cargados de bonos y descuentos, la quincena— se guarda solo el del mes de la planilla, que es
     lo único que usa el cálculo. Con todos los meses, la foto de una planilla abierta pesaba casi
     un millón de caracteres. Sin `periodo`, se guarda todo, como antes. */
  const delMes = obj => (periodo ? (obj?.[periodo] ? { [periodo]: obj[periodo] } : {}) : obj)
  montosBonos = delMes(montosBonos); montosDescuentos = delMes(montosDescuentos); quincenaMes = delMes(quincenaMes); quincenaPagos = delMes(quincenaPagos); f110 = delMes(f110); otrosIngresos = delMes(otrosIngresos)
  return {
    tomada: new Date().toISOString(),
    // Quien tiene baja con fecha en la ficha va en la foto hasta su mes de retiro (conBajasDeFicha).
    colaboradores: colaboradores.filter(c => c.status !== 'desvinculado' || (fechaRetiroDe(c) && (!periodo || fechaRetiroDe(c) >= `${periodo}-01`))),
    guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud,
    // Los bonos de la empresa y sus montos del mes (Etapa 2): cargar una comisión después de
    // generar la planilla también se avisa y se toma al recalcular.
    bonosEmpresa, montosBonos,
    // Y los descuentos de la empresa y los anticipos (Etapa 2), por lo mismo.
    descuentosEmpresa, montosDescuentos, prestamos, individuales, puntuales, quincenaMes,
    // Y la quincena marcada como pagada (03/11/2026): marcarla después de generar pide recalcular.
    quincenaPagos,
    // Y lo del RC-IVA (22/10/2026): un Formulario 110 verificado o una UFV cargada después de
    // generar la planilla también se avisa y se toma al recalcular.
    f110, saldosIniciales, ufvs,
    // Y la prima que se paga en el mes (10/11/2026): aprobar una prima después de generar la
    // planilla de su mes de pago también se avisa y se toma al recalcular.
    otrosIngresos,
  }
}

/* QUÉ CAMBIARÍA SI SE RECALCULA: compara la planilla de la foto con la que saldría hoy, persona
   por persona. Devuelve una línea por persona con lo que cambió, lista para la bitácora. */
const CONCEPTOS = [
  ['haber', 'haber básico'],
  ['dias', 'días'],
  ['bonosEmpresaTotal', 'bonos de la empresa'],
  ['totalGanado', 'total ganado'],
  // Un cambio en Aportes especiales mueve la Gestora sin tocar el total ganado (23/11/2026).
  ['gestora', 'Gestora'],
  ['patronalGestora', 'aporte patronal a la Gestora'],
  ['anticipo', 'anticipo'],
  ['descEmpresaTotal', 'descuentos de la empresa'],
  ['rcIva', 'RC-IVA'],
  // El saldo del RC-IVA puede cambiar sin mover lo retenido (una UFV o un formulario cargados
  // después de generar): también pide recalcular.
  ['rcSaldo', 'saldo a favor del RC-IVA', r => r.rc?.siguiente],
  ['liquido', 'líquido'],
  ['aPagar', 'a pagar'],
]
const monto = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export function cambiosEntre(antes, despues) {
  const porId = filas => new Map(filas.map(r => [r.persona.id, r]))
  const a = porId(antes.filas)
  const d = porId(despues.filas)
  const nombre = r => r.persona.name
  const lineas = []
  for (const [id, r] of d) {
    const v = a.get(id)
    if (!v) { lineas.push({ id, nombre: nombre(r), texto: 'entra a la planilla' }); continue }
    const val = (x, k, g) => (g ? g(x) : x[k]) ?? 0
    const dif = CONCEPTOS
      .filter(([k, , g]) => Math.round(val(v, k, g) * 100) !== Math.round(val(r, k, g) * 100))
      .map(([k, t, g]) => `${t} ${k === 'dias' ? v[k] : monto(val(v, k, g))} → ${k === 'dias' ? r[k] : monto(val(r, k, g))}`)
    if (dif.length) lineas.push({ id, nombre: nombre(r), texto: dif.join(' · ') })
  }
  for (const [id, v] of a) if (!d.has(id)) lineas.push({ id, nombre: nombre(v), texto: 'sale de la planilla' })
  return lineas
}

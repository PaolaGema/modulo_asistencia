/* EL RETROACTIVO (Pagos anuales, 13/11/2026).

   Sale de la revisión con Fabiola del 01/11/2026 (sesión 13) y de las decisiones de Israel:

     D1  DEL DECRETO SE CARGAN SOLO LOS MONTOS Y LAS FECHAS: el salario mínimo nuevo, el porcentaje
         del haber, desde qué mes rige, desde qué planilla ya se paga con el haber nuevo y la fecha
         límite de pago. Sin número ni fecha del decreto (Fabiola: «no cargo el decreto, pero sí
         cargo el porcentaje»).
     D2  QUIÉN ENTRA se elige al cargar el decreto: «todos los que trabajaron en esos meses» (de
         fábrica, la reglamentación de hoy) o «solo los de la planilla de diciembre anterior» (la
         de 2018 a 2023). A validar con Fabiola.
     D3  A QUIÉN NO SE LE SUBE EL HABER (presidentes, directores, gerentes y subgerentes: el decreto
         no lo obliga) se marca en la Configuración del retroactivo: todos reciben el incremento de
         fábrica y se desmarcan las excepciones. Es UN SOLO DATO por persona; cuando la ficha tenga
         su campo «¿Recibe el incremento del decreto?», los dos lugares mostrarán el mismo dato.
         Quien no recibe el incremento igual cobra la diferencia del bono de antigüedad, que sale
         del mínimo (es lo que muestra la planilla de 2025 de Fabiola), y nunca queda debajo del
         mínimo nuevo.
     D4  SIMPLE, CON EL LUGAR PREPARADO: sube el haber básico y el bono de antigüedad. La lista
         `componentes` de la configuración guarda qué entra; horas extra, recargo nocturno y bonos
         de la empresa se suman después como casillas, sin cambiar este cálculo.
     D5  (supuesto A, falta Fabiola) QUIEN SE RETIRA DESPUÉS DEL DECRETO cobra en esta planilla,
         como quien se fue antes (Fernando): con su fecha de retiro, Gestora y el 13 % directo.
     D6  LA GESTORA, MES POR MES Y POR CADA PARTE del 12,71 %, como su planilla de 2025. A validar.
         Desde el 16/12/2026 la planilla de sueldos redondea igual, cada parte (`descuentos.js`).

   EL CÁLCULO, por persona y por cada mes que se debe (de «rige desde» al mes antes de «se paga
   desde»):
     1  El haber de ese mes      de la planilla de sueldos APROBADA o, si es de antes de Souly, del
                                 Excel (con los días que Souly saca del ingreso y del retiro).
     2  El haber nuevo           el mayor entre haber + porcentaje y el mínimo nuevo. Sin incremento
                                 (D3): el mayor entre el haber y el mínimo nuevo.
     3  Diferencia del haber     (haber nuevo − haber) ÷ días del mes × días trabajados.
     4  Diferencia del bono      (mínimo nuevo − mínimo de ese mes) × multiplicador × % de su tramo.
        de antigüedad            Entero, como en sueldos: no se prorratea por días.
     5  Retroactivo del mes      3 + 4.
     6  Gestora                  cada parte sobre lo que el retroactivo suma a la base de ese mes;
                                 las que llevan tope, solo hasta 60 mínimos (supuesto: con el
                                 mínimo nuevo, R10 para Fabiola). Cada parte redondeada (D6).
     7  Aporte Solidario         lo que sube el solidario del mes al sumarle el retroactivo, por
                                 tramos (Fabiola: «depende si va más de los 13.000, 25.000…»).
     8  RC-IVA                   quien sigue trabajando: nada aquí; el neto (retroactivo − Gestora −
                                 Solidario) va como «otros ingresos» en la planilla de sueldos del
                                 mes de pago. Quien se retiró: el 13 % directo sobre el neto
                                 (supuesto, R9), usando antes el crédito fiscal que le quedó a favor.
     9  Líquido pagable          retroactivo − Gestora − Solidario − RC-IVA.
    10  Lo que paga la empresa   Caja de salud (10 %) y su aporte a la Gestora, sobre el
                                 retroactivo. Costo, no descuento.

   LO QUE CAMBIÓ CON LA REVISIÓN DE LOS 35 CASOS (Fabiola, 14/11/2026, S14). Validó R1 a R7, R11 y
   R12, el RC-IVA en el mes en que se cobra y un solo método para el neto. Además:
     · R10 · EL MES DEL RETIRO CUENTA por sus días: si la planilla aprobada de ese mes no trae a quien
       se retiró en el mes, se calcula con el haber de su ficha por los días trabajados; la
       diferencia del bono de antigüedad va entera, como siempre («todo lo demás igual»).
     · R8 · QUIEN YA TRABAJABA Y NO FIGURA en una planilla aprobada no se calcula: frena el envío,
       como en el aguinaldo y la prima.
     · QUIEN YA RECIBIÓ UN INCREMENTO MAYOR desde un mes (Fabiola: «si le aumentaste más del 5 %, ya
       no deberías darle, en ese corte de mes»): se marca en la planilla, persona por persona, con el
       mes. Desde ese mes no se le sube el haber; sigue la diferencia del bono de antigüedad.
     · R11 · QUIEN SE RETIRA EN EL MES DE PAGO puede presentar su Formulario 110: Souly avisa, y como
       en la prima, se le puede no retener el 13 % persona por persona.

   LAS PLANILLAS DE ENERO A ABRIL NO SE TOCAN (Fabiola: «la planilla cerrada se sigue manteniendo
   tal cual»): Souly calcula una vez y separa lo de cada mes. Al aprobar, el haber nuevo se puede
   escribir en la ficha de todos: es el único pago anual que escribe en la ficha. */
import { r2 } from './columnasPlanilla'
import { finDePeriodo, parametrosDelPeriodo, diasPorIngreso } from './planilla'
import { aporteSolidario } from './descuentos'
import { aniosPorBase } from './parametrosGenerales'
import { tramoDe } from './bonos'
import { ubicacionDe, indiceNodos } from './ubicacion'
import { sucursalDeFicha } from './entidades'
import { fechaRetiroDe, fechaTxt, nombreDeMes, Mes, saldoAFavor, personaLiviana } from './prima'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'

export const LLAVE_RETROACTIVOS = 'remuneracion_retroactivos'
export const LLAVE_CONFIG_RETRO = 'remuneracion_retro_config'
export const LLAVE_BOLETAS_RETRO = 'remuneracion_boletas_retro'
export const LLAVE_RETRO_PREVIOS = 'remuneracion_retro_previos'

/* LA CONFIGURACIÓN (D3 y D4): quién NO recibe el incremento del haber, y qué componentes entran. */
export const COMPONENTES_RETRO = [
  { k: 'haber', t: 'Haber básico', siempre: true },
  { k: 'antiguedad', t: 'Bono de antigüedad', siempre: true },
]
export const CONFIG_RETRO_INICIAL = { sinIncremento: {}, componentes: ['haber', 'antiguedad'], historial: [] }
export const normalizarConfigRetro = c => ({ ...CONFIG_RETRO_INICIAL, ...(c || {}), sinIncremento: c?.sinIncremento || {}, componentes: ['haber', 'antiguedad'], historial: c?.historial || [] })
export const recibeIncremento = (cfg, id) => !cfg?.sinIncremento?.[id]

const dos = n => String(n).padStart(2, '0')
export const sumarMeses = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }
const esObrero = f => String(f?.['3.12'] || '').toLowerCase().startsWith('obrero')
const numero = txt => { if (txt === undefined || txt === null || txt === '') return null; const [e, d] = String(txt).split(','); const n = Number(e.replace(/\D/g, '') + (d ? '.' + d.replace(/\D/g, '') : '')); return Number.isFinite(n) && n > 0 ? n : null }
export const pctTxt = n => `${String(n).replace('.', ',')} %`

/* LO QUE SE CARGA DEL DECRETO (D1) y lo que se elige al generar (D2, el mes de pago). */
export const datosIniciales = gestion => ({ smnNuevo: '', pct: '', rigeDesde: `${gestion}-01`, pagaDesde: `${gestion}-05`, fechaLimite: '', quienEntra: 'gestion', mesPago: '' })
export const QUIEN_ENTRA = {
  gestion: { t: 'Todos los que trabajaron en esos meses', d: 'La reglamentación de hoy: entra también quien entró a trabajar en el año.', fabrica: true },
  diciembre: { t: 'Solo los de la planilla de diciembre anterior', d: 'Como se hizo de 2018 a 2023: quien entró en el año no cobra.' },
}

/* LA GESTIÓN QUE SE PROPONE: la más nueva cuyos meses de fábrica (enero a abril) ya se pueden
   calcular —aprobados en Souly o de antes de Souly—; si ninguna, el año de la última planilla. */
export function gestionPropuesta(periodos = {}) {
  const anios = [...new Set(Object.keys(periodos).map(p => p.slice(0, 4)))].sort().reverse()
  const ult = anios[0] || String(new Date().getFullYear())
  for (const a of [String(Number(ult) + 1), ...anios, String(Number(anios[anios.length - 1] || ult) - 1)]) {
    const r = requisitosRetro({ ...datosIniciales(a), smnNuevo: 1, pct: 0 }, periodos)
    if (r.meses.every(m => m.estado === 'aprobada' || m.estado === 'antes') && r.meses.some(m => m.estado === 'aprobada' || Object.keys(periodos).length)) return a
  }
  return ult
}

/* LOS MESES QUE SE DEBEN: de «rige desde» al mes antes de «se paga desde». */
export function mesesDebidos(datos) {
  const out = []
  if (!/^\d{4}-\d{2}$/.test(datos?.rigeDesde || '') || !/^\d{4}-\d{2}$/.test(datos?.pagaDesde || '')) return out
  for (let per = datos.rigeDesde; per < datos.pagaDesde && out.length < 24; per = sumarMeses(per, 1)) out.push(per)
  return out
}

/* LOS MESES DE PAGO QUE SE PUEDEN ELEGIR: los que tienen la planilla de sueldos abierta, después
   de los meses que se deben (como la prima, D2). */
export const mesesDePagoRetro = (periodos, meses) => Object.keys(periodos || {})
  .filter(per => meses.length && per > meses[meses.length - 1] && periodos[per].estado !== 'aprobada').sort()

/* ¿SE PUEDE GENERAR? El decreto completo y cada mes que se debe aprobado en Souly o, si es de antes
   de Souly, con su Excel (eso se ve por persona). */
/* EL PRIMER MES EN SOULY: los meses de antes van por Excel; los de después, con su planilla. */
export const primerMesEnSouly = periodos => Object.keys(periodos || {}).sort()[0] || null
export function requisitosRetro(datos, periodos = {}) {
  const meses = mesesDebidos(datos)
  const smn = Number(datos?.smnNuevo) || 0
  const pct = Number(datos?.pct)
  const primero = primerMesEnSouly(periodos)
  const estados = meses.map(per => {
    const info = periodos[per]
    if (info?.estado === 'aprobada' && info.congelada) return { per, estado: 'aprobada', personas: (info.congelada.filas || []).length }
    if (info) return { per, estado: 'abierta' }
    if (primero && per > primero) return { per, estado: 'falta' }
    return { per, estado: 'antes' }
  })
  const abierta = estados.find(m => m.estado === 'abierta' || m.estado === 'falta')
  const bloqueo = !(smn > 0) ? (datos?.smnNuevo === '' || datos?.smnNuevo == null ? 'Escriba el salario mínimo nuevo' : 'El salario mínimo nuevo tiene que ser mayor a cero')
    : datos?.pct === '' || !(pct >= 0) ? 'Escriba el porcentaje del haber básico'
    : !meses.length ? '«Se paga desde» tiene que ser después de «rige desde»'
    : abierta ? (abierta.estado === 'falta' ? `Falta la planilla de sueldos de ${nombreDeMes(abierta.per)} de ${abierta.per.slice(0, 4)}` : `La planilla de sueldos de ${nombreDeMes(abierta.per)} no está aprobada`) + ': el retroactivo se calcula sobre lo que se pagó'
    : ''
  return { meses: estados, bloqueo, puede: !bloqueo }
}

/* LOS DÍAS DE UN MES DE ANTES DE SOULY: el mes entero, desde el ingreso si entró ese mes y hasta el
   retiro si se fue ese mes. */
function diasDelMesPrevio(per, ingreso, retiro, p) {
  let desde = 1
  let hasta = p.diasMes
  if (ingreso && ingreso.slice(0, 7) === per) desde = p.diasMes - diasPorIngreso(ingreso, p) + 1
  if (retiro && retiro.slice(0, 7) === per) hasta = Math.min(p.diasMes, Number(retiro.slice(8, 10)))
  return Math.max(0, hasta - desde + 1)
}

/* LA GESTORA DE UN MES DEL RETROACTIVO (D6): cada parte sobre lo que el retroactivo le suma a la base
   de ese mes. La que lleva tope, solo hasta el techo. Cada parte se redondea. */
function partesSobreRetro(componentes, totalOrig, retro, techo) {
  const partes = (componentes || []).map(c => {
    const base = c.conTope ? Math.max(0, Math.min(totalOrig + retro, techo) - Math.min(totalOrig, techo)) : retro
    return { nombre: c.nombre, pct: Number(c.pct), conTope: !!c.conTope, base: r2(base), monto: r2(base * Number(c.pct) / 100) }
  })
  return { partes, total: r2(partes.reduce((s, x) => s + x.monto, 0)) }
}

/* EL MES DESDE EL QUE YA RECIBIÓ UN INCREMENTO MAYOR, solo si cae dentro de los meses que se deben. */
function yaSubioDesdeDe(yaSubio, id, meses) {
  const per = yaSubio?.[id]
  return /^\d{4}-\d{2}$/.test(per || '') && meses.includes(per) ? per : null
}

/* PASO 1 A 10 PARA TODA LA EMPRESA. */
export function calcularRetroactivo(gestion, { periodos = {}, colaboradores = [], config, previos = {}, datos, guardados, nodos = [],
  sucursalesMinisterio = [], sucursalesGestora = [], cajasSalud = [], yaSubio = {}, sinRetencion = {} }) {
  const cfg = normalizarConfigRetro(config)
  const meses = mesesDebidos(datos)
  const smnNuevo = Number(datos?.smnNuevo) || 0
  const pct = Number(datos?.pct) || 0
  const vacio = { gestion, meses, cfg, smnNuevo, pct, filas: [], fuera: [], suma: sumar([]), alicuota: 13, sinGuardados: !guardados }
  if (!meses.length || !(smnNuevo > 0) || !guardados) return vacio
  const inicio = `${meses[0]}-01`
  const fin = finDePeriodo(meses[meses.length - 1])
  const pUltimo = parametrosDelPeriodo(meses[meses.length - 1], guardados)
  const alicuota = Number(pUltimo.alicuota) || 13
  const porId = indiceNodos(nodos)
  const congeladaDe = per => (periodos[per]?.estado === 'aprobada' ? periodos[per].congelada || null : null)
  const primero = primerMesEnSouly(periodos)
  const pPrevio = {}
  const pDe = per => (pPrevio[per] = pPrevio[per] || parametrosDelPeriodo(per, guardados))

  /* D2 · LA PLANILLA DE DICIEMBRE ANTERIOR: la de Souly si está aprobada; si no, por la ficha
     (ingresó hasta el 31/12 y no se había ido). */
  const dic = `${Number(meses[0].slice(0, 4)) - 1}-12`
  const enDic = (() => {
    const c = congeladaDe(dic)
    if (c) return { ids: new Set((c.filas || []).map(r => r.persona.id)), deSouly: true }
    return null
  })()

  const filas = []
  const fuera = []
  for (const c of colaboradores || []) {
    if (!['activo', 'desvinculado', 'suspendido'].includes(c.status || 'activo')) continue
    const f = c.ficha || {}
    const ingreso = /^\d{4}-\d{2}-\d{2}$/.test(f['3.25'] || '') ? f['3.25'] : null
    const retiro = c.status === 'desvinculado' ? fechaRetiroDe(c) : null
    if (c.status === 'desvinculado' && (!retiro || retiro < inicio)) continue
    if (ingreso && ingreso > fin) continue
    const persona = personaLiviana(c)
    const ub = ubicacionDe(c, nodos, porId)
    const tipo = esObrero(f) ? 'obr' : 'adm'
    const comun = {
      persona, f: fichaLiviana(f), ub, tipo, ingreso, retiro, retirado: !!retiro,
      ovt: sucursalDeFicha(f['3.55'], sucursalesMinisterio), gst: sucursalDeFicha(f['3.46'], sucursalesGestora), caja: sucursalDeFicha(f['3.50'], cajasSalud),
      sube: recibeIncremento(cfg, c.id),
      // Desde qué mes ya recibió un incremento mayor al del decreto (se marca en la planilla).
      yaSubioDesde: yaSubioDesdeDe(yaSubio, c.id, meses),
    }
    if (!ingreso) { fuera.push({ ...comun, motivoFuera: 'Falta la fecha de ingreso en su ficha', falta: true }); continue }
    if (datos.quienEntra === 'diciembre') {
      const estaba = enDic ? enDic.ids.has(c.id) : ingreso <= `${dic}-31`
      if (!estaba) { fuera.push({ ...comun, motivoFuera: `No entra: no estaba en la planilla de diciembre de ${dic.slice(0, 4)} (se eligió al cargar el decreto)` }); continue }
    }

    /* PASO 1 A 7, MES POR MES. */
    const obs = []
    const noFigura = []
    let falta = false
    const detalle = meses.map(per => {
      if (ingreso > finDePeriodo(per)) return { per, origen: 'antes', cuenta: false }
      if (retiro && retiro < `${per}-01`) return { per, origen: 'despues', cuenta: false }
      const cong = congeladaDe(per)
      let base
      if (cong) {
        const r = (cong.filas || []).find(x => x.persona.id === c.id)
        if (!r && retiro && retiro.slice(0, 7) === per) {
          // R10 (S14): se retiró ese mes y la planilla no lo trae. Cuenta por sus días, con el haber
          // de su ficha; el bono de antigüedad del mes, entero.
          const haber = numero(f['3.65'])
          if (!haber) { falta = true; obs.push(`Se retiró en ${nombreDeMes(per)} y la planilla de ese mes no lo trae; falta el haber básico de su ficha para calcular sus días`); return { per, origen: 'falta', cuenta: false } }
          const p = cong.p
          const dias = diasDelMesPrevio(per, ingreso, retiro, p)
          const anios = ingreso <= retiro ? aniosPorBase(ingreso, retiro, p.baseAnio) : 0
          const pctBono = f['3.73'] === 'si' ? (tramoDe(p.tramosBono, anios)?.pct || 0) : 0
          const totalOrig = r2(haber / p.diasMes * dias + p.smn * p.multiplicador * pctBono / 100)
          obs.push(`Se retiró el ${fechaTxt(retiro)} y la planilla de ${nombreDeMes(per)} no lo trae: ese mes se calcula con el haber de su ficha, por sus ${dias} días`)
          base = { haber, dias, diasMes: p.diasMes, pctBono, anios, smnMes: p.smn, mult: p.multiplicador, totalOrig, aporta: f['3.43'] === 'si', p, origen: 'retiro' }
        } else if (!r) {
          // R8 (S14): no se calcula; frena el envío hasta corregir la planilla o la ficha.
          falta = true
          noFigura.push(per)
          obs.push(`No figura en la planilla aprobada de ${nombreDeMes(per)} aunque ya trabajaba: no se puede calcular. Reabra esa planilla y agréguelo, o corrija su fecha de ingreso si se retiró y volvió a entrar`)
          return { per, origen: 'noFigura', sinFila: true, cuenta: false }
        } else if (r.sinCalculo) { obs.push(`En la planilla de ${nombreDeMes(per)} no tenía haber básico: ese mes no cuenta`); return { per, origen: 'sinFila', cuenta: false } }
        else {
          const p = cong.p
          base = { haber: r.haber, dias: r.dias, diasMes: p.diasMes, pctBono: r.pctBono || 0, anios: r.anios, smnMes: p.smn, mult: p.multiplicador, totalOrig: r.totalGanado,
            aporta: r.datos?.aportaGestora ?? f['3.43'] === 'si', p, origen: 'planilla' }
        }
      } else if (primero && per > primero) {
        falta = true; obs.push(`Falta la planilla de sueldos aprobada de ${nombreDeMes(per)}`); return { per, origen: 'falta', cuenta: false }
      } else {
        const carnet = String(f['1.11'] || '').trim()
        const haber = numero(previos[per]?.filas?.[carnet])
        if (!haber) { falta = true; obs.push(`Falta su haber básico de ${nombreDeMes(per)} de ${per.slice(0, 4)}: súbalo en el Excel de los meses de antes de Souly`); return { per, origen: 'falta', cuenta: false } }
        const p = pDe(per)
        const dias = diasDelMesPrevio(per, ingreso, retiro, p)
        const corte = retiro && retiro < p.fin ? retiro : p.fin
        const anios = ingreso <= corte ? aniosPorBase(ingreso, corte, p.baseAnio) : 0
        const pctBono = f['3.73'] === 'si' ? (tramoDe(p.tramosBono, anios)?.pct || 0) : 0
        const totalOrig = r2(haber / p.diasMes * dias + p.smn * p.multiplicador * pctBono / 100)
        base = { haber, dias, diasMes: p.diasMes, pctBono, anios, smnMes: p.smn, mult: p.multiplicador, totalOrig, aporta: f['3.43'] === 'si', p, origen: 'previo' }
      }
      // Pasos 2 a 5. Desde el mes en que ya recibió un incremento mayor, no se le sube el haber.
      const sube = comun.sube && !(comun.yaSubioDesde && per >= comun.yaSubioDesde)
      const conPct = r2(base.haber * (1 + pct / 100))
      const haberNuevo = sube ? Math.max(conPct, smnNuevo) : Math.max(base.haber, smnNuevo)
      const alMinimo = haberNuevo === smnNuevo && haberNuevo > (sube ? conPct : base.haber)
      const difHaberMes = r2(haberNuevo - base.haber)
      const difHaber = base.dias === base.diasMes ? difHaberMes : r2(difHaberMes / base.diasMes * base.dias)
      const difBono = base.pctBono > 0 && smnNuevo > base.smnMes ? r2((smnNuevo - base.smnMes) * base.mult * base.pctBono / 100) : 0
      const retro = r2(difHaber + difBono)
      // Pasos 6 y 7 · Gestora y Solidario de ese mes; 10 · lo que paga la empresa
      const techo = smnNuevo * (base.p.tope || 60)
      const g = base.aporta ? partesSobreRetro(base.p.componentesGestora, base.totalOrig, retro, techo) : { partes: [], total: 0 }
      const solidario = base.aporta ? r2(aporteSolidario(base.totalOrig + retro, base.p.tramosSolidario || []) - aporteSolidario(base.totalOrig, base.p.tramosSolidario || [])) : 0
      const caja = r2(retro * (Number(base.p.pctCaja) || 0) / 100)
      const patronal = base.aporta ? partesSobreRetro(base.p.componentesPatronal, base.totalOrig, retro, techo).total : 0
      return {
        per, origen: base.origen, cuenta: true, sube, haber: base.haber, dias: base.dias, diasMes: base.diasMes, pctBono: base.pctBono, smnMes: base.smnMes, mult: base.mult,
        conPct, haberNuevo, alMinimo, difHaberMes, difHaber, difBono, retro, totalOrig: base.totalOrig, techo,
        gestora: g.total, partes: g.partes, solidario, caja, patronal, aporta: base.aporta,
      }
    })
    const cuentan = detalle.filter(m => m.cuenta)
    const s = k => r2(cuentan.reduce((a, m) => a + (m[k] || 0), 0))
    const retro = falta ? 0 : s('retro')
    const ultimo = cuentan[cuentan.length - 1]
    const fila = {
      ...comun, meses: detalle, n: cuentan.length, falta, noFigura, obs,
      difHaber: falta ? 0 : s('difHaber'), difBono: falta ? 0 : s('difBono'), retro,
      gestora: falta ? 0 : s('gestora'), solidario: falta ? 0 : s('solidario'), caja: falta ? 0 : s('caja'), patronal: falta ? 0 : s('patronal'),
      haberAntes: ultimo?.haber ?? null, haberDespues: ultimo?.haberNuevo ?? null,
      // Para la ficha: el haber de la ficha hoy. Solo se escribe si sigue siendo el del último mes.
      haberFicha: numero(f['3.65']),
    }
    if (!falta && cuentan.some(m => m.alMinimo)) obs.push(`Con el porcentaje quedaba debajo del mínimo nuevo: sube a ${smnNuevo.toLocaleString('es-ES')} («nadie puede ganar menos del mínimo»)`)
    if (!comun.sube) obs.push('No recibe el incremento del haber (Configuración del retroactivo): cobra la diferencia del bono de antigüedad')
    else if (comun.yaSubioDesde) obs.push(`Desde ${nombreDeMes(comun.yaSubioDesde)} ya recibió un incremento mayor al del decreto: desde ese mes no se le sube el haber, solo cobra la diferencia del bono de antigüedad`)
    if (!falta && cuentan.length && !(retro > 0)) {
      fuera.push({ ...fila, motivoFuera: comun.sube ? 'No se le debe nada en esos meses' : 'No recibe el incremento del haber y no tiene bono de antigüedad: no se le debe nada' })
      continue
    }
    if (!falta && !cuentan.length) { fuera.push({ ...fila, motivoFuera: 'No tiene ningún mes en Souly en ese período' }); continue }
    filas.push(fila)
  }

  // Paso 8 y 9 · RC-IVA y líquido
  for (const r of filas) {
    const neto = r2(r.retro - r.gestora - r.solidario)
    r.neto = neto
    if (r.retirado && sinRetencion?.[r.persona.id]) {
      // Presentó el Formulario 110: no se le retiene; contabilidad lo declara aparte (S14).
      r.rcModo = 'directo'
      r.rc = { alicuota, impuesto: 0, saldo: 0, usado: 0, sinRetencion: true }
      r.rcIva = 0
    } else if (r.retirado) {
      const impuesto = r2(Math.max(0, neto) * alicuota / 100)
      const saldo = saldoAFavor(r.persona.id, periodos)
      const usado = r2(Math.min(impuesto, saldo.monto))
      r.rcModo = 'directo'
      r.rc = { alicuota, impuesto, saldo: saldo.monto, saldoDe: saldo.per, usado }
      r.rcIva = r2(impuesto - usado)
    } else {
      r.rcModo = 'tributaria'
      r.rc = { alicuota, mesPago: datos.mesPago || null }
      r.rcIva = 0
    }
    r.liquido = r2(neto - r.rcIva)
    if (r.retirado && r.retiro >= `${datos.pagaDesde}-01`) r.obs.push('Se retiró después del decreto: cobra aquí, como quien se fue antes, con el 13 % directo')
    if (r.retirado && datos.mesPago && r.retiro.slice(0, 7) === datos.mesPago && !r.rc.sinRetencion) r.obs.push(`Se retira en ${nombreDeMes(datos.mesPago)}, el mes de pago: todavía puede presentar su Formulario 110. Si lo presenta, contabilidad declara su crédito fiscal y aquí se le puede no retener el 13 % (toque su fila)`)
  }
  filas.sort((a, b) => Number(a.retirado) - Number(b.retirado) || a.persona.name.localeCompare(b.persona.name))
  return { gestion, meses, cfg, smnNuevo, pct, datos, filas, fuera, suma: sumar(filas), alicuota, enDic: enDic?.deSouly ? dic : null }
}

function sumar(filas) {
  const s = k => r2(filas.reduce((a, r) => a + (r[k] || 0), 0))
  return { noFiguran: filas.filter(r => r.noFigura?.length).length, retro: s('retro'), difHaber: s('difHaber'), difBono: s('difBono'), gestora: s('gestora'), solidario: s('solidario'), rcIva: s('rcIva'), liquido: s('liquido'),
    caja: s('caja'), patronal: s('patronal'), personas: filas.length, faltan: filas.filter(r => r.falta).length, tributaria: filas.filter(r => r.rcModo === 'tributaria' && r.neto > 0).length }
}

/* De la ficha, solo lo que usan la hoja, las salidas y la boleta. */
const CAMPOS_FICHA = ['1.11', '1.12', '3.1', '3.8', '3.11', '3.12', '3.25', '3.43', '3.45', '3.46', '3.50', '3.55', '3.65', '3.73', '3.88', '3.89', '3.91']
export const fichaLiviana = f => Object.fromEntries(CAMPOS_FICHA.filter(k => f?.[k] !== undefined).map(k => [k, f[k]]))

/* LA FOTO, como la prima: la configuración, el Excel de antes de Souly y lo que mueve el cálculo de
   la ficha de cada persona. Lo que se carga del decreto no va en la foto: cambia en el acto y queda
   en el historial. */
export function fotoRetro({ cfg, previos = {}, colaboradores = [] }) {
  return {
    tomada: new Date().toISOString(),
    cfg: normalizarConfigRetro(cfg),
    previos,
    colaboradores: (colaboradores || []).map(c => ({ id: c.id, status: c.status, salida: c.salida, fechaRetiro: c.fechaRetiro, ficha: fichaLiviana(c.ficha) })),
  }
}
/* La gente para calcular: la de hoy (nombre, foto, ubicación) con lo de la foto encima. */
export function conFoto(colaboradores, foto) {
  if (!foto?.colaboradores) return colaboradores
  const m = new Map(foto.colaboradores.map(x => [x.id, x]))
  return (colaboradores || []).map(c => { const x = m.get(c.id); return x ? { ...c, status: x.status, salida: x.salida, fechaRetiro: x.fechaRetiro, ficha: { ...(c.ficha || {}), ...x.ficha } } : c })
}

export function cambiosRetro(antes, despues) {
  const bsC = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
  const a = new Map(antes.filas.map(r => [r.persona.id, r]))
  const d = new Map(despues.filas.map(r => [r.persona.id, r]))
  const lineas = []
  for (const [id, r] of d) {
    const v = a.get(id)
    if (!v) lineas.push({ id, nombre: r.persona.name, texto: 'entra al retroactivo' })
    else if (Math.round(v.retro * 100) !== Math.round(r.retro * 100)) lineas.push({ id, nombre: r.persona.name, texto: `retroactivo ${bsC(v.retro)} → ${bsC(r.retro)}` })
  }
  for (const [id, v] of a) if (!d.has(id)) lineas.push({ id, nombre: v.persona.name, texto: `sale: ${despues.fuera.find(x => x.persona.id === id)?.motivoFuera || 'ya no entra'}` })
  return lineas
}

export function congelarRetro(calc, extra = {}) {
  return { gestion: calc.gestion, meses: calc.meses, smnNuevo: calc.smnNuevo, pct: calc.pct, alicuota: calc.alicuota, cfg: calc.cfg, filas: calc.filas, fuera: calc.fuera, suma: calc.suma, enDic: calc.enDic, ...extra }
}

/* LO QUE LLEGA AL RC-IVA DE SUELDOS: por mes de pago, el neto del retroactivo de quien sigue
   trabajando (Fabiola, 01/11: «el retroactivo menos la Gestora y el Aporte Solidario»). */
export function otrosIngresosRetro(retros = {}) {
  const out = {}
  for (const [g, info] of Object.entries(retros || {})) {
    if (info.estado !== 'aprobada' || !info.congelada || !info.datos?.mesPago) continue
    const per = info.datos.mesPago
    for (const r of info.congelada.filas || []) {
      if (r.rcModo !== 'tributaria' || !(r.neto > 0)) continue
      out[per] = out[per] || {}
      out[per][r.persona.id] = { monto: r2((out[per][r.persona.id]?.monto || 0) + r.neto), concepto: `Retroactivo ${g}` }
    }
  }
  return out
}
/* Junta los «otros ingresos» de la prima y del retroactivo: si los dos caen en el mismo mes, se suman. */
export function juntarOtrosIngresos(...fuentes) {
  const out = {}
  for (const f of fuentes) for (const [per, ids] of Object.entries(f || {})) for (const [id, x] of Object.entries(ids)) {
    out[per] = out[per] || {}
    const prev = out[per][id]
    out[per][id] = prev ? { monto: r2(prev.monto + x.monto), concepto: `${prev.concepto} y ${x.concepto}` } : x
  }
  return out
}

/* ── LAS SALIDAS ──────────────────────────────────────────────────────────────────────────── */
const num = n => (n === null || n === undefined ? '' : String(Number(r2(Number(n) || 0).toFixed(2))))
export const COLUMNAS_FIJAS_RETRO = [
  { l: 'Nro', n: 1, v: (r, i) => String(i + 1) },
  { l: 'Carnet', v: r => String(r.f['1.11'] || '') },
  { l: 'Nombre', v: r => r.persona.name },
  { l: 'Cargo', v: r => r.persona.cargo || '' },
  { l: 'Ingreso', v: r => fechaTxt(r.ingreso) },
  { l: 'Retiro', v: r => (r.retirado ? fechaTxt(r.retiro) : '') },
  { l: 'Haber antes', n: 1, v: r => num(r.haberAntes) },
  { l: 'Haber nuevo', n: 1, v: r => num(r.haberDespues) },
  { l: 'Meses', n: 1, v: r => String(r.n) },
  { l: 'Diferencia del haber', n: 1, v: r => num(r.difHaber) },
  { l: 'Diferencia del bono de antigüedad', n: 1, v: r => num(r.difBono) },
  { l: 'Retroactivo', n: 1, v: r => num(r.retro) },
  { l: 'Gestora', n: 1, v: r => num(r.gestora) },
  { l: 'Aporte Solidario', n: 1, v: r => num(r.solidario) },
  { l: 'RC-IVA', n: 1, v: r => num(r.rcIva) },
  { l: 'Líquido pagable', n: 1, v: r => num(r.liquido) },
]

/* LA GESTORA, UNA POR MES (Fabiola: «sí o sí»): una fila por persona, con cada parte. */
export function descargarGestoraMes(formato, nombre, filas, per, { subtitulo = '' } = {}) {
  const ej = filas.flatMap(r => r.meses.filter(m => m.per === per && m.cuenta && m.aporta))
  const nombresPartes = ej[0]?.partes.map(x => `${x.nombre} (${String(x.pct).replace('.', ',')} %)`) || []
  const titulos = ['Nro', 'Carnet', 'Nombre', 'NUA/CUA', 'Retroactivo del mes', ...nombresPartes, 'Total Gestora', 'Aporte Solidario']
  const datos = filas.map(r => ({ r, m: r.meses.find(m => m.per === per && m.cuenta && m.aporta) })).filter(x => x.m)
    .map(({ r, m }, i) => [String(i + 1), String(r.f['1.11'] || ''), r.persona.name, String(r.f['3.45'] || ''), num(m.retro), ...m.partes.map(x => num(x.monto)), num(m.gestora), num(m.solidario)])
  const numericas = new Set([0, ...titulos.map((_, i) => i).filter(i => i >= 4)])
  const titulo = `Retroactivo · Gestora · ${Mes(per)} ${per.slice(0, 4)}`
  if (formato === 'pdf') return imprimirPDF({ titulo, subtitulo, titulos, filas: datos, numericas })
  if (formato === 'csv') return descargarCSV(`${nombre}.csv`, titulos, datos)
  return descargarXLSX(`${nombre}.xlsx`, titulos, datos, { hoja: Mes(per), numericas })
}

/* LA CAJA DE SALUD, de las dos formas (Fabiola: «ambas, porque no sabes cómo te va a hacer la Caja»):
   todo junto (una fila por persona) o por mes (una fila por persona y mes). */
export function descargarCaja(formato, nombre, filas, modo, { subtitulo = '' } = {}) {
  const porMes = modo === 'mes'
  const titulos = porMes ? ['Nro', 'Carnet', 'Nombre', 'Mes', 'Retroactivo', 'Aporte de la empresa (10 %)'] : ['Nro', 'Carnet', 'Nombre', 'Meses', 'Retroactivo', 'Aporte de la empresa (10 %)']
  const datos = porMes
    ? filas.flatMap(r => r.meses.filter(m => m.cuenta).map(m => ({ r, m }))).sort((a, b) => a.m.per.localeCompare(b.m.per)).map(({ r, m }, i) => [String(i + 1), String(r.f['1.11'] || ''), r.persona.name, `${Mes(m.per)} ${m.per.slice(0, 4)}`, num(m.retro), num(m.caja)])
    : filas.map((r, i) => [String(i + 1), String(r.f['1.11'] || ''), r.persona.name, String(r.n), num(r.retro), num(r.caja)])
  const numericas = new Set([0, 4, 5])
  const titulo = `Retroactivo · Caja de salud · ${porMes ? 'por mes' : 'todo junto'}`
  if (formato === 'pdf') return imprimirPDF({ titulo, subtitulo, titulos, filas: datos, numericas })
  if (formato === 'csv') return descargarCSV(`${nombre}.csv`, titulos, datos)
  return descargarXLSX(`${nombre}.xlsx`, titulos, datos, { hoja: 'Caja', numericas })
}

/* LA LISTA PARA EL CONVENIO SALARIAL (P9): quienes recibieron el incremento, con el haber antes y
   después, y una columna para la firma. El convenio lo arma la empresa; se sube firmado a la OVT. */
export function descargarConvenio(formato, nombre, filas, { subtitulo = '' } = {}) {
  const titulos = ['Nro', 'Carnet', 'Nombre', 'Cargo', 'Haber antes', 'Haber nuevo', 'Firma']
  const datos = filas.filter(r => r.sube && !r.retirado && r.haberDespues > r.haberAntes)
    .map((r, i) => [String(i + 1), String(r.f['1.11'] || ''), r.persona.name, r.persona.cargo || '', num(r.haberAntes), num(r.haberDespues), ''])
  const numericas = new Set([0, 4, 5])
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Convenio salarial · quienes firman', subtitulo, titulos, filas: datos, numericas })
  if (formato === 'csv') return descargarCSV(`${nombre}.csv`, titulos, datos)
  return descargarXLSX(`${nombre}.xlsx`, titulos, datos, { hoja: 'Convenio', numericas })
}

/* El haber se escribe en la ficha como lo escribe la ficha: con coma decimal («5995,50»), porque
   así lo lee (`numero`, igual que planilla.js). Con punto, «5995.5» se leería 59.955. */
export const haberParaFicha = n => (Number.isInteger(Number(n)) ? String(Number(n)) : Number(n).toFixed(2).replace('.', ','))
export const leerHaberFicha = txt => numero(txt)

/* EL HABER NUEVO A LA FICHA: a quien sigue trabajando, recibe el incremento y cuyo haber de la ficha
   es todavía el del último mes del retroactivo. A los demás se los deja como están, con el porqué. */
const bsFicha = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
export function haberesParaLaFicha(filas, colaboradores) {
  const hoy = new Map((colaboradores || []).map(c => [c.id, c]))
  const van = []
  const quedan = []
  for (const r of filas) {
    if (r.retirado || r.haberDespues == null || !(r.haberDespues > r.haberAntes)) continue
    const c = hoy.get(r.persona.id)
    const enFicha = numero(c?.ficha?.['3.65'])
    if (!c || c.status === 'desvinculado') quedan.push({ r, porque: 'ya no está activo' })
    else if (enFicha === r.haberDespues) quedan.push({ r, porque: 'su ficha ya tiene el haber nuevo' })
    else if (enFicha !== r.haberAntes) quedan.push({ r, porque: `su ficha dice ${bsFicha(enFicha || 0)}, no ${bsFicha(r.haberAntes)}: alguien lo cambió` })
    else van.push({ r, antes: enFicha, despues: r.haberDespues })
  }
  return { van, quedan }
}

/* ── LA BOLETA DEL RETROACTIVO ─────────────────────────────────────────────────────────────── */
const bsA = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
export const codigoBoletaRetro = (g, fila) => `RE-${g}-${String(fila.f?.['3.1'] || fila.persona.id).replace(/\s/g, '')}`
export function datosBoletaRetro(fila, { gestion, empresa = {}, enLetras, mesPago }) {
  const f = fila.f || {}
  const ub = fila.ub?.nombres || {}
  const cuenta = String(f['3.91'] || '').replace(/\D/g, '')
  const cuentan = fila.meses.filter(m => m.cuenta)
  /* Los meses que cuentan para esta persona, no los del decreto: quien se fue en septiembre cobra
     «septiembre»; quien no figura en octubre y noviembre, «septiembre y diciembre». */
  const pers = cuentan.map(m => m.per)
  const seguidos = pers.every((p, i) => !i || sumarMeses(pers[i - 1], 1) === p)
  const rango = !pers.length ? '' : pers.length === 1 ? nombreDeMes(pers[0])
    : seguidos ? `${nombreDeMes(pers[0])} a ${nombreDeMes(pers[pers.length - 1])}`
    : pers.map(nombreDeMes).join(', ').replace(/, ([^,]*)$/, ' y $1')
  return {
    periodo: mesPago || `${gestion}-05`, codigo: codigoBoletaRetro(gestion, fila), mes: `retroactivo ${gestion}`,
    empresa: { nombre: empresa.razonSocial || empresa.nombre || 'La empresa', nit: empresa.nit || '', direccion: empresa.direccionLegal || '', logo: empresa.logo || '', corto: (empresa.nombre || 'E').slice(0, 2).toUpperCase() },
    persona: {
      id: fila.persona.id, nombre: fila.persona.name, ci: [f['1.11'], f['1.12']].filter(Boolean).join(' '), codigo: f['3.1'] || '',
      cargo: fila.persona.cargo || f['3.11'] || '', sucursal: ub.sucursal || f['3.8'] || '', ingreso: fechaTxt(f['3.25'] || ''),
      anios: null, dias: null, tiempo: `${cuentan.length} ${cuentan.length === 1 ? 'mes' : 'meses'}${rango ? ` (${rango})` : ''}`, tiempoTitulo: 'Meses del retroactivo', nua: f['3.45'] || '',
      pago: [f['3.88'], f['3.89'], cuenta ? `****${cuenta.slice(-4)}` : ''].filter(Boolean).join(' · '),
    },
    ingresos: [
      fila.difHaber > 0 && { concepto: 'Retroactivo del haber básico', detalle: `${bsA(fila.haberAntes)} → ${bsA(fila.haberDespues)} · ${cuentan.length} ${cuentan.length === 1 ? 'mes' : 'meses'}`, monto: fila.difHaber },
      fila.difBono > 0 && { concepto: 'Retroactivo del bono de antigüedad', detalle: 'por el salario mínimo nuevo', monto: fila.difBono },
    ].filter(Boolean),
    descuentos: [
      fila.gestora > 0 && { concepto: 'Gestora', detalle: 'mes por mes', monto: fila.gestora },
      fila.solidario > 0 && { concepto: 'Aporte Nacional Solidario', detalle: '', monto: fila.solidario },
      fila.rcIva > 0 && { concepto: `RC-IVA (${fila.rc.alicuota} %)`, detalle: fila.rc.usado ? `${bsA(fila.rc.impuesto)} − ${bsA(fila.rc.usado)} de crédito fiscal a su favor` : 'sobre el neto', monto: fila.rcIva },
    ].filter(Boolean),
    nota: fila.rcModo === 'tributaria' && mesPago ? `El RC-IVA de este retroactivo se calcula en la planilla de sueldos de ${nombreDeMes(mesPago)} de ${mesPago.slice(0, 4)}.` : '',
    totalGanado: fila.retro, totalDescuentos: r2(fila.gestora + fila.solidario + fila.rcIva), liquido: fila.liquido, letras: enLetras(fila.liquido),
    yaPagado: [], aPagar: null, porRecuperar: null,
  }
}

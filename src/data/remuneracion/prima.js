/* LA PRIMA ANUAL (Pagos anuales, 10/11/2026).

   Sale de la revisión con Fabiola del 31/10/2026 (sesión 12) y de las decisiones de Israel del
   10/11/2026 sobre el HTML «Prima · Lo que voy a construir · D4 y D5» (v1, v2 y v3):

     D1  LO QUE SOBRA DE LA BOLSA se paga como una segunda prima (contradice el tope de un sueldo
         del art. 57 de la LGT: a validar con Fabiola).
     D2  EL MES DE PAGO se elige al generar, entre los meses con la planilla de sueldos abierta. La
         prima de quien sigue trabajando entra como «otros ingresos» en el RC-IVA de ese mes.
     D3  EL MISMO PORCENTAJE PARA TODOS, sin excepciones por persona.
     D4  SE PUEDE DEJAR FUERA A ALGUNOS RETIRADOS (C), y D4b (A): se elige solo al generar, por
         motivo de retiro (los 10 del catálogo del Ministerio), todos marcados de fábrica. Desde la
         segunda gestión, Souly propone lo que se eligió en la prima anterior.
     D5  LA OVT FIJA (34 columnas, la F12 de Fabiola) y el Excel interno con columnas a elegir,
         recordadas por la empresa (`columnasInternas.js`; también el aguinaldo).
     D6  SE REABRE Y SE RECALCULA mientras no se haya presentado en la OVT.
     EL MES EN QUE NO TRABAJABA: regla fija, sin parámetro. Se promedian los meses que trabajó.
     LA CONFIGURACIÓN guarda solo el cierre de la gestión (diciembre de fábrica).

   LO QUE CAMBIÓ CON LA REVISIÓN DE LOS 35 CASOS (Fabiola, 14/11/2026, S14):
     · SOULY NO CALCULA EL 25 % DE LA UTILIDAD: se escribe el MONTO A REPARTIR que entrega
       contabilidad. Una prima guardada antes con la utilidad se lee como su 25 %.
     · EL CIERRE DE LA GESTIÓN puede ser cualquier mes; los cuatro por rubro quedan como sugeridos.
     · LOS MOTIVOS 4 A 9 NO SE EXCLUYEN: entran como todos y Souly avisa; la empresa decide con su
       asesor legal si los desmarca (lo que citábamos del DS 224 no es una norma clara).
     · AL RETIRADO QUE PRESENTA EL FORMULARIO 110 se le puede no retener el 13 %, persona por
       persona: contabilidad lo declara aparte (caso raro, «para que cuadre mi planilla»).
     · QUIEN YA TRABAJABA Y NO FIGURA en una planilla aprobada de los meses del promedio no se
       calcula: frena el envío, como en el aguinaldo (P6).
     · Se habla de CRÉDITO FISCAL, no de «saldo a favor en bolivianos».

   EL CÁLCULO, paso a paso (lo mismo que muestra la pantalla al tocar una fila):
     1  ¿Entra?           quien está en la planilla de sueldos aprobada del mes de cierre, y quien
                          se retiró en la gestión si su motivo está marcado al generar.
     2  Tiempo            del ingreso (o del inicio de la gestión) al cierre o al retiro, con meses
                          de 30 días y el día de ingreso contado.
     3  El mínimo         administrativo 90 días; obrero 30 días (a validar: «3 meses y 1 día»).
     4  Los tres meses    los tres del cierre; para quien se retiró, los tres hasta su retiro. De
                          las planillas APROBADAS o, si son de antes de Souly, del Excel.
     5  El promedio       la suma de los meses que trabajó ÷ cuántos son.
     6  Al 100 %          promedio × tiempo ÷ 12. El tope es un sueldo, también para el obrero
                          (pregunta 1, a validar: hay una guía que dice 15 días).
     7  La bolsa          el monto a repartir que entrega contabilidad (S14).
     8  El porcentaje     bolsa ÷ la suma al 100 %, cortado a dos decimales, nunca más de 100 %.
     9  La prima          al 100 % × el porcentaje. Sin aportes a la Gestora ni a la Caja.
    10  El RC-IVA         quien sigue trabajando: nada aquí; va como «otros ingresos» en la
                          planilla de sueldos del mes de pago. Quien se retiró: el 13 % directo,
                          usando antes el crédito fiscal que le quedó a favor, si Souly lo tiene.
                          Si presentó el Formulario 110, se le puede no retener (S14).
    11  Líquido pagable   la prima menos lo retenido.

   A VALIDAR CON FABIOLA (Israel: «existe, Souly lo hace así, falta Fabi»): la segunda prima (D1),
   el mes de pago (D2), los retirados por motivo (D4), el promedio del retirado (pregunta 4; ella
   dijo que sin octubre a diciembre «es el finiquito»), el tope del obrero, el mínimo de 90 días, el
   RC-IVA en la tributaria del mes y el 13 % al retirado, y reabrir mientras no se presente (D6). */
import { r2 } from './columnasPlanilla'
import { filaOVT } from './ovt'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'
import { finDePeriodo } from './planilla'
import { ubicacionDe, indiceNodos } from './ubicacion'
import { sucursalDeFicha } from './entidades'
import { TITULOS_OVT_AGUINALDO } from './aguinaldo'

export const LLAVE_CONFIG_PRIMA = 'remuneracion_prima_config'
export const LLAVE_PRIMAS = 'remuneracion_primas'
export const LLAVE_BOLETAS_PRIMA = 'remuneracion_boletas_prima'

/* LA CONFIGURACIÓN: solo el cierre de la gestión, que define los meses del promedio. */
export const CONFIG_PRIMA_INICIAL = { cierre: 12, historial: [] }
export const normalizarConfigPrima = c => ({ ...CONFIG_PRIMA_INICIAL, ...(c || {}), cierre: Number(c?.cierre) >= 1 && Number(c?.cierre) <= 12 ? Number(c.cierre) : 12, historial: c?.historial || [] })
export const CIERRES = {
  12: { t: 'Diciembre', d: 'Comercio, servicios, bancos y seguros. El promedio: octubre, noviembre y diciembre.', fabrica: true },
  3: { t: 'Marzo', d: 'Industria y petroleras. El promedio: enero, febrero y marzo.' },
  6: { t: 'Junio', d: 'Agrícolas, ganaderas y agroindustriales. El promedio: abril, mayo y junio.' },
  9: { t: 'Septiembre', d: 'Mineras. El promedio: julio, agosto y septiembre.' },
}
/* EL CIERRE PUEDE SER CUALQUIER MES (S14): los cuatro de arriba son los sugeridos por rubro. */
const NOMBRES_MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export const nombreCierre = c => CIERRES[c]?.t || NOMBRES_MES[Number(c) - 1] || ''
export const promedioDelCierre = c => [Number(c) - 2, Number(c) - 1, Number(c)].map(m => NOMBRES_MES[(m + 11) % 12].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')
export const MESES_DEL_ANIO = NOMBRES_MES.map((t, i) => ({ c: i + 1, t }))

/* LOS MOTIVOS DE RETIRO DEL MINISTERIO (catálogo de la OVT, libro: «10 Declaraciones y formatos
   oficiales»). Souly los nombra como el Ministerio y nada más: ningún texto propio sobre la causa.
   Del 4 al 9 son las causales del artículo 16 de la LGT. Hay quien sostiene que esos pierden la
   prima, pero no hay una norma clara (Fabiola, S14): entran de fábrica, Souly avisa y la empresa
   decide con su asesor legal si los desmarca al generar. */
export const MOTIVOS_RETIRO = [
  { c: 1, t: 'Retiro voluntario del trabajador' },
  { c: 2, t: 'Vencimiento de contrato' },
  { c: 3, t: 'Conclusión de obra' },
  { c: 4, t: 'Perjuicio material causado con intención en los instrumentos de trabajo' },
  { c: 5, t: 'Revelación de secretos industriales' },
  { c: 6, t: 'Omisiones o imprudencias que afecten a la seguridad o higiene industrial' },
  { c: 7, t: 'Inasistencia injustificada de más de seis días continuos' },
  { c: 8, t: 'Incumplimiento total o parcial del convenio' },
  { c: 9, t: 'Robo o hurto por el trabajador' },
  { c: 10, t: 'Retiro forzoso' },
]
export const TODOS_LOS_MOTIVOS = MOTIVOS_RETIRO.map(m => m.c)
export const nombreMotivo = c => MOTIVOS_RETIRO.find(m => m.c === Number(c))?.t || ''
export const textoMotivo = c => (c ? `${c} · ${nombreMotivo(c)}` : '')
export const MOTIVOS_DISCUTIDOS = [4, 5, 6, 7, 8, 9]
export const esMotivoDiscutido = c => MOTIVOS_DISCUTIDOS.includes(Number(c))
const sinTildes = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
/* EL MOTIVO QUE SOULY YA SABE: el código que guardó la desvinculación (`motivoRetiro`) o, si solo
   guardó el texto, el del catálogo con ese mismo nombre. La ficha ya no tiene este dato (3.41 salió
   el 29/09/2026): si no se sabe, se elige en la fila de la prima. */
export function motivoConocido(c) {
  const n = Number(c?.motivoRetiro)
  if (n >= 1 && n <= 10) return n
  const t = sinTildes(c?.motivoSalida)
  return t ? MOTIVOS_RETIRO.find(m => sinTildes(m.t) === t)?.c || null : null
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const nombreDeMes = per => MESES[Number(per.slice(5, 7)) - 1]
export const Mes = per => `${nombreDeMes(per)[0].toUpperCase()}${nombreDeMes(per).slice(1)}`
export const fechaTxt = iso => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10).split('-').reverse().join('/') : '')
const dos = n => String(n).padStart(2, '0')
const sumarMeses = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }
const esObrero = f => String(f?.['3.12'] || '').toLowerCase().startsWith('obrero')
const MESES_ABR = { Ene: '01', Feb: '02', Mar: '03', Abr: '04', May: '05', Jun: '06', Jul: '07', Ago: '08', Sep: '09', Oct: '10', Nov: '11', Dic: '12' }
/* La fecha de retiro: la desvinculación la guarda como «30 Jun 2026»; también se acepta ISO. */
export function fechaRetiroDe(c) {
  const v = c?.fechaRetiro || c?.salida || ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v
  const [d, m, a] = String(v).split(' ')
  return MESES_ABR[m] && a ? `${a}-${MESES_ABR[m]}-${dos(d)}` : null
}

/* LA GESTIÓN: se nombra por el año en que cierra. Con cierre en diciembre, del 01/01 al 31/12; con
   cierre en junio, del 01/07 del año anterior al 30/06. */
export function rangoGestion(gestion, cierre = 12) {
  const g = Number(gestion)
  const fin = finDePeriodo(`${g}-${dos(cierre)}`)
  const inicio = cierre === 12 ? `${g}-01-01` : `${g - 1}-${dos(cierre + 1)}-01`
  return { inicio, fin, cierre: `${g}-${dos(cierre)}` }
}
export const mesesBase = (gestion, cierre = 12) => { const c = `${gestion}-${dos(cierre)}`; return [sumarMeses(c, -2), sumarMeses(c, -1), c] }
export const mesesHasta = per => [sumarMeses(per, -2), sumarMeses(per, -1), per]

/* PASO 2 · EL TIEMPO, con meses de 30 días y el día de ingreso contado: del 01/02 al 31/12 son 11
   meses; del 01/01 al 15/08, 7 meses y 15 días. El último día de un mes cuenta como el 30. */
const ultimoDia = iso => { const [a, m] = iso.split('-').map(Number); return new Date(a, m, 0).getDate() }
export function tiempoEntre(desde, hasta) {
  if (!desde || !hasta || desde > hasta) return { meses: 0, dias: 0, dec: 0, total: 0 }
  const [a1, m1, d1] = desde.split('-').map(Number)
  const [a2, m2, d2] = hasta.split('-').map(Number)
  const dd1 = Math.min(d1, 30)
  const dd2 = d2 === ultimoDia(hasta) ? 30 : Math.min(d2, 30)
  const total = Math.max(0, (a2 - a1) * 360 + (m2 - m1) * 30 + (dd2 - dd1) + 1)
  return { meses: Math.floor(total / 30), dias: total % 30, dec: total / 30, total }
}
export const textoTiempo = t => `${t.meses} ${t.meses === 1 ? 'mes' : 'meses'}${t.dias ? ` y ${t.dias} ${t.dias === 1 ? 'día' : 'días'}` : ''}`
export const decTxt = n => String(Number(Number(n).toFixed(4))).replace('.', ',')
export const MINIMO = { adm: 90, obr: 30 }

/* ¿SE PUEDE GENERAR? El mes de cierre aprobado, y cada mes del promedio en Souly (aprobado) o, si
   es de antes de Souly, con su Excel subido. */
export function requisitosPrima(gestion, cierre, periodos = {}, previos = {}) {
  const meses = mesesBase(gestion, cierre).map(per => {
    const info = periodos[per]
    if (info?.estado === 'aprobada' && info.congelada) return { per, estado: 'aprobada', personas: (info.congelada.filas || []).length }
    if (info) return { per, estado: 'abierta' }
    if (previos[per]?.filas) return { per, estado: 'previo', personas: Object.keys(previos[per].filas).length }
    return { per, estado: 'falta' }
  })
  const c = meses[2]
  const anio = c.per.slice(0, 4)
  const bloqueo = c.estado !== 'aprobada' ? (periodos[c.per]?.reabierta ? `La planilla de sueldos de ${nombreDeMes(c.per)} de ${anio} se reabrió: la prima espera a que se apruebe de nuevo` : `Primero hay que aprobar la planilla de sueldos de ${nombreDeMes(c.per)} de ${anio}, el mes de cierre`)
    : meses.find(m => m.estado === 'abierta') ? `La planilla de ${nombreDeMes(meses.find(m => m.estado === 'abierta').per)} no está aprobada`
    : meses.find(m => m.estado === 'falta') ? `Falta ${nombreDeMes(meses.find(m => m.estado === 'falta').per)}: es de antes de Souly, súbalo en Excel`
    : ''
  return { meses, bloqueo, puede: !bloqueo }
}

/* LOS MESES DE PAGO QUE SE PUEDEN ELEGIR (D2): los que tienen la planilla de sueldos abierta,
   después del cierre. */
export const mesesDePago = (periodos, gestion, cierre) => Object.keys(periodos || {})
  .filter(per => per > `${gestion}-${dos(cierre)}` && periodos[per].estado !== 'aprobada').sort()

/* EL CRÉDITO FISCAL QUE LE QUEDÓ A FAVOR en el RC-IVA, el que Souly tiene de una persona: el «para
   el mes siguiente» de la última planilla aprobada en la que estuvo. Es crédito fiscal (casilla 693
   del Formulario 110 que no alcanzó a usar), no bolivianos de facturas (Fabiola, S14). */
export function saldoAFavor(id, periodos) {
  const pers = Object.keys(periodos || {}).filter(p => periodos[p].estado === 'aprobada' && periodos[p].congelada).sort().reverse()
  for (const per of pers) {
    const r = (periodos[per].congelada.filas || []).find(x => x.persona.id === id && !x.sinCalculo)
    if (r) return { monto: r2(r.rc?.siguiente || 0), per }
  }
  return { monto: 0, per: null }
}
export const personaLiviana = c => ({ id: c.id, name: c.name, cargo: c.cargo, foto: c.foto, initials: c.initials, color: c.color, email: c.email })

/* LOS RETIRADOS DE LA GESTIÓN: desvinculados con su fecha de retiro dentro de la gestión. */
export function retiradosDeLaGestion(colaboradores, rango, idsCierre = new Set()) {
  return (colaboradores || []).filter(c => c.status === 'desvinculado' && !idsCierre.has(c.id)).map(c => ({ c, retiro: fechaRetiroDe(c) }))
    .filter(x => x.retiro && x.retiro >= rango.inicio && x.retiro <= rango.fin)
}

/* LO QUE SE ELIGE AL GENERAR (D4b), de fábrica: entran todos los retirados, con todos los motivos
   marcados. Lo que se eligió en la prima anterior manda sobre esto (`datosPropuestos`). */
export const DATOS_INICIALES = { monto: '', fechaBalance: '', mesPago: '', retirados: 'entran', motivos: TODOS_LOS_MOTIVOS }
/* EL MONTO A REPARTIR (S14): lo escribe quien genera, como se lo da contabilidad. Una prima guardada
   antes con la utilidad líquida se lee como su 25 %, que es lo que repartía. */
export const montoARepartir = d => {
  if (d?.monto !== undefined && d?.monto !== '') return Number(d.monto) || 0
  if (d?.utilidad !== undefined && d?.utilidad !== '') return r2((Number(d.utilidad) || 0) * 0.25)
  return 0
}
export function datosPropuestos(primas, gestion) {
  const ant = Object.keys(primas || {}).filter(g => g < String(gestion) && !primas[g].segunda && primas[g].datos).sort().reverse()[0]
  if (!ant) return { ...DATOS_INICIALES, recordado: null }
  const d = primas[ant].datos
  return { ...DATOS_INICIALES, retirados: d.retirados || 'entran', motivos: d.motivos || TODOS_LOS_MOTIVOS, recordado: ant }
}

/* PASO 1 A 11 PARA TODA LA EMPRESA. */
export function calcularPrima(gestion, { periodos = {}, colaboradores = [], config, previos = {}, datos = DATOS_INICIALES, motivosElegidos = {},
  nodos = [], sucursalesMinisterio = [], sucursalesGestora = [], cajasSalud = [], bolsaFija = null, sinRetencion = {} }) {
  const cfg = normalizarConfigPrima(config)
  const rango = rangoGestion(gestion, cfg.cierre)
  const base = mesesBase(gestion, cfg.cierre)
  const vacio = { gestion, rango, base, cfg, filas: [], fuera: [], retirados: [], p: null, bolsa: 0, costo: 0, pct: 0, sobra: 0, suma: { al100: 0, prima: 0, rcIva: 0, liquido: 0, personas: 0, tributaria: 0 } }
  const cierre = periodos[base[2]]?.estado === 'aprobada' ? periodos[base[2]].congelada : null
  if (!cierre) return vacio
  const p = cierre.p
  const alicuota = Number(p?.alicuota) || 13
  const filasDe = per => (periodos[per]?.estado === 'aprobada' ? periodos[per].congelada?.filas || null : null)
  const porId = indiceNodos(nodos)
  const hoyDe = id => (colaboradores || []).find(c => c.id === id) || null
  const filas = []
  const fuera = []

  /* LOS MESES DE UNA PERSONA: de la planilla aprobada (por id) o del Excel de antes de Souly (por
     carnet). El mes en que todavía no trabajaba no cuenta: regla fija. */
  const mesesDe = (id, f, ingreso, lista, obs, noFigura) => {
    let falta = false
    const meses = lista.map(per => {
      const noEstaba = ingreso > finDePeriodo(per)
      const incompleto = ingreso.slice(0, 7) === per && ingreso.slice(8, 10) !== '01'
      const fm = filasDe(per)
      if (fm) {
        const r = fm.find(x => x.persona.id === id)
        if (r) return { per, monto: r2(r.totalGanado || 0), origen: 'planilla', fila: r, incompleto }
        if (noEstaba) return { per, monto: 0, origen: 'vacio' }
        // Como en el aguinaldo (A7 y P6, S14): no se calcula y frena el envío.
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
      obs.push(`Falta su total ganado de ${nombreDeMes(per)} de ${per.slice(0, 4)}: súbalo en el Excel de los meses de antes de Souly`)
      return { per, monto: 0, origen: 'falta' }
    })
    meses.forEach(m => { m.cuenta = m.origen === 'planilla' || m.origen === 'previo' })
    meses.forEach(m => { if (m.incompleto && m.cuenta) obs.push(`${Mes(m.per)} es su mes de ingreso, incompleto: cuenta tal cual`) })
    return { meses, falta }
  }

  const armar = ({ persona, f, ref, ub, ovt, gst, caja, tipo, ingreso, retiro, motivo, motivoElegido, retirado, desvinculadoHoy }) => {
    const comun = { persona, f, ref, ub, ovt, gst, caja, tipo, ingreso, retiro, motivo, motivoElegido, retirado }
    if (!ingreso) return { fuera: { ...comun, motivoFuera: 'Falta la fecha de ingreso en su ficha', falta: true } }
    // Paso 2 · El tiempo
    const desde = ingreso > rango.inicio ? ingreso : rango.inicio
    const hasta = retiro && retiro < rango.fin ? retiro : rango.fin
    const tiempo = tiempoEntre(desde, hasta)
    // Paso 3 · El mínimo
    if (tiempo.total < MINIMO[tipo]) {
      return { fuera: { ...comun, tiempo, motivoFuera: `No entra: ${textoTiempo(tiempo)} en la gestión; ${tipo === 'obr' ? 'el obrero necesita 1 mes' : 'el administrativo necesita 3 meses'}` } }
    }
    // Paso 4 · Los tres meses
    const obs = []
    const noFigura = []
    const lista = retirado ? mesesHasta(retiro.slice(0, 7)) : base
    const { meses, falta } = mesesDe(persona.id, f, ingreso, lista, obs, noFigura)
    // Paso 5 · El promedio
    const cuentan = meses.filter(m => m.cuenta)
    const n = cuentan.length
    const suma = r2(cuentan.reduce((s, m) => s + m.monto, 0))
    const promedio = n ? r2(suma / n) : 0
    if (!n && !falta) obs.push('No tiene ningún mes con total ganado')
    if (retirado && !motivo) obs.push('Falta su motivo de retiro: elíjalo en «Quién entra». La OVT lo pide.')
    if (retirado && esMotivoDiscutido(motivo)) obs.push(`Se retiró por el motivo ${motivo}: hay quien sostiene que los motivos del 4 al 9 pierden la prima, pero no hay una norma clara. Entra; si la empresa decide dejarlo fuera, lo desmarca en «Generar» con su asesor legal`)
    // Paso 6 · Al 100 %
    const al100 = falta ? 0 : r2(promedio * tiempo.dec / 12)
    const rcModo = retirado || desvinculadoHoy ? 'directo' : 'tributaria'
    const deSouly = n && cuentan.every(m => m.origen === 'planilla')
    const prom = k => (deSouly ? r2(cuentan.reduce((s, m) => s + (m.fila?.[k] || 0), 0) / n) : null)
    const componentes = { haber: prom('haberGanado'), bono: prom('bono'), bonoProduccion: prom('bonoProduccion'), otrosBonos: prom('otrosBonos') }
    return { fila: { ...comun, entra: true, tiempo, meses, n, suma, promedio, al100, obs, falta, noFigura, rcModo, componentes, desvinculadoHoy } }
  }

  /* QUIEN SIGUE (o seguía al cierre): la gente de la planilla de sueldos aprobada del cierre. */
  for (const ref of cierre.filas || []) {
    const id = ref.persona.id
    const hoy = hoyDe(id)
    const f = ref.f || {}
    const tipo = esObrero(hoy?.ficha) || esObrero(f) ? 'obr' : 'adm'
    const ingreso = /^\d{4}-\d{2}-\d{2}$/.test(f['3.25'] || '') ? f['3.25'] : null
    // Quien se retiró DESPUÉS del cierre cobra igual, con el tiempo hasta el cierre; su RC-IVA va
    // directo, porque ya no está en la planilla de sueldos del mes de pago.
    const desvinculadoHoy = hoy?.status === 'desvinculado'
    const r = armar({ persona: ref.persona, f, ref, ub: ref.ub, ovt: ref.ovt, gst: ref.gst, caja: ref.caja, tipo, ingreso, retiro: null, motivo: null, retirado: false, desvinculadoHoy })
    if (r.fila) filas.push(r.fila); else fuera.push(r.fuera)
  }

  /* QUIEN SE RETIRÓ EN LA GESTIÓN (D4 y D4b): entra si su motivo está marcado al generar; si Souly
     no sabe su motivo, entra y el motivo se elige en su fila. */
  const idsCierre = new Set((cierre.filas || []).map(r => r.persona.id))
  const retirados = retiradosDeLaGestion(colaboradores, rango, idsCierre).map(({ c, retiro }) => {
    const conocido = motivoConocido(c)
    const elegido = Number(motivosElegidos?.[c.id]) || null
    return { c, retiro, motivo: conocido || elegido, motivoElegido: !conocido && !!elegido, conocido: !!conocido }
  })
  const marcados = new Set((datos.motivos || TODOS_LOS_MOTIVOS).map(Number))
  for (const x of retirados) {
    const c = x.c
    const f = c.ficha || {}
    const tipo = esObrero(f) ? 'obr' : 'adm'
    const ingreso = /^\d{4}-\d{2}-\d{2}$/.test(f['3.25'] || '') ? f['3.25'] : null
    const persona = personaLiviana(c)
    const ub = ubicacionDe(c, nodos, porId)
    const comun = { persona, f, ub, ovt: sucursalDeFicha(f['3.55'], sucursalesMinisterio), gst: sucursalDeFicha(f['3.46'], sucursalesGestora), caja: sucursalDeFicha(f['3.50'], cajasSalud), tipo, ingreso, retiro: x.retiro, motivo: x.motivo, motivoElegido: x.motivoElegido, retirado: true }
    comun.ref = { persona, f, ub: comun.ub, ovt: comun.ovt, gst: comun.gst, caja: comun.caja }
    if (datos.retirados === 'no') { fuera.push({ ...comun, motivoFuera: 'No entra: al generar se eligió que no entran los retirados' }); continue }
    if (x.motivo && !marcados.has(x.motivo)) { fuera.push({ ...comun, motivoFuera: `No entra: motivo ${x.motivo}, desmarcado al generar` }); continue }
    const r = armar(comun)
    if (r.fila) filas.push(r.fila); else fuera.push(r.fuera)
  }

  // Pasos 7 y 8 · La bolsa y el porcentaje
  const costo = r2(filas.reduce((s, r) => s + r.al100, 0))
  const monto = montoARepartir(datos)
  const bolsa = bolsaFija != null ? r2(bolsaFija) : r2(monto)
  const pct = costo > 0 ? Math.min(100, Math.floor(bolsa / costo * 10000 + 1e-7) / 100) : 0
  const sobra = pct === 100 ? r2(bolsa - costo) : 0
  // Pasos 9 a 11 · La prima, el RC-IVA y el líquido
  for (const r of filas) {
    r.prima = r.falta ? 0 : r2(r.al100 * pct / 100)
    if (r.rcModo === 'directo' && sinRetencion?.[r.persona.id]) {
      // Presentó el Formulario 110: no se le retiene; contabilidad lo declara aparte (S14).
      r.rc = { alicuota, impuesto: 0, saldo: 0, usado: 0, sinRetencion: true }
      r.rcIva = 0
    } else if (r.rcModo === 'directo') {
      const impuesto = r2(r.prima * alicuota / 100)
      const saldo = saldoAFavor(r.persona.id, periodos)
      const usado = r2(Math.min(impuesto, saldo.monto))
      r.rc = { alicuota, impuesto, saldo: saldo.monto, saldoDe: saldo.per, usado }
      r.rcIva = r2(impuesto - usado)
    } else {
      r.rc = { alicuota, mesPago: datos.mesPago || null }
      r.rcIva = 0
    }
    r.liquido = r2(r.prima - r.rcIva)
  }
  const sumar = k => r2(filas.reduce((s, r) => s + (r[k] || 0), 0))
  const suma = { al100: costo, prima: sumar('prima'), rcIva: sumar('rcIva'), liquido: sumar('liquido'), personas: filas.length, faltan: filas.filter(r => r.falta).length,
    tributaria: filas.filter(r => r.rcModo === 'tributaria' && r.prima > 0).length }
  return { gestion, rango, base, cfg, p, filas, fuera, retirados, monto, bolsa, costo, pct, sobra, suma, alicuota }
}

/* LA FOTO, como en el aguinaldo: la planilla en borrador se calcula contra lo que tomó al generarse
   o al recalcular —la configuración, el Excel de antes de Souly y la gente (de los retirados, toda
   su ficha; del resto, si sigue activo)—. Si algo cambia después, avisa y «Recalcular» lo toma. Lo
   que se elige en la propia prima (monto a repartir, mes de pago, retirados, motivos) no va en la foto:
   cambia en el acto y queda en el historial. */
export function fotoPrima({ cfg, previos = {}, colaboradores = [] }, gestion) {
  const c = normalizarConfigPrima(cfg)
  const rango = rangoGestion(gestion, c.cierre)
  const ret = new Set(retiradosDeLaGestion(colaboradores, rango).map(x => x.c.id))
  return {
    tomada: new Date().toISOString(),
    cfg: c,
    previos,
    colaboradores: colaboradores.filter(x => ret.has(x.id) || x.status !== 'activo')
      .map(x => (ret.has(x.id) ? x : { id: x.id, status: x.status, salida: x.salida, ficha: { '3.12': x.ficha?.['3.12'] } })),
  }
}

export function cambiosPrima(antes, despues) {
  const bsC = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
  const a = new Map(antes.filas.map(r => [r.persona.id, r]))
  const d = new Map(despues.filas.map(r => [r.persona.id, r]))
  const lineas = []
  if (antes.pct !== despues.pct) lineas.push({ id: 'pct', nombre: 'El porcentaje', texto: `${String(antes.pct).replace('.', ',')} % → ${String(despues.pct).replace('.', ',')} %` })
  for (const [id, r] of d) {
    const v = a.get(id)
    if (!v) lineas.push({ id, nombre: r.persona.name, texto: 'entra a la prima' })
    else if (Math.round(v.al100 * 100) !== Math.round(r.al100 * 100)) lineas.push({ id, nombre: r.persona.name, texto: `al 100 % ${bsC(v.al100)} → ${bsC(r.al100)}` })
  }
  for (const [id, v] of a) if (!d.has(id)) lineas.push({ id, nombre: v.persona.name, texto: `sale de la prima: ${despues.fuera.find(x => x.persona.id === id)?.motivoFuera || 'ya no entra'}` })
  return lineas
}

/* LO QUE SE GUARDA AL APROBAR: liviano, como el aguinaldo. */
export function congelarPrima(calc, extra = {}) {
  const liviana = r => ({ ...r, ref: undefined, meses: r.meses?.map(m => ({ ...m, fila: m.fila ? { haberGanado: m.fila.haberGanado, bono: m.fila.bono, bonoProduccion: m.fila.bonoProduccion, otrosBonos: m.fila.otrosBonos } : undefined })) })
  return {
    gestion: calc.gestion, rango: calc.rango, base: calc.base, p: calc.p, cfg: calc.cfg, monto: calc.monto, bolsa: calc.bolsa, costo: calc.costo, pct: calc.pct, sobra: calc.sobra, alicuota: calc.alicuota,
    filas: calc.filas.map(liviana), fuera: calc.fuera.map(liviana), retirados: [], suma: calc.suma,
    refs: Object.fromEntries(calc.filas.map(r => [r.persona.id, r.ref])), ...extra,
  }
}
export function leerCongeladaPrima(cong) {
  return { ...cong, filas: (cong.filas || []).map(r => ({ ...r, ref: cong.refs?.[r.persona.id] || null })) }
}

/* LO QUE LLEGA AL RC-IVA DE SUELDOS (D2): por mes de pago, la prima de quien sigue trabajando, de
   las primas APROBADAS. La planilla de sueldos de ese mes la suma a su ingreso neto como «otros
   ingresos» (Fabiola, 31/10: «agarro otros ingresos de prima, más el total neto»). */
export function otrosIngresosPorMes(primas = {}) {
  const out = {}
  for (const [clave, info] of Object.entries(primas || {})) {
    if (info.estado !== 'aprobada' || !info.congelada || !info.datos?.mesPago) continue
    const per = info.datos.mesPago
    const nombre = info.segunda ? `Segunda prima ${info.de}` : `Prima ${clave}`
    for (const r of info.congelada.filas || []) {
      if (r.rcModo !== 'tributaria' || !(r.prima > 0)) continue
      out[per] = out[per] || {}
      const prev = out[per][r.persona.id]
      out[per][r.persona.id] = { monto: r2((prev?.monto || 0) + r.prima), concepto: prev ? `${prev.concepto} y ${nombre}` : nombre }
    }
  }
  return out
}

/* ── LA PLANILLA DEL MINISTERIO DE LA PRIMA (OVT, «Planillas › Prima») ─────────────────────────

   Fija (D5): 34 columnas, idénticas a las del aguinaldo (libro: la F12 de Pío Rico es igual a la
   F11). Las 24 primeras salen de la fila del cierre (o, para quien se retiró, de su ficha), con la
   fecha y el MOTIVO DE RETIRO, que la OVT pide siempre que hay fecha de retiro. «Total ganado
   después de duodécimas» es la prima que se paga (en la F12, el 16,81 % de cada promedio). */
export const TITULOS_OVT_PRIMA = TITULOS_OVT_AGUINALDO
const num = n => (n === null || n === undefined ? '' : String(Number(r2(Number(n) || 0).toFixed(2))))
export function planillaOVTPrima(filas, p) {
  const salida = filas.map((r, i) => {
    const base = r.ref ? filaOVT(r.ref, p || {}, i + 1) : { valores: Array(24).fill(''), errores: ['no se encontró su fila'], avisos: [] }
    const errores = base.errores.filter(e => !/no se pudo calcular/.test(e))
    if (r.falta) errores.push('falta el total ganado de algún mes')
    if (r.retirado && !r.motivo) errores.push('falta el motivo de retiro: se elige en «Quién entra»')
    const v = [...base.valores.slice(0, 24)]
    if (r.retirado) { v[15] = fechaTxt(r.retiro); v[16] = r.motivo ? String(r.motivo) : '' }
    const c = r.componentes || {}
    const valores = [...v, num(c.haber), num(c.bono), num(c.bonoProduccion), '', '', '', num(c.otrosBonos), num(r.promedio), String(Number(r.tiempo.dec.toFixed(2))), num(r.prima)]
    return { persona: r.persona, valores, errores, avisos: [] }
  })
  return { filas: salida, conErrores: salida.filter(x => x.errores.length), conAvisos: [] }
}
const NUMERICAS_PR = new Set([0, ...Array.from({ length: 10 }, (_, i) => 24 + i)])
export function descargarOVTPrima(formato, nombre, salida, { subtitulo = '' } = {}) {
  const filas = salida.filas.map(x => x.valores)
  if (formato === 'xlsx') return descargarXLSX(`${nombre}.xlsx`, TITULOS_OVT_PRIMA, filas, { hoja: 'Prima', numericas: NUMERICAS_PR })
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Planilla de prima · Ministerio de Trabajo', subtitulo, titulos: TITULOS_OVT_PRIMA, filas, numericas: NUMERICAS_PR })
  return descargarCSV(`${nombre}.csv`, TITULOS_OVT_PRIMA, filas)
}

/* LA PLANILLA INTERNA (D5): las columnas de siempre más las que elija la empresa. */
export const COLUMNAS_FIJAS_PRIMA = [
  { l: 'Nro', n: 1, v: (r, i) => String(i + 1) },
  { l: 'Carnet', v: r => String(r.f['1.11'] || '') },
  { l: 'Nombre', v: r => r.persona.name },
  { l: 'Cargo', v: r => r.persona.cargo || '' },
  { l: 'Ingreso', v: r => fechaTxt(r.ingreso) },
  { l: 'Retiro', v: r => (r.retirado ? `${fechaTxt(r.retiro)}${r.motivo ? ` · motivo ${r.motivo}` : ''}` : '') },
  { l: 'Promedio', n: 1, v: r => num(r.promedio) },
  { l: 'Tiempo (meses)', n: 1, v: r => String(Number(r.tiempo.dec.toFixed(4))) },
  { l: 'Al 100 %', n: 1, v: r => num(r.al100) },
  { l: 'Prima', n: 1, v: r => num(r.prima) },
  { l: 'RC-IVA', n: 1, v: r => num(r.rcIva) },
  { l: 'Líquido pagable', n: 1, v: r => num(r.liquido) },
]

/* ── LA BOLETA DE LA PRIMA ───────────────────────────────────────────────────────────────── */
const bsA = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
export const tituloPrima = (clave, info) => (info?.segunda ? `Segunda prima ${info.de}` : `Prima ${clave}`)
export const codigoBoletaPrima = (clave, fila) => `PR-${clave}-${String(fila.f?.['3.1'] || fila.persona.id).replace(/\s/g, '')}`
export function datosBoletaPrima(fila, { clave, info, pct, empresa = {}, enLetras, mesPago }) {
  const f = fila.f || {}
  const ub = fila.ub?.nombres || {}
  const t = fila.tiempo
  const titulo = tituloPrima(clave, info)
  const cuenta = String(f['3.91'] || '').replace(/\D/g, '')
  const pctTxt = `${String(pct).replace('.', ',')} %`
  return {
    periodo: mesPago || `${String(clave).slice(0, 4)}-12`, codigo: codigoBoletaPrima(clave, fila), mes: titulo.toLowerCase(),
    empresa: { nombre: empresa.razonSocial || empresa.nombre || 'La empresa', nit: empresa.nit || '', direccion: empresa.direccionLegal || '', logo: empresa.logo || '', corto: (empresa.nombre || 'E').slice(0, 2).toUpperCase() },
    persona: {
      id: fila.persona.id, nombre: fila.persona.name, ci: [f['1.11'], f['1.12']].filter(Boolean).join(' '), codigo: f['3.1'] || '',
      cargo: fila.persona.cargo || f['3.11'] || '', sucursal: ub.sucursal || f['3.8'] || '', ingreso: fechaTxt(f['3.25'] || ''),
      anios: null, dias: null, tiempo: textoTiempo(t), tiempoTitulo: 'Tiempo en la gestión', nua: f['3.45'] || '',
      pago: [f['3.88'], f['3.89'], cuenta ? `****${cuenta.slice(-4)}` : ''].filter(Boolean).join(' · '),
    },
    ingresos: [
      { concepto: titulo, detalle: `promedio ${bsA(fila.promedio)} × ${decTxt(t.dec)} ÷ 12 = ${bsA(fila.al100)} al 100 % × ${pctTxt}`, monto: fila.prima },
    ],
    descuentos: fila.rcIva > 0 ? [{ concepto: `RC-IVA (${fila.rc.alicuota} %)`, detalle: fila.rc.usado ? `${bsA(fila.rc.impuesto)} − ${bsA(fila.rc.usado)} de crédito fiscal a su favor` : '', monto: fila.rcIva }] : [],
    nota: fila.rcModo === 'tributaria' && mesPago ? `El RC-IVA de esta prima se calcula en la planilla de sueldos de ${nombreDeMes(mesPago)}.` : '',
    totalGanado: fila.prima, totalDescuentos: fila.rcIva, liquido: fila.liquido, letras: enLetras(fila.liquido),
    yaPagado: [], aPagar: null, porRecuperar: null,
  }
}

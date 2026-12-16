/* EL FORMULARIO 110 Y EL SALDO A FAVOR DEL RC-IVA (Etapa 2, 22/10/2026).

   Sale del HTML «RC-IVA y Formulario 110 · Análisis y propuesta», v1 a v4, aprobado por Israel el
   22/10. Lo que se decidió:

     · EL FLUJO, A Y C JUNTOS. RRHH pide el formulario a quienes pagan RC-IVA; el trabajador lo sube
       desde Mi RC-IVA (web o app) y queda «por verificar», o RRHH lo carga para quien no usa la app
       (gerentes, gente mayor) y queda verificado. Todo cae en un solo Registro por mes, que dice
       quién lo cargó y quién lo verificó. Solo lo verificado entra a la planilla.
     · SE CARGA LA CASILLA 693 (el crédito fiscal que el formulario ya calculó), no el total de las
       facturas. Al lado se muestra a cuánto equivale en facturas, solo para controlar. A validar
       con Fabiola.
     · EL SALDO A FAVOR NO SE GUARDA: sale de la planilla aprobada del mes anterior («dato derivado
       no se guarda»). Lo único que se guarda es el saldo inicial, el que la persona traía antes de
       entrar al sistema, con su certificado.
     · LA UFV SE VE POR PLANILLA: la inicial (cierre del mes anterior) y la final (cierre del mes).
       El saldo que viene del mes anterior se actualiza con las dos.

   LA CASCADA, columna por columna de la planilla tributaria real `[F15]`:

     impuesto neto          = impuesto − 13 % de un mínimo                 (nunca negativo)
     a favor del fisco      = impuesto neto − casilla 693                  (nunca negativo)
     a favor del dependiente= casilla 693 − impuesto neto                  (nunca negativo)
     saldo anterior         = el «para el mes siguiente» de la planilla aprobada del mes anterior,
                              o el saldo inicial registrado para este mes
     mantenimiento de valor = saldo anterior × (UFV final ÷ UFV inicial − 1)
     actualizado            = saldo anterior + mantenimiento
     utilizado              = lo menor entre «a favor del fisco» y el actualizado
     RC-IVA retenido        = a favor del fisco − utilizado              ← lo que se descuenta
     para el mes siguiente  = a favor del dependiente + actualizado − utilizado

   ⚠️ En el prototipo no se manda ningún correo ni aviso de verdad: se registra como se registraría,
   igual que en las boletas. */
import { redondear } from './redondeo'
import { textosArea } from './areaPlanillas'

export const LLAVE_F110 = 'remuneracion_rciva_f110' // { [periodo]: { [personaId]: registro } }
export const LLAVE_SALDOS_INICIALES = 'remuneracion_rciva_saldos_iniciales' // [{ id, personaId, monto, periodo, respaldo, nota, por, cuando }]
export const LLAVE_PEDIDOS_F110 = 'remuneracion_rciva_pedidos' // { [periodo]: { [personaId]: { cuando, por, via } } }
export const LLAVE_CONFIG_RCIVA = 'remuneracion_rciva_config'

/* LA CONFIGURACIÓN DE CADA EMPRESA (v3 del análisis, decisiones 5 y 6): hasta qué día del mes se
   recibe el formulario, si el respaldo es obligatorio y cuántos días antes salen los
   recordatorios. El 20 es el plazo que comentó ChatGPT `[F35]`; cada empresa lo cambia.
   EL RESPALDO, OPCIONAL DE FÁBRICA (decisión C8, 03/11/2026): Fabiola contó que RRHH recibe el
   formulario firmado en papel y lo archiva; la foto o el PDF no hace falta. Quien quiera exigirlo lo
   cambia en RC-IVA › Configuración. */
export const CONFIG_RCIVA_INICIAL = { diaLimite: 20, respaldo: 'opcional', recordatorios: [5, 1], aviso: true }
export const normalizarConfigRcIva = c => ({
  ...CONFIG_RCIVA_INICIAL, ...(c || {}),
  recordatorios: Array.isArray(c?.recordatorios) ? c.recordatorios : CONFIG_RCIVA_INICIAL.recordatorios,
})

/* El día límite del mes de una planilla, como fecha. */
export function limiteDe(periodo, cfg) {
  const dia = String(Math.min(28, Math.max(1, Number(cfg?.diaLimite) || 20))).padStart(2, '0')
  return `${periodo}-${dia}`
}

/* Los recordatorios de un mes, como fechas: «5 días antes», «1 día antes» del límite. */
export function recordatoriosDe(periodo, cfg) {
  const lim = limiteDe(periodo, cfg)
  return (normalizarConfigRcIva(cfg).recordatorios || [])
    .map(n => { const d = new Date(`${lim}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - Number(n)); return d.toISOString().slice(0, 10) })
    .sort()
}

/* Lo que equivale en facturas una casilla 693: el crédito es el 13 % de lo facturado. Solo para
   controlar: no se guarda. */
export const enFacturas = (casilla, alicuota = 13) => redondear((Number(casilla) || 0) / (alicuota / 100))

/* EL ESTADO DE UN FORMULARIO EN UN MES:
     sin           nadie lo cargó
     porVerificar  lo subió el trabajador; RRHH tiene que mirarlo
     verificado    lo cargó RRHH, o RRHH lo verificó: entra a la planilla
     aplicado      la planilla del mes ya está aprobada: no se toca más
     rechazado     RRHH lo rechazó con un motivo (29/10/2026): la persona lo ve en Mi RC-IVA y lo
                   sube de nuevo. Para pedirlo cuenta como sin presentar. */
export function estadoF110(reg, aprobada = false) {
  if (!reg) return 'sin'
  if (reg.rechazado) return 'rechazado'
  if (!reg.verificado) return 'porVerificar'
  return aprobada ? 'aplicado' : 'verificado'
}
export const ESTADOS_F110 = {
  sin: { t: 'Sin presentar', chip: 'gris' },
  porVerificar: { t: 'Por verificar', chip: 'revision' },
  verificado: { t: 'Verificado', chip: 'aprobada' },
  aplicado: { t: 'Aplicado', chip: 'aprobada' },
  rechazado: { t: 'Rechazado', chip: 'borrador' },
}

/* LA CASCADA DEL MES. `base` es lo que ya calcula `rcIvaSinFacturas` (neto, sujeto, impuesto,
   crédito de un mínimo). Sin formulario ni saldo anterior da lo mismo que antes. */
export function rcIvaDelMes(base, { casilla693 = 0, anterior = 0, ufvInicial = null, ufvFinal = null } = {}) {
  const impuestoNeto = redondear(Math.max(0, base.impuesto - base.credito))
  const f110 = redondear(Number(casilla693) || 0)
  const aFavorFisco = redondear(Math.max(0, impuestoNeto - f110))
  const aFavorDependiente = redondear(Math.max(0, f110 - impuestoNeto))
  const ant = redondear(Number(anterior) || 0)
  // Sin las dos UFV no se puede actualizar el saldo: la planilla no se aprueba (v4, punto 3).
  const sinUfv = ant > 0 && !(ufvInicial > 0 && ufvFinal > 0)
  const mantenimiento = ant > 0 && !sinUfv ? redondear(ant * (ufvFinal / ufvInicial - 1)) : 0
  const actualizado = redondear(ant + mantenimiento)
  const utilizado = redondear(Math.min(aFavorFisco, actualizado))
  const retenido = redondear(aFavorFisco - utilizado)
  const siguiente = redondear(aFavorDependiente + actualizado - utilizado)
  return { ...base, impuestoNeto, f110, aFavorFisco, aFavorDependiente, anterior: ant, mantenimiento, actualizado, utilizado, rcIva: retenido, siguiente, sinUfv, ufvInicial, ufvFinal }
}

/* DE DÓNDE SALE EL SALDO ANTERIOR DE UNA PERSONA en el mes `per`: el «para el mes siguiente» de la
   planilla aprobada del mes anterior, MÁS el saldo inicial registrado para este mes (lo que traía
   antes del sistema). Lo normal es uno u otro —Saldos a favor no deja cargar un saldo inicial a
   quien ya estuvo en la planilla aprobada anterior—, pero si se cargó mientras ese mes estaba
   abierto y después se aprobó, se suman: un saldo registrado nunca se pierde en silencio. */
export function saldoAnteriorDe(personaId, filasMesAnterior, saldosIniciales, per) {
  const r = (filasMesAnterior || []).find(x => x.persona.id === personaId && !x.sinCalculo)
  const ini = (saldosIniciales || []).find(s => s.personaId === personaId && s.periodo === per)
  const dePlanilla = r ? (r.rc?.siguiente ?? 0) : 0
  const inicial = ini ? Number(ini.monto) || 0 : 0
  return { monto: redondear(dePlanilla + inicial), de: r && ini ? 'ambos' : r ? 'planilla' : ini ? 'inicial' : null, inicial: ini || null }
}

/* El aviso para pedir el formulario, para copiar y pegar en WhatsApp a quien no tiene correo. Sin
   montos, con el enlace que pide entrar. En usted y con la firma del área (28/10/2026). */
export function avisoF110({ nombre, mes, limite, empresa, area = textosArea('') }) {
  const saludo = nombre ? `Hola, ${nombre.split(' ')[0]}.` : 'Hola.'
  const dia = limite ? limite.split('-').reverse().slice(0, 2).join('/') : ''
  return `${saludo} Si tiene facturas para descargar el RC-IVA de ${mes}, suba su Formulario 110 hasta el ${dia}. Ingrese con su usuario: ${typeof window !== 'undefined' ? window.location.origin : ''}/mi-espacio/rc-iva\nSi no usa la app, entréguelo ${area.a}.${empresa ? `\n${empresa} · ${area.firma}` : ''}`
}

/* LOS MOVIMIENTOS DEL SALDO EN UN MES (29/10/2026, opción B de «Saldos a favor · Propuestas del
   desglose»). La cascada de arriba, contada como movimientos con signo y el saldo que queda después
   de cada uno: lo que entra (saldo inicial, actualización con la UFV, lo que sobró del formulario) y
   lo que sale (lo que se usó para el RC-IVA del mes). No guarda nada: sale de la fila de la planilla
   («dato derivado no se guarda»). Sirve igual para un mes aprobado y para el que está abierto. */
export function movimientosDelMes(r, inicial = null) {
  const rc = r?.rc
  if (!rc) return null
  const ini = inicial ? redondear(Number(inicial.monto) || 0) : 0
  const desde = redondear(Math.max(0, (rc.anterior || 0) - ini))
  let saldo = desde
  const movs = []
  const sumar = (tipo, monto, extra = {}) => { saldo = redondear(saldo + monto); movs.push({ tipo, monto: redondear(monto), saldo, ...extra }) }
  if (ini > 0) sumar('inicial', ini, { inicial })
  if (rc.mantenimiento) sumar('ufv', rc.mantenimiento, { ufvInicial: rc.ufvInicial, ufvFinal: rc.ufvFinal })
  if ((rc.aFavorDependiente || 0) > 0) sumar('sobro', rc.aFavorDependiente, { f110: rc.f110, impuesto: rc.impuestoNeto })
  if ((rc.utilizado || 0) > 0) sumar('uso', -rc.utilizado)
  return { desde, hasta: rc.siguiente ?? saldo, movs, retenido: r.rcIva ?? rc.rcIva ?? 0, rc }
}

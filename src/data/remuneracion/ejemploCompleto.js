/* PLANILLAS Y SALARIOS, LLENO (24/12/2026): lo que carga «Datos de la demo › Cargar datos de ejemplo»
   para que todas las pantallas de Remuneración se vean funcionando.

   NO HAY MONTOS ESCRITOS A MANO: se recorre el año mes por mes y cada planilla se calcula y se congela
   con las mismas funciones que usan las pantallas (`calcularMes`, `calcularPrima`, `calcularRetroactivo`,
   `calcularAguinaldo`). Queda así, contando desde el mes de hoy:
     · Doce meses aprobados con sus boletas publicadas, y el mes de hoy en borrador, listo para revisar.
     · La prima del año pasado (pagada en marzo), el retroactivo (pagado en mayo) y, desde diciembre,
       el aguinaldo. De enero a abril se cobró el haber y el mínimo de antes del incremento.
     · Bonos, descuentos, préstamos, anticipos, quincena, Formulario 110, saldos, bajas médicas,
       maternidad, retiros, quinquenios, jubilados y vacaciones, cada uno en varios estados.

   LAS UFV Y LAS PERSONAS SON INVENTADAS: sirven para la demo, no para declarar. */
import { calcularMes, congelar, fotoDeEntradas } from './mes'
import { finDePeriodo, datosDeFicha } from './planilla'
import { mesAnterior, mesSiguiente, nombreMes } from './periodos'
import { cerrarPeriodos } from './guardarPeriodos'
import { SMN_INICIAL } from './parametrosGenerales'
import { ESCALA_INICIAL, MULTIPLICADOR_INICIAL } from './bonos'
import { APORTE_GESTORA_INICIAL, TOPE_INICIAL, TRAMOS_SOLIDARIO_INICIAL } from './descuentos'
import { ALICUOTA_INICIAL } from './rcIva'
import { APORTE_CAJA_INICIAL, APORTE_PATRONAL_GESTORA_INICIAL } from './aportesPatronales'
import { CADENA_INICIAL } from './aprobacion'
import { CONFIG_NOVEDADES_INICIAL } from './novedades'
import { CONFIG_RETIROS_INICIAL, LLAVE_CONFIG_RETIROS, LLAVE_QUINQUENIOS, LLAVE_RETIROS, conRetiros } from './retiros'
import { CONFIG_VACACIONES_INICIAL, LLAVE_CONFIG_VACACIONES, LLAVE_VACACIONES, normalizarConfigVacaciones } from './vacaciones'
import { LLAVE_APORTES_ESPECIALES } from './aportesEspeciales'
import { SUCURSALES_MINISTERIO_INICIAL, SUCURSALES_GESTORA_INICIAL, CAJAS_SALUD_INICIAL } from './entidades'
import { LLAVE_BONOS_EMPRESA, LLAVE_MONTOS_BONOS, MES_VACIO, bonosDeEjemplo, normalizarBono, personasDelBono, repartoDeCarga, sumarMeses } from './bonosEmpresa'
import {
  LLAVE_ANTICIPOS_PUNTUALES, LLAVE_CONFIG_DESCUENTOS, LLAVE_DESCUENTOS_EMPRESA, LLAVE_INDIVIDUALES, LLAVE_MONTOS_DESCUENTOS,
  LLAVE_PRESTAMOS, LLAVE_QUINCENA_CAMBIOS, LLAVE_QUINCENA_MES, LLAVE_QUINCENA_PAGOS, anticipoQuincena, descuentosDeEjemplo, normalizarDescuento,
} from './descuentosEmpresa'
import { LLAVE_F110, LLAVE_PEDIDOS_F110, LLAVE_SALDOS_INICIALES } from './formulario110'
import { LLAVE_AREA_PLANILLAS } from './areaPlanillas'
import { LLAVE_BOLETAS } from './boletas'
import { LLAVE_AGUINALDOS, LLAVE_BOLETAS_AGUINALDO, LLAVE_MESES_PREVIOS, calcularAguinaldo, congelarAguinaldo, requisitos } from './aguinaldo'
import { DATOS_INICIALES, LLAVE_BOLETAS_PRIMA, LLAVE_PRIMAS, calcularPrima, congelarPrima, otrosIngresosPorMes } from './prima'
import { LLAVE_BOLETAS_RETRO, LLAVE_RETROACTIVOS, LLAVE_RETRO_PREVIOS, calcularRetroactivo, congelarRetro, datosIniciales, haberParaFicha, leerHaberFicha, juntarOtrosIngresos, otrosIngresosRetro } from './retroactivo'
import { LLAVE_BAJAS, LLAVE_MATERNIDAD, LLAVE_SEPELIOS, calcularBaja, montoSubsidio, sumarDias, sumarMesesIso } from './subsidios'
import { indiceNodos, ubicacionDe } from './ubicacion'
import { ocupantesDe } from '../organigramaData'
import { retirosDeEjemplo, IDS_RETIROS_EJEMPLO } from './retirosEjemplo'
import { vacacionesDeEjemplo } from './vacacionesEjemplo'
import { jubiladosDeEjemplo, IDS_JUBILADOS_EJEMPLO } from './jubiladosEjemplo'

const QUIEN = 'Ximena Gutiérrez Choque'
const APRUEBA = 'Juan Pérez Gómez'
const PCT_INCREMENTO = 5
const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100
const ts = (fecha, hora = '10:00') => `${fecha}T${hora}:00-04:00`
const iso = f => new Date(f).toISOString()

/* LO QUE LE FALTA A LA FICHA de los 59 de ejemplo (carnet, Gestora, Caja, banco): sin eso, la planilla
   del Ministerio y el archivo del banco salían con huecos. Solo se completa lo vacío, nunca lo escrito. */
const MUJERES = new Set([2, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 24, 25, 27, 29, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 63])
const LUGARES = [['Oriente', 'Casa Matriz Equipetrol', '02 · Santa Cruz'], ['Occidente', 'Sucursal Sopocachi', '01 · La Paz'], ['Valles', 'Sucursal El Prado', '03 · Cochabamba']]
const BANCOS = ['Banco Unión', 'Banco Mercantil Santa Cruz', 'Banco Nacional de Bolivia']
export function conFichaCompleta(c) {
  if (c.status === 'desvinculado' || !((c.id >= 1 && c.id <= 59) || c.id === 63)) return c
  const [nombre, ap = '', am = ''] = c.name.split(' ')
  const [regional, sucursal, codigo] = LUGARES[c.id % 3]
  const base = {
    '1.1': nombre, '1.4': ap, '1.5': am, '1.14': 'Bolivia', '1.10': 'Documento nacional de identidad', '1.11': String(5200000 + c.id * 7919), '1.12': ['SC', 'LP', 'CB'][c.id % 3],
    '1.21': `19${84 + (c.id % 15)}-0${1 + (c.id % 9)}-1${c.id % 9}`, '1.23': 'Bolivia', '1.24': 'si', '1.27': MUJERES.has(c.id) ? 'F · Femenino' : 'M · Masculino', '1.29': 'Soltero(a)', ...(c.email && c.id !== 37 ? { '3.22': c.email } : {}),
    '3.7': regional, '3.8': sucursal, '3.3': 'Institucional', '3.5': c.depto, '3.12': 'Administrativo', '3.32': '1 · Tiempo indefinido', '3.33': '1 · Escrito',
    '3.43': 'si', '3.44': 'Gestora Pública', '3.45': `${3000 + c.id}-${1000 + c.id * 13}`, '3.46': codigo, '3.47': 'D · Dependiente', '3.48': 'no',
    '3.49': 'si', '3.50': '1 · Caja Nacional de Salud (C.N.S.)', '3.55': `0${codigo}`, '3.56': 'si', '3.67': 'Mensual', '3.68': 'Mensual',
    '3.73': 'si', '3.74': 'si', '3.77': 'no', '3.81': 'si', '3.83': 'no',
    '3.88': 'Transferencia bancaria', '3.89': BANCOS[c.id % 3], '3.90': 'Caja de ahorro', '3.91': `10-${100000 + c.id * 317}`, '3.93': 'BOB · Boliviano', '3.95': 'si',
  }
  const ficha = { ...base }
  for (const [k, v] of Object.entries(c.ficha || {})) if (v !== '' && v != null) ficha[k] = v
  return { ...c, ficha }
}

/* Las novedades de cada mes: pocas personas, siempre las mismas para el mismo mes. */
function novedadesDe(per, ids) {
  const m = Number(per.slice(5)) + Number(per.slice(0, 4))
  const out = {}
  const poner = (i, x) => { const id = ids[(m * 7 + i * 5) % ids.length]; if (id !== undefined) out[id] = { ...(out[id] || {}), ...x } }
  poner(0, { he: '8' }); poner(1, { he: '12' }); poner(2, { he: '4', dom: '8' }); poner(3, { rn: '16' }); poner(4, { hen: '6' })
  poner(5, { faltas: '1' }); poner(6, { atraso: '45' }); poner(7, { atraso: '90' }); poner(8, { lsg: '2' }); poner(9, { he: '6', atraso: '20' })
  return out
}

/* La UFV del último día de cada mes: inventada, sube parejo hasta cerrar con el mes de hoy. */
function ufvsDe(meses) {
  let v = 3.01
  return meses.map(per => { v = Math.round(v * 1.0068 * 100000) / 100000; return { fecha: finDePeriodo(per), valor: v, usadaEn: null } }).reverse()
}

/* TODO LO QUE HAY QUE ESCRIBIR. `leer(llave, defecto)` da lo guardado de la configuración de la empresa
   (tasas, porcentajes): eso se respeta. Devuelve la gente y las llaves con su contenido. */
export function remuneracionDeEjemplo({ hoy, colaboradores: crudos, nodos, organigrama, empresa = {}, leer = (k, d) => d }) {
  const M = hoy.slice(0, 7)
  const anio = Number(M.slice(0, 4))
  const primero = sumarMeses(M, -12)
  const meses = Array.from({ length: 13 }, (_, i) => sumarMeses(primero, i))
  const { nombre, razonSocial, nit, direccionLegal, logo } = empresa || {}
  const deEmpresa = { empresa: { nombre, razonSocial, nit, direccionLegal, logo } }
  const pasado = f => (f > hoy ? hoy : f) // nada queda fechado después de hoy
  const cfgVac = leer(LLAVE_CONFIG_VACACIONES, CONFIG_VACACIONES_INICIAL)

  /* ── LA GENTE ── */
  const reemplazo = new Set([...IDS_RETIROS_EJEMPLO, ...IDS_JUBILADOS_EJEMPLO])
  const eRet = retirosDeEjemplo({ mesAbierto: M, smnLista: leer('remuneracion_smn', SMN_INICIAL), cfgRetiros: leer(LLAVE_CONFIG_RETIROS, {}), cfgVac })
  const eJub = jubiladosDeEjemplo(hoy)
  const colaboradores = [...crudos.filter(c => !reemplazo.has(c.id)).map(conFichaCompleta), ...[...eRet.personas, ...eJub.personas].map(c => ({ ...c, ficha: { ...c.ficha, '3.22': c.email } }))]
  const activos = colaboradores.filter(c => c.status !== 'desvinculado')
  const conRet = conRetiros(colaboradores, eRet.retiros)
  const porId = indiceNodos(nodos)
  const items = activos.map(c => ({ persona: c, ub: ubicacionDe(c, nodos, porId), puesto: (organigrama?.cargos || []).find(x => ocupantesDe(x).includes(c.id)) || null }))
  const hay = id => activos.some(c => c.id === id)

  /* ── EL INCREMENTO DEL AÑO: hasta abril, el haber y el mínimo de antes ── */
  const anioAlza = M >= `${anio}-05` ? anio : anio - 1
  const pagaDesde = `${anioAlza}-05`
  const conRetro = primero <= `${anioAlza}-01`
  const antesDelAlza = c => {
    const haber = Number(c.ficha?.['3.65'])
    if (!conRetro || !haber || (c.ficha?.['3.25'] || '') >= `${pagaDesde}-01`) return c
    return { ...c, ficha: { ...c.ficha, '3.65': haberParaFicha(r2(haber / (1 + PCT_INCREMENTO / 100))) } }
  }
  const genteAntes = colaboradores.map(antesDelAlza)
  const smnLista = leer('remuneracion_smn', SMN_INICIAL)
  const smnAntes = smnLista.filter(x => x.desde < `${anioAlza}-01-01`)
  const smnDelAnio = smnLista.find(x => x.desde <= `${anioAlza}-12-31`)?.valor || 3300

  const guardados = {
    baseAnio: leer('remuneracion_base_calculo', { base: 360 }).base, baseMes: leer('remuneracion_base_mes', { base: 30 }).base,
    smn: smnLista, multiplicadores: leer('remuneracion_multiplicador_antiguedad', MULTIPLICADOR_INICIAL), escalas: leer('remuneracion_escala_antiguedad', ESCALA_INICIAL),
    gestora: leer('remuneracion_aporte_gestora', APORTE_GESTORA_INICIAL), topes: leer('remuneracion_tope_aportes', TOPE_INICIAL), solidario: leer('remuneracion_tramos_solidario', TRAMOS_SOLIDARIO_INICIAL),
    alicuotas: leer('remuneracion_alicuota_rciva', ALICUOTA_INICIAL), cajaPatronal: leer('remuneracion_aporte_caja', APORTE_CAJA_INICIAL), gestoraPatronal: leer('remuneracion_aporte_patronal_gestora', APORTE_PATRONAL_GESTORA_INICIAL),
    clasificaciones: [{ codigo: '5', desde: `${primero}-01` }], aportesEspeciales: eJub.lista,
    novedadesConfig: leer('remuneracion_config_novedades', CONFIG_NOVEDADES_INICIAL), retiros: eRet.retiros, configRetiros: leer(LLAVE_CONFIG_RETIROS, CONFIG_RETIROS_INICIAL),
  }

  /* ── BONOS Y DESCUENTOS, desde hace tres meses ── */
  const desde = sumarMeses(M, -3)
  const ultimos = [3, 2, 1, 0].map(n => sumarMeses(M, -n))
  const bonosEmpresa = bonosDeEjemplo(desde, nodos).map(normalizarBono)
  const montosBonos = {}
  for (const per of ultimos) {
    const delMes = {}
    for (const b of bonosEmpresa.filter(x => x.calculo === 'mes')) {
      const gente = personasDelBono(b, items, porId)
      const reparto = repartoDeCarga(b, gente, organigrama)
      const resps = [...new Set([...reparto.values()].map(x => x.resp).filter(Boolean))]
      const cuando = iso(ts(pasado(`${per}-22`)))
      const montos = Object.fromEntries(gente.map((it, i) => [it.persona.id, String(450 + ((it.persona.id * 37 + Number(per.slice(5)) * 53 + i) % 12) * 50)]))
      delMes[b.id] = { ...MES_VACIO, montos, cargadoPor: Object.fromEntries(gente.map(it => [it.persona.id, reparto.get(it.persona.id)?.resp ? 'Lucía Fernández Romero' : QUIEN])),
        // El mes abierto llega enviado y sin aceptar: es lo que RRHH tiene que revisar.
        envios: Object.fromEntries(resps.map(id => [id, { estado: per === M ? 'enviado' : 'aceptado', cuando, respaldo: { nombre: `ventas-${per}.pdf`, tipo: 'application/pdf' }, aprobo: 'Andrés Montenegro Lagos' }])),
        historial: [{ cuando, quien: 'Lucía Fernández Romero', que: `Envió los montos de ${nombreMes(per)}` }] }
    }
    montosBonos[per] = delMes
  }
  const eDesc = descuentosDeEjemplo(desde, nodos)
  const descuentosEmpresa = eDesc.descuentos.map(normalizarDescuento)
  guardados.descuentosConfig = eDesc.config
  const montosDescuentos = { ...eDesc.montos }
  ultimos.slice(1).forEach((per, i) => {
    const uno = [3, 8, 14][i], dos = [6, 12, 18][i]
    montosDescuentos[per] = {
      'd-perdidas': { ...MES_VACIO, montos: { [uno]: '180', 75: '60' }, cargadoPor: { [uno]: QUIEN, 75: QUIEN } },
      'd-atrasos': { ...MES_VACIO, montos: { [dos]: '45' }, cargadoPor: { [dos]: QUIEN } },
    }
  })
  const pr = (id, personaId, capital, cuotas, per, motivo, estado = 'activo') => ({ id, personaId, capital, cuotas, desde: per, otorgado: `${per}-03`, motivo, respaldo: { nombre: 'solicitud-prestamo.pdf', tipo: 'application/pdf' },
    ...(estado === 'activo' ? { aprobo: 'Andrés Montenegro' } : {}), pagos: [], estado, historial: [{ cuando: iso(ts(`${per}-03`)), quien: QUIEN, que: 'Registró el préstamo' }] })
  const prestamos = [
    ...eDesc.prestamos,
    pr('pr-ej1', 10, 9000, 10, sumarMeses(M, -5), 'Refacción de vivienda'),
    pr('pr-ej2', 17, 2400, 6, sumarMeses(M, -8), 'Estudios'),
    pr('pr-ej3', 6, 3000, 4, sumarMeses(M, -3), 'Compra de computadora'),
  ].filter(x => hay(x.personaId))
  const individuales = [...eDesc.individuales, { id: 'in-ej1', personaId: 12, motivo: 'Celular de la empresa extraviado', categoria: 'otros', monto: 1200, cuotas: 4, desde: sumarMeses(M, -1), respaldo: { nombre: 'acta-celular.pdf', tipo: 'application/pdf' }, estado: 'activo', historial: [] }].filter(x => hay(x.personaId))
  const punt = (id, personaId, per, d, pedido, aprobado, motivo, estado) => ({ id, personaId, fecha: pasado(`${per}-${d}`), per, pedido, aprobado, motivo, estado,
    historial: [{ cuando: iso(ts(pasado(`${per}-${d}`))), quien: QUIEN, que: estado === 'aprobado' ? `Aprobó el anticipo por Bs ${aprobado}` : estado === 'rechazado' ? 'Rechazó el anticipo' : 'Lo registró' }] })
  const puntuales = [
    punt('an-ej1', 9, sumarMeses(M, -1), '08', 1500, 1500, 'Emergencia familiar', 'aprobado'), punt('an-ej2', 16, sumarMeses(M, -1), '10', 2000, 1000, 'Viaje', 'aprobado'),
    punt('an-ej3', 13, M, '05', 1200, 1200, 'Gastos de fin de año', 'aprobado'), punt('an-ej4', 21, M, '10', 900, null, 'Reparación del auto', 'pendiente'),
    punt('an-ej5', 71, M, '12', 5000, null, 'Matrícula universitaria', 'pendiente'), punt('an-ej6', 28, M, '06', 9000, null, 'Compra personal', 'rechazado'),
  ].filter(x => hay(x.personaId))

  /* ── LA QUINCENA, pagada los días 15 ── */
  const quincenaMes = hay(20) ? { [M]: { 20: { tipo: 'monto', valor: 2500 } } } : {}
  const quincenaPagos = {}
  const estaEn = (c, per) => (c.ficha?.['3.25'] || '') <= `${per}-15` && !eRet.retiros.some(r => r.personaId === c.id && r.fechaRetiro < `${per}-15`)
  for (const per of meses) {
    if (`${per}-15` > hoy) continue
    const base = conRetro && per < pagaDesde ? genteAntes : colaboradores
    const montos = {}
    for (const c of base) {
      if (c.status !== 'activo' || !estaEn(c, per)) continue
      const { monto } = anticipoQuincena(datosDeFicha(c), quincenaMes[per]?.[c.id])
      if (monto > 0) montos[c.id] = monto
    }
    quincenaPagos[per] = { fecha: `${per}-15`, quien: QUIEN, cuando: iso(ts(`${per}-15`)), montos, total: r2(Object.values(montos).reduce((a, x) => a + x, 0)), personas: Object.keys(montos).length }
  }

  /* ── RC-IVA: los formularios de quienes ganan más, los saldos que traían y la UFV ── */
  const conRcIva = activos.filter(c => Number(c.ficha?.['3.65']) >= 9000 && !reemplazo.has(c.id))
  const f110 = {}
  const pedidos = {}
  for (const per of meses) {
    const reg = {}
    conRcIva.filter(c => (c.ficha['3.25'] || '') <= finDePeriodo(per)).forEach((c, i) => {
      const dia = pasado(`${per}-${String(8 + (i % 11)).padStart(2, '0')}`)
      if (per === M && i % 5 === 4) return // falta que lo presente
      if (per !== M && (i + Number(per.slice(5))) % 6 === 0) return
      const casilla693 = r2(Math.min(9000, Number(c.ficha['3.65']) * (0.03 + (i % 4) * 0.025)))
      const propio = { casilla693, respaldo: { nombre: `formulario-110-${per}.pdf`, tipo: 'application/pdf' }, cargo: 'trabajador', por: c.name, cuando: iso(ts(dia)) }
      const visto = { por: QUIEN, cuando: iso(ts(dia, '16:00')) }
      if (per === M && i % 5 === 2) reg[c.id] = { ...propio, verificado: null }
      else if (per === M && i === 3) reg[c.id] = { ...propio, verificado: null, rechazado: { motivo: 'El formulario no tiene firma', ...visto } }
      else reg[c.id] = { ...propio, verificado: visto }
    })
    f110[per] = reg
  }
  pedidos[M] = Object.fromEntries(conRcIva.filter(c => !f110[M][c.id]).map(c => [c.id, { cuando: iso(ts(pasado(`${M}-15`))), por: QUIEN, via: 'app' }]))
  const saldosIniciales = [[1, 420.5], [28, 1850], [71, 960]].filter(([id]) => hay(id)).map(([personaId, monto]) => ({
    id: `si-ej${personaId}`, personaId, monto, periodo: primero, respaldo: { nombre: 'planilla-tributaria-anterior.pdf', tipo: 'application/pdf' }, nota: 'Saldo que traía del sistema anterior', por: QUIEN, cuando: iso(ts(`${primero}-05`)) }))
  let ufvs = ufvsDe([mesAnterior(primero), ...meses])

  /* ── EL AÑO, MES POR MES ── */
  const idsNov = activos.filter(c => !reemplazo.has(c.id) && c.id !== 76).map(c => c.id)
  const periodos = {}
  const ajustes = {}
  const boletas = {}
  const primas = {}
  const boletasPrima = {}
  const retros = {}
  const boletasRetro = {}
  const aguinaldos = {}
  const boletasAguinaldo = {}
  const previos = {}
  const comunes = { sucursalesMinisterio: leer('remuneracion_sucursales_ministerio', SUCURSALES_MINISTERIO_INICIAL), sucursalesGestora: leer('remuneracion_sucursales_gestora', SUCURSALES_GESTORA_INICIAL), cajasSalud: leer('remuneracion_cajas_salud', CAJAS_SALUD_INICIAL) }
  const cadena = CADENA_INICIAL
  const paso = cadena.pasos[0].nombre
  const aprobado = (generada, cuando, bitacora) => ({
    estado: 'aprobada', generada: iso(generada), por: QUIEN, cadena, envioId: 10, envioPor: QUIEN, pasoActual: 0, aprobaciones: [{ paso: 0, quien: APRUEBA, cuando: iso(cuando) }], aprobada: iso(cuando), aprobadaPor: APRUEBA,
    bitacora: [{ cuando: iso(cuando), quien: APRUEBA, que: `Aprobó: quedó congelada` }, { cuando: iso(cuando.replace(/T\d\d/, 'T09')), quien: QUIEN, que: 'Envió la planilla a aprobación', detalle: [`Cadena: ${paso}`] }, { cuando: iso(generada), quien: QUIEN, que: bitacora }],
  })
  const vistas = (filas, cuando, cada) => ({
    meta: { modo: 'aprobar', publicada: iso(cuando), por: APRUEBA, aviso: true },
    personas: Object.fromEntries((filas || []).filter((r, i) => !r.sinCalculo && i % cada !== 0).map((r, i) => [r.persona.id, { vista: iso(cuando.replace(/T\d\d/, 'T18')), ...(i % 2 ? { descargada: iso(cuando.replace(/T\d\d/, 'T19')) } : {}) }])),
  })

  for (const per of meses) {
    const viejo = conRetro && per < pagaDesde
    const gente = viejo ? genteAntes : colaboradores
    const params = viejo ? { ...guardados, smn: smnAntes.length ? smnAntes : smnLista } : guardados
    const cierre = pasado(finDePeriodo(per))

    /* La prima del año pasado se reparte en marzo, con diciembre ya aprobado. */
    const g = String(anio - 1)
    if (per === `${anio}-03` && periodos[`${g}-12`]?.estado === 'aprobada') {
      for (const x of [`${g}-10`, `${g}-11`]) {
        previos[x] = { filas: Object.fromEntries(periodos[`${g}-12`].congelada.filas.filter(r => r.f?.['1.11'] && (r.f['3.25'] || '') <= finDePeriodo(x)).map(r => [String(r.f['1.11']).trim(), r.haber || r.totalGanado || 0])),
          subido: iso(ts(`${per}-04`)), por: QUIEN, archivo: 'Totales ganados antes de Souly.xlsx' }
      }
      const datos = { ...DATOS_INICIALES, monto: '260000', fechaBalance: `${anio}-02-27`, mesPago: per }
      const calc = calcularPrima(g, { periodos, colaboradores: conRet, previos, datos, nodos, ...comunes })
      if (calc.filas.length) {
        const cuando = ts(`${per}-12`)
        primas[g] = { ...aprobado(ts(`${per}-05`), cuando, 'Generó la prima'), datos, motivosElegidos: {}, congelada: congelarPrima(calc, deEmpresa), presentada: iso(ts(`${per}-20`)), presentadaPor: QUIEN }
        boletasPrima[g] = vistas(calc.filas, cuando, 6)
      }
    }
    /* El retroactivo se paga en mayo: el incremento rige desde enero. */
    if (conRetro && per === pagaDesde) {
      const datos = { ...datosIniciales(String(anioAlza)), smnNuevo: String(smnDelAnio), pct: String(PCT_INCREMENTO), fechaLimite: `${per}-31`, mesPago: per }
      const calc = calcularRetroactivo(String(anioAlza), { periodos, colaboradores: conRetiros(genteAntes, eRet.retiros), previos: {}, datos, guardados: { ...guardados, smn: smnAntes.length ? smnAntes : smnLista }, nodos, ...comunes })
      if (calc.filas.length) {
        const cuando = ts(`${per}-14`)
        const fichas = {}
        for (const r of calc.filas) {
          const a = leerHaberFicha(genteAntes.find(c => c.id === r.persona.id)?.ficha?.['3.65']), d = leerHaberFicha(colaboradores.find(c => c.id === r.persona.id)?.ficha?.['3.65'])
          if (a && d && a !== d) fichas[r.persona.id] = { antes: a, despues: d }
        }
        retros[anioAlza] = { ...aprobado(ts(`${per}-07`), cuando, 'Generó el retroactivo'), datos, congelada: congelarRetro(calc, deEmpresa), presentada: iso(ts(`${per}-25`)), presentadaPor: QUIEN,
          fichas: { cuando: iso(ts(`${per}-15`)), por: QUIEN, desde: `${pagaDesde}-01`, personas: fichas } }
        boletasRetro[anioAlza] = vistas(calc.filas, cuando, 5)
      }
    }
    /* El aguinaldo, con noviembre aprobado: se paga antes del 20 de diciembre. */
    if (per === `${per.slice(0, 4)}-12` && requisitos(per.slice(0, 4), periodos, previos).puede) {
      const ag = per.slice(0, 4)
      const calc = calcularAguinaldo(ag, { periodos, colaboradores: conRet, previos })
      const cuando = ts(pasado(`${per}-14`))
      aguinaldos[ag] = { ...aprobado(ts(pasado(`${per}-09`)), cuando, 'Generó la planilla de aguinaldo'), congelada: congelarAguinaldo(calc, deEmpresa) }
      boletasAguinaldo[ag] = vistas(calc.filas, cuando, 4)
    }

    const enElMes = idsNov.filter(id => { const f = gente.find(c => c.id === id)?.ficha; return f?.['3.65'] && (f['3.25'] || '') <= `${per}-01` })
    ajustes[per] = { quitados: [], agregados: [], ajustes: novedadesDe(per, enElMes) }
    const entradas = { colaboradores: gente, guardados: params, ...comunes, bonosEmpresa, montosBonos, descuentosEmpresa, montosDescuentos, prestamos, individuales, puntuales, quincenaMes, quincenaPagos,
      f110, saldosIniciales, ufvs, otrosIngresos: juntarOtrosIngresos(otrosIngresosPorMes(primas), otrosIngresosRetro(retros)) }
    if (per === M) {
      const generada = iso(ts(pasado(`${per}-20`)))
      periodos[per] = { estado: 'borrador', generada, por: QUIEN, foto: { ...fotoDeEntradas(entradas, per), tomada: generada }, bitacora: [{ cuando: generada, quien: QUIEN, que: 'Generó la planilla' }] }
      continue
    }
    const calc = calcularMes(per, { ...entradas, nodos, organigrama, delMes: ajustes[per], periodos })
    const cuando = ts(cierre, '15:00')
    const pago = `${mesSiguiente(per)}-10`
    // El último mes aprobado todavía tiene declaraciones por presentar; los de antes, todo.
    const claves = per === mesAnterior(M) ? ['ovt', 'sip'] : ['ovt', 'sip', 'ans', 'trib', 'caja']
    periodos[per] = { ...aprobado(ts(`${per}-24`), cuando, 'Generó la planilla'), congelada: congelar(calc, deEmpresa),
      presentaciones: Object.fromEntries(claves.map(k => [k, { fecha: pasado(pago), por: QUIEN, cuando: iso(ts(pasado(pago))) }])) }
    boletas[per] = vistas(calc.filas, cuando, per === mesAnterior(M) ? 3 : 9)
    ufvs = ufvs.map(v => ([finDePeriodo(mesAnterior(per)), finDePeriodo(per)].includes(v.fecha) && !v.usadaEn ? { ...v, usadaEn: `Planilla de ${nombreMes(per)}` } : v))
  }

  /* ── SUBSIDIOS ── */
  const cfgSub = leer('remuneracion_subsidios_config', undefined)
  const h = (f, que) => ({ cuando: iso(ts(f)), quien: QUIEN, que })
  const baja = (id, personaId, tipo, dHoy, dias, estado, cert = true) => {
    const d1 = sumarDias(hoy, dHoy), d2 = sumarDias(d1, dias - 1)
    const b = { id, personaId, tipo, desde: d1, hasta: d2, estado: estado === 'curso' ? 'porPresentar' : estado, certificado: cert ? { nombre: 'certificado-incapacidad.pdf', tipo: 'application/pdf' } : null, creada: iso(ts(d1)), por: QUIEN, historial: [h(d1, 'Registró la baja')] }
    if (estado === 'presentada' || estado === 'devuelta') b.presentada = sumarDias(d2, 5)
    if (estado === 'devuelta') b.devuelta = { monto: calcularBaja(b, colaboradores.find(c => c.id === personaId), cfgSub).monto, fecha: sumarDias(d2, 25) }
    return b
  }
  const bajas = [baja('ba-ej1', 12, 'comun', -75, 10, 'devuelta'), baja('ba-ej2', 11, 'maternidad', -125, 90, 'devuelta'), baja('ba-ej3', 20, 'comun', -40, 7, 'presentada'), baja('ba-ej4', 74, 'comun', -20, 8, 'porPresentar', false), baja('ba-ej5', 15, 'comun', -3, 12, 'curso')].filter(b => hay(b.personaId))
  const nac = sumarDias(hoy, -110)
  const entrega = (k, per) => ({ quien: QUIEN, cuando: iso(ts(pasado(`${per}-12`))), monto: montoSubsidio(k, cfgSub) })
  const control = sumarDias(hoy, -50)
  const maternidad = [
    { id: 'ma-ej1', demo: true, personaId: 75, beneficiaria: null, hijos: 1, controlDesde: 5, fechaControl: control, inicio5: control, fpp: sumarMesesIso(control, 4), nacimiento: null, natalidad: null,
      entregas: { [control.slice(0, 7)]: entrega('prenatal', control.slice(0, 7)) }, creada: iso(ts(control)), por: QUIEN, historial: [h(control, 'Registró el embarazo')] },
    { id: 'ma-ej2', personaId: 11, beneficiaria: null, hijos: 1, controlDesde: 5, fechaControl: sumarMesesIso(nac, -4), inicio5: sumarMesesIso(nac, -4), fpp: nac, nacimiento: nac, natalidad: { monto: montoSubsidio('natalidad', cfgSub), fecha: sumarDias(nac, 6), forma: 'Transferencia' },
      entregas: Object.fromEntries([-4, -3, -2, -1, 0, 1, 2].map(n => { const per = sumarMeses(nac.slice(0, 7), n); return [per, entrega(n < 0 ? 'prenatal' : 'lactancia', per)] }).filter(([per]) => per < M)),
      creada: iso(ts(sumarMesesIso(nac, -4))), por: QUIEN, historial: [h(sumarDias(nac, 6), 'Registró el nacimiento y la natalidad'), h(sumarMesesIso(nac, -4), 'Registró el embarazo')] },
  ].filter(x => hay(x.personaId))

  const vacEj = vacacionesDeEjemplo({ hoy, cfg: normalizarConfigVacaciones(cfgVac), previos: [] })

  return {
    colaboradores,
    llaves: {
      remuneracion_periodos: cerrarPeriodos(periodos), remuneracion_planillas: ajustes, remuneracion_planillas_anuladas: [], remuneracion_ufv: ufvs,
      remuneracion_clasificacion_laboral: guardados.clasificaciones, [LLAVE_AREA_PLANILLAS]: 'Recursos Humanos',
      [LLAVE_BONOS_EMPRESA]: bonosEmpresa, [LLAVE_MONTOS_BONOS]: montosBonos,
      [LLAVE_DESCUENTOS_EMPRESA]: descuentosEmpresa, [LLAVE_MONTOS_DESCUENTOS]: montosDescuentos, [LLAVE_CONFIG_DESCUENTOS]: eDesc.config, [LLAVE_PRESTAMOS]: prestamos, [LLAVE_INDIVIDUALES]: individuales,
      [LLAVE_ANTICIPOS_PUNTUALES]: puntuales, [LLAVE_QUINCENA_MES]: quincenaMes, [LLAVE_QUINCENA_CAMBIOS]: [], [LLAVE_QUINCENA_PAGOS]: quincenaPagos,
      [LLAVE_F110]: f110, [LLAVE_PEDIDOS_F110]: pedidos, [LLAVE_SALDOS_INICIALES]: saldosIniciales,
      [LLAVE_BOLETAS]: boletas, [LLAVE_PRIMAS]: primas, [LLAVE_BOLETAS_PRIMA]: boletasPrima, [LLAVE_RETROACTIVOS]: retros, [LLAVE_BOLETAS_RETRO]: boletasRetro, [LLAVE_RETRO_PREVIOS]: {},
      [LLAVE_AGUINALDOS]: aguinaldos, [LLAVE_BOLETAS_AGUINALDO]: boletasAguinaldo, [LLAVE_MESES_PREVIOS]: previos,
      [LLAVE_BAJAS]: bajas, [LLAVE_MATERNIDAD]: maternidad, [LLAVE_SEPELIOS]: [], [LLAVE_APORTES_ESPECIALES]: eJub.lista, remuneracion_aportes_ahora_no: {},
      [LLAVE_RETIROS]: eRet.retiros, [LLAVE_QUINQUENIOS]: eRet.quinquenios, [LLAVE_VACACIONES]: [...eRet.movsVac, ...vacEj],
    },
  }
}

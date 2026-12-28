/* LOS BONOS DE LA EMPRESA (Etapa 2, 17/10/2026).

   Los bonos que la empresa decide pagar, aparte de los de ley (el de antigüedad vive en
   `bonos.js` y en Parámetros › Bonos de ley). Lo decidido con Israel sobre el HTML «Bonos de la
   empresa · Análisis y propuesta», versiones 4 a 7:

     · Viven en el menú «Bonos»: «Catálogo de bonos» (crear, asignar, ver el costo) y «Carga
       mensual» (cargar lo que cambia cada mes, como las comisiones). Así desde el 20/10/2026:
       antes se llamaban «Bonos de la empresa» y «Montos del mes».
     · TODO BONO VA AL TOTAL GANADO: cotiza a la Gestora y a la Caja y entra al RC-IVA. No hay
       interruptor «cotizable» (Ley 065, libro F31).
     · TODO BONO VA A «OTROS BONOS Y PAGOS» (reunión con Fabiola, 19/10/2026). Hasta entonces cada
       bono elegía entre esa columna y «Bono producción»; ya no se elige. «Bono producción» es una
       columna fija de la planilla del Ministerio: sigue en el archivo, en 0. La planilla interna
       muestra cada bono por su nombre.
     · Se prorratea solo por DÍAS PAGADOS (ingreso o salida en el mes). Todo lo que depende de
       Asistencia —faltas, atrasos, «faltas = 0»— queda en pausa hasta que exista ese módulo.
     · Se aprueba con la planilla (la opción A): no tiene un circuito propio.

   TRES FORMAS DE CALCULARSE:
     fijo   un monto en bolivianos, igual todos los meses          → se prorratea por días pagados
     pct    un porcentaje del haber básico del contrato            → se prorratea por días pagados
     mes    un monto que se carga cada mes (comisiones, premios)   → NO se prorratea: el monto
            cargado ya es lo que corresponde

   CUÁNDO CORRE y A QUIÉN LE TOCA: ver `TERMINA` y `CRITERIOS`, más abajo. */

import { redondear } from './redondeo'
import { coincide } from './ubicacion'
import { cabezaDe, ocupanteDe, ocupantesDe } from '../organigramaData'

export const LLAVE_BONOS_EMPRESA = 'remuneracion_bonos_empresa'
export const LLAVE_MONTOS_BONOS = 'remuneracion_bonos_montos'

export const CALCULOS = {
  fijo: { label: 'Monto fijo', corto: 'Fijo', ayuda: 'El mismo monto todos los meses. Se prorratea por días pagados.' },
  pct: { label: '% del haber básico', corto: '% haber', ayuda: 'Un porcentaje del haber básico del contrato. Se prorratea por días pagados.' },
  // «Variable» y no «Monto del mes» (20/10/2026): repetía el nombre de la sección donde se carga.
  mes: { label: 'Variable', corto: 'Variable', ayuda: 'Cambia cada mes, como una comisión: se carga en «Carga mensual». No se prorratea.' },
}

/* La columna de la planilla del Ministerio a la que van todos los bonos de la empresa. */
export const COLUMNA_BONOS = 'Otros bonos y pagos'

/* CUÁNDO CORRE (20/10/2026, v8 del HTML): primero el «desde», después «¿termina?».
   «Sí, tiene fin» se escribe como último mes o como cantidad de meses, pero se guarda solo el
   último mes (`hasta`): la cantidad se calcula. Los bonos guardados como 'meses' se leen igual. */
export const TERMINA = {
  siempre: 'No, es indefinido',
  rango: 'Sí, tiene fin',
  unaVez: 'Solo ese mes',
}
export const mesesEntre = (desde, hasta) => {
  const [a1, m1] = desde.split('-').map(Number), [a2, m2] = hasta.split('-').map(Number)
  return (a2 - a1) * 12 + (m2 - m1) + 1
}

/* El mes que sigue a «per», o el que está «n» meses después. */
export function sumarMeses(per, n) {
  const [a, m] = per.split('-').map(Number)
  const t = a * 12 + (m - 1) + n
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`
}

/* El último mes en que corre el bono, o '' si es indefinido. */
export function hastaDe(v = {}) {
  if (!v.desde) return ''
  if (v.tipo === 'unaVez') return v.desde
  if (v.tipo === 'rango') return v.hasta || ''
  if (v.tipo === 'meses') return Number(v.meses) >= 1 ? sumarMeses(v.desde, Number(v.meses) - 1) : ''
  return ''
}

/* ── A QUIÉN LE TOCA (20/10/2026, sobre el HTML «Bonos · Ejemplo de mejora», v9) ──────────────

   Tres modos: TODA LA EMPRESA, SEGÚN ORGANIZACIÓN o SOLO CON NOMBRE. Y un cuarto desde el
   08/12/2026, DESDE UN EXCEL: una lista fija que se sube en un archivo. Va aparte, en
   `asignacion.excel` = { personas, archivo, fecha, quien, conSi, corregidas } (ver `subirLista.jsx`),
   para que pasar de un modo a otro no mezcle la lista del Excel con la de «solo con nombre».
   Las excepciones (con nombre, excluidas) no se aplican a esa lista: se cambia la lista misma. En «según Organización» la
   regla son CRITERIOS con los niveles de Organización, en sus dos ejes:
     dónde trabaja      regional · sucursal · centro de trabajo
     en la estructura   unidad de negocio · unidad organizacional · cargo · nivel de mando · tipo de cargo
   DENTRO DE UN CRITERIO LOS VALORES SE SUMAN («Oriente o Valles»); ENTRE CRITERIOS SE CRUZAN
   («Gerencia de Ventas y Oriente»). La unidad organizacional incluye a las de adentro, igual que
   en los filtros de la planilla. Sobre eso, excepciones: personas sumadas con nombre y excluidas.

   LOS CARGOS EXTERNOS NUNCA ENTRAN: no generan planilla (`mes.js`, `cargoExternoDe`).

   Se guardan ids de nodos —y del catálogo de niveles de mando—, no nombres: renombrar una unidad
   en Organización no rompe el bono. El cargo se guarda por su nombre, como lo filtra la planilla:
   quien todavía no ocupa un cuadro del organigrama lo trae escrito en su ficha. */
export const CRITERIOS = [
  { key: 'regional', eje: 'donde', label: 'Regional' },
  { key: 'sucursal', eje: 'donde', label: 'Sucursal' },
  { key: 'centro', eje: 'donde', label: 'Centro de trabajo' },
  { key: 'negocio', eje: 'estructura', label: 'Unidad de negocio' },
  { key: 'unidad', eje: 'estructura', label: 'Unidad organizacional' },
  { key: 'cargo', eje: 'estructura', label: 'Cargo' },
  { key: 'nivelMando', eje: 'estructura', label: 'Nivel de mando' },
  { key: 'tipoCargo', eje: 'estructura', label: 'Tipo de cargo' },
]
export const TIPOS_CARGO_BONO = [{ id: 'colaborador', nombre: 'Regular' }, { id: 'staff', nombre: 'Staff' }]

/* LOS CRITERIOS SALEN DE ORGANIZACIÓN (21/10/2026, HTML «Bonos · Elegir personas», v4).
   Organización deja a cada empresa renombrar sus niveles («Agencia», «Sede»), agregar propios
   («Distrito»), ordenarlos y apagarlos. La lista fija de arriba no se enteraba: una empresa con
   agencias veía «Sucursal» y un nivel propio no se podía usar. Ahora los criterios de lugar y de
   estructura son los niveles ENCENDIDOS de la empresa, con su nombre y en su orden, y debajo los
   del cargo, que no dependen de la estructura.
   La clave de cada criterio es la del nivel; la de la regional sigue siendo 'regional' para que
   los bonos guardados antes no cambien. */
const NIVELES_NO_CRITERIO = ['empresa', 'cargo', 'puesto']
export const claveDeTipo = tipo => (tipo === 'region' ? 'regional' : tipo)
export const tipoDeClave = key => (key === 'regional' ? 'region' : key)
export const CRITERIOS_CARGO = [
  { key: 'cargo', eje: 'cargo', label: 'Cargo' },
  { key: 'nivelMando', eje: 'cargo', label: 'Nivel de mando' },
  { key: 'tipoCargo', eje: 'cargo', label: 'Tipo de cargo' },
]
/* `tipos` es la lista de niveles de la empresa (Organización), ya saneada y en orden. */
export function criteriosDe(tipos) {
  const deOrg = (tipos || [])
    .filter(t => (t.eje === 'fisica' || t.eje === 'organizacional') && !NIVELES_NO_CRITERIO.includes(t.key) && !t.sinVista)
    .map(t => ({ key: claveDeTipo(t.key), tipo: t.key, eje: t.eje, label: t.label, plural: t.plural || t.label, on: !!t.fijo || t.on !== false, propio: !TIPOS_BASE_CLAVES.includes(t.key), anidable: !!t.anidable }))
  return [...deOrg, ...CRITERIOS_CARGO.map(c => ({ ...c, on: true }))]
}
const TIPOS_BASE_CLAVES = ['region', 'sucursal', 'centro', 'negocio', 'unidad']
const criteriosVacios = () => Object.fromEntries(CRITERIOS.map(c => [c.key, []]))
export const ASIGNACION_VACIA = { modo: 'org', criterios: criteriosVacios(), personas: [], excluidas: [] }

/* LA CARGA DE LOS MONTOS (20/10/2026, v10 del HTML). Solo para los bonos variables.
     modo          'rrhh' | 'responsables'
     sugerencia    de dónde sale el responsable de cada persona, según el organigrama:
                   'jefe' (el jefe inmediato) · 'jefe2' (el jefe del jefe) · 'unidad' (quien encabeza su unidad)
     cambios       { idPersona: idResponsable | 'rrhh' }  lo cambiado a mano sobre la sugerencia.
                   La sugerencia NO se guarda: se calcula, y sigue al organigrama si cambia.
     propio        quién carga el monto de alguien que es responsable en este bono: 'rrhh' | 'superior'
     diaLimite     día del mes hasta el que los responsables tienen que enviar
     pideRespaldo  el responsable no puede enviar sin adjuntar el respaldo firmado: PDF, imagen o Word
                   (20/10/2026: antes solo PDF; Israel pidió aceptar otros documentos)
     aprobacion    { activa, personaId }: un superior aprueba antes de que llegue a RRHH */
export const CARGA_RRHH = { modo: 'rrhh', sugerencia: 'jefe', cambios: {}, propio: 'rrhh', diaLimite: 25, pideRespaldo: false, aprobacion: { activa: false, personaId: null } }
export const SUGERENCIAS = {
  jefe: 'El jefe inmediato',
  jefe2: 'El jefe del jefe',
  unidad: 'Quien encabeza su unidad',
}

export const bonoNuevo = () => ({
  id: `b${Date.now().toString(36)}`,
  nombre: '',
  descripcion: '',
  calculo: 'fijo',
  monto: '',
  pct: '',
  vigencia: { tipo: 'siempre', desde: '', hasta: '' },
  asignacion: ASIGNACION_VACIA,
  carga: CARGA_RRHH,
  estado: 'activo',
})

/* LOS BONOS GUARDADOS ANTES DEL 20/10 se leen igual: la regla de un valor por nivel pasa a una
   lista, «toda la empresa» pasa a su modo, la vigencia «por meses» pasa a «hasta» (el último mes
   se calcula una vez), y los responsables con su lista de personas pasan a cambios a mano. */
export function normalizarBono(b) {
  if (!b) return b
  const a = b.asignacion || {}
  let asignacion
  if (!a.modo) {
    const crit = criteriosVacios()
    for (const [k, v] of Object.entries(a.regla || {})) if (v && crit[k]) crit[k] = [v]
    const hayCrit = Object.values(crit).some(l => l.length)
    asignacion = { modo: a.todos ? 'todos' : !hayCrit && (a.personas || []).length ? 'nombre' : 'org', criterios: crit, personas: a.personas || [], excluidas: a.excluidas || [] }
  } else {
    asignacion = { ...a, criterios: { ...criteriosVacios(), ...(a.criterios || {}) }, personas: a.personas || [], excluidas: a.excluidas || [] }
  }
  const v = b.vigencia || {}
  const vigencia = v.tipo === 'meses' ? { tipo: 'rango', desde: v.desde, hasta: hastaDe(v) } : { tipo: v.tipo || 'siempre', desde: v.desde || '', hasta: v.hasta || '' }
  const c = b.carga || {}
  let cambios = c.cambios || {}
  if (!c.cambios && Array.isArray(c.responsables)) {
    cambios = {}
    for (const r of c.responsables) for (const id of r.ven || []) cambios[id] = r.personaId
  }
  const carga = { ...CARGA_RRHH, ...c, cambios, aprobacion: { ...CARGA_RRHH.aprobacion, ...(c.aprobacion || {}) } }
  delete carga.responsables
  return { descripcion: '', ...b, asignacion, vigencia, carga }
}

/* ¿El bono corre en este mes? */
export function vigenteEn(bono, periodo) {
  if (bono.estado !== 'activo') return false
  const v = bono.vigencia || {}
  if (v.desde && periodo < v.desde) return false
  const hasta = hastaDe(v)
  return !hasta || periodo <= hasta
}

/* ¿Esta persona cumple este criterio? `it` lleva `persona`, `ub` (su lugar en Organización) y
   `puesto` (el cuadro del organigrama que ocupa, si ocupa alguno). */
function cumple(key, valores, it, porId) {
  if (!valores?.length) return true
  if (key === 'unidad') {
    for (const v of valores) if (it.ub && coincide(it.ub, { unidad: v }, porId)) return true
    return false
  }
  if (key === 'cargo') return valores.includes(it.puesto?.nombre || it.persona.cargo)
  if (key === 'nivelMando') return valores.includes(it.puesto?.grado)
  if (key === 'tipoCargo') return valores.includes(it.puesto?.tipo || 'colaborador')
  // Cualquier nivel de Organización, también los propios: en qué nodo de ese nivel está.
  return valores.includes(it.ub?.tipos?.[tipoDeClave(key)] ?? it.ub?.[key])
}

// Las claves con valores, sean de la lista de siempre o de un nivel propio de la empresa.
const clavesUsadas = a => Object.keys(a?.criterios || {}).filter(k => (a.criterios[k] || []).length)
export const hayCriterios = a => clavesUsadas(a).length > 0
export const esExterno = it => it.puesto?.tipo === 'outsourcing'

/* ¿Le toca a esta persona? */
export function leToca(bono, it, porId) {
  if (esExterno(it)) return false
  const a = normalizarBono(bono).asignacion
  const id = it.persona.id
  if (a.modo === 'excel') return (a.excel?.personas || []).includes(id)
  if (a.excluidas.includes(id)) return false
  if (a.modo === 'todos') return true
  if (a.personas.includes(id)) return true
  if (a.modo === 'nombre' || !hayCriterios(a)) return false
  return clavesUsadas(a).every(k => cumple(k, a.criterios[k], it, porId))
}

/* Cuántos cumplen la regla, sin las excepciones: para decir «Gerencia de Ventas · 410». */
export function cumplenLaRegla(bono, items, porId) {
  const a = normalizarBono(bono).asignacion
  if (a.modo !== 'org' || !hayCriterios(a)) return []
  return items.filter(it => !esExterno(it) && clavesUsadas(a).every(k => cumple(k, a.criterios[k], it, porId)))
}

export const personasDelBono = (bono, items, porId) => items.filter(it => leToca(bono, it, porId))

/* ── QUIÉN CARGA A CADA PERSONA ────────────────────────────────────────────────────────────────

   El jefe sale del organigrama: el cuadro de la persona reporta a otro cuadro, y lo carga quien
   ocupa ese cuadro. Si el cuadro está VACANTE, la persona no tiene jefe y la carga RRHH (se avisa).
   Nadie se carga a sí mismo: quien es responsable en este bono y además lo cobra, lo carga RRHH o
   su propio superior, según `propio`. */
const cuadroDe = (personaId, org) => (org?.cargos || []).find(c => ocupantesDe(c).includes(personaId)) || null
const cuadroPorId = (id, org) => (org?.cargos || []).find(c => c.id === id) || null
function jefeDeCuadro(cuadro, org, saltos = 1) {
  let c = cuadro
  for (let i = 0; i < saltos; i++) c = c && cuadroPorId(c.reportaA, org)
  return c ? ocupanteDe(c) : null
}
export function jefeSugerido(personaId, sugerencia, org) {
  const c = cuadroDe(personaId, org)
  if (!c) return null
  if (sugerencia === 'jefe2') return jefeDeCuadro(c, org, 2)
  if (sugerencia === 'unidad') {
    const cabeza = cabezaDe(c.unidadId, org)
    const quien = cabeza && cabeza.id !== c.id ? ocupanteDe(cabeza) : jefeDeCuadro(c, org, 1)
    return quien === personaId ? null : quien
  }
  return jefeDeCuadro(c, org, 1)
}

/* EL REPARTO: para cada persona del bono, quién la carga (`resp`: id o null = RRHH) y por qué
   (`origen`: 'organigrama' · 'mano' · 'sinJefe' · 'propio' · 'rrhh'). */
export function repartoDeCarga(bono, gente, org) {
  const b = normalizarBono(bono)
  const mapa = new Map()
  if (b.calculo !== 'mes' || b.carga.modo !== 'responsables') {
    for (const it of gente) mapa.set(it.persona.id, { resp: null, origen: 'rrhh' })
    return mapa
  }
  const { cambios, sugerencia, propio } = b.carga
  for (const it of gente) {
    const id = it.persona.id
    const cambio = cambios[id]
    if (cambio === 'rrhh') mapa.set(id, { resp: null, origen: 'mano' })
    else if (cambio != null && cambio !== id) mapa.set(id, { resp: cambio, origen: 'mano' })
    else {
      const j = jefeSugerido(id, sugerencia, org)
      mapa.set(id, j && j !== id ? { resp: j, origen: 'organigrama' } : { resp: null, origen: 'sinJefe' })
    }
  }
  // El monto de quien también es responsable en este bono.
  const responsables = new Set([...mapa.values()].map(x => x.resp).filter(Boolean))
  for (const it of gente) {
    const id = it.persona.id
    if (!responsables.has(id) || cambios[id] != null) continue
    if (propio === 'rrhh') mapa.set(id, { resp: null, origen: 'propio' })
    else {
      const sup = jefeSugerido(id, 'jefe', org)
      mapa.set(id, sup && sup !== id ? { resp: sup, origen: 'propio' } : { resp: null, origen: 'propio' })
    }
  }
  return mapa
}

/* Los responsables de un bono, con cuántos carga cada uno y de dónde salió. */
export function responsablesDe(reparto) {
  const por = new Map()
  for (const [id, x] of reparto) {
    if (!x.resp) continue
    const r = por.get(x.resp) || { personaId: x.resp, ven: [], mano: false }
    r.ven.push(id)
    if (x.origen === 'mano') r.mano = true
    por.set(x.resp, r)
  }
  return [...por.values()]
}

/* Los bonos variables que esta persona carga o aprueba (para su Mi espacio). */
export function bonosQueCarga(bonos, colaboradorId, items, org, porId) {
  if (!colaboradorId) return []
  return (bonos || []).map(normalizarBono).filter(b => b.estado === 'activo' && b.calculo === 'mes' && b.carga.modo === 'responsables'
    && responsablesDe(repartoDeCarga(b, personasDelBono(b, items, porId), org)).some(r => r.personaId === colaboradorId))
}
export const bonosQueAprueba = (bonos, colaboradorId) => (bonos || []).map(normalizarBono)
  .filter(b => b.estado === 'activo' && b.calculo === 'mes' && b.carga.modo === 'responsables' && b.carga.aprobacion.activa && b.carga.aprobacion.personaId === colaboradorId)

/* ── LOS MONTOS DEL MES ────────────────────────────────────────────────────────────────────────

   Se guardan por mes y por bono:
     montos      { idPersona: monto }        lo cargado
     cargadoPor  { idPersona: nombre }       quién lo cargó, para el historial
     envios      { idResponsable: { estado, cuando, motivo, respaldo, aprobo } }
                 borrador → porAprobar (si un superior aprueba) → enviado → aceptado,
                 o devuelto (vuelve al responsable con un motivo, desde el superior o desde RRHH)
     propuestas  [{ id, personaId, monto, motivo, por, estado: pendiente | aceptada | rechazada }]
     historial   [{ cuando, quien, que }]

   QUÉ MONTO CUENTA PARA LA PLANILLA: el de RRHH, siempre; el de un responsable, solo cuando RRHH
   aceptó su envío. Hasta entonces va 0. */
export const MES_VACIO = { montos: {}, cargadoPor: {}, envios: {}, propuestas: [], historial: [] }

/* `resp` es quien carga a la persona (del reparto), o null si la carga RRHH. */
export function estadoMonto(bono, personaId, mes = MES_VACIO, resp = null) {
  const m = mes.montos?.[personaId]
  const cargado = m !== undefined && m !== ''
  if (!resp) return { cuenta: cargado, estado: cargado ? 'cargado' : 'falta', resp: null }
  const envio = mes.envios?.[resp]?.estado || 'borrador'
  if (envio === 'aceptado') return { cuenta: cargado, estado: cargado ? 'aceptado' : 'falta', resp }
  const estado = { enviado: 'enviado', porAprobar: 'porAprobar', devuelto: 'devuelto' }[envio] || (cargado ? 'borrador' : 'esperando')
  return { cuenta: false, estado, resp }
}

/* ── EL MONTO DE UN BONO PARA UNA PERSONA EN UN MES ──────────────────────────────────────────── */
const bsTxt = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export function montoDelBono(bono, { personaId, haber, dias, diasMes, resp = null }, mes = MES_VACIO) {
  const parcial = dias < diasMes
  if (bono.calculo === 'mes') {
    const e = estadoMonto(bono, personaId, mes, resp)
    const monto = e.cuenta ? redondear(Number(mes.montos[personaId]) || 0) : 0
    const formula = e.estado === 'falta' ? 'Variable: todavía no se cargó'
      : !e.cuenta ? `Variable: ${e.estado === 'enviado' ? 'enviado, falta aceptarlo' : e.estado === 'porAprobar' ? 'falta que lo apruebe el superior' : 'esperando a quien lo carga'}`
      : `Variable, cargado: Bs ${bsTxt(monto)}`
    return { monto, pendiente: e.cuenta ? null : e.estado, formula }
  }
  const lleno = bono.calculo === 'pct' ? redondear((haber || 0) * (Number(bono.pct) || 0) / 100) : redondear(Number(bono.monto) || 0)
  const monto = parcial ? redondear(lleno / diasMes * dias) : lleno
  const base = bono.calculo === 'pct' ? `${bsTxt(haber)} × ${String(bono.pct).replace('.', ',')} % = ${bsTxt(lleno)}` : `Bs ${bsTxt(lleno)} fijo`
  return { monto, pendiente: null, formula: parcial ? `${base} ÷ ${diasMes} × ${dias} días pagados = ${bsTxt(monto)}` : base }
}

/* Todos los bonos de la empresa de una persona en un mes, para el cálculo de su fila. */
/* `repartos` (opcional): para cada bono variable, quién carga a cada persona —`repartoDeCarga`
   sobre toda la gente del bono—. Sin él, todo se lee como cargado por RRHH. */
export function bonosDeLaPersona(it, bonos, periodo, montosMes, porId, repartos) {
  return (bonos || [])
    .filter(b => vigenteEn(b, periodo) && leToca(b, it, porId))
    .map(b => ({ bono: b, mes: (montosMes || {})[b.id] || MES_VACIO, resp: repartos?.get(b.id)?.get(it.persona.id)?.resp ?? null }))
}

/* EL MES DE REFERENCIA de las pantallas de Bonos: la planilla abierta más reciente; si todas
   están aprobadas, el mes que sigue; sin planillas, el mes en curso. */
export function mesDeReferencia(periodos, hoy = new Date()) {
  const lista = Object.keys(periodos || {}).filter(k => /^\d{4}-\d{2}$/.test(k)).sort().reverse() // sin las piezas de `guardarPeriodos`
  if (!lista.length) return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`
  const abierta = lista.find(per => periodos[per].estado !== 'aprobada')
  if (abierta) return abierta
  const [a, m] = lista[0].split('-').map(Number)
  return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`
}

/* LO QUE FALTA PARA GUARDAR UN BONO, en palabras. */
export function faltaEnBono(b, cuantos) {
  if (!b.nombre.trim()) return 'Agregue un nombre al bono'
  if (b.calculo === 'fijo' && !(Number(b.monto) > 0)) return 'Escriba el monto del bono'
  if (b.calculo === 'pct' && !(Number(b.pct) > 0)) return 'Escriba el porcentaje del haber básico'
  if (!b.vigencia.desde) return 'Elija desde qué mes corre'
  if (b.vigencia.tipo === 'rango' && (!b.vigencia.hasta || b.vigencia.hasta < b.vigencia.desde)) return 'Elija hasta qué mes corre (igual o después del primero)'
  if (b.asignacion.modo === 'org' && !hayCriterios(b.asignacion) && !b.asignacion.personas.length) return 'Agregue al menos un criterio de Organización o una persona con nombre'
  if (b.asignacion.modo === 'excel' && !b.asignacion.excel?.personas?.length) return 'Suba la lista desde un Excel'
  if (!cuantos) return 'Elija a quién le toca: hoy no le toca a nadie'
  if (b.calculo === 'mes' && b.carga.modo === 'responsables') {
    if (!(Number(b.carga.diaLimite) >= 1 && Number(b.carga.diaLimite) <= 31)) return 'Escriba el día límite del mes (1 a 31)'
    if (b.carga.aprobacion.activa && !b.carga.aprobacion.personaId) return 'Elija quién aprueba los montos'
  }
  return null
}

/* ── LO QUE LE CUESTA A LA EMPRESA ─────────────────────────────────────────────────────────────

   El monto más los aportes patronales que el bono arrastra por ir al total ganado: la Caja de
   Salud y el aporte patronal a la Gestora. Sin provisiones (aguinaldo, indemnización): esas
   llegan con la Etapa 3. Con las tasas de hoy: Bs 500 → 500 + 50 + 36,05 = 586,05.
   El patronal a la Gestora va solo sobre `conGestora`, lo que cobran quienes aportan: el jubilado
   que no aporta tampoco lo genera en la planilla (planilla.js). Sin esto, el costo de un bono
   para toda la empresa salía Bs 21,63 más alto que la planilla (prueba del 28/10). */
export function costoParaLaEmpresa(monto, { pctCaja = 10, pctPatronal = 7.21 } = {}, conGestora = monto) {
  const caja = redondear(monto * pctCaja / 100)
  const patronal = redondear(conGestora * pctPatronal / 100)
  return { monto: redondear(monto), caja, patronal, total: redondear(monto + caja + patronal) }
}

/* ── LOS BONOS DE EJEMPLO ──────────────────────────────────────────────────────────────────────

   Los casos del HTML de análisis, con la gente de prueba (ids 70–76). Se cargan desde «Datos de
   la demo › Bonos de la empresa de ejemplo». Las reglas por Organización se resuelven con los
   nodos que haya: la estructura de ejemplo tiene las unidades «Ventas» y «Operaciones» y la
   «Sucursal Sopocachi». En la comisión, Daniela (75) no tiene jefe en el organigrama —su jefe es
   una vacante—, así que se la asigna a mano a Lucía (73); Lucía también cobra comisión y su
   monto lo carga RRHH. Lucía adjunta el respaldo firmado y lo aprueba Andrés (76, Gerente General)
   antes de que llegue a RRHH. */
export function bonosDeEjemplo(periodo, nodos = []) {
  const sig = sumarMeses(periodo, 1)
  const nodo = (tipo, nombre) => nodos.find(n => n.tipo === tipo && n.nombre === nombre)?.id
  const crit = extra => ({ ...criteriosVacios(), ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, v ? [v] : []])) })
  const desde = { tipo: 'siempre', desde: periodo, hasta: '' }
  return [
    { id: 'b-resp', nombre: 'Responsabilidad', descripcion: 'Para quien tiene gente a cargo o responde por un área.', calculo: 'fijo', monto: '500', pct: '', vigencia: desde,
      asignacion: { ...ASIGNACION_VACIA, modo: 'nombre', personas: [71, 73, 76] }, carga: CARGA_RRHH, estado: 'activo' },
    { id: 'b-movilidad', nombre: 'Movilidad', descripcion: 'Apoyo de transporte mientras dura la obra del puente de la Av. Busch.', calculo: 'fijo', monto: '300', pct: '', vigencia: { tipo: 'rango', desde: periodo, hasta: sumarMeses(periodo, 5) },
      asignacion: { ...ASIGNACION_VACIA, criterios: crit({ sucursal: nodo('sucursal', 'Sucursal Sopocachi') }) }, carga: CARGA_RRHH, estado: 'activo' },
    { id: 'b-produccion', nombre: 'Producción', descripcion: '', calculo: 'pct', monto: '', pct: '5', vigencia: desde,
      asignacion: { ...ASIGNACION_VACIA, criterios: crit({ unidad: nodo('unidad', 'Operaciones') }) }, carga: CARGA_RRHH, estado: 'activo' },
    { id: 'b-comision', nombre: 'Comisión de ventas', descripcion: 'Comisión mensual por ventas, según el reporte de cumplimiento de metas que aprueba la Gerencia General.', calculo: 'mes', monto: '', pct: '', vigencia: desde,
      asignacion: { ...ASIGNACION_VACIA, criterios: crit({ unidad: nodo('unidad', 'Ventas') }), personas: [73] },
      carga: { ...CARGA_RRHH, modo: 'responsables', cambios: { 75: 73 }, pideRespaldo: true, aprobacion: { activa: true, personaId: 76 } }, estado: 'activo' },
    { id: 'b-erp', nombre: 'Proyecto ERP', descripcion: 'Por la puesta en marcha del sistema contable nuevo.', calculo: 'fijo', monto: '1000', pct: '',
      vigencia: { tipo: 'unaVez', desde: sig, hasta: '' },
      asignacion: { ...ASIGNACION_VACIA, modo: 'nombre', personas: [70, 72] }, carga: CARGA_RRHH, estado: 'activo' },
  ]
}

/* ── LO DISTINTO AL MES ANTERIOR (la aprobación A, 16/10/2026) ──────────────────────────────────

   Los bonos se aprueban con la planilla, y quien aprueba ve solo lo que cambió: bonos nuevos,
   bonos que ya no están y los que cambiaron de monto o de gente. Se compara bono por bono, con
   las filas de la planilla anterior (congeladas si está aprobada). */
export function bonosPorConcepto(filas) {
  const m = new Map()
  for (const r of filas || []) {
    for (const x of r.bonosEmpresa || []) {
      const v = m.get(x.id) || { id: x.id, nombre: x.nombre, personas: 0, total: 0 }
      v.personas += 1
      v.total = redondear(v.total + x.monto)
      m.set(x.id, v)
    }
  }
  return m
}

export function diferenciasDeBonos(filasAntes, filasAhora) {
  const a = bonosPorConcepto(filasAntes)
  const d = bonosPorConcepto(filasAhora)
  const lineas = []
  for (const [id, v] of d) {
    const w = a.get(id)
    if (!w) lineas.push({ tipo: 'nuevo', ...v })
    else if (w.total !== v.total || w.personas !== v.personas) lineas.push({ tipo: 'cambio', ...v, antes: w })
  }
  for (const [id, w] of a) if (!d.has(id)) lineas.push({ tipo: 'yaNo', ...w })
  return lineas
}

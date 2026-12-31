/* ── ASISTENCIA PRO · LO DE FÁBRICA Y LA DEMO (15 dic 2026) ────────────────────────────────────
   Parámetros, horarios, períodos, feriados y marcadores con los que nace el módulo. Los valores de
   fábrica son los observados en SALAR (informe de relevamiento del 12/12/2026); se cambian en
   Asistencia Pro › Configuración. Todo con llaves propias (`ap_*`): nada se comparte con el
   módulo Asistencia de siempre. */

import { CLIENTES_DEMO } from './clientes.js'

export const LLAVES = {
  parametros: 'ap_parametros', horarios: 'ap_horarios', grupos: 'ap_grupos', individuales: 'ap_asig_individual',
  reprog: 'ap_reprogramacion', periodos: 'ap_periodos', feriados: 'ap_feriados', marcadores: 'ap_marcadores',
  marcaciones: 'ap_marcaciones', anuladas: 'ap_marcaciones_anuladas', procesos: 'ap_procesos', resultados: 'ap_resultados', sucursalesExtra: 'ap_sucursales_extra',
}

/* Lo guardado antes del 28 dic no tenía `domingos`: el dominical iba dentro de «Falta sin licencia» (2 días =
   el día y el dominical). Se separa sin cambiar lo que la empresa eligió: 2 pasa a 1 más el dominical; quien
   descontaba menos de 2 no quitaba el dominical, y sigue así. */
export function separarDominical(guardados) {
  const f = { ...PARAMETROS_FABRICA.faltas, ...guardados.faltas }
  if (guardados.domingos || !guardados.faltas) return { faltas: f, domingos: { ...PARAMETROS_FABRICA.domingos, ...guardados.domingos } }
  const reg = Number(f.multSinLicencia?.regular ?? 2), pierde = reg >= 2
  return { faltas: { ...f, multSinLicencia: { ...f.multSinLicencia, regular: pierde ? reg - 1 : reg } }, domingos: { ...PARAMETROS_FABRICA.domingos, pierdeSinLicencia: pierde } }
}

export const PARAMETROS_FABRICA = {
  generales: {
    // Procesamiento
    marcaIncompleta: 'falta', // con una sola marca en un tramo: falta · horario (se completa) · nada
    minEntreMarcaciones: 3,
    minMinutosHE: 0,
    toleranciaValidacionHE: 10,
    // Jornada
    horasSemanaHombres: 48, horasSemanaMujeres: 40,
    // Tiempo trabajado
    tiempoTrabajado: 'marcaciones', // marcaciones · programado
    sumarVacPermisos: true,
    // Revisión
    diasLimiteRevision: 1,
    // Marcación virtual
    // (17 dic 2026) «Días previos visibles» de SALAR no se replica: el colaborador ve todo su historial.
    // (31 dic 2026) De 50 a 100 m: dentro de un edificio el celular falla por varios metros.
    virtualDistancia: 100,
    // Redondeo de horas extra y recargo nocturno: cada cuántos minutos (0 = no) y hacia dónde
    redondeoHE: 0, redondeoHEModo: 'abajo', redondeoRN: 0, redondeoRNModo: 'abajo',
  },
  faltas: {
    multSinLicencia: { regular: 1, domingo: 1, feriado: 1 }, // sin el dominical: ese va aparte, en `domingos`
    multConLicencia: 1,
    modoDescuento: 'total_ganado', // total_ganado · dias_trabajados · ambos
    limiteDias: 99,
  },
  atrasos: {
    modo: 'haber_basico', // haber_basico · minutos_a_faltas · monto_por_minuto
    tolerancia: 15, // del mes
    toleranciaMesCuenta: true, // pasada la del mes: se descuenta todo · solo lo que pasa
    coeficiente: 1,
    toleranciaCuenta: true, // lo mismo, con los minutos de gracia de cada horario
    minutosFalta: 480, diasFalta: 1, // con minutos_a_faltas: cada cuántos minutos y cuántos días
    montoMinuto: '', // Bs, con monto_por_minuto: lo pone la empresa
    juntarAbandonos: true,
  },
  rn: { habilitado: true, inicio: '20:00', fin: '06:00', limiteHorasDia: 10, pasaTope: 'extra' }, // pasaTope: extra (hora extra normal) · noche
  /* Domingos: cómo se paga el que le tocaba trabajar (domingo · normal) y cuándo se pierde el dominical. */
  domingos: { trabajado: 'domingo', pierdeSinLicencia: true, pierdeConLicencia: false, pierdePorAtrasos: false, minutosAtraso: 60 },
  feriados: { cuentaTrabajado: true },
  // Quién asume las horas extra: los clientes con los que se reparten y su parte de siempre.
  clientes: { activo: true, lista: CLIENTES_DEMO },
  // Para qué fueron las horas extra: una lista para elegir al registrarlas. Vacía, no se pregunta (en SALAR solo está «No especificado»).
  clasificaciones: { lista: [] },
  // Las columnas del resumen para planilla, en orden (planilla.js); vacía = las de fábrica.
  planilla: { columnas: [] },
}

/* LOS HORARIOS DE EJEMPLO. El administrativo es el del caso verificado (48 h: L–V 08:00–12:00 y
   13:00–17:30, sábado 08:00–13:30); el comercial, de 40 h; y un turno de noche que cruza la
   medianoche, para ver el recargo nocturno. La última salida del día busca hasta 5 horas después:
   así entran las horas extra largas del relevamiento (17:29 en un sábado que salía 13:30). */
const J = (inicio, fin, extra = {}) => ({ inicio, fin, flexible: false, obligatoria: true, ventIngIni: 180, ventIngFin: 180, ventSalIni: 180, ventSalFin: 180, descanso: { hab: false, min: 0 }, valorFalta: 0.5, ...extra })
const ADM = [J('08:00', '12:00'), J('13:00', '17:30', { ventSalFin: 300 })]
const COM = [J('09:00', '13:00'), J('14:30', '18:30', { ventSalFin: 300 })]
const NOCHE = [J('22:00', '06:00', { valorFalta: 1, ventSalFin: 300 })]
const cabecera = { toleranciaAtraso: 0, toleranciaAdelanto: 0, tmHeEnt: 0, tmHeSal: 0, programarFeriados: false, rn: false, restringido: false, deteccionFalta: 'una', regionales: [], estado: 'activo' }

export const HORARIOS_FABRICA = [
  { id: 'h-adm48', codigo: 'ADM48', nombre: 'Administrativo 48 h', descripcion: 'Lunes a viernes en dos jornadas y sábado por la mañana.', ...cabecera,
    dias: { 1: ADM, 2: ADM, 3: ADM, 4: ADM, 5: ADM, 6: [J('08:00', '13:30', { ventSalFin: 300, valorFalta: 1 })], 7: [] } },
  { id: 'h-com40', codigo: 'COM40', nombre: 'Comercial 40 h', descripcion: 'Lunes a viernes, con almuerzo de hora y media.', ...cabecera, toleranciaAtraso: 5,
    dias: { 1: COM, 2: COM, 3: COM, 4: COM, 5: COM, 6: [], 7: [] } },
  { id: 'h-noche', codigo: 'NOC', nombre: 'Turno noche almacén', descripcion: 'De domingo a jueves, de 22:00 a 06:00. Lleva recargo nocturno.', ...cabecera, rn: true, restringido: true,
    dias: { 1: NOCHE, 2: NOCHE, 3: NOCHE, 4: NOCHE, 5: [], 6: [], 7: NOCHE } },
]

/* MÁS HORARIOS PARA LA DEMO (24 dic 2026): así se ve el catálogo de una empresa con más de veinte
   (páginas, buscador, inactivos, nombres largos, semanas disparejas). No los usa ningún grupo, para
   no mover las marcaciones ni los cierres de ejemplo; y son «restringidos»: los asigna RR.HH. y no
   aparecen al pedir un cambio de horario desde el celular. */
const semana = (dias, js) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, dias.includes(d) ? js : []]))
const LV = [1, 2, 3, 4, 5], LS = [...LV, 6]
const corrido = (ini, fin) => [J(ini, fin, { valorFalta: 1, ventSalFin: 300 })]
const partido = (a, b, c, d) => [J(a, b), J(c, d, { ventSalFin: 300 })]
const demo = (codigo, nombre, dias, extra = {}) => ({ ...cabecera, id: `h-demo-${codigo.toLowerCase()}`, codigo, nombre, descripcion: '', restringido: true, dias, ...extra })

export const HORARIOS_DEMO = [
  demo('ADM40', 'Administrativo 40 h', semana(LV, partido('08:30', '12:30', '14:00', '18:00')), { toleranciaAtraso: 5 }),
  demo('ADMC', 'Administrativo horario continuo', semana(LV, [J('08:00', '16:30', { valorFalta: 1, ventSalFin: 300, descanso: { hab: true, min: 30, desde: '12:00', hasta: '14:00' } })]), { toleranciaAtraso: 10 }),
  demo('ATC-M', 'Atención al cliente mañana', semana(LS, corrido('07:00', '14:00'))),
  demo('ATC-T', 'Atención al cliente tarde', semana(LS, corrido('14:00', '21:00')), { rn: true }),
  demo('CAJ', 'Cajas fin de semana', semana([5, 6, 7], corrido('10:00', '18:00'))),
  demo('CHO', 'Choferes de reparto', { ...semana(LV, partido('06:30', '11:30', '12:30', '15:30')), 6: corrido('06:30', '12:30') }),
  demo('DOC', 'Docentes por horas', { 1: corrido('08:00', '12:00'), 2: corrido('14:00', '18:00'), 3: corrido('08:00', '12:00'), 4: partido('08:00', '10:00', '16:00', '19:00'), 5: [], 6: corrido('09:00', '12:00'), 7: [] }),
  demo('GUA-D', 'Guardia de día', semana([1, 2, 3, 4], corrido('07:00', '19:00')), { regionales: ['reg-oriente'] }),
  demo('GUA-N', 'Guardia de noche', semana([5, 6, 7], corrido('19:00', '07:00')), { rn: true, regionales: ['reg-oriente'] }),
  demo('LAC', 'Horario de lactancia', semana(LV, partido('09:00', '12:30', '14:00', '17:30'))),
  demo('LIM', 'Limpieza de madrugada', semana(LS, corrido('04:00', '10:00')), { rn: true }),
  demo('MAN', 'Mantenimiento de planta y equipos de refrigeración', semana(LS, partido('07:00', '12:00', '13:00', '16:00'))),
  demo('MED', 'Medio tiempo mañana', semana(LV, corrido('08:00', '12:00'))),
  demo('MET', 'Medio tiempo tarde', semana(LV, corrido('14:00', '18:00'))),
  demo('PAS', 'Pasantes', semana([1, 3, 5], [J('09:00', '13:00', { valorFalta: 1, flexible: true })])),
  demo('PRO-1', 'Producción turno 1', semana(LS, corrido('06:00', '14:00')), { regionales: ['reg-oriente', 'reg-valles'] }),
  demo('PRO-2', 'Producción turno 2', semana(LS, corrido('14:00', '22:00')), { rn: true, regionales: ['reg-oriente', 'reg-valles'] }),
  demo('PRO-3', 'Producción turno 3', semana(LS, corrido('22:00', '05:00')), { rn: true, regionales: ['reg-oriente', 'reg-valles'] }),
  demo('TIE', 'Tienda todos los días', { ...semana(LS, corrido('10:00', '17:00')), 7: corrido('10:00', '15:00') }),
  demo('VER', 'Horario de verano 2025', semana(LV, corrido('07:00', '15:00')), { estado: 'inactivo' }),
  demo('INV', 'Inventario anual 2025', semana([6, 7], partido('08:00', '13:00', '14:00', '18:00')), { estado: 'inactivo' }),
]

/* LOS PERÍODOS: cada uno lleva el nombre del mes de la planilla y cubre el mes anterior, como en
   SALAR («Noviembre 2026» = 01/10 – 31/10). */
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export function periodoDeMes(anio, mes /* 1–12, el mes trabajado */) {
  const sig = mes === 12 ? { a: anio + 1, m: 1 } : { a: anio, m: mes + 1 }
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
  const mm = String(mes).padStart(2, '0')
  return { id: `${sig.a}-${String(sig.m).padStart(2, '0')}`, nombre: `${MESES[sig.m - 1]} ${sig.a}`, inicio: `${anio}-${mm}-01`, fin: `${anio}-${mm}-${ultimo}`, regionales: [] }
}
/* La demo simula que el sistema funciona desde enero de 2025: un período por mes, de «Enero 2025»
   (diciembre de 2024 trabajado) a «Enero 2027» (diciembre de 2026, todavía sin procesar). */
export const PERIODOS_FABRICA = Array.from({ length: 25 }, (_, i) => periodoDeMes(2024 + Math.floor((i + 11) / 12), ((i + 11) % 12) + 1))

/* LOS CIERRES DE LA DEMO, para ver casos distintos: todo lo viejo cerrado; «Diciembre 2026» a medias
   (una regional cerrada, otra en revisión, otra sin procesar); «Noviembre 2026» con una regional que
   quedó en revisión; dos cierres que se reabrieron y se volvieron a cerrar (Agosto 2025 y Marzo 2026);
   «Enero 2027» todavía sin procesar. Con más de tres regionales, el patrón se repite. */
export function procesosDemo(periodos, regionales, quien = 'Juan Pérez Gómez') {
  const dia = (iso, d) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10) }
  const h = (iso, hora, texto, extra = {}) => ({ texto, por: quien, cuando: `${iso}T${hora}:00`, ...extra })
  const casos = { '2026-12': ['cerrado', 'revision', 'no_iniciado'], '2026-11': ['cerrado', 'revision', 'cerrado'] }
  const reabierto = { '2025-08': 2, '2026-03': 1 }
  const out = {}
  for (const p of periodos) {
    if (p.id >= '2027-01') continue
    regionales.forEach((r, i) => {
      const estado = casos[p.id]?.[i % 3] ?? 'cerrado'
      if (estado === 'no_iniciado') return
      const proc = dia(p.fin, 3 + (i % 3)), cerr = dia(p.fin, 6 + (i % 3))
      const historial = [h(proc, '09:40', 'Procesó')]
      if (estado === 'cerrado') {
        historial.push(h(cerr, '17:10', 'Cerró'))
        if (reabierto[p.id] === i % 3) historial.push(h(dia(cerr, 3), '10:05', 'Reabrió', { motivo: 'Faltaba cargar un permiso con certificado de la CNS.' }), h(dia(cerr, 3), '10:20', 'Volvió a procesar'), h(dia(cerr, 4), '16:45', 'Cerró'))
      }
      const ultimoCierre = [...historial].reverse().find(x => x.texto === 'Cerró')
      out[`${p.id}|${r.id}`] = { estado, procesadoEl: historial[0].cuando, procesadoPor: quien, ...(estado === 'cerrado' ? { cerradoEl: ultimoCierre.cuando, cerradoPor: quien, resumen: null } : {}), historial }
    })
  }
  return out
}

/* FERIADOS DE BOLIVIA. Fijos (se repiten cada año) y ocasionales (los de fecha móvil y los
   departamentales, que solo valen en su regional). */
export const FERIADOS_FABRICA = {
  fijos: [
    { dia: '01-01', nombre: 'Año Nuevo' }, { dia: '01-22', nombre: 'Día del Estado Plurinacional' },
    { dia: '05-01', nombre: 'Día del Trabajo' }, { dia: '06-21', nombre: 'Año Nuevo Andino Amazónico' },
    { dia: '08-06', nombre: 'Día de la Independencia' }, { dia: '11-02', nombre: 'Día de Todos los Difuntos' },
    { dia: '12-25', nombre: 'Navidad' },
  ],
  ocasionales: [
    { id: 'f-carn1-25', fecha: '2025-03-03', nombre: 'Carnaval', naturaleza: 'nacional', regionales: [] },
    { id: 'f-carn2-25', fecha: '2025-03-04', nombre: 'Carnaval', naturaleza: 'nacional', regionales: [] },
    { id: 'f-vsanto-25', fecha: '2025-04-18', nombre: 'Viernes Santo', naturaleza: 'nacional', regionales: [] },
    { id: 'f-corpus-25', fecha: '2025-06-19', nombre: 'Corpus Christi', naturaleza: 'nacional', regionales: [] },
    { id: 'f-lpz-25', fecha: '2025-07-16', nombre: 'Aniversario de La Paz', naturaleza: 'departamental', regionales: ['reg-occidente'] },
    { id: 'f-cbb-25', fecha: '2025-09-14', nombre: 'Aniversario de Cochabamba', naturaleza: 'departamental', regionales: ['reg-valles'] },
    { id: 'f-scz-25', fecha: '2025-09-24', nombre: 'Aniversario de Santa Cruz', naturaleza: 'departamental', regionales: ['reg-oriente'] },
    { id: 'f-carn1', fecha: '2026-02-16', nombre: 'Carnaval', naturaleza: 'nacional', regionales: [] },
    { id: 'f-carn2', fecha: '2026-02-17', nombre: 'Carnaval', naturaleza: 'nacional', regionales: [] },
    { id: 'f-vsanto', fecha: '2026-04-03', nombre: 'Viernes Santo', naturaleza: 'nacional', regionales: [] },
    { id: 'f-corpus', fecha: '2026-06-04', nombre: 'Corpus Christi', naturaleza: 'nacional', regionales: [] },
    { id: 'f-lpz', fecha: '2026-07-16', nombre: 'Aniversario de La Paz', naturaleza: 'departamental', regionales: ['reg-occidente'] },
    { id: 'f-cbb', fecha: '2026-09-14', nombre: 'Aniversario de Cochabamba', naturaleza: 'departamental', regionales: ['reg-valles'] },
    { id: 'f-scz', fecha: '2026-09-24', nombre: 'Aniversario de Santa Cruz', naturaleza: 'departamental', regionales: ['reg-oriente'] },
  ],
}

/* Un marcador biométrico por sucursal y uno virtual (web y celular) por regional. */
export function marcadoresDe(sucursales, regionales) {
  return [
    ...sucursales.map((s, i) => ({ id: `bio-${s.id}`, nombre: `Biométrico ${s.nombre}`, codigo: `BIO-${String(i + 1).padStart(2, '0')}`, tipo: 'biometrico', sucursalId: s.id, regionalId: s.regionalId, diasRetraso: 15, cuenta: true, estado: 'activo' })),
    ...regionales.map(r => ({ id: `mv-${r.id}`, nombre: `Marcador virtual ${r.nombre}`, codigo: `MV-${r.codigo || r.id}`, tipo: 'virtual', sucursalId: null, regionalId: r.id, diasRetraso: 2, cuenta: true, estado: 'activo' })),
  ]
}

/* LOS GRUPOS DE LA DEMO: por regional, separando a quien vende (horario comercial) y a quien
   trabaja en el almacén de noche. Se arman con la gente que haya en el directorio. */
export function gruposDemo(personas, regionales) {
  const grupos = []
  for (const r of regionales) {
    const deAca = personas.filter(p => p.regionalId === r.id)
    if (!deAca.length) continue
    const noche = deAca.filter(p => /almac|operari/i.test(p.cargo || ''))
    const ventas = deAca.filter(p => !noche.includes(p) && /venta|comercial|marketing|marca|visitador/i.test(`${p.depto} ${p.cargo}`))
    const resto = deAca.filter(p => !noche.includes(p) && !ventas.includes(p))
    const g = (sufijo, nombre, lista, horarioId) => lista.length && grupos.push({
      id: `g-${r.id}-${sufijo}`, nombre: `${nombre} ${r.nombre}`, regionalId: r.id, miembros: lista.map(p => p.id),
      asignaciones: [{ id: `a-${r.id}-${sufijo}`, horarioId, desde: '2025-01-01', hasta: null }],
    })
    g('adm', 'Administrativos', resto, 'h-adm48')
    g('com', 'Comerciales', ventas, 'h-com40')
    g('noc', 'Almacén noche', noche, 'h-noche')
  }
  return grupos
}

/* LAS REGIONALES DE RESPALDO. Salen de Organización › Estructura física; mientras la empresa no
   las haya cargado (un navegador nuevo solo tiene la casa matriz), se usan las tres de la demo y
   cada sucursal cae en la suya por su ciudad. Son las mismas de «Datos de la demo». */
export const REGIONALES_RESPALDO = [
  { id: 'reg-oriente', nombre: 'Oriente', codigo: 'REG-01', ciudad: 'Santa Cruz de la Sierra' },
  { id: 'reg-occidente', nombre: 'Occidente', codigo: 'REG-02', ciudad: 'La Paz' },
  { id: 'reg-valles', nombre: 'Valles', codigo: 'REG-03', ciudad: 'Cochabamba' },
]
const REGIONAL_DE_CIUDAD = { 'santa cruz': 'reg-oriente', 'santa cruz de la sierra': 'reg-oriente', 'la paz': 'reg-occidente', 'el alto': 'reg-occidente', oruro: 'reg-occidente', 'potosí': 'reg-occidente', cochabamba: 'reg-valles', sucre: 'reg-valles', tarija: 'reg-valles' }
export const regionalDeCiudad = ciudad => REGIONAL_DE_CIUDAD[(ciudad || '').trim().toLowerCase()] || 'reg-oriente'

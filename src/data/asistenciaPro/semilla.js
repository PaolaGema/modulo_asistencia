/* ── ASISTENCIA PRO · LO DE FÁBRICA Y LA DEMO (15 dic 2026) ────────────────────────────────────
   Parámetros, horarios, períodos, feriados y marcadores con los que nace el módulo. Los valores de
   fábrica son los observados en SALAR (informe de relevamiento del 12/12/2026); se cambian en
   Asistencia Pro › Configuración. Todo con llaves propias (`ap_*`): nada se comparte con el
   módulo Asistencia de siempre. */

export const LLAVES = {
  parametros: 'ap_parametros', horarios: 'ap_horarios', grupos: 'ap_grupos', individuales: 'ap_asig_individual',
  reprog: 'ap_reprogramacion', periodos: 'ap_periodos', feriados: 'ap_feriados', marcadores: 'ap_marcadores',
  marcaciones: 'ap_marcaciones', anuladas: 'ap_marcaciones_anuladas', procesos: 'ap_procesos', resultados: 'ap_resultados',
}

export const PARAMETROS_FABRICA = {
  generales: {
    // Procesamiento
    sinMarcacion: 'falta', // falta · media · cuarto · atraso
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
    colaboradorVe: { programado: true, efectivo: true, he: true },
    // Marcación virtual
    virtualDiasPrevios: 2, virtualDistancia: 50,
    // Importación a planilla
    planilla: { faltas: true, atrasos: true, he: true, rn: true },
  },
  faltas: {
    multSinLicencia: { regular: 2, domingo: 1, feriado: 1 },
    multConLicencia: 1,
    multAtrasos: 2,
    modoDescuento: 'total_ganado', // total_ganado · dias_trabajados · ambos
    limiteDias: 99,
    disminuirSiPermiso: true,
    base: 'monto_base', // monto_base · total_ganado · total_ganado_anterior
  },
  atrasos: {
    modo: 'haber_basico', // haber_basico · minutos_a_faltas · monto_por_minuto
    tolerancia: 15,
    coeficiente: 1,
    toleranciaCuenta: true,
    abandonoSeparado: false,
    juntarAbandonos: true,
  },
  rn: { habilitado: true, inicio: '20:00', fin: '06:00', limiteHorasDia: 10, combinar: 'suma' },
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

/* LOS PERÍODOS: cada uno lleva el nombre del mes de la planilla y cubre el mes anterior, como en
   SALAR («Noviembre 2026» = 01/10 – 31/10). */
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export function periodoDeMes(anio, mes /* 1–12, el mes trabajado */) {
  const sig = mes === 12 ? { a: anio + 1, m: 1 } : { a: anio, m: mes + 1 }
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
  const mm = String(mes).padStart(2, '0')
  return { id: `${sig.a}-${String(sig.m).padStart(2, '0')}`, nombre: `${MESES[sig.m - 1]} ${sig.a}`, inicio: `${anio}-${mm}-01`, fin: `${anio}-${mm}-${ultimo}`, regionales: [] }
}
export const PERIODOS_FABRICA = [periodoDeMes(2026, 9), periodoDeMes(2026, 10), periodoDeMes(2026, 11), periodoDeMes(2026, 12)]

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
      asignaciones: [{ id: `a-${r.id}-${sufijo}`, horarioId, desde: '2026-01-01', hasta: null }],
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

/* VACACIONES: EL KÁRDEX Y EL SALDO DE CADA PERSONA (23/11/2026).

   De la sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11) y las decisiones de Israel:
     · El saldo vive en Planillas, aunque la empresa no compre Asistencia: «una minisección que
       registre sus vacaciones» y lo arrastre al finiquito.
     · LA ESCALA (P1, opción B, foto del Salar F48): 15 días hábiles en las gestiones 1.ª a 4.ª, 20
       desde la 5.ª y 30 desde la 10.ª. Confirmada el 11/12/2026 con el D.S. 17288, art. 1.º; desde el
       aviso 26 la empresa la configura (ver ESCALA_VAC_INICIAL).
     · La gestión va de aniversario a aniversario desde la fecha de ingreso (ficha 3.25).
     · Lo ganado en la gestión en curso se acumula por día sobre un año de 360 (las duodécimas) y se
       muestra con 5 decimales, como el Salar: 20 × 320 ÷ 360 = 17,77778.
     · Antes de cumplir el primer año no hay vacación (P2: «si no cumple el año, no»). Usarla antes
       lo decide la empresa (P8); de fábrica, no, como dice la ley.
     · Lo usado se descuenta de la gestión más antigua que tenga días.
     · Los días los escribe quien registra (Israel, D5/D6: el usuario carga cantidades ya decididas).
       Souly sugiere los hábiles entre dos fechas; el sábado cuenta según lo elija la empresa (D7:
       sin opción de fábrica).
     · Una baja médica en plena vacación la ajusta el usuario (Israel, 23/11): «Ajustar saldo». */

export const LLAVE_VACACIONES = 'remuneracion_vacaciones'
export const LLAVE_CONFIG_VACACIONES = 'remuneracion_config_vacaciones'
/* LA CONFIGURACIÓN (05/12/2026, aviso 23, maqueta «Vacaciones reestructuradas» aprobada por Israel):
   al sábado y a «antes del año» se suman cómo se ven los días (B), las solicitudes desde el celular y
   quién aprueba (C), la programación (D) y quién maneja las vacaciones (E). El sábado sigue sin opción
   de fábrica (D7). Lo guardado antes se completa con estos valores al leerlo (`normalizarConfigVacaciones`). */
export const CONFIG_VACACIONES_INICIAL = {
  sabado: null, antesDelAnio: false, historial: [],
  // B · Cómo se ven los días: duodécimas (5 decimales, como el Salar) o días enteros.
  verRRHH: 'duo', verCelular: 'ent', decReportes: '5', papDuo: true, papGestion: true, papDuplicado: true,
  // C · Solicitudes desde el celular. medioDia: todos (también el colaborador) · rrhh (solo al registrar) · no.
  celular: true, medioDia: 'todos', aprueba: 'rrhh', excesoSaldo: 'excepcion',
  // La cadena personalizada: de 1 a 5 pasos { tipo: jefe | jefe2 | rrhh | cargo | persona, valor }.
  cadena: [{ tipo: 'jefe' }, { tipo: 'rrhh' }], cadenaDias: 3, cadenaSinResp: 'recordar',
  // D · Programación: el colaborador confirma; si no, se anula sola `diasVence` días antes del inicio.
  confirmar: true, diasAviso: 30, diasVence: 7, semAmarillo: 50, semVerde: 80,
  // E · Quién maneja las vacaciones: Remuneración › Vacaciones o, más adelante, Asistencia Pro.
  gestor: 'planillas',
  // A · La escala y los feriados (11/12/2026, aviso 26): los dos se configuran.
  escala: null, feriados: null, feriadosMarca: 'rrhh',
  // D · Vacación acumulada (14/12/2026, Israel: «se busca no arrastrar vacaciones a otra gestión; se
  // deben ocupar por gestión sus días ganados, por eso se debe alertar»). Antes avisaba recién con
  // más de 2 gestiones; ahora desde 1, y cada empresa lo puede cambiar.
  avisoGestiones: 1,
}
export const normalizarConfigVacaciones = c => {
  const x = { ...CONFIG_VACACIONES_INICIAL, ...(c || {}) }
  if (!Array.isArray(x.cadena) || !x.cadena.length) x.cadena = CONFIG_VACACIONES_INICIAL.cadena
  if (!escalaValida(x.escala)) x.escala = ESCALA_VAC_INICIAL
  if (!Array.isArray(x.feriados)) x.feriados = FERIADOS_INICIALES
  if (!(Number.isInteger(x.avisoGestiones) && x.avisoGestiones >= 1)) x.avisoGestiones = CONFIG_VACACIONES_INICIAL.avisoGestiones
  return x
}
/* EL AVISO DE VACACIÓN ACUMULADA: el saldo pasa de N gestiones de la escala en curso. */
export const acumula = (k, n = CONFIG_VACACIONES_INICIAL.avisoGestiones) => !!k?.enCurso && k.saldo > n * k.enCurso.escala
export const acumulaTxt = (n = CONFIG_VACACIONES_INICIAL.avisoGestiones) => `acumula más de ${n} ${n === 1 ? 'gestión' : 'gestiones'}`

/* ── AVISO 26 (11/12/2026): LA ESCALA Y LOS FERIADOS SE CONFIGURAN ──────────────────────────────

   LA ESCALA (Israel, 11/12): «que sea parametrizable; si lo es, cada empresa pone sus reglas». De
   fábrica, la de la ley: D.S. 17288 del 18/03/1980, art. 1.º (foto que dejó Israel en la bandeja el
   11/12): de 1 a 5 años cumplidos de trabajo, 15 días; de 5 a 10, 20; de 10 adelante, 30. Coincide con
   el Salar (foto F48). Cada fila es una gestión: la de «5 a 6 años cumplidos» es la 5.ª, la que se gana
   al cumplir 5 años. Se guarda en tramos (desde qué gestión, cuántos días); la pantalla la muestra año
   por año, como el decreto. Cambiarla recalcula lo ganado de todas las gestiones (el saldo, el kárdex y
   el finiquito); lo usado no cambia. */
export const ESCALA_VAC_INICIAL = [{ desde: 1, dias: 15 }, { desde: 5, dias: 20 }, { desde: 10, dias: 30 }]
export function escalaValida(e) {
  if (!Array.isArray(e) || !e.length || e[0].desde !== 1) return false
  return e.every((t, i) => Number.isInteger(t.desde) && t.desde >= 1 && Number(t.dias) > 0 && (i === 0 || t.desde > e[i - 1].desde))
}
export const ESCALA_LEY = ESCALA_VAC_INICIAL
export const NORMA_ESCALA = 'D.S. 17288 del 18/03/1980, art. 1.º'
/* En años cumplidos, como el decreto: «15 días hábiles con 1 a 4 años cumplidos, 20 con 5 a 9 y 30
   con 10 o más». */
export function escalaTxt(e = ESCALA_VAC_INICIAL) {
  const es = escalaValida(e) ? e : ESCALA_VAC_INICIAL
  const n = x => String(x).replace('.', ',')
  if (es.length === 1) return `${n(es[0].dias)} días hábiles por año, con cualquier antigüedad`
  const partes = es.map((t, i) => {
    const fin = es[i + 1] ? es[i + 1].desde - 1 : null
    const r = fin == null ? `${t.desde} o más` : fin === t.desde ? `${t.desde}` : `${t.desde} a ${fin}`
    return i === 0 ? `${n(t.dias)} días hábiles con ${r} años cumplidos` : `${n(t.dias)} con ${r}`
  })
  return `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}
/* AÑO POR AÑO, para la pantalla: una fila por año cumplido hasta el último tramo (al menos 10, como
   el decreto); la última vale «adelante». `escalaDeAnios` lo vuelve a tramos. */
export function escalaPorAnio(e = ESCALA_VAC_INICIAL, hasta = 10) {
  const es = escalaValida(e) ? e : ESCALA_VAC_INICIAL
  const m = Math.max(hasta, es[es.length - 1].desde)
  return Array.from({ length: m }, (_, i) => ({ n: i + 1, dias: diasDeGestion(i + 1, es) }))
}
export function escalaDeAnios(filas) {
  const out = []
  filas.forEach(f => { if (!out.length || out[out.length - 1].dias !== f.dias) out.push({ desde: f.n, dias: f.dias }) })
  return out
}

/* LOS FERIADOS (Israel, 11/12: «que sea parametrizable para RRHH o el usuario»). La empresa tiene su
   calendario de feriados en la Configuración; al elegir fechas, Souly marca solos los que caen y no
   los cuenta, y el retorno los salta. Además, quien la Configuración deje (`feriadosMarca`) puede
   marcar otro día como feriado o desmarcar uno del calendario en esa vacación:
     · 'rrhh': RRHH, al registrar, programar y revisar una solicitud (de fábrica).
     · 'todos': también el colaborador, al pedir desde el celular.
     · 'no': nadie; vale solo el calendario.
   Cada vacación guarda sus feriados (`feriados`): cambiar el calendario después no toca lo ya cargado.
   De fábrica, los nacionales de Bolivia de 2026 y 2027 (Carnaval, Viernes Santo y Corpus Christi
   cambian cada año; un feriado que el Gobierno traslada se corrige aquí). */
export const FERIADOS_INICIALES = [
  ['2026-01-01', 'Año Nuevo'], ['2026-01-22', 'Día del Estado Plurinacional'], ['2026-02-16', 'Carnaval'], ['2026-02-17', 'Carnaval'],
  ['2026-04-03', 'Viernes Santo'], ['2026-05-01', 'Día del Trabajo'], ['2026-06-04', 'Corpus Christi'], ['2026-06-21', 'Año Nuevo Andino Amazónico'],
  ['2026-08-06', 'Día de la Independencia'], ['2026-11-02', 'Todos Santos'], ['2026-12-25', 'Navidad'],
  ['2027-01-01', 'Año Nuevo'], ['2027-01-22', 'Día del Estado Plurinacional'], ['2027-02-08', 'Carnaval'], ['2027-02-09', 'Carnaval'],
  ['2027-03-26', 'Viernes Santo'], ['2027-05-01', 'Día del Trabajo'], ['2027-05-27', 'Corpus Christi'], ['2027-06-21', 'Año Nuevo Andino Amazónico'],
  ['2027-08-06', 'Día de la Independencia'], ['2027-11-02', 'Todos Santos'], ['2027-12-25', 'Navidad'],
].map(([f, t]) => ({ f, t, alcance: 'Nacional' }))
export const MARCA_FERIADOS = { rrhh: 'RRHH, al registrar, programar y revisar', todos: 'RRHH y también el colaborador al pedir', no: 'Nadie: vale solo el calendario' }
export const puedeMarcar = (cfg, quien) => (quien === 'colaborador' ? cfg?.feriadosMarca === 'todos' : cfg?.feriadosMarca !== 'no')
/* El calendario como mapa fecha → nombre. */
export const calendarioFeriados = cfg => new Map((cfg?.feriados || []).map(x => [x.f, x.t]))

/* LOS DÍAS DE UNA VACACIÓN, todo junto: el desglose día por día (con el nombre del feriado), el total,
   el retorno y los feriados que quedan guardados en la vacación. `fer` son los días que alguien marcó
   como feriado y `quita` los del calendario que desmarcó. */
export function cuentaDias(desde, hasta, cfg, { forma = 'dias', parte = 'tarde', fer = [], quita = [] } = {}) {
  const cal = calendarioFeriados(cfg)
  const fin = forma === 'medio' ? desde : hasta
  const enRango = f => desde && fin && f >= desde && f <= fin
  const feriados = forma === 'medio' ? [] : [...new Set([...[...cal.keys()].filter(f => enRango(f) && !quita.includes(f)), ...fer.filter(enRango)])].sort()
  const dg = desglose(desde, fin, { forma, feriados, sabado: cfg?.sabado ?? null, nombres: cal })
  // El retorno salta los feriados de la vacación y los del calendario que vienen después.
  const saltar = [...feriados, ...[...cal.keys()].filter(f => !quita.includes(f))]
  const retorno = fin ? retornoDe(fin, { forma, parte, feriados: saltar, sabado: cfg?.sabado ?? null }) : ''
  return { lista: dg.lista, total: dg.total, retorno, feriados, delCalendario: feriados.filter(f => cal.has(f)).length }
}
/* Marcar o desmarcar un día: si es del calendario, se anota en `quita`; si no, en `fer`. */
export function alternarFeriado({ fer = [], quita = [] }, f, cfg) {
  const cal = calendarioFeriados(cfg)
  if (cal.has(f)) return { fer, quita: quita.includes(f) ? quita.filter(x => x !== f) : [...quita, f] }
  return { quita, fer: fer.includes(f) ? fer.filter(x => x !== f) : [...fer, f] }
}
/* De los feriados guardados en una vacación, lo que hay que anotar para volver a contarla. */
export function marcasDe(v, cfg) {
  const cal = calendarioFeriados(cfg)
  const fer = (v.feriados || []).filter(f => !cal.has(f))
  const quita = [...cal.keys()].filter(f => f >= v.desde && f <= (v.hasta || v.desde) && !(v.feriados || []).includes(f))
  return { fer, quita }
}

/* CADA VACACIÓN ES UN REGISTRO, venga de donde venga (aviso 23). Es el movimiento `tomada` de siempre,
   con más datos: origen, forma (días o medio día), retorno, feriados, estado, papeleta, aprobaciones e
   historial. Las cargadas antes de este aviso se leen como «Cargada por RRHH», aprobadas (o anuladas). */
export const ORIGEN_VAC = { registro: 'Cargada por RRHH', programacion: 'Programación', celular: 'Pedida desde el celular', excel: 'Importada de Excel', asistencia_pro: 'Asistencia Pro' }
/* «programada» es de Asistencia Pro: el plan que todavía no se pidió. No baja el saldo hasta que se
   confirma, se pide y se aprueba. */
export const estadoVac = m => (m.estado === 'anulada' || m.anulado ? 'anulada' : m.estado || 'aprobada')
/* Bajan el saldo las aprobadas y las confirmadas, con cualquier fecha. Las pendientes se muestran
   aparte («pedidos»); las rechazadas, canceladas y anuladas no cuentan. */
export const cuentaVac = m => (m.tipo === 'tomada' ? ['aprobada', 'confirmada'].includes(estadoVac(m)) : !m.anulado)

export const TIPOS_MOV = {
  tomada: { t: 'Vacación', signo: -1 },
  ajuste: { t: 'Ajuste', signo: 1 },   // positivo devuelve días (p. ej. una baja médica); negativo los quita
  inicial: { t: 'Saldo al empezar en Souly', signo: 1 }, // reemplaza lo ganado y usado antes de su fecha
}

/* Los días de una gestión según la escala: el último tramo que ya empezó. */
export const diasDeGestion = (n, escala = ESCALA_VAC_INICIAL) => {
  const es = escalaValida(escala) ? escala : ESCALA_VAC_INICIAL
  return Number([...es].reverse().find(t => n >= t.desde).dias)
}

export const r5 = n => Math.round((n + Number.EPSILON) * 100000) / 100000
const iso = d => d.toISOString().slice(0, 10)
export const masDias = (fecha, n) => { const x = new Date(fecha + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return iso(x) }
export const masAnios = (fecha, n) => { const [a, m, d] = fecha.split('-').map(Number); const x = new Date(Date.UTC(a + n, m - 1, d)); if (x.getUTCDate() !== d) x.setUTCDate(0); return iso(x) }
const menosUnDia = fecha => { const x = new Date(fecha + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return iso(x) }

/* Días entre dos fechas con un año de 360 (30 por mes), como las duodécimas. */
export function dias360(desde, hasta) {
  const [a1, m1, d1] = desde.split('-').map(Number)
  const [a2, m2, d2] = hasta.split('-').map(Number)
  return (a2 - a1) * 360 + (m2 - m1) * 30 + (Math.min(d2, 30) - Math.min(d1, 30))
}

/* Las gestiones de una persona hasta una fecha: las cumplidas y la que está en curso. */
export function gestionesHasta(ingreso, fecha, escala = ESCALA_VAC_INICIAL) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ingreso || '') || !fecha || fecha < ingreso) return []
  const out = []
  for (let n = 1; n < 80; n++) {
    const desde = masAnios(ingreso, n - 1)
    if (desde > fecha) break
    const hasta = menosUnDia(masAnios(ingreso, n))
    const dias = diasDeGestion(n, escala)
    const cumplida = hasta < fecha
    const ganados = cumplida ? dias : r5(dias * Math.max(0, dias360(desde, fecha)) / 360)
    out.push({ n, desde, hasta, escala: dias, cumplida, ganados })
  }
  return out
}

/* EL KÁRDEX: cada gestión con lo ganado, lo usado (de la más antigua a la más nueva) y lo que
   queda. `movs` son los movimientos de la persona; `fecha`, el día al que se calcula. */
/* `conProgramadas` (25/11/2026): en la pantalla, una vacación registrada por adelantado (con fecha
   después de hoy) ya cuenta: son días comprometidos, y sin esto el saldo no bajaba y el movimiento
   no aparecía hasta llegar la fecha. El finiquito no la usa: cuenta lo tomado hasta el retiro. */
export function kardex(persona, movs = [], fecha, cfg = CONFIG_VACACIONES_INICIAL, { conProgramadas = false } = {}) {
  const ingreso = persona?.ficha?.['3.25'] || null
  const gestiones = gestionesHasta(ingreso, fecha, cfg?.escala).map(g => ({ ...g, usados: 0 }))
  const mios = (movs || []).filter(m => m.personaId === persona?.id && cuentaVac(m) && ((m.desde || m.fecha || '') <= fecha || (conProgramadas && m.tipo === 'tomada')))
    .sort((a, b) => (a.desde || a.fecha || '').localeCompare(b.desde || b.fecha || ''))
  /* EL SALDO AL EMPEZAR EN SOULY reemplaza todo lo anterior: a esa fecha, la persona tenía esos días.
     Se resta lo que Souly calcularía como ganado hasta ese día y se cuentan solo los usos desde ahí.
     Sin saldo inicial, Souly cuenta todas las gestiones desde el ingreso como no usadas. */
  const ini = mios.filter(m => m.tipo === 'inicial').pop() || null
  const base = ini ? r5(gestionesHasta(ingreso, ini.desde, cfg?.escala).reduce((a, g) => a + g.ganados, 0)) : 0
  const desdeIni = m => !ini || (m.desde || m.fecha || '') >= ini.desde
  const extra = mios.filter(m => m.tipo === 'ajuste' && desdeIni(m)).reduce((a, m) => a + Number(m.dias || 0), 0) + (ini ? Number(ini.dias || 0) - base : 0)
  let usados = mios.filter(m => m.tipo === 'tomada' && desdeIni(m)).reduce((a, m) => a + Number(m.dias || 0), 0)
  const totalUsados = usados
  // Tomados (hasta la fecha) y por tomar (aprobados con fecha después); los pedidos no bajan el saldo.
  const tomados = r5(mios.filter(m => m.tipo === 'tomada' && desdeIni(m) && (m.desde || '') <= fecha).reduce((a, m) => a + Number(m.dias || 0), 0))
  const pedidos = r5((movs || []).filter(m => m.personaId === persona?.id && m.tipo === 'tomada' && estadoVac(m) === 'pendiente' && desdeIni(m)).reduce((a, m) => a + Number(m.dias || 0), 0))
  // Lo usado se descuenta de la gestión más antigua; con saldo inicial, desde la gestión de esa fecha.
  for (const g of gestiones) {
    if (ini && g.hasta < ini.desde) { g.antes = true; g.saldo = 0; continue }
    // La gestión donde cae el saldo inicial cuenta solo lo ganado desde esa fecha.
    const previo = ini && g.desde < ini.desde ? r5(g.escala * dias360(g.desde, ini.desde) / 360) : 0
    g.desdeIni = previo ? r5(g.ganados - previo) : null
    const gan = r5(g.ganados - previo)
    const u = Math.min(gan, usados); g.usados = r5(u); g.saldo = r5(gan - u); usados = r5(usados - u)
  }
  const cumplioAnio = gestiones.some(g => g.cumplida)
  const ganados = r5(gestiones.reduce((a, g) => a + g.ganados, 0))
  const enCurso = gestiones.find(g => !g.cumplida) || null
  const saldo = r5(ganados + extra - totalUsados)
  // Antes del año: lo que va ganando se muestra, pero no se puede usar salvo que la empresa lo permita.
  const disponible = cumplioAnio || cfg.antesDelAnio ? saldo : r5(extra - totalUsados)
  const avisos = []
  if (!ingreso) avisos.push('Falta la fecha de ingreso en su ficha')
  if (disponible < 0) avisos.push(`Usó ${String(r5(-disponible)).replace('.', ',')} días más de los que tiene`)
  return { ingreso, gestiones, movimientos: mios, ganados, extra: r5(extra), usados: r5(totalUsados), tomados, porTomar: r5(totalUsados - tomados), pedidos, saldo, disponible, usaGanados: !!(cumplioAnio || cfg.antesDelAnio), cumplioAnio, enCurso, sobrante: r5(usados), avisos, inicial: ini ? { fecha: ini.desde, dias: Number(ini.dias), base } : null, primerAnio: ingreso ? masAnios(ingreso, 1) : null }
}

/* LO QUE SE PAGA AL RETIRARSE (para el finiquito): las gestiones cumplidas que quedan y las
   duodécimas de la gestión en curso. Antes del primer año, nada (P2). */
export function vacacionAlRetiro(persona, movs, fechaRetiro, cfg) {
  const k = kardex(persona, movs, fechaRetiro, cfg)
  if (!k.cumplioAnio) return { dias: 0, k, nota: 'No cumplió el año: no le corresponde vacación' }
  return { dias: Math.max(0, k.saldo), k, nota: null }
}

/* LOS DÍAS HÁBILES ENTRE DOS FECHAS, para sugerir: de lunes a viernes, y el sábado según la empresa
   (medio o completo). Sin elegir, el sábado no cuenta y se avisa. No mira feriados: para eso,
   `cuentaDias`. */
export function habilesEntre(desde, hasta, sabado) {
  if (!desde || !hasta || hasta < desde) return 0
  let n = 0
  for (let x = new Date(desde + 'T00:00:00Z'); iso(x) <= hasta; x.setUTCDate(x.getUTCDate() + 1)) {
    const d = x.getUTCDay()
    if (d >= 1 && d <= 5) n += 1
    else if (d === 6) n += sabado === 'completo' ? 1 : sabado === 'medio' ? 0.5 : 0
  }
  return n
}

export const dec = (n, k = 2) => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: k, maximumFractionDigits: k, useGrouping: 'always' })

/* ── AVISO 23 (05/12/2026): LO QUE AGREGA LA MAQUETA «VACACIONES REESTRUCTURADAS» ────────────────── */

/* EL KÁRDEX POR GESTIÓN, como el Salar: una fila por gestión (de aniversario a aniversario), de la más
   antigua a la más nueva, con días ganados, utilizados y disponibles. Lo utilizado se descuenta desde
   la gestión más antigua. Con saldo inicial, lo usado antes de entrar a Souly (lo ganado hasta esa
   fecha menos el saldo inicial) se reparte igual y se marca «antes de Souly»; si el saldo inicial
   supera lo ganado, la diferencia va aparte («Saldo inicial sin gestión»). Las filas, la sobra y los
   ajustes suman exactamente el saldo. */
export function porGestion(k) {
  const ini = k.inicial
  const filas = k.gestiones.map(g => ({ n: g.n, e: g.escala, desde: g.desde, hasta: g.hasta, cumplida: g.cumplida, gan: g.ganados, uso: 0, antes: 0 }))
  const pre0 = ini ? Math.max(0, r5(ini.base - ini.dias)) : 0
  const sobra = ini ? Math.max(0, r5(ini.dias - ini.base)) : 0
  let pre = pre0
  for (const f of filas) {
    if (!pre) break
    const cap = f.hasta < ini.fecha ? f.gan : f.desde < ini.fecha ? r5(f.e * dias360(f.desde, ini.fecha) / 360) : 0
    const u = Math.min(cap, pre); f.uso = r5(f.uso + u); f.antes = r5(u); pre = r5(pre - u)
  }
  let usados = k.usados
  for (const f of filas) { if (!usados) break; const u = Math.min(r5(f.gan - f.uso), usados); f.uso = r5(f.uso + u); usados = r5(usados - u) }
  filas.forEach(f => { f.disp = r5(f.gan - f.uso) })
  // Lo usado de más (saldo negativo) queda en la última gestión.
  if (usados > 0 && filas.length) { const l = filas[filas.length - 1]; l.uso = r5(l.uso + usados); l.disp = r5(l.disp - usados) }
  const completas = r5(filas.filter(f => f.cumplida).reduce((a, f) => a + f.gan, 0))
  const duo = r5(filas.filter(f => !f.cumplida).reduce((a, f) => a + f.gan, 0))
  const ajustes = r5(k.extra - (ini ? ini.dias - ini.base : 0))
  return { filas, pre: pre0, sobra, ajustes, completas, duo, total: r5(completas + duo), uso: r5(filas.reduce((a, f) => a + f.uso, 0)) }
}

/* DÍAS ENTEROS: solo se quita la fracción de la gestión en curso (las duodécimas), cortando, sin
   redondear hacia arriba. Lo demás —gestiones cumplidas, tomados, medios días— queda tal cual. */
export const fraccionEnCurso = k => (k?.enCurso ? r5(k.enCurso.ganados - Math.trunc(k.enCurso.ganados)) : 0)
export const enVer = (n, k, ver) => (ver === 'duo' ? n : r5(n - fraccionEnCurso(k)))

/* EL DESGLOSE DÍA POR DÍA: cada fecha del rango dice si cuenta y cuánto. El sábado, según la empresa;
   los feriados salen del calendario de la empresa y de lo que marque quien puede (ver `cuentaDias`).
   Medio día: 0,5. */
export function desglose(desde, hasta, { forma = 'dias', feriados = [], sabado = null, nombres = null } = {}) {
  if (forma === 'medio') return { lista: desde ? [{ f: desde, txt: 'Medio día', val: 0.5, cls: '', habil: false }] : [], total: desde ? 0.5 : 0 }
  const lista = []; let total = 0
  if (!desde || !hasta || hasta < desde) return { lista, total }
  for (let f = desde; f <= hasta && lista.length < 93; f = masDias(f, 1)) {
    const d = new Date(f + 'T00:00:00Z').getUTCDay()
    let val = 0, txt, cls = ''
    if (feriados.includes(f)) { txt = `Feriado${nombres?.get(f) ? ` · ${nombres.get(f)}` : ''} · no se cuenta`; cls = 'fer' }
    else if (d >= 1 && d <= 5) { val = 1; txt = 'Día hábil' }
    else if (d === 6) { val = sabado === 'completo' ? 1 : sabado === 'medio' ? 0.5 : 0; txt = val ? `Sábado · ${val === 1 ? 'día completo' : 'medio día'}` : 'Sábado · no se cuenta'; cls = val ? '' : 'no' }
    else { txt = 'Domingo · no se cuenta'; cls = 'no' }
    total += val
    lista.push({ f, txt, val, cls, habil: d >= 1 && d <= 5 })
  }
  return { lista, total }
}

/* EL RETORNO: el primer día laborable después de «hasta», saltando feriados. Medio día por la mañana:
   vuelve ese mismo día por la tarde. */
export function retornoDe(hasta, { forma = 'dias', parte = 'tarde', feriados = [], sabado = null } = {}) {
  if (!hasta) return ''
  if (forma === 'medio' && parte === 'manana') return hasta
  let f = masDias(hasta, 1)
  for (let i = 0; i < 20; i++) {
    const d = new Date(f + 'T00:00:00Z').getUTCDay()
    if (!feriados.includes(f) && ((d >= 1 && d <= 5) || (d === 6 && sabado && sabado !== 'no'))) return f
    f = masDias(f, 1)
  }
  return f
}

/* UNA VACACIÓN LISTA PARA MOSTRAR: las de antes del aviso 23 no traen origen, estado, retorno ni
   historial; se completan al leerlas, sin tocar lo guardado. */
export function vistaVac(m, cfg = CONFIG_VACACIONES_INICIAL) {
  const forma = m.forma || 'dias'
  const hasta = m.hasta || m.desde
  const eventos = m.eventos?.length ? m.eventos : [
    { cuando: m.creado || '', que: 'Registro', quien: m.por || '', coment: m.nota || '' },
    ...(m.anulado ? [{ cuando: m.anulado.cuando || '', que: 'Anulación', quien: m.anulado.por || '', coment: m.anulado.motivo || '' }] : []),
  ]
  return { ...m, forma, hasta, origen: m.origen || 'registro', estado: estadoVac(m), retorno: m.retorno || retornoDe(hasta, { forma, parte: m.parte, feriados: m.feriados || [], sabado: cfg.sabado }), eventos, motivo: m.motivo || m.anulado?.motivo || '' }
}

/* EL ESTADO QUE SE VE: «Tomada» y «En curso» no se guardan, salen de las fechas. */
export function estadoVisible(v, hoy, cfg = CONFIG_VACACIONES_INICIAL) {
  const e = v.estado
  if (e === 'pendiente') return ['Por aprobar', 'ambar']
  if (e === 'programada') return ['Programada', 'gris']
  if (e === 'rechazada') return ['Rechazada', 'rojo']
  if (e === 'cancelada') return ['Cancelada por la persona', 'gris']
  if (e === 'anulada') return [v.motivo === 'Venció sin confirmar' ? 'Anulada · venció sin confirmar' : 'Anulada', 'gris']
  if (v.hasta < hoy) return ['Tomada', 'navy']
  if (v.desde <= hoy) return ['En curso', 'verde']
  if (v.origen === 'programacion' && e === 'aprobada' && cfg.confirmar) return ['Aprobada · falta que la confirme', 'azul']
  if (e === 'confirmada') return ['Confirmada', 'verde']
  return ['Aprobada', 'verde']
}
export const faltaConfirmar = (v, hoy, cfg) => v.origen === 'programacion' && v.estado === 'aprobada' && cfg.confirmar && v.desde > hoy

/* LA ANTIGÜEDAD EN PALABRAS, para el kárdex descargado: «7 años, 8 meses y 22 días». */
export function antiguedadTxt(ingreso, hoy) {
  if (!ingreso) return '—'
  const y = gestionesHasta(ingreso, hoy).filter(g => g.cumplida).length
  const d = Math.max(0, dias360(masAnios(ingreso, y), hoy)), m = Math.floor(d / 30)
  return `${y} ${y === 1 ? 'año' : 'años'}, ${m} ${m === 1 ? 'mes' : 'meses'} y ${d % 30} ${d % 30 === 1 ? 'día' : 'días'}`
}

/* EL NÚMERO DE PAPELETA: «2026-0031», único por empresa y año. Desde el 11/12/2026 (aviso 26) lo
   lleva toda vacación, venga de donde venga (celular, RRHH, programación o Excel), y se le pone al
   crearla, con el año de ese día. Una anulada o rechazada conserva el suyo: no se reusa. */
export function siguientePapeleta(movs, anio) {
  const n = (movs || []).filter(m => String(m.pap || '').startsWith(`${anio}-`)).map(m => Number(m.pap.slice(5)) || 0)
  return `${anio}-${String((n.length ? Math.max(...n) : 0) + 1).padStart(4, '0')}`
}
/* Varios números seguidos, para lo que se guarda de una vez (Programar con varias filas, por lote). */
export function papeletasNuevas(movs, anio, cuantas) {
  const out = []
  for (let i = 0; i < cuantas; i++) out.push(siguientePapeleta([...(movs || []), ...out.map(pap => ({ pap }))], anio))
  return out
}
/* Las vacaciones guardadas antes del aviso 26 sin número lo reciben al leerlas, por orden de creación
   y con el año en que se crearon. Devuelve null si no falta ninguno. */
export function numerarPapeletas(movs) {
  const sin = (movs || []).filter(m => m.tipo === 'tomada' && !m.pap)
  if (!sin.length) return null
  const año = m => String(m.creado || m.pedido || m.desde || '').slice(0, 4)
  const orden = [...sin].sort((a, b) => String(a.creado || a.desde || '').localeCompare(String(b.creado || b.desde || '')))
  const dados = new Map(), hechos = []
  for (const m of orden) { const pap = siguientePapeleta([...(movs || []), ...hechos], año(m)); hechos.push({ pap }); dados.set(m.id, pap) }
  return movs.map(m => (dados.has(m.id) ? { ...m, pap: dados.get(m.id) } : m))
}

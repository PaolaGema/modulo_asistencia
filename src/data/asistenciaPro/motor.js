/* ── EL MOTOR DE ASISTENCIA PRO (15 dic 2026) ──────────────────────────────────────────────────
   Cruza lo programado (el horario de cada colaborador en cada fecha) con lo efectivo (sus
   marcaciones) y da, por jornada: falta, atraso, abandono, HE potencial, recargo nocturno, tiempo
   programado (TP) y tiempo trabajado efectivo (TEF). Son las reglas del módulo de Asistencia de
   SALAR, reconstruidas y verificadas con datos reales en el informe de relevamiento (12/12/2026):

     · la entrada es la marcación MÁS CERCANA a la hora de inicio dentro de su ventana; la salida,
       la más cercana a la hora de fin dentro de la suya. Una marcación se usa una sola vez;
     · marcaciones a menos de `minEntreMarcaciones` (3 min) de la anterior son duplicadas;
     · atraso y abandono se miden en SEGUNDOS (se muestran mm:ss); con tolerancia, si se supera
       se cuenta todo (o solo el exceso, según el parámetro);
     · la HE potencial suma los MINUTOS COMPLETOS de llegada anticipada y de salida tardía, menos
       el tiempo muerto del horario: ⌊(inicio − entrada − tm)/60⌋ + ⌊(salida − fin − tm)/60⌋;
     · jornada FLEXIBLE: no hay atraso; cuentan las horas. Si trabajó menos que lo programado, la
       diferencia es abandono; si trabajó más, HE potencial;
     · DESCANSO intermedio: sus minutos no son tiempo programado ni trabajado (los que caen dentro de
       su rango y mientras la persona estaba). No pide marcación;
     · sin ninguna marca, el tramo suma siempre su valor de falta (0.5 = medio día). Con una sola
       marca queda «incompleta» (por revisar) y decide el parámetro `marcaIncompleta`: toda la falta,
       la mitad o un cuarto (las de SALAR), o no descontar y completarla con la hora del horario.

   Todo son funciones puras: mismas entradas, mismo resultado. El tiempo se cuenta en segundos
   desde el 1/1/2026 (`ts`), así una jornada que cruza la medianoche no necesita casos especiales.
   No importa nada del módulo Asistencia de siempre. */

// ── Fechas y horas ────────────────────────────────────────────────────────────────────────────
const BASE = Date.UTC(2026, 0, 1)
/* Las dos se llaman cientos de miles de veces al calcular un mes: lo ya convertido se recuerda. */
const numDe = new Map(), isoPor = new Map()
export const diaNum = iso => {
  let n = numDe.get(iso)
  if (n === undefined) { n = Math.round((Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - BASE) / 86400000); if (iso.length === 10) numDe.set(iso, n) }
  return n
}
export const isoDe = n => {
  let iso = isoPor.get(n)
  if (iso === undefined) { iso = new Date(BASE + n * 86400000).toISOString().slice(0, 10); isoPor.set(n, iso) }
  return iso
}
/* 1 = lunes … 7 = domingo, como el detalle de un horario. */
export const diaSemana = iso => ((diaNum(iso) + 3) % 7 + 7) % 7 + 1 // el 1/1/2026 fue jueves
export const sumarDias = (iso, n) => isoDe(diaNum(iso) + n)
export const fechasEntre = (desde, hasta) => { const out = []; for (let n = diaNum(desde); n <= diaNum(hasta); n++) out.push(isoDe(n)); return out }

/* «08:00» o «07:32:21» → segundos del día. */
export const hmsASeg = t => { if (!t) return null; const [h, m, s] = String(t).split(':').map(Number); return h * 3600 + (m || 0) * 60 + (s || 0) }
export const tsDe = (iso, hms) => diaNum(iso) * 86400 + hmsASeg(hms)
export const fechaDeTs = ts => isoDe(Math.floor(ts / 86400))
const dos = n => String(n).padStart(2, '0')
export const horaDeTs = (ts, conSeg = true) => { const s = ((ts % 86400) + 86400) % 86400; return `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}${conSeg ? `:${dos(s % 60)}` : ''}` }
/* Atrasos y abandonos: minutos y segundos, aunque pasen de una hora (99:45 = 99 min 45 s). */
export const fmtMMSS = seg => (seg ? `${dos(Math.floor(seg / 60))}:${dos(Math.round(seg % 60))}` : '0')
/* HE, RN, TP y TEF: horas y minutos (214:30). */
export const fmtHHMM = min => (min ? `${dos(Math.floor(min / 60))}:${dos(Math.round(min % 60))}` : '0')
/* Faltas en días, con coma y sin ceros de más: 0,5 · 0,125 · 1. */
export const fmtFalta = v => (v ? String(Math.round(v * 1000) / 1000).replace('.', ',') : '0')

// ── El horario de un día ──────────────────────────────────────────────────────────────────────
/* Las jornadas que el horario programa para una fecha, en `ts` absolutos. Una jornada cuyo fin es
   menor o igual que su inicio termina al día siguiente (turno de noche). */
export function jornadasDelDia(horario, iso) {
  if (!horario) return []
  const lista = horario.dias?.[diaSemana(iso)] || []
  return lista.filter(j => j && j.inicio && j.fin).map((j, i) => {
    const ini = tsDe(iso, j.inicio)
    let fin = tsDe(iso, j.fin)
    if (fin <= ini) fin += 86400
    /* El descanso, también en `ts`: su rango puede caer pasada la medianoche. */
    const d = j.descanso, hayDesc = d?.hab && d.min > 0 && d.desde && d.hasta
    const desde = t => ini + ((hmsASeg(t) - hmsASeg(j.inicio) + 86400) % 86400)
    const desc = hayDesc ? { ini: desde(d.desde), fin: desde(d.hasta), seg: d.min * 60 } : null
    return { ...j, n: i + 1, ini, fin, desc }
  })
}

/* UN PERMISO POR HORAS cae dentro del horario de ese día, con `margen` minutos a cada lado (SALAR: 2). Devuelve
   por qué no, o ''. Un horario flexible no tiene horas fijas: no se revisa. */
export function permisoFueraDeHorario(horario, iso, desde, hasta, margen = 0) {
  const js = jornadasDelDia(horario, iso)
  if (!js.length) return 'ese día no tiene horario'
  if (js.some(j => j.flexible)) return ''
  const ini = js[0].ini - margen * 60, fin = js[js.length - 1].fin + margen * 60, a = tsDe(iso, desde), b = tsDe(iso, hasta)
  // (un turno que pasa la medianoche: las 02:00 son del día siguiente)
  return [0, 86400].some(k => a + k >= ini && b + k <= fin) ? '' : `su horario ese día es de ${horaDeTs(js[0].ini, false)} a ${horaDeTs(js[js.length - 1].fin, false)}`
}

/* EL REDONDEO de minutos: `cada` 0 = sin redondear; modo abajo · cercano · arriba. */
export function redondear(min, cada, modo = 'abajo') {
  if (!(cada > 0) || !min) return min
  return (modo === 'arriba' ? Math.ceil : modo === 'cercano' ? Math.round : Math.floor)(min / cada) * cada
}

// ── Las marcaciones ───────────────────────────────────────────────────────────────────────────
/* Ordenadas y sin duplicadas: una marcación a menos de `minSeg` de la anterior que quedó se ignora. */
export function limpiarMarcas(tsList, minSeg = 180) {
  const orden = [...tsList].sort((a, b) => a - b)
  const out = []
  for (const t of orden) if (!out.length || t - out[out.length - 1] >= minSeg) out.push(t)
  return out
}

/* EMPAREJAR MARCACIONES CON HORAS PROGRAMADAS («la más cercana en cualquier sentido»).
   Cada entrada y cada salida del día es un punto con su ventana. Se arman todos los pares
   (punto, marcación) que caen en su ventana y se asignan del más cercano al más lejano, cada
   punto y cada marcación una sola vez. Así la salida de la mañana (12:04, a 4 min de las 12:00)
   no se la queda la entrada de la tarde (13:00, a 55 min) aunque también caiga en su ventana. */
function emparejar(jornadas, marcas) {
  const puntos = jornadas.flatMap((j, i) => [
    { i, lado: 'ent', t: j.ini, antes: j.ventIngIni ?? 180, despues: j.ventIngFin ?? 180 },
    { i, lado: 'sal', t: j.fin, antes: j.ventSalIni ?? 180, despues: j.ventSalFin ?? 180 },
  ])
  const pares = []
  puntos.forEach((pt, k) => marcas.forEach(m => {
    if (m >= pt.t - pt.antes * 60 && m <= pt.t + pt.despues * 60) pares.push({ k, m, d: Math.abs(m - pt.t) })
  }))
  pares.sort((a, b) => a.d - b.d)
  const ents = jornadas.map(() => null), sals = jornadas.map(() => null)
  const puntoListo = new Set(), marcaUsada = new Set()
  for (const { k, m } of pares) {
    if (puntoListo.has(k) || marcaUsada.has(m)) continue
    const pt = puntos[k]
    // Dentro de una jornada, la entrada va antes que la salida.
    if (pt.lado === 'ent' && sals[pt.i] != null && m >= sals[pt.i]) continue
    if (pt.lado === 'sal' && ents[pt.i] != null && m <= ents[pt.i]) continue
    ;(pt.lado === 'ent' ? ents : sals)[pt.i] = m
    puntoListo.add(k); marcaUsada.add(m)
  }
  return { ents, sals }
}

/* Los minutos de [a, b] que caen en el tramo nocturno de cada día (p. ej. 20:00–06:00). */
export function minutosNocturnos(a, b, inicioRN, finRN) {
  if (a == null || b == null || b <= a) return 0
  const iniS = hmsASeg(inicioRN), finS = hmsASeg(finRN)
  let total = 0
  for (let d = Math.floor(a / 86400) - 1; d <= Math.floor(b / 86400); d++) {
    const tIni = d * 86400 + iniS
    const tFin = finS > iniS ? d * 86400 + finS : (d + 1) * 86400 + finS
    total += Math.max(0, Math.min(b, tFin) - Math.max(a, tIni))
  }
  return Math.floor(total / 60)
}

// ── Una jornada ───────────────────────────────────────────────────────────────────────────────
/* `p` son los parámetros generales; `h` el horario (tolerancias y tiempos muertos). Devuelve los
   valores CALCULADOS; el procesamiento los copia como EFE para que RR.HH. los ajuste. */
export function calcularJornada(j, ent, sal, h, p) {
  const prog = j.fin - j.ini - (j.desc?.seg || 0)
  const r = { ent, sal, falta: 0, atraso: 0, abandono: 0, heMin: 0, rnMin: 0, tpMin: Math.round(prog / 60), tefMin: 0, tardeSeg: 0, graciaSeg: 0, antesSalSeg: 0, graciaSalSeg: 0, antesMin: 0, despuesMin: 0, tolMin: j.flexible ? 0 : h.toleranciaAtraso || 0 }
  const sinNada = ent == null && sal == null
  r.incompleta = (ent == null) !== (sal == null)
  if (j.obligatoria !== false) {
    const valor = j.valorFalta ?? 0.5
    // Lo guardado antes del 17 dic decía `sinMarcacion`: «atraso» era no descontar; el resto, falta.
    const modo = p.marcaIncompleta || (p.sinMarcacion === 'atraso' ? 'nada' : 'falta')
    if (sinNada) r.falta = valor
    else if (r.incompleta && modo === 'falta') r.falta = valor
    // Las de SALAR: descontar solo una parte del valor de falta.
    else if (r.incompleta && modo === 'media') r.falta = valor / 2
    else if (r.incompleta && modo === 'cuarto') r.falta = valor / 4
    else if (r.incompleta && modo === 'horario') {
      // Se da por marcada a la hora del horario la que falta: sin falta, sin atraso ni abandono por ese lado.
      if (ent == null) ent = j.ini; else sal = j.fin
      r.ent = ent; r.sal = sal; r.completada = true
    }
  }
  const descansado = ent != null && sal != null && j.desc ? Math.min(j.desc.seg, Math.max(0, Math.min(sal, j.desc.fin) - Math.max(ent, j.desc.ini))) : 0
  const trabajado = ent != null && sal != null ? Math.max(0, sal - ent - descansado) : null
  if (ent != null && !j.flexible) {
    const seg = Math.max(0, ent - j.ini)
    const tol = (h.toleranciaAtraso || 0) * 60
    r.atraso = seg <= tol ? 0 : p.toleranciaCuenta === false ? seg - tol : seg
    // Lo que llegó tarde de verdad y lo que le perdonó su horario: se muestran aunque no se descuente nada.
    r.tardeSeg = seg; r.graciaSeg = seg - r.atraso
  }
  if (j.flexible ? trabajado != null : sal != null) {
    const seg = Math.max(0, j.flexible ? prog - trabajado : j.fin - sal)
    const tol = (h.toleranciaAdelanto || 0) * 60
    r.abandono = seg <= tol ? 0 : p.toleranciaCuenta === false ? seg - tol : seg
    r.antesSalSeg = seg; r.graciaSalSeg = seg - r.abandono
  }
  const antes = ent != null ? Math.floor(Math.max(0, j.ini - ent - (h.tmHeEnt || 0) * 60) / 60) : 0
  const despues = sal != null ? Math.floor(Math.max(0, sal - j.fin - (h.tmHeSal || 0) * 60) / 60) : 0
  /* Dónde cayeron esas horas extra: primero las de después de su salida, luego las de antes de entrar.
     Sirve para saber cuáles fueron de noche (`separarHE`). */
  const finHE = j.fin + (h.tmHeSal || 0) * 60
  r.heMin = !j.flexible ? antes + despues
    : trabajado != null ? Math.floor(Math.max(0, trabajado - prog - ((h.tmHeEnt || 0) + (h.tmHeSal || 0)) * 60) / 60) : 0
  if (r.heMin < (p.minMinutosHE || 0)) r.heMin = 0
  r.heTramos = !r.heMin ? [] : j.flexible ? [[sal - r.heMin * 60, sal]] : [[finHE, finHE + despues * 60], [ent, ent + antes * 60]].filter(([a, b]) => b > a)
  if (r.heMin && !j.flexible) { r.antesMin = antes; r.despuesMin = despues }
  r.heMin = redondear(r.heMin, p.redondeoHE, p.redondeoHEModo)
  if (ent != null && sal != null && sal > ent) {
    r.tefMin = Math.floor(trabajado / 60)
    /* El recargo es de las horas de noche DENTRO de su horario: las de fuera son hora extra de noche, que
       ya se paga con el recargo incluido (si no, se pagaría dos veces). */
    if (h.rn && p.rn?.habilitado) r.rnMin = j.flexible ? minutosNocturnos(ent, sal - r.heMin * 60, p.rn.inicio, p.rn.fin) : minutosNocturnos(Math.max(ent, j.ini), Math.min(sal, j.fin), p.rn.inicio, p.rn.fin)
    r.rnMin = redondear(r.rnMin, p.redondeoRN, p.redondeoRNModo)
  }
  return r
}

// ── Un día de un colaborador ──────────────────────────────────────────────────────────────────
/* `marcas`: los `ts` vigentes del colaborador (conviene pasar los de la víspera al día siguiente,
   por los turnos de noche). `feriado`: el feriado de esa fecha, si hay. */
export function procesarDia({ iso, horario, marcas, feriado, p }) {
  const jornadas = jornadasDelDia(horario, iso)
  if (!jornadas.length) return []
  if (feriado && !horario.programarFeriados) {
    return jornadas.map(j => ({ fecha: iso, n: j.n, progEnt: j.ini, progSal: j.fin, feriado: feriado.nombre, ...vacia(j), ...(p.feriadoCuenta ? (min => ({ tpMin: min, tefMin: min }))(Math.round((j.fin - j.ini - (j.desc?.seg || 0)) / 60)) : {}) }))
  }
  const limpias = limpiarMarcas(marcas, (p.minEntreMarcaciones ?? 3) * 60)
  const { ents, sals } = emparejar(jornadas, limpias)
  return jornadas.map((j, i) => {
    let ent = ents[i], sal = sals[i]
    // Una salida antes de su entrada no es de esta jornada.
    if (ent != null && sal != null && sal <= ent) sal = null
    return { fecha: iso, n: j.n, progEnt: j.ini, progSal: j.fin, ventEnt: [j.ventIngIni ?? 180, j.ventIngFin ?? 180], ventSal: [j.ventSalIni ?? 180, j.ventSalFin ?? 180], feriado: feriado?.nombre || null, ...calcularJornada(j, ent, sal, horario, p) }
  })
}
const vacia = j => ({ ent: null, sal: null, falta: 0, atraso: 0, abandono: 0, heMin: 0, rnMin: 0, tpMin: 0, tefMin: 0, _j: j.n })

// ── Horas extra por tipo y dominical (28 dic 2026) ────────────────────────────────────────────
/* EN QUÉ SE PAGAN LAS HORAS EXTRA APROBADAS DE UNA JORNADA. La planilla paga distinto la de día normal,
   la de domingo, la de feriado y la de noche; cada minuto va a un solo tipo:
     · domingo: todas, también las de noche;
     · las demás, si cayeron en el tramo nocturno, de noche (aunque sea feriado: se paga más);
     · el resto, de feriado o de día normal.
   Si se aprobó menos de lo que marcó, se toman primero las que siguen a su salida. El día es el día en
   que empezó la jornada. `p`: { rn, domingoTrabajado }. */
export function separarHE(j, minutos, p) {
  const t = { normal: 0, dom: 0, fer: 0, noche: 0 }
  if (!(minutos > 0)) return t
  if (diaSemana(j.fecha) === 7 && p.domingoTrabajado !== 'normal') { t.dom = minutos; return t }
  let falta = minutos
  if (p.rn?.habilitado) for (const [a, b] of j.heTramos || []) {
    const usa = Math.min(falta, Math.round((b - a) / 60))
    t.noche += minutosNocturnos(a, a + usa * 60, p.rn.inicio, p.rn.fin)
    falta -= usa
  }
  t[j.feriado ? 'fer' : 'normal'] = minutos - t.noche
  return t
}

/* El lunes de la semana de una fecha. */
export const lunesDe = iso => sumarDias(iso, 1 - diaSemana(iso))

/* EL DOMINICAL que se pierde, semana por semana: como mucho uno. Una falta de medio día pierde medio.
   `dias`: [{ fecha, falta, conLicencia, atraso (seg), feriado }]. Las faltas de un domingo o feriado que le
   tocaba trabajar no cuentan. El dominical es del período donde cae su domingo, así una semana partida entre
   dos meses no lo pierde dos veces. `reglas` = parametros.domingos. Devuelve [{ lunes, valor }]. */
export function dominicalesPerdidos(dias, reglas, desde, hasta) {
  const semanas = new Map()
  for (const d of dias) {
    const lunes = lunesDe(d.fecha), domingo = sumarDias(lunes, 6)
    if (domingo < desde || domingo > hasta) continue
    const s = semanas.get(lunes) || { faltas: 0, atraso: 0 }
    if (diaSemana(d.fecha) !== 7 && !d.feriado && (d.conLicencia ? reglas.pierdeConLicencia : reglas.pierdeSinLicencia)) s.faltas += d.falta || 0
    s.atraso += d.atraso || 0
    semanas.set(lunes, s)
  }
  return [...semanas].map(([lunes, s]) => ({ lunes, valor: Math.min(1, s.faltas + (reglas.pierdePorAtrasos && s.atraso > (reglas.minutosAtraso || 0) * 60 ? 1 : 0)) })).filter(s => s.valor > 0)
}

/* Los días de sueldo que se descuentan por faltas: cada una por su valor de Parámetros, más los dominicales.
   Las faltas sin licencia no pasan de `faltas.limiteDias` en el período; las licencias y los dominicales van aparte. */
export function diasDescuento(dias, faltas, dominical = 0) {
  const m = faltas.multSinLicencia
  let sin = 0, con = 0
  for (const d of dias) {
    if (d.conLicencia) con += (d.falta || 0) * faltas.multConLicencia
    else sin += (d.falta || 0) * (d.feriado ? m.feriado : diaSemana(d.fecha) === 7 ? m.domingo : m.regular)
  }
  const limite = faltas.limiteDias === '' || faltas.limiteDias == null ? Infinity : +faltas.limiteDias
  return Math.round((Math.min(sin, limite) + con + dominical) * 1000) / 1000
}

/* CUÁNTO SE DESCUENTA POR LOS ATRASOS DEL PERÍODO (28 dic 2026). `atraso` y `abandono` en segundos; `r` =
   parametros.atrasos. En orden: se juntan las salidas anticipadas (si la empresa lo eligió), se perdona la
   tolerancia del mes, se multiplica por el coeficiente y se toman los minutos completos. Sale en una sola
   forma: minutos (la planilla los paga por su valor), días de falta o bolivianos. Las salidas anticipadas
   que van aparte salen siempre en minutos, sin tolerancia ni coeficiente. */
export function descuentoAtrasos(atraso, abandono, r) {
  const base = atraso + (r.juntarAbandonos ? abandono : 0), tolerancia = (+r.tolerancia || 0) * 60
  const cuenta = base <= tolerancia ? 0 : r.toleranciaMesCuenta ? base : base - tolerancia
  const min = Math.floor(cuenta * r.coeficiente / 60 + 1e-6)
  return {
    minutos: r.modo === 'haber_basico' ? min : 0,
    dias: r.modo === 'minutos_a_faltas' ? Math.round(Math.floor(min / r.minutosFalta) * r.diasFalta * 1000) / 1000 : 0,
    monto: r.modo === 'monto_por_minuto' ? Math.round(min * r.montoMinuto * 100) / 100 : 0,
    abandono: r.juntarAbandonos ? 0 : Math.floor(abandono / 60),
    perdonado: base - cuenta, // segundos que perdonó la tolerancia del mes
  }
}
/* En palabras: «45 min», «1 día», «Bs 12,50»; vacío si no se descuenta nada. */
export function textoDescuentoAtrasos(d) {
  if (!d) return ''
  const min = d.minutos + d.abandono
  return [min > 0 && `${min} min`, d.dias > 0 && `${fmtFalta(d.dias)} ${d.dias === 1 ? 'día' : 'días'}`, d.monto > 0 && `Bs ${d.monto.toFixed(2).replace('.', ',')}`].filter(Boolean).join(' + ')
}
/* Lo que impide guardar los ajustes de atrasos, o null. */
export function errorAtrasos(r) {
  if (!(r.coeficiente > 0)) return 'El coeficiente de atrasos tiene que ser mayor que 0.'
  if (r.modo === 'minutos_a_faltas' && !(r.minutosFalta > 0 && r.diasFalta > 0)) return 'Falta cuántos minutos de atraso hacen una falta y cuánto descuenta.'
  if (r.modo === 'monto_por_minuto' && !(r.montoMinuto > 0)) return 'Falta el monto por minuto de atraso.'
  return null
}

/* EL TIEMPO TRABAJADO (TEF) de una jornada, según Parámetros › Generales: con sus marcaciones, o las horas de su
   horario si vino («programado»). Una vacación o un permiso con goce suman las horas que cubren, sin pasar de
   las programadas. `permisoMin`: los minutos de un permiso por horas; null si cubre toda la jornada. */
export function tiempoTrabajado(j, conGoce, g, permisoMin = null) {
  const t = g.tiempoTrabajado === 'programado' && j.ent != null && j.sal != null ? j.tpMin : j.tefMin
  if (!conGoce || g.sumarVacPermisos === false) return t
  return Math.max(t, permisoMin == null ? j.tpMin : Math.min(j.tpMin, t + permisoMin))
}

/* Los totales de una lista de jornadas (CAL o EFE). */
export function totales(filas, lado = 'efe') {
  const t = { falta: 0, atraso: 0, abandono: 0, heMin: 0, rnMin: 0, tpMin: 0, tefMin: 0 }
  for (const f of filas) {
    const v = f[lado] || f
    t.falta += v.falta || 0; t.atraso += v.atraso || 0; t.abandono += v.abandono || 0
    t.heMin += v.heMin || 0; t.rnMin += v.rnMin || 0
    t.tpMin += f.tpMin || 0; t.tefMin += f.tefMin || 0
  }
  t.falta = Math.round(t.falta * 1000) / 1000
  return t
}

// ── Generador de marcaciones de la demo ───────────────────────────────────────────────────────
/* Determinista: la misma persona y la misma fecha dan siempre las mismas marcaciones, así no hace
   falta guardarlas (son miles). Sale de cómo marca la gente de verdad: casi todos llegan unos
   minutos antes; algunos tarde; pocos se olvidan una marcación o faltan; a veces se quedan. */
function semilla(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
function azar(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export function marcasDemo(colabId, iso, horario) {
  const jornadas = jornadasDelDia(horario, iso)
  if (!jornadas.length) return []
  const r = azar(semilla(`${colabId}|${iso}`))
  if (r() < 0.012) return [] // faltó el día entero
  const out = []
  jornadas.forEach((j, i) => {
    const ultima = i === jornadas.length - 1
    // Entrada: casi siempre antes; a veces tarde.
    const x = r()
    const ent = x < 0.08 ? j.ini + Math.floor(60 + r() * 1200) : x < 0.12 ? j.ini + Math.floor(r() * 120) : j.ini - Math.floor(r() * (i === 0 ? 1800 : 600))
    // Salida: casi siempre a la hora o un poco después; a veces se va antes o se queda horas.
    const y = r()
    const sal = y < 0.03 ? j.fin - Math.floor(120 + r() * 1500) : ultima && y > 0.94 ? j.fin + Math.floor(3600 + r() * 9000) : j.fin + Math.floor(r() * (ultima ? 900 : 300))
    const olvido = r()
    if (olvido > 0.012) out.push(ent)
    if (olvido < 0.988 || olvido <= 0.012) out.push(sal)
  })
  return out
}

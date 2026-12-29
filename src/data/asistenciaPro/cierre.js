/* EL CIERRE DEL MES, PASO A PASO (28 dic 2026): lo que Procesamiento necesita saber de cada jornada. Funciones puras. */

/* POR REVISAR: vino, pero le falta una marcación, y por eso se le descuenta. Deja de estarlo cuando se completa,
   cuando se justifica o cuando RR.HH. decide (ajustó la falta o tocó «Dejar la falta»). */
export const porRevisar = f => !f.sinJornada && !!f.incompleta && !f.completada && !f.justificada && f.efe.falta > 0
  && f.editada?.valores?.falta == null && !f.editada?.revisada
export const faltaDejada = f => !f.sinJornada && !!f.incompleta && !!f.editada?.revisada && f.efe.falta > 0

const DE_BAJA = ['m-baja', 'm-maternidad']
/* EL DETALLE DE UN COLABORADOR EN EL PERÍODO, que se suma a lo que va a planilla y se congela al cerrar:
     · atrasos: cuánto llegó tarde, cuánto salió antes y cuánto de eso perdonó su horario;
     · ausencias justificadas en días: vacación, permiso con goce y baja médica; aparte, la licencia sin goce;
     · de dónde salen las horas de más: antes de entrar o después de salir. */
export function detalle(jornadas) {
  const t = { tardeSeg: 0, tardes: 0, antesSalSeg: 0, graciaSeg: 0, antesMin: 0, despuesMin: 0, lsg: 0, vac: 0, perm: 0, baja: 0, porRevisar: 0 }
  const dias = new Map()
  for (const f of jornadas) {
    dias.set(f.fecha, (dias.get(f.fecha) || 0) + 1)
    if (porRevisar(f)) t.porRevisar++
    t.antesMin += f.antesMin || 0; t.despuesMin += f.despuesMin || 0
    if (f.justificada) { if (f.justificada.goce === false) t.lsg += f.efe.falta || 0; continue }
    t.tardeSeg += f.tardeSeg || 0; t.antesSalSeg += f.antesSalSeg || 0; t.graciaSeg += (f.graciaSeg || 0) + (f.graciaSalSeg || 0)
    if (f.tardeSeg > 0) t.tardes++
  }
  for (const f of jornadas) {
    const j = f.justificada
    // Un permiso por horas no es un día de ausencia; un feriado tampoco gasta el día.
    if (!j || j.goce === false || j.porHora || f.feriado) continue
    t[j.tipo === 'vacacion' ? 'vac' : DE_BAJA.includes(j.motivoId) ? 'baja' : 'perm'] += 1 / dias.get(f.fecha)
  }
  for (const k of ['lsg', 'vac', 'perm', 'baja']) t[k] = Math.round(t[k] * 1000) / 1000
  return t
}

/* La hora que se escribe para completar una marcación, como `ts`: el día es el de la hora programada, y en un turno
   que cruza la medianoche se toma el más cercano. */
export function tsCompletar(f, lado, hhmm) {
  const prog = lado === 'ent' ? f.progEnt : f.progSal
  const [h, m, s] = String(hhmm).split(':').map(Number)
  const base = Math.floor(prog / 86400) * 86400 + h * 3600 + (m || 0) * 60 + (s || 0)
  return [base - 86400, base, base + 86400].sort((a, b) => Math.abs(a - prog) - Math.abs(b - prog))[0]
}
/* Por qué esa hora no serviría, o ''. Fuera de lo que su horario reconoce, el motor no la tomaría. */
export function errorCompletar(f, lado, hhmm, minEntre = 3) {
  if (!hhmm) return 'Falta la hora.'
  const ts = tsCompletar(f, lado, hhmm), prog = lado === 'ent' ? f.progEnt : f.progSal
  const [antes, despues] = (lado === 'ent' ? f.ventEnt : f.ventSal) || [180, 180]
  const otra = lado === 'ent' ? f.sal : f.ent
  if (ts < prog - antes * 60 || ts > prog + despues * 60) return 'fuera'
  if (otra != null && (lado === 'ent' ? ts >= otra : ts <= otra)) return lado === 'ent' ? 'La entrada tiene que ser antes de su salida.' : 'La salida tiene que ser después de su entrada.'
  if (otra != null && Math.abs(ts - otra) < minEntre * 60) return 'Está muy cerca de su otra marcación: el sistema las tomaría como una sola.'
  return ''
}

/* Los minutos de más que nadie pidió ni aprobó. */
export const sinAprobar = r => Math.max(0, (r.cal.heMin || 0) - (r.heApr || 0))

/* El atraso a descontar de varios colaboradores, en texto: minutos, bolivianos o los dos, según Parámetros. */
export const atrasoDeTodos = lista => {
  const min = lista.reduce((t, r) => t + (r.efe.dtoAtraso ? (r.efe.dtoAtraso.minutos || 0) + (r.efe.dtoAtraso.abandono || 0) : 0), 0)
  const bs = lista.reduce((t, r) => t + (r.efe.dtoAtraso?.monto || 0), 0)
  return [(min > 0 || !bs) && `${min.toLocaleString('es-BO')} min`, bs > 0 && `Bs ${bs.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`].filter(Boolean).join(' + ')
}

/* Los atrasos en minutos enteros, para la tabla: { tarde, salio, toler, dto }. Redondear cada uno por su lado hacía que la
   cuenta no cerrara (46 + 20 − 1 ≠ 66); aquí cada dato sube o baja al minuto vecino para que tarde + salió − tolerancia = a descontar.
   Si se descuenta en días, por coeficiente o con un ajuste, esa suma no aplica y van redondeados. */
export const atrasoEnMinutos = (efe, toler) => {
  const d = efe.dtoAtraso, seg = [efe.tardeSeg, efe.antesSalSeg, toler]
  const dto = d ? (d.minutos || 0) + (d.abandono || 0) : null
  if (seg.some(x => x == null)) return { tarde: seg[0] == null ? null : Math.round(seg[0] / 60), salio: seg[1] == null ? null : Math.round(seg[1] / 60), toler: seg[2] == null ? null : Math.round(seg[2] / 60), dto }
  let mejor = null
  for (let k = 0; k < 8; k++) {
    const v = seg.map((x, i) => (k >> i & 1 ? Math.ceil(x / 60) : Math.floor(x / 60)))
    if (v[0] + v[1] - v[2] !== dto) continue
    const error = v.reduce((t, x, i) => t + Math.abs(x - seg[i] / 60), 0)
    if (!mejor || error < mejor.error) mejor = { v, error }
  }
  const [tarde, salio, tol] = mejor ? mejor.v : seg.map(x => Math.round(x / 60))
  return { tarde, salio, toler: tol, dto }
}

/* Reparte un total de minutos entre varias marcaciones: cada una se redondea para abajo y los que sobran van a las de más
   segundos sueltos. Así la lista de la ventana suma lo mismo que la tabla. */
export function repartirMinutos(segs, total) {
  const v = segs.map(x => Math.floor(x / 60))
  let sobra = total - v.reduce((t, x) => t + x, 0)
  for (const i of segs.map((x, i) => i).sort((a, b) => segs[b] % 60 - segs[a] % 60)) if (sobra > 0 && segs[i] % 60) { v[i]++; sobra-- }
  return v
}

/* Un tramo que figura como falta porque no tiene ninguna marca: RR.HH. puede decir que sí vino o que tenía licencia. */
export const sinMarcas = f => !f.sinJornada && !f.futuro && !f.justificada && f.ent == null && f.sal == null && f.efe.falta > 0 && f.editada?.valores?.falta == null

/* «Sí vino»: el error de cada hora que se escribe para uno o varios tramos sin marcas. `tramos`: [{ f, ent, sal }]. Cada hora
   tiene que caer donde su horario la reconoce, la salida después de su entrada y un tramo después del otro. */
export function erroresVino(tramos, minEntre = 3) {
  let previa = null
  return tramos.map(({ f, ent, sal }) => {
    let eEnt = errorCompletar({ ...f, ent: null, sal: null }, 'ent', ent, minEntre)
    const tsEnt = ent ? tsCompletar(f, 'ent', ent) : null
    if (!eEnt && previa != null && tsEnt - previa < minEntre * 60) eEnt = 'Tiene que ser después de su salida del tramo anterior.'
    const eSal = errorCompletar({ ...f, ent: tsEnt, sal: null }, 'sal', sal, minEntre)
    if (sal) previa = tsCompletar(f, 'sal', sal)
    return { ent: eEnt, sal: eSal }
  })
}

/* ¿Hay algo que mirar en esa jornada? Falta, atraso o salida antes que se cuentan, una marca que falta o un ajuste de RR.HH. */
export const conProblema = f => !f.sinJornada && !f.futuro && (f.efe.falta > 0 || f.efe.atraso > 0 || f.efe.abandono > 0 || !!(f.incompleta && !f.justificada) || Object.keys(f.editada?.valores || {}).length > 0)

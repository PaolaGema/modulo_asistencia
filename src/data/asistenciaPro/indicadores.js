/* ── ASISTENCIA PRO › INICIO › INDICADORES (28 dic 2026) ───────────────────────────────────────────
   El tablero de RR.HH.: qué pasa, dónde, con quiénes y desde cuándo. Aquí está solo el cálculo.

   LO QUE CUENTA CADA COSA
   · Ausentismo = faltas sin permiso + bajas médicas + permisos de día completo, sobre los días que
     debía trabajar. Las vacaciones y los feriados no cuentan: no son días que debía trabajar.
   · Baja médica: la aprobada en Asistencia Pro (motivo Baja médica o Maternidad) o la registrada en
     Remuneración › Bajas médicas. Un día que está en las dos se cuenta UNA vez.
   · Horas de más: lo que dicen las marcaciones, esté aprobado o no.
   · Vacaciones: el saldo del registro único, a hoy.
   Todo sale de `resultadoDe` con los ajustes de RR.HH. (EFE): lo mismo que ve Procesamiento. */

import { diaSemana } from './motor.js'

/* UN COLOR POR TEMA, el mismo en cifras, gráficos y listas (los tonos, en indicadores.css). */
export const TEMAS = {
  x: { t: 'Ausentismo', corto: 'Ausentismo', unidad: '%', mide: 'De cada 100 días que debían trabajar, cuántos faltaron. No incluye vacaciones.' },
  f: { t: 'Faltas sin permiso', corto: 'Sin permiso', unidad: '%', mide: 'De cada 100 días que debían trabajar, cuántos faltaron sin permiso.' },
  b: { t: 'Bajas médicas', corto: 'Baja médica', unidad: '%', mide: 'De cada 100 días que debían trabajar, cuántos estuvieron de baja.' },
  a: { t: 'Llegadas tarde', corto: 'Llegadas tarde', unidad: '', mide: 'Cuántas llegadas tarde hay por cada 100 días trabajados.' },
  h: { t: 'Horas de más', corto: 'Horas de más', unidad: ' h', mide: 'Horas trabajadas fuera de horario por colaborador, al mes.' },
  v: { t: 'Vacaciones sin tomar', corto: 'Vacaciones', unidad: ' días', mide: 'Días de vacación sin tomar por colaborador, en promedio.' },
}
export const PARTES = [['f', 'Sin permiso'], ['p', 'Permiso'], ['b', 'Baja médica']] // en este orden, los colores vecinos se distinguen bien
export const DIAS_VACACION_AVISO = 30
export const TARDES_AVISO = 6
export const SIN_DATO = 'Sin dato'

/* ── DEMOGRAFÍA ── */
const semilla = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
/* La demo solo trae sexo y nacimiento en las fichas completas: a los demás de ejemplo se les completa (el sexo,
   según su foto de muestra). Quien no es de la demo y no tiene el dato queda como «Sin dato». */
const deMuestra = p => /^[wm]\/\d+$/.test(p.foto || '')
const aniosEntre = (desde, hoy) => { const a = +hoy.slice(0, 4) - +desde.slice(0, 4); return hoy.slice(5) < desde.slice(5) ? a - 1 : a }
const enTramo = (n, tramos) => tramos.find(([hasta]) => n < hasta)[1]
const EDADES = [[26, 'Hasta 25 años'], [36, '26 a 35 años'], [46, '36 a 45 años'], [56, '46 a 55 años'], [Infinity, 'Más de 55 años']]
const ANTIGUEDADES = [[1, 'Menos de 1 año'], [3, '1 a 3 años'], [5, '3 a 5 años'], [10, '5 a 10 años'], [Infinity, 'Más de 10 años']]
const FECHA = /^\d{4}-\d{2}-\d{2}/

export function demografia(p, hoy) {
  const f = p.ficha || {}
  const sexo = f['1.27'] ? String(f['1.27']).split('·').pop().trim() : deMuestra(p) ? (p.foto[0] === 'w' ? 'Femenino' : 'Masculino') : SIN_DATO
  const edad = FECHA.test(f['1.21'] || '') ? aniosEntre(f['1.21'], hoy) : deMuestra(p) ? 21 + semilla(p.name) % 38 : null
  const ingreso = f['3.25'] || p.ingreso
  return {
    regional: p.regionalNombre || SIN_DATO, sucursal: p.sucursalNombre || SIN_DATO, area: p.depto || SIN_DATO, cargo: p.cargo || SIN_DATO, sexo,
    edad: edad == null ? SIN_DATO : enTramo(edad, EDADES),
    antiguedad: FECHA.test(ingreso || '') ? enTramo(Math.max(0, aniosEntre(ingreso, hoy)), ANTIGUEDADES) : SIN_DATO,
  }
}
export const DIMENSIONES = [
  ['regional', 'Regional', 'Todas las regionales'], ['sucursal', 'Sucursal', 'Todas las sucursales'], ['area', 'Área', 'Todas las áreas'], ['cargo', 'Cargo', 'Todos los cargos'],
  ['sexo', 'Sexo', 'Sexo: todos'], ['edad', 'Edad', 'Edad: todas'], ['antiguedad', 'Antigüedad', 'Antigüedad: toda'],
]
const ORDEN = { edad: EDADES.map(x => x[1]), antiguedad: ANTIGUEDADES.map(x => x[1]) }
export function valoresDe(gente, dim) {
  const m = new Map()
  for (const g of gente) m.set(g.demo[dim], (m.get(g.demo[dim]) || 0) + 1)
  const pos = v => (v === SIN_DATO ? 999 : ORDEN[dim] ? ORDEN[dim].indexOf(v) : 0)
  return [...m].map(([valor, n]) => ({ valor, n })).sort((a, b) => pos(a.valor) - pos(b.valor) || a.valor.localeCompare(b.valor, 'es'))
}
export const pasa = (g, filtros, menos) => Object.entries(filtros).every(([k, v]) => !v || k === menos || g.demo[k] === v)

/* ── LOS HECHOS: un colaborador en un mes ── */
const siete = () => [0, 0, 0, 0, 0, 0, 0]
const vacio = () => ({ prog: siete(), f: siete(), b: siete(), p: siete(), a: siete(), h: siete(), aSeg: 0, ha: 0, vac: 0, mot: {} }) // `vac`: días de trabajo que estuvo de vacaciones
const CLAVES = ['prog', 'f', 'b', 'p', 'a', 'h']
const DE_BAJA = ['m-baja', 'm-maternidad']
export function hechosDe(resultado, { solicitudPorId, motivoPorId, bajas = [], ingreso = '' }) {
  const o = { ...vacio(), dias: new Map() } // `dias`: lo mismo, día por día, para dibujar un solo mes
  if (!resultado) return o
  const porDia = new Map()
  for (const j of resultado.filas) if (!j.sinJornada) { if (!porDia.has(j.fecha)) porDia.set(j.fecha, []); porDia.get(j.fecha).push(j) }
  for (const [iso, js] of porDia) {
    if (iso < ingreso) continue // antes de entrar no debía trabajar
    const d = diaSemana(iso) - 1, peso = 1 / js.length
    const deBaja = bajas.some(b => b.desde <= iso && b.hasta >= iso)
    let tarde = false
    const antes = CLAVES.map(k => o[k][d])
    for (const j of js) {
      o.h[d] += j.efe.heMin || 0
      o.ha += (j.efe.heApr || 0) + (j.rnPasa || 0)
      const just = j.justificada
      if (just?.tipo === 'vacacion' && !j.feriado) o.vac += peso
      if (just?.tipo === 'vacacion' || (j.feriado && !j.efe.falta)) continue
      o.prog[d] += peso
      const sol = just?.tipo === 'permiso' ? solicitudPorId.get(just.solicitudId) : null
      const mo = sol && !sol.porHora ? motivoPorId.get(sol.motivoId) : null
      const ausente = mo && mo.grupo !== 'Ajuste de asistencia' ? mo : null
      if (deBaja || DE_BAJA.includes(ausente?.id)) { o.b[d] += peso; const k = ausente?.id === 'm-maternidad' ? 'Maternidad' : 'Baja médica'; o.mot[k] = (o.mot[k] || 0) + peso; continue }
      if (ausente) { o.p[d] += peso; const k = ausente.nombre.replace(/ \(.*\)$/, ''); o.mot[k] = (o.mot[k] || 0) + peso; continue }
      o.f[d] += j.efe.falta || 0
      if (j.efe.atraso > 0) { tarde = true; o.aSeg += j.efe.atraso }
    }
    if (tarde) o.a[d]++
    o.dias.set(iso, CLAVES.map((k, i) => o[k][d] - antes[i]))
  }
  return o
}

/* ── SUMAR ── `hechos` = Map(mesId → Map(colabId → hecho)). */
const suma = v => v.reduce((t, x) => t + x, 0)
export function sumar(gente, meses, hechos) {
  const t = { ...vacio(), n: gente.length, pm: 0, v: 0 }
  for (const g of gente) {
    t.v += g.saldo
    for (const m of meses) {
      const h = hechos.get(m)?.get(g.id)
      if (!h) continue
      if (suma(h.prog)) t.pm++
      for (const k of ['prog', 'f', 'b', 'p', 'a', 'h']) for (let i = 0; i < 7; i++) t[k][i] += h[k][i]
      t.aSeg += h.aSeg; t.ha += h.ha; t.vac += h.vac
      for (const [k, x] of Object.entries(h.mot)) t.mot[k] = (t.mot[k] || 0) + x
    }
  }
  return t
}
/* Un mes, día por día: [{ iso, t }], con `t` como lo devuelve `sumar`. */
export function porDias(gente, mes, hechos) {
  const m = new Map()
  for (const g of gente) for (const [iso, v] of hechos.get(mes)?.get(g.id)?.dias || []) {
    if (!m.has(iso)) m.set(iso, { ...Object.fromEntries(CLAVES.map(k => [k, [0]])), n: gente.length, pm: 0, v: 0 })
    CLAVES.forEach((k, i) => { m.get(iso)[k][0] += v[i] })
  }
  return [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([iso, t]) => ({ iso, t }))
}
export const total = (tema, t) => (tema === 'x' ? suma(t.f) + suma(t.b) + suma(t.p) : tema === 'v' ? t.v : tema === 'h' ? suma(t.h) / 60 : suma(t[tema]))
/* La medida que permite comparar grupos de distinto tamaño. */
export function tasa(tema, t, dia = null) {
  const de = k => (dia == null ? suma(t[k]) : t[k][dia])
  if (tema === 'v') return t.n ? t.v / t.n : 0
  if (tema === 'h') return t.pm ? de('h') / 60 / t.pm : 0
  const prog = de('prog')
  if (!prog) return 0
  return (tema === 'x' ? de('f') + de('b') + de('p') : de(tema)) / prog * 100
}

/* EL RITMO: por día que debían trabajar. Es lo único que se puede comparar entre un mes a medias y uno completo
   (las horas de más de `tasa` son «por colaborador al mes», y un mes a medias siempre saldría ganando). */
export const ritmo = (tema, t) => (suma(t.prog) ? total(tema, t) / suma(t.prog) * 100 : 0)

/* ── LO QUE SE DESCUBRE SOLO ──
   Se calcula sobre lo que se está viendo (período y filtros). A propósito no señala sexo ni edad: RR.HH. los
   puede mirar, pero el sistema no sugiere decidir por ellos. Un grupo de menos de 5 tampoco se señala. */
const n1 = x => (Math.round(x * 10) / 10).toLocaleString('es-BO')
const colab = n => `${n} ${n === 1 ? 'colaborador' : 'colaboradores'}`
export function faltanSeguido(gente, ultimos3, hechos) {
  if (ultimos3.length < 3) return []
  return gente.filter(g => { const v = ultimos3.map(m => suma(hechos.get(m)?.get(g.id)?.f || [0])); return v.every(x => x > 0) && suma(v) >= 4 })
}
export function hallazgos({ gente, meses, ultimos3, hechos, t, dimsFijas = [] }) {
  const out = []
  const de = (g, tema) => total(tema, sumar([g], meses, hechos))
  const seguidos = faltanSeguido(gente, ultimos3, hechos)
  if (seguidos.length) out.push({ tema: 'f', cifra: seguidos.length, titulo: `${seguidos.length === 1 ? 'faltó' : 'faltaron'} sin permiso tres meses seguidos`, detalle: 'Suman 4 días o más cada uno. Conviene hablar con ellos.', ids: seguidos.map(g => g.id) })

  const medio = tasa('x', t)
  let peor = null
  for (const [dim] of DIMENSIONES) {
    if (['sexo', 'edad', 'cargo'].includes(dim) || dimsFijas.includes(dim)) continue
    const vals = valoresDe(gente, dim)
    if (vals.length < 2) continue
    for (const { valor, n } of vals) {
      if (n < 5 || [SIN_DATO, 'Sin asignar', '—'].includes(valor)) continue
      const r = tasa('x', sumar(gente.filter(g => g.demo[dim] === valor), meses, hechos))
      if (r > medio * 1.2 && r - medio >= 0.5 && (!peor || r > peor.r)) peor = { dim, valor, r, n }
    }
  }
  if (peor) out.push({ tema: 'x', cifra: `${n1(peor.r)} %`, titulo: `de ausentismo en ${peor.dim === 'antiguedad' ? `quienes llevan ${peor.valor.toLowerCase()}` : peor.valor}`, detalle: `El promedio es ${n1(medio)} %. Son ${colab(peor.n)}.`, filtro: [peor.dim, peor.valor] })

  const tardes = gente.map(g => [g, de(g, 'a')]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), tt = suma(tardes.map(x => x[1]))
  if (tt >= 10) {
    let ac = 0, i = 0
    while (ac < tt / 2) ac += tardes[i++][1]
    if (i <= gente.length * 0.4) out.push({ tema: 'a', cifra: `${Math.round(ac / tt * 100)} %`, titulo: `de las llegadas tarde ${i === 1 ? 'es' : 'son'} de ${colab(i)}`, detalle: 'Es un tema de pocos, no del horario de todos.', ids: tardes.slice(0, i).map(x => x[0].id) })
  }
  const h = total('h', t), sin = h - t.ha / 60
  if (sin >= 1) out.push({ tema: 'h', cifra: `${Math.round(sin).toLocaleString('es-BO')} h`, titulo: 'trabajadas de más, sin aprobar', detalle: `Solo ${n1(t.ha / 60)} h de ${Math.round(h).toLocaleString('es-BO')} están aprobadas.`, ids: gente.filter(g => de(g, 'h') > 0).map(g => g.id) })
  const mucho = gente.filter(g => g.saldo > DIAS_VACACION_AVISO)
  if (mucho.length && t.v > 0) out.push({ tema: 'v', cifra: mucho.length, titulo: `${mucho.length === 1 ? 'tiene' : 'tienen'} más de ${DIAS_VACACION_AVISO} días de vacación sin tomar`, detalle: `Juntan el ${Math.round(suma(mucho.map(g => g.saldo)) / t.v * 100)} % de todo el saldo.`, ids: mucho.map(g => g.id) })
  return out
}

/* ── RECONOCER Y ATENDER (29 dic 2026) ──
   Cómo cumplió cada uno en el período. Los días de baja y de permiso NO bajan el puntaje: solo se mira los días que
   debía estar. Puntualidad = días que llegó, y a tiempo; faltar sin permiso también resta. Racha = días seguidos sin
   atrasos ni faltas, contados hacia atrás desde el último día del período; una baja o un permiso no la cortan ni suman. */
export function cumplimiento(g, meses, hechos) {
  const dias = meses.flatMap(m => [...(hechos.get(m)?.get(g.id)?.dias || [])]).sort((a, b) => b[0].localeCompare(a[0]))
  let debia = 0, faltas = 0, aTiempo = 0, racha = 0, sigue = true
  for (const [, [prog, f, b, p, a]] of dias) {
    const d = prog - b - p
    if (d < 0.01) continue
    debia += d; faltas += f
    if (!a) aTiempo += Math.max(0, d - f)
    if (f > 0 || a > 0) sigue = false
    else if (sigue) racha++
  }
  return { debia, racha, puntual: debia ? aTiempo / debia * 100 : 0, asiste: debia ? Math.max(0, 1 - faltas / debia) * 100 : 0 }
}
/* Los mejores, con su puesto. Entra quien estuvo al menos la mitad de los días del que más estuvo: con dos días
   trabajados cualquiera es puntual. Si empatan, gana la racha más larga; si siguen iguales, comparten el puesto. */
export function losMejores(clave, gente, meses, hechos) {
  const l = gente.map(g => ({ g, ...cumplimiento(g, meses, hechos) })), tope = Math.max(0, ...l.map(x => x.debia)) / 2
  const orden = l.filter(x => x.debia > 0 && x.debia >= tope && x[clave] > 0).sort((a, b) => b[clave] - a[clave] || b.racha - a.racha || a.g.p.name.localeCompare(b.g.p.name, 'es'))
  orden.forEach((x, i) => { const y = orden[i - 1]; x.puesto = y && y[clave] === x[clave] && y.racha === x.racha ? y.puesto : i + 1 })
  return orden
}
/* No salió de vacaciones: ya cumplió un año, tiene días sin tomar y ninguna vacación en los últimos 12 meses.
   `s` es lo que devuelve `saldoVacaciones`. Devuelve null, o la última salida y la próxima (si las hay). */
export function noSalio(s, hoy) {
  if (!(s?.saldo > 0) || !s.k?.gestiones?.some(x => x.cumplida)) return null
  const desde = `${hoy.slice(0, 4) - 1}${hoy.slice(4)}`, v = s.movimientos.filter(m => m.estado === 'aprobado')
  const idas = v.filter(m => m.desde <= hoy).map(m => m.hasta || m.desde).sort()
  if (idas.at(-1) >= desde) return null
  return { ultima: idas.at(-1) || null, proxima: v.filter(m => m.desde > hoy).map(m => m.desde).sort()[0] || null }
}

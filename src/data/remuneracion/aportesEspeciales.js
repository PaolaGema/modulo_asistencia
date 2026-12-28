/* APORTES ESPECIALES (23/11/2026, decisiones D2 y D3 del HTML «Las 12 decisiones del 21-11 ·
   Explicadas para decidir»).

   QUÉ ES: la lista de personas que no aportan a la Gestora como todos —jubilados que siguen
   trabajando, mayores de 65— con una casilla por cada parte del aporte. Vive en Remuneración
   («Planilla de sueldos › Aportes especiales») y NO en la ficha: la ficha está en producción y
   se toca después, con los desarrolladores (D3: «para no tocar ficha y ya después lo agregamos»).

   CÓMO ENTRA AL CÁLCULO: quien está en la lista desde un mes paga, ese mes y los siguientes, solo
   las partes marcadas. Quien no está, sigue como dice su ficha (3.43). La lista va con los
   parámetros guardados, así que entra en la foto de cada planilla: agregar a alguien después de
   generar el mes se avisa y se toma al recalcular, como cualquier parámetro.

   LAS SITUACIONES y lo que Souly marca solo (RRHH puede cambiar cualquier casilla):
     · Jubilado que sigue aportando       todo, como cualquiera                        12,71 %
     · Jubilado que no aporta             sin la renta de vejez                         2,71 %
     · 65 o más, sin jubilarse            sin los dos riesgos (Ley 065, art. 83)       11 %
     Y desde los 65, en las dos de jubilado, también sin los dos riesgos (11 % y 1 %).
   El Aporte Nacional Solidario (por tramos, sobre lo que pasa de 13.000) no lleva casilla: se
   cobra siempre. El patronal solidario y la provivienda vienen marcados (folleto de la Gestora
   para dependientes, F27): pendiente de confirmar.

   A LOS 65 NO CAMBIA NADA SOLO (D2 = B): Souly avisa en esta pantalla y RRHH decide si lo agrega. */

export const LLAVE_APORTES_ESPECIALES = 'remuneracion_aportes_especiales'

// Las partes, con el nombre exacto del componente en Parámetros (así se cruzan con lo que rige).
export const PARTES_LABORALES = [
  { nombre: 'Renta de vejez', corto: 'Vejez' },
  { nombre: 'Riesgo común', corto: 'Riesgo común' },
  { nombre: 'Comisión de la Gestora', corto: 'Comisión' },
  { nombre: 'Aporte solidario del asegurado', corto: 'Solidario' },
]
export const PARTES_PATRONALES = [
  { nombre: 'Riesgo profesional', corto: 'Riesgo profesional' },
  { nombre: 'Aporte patronal solidario', corto: 'Patronal solidario' },
  { nombre: 'Provivienda', corto: 'Provivienda' },
]
const RIESGOS = ['Riesgo común', 'Riesgo profesional']

export const SITUACIONES = [
  { id: 'jubiladoAporta', t: 'Jubilado, sigue aportando' },
  { id: 'jubiladoNoAporta', t: 'Jubilado, no aporta' },
  { id: 'mayor65', t: '65 o más, sin jubilarse' },
  { id: 'otro', t: 'Otro caso' },
]
export const situacionTxt = id => SITUACIONES.find(s => s.id === id)?.t || id

/* La edad cumplida a una fecha, desde la fecha de nacimiento de la ficha (1.21). */
export function edadEn(nacimiento, fechaISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento || '') || !fechaISO) return null
  const [a, m, d] = nacimiento.split('-').map(Number)
  const [A, M, D] = fechaISO.split('-').map(Number)
  return A - a - (M < m || (M === m && D < d) ? 1 : 0)
}
/* El día en que cumple 65. */
export const cumple65 = nacimiento => (/^\d{4}-\d{2}-\d{2}$/.test(nacimiento || '') ? `${Number(nacimiento.slice(0, 4)) + 65}${nacimiento.slice(4)}` : null)

/* Lo que Souly marca solo según la situación y la edad. Devuelve las partes que NO se cobran. */
export function sinCobrarDe(situacion, edad) {
  const sin = []
  if (situacion === 'jubiladoNoAporta') sin.push('Renta de vejez')
  if (situacion === 'mayor65' || ((situacion === 'jubiladoAporta' || situacion === 'jubiladoNoAporta') && edad != null && edad >= 65)) sin.push(...RIESGOS)
  return sin
}

/* Quién está en la lista en un mes: la entrada que rige (desde ≤ mes y sin quitar antes). */
export function especialesDelPeriodo(lista = [], periodo) {
  const out = {}
  for (const e of lista || []) {
    if (!e?.personaId || !e.desde || e.desde > periodo) continue
    if (e.hasta && e.hasta < periodo) continue
    const prev = out[e.personaId]
    if (!prev || prev.desde <= e.desde) out[e.personaId] = e
  }
  return out
}

/* La tasa que resulta, para mostrar (sin tope ni tramos): la suma de lo que sí se cobra. */
export function tasaDe(componentes = [], sinCobrar = []) {
  return Math.round(componentes.filter(c => !sinCobrar.includes(c.nombre)).reduce((a, c) => a + Number(c.pct), 0) * 100) / 100
}

/* ── UNA SOLA INFORMACIÓN, DOS PUERTAS (14/12/2026, decisiones P1 a P7 de Israel) ─────────────
   La ficha (2.3 › Datos de Gestora Pública) y esta lista son dos puertas a lo mismo: los HECHOS
   de la persona viven en su ficha —afiliado (3.43), jubilado (3.48 y 3.48b), si como jubilado
   sigue aportando al SIP (3.48c) y desde qué trámite dejó de hacerlo (3.48d)— y las TASAS que se
   le cobran viven aquí, por mes. Las dos pantallas muestran y guardan las dos cosas.

   SOULY SUGIERE Y RRHH GUARDA (P2, P5): con los hechos y la edad, Souly sugiere qué partes no se
   cobran; ningún porcentaje cambia solo. Si RRHH deja algo distinto de lo sugerido, escribe el
   motivo (P7). Ya no hay «Otro caso»: cualquier ajuste es una casilla y un motivo (P3).

   EL CÁLCULO NO CAMBIA: la planilla sigue leyendo esta lista como antes (`especialesDelPeriodo`).
   Lo nuevo es cómo se llena y que cada cambio vale desde un mes, sin tocar los anteriores. */

export const APORTE_SIP = { sigue: 'Sigue aportando', no: 'Decidió no aportar' }

/* El último día del mes: para la edad de un mes cuenta si cumple los 65 dentro de ese mes. */
export function finDeMes(periodo) {
  const [a, m] = periodo.split('-').map(Number)
  return `${periodo}-${String(new Date(a, m, 0).getDate()).padStart(2, '0')}`
}

/* Los hechos de la ficha en un mes. `legado`: jubilado con «no aporta» guardado a la antigua
   (3.43 = no y 3.48 = sí), de antes del 14/12, que hoy se escribe afiliado = sí + «Decidió no
   aportar». No se convierte solo: se avisa para que RRHH lo corrija. */
export function hechosDe(ficha = {}, periodo) {
  const fin = finDeMes(periodo)
  const afiliado = ficha['3.43'] === 'si'
  const jubilado = afiliado && ficha['3.48'] === 'si' && (!ficha['3.48b'] || ficha['3.48b'] <= fin)
  const noAporta = jubilado && ficha['3.48c'] === APORTE_SIP.no && (!ficha['3.48d'] || ficha['3.48d'] <= fin)
  return { afiliado, jubilado, noAporta, edad: edadEn(ficha['1.21'], fin), legado: !afiliado && ficha['3.48'] === 'si' }
}

/* Lo que Souly sugiere que NO se cobre, con los hechos del mes. */
export function sugeridoDe(ficha, periodo) {
  const h = hechosDe(ficha, periodo)
  if (!h.afiliado) return []
  return sinCobrarDe(h.jubilado ? (h.noAporta ? 'jubiladoNoAporta' : 'jubiladoAporta') : (h.edad != null && h.edad >= 65 ? 'mayor65' : null), h.edad)
}

/* La situación que se lee en pantalla (y se guarda en la entrada, para el historial). */
export function situacionDe(ficha, periodo) {
  const h = hechosDe(ficha, periodo)
  if (!h.afiliado) return null
  if (h.jubilado) return h.noAporta ? 'jubiladoNoAporta' : 'jubiladoAporta'
  return h.edad != null && h.edad >= 65 ? 'mayor65' : null
}
export const situacionLarga = (ficha, periodo) => {
  const h = hechosDe(ficha, periodo)
  if (!h.afiliado) return 'No afiliado a la Gestora'
  const s = situacionDe(ficha, periodo)
  // Sin la respuesta de «Aporte al SIP» las tasas se calculan como si siguiera aportando, pero el
  // texto no lo afirma: dice que falta el dato (15/12, QA: Teresa salía como «sigue aportando»).
  if (s === 'jubiladoAporta' && !ficha['3.48c']) return 'Jubilado, falta si sigue aportando'
  return s === 'jubiladoNoAporta' ? 'Jubilado, decidió no aportar' : s ? situacionTxt(s) : 'Aporta como todos'
}

/* La entrada que rige a una persona en un mes (o null). */
export const vigenteDe = (lista, personaId, periodo) => especialesDelPeriodo(lista, periodo)[personaId] || null

/* Los datos de la ficha que faltan para que la sugerencia sea segura. */
export function faltanDe(ficha = {}) {
  const f = []
  if (ficha['3.43'] !== 'si') return f
  if (!ficha['3.45']) f.push('el NUA/CUA')
  if (ficha['3.48'] === 'si' && !ficha['3.48b']) f.push('la fecha de jubilación')
  if (ficha['3.48'] === 'si' && !ficha['3.48c']) f.push('si sigue aportando al SIP')
  if (ficha['3.48'] === 'si' && ficha['3.48c'] === APORTE_SIP.no && !ficha['3.48d']) f.push('la fecha del trámite')
  return f
}

const mismo = (a = [], b = []) => [...a].sort().join('|') === [...b].sort().join('|')
export const mismasPartes = mismo

/* LOS AVISOS DEL MES (G8): Souly avisa y RRHH resuelve. Una persona sale por una de tres cosas:
     65     cumple 65 y todavía se le cobran los dos riesgos (también si ya está en la lista: N1)
     noap   decidió no aportar y todavía se le cobra la renta de vejez
     dato   le falta un dato en la ficha, o está guardada a la antigua
   Con un motivo escrito, lo que RRHH guardó manda y no se vuelve a avisar por eso.
   `descartados`: los «Ahora no» del mes ({ 'personaId@periodo': true }). */
export function avisosGestora(colaboradores = [], lista = [], periodo, p, descartados = {}) {
  const out = []
  for (const c of colaboradores) {
    if (c.status && c.status !== 'activo') continue
    const f = c.ficha || {}
    const h = hechosDe(f, periodo)
    if (h.legado) { out.push({ c, cl: 'dato', k: `${c.id}@dato`, texto: 'su ficha dice que es jubilado pero no que está afiliado (así se guardaba antes). Hoy se escribe: afiliado Sí y «Decidió no aportar».' }); continue }
    if (!h.afiliado) continue
    const e = vigenteDe(lista, c.id, periodo)
    const hoy = e?.sinCobrar || []
    const sug = sugeridoDe(f, periodo)
    const k = `${c.id}@${periodo}`
    // Con la ficha incompleta (jubilado sin fecha o sin decir si sigue aportando) no se sugieren
    // tasas: primero el dato. Sugerir sobre un dato que falta sería adivinar.
    const falta = faltanDe(f)
    const incompleta = h.jubilado && falta.some(x => x !== 'el NUA/CUA')
    if (!incompleta && !mismo(sug, hoy) && !e?.motivo && !descartados[k]) {
      const t = [tasaDe(p.componentesGestora, hoy), tasaDe(p.componentesPatronal, hoy)]
      const s = [tasaDe(p.componentesGestora, sug), tasaDe(p.componentesPatronal, sug)]
      // Si además decidió no aportar, manda eso: es el cambio grande (la renta de vejez).
      const esNoap = sug.includes('Renta de vejez') && !hoy.includes('Renta de vejez')
      const es65 = !esNoap && sug.includes('Riesgo común') && !hoy.includes('Riesgo común')
      const n = es65 ? cumple65(f['1.21']) : null
      out.push({
        c, k, cl: es65 ? '65' : esNoap ? 'noap' : 'otro', hoy: t, sug: s, sin: sug,
        texto: es65 ? `cumplió 65${n ? ` el ${n.slice(8, 10)}/${n.slice(5, 7)}/${n.slice(0, 4)}` : ''} (${h.jubilado ? 'tiene jubilación registrada' : 'sin jubilación'}). Desde los 65 la ley (Ley 065, art. 83) no cobra los dos riesgos.`
          : esNoap ? `decidió no aportar al SIP, pero todavía se le cobra la renta de vejez${h.edad != null && h.edad >= 65 ? ' (y, con 65 o más, tampoco van los dos riesgos)' : ''}.`
          : 'sus tasas no coinciden con lo que sugiere Souly con los datos de su ficha.',
      })
    }
    if (falta.length && (h.jubilado || e)) out.push({ c, cl: 'dato', k: `${c.id}@dato`, texto: `le ${falta.length > 1 ? 'faltan' : 'falta'} ${falta.length > 1 ? `${falta.slice(0, -1).join(', ')} y ${falta.at(-1)}` : falta[0]} en su ficha.` })
  }
  return out
}

/* GUARDAR LAS TASAS DESDE UN MES (G9): la entrada que regía antes se cierra el mes anterior y se
   abre una nueva; los meses anteriores no cambian. Si ya había una que empezaba ese mismo mes,
   se reemplaza. Devuelve la lista nueva, o la misma si no cambió nada.
   `quitar`: la persona deja de aportar distinto desde ese mes (vuelve a lo que dice su ficha). */
export function conTasas(lista = [], { personaId, desde, sin = [], motivo = '', situacion = null, respaldo = null, quien, cuando, puerta, quitar = false, anterior }) {
  const rige = vigenteDe(lista, personaId, desde)
  if (!rige && (quitar || !sin.length) && !motivo) return lista
  if (!quitar && rige && mismo(rige.sinCobrar, sin) && (rige.motivo || '') === motivo && (!respaldo || rige.respaldo?.nombre === respaldo?.nombre)) return lista
  const mesTxt = `${desde.slice(5, 7)}/${desde.slice(0, 4)}`
  const detalle = quitar ? `Desde ${mesTxt} paga lo que dice su ficha` : `Desde ${mesTxt}: ${sin.length ? `no paga ${sin.map(x => x.toLowerCase()).join(', ')}` : 'paga todo'}${motivo ? ` · motivo: ${motivo}` : ''}`
  const linea = { cuando, quien, que: quitar ? `Salió de la lista (desde ${puerta})` : `Tasas guardadas (desde ${puerta})`, detalle: [detalle] }
  const historial = [linea, ...(rige?.historial || [])]
  let out = lista.filter(x => x !== rige)
  // La que regía desde antes se cierra el mes anterior: lo ya pasado no cambia.
  if (rige && rige.desde < desde) out.push({ ...rige, hasta: anterior, ...(quitar ? { historial } : {}) })
  if (!quitar) out.push({ id: `ae${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, personaId, desde, situacion, sinCobrar: sin, ...(motivo ? { motivo } : {}), ...(respaldo || rige?.respaldo ? { respaldo: respaldo || rige.respaldo } : {}), creada: cuando, historial })
  return out
}

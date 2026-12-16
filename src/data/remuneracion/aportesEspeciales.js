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

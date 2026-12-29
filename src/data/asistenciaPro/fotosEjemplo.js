/* FOTOS DE MUESTRA PARA LA EMPRESA GRANDE DE EJEMPLO.
   Los 93 colaboradores inventados de Remuneración (ids desde RANGO_GENERADOS) nacen sin foto y en Asistencia Pro se veían
   solo sus iniciales. Aquí se les pone un retrato de randomuser.me —gente que no existe—, según el sexo de su ficha.
   · Solo a los inventados: a alguien real sin foto se le siguen viendo las iniciales.
   · Si tiene foto propia, manda la suya.
   · No se guarda: se calcula al leer, así que los datos de Remuneración no cambian.
   · Cada uno la suya y siempre la misma: se reparten por orden de id, saltando los retratos que ya usa la demo. */
import { RANGO_GENERADOS } from '../remuneracion/empresaGrande'

const esInventado = p => p.id >= RANGO_GENERADOS[0] && p.id <= RANGO_GENERADOS[1]

export function fotosDeEjemplo(personas) {
  const usadas = new Set(personas.map(p => p.foto).filter(Boolean))
  const libres = Object.fromEntries(['w', 'm'].map(s => [s, Array.from({ length: 100 }, (_, i) => `${s}/${i}`).filter(f => !usadas.has(f))]))
  const van = { w: 0, m: 0 }, out = new Map()
  for (const p of personas.filter(x => esInventado(x) && !x.foto).sort((a, b) => a.id - b.id)) {
    const s = String(p.ficha?.['1.27'] || '').startsWith('F') ? 'w' : 'm'
    if (libres[s].length) out.set(p.id, libres[s][van[s]++ % libres[s].length])
  }
  return out
}

/* EL ARCHIVO DE NOVEDADES: CÓMO LEE SOULY EL EXCEL DEL BIOMÉTRICO (23/11/2026).

   Israel, D4 (23/11): «si bien no vamos a tener un módulo [de Asistencia] si se vende solo
   planillas sin asistencia, sí debe haber una sección donde puedan parametrizar los datos que van
   a subir a planillas y de su biométricos». Y aclaró: los datos son días de falta, horas, etc.

   CADA EMPRESA DICE CÓMO VIENE SU ARCHIVO: con qué columna se reconoce a la persona (carnet o
   código), cómo se llama en su archivo cada dato de Souly y en qué unidad viene (horas con
   decimales, «hh:mm» o minutos). De fábrica, los nombres de la plantilla de Souly. Un dato que la
   empresa no usa se deja sin columna y no se lee. Souly no clasifica horas: lee cantidades ya
   decididas (D5, D6). */

import { CAMPOS_NOVEDADES } from './novedades'
import { montoDeTexto } from './lectura'

export const LLAVE_FORMATO_NOVEDADES = 'remuneracion_formato_novedades'

export const UNIDADES = {
  horas: { horas: 'Horas con decimales (7,5)', hhmm: 'Horas y minutos (07:30)', minutos: 'Minutos (450)' },
  días: { dias: 'Días (1 o 0,5)' },
  minutos: { minutos: 'Minutos (130)', hhmm: 'Horas y minutos (02:10)', horas: 'Horas con decimales (2,17)' },
}
const UNIDAD_INICIAL = { horas: 'horas', días: 'dias', minutos: 'minutos' }

export const FORMATO_INICIAL = {
  identificador: 'ci',              // 'ci' (carnet) o 'codigo' (código de empleado, ficha 3.1)
  columnaId: 'Carnet',
  campos: Object.fromEntries(CAMPOS_NOVEDADES.map(c => [c.k, { columna: c.t, unidad: UNIDAD_INICIAL[c.u] }])),
  historial: [],
}
export function normalizarFormato(f) {
  const b = FORMATO_INICIAL
  return { ...b, ...(f || {}), campos: Object.fromEntries(CAMPOS_NOVEDADES.map(c => [c.k, { ...b.campos[c.k], ...(f?.campos?.[c.k] || {}) }])) }
}

const limpio = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

/* Una cantidad en la unidad de Souly (horas para las horas, días, minutos para atrasos). */
export function aUnidadSouly(texto, unidadArchivo, unidadSouly) {
  const s = String(texto ?? '').trim()
  if (!s) return { valor: 0 }
  const r2 = n => ({ valor: Math.round(n * 100) / 100 })
  if (unidadSouly === 'dias') { const n = montoDeTexto(s); return n == null || n < 0 ? { error: `«${s}» no es una cantidad de días` } : r2(n) }
  let horas
  if (/^\d{1,3}:\d{2}$/.test(s)) { const [h, m] = s.split(':').map(Number); horas = h + m / 60 }
  else if (unidadArchivo === 'hhmm') return { error: `«${s}» no tiene la forma hh:mm` }
  else { const n = montoDeTexto(s); if (n == null || n < 0) return { error: `«${s}» no es una cantidad` }; horas = unidadArchivo === 'minutos' ? n / 60 : n }
  return r2(unidadSouly === 'minutos' ? horas * 60 : horas)
}

/* LEER EL ARCHIVO: busca la fila de títulos, reconoce a cada persona y convierte cada dato.
   `items` son las personas de la planilla ({ persona }). Devuelve lo que se aplicaría, los
   errores por fila y los que no están en la planilla. */
export function leerNovedades(filas, formatoIn, items) {
  const formato = normalizarFormato(formatoIn)
  const iTit = filas.findIndex(f => f.some(c => limpio(c) === limpio(formato.columnaId)))
  if (iTit < 0) return { error: `No se encontró la columna «${formato.columnaId}» que identifica a cada persona. Revise el archivo o el formato en Parámetros › Archivo de novedades.` }
  const tit = filas[iTit].map(limpio)
  const col = nombre => (nombre ? tit.indexOf(limpio(nombre)) : -1)
  const cId = col(formato.columnaId)
  const usados = CAMPOS_NOVEDADES.map(c => ({ c, i: col(formato.campos[c.k].columna), unidad: formato.campos[c.k].unidad })).filter(x => formato.campos[x.c.k].columna)
  const faltanColumnas = usados.filter(x => x.i < 0).map(x => formato.campos[x.c.k].columna)
  const porId = new Map(items.map(it => [limpio(formato.identificador === 'codigo' ? it.persona.ficha?.['3.1'] : it.persona.ficha?.['1.11']), it]))
  const aplicar = []
  const errores = []
  const fuera = []
  for (let r = iTit + 1; r < filas.length; r++) {
    const f = filas[r]
    const id = limpio(f[cId])
    if (!id) continue
    const it = porId.get(id)
    if (!it) { fuera.push({ fila: r + 1, id: f[cId] }); continue }
    const valores = {}
    const errs = []
    for (const x of usados) {
      if (x.i < 0) continue
      const res = aUnidadSouly(f[x.i], x.unidad, x.c.u === 'minutos' ? 'minutos' : x.c.u === 'días' ? 'dias' : 'horas')
      if (res.error) errs.push(`${x.c.t}: ${res.error}`)
      else valores[x.c.k] = res.valor
    }
    if (errs.length) errores.push({ fila: r + 1, persona: it.persona, textos: errs })
    else aplicar.push({ persona: it.persona, valores })
  }
  return { aplicar, errores, fuera, faltanColumnas, columnas: usados.filter(x => x.i >= 0).map(x => x.c) }
}

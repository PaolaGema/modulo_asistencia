/* LAS COLUMNAS DE LA PLANILLA INTERNA (D5 de la prima, 10/11/2026; también el aguinaldo).

   El archivo de la OVT es fijo: es el formato oficial del Ministerio y no se toca. La planilla
   interna —el Excel que la empresa archiva o le pasa a contabilidad— trae siempre las columnas
   indispensables y, además, las que elija la empresa. Fabiola (31/10) pidió poder personalizarla.

   SOLO DATOS QUE YA EXISTEN, de Organización y de la ficha: no se inventa ninguno. El «centro de
   costo» que mencionó Fabiola no existe todavía en la ficha: no está en la lista.

   SOULY RECUERDA LA ELECCIÓN POR EMPRESA y por tipo de planilla: la próxima vez ya vienen
   marcadas. Se guarda en `remuneracion_columnas_internas` = { prima: ['sucursal'], aguinaldo: [] }. */
export const LLAVE_COLUMNAS_INTERNAS = 'remuneracion_columnas_internas'

export const COLUMNAS_A_ELEGIR = [
  { k: 'codigo', l: 'Código de colaborador', v: r => r.f?.['3.1'] || '' },
  { k: 'tipo', l: 'Tipo de trabajador', v: r => r.f?.['3.12'] || (r.tipo === 'obr' ? 'Obrero' : 'Administrativo') },
  { k: 'regional', l: 'Regional', v: r => r.ub?.nombres?.regional || '' },
  { k: 'sucursal', l: 'Sucursal', v: r => r.ub?.nombres?.sucursal || '' },
  { k: 'centro', l: 'Centro de trabajo', v: r => r.ub?.nombres?.centro || '' },
  { k: 'negocio', l: 'Unidad de negocio', v: r => r.ub?.nombres?.negocio || '' },
  { k: 'unidad', l: 'Unidad organizacional (área)', v: r => r.ub?.nombres?.unidad || '' },
  { k: 'ovt', l: 'Sucursal ante el Ministerio', v: r => (r.ovt ? [r.ovt.codigo, r.ovt.nombre].filter(Boolean).join(' · ') : '') },
  { k: 'banco', l: 'Banco y número de cuenta', v: r => [r.f?.['3.89'], r.f?.['3.91']].filter(Boolean).join(' · ') },
]

/* Los títulos y las filas: primero las fijas (cada una { l, v(r, i), n? }), después las elegidas,
   en el orden de la lista. */
export function armarPlanillaInterna(filas, fijas, elegidas = []) {
  const extra = COLUMNAS_A_ELEGIR.filter(c => elegidas.includes(c.k))
  const titulos = [...fijas.map(c => c.l), ...extra.map(c => c.l)]
  const datos = filas.map((r, i) => [...fijas.map(c => c.v(r, i)), ...extra.map(c => String(c.v(r) || ''))])
  const numericas = new Set(fijas.map((c, i) => (c.n ? i : -1)).filter(i => i >= 0))
  return { titulos, datos, numericas }
}

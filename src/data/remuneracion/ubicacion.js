/* DÓNDE TRABAJA CADA PERSONA, LEÍDO DE LA ESTRUCTURA DE ORGANIZACIÓN.

   Son los filtros de la planilla: regional, sucursal, centro de trabajo, unidad de negocio y
   unidad organizacional. No se inventa ninguna lista propia de Remuneración —Israel pidió
   «hacer match» con Organización (05/10/2026)—: las opciones son los nodos del árbol que la
   empresa cargó, y la persona se ubica con lo que dice su ficha.

   LA FICHA GUARDA NOMBRES, no ids (3.7 regional · 3.8 sucursal · 3.10 centro · 3.3 unidad de
   negocio · 3.5 unidad organizacional), así que se buscan por nombre dentro de su tipo. Lo que
   la ficha no dice se DEDUCE subiendo por el árbol, como manda el modelo de Organización
   (BR-ORG-006): el centro dice su sucursal y la sucursal su regional. Guardar la regional al
   lado de la sucursal sería tener el mismo dato en dos sitios.

   LA SUCURSAL ANTE EL MINISTERIO NO SALE DE ACÁ: es su propio catálogo, en Remuneración ›
   Parámetros › Entidades, y la ficha la elige aparte (3.55). Decisión de Israel, 05/10/2026. */

export const NIVELES_FILTRO = [
  { key: 'regional', tipo: 'region', label: 'Regional', todas: 'Todas las regionales' },
  { key: 'sucursal', tipo: 'sucursal', label: 'Sucursal', todas: 'Todas las sucursales' },
  { key: 'centro', tipo: 'centro', label: 'Centro de trabajo', todas: 'Todos los centros' },
  { key: 'negocio', tipo: 'negocio', label: 'Unidad de negocio', todas: 'Todas las unidades de negocio' },
  { key: 'unidad', tipo: 'unidad', label: 'Unidad organizacional (área)', todas: 'Todas las áreas' },
]

const subirHasta = (nodo, tipo, porId) => {
  let n = nodo
  for (let i = 0; n && i < 30; i++) {
    if (n.tipo === tipo) return n
    n = porId.get(n.padreId)
  }
  return null
}

/* Un índice por id para no recorrer el árbol en cada fila. */
export const indiceNodos = nodos => new Map((nodos || []).map(n => [n.id, n]))

export function ubicacionDe(persona, nodos, porId = indiceNodos(nodos)) {
  const f = persona?.ficha || {}
  const buscar = (tipo, nombre) => (nombre ? (nodos || []).find(n => n.tipo === tipo && n.nombre === nombre) || null : null)
  const centro = buscar('centro', f['3.10'])
  const sucursal = buscar('sucursal', f['3.8']) || subirHasta(centro, 'sucursal', porId)
  const regional = buscar('region', f['3.7']) || subirHasta(sucursal, 'region', porId)
  const negocio = buscar('negocio', f['3.3'])
  const unidad = buscar('unidad', f['3.5'])
  /* EN QUÉ NODO DE CADA NIVEL ESTÁ, para todos los niveles de la empresa (21/10/2026): también los
     propios —un «Distrito» entre la regional y la sucursal— y los renombrados. Se sube por el árbol
     desde lo más hondo que dice la ficha: desde el centro o la sucursal por la estructura física, y
     desde la unidad por la organizacional. Lo que se usa en los criterios de bonos y descuentos. */
  const tipos = {}
  const subir = desde => { let n = desde; for (let i = 0; n && i < 30; i++) { if (!(n.tipo in tipos)) tipos[n.tipo] = n.id; n = porId.get(n.padreId) } }
  subir(centro || sucursal || regional)
  subir(unidad)
  if (negocio && !('negocio' in tipos)) tipos.negocio = negocio.id
  return {
    tipos,
    regional: regional?.id || null,
    sucursal: sucursal?.id || null,
    centro: centro?.id || null,
    negocio: negocio?.id || null,
    unidad: unidad?.id || null,
    // Para mostrar: el nombre del nodo, o lo que diga la ficha si el nodo ya no existe.
    nombres: {
      regional: regional?.nombre || f['3.7'] || '',
      sucursal: sucursal?.nombre || f['3.8'] || '',
      centro: centro?.nombre || f['3.10'] || '',
      negocio: negocio?.nombre || f['3.3'] || '',
      unidad: unidad?.nombre || f['3.5'] || '',
    },
  }
}

/* VARIOS VALORES POR NIVEL (09/11/2026, D7b del aguinaldo; comentario de Israel: «quiero descargar
   la planilla de la sucursal 2 del área Ventas, o de las sucursales 1 y 2 de Ventas, o todos los de
   Santa Cruz»). Dentro de un nivel los valores se suman («Sucursal 1 o Sucursal 2»); entre niveles
   se cruzan («y Ventas»), igual que «A quién le toca» de los bonos. Un filtro puede ser un texto
   (como se guardaba antes) o una lista: `valoresDe` los lee igual. */
export const valoresDe = v => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : [])

/* ¿La fila entra con estos filtros? La unidad organizacional incluye a sus hijas: filtrar por
   «Marketing» trae también a «Marketing Digital». */
export function coincide(ub, filtros, porId) {
  for (const { key } of NIVELES_FILTRO) {
    const elegidos = valoresDe(filtros[key])
    if (!elegidos.length) continue
    if (key === 'unidad') {
      let n = porId.get(ub.unidad), ok = false
      for (let i = 0; n && i < 30; i++) { if (elegidos.includes(n.id)) { ok = true; break } n = porId.get(n.padreId) }
      if (!ok) return false
    } else if (!elegidos.includes(ub[key])) return false
  }
  return true
}

/* LAS OPCIONES DE CADA FILTRO: los nodos de ese tipo que existen en la estructura, con cuántas
   personas de ESTA planilla caen en cada uno. Un nodo sin nadie se ofrece igual, apagado: que
   la sucursal exista y no tenga a nadie en planilla también es información. */
export function opcionesDeFiltro(nivel, nodos, ubicaciones, porId) {
  return (nodos || [])
    .filter(n => n.tipo === nivel.tipo && n.estado !== 'inactiva' && n.estado !== 'inactivo')
    .map(n => ({
      id: n.id,
      nombre: n.nombre,
      n: ubicaciones.filter(ub => coincide(ub, { [nivel.key]: n.id }, porId)).length,
    }))
}

/* EL FILTRO DE LA PLANILLA ENTERO: los niveles de Organización, el cargo y la búsqueda por nombre.
   `items` son filas con `persona` y `ub`. Una fila sin ubicación —una planilla aprobada antes de
   que existieran los filtros— solo pasa cuando no hay filtros de lugar puestos.

   Y TRES MÁS, que no son de Organización pero sirven para sacar los archivos (09/11/2026, D7b): la
   sucursal ante el Ministerio —la OVT se presenta por ella—, la sucursal ante la Gestora y el tipo
   de trabajador (obrero o administrativo, de la ficha). Se leen de la fila. */
export const SIN_FILTROS = { regional: '', sucursal: '', centro: '', negocio: '', unidad: '', cargo: '', ovt: '', gst: '', tipo: '' }

export const tipoDeFila = it => it.tipo || (String(it.f?.['3.12'] || it.persona?.ficha?.['3.12'] || '').toLowerCase().startsWith('obrero') ? 'obr' : 'adm')
export const TIPOS_TRABAJADOR = { adm: 'Administrativos', obr: 'Obreros' }

export function hayFiltros(filtros) {
  return Object.entries(filtros || {}).some(([k, v]) => k !== 'obs' && valoresDe(v).length)
}

export function filtrar(items, filtros, busqueda, porId) {
  const q = (busqueda || '').trim().toLowerCase()
  const deLugar = NIVELES_FILTRO.some(n => valoresDe(filtros[n.key]).length)
  const cargos = valoresDe(filtros.cargo), ovts = valoresDe(filtros.ovt), gsts = valoresDe(filtros.gst), tipos = valoresDe(filtros.tipo)
  return items.filter(it => {
    if (deLugar && (!it.ub || !coincide(it.ub, filtros, porId))) return false
    if (cargos.length && !cargos.includes(it.persona.cargo)) return false
    if (ovts.length && !ovts.includes(it.ovt?.codigo)) return false
    if (gsts.length && !gsts.includes(it.gst?.codigo)) return false
    if (tipos.length && !tipos.includes(tipoDeFila(it))) return false
    if (q && !`${it.persona.name} ${it.persona.cargo || ''}`.toLowerCase().includes(q)) return false
    return true
  })
}

/* LO ELEGIDO, EN PALABRAS: para el nombre del archivo y el título del PDF de lo que se descarga
   («Santa Cruz · Ventas · Obreros»). Vacío si no hay filtros. */
export function textoDeFiltros(filtros, { nodos = [], items = [] } = {}) {
  const partes = []
  const nodo = id => nodos.find(n => n.id === id)?.nombre || id
  for (const nv of NIVELES_FILTRO) { const v = valoresDe(filtros[nv.key]); if (v.length) partes.push(v.map(nodo).join(' y ')) }
  const cargos = valoresDe(filtros.cargo); if (cargos.length) partes.push(cargos.join(' y '))
  const nombreDe = (k, cod) => { const it = items.find(x => x[k]?.codigo === cod); return it ? `${cod} ${it[k].nombre}` : cod }
  const ovt = valoresDe(filtros.ovt); if (ovt.length) partes.push(`Ministerio ${ovt.map(c => nombreDe('ovt', c)).join(' y ')}`)
  const gst = valoresDe(filtros.gst); if (gst.length) partes.push(`Gestora ${gst.map(c => nombreDe('gst', c)).join(' y ')}`)
  const tipos = valoresDe(filtros.tipo); if (tipos.length) partes.push(tipos.map(t => TIPOS_TRABAJADOR[t]).join(' y '))
  return partes.join(' · ')
}

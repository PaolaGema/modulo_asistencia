/* REABRIR UNA PLANILLA APROBADA Y LAS PRESENTACIONES (06/11/2026, P7).

   Decisiones de Israel sobre el HTML «Lo que sigue en Planillas» (v1 y v2, 06/11):
     · P7  se reabre con un motivo y una aprobación, MIENTRAS NO SE HAYA PRESENTADO NADA. Fabiola:
           «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta
           atrás».
     · P7a la aprueba LA MISMA CADENA DE LA PLANILLA (Parámetros › Aprobación).
     · P7b solo EL ÚLTIMO MES APROBADO: si el siguiente ya está aprobado o en aprobación, no.
     · P7c al marcar una presentación, el comprobante es OPCIONAL: basta la fecha.
     · Comentario 1: se retiran SOLO LAS BOLETAS QUE YA ESTABAN PUBLICADAS.
     · R1  al aprobar de nuevo, sale «Corregida» SOLO LA DE QUIEN TUVO ALGÚN MONTO DISTINTO.
     · R2  las retiradas ESPERAN «PUBLICAR», como las demás.
     · R3  a quien le cambió, EL AVISO DE SIEMPRE, sin montos.
     · Comentario de la v2: al aprobar de nuevo, SE PREGUNTA OTRA VEZ CUÁNDO PUBLICAR (ahora, en una
       fecha, o a mano).

   Lo que se guarda en el mes (`remuneracion_periodos[per]`):
     presentaciones: { [clave]: { fecha, archivo?: { clave, nombre }, por, cuando } }
     reapertura:     el pedido en camino: { motivo, pidio, pidioId, cuando, cadena, actual, aprobaciones }
     reabierta:      desde que se reabre hasta que se aprueba de nuevo: { cuando, motivo, pidio,
                     aprobaciones, aprobadaAntes, antes: { [id]: [ganado, descuentos, líquido, a pagar] },
                     publicadas: [ids] }
     correcciones:   las reaperturas ya cerradas, con cuántas boletas salieron corregidas. */

import { mesSiguiente, nombreMes, ordenados } from './periodos'

/* LAS PRESENTACIONES: las declaraciones del libro. El Aporte Nacional Solidario solo si alguien
   lo paga. Cada empresa oculta las que no usa (`remuneracion_presentaciones_ocultas`). */
export const LLAVE_PRESENTACIONES_OCULTAS = 'remuneracion_presentaciones_ocultas'
export const PRESENTACIONES = [
  { key: 'ovt', titulo: 'Ministerio de Trabajo · OVT', vence: per => `${mesSiguiente(per)}-15` },
  { key: 'sip', titulo: 'Gestora · SIP' },
  { key: 'ans', titulo: 'Gestora · Aporte Nacional Solidario', soloSiHay: true },
  { key: 'trib', titulo: 'Impuestos · RC-IVA' },
  { key: 'caja', titulo: 'Caja de salud' },
]
export const presentadas = info => PRESENTACIONES.filter(x => info?.presentaciones?.[x.key])

/* ¿SE PUEDE PEDIR REABRIR ESTE MES? Devuelve el motivo si no. */
export function bloqueoReabrir(periodos, per) {
  const info = periodos[per]
  if (info?.estado !== 'aprobada') return 'Solo se reabre una planilla aprobada.'
  const hechas = presentadas(info)
  if (hechas.length) return `Ya se presentó a ${hechas.map(x => x.titulo).join(' y ')}: lo que haya que corregir va en la planilla de ${nombreMes(mesSiguiente(per))}.`
  const despues = ordenados(periodos).filter(x => x > per && ['aprobada', 'revision'].includes(periodos[x].estado))
  if (despues.length) {
    const x = despues[despues.length - 1]
    return periodos[x].estado === 'aprobada'
      ? `Solo se reabre el último mes aprobado, y ${nombreMes(x)} ya está aprobado.`
      : `${nombreMes(x).replace(/^./, c => c.toUpperCase())} está en aprobación: primero hay que devolverla al borrador.`
  }
  if (info.reapertura) return 'Ya hay un pedido de reabrir en camino.'
  return null
}

/* LOS MONTOS DE CADA PERSONA AL REABRIR: lo justo para saber, al aprobar de nuevo, a quién le
   cambió algo (R1). No se guarda la planilla entera: ocuparía el doble de espacio. */
const r2 = n => Math.round((Number(n) || 0) * 100) / 100
export const montosDe = r => [r2(r.totalGanado), r2(r.descuentos), r2(r.liquido), r2(r.aPagar ?? r.liquido)]
export function resumenMontos(filas) {
  return Object.fromEntries((filas || []).filter(r => !r.sinCalculo).map(r => [r.persona.id, montosDe(r)]))
}
export function cambiaronMontos(antes, filas) {
  const ahora = resumenMontos(filas)
  const ids = new Set([...Object.keys(antes || {}), ...Object.keys(ahora)])
  // Los ids van como texto: las llaves de un objeto lo son. Se comparan con `String(id)`.
  return [...ids].filter(id => JSON.stringify(antes?.[id] || null) !== JSON.stringify(ahora[id] || null))
}
export const esCorregida = (reg, id) => !!reg?.meta?.corregida?.ids?.includes(String(id))

/* AL REABRIR, LAS BOLETAS: se retiran solo las publicadas (comentario 1). Lo que tenían —cuándo se
   publicó, si la vio, el aviso— pasa a `antes`, y la boleta queda «sin publicar» con la fecha en que
   se retiró. Si se publicaban solas (al aprobar o en una fecha), eso se apaga: al aprobar de nuevo
   se pregunta otra vez. `publicadaDe(id)` dice si esa persona la tenía publicada. */
export function retirarBoletas(reg, ids, publicadaDe, cuando) {
  const meta = reg?.meta || { modo: 'mano' }
  const personas = { ...(reg?.personas || {}) }
  const retiradas = []
  for (const id of ids) {
    const pub = publicadaDe(id)
    if (!pub) continue
    const { publicada: _p, por: _por, aviso, vista, descargada, corregida: _c, ...resto } = personas[id] || {} // eslint-disable-line no-unused-vars
    personas[id] = { ...resto, retirada: cuando, antes: { publicada: pub, vista: vista || null, descargada: descargada || null, aviso: aviso || null } }
    retiradas.push(id)
  }
  return { reg: { meta: { modo: 'mano', aviso: meta.aviso, enCorreccion: cuando, modoAntes: meta.modo }, personas }, retiradas }
}

/* AL APROBAR DE NUEVO, CUÁNDO SE PUBLICAN: se pregunta otra vez (comentario de la v2). */
export function metaAlReaprobar(eleccion, { cuando, quien, aviso, corregidas }) {
  const base = eleccion.modo === 'ahora' ? { modo: 'aprobar', publicada: cuando, por: quien }
    : eleccion.modo === 'fecha' ? { modo: 'fecha', programada: eleccion.programada }
    : { modo: 'mano' }
  return { ...base, aviso, corregida: { cuando, ids: corregidas } }
}

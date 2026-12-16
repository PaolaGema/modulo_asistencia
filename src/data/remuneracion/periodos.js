/* LOS MESES DE PLANILLA Y SU ESTADO.

   Una planilla por mes, de toda la empresa (decisión del 05/10/2026, falta confirmarla con
   Fabiola): las sucursales y regionales se miran con filtros, no se generan aparte.

   LOS ESTADOS, en orden:
     borrador  → se calcula contra la foto que tomó al generarse o al recalcular (ver `mes.js`);
                 se editan días y quién entra, y «Recalcular» toma los cambios de las fichas
     revision  → enviada a aprobar; ya no se edita, solo se aprueba o se devuelve
     aprobada  → CONGELADA: sus números se guardan y ya no cambian aunque cambie la ficha. El
                 mes pasado se lee de acá y no de la ficha —la idea de Israel—, que es además lo
                 correcto para un retroactivo: se calcula contra lo que se pagó.
   (declarada llega con las declaraciones.)

   Y FUERA DE LA LISTA, LAS ANULADAS: una planilla que se generó mal no se borra, se anula con un
   motivo y queda guardada aparte, en solo lectura, con su bitácora (06/10/2026). Así se puede
   generar ese mes de nuevo sin perder el rastro para una auditoría. Solo se anula antes de
   aprobar.

   «GENERAR LA SIGUIENTE» NO PIDE EL MES, como en el Salar: el sistema propone el que sigue al
   último, y no deja generar uno nuevo mientras el anterior no esté aprobado. Así no se puede
   generar dos veces el mismo mes ni saltearse uno. */

/* `paso` es cuántos de los cuatro pasos de la planilla quedan hechos: en borrador y en revisión
   se está en el 3 (Revisar y aprobar); aprobada, en el 4 (Salidas). */
export const ESTADOS = {
  borrador: { label: 'Borrador', paso: 2 },
  // «En aprobación» desde el 06/10/2026, con la cadena de pasos: decía «En revisión».
  revision: { label: 'En aprobación', paso: 2 },
  aprobada: { label: 'Aprobada', paso: 3 },
  anulada: { label: 'Anulada', paso: 0 },
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const nombreMes = periodo => { const [a, m] = periodo.split('-'); return `${MESES[Number(m) - 1]} de ${a}` }
export const nombreMesCorto = periodo => { const [a, m] = periodo.split('-'); return `${MESES[Number(m) - 1][0].toUpperCase()}${MESES[Number(m) - 1].slice(1)} ${a}` }

/* EL DÍA Y LA HORA DEL LUGAR, no los universales: toISOString() va 4 horas adelante de Bolivia, así que
   después de las 20:00 ya dice «mañana» y la hora de una aprobación salía 17:01 en vez de 13:01 (28/10). */
const dos = n => String(n).padStart(2, '0')
export const diaLocal = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
const conHora = d => `${diaLocal(d)}T${dos(d.getHours())}:${dos(d.getMinutes())}`
export const ahoraLocal = () => conHora(new Date())
/* Lo guardado con ahora() es hora universal (termina en Z) y se pasa a la del lugar; un día («2026-11-20»)
   o una hora que ya es del lugar («2026-11-05T08:00», la de publicar sola) se dejan como están. */
export const aLocal = iso => (/(Z|[+-]\d\d:\d\d)$/.test(iso || '') ? conHora(new Date(iso)) : iso || '')

export const periodoDe = fecha => diaLocal(fecha).slice(0, 7)
/* UN MES QUE TODAVÍA NO LLEGÓ (25/11/2026, Israel): Souly deja generar y aprobar la planilla de un
   mes futuro (se avisa, no se bloquea), pero lo dice, para que no se apruebe febrero en noviembre
   por error. El mes en curso no es futuro: su planilla se arma durante el mes. */
export const esMesFuturo = (periodo, hoy = new Date()) => periodo > periodoDe(hoy)
export const hoyTxt = (hoy = new Date()) => diaLocal(hoy).split('-').reverse().join('/')
export function mesSiguiente(periodo) {
  const [a, m] = periodo.split('-').map(Number)
  return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`
}
export function mesAnterior(periodo) {
  const [a, m] = periodo.split('-').map(Number)
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`
}

/* La lista, del más reciente al más viejo. */
export const ordenados = periodos => Object.keys(periodos).sort().reverse()

/* Qué mes se puede generar ahora, o por qué no. */
export function siguienteAGenerar(periodos, hoy = new Date()) {
  const lista = ordenados(periodos)
  if (!lista.length) return { periodo: periodoDe(hoy) }
  const ultimo = lista[0]
  if (periodos[ultimo].estado !== 'aprobada') {
    return { periodo: mesSiguiente(ultimo), bloqueo: `Primero hay que aprobar la planilla de ${nombreMes(ultimo)}` }
  }
  return { periodo: mesSiguiente(ultimo) }
}

export const ahora = () => new Date().toISOString()
export const fechaHora = iso => {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

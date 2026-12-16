/* QUINQUENIOS (23/11/2026, sesión con Fabiola del 21/11 y HTML «Finiquito y quinquenio», 17/11).

   Lo que validó Fabiola:
     · Cumplir 5 años no dispara nada: es un derecho que se acumula hasta que la persona lo pide
       (con una carta) o se retira. La empresa tiene un mes para pagarlo desde la solicitud.
     · Un quinquenio es SIEMPRE de 5 años (P7): «no existe que te paguen por 7 años». Lo demás es un
       ADELANTO DE INDEMNIZACIÓN, voluntario, con su propio período.
     · El promedio son los 3 meses completos antes de la carta (02:24:57).
     · Monto = promedio redondeado a 2 decimales × 5 (caso real Q1: 4.799,67 × 5 = 23.998,35).
     · Lo registra el área, con la carta y el extracto como respaldo (D8).
     · Los cobrados antes de usar Souly se cargan a mano con su período: el finiquito los descuenta
       (método A o B). */

export const TIPOS_QUINQUENIO = {
  quinquenio: { t: 'Quinquenio (5 años)', corto: 'Quinquenio' },
  adelanto: { t: 'Adelanto de indemnización', corto: 'Adelanto' },
  previo: { t: 'Cobrado antes de Souly', corto: 'Cobrado antes' },
}
export const ESTADOS_QUINQUENIO = {
  solicitado: { t: 'Solicitado', tono: 'borrador' },
  aprobado: { t: 'Aprobado', tono: 'revision' },
  pagado: { t: 'Pagado', tono: 'aprobada' },
  anulado: { t: 'Anulado', tono: 'gris' },
}

const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
const dos = n => String(n).padStart(2, '0')
const iso = d => d.toISOString().slice(0, 10)
export const masAnios = (f, n) => { const [a, m, d] = f.split('-').map(Number); const x = new Date(Date.UTC(a + n, m - 1, d)); if (x.getUTCDate() !== d) x.setUTCDate(0); return iso(x) }
export const masDias = (f, n) => { const x = new Date(f + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return iso(x) }
const mesMenos = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) - n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }

/* Los 3 meses del promedio: los completos antes del mes de la carta. */
export const mesesAntesDe = fecha => [3, 2, 1].map(n => mesMenos(fecha.slice(0, 7), n))

/* Desde cuándo corre el próximo quinquenio: el ingreso, o el día siguiente al último cobrado. */
export function desdeProximo(persona, lista = []) {
  const ingreso = persona?.ficha?.['3.25'] || null
  const mios = (lista || []).filter(q => q.personaId === persona?.id && q.estado !== 'anulado' && q.hasta).sort((a, b) => a.hasta.localeCompare(b.hasta))
  const ult = mios[mios.length - 1]
  return ult ? masDias(ult.hasta, 1) : ingreso
}

/* EL MONTO: promedio (redondeado) × 5 en el quinquenio; en el adelanto, como la indemnización
   del período (años + meses ÷ 12 + días ÷ 360). */
export function montoQuinquenio(tipo, meses, desde, hasta) {
  const vals = meses.map(x => Number(x.monto) || 0)
  const promedio = r2(vals.reduce((a, b) => a + b, 0) / 3)
  if (tipo === 'quinquenio') return { promedio, monto: r2(promedio * 5), formula: `${promedio.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })} × 5` }
  if (tipo === 'adelanto' && desde && hasta) {
    const [a1, m1, d1] = desde.split('-').map(Number)
    const [a2, m2, d2] = masDias(hasta, 1).split('-').map(Number)
    let d = Math.min(d2, 30) - Math.min(d1, 30), m = m2 - m1, a = a2 - a1
    if (d < 0) { d += 30; m -= 1 }
    if (m < 0) { m += 12; a -= 1 }
    return { promedio, monto: r2(promedio * a + promedio / 12 * m + promedio / 360 * d), formula: `${a} años, ${m} meses, ${d} días sobre el promedio`, tiempo: { a, m, d } }
  }
  return { promedio, monto: 0, formula: '' }
}

/* Quién ya puede pedir un quinquenio: 5 años cumplidos desde el ingreso o el último cobrado. */
export function puedenPedir(colaboradores = [], lista = [], hoy) {
  return colaboradores.filter(c => c.status === 'activo').map(c => {
    const desde = desdeProximo(c, lista)
    if (!desde) return null
    const cumple = masAnios(desde, 5)
    return cumple <= hoy ? { persona: c, desde, hasta: masDias(cumple, -1) } : null
  }).filter(Boolean)
}

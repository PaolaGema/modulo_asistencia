/* VACACIONES: EL KÁRDEX Y EL SALDO DE CADA PERSONA (23/11/2026).

   De la sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11) y las decisiones de Israel:
     · El saldo vive en Planillas, aunque la empresa no compre Asistencia: «una minisección que
       registre sus vacaciones» y lo arrastre al finiquito.
     · LA ESCALA (P1, opción B, foto del Salar F48): 15 días hábiles en las gestiones 1.ª a 4.ª, 20
       desde la 5.ª y 30 desde la 10.ª (por analogía: falta confirmarlo).
     · La gestión va de aniversario a aniversario desde la fecha de ingreso (ficha 3.25).
     · Lo ganado en la gestión en curso se acumula por día sobre un año de 360 (las duodécimas) y se
       muestra con 5 decimales, como el Salar: 20 × 320 ÷ 360 = 17,77778.
     · Antes de cumplir el primer año no hay vacación (P2: «si no cumple el año, no»). Usarla antes
       lo decide la empresa (P8); de fábrica, no, como dice la ley.
     · Lo usado se descuenta de la gestión más antigua que tenga días.
     · Los días los escribe quien registra (Israel, D5/D6: el usuario carga cantidades ya decididas).
       Souly sugiere los hábiles entre dos fechas; el sábado cuenta según lo elija la empresa (D7:
       sin opción de fábrica).
     · Una baja médica en plena vacación la ajusta el usuario (Israel, 23/11): «Ajustar saldo». */

export const LLAVE_VACACIONES = 'remuneracion_vacaciones'
export const LLAVE_CONFIG_VACACIONES = 'remuneracion_config_vacaciones'
export const CONFIG_VACACIONES_INICIAL = { sabado: null, antesDelAnio: false, historial: [] }

export const TIPOS_MOV = {
  tomada: { t: 'Vacación', signo: -1 },
  ajuste: { t: 'Ajuste', signo: 1 },   // positivo devuelve días (p. ej. una baja médica); negativo los quita
  inicial: { t: 'Saldo al empezar en Souly', signo: 1 }, // reemplaza lo ganado y usado antes de su fecha
}

export const diasDeGestion = n => (n >= 10 ? 30 : n >= 5 ? 20 : 15)

const r5 = n => Math.round((n + Number.EPSILON) * 100000) / 100000
const iso = d => d.toISOString().slice(0, 10)
const masAnios = (fecha, n) => { const [a, m, d] = fecha.split('-').map(Number); const x = new Date(Date.UTC(a + n, m - 1, d)); if (x.getUTCDate() !== d) x.setUTCDate(0); return iso(x) }
const menosUnDia = fecha => { const x = new Date(fecha + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return iso(x) }

/* Días entre dos fechas con un año de 360 (30 por mes), como las duodécimas. */
export function dias360(desde, hasta) {
  const [a1, m1, d1] = desde.split('-').map(Number)
  const [a2, m2, d2] = hasta.split('-').map(Number)
  return (a2 - a1) * 360 + (m2 - m1) * 30 + (Math.min(d2, 30) - Math.min(d1, 30))
}

/* Las gestiones de una persona hasta una fecha: las cumplidas y la que está en curso. */
export function gestionesHasta(ingreso, fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ingreso || '') || !fecha || fecha < ingreso) return []
  const out = []
  for (let n = 1; n < 80; n++) {
    const desde = masAnios(ingreso, n - 1)
    if (desde > fecha) break
    const hasta = menosUnDia(masAnios(ingreso, n))
    const escala = diasDeGestion(n)
    const cumplida = hasta < fecha
    const ganados = cumplida ? escala : r5(escala * Math.max(0, dias360(desde, fecha)) / 360)
    out.push({ n, desde, hasta, escala, cumplida, ganados })
  }
  return out
}

/* EL KÁRDEX: cada gestión con lo ganado, lo usado (de la más antigua a la más nueva) y lo que
   queda. `movs` son los movimientos de la persona; `fecha`, el día al que se calcula. */
/* `conProgramadas` (25/11/2026): en la pantalla, una vacación registrada por adelantado (con fecha
   después de hoy) ya cuenta: son días comprometidos, y sin esto el saldo no bajaba y el movimiento
   no aparecía hasta llegar la fecha. El finiquito no la usa: cuenta lo tomado hasta el retiro. */
export function kardex(persona, movs = [], fecha, cfg = CONFIG_VACACIONES_INICIAL, { conProgramadas = false } = {}) {
  const ingreso = persona?.ficha?.['3.25'] || null
  const gestiones = gestionesHasta(ingreso, fecha).map(g => ({ ...g, usados: 0 }))
  const mios = (movs || []).filter(m => m.personaId === persona?.id && !m.anulado && ((m.desde || m.fecha || '') <= fecha || (conProgramadas && m.tipo === 'tomada')))
    .sort((a, b) => (a.desde || a.fecha || '').localeCompare(b.desde || b.fecha || ''))
  /* EL SALDO AL EMPEZAR EN SOULY reemplaza todo lo anterior: a esa fecha, la persona tenía esos días.
     Se resta lo que Souly calcularía como ganado hasta ese día y se cuentan solo los usos desde ahí.
     Sin saldo inicial, Souly cuenta todas las gestiones desde el ingreso como no usadas. */
  const ini = mios.filter(m => m.tipo === 'inicial').pop() || null
  const base = ini ? r5(gestionesHasta(ingreso, ini.desde).reduce((a, g) => a + g.ganados, 0)) : 0
  const desdeIni = m => !ini || (m.desde || m.fecha || '') >= ini.desde
  const extra = mios.filter(m => m.tipo === 'ajuste' && desdeIni(m)).reduce((a, m) => a + Number(m.dias || 0), 0) + (ini ? Number(ini.dias || 0) - base : 0)
  let usados = mios.filter(m => m.tipo === 'tomada' && desdeIni(m)).reduce((a, m) => a + Number(m.dias || 0), 0)
  const totalUsados = usados
  // Lo usado se descuenta de la gestión más antigua; con saldo inicial, desde la gestión de esa fecha.
  for (const g of gestiones) {
    if (ini && g.hasta < ini.desde) { g.antes = true; g.saldo = 0; continue }
    // La gestión donde cae el saldo inicial cuenta solo lo ganado desde esa fecha.
    const previo = ini && g.desde < ini.desde ? r5(g.escala * dias360(g.desde, ini.desde) / 360) : 0
    g.desdeIni = previo ? r5(g.ganados - previo) : null
    const gan = r5(g.ganados - previo)
    const u = Math.min(gan, usados); g.usados = r5(u); g.saldo = r5(gan - u); usados = r5(usados - u)
  }
  const cumplioAnio = gestiones.some(g => g.cumplida)
  const ganados = r5(gestiones.reduce((a, g) => a + g.ganados, 0))
  const enCurso = gestiones.find(g => !g.cumplida) || null
  const saldo = r5(ganados + extra - totalUsados)
  // Antes del año: lo que va ganando se muestra, pero no se puede usar salvo que la empresa lo permita.
  const disponible = cumplioAnio || cfg.antesDelAnio ? saldo : r5(extra - totalUsados)
  const avisos = []
  if (!ingreso) avisos.push('Falta la fecha de ingreso en su ficha')
  if (disponible < 0) avisos.push(`Usó ${String(r5(-disponible)).replace('.', ',')} días más de los que tiene`)
  return { ingreso, gestiones, movimientos: mios, ganados, extra: r5(extra), usados: r5(totalUsados), saldo, disponible, cumplioAnio, enCurso, sobrante: r5(usados), avisos, inicial: ini ? { fecha: ini.desde, dias: Number(ini.dias), base } : null }
}

/* LO QUE SE PAGA AL RETIRARSE (para el finiquito): las gestiones cumplidas que quedan y las
   duodécimas de la gestión en curso. Antes del primer año, nada (P2). */
export function vacacionAlRetiro(persona, movs, fechaRetiro, cfg) {
  const k = kardex(persona, movs, fechaRetiro, cfg)
  if (!k.cumplioAnio) return { dias: 0, k, nota: 'No cumplió el año: no le corresponde vacación' }
  return { dias: Math.max(0, k.saldo), k, nota: null }
}

/* LOS DÍAS HÁBILES ENTRE DOS FECHAS, para sugerir: de lunes a viernes, y el sábado según la empresa
   (medio o completo). Sin elegir, el sábado no cuenta y se avisa. Los feriados no se conocen: se
   corrigen a mano. */
export function habilesEntre(desde, hasta, sabado) {
  if (!desde || !hasta || hasta < desde) return 0
  let n = 0
  for (let x = new Date(desde + 'T00:00:00Z'); iso(x) <= hasta; x.setUTCDate(x.getUTCDate() + 1)) {
    const d = x.getUTCDay()
    if (d >= 1 && d <= 5) n += 1
    else if (d === 6) n += sabado === 'completo' ? 1 : sabado === 'medio' ? 0.5 : 0
  }
  return n
}

export const dec = (n, k = 2) => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: k, maximumFractionDigits: k, useGrouping: 'always' })

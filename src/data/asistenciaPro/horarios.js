/* Ayudas para leer un horario de Asistencia Pro. */
import { hmsASeg } from './motor'

export const NOMBRES_DIA = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' }
const CORTO = { 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S', 7: 'D' }

export const minutosJornada = j => { const a = hmsASeg(j.inicio), b = hmsASeg(j.fin); return ((b - a + 86400) % 86400 || 86400) / 60 }
export const horasSemana = h => Math.round(Object.values(h.dias || {}).flat().reduce((s, j) => s + minutosJornada(j), 0) / 6) / 10

/* «L–V 08:00–12:00 · 13:00–17:30 / S 08:00–13:30»: los días seguidos con la misma jornada, juntos. */
export function resumenHorario(h) {
  const tramos = []
  for (let d = 1; d <= 7; d++) {
    const txt = (h.dias?.[d] || []).map(j => `${j.inicio}–${j.fin}`).join(' · ')
    if (!txt) continue
    const ult = tramos[tramos.length - 1]
    if (ult && ult.txt === txt && ult.hasta === d - 1) ult.hasta = d
    else tramos.push({ desde: d, hasta: d, txt })
  }
  return tramos.map(t => `${CORTO[t.desde]}${t.hasta > t.desde ? `–${CORTO[t.hasta]}` : ''} ${t.txt}`).join(' / ') || 'Sin jornadas'
}

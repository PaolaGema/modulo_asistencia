import Terminal from './Terminal'
import { minDe, hhmm, duracion } from '../../data/asistenciaPro/colaborador'

/* ── LA TERMINAL EN ASISTENCIA PRO ── qué se marca según `siguienteDe` (la jornada, sus tramos y su horario). Todo lo
   que se ve está en Terminal.jsx. */
export default function TerminalPro({ sig, d, yo, onMarcar, ...props }) {
  const que = sig.boton.replace(/^Marcar /, '')
  const llega = min => comoLlega(sig, d, min)
  const marca = {
    que: sig.que, boton: sig.boton, titulo: que.replace(/^./, c => c.toUpperCase()), llega,
    hecho: `${sig.tipo === 'entrada' ? 'Entrada' : 'Salida'} registrada`,
    saludo: despedida(sig, yo.name.split(' ')[0]),
    datos: min => { const { dato, ojo } = llega(min); return [!sig.jornada.flexible && ['Turno', `${hhmm(sig.jornada.ini)} – ${hhmm(sig.jornada.fin)}`], [...dato, ojo]].filter(Boolean) },
  }
  return <Terminal {...props} yo={yo} marca={marca} onMarcar={x => { const ts = onMarcar(x); return { min: minDe(ts), hora: hhmm(ts) } }} />
}

const despedida = (sig, n) => sig.i === 0 ? `¡Que tenga un gran día, ${n}! ☀️`
  : sig.tipo === 'salida' && sig.i < 3 && sig.jn === 0 ? `¡Buen provecho, ${n}! 🍽️`
    : sig.tipo === 'entrada' ? `¡Hola de nuevo, ${n}! 💪`
      : `¡Buen trabajo hoy, ${n}! 🌙`

/* Si llega a tiempo o tarde, o si sale antes: lo mismo antes de marcar que al reconocerlo. */
function comoLlega(sig, d, min) {
  if (sig.jornada.flexible) return { chip: 'Horario flexible · cuentan sus horas', dato: ['Horario', 'Flexible'] }
  if (sig.tipo === 'entrada') {
    const tarde = min - minDe(sig.jornada.ini)
    if (tarde > 0) return { ojo: true, chip: `${duracion(tarde)} tarde`, dato: ['Llegada', `${duracion(tarde)} tarde`], nota: 'Se registra como atraso. Si tuvo un motivo, puede justificarlo después con un permiso.' }
    return { chip: tarde ? `A tiempo · ${duracion(-tarde)} antes` : 'A tiempo', dato: ['Llegada', tarde ? `${duracion(-tarde)} antes` : 'A tiempo'] }
  }
  const antes = minDe(sig.jornada.fin) - min
  if (antes > 0) return { ojo: true, chip: `Sale ${duracion(antes)} antes`, dato: ['Salida', `${duracion(antes)} antes`], nota: `Termina a las ${hhmm(sig.jornada.fin)}. Se registra como salida anticipada (abandono).` }
  return { chip: sig.i === d.total - 1 ? 'Jornada completa' : `Termina su jornada ${d.n[sig.jn].de}`.trim(), dato: ['Jornada', 'Completa'] }
}

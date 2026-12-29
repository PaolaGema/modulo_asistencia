import { fmtFalta } from './motor.js'

/* EL RESUMEN PARA PLANILLA: qué columnas lleva y en qué orden (Parámetros › Planilla). Quién es cada colaborador
   va siempre primero; el resto se elige. Aquí solo se arma el archivo: Remuneración no cambia.
   Lo cerrado antes del 28 dic no traía las horas por tipo, el dominical ni el descuento por atrasos: van vacías. */
const dias = v => (v == null ? '' : fmtFalta(v).replace('.', ','))
const horas = v => (v == null ? '' : (v / 60).toFixed(2).replace('.', ','))
const minutos = seg => (seg == null ? '' : Math.floor(seg / 60))
const C = (id, titulo, valor, fabrica = true) => ({ id, titulo, valor, fabrica })
/* Lo que no se descuenta por tolerancia: la de su horario, cada día, más la del mes. En segundos; null en lo viejo. */
export const perdonado = efe => (efe.graciaSeg == null ? null : efe.graciaSeg + (efe.dtoAtraso?.perdonado || 0))
export const COLUMNAS_PLANILLA = [
  // La licencia sin goce va aparte, como la pide Remuneración. Lo cerrado antes no la separaba: queda junta.
  C('falta', 'Faltas (días)', r => dias(r.efe.falta - (r.efe.lsg || 0))),
  C('lsg', 'Licencia sin goce (días)', r => dias(r.efe.lsg)),
  C('dominical', 'Dominical perdido (días)', r => dias(r.efe.dominical)),
  C('descuento', 'Días a descontar', r => dias(r.efe.descuentoDias)),
  C('diasAtraso', 'De ellos, por atrasos (días)', r => dias(r.efe.dtoAtraso?.dias)),
  C('atraso', 'Atraso marcado (min)', r => Math.floor(r.efe.atraso / 60)),
  C('abandono', 'Abandono marcado (min)', r => Math.floor(r.efe.abandono / 60)),
  C('atrasoDto', 'Atraso a descontar (min)', r => r.efe.dtoAtraso?.minutos ?? ''),
  C('abandonoDto', 'Abandono a descontar (min)', r => r.efe.dtoAtraso?.abandono ?? ''),
  C('montoAtraso', 'Descuento por atrasos (Bs)', r => (r.efe.dtoAtraso ? r.efe.dtoAtraso.monto.toFixed(2).replace('.', ',') : '')),
  C('he', 'HE aprobadas (h)', r => horas(r.heApr)),
  C('heNormal', 'HE día normal (h)', r => horas(r.efe.tipos?.normal)),
  C('heNoche', 'HE de noche (h)', r => horas(r.efe.tipos?.noche)),
  C('heDom', 'HE domingo (h)', r => horas(r.efe.tipos?.dom)),
  C('heFer', 'HE feriado (h)', r => horas(r.efe.tipos?.fer)),
  C('domTurno', 'Domingo de su horario (h)', r => horas(r.efe.domTurnoMin)),
  C('ferTurno', 'Feriado de su horario (h)', r => horas(r.efe.ferTurnoMin)),
  C('rn', 'Recargo nocturno (h)', r => horas(r.efe.rnMin)),
  C('tp', 'Tiempo programado (h)', r => horas(r.efe.tpMin)),
  C('tef', 'Tiempo trabajado (h)', r => horas(r.efe.tefMin)),
  // Apagadas de fábrica: el detalle que explica los descuentos.
  C('tarde', 'Llegó tarde (min)', r => minutos(r.efe.tardeSeg), false),
  C('salioAntes', 'Salió antes (min)', r => minutos(r.efe.antesSalSeg), false),
  C('tolerancia', 'Perdonado por tolerancia (min)', r => minutos(perdonado(r.efe)), false),
  C('vac', 'Vacación (días)', r => dias(r.efe.vac), false),
  C('permiso', 'Permiso con goce (días)', r => dias(r.efe.perm), false),
  C('baja', 'Baja médica (días)', r => dias(r.efe.baja), false),
]
const porId = new Map(COLUMNAS_PLANILLA.map(c => [c.id, c]))
export const COLUMNAS_FABRICA = COLUMNAS_PLANILLA.map(c => ({ id: c.id, on: c.fabrica }))

/* Lo guardado, sin columnas que ya no existen y con las nuevas al final. */
export function columnasDe(guardadas) {
  const g = (guardadas || []).filter(c => porId.has(c.id))
  return [...g, ...COLUMNAS_FABRICA.filter(c => !g.some(x => x.id === c.id))].map(c => ({ ...porId.get(c.id), on: c.on }))
}
export function filasPlanilla(resultados, periodo, guardadas) {
  const cols = columnasDe(guardadas).filter(c => c.on)
  return [
    ['Código', 'Colaborador', 'Regional', 'Sucursal', 'Período', ...cols.map(c => c.titulo)],
    ...resultados.map(r => [r.persona.codigo, r.persona.name, r.persona.regionalNombre, r.persona.sucursalNombre, periodo.nombre, ...cols.map(c => c.valor(r))]),
  ]
}

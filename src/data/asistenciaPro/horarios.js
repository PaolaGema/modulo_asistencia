/* Ayudas para leer un horario de Asistencia Pro. */
import { hmsASeg, minutosNocturnos } from './motor.js'

export const NOMBRES_DIA = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo' }
const CORTO = { 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S', 7: 'D' }

/* Lo que se trabaja: sin el descanso intermedio, que no cuenta como hora. */
const minutosCorridos = j => { const a = hmsASeg(j.inicio), b = hmsASeg(j.fin); return ((b - a + 86400) % 86400 || 86400) / 60 }
export const minutosJornada = j => minutosCorridos(j) - (j.descanso?.hab ? j.descanso.min || 0 : 0)

/* ¿ES DE NOCHE? Cuando la mayor parte de sus horas cae en el tramo nocturno de Parámetros › Recargo nocturno. */
export function esDeNoche(js, rn) {
  const total = js.reduce((t, j) => t + minutosCorridos(j), 0)
  const noche = js.reduce((t, j) => { const a = hmsASeg(j.inicio); return t + minutosNocturnos(a, a + minutosCorridos(j) * 60, rn?.inicio || '20:00', rn?.fin || '06:00') }, 0)
  return total > 0 && noche > total / 2
}

/* Los días seguidos con las mismas horas, juntos: [{ dias: 'Lunes a viernes', js }]. */
export function semanaAgrupada(h) {
  const out = [], clave = js => js.map(j => `${j.inicio}${j.fin}${j.flexible}${JSON.stringify(j.descanso?.hab ? j.descanso : 0)}`).join()
  for (let d = 1; d <= 7; d++) {
    const js = h.dias?.[d] || [], u = out[out.length - 1]
    if (u && clave(u.js) === clave(js)) u.b = d
    else out.push({ a: d, b: d, js })
  }
  return out.map(({ a, b, js }) => ({ js, dias: a === b ? NOMBRES_DIA[a] : `${NOMBRES_DIA[a]} ${b === a + 1 ? 'y' : 'a'} ${NOMBRES_DIA[b].toLowerCase()}` }))
}

/* DÓNDE VALE. Sin regionales elegidas, vale en todas. */
export const valeEn = (h, regionalId) => !regionalId || !h.regionales?.length || h.regionales.includes(regionalId)
/* Los que se pueden asignar en una regional. */
export const horariosPara = (horarios, regionalId) => horarios.filter(h => h.estado === 'activo' && valeEn(h, regionalId))
/* Los que se pueden pedir en un cambio: ni restringidos ni de otra regional y, si el horario que le toca
   ese día tiene una lista (`cambiosA`), solo los de la lista. Sin lista, cualquiera. */
export const horariosParaCambio = (horarios, actual, regionalId) => horariosPara(horarios, regionalId)
  .filter(h => !h.restringido && (!Array.isArray(actual?.cambiosA) || h.id === actual.id || actual.cambiosA.includes(h.id)))

/* LO QUE NO TIENE SENTIDO en el detalle de la semana (las validaciones de SALAR y las del solape con el
   día siguiente). Devuelve frases que dicen el día y qué corregir; vacío si está todo bien. */
export const VENTANA_MINIMA = 5
export function erroresSemana(h) {
  const out = []
  const min = t => hmsASeg(t) / 60
  const hora = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`
  const finDe = j => min(j.inicio) + minutosCorridos(j)
  for (let d = 1; d <= 7; d++) {
    const js = h.dias?.[d] || [], dia = NOMBRES_DIA[d]
    if (js.some(j => !j.inicio || !j.fin)) { out.push(`${dia}: falta la hora de entrada o de salida.`); continue }
    if (js[1] && min(js[1].inicio) <= finDe(js[0])) out.push(`${dia}: el segundo tramo entra a las ${js[1].inicio} y el primero recién sale a las ${js[0].fin}. Tiene que entrar después.`)
    const sig = h.dias?.[d === 7 ? 1 : d + 1]?.[0]
    if (js.length && sig?.inicio && finDe(js[js.length - 1]) > min(sig.inicio) + 1440) out.push(`${dia}: termina a las ${js[js.length - 1].fin} del día siguiente, cuando la jornada del ${NOMBRES_DIA[d === 7 ? 1 : d + 1].toLowerCase()} ya empezó.`)
    const vale = js.map(j => Number(j.valorFalta ?? 0.5))
    if (vale.some(v => !(v > 0))) out.push(`${dia}: lo que vale por falta cada parte del día tiene que ser mayor que 0.`)
    else if (vale.reduce((t, v) => t + v, 0) > 1.0001) out.push(`${dia}: lo que vale por falta suma ${String(Math.round(vale.reduce((t, v) => t + v, 0) * 100) / 100).replace('.', ',')} días. En un día no puede pasar de 1.`)
    for (const j of js) {
      if ([j.ventIngIni, j.ventIngFin, j.ventSalIni, j.ventSalFin].some(v => !(v >= VENTANA_MINIMA))) out.push(`${dia}: las ventanas de marcación son de ${VENTANA_MINIMA} minutos como mínimo.`)
      const x = j.descanso
      if (!x?.hab) continue
      if (!(x.min > 0) || !x.desde || !x.hasta) { out.push(`${dia}: completa los minutos y el rango del descanso.`); continue }
      const ini = min(j.inicio), pos = t => (min(t) - ini + 1440) % 1440
      if (pos(x.desde) >= pos(x.hasta) || pos(x.hasta) > minutosCorridos(j)) out.push(`${dia}: el descanso (${x.desde}–${x.hasta}) tiene que caer dentro de la jornada.`)
      else if (x.min > pos(x.hasta) - pos(x.desde)) out.push(`${dia}: ${x.min} minutos de descanso no entran entre ${x.desde} y ${x.hasta}.`)
      else if (j.ventIngFin > pos(x.desde)) out.push(`${dia}: la entrada se acepta hasta las ${hora(ini + j.ventIngFin)} y el descanso empieza a las ${x.desde}. Achica la ventana de entrada o mueve el descanso.`)
    }
  }
  return [...new Set(out)]
}

/* QUÉ CAMBIÓ entre dos versiones, en palabras, para el historial del horario. */
const CAMPOS = { codigo: 'código', nombre: 'nombre', descripcion: 'descripción', regionales: 'regionales', toleranciaAtraso: 'tolerancia de atraso', toleranciaAdelanto: 'tolerancia de salida', tmHeEnt: 'tiempo muerto', tmHeSal: 'tiempo muerto', programarFeriados: 'feriados', rn: 'recargo nocturno', restringido: 'restringido', cambiosA: 'cambios permitidos' }
export function queCambio(antes, h) {
  if (!antes) return 'Creado'
  const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
  const partes = [...new Set(Object.keys(CAMPOS).filter(k => !igual(antes[k], h[k])).map(k => CAMPOS[k]))]
  const dias = [1, 2, 3, 4, 5, 6, 7].filter(d => !igual(antes.dias?.[d], h.dias?.[d])).map(d => NOMBRES_DIA[d].toLowerCase())
  if (dias.length) partes.push(dias.length === 7 ? 'toda la semana' : dias.join(', '))
  const estado = antes.estado !== h.estado ? (h.estado === 'activo' ? 'Activado' : 'Desactivado') : ''
  return [estado, partes.length ? `Cambió: ${partes.join(', ')}` : ''].filter(Boolean).join('. ')
}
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

/* EL TOPE DE HORAS POR SEMANA (Parámetros › Generales): distinto para hombres y mujeres. Solo avisa: no impide
   guardar ni asignar. `g` = parametros.generales. */
export function avisoSemana(h, g) {
  const horas = horasSemana(h), hombres = +g.horasSemanaHombres || 0, mujeres = +g.horasSemanaMujeres || 0
  const pasaH = hombres > 0 && horas > hombres, pasaM = mujeres > 0 && horas > mujeres
  return pasaH && pasaM ? `pasa el tope de ${hombres} h (${mujeres} h para mujeres)` : pasaM ? `pasa el tope de ${mujeres} h para mujeres` : pasaH ? `pasa el tope de ${hombres} h para hombres` : ''
}
/* Las personas a las que ese horario les pasa el tope, según el sexo de su ficha; sin ficha, no se sabe. */
export function pasanDelTope(h, personas, g) {
  if (!h) return []
  const horas = horasSemana(h)
  return personas.filter(p => {
    const sexo = p?.ficha?.['1.27']?.[0], tope = sexo === 'F' ? +g.horasSemanaMujeres : sexo === 'M' ? +g.horasSemanaHombres : 0
    return tope > 0 && horas > tope
  })
}
export function textoPasan(h, personas, g) {
  const l = pasanDelTope(h, personas, g)
  if (!l.length) return ''
  const nombres = l.slice(0, 2).map(p => p.name).join(l.length === 2 ? ' y ' : ', ') + (l.length > 2 ? ` y ${l.length - 2} más` : '')
  return ` Ojo: con ${String(horasSemana(h)).replace('.', ',')} h por semana, ${l.length === 1 ? 'pasa su tope' : 'pasan su tope'} ${nombres}.`
}

/* ── CUÁNTAS VECES SE MARCA AL DÍA ──
   4: entra, sale al descanso, vuelve y sale (dos tramos). 2: solo entra y sale (un tramo; el descanso, si hay, se resta sin marcarlo). */
const aMin = t => hmsASeg(t) / 60, aHora = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`
export const marcacionesDe = js => js.length * 2
/* De noche el descanso caería pasada la medianoche, y dos tramos no pueden cruzarla. */
export const admiteCuatro = js => js.length === 2 || (js.length === 1 && !!js[0].inicio && !!js[0].fin && js[0].fin > js[0].inicio)
/* Dos tramos → uno. Lo que duraba el descanso se sigue restando, así las horas de la semana no cambian. */
export function aDosMarcaciones(js) {
  if (js.length < 2) return js
  const [a, b] = js, corte = aMin(b.inicio) - aMin(a.fin), hastaDescanso = aMin(a.fin) - aMin(a.inicio)
  return [{ ...a, fin: b.fin, ventSalIni: b.ventSalIni, ventSalFin: b.ventSalFin, ventIngFin: Math.min(a.ventIngFin ?? 180, Math.max(VENTANA_MINIMA, hastaDescanso)),
    valorFalta: Math.min(1, (+a.valorFalta || 0) + (+b.valorFalta || 0)) || 1, descanso: corte > 0 ? { hab: true, min: corte, desde: a.fin, hasta: b.inicio } : { hab: false, min: 0 } }]
}
/* Un tramo → dos. El corte es su descanso; si no tenía, de 12:00 a 13:00, o una hora a la mitad si eso no cae dentro. */
export function aCuatroMarcaciones(js) {
  if (js.length !== 1 || !admiteCuatro(js)) return js
  const j = js[0], ini = aMin(j.inicio), fin = aMin(j.fin), d = j.descanso
  if (fin - ini < 180) return js
  const largo = d?.hab && d.min > 0 ? d.min : 60
  let sale = d?.hab && d.desde ? aMin(d.desde) : 720
  if (sale - ini < 60 || fin - (sale + largo) < 60) sale = Math.round((ini + (fin - ini - largo) / 2) / 30) * 30
  const parte = { ...j, descanso: { hab: false, min: 0 }, valorFalta: 0.5 }
  return [{ ...parte, fin: aHora(sale) }, { ...parte, inicio: aHora(sale + largo) }]
}

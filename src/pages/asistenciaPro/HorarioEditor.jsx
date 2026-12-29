import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Copy, CopyCheck, X } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { nuevoId, nombresTramos, fmtCuando, hoyPro } from '../../data/asistenciaPro/util'
import { NOMBRES_DIA, horasSemana, minutosJornada, erroresSemana, valeEn, avisoSemana, VENTANA_MINIMA, marcacionesDe, admiteCuatro, aDosMarcaciones, aCuatroMarcaciones } from '../../data/asistenciaPro/horarios'
import { Cabecera, Carpeta, Campo, Ajuste, GrupoAjustes, Hora, Numero, Interruptor, Vacio, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › HORARIOS › EDITAR ────────────────────────────────────────────────────────
   Arriba, cómo se reconoce (nombre, código, regionales). Abajo, carpetas como en Parámetros (la usuaria
   eligió «La semana en una tabla», 24 dic 2026): SEMANA, un día por fila con su interruptor y hasta dos
   tramos; REGLAS; MARCACIÓN Y DESCANSO, con los días iguales juntos; e HISTORIAL. La ventana dice cuánto
   antes y cuánto después de la hora programada se acepta una marcación como de ese tramo. */

const nuevaJornada = (inicio = '08:00', fin = '12:00') => ({ inicio, fin, flexible: false, obligatoria: true, ventIngIni: 180, ventIngFin: 180, ventSalIni: 180, ventSalFin: 180, descanso: { hab: false, min: 0 }, valorFalta: 0.5 })
const DIAS = Object.keys(NOMBRES_DIA)
/* CON QUÉ TURNO SE EMPIEZA (solo al crear; 24 dic 2026, la usuaria: «¿y si es horario nocturno? ahí solo hay mañana y
   tarde»). Pone las horas en los días que se trabajan. De un solo tramo, faltar es faltar el día entero. */
const TURNOS = [
  { valor: 'dia', etiqueta: 'De día', js: () => [nuevaJornada(), nuevaJornada('13:00', '17:00')] },
  { valor: 'noche', etiqueta: 'De noche', js: () => [{ ...nuevaJornada('22:00', '06:00'), valorFalta: 1 }] },
]
const VACIO = { codigo: '', nombre: '', descripcion: '', toleranciaAtraso: 0, toleranciaAdelanto: 0, tmHeEnt: 0, tmHeSal: 0, programarFeriados: false, rn: false, restringido: false, cambiosA: null, deteccionFalta: 'una', regionales: [], estado: 'activo', 
  // Lo más común ya viene puesto: de lunes a viernes, mañana y tarde.
  dias: Object.fromEntries(DIAS.map(d => [d, +d <= 5 ? [nuevaJornada(), nuevaJornada('13:00', '17:00')] : []])) }

/* Mañana y tarde (o primer y segundo tramo), según a qué hora empieza cada uno. */
const tramos = js => nombresTramos(js.map(j => { const [hh, mm] = (j.inicio || '00:00').split(':').map(Number); return hh * 60 + (mm || 0) }))

const enHoras = js => { const m = js.reduce((s, j) => s + minutosJornada(j), 0); return Number.isFinite(m) ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(Math.round(m % 60)).padStart(2, '0')}` : ''}` : '—' }
/* «lunes a viernes» si van seguidos; si no, «lunes, miércoles y viernes». */
const enLista = (ds, mayus) => {
  const n = ds.map(d => NOMBRES_DIA[d].toLowerCase()), seguidos = ds.length > 2 && +ds[ds.length - 1] - +ds[0] === ds.length - 1
  const t = seguidos ? `${n[0]} a ${n[n.length - 1]}` : n.join(', ').replace(/, ([^,]*)$/, ' y $1')
  return mayus ? t[0].toUpperCase() + t.slice(1) : t
}

/* El segundo tramo que se propone: 13:00–17:00 después de una mañana; si no, una hora después de salir.
   Sin lugar en el día (turno de noche o que termina tarde), no se ofrece. */
const segundoTramo = j => {
  if (!j?.inicio || !j.fin || j.fin <= j.inicio) return null
  if (j.fin < '13:00') return nuevaJornada('13:00', '17:00')
  const hh = +j.fin.slice(0, 2), mm = j.fin.slice(3), dos = n => String(n).padStart(2, '0')
  return hh <= 19 ? nuevaJornada(`${dos(hh + 1)}:${mm}`, `${dos(hh + 4)}:${mm}`) : null
}

/* Al prender el descanso se propone media hora cerca de la mitad del tramo, sin chocar con la ventana de entrada. */
const descansoInicial = j => {
  const min = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b }
  const hora = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  if (!j.inicio || !j.fin) return { hab: true, min: 30, desde: '', hasta: '' }
  const ini = min(j.inicio), largo = (min(j.fin) - ini + 1440) % 1440 || 1440
  const desde = Math.min(Math.max(Math.round(largo / 60) * 30 - 60, j.ventIngFin), Math.max(0, largo - 60))
  return { hab: true, min: 30, desde: hora(ini + desde), hasta: hora(ini + Math.min(desde + 120, largo)) }
}

/* Un campo con varios controles adentro. No es <label>: al tocar el nombre se apretaría el primer «−». */
const Grupo = ({ label, children }) => <div className="cfg-campo ap-campo" role="group" aria-label={label}><span>{label}</span><div className="ap-grupo-ctl">{children}</div></div>

/* Elegir varios de una lista: fichas con × y un desplegable para agregar. Sin nada elegido, el desplegable dice qué vale. */
function Varios({ valor, opciones, onCambio, vacio, agregar }) {
  const quedan = opciones.filter(o => !valor.includes(o.valor))
  return (
    <div className="ap-varios">
      {valor.length > 0 && <div className="ap-chips">
        {valor.map(id => { const t = opciones.find(o => o.valor === id)?.etiqueta || 'Ya no existe'; return <span key={id} className="ap-miembro">{t}<button type="button" aria-label={`Quitar ${t}`} onClick={() => onCambio(valor.filter(x => x !== id))}><X size={12} /></button></span> })}
      </div>}
      {quedan.length > 0 && <div className="ap-desp"><Desplegable valor="" onCambio={v => onCambio([...valor, v])} placeholder={valor.length ? agregar : vacio} ariaLabel={agregar} conBuscador={quedan.length > 8} opciones={quedan} /></div>}
    </div>
  )
}

export default function HorarioEditor() {
  const { id } = useParams()
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const original = id === 'nuevo' ? null : ap.horarioPorId.get(id)
  const [h, setH] = useState(() => structuredClone(original || VACIO))
  const [confirmar, setConfirmar] = useState(false)
  const [errores, setErrores] = useState([])
  const [todo, setTodo] = useState(false)
  const [vista, setVista] = useState('semana')
  const [porDia, setPorDia] = useState(false)
  const [turno, setTurno] = useState('dia')
  const apagados = useRef({}) // las horas de un día que se apagó, por si se vuelve a prender
  const antesDe = useRef({}) // la semana con 4 y con 2 marcaciones, para ir y volver sin perder horas

  if (id !== 'nuevo' && !original) {
    return <div className="content-scroll"><div className="dc-tarjeta"><Vacio titulo="Ese horario no existe" texto="Puede que se haya borrado la demo."><button type="button" className="dc-btn" onClick={() => navegar('/asistencia-pro/horarios')}>Volver a Horarios</button></Vacio></div></div>
  }

  const poner = (k, v) => setH(x => ({ ...x, [k]: v }))
  const ponerJ = (d, i, k, v) => setH(x => ({ ...x, dias: { ...x.dias, [d]: x.dias[d].map((j, n) => (n === i ? { ...j, [k]: v } : j)) } }))
  const agregarJ = d => setH(x => ({ ...x, dias: { ...x.dias, [d]: [...x.dias[d], segundoTramo(x.dias[d][0])] } }))
  const quitarJ = (d, i) => setH(x => ({ ...x, dias: { ...x.dias, [d]: x.dias[d].filter((_, n) => n !== i) } }))
  const ponerG = (ds, i, k, v) => setH(x => ({ ...x, dias: { ...x.dias, ...Object.fromEntries(ds.map(d => [d, x.dias[d].map((j, n) => (n === i ? { ...j, [k]: structuredClone(v) } : j))])) } }))

  const primero = DIAS.find(d => h.dias[d].length)
  // Al prender un día vuelve lo que tenía; si no tenía nada, toma las horas del primer día que se trabaja.
  const prender = (d, si) => {
    if (!si) apagados.current[d] = h.dias[d]
    const js = si ? structuredClone(apagados.current[d] || (primero ? h.dias[primero] : [nuevaJornada()])) : []
    setH(x => ({ ...x, dias: { ...x.dias, [d]: js } }))
  }
  const elegirTurno = v => {
    const t = TURNOS.find(x => x.valor === v)
    apagados.current = {}; antesDe.current = {}
    setTurno(v)
    // El nocturno lleva recargo; se puede apagar en Reglas.
    setH(x => ({ ...x, rn: v === 'noche', dias: Object.fromEntries(DIAS.map(d => [d, x.dias[d].length ? t.js() : []])) }))
  }
  /* CUÁNTAS VECES MARCA: cambia los días largos; un sábado de medio día se queda con dos. Al volver atrás regresan las horas de antes. */
  const trabajados = DIAS.filter(d => h.dias[d].length), conCuatro = trabajados.filter(d => h.dias[d].length > 1)
  const veces = conCuatro.length ? 4 : 2, puedeCuatro = trabajados.some(d => aCuatroMarcaciones(h.dias[d]).length > 1)
  const elegirVeces = v => {
    if (v === veces) return
    const previo = antesDe.current[v]
    antesDe.current[veces] = h.dias
    apagados.current = {}
    const cambiar = d => {
      const js = h.dias[d]
      if (v === 2) return js.length > 1 ? (previo?.[d]?.length === 1 ? previo[d] : aDosMarcaciones(js)) : js
      if (previo?.[d]?.length > 1 && js.length) return previo[d]
      return minutosJornada(js[0] || nuevaJornada()) > 360 && js.length ? aCuatroMarcaciones(js) : js
    }
    const dias = Object.fromEntries(DIAS.map(d => [d, structuredClone(cambiar(d))]))
    // Si todos los días son cortos, se parten igual: lo pidió.
    if (v === 4 && !Object.values(dias).some(js => js.length > 1)) for (const d of trabajados) dias[d] = aCuatroMarcaciones(h.dias[d])
    setH(x => ({ ...x, dias }))
  }
  const conDos = trabajados.filter(d => h.dias[d].length === 1), restado = Math.max(0, ...conDos.map(d => (h.dias[d][0].descanso?.hab ? +h.dias[d][0].descanso.min || 0 : 0)))

  // Copiar respeta los días libres, y el sábado y el domingo, que casi siempre tienen otras horas.
  const destino = DIAS.filter(d => d !== primero && h.dias[d].length && (+d <= 5 || +primero > 5))
  const copiar = () => setH(x => ({ ...x, dias: { ...x.dias, ...Object.fromEntries(destino.map(d => [d, structuredClone(x.dias[primero])])) } }))

  // «Mañana» y «Tarde» solo si las horas lo son; un turno de noche no va debajo de «Mañana».
  const conDias = DIAS.map(d => h.dias[d]).filter(js => js.length)
  const partido = conDias.some(js => js[1])
  const titulos = partido && conDias.every(js => js[0].inicio < '12:00' && (!js[1] || js[1].inicio >= '12:00')) ? ['Mañana', 'Tarde'] : ['Entra y sale', partido ? 'Segundo tramo' : '']

  const grupos = []
  for (const d of DIAS) {
    if (!h.dias[d].length) continue
    const k = JSON.stringify(h.dias[d]), g = !porDia && grupos.find(x => x.k === k)
    if (g) g.dias.push(d); else grupos.push({ k, dias: [d], js: h.dias[d] })
  }

  const guardar = () => {
    const mal = []
    // Un número borrado vale 0.
    const limpio = { ...h, ...Object.fromEntries(['toleranciaAtraso', 'toleranciaAdelanto', 'tmHeEnt', 'tmHeSal'].map(k => [k, +h[k] || 0])) }
    setH(limpio)
    if (!h.codigo.trim() || !h.nombre.trim()) mal.push('Pon el código y el nombre del horario.')
    if (ap.horarios.some(x => x.codigo.toLowerCase() === h.codigo.trim().toLowerCase() && x.id !== original?.id)) mal.push(`Ya hay un horario con el código ${h.codigo}.`)
    if (!Object.values(h.dias).flat().length) mal.push('No hay ningún día que se trabaje: prende al menos uno.')
    mal.push(...erroresSemana(h))
    // No se le quita una regional a un horario que alguien usa ahí.
    const hoy = hoyPro(), viva = a => a.horarioId === h.id && (!a.hasta || a.hasta >= hoy)
    const enUso = original ? ap.regionales.filter(r => !valeEn(h, r.id) && (ap.grupos.some(g => g.regionalId === r.id && g.asignaciones.some(viva)) || ap.personas.some(p => p.regionalId === r.id && (ap.individuales[p.id] || []).some(viva)))) : []
    if (enUso.length) mal.push(`Hay colaboradores con este horario en ${enUso.map(r => r.nombre).join(' y ')}. Cámbialos de horario antes de quitar la regional.`)
    setErrores(mal)
    // Se abre la carpeta donde está lo que hay que corregir.
    if (mal.length) setVista(mal.every(m => /ventana|descanso|vale por falta/.test(m)) ? 'marcacion' : mal.some(m => /tramo|falta la hora|termina a las|ningún día/.test(m)) ? 'semana' : vista)
    if (!mal.length) setConfirmar(true)
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <div>
          <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => navegar('/asistencia-pro/horarios')}><ArrowLeft size={14} /> Horarios</button>
        </div>
        <Cabecera titulo={original ? original.nombre : 'Nuevo horario'} sub={`${String(horasSemana(h)).replace('.', ',')} horas por semana${avisoSemana(h, ap.parametros.generales) && ` · ${avisoSemana(h, ap.parametros.generales)}`}`} />

        <section className="at-q-card ap-hed-datos">
          <div className="ap-form ap-grupo-form">
            <Campo label="Nombre"><input className="pl-input" value={h.nombre} onChange={e => poner('nombre', e.target.value)} placeholder="Administrativo 48 h" /></Campo>
            <Campo label="Código" ancho={150}><input className="pl-input" value={h.codigo} onChange={e => poner('codigo', e.target.value.toUpperCase())} placeholder="ADM48" /></Campo>
            <Grupo label="Regionales"><Varios valor={h.regionales || []} onCambio={v => poner('regionales', v)} vacio="Todas las regionales" agregar="Agregar regional…" opciones={ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))} /></Grupo>
          </div>
        </section>

        <Carpeta valor={vista} onCambio={setVista} aria="Sección del horario" items={[['semana', 'Semana'], ['reglas', 'Reglas'], ['marcacion', 'Marcación y descanso'], ...(original ? [['historial', 'Historial']] : [])]}>

        {vista === 'semana' && (
          <div className="ap-sem">
            {!original && <div className="ap-sem-turno">
              <b>Turno</b><div className="ap-desp"><Desplegable valor={turno} onCambio={elegirTurno} opciones={TURNOS} ariaLabel="Turno" /></div>
              <span>{turno === 'noche' ? (h.rn ? 'Lleva recargo nocturno. Se cambia en Reglas.' : 'Sin recargo nocturno. Se cambia en Reglas.') : 'Pone las horas; después cambia las que necesites.'}</span>
            </div>}
            <div className="ap-veces" role="radiogroup" aria-label="¿Cuántas veces marca al día?">
              <b>¿Cuántas veces marca al día?</b>
              {[[4, '4 marcaciones', 'Entra, sale al descanso, vuelve y sale'], [2, '2 marcaciones', 'Solo entra y sale']].map(([v, t, d]) => (
                <button key={v} type="button" role="radio" aria-checked={veces === v} disabled={v === 4 && veces !== 4 && !puedeCuatro} onClick={() => elegirVeces(v)}><i aria-hidden="true" /><span>{t}<small>{d}</small></span></button>
              ))}
              <p>{veces === 4 ? (conDos.length ? `El ${enLista(conDos)} ${conDos.length === 1 ? 'marca' : 'se marca'} 2 veces.` : 'La salida y la vuelta del descanso se piden al marcar y salen en los reportes.')
                : trabajados.length && !trabajados.some(d => admiteCuatro(h.dias[d])) ? 'Un turno que pasa la medianoche marca solo la entrada y la salida.'
                  : restado ? `Los ${restado} min de descanso se restan solos, sin marcarlos. Se cambian en Marcación y descanso.` : 'No se descuenta ningún descanso. Se puede poner en Marcación y descanso.'}</p>
            </div>
            <div className="ap-sem-fila ap-sem-cab"><span>Día</span><span>{titulos[0]}</span><span>{titulos[1]}</span><span className="ap-sem-h">Horas</span><span /></div>
            {DIAS.map(d => {
              const js = h.dias[d], nombre = NOMBRES_DIA[d]
              return (
                <div key={d} className={`ap-sem-fila${js.length ? '' : ' libre'}`} role="group" aria-label={nombre}>
                  <label className="ap-sem-dia"><Interruptor on={js.length > 0} onCambio={v => prender(d, v)} label={`${nombre}: se trabaja`} /> {nombre}</label>
                  {!js.length ? <span className="ap-sem-libre">Libre</span> : [0, 1].map(i => js[i] ? (
                    <span key={i} className="ap-sem-tramo">
                      <Hora valor={js[i].inicio} onCambio={v => ponerJ(d, i, 'inicio', v)} aria={`${nombre}, ${i ? 'segundo tramo, ' : ''}entra`} />
                      <span>a</span>
                      <Hora valor={js[i].fin} onCambio={v => ponerJ(d, i, 'fin', v)} aria={`${nombre}, ${i ? 'segundo tramo, ' : ''}sale`} />
                      {i === 1 && <button type="button" className="ap-sem-ico" onClick={() => quitarJ(d, 1)} title="Quitar" aria-label={`Quitar el segundo tramo del ${nombre.toLowerCase()}`}><X size={15} /></button>}
                      {js[i].inicio && js[i].fin && js[i].fin <= js[i].inicio && <small>sale al día siguiente</small>}
                    </span>
                  ) : <span key={i} className="ap-sem-tramo">{segundoTramo(js[0]) && <button type="button" className="ap-sem-mas" onClick={() => agregarJ(d)}><Plus size={14} /> {js[0].fin < '13:00' ? 'Agregar tarde' : 'Agregar tramo'}</button>}</span>)}
                  <span className="ap-sem-h">{js.length ? <>{enHoras(js)}<small>{marcacionesDe(js)} marcaciones</small></> : '—'}</span>
                  {d === primero && destino.length > 0 ? <button type="button" className="ap-sem-ico" onClick={copiar} title={`Copiar las horas del ${nombre.toLowerCase()} a ${enLista(destino)}`} aria-label={`Copiar las horas del ${nombre.toLowerCase()} a ${enLista(destino)}`}><Copy size={16} /></button> : <span className="ap-sem-hueco" />}
                </div>
              )
            })}
          </div>
        )}

        {vista === 'reglas' && <>
          <GrupoAjustes titulo="Tolerancias y pagos" desc="Lo que vale para todos los días de este horario. Se puede dejar así.">
            <Ajuste titulo="Tolerancia de atraso" desc="Minutos que se perdonan al llegar. Si se pasa, cuenta según Parámetros › Atrasos.">
              <Numero valor={h.toleranciaAtraso} onCambio={v => poner('toleranciaAtraso', v)} unidad="min" aria="tolerancia de atraso" />
            </Ajuste>
            <Ajuste titulo="Tolerancia de salida anticipada" desc="Minutos que se perdonan al irse antes de la hora.">
              <Numero valor={h.toleranciaAdelanto} onCambio={v => poner('toleranciaAdelanto', v)} unidad="min" aria="tolerancia de salida" />
            </Ajuste>
            <Ajuste titulo="Tiempo muerto para horas extra" desc="Minutos antes de la entrada y después de la salida que no cuentan como hora extra.">
              <Numero valor={h.tmHeEnt} onCambio={v => poner('tmHeEnt', v)} unidad="min antes" aria="minutos antes de la entrada que no cuentan" />
              <Numero valor={h.tmHeSal} onCambio={v => poner('tmHeSal', v)} unidad="min después" aria="minutos después de la salida que no cuentan" />
            </Ajuste>
            <Ajuste titulo="Trabajar los feriados" desc="Si está apagado, en feriado no se espera a nadie y el día no cuenta faltas.">
              <Interruptor on={h.programarFeriados} onCambio={v => poner('programarFeriados', v)} label="Trabajar los feriados" />
            </Ajuste>
            <Ajuste titulo="Recargo nocturno" desc="Las horas dentro del tramo nocturno (Parámetros › Recargo nocturno) se pagan con recargo.">
              <Interruptor on={h.rn} onCambio={v => poner('rn', v)} label="Recargo nocturno" />
            </Ajuste>
          </GrupoAjustes>
          <GrupoAjustes titulo="Quién lo usa" desc="Para reconocerlo y para los cambios de horario por un día.">
            <Ajuste titulo="Descripción" desc="Para qué colaboradores es. Es opcional.">
              <input className="pl-input ap-hed-desc" value={h.descripcion} onChange={e => poner('descripcion', e.target.value)} placeholder="Personal de oficina" aria-label="Descripción" />
            </Ajuste>
            <Ajuste titulo="Restringido" desc="Solo RR.HH. puede asignarlo; no aparece para que un jefe lo pida en un cambio de horario.">
              <Interruptor on={h.restringido} onCambio={v => poner('restringido', v)} label="Restringido" />
            </Ajuste>
            <Ajuste titulo="Cambios de horario permitidos" desc="A qué horarios puede pedir cambiarse, por un día, quien trabaja con este. Los restringidos nunca se ofrecen.">
              <div className="ap-desp"><Desplegable valor={Array.isArray(h.cambiosA) ? 'algunos' : 'todos'} onCambio={v => poner('cambiosA', v === 'todos' ? null : h.cambiosA || [])} ariaLabel="Cambios de horario permitidos" opciones={[{ valor: 'todos', etiqueta: 'Cualquier horario' }, { valor: 'algunos', etiqueta: 'Solo los que elija' }]} /></div>
            </Ajuste>
            {Array.isArray(h.cambiosA) && (
              <Ajuste hijo titulo="Horarios que se pueden pedir" desc="Sin ninguno, no se puede pedir cambio.">
                <Varios valor={h.cambiosA} onCambio={v => poner('cambiosA', v)} vacio="Ninguno" agregar="Agregar horario…" opciones={ap.horarios.filter(x => x.id !== h.id && (h.cambiosA.includes(x.id) || (x.estado === 'activo' && !x.restringido))).map(x => ({ valor: x.id, etiqueta: `${x.codigo} · ${x.nombre}` }))} />
              </Ajuste>
            )}
          </GrupoAjustes>
        </>}

        {vista === 'marcacion' && (
          <GrupoAjustes titulo="Marcación y descanso" desc="Cuándo se acepta cada marcación, cuánto vale una falta y el descanso. Los días iguales van juntos." contar={false}>
            {!grupos.length && <p className="dc-muted ap-historial-vacio">Primero prende los días que se trabajan en «Semana».</p>}
            {grupos.some(g => g.dias.length > 1) || porDia ? <Ajuste titulo="Configurar cada día por separado" desc="Para cuando un día necesita algo distinto."><Interruptor on={porDia} onCambio={setPorDia} label="Configurar cada día por separado" /></Ajuste> : null}
            {grupos.map(g => (
              <div key={g.dias[0]} className="ap-dia-fila">
                <div className="ap-dia-nom">{enLista(g.dias, true)}</div>
                <div className="ap-jornadas">
                {g.js.map((j, i) => (
                  <div key={i} className="ap-jornada">
                    <div className="ap-jornada-linea ap-jornada-cab"><b>{g.js.length > 1 ? `${tramos(g.js)[i].titulo} · ` : ''}{j.inicio}–{j.fin}</b></div>
                    <div className="ap-jornada-linea">
                      <Grupo label="Ventana de entrada (min)">
                        <Numero valor={j.ventIngIni} onCambio={v => ponerG(g.dias, i, 'ventIngIni', v)} unidad="antes" paso={5} min={VENTANA_MINIMA} aria="minutos antes de la entrada" />
                        <Numero valor={j.ventIngFin} onCambio={v => ponerG(g.dias, i, 'ventIngFin', v)} unidad="después" paso={5} min={VENTANA_MINIMA} aria="minutos después de la entrada" />
                      </Grupo>
                      <Grupo label="Ventana de salida (min)">
                        <Numero valor={j.ventSalIni} onCambio={v => ponerG(g.dias, i, 'ventSalIni', v)} unidad="antes" paso={5} min={VENTANA_MINIMA} aria="minutos antes de la salida" />
                        <Numero valor={j.ventSalFin} onCambio={v => ponerG(g.dias, i, 'ventSalFin', v)} unidad="después" paso={5} min={VENTANA_MINIMA} aria="minutos después de la salida" />
                      </Grupo>
                    </div>
                    <div className="ap-jornada-linea ap-jornada-sw">
                      <Grupo label="Si falta, cuenta como">
                        {/* En número, como en SALAR (lo pidió RR.HH., 28 dic 2026): 0,5 = medio día. */}
                        <Numero valor={j.valorFalta ?? 0.5} onCambio={v => ponerG(g.dias, i, 'valorFalta', v)} unidad="días" paso={0.1} aria="valor de falta" />
                      </Grupo>
                      <label title="Si no marca, cuenta como falta"><Interruptor on={j.obligatoria} onCambio={v => ponerG(g.dias, i, 'obligatoria', v)} label="Obligatoria" /> Obligatoria</label>
                      <label title="No cuenta atraso: cuentan las horas trabajadas"><Interruptor on={!!j.flexible} onCambio={v => ponerG(g.dias, i, 'flexible', v)} label="Flexible" /> Flexible</label>
                      <label title="Minutos que no cuentan como hora trabajada"><Interruptor on={!!j.descanso?.hab} onCambio={v => ponerG(g.dias, i, 'descanso', v ? descansoInicial(j) : { hab: false, min: 0 })} label="Descanso" /> Descanso</label>
                    </div>
                    {j.descanso?.hab && (
                      <div className="ap-jornada-linea">
                        <Grupo label="Descanso"><Numero valor={j.descanso.min} onCambio={v => ponerG(g.dias, i, 'descanso', { ...j.descanso, min: v })} unidad="min" paso={5} min={5} aria="minutos de descanso" /></Grupo>
                        <Campo label="Entre las"><Hora valor={j.descanso.desde} onCambio={v => ponerG(g.dias, i, 'descanso', { ...j.descanso, desde: v })} aria="El descanso empieza desde" /></Campo>
                        <Campo label="y las"><Hora valor={j.descanso.hasta} onCambio={v => ponerG(g.dias, i, 'descanso', { ...j.descanso, hasta: v })} aria="El descanso termina hasta" /></Campo>
                        <span className="ap-jornada-h">No cuenta como hora trabajada y no se marca.</span>
                      </div>
                    )}
                  </div>
                ))}
                </div>
              </div>
            ))}
          </GrupoAjustes>
        )}

        {vista === 'historial' && original && (
          <GrupoAjustes titulo="Historial" desc="Quién cambió este horario y cuándo." contar={false}>
            {!original.historial?.length ? <p className="dc-muted ap-historial-vacio">Todavía no tiene cambios registrados.</p> : <>
              {[...original.historial].reverse().slice(0, todo ? undefined : 5).map((x, i) => <div key={i} className="ap-ajuste"><div><p className="ap-ajuste-tit">{x.texto}</p><p className="ap-ajuste-desc">{x.por} · {fmtCuando(x.cuando)}</p></div></div>)}
              {!todo && original.historial.length > 5 && <button type="button" className="dc-btn dc-btn-sm dc-btn-texto ap-historial-vacio" onClick={() => setTodo(true)}>Ver los {original.historial.length} cambios</button>}
            </>}
          </GrupoAjustes>
        )}

        </Carpeta>

        {errores.length > 0 && <div className="ap-aviso" role="alert"><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
        <div className="ap-pie">
          <button type="button" className="pl-btn-cancel" onClick={() => navegar('/asistencia-pro/horarios')}>Cancelar</button>
          <button type="button" className="pl-btn-save" onClick={guardar}>{original ? 'Guardar cambios' : 'Crear horario'}</button>
        </div>
      </div>

      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={CopyCheck}
          titulo={original ? `¿Guardar los cambios de «${h.nombre}»?` : `¿Crear el horario «${h.nombre}»?`}
          descripcion={original ? 'Los colaboradores con este horario lo usan desde el próximo procesamiento. Los períodos ya cerrados no cambian.' : 'Queda listo para asignarlo a grupos y colaboradores.'}
          textoConfirmar={original ? 'Sí, guardar' : 'Sí, crear'}
          onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.guardarHorario({ ...h, codigo: h.codigo.trim(), id: original?.id || nuevoId('h') }); navegar('/asistencia-pro/horarios') }}
        />
      )}
    </div>
  )
}

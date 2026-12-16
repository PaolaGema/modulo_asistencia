import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, CopyCheck } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { nuevoId } from '../../data/asistenciaPro/util'
import { NOMBRES_DIA, horasSemana, minutosJornada } from '../../data/asistenciaPro/horarios'
import { Cabecera, Campo, Ajuste, Interruptor, Vacio, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › HORARIOS › EDITAR ────────────────────────────────────────────────────────
   Cabecera arriba (reglas de todo el horario) y el detalle de lunes a domingo abajo. Cada día puede
   tener una jornada continua o dos (H1/H2, con el almuerzo entre medio). La ventana dice cuánto
   antes y cuánto después de la hora programada se acepta una marcación como de esa jornada. */

const nuevaJornada = (inicio = '08:00', fin = '12:00') => ({ inicio, fin, flexible: false, obligatoria: true, ventIngIni: 180, ventIngFin: 180, ventSalIni: 180, ventSalFin: 180, descanso: { hab: false, min: 0 }, valorFalta: 0.5 })
const VACIO = { codigo: '', nombre: '', descripcion: '', toleranciaAtraso: 0, toleranciaAdelanto: 0, tmHeEnt: 0, tmHeSal: 0, programarFeriados: false, rn: false, restringido: false, deteccionFalta: 'una', regionales: [], estado: 'activo', dias: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] } }
const VALORES_FALTA = [{ valor: 0.25, etiqueta: '0,25 día' }, { valor: 0.5, etiqueta: '0,5 día' }, { valor: 1, etiqueta: '1 día' }]

export default function HorarioEditor() {
  const { id } = useParams()
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const original = id === 'nuevo' ? null : ap.horarioPorId.get(id)
  const [h, setH] = useState(() => structuredClone(original || VACIO))
  const [confirmar, setConfirmar] = useState(false)
  const [error, setError] = useState('')

  if (id !== 'nuevo' && !original) {
    return <div className="content-scroll"><div className="dc-tarjeta"><Vacio titulo="Ese horario no existe" texto="Puede que se haya borrado la demo."><button type="button" className="dc-btn" onClick={() => navegar('/asistencia-pro/horarios')}>Volver a Horarios</button></Vacio></div></div>
  }

  const poner = (k, v) => setH(x => ({ ...x, [k]: v }))
  const ponerJ = (d, i, k, v) => setH(x => ({ ...x, dias: { ...x.dias, [d]: x.dias[d].map((j, n) => (n === i ? { ...j, [k]: v } : j)) } }))
  const agregarJ = d => setH(x => ({ ...x, dias: { ...x.dias, [d]: [...x.dias[d], x.dias[d].length ? nuevaJornada('13:00', '17:00') : nuevaJornada()] } }))
  const quitarJ = (d, i) => setH(x => ({ ...x, dias: { ...x.dias, [d]: x.dias[d].filter((_, n) => n !== i) } }))
  const copiarATodos = d => setH(x => ({ ...x, dias: Object.fromEntries(Object.keys(x.dias).map(k => [k, +k <= 5 ? structuredClone(x.dias[d]) : x.dias[k]])) }))

  const guardar = () => {
    if (!h.codigo.trim() || !h.nombre.trim()) return setError('Pon el código y el nombre del horario.')
    if (ap.horarios.some(x => x.codigo.toLowerCase() === h.codigo.trim().toLowerCase() && x.id !== original?.id)) return setError(`Ya hay un horario con el código ${h.codigo}.`)
    if (!Object.values(h.dias).flat().length) return setError('El horario no tiene ninguna jornada: agrega al menos una.')
    setError(''); setConfirmar(true)
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <div>
          <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => navegar('/asistencia-pro/horarios')}><ArrowLeft size={14} /> Horarios</button>
        </div>
        <Cabecera titulo={original ? original.nombre : 'Nuevo horario'} sub={`${horasSemana(h)} horas por semana`} />

        <div className="cfg-card">
          <p className="cfg-tit">Datos del horario</p>
          <p className="cfg-desc">Lo que vale para todos los días de este horario.</p>
          <div className="ap-form">
            <Campo label="Código" ancho={140}><input className="pl-input" value={h.codigo} onChange={e => poner('codigo', e.target.value.toUpperCase())} placeholder="ADM48" /></Campo>
            <Campo label="Nombre"><input className="pl-input" value={h.nombre} onChange={e => poner('nombre', e.target.value)} placeholder="Administrativo 48 h" /></Campo>
            <Campo label="Descripción"><input className="pl-input" value={h.descripcion} onChange={e => poner('descripcion', e.target.value)} placeholder="Para qué colaboradores es" /></Campo>
          </div>
          <div style={{ marginTop: 10 }}>
            <Ajuste titulo="Tolerancia de atraso" desc="Minutos que se perdonan al llegar. Si se pasa, cuenta según Parámetros › Atrasos.">
              <input type="number" min="0" className="pl-input" value={h.toleranciaAtraso} onChange={e => poner('toleranciaAtraso', +e.target.value)} /><span className="ap-unidad">min</span>
            </Ajuste>
            <Ajuste titulo="Tolerancia de salida anticipada" desc="Minutos que se perdonan al irse antes de la hora.">
              <input type="number" min="0" className="pl-input" value={h.toleranciaAdelanto} onChange={e => poner('toleranciaAdelanto', +e.target.value)} /><span className="ap-unidad">min</span>
            </Ajuste>
            <Ajuste titulo="Tiempo muerto para horas extra" desc="Minutos antes de la entrada y después de la salida que no cuentan como hora extra.">
              <input type="number" min="0" className="pl-input" value={h.tmHeEnt} onChange={e => poner('tmHeEnt', +e.target.value)} aria-label="Antes de la entrada" /><span className="ap-unidad">antes</span>
              <input type="number" min="0" className="pl-input" value={h.tmHeSal} onChange={e => poner('tmHeSal', +e.target.value)} aria-label="Después de la salida" /><span className="ap-unidad">después</span>
            </Ajuste>
            <Ajuste titulo="Cuándo hay falta" desc="«Sin una marcación»: basta con que falte la entrada o la salida. «Sin ambas»: solo si no marcó ninguna de las dos.">
              <div className="ap-desp"><Desplegable valor={h.deteccionFalta} onCambio={v => poner('deteccionFalta', v)} opciones={[{ valor: 'una', etiqueta: 'Sin una marcación' }, { valor: 'ambas', etiqueta: 'Sin ambas marcaciones' }]} ariaLabel="Cuándo hay falta" /></div>
            </Ajuste>
            <Ajuste titulo="Trabajar los feriados" desc="Si está apagado, en feriado no se espera a nadie y el día no cuenta faltas.">
              <Interruptor on={h.programarFeriados} onCambio={v => poner('programarFeriados', v)} label="Trabajar los feriados" />
            </Ajuste>
            <Ajuste titulo="Recargo nocturno" desc="Las horas dentro del tramo nocturno (Parámetros › Recargo nocturno) se pagan con recargo.">
              <Interruptor on={h.rn} onCambio={v => poner('rn', v)} label="Recargo nocturno" />
            </Ajuste>
            <Ajuste titulo="Restringido" desc="Solo RR.HH. puede asignarlo; no aparece para que un jefe lo pida en un cambio de horario.">
              <Interruptor on={h.restringido} onCambio={v => poner('restringido', v)} label="Restringido" />
            </Ajuste>
          </div>
        </div>

        <div className="dc-tarjeta">
          <div className="dc-tarjeta-cab"><h2>Detalle de la semana</h2><span className="dc-muted" style={{ fontSize: 12 }}>Hasta dos jornadas por día</span></div>
          {Object.keys(NOMBRES_DIA).map(d => (
            <div key={d} className="ap-dia-fila">
              <div className="ap-dia-nom">
                {NOMBRES_DIA[d]}
                {d === '1' && h.dias[1].length > 0 && <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => copiarATodos(1)} title="Copiar las jornadas del lunes de martes a viernes"><CopyCheck size={13} /> A mar.–vie.</button>}
              </div>
              <div className="ap-jornadas">
                {!h.dias[d].length && <p className="ap-sin-jornada">Día libre</p>}
                {h.dias[d].map((j, i) => (
                  <div key={i} className="ap-jornada">
                    <span className="ap-jornada-n">H{i + 1}</span>
                    <Campo label="Entra"><input type="time" className="pl-input" value={j.inicio} onChange={e => ponerJ(d, i, 'inicio', e.target.value)} /></Campo>
                    <Campo label="Sale"><input type="time" className="pl-input" value={j.fin} onChange={e => ponerJ(d, i, 'fin', e.target.value)} /></Campo>
                    <Campo label="Ventana entrada (min)">
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input type="number" min="0" className="pl-input" value={j.ventIngIni} onChange={e => ponerJ(d, i, 'ventIngIni', +e.target.value)} aria-label="Minutos antes de la entrada" />
                        <input type="number" min="0" className="pl-input" value={j.ventIngFin} onChange={e => ponerJ(d, i, 'ventIngFin', +e.target.value)} aria-label="Minutos después de la entrada" />
                      </div>
                    </Campo>
                    <Campo label="Ventana salida (min)">
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input type="number" min="0" className="pl-input" value={j.ventSalIni} onChange={e => ponerJ(d, i, 'ventSalIni', +e.target.value)} aria-label="Minutos antes de la salida" />
                        <input type="number" min="0" className="pl-input" value={j.ventSalFin} onChange={e => ponerJ(d, i, 'ventSalFin', +e.target.value)} aria-label="Minutos después de la salida" />
                      </div>
                    </Campo>
                    <Campo label="Valor de falta">
                      <div style={{ width: 120 }}><Desplegable valor={j.valorFalta} onCambio={v => ponerJ(d, i, 'valorFalta', v)} opciones={VALORES_FALTA} ariaLabel="Valor de falta" /></div>
                    </Campo>
                    <label className="ap-check"><input type="checkbox" checked={j.obligatoria} onChange={e => ponerJ(d, i, 'obligatoria', e.target.checked)} /> Obligatoria</label>
                    <span className="dc-muted" style={{ fontSize: 11.5, paddingBottom: 10 }}>{Math.round(minutosJornada(j) / 6) / 10} h{minutosJornada(j) > 0 && j.fin <= j.inicio ? ' · termina al día siguiente' : ''}</span>
                    <button type="button" className="dc-btn dc-btn-sm dc-btn-texto dc-btn-peligro" style={{ marginLeft: 'auto' }} onClick={() => quitarJ(d, i)} aria-label={`Quitar la jornada H${i + 1}`}><Trash2 size={13} /></button>
                  </div>
                ))}
                {h.dias[d].length < 2 && <div><button type="button" className="dc-btn dc-btn-sm" onClick={() => agregarJ(d)}><Plus size={13} /> {h.dias[d].length ? 'Segunda jornada' : 'Agregar jornada'}</button></div>}
              </div>
            </div>
          ))}
        </div>

        {error && <div className="ap-aviso"><p>{error}</p></div>}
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

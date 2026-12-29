import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, Ban, Calculator, CalendarDays, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Columns3, Download, Eye, FileText, Lock, PencilLine, Undo2 } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import Desplegable from '../../components/layout/Desplegable'
import { fmtFecha, fmtDia, etiquetaTramo, nombresTramos, coincide } from '../../data/asistenciaPro/util'
import { fmtHHMM, fmtFalta, horaDeTs, textoDescuentoAtrasos, sumarDias, diaSemana, fechasEntre } from '../../data/asistenciaPro/motor'
import { perdonado } from '../../data/asistenciaPro/planilla'
import { porRevisar, faltaDejada, tsCompletar, errorCompletar, sinAprobar, atrasoDeTodos, atrasoEnMinutos, repartirMinutos, sinMarcas, erroresVino } from '../../data/asistenciaPro/cierre'
import { TIPOS } from '../../data/asistenciaPro/solicitudes'
import { Buscador, Campo, ConfirmarAccionModal, Filtro, Hora, MenuAcciones, Modal, PersonaCelda, TablaPaginada, Vacio } from './comunes'
import { nombreMarca } from '../../data/asistenciaPro/reporteDias'
import { RegistrarPermiso } from './Permisos'
import './procesamiento.css'

/* ── PROCESAMIENTO › LA TABLA DEL CIERRE (opción A, 28 dic 2026) ─────────────────────────────────
   Una sola tabla con todo lo que se descuenta; al tocar una fila, su porqué en una ventana. Las marcaciones olvidadas se abren
   desde el aviso y se corrigen ahí. Se probó por pasos (opción B) y se volvió a la tabla: es la de todo Pro. */

const s = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
const dd = f => `${fmtDia(f).split(' ')[0]} ${fmtFecha(f).slice(0, 5)}` // «Vie. 13/11»
const nDias = v => `${fmtFalta(v)} ${v <= 1 ? 'día' : 'días'}`
const buscar = (p, t) => coincide(`${p.name} ${p.codigo}`, t)
/* El cero va en gris: se ve que no hay nada, sin competir con las cifras. «—» es que ese dato no se guardaba. */
const Cero = ({ v = '0' }) => <span className="ap-cero">{v}</span>
const dias = v => (v == null ? <Cero v="—" /> : v > 0 ? fmtFalta(v) : <Cero />)
const miles = v => v.toLocaleString('es-BO')
const minutos = v => (v == null ? <Cero v="—" /> : v > 0 ? miles(v) : <Cero />)
const horas = v => (v == null ? <Cero v="—" /> : v > 0 ? fmtHHMM(v) : <Cero />)

export function Pastillas({ valor, onCambio, items, aria }) {
  return (
    <div className="pc-pastillas" role="group" aria-label={aria}>
      {items.map(([k, t, n]) => <button key={k} type="button" aria-pressed={valor === k} onClick={() => onCambio(k)}>{t}{n != null && <b>{n}</b>}</button>)}
    </div>
  )
}

/* ── MARCACIONES POR REVISAR: vino, pero le falta la entrada o la salida ── */
export function PorRevisar({ periodo, resultados, onVolver, filtros }) {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [ver, setVer] = useState('revisar')
  const [completar, setCompletar] = useState(null)
  const [dejar, setDejar] = useState(null)
  const de = fn => resultados.flatMap(r => (r.filas || []).filter(fn).map(f => ({ f, p: r.persona })))
  const revisar = de(porRevisar), dejadas = de(faltaDejada)
  const lista = (ver === 'revisar' ? revisar : dejadas).filter(x => buscar(x.p, busca))
  const total = revisar.reduce((t, x) => t + x.f.efe.falta, 0)
  const lado = (f, k) => {
    const ts = k === 'ent' ? f.ent : f.sal
    return ts != null ? horaDeTs(ts, false) : <><strong className="pc-falta">Falta su {nombreDe(f, k)}</strong><small className="pc-sub">su horario: {horaDeTs(k === 'ent' ? f.progEnt : f.progSal, false)}</small></>
  }
  return (
    <section className="at-q-card ap-lista">
      <div className="pc-cab con-boton"><div><h2>Marcaciones por revisar</h2><p>{revisar.length ? <>Vinieron, pero falta su entrada o su salida. Si no se corrigen, se {total <= 1 ? 'descuenta' : 'descuentan'} <strong>{nDias(total)} de falta</strong>.</> : 'No queda ninguna por revisar.'}</p></div><button type="button" className="dc-btn" onClick={onVolver}><ArrowLeft size={14} /> Volver a la tabla</button></div>
      {dejadas.length > 0 && <Pastillas aria="Mostrar" valor={ver} onCambio={setVer} items={[['revisar', 'Por revisar', revisar.length], ['dejadas', 'Quedan como falta', dejadas.length]]} />}
      <div className="ap-barra"><Buscador valor={busca} onCambio={setBusca} />{filtros}</div>
      <TablaPaginada lista={lista} clave={`${periodo.id}|${ver}|${busca}`} nombre="marcaciones" nombreUno="marcación" vacio={<Vacio Icono={CheckCircle2} titulo={busca ? 'Nadie con ese nombre' : 'Todo revisado'} />}>
        {visibles => (
          <table className="as-table ap-tabla">
            <thead><tr><th>Colaborador</th><th>Día</th><th>Entrada</th><th>Salida</th><th className="num">Se descontaría</th><th><span className="pc-oculto">Acciones</span></th></tr></thead>
            <tbody>
              {visibles.map(({ f, p }) => (
                <tr key={`${p.id}|${f.fecha}|${f.n}`}>
                  <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.sucursalNombre}`} size={30} /></td>
                  <td>{dd(f.fecha)}<small className="pc-sub">{etiquetaTramo(f.n, f.progEnt)}</small></td>
                  <td>{lado(f, 'ent')}</td>
                  <td>{lado(f, 'sal')}</td>
                  <td className="num ap-mal">{nDias(f.efe.falta)}</td>
                  <td><div className="pc-acc">
                    <button type="button" className="dc-btn dc-btn-sm" onClick={() => { setCompletar({ f, p }) }}><PencilLine size={14} /> Completar</button>
                    {ver === 'revisar'
                      ? <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => { setDejar({ f, p }) }}>Dejar la falta</button>
                      : <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => ap.revisarFalta(periodo.id, p.id, f.fecha, f.n, false)}><Undo2 size={14} /> Volver a revisar</button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TablaPaginada>
      {completar && <Completar {...completar} onCerrar={() => setCompletar(null)} />}
      {dejar && (
        <ConfirmarAccionModal tono="normal" icono={AlertTriangle} titulo="¿Dejar la falta?"
          descripcion={`A ${dejar.p.name} se le descuenta ${nDias(dejar.f.efe.falta)} de falta del ${fmtFecha(dejar.f.fecha)}, más el dominical si le toca. Queda con tu nombre y se puede volver a revisar antes de cerrar.`}
          textoConfirmar="Sí, dejar la falta" onCancelar={() => setDejar(null)}
          onConfirmar={() => { ap.revisarFalta(periodo.id, dejar.p.id, dejar.f.fecha, dejar.f.n, true); setDejar(null) }} />
      )}
    </section>
  )
}

/* «SÍ VINO»: el día (o un tramo) figura como falta porque no marcó nada. Se ponen juntas sus entradas y salidas, que vienen con
   las horas de su horario, con un solo motivo. */
function SiVino({ filas, p, onCerrar }) {
  const ap = useAsistenciaPro()
  const [horas, setHoras] = useState(filas.map(f => ({ vino: true, ent: horaDeTs(f.progEnt, false), sal: horaDeTs(f.progSal, false) })))
  const [motivo, setMotivo] = useState('')
  const [otro, setOtro] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const texto = motivo === 'Otro' ? otro.trim() : motivo
  const puestos = filas.map((f, i) => ({ f, i, ...horas[i] })).filter(x => x.vino)
  const errores = erroresVino(puestos, ap.parametros.generales.minEntreMarcaciones ?? 3)
  const pon = (i, k, v) => setHoras(hs => hs.map((h, j) => (j === i ? { ...h, [k]: v } : h)))
  const enPalabras = (e, f, k) => { const prog = k === 'ent' ? f.progEnt : f.progSal, [a, d] = (k === 'ent' ? f.ventEnt : f.ventSal) || [180, 180]; return e === 'fuera' ? `Su horario la reconoce entre las ${hm(prog - a * 60)} y las ${hm(prog + d * 60)}.` : e }
  const mal = puestos.length === 0 || errores.some(e => e.ent || e.sal), n = puestos.length * 2, fecha = filas[0].fecha
  return (
    <Modal titulo="Sí vino: poner sus marcaciones" Icono={Clock} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={mal || !texto} onClick={() => setConfirmar(true)}>Guardar marcaciones</button></>}>
      <PersonaCelda persona={p} sub={`${fmtDia(fecha).split(' ')[0]} ${fmtFecha(fecha)}`} />
      <p style={{ fontSize: 13, margin: '14px 0 4px' }}>Vienen con las horas de su horario. Cámbialas por las que te confirmaron.</p>
      {filas.map((f, i) => {
        const e = errores[puestos.findIndex(x => x.i === i)], nombre = hm(f.progEnt) < '12:00' ? 'Mañana' : 'Tarde'
        return (
          <div key={f.n} className="pc-vino">
            {filas.length > 1 ? <label><input type="checkbox" checked={horas[i].vino} onChange={ev => pon(i, 'vino', ev.target.checked)} /> {nombre}</label> : <b>{nombre}</b>}
            {horas[i].vino ? <><Campo label={nombreMarca(f.n, 'ent', f.tramosDia)}><Hora valor={horas[i].ent} onCambio={v => pon(i, 'ent', v)} aria={`entrada, ${nombre}`} /></Campo><Campo label={nombreMarca(f.n, 'sal', f.tramosDia)}><Hora valor={horas[i].sal} onCambio={v => pon(i, 'sal', v)} aria={`salida, ${nombre}`} /></Campo></> : <span>No vino: queda como falta.</span>}
            {(e?.ent || e?.sal) && <p role="alert">{[e.ent && `Entrada: ${enPalabras(e.ent, f, 'ent')}`, e.sal && `Salida: ${enPalabras(e.sal, f, 'sal')}`].filter(Boolean).join(' ')}</p>}
          </div>
        )
      })}
      <div className="ap-form" style={{ marginTop: 14 }}><Campo label="Motivo"><Desplegable valor={motivo} onCambio={setMotivo} placeholder="Elige el motivo" ariaLabel="Motivo" opciones={MOTIVOS.map(m => ({ valor: m, etiqueta: m }))} /></Campo></div>
      {motivo === 'Otro' && <div className="ap-form" style={{ marginTop: 12 }}><Campo label="¿Qué pasó?"><textarea className="pl-input ap-textarea" value={otro} onChange={ev => setOtro(ev.target.value)} /></Campo></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Clock} zIndex={1100} titulo={`¿Guardar ${n} marcaciones?`}
          descripcion={`${p.name}, ${fmtDia(fecha).split(' ')[0]} ${fmtFecha(fecha)}: ${puestos.map(x => `${x.ent} a ${x.sal}`).join(' y ')}. Quedan como marcaciones manuales, con tu nombre y el motivo, y se vuelve a calcular su día.`}
          textoConfirmar="Sí, guardar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { for (const x of puestos) for (const [k, tipo] of [['ent', 'entrada'], ['sal', 'salida']]) ap.registrarMarcacion({ colabId: p.id, ts: tsCompletar(x.f, k, x[k]), tipo, motivo: texto, marcadorId: null }); onCerrar() }} />
      )}
    </Modal>
  )
}

const MOTIVOS = ['Olvidó marcar', 'El biométrico falló', 'Trabajó fuera de la sucursal', 'Otro']
/* COMPLETAR: registra la marcación que falta, como «Manual». Viene con la hora de su horario, para corregirla. */
export function Completar({ f, p, onCerrar }) {
  const ap = useAsistenciaPro()
  const lado = f.ent == null ? 'ent' : 'sal', cual = lado === 'ent' ? 'entrada' : 'salida', nombre = nombreDe(f, lado)
  const prog = lado === 'ent' ? f.progEnt : f.progSal
  const [hora, setHora] = useState(horaDeTs(prog, false))
  const [motivo, setMotivo] = useState('')
  const [otro, setOtro] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const texto = motivo === 'Otro' ? otro.trim() : motivo
  const e = errorCompletar(f, lado, hora, ap.parametros.generales.minEntreMarcaciones ?? 3)
  const [antes, despues] = (lado === 'ent' ? f.ventEnt : f.ventSal) || [180, 180]
  const error = e === 'fuera' ? `Su horario solo reconoce su ${nombre} entre las ${horaDeTs(prog - antes * 60, false)} y las ${horaDeTs(prog + despues * 60, false)}.` : e
  return (
    <Modal titulo={`Completar su ${nombre}`} Icono={PencilLine} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!!error || !texto} onClick={() => setConfirmar(true)}>Completar</button></>}>
      <PersonaCelda persona={p} sub={`${fmtDia(f.fecha).split(' ')[0]} ${fmtFecha(f.fecha)} · su horario: ${horaDeTs(f.progEnt, false)}–${horaDeTs(f.progSal, false)}`} />
      <p style={{ fontSize: 13, margin: '14px 0' }}>{lado === 'ent' ? `Salió a las ${horaDeTs(f.sal, false)} y no marcó su ${nombre}.` : `${nombreDe(f, 'ent').startsWith('vuelta') ? 'Volvió del descanso' : 'Entró'} a las ${horaDeTs(f.ent, false)} y no marcó su ${nombre}.`} Pon la hora que te confirmaron.</p>
      <div className="ap-form">
        <Campo label={`Hora de ${nombre}`}><Hora valor={hora} onCambio={setHora} aria={`hora de ${cual}`} /></Campo>
        <Campo label="Motivo"><Desplegable valor={motivo} onCambio={setMotivo} placeholder="Elige el motivo" ariaLabel="Motivo" opciones={MOTIVOS.map(m => ({ valor: m, etiqueta: m }))} /></Campo>
      </div>
      {motivo === 'Otro' && <div className="ap-form" style={{ marginTop: 12 }}><Campo label="¿Qué pasó?"><textarea className="pl-input ap-textarea" value={otro} onChange={ev => setOtro(ev.target.value)} /></Campo></div>}
      {error && <p role="alert" style={{ color: 'var(--dc-rojo)', fontSize: 12.5, margin: '10px 0 0' }}>{error}</p>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={PencilLine} zIndex={1100} titulo={`¿Completar su ${nombre}?`}
          descripcion={`${p.name}, ${fmtDia(f.fecha).split(' ')[0]} ${fmtFecha(f.fecha)} a las ${hora}. Queda como marcación manual, con tu nombre y el motivo, y se vuelve a calcular su día.`}
          textoConfirmar="Sí, completar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.registrarMarcacion({ colabId: p.id, ts: tsCompletar(f, lado, hora), tipo: cual, motivo: texto, marcadorId: null }); onCerrar() }} />
      )}
    </Modal>
  )
}

/* ── LA TABLA completa, con el porqué al tocar una fila ── */
const conGoce = e => (e.perm || 0) + (e.baja || 0)
const justificados = e => (e.vac || 0) + (e.perm || 0) + (e.baja || 0)
/* La fila de totales: suma lo que se está viendo. Si a alguien le falta el dato (cierres viejos), «—». */
const sumar = (fn, fmt) => lista => { const v = lista.map(fn); return v.some(x => x == null) ? '—' : fmt(v.reduce((t, x) => t + x, 0)) }
const sumaDias = fn => sumar(fn, v => (v ? fmtFalta(v) : '0'))
const sumaMin = fn => sumar(fn, v => (v ? fmtHHMM(v).replace(/^\d+/, h => (h.length > 3 ? miles(+h) : h)) : '0'))
const enMin = r => atrasoEnMinutos(r.efe, perdonado(r.efe))
const sumaAtraso = k => sumar(r => enMin(r)[k], v => (v ? miles(v) : '0'))
const sinMin = t => t.replace(/ min$/, '') // el grupo ya dice «en minutos»
/* Los grupos del encabezado. Con una sola columna prendida se usa el nombre corto, para que no la ensanche. */
const GRUPOS = { dias: ['Días que se descuentan', 'Días'], atraso: ['Atrasos, en minutos', 'Atrasos'], just: ['No se descuentan', 'No se descuentan'], horas: ['Horas, en horas:minutos', 'Horas'], aj: ['Ajustes', 'Ajustes'] }
const enGrupos = cols => cols.reduce((l, c) => { const u = l.at(-1); if (u?.g === c.g) u.n++; else l.push({ g: c.g, n: 1 }); return l }, [])
/* Un título de columna: el nombre arriba y, si hace falta, su detalle debajo (lo que va entre paréntesis). Todos los nombres quedan
   en la misma línea; «sin goce» va en rojo y lo que es a favor del colaborador, en verde. */
const DETALLE = { 'sin goce': 'pc-rojo', 'con goce': 'pc-verde', 'a favor': 'pc-verde' }
function Titulo({ t }) {
  const [, nombre, mas] = t.match(/^([^(]*?)\s*(?:\((.*)\))?$/)
  return <>{nombre}{mas && <small className={DETALLE[mas] || ''}>{mas}</small>}</>
}
/* `suma` es su total, `g` su grupo, `h` el título dentro del grupo y `t` el del menú «Columnas». */
/* `c`: rojo («quita») solo en los dos resultados, lo que de verdad se descuenta; verde («queda») en lo que no se descuenta. */
const COLS = [
  { id: 'falta', g: 'dias', suma: sumaDias(r => r.efe.falta - (r.efe.lsg || 0)), t: 'Falta sin licencia', h: 'Falta (sin licencia)', tip: 'No vino y no tenía permiso, o vino y le falta una marcación. En días', v: r => dias(r.efe.falta - (r.efe.lsg || 0)) },
  { id: 'lsg', g: 'dias', suma: sumaDias(r => r.efe.lsg), t: 'Falta con licencia (sin goce)', h: 'Falta con licencia (sin goce)', tip: 'Tenía permiso, pero sin goce de haber: esos días no se pagan', v: r => dias(r.efe.lsg) },
  { id: 'dominical', g: 'dias', suma: sumaDias(r => r.efe.dominical), t: 'Dominical', tip: 'El pago del domingo que se pierde por faltar: como máximo uno por semana. Puede venir de una falta de fin del mes anterior', v: r => dias(r.efe.dominical) },
  { id: 'total', c: 'quita', g: 'dias', suma: sumaDias(r => r.efe.descuentoDias), t: 'Total de días', h: 'Total', tip: 'Faltas por su valor de Parámetros, más licencias, dominical y los días por atrasos', v: r => (r.efe.descuentoDias > 0 ? <strong>{fmtFalta(r.efe.descuentoDias)}</strong> : dias(r.efe.descuentoDias)) },
  { id: 'tarde', g: 'atraso', suma: sumaAtraso('tarde'), t: 'Llegó tarde', h: 'Llegó (tarde)', tip: 'Todo lo que llegó después de su hora, antes de aplicar la tolerancia', v: r => minutos(enMin(r).tarde) },
  { id: 'salio', g: 'atraso', suma: sumaAtraso('salio'), t: 'Salió antes', h: 'Salió (antes)', tip: 'Todo lo que se fue antes de su hora, antes de aplicar la tolerancia', v: r => minutos(enMin(r).salio) },
  { id: 'toler', c: 'queda', g: 'atraso', suma: sumaAtraso('toler'), t: 'Tolerancia a favor', h: 'Tolerancia (a favor)', tip: 'Minutos que se le perdonan y no se descuentan: la tolerancia de su horario, cada día, más la del mes', v: r => minutos(enMin(r).toler) },
  { id: 'dto', c: 'quita', g: 'atraso', suma: l => sinMin(atrasoDeTodos(l)), t: 'Atraso a descontar', h: 'Descontar', tip: 'Lo que queda después de la tolerancia, según Parámetros › Atrasos', v: r => { const t = textoDescuentoAtrasos(r.efe.dtoAtraso); return t ? <strong>{sinMin(t)}</strong> : r.efe.dtoAtraso ? <Cero /> : <Cero v="—" /> } },
  { id: 'cong', c: 'queda', g: 'just', suma: sumaDias(r => (r.efe.vac == null ? null : conGoce(r.efe))), t: 'Falta con licencia (con goce)', h: 'Falta con licencia (con goce)', tip: 'Permiso con goce de haber o baja médica: esos días se pagan', v: ({ efe: e }) => (e.vac == null ? <Cero v="—" /> : conGoce(e) ? <>{fmtFalta(conGoce(e))}<small className="pc-sub">{[e.perm && 'Permiso', e.baja && 'Baja médica'].filter(Boolean).join(', ')}</small></> : <Cero />) },
  { id: 'vac', c: 'queda', g: 'just', suma: sumaDias(r => r.efe.vac), t: 'Vacación', tip: 'Días de vacación: se pagan', v: r => dias(r.efe.vac) },
  { id: 'antes', g: 'horas', suma: sumaMin(r => r.efe.antesMin), t: 'Llegó antes', h: 'Llegó (antes)', opcional: true, v: r => horas(r.efe.antesMin) },
  { id: 'despues', g: 'horas', suma: sumaMin(r => r.efe.despuesMin), t: 'Se quedó después', h: 'Se quedó (después)', opcional: true, v: r => horas(r.efe.despuesMin) },
  { id: 'sin', g: 'horas', suma: sumaMin(sinAprobar), t: 'Extra sin aprobar', h: 'Extra (sin aprobar)', opcional: true, v: r => horas(sinAprobar(r)) },
  { id: 'he', g: 'horas', suma: sumaMin(r => r.heApr), t: 'Extra aprobadas', h: 'Extra (aprobadas)', opcional: true, v: r => horas(r.heApr) },
  { id: 'rn', g: 'horas', suma: sumaMin(r => r.efe.rnMin), t: 'Recargo nocturno', h: 'Recargo (nocturno)', opcional: true, v: r => horas(r.efe.rnMin) },
  { id: 'tp', g: 'horas', suma: sumaMin(r => r.efe.tpMin), t: 'Programadas', opcional: true, v: r => horas(r.efe.tpMin) },
  { id: 'tef', g: 'horas', suma: sumaMin(r => r.efe.tefMin), t: 'Trabajadas', opcional: true, v: r => horas(r.efe.tefMin) },
  { id: 'aj', g: 'aj', suma: l => l.reduce((t, r) => t + (r.editadas || 0), 0), t: 'Ajustes de RR.HH.', h: 'De RR.HH.', opcional: true, v: r => r.editadas || <Cero /> },
]

function Columnas({ on, onCambio }) {
  const caja = useRef(null)
  const [abierto, setAbierto] = useState(false)
  useEffect(() => {
    if (!abierto) return
    const fuera = e => { if (!caja.current?.contains(e.target)) setAbierto(false) }
    const tecla = e => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', fuera); document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])
  return (
    <div className="pc-columnas" ref={caja}>
      <button type="button" className="dc-btn" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}><Columns3 size={14} /> Columnas</button>
      {abierto && <div className="pc-menu" role="group" aria-label="Columnas de la tabla">{COLS.map(c => <label key={c.id}><input type="checkbox" checked={on.includes(c.id)} onChange={e => onCambio(e.target.checked ? [...on, c.id] : on.filter(x => x !== c.id))} />{c.t}</label>)}</div>}
    </div>
  )
}

export function TablaDescuentos({ periodo, resultados, onAbrir, onExportar, titulo, filtros }) {
  const [busca, setBusca] = useState('')
  const [ver, setVer] = useState('todos')
  const [detalle, setDetalle] = useState(null) // el id del colaborador
  const [completar, setCompletar] = useState(null)
  const [guardadas, setOn] = useLocalStorage('ap_cierre_columnas', COLS.filter(c => !c.opcional).map(c => c.id))
  // «Justificadas» se separó en dos columnas: quien la tenía prendida ve las dos.
  const on = guardadas.flatMap(x => (x === 'just' ? ['cong', 'vac'] : x))
  const cols = COLS.filter(c => on.includes(c.id))
  /* Una línea fina donde cambia el grupo. */
  const borde = i => (i === 0 || cols[i - 1].g !== cols[i].g ? ' borde' : '')
  const FILTROS = { todos: () => true, revisar: r => r.efe.porRevisar > 0, descuento: r => r.efe.descuentoDias > 0 || !!textoDescuentoAtrasos(r.efe.dtoAtraso), just: r => justificados(r.efe) > 0, he: r => r.heApr > 0 || sinAprobar(r) > 0, ajustes: r => r.editadas > 0 }
  const n = k => resultados.filter(FILTROS[k]).length
  const conRevisar = !!onExportar && n('revisar') > 0 // cerrado, ya no hay qué revisar
  const regional = resultados[0]?.persona.regionalNombre
  const lista = resultados.filter(FILTROS[ver]).filter(r => buscar(r.persona, busca))
  return (
    <section className="at-q-card ap-lista">
      {titulo}
      <div className="ap-barra pc-barra"><Buscador valor={busca} onCambio={setBusca} />{filtros}
        <Filtro valor={ver} onCambio={setVer} ph="Mostrar" ancho={140} opciones={[['todos', 'Todos', resultados.length], ...(conRevisar || ver === 'revisar' ? [['revisar', 'Por revisar', n('revisar')]] : []), ['descuento', 'Con descuentos', n('descuento')], ['just', 'Con goce o vacación', n('just')], ['he', 'Con horas de más', n('he')], ['ajustes', 'Con ajustes de RR.HH.', n('ajustes')]].map(([valor, t, c]) => ({ valor, etiqueta: `${t} (${c})` }))} />
        <div className="ap-barra-der"><Columnas on={on} onCambio={setOn} />{onExportar && <button type="button" className="dc-btn" onClick={onExportar}><Download size={14} /> Exportar</button>}</div></div>
      <TablaPaginada lista={lista} clave={`${periodo.id}|${ver}|${busca}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Calculator} titulo="Nadie con ese filtro" />}>
        {visibles => (
          <table className="as-table ap-tabla ap-reporte pc-tabla pc-dto">
            <thead>
              <tr className="ap-grupos"><th>{periodo.nombre}{regional && ` · ${regional}`}</th>{enGrupos(cols).map(({ g, n }, i) => <th key={g + i} colSpan={n} className="grupo">{GRUPOS[g][n > 2 ? 0 : 1]}</th>)}<th className="pc-accion" aria-label="Acciones" /></tr>
              <tr><th>Colaborador</th>{cols.map((c, i) => <th key={c.id} title={c.tip} className={`num${borde(i)}`}><Titulo t={c.h || c.t} /></th>)}<th className="pc-accion">Acciones</th></tr>
            </thead>
            <tbody>
              <tr className="pc-total"><td>{s(lista.length, 'colaborador', 'colaboradores')}</td>{cols.map((c, i) => <td key={c.id} className={`num${borde(i)}${c.c ? ` ${c.c}` : ''}`}>{c.suma(lista)}</td>)}<td className="pc-accion" /></tr>
              {visibles.map(r => {
                const ver = () => (r.filas ? setDetalle(r.persona.id) : onAbrir(r))
                return (
                  <tr key={r.persona.id} className="ap-clic" onClick={ver}>
                    <td><PersonaCelda persona={r.persona} sub={conRevisar && r.efe.porRevisar ? <>{r.persona.codigo} · <span className="pc-falta">{r.efe.porRevisar === 1 ? 'Falta 1 marca' : `Faltan ${r.efe.porRevisar} marcas`}</span></> : r.persona.codigo} size={30} /></td>
                    {cols.map((c, i) => <td key={c.id} className={`num${borde(i)}${c.c ? ` ${c.c}` : ''}`}>{c.v(r, periodo)}</td>)}
                    <td className="pc-accion" onClick={e => e.stopPropagation()}><MenuAcciones etiqueta={`Acciones de ${r.persona.name}`} items={[
                      ...(r.filas ? [{ label: 'Ver por qué se descuenta', Icono: CalendarDays, onClick: ver }] : []),
                      { label: onExportar ? 'Revisar y ajustar' : 'Ver su asistencia', Icono: onExportar ? PencilLine : Eye, onClick: () => onAbrir(r) },
                    ]} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </TablaPaginada>
      {detalle && lista.some(r => r.persona.id === detalle) && <Detalle lista={lista} id={detalle} onIr={setDetalle} periodo={periodo} onCerrar={() => setDetalle(null)} onAbrir={onAbrir} onCompletar={onExportar && ((f, p) => setCompletar({ f, p }))} />}
      {completar && <Completar {...completar} onCerrar={() => setCompletar(null)} />}
    </section>
  )
}

/* EL DETALLE DE UN COLABORADOR, en ventana: a la izquierda, su mes con lo que pasó cada día; a la derecha, cada descuento con
   su causa. Si falta una marcación, el aviso va primero y dice qué se gana al ponerla. Tocar un día resalta sus filas.
   Las flechas pasan al siguiente de la lista sin cerrarla. */
function Detalle({ lista, id, onIr, periodo, onCerrar, onAbrir, onCompletar }) {
  const i = lista.findIndex(x => x.persona.id === id), r = lista[i]
  const ir = n => onIr(lista[n].persona.id)
  return (
    <Modal titulo={`Detalle de ${r.persona.name}`} onCerrar={onCerrar} ancho={1020}
      cabecera={<div className="pc-det-cab">
        <PersonaCelda persona={r.persona} sub={`${r.persona.codigo} · Planilla de ${periodo.nombre.toLowerCase()}`} size={36} />
        <div><span>{i + 1} de {lista.length}</span>
          <button type="button" className="pl-modal-close" disabled={i <= 0} onClick={() => ir(i - 1)} aria-label="Colaborador anterior"><ChevronLeft size={16} /></button>
          <button type="button" className="pl-modal-close" disabled={i >= lista.length - 1} onClick={() => ir(i + 1)} aria-label="Colaborador siguiente"><ChevronRight size={16} /></button></div>
      </div>}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button><button type="button" className="pl-btn-save" onClick={() => onAbrir(r)}>{onCompletar ? 'Revisar y ajustar' : 'Ver su asistencia'}</button></>}>
      <SuMes key={id} r={r} periodo={periodo} onCompletar={onCompletar && (f => onCompletar(f, r.persona))} />
    </Modal>
  )
}

const hm = ts => horaDeTs(ts, false)
/* «salida», o «salida al descanso» y «vuelta del descanso» si ese día marca cuatro veces. */
const nombreDe = (f, lado) => nombreMarca(f.n, lado, f.tramosDia).toLowerCase()
const cualFalta = f => nombreDe(f, f.ent == null ? 'ent' : 'sal')
const diaCorto = iso => `${fmtDia(iso).split(' ')[0]} ${iso.slice(8)}` // «Vie. 13»
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
/* «Asistencia de noviembre 2026», o las fechas si el período cruza dos meses. */
const tituloFechas = p => (p.inicio.slice(0, 7) === p.fin.slice(0, 7) ? `Asistencia de ${MESES[+p.inicio.slice(5, 7) - 1].toLowerCase()} ${p.inicio.slice(0, 4)}` : `Asistencia del ${fmtFecha(p.inicio)} al ${fmtFecha(p.fin)}`)
const DIAS_SEM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

/* Lo que pasó en el mes, en dos listas: lo que descuenta días y lo que suma atraso. */
function queSeDescuenta(r, periodo) {
  const e = r.efe, filas = r.filas.filter(f => !f.sinJornada), porFecha = filas.reduce((m, f) => m.set(f.fecha, [...(m.get(f.fecha) || []), f]), new Map())
  const dias = [], texto = f => (f.justificada ? (/sin goce/i.test(f.justificada.texto) ? f.justificada.texto : `${f.justificada.texto}, sin goce de haber`) : f.ent == null && f.sal == null ? 'No marcó' : f.ent == null || f.sal == null ? `No marcó su ${cualFalta(f)}` : 'Ajuste de RR.HH.')
  for (const [fecha, fs] of porFecha) {
    const con = fs.filter(f => f.efe.falta > 0)
    if (!con.length) continue
    const junto = con.length === fs.length && con.every(f => texto(f) === texto(con[0])) && (con[0].justificada || texto(con[0]) === 'No marcó')
    for (const g of junto ? [con] : con.map(f => [f])) {
      const f = g[0], t = texto(f), tramo = fs.length > 1 && !junto ? (nombresTramos(fs.map(x => (((x.progEnt % 86400) + 86400) % 86400) / 60))[fs.indexOf(f)]?.de || '') : ''
      dias.push({ k: `${fecha}|${f.n}`, dia: fecha, t: t === 'No marcó' ? (junto ? 'No marcó en todo el día' : `No marcó, jornada ${tramo}`) : t, v: `${fmtFalta(g.reduce((a, x) => a + x.efe.falta, 0))} ${f.justificada ? 'licencia' : 'falta'}` })
    }
  }
  for (const x of e.dominicalSemanas || []) {
    const dom = sumarDias(x.lunes, 6), enSemana = new Set(filas.filter(f => f.fecha >= x.lunes && f.fecha <= dom && f.efe.falta > 0).map(f => f.fecha)).size
    dias.push({ k: x.lunes, dia: dom, v: `${fmtFalta(x.valor)} dominical`, t: enSemana ? `Pierde el domingo por ${enSemana > 1 ? 'esas faltas' : 'esa falta'}` : x.lunes < periodo.inicio ? 'Por una falta de fines del mes anterior' : 'Por los atrasos de esa semana' })
  }
  dias.sort((a, b) => a.dia.localeCompare(b.dia))
  if (e.dtoAtraso?.dias > 0) dias.push({ k: 'atrasos', dia: null, t: 'Por los atrasos del mes', v: `${nDias(e.dtoAtraso.dias)}` })
  const m = enMin(r), con = k => filas.filter(f => !f.justificada && f[k] > 0), tarde = con('tardeSeg'), antes = con('antesSalSeg')
  const mt = repartirMinutos(tarde.map(f => f.tardeSeg), m.tarde || 0), ms = repartirMinutos(antes.map(f => f.antesSalSeg), m.salio || 0)
  /* La hora se redondea al mismo minuto que se cuenta; la exacta sale al pasar el mouse. */
  const atrasos = [...tarde.map((f, i) => ({ k: `${f.fecha}|${f.n}|t`, dia: f.fecha, ts: f.ent, min: mt[i], tip: `Marcó a las ${horaDeTs(f.ent)}`, t: `${nombreDe(f, 'ent').startsWith('vuelta') ? 'Volvió del descanso' : 'Llegó'} ${mt[i] ? hm(f.progEnt + mt[i] * 60) : horaDeTs(f.ent)}, ${nombreDe(f, 'ent').startsWith('vuelta') ? 'volvía' : 'entraba'} ${hm(f.progEnt)}` })),
    ...antes.map((f, i) => ({ k: `${f.fecha}|${f.n}|s`, dia: f.fecha, ts: f.sal, min: ms[i], tip: `Marcó a las ${horaDeTs(f.sal)}`, t: `${nombreDe(f, 'sal').includes('descanso') ? 'Salió al descanso' : 'Salió'} ${ms[i] ? hm(f.progSal - ms[i] * 60) : horaDeTs(f.sal)}, salía ${hm(f.progSal)}` }))]
    .sort((a, b) => a.ts - b.ts)
  return { dias, atrasos, m, porFecha }
}

function SuMes({ r, periodo, onCompletar }) {
  const ap = useAsistenciaPro()
  const [dia, setDia] = useState(null)
  const [corregir, setCorregir] = useState(null) // 'vino' · 'licencia'
  const caja = useRef(null)
  const e = r.efe, { dias: lista, atrasos, m, porFecha } = useMemo(() => queSeDescuenta(r, periodo), [r, periodo])
  const deFecha = useMemo(() => new Map(r.filas.map(f => [f.fecha, f])), [r])
  const faltan = onCompletar ? r.filas.filter(porRevisar) : []
  /* El día tocado, si figura como falta sin ninguna marca. Con una solicitud en trámite, eso se resuelve en Por aprobar. */
  const vacias = onCompletar && dia ? (porFecha.get(dia) || []).filter(sinMarcas) : []
  const enTramite = vacias.length > 0 ? ap.seCruza(r.persona.id, dia, dia) : null
  const hayFaltas = !!onCompletar && r.filas.some(sinMarcas)
  const conFila = new Set([...lista, ...atrasos].map(x => x.dia))
  const tocar = iso => {
    setDia(dia === iso ? null : iso)
    if (dia !== iso) requestAnimationFrame(() => caja.current?.querySelector('.pc-fila.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }
  const celda = iso => {
    const f = deFecha.get(iso), fs = porFecha.get(iso) || []
    if (!f || f.futuro) return ['nada', '']
    const rev = fs.find(porRevisar)
    if (rev) return ['falta', `Sin ${cualFalta(rev).split(' ')[0]}`]
    const j = fs.find(x => x.justificada)?.justificada
    if (fs.some(x => x.efe.falta > 0)) return ['falta', j ? 'Sin goce' : 'Falta']
    if (e.dominicalSemanas?.some(x => sumarDias(x.lunes, 6) === iso)) return ['falta', 'Dominical']
    if (j) return ['just', j.tipo === 'vacacion' ? 'Vacación' : ['m-baja', 'm-maternidad'].includes(j.motivoId) ? 'Baja' : 'Permiso']
    if (f.feriado && f.ent == null) return ['feriado', 'Feriado']
    if (f.sinJornada) return ['libre', '']
    const min = atrasos.filter(x => x.dia === iso)
    return min.length ? ['tarde', `${min.reduce((t, x) => t + x.min, 0) || '<1'} min`] : ['', '']
  }
  const Fila = x => <div key={x.k} className={`pc-fila${dia && x.dia === dia ? ' on' : ''}`} title={x.tip} onClick={x.dia ? () => setDia(x.dia) : undefined}><b>{x.dia ? diaCorto(x.dia) : ''}</b><span>{x.t}</span><strong>{x.v || (x.min ? `${x.min} min` : 'menos de 1 min')}</strong></div>
  const tolMes = +ap.parametros.atrasos.tolerancia || 0, coef = +ap.parametros.atrasos.coeficiente || 1
  const ajuste = Math.round(((e.atraso + e.abandono) - (r.cal.atraso + r.cal.abandono)) / 60)
  const cuenta = [m.tarde > 0 && `${m.tarde} tarde`, m.salio > 0 && `${m.salio} salió antes`].filter(Boolean).join(' + ') + (m.toler > 0 ? `, menos ${m.toler} que se ${m.toler === 1 ? 'le perdona' : 'le perdonan'} por tolerancia` : '') + (ajuste ? ` ${ajuste > 0 ? '+' : '−'} ${Math.abs(ajuste)} de ajuste de RR.HH.` : '') + (coef !== 1 ? `, por ${String(coef).replace('.', ',')}` : '')
  const gana = e.quitaRevisar > 0 ? (faltan.length === 1 ? `Si la pones, ya no se ${e.quitaRevisar <= 1 ? 'descuenta' : 'descuentan'} ${nDias(e.quitaRevisar)}.` : `Si las pones, ya no se ${e.quitaRevisar <= 1 ? 'descuenta' : 'descuentan'} ${nDias(e.quitaRevisar)}.`) : 'Si no se corrige, queda como falta.'
  return (
    <div className="pc-mes" ref={caja}>
      <div>
        <h3>{tituloFechas(periodo)}</h3>
        <p className="pc-nota-mes">{fmtFecha(periodo.inicio).slice(0, 5)} al {fmtFecha(periodo.fin).slice(0, 5)}: lo que se descuenta en la planilla de {periodo.nombre.toLowerCase()}.</p>
        <div className="pc-cal">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => <b key={d}>{d}</b>)}
          {fechasEntre(periodo.inicio, periodo.fin).map((iso, i) => {
            const [c, t] = celda(iso), st = i ? undefined : { gridColumnStart: diaSemana(iso) }, cont = <>{+iso.slice(8)}{t && <small>{t}</small>}</>
            return conFila.has(iso) ? <button key={iso} type="button" className={c} style={st} aria-pressed={dia === iso} onClick={() => tocar(iso)}>{cont}</button> : <span key={iso} className={c} style={st}>{cont}</span>
          })}
        </div>
        {hayFaltas && <p className="pc-nota-mes" style={{ marginTop: 12 }}>¿Una falta no corresponde? Toca ese día para corregirla.</p>}
      </div>
      <div>
        {vacias.length > 0 && (
          <div className="pc-aviso varias pc-paso" role="status">
            <p><b>¿Qué pasó el {DIAS_SEM[diaSemana(dia) - 1]} {+dia.slice(8)}?</b>{enTramite ? `Ya tiene ${enTramite.tipo === 'vacacion' ? 'una vacación' : 'un permiso'} por aprobar para ese día. Se resuelve en Por aprobar.` : 'No tiene ninguna marca. Si de verdad faltó, déjalo así.'}</p>
            {!enTramite && <div><button type="button" className="dc-btn dc-btn-sm" onClick={() => setCorregir('vino')}><Clock size={14} /> Sí vino</button><button type="button" className="dc-btn dc-btn-sm" onClick={() => setCorregir('licencia')}><FileText size={14} /> Tenía licencia</button></div>}
          </div>
        )}
        {faltan.length > 0 && (
          <div className={`pc-aviso${faltan.length > 1 ? ' varias' : ''}`} role="status">
            <p><b>{faltan.length === 1 ? `Falta su ${cualFalta(faltan[0])} del ${DIAS_SEM[diaSemana(faltan[0].fecha) - 1]} ${+faltan[0].fecha.slice(8)}` : `Faltan ${faltan.length} marcaciones`}</b>{gana}</p>
            <div>{faltan.map(f => <button key={`${f.fecha}|${f.n}`} type="button" className="dc-btn dc-btn-sm" onClick={() => onCompletar(f)}><Clock size={14} /> {faltan.length === 1 ? 'Poner la hora' : `${nombreMarca(f.n, f.ent == null ? 'ent' : 'sal', f.tramosDia)}, ${diaCorto(f.fecha).toLowerCase()}`}</button>)}</div>
          </div>
        )}
        <div className="pc-tit"><h3>Días a descontar</h3><b className={e.descuentoDias > 0 ? 'pc-rojo' : ''}>{e.descuentoDias > 0 ? nDias(e.descuentoDias) : 'Ninguno'}</b></div>
        {lista.length ? lista.map(Fila) : <p className="pc-cuenta">No tiene faltas ni licencias sin goce.</p>}
        <div className="pc-tit"><h3>Atraso a descontar</h3><b className={textoDescuentoAtrasos(e.dtoAtraso) ? 'pc-rojo' : ''}>{textoDescuentoAtrasos(e.dtoAtraso) || 'Nada'}</b></div>
        {atrasos.length ? atrasos.map(Fila) : <p className="pc-cuenta">Llegó y salió siempre a su hora.</p>}
        {(atrasos.length > 0 || ajuste !== 0) && <p className="pc-cuenta">{cuenta}{tolMes > 0 && !e.dtoAtraso?.perdonado && e.atraso > tolMes * 60 && <><br />Tolerancia del mes: {tolMes} min. Se pasó y no se aplica.</>}</p>}
      </div>
      {corregir === 'vino' && vacias.length > 0 && <SiVino filas={vacias} p={r.persona} onCerrar={() => setCorregir(null)} />}
      {corregir === 'licencia' && vacias.length > 0 && <RegistrarPermiso colabFijo={r.persona.id} dia={dia} onCerrar={() => setCorregir(null)} />}
    </div>
  )
}

/* ── AL CERRAR: lo listo, lo que falta y lo que va a la planilla. Es la confirmación: por eso no se pregunta dos veces. ── */
export function VentanaCerrar({ titulo, pendientes, nRevisar, colabRevisar, diasRevisar, sinAprobarMin, propuestas, plazo, tot, onRevisar, onResponder, onCerrar, onConfirmar }) {
  const [entiendo, setEntiendo] = useState(false)
  const Fila = ({ tono, Ico, t, d, accion }) => <div className={`pc-rev ${tono}`}><Ico size={18} /><div><b>{t}</b><small>{d}</small></div>{accion}</div>
  const boton = (t, fn) => <button type="button" className="dc-btn dc-btn-sm" onClick={fn}>{t}</button>
  const bloqueado = pendientes.length > 0
  return (
    <Modal titulo={`Cerrar ${titulo}`} Icono={Lock} onCerrar={onCerrar} ancho={640}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={bloqueado || (nRevisar > 0 && !entiendo)} onClick={onConfirmar}>Cerrar período</button></>}>
      {bloqueado ? Fila({ tono: 'mal', Ico: Ban, t: `${s(pendientes.length, 'solicitud', 'solicitudes')} sin responder`, d: `No se puede cerrar hasta aprobar o rechazar: ${Object.entries(TIPOS).map(([k, x]) => [x.plural.toLowerCase(), pendientes.filter(y => y.tipo === k).length]).filter(x => x[1]).map(([x, n]) => `${x} ${n}`).join(' · ')}.`, accion: boton('Responder ahora', onResponder) })
        : Fila({ tono: 'bien', Ico: Check, t: 'Solicitudes respondidas', d: 'No queda ninguna de este período.' })}
      {nRevisar ? Fila({ tono: 'ojo', Ico: AlertTriangle, t: `${s(nRevisar, 'marcación', 'marcaciones')} por revisar`, d: `A ${s(colabRevisar, 'colaborador se le', 'colaboradores se les')} ${diasRevisar <= 1 ? 'descontaría' : 'descontarían'} ${nDias(diasRevisar)} de falta, más el dominical, por no marcar su entrada o su salida.`, accion: boton('Revisar', onRevisar) })
        : Fila({ tono: 'bien', Ico: Check, t: 'Marcaciones revisadas', d: 'No queda ninguna por revisar.' })}
      <div className="pc-totales">{tot.map(([t, v]) => <p key={t}><span>{t}</span><b>{v}</b></p>)}</div>
      {(sinAprobarMin > 0 || plazo) && <p className="pc-nota">{sinAprobarMin > 0 && `Hay ${fmtHHMM(sinAprobarMin)} h de más que nadie aprobó: no se pagan.${propuestas ? ` ${s(propuestas, 'propuesta', 'propuestas')} sin respuesta del colaborador.` : ''} `}{plazo && `El plazo para revisar termina el ${fmtFecha(plazo)}; puedes cerrar antes.`}</p>}
      <p className="pc-nota">Al cerrar, estos datos quedan fijos y van a la planilla: no se registran ni anulan marcaciones ni se reprograma en esas fechas. Se puede reabrir.</p>
      {nRevisar > 0 && !bloqueado && <label className="pc-entiendo"><input type="checkbox" checked={entiendo} onChange={e => setEntiendo(e.target.checked)} /> Entiendo que {nRevisar === 1 ? 'esa marcación queda' : `esas ${nRevisar} marcaciones quedan`} como falta</label>}
    </Modal>
  )
}

/* ── PERÍODO CERRADO: lo que va a la planilla ── */
const PLANILLA = [
  ['Días que se descuentan', [['Falta (sin licencia)', r => dias(r.efe.falta - (r.efe.lsg || 0))], ['Falta con licencia (sin goce)', r => dias(r.efe.lsg)], ['Dominical', r => dias(r.efe.dominical)]]],
  ['Atrasos', [['Descontar', r => { const t = textoDescuentoAtrasos(r.efe.dtoAtraso); return t || (r.efe.dtoAtraso ? <Cero /> : <Cero v="—" />) }]]],
  ['Horas extra aprobadas', [['Normales', r => horas(r.efe.tipos?.normal)], ['Noche', r => horas(r.efe.tipos?.noche)], ['Domingo', r => horas(r.efe.tipos?.dom)], ['Feriado', r => horas(r.efe.tipos?.fer)]]],
  ['Horas de su horario', [['Recargo (nocturno)', r => horas(r.efe.rnMin)], ['Domingo', r => horas(r.efe.domTurnoMin)], ['Feriado', r => horas(r.efe.ferTurnoMin)]]],
]
export function TablaPlanilla({ periodo, resultados, onAbrir, titulo, filtros }) {
  const [busca, setBusca] = useState('')
  const lista = resultados.filter(r => buscar(r.persona, busca))
  return (
    <section className="at-q-card ap-lista">
      {titulo}
      <div className="ap-barra"><Buscador valor={busca} onCambio={setBusca} />{filtros}</div>
      <TablaPaginada lista={lista} clave={`${periodo.id}|${busca}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Calculator} titulo="Nadie con ese nombre" />}>
        {visibles => (
          <table className="as-table ap-tabla ap-reporte pc-tabla">
            <thead>
              <tr className="ap-grupos"><th>{periodo.nombre}{lista[0]?.persona.regionalNombre && ` · ${lista[0].persona.regionalNombre}`}</th>{PLANILLA.map(([g, l]) => <th key={g} colSpan={l.length} className="grupo">{g}</th>)}</tr>
              <tr><th>Colaborador</th>{PLANILLA.flatMap(([g, l]) => l.map(([t], i) => <th key={g + t} className={`sub num${i ? '' : ' borde'}`}><Titulo t={t} /></th>))}</tr>
            </thead>
            <tbody>{visibles.map(r => <tr key={r.persona.id} className="ap-clic" onClick={() => onAbrir(r)}><td><PersonaCelda persona={r.persona} sub={r.persona.codigo} size={30} /></td>{PLANILLA.flatMap(([g, l], n) => l.map(([t, v], i) => <td key={g + t} className={`num${i ? '' : ' borde'}${n < 2 ? ' quita' : ''}`}>{v(r)}</td>))}</tr>)}</tbody>
          </table>
        )}
      </TablaPaginada>
    </section>
  )
}

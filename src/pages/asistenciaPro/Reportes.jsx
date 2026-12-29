import { useMemo, useState } from 'react'
import Ranking from './Ranking'
import ReporteClientes from './ReporteClientes'
import BotonExportar from './BotonExportar'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { FileBarChart, Fingerprint } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtMMSS, fmtHHMM, fmtFalta, horaDeTs, sumarDias, textoDescuentoAtrasos } from '../../data/asistenciaPro/motor'
import { fmtFecha, fmtDia, hoyPro, etiquetaTramo, coincide } from '../../data/asistenciaPro/util'
import { porDia, nombreMarca } from '../../data/asistenciaPro/reporteDias'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { Cabecera, Carpeta, Buscador, Filtro, PersonaCelda, Vacio, Etiqueta, EstadoProceso, TablaPaginada } from './comunes'

/* ── ASISTENCIA PRO › REPORTES ─────────────────────────────────────────────────────────────────
   Primero el Ranking (Ranking.jsx): se elige una pregunta y sale quiénes son. Después, los reportes de SALAR
   que más se usan, cada uno en su pestaña. Como en Documentación › Reportes, todo
   se ve en pantalla antes de bajarse y el archivo lleva los mismos filtros.
   Los de seguimiento (control, faltantes, atrasos, ausencias, horas extra) calculan sobre un rango
   de fechas con lo que dice el motor (CAL); «Resultados por período» lee lo que va a planilla (EFE),
   con los ajustes de RR.HH. y el estado de cada regional. */

const PESTANAS = [
  ['ranking', 'Ranking'],
  ['control', 'Control'],
  ['faltantes', 'Marcaciones faltantes'],
  ['atrasos', 'Atrasos'],
  ['ausencias', 'Ausencias'],
  ['he', 'Horas extra'],
  ['clientes', 'Por cliente'],
  ['resultados', 'Resultados'],
]
const hhmm = ts => (ts == null ? '—' : horaDeTs(ts, false))

export default function Reportes() {
  const [params, setParams] = useSearchParams()
  const ap = useAsistenciaPro()
  /* «Por cliente» solo si la empresa reparte horas (o si ya repartió alguna). */
  const pestanas = PESTANAS.filter(([k]) => k !== 'clientes' || ap.parametros.clientes.activo || ap.solicitudes.some(s => s.asume))
  const ver = pestanas.some(([k]) => k === params.get('ver')) ? params.get('ver') : 'ranking'
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Reportes" sub="Todo se ve en pantalla antes de exportarse; el archivo sale con los mismos filtros." />
        <Carpeta valor={ver} onCambio={k => setParams(k === 'ranking' ? {} : { ver: k })} items={pestanas} aria="Reportes">
          {ver === 'ranking' ? <Ranking key="k" /> : ver === 'clientes' ? <PorCliente key="c" /> : ver === 'resultados' ? <Resultados key="r" /> : <Seguimiento key={ver} ver={ver} />}
        </Carpeta>
      </div>
    </div>
  )
}

/* El rango de los reportes de seguimiento: atajos y, al lado, las dos fechas. */
function useRango(enPeriodo = false) {
  const ap = useAsistenciaPro()
  const ayer = sumarDias(hoyPro(), -1)
  /* Por cliente se abre en el último período terminado: es lo que se cobra. */
  const ultimo = enPeriodo && [...ap.periodos].filter(p => p.fin <= ayer).sort((a, b) => b.inicio.localeCompare(a.inicio))[0]
  const [rango, setRango] = useState(ultimo ? { atajo: ultimo.id, desde: ultimo.inicio, hasta: ultimo.fin } : { atajo: '7', desde: sumarDias(ayer, -6), hasta: ayer })
  const opciones = [
    { valor: '7', etiqueta: 'Últimos 7 días' },
    { valor: '30', etiqueta: 'Últimos 30 días' },
    ...[...ap.periodos].sort((a, b) => b.inicio.localeCompare(a.inicio)).filter(p => p.inicio <= ayer).map(p => ({ valor: p.id, etiqueta: `Período ${p.nombre}` })),
    { valor: 'otro', etiqueta: 'Otras fechas' },
  ]
  const elegir = v => {
    if (v === '7' || v === '30') return setRango({ atajo: v, desde: sumarDias(ayer, -(+v - 1)), hasta: ayer })
    const p = ap.periodos.find(x => x.id === v)
    if (p) return setRango({ atajo: v, desde: p.inicio, hasta: p.fin < ayer ? p.fin : ayer })
    setRango(r => ({ ...r, atajo: 'otro' }))
  }
  return { ...rango, opciones, elegir, setDesde: d => setRango(r => ({ ...r, atajo: 'otro', desde: d })), setHasta: h => setRango(r => ({ ...r, atajo: 'otro', hasta: h })) }
}

const PorCliente = () => <ReporteClientes rango={useRango(true)} />

function Seguimiento({ ver }) {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const r = useRango()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [solo, setSolo] = useState('con')

  const gente = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca)), [ap.personas, regional, busca])
  /* Lo que calcula el motor para cada colaborador en el rango (CAL). */
  const calculo = useMemo(() => {
    if (!r.desde || !r.hasta || r.hasta < r.desde) return []
    const pseudo = { id: `rep:${r.desde}:${r.hasta}`, inicio: r.desde, fin: r.hasta }
    return gente.map(p => ap.resultadoDe(pseudo, p.id)).filter(Boolean)
  }, [ap, gente, r.desde, r.hasta])

  const def = REPORTES[ver]
  const filas = useMemo(() => def.filas(calculo, ap, r).filter(f => solo !== 'con' || !def.conAlgo || def.conAlgo(f)), [def, calculo, ap, r, solo])
  const cols = typeof def.cols === 'function' ? def.cols(filas) : def.cols
  /* El archivo lleva todas las filas (no solo la página) y dice con qué filtros se sacó. */
  const reporte = () => ({
    archivo: `asistencia-pro-${ver}-${r.desde}-a-${r.hasta}`, titulo: def.titulo,
    detalle: [`${fmtFecha(r.desde)} a ${fmtFecha(r.hasta)}`, regional && ap.regionalPorId.get(regional)?.nombre, busca && `«${busca}»`, solo === 'con' && def.soloCon].filter(Boolean).join(' · '),
    nota: `${def.cuenta(filas)}. ${def.nota}`, cols: cols.map(c => c.t), filas: filas.map(f => cols.map(c => (c.csv ? c.csv(f) : c.v(f)))),
  })

  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(x => ({ valor: x.id, etiqueta: x.nombre }))]} />
        <Filtro valor={r.atajo} onCambio={v => { r.elegir(v) }} ph="Fechas" ancho={175} opciones={r.opciones} />
        <div className="dc-filtro" style={{ width: 134 }}><SelectorFecha valor={r.desde} max={r.hasta} onCambio={v => { r.setDesde(v) }} ariaLabel="Desde" obligatorio /></div>
        <div className="dc-filtro" style={{ width: 134 }}><SelectorFecha valor={r.hasta} min={r.desde} max={sumarDias(hoyPro(), -1)} onCambio={v => { r.setHasta(v) }} ariaLabel="Hasta" obligatorio /></div>
        {def.conAlgo && <Filtro base="con" valor={solo} onCambio={setSolo} ph="Mostrar" ancho={170} opciones={[{ valor: 'con', etiqueta: def.soloCon }, { valor: '', etiqueta: 'Todos' }]} />}
        <div className="ap-barra-der">
          {ver === 'faltantes' && <button type="button" className="dc-btn" onClick={() => navegar('/asistencia-pro/marcaciones')}><Fingerprint size={14} /> Ir a Marcaciones</button>}
          <BotonExportar disabled={!filas.length} reporte={reporte} />
        </div>
      </div>
      <p className="ap-resultado">{def.cuenta(filas)} · del {fmtFecha(r.desde)} al {fmtFecha(r.hasta)}. {def.nota}</p>
      <Tabla cols={cols} filas={filas} filtros={[busca, regional, solo, r.desde, r.hasta].join('|')} vacio={def.vacio} clave={def.clave} />
      </section>
    </>
  )
}

function Tabla({ cols, filas, filtros, vacio, clave }) {
  return (
    <TablaPaginada lista={filas} clave={filtros} nombre="filas" nombreUno="fila" vacio={<Vacio Icono={FileBarChart} titulo={vacio} texto="Pruebe con otras fechas, otra regional o «Mostrar: Todos»." />}>
      {visibles => <table className={`as-table ap-tabla${cols.length > 9 ? ' ap-ancha' : ''}`}>
        <thead><tr>{cols.map(c => <th key={c.t} className={c.num ? 'num' : undefined}>{c.h || c.t}</th>)}</tr></thead>
        <tbody>{visibles.map(f => (
          <tr key={clave(f)}>{cols.map(c => <td key={c.t} className={c.num ? `num${c.cero?.(f) ? ' ap-cero' : ''}` : undefined}>{c.ver ? c.ver(f) : c.v(f)}</td>)}</tr>
        ))}</tbody>
      </table>}
    </TablaPaginada>
  )
}

const colab = { t: 'Colaborador', v: f => f.p.name, ver: f => <PersonaCelda persona={f.p} sub={`${f.p.codigo} · ${f.p.regionalNombre}`} size={28} />, csv: f => `${f.p.codigo} · ${f.p.name}` }
const jornadas = res => res.flatMap(x => { const fs = x.filas.filter(f => !f.sinJornada); return fs.map(f => ({ ...f, p: x.persona, tramosDia: fs.filter(y => y.fecha === f.fecha).length })) })
/* Una marca en la tabla: la hora; «No marcó» si se esperaba; «—» si ese día no tocaba (feriado, permiso u horario corrido). */
const txMarca = m => (m?.ts != null ? hhmm(m.ts) : m?.falto ? 'No marcó' : '—')
const colMarca = (t, k) => ({ t, num: true, v: f => txMarca(f[k]), ver: f => (f[k]?.falto ? <span style={{ color: 'var(--dc-ambar)', fontWeight: 600 }}>No marcó</span> : txMarca(f[k])), cero: f => f[k]?.ts == null && !f[k]?.falto })
const horarioDia = f => f.tramos.map(x => `${hhmm(x.progEnt)}–${hhmm(x.progSal)}`)
/* Lo que se anota de un día; si vale solo para la mañana o la tarde, lo dice. */
const notasDia = f => {
  const de = x => [x.justificada && `${x.justificada.texto}${x.justificada.goce === false ? ' · sin goce' : ''}`, x.feriado && `Feriado: ${x.feriado}`, x.origen === 'cambio' && 'Cambio de horario'].filter(Boolean)
  const m = new Map(); f.tramos.forEach((x, i) => de(x).forEach(t => m.set(t, [...(m.get(t) || []), i])))
  return [...m].map(([t, is]) => (f.doble && is.length === 1 ? `${t} (${etiquetaTramo(2, f.tramos[1].progEnt) === 'Tarde' ? ['mañana', 'tarde'][is[0]] : ['primer tramo', 'segundo tramo'][is[0]]})` : t))
}
const tramo = f => `${f.n > 1 ? `${etiquetaTramo(f.n, f.progEnt)} ` : ''}${hhmm(f.progEnt)}–${hhmm(f.progSal)}`
const diasDe = (fs, cond) => new Set(fs.filter(cond).map(f => f.fecha)).size

/* La definición de cada reporte de seguimiento: cómo arma sus filas y qué columnas muestra. */
const REPORTES = {
  control: {
    titulo: 'Control de asistencia', vacio: 'No hay registros en esas fechas', nota: 'Lo calculado por el sistema, antes de los ajustes de RR.HH.',
    cuenta: fs => `${fs.length.toLocaleString('es-BO')} registros`,
    clave: f => `${f.p.id}|${f.fecha}`,
    filas: res => res.flatMap(x => porDia(x.filas.filter(f => !f.sinJornada)).map(d => ({ ...d, p: x.persona }))).sort((a, b) => b.fecha.localeCompare(a.fecha) || a.p.name.localeCompare(b.p.name)),
    /* La salida y la vuelta del descanso, solo si alguien del reporte marca cuatro veces. */
    cols: filas => [
      colab,
      { t: 'Fecha', v: f => fmtFecha(f.fecha), ver: f => <span style={{ whiteSpace: 'nowrap' }}>{fmtDia(f.fecha)}/{f.fecha.slice(5, 7)}</span> },
      { t: 'Horario', v: f => horarioDia(f).join(' y '), ver: f => horarioDia(f).map(t => <div key={t} style={{ whiteSpace: 'nowrap' }}>{t}</div>) },
      colMarca('Entrada', 'ent'),
      ...(filas.some(f => f.doble) ? [{ ...colMarca('Sale al descanso', 'saleDesc'), h: <>Sale al<br />descanso</> }, colMarca('Vuelve', 'vuelve')] : []),
      colMarca('Salida', 'sal'),
      { t: 'Atraso', num: true, v: f => (f.atraso ? fmtMMSS(f.atraso) : '0'), cero: f => !f.atraso },
      { t: 'Abandono', num: true, v: f => (f.abandono ? fmtMMSS(f.abandono) : '0'), cero: f => !f.abandono },
      { t: 'Falta', num: true, v: f => fmtFalta(f.falta), cero: f => !f.falta },
      { t: 'Observación', v: f => notasDia(f).join(' · ') || '—', ver: f => (l => (l.length ? l.map(t => <div key={t}><Etiqueta tono={/^Feriado|sin goce/.test(t) ? 'ambar' : /^Cambio/.test(t) ? 'violeta' : 'verde'}>{t.replace(/^Feriado: .*/, 'Feriado')}</Etiqueta></div>) : <span className="ap-cero">—</span>))(notasDia(f)) },
    ],
  },
  faltantes: {
    titulo: 'Marcaciones faltantes', vacio: 'No falta ninguna marca', nota: 'Tramos con una sola marca (mañana o tarde), sin permiso ni vacación que los cubra: conviene corregirlos antes de cerrar.',
    cuenta: fs => `${fs.length.toLocaleString('es-BO')} marcas faltantes`,
    clave: f => `${f.p.id}|${f.fecha}|${f.n}`,
    filas: res => jornadas(res).filter(f => (f.ent == null) !== (f.sal == null) && !f.justificada).sort((a, b) => b.fecha.localeCompare(a.fecha) || a.p.name.localeCompare(b.p.name)),
    cols: [
      colab,
      { t: 'Fecha', v: f => fmtFecha(f.fecha), ver: f => `${fmtDia(f.fecha)}/${f.fecha.slice(5, 7)}` },
      { t: 'Horario', v: tramo },
      { t: 'Falta marcar', v: f => nombreMarca(f.n, f.ent == null ? 'ent' : 'sal', f.tramosDia), ver: f => <Etiqueta tono="rojo">{nombreMarca(f.n, f.ent == null ? 'ent' : 'sal', f.tramosDia)}</Etiqueta> },
      { t: 'Marcó', num: true, v: f => hhmm(f.ent ?? f.sal) },
      { t: 'Falta calculada', num: true, v: f => fmtFalta(f.cal.falta), cero: f => !f.cal.falta },
    ],
  },
  atrasos: {
    titulo: 'Atrasos', vacio: 'Nadie llegó tarde', nota: 'Solo cuentan los atrasos sin justificar.', soloCon: 'Con atrasos',
    cuenta: fs => `${fs.length} colaboradores`,
    clave: f => f.p.id,
    conAlgo: f => f.veces > 0,
    filas: res => res.map(x => {
      const ats = x.filas.filter(f => !f.sinJornada && f.cal.atraso > 0).map(f => f.cal.atraso / 60)
      const total = ats.reduce((a, b) => a + b, 0)
      return { p: x.persona, veces: ats.length, total, prom: ats.length ? total / ats.length : 0, r1: ats.filter(m => m <= 5).length, r2: ats.filter(m => m > 5 && m <= 15).length, r3: ats.filter(m => m > 15 && m <= 30).length, r4: ats.filter(m => m > 30).length }
    }).sort((a, b) => b.total - a.total),
    cols: [
      colab,
      { t: 'Veces', num: true, v: f => f.veces, cero: f => !f.veces },
      { t: 'Total (hh:mm)', num: true, v: f => fmtHHMM(Math.round(f.total)), ver: f => <strong>{fmtHHMM(Math.round(f.total))}</strong>, cero: f => !f.total },
      { t: 'Promedio (min)', num: true, v: f => Math.round(f.prom), cero: f => !f.prom },
      { t: 'Hasta 5 min', num: true, v: f => f.r1, cero: f => !f.r1 },
      { t: '6 a 15', num: true, v: f => f.r2, cero: f => !f.r2 },
      { t: '16 a 30', num: true, v: f => f.r3, cero: f => !f.r3 },
      { t: 'Más de 30', num: true, v: f => f.r4, ver: f => (f.r4 ? <strong style={{ color: 'var(--dc-rojo)' }}>{f.r4}</strong> : 0), cero: f => !f.r4 },
    ],
  },
  ausencias: {
    titulo: 'Ausencias', vacio: 'Nadie faltó', nota: 'Días con al menos un tramo de cada tipo, desde que ingresó.', soloCon: 'Con ausencias',
    cuenta: fs => `${fs.length} colaboradores`,
    clave: f => f.p.id,
    conAlgo: f => f.faltas || f.vac || f.conGoce || f.sinGoce || f.faltantes,
    filas: res => res.map(x => {
      /* Antes de su ingreso no debía venir: esos días no cuentan (igual que Indicadores y Ranking). */
      const ingreso = x.persona.ficha?.['3.25'] || x.persona.ingreso || ''
      const fs = x.filas.filter(f => !f.sinJornada && f.fecha >= ingreso)
      return {
        p: x.persona,
        faltas: Math.round(fs.reduce((t, f) => t + (f.cal.falta || 0), 0) * 1000) / 1000,
        vac: diasDe(fs, f => f.justificada?.tipo === 'vacacion'),
        conGoce: diasDe(fs, f => f.justificada?.tipo === 'permiso' && f.justificada.goce !== false),
        sinGoce: diasDe(fs, f => f.justificada?.tipo === 'permiso' && f.justificada.goce === false),
        faltantes: fs.filter(f => (f.ent == null) !== (f.sal == null) && !f.justificada).length,
      }
    }).sort((a, b) => b.faltas - a.faltas || b.vac - a.vac),
    cols: [
      colab,
      { t: 'Faltas (días)', num: true, v: f => fmtFalta(f.faltas), ver: f => (f.faltas ? <strong style={{ color: 'var(--dc-rojo)' }}>{fmtFalta(f.faltas)}</strong> : '0'), cero: f => !f.faltas },
      { t: 'Vacación (días)', num: true, v: f => f.vac, cero: f => !f.vac },
      { t: 'Permiso con goce', num: true, v: f => f.conGoce, cero: f => !f.conGoce },
      { t: 'Permiso sin goce', num: true, v: f => f.sinGoce, cero: f => !f.sinGoce },
      { t: 'Marcas faltantes', num: true, v: f => f.faltantes, cero: f => !f.faltantes },
    ],
  },
  he: {
    titulo: 'Horas extra', vacio: 'Nadie tiene horas extra', nota: 'Potenciales: lo que muestran las marcaciones. Con respaldo: lo aprobado que esas marcaciones cubren.', soloCon: 'Con horas extra',
    cuenta: fs => `${fs.length} colaboradores`,
    clave: f => f.p.id,
    conAlgo: f => f.pot || f.pedidas,
    filas: (res, ap, r) => res.map(x => {
      const sol = ap.solicitudes.filter(s => s.tipo === 'he' && s.colabId === x.persona.id && s.desde >= r.desde && s.desde <= r.hasta)
      const suma = est => sol.filter(s => est.includes(s.estado)).reduce((t, s) => t + (s.minutos || 0), 0)
      const fs = x.filas.filter(f => !f.sinJornada)
      return { p: x.persona, pot: fs.reduce((t, f) => t + f.cal.heMin, 0), pedidas: suma(['pendiente', 'aprobado', 'rechazado']), pend: suma(['pendiente']), apr: suma(['aprobado']), resp: fs.reduce((t, f) => t + (f.cal.heApr || 0), 0), rech: suma(['rechazado']) }
    }).sort((a, b) => b.apr - a.apr || b.pot - a.pot),
    cols: [
      colab,
      { t: 'Potenciales', num: true, v: f => fmtHHMM(f.pot), cero: f => !f.pot },
      { t: 'Pedidas', num: true, v: f => fmtHHMM(f.pedidas), cero: f => !f.pedidas },
      { t: 'Por aprobar', num: true, v: f => fmtHHMM(f.pend), ver: f => (f.pend ? <strong style={{ color: 'var(--dc-ambar)' }}>{fmtHHMM(f.pend)}</strong> : '00:00'), cero: f => !f.pend },
      { t: 'Aprobadas', num: true, v: f => fmtHHMM(f.apr), cero: f => !f.apr },
      { t: 'Con respaldo', num: true, v: f => fmtHHMM(f.resp), ver: f => <strong>{fmtHHMM(f.resp)}</strong>, cero: f => !f.resp },
      { t: 'Rechazadas', num: true, v: f => fmtHHMM(f.rech), cero: f => !f.rech },
    ],
  },
}

/* Lo que va a planilla (EFE) de un período, regional por regional, con su estado. Cerrado, se
   lee el resumen congelado al cerrar, igual que en Procesamiento. */
function Resultados() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const hoy = hoyPro()
  /* Abre en el último período que ya tiene alguna regional procesada; si no hay, en el último terminado. */
  const terminados = [...ap.periodos].sort((a, b) => a.inicio.localeCompare(b.inicio)).filter(p => p.inicio < hoy)
  const porDefecto = [...terminados].reverse().find(p => ap.regionales.some(r => ap.procesoDe(p.id, r.id).estado !== 'no_iniciado')) || terminados.filter(p => p.fin < hoy).pop() || ap.periodos[0]
  const [periodoId, setPeriodoId] = useState(porDefecto?.id)
  const [regional, setRegional] = useState('')
  const [busca, setBusca] = useState('')
  const periodo = ap.periodos.find(p => p.id === periodoId)

  const filas = useMemo(() => {
    if (!periodo) return []
    return ap.personas.filter(p => (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca)).map(p => {
      const pr = ap.procesoDe(periodo.id, p.regionalId)
      if (pr.estado === 'no_iniciado') return { p, estado: pr.estado }
      const congelado = pr.estado === 'cerrado' && pr.resumen?.[p.id]
      const x = congelado ? { efe: pr.resumen[p.id], heApr: pr.resumen[p.id].heApr, editadas: pr.resumen[p.id].editadas } : ap.resultadoDe(periodo, p.id)
      return { p, estado: pr.estado, falta: x.efe.falta, dom: x.efe.dominical, atraso: Math.floor(x.efe.atraso / 60), dto: x.efe.dtoAtraso, abandono: Math.floor(x.efe.abandono / 60), he: x.heApr || 0, rn: x.efe.rnMin || 0, ajustes: x.editadas || 0 }
    })
  }, [ap, periodo, regional, busca])

  const sinProcesar = new Set(filas.filter(f => f.estado === 'no_iniciado').map(f => f.p.regionalNombre))
  const reporte = () => ({
    archivo: `asistencia-pro-resultados-${periodo.id}`, titulo: 'Resultados por período',
    detalle: [`${periodo.nombre} (${fmtFecha(periodo.inicio)} a ${fmtFecha(periodo.fin)})`, regional && ap.regionalPorId.get(regional)?.nombre, busca && `«${busca}»`].filter(Boolean).join(' · '),
    nota: 'Lo que va a planilla, con los ajustes de RR.HH.',
    cols: ['Código', 'Colaborador', 'Regional', 'Estado', 'Faltas (días)', 'Dominical perdido (días)', 'Atraso (min)', 'Abandono (min)', 'A descontar por atrasos', 'HE aprobadas (h)', 'Recargo nocturno (h)', 'Ajustes de RR.HH.'],
    filas: filas.filter(f => f.estado !== 'no_iniciado').map(f => [f.p.codigo, f.p.name, f.p.regionalNombre, f.estado === 'cerrado' ? 'Cerrado' : 'En revisión', fmtFalta(f.falta).replace('.', ','), f.dom == null ? '' : fmtFalta(f.dom).replace('.', ','), f.atraso, f.abandono, textoDescuentoAtrasos(f.dto) || (f.dto ? '0' : ''), fmtHHMM(f.he), fmtHHMM(f.rn), f.ajustes]),
  })

  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={periodoId} onCambio={setPeriodoId} ph="Período" ancho={200} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(x => ({ valor: x.id, etiqueta: x.nombre }))]} />
        <div className="ap-barra-der">
          <BotonExportar disabled={!filas.some(f => f.estado !== 'no_iniciado')} reporte={reporte} />
        </div>
      </div>
      <p className="ap-resultado">{periodo?.nombre} ({fmtFecha(periodo?.inicio)} – {fmtFecha(periodo?.fin)}). Lo que va a planilla, con los ajustes de RR.HH. Faltas y dominical en días; atraso y abandono en minutos.</p>
      {sinProcesar.size > 0 && (
        <div className="ap-aviso info">
          <p>{[...sinProcesar].join(', ')} todavía no {sinProcesar.size === 1 ? 'se procesó' : 'se procesaron'} en este período: sus colaboradores salen sin cifras. <button type="button" className="ap-enlace" onClick={() => navegar(`/asistencia-pro/procesamiento?periodo=${periodo.id}`)}>Ir a Procesamiento</button></p>
        </div>
      )}
      <TablaPaginada lista={filas} clave={`${periodoId}|${busca}|${regional}`} nombre="colaboradores" nombreUno="colaborador"
        vacio={<Vacio Icono={FileBarChart} titulo="Nadie coincide con esos filtros" texto="Pruebe con otra regional o borre la búsqueda." />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Colaborador</th><th>Estado</th><th className="num">Faltas</th><th className="num">Dominical</th><th className="num">Atraso</th><th className="num">Abandono</th><th className="num" title="Lo que se descuenta por atrasos, según Parámetros › Atrasos">A descontar</th><th className="num" title="Horas extra aprobadas">HE aprob.</th><th className="num" title="Recargo nocturno">Rec. noct.</th><th className="num">Ajustes</th></tr></thead>
          <tbody>{visibles.map(f => (
            <tr key={f.p.id}>
              <td><PersonaCelda persona={f.p} sub={`${f.p.codigo} · ${f.p.regionalNombre}`} size={28} /></td>
              <td><EstadoProceso estado={f.estado} /></td>
              {f.estado === 'no_iniciado'
                ? <td colSpan={8} className="ap-cero">Sin procesar</td>
                : <>
                  <td className={`num${f.falta ? '' : ' ap-cero'}`}>{fmtFalta(f.falta)}</td>
                  <td className={`num${f.dom ? '' : ' ap-cero'}`}>{fmtFalta(f.dom)}</td>
                  <td className={`num${f.atraso ? '' : ' ap-cero'}`}>{f.atraso}</td>
                  <td className={`num${f.abandono ? '' : ' ap-cero'}`}>{f.abandono}</td>
                  <td className={`num${textoDescuentoAtrasos(f.dto) ? '' : ' ap-cero'}`} style={{ whiteSpace: 'nowrap' }}>{textoDescuentoAtrasos(f.dto) || (f.dto ? '0' : '—')}</td>
                  <td className={`num${f.he ? '' : ' ap-cero'}`}>{fmtHHMM(f.he)}</td>
                  <td className={`num${f.rn ? '' : ' ap-cero'}`}>{fmtHHMM(f.rn)}</td>
                  <td className={`num${f.ajustes ? '' : ' ap-cero'}`}>{f.ajustes}</td>
                </>}
            </tr>
          ))}</tbody>
        </table>}
      </TablaPaginada>
      </section>
    </>
  )
}

import { useMemo, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Download, FileBarChart, Fingerprint } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtMMSS, fmtHHMM, fmtFalta, horaDeTs, sumarDias } from '../../data/asistenciaPro/motor'
import { fmtFecha, fmtDia, hoyPro, descargarCsv } from '../../data/asistenciaPro/util'
import { Cabecera, Pestanas, Buscador, Filtro, PersonaCelda, Vacio, Etiqueta, EstadoProceso, Paginacion } from './comunes'

/* ── ASISTENCIA PRO › REPORTES ─────────────────────────────────────────────────────────────────
   Los reportes de SALAR que más se usan, en seis pestañas. Como en Documentación › Reportes, todo
   se ve en pantalla antes de bajarse y el archivo lleva los mismos filtros.
   Los de seguimiento (control, faltantes, atrasos, ausencias, horas extra) calculan sobre un rango
   de fechas con lo que dice el motor (CAL); «Resultados por período» lee lo que va a planilla (EFE),
   con los ajustes de RR.HH. y el estado de cada regional. */

const PESTANAS = [
  ['control', 'Control de asistencia'],
  ['faltantes', 'Marcaciones faltantes'],
  ['atrasos', 'Atrasos'],
  ['ausencias', 'Ausencias'],
  ['he', 'Horas extra'],
  ['resultados', 'Resultados por período'],
]
const POR_PAGINA = 25
const hhmm = ts => (ts == null ? '—' : horaDeTs(ts, false))

export default function Reportes() {
  const [params, setParams] = useSearchParams()
  const ver = PESTANAS.some(([k]) => k === params.get('ver')) ? params.get('ver') : 'control'
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Reportes" sub="Todo se ve en pantalla antes de exportarse; el archivo sale con los mismos filtros." />
        <Pestanas valor={ver} onCambio={k => setParams(k === 'control' ? {} : { ver: k })} items={PESTANAS} aria="Reportes" />
        {ver === 'resultados' ? <Resultados key="r" /> : <Seguimiento key={ver} ver={ver} />}
      </div>
    </div>
  )
}

/* El rango de los reportes de seguimiento: atajos y, al lado, las dos fechas. */
function useRango() {
  const ap = useAsistenciaPro()
  const ayer = sumarDias(hoyPro(), -1)
  const [rango, setRango] = useState({ atajo: '7', desde: sumarDias(ayer, -6), hasta: ayer })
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

function Seguimiento({ ver }) {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const r = useRango()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [solo, setSolo] = useState('con')
  const [pagina, setPagina] = useState(1)
  const reset = f => v => { f(v); setPagina(1) }

  const gente = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase())), [ap.personas, regional, busca])
  /* Lo que calcula el motor para cada colaborador en el rango (CAL). */
  const calculo = useMemo(() => {
    if (!r.desde || !r.hasta || r.hasta < r.desde) return []
    const pseudo = { id: `rep:${r.desde}:${r.hasta}`, inicio: r.desde, fin: r.hasta }
    return gente.map(p => ap.resultadoDe(pseudo, p.id)).filter(Boolean)
  }, [ap, gente, r.desde, r.hasta])

  const def = REPORTES[ver]
  const filas = useMemo(() => def.filas(calculo, ap, r).filter(f => solo !== 'con' || !def.conAlgo || def.conAlgo(f)), [def, calculo, ap, r, solo])
  const exportar = () => descargarCsv(`asistencia-pro-${ver}-${r.desde}-a-${r.hasta}.csv`, [
    [`${def.titulo} · ${fmtFecha(r.desde)} a ${fmtFecha(r.hasta)}${regional ? ` · ${ap.regionalPorId.get(regional)?.nombre}` : ''}${busca ? ` · «${busca}»` : ''}`],
    def.cols.map(c => c.t),
    ...filas.map(f => def.cols.map(c => c.csv ? c.csv(f) : c.v(f))),
  ])

  return (
    <>
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={reset(setBusca)} />
        <Filtro valor={regional} onCambio={reset(setRegional)} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(x => ({ valor: x.id, etiqueta: x.nombre }))]} />
        <Filtro valor={r.atajo} onCambio={v => { r.elegir(v); setPagina(1) }} ph="Fechas" ancho={210} opciones={r.opciones} />
        <input type="date" className="pl-input" style={{ width: 150, height: 36 }} value={r.desde} max={r.hasta} onChange={e => { r.setDesde(e.target.value); setPagina(1) }} aria-label="Desde" />
        <input type="date" className="pl-input" style={{ width: 150, height: 36 }} value={r.hasta} min={r.desde} max={sumarDias(hoyPro(), -1)} onChange={e => { r.setHasta(e.target.value); setPagina(1) }} aria-label="Hasta" />
        {def.conAlgo && <Filtro valor={solo} onCambio={reset(setSolo)} ph="Mostrar" ancho={170} opciones={[{ valor: 'con', etiqueta: def.soloCon }, { valor: '', etiqueta: 'Todos' }]} />}
        <div className="ap-barra-der">
          {ver === 'faltantes' && <button type="button" className="dc-btn" onClick={() => navegar('/asistencia-pro/marcaciones')}><Fingerprint size={14} /> Ir a Marcaciones</button>}
          <button type="button" className="pl-btn-new" disabled={!filas.length} onClick={exportar}><Download size={14} /> Exportar a Excel</button>
        </div>
      </div>
      <p className="ap-resultado">{def.cuenta(filas)} · del {fmtFecha(r.desde)} al {fmtFecha(r.hasta)}. {def.nota}</p>
      <Tabla cols={def.cols} filas={filas} pagina={pagina} vacio={def.vacio} clave={def.clave} />
      <Paginacion page={pagina} setPage={setPagina} total={filas.length} perPage={POR_PAGINA} nombre="filas" nombreUno="fila" />
    </>
  )
}

function Tabla({ cols, filas, pagina, vacio, clave }) {
  return (
    <div className="as-table-wrap">
      <table className="as-table ap-tabla">
        <thead><tr>{cols.map(c => <th key={c.t} className={c.num ? 'num' : undefined}>{c.t}</th>)}</tr></thead>
        <tbody>{filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(f => (
          <tr key={clave(f)}>{cols.map(c => <td key={c.t} className={c.num ? `num${c.cero?.(f) ? ' ap-cero' : ''}` : undefined}>{c.ver ? c.ver(f) : c.v(f)}</td>)}</tr>
        ))}</tbody>
      </table>
      {!filas.length && <Vacio Icono={FileBarChart} titulo={vacio} texto="Pruebe con otras fechas, otra regional o «Mostrar: Todos»." />}
    </div>
  )
}

const colab = { t: 'Colaborador', v: f => f.p.name, ver: f => <PersonaCelda persona={f.p} sub={`${f.p.codigo} · ${f.p.regionalNombre}`} size={28} />, csv: f => `${f.p.codigo} · ${f.p.name}` }
const jornadas = res => res.flatMap(x => x.filas.filter(f => !f.sinJornada).map(f => ({ ...f, p: x.persona })))
const tramo = f => `${f.n > 1 ? 'H2 ' : ''}${hhmm(f.progEnt)}–${hhmm(f.progSal)}`
const diasDe = (fs, cond) => new Set(fs.filter(cond).map(f => f.fecha)).size

/* La definición de cada reporte de seguimiento: cómo arma sus filas y qué columnas muestra. */
const REPORTES = {
  control: {
    titulo: 'Control de asistencia', vacio: 'No hay jornadas en esas fechas', nota: 'Lo calculado por el sistema, antes de los ajustes de RR.HH.',
    cuenta: fs => `${fs.length.toLocaleString('es-BO')} jornadas`,
    clave: f => `${f.p.id}|${f.fecha}|${f.n}`,
    filas: res => jornadas(res).sort((a, b) => b.fecha.localeCompare(a.fecha) || a.p.name.localeCompare(b.p.name) || a.n - b.n),
    cols: [
      colab,
      { t: 'Fecha', v: f => fmtFecha(f.fecha), ver: f => `${fmtDia(f.fecha)}/${f.fecha.slice(5, 7)}` },
      { t: 'Horario', v: tramo },
      { t: 'Entrada', num: true, v: f => hhmm(f.ent), cero: f => f.ent == null },
      { t: 'Salida', num: true, v: f => hhmm(f.sal), cero: f => f.sal == null },
      { t: 'Atraso', num: true, v: f => (f.cal.atraso ? fmtMMSS(f.cal.atraso) : '0'), cero: f => !f.cal.atraso },
      { t: 'Abandono', num: true, v: f => (f.cal.abandono ? fmtMMSS(f.cal.abandono) : '0'), cero: f => !f.cal.abandono },
      { t: 'Falta', num: true, v: f => fmtFalta(f.cal.falta), cero: f => !f.cal.falta },
      { t: 'Observación', v: f => [f.justificada?.texto, f.justificada?.goce === false && 'sin goce', f.feriado && `Feriado: ${f.feriado}`, f.origen === 'cambio' && 'Cambio de horario'].filter(Boolean).join(' · ') || '—',
        ver: f => (f.justificada ? <Etiqueta tono={f.justificada.goce === false ? 'ambar' : 'verde'}>{f.justificada.texto}{f.justificada.goce === false ? ' · sin goce' : ''}</Etiqueta> : f.feriado ? <Etiqueta tono="ambar">Feriado</Etiqueta> : f.origen === 'cambio' ? <Etiqueta tono="violeta">Cambio de horario</Etiqueta> : <span className="ap-cero">—</span>) },
    ],
  },
  faltantes: {
    titulo: 'Marcaciones faltantes', vacio: 'No falta ninguna marca', nota: 'Jornadas con una sola marca, sin permiso ni vacación que las cubra: conviene corregirlas antes de cerrar.',
    cuenta: fs => `${fs.length.toLocaleString('es-BO')} marcas faltantes`,
    clave: f => `${f.p.id}|${f.fecha}|${f.n}`,
    filas: res => jornadas(res).filter(f => (f.ent == null) !== (f.sal == null) && !f.justificada).sort((a, b) => b.fecha.localeCompare(a.fecha) || a.p.name.localeCompare(b.p.name)),
    cols: [
      colab,
      { t: 'Fecha', v: f => fmtFecha(f.fecha), ver: f => `${fmtDia(f.fecha)}/${f.fecha.slice(5, 7)}` },
      { t: 'Horario', v: tramo },
      { t: 'Falta marcar', v: f => (f.ent == null ? 'Entrada' : 'Salida'), ver: f => <Etiqueta tono="rojo">{f.ent == null ? 'Entrada' : 'Salida'}</Etiqueta> },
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
    titulo: 'Ausencias', vacio: 'Nadie faltó', nota: 'Días con al menos una jornada de cada tipo.', soloCon: 'Con ausencias',
    cuenta: fs => `${fs.length} colaboradores`,
    clave: f => f.p.id,
    conAlgo: f => f.faltas || f.vac || f.conGoce || f.sinGoce || f.faltantes,
    filas: res => res.map(x => {
      const fs = x.filas.filter(f => !f.sinJornada)
      return {
        p: x.persona,
        faltas: x.cal.falta,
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
  const [minAtraso, setMinAtraso] = useState(0)
  const [pagina, setPagina] = useState(1)
  const periodo = ap.periodos.find(p => p.id === periodoId)
  const reset = f => v => { f(v); setPagina(1) }

  const filas = useMemo(() => {
    if (!periodo) return []
    return ap.personas.filter(p => (!regional || p.regionalId === regional) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase())).map(p => {
      const pr = ap.procesoDe(periodo.id, p.regionalId)
      if (pr.estado === 'no_iniciado') return { p, estado: pr.estado }
      const congelado = pr.estado === 'cerrado' && pr.resumen?.[p.id]
      const x = congelado ? { efe: pr.resumen[p.id], heApr: pr.resumen[p.id].heApr, editadas: pr.resumen[p.id].editadas } : ap.resultadoDe(periodo, p.id)
      /* «Minutos de atraso a disminuir» de SALAR: se descuentan antes de pasar a planilla. */
      const atraso = Math.max(0, Math.round(x.efe.atraso / 60) - minAtraso)
      return { p, estado: pr.estado, falta: x.efe.falta, atraso, abandono: Math.round(x.efe.abandono / 60), he: x.heApr || 0, rn: x.efe.rnMin || 0, ajustes: x.editadas || 0 }
    })
  }, [ap, periodo, regional, busca, minAtraso])

  const sinProcesar = new Set(filas.filter(f => f.estado === 'no_iniciado').map(f => f.p.regionalNombre))
  const exportar = () => descargarCsv(`asistencia-pro-resultados-${periodo.id}.csv`, [
    [`Resultados · ${periodo.nombre} (${fmtFecha(periodo.inicio)} a ${fmtFecha(periodo.fin)})${regional ? ` · ${ap.regionalPorId.get(regional)?.nombre}` : ''}${minAtraso ? ` · menos ${minAtraso} min de atraso` : ''}`],
    ['Código', 'Colaborador', 'Regional', 'Estado', 'Faltas (días)', 'Atraso (min)', 'Abandono (min)', 'HE aprobadas (h)', 'Recargo nocturno (h)', 'Ajustes de RR.HH.'],
    ...filas.filter(f => f.estado !== 'no_iniciado').map(f => [f.p.codigo, f.p.name, f.p.regionalNombre, f.estado === 'cerrado' ? 'Cerrado' : 'En revisión', fmtFalta(f.falta).replace('.', ','), f.atraso, f.abandono, fmtHHMM(f.he), fmtHHMM(f.rn), f.ajustes]),
  ])

  return (
    <>
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={reset(setBusca)} />
        <Filtro valor={periodoId} onCambio={reset(setPeriodoId)} ph="Período" ancho={200} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} />
        <Filtro valor={regional} onCambio={reset(setRegional)} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(x => ({ valor: x.id, etiqueta: x.nombre }))]} />
        <label className="ap-unidad" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          Atraso a disminuir
          <input type="number" min="0" className="pl-input" style={{ width: 70, height: 36 }} value={minAtraso} onChange={e => reset(setMinAtraso)(Math.max(0, +e.target.value || 0))} aria-label="Minutos de atraso a disminuir" /> min
        </label>
        <div className="ap-barra-der">
          <button type="button" className="pl-btn-new" disabled={!filas.some(f => f.estado !== 'no_iniciado')} onClick={exportar}><Download size={14} /> Exportar a Excel</button>
        </div>
      </div>
      <p className="ap-resultado">{filas.length} colaboradores · {periodo?.nombre} ({fmtFecha(periodo?.inicio)} – {fmtFecha(periodo?.fin)}). Lo que va a planilla, con los ajustes de RR.HH.</p>
      {sinProcesar.size > 0 && (
        <div className="ap-aviso info">
          <p>{[...sinProcesar].join(', ')} todavía no {sinProcesar.size === 1 ? 'se procesó' : 'se procesaron'} en este período: sus colaboradores salen sin cifras. <button type="button" className="ap-enlace" onClick={() => navegar(`/asistencia-pro/procesamiento?periodo=${periodo.id}`)}>Ir a Procesamiento</button></p>
        </div>
      )}
      <div className="as-table-wrap">
        <table className="as-table ap-tabla">
          <thead><tr><th>Colaborador</th><th>Estado</th><th className="num">Faltas (días)</th><th className="num">Atraso (min)</th><th className="num">Abandono (min)</th><th className="num">HE aprobadas</th><th className="num">Recargo nocturno</th><th className="num">Ajustes</th></tr></thead>
          <tbody>{filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(f => (
            <tr key={f.p.id}>
              <td><PersonaCelda persona={f.p} sub={`${f.p.codigo} · ${f.p.regionalNombre}`} size={28} /></td>
              <td><EstadoProceso estado={f.estado} /></td>
              {f.estado === 'no_iniciado'
                ? <td colSpan={6} className="ap-cero">Sin procesar</td>
                : <>
                  <td className={`num${f.falta ? '' : ' ap-cero'}`}>{fmtFalta(f.falta)}</td>
                  <td className={`num${f.atraso ? '' : ' ap-cero'}`}>{f.atraso}</td>
                  <td className={`num${f.abandono ? '' : ' ap-cero'}`}>{f.abandono}</td>
                  <td className={`num${f.he ? '' : ' ap-cero'}`}>{fmtHHMM(f.he)}</td>
                  <td className={`num${f.rn ? '' : ' ap-cero'}`}>{fmtHHMM(f.rn)}</td>
                  <td className={`num${f.ajustes ? '' : ' ap-cero'}`}>{f.ajustes}</td>
                </>}
            </tr>
          ))}</tbody>
        </table>
        {!filas.length && <Vacio Icono={FileBarChart} titulo="Nadie coincide con esos filtros" texto="Pruebe con otra regional o borre la búsqueda." />}
      </div>
      <Paginacion page={pagina} setPage={setPagina} total={filas.length} perPage={POR_PAGINA} nombre="colaboradores" nombreUno="colaborador" />
    </>
  )
}

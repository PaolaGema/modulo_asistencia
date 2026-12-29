import { useMemo, useState } from 'react'
import { Award, Clock, Cross, FileText, Filter, Hourglass, Palmtree, SlidersHorizontal, Timer, UserX, Users, X } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useBajas } from '../remuneracion/useRemuneracion'
import { fmtFecha, hoyPro } from '../../data/asistenciaPro/util'
import { sumarDias } from '../../data/asistenciaPro/motor'
import { DIMENSIONES, demografia, losMejores, pasa, sumar, total, valoresDe } from '../../data/asistenciaPro/indicadores'
import BotonExportar from './BotonExportar'
import CargandoMeses from './CargandoMeses'
import { useHechos } from './useHechos'
import { Filtro, PersonaCelda, TablaPaginada, Vacio } from './comunes'
import './indicadores.css'

/* ── ASISTENCIA PRO › REPORTES › RANKING (opción B, elegida el 29 dic 2026) ──
   A la izquierda se elige la pregunta; a la derecha sale la comparación por grupo y la lista, de más a menos.
   Cuenta igual que Indicadores (data/asistenciaPro/indicadores.js). El archivo lleva los mismos filtros. */
const suma = v => v.reduce((t, x) => t + x, 0)
const num = (x, dec = 1) => (Math.round(x * 10 ** dec) / 10 ** dec).toLocaleString('es-BO')
const colab = n => `${n} ${n === 1 ? 'colaborador' : 'colaboradores'}`
const PREGUNTAS = [
  { k: 'vac', t: 'Quiénes toman más vacaciones', Ico: Palmtree, tema: 'v', uni: 'días', col: 'Días tomados', de: t => t.vac },
  { k: 'saldo', t: 'Quiénes tienen más vacaciones sin tomar', Ico: Hourglass, tema: 'v', uni: 'días', col: 'Días sin tomar', dec: 0, aHoy: true },
  { k: 'f', t: 'Quiénes faltan más sin permiso', Ico: UserX, tema: 'f', uni: 'días', col: 'Días de falta', de: t => total('f', t) },
  { k: 'b', t: 'Quiénes tienen más bajas médicas', Ico: Cross, tema: 'b', uni: 'días', col: 'Días de baja', de: t => total('b', t) },
  { k: 'perm', t: 'Quiénes piden más permisos', Ico: FileText, tema: 'x', uni: 'días', col: 'Días de permiso', de: t => suma(t.p) },
  { k: 'a', t: 'Quiénes llegan tarde más veces', Ico: Clock, tema: 'a', uni: 'veces', col: 'Llegadas tarde', de: t => total('a', t) },
  { k: 'h', t: 'Quiénes hacen más horas de más', Ico: Timer, tema: 'h', uni: 'h', col: 'Horas de más', de: t => total('h', t) },
  { k: 'puntual', t: 'Quiénes son más puntuales', Ico: Award, tema: 'v', uni: '%', col: 'A tiempo (%)' },
]
const SIN_FILTROS = Object.fromEntries(DIMENSIONES.map(([k]) => [k, '']))
const ANCHOS = { cargo: 190, sucursal: 190, regional: 172, sexo: 152, edad: 172, antiguedad: 162 }
const VISIBLES = 6

export default function Ranking() {
  const ap = useAsistenciaPro()
  const [bajas] = useBajas()
  const hoy = hoyPro()
  const [cual, setCual] = useState('vac'), [dim, setDim] = useState('area')
  const [rango, setRango] = useState('u12'), [filtros, setFiltros] = useState(SIN_FILTROS)
  const [mas, setMas] = useState(false), [todos, setTodos] = useState(false)
  const P = PREGUNTAS.find(x => x.k === cual)

  /* ── EL PERÍODO: meses terminados, o el que está en curso hasta ayer. ── */
  const terminados = useMemo(() => [...ap.periodos].filter(p => p.fin < hoy).sort((a, b) => a.inicio.localeCompare(b.inicio)), [ap.periodos, hoy])
  const enCurso = useMemo(() => ap.periodos.find(p => p.inicio < hoy && p.fin >= hoy), [ap.periodos, hoy])
  const elegido = !terminados.length && enCurso ? enCurso.id : rango
  const sel = useMemo(() => {
    const n = { u12: 12, u6: 6, u3: 3 }[elegido]
    return n ? terminados.slice(-n) : [...terminados, enCurso].filter(p => p?.id === elegido)
  }, [terminados, enCurso, elegido])
  const hechos = useHechos(ap, bajas, sel)
  const hechas = sel.filter(p => hechos.has(p.id)).length, listo = hechas === sel.length
  const desde = sel[0]?.inicio, hasta = sel.length ? (sel.at(-1).fin < hoy ? sel.at(-1).fin : sumarDias(hoy, -1)) : ''
  const cuando = P.aHoy ? `a hoy, ${fmtFecha(hoy)}` : `del ${fmtFecha(desde)} al ${fmtFecha(hasta)}`

  /* ── LA GENTE y los filtros ── */
  const gente = useMemo(() => ap.personas.map(p => {
    const s = ap.saldoVacaciones(p.id)
    return { id: p.id, p, demo: demografia(p, hoy), saldo: Math.max(0, s.saldo || 0), ultima: s.movimientos.filter(m => m.estado === 'aprobado' && m.desde <= hoy).map(m => m.desde).sort().at(-1) || '' }
  }), [ap, hoy])
  const vista = useMemo(() => gente.filter(g => pasa(g, filtros)), [gente, filtros])
  const enUso = DIMENSIONES.filter(([k]) => filtros[k])
  const poner = (k, v) => setFiltros(f => ({ ...f, [k]: v }))

  /* ── LA RESPUESTA: el valor de cada uno, de más a menos, y el promedio de cada grupo. ── */
  const { lista, grupos } = useMemo(() => {
    if (!listo) return { lista: [], grupos: [] }
    const meses = sel.map(p => p.id)
    /* En puntualidad solo entra quien estuvo días suficientes: losMejores ya lo resuelve, con sus empates. */
    const todas = cual === 'puntual' ? losMejores('puntual', vista, meses, hechos).map(x => ({ g: x.g, v: x.puntual, puesto: x.puesto }))
      : vista.map(g => ({ g, v: P.aHoy ? g.saldo : P.de(sumar([g], meses, hechos)) }))
    const lista = cual === 'puntual' ? todas : todas.filter(x => +x.v.toFixed(P.dec ?? 1) > 0).sort((a, b) => b.v - a.v || a.g.p.name.localeCompare(b.g.p.name, 'es'))
    if (cual !== 'puntual') lista.forEach((x, i) => { x.puesto = i && lista[i - 1].v === x.v ? lista[i - 1].puesto : i + 1 })
    const grupos = valoresDe(todas.map(x => x.g), dim).map(({ valor, n }) => ({ valor, n, m: suma(todas.filter(x => x.g.demo[dim] === valor).map(x => x.v)) / n })).sort((a, b) => b.m - a.m)
    return { lista, grupos }
  }, [listo, sel, hechos, vista, cual, dim, P])
  const mayor = grupos[0]?.m || 1, nombreDim = DIMENSIONES.find(x => x[0] === dim)[1]
  const valor = x => num(x, P.dec), conUnidad = x => `${valor(x)} ${valor(x) === '1' ? { días: 'día', veces: 'vez' }[P.uni] || P.uni : P.uni}`
  const medida = cual === 'puntual' ? 'De cada 100 días, cuántos llegaron a tiempo' : `${P.col} por colaborador, en promedio`
  const ultima = f => (f ? fmtFecha(f) : 'Sin registro')

  const reporte = () => ({
    archivo: `ranking-${P.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').toLowerCase()}-${P.aHoy ? hoy : `${desde}-a-${hasta}`}`,
    titulo: P.t, detalle: [cuando[0].toUpperCase() + cuando.slice(1), ...enUso.map(([k, l]) => `${l}: ${filtros[k]}`)].join(' · '),
    nota: `${lista.length} de ${colab(vista.length)}. ${medida}, por ${nombreDim.toLowerCase()}: ${grupos.map(x => `${x.valor} ${conUnidad(x.m)}`).join(' · ')}.`,
    cols: ['Puesto', 'Código', 'Colaborador', 'Regional', 'Área', 'Cargo', 'Sexo', 'Edad', 'Antigüedad', ...(P.aHoy ? ['Última vacación'] : []), P.col],
    filas: lista.map(x => [x.puesto, x.g.p.codigo, x.g.p.name, ...['regional', 'area', 'cargo', 'sexo', 'edad', 'antiguedad'].map(k => x.g.demo[k]), ...(P.aHoy ? [ultima(x.g.ultima)] : []), valor(x.v)]),
  })

  return (
    <section className={`at-q-card ap-lista ind tema-${P.tema}`}>
      <div className="ind-filtros">
        <Filtro valor={elegido} base={elegido} ph="Período" ancho={175} onCambio={setRango} opciones={[
          ...(terminados.length ? [{ valor: 'u12', etiqueta: 'Últimos 12 meses' }, { valor: 'u6', etiqueta: 'Últimos 6 meses' }, { valor: 'u3', etiqueta: 'Últimos 3 meses' }] : []),
          ...(enCurso ? [{ valor: enCurso.id, etiqueta: enCurso.nombre }] : []), ...[...terminados].reverse().map(p => ({ valor: p.id, etiqueta: p.nombre })),
        ]} />
        {DIMENSIONES.filter(([k]) => mas || filtros[k] || !['sucursal', 'cargo', 'antiguedad'].includes(k)).map(([k, l, ph]) => (
          <Filtro key={k} valor={filtros[k]} ph={ph} aria={l} ancho={ANCHOS[k] || 150} onCambio={v => poner(k, v)}
            opciones={[{ valor: '', etiqueta: ph }, ...valoresDe(gente.filter(g => pasa(g, filtros, k)), k).map(x => ({ valor: x.valor, etiqueta: `${x.valor} (${x.n})` }))]} />
        ))}
        <button type="button" className="at-q-btn chico" aria-expanded={mas} onClick={() => setMas(m => !m)}><SlidersHorizontal size={14} aria-hidden="true" /> {mas ? 'Menos filtros' : 'Más filtros'}</button>
      </div>
      {enUso.length > 0 && (
        <div className="ind-uso" role="status">
          <Filter size={14} aria-hidden="true" /> Estás viendo a <b>{vista.length} de {colab(gente.length)}</b>
          {enUso.map(([k, l]) => <button key={k} type="button" onClick={() => poner(k, '')} aria-label={`Quitar ${l}: ${filtros[k]}`}>{filtros[k]} <X size={12} aria-hidden="true" /></button>)}
          {enUso.length > 1 && <button type="button" className="limpia" onClick={() => setFiltros(SIN_FILTROS)}>Quitar todos</button>}
        </div>
      )}

      <div className="rk-dos">
        <div className="rk-preg" role="group" aria-label="Elige la pregunta">
          {PREGUNTAS.map(x => <button key={x.k} type="button" className={`tema-${x.tema}`} aria-pressed={x.k === cual} onClick={() => setCual(x.k)}><x.Ico size={17} aria-hidden="true" />{x.t}</button>)}
        </div>
        {!sel.length ? <Vacio Icono={Award} titulo="Todavía no hay datos" texto="El ranking aparece desde el segundo día del primer período." />
          : !listo ? <CargandoMeses hechas={hechas} de={sel.length} />
            : <div className="rk-res">
              <div className="rk-cab">
                <div><h2>{P.t}</h2><p>{lista.length} de {colab(vista.length)} · {cuando}</p></div>
                <BotonExportar disabled={!lista.length} reporte={reporte} />
              </div>
              {!lista.length ? <Vacio Icono={Users} titulo={vista.length ? 'Nadie en este período' : 'Nadie cumple esos filtros'} texto={vista.length ? 'Pruebe con otras fechas u otros filtros.' : 'Quite alguno para volver a ver el ranking.'} />
                : <>
                  <div className="rk-grupos">
                    <div className="rk-grupos-t"><b>{medida}</b><Filtro valor={dim} base={dim} onCambio={v => { setDim(v); setTodos(false) }} ph="Comparar por" ancho={170} opciones={DIMENSIONES.map(x => ({ valor: x[0], etiqueta: `Por ${x[1].toLowerCase()}` }))} /></div>
                    <div className="ind-barras">
                      {(todos ? grupos : grupos.slice(0, VISIBLES)).map(x => (
                        <button key={x.valor} type="button" title={`Ver solo ${x.valor}`} disabled={!!filtros[dim]} onClick={() => poner(dim, x.valor)}>
                          <span className="nom"><b>{x.valor}</b><small>{colab(x.n)}</small></span>
                          <span className="pista">{x.m > 0 && <i style={{ width: `${x.m / mayor * 100}%`, background: 'var(--c)' }} />}</span>
                          <span className="v">{conUnidad(x.m)}</span>
                        </button>
                      ))}
                    </div>
                    {grupos.length > VISIBLES && <div className="ind-pie"><button type="button" className="chip-link" onClick={() => setTodos(t => !t)}>{todos ? 'Ver menos' : `Ver los ${grupos.length}`}</button></div>}
                  </div>
                  <TablaPaginada lista={lista} clave={[cual, elegido, ...Object.values(filtros)].join('|')} nombre="colaboradores" nombreUno="colaborador">
                    {visibles => <table className="as-table ap-tabla">
                      <thead><tr><th>Colaborador</th><th>Área</th>{!P.aHoy && <th>Edad</th>}<th>Antigüedad</th>{P.aHoy && <th>Última vacación</th>}<th className="num">{P.col}</th></tr></thead>
                      <tbody>{visibles.map(({ g, v }) => (
                        <tr key={g.id}><td><PersonaCelda persona={g.p} sub={`${g.p.codigo} · ${g.p.regionalNombre}`} size={28} /></td><td>{g.demo.area}</td>{!P.aHoy && <td>{g.demo.edad}</td>}<td>{g.demo.antiguedad}</td>{P.aHoy && <td>{ultima(g.ultima)}</td>}<td className="num"><strong>{valor(v)}</strong></td></tr>
                      ))}</tbody>
                    </table>}
                  </TablaPaginada>
                </>}
            </div>}
      </div>
    </section>
  )
}

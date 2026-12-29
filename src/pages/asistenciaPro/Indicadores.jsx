import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowRight, BarChart3, CalendarDays, Clock, Cross, Grid3x3, Layers, PieChart as Dona, Download, Filter, Palmtree, SlidersHorizontal, Timer, UserX, Users, X } from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, CartesianGrid } from 'recharts'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useBajas } from '../remuneracion/useRemuneracion'
import { descargarCsv, fmtFecha, hoyPro, coincide } from '../../data/asistenciaPro/util'
import { diaSemana, sumarDias } from '../../data/asistenciaPro/motor'
import {
  TEMAS, PARTES, DIMENSIONES, DIAS_VACACION_AVISO, TARDES_AVISO, SIN_DATO,
  demografia, valoresDe, pasa, sumar, porDias, total, tasa, ritmo, hallazgos, faltanSeguido,
} from '../../data/asistenciaPro/indicadores'
import Avatar from '../../components/personas/Avatar'
import { Buscador, Etiqueta, Filtro, Modal, PersonaCelda, TablaPaginada, Vacio } from './comunes'
import ReconocerAtender from './ReconocerAtender'
import CargandoMeses from './CargandoMeses'
import { hechoDe, useHechos } from './useHechos'
import viaSaludando from '../../assets/imagenes/via_saludando.png'
import './indicadores.css'

/* ── ASISTENCIA PRO › INICIO › INDICADORES ─────────────────────────────────────────────────────────
   Un tablero para decidir, UN TEMA A LA VEZ (opción B, elegida el 28 dic). Se maneja con tres gestos:
   ARRIBA, PARA RECONOCER Y PARA ATENDER (ReconocerAtender.jsx): a quién felicitar y con quién hablar (orden A, 29 dic).
   Debajo, los temas en una fila:
   1. SE ELIGE EL TEMA: toda la pantalla toma su color y habla de eso.
   2. LOS FILTROS mandan en todo, y cada gráfico elige además por qué dato comparar.
   3. TOCAR una barra, una celda, una foto o el aviso abre quiénes son; de ahí se puede filtrar todo por ese grupo.
   Para no tener que bajar, el detalle va en vistas (Dónde y quiénes, Cómo se reparte, Cruzar, Todos).
   Lo que se cuenta y cómo está explicado en data/asistenciaPro/indicadores.js. */

const ICONOS = { x: BarChart3, f: UserX, b: Cross, a: Clock, h: Timer, v: Palmtree }
const DIAS = ['Lun.', 'Mar.', 'Mié.', 'Jue.', 'Vie.', 'Sáb.', 'Dom.']
const SIN_FILTROS = Object.fromEntries(DIMENSIONES.map(([k]) => [k, '']))
const VISIBLES = 6
const VISTAS = [['donde', 'Dónde y quiénes'], ['reparte', 'Cómo se reparte'], ['cruce', 'Cruzar dos datos'], ['todos', 'Todos los colaboradores']]
const num = (x, dec = 1) => (Math.round(x * 10 ** dec) / 10 ** dec).toLocaleString('es-BO')
const colab = n => `${n} ${n === 1 ? 'colaborador' : 'colaboradores'}`
const conUnidad = (tema, x) => `${num(x)}${TEMAS[tema].unidad === '%' ? ' %' : TEMAS[tema].unidad}`
const enCantidad = (tema, x) => (tema === 'h' ? `${num(x, 0)} h` : tema === 'a' ? `${num(x, 0)} ${Math.round(x) === 1 ? 'vez' : 'veces'}` : `${num(x, tema === 'v' ? 0 : 1)} ${x === 1 ? 'día' : 'días'}`)
const mesCorto = nombre => { const [m, a] = nombre.split(' '); return `${m.slice(0, 3)}. ${(a || '').slice(2)}` }

export default function Indicadores() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [bajas] = useBajas()
  const hoy = hoyPro()
  const [tema, setTema] = useState('x')
  const [rango, setRango] = useState('')
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [mas, setMas] = useState(false)
  const [detalle, setDetalle] = useState('donde')
  const [quienes, setQuienes] = useState(null) // { titulo, ids, filtro }
  const [persona, setPersona] = useState(null)
  const escena = useRef(null) // el botón de la noticia baja hasta aquí

  /* ── EL PERÍODO: el mes en curso (hasta ayer) o uno terminado. Los rangos, solo con meses terminados. ── */
  const terminados = useMemo(() => [...ap.periodos].filter(p => p.fin < hoy).sort((a, b) => a.inicio.localeCompare(b.inicio)), [ap.periodos, hoy])
  const enCurso = useMemo(() => ap.periodos.find(p => p.inicio < hoy && p.fin >= hoy), [ap.periodos, hoy])
  const elegido = rango || enCurso?.id || terminados.at(-1)?.id
  const { varios, largo, sel, antes, pedidos, selIds, tres, doce } = useMemo(() => {
    const todos = enCurso ? [...terminados, enCurso] : terminados
    const varios = { u3: 3, u6: 6, u12: 12 }[elegido], largo = varios || 1
    const fin = varios ? terminados.length - 1 : todos.findIndex(p => p.id === elegido)
    const tramo = (f, n) => (f < 0 ? [] : todos.slice(Math.max(0, f - n + 1), f + 1))
    const sel = tramo(fin, largo), antes = tramo(fin - largo, largo)
    return { varios, largo, sel, antes, doce: tramo(fin, 12), pedidos: [...[...sel].reverse(), ...[...antes].reverse()], selIds: sel.map(p => p.id), tres: varios ? tramo(fin, 3).map(p => p.id) : [] }
  }, [terminados, enCurso, elegido])
  const hechos = useHechos(ap, bajas, pedidos)
  const parcial = !varios && sel[0]?.id === enCurso?.id
  const hechas = sel.filter(p => hechos.has(p.id)).length

  /* ── LA GENTE, con sus datos demográficos y su saldo de vacaciones ── */
  const gente = useMemo(() => ap.personas.map(p => ({ id: p.id, p, demo: demografia(p, hoy), saldo: Math.max(0, ap.saldoVacaciones(p.id).saldo || 0) })), [ap, hoy])
  const porId = useMemo(() => new Map(gente.map(g => [g.id, g])), [gente])
  const vista = useMemo(() => gente.filter(g => pasa(g, filtros)), [gente, filtros])
  const enUso = Object.values(filtros).filter(Boolean).length
  const poner = (k, v) => setFiltros(f => ({ ...f, [k]: v }))
  /* Cada opción dice a cuántos llega con los otros filtros puestos. */
  const opcionesDe = (k, todos) => [{ valor: '', etiqueta: todos }, ...valoresDe(gente.filter(g => pasa(g, filtros, k)), k).map(x => ({ valor: x.valor, etiqueta: `${x.valor} (${x.n})` }))]

  const listo = hechas === sel.length, hayAntes = antes.length === largo, conAntes = hayAntes && antes.every(p => hechos.has(p.id))
  const calc = listo ? {
    t: sumar(vista, selIds, hechos), ta: conAntes ? sumar(vista, antes.map(p => p.id), hechos) : null,
    comparando: hayAntes && !conAntes,
    porMes: varios ? sel.map(p => ({ p, t: sumar(vista, [p.id], hechos) })) : null,
  } : null
  const comun = calc && { ap, tema, doce, hoy, vista, sel: selIds, hechos, t: calc.t, filtros, abrir: setQuienes }
  const nombreRango = varios ? `Últimos ${largo} meses` : sel[0]?.nombre
  const nombreAntes = varios ? `los ${largo} meses anteriores` : 'el mes anterior'
  /* Los días que se cuentan: el período «Enero 2027» son los días trabajados en diciembre. */
  const fechas = sel.length ? `Del ${fmtFecha(sel[0].inicio)} al ${fmtFecha(parcial ? sumarDias(hoy, -1) : sel.at(-1).fin)}` : ''

  const descargar = () => descargarCsv(`indicadores-${(nombreRango || '').replace(/\s+/g, '-').toLowerCase()}.csv`, [
    ['Colaborador', ...DIMENSIONES.map(x => x[1]), 'Faltas sin permiso (días)', 'Bajas médicas (días)', 'Permisos (días)', 'Ausentismo (%)', 'Llegadas tarde', 'Horas de más', 'Horas de más aprobadas', 'Vacaciones sin tomar, a hoy (días)'],
    ...vista.map(g => { const t = sumar([g], selIds, hechos); return [g.p.name, ...DIMENSIONES.map(([k]) => g.demo[k]), ...['f', 'b', 'p'].map(k => num(total(k, t))), num(tasa('x', t)), total('a', t), num(total('h', t)), num(t.ha / 60), num(g.saldo)] }),
  ])

  return (
    <div className={`ind tema-${tema}`}>
      <div className="ind-filtros">
        <Filtro valor={elegido} ph="Período" ancho={154} onCambio={setRango} opciones={[
          { valor: 'u12', etiqueta: 'Últimos 12 meses' }, { valor: 'u6', etiqueta: 'Últimos 6 meses' }, { valor: 'u3', etiqueta: 'Últimos 3 meses' },
          ...(enCurso ? [{ valor: enCurso.id, etiqueta: enCurso.nombre }] : []), ...[...terminados].reverse().map(p => ({ valor: p.id, etiqueta: p.nombre })),
        ]} />
        {DIMENSIONES.filter(([k]) => mas || !['sucursal', 'cargo'].includes(k) || filtros[k]).map(([k, label, todos]) => (
          <Filtro key={k} valor={filtros[k]} ph={todos} aria={label} ancho={{ cargo: 190, sucursal: 190, regional: 172, sexo: 126, edad: 132, antiguedad: 162 }[k] || 144} opciones={opcionesDe(k, todos)} onCambio={v => poner(k, v)} />
        ))}
        <button type="button" className="at-q-btn chico" onClick={() => setMas(m => !m)}><SlidersHorizontal size={14} aria-hidden="true" /> {mas ? 'Menos filtros' : 'Más filtros'}</button>
      </div>
      {enUso > 0 && (
        <div className="ind-uso" role="status">
          <Filter size={14} aria-hidden="true" /> Estás viendo a <b>{vista.length} de {colab(gente.length)}</b>
          {DIMENSIONES.filter(([k]) => filtros[k]).map(([k, label]) => <button key={k} type="button" onClick={() => poner(k, '')} aria-label={`Quitar ${label}: ${filtros[k]}`}>{filtros[k]} <X size={12} aria-hidden="true" /></button>)}
          {enUso > 1 && <button type="button" className="limpia" onClick={() => setFiltros(SIN_FILTROS)}>Quitar todos</button>}
        </div>
      )}

      {!sel.length ? <Vacio Icono={BarChart3} titulo="Todavía no hay datos" desc="Los indicadores aparecen desde el segundo día del primer período." />
        : !listo ? <CargandoMeses hechas={hechas} de={sel.length} />
          : !vista.length ? <Vacio Icono={Users} titulo="Nadie cumple esos filtros" desc="Quita alguno para volver a ver los indicadores." />
            : <>
              <Noticia calc={calc} antes={nombreAntes} rango={nombreRango} varios={!!varios} parcial={parcial} onTema={k => { setTema(k); setDetalle('donde'); escena.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }} />
              <ReconocerAtender ap={ap} vista={vista} sel={selIds} hechos={hechos} hoy={hoy} rango={nombreRango} onPersona={setPersona} />
              <div className="ind-escena" ref={escena}>
                <div className="ind-temas" role="group" aria-label="Elige el tema">
                  {Object.keys(TEMAS).map(k => <Tema key={k} k={k} on={tema === k} valor={cifraDe(k, calc.t)} onClick={() => setTema(k)} />)}
                </div>
                <Portada {...comun} calc={calc} antes={nombreAntes} rango={nombreRango} fechas={fechas} parcial={parcial} onMes={setRango} />
                <Aviso {...comun} meses={selIds} ultimos3={tres} rango={nombreRango} onFiltro={([k, v]) => poner(k, v)} navegar={navegar} />
                <div className="ind-vistas" role="tablist" aria-label="Detalle">
                  {VISTAS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={detalle === k} onClick={() => setDetalle(k)}>{l}</button>)}
                </div>
                {detalle === 'donde' && <div className="ind-fila b"><Comparar {...comun} /><Mas {...comun} anio={varios ? sel : []} rango={nombreRango} onPersona={setPersona} onTodos={() => setDetalle('todos')} /></div>}
                {detalle === 'reparte' && <div className="ind-fila c"><Reparto {...comun} />{tema === 'v' ? <Proximas {...comun} hoy={hoy} /> : <PorDia {...comun} />}</div>}
                {detalle === 'cruce' && <Cruce {...comun} />}
                {detalle === 'todos' && <Tabla {...comun} ultimos3={tres} largo={largo} rango={nombreRango} onPersona={setPersona} onDescargar={descargar} />}
              </div>
            </>}

      {quienes && <Quienes q={quienes} tema={quienes.tema || tema} porId={porId} meses={selIds} hechos={hechos} rango={nombreRango} onCerrar={() => setQuienes(null)} onPersona={g => { setQuienes(null); setPersona(g) }}
        onFiltrar={quienes.filtro && Object.entries(quienes.filtro).some(([k, v]) => filtros[k] !== v) ? () => { setFiltros(f => ({ ...f, ...quienes.filtro })); setQuienes(null) } : null} />}
      {persona && <Persona ap={ap} bajas={bajas} g={persona} meses={doce} sel={selIds} hechos={hechos} rango={nombreRango} onCerrar={() => setPersona(null)} />}
    </div>
  )
}

/* ── EL TEMA: seis cifras que son botones. ── */
const cifraDe = (k, t) => (k === 'x' ? `${num(tasa('x', t))} %` : enCantidad(k, total(k, t)))
function Tema({ k, on, valor, onClick }) {
  const Ico = ICONOS[k]
  return (
    <button type="button" className={`ind-tema tema-${k}${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>
      <i><Ico size={20} aria-hidden="true" /></i><span>{TEMAS[k].t}<b className="val">{valor}</b></span>
    </button>
  )
}

/* La línea chica de los 12 meses de alguien. */
function Linea({ v }) {
  const mx = Math.max(...v) || 1, P = v.map((x, i) => [i / Math.max(1, v.length - 1) * 100, 27 - x / mx * 23])
  const d = P.map(([x, y], i) => { if (!i) return `M${x},${y}`; const [a, b] = P[i - 1], m = (a + x) / 2; return `C${m},${b} ${m},${y} ${x},${y}` }).join('')
  return <svg className="ind-linea" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path className="rell" d={`${d}V30H0Z`} /><path className="tra" d={d} /></svg>
}
const Caras = ({ gente, max = 5, size = 38 }) => <span className="ind-caras">{gente.slice(0, max).map(g => <Avatar key={g.id} persona={g.p} size={size} />)}{gente.length > max && <i style={{ width: size, height: size }}>+{gente.length - max}</i>}</span>
/* Los que más suman en un tema, de mayor a menor. */
const losQueMas = (tema, vista, sel, hechos) => vista.map(g => ({ g, v: total(tema, sumar([g], sel, hechos)) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v)

/* ── LA NOTICIA: Vía cuenta qué mejoró y qué empeoró frente a lo anterior. Se escribe sola, con los filtros puestos.
   Es una franja delgada: lo que importa son los gráficos de abajo. Solo es noticia
   lo que cambió un 5 % o más EN PROPORCIÓN (con más colaboradores hay más faltas, y eso no es noticia), y no por una o dos veces sueltas. ── */
const QUE = {
  f: { t: 'faltas', d: (n, m) => `${num(n)} ${n === 1 ? 'día' : 'días'} ${m} de faltas sin permiso` },
  b: { t: 'bajas médicas', d: (n, m) => `${num(n)} ${n === 1 ? 'día' : 'días'} ${m} de bajas médicas` },
  a: { t: 'llegadas tarde', d: (n, m) => `${num(n, 0)} ${n === 1 ? 'llegada' : 'llegadas'} tarde ${m}` },
  h: { t: 'horas fuera de horario', d: (n, m) => `${num(n, 0)} h ${m} fuera de horario` },
}
function Noticia({ calc: { t, ta, comparando }, antes, rango, varios, parcial, onTema }) {
  const porc = varios || parcial // un mes a medias, o muchos meses, solo se comparan en proporción
  const cambios = ta ? Object.keys(QUE).map(k => { const d = total(k, t) - total(k, ta); const antes = ritmo(k, ta); return { k, d, r: antes ? (ritmo(k, t) - antes) / antes : d > 0 ? 1 : 0 } }).filter(c => Math.abs(c.r) >= 0.05 && (porc || Math.sign(c.r) === Math.sign(c.d)) && Math.abs(c.d) >= (c.k === 'h' ? 5 : 2)).sort((a, b) => a.r - b.r) : []
  const mejor = cambios[0]?.r < 0 ? cambios[0] : null, peor = cambios.at(-1)?.r > 0 ? cambios.at(-1) : null
  const alAnterior = varios ? `a ${antes}` : 'al mes anterior'
  const que = (c, m) => QUE[c.k].d(Math.abs(c.d), m)
  const titulo = mejor && peor ? `Menos ${QUE[mejor.k].t}, más ${QUE[peor.k].t}` : mejor ? `Menos ${QUE[mejor.k].t}` : peor ? `Más ${QUE[peor.k].t}` : ta ? `Todo parecido ${alAnterior}` : `Así ${varios ? 'van los' : parcial ? 'va' : 'fue'} ${rango.toLowerCase()}`
  const foco = peor || mejor
  /* Con varios meses la cantidad de colaboradores cambia mucho: se dice en porcentaje, no en días. */
  const mueve = c => c.k !== 'h' && !total(c.k, t) ? `no hubo ${TEMAS[c.k].t.toLowerCase()}` : `las ${TEMAS[c.k].t.toLowerCase()} ${c.r < 0 ? 'bajaron' : 'subieron'} un ${num(Math.abs(c.r) * 100, 0)} %`
  const frase = foco && porc ? `Frente ${alAnterior}, y en proporción a los días de trabajo, ${[mejor, peor].filter(Boolean).map(mueve).join(' y ')}.` : null
  return (
    <section className="welcome-banner ind-noticia">
      <div className="welcome-left">
        <img src={viaSaludando} alt="" className="welcome-mascot" />
        <div className="welcome-content">
          <h2 className="welcome-title">{titulo}</h2>
          <p className="welcome-sub">{frase ? frase : mejor && peor ? `Hay ${que(mejor, 'menos')} que en ${antes}, pero ${que(peor, 'más')}.`
            : foco ? `Hay ${que(foco, mejor ? 'menos' : 'más')} que en ${antes}.`
              : ta ? 'Ningún tema cambió lo suficiente como para preocuparse.' : comparando ? 'Comparando con lo anterior…' : 'Todavía no hay meses anteriores para comparar.'}</p>
        </div>
      </div>
      {foco && <button type="button" className="ind-ver" onClick={() => onTema(foco.k)}>Ver {TEMAS[foco.k].t.toLowerCase()} <ArrowRight size={15} aria-hidden="true" /></button>}
    </section>
  )
}

/* La tarjeta de todo gráfico: título, qué mide y, a la derecha, su propio selector. */
const Tarjeta = ({ Ico, titulo, sub, der, children, className = '' }) => (
  <section className={`sec-card ind-card ${className}`}>
    <div className="sc-hd">{Ico && <Ico size={16} className="ind-ico" aria-hidden="true" />}<div className="ind-tit"><h3>{titulo}</h3>{sub && <p>{sub}</p>}</div>{der}</div>
    <div className="sc-body">{children}</div>
  </section>
)
const Leyenda = () => <div className="ind-ley">{PARTES.map(([k, l]) => <span key={k}><i className={`c-${k}`} />{l}</span>)}</div>
function Globo({ active, payload, label, filas }) {
  if (!active || !payload?.length) return null
  return <div className="ind-globo"><b>{payload[0].payload.nombre || label}</b>{filas(payload[0].payload).map(([k, a, b]) => <span key={a}>{k && <i className={`c-${k}`} />}{a}<em>{b}</em></span>)}</div>
}

/* UNA COLUMNA: sus partes apiladas con un aire entre ellas, la punta redonda arriba y su rótulo. Todo en una pieza,
   así un mes sin bajas también queda redondo y el rótulo siempre cae en su columna. */
function Columna({ x, y, width, height, payload, partes, rotulo, apagada }) {
  if (!(height > 0)) return null
  const suma = partes.reduce((t, k) => t + payload[k], 0) || 1, R = Math.min(10, width / 2, height)
  const puestas = partes.filter(k => payload[k] > 0)
  const trozos = puestas.map((k, i) => {
    const antes = puestas.slice(0, i).reduce((t, q) => t + payload[q], 0), alto = payload[k] / suma * height
    return { k, y: y + height - antes / suma * height - alto, alto: Math.max(0.5, alto - (i ? 2 : 0)) }
  })
  const id = `col-${partes.join('')}-${Math.round(x)}-${Math.round(y)}-${Math.round(height)}`
  const txt = rotulo?.(payload)
  return (
    <g className="ind-clic">
      <clipPath id={id}><path d={`M${x},${y + height}V${y + R}Q${x},${y} ${x + R},${y}H${x + width - R}Q${x + width},${y} ${x + width},${y + R}V${y + height}Z`} /></clipPath>
      <g clipPath={`url(#${id})`} opacity={apagada?.(payload) ? 0.55 : 1}>{trozos.map(t => <rect key={t.k} x={x} y={t.y} width={width} height={t.alto} fill={`var(--c-${t.k})`} />)}</g>
      {txt && <text x={x + width / 2} y={y - 7} textAnchor="middle" className="ind-rot">{txt}</text>}
    </g>
  )
}

/* ── LA PORTADA: la cifra en grande y sus 12 meses; tocar uno lo pone como período. ── */
const partesDe = tema => (tema === 'x' ? PARTES.map(x => x[0]) : [tema])
const HACEN = { x: 'suman más ausencias', f: 'más faltan sin permiso', b: 'más días de baja tienen', a: 'más llegan tarde', h: 'más se quedan fuera de horario', v: 'más días tienen sin tomar' }
/* CADA TÍTULO SE ENTIENDE SOLO: dice de qué tema habla («Quiénes más», a secas, no decía nada). */
const QUIENES = { x: 'Quiénes faltan más', f: 'Quiénes faltan más sin permiso', b: 'Quiénes tienen más días de baja', a: 'Quiénes llegan tarde más veces', h: 'Quiénes hacen más horas de más', v: 'Quiénes tienen más vacaciones sin tomar' }
const DONDE = { x: 'Dónde faltan más', f: 'Dónde faltan más sin permiso', b: 'Dónde hay más bajas médicas', a: 'Dónde llegan tarde más veces', h: 'Dónde hacen más horas de más', v: 'Dónde hay más vacaciones sin tomar' }
const DIA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const LADO = 34 // el margen a cada lado del gráfico
function Portada({ ap, tema, vista, sel, hechos, t, calc, antes, rango, fechas, parcial, hoy, doce, onMes, abrir }) {
  const { ta, porMes, comparando } = calc
  const dias = !porMes && tema !== 'v' // un solo mes se dibuja día por día; el saldo de vacaciones, siempre por mes
  const datos = useMemo(() => {
    if (dias) {
      const l = porDias(vista, sel[0], hechos), lleno = Math.max(...l.map(x => x.t.prog[0]))
      /* Los días en que casi nadie debía trabajar (domingos, feriados) no se dibujan: uno solo que falte daría 100 %. */
      return l.filter(({ t }) => t.prog[0] > lleno * 0.2 || (tema === 'h' && t.h[0] >= 60)).map(({ iso, t }) => ({ id: iso, nombre: `${DIA[diaSemana(iso) - 1]} ${fmtFecha(iso).slice(0, 5)}`, mes: String(+iso.slice(8)), t, f: tasa('f', t), b: tasa('b', t), p: tasa('p', t), v: tema === 'h' ? total('h', t) : tasa(tema, t) }))
    }
    if (tema === 'v') return (porMes ? porMes.map(x => x.p) : doce).map(p => ({ id: p.id, nombre: p.nombre, mes: mesCorto(p.nombre), v: vista.reduce((s, g) => s + Math.max(0, ap.saldoVacacionesAl(g.id, p.fin < hoy ? p.fin : hoy) || 0), 0) / Math.max(1, vista.length) }))
    return porMes.map(({ p, t }) => ({ id: p.id, nombre: p.nombre, mes: mesCorto(p.nombre), t, f: tasa('f', t), b: tasa('b', t), p: tasa('p', t), v: tasa(tema, t) }))
  }, [dias, porMes, doce, tema, vista, sel, hechos, ap, hoy])
  const dec = ['x', 'f', 'b'].includes(tema) ? 1 : 0
  const enPorc = (sel.length > 1 || parcial) && !['x', 'v'].includes(tema) && ta && ritmo(tema, ta) > 0
  const dif = enPorc ? Math.round((ritmo(tema, t) / ritmo(tema, ta) - 1) * 100) : ta && tema !== 'v' ? +(tema === 'x' ? tasa('x', t) - tasa('x', ta) : total(tema, t) - total(tema, ta)).toFixed(dec) : null
  const Flecha = dif > 0 ? ArrowUp : ArrowDown
  const mas = useMemo(() => losQueMas(tema, vista, sel, hechos), [tema, vista, sel, hechos])
  const nombres = mas.slice(0, 3).map(x => x.g.p.name.split(' ')[0])
  const max = Math.max(...datos.map(d => d.v)), marcado = dias ? (max > 0 ? datos.find(d => d.v === max)?.id : null) : datos.findLast(d => sel.includes(d.id))?.id
  /* Una parte sin ningún día no se dibuja: su línea taparía a la de abajo. */
  const conDatos = partesDe(tema).filter(k => tema !== 'x' || datos.some(d => d[k] > 0)), partes = conDatos.length ? conDatos : ['f'], arriba = partes.at(-1)
  /* Solo dos rótulos: el período elegido (pastilla) y el mes más alto. */
  const punto = ({ cx, cy, payload: d, index }) => {
    const es = d.id === marcado
    if (cy == null || (!es && (dias || !(d.v === max && max > 0)))) return <g key={index} />
    const txt = conUnidad(tema, d.v), w = txt.length * 7.4 + 24
    return <g key={index} className="ind-punto">{es && <><circle cx={cx} cy={cy} r={5.5} /><rect x={cx - w / 2} y={cy - 38} width={w} height={26} rx={13} /></>}<text x={cx} y={cy - (es ? 20.5 : 12)} textAnchor="middle" className={es ? 'on' : ''}>{txt}</text></g>
  }
  /* El mes se saca de dónde se tocó, no del globo: con el dedo el globo llega tarde y daría el mes anterior. */
  const tocar = e => {
    if (dias) return
    const c = e.currentTarget.getBoundingClientRect(), i = Math.round((e.clientX - c.left - LADO) / (c.width - LADO * 2) * (datos.length - 1)); const d = datos[Math.max(0, Math.min(datos.length - 1, i))]; if (d) onMes(d.id) }
  const eje = ({ x, y, payload, index, width }) => <text x={x} y={y + 15} textAnchor="middle" className={`ind-eje${sel.includes(datos[index]?.id) ? ' on' : ''}`}>{width / datos.length < 52 ? payload.value.slice(0, 3) : payload.value}</text>
  return (
    <section className="ind-portada">
      <div className="ind-portada-cab">
        <div>
          <h2>{TEMAS[tema].t}{tema === 'v' ? ' a hoy' : <> · {rango}</>} <small>{tema !== 'v' && fechas}</small></h2>
          <strong>{cifraDe(tema, t)}</strong>
          <p>{tema === 'v' ? <><b>{num(tasa('v', t), 0)} días</b> por colaborador, en promedio</>
            : dif == null ? (comparando ? 'Comparando con lo anterior…' : 'Sin meses anteriores para comparar')
              : !dif ? `Igual que en ${antes}`
                : <><b className={dif > 0 ? 'sube' : 'baja'}><Flecha size={14} strokeWidth={2.6} aria-hidden="true" />{num(Math.abs(dif))}{enPorc ? ' %' : tema === 'x' ? (Math.abs(dif) === 1 ? ' punto' : ' puntos') : tema === 'h' ? ' h' : ''} {dif > 0 ? 'más' : 'menos'}</b> que en {antes}{enPorc && ', en proporción'}</>}</p>
        </div>
        {mas.length > 0 && <button type="button" className="ind-quienes" onClick={() => abrir({ titulo: TEMAS[tema].t, ids: mas.map(x => x.g.id) })} aria-label={`Ver a los ${mas.length} colaboradores`}>
          <Caras gente={mas.slice(0, 3).map(x => x.g)} />
          <span>{nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)} son quienes ${HACEN[tema]}` : `Solo ${nombres[0]}`}</span>
        </button>}
      </div>
      <div className={`ind-graf ind-area${dias ? ' quieta' : ''}`} onClick={tocar}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={datos} margin={{ top: 40, right: LADO, left: LADO, bottom: 0 }}>
            <defs>{partes.map(k => <linearGradient key={k} id={`ind-deg-${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`var(--c-${k})`} stopOpacity={0.55} /><stop offset="1" stopColor={`var(--c-${k})`} stopOpacity={0.08} /></linearGradient>)}</defs>
            <CartesianGrid vertical={false} stroke="var(--ind-rejilla)" strokeDasharray="3 6" />
            <XAxis dataKey="mes" axisLine={false} tickLine={false} interval={0} height={30} tick={eje} />
            <YAxis hide domain={[0, m => m * 1.02 || 1]} />
            <Tooltip cursor={{ stroke: 'var(--c)', strokeDasharray: '4 4' }} content={<Globo filas={d => (tema === 'x'
              ? [...PARTES.map(([k, l]) => [k, l, `${num(total(k, d.t))} días`]), [null, 'Ausentismo', `${num(d.v)} %`]]
              : [[tema, TEMAS[tema].corto, conUnidad(tema, d.v)], ...(tema === 'v' || (dias && tema === 'h') ? [] : [[null, 'En total', enCantidad(tema, total(tema, d.t))]])])} />} />
            {partes.map(k => <Area key={k} dataKey={tema === 'x' ? k : 'v'} stackId="1" type="monotone" stroke={`var(--c-${k})`} strokeWidth={2.6} fill={`url(#ind-deg-${k})`} isAnimationActive={false} activeDot={{ r: 4 }} dot={k === arriba ? punto : false} />)}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="ind-pie"><span>{dias ? `Día por día. ${tema === 'h' ? 'Horas de más de todos.' : TEMAS[tema].mide}` : `${TEMAS[tema].mide} Toca un mes para verlo.`}</span>{tema === 'x' && <Leyenda />}{!porMes && tema !== 'v' && <button type="button" className="chip-link" onClick={() => onMes('u12')}>Ver 12 meses</button>}</div>
    </section>
  )
}

/* ── EL AVISO: lo que conviene saber del tema elegido, con lo que se está viendo. ── */
function Aviso({ tema, vista, meses, ultimos3, hechos, t, filtros, abrir, onFiltro, navegar }) {
  const h = useMemo(() => {
    const x = hallazgos({ gente: vista, meses, ultimos3, hechos, t, dimsFijas: Object.keys(filtros).filter(k => filtros[k]) }).find(q => q.tema === tema)
    /* Con un solo mes no se sabe quién falta seguido: se avisa de quienes ya faltaron 2 días o más. */
    const faltones = !x && tema === 'f' ? losQueMas('f', vista, meses, hechos).filter(q => q.v >= 2 * meses.length) : []
    if (faltones.length) return { cifra: faltones.length, titulo: `${faltones.length === 1 ? 'faltó' : 'faltaron'} sin permiso 2 días o más`, detalle: `Quien más faltó suma ${enCantidad('f', faltones[0].v)}.`, ids: faltones.map(q => q.g.id) }
    const conBaja = !x && tema === 'b' ? losQueMas('b', vista, meses, hechos) : []
    return conBaja.length ? { cifra: conBaja.length, titulo: conBaja.length === 1 ? 'estuvo de baja médica' : 'estuvieron de baja médica', detalle: `Quien más días tuvo suma ${enCantidad('b', conBaja[0].v)}.`, ids: conBaja.map(q => q.g.id) } : x
  }, [tema, vista, meses, ultimos3, hechos, t, filtros])
  if (!h) return <section className="ind-aviso"><p>Nada fuera de lo normal en este tema.</p></section>
  const ir = { h: ['Ir a Horas extra', '/asistencia-pro/horas-extra'], v: ['Ir a Vacaciones', '/asistencia-pro/vacaciones'] }[tema]
  const orden = h.ids && losQueMas(tema, vista.filter(g => h.ids.includes(g.id)), meses, hechos).map(q => q.g)
  return (
    <button type="button" className="ind-aviso" onClick={() => (h.filtro ? onFiltro(h.filtro) : abrir({ titulo: TEMAS[tema].t, ids: h.ids, ir: ir && { t: ir[0], a: () => navegar(ir[1]) } }))}>
      <b>{h.cifra}</b><strong>{h.titulo}</strong><span>{h.detalle}</span>
      {orden?.length > 0 && <Caras gente={orden} max={4} size={32} />}
      <em>{h.filtro ? 'Ver solo este grupo' : 'Ver quiénes'} <ArrowRight size={14} aria-hidden="true" /></em>
    </button>
  )
}

/* ── QUIÉNES SUMAN MÁS en el tema: los seis primeros, con sus 12 meses. ── */
function Mas({ ap, tema, vista, sel, hechos, anio, rango, onPersona, onTodos }) {
  const lista = useMemo(() => losQueMas(tema, vista, sel, hechos), [tema, vista, sel, hechos])
  const serie = g => anio.map(m => (tema === 'v' ? Math.max(0, ap.saldoVacacionesAl(g.id, m.fin) || 0) : total(tema, sumar([g], [m.id], hechos))))
  return (
    <Tarjeta Ico={Users} titulo={QUIENES[tema]} sub={tema === 'v' ? 'Días que les quedan por tomar, hasta hoy' : tema === 'x' ? `Días de ausencia, ${rango}` : rango}>
      {lista.length ? <div className={`ind-podio${anio.length > 1 ? '' : ' corto'}`}>{lista.slice(0, 6).map(({ g, v }) => (
        <button key={g.id} type="button" onClick={() => onPersona(g)}><Avatar persona={g.p} size={40} /><span><b>{g.p.name}</b><small>{g.demo.regional}</small></span>{anio.length > 1 && <Linea v={serie(g)} />}<em>{enCantidad(tema, v)}</em></button>
      ))}</div> : <p className="ind-nada">Nadie, en este período.</p>}
      <div className="ind-pie"><button type="button" className="chip-link" onClick={onTodos}>Ver a todos</button></div>
    </Tarjeta>
  )
}

const SelDim = ({ valor, onCambio, menos = [], aria }) => <Filtro valor={valor} ancho={142} aria={aria} onCambio={onCambio} opciones={DIMENSIONES.filter(([k]) => !menos.includes(k)).map(([k, l]) => ({ valor: k, etiqueta: l }))} />

/* ── COMPARAR: el tema por el dato demográfico que se elija, con el promedio marcado. ── */
function Comparar({ tema, vista, sel, hechos, t, abrir }) {
  const [dim, setDim] = useState('area')
  const [todo, setTodo] = useState(false)
  const filas = useMemo(() => valoresDe(vista, dim).map(x => { const g = vista.filter(q => q.demo[dim] === x.valor), s = sumar(g, sel, hechos); return { ...x, g, s, v: tasa(tema, s) } })
    .sort((a, b) => (['edad', 'antiguedad'].includes(dim) ? 0 : b.v - a.v)), [vista, dim, sel, hechos, tema])
  const medio = tasa(tema, t), tope = Math.max(...filas.map(f => f.v)), mx = Math.max(medio, tope) || 1
  const ver = todo ? filas : filas.slice(0, VISIBLES)
  return (
    <Tarjeta Ico={Layers} titulo={DONDE[tema]} sub={tema === 'v' ? 'Días por colaborador, en promedio' : tema === 'h' ? 'Horas por colaborador, al mes' : 'Por cada 100 días de trabajo'} der={<SelDim valor={dim} onCambio={d => { setDim(d); setTodo(false) }} aria="Comparar por" />}>
      <div className="ind-barras" style={{ '--medio': medio / mx }}>
        {ver.map(f => (
          <button key={f.valor} type="button" onClick={() => abrir({ titulo: f.valor, ids: f.g.map(g => g.id), filtro: { [dim]: f.valor } })} title={`${f.valor}: ${conUnidad(tema, f.v)} · ${enCantidad(tema, total(tema, f.s))} en total`}>
            <span className="nom"><b>{f.valor}</b><small>{colab(f.n)}</small></span>
            <span className="pista">{(tema === 'x' ? PARTES.map(([k]) => [k, tasa(k, f.s)]) : [[tema, f.v]]).map(([k, v]) => v > 0 && <i key={k} className={`c-${k}${tema !== 'x' && f.v < tope ? ' suave' : ''}`} style={{ width: `${v / mx * 100}%` }} />)}</span>
            <span className="v">{conUnidad(tema, f.v)}</span>
          </button>
        ))}
      </div>
      <div className="ind-pie"><span className="ind-marca" /> Promedio: <b>{conUnidad(tema, medio)}</b>{filas.length > VISIBLES && <button type="button" className="chip-link" onClick={() => setTodo(x => !x)}>{todo ? 'Ver menos' : `Ver los ${filas.length}`}</button>}</div>
    </Tarjeta>
  )
}

/* ── EL REPARTO: por qué faltaron, cuánto está aprobado o cuántos hay en cada tramo, según el tema. ── */
const TRAMOS_A = [[0.0001, 'Ninguna'], [3.0001, 'Hasta 3 al mes'], [6, 'Entre 3 y 6 al mes'], [Infinity, '6 o más al mes']]
const TRAMOS_V = [[15.0001, 'Hasta 15 días'], [30.0001, '16 a 30 días'], [60.0001, '31 a 60 días'], [Infinity, 'Más de 60 días']]
function Reparto({ tema, vista, sel, hechos, t, abrir }) {
  if (tema === 'a' || tema === 'v') {
    const tramos = tema === 'a' ? TRAMOS_A : TRAMOS_V
    const val = g => (tema === 'v' ? g.saldo : total('a', sumar([g], sel, hechos)) / sel.length)
    const filas = tramos.map(([hasta, l], i) => ({ l, g: vista.filter(g => { const v = val(g); return v < hasta && (i === 0 || v >= tramos[i - 1][0]) }) }))
    const mx = Math.max(1, ...filas.map(f => f.g.length))
    return (
      <Tarjeta Ico={Users} titulo={tema === 'a' ? 'Cuántas veces llegó tarde cada uno' : 'Cuántos días sin tomar tiene cada uno'} sub={tema === 'a' && sel.length > 1 ? 'Cantidad de colaboradores, según su promedio' : 'Cantidad de colaboradores'}>
        <div className="ind-barras sinmedio">
          {filas.map(f => <button key={f.l} type="button" disabled={!f.g.length} onClick={() => abrir({ titulo: f.l, ids: f.g.map(g => g.id) })}><span className="nom"><b>{f.l}</b></span><span className="pista"><i className={`c-${tema}`} style={{ width: `${f.g.length / mx * 100}%` }} /></span><span className="v">{f.g.length}</span></button>)}
        </div>
      </Tarjeta>
    )
  }
  const partes = tema === 'h'
    ? [['h', 'Sin aprobar', Math.max(0, total('h', t) - t.ha / 60)], ['ok', 'Aprobadas', t.ha / 60]]
    : PARTES.map(([k, l]) => [k, l, total(k, t)])
  const todo = partes.reduce((s, x) => s + x[2], 0)
  const conEso = k => vista.filter(g => { const s = sumar([g], sel, hechos); return k === 'ok' ? s.ha > 0 : k === 'h' ? total('h', s) - s.ha / 60 > 0 : total(k, s) > 0 }).map(g => g.id)
  const motivos = Object.entries(t.mot).filter(([k]) => k !== 'Baja médica').sort((a, b) => b[1] - a[1])
  const datos = partes.filter(x => x[2] > 0).map(([k, l, v]) => ({ k, nombre: l, v }))
  return (
    <Tarjeta Ico={Dona} titulo={tema === 'h' ? 'Cuántas están aprobadas' : 'Por qué faltaron'} sub={tema === 'h' ? 'Horas de más del período' : 'Días de ausencia del período'}>
      {todo > 0 ? <>
        <div className="ind-dona">
          <div className="donut-wrap" style={{ width: 138, height: 138, flexShrink: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={datos} dataKey="v" nameKey="nombre" innerRadius={45} outerRadius={67} cornerRadius={5} paddingAngle={datos.length > 1 ? 3 : 0} strokeWidth={0} isAnimationActive={false}>
                  {datos.map(d => <Cell key={d.k} fill={`var(--c-${d.k})`} fillOpacity={['f', 'b'].includes(tema) && d.k !== tema ? 0.35 : 1} />)}
                </Pie>
                <Tooltip content={<Globo filas={d => [[d.k, `${num(d.v / todo * 100, 0)} %`, tema === 'h' ? `${num(d.v)} h` : `${num(d.v)} días`]]} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><div className="donut-center-val" style={{ fontSize: 22 }}>{num(todo, 0)}</div><div className="donut-center-lbl">{tema === 'h' ? 'horas' : 'días'}</div></div>
          </div>
          <div className="donut-legend" style={{ flex: 1, marginTop: 0 }}>
            {partes.map(([k, l, v]) => <button key={k} type="button" className="donut-legend-item donut-legend-item--clickable" onClick={() => abrir({ titulo: l, ids: conEso(k), tema: k === 'p' ? 'x' : k === 'ok' ? 'h' : k })}><span className={`donut-legend-dot c-${k}`} /><span className="donut-legend-label">{l}</span><span className="donut-legend-val">{num(v)}</span></button>)}
          </div>
        </div>
        {tema !== 'h' && motivos.length > 0 && <div className="ind-pie">Permisos: {motivos.slice(0, 4).map(([k, v]) => `${k} (${num(v)})`).join(', ')}{motivos.length > 4 && ' y otros'}.</div>}
      </> : <p className="ind-nada">Sin días de ausencia en este período.</p>}
    </Tarjeta>
  )
}

/* ── QUÉ DÍA DE LA SEMANA ── */
function PorDia({ tema, t }) {
  const datos = DIAS.map((d, i) => ({ dia: d, f: tasa('f', t, i), p: tasa('p', t, i), b: tasa('b', t, i), v: tema === 'h' ? t.h[i] / 60 : tasa(tema, t, i), hay: t.prog[i] > t.prog.reduce((s, x) => s + x, 0) * 0.02 || (tema === 'h' && t.h[i] >= 60) })).filter(d => d.hay)
  const mx = Math.max(...datos.map(d => d.v))
  const rotulo = d => (d.v === mx && mx > 0 ? (tema === 'h' ? `${num(mx, 0)} h` : conUnidad(tema, mx)) : null)
  return (
    <Tarjeta Ico={CalendarDays} titulo="Qué día de la semana" sub={tema === 'h' ? 'Total de horas de más' : TEMAS[tema].t}>
      <div className="ind-graf" style={{ flex: '1 1 170px', minHeight: 170 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 24, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="dia" axisLine={false} tickLine={false} interval={0} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis hide domain={[0, m => m || 1]} />
            <Tooltip cursor={{ fill: 'var(--surface-hover)' }} content={<Globo filas={d => [...(tema === 'x' ? PARTES.map(([k, l]) => [k, l, conUnidad('x', d[k])]) : []), [tema === 'x' ? null : tema, TEMAS[tema].corto, tema === 'h' ? `${num(d.v)} h` : conUnidad(tema, d.v)]]} />} />
            <Bar dataKey="v" maxBarSize={30} isAnimationActive={false}
              shape={q => <Columna {...q} payload={{ ...q.payload, [tema]: tema === 'x' ? 0 : q.payload.v }} partes={partesDe(tema)} rotulo={rotulo} apagada={d => tema !== 'x' && d.v !== mx} />} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Tarjeta>
  )
}

/* Con Vacaciones no hay «qué día»: importa quién sale pronto. */
function Proximas({ ap, vista, hoy }) {
  const estan = new Map(vista.map(g => [g.id, g]))
  const lista = ap.solicitudes.filter(s => s.tipo === 'vacacion' && ['pendiente', 'aprobado', 'programada'].includes(s.estado) && (s.hasta || s.desde) >= hoy && s.desde <= sumarDias(hoy, 90) && estan.has(s.colabId)).sort((a, b) => a.desde.localeCompare(b.desde))
  const TXT = { pendiente: ['Por aprobar', 'ambar'], aprobado: ['Aprobada', 'verde'], programada: ['Programada', 'gris'] }
  return (
    <Tarjeta Ico={Palmtree} titulo="Quiénes salen pronto" sub="Vacaciones de los próximos 90 días">
      {lista.length ? <div className="ind-lista">{lista.slice(0, 4).map(s => <div key={s.id}><PersonaCelda persona={estan.get(s.colabId).p} sub={`${fmtFecha(s.desde).slice(0, 5)} al ${fmtFecha(s.hasta || s.desde).slice(0, 5)}`} /><Etiqueta tono={TXT[s.estado][1]}>{TXT[s.estado][0]}</Etiqueta></div>)}{lista.length > 4 && <p className="ind-pie">Y {lista.length - 4} más en Vacaciones.</p>}</div>
        : <p className="ind-nada">Nadie tiene vacaciones en los próximos 90 días.</p>}
    </Tarjeta>
  )
}

/* ── EL CRUCE: dos datos demográficos a la vez. Más color = más alto. ── */
function Cruce({ tema, vista, sel, hechos, abrir }) {
  const [a, setA] = useState('area')
  const [b, setB] = useState('antiguedad')
  const [todo, setTodo] = useState(false)
  const { filas, cols, celdas, mx } = useMemo(() => {
    const filas = valoresDe(vista, a), cols = valoresDe(vista, b), celdas = new Map()
    let mx = 0
    for (const f of filas) for (const c of cols) {
      const g = vista.filter(q => q.demo[a] === f.valor && q.demo[b] === c.valor)
      if (!g.length) continue
      const v = tasa(tema, sumar(g, sel, hechos)); mx = Math.max(mx, v)
      celdas.set(`${f.valor}|${c.valor}`, { g, v })
    }
    return { filas, cols, celdas, mx }
  }, [vista, a, b, sel, hechos, tema])
  const ver = todo ? filas : filas.slice(0, 10)
  return (
    <Tarjeta Ico={Grid3x3} titulo="Cruzar dos datos" sub={`${TEMAS[tema].t}. Cuanto más fuerte el color, más alto. Toca una celda para ver quiénes son.`}
      der={<div className="ind-dos"><SelDim valor={a} onCambio={setA} menos={[b]} aria="Filas" /><span>por</span><SelDim valor={b} onCambio={setB} menos={[a, 'cargo']} aria="Columnas" /></div>}>
      <div className="ind-cruce">
        <table>
          <thead><tr><th>{DIMENSIONES.find(x => x[0] === a)[1]}</th>{cols.map(c => <th key={c.valor}>{c.valor}</th>)}</tr></thead>
          <tbody>{ver.map(f => <tr key={f.valor}><th scope="row">{f.valor}</th>{cols.map(c => {
            const x = celdas.get(`${f.valor}|${c.valor}`)
            return <td key={c.valor}>{x ? <button type="button" style={{ '--n': `${mx ? Math.round(6 + x.v / mx * (tema === 'x' ? 32 : 54)) : 6}%` }} onClick={() => abrir({ titulo: `${f.valor} · ${c.valor}`, ids: x.g.map(g => g.id), filtro: { [a]: f.valor, [b]: c.valor } })}><b>{conUnidad(tema, x.v)}</b><small>{colab(x.g.length)}</small></button> : <span>—</span>}</td>
          })}</tr>)}</tbody>
        </table>
      </div>
      <div className="ind-pie">Con pocos colaboradores, uno solo mueve mucho la cifra: mírala junto con la cantidad.{filas.length > 10 && <button type="button" className="chip-link" onClick={() => setTodo(x => !x)}>{todo ? 'Ver menos' : `Ver los ${filas.length}`}</button>}</div>
    </Tarjeta>
  )
}

/* ── LOS COLABORADORES: todo junto, ordenable por cualquier columna. ── */
const COLS = [['f', 'Sin permiso'], ['b', 'Baja médica'], ['p', 'Permisos'], ['a', 'Llegadas tarde'], ['h', 'Horas de más'], ['v', 'Vacaciones']]
const celda = (k, v) => (!v ? <span className="ap-cero">0</span> : k === 'h' ? `${num(v)} h` : num(v, k === 'v' ? 0 : 1))
function Tabla({ tema, vista, sel, hechos, ultimos3, largo, rango, onPersona, onDescargar }) {
  const [busca, setBusca] = useState('')
  const [grupo, setGrupo] = useState('')
  const [orden, setOrden] = useState(null) // { k, sube }; sin elegir, sigue al tema
  const o = orden || { k: tema === 'x' ? 'f' : tema, sube: false }
  const filas = useMemo(() => vista.map(g => { const t = sumar([g], sel, hechos); return { g, ...Object.fromEntries(COLS.map(([k]) => [k, total(k, t)])) } }), [vista, sel, hechos])
  const seguidos = useMemo(() => new Set(faltanSeguido(vista, ultimos3, hechos).map(g => g.id)), [vista, ultimos3, hechos])
  const GRUPOS = { seg: f => seguidos.has(f.g.id), tar: f => f.a / largo >= TARDES_AVISO, vac: f => f.v > DIAS_VACACION_AVISO, baj: f => f.b > 0 }
  const cuenta = k => filas.filter(GRUPOS[k]).length
  const q = busca.trim()
  const lista = filas.filter(f => (!grupo || GRUPOS[grupo](f)) && (!q || coincide(`${f.g.p.name} ${f.g.p.codigo || ''}`, q)))
    .sort((x, y) => (o.k === 'n' ? x.g.p.name.localeCompare(y.g.p.name, 'es') : x[o.k] - y[o.k]) * (o.sube ? 1 : -1) || x.g.p.name.localeCompare(y.g.p.name, 'es'))
  const Th = ({ k, children, num: n }) => <th className={n ? 'num' : ''} aria-sort={o.k === k ? (o.sube ? 'ascending' : 'descending') : 'none'}><button type="button" className={`ind-orden${o.k === k ? ' on' : ''}`} onClick={() => setOrden({ k, sube: o.k === k ? !o.sube : k === 'n' })}>{children}{o.k === k && (o.sube ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />)}</button></th>
  return (
    <Tarjeta Ico={Users} titulo="Colaboradores" sub={`${rango}. Vacaciones, a hoy. Toca a alguien para ver sus 12 meses.`} className="ind-tabla" der={<button type="button" className="at-q-btn chico ind-baja" onClick={onDescargar}><Download size={14} aria-hidden="true" /> Descargar</button>}>
      <div className="ind-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={grupo} ph="Todos" aria="Mostrar" ancho={280} onCambio={setGrupo} opciones={[
          { valor: '', etiqueta: 'Todos los colaboradores' }, ...(ultimos3.length ? [{ valor: 'seg', etiqueta: `Faltaron 3 meses seguidos (${cuenta('seg')})` }] : []), { valor: 'tar', etiqueta: `${TARDES_AVISO} llegadas tarde o más al mes (${cuenta('tar')})` },
          { valor: 'baj', etiqueta: `Con baja médica (${cuenta('baj')})` }, { valor: 'vac', etiqueta: `Más de ${DIAS_VACACION_AVISO} días de vacación (${cuenta('vac')})` },
        ]} />
      </div>
      <TablaPaginada lista={lista} clave={`${q}|${grupo}|${o.k}|${o.sube}|${sel}|${vista.length}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Users} titulo="Nadie coincide" desc="Prueba con otro nombre u otro grupo." />}>
        {ver => <table className="as-table ap-tabla">
          <thead><tr><Th k="n">Colaborador</Th><th>Área</th>{COLS.map(([k, l]) => <Th key={k} k={k} num>{l}</Th>)}</tr></thead>
          <tbody>{ver.map(f => <tr key={f.g.id} className="ap-clic" onClick={() => onPersona(f.g)}>
            <td><PersonaCelda persona={f.g.p} sub={f.g.p.cargo} onClick={() => onPersona(f.g)} /></td><td>{f.g.demo.area}</td>
            {COLS.map(([k]) => <td key={k} className={`num${o.k === k ? ' ind-col' : ''}`}>{celda(k, f[k])}</td>)}
          </tr>)}</tbody>
        </table>}
      </TablaPaginada>
    </Tarjeta>
  )
}

/* ── QUIÉNES SON ── */
function Quienes({ q, tema, porId, meses, hechos, rango, onCerrar, onPersona, onFiltrar }) {
  const lista = q.ids.map(id => porId.get(id)).filter(Boolean).map(g => ({ g, v: total(tema, sumar([g], meses, hechos)) })).sort((a, b) => b.v - a.v)
  return (
    <Modal titulo={q.titulo} Icono={Users} ancho={600} onCerrar={onCerrar} pie={<>
      <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>
      {q.ir && <button type="button" className="pl-btn-save" onClick={q.ir.a}>{q.ir.t}</button>}
      {onFiltrar && <button type="button" className="pl-btn-save" onClick={onFiltrar}>Ver solo este grupo</button>}
    </>}>
      <p className="ind-modal-sub">{colab(lista.length)} · {TEMAS[tema].t}{tema === 'v' ? ', a hoy' : `, ${rango}`}</p>
      <TablaPaginada lista={lista} clave={q.titulo} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Users} titulo="No hay nadie" desc="En este período no hay casos." />}>
        {ver => <table className="as-table ap-tabla"><thead><tr><th>Colaborador</th><th>Regional</th><th className="num">{TEMAS[tema].corto}</th></tr></thead>
          <tbody>{ver.map(({ g, v }) => <tr key={g.id} className="ap-clic" onClick={() => onPersona(g)}><td><PersonaCelda persona={g.p} sub={`${g.p.cargo} · ${g.demo.area}`} onClick={() => onPersona(g)} /></td><td>{g.demo.regional}</td><td className="num">{v ? enCantidad(tema, v) : <span className="ap-cero">0</span>}</td></tr>)}</tbody></table>}
      </TablaPaginada>
    </Modal>
  )
}

/* ── UNA PERSONA: sus cifras y sus 12 meses. Nunca el diagnóstico: solo los días. ── */
function Persona({ ap, bajas, g, meses, sel, hechos, rango, onCerrar }) {
  const t = sumar([g], sel, hechos)
  /* Sus 12 meses se calculan aquí, solo para esta persona. */
  const suyos = useMemo(() => { const s = new Map(ap.solicitudes.map(x => [x.id, x])); return meses.map(m => ({ m, t: sumar([g], [m.id], new Map([[m.id, new Map([[g.id, hechoDe(ap, m, g.p, bajas, s)]])]])) })) }, [ap, bajas, g, meses])
  const serie = k => suyos.map(x => ({ m: x.m, v: total(k, x.t) }))
  return (
    <Modal titulo="Sus indicadores" Icono={BarChart3} ancho={640} onCerrar={onCerrar} pie={<button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>}>
      <div className="ind-persona">
        <PersonaCelda persona={g.p} size={44} />
        <div className="ind-datos">{DIMENSIONES.filter(([k]) => !['cargo', 'sucursal'].includes(k) && g.demo[k] !== SIN_DATO).map(([k, l]) => <span key={k}>{l}<b>{g.demo[k]}</b></span>)}</div>
        <table className="ind-meses">
          <thead><tr><th /><th className="num">{rango}</th><th>Sus {meses.length} meses</th></tr></thead>
          <tbody>
            {[['f', 'Faltas sin permiso'], ['b', 'Bajas médicas'], ['p', 'Permisos'], ['a', 'Llegadas tarde'], ['h', 'Horas de más']].map(([k, l]) => {
              const s = serie(k), mx = Math.max(...s.map(x => x.v)) || 1
              return <tr key={k}><th scope="row">{l}</th><td className="num">{enCantidad(k, total(k, t))}</td><td><span className="ind-mini">{s.map(x => <i key={x.m.id} className={x.v ? `c-${k}` : ''} style={{ height: x.v ? `${Math.max(12, x.v / mx * 100)}%` : 3 }} title={`${x.m.nombre}: ${enCantidad(k, x.v)}`} />)}</span></td></tr>
            })}
            <tr><th scope="row">Vacaciones sin tomar</th><td className="num">{enCantidad('v', g.saldo)}</td><td className="dc-muted">A hoy</td></tr>
          </tbody>
        </table>
      </div>
    </Modal>
  )
}

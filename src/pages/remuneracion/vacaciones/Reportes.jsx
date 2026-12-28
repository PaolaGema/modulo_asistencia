import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ORIGEN_VAC, dec, enVer, kardex, porGestion, r5 } from '../../../data/remuneracion/vacaciones'
import { descargarXLSX, imprimirPDF } from '../../../data/remuneracion/descargas'
import { AnioCalendario, AyudaVer, Chip, KardexTabla, Miga, RAIZ, VerEn, fechasTxt, fk, fm, ft, hoyArchivo, imprimirNodo, numPap, rango, useVac, useVer, vDisp, vGan, Foto } from './comunes'
import { HojaKardexDoc, filasExcelKardex } from './HojaKardex'
import { PapeletaHoja } from './Papeleta'
import { anioPlanDe } from './Programacion'
import '../remuneracion.css'
import './vacaciones.css'

/* VACACIONES › REPORTES (aviso 23): los del Salar (Asistencia › Reportes › Vacaciones), ordenados y con
   nombres que dicen qué traen. Cada uno es una pantalla: filtros arriba, vista previa en tabla y la
   descarga en Excel o PDF. Los días respetan «Ver en» y los decimales de la Configuración; el dinero,
   siempre exacto. */

export const REPORTES = [
  ['saldos', 'Saldos a una fecha', 'El saldo de cada persona a la fecha de corte, con o sin el detalle por gestión.', 'Excel · PDF', 'Saldos generales y Saldos por gestión'],
  ['kardex', 'Kárdex por persona', 'La hoja de cada persona: gestiones, ganados, utilizados, disponibles y sus vacaciones. Una o todas (una hoja por persona).', 'PDF · Excel', 'Kárdex de colaborador'],
  ['tomadas', 'Vacaciones en un período', 'Todas las vacaciones que caen entre dos fechas, con estado, origen y retorno.', 'Excel', 'Base de datos de vacaciones efectivas y programadas'],
  ['cronograma', 'Cronograma', 'Quién sale cada mes, por unidad, para planificar coberturas.', 'PDF · Excel', 'Cronograma'],
  ['plan', 'Cumplimiento del plan', 'Lo programado frente a lo tomado, con semáforo, por unidad o por persona.', 'Excel · PDF', 'Ejecución de vacaciones planificadas'],
  ['provision', 'Valor de los saldos', 'Cuánto valen hoy los saldos (saldo × haber ÷ 30), para contabilidad y la provisión.', 'Excel', '— (en el Salar es un parámetro: provisión 8,33 %)'],
  ['papeletas', 'Papeletas', 'Las papeletas de vacación de un período, listas para imprimir y firmar.', 'PDF', 'Formulario «Solicitud de vacación»'],
]
const ARCHIVO = {
  saldos: 'Una fila por persona: nombre, unidad, cargo, ingreso, gestión en curso, ganados, tomados, por tomar, saldo, pedidos y valor (Bs). Con «detalle por gestión», una fila por gestión debajo. Arriba: empresa, fecha de corte y cómo se muestran los días.',
  kardex: 'Por persona: datos, resumen, la tabla de gestiones (ganados, utilizados, disponibles), sus vacaciones con estado y origen, y los ajustes. El PDF trae una línea para la firma de la persona y de RRHH. En Excel, una hoja por persona.',
  tomadas: 'Una fila por vacación: persona, unidad, tipo, desde, hasta, retorno, días, origen, estado, N° de papeleta y comentario.',
  cronograma: 'Una fila por persona y una columna por mes, con los días de vacación de cada mes.',
  plan: 'Por unidad o por persona: días programados, días tomados, porcentaje y color del semáforo. Al pie, el total de la empresa.',
  provision: 'Una fila por persona: saldo en duodécimas, haber básico y valor del saldo (Bs). Total de la empresa. Siempre con lo exacto, aunque se elija días enteros.',
  papeletas: 'Una papeleta por vacación (por duplicado si así está configurado), con duodécimas y el detalle por gestión según la Configuración.',
}

export default function Reportes() {
  const navigate = useNavigate()
  return (
    <div className="content-scroll vc">
      <Miga items={[['Reportes']]} />
      <div className="vc-cabeza"><div><h1 className="pl-title">Reportes de vacaciones</h1><p className="pl-subtitle">Cada reporte se ve en pantalla con sus filtros y se descarga en Excel o PDF. Los días salen en duodécimas o en días enteros, según se elija en el reporte (de entrada, lo que diga la Configuración).</p></div></div>
      <div className="vc-tw"><table>
        <thead><tr><th>Reporte</th><th>Qué trae</th><th>Formatos</th><th>En el Salar</th><th /></tr></thead>
        <tbody>{REPORTES.map(([k, t, d, f, s]) => <tr key={k} className="clic" onClick={() => navigate(`${RAIZ}/reportes/${k}`)}><td style={{ minWidth: 220 }}><b style={{ fontWeight: 600 }}>{t}</b></td><td style={{ fontSize: 12.5 }}>{d}</td><td className="vc-org">{f}</td><td className="vc-org">{s}</td><td className="vc-tenue" style={{ whiteSpace: 'nowrap' }}>Abrir ›</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}

/* Los días con los decimales de los reportes (Configuración › B): 5, 2 o días enteros. */
const conDec = (n, k, ver, cfg, tipo = 'saldo') => {
  if (ver === 'duo' && cfg.decReportes === '2') return dec(tipo === 'saldo' ? n : n, 2)
  return tipo === 'saldo' ? fk(n, k, ver) : fm(n, ver)
}

export function Reporte() {
  const { clave } = useParams()
  const [sp] = useSearchParams()
  const V = useVac()
  const { gente, porPersona, kdx, vacs, movs, ajustes, cfg, hoy, empresa } = V
  const verIni = cfg.decReportes === '0' ? 'ent' : 'duo'
  const [verU] = useVer(cfg)
  const [ver, setVer] = useState(verU === 'ent' ? 'ent' : verIni)
  const anioHoy = Number(hoy.slice(0, 4))
  const [rf, setRf] = useState({ unidad: '', gestion: false, corte: hoy, persona: 0, desde: `${anioHoy}-01-01`, hasta: `${anioHoy}-12-31`, estado: '', origen: '', modo: 'unidad', anio: anioPlanDe(hoy), periodo: Number(sp.get('anio')) || anioPlanDe(hoy), amarillo: cfg.semAmarillo, verde: cfg.semVerde })
  const set = c => setRf(prev => ({ ...prev, ...c }))
  const ref = useRef(null)
  const def = REPORTES.find(r => r[0] === clave)
  if (!def) return <Navigate to={`${RAIZ}/reportes`} replace />
  const [, titulo, desc, formatosTxt] = def
  const formatos = formatosTxt.split(' · ')
  const unidades = [...new Set(gente.map(g => g.unidad))].sort()
  const lista = gente.filter(g => !rf.unidad || g.unidad === rf.unidad)
  const emp = empresa?.razonSocial || empresa?.nombre || ''
  const verTxt = ver === 'duo' ? `duodécimas (${cfg.decReportes === '2' ? '2' : '5'} decimales)` : 'días enteros'
  const fUni = <select value={rf.unidad} onChange={e => set({ unidad: e.target.value })}><option value="">Todas las unidades</option>{unidades.map(u => <option key={u}>{u}</option>)}</select>
  const fPer = <><label>Desde <input type="date" value={rf.desde} onChange={e => set({ desde: e.target.value })} /></label><label>Hasta <input type="date" value={rf.hasta} onChange={e => set({ hasta: e.target.value })} /></label></>
  let filtros = null, cuerpo = null, bajar = {}

  if (clave === 'saldos') {
    // A una fecha de corte: el kárdex a ese día (hoy, con lo aprobado por tomar, como en Saldos).
    const filas = lista.map(g => ({ g, k: rf.corte === hoy ? kdx.get(g.p.id) : kardex(g.p, movs, rf.corte, cfg) }))
    filtros = <><label>Fecha de corte <input type="date" value={rf.corte} max={hoy} onChange={e => set({ corte: e.target.value || hoy })} /></label>{fUni}<label><input type="checkbox" checked={rf.gestion} onChange={e => set({ gestion: e.target.checked })} /> Detalle por gestión</label><VerEn ver={ver} setVer={setVer} /></>
    const tit = ['Colaborador', 'Unidad', 'Cargo', 'Ingreso', 'Gestión', 'Ganados', 'Tomados', 'Por tomar', 'Saldo', 'Pedidos', 'Valor (Bs)']
    const fila = ({ g, k }) => [g.p.name, g.unidad, g.p.cargo, ft(k.ingreso), k.enCurso ? `${k.enCurso.n}.ª` : '']
    const base = `Saldos de vacaciones al ${hoyArchivo(rf.corte)}`
    bajar = {
      Excel: () => descargarXLSX(`${base}.xlsx`, tit, filas.flatMap(({ g, k }) => [[...fila({ g, k }), k.ganados + k.extra, k.tomados, k.porTomar, k.saldo, k.pedidos, Math.round(Math.max(0, k.saldo) * g.haber / 30 * 100) / 100],
        ...(rf.gestion ? porGestion(k).filas.map(f => ['', '', `${rango(f)} · ${f.n}.ª gestión`, '', '', f.gan, f.uso, '', f.disp, '', '']) : [])]), { hoja: 'Saldos', numericas: new Set([5, 6, 7, 8, 9, 10]), arriba: [[emp], [`Saldos de vacaciones al ${ft(rf.corte)} · números exactos`]] }),
      PDF: () => imprimirPDF({ titulo: `Saldos de vacaciones al ${ft(rf.corte)}`, subtitulo: `${emp} · días en ${verTxt}${rf.unidad ? ` · ${rf.unidad}` : ''}`, titulos: tit, numericas: new Set([5, 6, 7, 8, 9, 10]),
        filas: filas.flatMap(({ g, k }) => [[...fila({ g, k }), conDec(k.ganados + k.extra, k, ver, cfg), conDec(k.tomados, k, ver, cfg, 'mov'), conDec(k.porTomar, k, ver, cfg, 'mov'), conDec(k.saldo, k, ver, cfg), conDec(k.pedidos, k, ver, cfg, 'mov'), dec(Math.max(0, k.saldo) * g.haber / 30)],
          ...(rf.gestion ? porGestion(k).filas.map(f => ['', '', `${rango(f)} · ${f.n}.ª gestión`, '', '', vGan(f, ver), fm(f.uso, ver), '', vDisp(f, ver), '', '']) : [])]) }),
    }
    cuerpo = (<>
      <div className="vc-tw"><table>
        <thead><tr><th>Colaborador</th><th>Unidad</th><th>Ingreso</th><th>Gestión</th><th className="num">Ganados</th><th className="num">Tomados</th><th className="num">Por tomar</th><th className="num">Saldo</th><th className="num">Valor (Bs)</th></tr></thead>
        <tbody>
          {filas.map(({ g, k }) => [
            <tr key={g.p.id}><td>{g.p.name}</td><td>{g.unidad}</td><td>{ft(k.ingreso)}</td><td>{k.enCurso ? `${k.enCurso.n}.ª` : ''}</td><td className="num">{conDec(k.ganados + k.extra, k, ver, cfg)}</td><td className="num">{conDec(k.tomados, k, ver, cfg, 'mov')}</td><td className="num">{conDec(k.porTomar, k, ver, cfg, 'mov')}</td><td className="num"><b>{conDec(k.saldo, k, ver, cfg)}</b></td><td className="num">{dec(Math.max(0, k.saldo) * g.haber / 30)}</td></tr>,
            ...(rf.gestion ? porGestion(k).filas.map(f => <tr key={`${g.p.id}-${f.n}`}><td /><td colSpan={3} className="vc-tenue" style={{ fontSize: 12 }}>{rango(f)} · {f.n}.ª gestión</td><td className="num vc-tenue">{vGan(f, ver)}</td><td className="num vc-tenue" colSpan={2}>{fm(f.uso, ver)} utilizados</td><td className="num vc-tenue">{vDisp(f, ver)}</td><td /></tr>) : []),
          ])}
          <tr className="total"><td colSpan={7}>Total · {filas.length} personas</td><td className="num">{fm(r5(filas.reduce((a, x) => a + enVer(x.k.saldo, x.k, ver), 0)), ver)}</td><td className="num">{dec(filas.reduce((a, x) => a + Math.max(0, x.k.saldo) * x.g.haber / 30, 0))}</td></tr>
        </tbody>
      </table></div>
      <div className="vc-pie"><span>{rf.corte !== hoy ? `A la fecha de corte cuenta lo tomado hasta el ${ft(rf.corte)}.` : 'Hoy cuenta también lo aprobado por tomar.'}</span><AyudaVer ver={ver} /></div>
    </>)
  } else if (clave === 'kardex') {
    const elegido = rf.persona ? lista.find(g => g.p.id === rf.persona) || lista[0] : lista[0]
    filtros = <><select value={rf.persona} onChange={e => set({ persona: Number(e.target.value) || e.target.value })}><option value={0}>Todas las personas (una hoja por persona)</option>{lista.map(g => <option key={g.p.id} value={g.p.id}>{g.p.name}</option>)}</select>{fUni}<VerEn ver={ver} setVer={setVer} /></>
    const quienes = rf.persona ? lista.filter(g => g.p.id === rf.persona) : lista
    const base = `Kárdex de vacaciones - ${rf.persona && elegido ? elegido.p.name : 'todas las personas'}`
    bajar = {
      PDF: () => imprimirNodo(ref.current, `${base}.pdf`),
      Excel: () => {
        const hojas = quienes.map(g => ({ g, ...filasExcelKardex({ g, k: kdx.get(g.p.id), vacs, ajustes, empresa, hoy, estadoDe: V.estadoDe }) }))
        if (!hojas.length) return
        const [h0, ...resto] = hojas
        descargarXLSX(`${base}.xlsx`, h0.titulos, h0.filas, { hoja: h0.g.p.name.slice(0, 31), numericas: h0.numericas, arriba: h0.arriba, otras: resto.map(h => ({ hoja: `${h.g.p.name.slice(0, 27)} ${h.g.p.id}`.slice(0, 31), titulos: h.titulos, filas: [...h.arriba, h.titulos, ...h.filas], numericas: h.numericas })) })
      },
    }
    cuerpo = elegido ? (<>
      <p style={{ margin: '0 0 8px', fontSize: 13 }}>Así queda el archivo de una persona: <Link className="vc-link" to={`${RAIZ}/saldos/${elegido.p.id}/kardex`}>PDF ›</Link> · <Link className="vc-link" to={`${RAIZ}/saldos/${elegido.p.id}/kardex?formato=excel`}>Excel ›</Link>{!rf.persona && <span className="vc-tenue"> · Vista previa de la primera hoja ({elegido.p.name}); el archivo trae {quienes.length} hojas.</span>}</p>
      <div className="vc-card">
        <div className="vc-per-cab" style={{ marginBottom: 10 }}><Foto persona={elegido.p} size={44} cuadro /><div><b>{elegido.p.name}</b><div className="vc-tenue" style={{ fontSize: 12.5 }}>{elegido.p.cargo} · {elegido.unidad}{kdx.get(elegido.p.id).ingreso ? ` · ingresó el ${ft(kdx.get(elegido.p.id).ingreso)}` : ''}</div></div></div>
        <KardexTabla k={kdx.get(elegido.p.id)} ver={ver} />
      </div>
      <div style={{ position: 'absolute', left: -99999, top: 0 }} aria-hidden="true"><div ref={ref}>{quienes.map(g => <div key={g.p.id} style={{ pageBreakAfter: 'always' }}><HojaKardexDoc g={g} k={kdx.get(g.p.id)} vacs={vacs} ajustes={ajustes} ver={ver} empresa={empresa} hoy={hoy} estadoDe={V.estadoDe} escala={cfg.escala} /></div>)}</div></div>
    </>) : <p className="vc-tenue">No hay personas con estos filtros.</p>
  } else if (clave === 'tomadas') {
    filtros = <>{fPer}<select value={rf.estado} onChange={e => set({ estado: e.target.value })}><option value="">Todos los estados</option>{['Por aprobar', 'Aprobada', 'Confirmada', 'En curso', 'Tomada', 'Rechazada', 'Anulada', 'Cancelada'].map(t => <option key={t}>{t}</option>)}</select><select value={rf.origen} onChange={e => set({ origen: e.target.value })}><option value="">Todos los orígenes</option>{Object.entries(ORIGEN_VAC).filter(([o]) => o !== 'asistencia_pro').map(([o, t]) => <option key={o} value={o}>{t}</option>)}</select>{fUni}</>
    const l = vacs.filter(v => porPersona.has(v.personaId) && v.desde <= rf.hasta && v.hasta >= rf.desde && (!rf.estado || V.estadoDe(v)[0].startsWith(rf.estado)) && (!rf.origen || v.origen === rf.origen) && (!rf.unidad || porPersona.get(v.personaId).unidad === rf.unidad)).sort((a, b) => a.desde.localeCompare(b.desde))
    bajar = { Excel: () => descargarXLSX(`Vacaciones del ${hoyArchivo(rf.desde)} al ${hoyArchivo(rf.hasta)}.xlsx`, ['Colaborador', 'Unidad', 'Tipo', 'Desde', 'Hasta', 'Retorno', 'Días', 'Origen', 'Estado', 'N° papeleta', 'Comentario'], l.map(v => { const g = porPersona.get(v.personaId); return [g.p.name, g.unidad, v.forma === 'medio' ? 'Medio día' : 'Días completos', ft(v.desde), ft(v.hasta), ft(v.retorno), v.dias, ORIGEN_VAC[v.origen], V.estadoDe(v)[0], numPap(v), v.nota || ''] }), { hoja: 'Vacaciones', numericas: new Set([6]), arriba: [[emp], [`Vacaciones del ${ft(rf.desde)} al ${ft(rf.hasta)}`]] }) }
    cuerpo = (
      <div className="vc-tw"><table>
        <thead><tr><th>Colaborador</th><th>Unidad</th><th>Desde</th><th>Hasta</th><th>Retorno</th><th className="num">Días</th><th>Origen</th><th>Estado</th></tr></thead>
        <tbody>
          {l.map(v => { const g = porPersona.get(v.personaId); return <tr key={v.id}><td>{g.p.name}</td><td>{g.unidad}</td><td>{ft(v.desde)}</td><td>{ft(v.hasta)}</td><td>{ft(v.retorno)}</td><td className="num">{dec(v.dias, v.dias % 1 ? 1 : 0)}</td><td className="vc-org">{ORIGEN_VAC[v.origen]}</td><td><Chip est={V.estadoDe(v)} /></td></tr> })}
          {!l.length && <tr><td colSpan={8} className="vc-tenue">No hay vacaciones en ese período.</td></tr>}
          <tr className="total"><td colSpan={5}>{l.length} vacaciones</td><td className="num">{dec(l.reduce((a, v) => a + v.dias, 0), 1)}</td><td colSpan={2} /></tr>
        </tbody>
      </table></div>
    )
  } else if (clave === 'cronograma') {
    const anios = [anioHoy - 1, anioHoy, anioHoy + 1]
    filtros = <><select value={rf.anio} onChange={e => set({ anio: Number(e.target.value) })}>{anios.map(a => <option key={a}>{a}</option>)}</select>{fUni}</>
    const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const diasMes = (g, i) => {
      const mm = String(i + 1).padStart(2, '0'), nd = new Date(Date.UTC(rf.anio, i + 1, 0)).getUTCDate(), d1 = `${rf.anio}-${mm}-01`, dN = `${rf.anio}-${mm}-${nd}`
      return vacs.filter(v => v.personaId === g.p.id && ['aprobada', 'confirmada', 'pendiente'].includes(v.estado) && v.desde <= dN && v.hasta >= d1).map(v => `${v.desde < d1 ? '01' : v.desde.slice(8)}–${v.hasta > dN ? nd : v.hasta.slice(8)}${v.estado === 'pendiente' ? ' (por aprobar)' : ''}`).join(', ')
    }
    const filas = lista.map(g => [g.p.name, g.unidad, ...MESES.map((m, i) => diasMes(g, i))])
    bajar = {
      PDF: () => imprimirPDF({ titulo: `Cronograma de vacaciones ${rf.anio}`, subtitulo: `${emp}${rf.unidad ? ` · ${rf.unidad}` : ''} · días de cada mes`, titulos: ['Colaborador', 'Unidad', ...MESES], filas }),
      Excel: () => descargarXLSX(`Cronograma de vacaciones ${rf.anio}.xlsx`, ['Colaborador', 'Unidad', ...MESES], filas, { hoja: `Cronograma ${rf.anio}`, arriba: [[emp], [`Cronograma de vacaciones ${rf.anio} · días de cada mes`]] }),
    }
    cuerpo = <AnioCalendario gente={lista} vacs={vacs} kdx={kdx} anio={rf.anio} ver={ver} estadoDe={V.estadoDe} />
  } else if (clave === 'plan') {
    filtros = <><div className="bc-seg corto">{[['unidad', 'Por unidad'], ['persona', 'Por persona']].map(([x, t]) => <button key={x} type="button" className={rf.modo === x ? 'on' : ''} onClick={() => set({ modo: x })}>{t}</button>)}</div>
      <label>Año <select value={rf.periodo} onChange={e => set({ periodo: Number(e.target.value) })}>{[anioHoy - 1, anioHoy, anioHoy + 1].map(a => <option key={a}>{a}</option>)}</select></label>
      <label>Amarillo desde <input type="number" value={rf.amarillo} onChange={e => set({ amarillo: Number(e.target.value) })} style={{ width: 64 }} /> %</label>
      <label>Verde desde <input type="number" value={rf.verde} onChange={e => set({ verde: Number(e.target.value) })} style={{ width: 64 }} /> %</label>{fUni}</>
    // Lo programado del año frente a lo tomado de eso programado (aprobado o confirmado y ya pasado).
    const prg = vacs.filter(v => v.origen === 'programacion' && v.desde.startsWith(String(rf.periodo)) && !['rechazada', 'cancelada'].includes(v.estado) && porPersona.has(v.personaId) && (!rf.unidad || porPersona.get(v.personaId).unidad === rf.unidad))
    const tomado = v => (['aprobada', 'confirmada'].includes(v.estado) && v.hasta < hoy ? v.dias : 0)
    // Sin nada en el año elegido, se ofrece el año que sí tiene (aviso 26).
    const otroAnio = [anioHoy - 1, anioHoy, anioHoy + 1].find(a => a !== rf.periodo && vacs.some(v => v.origen === 'programacion' && v.desde.startsWith(String(a)) && !['rechazada', 'cancelada'].includes(v.estado)))
    const porPers = lista.map(g => { const m = prg.filter(v => v.personaId === g.p.id); return [g.p.name, g.unidad, m.reduce((a, v) => a + v.dias, 0), m.reduce((a, v) => a + tomado(v), 0)] }).filter(f => f[2])
    const filas = rf.modo === 'persona' ? porPers : [...new Set(porPers.map(f => f[1]))].sort().map(u => { const m = porPers.filter(f => f[1] === u); return [u, '', m.reduce((a, f) => a + f[2], 0), m.reduce((a, f) => a + f[3], 0)] })
    const sem = pc => (pc >= rf.verde ? ['#00875A', 'Verde'] : pc >= rf.amarillo ? ['#f2b233', 'Amarillo'] : ['#dc2626', 'Rojo'])
    const tp = porPers.reduce((a, f) => a + f[2], 0), tt = porPers.reduce((a, f) => a + f[3], 0)
    const pct = (t, p) => (p ? Math.round(100 * t / p) : 0)
    const tit = [rf.modo === 'persona' ? 'Colaborador' : 'Unidad', ...(rf.modo === 'persona' ? ['Unidad'] : []), 'Días programados', 'Días tomados', 'Cumplimiento (%)', 'Semáforo']
    const salida = [...filas.map(([n, u, p, t]) => [n, ...(rf.modo === 'persona' ? [u] : []), p, t, pct(t, p), sem(pct(t, p))[1]]), ['Empresa', ...(rf.modo === 'persona' ? [''] : []), tp, tt, pct(tt, tp), tp ? sem(pct(tt, tp))[1] : '']]
    const nums = new Set(rf.modo === 'persona' ? [2, 3, 4] : [1, 2, 3])
    bajar = {
      Excel: () => descargarXLSX(`Cumplimiento del plan ${rf.periodo}.xlsx`, tit, salida, { hoja: 'Cumplimiento', numericas: nums, arriba: [[emp], [`Cumplimiento del plan ${rf.periodo} · amarillo desde ${rf.amarillo} %, verde desde ${rf.verde} %`]] }),
      PDF: () => imprimirPDF({ titulo: `Cumplimiento del plan de vacaciones ${rf.periodo}`, subtitulo: `${emp} · amarillo desde ${rf.amarillo} %, verde desde ${rf.verde} %`, titulos: tit, filas: salida, numericas: nums }),
    }
    cuerpo = filas.length ? (
      <div className="vc-tw"><table>
        <thead><tr><th>{rf.modo === 'persona' ? 'Colaborador' : 'Unidad'}</th>{rf.modo === 'persona' && <th>Unidad</th>}<th className="num">Días programados</th><th className="num">Días tomados</th><th className="num">Cumplimiento</th><th>Semáforo</th></tr></thead>
        <tbody>
          {filas.map(([n, u, p, t]) => { const pc = pct(t, p), [c, s] = sem(pc); return <tr key={n}><td>{n}</td>{rf.modo === 'persona' && <td>{u}</td>}<td className="num">{dec(p, p % 1 ? 1 : 0)}</td><td className="num">{dec(t, t % 1 ? 1 : 0)}</td><td className="num">{pc} %</td><td><span className="vc-semaforo" style={{ background: c }} />{s}</td></tr> })}
          <tr className="total"><td colSpan={rf.modo === 'persona' ? 2 : 1}>Empresa</td><td className="num">{dec(tp, tp % 1 ? 1 : 0)}</td><td className="num">{dec(tt, tt % 1 ? 1 : 0)}</td><td className="num">{pct(tt, tp)} %</td><td><span className="vc-semaforo" style={{ background: sem(pct(tt, tp))[0] }} />{sem(pct(tt, tp))[1]}</td></tr>
        </tbody>
      </table></div>
    ) : <div className="vc-info">No hay vacaciones programadas en {rf.periodo}{rf.unidad ? ` para ${rf.unidad}` : ''}.{otroAnio ? <> Hay en {otroAnio}: <button type="button" className="vc-link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontSize: 'inherit' }} onClick={() => set({ periodo: otroAnio })}>ver {otroAnio} ›</button></> : <> Se programan en <Link className="vc-link" to={`${RAIZ}/programacion`}>Programación</Link>.</>}</div>
  } else if (clave === 'provision') {
    filtros = <><label>Fecha de corte <input type="date" value={hoy} disabled /></label>{fUni}<span className="vc-tenue" style={{ fontSize: 12.5 }}>Siempre en duodécimas: es dinero.</span></>
    const filas = lista.map(g => ({ g, s: Math.max(0, kdx.get(g.p.id).saldo) }))
    const tot = filas.reduce((a, x) => a + x.s * x.g.haber / 30, 0)
    bajar = { Excel: () => descargarXLSX(`Valor de los saldos al ${hoyArchivo(hoy)}.xlsx`, ['Colaborador', 'Unidad', 'Saldo (duodécimas)', 'Haber básico (Bs)', 'Valor del saldo (Bs)'], [...filas.map(({ g, s }) => [g.p.name, g.unidad, s, g.haber, Math.round(s * g.haber / 30 * 100) / 100]), ['Total', '', r5(filas.reduce((a, x) => a + x.s, 0)), '', Math.round(tot * 100) / 100]], { hoja: 'Valor', numericas: new Set([2, 3, 4]), arriba: [[emp], [`Valor de los saldos al ${ft(hoy)} · saldo × haber básico ÷ 30`]] }) }
    cuerpo = (<>
      <div className="vc-tw"><table>
        <thead><tr><th>Colaborador</th><th>Unidad</th><th className="num">Saldo (duodécimas)</th><th className="num">Haber básico (Bs)</th><th className="num">Valor del saldo (Bs)</th></tr></thead>
        <tbody>
          {filas.map(({ g, s }) => <tr key={g.p.id}><td>{g.p.name}</td><td>{g.unidad}</td><td className="num">{dec(s, 5)}</td><td className="num">{g.haber ? dec(g.haber) : <span className="vc-ambar">falta en la ficha</span>}</td><td className="num">{dec(s * g.haber / 30)}</td></tr>)}
          <tr className="total"><td colSpan={2}>Total</td><td className="num">{dec(filas.reduce((a, x) => a + x.s, 0), 5)}</td><td /><td className="num">{dec(tot)}</td></tr>
        </tbody>
      </table></div>
      <div className="vc-pie"><span>Saldo × haber básico ÷ 30. El finiquito usa el promedio de los 3 últimos meses.</span></div>
    </>)
  } else if (clave === 'papeletas') {
    filtros = <>{fPer}{fUni}</>
    const l = vacs.filter(v => porPersona.has(v.personaId) && v.desde <= rf.hasta && v.hasta >= rf.desde && !['cancelada'].includes(v.estado) && (!rf.unidad || porPersona.get(v.personaId).unidad === rf.unidad)).sort((a, b) => a.desde.localeCompare(b.desde))
    bajar = { PDF: () => imprimirNodo(ref.current, `Papeletas de vacación ${hoyArchivo(rf.desde)} al ${hoyArchivo(rf.hasta)}.pdf`) }
    cuerpo = (<>
      <div className="vc-tw"><table>
        <thead><tr><th>N°</th><th>Colaborador</th><th>Fechas</th><th className="num">Días</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {l.map(v => <tr key={v.id}><td>{numPap(v)}</td><td>{porPersona.get(v.personaId).p.name}</td><td>{fechasTxt(v)} {v.desde.slice(0, 4)}</td><td className="num">{dec(v.dias, v.dias % 1 ? 1 : 0)}</td><td><Chip est={V.estadoDe(v)} /></td><td><Link className="vc-link" to={`${RAIZ}/todas/${v.id}/papeleta`}>Ver ›</Link></td></tr>)}
          {!l.length && <tr><td colSpan={6} className="vc-tenue">No hay papeletas en ese período.</td></tr>}
        </tbody>
      </table></div>
      <div className="vc-pie"><span>La papeleta lleva: {[cfg.papDuo && 'duodécimas', cfg.papGestion && 'detalle por gestión', cfg.papDuplicado && 'por duplicado'].filter(Boolean).join(' · ') || 'solo lo básico'} (se cambia en <Link className="vc-link" to={`${RAIZ}/configuracion`}>Configuración</Link>).</span></div>
      <div style={{ position: 'absolute', left: -99999, top: 0 }} aria-hidden="true"><div ref={ref}>{l.map(v => <div key={v.id} style={{ pageBreakAfter: 'always' }}><PapeletaHoja v={v} V={V} /></div>)}</div></div>
    </>)
  }

  return (
    <div className="content-scroll vc">
      <Miga items={[['Reportes', `${RAIZ}/reportes`], [titulo]]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">{titulo}</h1><p className="pl-subtitle">{desc}</p></div>
        <div className="vc-acciones">{formatos.map((f, i) => <button key={f} type="button" className={i === 0 ? 'pl-btn-save' : 'pl-btn-cancel'} onClick={() => bajar[f]?.()}>Descargar {f}</button>)}</div>
      </div>
      <div className="vc-filtros card">{filtros}</div>
      {cuerpo}
      <div className="vc-archivo"><b style={{ color: 'var(--text-heading)' }}>El archivo trae:</b> {ARCHIVO[clave]}</div>
      {V.aviso}
    </div>
  )
}

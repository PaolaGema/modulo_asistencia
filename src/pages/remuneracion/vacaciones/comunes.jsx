import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useUser } from '../../../context/UserContext'
import { useOnboardingData } from '../../../context/OnboardingDataContext'
import { ocupantesDe } from '../../../data/organigramaData'
import { fotoDe } from '../../personas/colaboradoresData'
import {
  ORIGEN_VAC, dec, enVer, estadoVac, estadoVisible, kardex, masDias, numerarPapeletas, porGestion, r5, vistaVac,
} from '../../../data/remuneracion/vacaciones'
import { ahora, diaLocal, fechaHora } from '../../../data/remuneracion/periodos'
import { usePersonasConUbicacion } from '../bonosComunes'
import { useAviso } from '../parametrosComunes'
import { useConfigVacaciones, useVacaciones } from '../useRemuneracion'

/* REMUNERACIÓN › VACACIONES · LAS PIEZAS COMUNES (aviso 23, 05/12/2026).

   De la maqueta «Vacaciones reestructuradas» (v2) que aprobó Israel el 05/12: Vacaciones deja de ser
   una pantalla con ventanas y pasa a un submenú con pantallas completas —Saldos, Solicitudes,
   Programación, Todas las vacaciones, Reportes y Configuración—, cada una con su dirección.

   UN SOLO LIBRO DE VACACIONES POR PERSONA: los movimientos de siempre (`remuneracion_vacaciones`).
   Cada vacación, venga de donde venga (RRHH, celular, programación, Excel), es un movimiento `tomada`
   con su origen, estado e historial. El saldo y el kárdex no cambian de cálculo, y el finiquito sigue
   leyendo lo mismo. */

export const RAIZ = '/remuneracion/vacaciones'
export const haberDe = p => Number(String(p?.ficha?.['3.65'] || '').replace(/\./g, '').replace(',', '.')) || 0
export const ft = f => (f ? `${f.slice(8, 10)}/${f.slice(5, 7)}/${f.slice(0, 4)}` : '')
const DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
export const diaSemana = f => DS[new Date(f + 'T00:00:00Z').getUTCDay()]
export const fd = f => (f ? `${diaSemana(f)} ${f.slice(8, 10)}/${f.slice(5, 7)}` : '')
export const nombre1 = p => String(p?.name || '').split(' ')[0]
export const cuandoTxt = c => (!c ? '' : /T/.test(c) ? fechaHora(c) : ft(c))
export const parteTxt = v => (v.parte === 'manana' ? 'mañana' : 'tarde')
export const diasTxt = v => (v.forma === 'medio' ? 'medio día' : `${dec(v.dias, v.dias % 1 ? 1 : 0)} ${v.dias === 1 ? 'día' : 'días'}`)
export const fechasTxt = v => (v.forma === 'medio' ? `${fd(v.desde)} · ${parteTxt(v)}` : `${fd(v.desde)} al ${fd(v.hasta)}`)
export const haceTxt = (f, hoy) => { if (!f) return ''; const d = Math.round((new Date(hoy) - new Date(f.slice(0, 10))) / 864e5); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días` }
export const numPap = v => v.pap || 'S/N'

/* DUODÉCIMAS O DÍAS ENTEROS (Israel, 05/12). `fm` es lo que se mueve (tomados, pedidos): ya son días
   enteros o medios. `fk` es lo que se gana o se tiene: en días enteros pierde solo la fracción de la
   gestión en curso. El valor en Bs usa siempre lo exacto. */
export const fm = (n, ver) => (ver === 'duo' ? dec(n, 5) : dec(n, n % 1 ? 1 : 0))
export const fk = (n, k, ver) => fm(enVer(n, k, ver), ver)
/* Lo disponible: antes del año (sin poder usar lo ganado) no trae la fracción en curso y no se le quita. */
export const fdk = (n, k, ver) => (k.usaGanados ? fk(n, k, ver) : fm(n, ver))

/* «Ver en» lo elige quien mira y dura mientras navega; de entrada, lo que diga la Configuración. */
export function useVer(cfg) {
  const [ver, setVerE] = useState(() => sessionStorage.getItem('vac_ver') || cfg.verRRHH)
  const setVer = v => { sessionStorage.setItem('vac_ver', v); setVerE(v) }
  return [ver, setVer]
}

/* TODO LO DE VACACIONES QUE LEEN LAS PANTALLAS: la gente con su unidad, su haber y su kárdex; las
   vacaciones listas para mostrar; quién aprueba; y cómo guardar con «Deshacer». */
export function useVac() {
  const { items, porId, organigrama, nodos } = usePersonasConUbicacion()
  const { colaboradores, empresa } = useOnboardingData()
  const [movs, setMovs] = useVacaciones()
  const [cfg, setCfg] = useConfigVacaciones()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const hoy = diaLocal()

  const gente = useMemo(() => items.map(it => ({ ...it, p: it.persona, unidad: porId.get(it.ub?.unidad)?.nombre || it.persona.area || '—', haber: haberDe(it.persona) }))
    .sort((a, b) => a.p.name.localeCompare(b.p.name)), [items, porId])
  const porPersona = useMemo(() => new Map(gente.map(g => [g.p.id, g])), [gente])
  const personaDe = id => porPersona.get(id)?.p || (colaboradores || []).find(c => c.id === id) || null
  const kdx = useMemo(() => new Map(gente.map(g => [g.p.id, kardex(g.p, movs, hoy, cfg, { conProgramadas: true })])), [gente, movs, hoy, cfg])
  const vacs = useMemo(() => (movs || []).filter(m => m.tipo === 'tomada').map(m => vistaVac(m, cfg)), [movs, cfg])
  const ajustes = useMemo(() => (movs || []).filter(m => m.tipo === 'ajuste' && !m.anulado), [movs])

  /* EL VENCIMIENTO: una programada aprobada que nadie confirmó se anula sola al llegar su fecha
     límite y los días vuelven al saldo (en el sistema real, un proceso diario). */
  useEffect(() => {
    if (!cfg.confirmar) return
    const vencidas = (movs || []).filter(m => m.tipo === 'tomada' && m.origen === 'programacion' && estadoVac(m) === 'aprobada' && m.vence && m.vence < hoy)
    if (!vencidas.length) return
    const ids = new Set(vencidas.map(m => m.id))
    setMovs(prev => (prev || []).map(m => (ids.has(m.id) ? { ...m, estado: 'anulada', motivo: 'Venció sin confirmar', eventos: [...vistaVac(m, cfg).eventos, { cuando: ahora(), que: 'Vencimiento', quien: 'Souly', coment: 'No la confirmó: se anuló sola y los días volvieron al saldo' }] } : m)))
  }, [movs, cfg, hoy, setMovs])

  /* EL NÚMERO DE PAPELETA (aviso 26): las guardadas antes sin número lo reciben una sola vez. */
  useEffect(() => {
    const conNumero = numerarPapeletas(movs)
    if (conNumero) setMovs(conNumero)
  }, [movs, setMovs])

  /* QUIÉN ES EL JEFE: sale de Organización (el cuadro al que reporta su cargo). Sin nadie en ese
     cuadro, no hay a quién preguntar y el paso se salta. */
  const cargos = useMemo(() => organigrama?.cargos || [], [organigrama])
  const jefeDe = id => {
    const c = cargos.find(x => ocupantesDe(x).includes(id))
    const r = c && cargos.find(x => x.id === c.reportaA)
    const o = r && ocupantesDe(r)[0]
    return o != null ? personaDe(o) : null
  }
  const nombresCargos = useMemo(() => [...new Set(cargos.map(c => c.nombre).filter(Boolean))].sort(), [cargos])
  /* LOS PASOS DE APROBACIÓN de una persona, según la Configuración › C. */
  const pasosDe = id => {
    const lista = cfg.aprueba === 'rrhh' ? [{ tipo: 'rrhh' }] : cfg.aprueba === 'jefe' ? [{ tipo: 'jefe' }, { tipo: 'rrhh' }] : cfg.cadena
    return lista.map(x => {
      if (x.tipo === 'rrhh') return { etiq: 'RRHH', quien: 'Recursos Humanos', rrhh: true }
      if (x.tipo === 'jefe') return { etiq: 'Jefe inmediato', quien: jefeDe(id)?.name || null }
      if (x.tipo === 'jefe2') { const j = jefeDe(id); return { etiq: 'Jefe del jefe', quien: (j && jefeDe(j.id))?.name || null } }
      if (x.tipo === 'cargo') { const c = cargos.find(y => y.nombre === x.valor); const o = c && ocupantesDe(c)[0]; return { etiq: x.valor || 'Un cargo', quien: o != null ? personaDe(o)?.name || null : null } }
      return { etiq: 'Persona', quien: personaDe(Number(x.valor))?.name || null }
    })
  }

  const yo = currentUser?.name || 'RRHH'
  const evento = (que, coment = '', quien = `${yo} (RRHH)`) => ({ cuando: ahora(), que, quien, coment })
  /* GUARDAR, con «Deshacer» en el aviso. Si después se va a otra pantalla (`irA`), el aviso se
     muestra al llegar, sin «Deshacer» (lo hecho se corrige desde la vacación misma). */
  const navigate = useNavigate()
  useEffect(() => {
    const t = sessionStorage.getItem('vac_flash')
    if (t) { sessionStorage.removeItem('vac_flash'); mostrarAviso(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  function guardar(cambio, texto, irA) {
    const antes = movs
    setMovs(prev => cambio(prev || []))
    if (irA) { sessionStorage.setItem('vac_flash', texto); navigate(irA); return }
    mostrarAviso(texto, () => setMovs(antes))
  }
  const agregar = (lista, texto, irA) => guardar(prev => [...prev, ...lista], texto, irA)
  const cambiar = (id, fn, texto, irA) => guardar(prev => prev.map(m => (m.id === id ? fn(vistaVac(m, cfg)) : m)), texto, irA)

  return {
    gente, porPersona, personaDe, porId, nodos, kdx, vacs, ajustes, movs, setMovs, cfg, setCfg, hoy, aviso, mostrarAviso, empresa,
    jefeDe, pasosDe, nombresCargos, colaboradores: colaboradores || [], yo, evento, guardar, agregar, cambiar,
    estadoDe: v => estadoVisible(v, hoy, cfg),
  }
}
export const nuevoId = () => `va${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* ── PIEZAS DE PANTALLA ──────────────────────────────────────────────────────────────────────── */

export function Miga({ items }) {
  return (
    <div className="rm-miga">
      Remuneración › <Link to={`${RAIZ}/saldos`}>Vacaciones</Link>
      {items.map(([t, to]) => <span key={t}> › {to ? <Link to={to}>{t}</Link> : t}</span>)}
    </div>
  )
}

export function Foto({ persona, size = 32, cuadro = false }) {
  const [roto, setRoto] = useState(false)
  const f = fotoDe(persona)
  return (
    <span className="vc-foto" title={f ? `Foto de ${persona.name}` : 'Sin foto en su legajo'}
      style={{ width: size, height: size, borderRadius: cuadro ? Math.round(size / 6) : '50%', background: persona?.color || '#1a4a63', fontSize: Math.round(size * 0.36) }}>
      {persona?.initials || String(persona?.name || '?').split(' ').slice(0, 2).map(x => x[0]).join('')}
      {f && !roto && <img src={f} alt="" onError={() => setRoto(true)} />}
    </span>
  )
}

export function Per({ persona, sub }) {
  if (!persona) return <span className="vc-tenue">—</span>
  return <div className="vc-per"><Foto persona={persona} /><div><b>{persona.name}</b><small>{sub ?? persona.cargo}</small></div></div>
}

export function Chip({ est }) { return <span className={`vc-chip ${est[1]}`}>{est[0]}</span> }

export function VerEn({ ver, setVer }) {
  return (
    <div className="vc-ver"><span>Ver en</span>
      <div className="bc-seg corto" role="radiogroup">
        {[['duo', 'Duodécimas'], ['ent', 'Días enteros']].map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={ver === k} className={ver === k ? 'on' : ''} onClick={() => setVer(k)}>{t}</button>)}
      </div>
    </div>
  )
}
export const AyudaVer = ({ ver }) => (ver === 'duo'
  ? <span>Duodécimas: lo ganado día a día, con 5 decimales (como el Salar).</span>
  : <span>Días enteros: sin la fracción de la gestión en curso, que sigue sumando (se ve en duodécimas). El valor en Bs usa siempre lo exacto.</span>)

/* «Descargar» se abre en el lugar: no es una ventana. */
export function Descargar({ texto = 'Descargar', opciones }) {
  const ref = useRef(null)
  return (
    <details className="vc-desc" ref={ref}>
      <summary className="pl-btn-cancel">{texto} <ChevronDown size={14} /></summary>
      <div>
        {opciones.map(o => (o.to
          ? <Link key={o.t} to={o.to}>{o.t}{o.sub && <small>{o.sub}</small>}</Link>
          : <button key={o.t} type="button" onClick={() => { ref.current?.removeAttribute('open'); o.fn() }}>{o.t}{o.sub && <small>{o.sub}</small>}</button>))}
      </div>
    </details>
  )
}

export function BarraAcc({ msg, children }) {
  return <div className="vc-barra-acc">{msg != null && <span className="msg">{msg}</span>}{children}</div>
}

/* ── EL KÁRDEX POR GESTIÓN (pantalla y papel) ───────────────────────────────────────────────── */
const gEnt = f => (f.cumplida ? f.gan : Math.trunc(f.gan))
export const vGan = (f, ver) => (ver === 'duo' ? dec(f.gan, 5) : fm(gEnt(f), ver))
export const vDisp = (f, ver) => (ver === 'duo' ? dec(f.disp, 5) : fm(r5(f.disp - f.gan + gEnt(f)), ver))
export const vTotGan = (G, ver) => (ver === 'duo' ? dec(G.total, 5) : fm(r5(G.completas + Math.trunc(G.duo)), ver))
export const rango = f => `${ft(f.desde)} – ${ft(f.hasta)}`

export function KardexTabla({ k, ver, pdf = false }) {
  const [verTodas, setVerTodas] = useState(false)
  const G = porGestion(k)
  const llenas = []
  for (const f of G.filas) { if (f.cumplida && f.disp === 0) llenas.push(f); else break }
  const plegar = !pdf && !verTodas && llenas.length >= 2
  const suma = (l, c) => r5(l.reduce((a, f) => a + f[c], 0))
  const fila = f => (
    <tr key={f.n}>
      <td><b style={{ fontWeight: 500 }}>{rango(f)}</b>{!f.cumplida && <> <span className="vc-chip azul">en curso</span></>}<span className="vc-rs">{f.n}.ª gestión · {f.e} días por año</span></td>
      <td className="num">{vGan(f, ver)}</td>
      <td className="num">{fm(f.uso, ver)}{f.antes > 0 && <span className="vc-rs">{f.antes === f.uso ? 'antes de Souly' : `${fm(f.antes, ver)} antes de Souly`}</span>}</td>
      <td className="num">{f.disp ? <b>{vDisp(f, ver)}</b> : <span className="vc-tenue">{vDisp(f, ver)}</span>}</td>
    </tr>
  )
  const tabla = (
    <table>
      <thead><tr><th>Gestión</th><th className="num">Días ganados</th><th className="num">Días utilizados</th><th className="num">Días disponibles</th></tr></thead>
      <tbody>
        {plegar ? (<>
          <tr className="plegado">
            <td><b style={{ fontWeight: 500 }}>{ft(llenas[0].desde)} – {ft(llenas[llenas.length - 1].hasta)}</b> <button type="button" className="vc-link" style={{ fontSize: 12, marginLeft: 6 }} onClick={() => setVerTodas(true)}>Ver una por una ▾</button>
              <span className="vc-rs">{llenas.length} gestiones ({llenas[0].n}.ª a {llenas[llenas.length - 1].n}.ª), ya usadas por completo</span></td>
            <td className="num">{fm(suma(llenas, 'gan'), ver)}</td><td className="num">{fm(suma(llenas, 'uso'), ver)}</td><td className="num vc-tenue">{fm(0, ver)}</td>
          </tr>
          {G.filas.slice(llenas.length).map(fila)}
        </>) : G.filas.map(fila)}
        {G.sobra > 0 && <tr><td>Saldo inicial sin gestión<span className="vc-rs">Cargado al empezar en Souly, más de lo ganado hasta esa fecha</span></td><td /><td /><td className="num">+{fm(G.sobra, ver)}</td></tr>}
        {G.ajustes !== 0 && <tr><td>Ajustes del saldo<span className="vc-rs">{pdf ? 'Ver la sección 3' : 'Ver abajo'}</span></td><td /><td /><td className="num">{G.ajustes > 0 ? '+' : ''}{fm(G.ajustes, ver)}</td></tr>}
        {!G.filas.length && <tr><td colSpan={4} className="vc-tenue">Sin gestiones: falta la fecha de ingreso en su ficha.</td></tr>}
        <tr className="total"><td>Total</td><td className="num">{vTotGan(G, ver)}</td><td className="num">{fm(G.uso, ver)}</td><td className="num">{fk(k.saldo, k, ver)}</td></tr>
      </tbody>
    </table>
  )
  const resumen = (
    <div className={pdf ? 'h-res-g' : 'vc-res-g'}>
      <span>Ganados: completas <b>{fm(G.completas, ver)}</b> + gestión en curso <b>{ver === 'duo' ? dec(G.duo, 5) : fm(Math.trunc(G.duo), ver)}</b> = <b>{vTotGan(G, ver)}</b></span>
      <span>Utilizados <b>{fm(G.uso, ver)}</b></span>
      {(G.ajustes !== 0 || G.sobra > 0) && <span>Ajustes <b>{G.ajustes + G.sobra > 0 ? '+' : ''}{fm(r5(G.ajustes + G.sobra), ver)}</b></span>}
      <span>Disponibles <b>{fk(k.saldo, k, ver)}</b></span>
    </div>
  )
  const notaIni = k.inicial ? `Al empezar en Souly (${ft(k.inicial.fecha)}) tenía ${fm(k.inicial.dias, ver)} días disponibles. Lo usado antes${G.pre ? ` (${fm(G.pre, ver)} días)` : ''} se descuenta desde la gestión más antigua, como en el Salar.` : ''
  if (pdf) return <>{tabla}{resumen}{notaIni && <div className="h-notas" style={{ marginTop: 4 }}>{notaIni}</div>}</>
  return (
    <>
      <div className="vc-tw">{tabla}</div>
      {resumen}
      {(notaIni || (verTodas && llenas.length >= 2)) && (
        <div className="vc-tenue" style={{ fontSize: 12, marginTop: 6 }}>{notaIni}{verTodas && llenas.length >= 2 && <> <button type="button" className="vc-link" style={{ fontSize: 12 }} onClick={() => setVerTodas(false)}>Juntar las gestiones ya usadas ▴</button></>}</div>
      )}
    </>
  )
}

/* ── QUIÉN APRUEBA, EN LA SOLICITUD ─────────────────────────────────────────────────────────────
   Cada paso aprueba o rechaza; sin a quién preguntar (cargo vacante o sin jefe en Organización), se
   salta. `v.aprobaciones` guarda los pasos ya aprobados. */
export function pasoActual(v, pasos) {
  const hechos = new Set((v.aprobaciones || []).map(a => a.i))
  return pasos.findIndex((x, i) => x.quien && !hechos.has(i))
}
export function Aprobacion({ v, pasos }) {
  const hechos = new Map((v.aprobaciones || []).map(a => [a.i, a]))
  const actual = v.estado === 'pendiente' ? pasoActual(v, pasos) : -1
  const rech = v.estado === 'rechazada' ? (v.rechazoPaso ?? pasos.findIndex((x, i) => x.quien && !hechos.has(i))) : -1
  return (
    <div className="vc-aprob"><b>Quién aprueba</b> <Link to={`${RAIZ}/configuracion`} style={{ fontSize: 12, marginLeft: 6 }} className="vc-link">cambiar</Link>
      <ol>
        {pasos.map((x, i) => {
          const h = hechos.get(i)
          const [cls, ico, txt] = !x.quien ? ['no', '–', 'sin a quién preguntar: el paso se salta']
            : h ? ['ok', '✓', `aprobó el ${cuandoTxt(h.cuando)}${h.por && h.por !== x.quien ? ` (lo registró ${h.por})` : ''}`]
              : i === rech ? ['rech', '✕', 'rechazó']
                : i === actual ? ['ya', i + 1, 'le toca responder']
                  : ['no', i + 1, v.estado === 'pendiente' ? 'después' : v.origen === 'registro' || v.origen === 'excel' ? 'no hizo falta: la cargó RRHH' : 'no llegó a este paso']
          return <li key={i}><span className={`e ${cls}`}>{ico}</span><div>{x.quien || x.etiq}<span className="vc-rs">{x.etiq} · {txt}</span></div></li>
        })}
      </ol>
    </div>
  )
}

/* ── LA LÍNEA DE TIEMPO DE LA UNIDAD: quién más sale esos días ─────────────────────────────── */
export function LineaUnidad({ v, gente, vacs, hoy, estadoDe }) {
  const yo = gente.find(g => g.p.id === v.personaId)
  const ini = masDias(v.desde, -3), fin = masDias(v.hasta, 3)
  const dias = []
  for (let f = ini; f <= fin && dias.length < 40; f = masDias(f, 1)) dias.push(f)
  const lista = [yo, ...gente.filter(g => yo && g.unidad === yo.unidad && g.p.id !== yo.p.id)].filter(Boolean).slice(0, 14)
  const fs = f => [0, 6].includes(new Date(f + 'T00:00:00Z').getUTCDay())
  return (
    <>
      <div className="vc-linea"><table>
        <thead><tr><th className="nom">{yo?.unidad || ''}</th>{dias.map(f => <th key={f} className={`${f === hoy ? 'hoy' : ''} ${fs(f) ? 'fs' : ''}`}>{diaSemana(f).slice(0, 2)}<br />{f.slice(8, 10)}</th>)}</tr></thead>
        <tbody>
          {lista.map(g => {
            const suyas = vacs.filter(o => o.personaId === g.p.id && ['aprobada', 'confirmada', 'pendiente'].includes(o.estado) && o.desde <= fin && o.hasta >= ini)
            return (
              <tr key={g.p.id}>
                <td className="nom">{g.p.id === v.personaId ? <b>{g.p.name.split(' ').slice(0, 2).join(' ')}</b> : g.p.name.split(' ').slice(0, 2).join(' ')}</td>
                {dias.map(f => {
                  const o = suyas.find(s => s.desde <= f && s.hasta >= f)
                  const cls = o ? `b ${o.id === v.id ? 'esta' : o.estado === 'pendiente' ? 'p' : ''} ${f === o.desde || f === ini ? 'i' : ''} ${f === o.hasta || f === fin ? 'f' : ''}` : ''
                  return <td key={f} className={fs(f) ? 'fs' : ''}>{o && <div className={cls} title={`${diasTxt(o)} · ${estadoDe(o)[0]}`} />}</td>
                })}
              </tr>
            )
          })}
        </tbody>
      </table></div>
      <div className="vc-leyenda"><span><i style={{ background: 'var(--vc-ambar)' }} />Esta solicitud</span><span><i style={{ background: '#fde7bf' }} />Otra por aprobar</span><span><i style={{ background: '#bfeed6' }} />Aprobada</span><span><i style={{ background: 'repeating-linear-gradient(135deg,#e6ebf2 0 3px,#fff 3px 6px)' }} />Fin de semana</span></div>
    </>
  )
}

/* ── EL CALENDARIO DEL AÑO: una fila por persona, una columna por mes ───────────────────────── */
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
export function AnioCalendario({ gente, vacs, kdx, anio, ver, estadoDe, conBoton }) {
  return (
    <>
      <div className="vc-tw vc-anio"><table>
        <thead><tr><th>Colaborador</th>{MESES.map(m => <th key={m} style={{ textAlign: 'center' }}>{m}</th>)}{conBoton && <th />}</tr></thead>
        <tbody>
          {gente.map(g => {
            const k = kdx.get(g.p.id)
            const suyas = vacs.filter(v => v.personaId === g.p.id && ['aprobada', 'confirmada', 'pendiente'].includes(v.estado) && v.hasta >= `${anio}-01-01` && v.desde <= `${anio}-12-31`)
            const dAnio = suyas.reduce((a, v) => a + v.dias, 0)
            const sin = k?.cumplioAnio && !suyas.some(v => v.origen === 'programacion')
            return (
              <tr key={g.p.id}>
                <td><Per persona={g.p} sub={`Saldo ${fk(k?.saldo || 0, k, ver)} · ${dAnio ? `${dec(dAnio, dAnio % 1 ? 1 : 0)} días en ${anio}` : `nada en ${anio}`}`} /></td>
                {MESES.map((m, i) => {
                  const mm = String(i + 1).padStart(2, '0'), nd = new Date(Date.UTC(+anio, i + 1, 0)).getUTCDate(), d1 = `${anio}-${mm}-01`, dN = `${anio}-${mm}-${nd}`
                  return (
                    <td key={m} className="mes">
                      {suyas.filter(v => v.desde <= dN && v.hasta >= d1).map(v => {
                        const a = v.desde < d1 ? 1 : Number(v.desde.slice(8)), b = v.hasta > dN ? nd : Number(v.hasta.slice(8))
                        const e = estadoDe(v)[0]
                        const cls = v.origen !== 'programacion' ? 'otra' : v.estado === 'pendiente' ? 'pend' : v.estado === 'confirmada' ? 'conf' : e.includes('falta') ? 'falta' : 'ok'
                        return <div key={v.id} className={`bm ${cls}`} style={{ left: `${((a - 1) / nd * 100).toFixed(1)}%`, width: `${((b - a + 1) / nd * 100).toFixed(1)}%` }} title={`${fechasTxt(v)} · ${diasTxt(v)} · ${e}`} />
                      })}
                    </td>
                  )
                })}
                {conBoton && <td>{sin ? <Link className="pl-btn-cancel bc-chico" to={`${RAIZ}/programacion/nueva?persona=${g.p.id}`}>Programar</Link> : !k?.cumplioAnio ? <span className="vc-tenue" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>antes del año</span> : null}</td>}
              </tr>
            )
          })}
        </tbody>
      </table></div>
      <div className="vc-leyenda"><span><i style={{ background: '#f6c26b' }} />Programada · por aprobar</span><span><i style={{ background: '#93b7f5' }} />Aprobada · falta que la confirme</span><span><i style={{ background: 'var(--vc-verde)' }} />Confirmada</span><span><i style={{ background: '#cbd5e1' }} />Otra vacación (pedida o cargada por RRHH)</span><span>Pase el mouse sobre una barra para ver las fechas.</span></div>
    </>
  )
}

/* ── LA PAPELETA (el formulario «Solicitud de vacación» del Salar, con los datos de Souly) ────── */
export function PapeletaCopia({ v, persona, unidad, k0, cfg, pasos, empresa, hoy, copia }) {
  // El saldo de la papeleta es el de la persona SIN esta vacación: se ve de dónde sale y cómo queda.
  const duo = cfg.papDuo
  const nd = n => (duo ? dec(n, 5) : dec(n, n % 1 ? 1 : 0))
  const G0 = porGestion(k0)
  const antes = duo ? k0.saldo : enVer(k0.saldo, k0, 'ent')
  const despues = r5(antes - v.dias)
  let resto = v.dias
  const reparto = []
  for (const f of G0.filas) { if (resto <= 0) break; if (f.disp <= 0) continue; const u = Math.min(f.disp, resto); reparto.push([rango(f), nd(r5(u))]); resto = r5(resto - u) }
  if (resto > 0) reparto.push(['sin saldo (excepción)', nd(resto)])
  const fin = [...v.eventos].reverse().find(e => ['Aprobación', 'Rechazo', 'Anulación', 'Vencimiento', 'Registro', 'Importación', 'Cancelación', 'No puedo'].includes(e.que))
  const sello = v.estado === 'pendiente' ? <div className="sello pend">POR APROBAR<small>Pedida el {ft(v.pedido || hoy)} · aún no descuenta del saldo</small></div>
    : v.estado === 'rechazada' ? <div className="sello rech">RECHAZADA<small>{fin ? `${cuandoTxt(fin.cuando)} · ${fin.quien}` : ''}{v.motivo ? ` · «${v.motivo}»` : ''}</small></div>
      : ['anulada', 'cancelada'].includes(v.estado) ? <div className="sello anul">{v.estado.toUpperCase()}<small>{v.motivo || ''}</small></div>
        : <div className="sello ok">APROBADA EN SOULY<small>{fin ? `${cuandoTxt(fin.cuando)} · ${fin.quien}` : ''}</small></div>
  const pedida = v.pedido ? ft(v.pedido) : cuandoTxt(v.eventos[0]?.cuando).slice(0, 10)
  const año = f => f.slice(0, 4)
  return (
    <div className="pap">
      <div className="pap-cab">
        <div><div className="h-emp">{empresa?.razonSocial || empresa?.nombre || 'La empresa'}</div><div className="h-tenue">{empresa?.nit ? `NIT ${empresa.nit}` : ''}</div>{copia && <span className="pap-copia">{copia}</span>}</div>
        <div className="pap-tit">SOLICITUD DE VACACIÓN<span>N° {numPap(v)} · {pedida}</span></div>
      </div>
      <div className="pap-per">
        <Foto persona={persona} size={58} cuadro />
        <table className="h-datos" style={{ flex: 1 }}><tbody>
          <tr><td>Colaborador</td><td>{persona.name}</td><td>Fecha de ingreso</td><td>{ft(k0.ingreso)}</td></tr>
          <tr><td>Cargo</td><td>{persona.cargo}</td><td>Gestión en curso</td><td>{k0.enCurso ? `${k0.enCurso.n}.ª · ${k0.enCurso.escala} días por año` : '—'}</td></tr>
          <tr><td>Unidad</td><td>{unidad}</td><td>Origen</td><td>{ORIGEN_VAC[v.origen]}</td></tr>
        </tbody></table>
      </div>
      <table><thead><tr><th>Tipo</th><th>Desde</th><th>Hasta</th><th>Retorno</th><th className="num">Días hábiles</th></tr></thead>
        <tbody><tr><td>{v.forma === 'medio' ? `Medio día (${parteTxt(v)})` : 'Días completos'}</td><td>{fd(v.desde)}/{año(v.desde)}</td><td>{fd(v.hasta)}/{año(v.hasta)}</td><td>{v.retorno ? `${fd(v.retorno)}/${año(v.retorno)}` : '—'}</td><td className="num"><b>{nd(v.dias)}</b></td></tr></tbody></table>
      <div className="pap-com"><span>Comentario:</span> {v.nota || '—'}</div>
      <div className="pap-saldo"><div><small>Saldo antes</small><b>{nd(antes)}</b></div><div><small>Esta vacación</small><b>− {nd(v.dias)}</b></div><div><small>Saldo después</small><b className={despues < 0 ? 'rojo' : ''}>{nd(despues)}</b></div></div>
      {cfg.papGestion && <div className="pap-ges">Se descuenta de la gestión: {reparto.map(([r, d], i) => <span key={r}>{i ? ' · ' : ''}{r}: <b>{d}</b></span>)}</div>}
      <div className="h-tenue">Días en {duo ? 'duodécimas (5 decimales)' : 'días enteros'}. Saldo al {ft(hoy)}.</div>
      {sello}
      <div className="pap-firmas"><div>{persona.name}<small>Solicitante</small></div>{pasos.filter(x => x.quien).map((x, i) => <div key={i}>{x.quien}<small>{x.rrhh ? 'RRHH · firma y sello' : x.etiq}</small></div>)}</div>
    </div>
  )
}

/* IMPRIMIR UN DOCUMENTO DE LA PANTALLA (kárdex, papeleta): se copia a un marco con los mismos estilos y
   se abre la impresión del navegador, que ofrece «Guardar como PDF». */
export function imprimirNodo(nodo, titulo) {
  if (!nodo) return
  const estilos = [...document.querySelectorAll('style, link[rel="stylesheet"]')].map(e => e.outerHTML).join('')
  const marco = document.createElement('iframe')
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(marco)
  const doc = marco.contentWindow.document
  doc.open()
  doc.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="${location.origin}/"><title>${titulo.replace(/</g, '')}</title>${estilos}<style>
    @page { size: A4 portrait; margin: 12mm; } html, body { background: #fff !important; margin: 0; }
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .vc-hoja { box-shadow: none !important; width: auto !important; min-height: calc(297mm - 26mm) !important; padding: 0 !important; }
  </style></head><body>${nodo.outerHTML}</body></html>`)
  doc.close()
  setTimeout(() => { marco.contentWindow.focus(); marco.contentWindow.print(); setTimeout(() => marco.remove(), 60000) }, 400)
}
export const hoyArchivo = hoy => hoy.split('-').reverse().join('-')

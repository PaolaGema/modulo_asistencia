import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Award, Flame, HandHeart, Users } from 'lucide-react'
import { losMejores, noSalio, sumar, total } from '../../data/asistenciaPro/indicadores'
import { fmtFecha } from '../../data/asistenciaPro/util'
import Avatar from '../../components/personas/Avatar'
import { Modal, PersonaCelda, TablaPaginada } from './comunes'

/* ── INDICADORES › PARA RECONOCER Y PARA ATENDER (elegida el 29 dic 2026) ──
   Los temas de arriba dicen cómo va la empresa; esto, a quién felicitar y con quién hablar. Tiene sus propios
   botones porque no depende del tema elegido, pero sí del período y de los filtros. Solo lo ve RR.HH. */
const n1 = x => (Math.round(x * 10) / 10).toLocaleString('es-BO')
const dias = x => `${n1(x)} ${x === 1 ? 'día' : 'días'}`
const veces = x => `${n1(x)} ${x === 1 ? 'vez' : 'veces'}`
const BIEN = { puntual: ['Más puntuales', 'a tiempo', 'De cada 100 días que debían venir, cuántos llegaron a tiempo'], asiste: ['Mejor asistencia', 'de asistencia', 'De cada 100 días que debían venir, cuántos vinieron'] }
const MAL = { f: ['Faltas', 'Días de falta sin permiso', dias], a: ['Llegadas tarde', 'Veces que llegaron tarde', veces], v: ['Sin vacaciones', 'Cumplieron el año y no salieron en los últimos 12 meses', x => dias(Math.round(x))] }

const Tarjeta = ({ Ico, titulo, sub, opciones, valor, onCambio, className = '', children }) => (
  <section className={`sec-card ind-card ${className}`}>
    <div className="sc-hd"><Ico size={16} className="ind-ico" aria-hidden="true" /><div className="ind-tit"><h3>{titulo}</h3><p>{sub}</p></div></div>
    <div className="sc-body">
      <div className="ra-op" role="group" aria-label={titulo}>{Object.entries(opciones).map(([k, [l]]) => <button key={k} type="button" aria-pressed={valor === k} onClick={() => onCambio(k)}>{l}</button>)}</div>
      {children}
    </div>
  </section>
)

export default function ReconocerAtender({ ap, vista, sel, hechos, hoy, rango, onPersona }) {
  const navegar = useNavigate()
  const [bien, setBien] = useState('puntual'), [mal, setMal] = useState('f'), [todos, setTodos] = useState(null)
  const mejores = useMemo(() => losMejores(bien, vista, sel, hechos), [bien, vista, sel, hechos])
  const rachas = useMemo(() => mejores.filter(x => x.racha > 1).sort((a, b) => b.racha - a.racha).slice(0, 4), [mejores])
  const { lista, medio } = useMemo(() => {
    const l = vista.map(g => { const nv = mal === 'v' ? noSalio(ap.saldoVacaciones(g.id), hoy) : null; return { g, nv, v: mal === 'v' ? (nv ? g.saldo : 0) : total(mal, sumar([g], sel, hechos)) } })
    const con = l.filter(x => x.v > 0).sort((a, b) => b.v - a.v || a.g.p.name.localeCompare(b.g.p.name, 'es'))
    return { lista: con, medio: con.reduce((t, x) => t + x.v, 0) / Math.max(1, mal === 'v' ? con.length : l.length) }
  }, [ap, vista, sel, hechos, hoy, mal])
  const mx = lista[0]?.v || 1, cant = MAL[mal][2]
  const detalle = x => (x.nv ? (x.nv.proxima ? `Sale el ${fmtFecha(x.nv.proxima)}` : x.nv.ultima ? `Última: ${fmtFecha(x.nv.ultima)}` : 'Sin salidas registradas') : x.g.demo.area)
  const podio = mejores.slice(0, 3)
  const abierto = todos === 'bien' ? { t: BIEN[bien][0], sub: `${BIEN[bien][2]}. ${rango}.`, col: bien === 'puntual' ? 'A tiempo' : 'Asistencia', l: mejores.map(x => ({ g: x.g, n: x.puesto, d: x.racha ? `Racha de ${dias(x.racha)}` : 'Sin racha', v: `${n1(x[bien])} %` })), otra: 'Racha' }
    : todos ? { t: MAL[mal][0], sub: `${MAL[mal][1]}. ${mal === 'v' ? 'A hoy.' : `${rango}.`}`, col: mal === 'v' ? 'Días sin tomar' : MAL[mal][0], l: lista.map((x, i) => ({ g: x.g, n: lista.findIndex(y => y.v === x.v) + 1 || i + 1, d: mal === 'v' ? detalle(x) : x.g.demo.regional, v: cant(x.v) })), otra: mal === 'v' ? 'Su vacación' : 'Regional' } : null

  return (
    <div className="ind-fila b ra">
      <Tarjeta Ico={Award} titulo="Para reconocer" sub={`${BIEN[bien][2]} · ${rango}`} opciones={BIEN} valor={bien} onCambio={setBien} className="tema-v">
        {podio.length ? <div className="ra-podio">{[1, 0, 2].filter(i => podio[i]).map(i => { const x = podio[i]; return (
          <button key={x.g.id} type="button" className={`p${x.puesto}`} style={{ order: [2, 1, 3][i] }} onClick={() => onPersona(x.g)}>
            <Avatar persona={x.g.p} size={x.puesto === 1 ? 76 : 60} /><b>{x.g.p.name}</b><small>{x.g.demo.area}</small>
            <span><strong>{n1(x[bien])} %</strong>{BIEN[bien][1]}<i aria-label={`Puesto ${x.puesto}`}>{x.puesto}</i></span>
          </button>
        ) })}</div> : <p className="ind-nada">Todavía no hay días suficientes para reconocer a alguien.</p>}
        {rachas.length > 0 && <>
          <h4 className="ra-sub"><Flame size={15} aria-hidden="true" /> Más días seguidos sin atrasos ni faltas</h4>
          <div className="ra-rachas">{rachas.map(x => <button key={x.g.id} type="button" onClick={() => onPersona(x.g)}><Avatar persona={x.g.p} size={34} /><span><b>{x.g.p.name}</b><small>{x.g.demo.area}</small></span><strong>{dias(x.racha)}</strong></button>)}</div>
        </>}
        {mejores.length > 3 && <div className="ind-pie"><button type="button" className="chip-link" onClick={() => setTodos('bien')}>Ver a todos</button></div>}
      </Tarjeta>

      <Tarjeta Ico={HandHeart} titulo="Para atender" sub={`${MAL[mal][1]}${mal === 'v' ? '' : ` · ${rango}`}`} opciones={MAL} valor={mal} onCambio={setMal} className={`tema-${mal}`}>
        {lista.length ? <div className="ra-carrera" style={{ '--medio': medio / mx }}>
          <div className="ra-medio" aria-hidden="true"><span>Promedio {n1(mal === 'v' ? Math.round(medio) : medio)}</span></div>
          {lista.slice(0, 8).map(x => <button key={x.g.id} type="button" onClick={() => onPersona(x.g)}><span><b>{x.g.p.name}</b><small>{detalle(x)}</small></span><div><i style={{ '--x': x.v / mx }}><Avatar persona={x.g.p} size={32} /></i></div><strong>{cant(x.v)}</strong></button>)}
        </div> : <p className="ind-nada">{mal === 'v' ? 'Todos los que cumplieron el año salieron de vacaciones.' : 'Nadie, en este período.'}</p>}
        {lista.length > 0 && <div className="ind-pie">{mal === 'v' && 'El promedio es de quienes no salieron.'}<button type="button" className="chip-link" onClick={() => setTodos('mal')}>{lista.length > 8 ? `Ver a los ${lista.length}` : 'Ver la lista'}</button></div>}
      </Tarjeta>

      {abierto && <Modal titulo={abierto.t} Icono={Users} ancho={740} onCerrar={() => setTodos(null)} pie={<>
        <button type="button" className="pl-btn-cancel" onClick={() => setTodos(null)}>Cerrar</button>
        {todos === 'mal' && mal === 'v' && <button type="button" className="pl-btn-save" onClick={() => navegar('/asistencia-pro/vacaciones')}>Ir a Vacaciones</button>}
      </>}>
        <p className="ind-modal-sub">{abierto.sub}</p>
        <TablaPaginada lista={abierto.l} clave={abierto.t} nombre="colaboradores" nombreUno="colaborador">
          {ver => <table className="as-table ap-tabla"><thead><tr><th>Puesto</th><th>Colaborador</th><th>{abierto.otra}</th><th className="num">{abierto.col}</th></tr></thead>
            <tbody>{ver.map(({ g, n, d, v }) => { const abrir = () => { setTodos(null); onPersona(g) }; return <tr key={g.id} className="ap-clic" onClick={abrir}><td>{n}</td><td><PersonaCelda persona={g.p} sub={`${g.p.cargo} · ${g.demo.area}`} onClick={abrir} /></td><td className="ra-nw">{d}</td><td className="num">{v}</td></tr> })}</tbody></table>}
        </TablaPaginada>
      </Modal>}
    </div>
  )
}

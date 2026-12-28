import { AlertTriangle, Link2 } from 'lucide-react'
import { PARTES_LABORALES, PARTES_PATRONALES, situacionLarga, tasaDe } from '../../data/remuneracion/aportesEspeciales'
import { nombreMesCorto } from '../../data/remuneracion/periodos'
import { hoyPer } from '../../data/remuneracion/tasasGestora'
import './remuneracion.css'

/* LAS TASAS DE LA GESTORA, UN SOLO BLOQUE PARA LAS DOS PUERTAS (14/12/2026, P1 y P6).
   Se ve igual al pie de «Datos de Gestora Pública» en la ficha y en Remuneración › Aportes
   especiales › la persona. Los hechos (afiliado, jubilado, si aporta al SIP, la edad) vienen de la
   ficha; las tasas se guardan en la lista de Aportes especiales, que es lo que lee la planilla.

   NADA CAMBIA SOLO (P2): mientras nadie toque los hechos ni las casillas, el bloque enseña lo que
   está guardado y, si Souly sugiere otra cosa, lo dice con un botón para usarlo. Si se cambian
   los hechos —registrar a un jubilado, por ejemplo— las casillas siguen la sugerencia, porque es
   RRHH quien está escribiendo. Y si al final quedan distintas de lo sugerido, pide el motivo (P7). */

const pct = n => String(n).replace('.', ',')

/* Las cuentas del bloque, una sola vez para las tres piezas. */
function cuentas(estado, p) {
  const { sin, sug, base } = estado
  // Quien hoy no está afiliado no paga nada: lo de antes es 0 %, no «como todos».
  const tAntes = estado.antesAfiliado || estado.rige ? [tasaDe(p.componentesGestora, base), tasaDe(p.componentesPatronal, base)] : [0, 0]
  const tAhora = [tasaDe(p.componentesGestora, sin), tasaDe(p.componentesPatronal, sin)]
  const tSug = [tasaDe(p.componentesGestora, sug), tasaDe(p.componentesPatronal, sug)]
  return { tAntes, tAhora, tSug, cambia: tAntes[0] !== tAhora[0] || tAntes[1] !== tAhora[1] }
}
const hoyTxt = estado => (estado.rige ? `En Aportes especiales${estado.rige.motivo ? ' · con motivo' : ''}` : estado.antesAfiliado ? 'Aporta como todos' : 'Sin afiliación: no aporta')

/* EL CHIP: de quién son las casillas que se ven. */
// «Por revisar»: lo guardado (o «como todos») no es lo que sugiere Souly y nadie lo ha decidido aún.
export const ChipTasas = ({ estado }) => {
  const [txt, cls] = estado.pendiente ? ['Por revisar', ' rev'] : estado.difiere ? ['Ajustado por RRHH', ' man'] : ['Sugerido por Souly', '']
  return <span className={`tg-chip${cls}`}>{txt}</span>
}

/* LAS CASILLAS, el aviso de «Usar lo sugerido», la explicación y el motivo. */
export function CasillasTasas({ estado, p, setBorrador }) {
  const { desde, h, sin, difiere, motivo, pendiente } = estado
  const { tSug } = cuentas(estado, p)
  const cambiar = parche => setBorrador(b => ({ ...b, error: '', ...parche }))
  const alternar = nombre => cambiar({ sin: sin.includes(nombre) ? sin.filter(x => x !== nombre) : [...sin, nombre] })
  const grupo = (titulo, partes, comps) => (
    <div className="bc-campo"><span>{titulo}</span>
      <div className="ae-desglose">
        {partes.map(x => {
          const c = comps.find(k => k.nombre === x.nombre)
          const on = !sin.includes(x.nombre)
          return (
            <label key={x.nombre} className={`ae-fila${on ? '' : ' fuera'}`}>
              <input type="checkbox" checked={on} onChange={() => alternar(x.nombre)} />
              <span className="ae-nom">{c?.nombre || x.nombre}</span>
              <span className="ae-pct">{pct(c?.pct ?? '—')} %</span>
            </label>
          )
        })}
        <div className="ae-fila ae-total"><span /><span className="ae-nom">Total</span><span className="ae-pct">{pct(tasaDe(comps, sin))} %</span></div>
      </div>
    </div>
  )
  return (
    <>
      {pendiente && (
        <div className="tg-sugiere">
          <AlertTriangle size={14} />
          <span>Lo guardado no es lo que sugiere Souly para {nombreMesCorto(desde)}: persona <b>{pct(tSug[0])} %</b>, empresa <b>{pct(tSug[1])} %</b>.</span>
          <button type="button" className="pl-btn-cancel bc-chico" onClick={() => cambiar({ usar: true, sin: null })}>Usar lo sugerido</button>
        </div>
      )}
      <div className="dc-dos ae-grupos">
        {grupo('Paga la persona', PARTES_LABORALES, p.componentesGestora)}
        {grupo('Paga la empresa', PARTES_PATRONALES, p.componentesPatronal)}
      </div>
      <div className="su-calc">Sobre su total ganado. Además, si gana más de Bs 13.000, el Aporte Nacional Solidario, que se cobra siempre.
        <div className="bc-tenue" style={{ fontSize: 12.5 }}>{difiere ? 'Usted cambió lo que sugiere Souly: escriba el motivo.' : `Souly sugiere esto por ${h.jubilado ? (h.noAporta ? 'jubilado que decidió no aportar' : 'jubilado que sigue aportando') : 'su situación'}${h.edad != null && h.edad >= 65 ? ` y la edad (${h.edad} años: sin los dos riesgos)` : ''}. Puede cambiar cualquier casilla.`}</div>
      </div>
      {difiere && (
        <label className="bc-campo"><span>Motivo <em>obligatorio porque es distinto de lo que sugiere Souly</em></span>
          <input className="pl-input" value={motivo} placeholder="Ej. resolución de la Gestora N.º … del …" onChange={ev => cambiar({ motivo: ev.target.value })} />
        </label>
      )}
    </>
  )
}

/* EL MES DESDE EL QUE SE COBRAN. */
export function DesdeTasas({ estado, setBorrador, className = 'bc-campo tg-desde' }) {
  return <label className={className}><span>Se cobran desde</span><input type="month" value={estado.desde} onChange={ev => setBorrador(b => ({ ...b, error: '', desde: ev.target.value || hoyPer() }))} /></label>
}

/* HOY → AL GUARDAR. `vertical`: apilado, para la columna del resumen. */
export function CambioTasas({ estado, p, ficha, vertical = false }) {
  const { tAntes, tAhora, cambia } = cuentas(estado, p)
  const { desde } = estado
  if (vertical) {
    return (
      <div className="tg-res">
        <div className="tg-res-fila"><small>Hoy · {nombreMesCorto(desde)}</small><span>{hoyTxt(estado)}</span>
          <div className="tg-res-n"><div><i>Persona</i><b>{pct(tAntes[0])} %</b></div><div><i>Empresa</i><b>{pct(tAntes[1])} %</b></div></div></div>
        <div className={`tg-res-fila${cambia ? ' dif' : ''}`}><small>Al guardar · desde {nombreMesCorto(desde)}</small><span>{situacionLarga(ficha, desde)}</span>
          <div className="tg-res-n"><div><i>Persona</i><b>{pct(tAhora[0])} %</b></div><div><i>Empresa</i><b>{pct(tAhora[1])} %</b></div></div></div>
        {!cambia && <p className="tg-nota" style={{ marginTop: 2 }}>Al guardar, las tasas quedan iguales.</p>}
      </div>
    )
  }
  return (
    <div className="tg-cmp">
      <div><small>Hoy guardado · {nombreMesCorto(desde)}</small><b>{hoyTxt(estado)}</b><span>Persona {pct(tAntes[0])} % · Empresa {pct(tAntes[1])} %</span></div>
      <i>→</i>
      <div className={cambia ? 'dif' : ''}><small>Al guardar · desde {nombreMesCorto(desde)}</small><b>{situacionLarga(ficha, desde)}</b><span>Persona {pct(tAhora[0])} % · Empresa {pct(tAhora[1])} %</span></div>
    </div>
  )
}

/* EL BLOQUE ENTERO, como va al pie de la tarjeta de la Gestora en la ficha. */
export function BloqueTasas({ estado, p, ficha, borrador, setBorrador, enlace }) {
  const { desde, h, rige } = estado
  if (!h.afiliado && !rige) return null
  if (!h.afiliado) {
    return (
      <div className="tg-caja">
        <p className="tg-nota">Sin afiliación no se pregunta si es jubilado: no paga Gestora{rige ? ` y, al guardar, sale de Aportes especiales desde ${nombreMesCorto(desde)}` : ''}.</p>
      </div>
    )
  }
  return (
    <div className="tg-caja">
      <div className="tg-cab">
        <div className="tg-tit"><b>Tasas de la Gestora</b><ChipTasas estado={estado} /></div>
        <DesdeTasas estado={estado} setBorrador={setBorrador} />
      </div>
      <CasillasTasas estado={estado} p={p} setBorrador={setBorrador} />
      <CambioTasas estado={estado} p={p} ficha={ficha} />
      <p className="tg-nota"><Link2 size={13} /> Esto mismo se ve y se cambia en {enlace}. Los meses anteriores y las planillas aprobadas no cambian; las abiertas piden recalcular.</p>
      {borrador.error && <div className="tg-error">{borrador.error}</div>}
    </div>
  )
}

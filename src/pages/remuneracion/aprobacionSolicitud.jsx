import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { cuentaParaPaso, leTocaPaso, quienAprueba } from '../../data/remuneracion/aprobacion'
import { fechaHora } from '../../data/remuneracion/periodos'

/* LA APROBACIÓN DE UN PRÉSTAMO O UN ANTICIPO PUNTUAL (03/11/2026, P4).

   La cadena se configura en Descuentos › Configuración y la solicitud se lleva una copia resuelta al
   registrarse (`aprobacion: { pasos, actual, hechas }`). Sin pasos, queda aprobada al registrarla.
   Las piezas de acá: resolver la cadena de una persona, avanzar un paso, y el bloque que dice en qué
   va y deja aprobar o rechazar a quien le toca (con el atajo violeta de la demo). */

/* EL CAMINO DE LA SOLICITUD: los pasos con quién aprobó y cuándo, a quién le toca ahora y, si le
   toca a la cuenta de hoy, «Aprobar» y «Rechazar». En la demo, un atajo aprueba como quien le toca.
   `textoFin` es el último hito (Desembolso, Se paga). */
export function CaminoAprobacion({ sol, textoFin, onAprobar, onRechazar }) {
  const { currentUser, users } = useUser()
  const [rechazando, setRechazando] = useState(null)
  const ap = sol.aprobacion
  if (!ap?.pasos?.length) return null
  const nombreCuenta = id => users.find(u => u.id === id)?.name || `Cuenta ${id}`
  const paso = sol.estado === 'porAprobar' ? ap.pasos[ap.actual] : null
  const puede = paso && leTocaPaso(paso, currentUser)
  const cuentaDemo = paso && !puede ? cuentaParaPaso(paso, users) : null
  // El jefe de la demo casi nunca tiene cuenta: el atajo aprueba con su nombre y lo anota.
  const nombreDemo = paso && !puede ? (cuentaDemo?.name || (paso.tipo === 'jefe' ? paso.quien : null)) : null
  const hecho = i => (ap.hechas || []).find(h => h.paso === i)
  return (
    <section className="bc-bloque aq-camino">
      <h2>Aprobación</h2>
      <ol className="aq-pasos">
        <li className="hecho"><i><Check size={11} /></i><span><b>Registró</b><small>{ap.registro || ''}{ap.desde ? ` · ${fechaHora(ap.desde)}` : ''}</small></span></li>
        {ap.pasos.map((x, i) => {
          const h = hecho(i)
          const actual = paso && i === ap.actual
          return (
            <li key={i} className={h ? 'hecho' : actual ? 'actual' : ''}>
              <i>{h ? <Check size={11} /> : i + 1}</i>
              <span><b>{x.nombre}</b><small>{h ? `Aprobó ${h.quien} · ${fechaHora(h.cuando)}${h.nota ? ` · ${h.nota}` : ''}` : actual ? `Le toca a ${quienAprueba(x, nombreCuenta)}` : quienAprueba(x, nombreCuenta)}</small></span>
            </li>
          )
        })}
        <li className={sol.estado === 'rechazado' ? 'rechazado' : sol.estado !== 'porAprobar' ? 'hecho' : ''}>
          <i>{sol.estado === 'rechazado' ? <X size={11} /> : sol.estado !== 'porAprobar' ? <Check size={11} /> : '·'}</i>
          <span><b>{sol.estado === 'rechazado' ? 'Rechazado' : textoFin}</b>{sol.estado === 'rechazado' && sol.rechazo && <small>{sol.rechazo.quien} · {sol.rechazo.motivo}</small>}</span>
        </li>
      </ol>
      {paso && (
        <div className="bc-acc" style={{ flexWrap: 'wrap' }}>
          {puede ? <>
            <button className="pl-btn-save" onClick={() => onAprobar(currentUser.name)}><Check size={14} /> Aprobar</button>
            <button className="pl-btn-cancel" onClick={() => setRechazando('')}>Rechazar</button>
          </> : <small className="bc-tenue">Lo aprueba {quienAprueba(paso, nombreCuenta)}. Le llega el aviso en el sistema real.</small>}
          {nombreDemo && <button className="rm-demo" onClick={() => onAprobar(nombreDemo, cuentaDemo ? null : 'solo en la demo')} title="Solo en el prototipo: aprueba este paso como quien le toca">Demo · aprobar como {nombreDemo.split(' ').slice(0, 2).join(' ')}</button>}
        </div>
      )}
      {rechazando !== null && (
        <div className="aq-rechazo">
          <input autoFocus value={rechazando} onChange={e => setRechazando(e.target.value)} placeholder="Motivo del rechazo" maxLength={160} />
          <button className="pl-btn-save" disabled={!rechazando.trim()} onClick={() => { onRechazar(currentUser.name, rechazando.trim()); setRechazando(null) }}>Rechazar</button>
          <button className="pl-btn-cancel" onClick={() => setRechazando(null)}>Cancelar</button>
        </div>
      )}
    </section>
  )
}

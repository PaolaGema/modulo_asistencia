import { useState } from 'react'
import { Check, EyeOff, FileCheck2, Lock, Paperclip, Send, Undo2, X } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useArchivoLocal } from '../../hooks/useArchivoLocal'
import { guardarArchivo, nuevaClaveArchivo } from '../../utils/archivosLocales'
import { LLAVE_PRESENTACIONES_OCULTAS, PRESENTACIONES } from '../../data/remuneracion/reabrir'
import { diaLocal, fechaHora, nombreMes } from '../../data/remuneracion/periodos'

/* LAS PIEZAS DE «REABRIR» (06/11/2026, P7; reglas en `reabrir.js`): las presentaciones del paso 4,
   la ventana para pedir reabrir, el pedido en camino y la pregunta de cuándo publicar las boletas
   al aprobar de nuevo. */

const fechaTxt = d => (/^\d{4}-\d{2}-\d{2}/.test(d || '') ? d.slice(0, 10).split('-').reverse().join('/') : '')

/* ── LAS PRESENTACIONES, EN EL PASO 4 «SALIDAS» ──────────────────────────────────────────────
   Una fila por entidad: «Marcar presentada» pide la fecha y, si se quiere, el comprobante (P7c).
   Con una sola marcada, la planilla ya no se reabre. Lo que la empresa no usa se oculta. */
export function Presentaciones({ periodo, info, hayAns, bloqueo, onMarcar, onDesmarcar }) {
  const [ocultas, setOcultas] = useLocalStorage(LLAVE_PRESENTACIONES_OCULTAS, [])
  const [abierta, setAbierta] = useState('')
  const hechas = info.presentaciones || {}
  const visibles = PRESENTACIONES.filter(x => !ocultas.includes(x.key) || hechas[x.key])
  const escondidas = PRESENTACIONES.filter(x => ocultas.includes(x.key) && !hechas[x.key])
  const algunas = PRESENTACIONES.filter(x => hechas[x.key])
  return (
    <section className="cfg-card rp-pres" aria-label="Presentaciones">
      <div className="rp-pres-cab">
        <h2 className="cfg-tit" style={{ margin: 0 }}>Presentaciones</h2>
        <span className="bc-tenue">Marque cada una el día que la presente. Con una sola marcada, la planilla ya no se reabre.</span>
      </div>
      {algunas.length > 0 && <p className="rp-candado"><Lock size={14} /> {bloqueo}</p>}
      <table className="rp-tb">
        <tbody>
          {visibles.map(x => {
            const h = hechas[x.key]
            const noAplica = x.soloSiHay && !hayAns && !h
            return (
              <tr key={x.key}>
                <td className="rp-q"><b>{x.titulo}</b>{x.vence && !h && <small>vence el {fechaTxt(x.vence(periodo))}</small>}</td>
                {noAplica ? <td colSpan={2} className="bc-tenue">No aplica: nadie gana más de Bs 13.000 este mes.</td>
                  : abierta === x.key ? <td colSpan={2}><FormMarcar onCancelar={() => setAbierta('')} onGuardar={d => { onMarcar(x, d); setAbierta('') }} /></td>
                  : h ? (<>
                    <td><span className="rp-ok"><Check size={14} /> Presentada el {fechaTxt(h.fecha)}</span><small className="bc-tenue rp-por">Marcó {h.por} · {fechaHora(h.cuando)}</small>{h.archivo && <Comprobante archivo={h.archivo} />}</td>
                    <td className="rp-acc"><button type="button" className="bc-link" onClick={() => onDesmarcar(x)}><Undo2 size={13} /> Desmarcar</button></td>
                  </>) : (<>
                    <td className="bc-tenue">Sin presentar</td>
                    <td className="rp-acc">
                      <button type="button" className="bc-link rp-ocultar" title="Ocultar esta fila: la empresa no presenta a esta entidad" onClick={() => setOcultas(o => [...o, x.key])}><EyeOff size={13} /> No la usamos</button>
                      <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setAbierta(x.key)}><FileCheck2 size={14} /> Marcar presentada</button>
                    </td>
                  </>)}
              </tr>
            )
          })}
        </tbody>
      </table>
      {escondidas.length > 0 && (
        <p className="bc-tenue rp-escondidas">Ocultas: {escondidas.map(x => x.titulo).join(', ')} · <button type="button" className="bc-link" onClick={() => setOcultas(o => o.filter(k => !escondidas.some(x => x.key === k)))}>Mostrar</button></p>
      )}
    </section>
  )
}

function FormMarcar({ onCancelar, onGuardar }) {
  const [fecha, setFecha] = useState(diaLocal())
  const [archivo, setArchivo] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const guardar = async () => {
    if (!fecha || guardando) return
    setGuardando(true)
    let a = null
    if (archivo) { const clave = nuevaClaveArchivo(); await guardarArchivo(clave, archivo); a = { clave, nombre: archivo.name } }
    onGuardar({ fecha, archivo: a })
  }
  return (
    <div className="rp-form">
      <label><span>Fecha</span><input type="date" className="pl-input" value={fecha} max={diaLocal()} onChange={e => setFecha(e.target.value)} /></label>
      <label className="rp-arch"><Paperclip size={14} /><span>{archivo ? archivo.name : 'Comprobante (opcional)'}</span><input type="file" accept=".pdf,image/*" hidden onChange={e => setArchivo(e.target.files?.[0] || null)} /></label>
      <span className="rp-form-acc">
        <button type="button" className="pl-btn-cancel bc-chico" onClick={onCancelar}>Cancelar</button>
        <button type="button" className="pl-btn-save bc-chico" disabled={!fecha || guardando} onClick={guardar}><Check size={14} /> Marcar</button>
      </span>
    </div>
  )
}

function Comprobante({ archivo }) {
  const url = useArchivoLocal(archivo.clave)
  return url ? <a className="bc-link rp-comp" href={url} target="_blank" rel="noreferrer"><Paperclip size={12} /> {archivo.nombre}</a>
    : <small className="bc-tenue rp-comp"><Paperclip size={12} /> {archivo.nombre}</small>
}

/* ── PEDIR REABRIR: el motivo y quiénes lo aprueban (la misma cadena de la planilla, P7a) ── */
export function VentanaReabrir({ periodo, cadena, nombreCuenta, publicadas, siguiente, onCerrar, onEnviar }) {
  const [motivo, setMotivo] = useState('')
  const listo = motivo.trim().length >= 5
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={`Reabrir la planilla de ${nombreMes(periodo)}`} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Reabrir la planilla de {nombreMes(periodo)}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: 0 }}>Vuelve al borrador para corregirla y aprobarla de nuevo. Mientras se aprueba este pedido, sigue aprobada.</p>
          <ul className="rm-ap-lista">
            <li>{publicadas ? <><b>{publicadas === 1 ? 'La boleta publicada se retira' : `Las ${publicadas} boletas publicadas se retiran`}</b>: el colaborador ve «En corrección».</> : <>No hay boletas publicadas: nadie las vio, no hay nada que retirar.</>}</li>
            <li>Al aprobarla de nuevo se pregunta cuándo publicar las boletas. Sale «Corregida» la de quien tuvo algún monto distinto.</li>
            {siguiente && <li>{siguiente}</li>}
          </ul>
          <label className="rp-mot"><span>Motivo</span>
            <textarea className="pl-input" rows={3} autoFocus placeholder="Por ejemplo: faltó el bono de producción de la sucursal Norte" value={motivo} onChange={e => setMotivo(e.target.value)} />
          </label>
          <div><span className="bc-tenue">{cadena.pasos.length > 1 ? 'Lo aprueban, en este orden:' : 'Lo aprueba:'}</span>
            <div className="rp-cad">{cadena.pasos.map((x, i) => <span key={i}>{cadena.pasos.length > 1 ? `${i + 1} · ` : ''}{x.nombre}{x.personas ? ` (${x.personas.map(nombreCuenta).join(' o ')})` : ''}</span>)}</div>
          </div>
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!listo} title={listo ? undefined : 'Escriba el motivo'} onClick={() => onEnviar(motivo.trim())}><Send size={14} /> Enviar el pedido</button>
        </div>
      </div>
    </div>
  )
}

/* ── EL PEDIDO EN CAMINO: el motivo, en qué paso va, y aprobar, rechazar o retirarlo ── */
export function PedidoReabrir({ reap, permiso, nombreCuenta, esQuienPidio, demo, onAprobar, onRechazar, onRetirar }) {
  const [rechazando, setRechazando] = useState(null)
  const paso = reap.cadena.pasos[reap.actual]
  const varios = reap.cadena.pasos.length > 1
  return (
    <div className="rp-pedido" role="status">
      <div className="rp-pedido-l">
        <b>Pedido de reabrir{varios ? ` · paso ${reap.actual + 1} de ${reap.cadena.pasos.length}` : ''}</b>
        <span>«{reap.motivo}» · lo pidió {reap.pidio} el {fechaHora(reap.cuando)}</span>
        <small>{paso.personas ? `Le toca a ${paso.personas.map(nombreCuenta).join(' o ')}` : 'Lo aprueba cualquiera'}{varios ? ` (${paso.nombre})` : ''}.{!permiso.puede && permiso.motivo ? ` ${permiso.motivo}` : ''}</small>
        {rechazando != null && (
          <div className="rp-rech">
            <input className="pl-input" autoFocus placeholder="Por qué no se reabre" value={rechazando} onChange={e => setRechazando(e.target.value)} />
            <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setRechazando(null)}>Cancelar</button>
            <button type="button" className="pl-btn-save bc-chico" disabled={!rechazando.trim()} onClick={() => { onRechazar(rechazando.trim()); setRechazando(null) }}>Rechazar</button>
          </div>
        )}
      </div>
      <div className="rp-pedido-acc">
        {esQuienPidio && <button type="button" className="bc-link" onClick={onRetirar}>Retirar el pedido</button>}
        {permiso.puede && rechazando == null && <button type="button" className="pl-btn-cancel" onClick={() => setRechazando('')}>Rechazar</button>}
        {permiso.puede && <button type="button" className="pl-btn-save" onClick={() => onAprobar()}><Check size={14} /> {varios && reap.actual < reap.cadena.pasos.length - 1 ? 'Aprobar este paso' : 'Aprobar y reabrir'}</button>}
        {demo && <button type="button" className="rm-demo" onClick={() => onAprobar(demo)} title="Solo en el prototipo: aprueba como la cuenta a la que le toca">Demo · aprobar como {demo.name.split(' ').slice(0, 2).join(' ')}</button>}
      </div>
    </div>
  )
}

/* ── AL APROBAR DE NUEVO, CUÁNDO SE PUBLICAN LAS BOLETAS (comentario de la v2: se pregunta otra vez) ── */
export function ElegirPublicacion({ valor, onCambio, fechaSugerida, dondeMano = 'en Boletas de pago' }) {
  const OP = [
    { modo: 'mano', t: 'Más tarde, a mano', d: `Quedan listas ${dondeMano} hasta que alguien pulse «Publicar».` },
    { modo: 'ahora', t: 'Ahora, al aprobar', d: 'Las ven desde este momento.' },
    { modo: 'fecha', t: 'En una fecha', d: 'Se publican solas el día y la hora que elija.' },
  ]
  return (
    <fieldset className="rp-pub">
      <legend>¿Cuándo se publican las boletas?</legend>
      {OP.map(o => (
        <label key={o.modo} className={`rp-pub-op${valor?.modo === o.modo ? ' on' : ''}`}>
          <input type="radio" name="rp-pub" checked={valor?.modo === o.modo} onChange={() => onCambio(o.modo === 'fecha' ? { modo: 'fecha', programada: valor?.programada || fechaSugerida } : { modo: o.modo })} />
          <span><b>{o.t}</b><small>{o.d}</small>
            {o.modo === 'fecha' && valor?.modo === 'fecha' && <input type="datetime-local" className="pl-input rp-pub-f" value={valor.programada || ''} min={`${diaLocal()}T00:00`} onChange={e => onCambio({ modo: 'fecha', programada: e.target.value })} />}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

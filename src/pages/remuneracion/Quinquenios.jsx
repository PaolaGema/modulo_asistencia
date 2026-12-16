import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Check, Paperclip, Plus, Undo2, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import { ESTADOS_QUINQUENIO, TIPOS_QUINQUENIO, desdeProximo, masAnios, masDias, mesesAntesDe, montoQuinquenio, puedenPedir } from '../../data/remuneracion/quinquenios'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { ahora, diaLocal, nombreMesCorto } from '../../data/remuneracion/periodos'
import { fechaTxt } from '../../data/remuneracion/retiros'
import { usePeriodos, useQuinquenios } from './useRemuneracion'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* INDEMNIZACIÓN Y RETIRO › QUINQUENIO (23/11/2026).

   La lista de los quinquenios (y adelantos) de la empresa, con su período, su carta y su estado.
   Arriba, quién ya cumplió 5 años y puede pedirlo (solo informa: no se paga solo). Registrar uno
   pide la persona y la fecha de la carta; Souly pone el período (5 años desde el ingreso o el
   último cobrado), el promedio de los 3 meses antes de la carta y el monto. Los cobrados antes de
   Souly se cargan a mano: el finiquito los necesita. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const nuevoId = () => `qq${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export default function Quinquenios() {
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [lista, setLista] = useQuinquenios()
  const [aviso, mostrarAviso] = useAviso()
  const [ventana, setVentana] = useState(null)
  const [accion, setAccion] = useState(null) // { q, que: 'aprobar' | 'pagar' | 'anular' }
  const [verPueden, setVerPueden] = useState(false)
  const hoy = diaLocal()
  const persona = id => colaboradores.find(c => c.id === id)
  const pueden = useMemo(() => puedenPedir(colaboradores, lista, hoy), [colaboradores, lista, hoy])
  const filas = [...(lista || [])].sort((a, b) => (b.carta || b.hasta || '').localeCompare(a.carta || a.hasta || ''))

  function cambiar(q, cambio, que) {
    const antes = lista
    setLista(prev => prev.map(x => (x.id === q.id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setLista(antes))
  }
  function ejecutar() {
    const { q, que } = accion
    setAccion(null)
    if (que === 'aprobar') cambiar(q, { estado: 'aprobado' }, 'Aprobó el quinquenio')
    if (que === 'pagar') cambiar(q, { estado: 'pagado', pagado: hoy }, `Marcó pagado el ${fechaTxt(hoy)}`)
    if (que === 'anular') cambiar(q, { estado: 'anulado' }, 'Anuló el quinquenio')
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Quinquenio</h1>
          <p className="pl-subtitle">Lo que se paga cada 5 años de trabajo cuando la persona lo pide con una carta. No se pierde: se acumula hasta que lo pida o se retire. La empresa tiene un mes para pagarlo.</p>
        </div>
        <button className="pl-btn-save" onClick={() => setVentana({})}><Plus size={14} /> Registrar un quinquenio</button>
      </div>

      {pueden.length > 0 && (
        <section className="pr-franja" aria-label="Ya pueden pedirlo">
          <div className="pr-franja-cab"><span className="pr-franja-cuenta">{pueden.length}</span> Ya cumplieron 5 años<small>Solo informa: se paga cuando la persona lo pide. Si alguno ya lo cobró antes de Souly, regístrelo como «Cobrado antes de Souly» y sale de esta lista.</small></div>
          {(verPueden ? pueden.slice(0, 100) : pueden.slice(0, 3)).map(x => (
            <div key={x.persona.id} className="pr-franja-it">
              <Check size={14} className="pr-franja-ico" />
              <span className="pr-franja-txt"><b>{x.persona.name}</b> del {fechaTxt(x.desde)} al {fechaTxt(x.hasta)}</span>
              <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setVentana({ personaId: x.persona.id })}>Registrar</button>
            </div>
          ))}
          {pueden.length > 3 && <button type="button" className="pr-franja-mas" onClick={() => setVerPueden(v => !v)}>{verPueden ? 'Ver menos' : `Ver los ${pueden.length}`}</button>}
        </section>
      )}

      {!filas.length ? (
        <div className="sec-card"><EmptyState icon={Paperclip} title="Todavía no hay quinquenios" description="Registre la carta de solicitud: Souly calcula el período, el promedio y el monto. Cargue también los cobrados antes de Souly, que el finiquito descuenta." /></div>
      ) : (
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th>Carta</th><th className="num">Promedio</th><th className="num">Monto</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {filas.map(q => {
                const p = persona(q.personaId)
                const plazo = q.carta ? masDias(q.carta, 30) : null
                return (
                  <tr key={q.id}>
                    <td>{p ? <Persona persona={p} /> : `#${q.personaId}`}</td>
                    <td>{TIPOS_QUINQUENIO[q.tipo]?.t}{q.respaldo && <div className="rm-sub">con respaldo</div>}</td>
                    <td>{fechaTxt(q.desde)} · {fechaTxt(q.hasta)}</td>
                    <td>{q.carta ? fechaTxt(q.carta) : '—'}{q.estado !== 'pagado' && q.estado !== 'anulado' && plazo && <div className={`rm-sub${plazo < hoy ? ' ag-rojo' : ''}`}>pagar hasta el {fechaTxt(plazo)}</div>}</td>
                    <td className="num">{q.promedio ? bs(q.promedio) : '—'}</td>
                    <td className="num"><b>{bs(q.monto)}</b></td>
                    <td><span className={`rm-chip ${ESTADOS_QUINQUENIO[q.estado]?.tono}`}>{ESTADOS_QUINQUENIO[q.estado]?.t}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {q.estado === 'solicitado' && <button className="bc-link" onClick={() => setAccion({ q, que: 'aprobar' })}>Aprobar</button>}
                      {q.estado === 'aprobado' && <button className="bc-link" onClick={() => setAccion({ q, que: 'pagar' })}>Marcar pagado</button>}
                      {q.estado !== 'anulado' && q.estado !== 'pagado' && <button className="bc-link ag-rojo" style={{ marginLeft: 10 }} onClick={() => setAccion({ q, que: 'anular' })}><Undo2 size={12} /> Anular</button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="ag-nota">Un quinquenio es siempre de 5 años: lo que pase de eso es un adelanto de indemnización, con su propio período. Todo lo cobrado lo descuenta el finiquito.</p>

      {ventana && <VentanaQuinquenio inicial={ventana} lista={lista} onGuardar={(q, texto) => { const antes = lista; setLista(prev => [...(prev || []), q]); mostrarAviso(texto, () => setLista(antes)) }} onCerrar={() => setVentana(null)} />}
      {accion && (
        <VentanaConfirmar titulo={{ aprobar: 'Aprobar el quinquenio', pagar: 'Marcar como pagado', anular: 'Anular el quinquenio' }[accion.que]} no="Cancelar"
          si={{ aprobar: 'Aprobar', pagar: 'Marcar pagado', anular: 'Anular' }[accion.que]} peligro={accion.que === 'anular'} onNo={() => setAccion(null)} onSi={ejecutar}>
          <p style={{ margin: 0 }}>{persona(accion.q.personaId)?.name} · {TIPOS_QUINQUENIO[accion.q.tipo]?.t} · Bs {bs(accion.q.monto)}. {accion.que === 'anular' ? 'El finiquito deja de descontarlo. Queda en el historial.' : accion.que === 'pagar' ? 'Queda cerrado: el finiquito lo descuenta.' : 'Después se marca como pagado.'}</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

function VentanaQuinquenio({ inicial, lista, onGuardar, onCerrar }) {
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [periodos] = usePeriodos()
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  const hoy = diaLocal()
  const [personaId, setPersonaId] = useState(inicial.personaId ?? null)
  const [tipo, setTipo] = useState('quinquenio')
  const [carta, setCarta] = useState(hoy)
  const [hastaAdel, setHastaAdel] = useState('')
  const [previo, setPrevio] = useState({ desde: '', hasta: '', monto: '' })
  const [manuales, setManuales] = useState({})
  const [respaldo, setRespaldo] = useState(null)
  const archivo = useRef(null)
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  const p = colaboradores.find(c => c.id === personaId)
  const desde = tipo === 'previo' ? previo.desde : p ? desdeProximo(p, lista) : ''
  const hasta = tipo === 'quinquenio' && desde ? masDias(masAnios(desde, 5), -1) : tipo === 'adelanto' ? hastaAdel : previo.hasta
  const meses = carta ? mesesAntesDe(carta).map(per => {
    const f = (aprobadas.get(per) || []).find(x => x.persona?.id === personaId)
    return { per, monto: manuales[per] ?? f?.totalGanado ?? 0, de: manuales[per] != null ? 'escrito' : f ? 'planilla' : 'falta' }
  }) : []
  const calc = tipo !== 'previo' && desde && hasta ? montoQuinquenio(tipo, meses, desde, hasta) : null
  const monto = tipo === 'previo' ? Number(String(previo.monto).replace(/\./g, '').replace(',', '.')) || 0 : calc?.monto || 0
  const falta = personaId == null ? 'Elija a la persona' : !desde ? 'Falta la fecha de ingreso en su ficha' : tipo === 'quinquenio' && hasta >= carta ? `Todavía no cumple los 5 años: los cumple el ${fechaTxt(masDias(hasta, 1))}`
    : tipo === 'adelanto' && (!hastaAdel || hastaAdel < desde) ? 'Escriba hasta qué fecha cubre el adelanto' : tipo === 'previo' && (!previo.desde || !previo.hasta || !(monto > 0)) ? 'Escriba el período y el monto cobrado'
    : tipo !== 'previo' && meses.some(m => !(Number(m.monto) > 0)) ? 'Faltan sueldos para el promedio: escríbalos' : null
  async function adjuntar(e) { const f = e.target.files?.[0]; e.target.value = ''; if (f) setRespaldo(await leerAdjunto(f)) }
  function guardar() {
    if (falta) return
    const q = { id: nuevoId(), personaId, tipo, desde, hasta, carta: tipo === 'previo' ? '' : carta, promedio: calc?.promedio || 0, monto, meses: tipo === 'previo' ? [] : meses,
      estado: tipo === 'previo' ? 'pagado' : 'solicitado', respaldo, creado: ahora(), por: currentUser.name,
      historial: [{ cuando: ahora(), quien: currentUser.name, que: `Registró ${TIPOS_QUINQUENIO[tipo].t.toLowerCase()}: Bs ${bs(monto)}` }] }
    onGuardar(q, `${TIPOS_QUINQUENIO[tipo].t}: ${p.name}, Bs ${bs(monto)}`)
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar un quinquenio" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Registrar un quinquenio</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span>{inicial.personaId != null ? <Persona persona={p || { id: personaId, name: '' }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}</div>
          <div className="dc-pest" role="tablist" style={{ margin: 0 }}>
            {Object.entries(TIPOS_QUINQUENIO).map(([k, x]) => <button key={k} type="button" className={tipo === k ? 'on' : ''} onClick={() => setTipo(k)} title={x.t}>{x.corto}</button>)}
          </div>
          {tipo === 'previo' ? (
            <>
              <div className="dc-dos">
                <label className="bc-campo"><span>Desde</span><input type="date" value={previo.desde} onChange={e => setPrevio({ ...previo, desde: e.target.value })} /></label>
                <label className="bc-campo"><span>Hasta</span><input type="date" value={previo.hasta} onChange={e => setPrevio({ ...previo, hasta: e.target.value })} /></label>
              </div>
              <label className="bc-campo"><span>Monto cobrado (Bs)</span><input type="text" inputMode="decimal" value={previo.monto} onChange={e => setPrevio({ ...previo, monto: e.target.value })} /></label>
            </>
          ) : (
            <>
              <div className="dc-dos">
                <label className="bc-campo"><span>Fecha de la carta</span><input type="date" value={carta} onChange={e => setCarta(e.target.value)} /></label>
                {tipo === 'adelanto' && <label className="bc-campo"><span>Cubre hasta</span><input type="date" value={hastaAdel} min={desde || undefined} max={carta || undefined} onChange={e => setHastaAdel(e.target.value)} /></label>}
              </div>
              {p && desde && <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>Período: del {fechaTxt(desde)} al {hasta ? fechaTxt(hasta) : '…'}{desde !== p.ficha?.['3.25'] ? ' (desde el último cobrado)' : ' (desde el ingreso)'}.</p>}
              {meses.length > 0 && personaId != null && (
                <div className="re-promedio">
                  <span className="re-prom-tit"><b>Promedio</b> de los 3 meses antes de la carta</span>
                  {meses.map(m => (
                    <label key={m.per} className="re-mes">{nombreMesCorto(m.per)}
                      {m.de === 'planilla' ? <b>{bs(m.monto)}</b> : <input type="text" inputMode="decimal" placeholder="Escribir" value={manuales[m.per] ?? ''} onChange={e => setManuales({ ...manuales, [m.per]: Number(String(e.target.value).replace(/\./g, '').replace(',', '.')) || 0 })} />}
                      <small className="bc-tenue">{m.de === 'planilla' ? 'planilla aprobada' : 'escrito'}</small>
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="bc-campo">
            <span>Respaldo <em>la carta, el extracto · opcional</em></span>
            {respaldo ? <div className="dc-adjunto"><Respaldo r={respaldo} /><button type="button" className="bc-link-x" onClick={() => setRespaldo(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
          </div>
          {!falta && <div className="su-calc">{tipo === 'previo' ? <>Cobrado: <b>Bs {bs(monto)}</b>. Queda como pagado; el finiquito lo descuenta.</> : <>Promedio {bs(calc.promedio)} · {calc.formula} = <b>Bs {bs(monto)}</b>{tipo === 'quinquenio' && <div className="bc-tenue" style={{ fontSize: 12.5 }}>Se paga hasta el {fechaTxt(masDias(carta, 30))} (un mes desde la carta).</div>}</>}</div>}
          {falta && personaId != null && <p className="ag-nota ag-amarillo" style={{ margin: 0 }}><AlertTriangle size={13} /> {falta}</p>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta && personaId == null ? falta : ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Registrar</button>
        </div>
      </div>
    </div>
  )
}

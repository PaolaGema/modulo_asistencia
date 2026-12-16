import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Paperclip, Pencil, Plus, ShieldCheck, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  PARTES_LABORALES, PARTES_PATRONALES, SITUACIONES, cumple65, edadEn, especialesDelPeriodo, sinCobrarDe, situacionTxt, tasaDe,
} from '../../data/remuneracion/aportesEspeciales'
import { ahora, diaLocal, mesAnterior, nombreMesCorto } from '../../data/remuneracion/periodos'
import { useAportesEspeciales, useParametrosGuardados } from './useRemuneracion'
import { parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* PLANILLA DE SUELDOS › APORTES ESPECIALES (23/11/2026, decisiones D2 y D3 del 21/11).

   Las personas que no aportan a la Gestora como todos —jubilados que siguen trabajando, mayores de
   65— con una casilla por cada parte. La planilla del mes cobra solo las marcadas. Vive aquí y no
   en la ficha (la ficha está en producción: se pasa allá después, con los desarrolladores).

   A LOS 65 NO CAMBIA NADA SOLO (D2 = B): arriba, un aviso con quién cumplió 65 o figura como
   jubilado en su ficha y no está en la lista; RRHH decide si lo agrega.

   CAMBIAR UNA CASILLA MUEVE LA PLANILLA: no es de un clic. Se edita en una ventana que muestra lo
   que cambia, y al guardar queda «Deshacer» y una línea en el historial de la persona. */

const pct = n => String(n).replace('.', ',')
const nuevoId = () => `ae${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const hoyPer = () => diaLocal().slice(0, 7)
const fechaTxt = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '')

export default function AportesEspeciales() {
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const guardados = useParametrosGuardados()
  const [lista, setLista] = useAportesEspeciales()
  const [aviso, mostrarAviso] = useAviso()
  const [ventana, setVentana] = useState(null) // { entrada?, personaId? }
  const [quitar, setQuitar] = useState(null)
  const [quitarDesde, setQuitarDesde] = useState(hoyPer())
  const hoy = diaLocal()
  const per = hoyPer()
  const p = useMemo(() => parametrosDelPeriodo(per, guardados), [per, guardados])
  const persona = id => colaboradores.find(c => c.id === id) || null

  // Los que rigen hoy, y los que ya salieron (con su «hasta»), aparte.
  const vigentes = especialesDelPeriodo(lista, per)
  const filas = Object.values(vigentes).map(e => ({ e, persona: persona(e.personaId) })).filter(x => x.persona)
    .sort((a, b) => a.persona.name.localeCompare(b.persona.name))
  const futuras = (lista || []).filter(e => e.desde > per && !vigentes[e.personaId])
  const enLista = new Set((lista || []).filter(e => !e.hasta || e.hasta >= per).map(e => e.personaId))

  /* LOS AVISOS: quien cumplió 65 o la ficha dice jubilado, sigue activo y no está en la lista. */
  const avisos = colaboradores.filter(c => c.status === 'activo' && !enLista.has(c.id)).map(c => {
    const edad = edadEn(c.ficha?.['1.21'], hoy)
    const aporta = c.ficha?.['3.43'] === 'si'
    // Primero lo que dice la ficha: un jubilado de 65 o más es «jubilado», no «65 sin jubilarse».
    if (c.ficha?.['3.48'] === 'si') return { c, texto: `su ficha dice que es jubilado${edad != null ? ` (${edad} años)` : ''}${aporta ? ' y que aporta: hoy paga todo' : ' y que no aporta: hoy no se le cobra nada'}. Revise qué partes paga.`, situacion: aporta ? 'jubiladoAporta' : 'jubiladoNoAporta' }
    if (edad != null && edad >= 65) return { c, texto: `cumplió 65 el ${fechaTxt(cumple65(c.ficha['1.21']))} (${edad} años). Desde los 65 la ley (Ley 065, art. 83) no cobra los dos riesgos; ${aporta ? 'hoy sigue pagando todo' : 'su ficha dice que no aporta: hoy no se le cobra nada'}.`, situacion: 'mayor65' }
    return null
  }).filter(Boolean)

  function guardar(entrada, que, detalle) {
    const antes = lista
    const linea = { cuando: ahora(), quien: currentUser.name, que, ...(detalle?.length ? { detalle } : {}) }
    setLista(prev => {
      const sin = (prev || []).filter(x => x.id !== entrada.id)
      return [...sin, { ...entrada, historial: [linea, ...(entrada.historial || [])] }]
    })
    mostrarAviso(`${que}: guardado. Las planillas abiertas piden recalcular.`, () => setLista(antes))
  }

  function confirmarQuitar() {
    const e = quitar.e
    const hasta = mesAnterior(quitarDesde)
    const antes = lista
    const linea = { cuando: ahora(), quien: currentUser.name, que: 'La quitó de la lista', detalle: [`Desde ${nombreMesCorto(quitarDesde)} aporta como dice su ficha`] }
    setLista(prev => (hasta < e.desde
      ? (prev || []).filter(x => x.id !== e.id)
      : (prev || []).map(x => (x.id === e.id ? { ...x, hasta, historial: [linea, ...(x.historial || [])] } : x))))
    setQuitar(null)
    mostrarAviso(`${quitar.persona.name} sale de la lista desde ${nombreMesCorto(quitarDesde)}`, () => setLista(antes))
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Aportes especiales</h1>
          <p className="pl-subtitle">Las personas que no aportan a la Gestora como todos: jubilados que siguen trabajando y mayores de 65. Cada casilla es una parte del aporte; la planilla del mes cobra solo las marcadas. La ficha no se toca.</p>
        </div>
        <button className="pl-btn-save" onClick={() => setVentana({})}><Plus size={14} /> Agregar persona</button>
      </div>

      {avisos.length > 0 && (
        <section className="pr-franja" aria-label="Avisos">
          <div className="pr-franja-cab"><span className="pr-franja-cuenta">{avisos.length}</span> Para revisar<small>Souly no cambia nada solo: usted decide si los agrega.</small></div>
          {avisos.map(a => (
            <div key={a.c.id} className="pr-franja-it">
              <AlertTriangle size={14} className="pr-franja-ico" />
              <span className="pr-franja-txt"><b>{a.c.name}</b> {a.texto}</span>
              <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setVentana({ personaId: a.c.id, situacion: a.situacion })}>Agregar</button>
            </div>
          ))}
        </section>
      )}

      {!filas.length && !futuras.length ? (
        <div className="sec-card"><EmptyState icon={ShieldCheck} title="Nadie aporta distinto todavía" description="Agregue a quien está jubilado o tiene 65 o más y marque qué partes del aporte paga. Mientras no esté aquí, la planilla le cobra lo que dice su ficha." /></div>
      ) : (
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Situación</th><th>Paga la persona</th><th>Paga la empresa</th><th /></tr></thead>
            <tbody>
              {[...filas, ...futuras.map(e => ({ e, persona: persona(e.personaId) })).filter(x => x.persona)].map(({ e, persona: pe }) => {
                const edad = edadEn(pe.ficha?.['1.21'], hoy)
                const sinTxt = partes => { const no = partes.filter(x => e.sinCobrar.includes(x.nombre)).map(x => x.corto.toLowerCase()); return no.length ? `sin ${no.join(' ni ')}` : 'todo' }
                return (
                  <tr key={e.id}>
                    <td><Persona persona={pe} sub={`${edad != null ? `${edad} años` : 'sin fecha de nacimiento'}${pe.status !== 'activo' ? ' · ya no trabaja' : ''}`} /></td>
                    <td>{situacionTxt(e.situacion)}<div className="rm-sub">desde {nombreMesCorto(e.desde)}{e.respaldo ? ' · con respaldo' : ''}</div></td>
                    <td><b>{pct(tasaDe(p.componentesGestora, e.sinCobrar))} %</b><div className="rm-sub">{sinTxt(PARTES_LABORALES)}</div></td>
                    <td><b>{pct(tasaDe(p.componentesPatronal, e.sinCobrar))} %</b><div className="rm-sub">{sinTxt(PARTES_PATRONALES)}</div></td>
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                      <button type="button" className="bc-link" onClick={() => setVentana({ entrada: e })}><Pencil size={13} /> Editar</button>
                      <button type="button" className="bc-link ag-rojo" style={{ marginLeft: 12 }} onClick={() => { setQuitarDesde(per); setQuitar({ e, persona: pe }) }}>Quitar</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="ag-nota">El Aporte Nacional Solidario (por tramos, sobre lo que pasa de Bs 13.000) no lleva casilla: se cobra siempre. Las tasas son las que rigen hoy en Parámetros. Pendiente de confirmar: si al jubilado le corresponden el aporte patronal solidario y la provivienda (vienen marcados, como dice el folleto de la Gestora para dependientes).</p>

      {ventana && <VentanaAporte inicial={ventana} lista={lista} p={p} persona={persona} onGuardar={guardar} onCerrar={() => setVentana(null)} />}
      {quitar && (
        <VentanaConfirmar titulo={`Quitar a ${quitar.persona.name}`} no="Cancelar" si="Quitar de la lista" onNo={() => setQuitar(null)} onSi={confirmarQuitar}>
          <p style={{ marginTop: 0 }}>Desde el mes que elija, la planilla le cobra lo que dice su ficha{quitar.persona.ficha?.['3.43'] === 'si' ? ' (todo el aporte)' : ' (su ficha dice que no aporta: nada)'}. Las planillas aprobadas no cambian.</p>
          <label className="bc-campo"><span>Desde qué mes</span><input type="month" value={quitarDesde} onChange={ev => setQuitarDesde(ev.target.value || per)} /></label>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

/* AGREGAR O EDITAR: la persona, desde qué mes, la situación —que marca las casillas sola— y las
   casillas, que RRHH puede cambiar. Muestra cuánto paga antes de guardar. */
function VentanaAporte({ inicial, lista, p, persona, onGuardar, onCerrar }) {
  const e0 = inicial.entrada || null
  const [personaId, setPersonaId] = useState(e0?.personaId ?? inicial.personaId ?? null)
  const [desde, setDesde] = useState(e0?.desde || hoyPer())
  const pe = personaId != null ? persona(personaId) : null
  const edad = pe ? edadEn(pe.ficha?.['1.21'], `${desde}-28`) : null
  const [situacion, setSituacion] = useState(e0?.situacion || inicial.situacion || 'jubiladoAporta')
  const [sinCobrar, setSinCobrar] = useState(e0?.sinCobrar || null)
  const [respaldo, setRespaldo] = useState(e0?.respaldo || null)
  const archivo = useRef(null)
  useEffect(() => {
    const k = ev => { if (ev.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])
  // Lo que marca Souly según la situación y la edad, hasta que RRHH toque una casilla.
  const sugerido = sinCobrarDe(situacion, edad)
  const sin = sinCobrar ?? sugerido
  const tocada = sinCobrar !== null && [...sinCobrar].sort().join() !== [...sugerido].sort().join()
  const cambiarSituacion = s => { setSituacion(s); setSinCobrar(null) }
  const alternar = nombre => setSinCobrar(sin.includes(nombre) ? sin.filter(x => x !== nombre) : [...sin, nombre])
  const yaEsta = !e0 && personaId != null && (lista || []).some(x => x.personaId === personaId && (!x.hasta || x.hasta >= desde))
  const falta = personaId == null ? 'Elija a la persona' : !desde ? 'Elija desde qué mes' : yaEsta ? 'Ya está en la lista: edítela desde la tabla' : null

  async function adjuntar(ev) {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (f) setRespaldo(await leerAdjunto(f))
  }
  function guardar() {
    if (falta) return
    const nueva = { ...(e0 || { id: nuevoId(), personaId, creada: ahora() }), desde, situacion, sinCobrar: sin, respaldo }
    const txt = x => (x.length ? `no paga ${x.map(n => n.toLowerCase()).join(', ')}` : 'paga todo')
    if (e0) {
      const cambios = [e0.situacion !== situacion && `Situación: ${situacionTxt(e0.situacion)} → ${situacionTxt(situacion)}`, e0.desde !== desde && `Desde: ${nombreMesCorto(e0.desde)} → ${nombreMesCorto(desde)}`,
        [...e0.sinCobrar].sort().join() !== [...sin].sort().join() && `Partes: ${txt(e0.sinCobrar)} → ${txt(sin)}`, (e0.respaldo?.nombre || '') !== (respaldo?.nombre || '') && `Respaldo: ${e0.respaldo?.nombre || 'sin'} → ${respaldo?.nombre || 'sin'}`].filter(Boolean)
      if (cambios.length) onGuardar(nueva, `Editó a ${pe?.name}`, cambios)
    } else {
      onGuardar(nueva, `Agregó a ${pe?.name}`, [`${situacionTxt(situacion)}, desde ${nombreMesCorto(desde)}: ${txt(sin)} (${pct(tasaDe(p.componentesGestora, sin))} %)`])
    }
    onCerrar()
  }
  /* EL DESGLOSE, COMO UNA CUENTA (Refero: «Tax rate lookup» de Square): cada parte en su fila con
     su casilla y su porcentaje alineado a la derecha, y el total del grupo abajo. Lo que no se
     cobra queda tachado, para que se lea qué sale de la suma. */
  const grupo = (titulo, partes, comps) => (
    <div className="bc-campo"><span>{titulo}</span>
      <div className="ae-desglose">
        {partes.map(x => {
          const marcada = !sin.includes(x.nombre)
          const c = comps.find(k => k.nombre === x.nombre)
          return (
            <label key={x.nombre} className={`ae-fila${marcada ? '' : ' fuera'}`}>
              <input type="checkbox" checked={marcada} onChange={() => alternar(x.nombre)} />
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
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={e0 ? 'Editar aporte especial' : 'Agregar persona'} onClick={ev => ev.stopPropagation()}>
        <div className="pl-modal-header"><h2>{e0 ? `Editar · ${pe?.name || ''}` : 'Agregar persona'}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span>
            {e0 ? <Persona persona={pe || { id: personaId, name: `Persona ${personaId}` }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}
            {pe && <small className="bc-tenue">{edad != null ? `${edad} años en ${nombreMesCorto(desde)}` : 'Su ficha no tiene la fecha de nacimiento: Souly no puede ver si tiene 65.'}</small>}
          </div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Desde qué mes</span><input type="month" value={desde} onChange={ev => setDesde(ev.target.value)} /></label>
            <label className="bc-campo"><span>Situación</span>
              <select value={situacion} onChange={ev => cambiarSituacion(ev.target.value)}>
                {SITUACIONES.map(s => <option key={s.id} value={s.id}>{s.t}</option>)}
              </select>
            </label>
          </div>
          <div className="dc-dos ae-grupos">
            {grupo('Paga la persona', PARTES_LABORALES, p.componentesGestora)}
            {grupo('Paga la empresa', PARTES_PATRONALES, p.componentesPatronal)}
          </div>
          <div className="su-calc">
            Sobre su total ganado. Además, si gana más de Bs 13.000, el Aporte Nacional Solidario, que se cobra siempre.
            <div className="bc-tenue" style={{ fontSize: 12.5 }}>{tocada ? 'Cambió lo que Souly marcó para esta situación.' : `Souly marcó las casillas según la situación${edad != null && edad >= 65 ? ' y la edad (65 o más: sin los dos riesgos)' : ''}. Puede cambiar cualquiera.`}</div>
          </div>
          <div className="bc-campo">
            <span>Respaldo <em>resolución de la Gestora u otro · opcional</em></span>
            {respaldo ? <div className="dc-adjunto"><Respaldo r={respaldo} /><button type="button" className="bc-link-x" onClick={() => setRespaldo(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
          </div>
          {e0?.historial?.length > 0 && (
            <div className="bc-campo"><span>Historial</span>
              <ul className="ae-hist">{e0.historial.map((h, i) => <li key={i}><b>{h.que}</b> · {h.quien} · {fechaTxt(h.cuando.slice(0, 10))}{h.detalle?.map((d, j) => <div key={j} className="bc-tenue">{d}</div>)}</li>)}</ul>
            </div>
          )}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || 'Las planillas aprobadas no cambian; las abiertas piden recalcular.'}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>{e0 ? 'Guardar cambios' : 'Agregar'}</button>
        </div>
      </div>
    </div>
  )
}

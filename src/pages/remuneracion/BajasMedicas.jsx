import { useEffect, useMemo, useRef, useState } from 'react'
import { Paperclip, Pencil, Plus, Undo2, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import { TIPOS_BAJA, diasEntre, fechaTxt, seCruza } from '../../data/remuneracion/subsidios'
import { ahora, diaLocal } from '../../data/remuneracion/periodos'
import { SIN_FILTROS, filtrar, indiceNodos, ubicacionDe } from '../../data/remuneracion/ubicacion'
import { useBajas } from './useRemuneracion'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Paginacion, Persona, usePaginado } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import FiltrosPlanilla from './FiltrosPlanilla'
import './remuneracion.css'

/* PLANILLA DE SUELDOS › BAJAS MÉDICAS (23/11/2026, D11 de Israel y decisión 1 de Fabiola).

   UN REGISTRO SIMPLE: quién, tipo, desde, hasta y el certificado si lo hay. No cambia la planilla
   del mes —el sueldo va completo— pero la fila de la persona dice «De baja del … al …». Sirve de
   dato para lo que devuelve la Caja y para Asistencia, más adelante. Si cae en plena vacación, el
   saldo lo ajusta el usuario en Vacaciones. Usa la misma lista de antes, así no se pierde nada. */

const nuevoId = () => `ba${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export default function BajasMedicas() {
  const { colaboradores, nodos } = useOnboardingData()
  const porId = useMemo(() => indiceNodos(nodos), [nodos])
  const { currentUser } = useUser()
  const [bajas, setBajas] = useBajas()
  const [aviso, mostrarAviso] = useAviso()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [ventana, setVentana] = useState(null) // {} o { baja }
  const [anular, setAnular] = useState(null)
  const hoy = diaLocal()
  const item = id => { const p = colaboradores.find(c => c.id === id); return p ? { persona: p, ub: ubicacionDe(p, nodos, porId) } : { persona: { id, name: `Persona ${id}` }, ub: null } }
  const filas = (bajas || []).filter(b => !b.anulada).map(b => ({ ...item(b.personaId), baja: b })).sort((a, b) => b.baja.desde.localeCompare(a.baja.desde))
  const vistas = filtrar(filas, filtros, busqueda, porId)
  const pg = usePaginado(vistas, 50, `${busqueda}|${JSON.stringify(filtros)}`)

  function guardar(b, que) {
    const antes = bajas
    setBajas(prev => {
      const otra = (prev || []).find(x => x.id === b.id)
      const linea = { cuando: ahora(), quien: currentUser.name, que }
      return otra ? prev.map(x => (x.id === b.id ? { ...x, ...b, historial: [linea, ...(x.historial || [])] } : x)) : [...(prev || []), { ...b, creada: ahora(), por: currentUser.name, historial: [linea] }]
    })
    mostrarAviso(`${que}: guardado`, () => setBajas(antes))
  }
  function confirmarAnular() {
    const antes = bajas
    setBajas(prev => prev.map(x => (x.id === anular.baja.id ? { ...x, anulada: { cuando: ahora(), por: currentUser.name, motivo: 'Anulada' } } : x)))
    setAnular(null)
    mostrarAviso('Baja anulada', () => setBajas(antes))
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Bajas médicas</h1>
          <p className="pl-subtitle">Un registro de quién estuvo de baja y cuándo. La planilla del mes no cambia: el sueldo va completo y la fila dice «De baja».</p>
        </div>
        <button className="pl-btn-save" onClick={() => setVentana({})}><Plus size={14} /> Registrar una baja</button>
      </div>
      {!filas.length ? (
        <div className="sec-card"><EmptyState icon={Paperclip} title="Todavía no hay bajas médicas" description="Registre quién, el tipo y las fechas. Si la baja cae en plena vacación, ajuste el saldo en Vacaciones." /></div>
      ) : <>
        <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda} />
        <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="as-table rm-tabla pll-tabla">
            <thead><tr><th>Colaborador</th><th>Tipo</th><th>Del · al</th><th className="num">Días</th><th>Certificado</th><th /></tr></thead>
            <tbody>
              {pg.visibles.map(x => (
                <tr key={x.baja.id}>
                  <td><Persona persona={x.persona} /></td>
                  <td>{TIPOS_BAJA[x.baja.tipo]?.t}{x.baja.desde <= hoy && hoy <= x.baja.hasta && <div className="rm-sub">en curso</div>}</td>
                  <td>{fechaTxt(x.baja.desde)} · {fechaTxt(x.baja.hasta)}</td>
                  <td className="num">{diasEntre(x.baja.desde, x.baja.hasta)}</td>
                  <td><div style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} title={x.baja.certificado?.nombre}>{x.baja.certificado ? <Respaldo r={x.baja.certificado} /> : <span className="pll-tenue">—</span>}</div></td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button type="button" className="bc-link" title="Editar" aria-label={`Editar la baja de ${x.persona.name}`} onClick={() => setVentana({ baja: x.baja })}><Pencil size={14} /></button>
                    <button type="button" className="bc-link ag-rojo" style={{ marginLeft: 12 }} title="Anular" aria-label={`Anular la baja de ${x.persona.name}`} onClick={() => setAnular(x)}><Undo2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {!pg.visibles.length && <tr><td colSpan={6} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>Ninguna baja coincide con los filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mc-pie">
          <span>{vistas.length ? `${pg.desde}–${pg.hasta} de ${vistas.length} ${vistas.length === 1 ? 'baja' : 'bajas'}` : '0 bajas'}</span>
          {pg.paginas > 1 && <Paginacion pagina={pg.pagina} paginas={pg.paginas} onPagina={pg.setPagina} />}
        </div>
      </>}
      <p className="ag-nota">Lo que devuelve la Caja y la planilla de incapacidad quedan para más adelante. Este registro es el dato para eso.</p>
      {ventana && <VentanaBajaSimple baja={ventana.baja || null} bajas={bajas} onGuardar={guardar} onCerrar={() => setVentana(null)} />}
      {anular && <VentanaConfirmar titulo="Anular la baja" no="Cancelar" si="Anular" onNo={() => setAnular(null)} onSi={confirmarAnular}><p style={{ margin: 0 }}>{anular.persona.name}, del {fechaTxt(anular.baja.desde)} al {fechaTxt(anular.baja.hasta)}. La fila de la planilla deja de decir «De baja». Queda en el historial.</p></VentanaConfirmar>}
      {aviso}
    </div>
  )
}

function VentanaBajaSimple({ baja, bajas, onGuardar, onCerrar }) {
  const [personaId, setPersonaId] = useState(baja?.personaId ?? null)
  const [tipo, setTipo] = useState(baja?.tipo || 'comun')
  const [desde, setDesde] = useState(baja?.desde || '')
  const [hasta, setHasta] = useState(baja?.hasta || '')
  const [certificado, setCertificado] = useState(baja?.certificado || null)
  const archivo = useRef(null)
  const { colaboradores } = useOnboardingData()
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  const borrador = { id: baja?.id || 'nueva', personaId, tipo, desde, hasta }
  const cruce = personaId != null && desde && hasta && hasta >= desde ? seCruza(borrador, (bajas || []).filter(b => !b.anulada)) : null
  const falta = personaId == null ? 'Elija a la persona' : !desde || !hasta ? 'Escriba las dos fechas' : hasta < desde ? '«Hasta» no puede ser antes de «desde»' : cruce ? `Se cruza con su baja del ${fechaTxt(cruce.desde)} al ${fechaTxt(cruce.hasta)}` : null
  async function adjuntar(e) { const f = e.target.files?.[0]; e.target.value = ''; if (f) setCertificado(await leerAdjunto(f)) }
  function guardar() {
    if (falta) return
    const p = colaboradores.find(c => c.id === personaId)
    onGuardar({ id: baja?.id || nuevoId(), personaId, tipo, desde, hasta, certificado, estado: baja?.estado || 'porPresentar' }, `${baja ? 'Editó' : 'Registró'} la baja de ${p?.name || ''}: ${TIPOS_BAJA[tipo].t.toLowerCase()}, del ${fechaTxt(desde)} al ${fechaTxt(hasta)}`)
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={baja ? 'Editar la baja' : 'Registrar una baja'} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{baja ? 'Editar la baja' : 'Registrar una baja'}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span>{baja ? <Persona persona={colaboradores.find(c => c.id === personaId) || { id: personaId, name: '' }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}</div>
          <label className="bc-campo"><span>Tipo</span><select value={tipo} onChange={e => setTipo(e.target.value)}>{Object.entries(TIPOS_BAJA).map(([k, x]) => <option key={k} value={k}>{x.t}</option>)}</select></label>
          <div className="dc-dos">
            <label className="bc-campo"><span>Desde</span><input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
            <label className="bc-campo"><span>Hasta</span><input type="date" value={hasta} min={desde || undefined} onChange={e => setHasta(e.target.value)} /></label>
          </div>
          <div className="bc-campo">
            <span>Certificado <em>opcional</em></span>
            {certificado ? <div className="dc-adjunto"><Respaldo r={certificado} /><button type="button" className="bc-link-x" onClick={() => setCertificado(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
          </div>
          {desde && hasta && !falta && <div className="su-calc">{diasEntre(desde, hasta)} días. El sueldo del mes va completo.</div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

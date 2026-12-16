import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check, Upload, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { FORMATO_INICIAL, LLAVE_FORMATO_NOVEDADES, leerNovedades } from '../../data/remuneracion/formatoNovedades'
import { leerPlanilla } from '../../data/remuneracion/lectura'
import { Persona } from './bonosComunes'
import './remuneracion.css'

/* SUBIR EL EXCEL DE NOVEDADES (23/11/2026, D4): la misma ventana de tres pasos que la quincena
   —elegir el archivo, revisar, aplicar—, con el formato que la empresa guardó en Parámetros ›
   Archivo de novedades. Reemplaza, en las personas que vienen en el archivo, lo cargado en las
   columnas que trae; lo demás no se toca. */

export default function SubirNovedades({ filas, onAplicar, onCerrar }) {
  const [formato] = useLocalStorage(LLAVE_FORMATO_NOVEDADES, FORMATO_INICIAL)
  const [archivo, setArchivo] = useState(null)
  const [res, setRes] = useState(null)
  const [error, setError] = useState(null)
  const input = useRef(null)
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  async function elegir(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setArchivo(f.name); setError(null); setRes(null)
    try {
      const r = leerNovedades(await leerPlanilla(f), formato, filas.map(x => ({ persona: x.persona })))
      if (r.error) setError(r.error); else setRes(r)
    } catch (err) { setError(err.message || 'No se pudo leer el archivo') }
  }
  const paso = !res ? 1 : 2
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" style={{ maxWidth: 720 }} role="dialog" aria-modal="true" aria-label="Subir el Excel de novedades" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Subir el Excel de novedades</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <ol className="re-pasos" style={{ margin: 0 }}>{['Elegir el archivo', 'Revisar', 'Aplicar'].map((t, i) => <li key={t} className={i + 1 < paso ? 'hecho' : i + 1 === paso ? 'on' : ''}><span>{i + 1}</span>{t}</li>)}</ol>
          <div className="bc-campo">
            <span>Archivo <em>Excel (.xlsx) o separado por comas (.csv)</em></span>
            <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => input.current?.click()}><Upload size={13} /> {archivo ? `Cambiar «${archivo}»` : 'Elegir el archivo'}</button>
            <input ref={input} type="file" accept=".xlsx,.csv,.txt" hidden onChange={elegir} />
            <small className="bc-tenue">Se lee con el formato de <Link to="/remuneracion/parametros/archivo-novedades">Parámetros › Archivo de novedades</Link>: se reconoce a cada persona por «{formato.columnaId}».</small>
          </div>
          {error && <p className="ag-nota ag-rojo" style={{ margin: 0 }}><AlertTriangle size={13} /> {error}</p>}
          {res && <>
            <div className="su-calc">
              <b>{res.aplicar.length}</b> {res.aplicar.length === 1 ? 'persona' : 'personas'} con sus novedades · columnas que trae: {res.columnas.map(c => c.t).join(', ') || 'ninguna'}
              {res.faltanColumnas.length > 0 && <div className="bc-tenue" style={{ fontSize: 12.5 }}>No vienen en el archivo (no se tocan): {res.faltanColumnas.join(', ')}.</div>}
            </div>
            {res.errores.length > 0 && (
              <div className="bc-campo"><span className="ag-rojo">{res.errores.length} {res.errores.length === 1 ? 'fila con error: no se aplica' : 'filas con error: no se aplican'}</span>
                <ul className="ae-hist">{res.errores.slice(0, 10).map(e => <li key={e.fila}>Fila {e.fila} · <b>{e.persona.name}</b>: {e.textos.join(' · ')}</li>)}</ul>
              </div>
            )}
            {res.fuera.length > 0 && <p className="ag-nota ag-amarillo" style={{ margin: 0 }}><AlertTriangle size={13} /> {res.fuera.length} {res.fuera.length === 1 ? 'fila no corresponde' : 'filas no corresponden'} a nadie de esta planilla ({res.fuera.slice(0, 5).map(x => x.id).join(', ')}{res.fuera.length > 5 ? '…' : ''}): no se aplican.</p>}
            {res.aplicar.length > 0 && (
              <div className="as-table-wrap" style={{ overflowX: 'auto', maxHeight: 260 }}>
                <table className="as-table rm-tabla pll-tabla">
                  <thead><tr><th>Colaborador</th>{res.columnas.map(c => <th key={c.k} className="num">{c.t}<div className="rm-sub">{c.u}</div></th>)}</tr></thead>
                  <tbody>{res.aplicar.slice(0, 50).map(x => <tr key={x.persona.id}><td><Persona persona={x.persona} /></td>{res.columnas.map(c => <td key={c.k} className="num">{x.valores[c.k] ? String(x.valores[c.k]).replace('.', ',') : <span className="pll-tenue">—</span>}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{res ? 'Reemplaza, en esas personas, lo cargado en las columnas que trae el archivo. Queda en la bitácora.' : ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!res?.aplicar.length} onClick={() => { onAplicar(res, archivo); onCerrar() }}><Check size={14} /> Aplicar a {res?.aplicar.length || 0}</button>
        </div>
      </div>
    </div>
  )
}


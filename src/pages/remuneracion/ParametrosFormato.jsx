import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { CAMPOS_NOVEDADES } from '../../data/remuneracion/novedades'
import { FORMATO_INICIAL, LLAVE_FORMATO_NOVEDADES, UNIDADES, normalizarFormato } from '../../data/remuneracion/formatoNovedades'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { ahora } from '../../data/remuneracion/periodos'
import CabeceraParametros from './CabeceraParametros'
import { usePersonasConUbicacion } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* PARÁMETROS › ARCHIVO DE NOVEDADES (23/11/2026, D4 de Israel).

   Para la empresa que compra Planillas sin Asistencia: cómo viene el Excel que exporta su reloj
   biométrico (o el que arma a mano). Una fila por dato de Souly: cómo se llama esa columna en su
   archivo y en qué unidad viene. Lo que no usa, se deja vacío. Abajo, cómo se vería su archivo y
   la plantilla para bajar. Guardar pide confirmar y queda en el historial. */

export default function ParametrosFormato() {
  const { currentUser } = useUser()
  const { setDirty } = useUnsavedChanges()
  const { items } = usePersonasConUbicacion()
  const [guardado, setGuardado] = useLocalStorage(LLAVE_FORMATO_NOVEDADES, FORMATO_INICIAL)
  const f0 = normalizarFormato(guardado)
  const [f, setF] = useState(f0)
  const [confirmar, setConfirmar] = useState(false)
  const [aviso, mostrarAviso] = useAviso()
  const cambios = [
    f.identificador !== f0.identificador && `Se reconoce por: ${f0.identificador === 'ci' ? 'carnet' : 'código'} → ${f.identificador === 'ci' ? 'carnet' : 'código'}`,
    f.columnaId !== f0.columnaId && `Columna que identifica: «${f0.columnaId}» → «${f.columnaId}»`,
    ...CAMPOS_NOVEDADES.flatMap(c => [
      f.campos[c.k].columna !== f0.campos[c.k].columna && `${c.t}: columna «${f0.campos[c.k].columna || 'sin usar'}» → «${f.campos[c.k].columna || 'sin usar'}»`,
      f.campos[c.k].unidad !== f0.campos[c.k].unidad && `${c.t}: ${UNIDADES[c.u][f0.campos[c.k].unidad]} → ${UNIDADES[c.u][f.campos[c.k].unidad]}`,
    ]),
  ].filter(Boolean)
  const error = !f.columnaId.trim() ? 'Escriba la columna que identifica a cada persona' : null
  useEffect(() => { setDirty(cambios.length > 0); return () => setDirty(false) }, [cambios.length, setDirty])
  const setCampo = (k, cambio) => setF(x => ({ ...x, campos: { ...x.campos, [k]: { ...x.campos[k], ...cambio } } }))
  const usados = CAMPOS_NOVEDADES.filter(c => f.campos[c.k].columna.trim())

  function guardar() {
    const antes = guardado
    setGuardado({ ...f, historial: [{ cuando: ahora(), quien: currentUser.name, cambios }, ...(f0.historial || [])] })
    setConfirmar(false)
    mostrarAviso('Formato guardado', () => { setGuardado(antes); setF(normalizarFormato(antes)) })
  }
  function plantilla() {
    const idDe = it => (f.identificador === 'codigo' ? it.persona.ficha?.['3.1'] : it.persona.ficha?.['1.11']) || ''
    descargarXLSX('Plantilla de novedades.xlsx', [f.columnaId, 'Nombre (solo para leer)', ...usados.map(c => f.campos[c.k].columna)],
      items.map(it => [idDe(it), it.persona.name, ...usados.map(() => '')]))
  }

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Cómo viene el Excel de su reloj biométrico (o el que arma a mano) para subir las novedades del mes. Souly lee cantidades: horas, días y minutos.
      </CabeceraParametros>
      <div className="pg-grupos">
        <section className="cfg-card">
          <h2 className="cfg-tit">Cómo se reconoce a cada persona</h2>
          <div className="dc-dos">
            <label className="bc-campo"><span>Por</span>
              <select value={f.identificador} onChange={e => setF({ ...f, identificador: e.target.value })}><option value="ci">Carnet de identidad</option><option value="codigo">Código de empleado</option></select>
            </label>
            <label className="bc-campo"><span>Título de esa columna en su archivo</span><input value={f.columnaId} onChange={e => setF({ ...f, columnaId: e.target.value })} /></label>
          </div>
        </section>
        <section className="cfg-card">
          <h2 className="cfg-tit">Cada dato: cómo se llama en su archivo y en qué viene</h2>
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Dato de Souly</th><th style={{ width: 280 }}>Título en su archivo</th><th style={{ width: 240 }}>Viene en</th></tr></thead>
              <tbody>
                {CAMPOS_NOVEDADES.map(c => (
                  <tr key={c.k}>
                    <td><b>{c.t}</b><div className="rm-sub" style={{ whiteSpace: 'normal' }}>{c.ayuda}</div></td>
                    <td><input className="fm-in" value={f.campos[c.k].columna} placeholder="Sin usar" onChange={e => setCampo(c.k, { columna: e.target.value })} aria-label={`Título de ${c.t}`} /></td>
                    <td>{Object.keys(UNIDADES[c.u]).length > 1
                      ? <select className="fm-in" value={f.campos[c.k].unidad} onChange={e => setCampo(c.k, { unidad: e.target.value })} aria-label={`Unidad de ${c.t}`}>{Object.entries(UNIDADES[c.u]).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
                      : <span className="bc-tenue">{Object.values(UNIDADES[c.u])[0]}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ag-nota">Deje vacío el título de lo que su archivo no trae: no se lee. Las columnas que sobran en su archivo se ignoran.</p>
        </section>
        <section className="cfg-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <h2 className="cfg-tit" style={{ margin: 0 }}>Así se vería su archivo</h2>
            <button className="pl-btn-cancel bc-chico" onClick={plantilla}><Download size={13} /> Bajar la plantilla con su gente</button>
          </div>
          <div className="as-table-wrap" style={{ overflowX: 'auto', marginTop: 10 }}>
            <table className="as-table rm-tabla pll-tabla fm-ejemplo">
              <thead><tr><th>{f.columnaId || '—'}</th><th>Nombre</th>{usados.map(c => <th key={c.k}>{f.campos[c.k].columna}</th>)}</tr></thead>
              <tbody><tr><td>{f.identificador === 'codigo' ? 'E-0123' : '4512330'}</td><td>Rosa Choque</td>{usados.map(c => <td key={c.k}>{{ horas: '7,5', hhmm: c.u === 'minutos' ? '02:10' : '07:30', minutos: c.u === 'minutos' ? '130' : '450', dias: '1' }[f.campos[c.k].unidad]}</td>)}</tr></tbody>
            </table>
          </div>
        </section>
      </div>
      <div className="rm-acciones" style={{ position: 'sticky', bottom: 0, background: 'var(--bg-page, #f6f8fa)', padding: '12px 0' }}>
        <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{error || (cambios.length ? `${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'} sin guardar` : 'Sin cambios')}</span>
        {cambios.length > 0 && <button className="pl-btn-cancel" onClick={() => setF(f0)}>Descartar</button>}
        <button className="pl-btn-save" disabled={!cambios.length || !!error} onClick={() => setConfirmar(true)}>Guardar</button>
      </div>
      {f0.historial?.length > 0 && <section className="cfg-card" style={{ marginTop: 14 }}><h2 className="cfg-tit">Historial</h2><ul className="ae-hist">{f0.historial.slice(0, 20).map((h, i) => <li key={i}><b>{h.quien}</b> · {h.cuando.slice(0, 10).split('-').reverse().join('/')}{h.cambios.map((c, j) => <div key={j} className="bc-tenue">{c}</div>)}</li>)}</ul></section>}
      {confirmar && (
        <VentanaConfirmar titulo="Guardar el formato" no="Cancelar" si="Guardar" peligro={false} onNo={() => setConfirmar(false)} onSi={guardar}>
          <ul style={{ margin: '0 0 8px 18px', padding: 0 }}>{cambios.map(c => <li key={c}>{c}</li>)}</ul>
          <p className="bc-tenue" style={{ margin: 0 }}>Los archivos que ya se subieron no cambian.</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

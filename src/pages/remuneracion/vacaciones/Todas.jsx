import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ORIGEN_VAC, dec } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { descargarXLSX } from '../../../data/remuneracion/descargas'
import { Chip, Descargar, Foto, Miga, Per, RAIZ, cuandoTxt, diasTxt, fd, fechasTxt, ft, nombre1, numPap, useVac } from './comunes'
import '../remuneracion.css'
import { TablaPaginada } from '../../asistenciaPro/comunes'
import './vacaciones.css'

/* VACACIONES › TODAS LAS VACACIONES (aviso 23): las cargadas por RRHH, las pedidas desde el celular,
   las programadas y las importadas, cada una con su origen, estado, retorno e historial. Se anulan
   una o varias con motivo; los días vuelven al saldo y queda en el historial. */

const ESTADOS = ['Por aprobar', 'Aprobada', 'Confirmada', 'En curso', 'Tomada', 'Rechazada', 'Anulada', 'Cancelada']
const anulable = v => ['aprobada', 'confirmada', 'pendiente'].includes(v.estado)

export default function Todas() {
  const V = useVac()
  const { porPersona, vacs } = V
  const navigate = useNavigate()
  const [f, setF] = useState({ estado: '', origen: '', busca: '' })
  const [sel, setSel] = useState(new Set())
  const [panel, setPanel] = useState(false)
  const [motivo, setMotivo] = useState('')
  const lista = vacs.filter(v => porPersona.has(v.personaId)
    && (!f.origen || v.origen === f.origen) && (!f.estado || V.estadoDe(v)[0].startsWith(f.estado))
    && (!f.busca.trim() || porPersona.get(v.personaId).p.name.toLowerCase().includes(f.busca.trim().toLowerCase())))
    .sort((a, b) => b.desde.localeCompare(a.desde))
  const elegidas = lista.filter(v => sel.has(v.id) && anulable(v))
  function anular() {
    if (motivo.trim().length < 6) return V.mostrarAviso('Escriba el motivo (al menos 6 letras): lo verá cada persona.')
    const ids = new Set(elegidas.map(v => v.id))
    V.guardar(prev => prev.map(m => (ids.has(m.id) ? { ...m, estado: 'anulada', motivo: motivo.trim(), eventos: [...(V.vacs.find(x => x.id === m.id)?.eventos || []), V.evento('Anulación', motivo.trim())] } : m)),
      `Se ${ids.size === 1 ? 'anuló 1 vacación' : `anularon ${ids.size} vacaciones`}: los días volvieron al saldo.`)
    setSel(new Set()); setPanel(false); setMotivo('')
  }
  const exportar = () => descargarXLSX('Vacaciones - todas.xlsx', ['Colaborador', 'Unidad', 'Tipo', 'Desde', 'Hasta', 'Retorno', 'Días', 'Origen', 'Estado', 'N° papeleta', 'Comentario', 'Motivo'],
    lista.map(v => { const g = porPersona.get(v.personaId); return [g.p.name, g.unidad, v.forma === 'medio' ? 'Medio día' : 'Días completos', ft(v.desde), ft(v.hasta), ft(v.retorno), v.dias, ORIGEN_VAC[v.origen], V.estadoDe(v)[0], numPap(v), v.nota || '', v.motivo || ''] }), { hoja: 'Vacaciones', numericas: new Set([6]) })
  const marcar = (id, si) => setSel(prev => { const s = new Set(prev); if (si) s.add(id); else s.delete(id); return s })

  return (
    <div className="content-scroll vc">
      <Miga items={[['Todas las vacaciones']]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Todas las vacaciones</h1><p className="pl-subtitle">Las cargadas por RRHH, las pedidas desde el celular, las programadas y las importadas, cada una con su origen, estado, fecha de retorno e historial. Toque una para ver el detalle.</p></div>
        <div className="vc-acciones">
          <Descargar texto="Exportar" opciones={[{ t: 'Excel', sub: 'Para filtrar y sumar', fn: exportar }]} />
          <button type="button" className="pl-btn-cancel pl-btn-peligro" disabled={!elegidas.length} onClick={() => setPanel(true)}>Anular seleccionadas{elegidas.length ? ` (${elegidas.length})` : ''}</button>
        </div>
      </div>
      {panel && elegidas.length > 0 && (
        <div className="vc-panel"><b>Anular {elegidas.length === 1 ? 'la vacación seleccionada' : `las ${elegidas.length} vacaciones seleccionadas`}</b>
          <label className="bc-campo" style={{ marginTop: 8 }}><span>Motivo <em>obligatorio; lo verá cada persona</em></span><input type="text" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: se cargó dos veces" autoFocus /></label>
          <div className="vc-acciones" style={{ marginTop: 10 }}><button type="button" className="pl-btn-cancel pl-btn-peligro" onClick={anular}>Anular</button><button type="button" className="pl-btn-cancel" onClick={() => setPanel(false)}>Cancelar</button><span className="vc-tenue" style={{ fontSize: 12 }}>Los días vuelven al saldo. Se puede deshacer.</span></div>
        </div>
      )}
      <div className="vc-filtros">
        <select value={f.estado} onChange={e => setF({ ...f, estado: e.target.value })}><option value="">● Todos los estados</option>{ESTADOS.map(t => <option key={t}>{t}</option>)}</select>
        <select value={f.origen} onChange={e => setF({ ...f, origen: e.target.value })}><option value="">Todos los orígenes</option>{Object.entries(ORIGEN_VAC).filter(([o]) => o !== 'asistencia_pro').map(([o, t]) => <option key={o} value={o}>{t}</option>)}</select>
        <input placeholder="Buscar persona" value={f.busca} onChange={e => setF({ ...f, busca: e.target.value })} style={{ minWidth: 200 }} />
      </div>
      <TablaPaginada lista={lista} clave={JSON.stringify(f)} nombre="vacaciones" nombreUno="vacación">{enPagina => <div className="vc-tw"><table>
        <thead><tr><th><input type="checkbox" aria-label="Elegir todas" checked={lista.some(anulable) && lista.filter(anulable).every(v => sel.has(v.id))} onChange={e => setSel(e.target.checked ? new Set(lista.filter(anulable).map(v => v.id)) : new Set())} /></th><th>N°</th><th>Colaborador</th><th>Fechas</th><th className="num">Días</th><th>Retorno</th><th>Origen</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {enPagina.map(v => (
            <tr key={v.id} className="clic" onClick={() => navigate(`${RAIZ}/todas/${v.id}`)}>
              <td onClick={e => e.stopPropagation()}><input type="checkbox" disabled={!anulable(v)} checked={sel.has(v.id)} onChange={e => marcar(v.id, e.target.checked)} /></td>
              <td className="vc-tenue" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>{numPap(v)}</td>
              <td><Per persona={porPersona.get(v.personaId).p} /></td>
              <td>{fechasTxt(v)}<span className="vc-rs">{v.desde.slice(0, 4)}</span></td>
              <td className="num" style={{ whiteSpace: 'nowrap' }}>{dec(v.dias, v.dias % 1 ? 1 : 0)}{v.forma === 'medio' && <span className="vc-rs">medio día</span>}</td><td style={{ whiteSpace: 'nowrap' }}>{fd(v.retorno)}</td>
              <td className="vc-org">{ORIGEN_VAC[v.origen]}</td><td><Chip est={V.estadoDe(v)} />{v.excepcion && <> <span className="vc-chip ambar">excepción</span></>}</td>
              <td className="vc-tenue" style={{ whiteSpace: 'nowrap' }}>Ver ›</td>
            </tr>
          ))}
          {!lista.length && <tr><td colSpan={9} className="vc-tenue" style={{ textAlign: 'center', padding: 22 }}>No hay vacaciones con estos filtros.</td></tr>}
        </tbody>
      </table></div>}</TablaPaginada>
      {V.aviso}
    </div>
  )
}

/* EL DETALLE DE UNA VACACIÓN: sus datos y su historial. */
export function Vacacion() {
  const { id } = useParams()
  const V = useVac()
  const [panel, setPanel] = useState(false)
  const [motivo, setMotivo] = useState('')
  const v = V.vacs.find(x => String(x.id) === id)
  if (!v) return V.movs ? <Navigate to={`${RAIZ}/todas`} replace /> : null
  const g = V.porPersona.get(v.personaId)
  const p = g?.p || V.personaDe(v.personaId)
  function anular() {
    if (motivo.trim().length < 6) return V.mostrarAviso('Escriba el motivo (al menos 6 letras): lo verá la persona.')
    V.cambiar(v.id, m => ({ ...m, estado: 'anulada', motivo: motivo.trim(), anuladaEl: ahora(), eventos: [...m.eventos, V.evento('Anulación', motivo.trim())] }), `Vacación anulada: los ${diasTxt(v)} volvieron al saldo de ${nombre1(p)}.`)
    setPanel(false); setMotivo('')
  }
  return (
    <div className="content-scroll vc">
      <Miga items={[['Todas las vacaciones', `${RAIZ}/todas`], [`${p?.name || ''} · ${fechasTxt(v)}`]]} />
      <div className="vc-cabeza">
        <div className="vc-per-cab">{p && <Foto persona={p} size={64} cuadro />}
          <div><h1 className="pl-title">La vacación de {nombre1(p)}</h1><p className="pl-subtitle" style={{ margin: 0 }}>{p?.cargo} · {g?.unidad}<br />{diasTxt(v)} · {fechasTxt(v)} · {ORIGEN_VAC[v.origen]}</p></div>
        </div>
        <div className="vc-acciones">
          <Link className="pl-btn-cancel" to={`${RAIZ}/todas/${v.id}/papeleta`}>Ver la papeleta</Link>
          {g && <Link className="pl-btn-cancel" to={`${RAIZ}/saldos/${p.id}`}>Ver su kárdex</Link>}
          {anulable(v) && v.estado !== 'pendiente' && <button type="button" className="pl-btn-cancel pl-btn-peligro" onClick={() => setPanel(true)}>Anular…</button>}
          {v.estado === 'pendiente' && <Link className="pl-btn-save" to={`${RAIZ}/solicitudes/${v.id}`}>Revisar la solicitud</Link>}
        </div>
      </div>
      {panel && (
        <div className="vc-panel"><b>Anular esta vacación</b><p className="vc-tenue" style={{ margin: '4px 0 8px', fontSize: 13 }}>Los {diasTxt(v)} vuelven al saldo de {nombre1(p)} y le llega el aviso.</p>
          <label className="bc-campo"><span>Motivo <em>obligatorio</em></span><input type="text" value={motivo} onChange={e => setMotivo(e.target.value)} autoFocus /></label>
          <div className="vc-acciones" style={{ marginTop: 10 }}><button type="button" className="pl-btn-cancel pl-btn-peligro" onClick={anular}>Anular</button><button type="button" className="pl-btn-cancel" onClick={() => setPanel(false)}>Cancelar</button></div>
        </div>
      )}
      <div className="vc-grid2">
        <div className="vc-papeleta"><dl>
          <dt>Colaborador</dt><dd>{p?.name}</dd><dt>Tipo</dt><dd>{v.forma === 'medio' ? `Medio día (${v.parte === 'manana' ? 'mañana' : 'tarde'})` : 'Días completos'}</dd>
          <dt>Fechas</dt><dd>{fechasTxt(v)} {v.desde.slice(0, 4)}</dd><dt>Retorno</dt><dd>{fd(v.retorno) || '—'}</dd><dt>Días</dt><dd>{dec(v.dias, 5)}</dd>
          {v.feriados?.length > 0 && <><dt>Feriados</dt><dd>{v.feriados.map(ft).join(', ')}</dd></>}
          <dt>Comentario</dt><dd>{v.nota || '—'}</dd><dt>Origen</dt><dd>{ORIGEN_VAC[v.origen]}{v.pap ? ` · N° ${v.pap}` : ''}{v.lote ? ` · ${v.lote.archivo}, fila ${v.lote.fila}` : ''}</dd>
          <dt>Estado</dt><dd><Chip est={V.estadoDe(v)} />{v.excepcion && <> <span className="vc-chip ambar">excepción</span></>}</dd>
          {v.vence && v.estado === 'aprobada' && v.origen === 'programacion' && V.cfg.confirmar && <><dt>Confirmar antes del</dt><dd>{ft(v.vence)}</dd></>}
          {v.motivo && <><dt>Motivo</dt><dd>{v.motivo}</dd></>}
        </dl></div>
        <div>
          <h3 style={{ margin: '0 0 8px', fontSize: 14.5, color: 'var(--text-heading)' }}>Historial</h3>
          <div className="vc-tw"><table>
            <thead><tr><th>Fecha y hora</th><th>Qué pasó</th><th>Quién</th><th>Comentario</th></tr></thead>
            <tbody>{v.eventos.map((e, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{cuandoTxt(e.cuando) || '—'}</td><td>{e.que}</td><td>{e.quien || '—'}</td><td>{e.coment || '—'}</td></tr>)}</tbody>
          </table></div>
        </div>
      </div>
      {V.aviso}
    </div>
  )
}

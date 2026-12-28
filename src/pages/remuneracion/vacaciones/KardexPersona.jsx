import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Plus, Undo2 } from 'lucide-react'
import { ORIGEN_VAC, dec } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { descargarXLSX } from '../../../data/remuneracion/descargas'
import {
  AyudaVer, Chip, Descargar, Foto, KardexTabla, Miga, RAIZ, VerEn, diasTxt, fd, fechasTxt, fk, fm, ft, nombre1, nuevoId, numPap, useVac, useVer,
} from './comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* EL KÁRDEX DE UNA PERSONA, EN SU PROPIA PANTALLA (aviso 23). Arriba, su foto (del legajo; sin foto,
   sus iniciales) y el resumen; debajo, el kárdex por gestión con «Ver en», todas sus vacaciones con
   estado y origen, y los ajustes. «Ajustar el saldo» y «Saldo al empezar en Souly» se abren aquí
   mismo, debajo del encabezado, sin ventana. Se pasa a la persona anterior o siguiente. */
export default function KardexPersona() {
  const { personaId } = useParams()
  const V = useVac()
  const { gente, kdx, vacs, movs, cfg, hoy } = V
  const navigate = useNavigate()
  const [ver, setVer] = useVer(cfg)
  const [panel, setPanel] = useState(null)
  const [f, setF] = useState({ dias: '', motivo: '', fecha: hoy })
  const i = gente.findIndex(g => String(g.p.id) === personaId)
  if (i < 0) return gente.length ? <Navigate to={`${RAIZ}/saldos`} replace /> : null
  const g = gente[i], p = g.p, k = kdx.get(p.id)
  const suyas = vacs.filter(v => v.personaId === p.id).sort((a, b) => b.desde.localeCompare(a.desde))
  const prox = suyas.filter(v => ['aprobada', 'confirmada'].includes(v.estado) && v.hasta >= hoy).sort((a, b) => a.desde.localeCompare(b.desde))[0]
  const ajustes = (movs || []).filter(m => m.personaId === p.id && (m.tipo === 'ajuste' || m.tipo === 'inicial')).sort((a, b) => (b.desde || '').localeCompare(a.desde || ''))
  const ant = gente[(i - 1 + gente.length) % gente.length], sig = gente[(i + 1) % gente.length]
  const n = Number(String(f.dias).replace(',', '.'))

  function guardarPanel() {
    if (panel === 'ajuste' && (!n || f.motivo.trim().length < 6)) return V.mostrarAviso('Escriba los días (distinto de 0) y un motivo de al menos 6 letras.')
    if (panel === 'inicial' && (!(n >= 0) || String(f.dias).trim() === '' || !f.fecha)) return V.mostrarAviso('Escriba la fecha y los días que tenía al empezar en Souly.')
    V.agregar([{ id: nuevoId(), personaId: p.id, tipo: panel, desde: panel === 'ajuste' ? hoy : f.fecha, dias: n, nota: f.motivo.trim(), creado: ahora(), por: V.yo }],
      panel === 'ajuste' ? `Ajuste guardado: ${n > 0 ? '+' : ''}${dec(n, n % 1 ? 1 : 0)} días para ${nombre1(p)}` : `Saldo al empezar en Souly: ${dec(n, n % 1 ? 1 : 0)} días al ${ft(f.fecha)}`)
    setPanel(null); setF({ dias: '', motivo: '', fecha: hoy })
  }
  const anularAjuste = m => V.guardar(prev => prev.map(x => (x.id === m.id ? { ...x, anulado: { cuando: ahora(), por: V.yo } } : x)), 'Ajuste anulado: el saldo vuelve a lo de antes')
  const exportar = () => descargarXLSX(`Vacaciones de ${p.name}.xlsx`, ['Desde', 'Hasta', 'Retorno', 'Tipo', 'Días', 'Origen', 'Estado', 'N° papeleta', 'Comentario'],
    suyas.map(v => [ft(v.desde), ft(v.hasta), ft(v.retorno), v.forma === 'medio' ? 'Medio día' : 'Días completos', v.dias, ORIGEN_VAC[v.origen], V.estadoDe(v)[0], numPap(v), v.nota || '']), { hoja: 'Vacaciones', numericas: new Set([4]) })

  return (
    <div className="content-scroll vc">
      <Miga items={[['Saldos', `${RAIZ}/saldos`], [p.name]]} />
      <div className="vc-cabeza">
        <div className="vc-per-cab"><Foto persona={p} size={76} cuadro />
          <div><h1 className="pl-title">{p.name}</h1><p className="pl-subtitle" style={{ margin: 0 }}>{p.cargo} · {g.unidad}{k.ingreso ? ` · ingresó el ${ft(k.ingreso)}` : ''}{k.enCurso ? ` · ${k.enCurso.n}.ª gestión, ${k.enCurso.escala} días por año` : ''}</p></div>
        </div>
        <div className="vc-acciones">
          <Descargar texto="Descargar kárdex" opciones={[{ t: 'PDF', sub: 'Para imprimir o firmar', to: `${RAIZ}/saldos/${p.id}/kardex` }, { t: 'Excel', sub: 'Para filtrar y sumar', to: `${RAIZ}/saldos/${p.id}/kardex?formato=excel` }]} />
          <button type="button" className="pl-btn-cancel" onClick={() => setPanel(panel === 'ajuste' ? null : 'ajuste')}>Ajustar el saldo</button>
          <Link className="pl-btn-cancel" to={`${RAIZ}/programacion/nueva?persona=${p.id}`}>Programar</Link>
          <Link className="pl-btn-save" to={`${RAIZ}/registrar?persona=${p.id}`}><Plus size={14} /> Registrar una vacación</Link>
        </div>
      </div>
      <div className="vc-pasar"><Link to={`${RAIZ}/saldos/${ant.p.id}`}>‹ Anterior</Link><span>{i + 1} de {gente.length}</span><Link to={`${RAIZ}/saldos/${sig.p.id}`}>Siguiente ›</Link></div>

      {panel && (
        <div className="vc-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: 14.5 }}>{panel === 'ajuste' ? `Ajustar el saldo de ${nombre1(p)}` : `Saldo de ${nombre1(p)} al empezar en Souly`}</h3>
          <div className={panel === 'ajuste' ? 'dc-dos' : 'vc-tres'}>
            {panel === 'inicial' && <label className="bc-campo"><span>Fecha</span><input type="date" value={f.fecha} onChange={e => setF({ ...f, fecha: e.target.value })} /></label>}
            <label className="bc-campo"><span>{panel === 'ajuste' ? 'Días (+ suma, − resta)' : 'Días que tenía'}</span><input type="text" inputMode="decimal" value={f.dias} onChange={e => setF({ ...f, dias: e.target.value })} placeholder={panel === 'ajuste' ? 'Por ejemplo: 2 o -1,5' : 'Por ejemplo: 18,5'} autoFocus /></label>
            <label className="bc-campo"><span>Motivo {panel === 'inicial' && <em>opcional</em>}</span><input type="text" value={f.motivo} onChange={e => setF({ ...f, motivo: e.target.value })} placeholder={panel === 'ajuste' ? 'Por ejemplo: baja médica en plena vacación' : 'Por ejemplo: saldo del sistema anterior'} /></label>
          </div>
          <div className="vc-acciones" style={{ marginTop: 10 }}>
            <button type="button" className="pl-btn-save" onClick={guardarPanel}>{panel === 'ajuste' ? 'Guardar el ajuste' : 'Guardar el saldo inicial'}</button>
            <button type="button" className="pl-btn-cancel" onClick={() => setPanel(null)}>Cancelar</button>
            <span className="vc-tenue" style={{ fontSize: 12 }}>{panel === 'ajuste' ? 'Queda en el historial y se puede deshacer.' : 'Reemplaza lo ganado y usado antes de esa fecha.'}</span>
          </div>
        </div>
      )}

      <div className="vc-kpis">
        <div className="vc-kpi"><small>Saldo</small><b className={k.saldo < 0 ? 'vc-rojo' : ''}>{fk(k.saldo, k, ver)}</b>{ver === 'ent' && k.saldo % 1 !== 0 && <span className="vc-rs">{dec(k.saldo, 5)} en duodécimas</span>}</div>
        <div className="vc-kpi"><small>Tomados</small><b>{fm(k.tomados, ver)}</b></div>
        <div className="vc-kpi"><small>Por tomar</small><b>{fm(k.porTomar, ver)}</b></div>
        <div className={`vc-kpi${k.pedidos ? ' ambar' : ''}`}><small>Pedidos por aprobar</small><b>{fm(k.pedidos, ver)}</b></div>
        <div className="vc-kpi"><small>Vale hoy</small><b>{g.haber ? `Bs ${dec(Math.max(0, k.saldo) * g.haber / 30)}` : '—'}</b></div>
        <div className="vc-kpi prox"><small>Próxima vacación</small><b style={{ fontSize: 13.5 }}>{prox ? <>{fechasTxt(prox)}<span className="vc-rs">{diasTxt(prox)}{prox.retorno ? ` · vuelve el ${fd(prox.retorno)}` : ''}</span></> : <span className="vc-tenue" style={{ fontWeight: 400 }}>Nada aprobado</span>}</b></div>
      </div>
      {k.avisos.map(a => <div key={a} className="vc-aviso">{a}.</div>)}
      {k.ingreso && !k.cumplioAnio && <div className="vc-aviso">Todavía no cumplió el año: lo cumple el {ft(k.primerAnio)}. Lo que va ganando se ve, pero no le corresponde usarlo antes{cfg.antesDelAnio ? ' (su empresa sí lo permite, en Configuración)' : ', salvo que la empresa lo permita'}.</div>}

      <div className="vc-sec-cab"><h2>Vacaciones ganadas por gestión</h2><VerEn ver={ver} setVer={setVer} /></div>
      <KardexTabla k={k} ver={ver} />
      <div className="vc-pie">
        <span>{!k.inicial && k.ingreso && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => { setPanel('inicial'); setF({ dias: '', motivo: '', fecha: hoy }) }}>Cargar su saldo al empezar en Souly</button>}</span>
        <AyudaVer ver={ver} />
      </div>

      <div className="vc-sec-cab"><h2>Sus vacaciones</h2>{suyas.length > 0 && <Descargar texto="Exportar" opciones={[{ t: 'Excel', sub: 'Para filtrar y sumar', fn: exportar }]} />}</div>
      <div className="vc-tw"><table>
        <thead><tr><th>Fechas</th><th className="num">Días</th><th>Retorno</th><th>Origen</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {suyas.map(v => (
            <tr key={v.id} className="clic" onClick={() => navigate(`${RAIZ}/todas/${v.id}`)}>
              <td style={{ whiteSpace: 'nowrap' }}>{fechasTxt(v)}<span className="vc-rs">{v.desde.slice(0, 4)}</span></td>
              <td className="num">{fm(v.dias, ver)}</td><td>{fd(v.retorno)}</td>
              <td className="vc-org">{ORIGEN_VAC[v.origen]}{v.pap ? ` · N° ${v.pap}` : ''}</td>
              <td><Chip est={V.estadoDe(v)} /></td><td className="vc-tenue">Ver ›</td>
            </tr>
          ))}
          {!suyas.length && <tr><td colSpan={6} className="vc-tenue">Sin vacaciones registradas.</td></tr>}
        </tbody>
      </table></div>

      {ajustes.length > 0 && (<>
        <h2 className="vc-h2">Ajustes del saldo</h2>
        <div className="vc-tw"><table>
          <thead><tr><th>Fecha</th><th>Qué es</th><th className="num">Días</th><th>Motivo</th><th>Quién</th><th /></tr></thead>
          <tbody>
            {ajustes.map(m => (
              <tr key={m.id} style={m.anulado ? { opacity: 0.55 } : undefined}>
                <td>{ft(m.desde)}</td><td>{m.tipo === 'inicial' ? 'Saldo al empezar en Souly' : 'Ajuste'}</td>
                <td className="num">{m.tipo === 'ajuste' && m.dias > 0 ? '+' : ''}{fm(Number(m.dias), ver)}</td>
                <td>{m.nota || '—'}</td><td className="vc-org">{m.por || ''}</td>
                <td>{m.anulado ? <span className="vc-chip">Anulado</span> : <button type="button" className="bc-link ag-rojo" onClick={() => anularAjuste(m)}><Undo2 size={12} /> Anular</button>}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </>)}
      {V.aviso}
    </div>
  )
}

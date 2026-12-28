import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ORIGEN_VAC, alternarFeriado, cuentaDias, dec, kardex, marcasDe, puedeMarcar, r5 } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { descargarXLSX } from '../../../data/remuneracion/descargas'
import {
  Aprobacion, BarraAcc, Chip, Descargar, Foto, LineaUnidad, Miga, Per, RAIZ, cuandoTxt, diasTxt, fd, fechasTxt, fk, fdk, ft, haceTxt, nombre1, numPap, pasoActual, useVac, useVer,
} from './comunes'
import '../remuneracion.css'
import { TablaPaginada } from '../../asistenciaPro/comunes'
import './vacaciones.css'

/* VACACIONES › SOLICITUDES (aviso 23): lo que piden los colaboradores desde el celular (Zona HR › Mis
   vacaciones). Revisar una abre su propia pantalla: la papeleta, «Para decidir», quién aprueba y en
   qué paso va, la línea de tiempo de su unidad, y Aprobar o Rechazar confirmados ahí mismo, abajo.
   11/12/2026 (aviso 26): «Así se cuentan los días», con los feriados del calendario ya marcados; si la
   Configuración deja que RRHH los marque, mientras está por aprobar se marca o desmarca un día y los
   días, el retorno y el saldo se corrigen solos (queda en el historial). */

/* «A tener en cuenta»: el saldo, antes del año y quién más de su unidad sale esos días. */
export function aTener(v, g, k, { cfg, vacs, gente, ver }) {
  const out = []
  const queda = r5(k.disponible - (v.estado === 'pendiente' ? v.dias : 0))
  if (k.ingreso && !k.cumplioAnio && !cfg.antesDelAnio) out.push(<span className="vc-ambar">Todavía no cumplió el año (lo cumple el {ft(k.primerAnio)})</span>)
  out.push(v.estado === 'pendiente'
    ? <>Pide {dec(v.dias, v.dias % 1 ? 1 : 0)} y le quedan {fdk(k.disponible, k, ver)} <span className="vc-tenue">→ {fdk(queda, k, ver)}</span>{queda < 0 && <span className="vc-rojo"> · pide más de lo que tiene</span>}</>
    : <>Saldo hoy: {fk(k.saldo, k, ver)}</>)
  const otros = vacs.filter(o => o.id !== v.id && ['aprobada', 'confirmada'].includes(o.estado) && o.desde <= v.hasta && o.hasta >= v.desde && gente.find(x => x.p.id === o.personaId)?.unidad === g.unidad && o.personaId !== v.personaId)
  out.push(otros.length ? <span className="vc-ambar">De {g.unidad}, sale {[...new Set(otros.map(o => nombre1(gente.find(x => x.p.id === o.personaId)?.p)))].join(', ')} esos días</span> : <>Nadie más de {g.unidad} sale esos días</>)
  return out
}

export default function Solicitudes() {
  const V = useVac()
  const { gente, porPersona, kdx, vacs, cfg, hoy } = V
  const navigate = useNavigate()
  const [ver] = useVer(cfg)
  const [filtro, setFiltro] = useState('pendiente')
  const [busca, setBusca] = useState('')
  const [unidad, setUnidad] = useState('')
  const sols = vacs.filter(v => v.origen === 'celular' && porPersona.has(v.personaId)).sort((a, b) => (b.pedido || '').localeCompare(a.pedido || ''))
  const nEst = e => sols.filter(v => v.estado === e || (e === 'aprobada' && v.estado === 'confirmada')).length
  const unidades = [...new Set(gente.map(g => g.unidad))].sort()
  const lista = sols.filter(v => (!filtro || v.estado === filtro || (filtro === 'aprobada' && v.estado === 'confirmada'))
    && (!unidad || porPersona.get(v.personaId)?.unidad === unidad)
    && (!busca.trim() || porPersona.get(v.personaId)?.p.name.toLowerCase().includes(busca.trim().toLowerCase())))
  const exportar = () => descargarXLSX('Solicitudes de vacaciones.xlsx', ['N°', 'Colaborador', 'Unidad', 'Tipo', 'Desde', 'Hasta', 'Retorno', 'Días', 'Comentario', 'Pedida', 'Estado', 'Motivo'],
    lista.map(v => { const g = porPersona.get(v.personaId); return [v.pap || '', g.p.name, g.unidad, v.forma === 'medio' ? 'Medio día' : 'Días completos', ft(v.desde), ft(v.hasta), ft(v.retorno), v.dias, v.nota || '', ft(v.pedido), V.estadoDe(v)[0], v.motivo || ''] }), { hoja: 'Solicitudes', numericas: new Set([7]) })
  return (
    <div className="content-scroll vc">
      <Miga items={[['Solicitudes']]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Solicitudes desde el celular</h1><p className="pl-subtitle">Lo que piden los colaboradores en Zona HR › Mis vacaciones. Toque una para revisarla.{!cfg.celular && ' Hoy la Configuración no deja pedir desde el celular.'}</p></div>
        <div className="vc-acciones"><Descargar texto="Exportar" opciones={[{ t: 'Excel', sub: 'Para filtrar y sumar', fn: exportar }]} /></div>
      </div>
      <div className="vc-filtros">
        <select value={filtro} onChange={e => setFiltro(e.target.value)}>
          {[['pendiente', 'Por aprobar'], ['aprobada', 'Aprobadas'], ['rechazada', 'Rechazadas'], ['cancelada', 'Canceladas'], ['', 'Todos los estados']].map(([x, t]) => <option key={x} value={x}>● {t} ({x ? nEst(x) : sols.length})</option>)}
        </select>
        <input placeholder="Buscar persona" value={busca} onChange={e => setBusca(e.target.value)} style={{ minWidth: 220 }} />
        <select value={unidad} onChange={e => setUnidad(e.target.value)}><option value="">Todas las unidades</option>{unidades.map(u => <option key={u}>{u}</option>)}</select>
      </div>
      <TablaPaginada lista={lista} clave={`${filtro}|${busca}|${unidad}`} nombre="solicitudes" nombreUno="solicitud">{enPagina => <div className="vc-tw"><table>
        <thead><tr><th>Colaborador</th><th>Qué pide</th><th>Retorno</th><th>A tener en cuenta</th><th>Pedida</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {enPagina.map(v => {
            const g = porPersona.get(v.personaId), k = kdx.get(v.personaId)
            return (
              <tr key={v.id} className="clic" onClick={() => navigate(`${RAIZ}/solicitudes/${v.id}`)}>
                <td><Per persona={g.p} /></td>
                <td><b style={{ fontWeight: 600 }}>{diasTxt(v)}</b><span className="vc-rs">{fechasTxt(v)}{v.nota ? ` · «${v.nota}»` : ''}</span></td>
                <td>{fd(v.retorno)}</td>
                <td>{aTener(v, g, k, { cfg, vacs, gente, ver }).slice(0, 2).map((t, i) => <div key={i} style={{ fontSize: 12.5 }}>{t}</div>)}</td>
                <td>{ft(v.pedido)}<span className="vc-rs">{haceTxt(v.pedido, hoy)}</span></td>
                <td><Chip est={V.estadoDe(v)} /></td>
                <td>{v.estado === 'pendiente' ? <span className="pl-btn-save bc-chico">Revisar ›</span> : <span className="vc-tenue">Ver ›</span>}</td>
              </tr>
            )
          })}
          {!lista.length && <tr><td colSpan={7} className="vc-tenue" style={{ textAlign: 'center', padding: 22 }}>No hay solicitudes en este estado.{!sols.length && ' Llegan cuando un colaborador pide vacaciones desde su celular (en la demo: «Ver la demo como» un colaborador › Zona HR › Mis remuneraciones › Mis vacaciones).'}</td></tr>}
        </tbody>
      </table></div>}</TablaPaginada>
      {V.aviso}
    </div>
  )
}

/* UNA SOLICITUD (o una programada por aprobar). */
export function Solicitud() {
  const { id } = useParams()
  const V = useVac()
  const { gente, porPersona, kdx, vacs, movs, cfg, hoy } = V
  const [ver] = useVer(cfg)
  const [conf, setConf] = useState(null)
  const [nota, setNota] = useState('')
  const v = vacs.find(x => String(x.id) === id)
  if (!v || !porPersona.has(v.personaId)) return movs ? <Navigate to={`${RAIZ}/solicitudes`} replace /> : null
  const g = porPersona.get(v.personaId), p = g.p, k = kdx.get(p.id)
  const celular = v.origen === 'celular'
  const cola = vacs.filter(x => x.origen === v.origen && x.estado === 'pendiente' && porPersona.has(x.personaId))
  const i = cola.findIndex(x => x.id === v.id)
  const ya = vacs.filter(o => o.personaId === p.id && o.id !== v.id && ['aprobada', 'confirmada'].includes(o.estado) && o.hasta >= hoy)
  const pasos = V.pasosDe(p.id)
  const actual = pasoActual(v, pasos)
  const paso = actual >= 0 ? pasos[actual] : null
  const ultimo = actual >= 0 && !pasos.some((x, j) => j > actual && x.quien)
  const excep = (k.ingreso && !k.cumplioAnio && !cfg.antesDelAnio) || k.disponible < v.dias
  const bloqueo = cfg.excesoSaldo === 'no' && k.disponible < v.dias ? 'La Configuración no deja aprobar más días de los que tiene.' : null
  const listaUrl = celular ? `${RAIZ}/solicitudes` : `${RAIZ}/programacion`
  const sigUrl = () => { const s = cola.find(x => x.id !== v.id); return s ? `${RAIZ}/solicitudes/${s.id}` : listaUrl }

  // Los días, día por día, con los feriados que guarda la vacación (aviso 26).
  const marcas = marcasDe(v, cfg)
  const cd = v.forma === 'medio' ? null : cuentaDias(v.desde, v.hasta, cfg, { fer: marcas.fer, quita: marcas.quita })
  const puedeCorregir = v.estado === 'pendiente' && v.forma !== 'medio' && puedeMarcar(cfg, 'rrhh')
  function corregirFeriado(f) {
    const nuevo = cuentaDias(v.desde, v.hasta, cfg, alternarFeriado(marcas, f, cfg))
    const es = nuevo.feriados.includes(f)
    V.cambiar(v.id, m => ({ ...m, dias: nuevo.total, retorno: nuevo.retorno, feriados: nuevo.feriados,
      eventos: [...m.eventos, V.evento('Corrección de días', `${fd(f)} ${es ? 'es feriado' : 'no es feriado'}: ${dec(m.dias, m.dias % 1 ? 1 : 0)} → ${dec(nuevo.total, nuevo.total % 1 ? 1 : 0)} días`)] }),
    `${fd(f)} ${es ? 'marcado como feriado' : 'ya no es feriado'}: pide ${dec(nuevo.total, nuevo.total % 1 ? 1 : 0)} ${nuevo.total === 1 ? 'día' : 'días'} y vuelve el ${fd(nuevo.retorno)}.`)
  }

  function responder(si) {
    if (!si && nota.trim().length < 6) { setConf(null); return V.mostrarAviso('Para rechazar, escriba una nota para la persona (al menos 6 letras).') }
    const quien = paso?.quien || 'Recursos Humanos'
    V.cambiar(v.id, m => {
      if (!si) return { ...m, estado: 'rechazada', motivo: nota.trim(), rechazoPaso: actual, eventos: [...m.eventos, V.evento('Rechazo', nota.trim(), paso?.rrhh ? `${V.yo} (RRHH)` : `${quien} (lo registró ${V.yo})`)] }
      const aprobaciones = [...(m.aprobaciones || []), { i: actual, quien, por: V.yo, cuando: ahora() }]
      const fin = ultimo || actual < 0
      return { ...m, aprobaciones, estado: fin ? 'aprobada' : 'pendiente', excepcion: fin && excep ? true : m.excepcion, nota: m.nota, notaRRHH: nota.trim() || m.notaRRHH,
        eventos: [...m.eventos, V.evento(fin ? 'Aprobación' : `Aprobación · paso ${actual + 1}`, nota.trim(), paso?.rrhh ? `${V.yo} (RRHH)` : `${quien} (lo registró ${V.yo})`)] }
    }, !si ? `Rechazada: ${nombre1(p)}. Lee el motivo en su celular.` : ultimo || actual < 0 ? `Aprobada: ${nombre1(p)}${excep ? ' (como excepción)' : ''}. Le llega el aviso con la papeleta sellada.` : `Paso ${actual + 1} aprobado. Ahora le toca a ${pasos.find((x, j) => j > actual && x.quien)?.quien}.`,
    !si || ultimo || actual < 0 ? sigUrl() : undefined)
    setConf(null); setNota('')
  }

  return (
    <div className="content-scroll vc">
      <Miga items={[[celular ? 'Solicitudes' : 'Programación', listaUrl], [`N° ${numPap(v)} · ${p.name}`]]} />
      <div className="vc-cabeza">
        <div className="vc-per-cab"><Foto persona={p} size={64} cuadro />
          <div><h1 className="pl-title">{v.estado === 'pendiente' ? 'Revisar la solicitud' : 'La solicitud'} de {nombre1(p)}</h1>
            <p className="pl-subtitle" style={{ margin: 0 }}>{p.cargo} · {g.unidad}<br />{diasTxt(v)} · {fechasTxt(v)} · {celular ? `pedida ${haceTxt(v.pedido, hoy)} desde el celular` : ORIGEN_VAC[v.origen].toLowerCase()}</p></div>
        </div>
        <div className="vc-acciones"><Link className="pl-btn-cancel" to={`${RAIZ}/${celular ? 'solicitudes' : 'todas'}/${v.id}/papeleta`}>Ver la papeleta</Link><Link className="pl-btn-cancel" to={`${RAIZ}/todas/${v.id}`}>Historial</Link></div>
      </div>
      {i >= 0 && cola.length > 1 && (
        <div className="vc-pasar">{i > 0 ? <Link to={`${RAIZ}/solicitudes/${cola[i - 1].id}`}>‹ Anterior</Link> : <span className="off">‹ Anterior</span>}<span>Por aprobar: {i + 1} de {cola.length}</span>{i < cola.length - 1 ? <Link to={`${RAIZ}/solicitudes/${cola[i + 1].id}`}>Siguiente ›</Link> : <span className="off">Siguiente ›</span>}</div>
      )}
      <div className="vc-grid2">
        <div className="vc-papeleta"><h4>Solicitud de vacación · N° {numPap(v)}</h4><dl>
          <dt>Colaborador</dt><dd>{p.name}</dd><dt>Cargo</dt><dd>{p.cargo}</dd><dt>Unidad</dt><dd>{g.unidad}</dd><dt>Ingreso</dt><dd>{ft(k.ingreso) || '—'}</dd>
          <dt>Pide</dt><dd>{diasTxt(v)}</dd><dt>Fechas</dt><dd>{fechasTxt(v)}</dd><dt>Vuelve</dt><dd>{fd(v.retorno)}</dd><dt>Comentario</dt><dd>{v.nota || '—'}</dd>
          <dt>{celular ? 'Pedida' : 'Origen'}</dt><dd>{celular ? `${ft(v.pedido)} desde el celular` : ORIGEN_VAC[v.origen]}</dd><dt>Estado</dt><dd><Chip est={V.estadoDe(v)} /></dd>
        </dl>
          {cd && (
            <div style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <h4 style={{ margin: '0 0 8px' }}>Así se cuentan los días</h4>
              <div className="vc-dias">
                {cd.lista.map(d => (
                  <div key={d.f} className={d.cls}><span>{fd(d.f)}</span>
                    <span>{d.txt}{puedeCorregir && (d.habil || d.cls === 'fer') ? <> · <button type="button" onClick={() => corregirFeriado(d.f)}>{d.cls === 'fer' ? 'no es feriado' : 'es feriado'}</button></> : null}</span>
                  </div>
                ))}
              </div>
              <small className="vc-tenue" style={{ display: 'block', marginTop: 8, fontSize: 12 }}>Los feriados salen del <Link className="vc-link" to={`${RAIZ}/configuracion`}>calendario de la empresa</Link>.{puedeCorregir ? ' Si uno no aplica o falta otro, márquelo aquí: los días y el retorno se corrigen solos y queda en el historial.' : v.estado === 'pendiente' ? ' La Configuración no deja cambiarlos aquí.' : ''}</small>
            </div>
          )}
        </div>
        <div className="vc-form">
          <div className="vc-decidir"><b>Para decidir</b>
            <ul style={{ margin: '6px 0 0 16px', padding: 0 }}>
              {aTener(v, g, k, { cfg, vacs, gente, ver }).map((t, j) => <li key={j}>{t}</li>)}
              {ya.length > 0 && <li>Ya tiene aprobado: {ya.map(o => `${fechasTxt(o)} (${diasTxt(o)})`).join(' · ')}</li>}
              {k.pedidos - (v.estado === 'pendiente' ? v.dias : 0) > 0 && <li>Tiene otros {dec(r5(k.pedidos - v.dias), 1)} días pedidos por aprobar.</li>}
            </ul>
            <Link to={`${RAIZ}/saldos/${p.id}`} className="vc-link" style={{ fontSize: 12.5 }}>Ver su kárdex ›</Link>
          </div>
          <Aprobacion v={v} pasos={pasos} />
          {v.estado === 'pendiente'
            ? <label className="bc-campo"><span>Nota para la persona <em>opcional; obligatoria si rechaza</em></span><textarea rows={3} value={nota} onChange={e => setNota(e.target.value)} /></label>
            : v.motivo ? <div className="vc-aviso" style={{ margin: 0 }}>Motivo: {v.motivo}</div> : null}
        </div>
      </div>
      <h2 className="vc-h2">{g.unidad} esos días</h2>
      <LineaUnidad v={v} gente={gente} vacs={vacs} hoy={hoy} estadoDe={V.estadoDe} />
      {v.estado === 'pendiente' && (
        <BarraAcc msg={conf ? null : bloqueo || (paso && !paso.rrhh ? `Le toca a ${paso.quien} (${paso.etiq.toLowerCase()}). En la demo, usted registra su respuesta.` : 'Aprobar y rechazar se confirman aquí mismo.')}>
          {conf ? (
            <div className="vc-confirmar">
              {conf === 'aprobar'
                ? <span>¿Aprobar {diasTxt(v)} a {nombre1(p)}{paso && !paso.rrhh ? ` en nombre de ${paso.quien}` : ''}? {ultimo || actual < 0 ? <>Su saldo baja de {fdk(k.disponible, k, ver)} a <b>{fdk(r5(k.disponible - v.dias), k, ver)}</b>{excep ? <> y queda como <b>excepción</b></> : ''}. Le llega el aviso con la papeleta sellada.</> : <>Pasa al siguiente paso: {pasos.find((x, j) => j > actual && x.quien)?.quien}.</>}</span>
                : <span>¿Rechazar la solicitud de {nombre1(p)}? Lee el motivo en su celular.</span>}
              <button type="button" className="pl-btn-cancel" onClick={() => setConf(null)}>Volver</button>
              {conf === 'aprobar' ? <button type="button" className="pl-btn-save pl-btn-ok" onClick={() => responder(true)}>Sí, aprobar</button> : <button type="button" className="pl-btn-cancel pl-btn-peligro" onClick={() => responder(false)}>Sí, rechazar</button>}
            </div>
          ) : (<>
            <Link className="pl-btn-cancel" to={listaUrl}>Dejar pendiente</Link>
            <button type="button" className="pl-btn-cancel pl-btn-peligro" onClick={() => setConf('rechazar')}>Rechazar…</button>
            <button type="button" className="pl-btn-save pl-btn-ok" disabled={!!bloqueo} onClick={() => setConf('aprobar')}>{paso && !paso.rrhh ? `Aprobar como ${nombre1({ name: paso.quien })}…` : excep ? 'Aprobar igual…' : 'Aprobar…'}</button>
          </>)}
        </BarraAcc>
      )}
      {v.estado !== 'pendiente' && v.eventos.length > 0 && <p className="ag-nota">Último movimiento: {v.eventos[v.eventos.length - 1].que} · {cuandoTxt(v.eventos[v.eventos.length - 1].cuando)} · {v.eventos[v.eventos.length - 1].quien}.</p>}
      {V.aviso}
    </div>
  )
}

/* El kárdex de la persona sin una vacación: lo usa la papeleta para mostrar «saldo antes». */
export const kardexSin = (persona, movs, v, hoy, cfg) => kardex(persona, (movs || []).filter(m => m.id !== v.id), hoy, cfg, { conProgramadas: true })

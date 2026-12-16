import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight, Plus, Settings, Undo2, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import {
  TIPOS_MOV, dec, habilesEntre, kardex,
} from '../../data/remuneracion/vacaciones'
import { ahora, diaLocal } from '../../data/remuneracion/periodos'
import { SIN_FILTROS, filtrar } from '../../data/remuneracion/ubicacion'
import { BuscarPersona } from './descuentosComunes'
import { Paginacion, Persona, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { useConfigVacaciones, useVacaciones } from './useRemuneracion'
import { VentanaConfirmar } from './confirmar'
import FiltrosPlanilla from './FiltrosPlanilla'
import './remuneracion.css'

/* REMUNERACIÓN › VACACIONES (23/11/2026, sesión con Fabiola del 21/11).

   Una «minisección» de Planillas, aunque la empresa no compre Asistencia: el saldo de cada persona,
   su kárdex por gestión y los días que va usando. El saldo es el que se paga en el finiquito.

   LA TABLA ES LA LISTA DE PERSONAS (aguanta 2.500, con filtros y páginas). Al abrir una fila se ve
   su kárdex: cada gestión con lo ganado, lo usado y lo que queda —lo de la gestión en curso con 5
   decimales, como el Salar— y sus movimientos. Registrar una vacación o ajustar el saldo pide los
   días; Souly sugiere los hábiles entre las fechas. Anular un movimiento pide confirmar y se puede
   deshacer. */

const nuevoId = () => `va${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const fechaTxt = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '')
const SABADO = { medio: 'Medio día', completo: 'Día completo', no: 'No se cuenta' }

export default function Vacaciones() {
  const { items, porId, nodos } = usePersonasConUbicacion()
  const [movs, setMovs] = useVacaciones()
  const [cfg, setCfg] = useConfigVacaciones()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [abierta, setAbierta] = useState(null)
  const [ventana, setVentana] = useState(null) // { personaId, tipo }
  const [config, setConfig] = useState(false)
  const [anular, setAnular] = useState(null)
  const hoy = diaLocal()

  const filas = useMemo(() => items.map(it => ({ ...it, k: kardex(it.persona, movs, hoy, cfg, { conProgramadas: true }) }))
    .sort((a, b) => a.persona.name.localeCompare(b.persona.name)), [items, movs, hoy, cfg])
  const vistas = filtrar(filas, filtros, busqueda, porId)
  const pg = usePaginado(vistas, 50, `${busqueda}|${JSON.stringify(filtros)}`)
  const totalSaldo = vistas.reduce((a, x) => a + Math.max(0, x.k.saldo), 0)

  function guardarMov(m, texto) {
    const antes = movs
    setMovs(prev => [...(prev || []), { ...m, id: nuevoId(), creado: ahora(), por: currentUser.name }])
    mostrarAviso(texto, () => setMovs(antes))
  }
  function confirmarAnular() {
    const antes = movs
    setMovs(prev => prev.map(x => (x.id === anular.id ? { ...x, anulado: { cuando: ahora(), por: currentUser.name } } : x)))
    setAnular(null)
    mostrarAviso('Movimiento anulado: los días vuelven al saldo', () => setMovs(antes))
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Vacaciones</h1>
          <p className="pl-subtitle">El saldo de cada persona: lo que ganó por gestión, lo que usó y lo que le queda. Es el que se paga en el finiquito. Se cargan días; la planilla del mes no cambia.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="pl-btn-cancel" onClick={() => setConfig(true)}><Settings size={14} /> Configuración</button>
          <button className="pl-btn-save" onClick={() => setVentana({ personaId: null, tipo: 'tomada' })}><Plus size={14} /> Registrar una vacación</button>
        </div>
      </div>
      {(() => {
        const sin = filas.filter(x => !x.k.inicial && x.k.gestiones.length > 1).length
        return sin > 0 && <p className="su-fabi"><AlertTriangle size={13} /> {sin} {sin === 1 ? 'persona no tiene' : 'personas no tienen'} su saldo al empezar en Souly: se cuentan todas sus gestiones desde el ingreso como no usadas. Cárguelo al abrir cada fila («Saldo al empezar en Souly»).</p>
      })()}
      {!cfg.sabado && <p className="su-fabi"><AlertTriangle size={13} /> Falta elegir cómo cuenta el sábado (Configuración). Mientras tanto, Souly no lo cuenta al sugerir los días.</p>}

      <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda} />
      <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr>
            <th>Colaborador</th><th>Ingreso</th><th className="num">Ganados</th><th className="num">Usados</th><th className="num">Saldo</th><th className="num">Vale hoy (Bs)</th><th />
          </tr></thead>
          <tbody>
            {pg.visibles.map(x => {
              const haber = Number(String(x.persona.ficha?.['3.65'] || '').replace(/\./g, '').replace(',', '.')) || 0
              return [
                <tr key={x.persona.id} className={`rm-clic${abierta === x.persona.id ? ' ag-abierta' : ''}`} onClick={() => setAbierta(v => (v === x.persona.id ? null : x.persona.id))}>
                  <td><Persona persona={x.persona} sub={x.k.enCurso ? `${x.k.enCurso.n}.ª gestión · ${x.k.enCurso.escala} días por año` : x.persona.cargo} /></td>
                  <td>{x.k.ingreso ? fechaTxt(x.k.ingreso) : <span className="ag-rojo">Falta en la ficha</span>}</td>
                  <td className="num">{dec(x.k.ganados - (x.k.inicial?.base || 0))}</td>
                  <td className="num">{dec(x.k.usados)}</td>
                  <td className="num"><b className={x.k.saldo < 0 ? 'ag-rojo' : ''}>{dec(x.k.saldo)}</b>{!x.k.cumplioAnio && x.k.ingreso ? <div className="rm-sub">antes del año</div> : !x.k.inicial && x.k.gestiones.length > 1 ? <div className="rm-sub">sin saldo inicial</div> : null}</td>
                  <td className="num" title="Saldo × haber básico ÷ 30. El finiquito usa el promedio de los 3 últimos meses">{haber ? dec(Math.max(0, x.k.saldo) * haber / 30) : '—'}</td>
                  <td>{abierta === x.persona.id ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</td>
                </tr>,
                abierta === x.persona.id && <tr key={`d${x.persona.id}`}><td colSpan={7} className="ag-det-td"><Kardex x={x} onRegistrar={tipo => setVentana({ personaId: x.persona.id, tipo })} onAnular={setAnular} /></td></tr>,
              ]
            })}
            {!pg.visibles.length && <tr><td colSpan={7} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>Nadie coincide con los filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mc-pie">
        <span>{vistas.length ? `${pg.desde}–${pg.hasta} de ${vistas.length} personas · ${dec(totalSaldo)} días de saldo` : '0 personas'}</span>
        {pg.paginas > 1 && <Paginacion pagina={pg.pagina} paginas={pg.paginas} onPagina={pg.setPagina} />}
      </div>
      <p className="ag-nota">Escala: 15 días hábiles en las gestiones 1.ª a 4.ª, 20 desde la 5.ª y 30 desde la 10.ª (la 10.ª, pendiente de confirmar). La gestión va de aniversario a aniversario desde la fecha de ingreso. Lo de la gestión en curso se gana por día, sobre un año de 360.</p>

      {ventana && <VentanaMov inicial={ventana} items={items} movs={movs} cfg={cfg} hoy={hoy} onGuardar={guardarMov} onCerrar={() => setVentana(null)} />}
      {config && <VentanaConfig cfg={cfg} onGuardar={(c, cambios) => { const antes = cfg; setCfg({ ...c, historial: [{ cuando: ahora(), quien: currentUser.name, cambios }, ...(cfg.historial || [])] }); setConfig(false); mostrarAviso('Configuración guardada', () => setCfg(antes)) }} onCerrar={() => setConfig(false)} />}
      {anular && (
        <VentanaConfirmar titulo="Anular el movimiento" no="Cancelar" si="Anular" onNo={() => setAnular(null)} onSi={confirmarAnular}>
          <p style={{ margin: 0 }}>{TIPOS_MOV[anular.tipo]?.t} de {dec(anular.dias)} días{anular.desde ? ` (${fechaTxt(anular.desde)}${anular.hasta ? ` al ${fechaTxt(anular.hasta)}` : ''})` : ''}. {anular.tipo === 'tomada' ? 'Los días vuelven al saldo.' : 'El saldo vuelve a lo de antes.'} Queda en el historial como anulado.</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

/* EL KÁRDEX DE UNA PERSONA: las gestiones y los movimientos. */
function Kardex({ x, onRegistrar, onAnular }) {
  const hoy = diaLocal()
  const k = x.k
  return (
    <div className="ag-det" onClick={e => e.stopPropagation()}>
      {k.avisos.map(a => <p key={a} className="ag-nota ag-amarillo" style={{ margin: '0 0 8px' }}><AlertTriangle size={13} /> {a}</p>)}
      <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla pll-tabla">
          <thead><tr><th>Gestión</th><th>Del · al</th><th className="num">Ganó</th><th className="num">Usó</th><th className="num">Le queda</th></tr></thead>
          <tbody>
            {k.gestiones.some(g => g.antes) && (() => { const a = k.gestiones.filter(g => g.antes); return <tr><td>{a[0].n}.ª a {a[a.length - 1].n}.ª</td><td>{fechaTxt(a[0].desde)} · {fechaTxt(a[a.length - 1].hasta)}</td><td colSpan={3} className="num pll-tenue">antes de Souly: van en el saldo inicial</td></tr> })()}
            {k.gestiones.filter(g => !g.antes).map(g => (
              <tr key={g.n}>
                <td>{g.n}.ª{g.cumplida ? '' : <span className="rm-chip revision" style={{ marginLeft: 6 }}>en curso</span>}</td>
                <td>{fechaTxt(g.desde)} · {fechaTxt(g.hasta)}</td>
                <td className="num" title={g.desdeIni != null ? 'Solo lo ganado desde el saldo al empezar en Souly' : g.cumplida ? `${g.escala} días por ser la ${g.n}.ª gestión` : `${g.escala} × días transcurridos ÷ 360`}>{dec(g.desdeIni ?? g.ganados)}{g.desdeIni != null && <div className="rm-sub">desde el saldo inicial</div>}</td>
                <td className="num">{dec(g.usados)}</td>
                <td className="num"><b>{dec(g.saldo)}</b></td>
              </tr>
            ))}
            {k.inicial && <tr><td colSpan={2}>Saldo al empezar en Souly ({fechaTxt(k.inicial.fecha)}): {dec(k.inicial.dias)} días, en lugar de lo ganado antes</td><td className="num" title="Lo que Souly calcularía como ganado hasta esa fecha: se reemplaza por el saldo con que llegó">−{dec(k.inicial.base)}</td><td /><td className="num"><b>+{dec(k.inicial.dias)}</b></td></tr>}
            {k.extra - (k.inicial ? k.inicial.dias - k.inicial.base : 0) !== 0 && <tr><td colSpan={2}>Ajustes</td><td /><td /><td className="num"><b>{dec(k.extra - (k.inicial ? k.inicial.dias - k.inicial.base : 0))}</b></td></tr>}
            {!k.gestiones.length && <tr><td colSpan={5} className="pll-tenue">Sin gestiones: falta la fecha de ingreso.</td></tr>}
          </tbody>
        </table>
      </div>
      {!k.cumplioAnio && k.ingreso && <p className="ag-nota" style={{ marginTop: 6 }}>Todavía no cumplió el año: lo que va ganando se ve, pero no le corresponde vacación hasta cumplirlo (salvo que la empresa permita usarla antes, en Configuración).</p>}
      <h3 className="ag-sub" style={{ margin: '12px 0 6px', fontSize: 13 }}>Movimientos</h3>
      {k.movimientos.length ? (
        <ul className="ae-hist" style={{ listStyle: 'none', paddingLeft: 0 }}>
          {k.movimientos.map(m => (
            <li key={m.id} style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <b>{TIPOS_MOV[m.tipo]?.t}</b>{m.tipo === 'tomada' && (m.desde || '') > hoy && <span className="rm-chip revision">programada</span>}
              <span>{m.tipo === 'tomada' ? `−${dec(m.dias)}` : `${m.dias >= 0 ? '+' : ''}${dec(m.dias)}`} días</span>
              <span className="bc-tenue">{m.desde ? `${fechaTxt(m.desde)}${m.hasta ? ` al ${fechaTxt(m.hasta)}` : ''}` : ''}{m.nota ? ` · ${m.nota}` : ''} · {m.por}</span>
              <button type="button" className="bc-link ag-rojo" onClick={() => onAnular(m)}><Undo2 size={12} /> Anular</button>
            </li>
          ))}
        </ul>
      ) : <p className="bc-tenue" style={{ margin: 0, fontSize: 13 }}>Sin movimientos.</p>}
      <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
        <button className="pl-btn-save bc-chico" onClick={() => onRegistrar('tomada')}><Plus size={13} /> Registrar una vacación</button>
        <button className="pl-btn-cancel bc-chico" onClick={() => onRegistrar('ajuste')}>Ajustar el saldo</button>
        {!k.movimientos.some(m => m.tipo === 'inicial') && <button className="pl-btn-cancel bc-chico" onClick={() => onRegistrar('inicial')}>Saldo al empezar en Souly</button>}
      </div>
    </div>
  )
}

/* REGISTRAR: una vacación (desde, hasta, días), un ajuste (+/− días con motivo) o el saldo al
   empezar en Souly. Muestra cómo queda el saldo antes de guardar. */
function VentanaMov({ inicial, items, movs, cfg, hoy, onGuardar, onCerrar }) {
  const [personaId, setPersonaId] = useState(inicial.personaId)
  const [tipo, setTipo] = useState(inicial.tipo)
  const [desde, setDesde] = useState(tipo === 'tomada' ? '' : hoy)
  const [hasta, setHasta] = useState('')
  const [dias, setDias] = useState('')
  const [tocado, setTocado] = useState(false)
  const [nota, setNota] = useState('')
  useEffect(() => { const k = e => { if (e.key === 'Escape') onCerrar() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onCerrar])
  const it = items.find(x => x.persona.id === personaId)
  const sugeridos = tipo === 'tomada' ? habilesEntre(desde, hasta, cfg.sabado) : null
  const valor = tocado || tipo !== 'tomada' ? Number(String(dias).replace(',', '.')) : sugeridos
  const k = it ? kardex(it.persona, movs, hoy, cfg, { conProgramadas: true }) : null
  // Cómo queda: el kárdex con este movimiento (el saldo inicial reemplaza lo anterior, no se suma).
  const despues = k && Number.isFinite(valor) && desde ? kardex(it.persona, [...(movs || []), { id: 'nuevo', personaId, tipo, desde, hasta, dias: valor }], hoy, cfg, { conProgramadas: true }).saldo : null
  const falta = personaId == null ? 'Elija a la persona' : tipo === 'tomada' && (!desde || !hasta) ? 'Escriba las dos fechas' : tipo === 'tomada' && hasta < desde ? '«Hasta» no puede ser antes de «desde»'
    : !Number.isFinite(valor) || valor === 0 || (tipo === 'tomada' && valor < 0) ? 'Escriba los días' : tipo === 'ajuste' && !nota.trim() ? 'Escriba el motivo del ajuste' : null
  const titulo = { tomada: 'Registrar una vacación', ajuste: 'Ajustar el saldo', inicial: 'Saldo al empezar en Souly' }[tipo]
  function guardar() {
    if (falta) return
    onGuardar({ personaId, tipo, desde, hasta: tipo === 'tomada' ? hasta : '', dias: valor, nota: nota.trim() },
      `${titulo}: ${it.persona.name}, ${tipo === 'tomada' ? '−' : valor > 0 ? '+' : ''}${dec(valor)} días. Saldo ${dec(despues)}`)
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span>
            {inicial.personaId != null ? <Persona persona={it?.persona || { id: personaId, name: '' }} /> : <BuscarPersona personaId={personaId} onCambio={setPersonaId} />}
          </div>
          {inicial.personaId == null && (
            <div className="dc-pest" role="tablist" style={{ margin: 0 }}>
              {['tomada', 'ajuste', 'inicial'].map(t => <button key={t} type="button" className={tipo === t ? 'on' : ''} onClick={() => { setTipo(t); setDias(''); setTocado(false) }}>{TIPOS_MOV[t].t}</button>)}
            </div>
          )}
          {tipo === 'tomada' ? (
            <div className="dc-dos">
              <label className="bc-campo"><span>Desde</span><input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
              <label className="bc-campo"><span>Hasta</span><input type="date" value={hasta} min={desde || undefined} onChange={e => setHasta(e.target.value)} /></label>
            </div>
          ) : <label className="bc-campo"><span>Fecha</span><input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>}
          <label className="bc-campo"><span>Días {tipo === 'ajuste' && <em>positivo devuelve días · negativo los quita</em>}</span>
            <input type="text" inputMode="decimal" value={tocado || tipo !== 'tomada' ? dias : (sugeridos ? String(sugeridos).replace('.', ',') : '')} onChange={e => { setDias(e.target.value); setTocado(true) }} placeholder="0" />
            {tipo === 'tomada' && desde && hasta && <small className="bc-tenue">Souly sugiere {dec(sugeridos, sugeridos % 1 ? 1 : 0)} días hábiles (lunes a viernes{cfg.sabado === 'medio' ? ', sábado medio día' : cfg.sabado === 'completo' ? ', sábado completo' : ''}). Corrija si hubo feriados.</small>}
          </label>
          {tipo !== 'tomada' && <label className="bc-campo"><span>Motivo {tipo === 'inicial' && <em>opcional</em>}</span><input type="text" value={nota} onChange={e => setNota(e.target.value)} placeholder={tipo === 'ajuste' ? 'Por ejemplo: baja médica del 10 al 12 durante su vacación' : 'Por ejemplo: saldo del sistema anterior'} /></label>}
          {k && despues != null && !falta && (
            <div className="su-calc">Saldo {dec(k.saldo)} → <b>{dec(despues)}</b> días{despues < 0 ? <div className="ag-rojo">Queda en negativo: usa más días de los que tiene (solo aviso).</div> : null}{tipo === 'tomada' && !k.cumplioAnio && !cfg.antesDelAnio ? <div className="ag-amarillo">Todavía no cumplió el año (solo aviso).</div> : null}</div>
          )}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || 'La planilla del mes no cambia: los días pagados siguen completos.'}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* LA CONFIGURACIÓN: el sábado (sin opción de fábrica, D7) y si se puede usar antes del año (P8). */
function VentanaConfig({ cfg, onGuardar, onCerrar }) {
  const [sabado, setSabado] = useState(cfg.sabado)
  const [antes, setAntes] = useState(!!cfg.antesDelAnio)
  const cambios = [sabado !== cfg.sabado && `Sábado: ${SABADO[cfg.sabado] || 'sin elegir'} → ${SABADO[sabado]}`, antes !== !!cfg.antesDelAnio && `Usar antes del año: ${cfg.antesDelAnio ? 'sí' : 'no'} → ${antes ? 'sí' : 'no'}`].filter(Boolean)
  return (
    <VentanaConfirmar titulo="Configuración de vacaciones" no="Cancelar" si="Guardar" peligro={false} onNo={onCerrar} onSi={() => cambios.length ? onGuardar({ ...cfg, sabado, antesDelAnio: antes }, cambios) : onCerrar()}>
      <div className="bc-campo"><span>¿Cómo cuenta el sábado en una vacación?</span>
        <div className="hf-rubros">{Object.entries(SABADO).map(([k, t]) => <label key={k} className={`hf-rubro${sabado === k ? ' on' : ''}`}><input type="radio" checked={sabado === k} onChange={() => setSabado(k)} /><span>{t}</span></label>)}</div>
        <small className="bc-tenue">Es política de cada empresa: Souly no trae una de fábrica.</small>
      </div>
      <label className="hf-chk" style={{ marginTop: 12 }}><input type="checkbox" checked={antes} onChange={e => setAntes(e.target.checked)} /> Se puede usar la vacación antes de cumplir el año</label>
      <small className="bc-tenue" style={{ display: 'block' }}>La ley la da al cumplir el año. Si la usó antes y se va, no se le descuenta.</small>
      {cambios.length > 0 && <ul style={{ margin: '10px 0 0 18px', padding: 0, fontSize: 13 }}>{cambios.map(c => <li key={c}>{c}</li>)}</ul>}
    </VentanaConfirmar>
  )
}

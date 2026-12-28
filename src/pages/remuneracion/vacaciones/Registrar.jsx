import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { alternarFeriado, cuentaDias, dec, masDias, puedeMarcar, r5, siguientePapeleta } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { BuscarPersona } from '../descuentosComunes'
import { BarraAcc, Miga, RAIZ, fd, fechasTxt, fk, fm, ft, nombre1, nuevoId, useVac, useVer } from './comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* REGISTRAR UNA VACACIÓN, EN SU PANTALLA (aviso 23). Para una vacación ya decidida: queda aprobada
   (para pedir permiso a otro, se usa Programar). A la izquierda, los datos; a la derecha, cómo se
   cuentan los días, fecha por fecha: los feriados del calendario de la empresa ya vienen marcados y,
   si la Configuración lo deja, RRHH marca otro día o desmarca uno (aviso 26); el retorno se corre solo.
   Guardar vuelve a la pantalla de donde vino. */

export const proximoLunes = hoy => { let f = masDias(hoy, 1); while (new Date(f + 'T00:00:00Z').getUTCDay() !== 1) f = masDias(f, 1); return f }
export const seCruza = (vacs, personaId, desde, hasta, salvo) => vacs.find(o => o.personaId === personaId && o.id !== salvo && ['aprobada', 'confirmada', 'pendiente'].includes(o.estado) && o.desde <= hasta && o.hasta >= desde)

export default function Registrar() {
  const [sp] = useSearchParams()
  const V = useVac()
  const { gente, kdx, vacs, cfg, hoy } = V
  const [ver] = useVer(cfg)
  const desdePersona = sp.get('persona')
  const lunes = proximoLunes(hoy)
  const [r, setR] = useState({ pid: desdePersona ? Number(desdePersona) || desdePersona : null, forma: 'dias', parte: 'tarde', desde: lunes, hasta: masDias(lunes, 4), retorno: null, dias: null, nota: '', fer: [], quita: [] })
  const set = cambios => setR(prev => ({ ...prev, ...cambios }))
  const volver = desdePersona ? `${RAIZ}/saldos/${desdePersona}` : `${RAIZ}/saldos`
  const g = gente.find(x => x.p.id === r.pid)
  const k = g ? kdx.get(g.p.id) : null
  const forma = cfg.medioDia === 'no' ? 'dias' : r.forma
  const hasta = forma === 'medio' ? r.desde : r.hasta
  const dg = cuentaDias(r.desde, hasta, cfg, { forma, parte: r.parte, fer: r.fer, quita: r.quita })
  const sug = dg.total
  const dias = r.dias ?? sug
  const ret = r.retorno ?? dg.retorno
  const marca = puedeMarcar(cfg, 'rrhh')
  const despues = k ? r5(k.saldo - dias) : null
  const cruce = g && r.desde && hasta ? seCruza(vacs, g.p.id, r.desde, hasta) : null
  const falta = !g ? 'Elija a la persona' : !r.desde || !hasta ? 'Escriba las fechas' : hasta < r.desde ? '«Hasta» no puede ser antes de «Desde»' : !(dias > 0) ? 'En esas fechas no hay días para descontar' : null

  function guardar() {
    if (falta) return
    V.agregar([{ id: nuevoId(), personaId: g.p.id, tipo: 'tomada', origen: 'registro', forma, parte: forma === 'medio' ? r.parte : undefined, desde: r.desde, hasta, dias, retorno: ret, feriados: dg.feriados, nota: r.nota.trim(), estado: 'aprobada', pap: siguientePapeleta(V.movs, hoy.slice(0, 4)), eventos: [V.evento('Registro', r.nota.trim())], creado: ahora(), por: V.yo }],
      `Vacación registrada para ${nombre1(g.p)}: ${fechasTxt({ forma, desde: r.desde, hasta, parte: r.parte })}. Saldo ${fk(despues, k, ver)}`,
      desdePersona ? volver : `${RAIZ}/saldos/${g.p.id}`)
  }

  return (
    <div className="content-scroll vc">
      <Miga items={[['Saldos', `${RAIZ}/saldos`], ...(g && desdePersona ? [[g.p.name, volver]] : []), ['Registrar una vacación']]} />
      <div className="vc-cabeza"><div><h1 className="pl-title">Registrar una vacación</h1><p className="pl-subtitle">Para una vacación ya decidida: queda aprobada. Para pedir permiso a otro, use <Link to={`${RAIZ}/programacion/nueva${g ? `?persona=${g.p.id}` : ''}`} className="vc-link">Programar</Link>.</p></div></div>
      <div className="vc-grid2">
        <div className="vc-card vc-form">
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={r.pid} onCambio={pid => set({ pid })} />{k && <small>Saldo {fk(k.saldo, k, ver)} días{k.pedidos ? ` · ${fm(k.pedidos, ver)} días pedidos por aprobar` : ''}</small>}</div>
          {cfg.medioDia !== 'no' && (
            <div className="bc-campo"><span>¿Cuánto?</span>
              <div className="bc-seg corto">{[['dias', 'Días completos'], ['medio', 'Medio día']].map(([x, t]) => <button key={x} type="button" className={forma === x ? 'on' : ''} onClick={() => set({ forma: x, dias: null, retorno: null })}>{t}</button>)}</div>
            </div>
          )}
          {forma === 'medio' ? (
            <div className="dc-dos">
              <label className="bc-campo"><span>Día</span><input type="date" value={r.desde} onChange={e => set({ desde: e.target.value, retorno: null })} /></label>
              <label className="bc-campo"><span>Parte</span><select value={r.parte} onChange={e => set({ parte: e.target.value, retorno: null })}><option value="manana">Mañana</option><option value="tarde">Tarde</option></select></label>
            </div>
          ) : (
            <div className="vc-tres">
              <label className="bc-campo"><span>Desde</span><input type="date" value={r.desde} onChange={e => set({ desde: e.target.value, dias: null, retorno: null })} /></label>
              <label className="bc-campo"><span>Hasta</span><input type="date" value={r.hasta} min={r.desde || undefined} onChange={e => set({ hasta: e.target.value, dias: null, retorno: null })} /></label>
              <label className="bc-campo"><span>Retorno</span><input type="date" value={ret} onChange={e => set({ retorno: e.target.value })} /></label>
            </div>
          )}
          <label className="bc-campo"><span>Días</span>
            <input type="text" inputMode="decimal" value={String(dias).replace('.', ',')} disabled={forma === 'medio'} onChange={e => { const n = Number(e.target.value.replace(',', '.')); set({ dias: Number.isFinite(n) ? n : 0 }) }} />
            <small>{forma === 'medio' ? `Medio día descuenta 0,5. ${r.parte === 'manana' ? 'Si es la mañana, vuelve esa tarde.' : `Si es la tarde, vuelve el ${fd(ret)}.`}` : r.dias != null && r.dias !== sug ? <span className="vc-ambar">Lo cambió a mano: el desglose suma {dec(sug, sug % 1 ? 1 : 0)}. <button type="button" className="vc-link" onClick={() => set({ dias: null })}>Volver a lo calculado</button></span> : 'Sale del desglose de la derecha. Se puede corregir a mano.'}</small>
          </label>
          <label className="bc-campo"><span>Comentario <em>opcional</em></span><input type="text" placeholder="Por ejemplo: viaje familiar" value={r.nota} onChange={e => set({ nota: e.target.value })} /></label>
        </div>
        <div className="vc-form">
          <div className="vc-card"><h3>Así se cuentan los días</h3>
            <div className="vc-dias">
              {dg.lista.map(d => (
                <div key={d.f} className={d.cls}><span>{fd(d.f)}</span>
                  <span>{forma === 'medio' ? `Medio día · ${r.parte === 'manana' ? 'mañana' : 'tarde'}` : d.txt}{marca && (d.habil || d.cls === 'fer') ? <> · <button type="button" onClick={() => set({ ...alternarFeriado(r, d.f, cfg), dias: null, retorno: null })}>{d.cls === 'fer' ? 'no es feriado' : 'es feriado'}</button></> : null}</span>
                </div>
              ))}
              {!dg.lista.length && <div className="no">Elija las fechas</div>}
            </div>
            {forma !== 'medio' && <small className="vc-tenue" style={{ display: 'block', marginTop: 8, fontSize: 12 }}>El sábado se cuenta según la Configuración (hoy: {cfg.sabado === 'medio' ? 'medio día' : cfg.sabado === 'completo' ? 'día completo' : cfg.sabado === 'no' ? 'no se cuenta' : 'sin elegir: no se cuenta'}). Los feriados salen del <Link className="vc-link" to={`${RAIZ}/configuracion`}>calendario de la empresa</Link>{marca ? '; se puede marcar otro día o desmarcar uno.' : '; la Configuración no deja cambiarlos aquí.'}</small>}
          </div>
          <div className="vc-total-dias">Descuenta {dec(dias, dias % 1 ? 1 : 0)} {dias === 1 ? 'día' : 'días'}{ret ? ` · vuelve el ${fd(ret)}` : ''}</div>
          {k && (
            <div className="vc-calc">Saldo {fk(k.saldo, k, ver)} → <b>{fk(despues, k, ver)}</b> días
              {despues < 0 && <div className="vc-rojo">Queda en negativo: usa más días de los que tiene (solo aviso).</div>}
              {k.ingreso && !k.cumplioAnio && <div className="vc-ambar">Todavía no cumplió el año: lo cumple el {ft(k.primerAnio)} (solo aviso).</div>}
              {cruce && <div className="vc-ambar">Se cruza con otra vacación suya: {fechasTxt(cruce)} ({V.estadoDe(cruce)[0].toLowerCase()}).</div>}
            </div>
          )}
        </div>
      </div>
      <BarraAcc msg={falta || 'Queda aprobada. La planilla del mes no cambia: los días pagados siguen completos.'}>
        <Link className="pl-btn-cancel" to={volver}>Cancelar</Link>
        <button type="button" className="pl-btn-save" disabled={!!falta} onClick={guardar}>Guardar</button>
      </BarraAcc>
      {V.aviso}
    </div>
  )
}

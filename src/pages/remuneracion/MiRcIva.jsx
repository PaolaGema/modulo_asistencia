import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, Clock, Megaphone, Percent, Send } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { useUser } from '../../context/UserContext'
import { mesSiguiente } from '../../data/remuneracion/periodos'
import { enFacturas } from '../../data/remuneracion/formulario110'
import { bs } from './bonosComunes'
import { fechaCortaDia, fechaHoraCorta, useAviso } from './boletasComunes'
import { CampoCasilla, ChipF110, EfectoRc, ElegirRespaldo, Respaldo, cuentaRc, impuestoNetoDe, numeroBo, simularRc } from './rcIvaComunes'
import { mesTitulo, mesTxt, useMiRcIva } from './delColaborador'
import './remuneracion.css'

/* MI ESPACIO › MI RC-IVA (22/10/2026, HTML «RC-IVA y Formulario 110», v3 y v4).

   Lo que ve el colaborador, pensado para el celular: su saldo a favor, el pedido de RRHH si lo hay,
   y dónde subir su Formulario 110 del mes —la casilla 693 y la foto o el PDF—. Queda «por
   verificar» hasta que RRHH lo mire; mientras tanto lo puede cambiar. Abajo, su historia mes a mes.

   Quien no usa la app no pasa por acá: le entrega el papel a RRHH, que lo carga en el Registro.

   LA CUENTA HECHA (29/10/2026, puntos 2 y 4 de la revisión de UX del 28/10). Lo que la persona
   necesita saber es si le conviene juntar facturas, y cuántas: el formulario del mes trae una
   estimación con su sueldo de hoy —cuánto sería su RC-IVA, cuánto le cubre su saldo y con cuántos
   bolivianos en facturas no pagaría nada—. A quien no paga RC-IVA no se le muestra la cuenta, solo
   su saldo, si tiene. El «Mes a mes» lleva el impuesto de cada mes y la cuenta del último. */

export default function MiRcIva() {
  const { currentUser } = useUser()
  const [toast, avisar] = useAviso()
  // Lo que lee y escribe vive en `delColaborador.js`, compartido con la app del celular (26/11/2026).
  const { yo, per, reg, est, pedido, limite, alicuota, historia, ultima, saldo, mia, impuestoNeto, enviar: guardarF110, cfg, area } = useMiRcIva(currentUser)
  const [editando, setEditando] = useState(false)
  const [valor, setValor] = useState('')
  const [respaldo, setRespaldo] = useState(null)
  const [revisado, setRevisado] = useState(false)

  if (!yo) {
    return (
      <div className="content-scroll"><div className="sec-card">
        <EmptyState icon={Percent} title="Su cuenta no está unida a una ficha" description="El RC-IVA se lee de la ficha de cada persona. En la demo, pruebe «Ver la demo como» con Lucía, Ximena o Andrés." />
      </div></div>
    )
  }

  const abrir = () => { setValor(reg ? String(reg.casilla693).replace('.', ',') : ''); setRespaldo(reg?.respaldo || null); setRevisado(false); setEditando(true) }
  const n = numeroBo(valor)
  const raro = n > 0 && n > Math.max(3 * impuestoNeto, 2000)
  // Cada aviso en su campo, como en el Registro (punto 5 de la revisión de UX del 28/10).
  const faltaFoto = cfg.respaldo === 'obligatorio' && !respaldo
  const falta = !(n > 0) || faltaFoto || (raro && !revisado)
  const enviar = () => {
    guardarF110(n, respaldo)
    setEditando(false)
    avisar('Formulario enviado. Le avisaremos cuando lo verifiquen.')
  }

  return (
    <div className="content-scroll bl-mis">
      <div className="pl-header"><div><h1 className="pl-title">Mi RC-IVA</h1><p className="pl-subtitle">Su Formulario 110 y su saldo a favor. Solo usted lo ve.</p></div></div>

      <div className="rc-saldo">
        <span>Su saldo a favor</span>
        <b>Bs {bs(saldo)}</b>
        <small>{saldo > 0 ? `Se usa en la planilla de ${mesTxt(per)}, actualizado con la UFV.` : 'Si su Formulario 110 pasa su RC-IVA del mes, lo que sobra queda aquí para los meses siguientes.'}</small>
      </div>

      {pedido && est === 'sin' && (
        <div className="bl-info"><Megaphone size={16} /><span>{area.suj} le pidió el Formulario 110 de <b>{mesTxt(per)}</b> hasta el <b>{fechaCortaDia(limite)}</b>.</span></div>
      )}

      <section className="sec-card rc-mio">
        <div className="rc-mio-cab"><h2>Formulario 110 de {mesTxt(per)}</h2><ChipF110 estado={est} /></div>
        {editando ? (
          <div className="rc-mio-form">
            <CampoCasilla valor={valor} onCambio={v => { setValor(v); setRevisado(false) }} alicuota={alicuota} impuestoNeto={impuestoNeto} revisado={revisado} onRevisado={setRevisado} autoFocus />
            <small className="bc-tenue">La casilla 693 está en su Formulario 110 (Impuestos Nacionales › Mis Facturas). Es el crédito de sus facturas.</small>
            {mia?.rc && <EfectoRc rc={mia.rc} casilla={n} persona="usted" />}
            <ElegirRespaldo respaldo={respaldo} onCambio={setRespaldo} obligatorio={cfg.respaldo === 'obligatorio'} error={n > 0 && faltaFoto ? 'Falta la foto o el PDF de su formulario.' : null} />
            <div className="rc-mio-acc">
              <button type="button" className="pl-btn-cancel" onClick={() => setEditando(false)}>Cancelar</button>
              <button type="button" className="pl-btn-save" disabled={!!falta} onClick={enviar}><Send size={14} /> Enviar formulario</button>
            </div>
          </div>
        ) : est === 'sin' || est === 'rechazado' ? (<>
          {est === 'rechazado' && (
            <p className="rc-rechazo"><AlertTriangle size={14} style={{ verticalAlign: '-2px' }} /> {area.suj} no aceptó el formulario que envió (casilla 693 Bs {bs(reg.casilla693)}): «{reg.rechazado.motivo.replace(/[.\s]+$/, '')}». Súbalo de nuevo.</p>
          )}
          {mia?.rc && impuestoNeto > 0 ? <Estimacion rc={mia.rc} mes={mesTxt(per)} limite={limite} alicuota={alicuota} />
            : <p>Si tiene facturas, suba su formulario hasta el <b>{fechaCortaDia(limite)}</b>.</p>}
          <p className="bc-tenue">Si no usa la app, entréguelo {area.a}.</p>
          <button type="button" className="pl-btn-save" onClick={abrir}>{est === 'rechazado' ? 'Subir de nuevo' : 'Subir Formulario 110'}</button>
        </>) : est === 'porVerificar' ? (<>
          <p><Clock size={14} style={{ verticalAlign: '-2px' }} /> Enviado el {fechaHoraCorta(reg.cuando)}: casilla 693 <b>Bs {bs(reg.casilla693)}</b>. {area.suj} lo está revisando.</p>
          {mia?.rc && <ConFormulario rc={simularRc(mia.rc, reg.casilla693)} aprox={mia.rc.sinUfv} siSeVerifica />}
          {reg.respaldo && <Respaldo respaldo={reg.respaldo} />}
          <button type="button" className="bc-link" onClick={abrir}>Cambiarlo</button>
        </>) : (<>
          <p><Check size={14} style={{ verticalAlign: '-2px' }} /> Casilla 693 <b>Bs {bs(reg.casilla693)}</b> · {reg.cargo === 'trabajador' ? 'lo subió usted' : `lo cargó ${area.por}`} y {est === 'aplicado' ? 'ya se aplicó en su planilla' : `lo verificó ${reg.verificado.por.split(' ')[0]}: entra en su planilla`}.</p>
          {est === 'verificado' && mia?.rc && <ConFormulario rc={mia.rc} aprox={mia.rc.sinUfv} />}
          {reg.respaldo && <Respaldo respaldo={reg.respaldo} />}
        </>)}
      </section>

      {historia.some(x => x.r.rc) && (
        <section className="sec-card rc-mio">
          <h2>Mes a mes</h2>
          <div className="bc-tabla-x">
            <table className="bc-tb">
              <thead><tr><th>Mes</th><th className="n">Su RC-IVA</th><th className="n">Su formulario</th><th className="n">Usó de su saldo</th><th className="n">Se le retuvo</th><th className="n">Le queda</th></tr></thead>
              <tbody>
                {historia.map(({ per: p, r }) => (
                  <tr key={p}><td>{mesTitulo(p)}</td><td className="n">{r.rc ? bs(impuestoNetoDe(r)) : '—'}</td><td className="n">{r.rc?.f110 ? bs(r.rc.f110) : '—'}</td><td className="n">{r.rc?.utilizado ? bs(r.rc.utilizado) : '—'}</td><td className="n">{bs(r.rcIva || 0)}</td><td className="n"><b>{bs(r.rc?.siguiente || 0)}</b><small className="bc-tenue" style={{ display: 'block' }}>para {mesTxt(mesSiguiente(p)).split(' ')[0]}</small></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {ultima?.r.rc && <p className="rc-cuenta"><b>{mesTitulo(ultima.per)}:</b> {cuentaRc(ultima.r.rc, ultima.r.rcIva || 0, mesTxt(mesSiguiente(ultima.per)).split(' ')[0])}</p>}
          <p className="bc-nota">También lo ve en su <Link to="/mi-espacio/boletas">boleta de pago</Link>.</p>
        </section>
      )}
      {toast}
    </div>
  )
}

/* LA ESTIMACIÓN DEL MES, para quien todavía no subió su formulario: cuánto sería su RC-IVA, cuánto
   le cubre su saldo (la barra) y con cuántos bolivianos en facturas no pagaría nada. Las facturas
   se redondean para arriba: con 94,92 le faltaría un centavo. */
function Estimacion({ rc, mes, limite, alicuota }) {
  const sin = simularRc(rc, 0)
  const imp = sin.impuestoNeto
  const cubre = sin.utilizado
  const falta = sin.rcIva
  const aprox = rc.sinUfv ? '≈ ' : ''
  return (
    <div className="rc-estima">
      <div className="rc-estima-cab"><b>Su RC-IVA de {mes}</b><span className="rm-chip gris">Estimado</span></div>
      <p>Sería <b>Bs {bs(imp)}</b>{cubre > 0 && <>. Su saldo a favor cubre <b>{aprox}Bs {bs(cubre)}</b></>}.</p>
      {cubre > 0 && (<>
        <div className="rc-barra" role="img" aria-label={`El saldo cubre Bs ${bs(cubre)} de Bs ${bs(imp)}`}>
          <span className="cubre" style={{ width: `${(cubre / imp) * 100}%` }} />
          <span className="falta" style={{ width: `${(falta / imp) * 100}%` }} />
        </div>
        <div className="rc-leyenda"><span><i className="cubre" />Lo cubre su saldo</span>{falta > 0 && <span><i className="falta" />Faltan Bs {bs(falta)}</span>}</div>
      </>)}
      {falta > 0 ? (<>
        <p className="rc-estima-clave">Con unos <b>Bs {num0(Math.ceil(enFacturas(falta, alicuota)))} en facturas</b> no pagaría nada este mes.</p>
        <small className="bc-tenue">Sin formulario se le retendrían {aprox}Bs {bs(falta)}. Suba su Formulario 110 hasta el {fechaCortaDia(limite)}.</small>
      </>) : (<>
        <p className="rc-estima-clave">Su saldo cubre todo: este mes no se le retiene nada.</p>
        <small className="bc-tenue">Si igual sube facturas, lo que presente suma a su saldo para los meses siguientes.</small>
      </>)}
      <small className="bc-tenue">Se calcula con su sueldo de hoy: cambia si cambia lo que gana en el mes.{rc.sinUfv ? ' Falta la UFV del cierre del mes para actualizar su saldo.' : ''}</small>
    </div>
  )
}

/* Con el formulario ya enviado: qué le pasa. */
function ConFormulario({ rc, aprox, siSeVerifica }) {
  const a = aprox ? '≈ ' : ''
  return (
    <p className="rc-estima-clave">
      {siSeVerifica ? 'Si se verifica, ' : 'Con su formulario, '}
      {rc.rcIva > 0 ? <>se le retendrían <b>{a}Bs {bs(rc.rcIva)}</b></> : <>no paga RC-IVA este mes</>}
      {rc.siguiente > 0 && <> y le quedan <b>{a}Bs {bs(rc.siguiente)}</b> a favor</>}.
    </p>
  )
}

const num0 = n => n.toLocaleString('es-ES', { useGrouping: 'always' })

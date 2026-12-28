import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Ban, ChevronLeft, ChevronRight, FileSpreadsheet, PencilLine, Printer } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { fmtFecha, hoyPro } from '../../data/asistenciaPro/util'
import { fmtRango } from '../../data/asistenciaPro/textos'
import { VER_EN, descargarKardex, filasKardex, fmtDias, fmtGanado, imprimirKardex } from '../../data/asistenciaPro/kardexVacaciones'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { Cabecera, Campo, ConfirmarAccionModal, Filtro, MenuAcciones, Modal, PersonaCelda, TablaPaginada, Vacio } from './comunes'
import { Decidir, DetalleSolicitud, EstadoSolicitud } from './solicitudesComunes'

/* VACACIONES › SALDOS › EL KÁRDEX DE UN COLABORADOR (24 dic 2026, traído de Planillas y salarios).
   Cada gestión con lo ganado, lo usado y lo que queda; sus vacaciones; y los ajustes del saldo. Todo
   sale del registro que comparte con Remuneración. */
const masMenos = (n, ver) => `${n > 0 ? '+' : ''}${fmtDias(n, ver)}`

export default function KardexVacaciones() {
  const { colabId } = useParams()
  const ap = useAsistenciaPro()
  const { empresa } = useOnboardingData()
  const navegar = useNavigate()
  const [ver, setVer] = useState(ap.cfgVacaciones.verRRHH)
  const [ajuste, setAjuste] = useState(null) // 'ajuste' | 'inicial'
  const [anular, setAnular] = useState(null)
  const [detalle, setDetalle] = useState(null)
  const [decidir, setDecidir] = useState(null)
  const volver = () => navegar('/asistencia-pro/vacaciones?ver=saldos')
  const i = ap.personas.findIndex(x => String(x.id) === colabId)
  const p = ap.personas[i]
  if (!p) return <div className="content-scroll"><div className="dc-tarjeta"><Vacio titulo="No encontramos a ese colaborador"><button type="button" className="dc-btn" onClick={volver}>Ir a Saldos</button></Vacio></div></div>

  const s = ap.saldoVacaciones(p.id), k = s.k
  const F = filasKardex(k, ver)
  const ir = n => navegar(`/asistencia-pro/vacaciones/saldos/${ap.personas[n].id}`)
  const papel = { ver, hoy: hoyPro(), empresa: empresa?.razonSocial || empresa?.nombre || '', nit: empresa?.nit, escala: ap.cfgVacaciones.escala }
  const sinInicial = k.ingreso && !k.inicial
  const vacaciones = [...s.movimientos].sort((a, b) => b.desde.localeCompare(a.desde))
  const ajustes = [...s.ajustes].sort((a, b) => String(b.desde).localeCompare(String(a.desde)))

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <div className="ap-barra">
          <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={volver}><ArrowLeft size={14} /> Saldos</button>
          <div className="ap-barra-der ap-navcolab">
            <span className="dc-muted" style={{ fontSize: 12 }}>{i + 1} de {ap.personas.length}</span>
            <button type="button" className="dc-btn dc-btn-sm" disabled={i <= 0} onClick={() => ir(i - 1)} aria-label="Colaborador anterior"><ChevronLeft size={14} /></button>
            <button type="button" className="dc-btn dc-btn-sm" disabled={i >= ap.personas.length - 1} onClick={() => ir(i + 1)} aria-label="Colaborador siguiente"><ChevronRight size={14} /></button>
          </div>
        </div>
        <Cabecera titulo="Kárdex de vacaciones" sub="Es el mismo saldo que usa Remuneración para el finiquito.">
          <Filtro valor={ver} onCambio={setVer} ph="Ver en" ancho={150} opciones={VER_EN} />
          <button type="button" className="dc-btn" onClick={() => setAjuste('ajuste')}><PencilLine size={14} /> Ajustar saldo</button>
          <MenuAcciones items={[
            { label: 'Imprimir para firmar', Icono: Printer, onClick: () => imprimirKardex(p, s, papel) },
            { label: 'Descargar en Excel', Icono: FileSpreadsheet, onClick: () => descargarKardex(p, s, papel) },
            sinInicial && { label: 'Cargar saldo inicial', Icono: PencilLine, onClick: () => setAjuste('inicial') },
          ]} />
        </Cabecera>

        <div className="dc-tarjeta">
          <div className="dc-tarjeta-cab"><PersonaCelda persona={p} sub={`${p.cargo} · ${p.sucursalNombre}${k.ingreso ? ` · ingresó el ${fmtFecha(k.ingreso)}` : ''}`} /></div>
          <dl className="ap-info" style={{ margin: 0 }}>
            <div><dt>Saldo</dt><dd className={k.saldo < 0 ? 'ap-mal' : ''}>{fmtGanado(k.saldo, k, ver)}</dd></div>
            <div><dt>Tomados</dt><dd>{fmtDias(s.tomados)}</dd></div>
            <div><dt>Por tomar</dt><dd>{fmtDias(s.porTomar)}</dd></div>
            <div><dt>Pedidos</dt><dd>{fmtDias(s.pendientes)}</dd></div>
          </dl>
        </div>

        {!k.ingreso ? <div className="ap-aviso"><AlertTriangle size={15} /><p>Falta la fecha de ingreso en su ficha: sin ella no se puede contar su vacación.</p></div>
          : !k.cumplioAnio ? <div className="ap-aviso info"><AlertTriangle size={15} /><p>Cumple el año el {fmtFecha(k.primerAnio)}. {k.usaGanados ? 'La empresa permite usar antes lo que va ganando.' : 'Lo que va ganando se ve, pero todavía no puede usarlo.'}</p></div>
          : sinInicial && k.gestiones.length > 2 ? <div className="ap-aviso"><AlertTriangle size={15} /><p>No tiene saldo inicial: se cuentan todas sus gestiones desde el ingreso como no usadas. <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => setAjuste('inicial')}>Cargar saldo inicial</button></p></div> : null}

        <section className="at-q-card ap-lista">
          <div className="at-q-card-cab"><h2>Por gestión</h2></div>
          <TablaPaginada lista={F.filas} clave={colabId} nombre="gestiones" nombreUno="gestión">
          {visibles => <table className="as-table ap-tabla">
            <thead><tr><th>Gestión</th><th className="num">Ganados</th><th className="num">Utilizados</th><th className="num">Disponibles</th></tr></thead>
            <tbody>
              {visibles.map(f => (
                <tr key={f.n}>
                  <td><strong>{f.n}.ª gestión</strong>{!f.cumplida && <span className="dc-muted"> · en curso</span>}<div className="dc-muted" style={{ fontSize: 11.5 }}>Del {fmtFecha(f.desde)} al {fmtFecha(f.hasta)} · {f.e} días por año</div></td>
                  <td className="num">{f.ganTxt}</td>
                  <td className={`num${f.uso ? '' : ' ap-cero'}`}>{f.usoTxt}{f.antes > 0 && <div className="dc-muted" style={{ fontSize: 11.5 }}>{fmtDias(f.antes, ver)} antes de Souly</div>}</td>
                  <td className={`num${f.disp ? '' : ' ap-cero'}`}><strong>{f.dispTxt}</strong></td>
                </tr>
              ))}
              {F.sobra > 0 && <tr><td>Saldo inicial sin gestión</td><td /><td /><td className="num">{masMenos(F.sobra, ver)}</td></tr>}
              {F.ajustes !== 0 && <tr><td>Ajustes del saldo</td><td /><td /><td className="num">{masMenos(F.ajustes, ver)}</td></tr>}
              <tr className="ap-total"><td>Total</td><td className="num">{F.total.gan}</td><td className="num">{F.total.uso}</td><td className="num">{F.total.disp}</td></tr>
            </tbody>
          </table>}
          </TablaPaginada>
        </section>

        <section className="at-q-card ap-lista">
          <div className="at-q-card-cab"><h2>Sus vacaciones</h2></div>
          <TablaPaginada lista={vacaciones} clave={colabId} nombre="vacaciones" nombreUno="vacación" vacio={<p className="dc-muted" style={{ fontSize: 12.5 }}>Sin vacaciones registradas.</p>}>
            {visibles => <table className="as-table ap-tabla">
              <thead><tr><th>Fechas</th><th className="num">Días</th><th>Retorno</th><th>N.° de papeleta</th><th>Estado</th></tr></thead>
              <tbody>{visibles.map(m => (
                <tr key={m.id} className="ap-clic" onClick={() => setDetalle(m.id)}>
                  <td>{fmtRango(m)}</td><td className="num">{fmtDias(m.dias)}</td><td>{fmtFecha(m.retorno)}</td><td>{m.papeleta || '—'}</td><td><EstadoSolicitud estado={m.estado} /></td>
                </tr>
              ))}</tbody>
            </table>}
          </TablaPaginada>
        </section>

        {ajustes.length > 0 && <section className="at-q-card ap-lista">
          <div className="at-q-card-cab"><h2>Ajustes del saldo</h2></div>
          <TablaPaginada lista={ajustes} clave={colabId} nombre="ajustes" nombreUno="ajuste">
            {visibles => <table className="as-table ap-tabla">
              <thead><tr><th>Qué es</th><th>Motivo</th><th>Registrado por</th><th className="num">Días</th><th /></tr></thead>
              <tbody>{visibles.map(a => (
                <tr key={a.id}>
                  <td><strong>{a.tipo === 'inicial' ? 'Saldo inicial' : 'Ajuste'}</strong><div className="dc-muted" style={{ fontSize: 11.5 }}>{fmtFecha(a.desde)}</div></td>
                  <td>{a.nota || '—'}</td><td>{a.por || '—'}</td>
                  <td className={`num${a.anulado ? ' ap-cero' : ''}`}>{a.tipo === 'inicial' ? fmtDias(Number(a.dias), ver) : masMenos(Number(a.dias), ver)}</td>
                  <td style={{ width: 44 }}>{a.anulado ? <EstadoSolicitud estado="anulado" /> : <MenuAcciones items={[{ label: 'Anular', Icono: Ban, peligro: true, onClick: () => setAnular(a) }]} />}</td>
                </tr>
              ))}</tbody>
            </table>}
          </TablaPaginada>
        </section>}
      </div>
      {ajuste && <AjustarSaldo tipo={ajuste} p={p} onCerrar={() => setAjuste(null)} />}
      {anular && <ConfirmarAccionModal tono="peligro" icono={Ban} titulo={anular.tipo === 'inicial' ? '¿Anular el saldo inicial?' : '¿Anular el ajuste?'} descripcion={`El saldo de ${p.name} vuelve a lo de antes. Queda anulado en su kárdex.`} textoConfirmar="Sí, anular" onCancelar={() => setAnular(null)} onConfirmar={() => { ap.anularAjuste(anular.id); setAnular(null) }} />}
      {detalle && <DetalleSolicitud s={s.movimientos.find(m => m.id === detalle)} onCerrar={() => setDetalle(null)} onDecidir={accion => { setDecidir({ s: s.movimientos.find(m => m.id === detalle), accion }); setDetalle(null) }} />}
      {decidir && <Decidir {...decidir} onCerrar={() => setDecidir(null)} />}
    </div>
  )
}

/* Sumar o quitar días con un motivo, o cargar el saldo con que empezó en Souly (reemplaza todo lo
   ganado y usado antes de esa fecha). */
function AjustarSaldo({ tipo, p, onCerrar }) {
  const ap = useAsistenciaPro()
  const inicial = tipo === 'inicial'
  const [dias, setDias] = useState('')
  const [nota, setNota] = useState('')
  const [fecha, setFecha] = useState(hoyPro())
  const [confirmar, setConfirmar] = useState(false)
  const n = dias.trim() === '' ? NaN : Number(dias.trim().replace(',', '.'))
  const listo = Number.isFinite(n) && (inicial ? n >= 0 && !!fecha : n !== 0 && nota.trim().length > 5)
  const cuanto = `${!inicial && n > 0 ? '+' : ''}${String(n).replace('.', ',')} ${Math.abs(n) === 1 ? 'día' : 'días'}`
  return (
    <Modal titulo={inicial ? 'Cargar saldo inicial' : 'Ajustar saldo'} Icono={PencilLine} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>Guardar</button></>}>
      <PersonaCelda persona={p} sub={p.cargo} />
      <div className="ap-form" style={{ marginTop: 14 }}>
        {inicial && <Campo label="A esta fecha"><SelectorFecha valor={fecha} max={hoyPro()} onCambio={setFecha} obligatorio /></Campo>}
        <Campo label={inicial ? 'Días que tenía' : 'Días'} ayuda={inicial ? undefined : 'Con signo menos si se quitan.'}><input className="pl-input" inputMode="decimal" value={dias} onChange={e => setDias(e.target.value)} placeholder={inicial ? 'Ej. 18,5' : 'Ej. 2 o -1,5'} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label={inicial ? 'Motivo (opcional)' : 'Motivo'}><textarea className="pl-input ap-textarea" value={nota} onChange={e => setNota(e.target.value)} placeholder={inicial ? 'Ej. Saldo del sistema anterior' : 'Ej. Baja médica durante su vacación'} /></Campo>
      </div>
      {confirmar && <ConfirmarAccionModal tono="normal" icono={PencilLine} zIndex={1100} titulo={inicial ? '¿Cargar el saldo inicial?' : '¿Ajustar el saldo?'}
        descripcion={inicial ? `${p.name} tenía ${cuanto} al ${fmtFecha(fecha)}. Reemplaza lo ganado y usado antes de esa fecha, también en Remuneración.` : `${cuanto} en el saldo de ${p.name}. Cambia también en Remuneración.`}
        textoConfirmar="Sí, guardar" onCancelar={() => setConfirmar(false)}
        onConfirmar={() => { ap.ajustarVacaciones(p.id, tipo, { fecha: inicial ? fecha : hoyPro(), dias: n, nota: nota.trim() }); onCerrar() }} />}
    </Modal>
  )
}

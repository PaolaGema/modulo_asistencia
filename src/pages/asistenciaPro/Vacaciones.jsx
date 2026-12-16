import { useMemo, useState } from 'react'
import { Plus, Palmtree, AlertTriangle, BookOpen } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { diasHabiles, diasPorAntiguedad } from '../../data/asistenciaPro/solicitudes'
import { fechasEntre, sumarDias } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro } from '../../data/asistenciaPro/util'
import { Cabecera, Pestanas, Modal, Campo, PersonaCelda, Buscador, Filtro, Vacio, ConfirmarAccionModal, Paginacion } from './comunes'
import { ListaSolicitudes, ModoEnvio, EstadoSolicitud } from './solicitudesComunes'
import { fmtRango, quienAprueba } from '../../data/asistenciaPro/textos'

/* ── ASISTENCIA PRO › VACACIONES ───────────────────────────────────────────────────────────────
   Dos momentos, como en SALAR: la PROGRAMACIÓN (el plan del año, que vence si no se confirma) y la
   SOLICITUD (la vacación que se toma, que se aprueba y descuenta del saldo). El saldo es por
   gestión: cada año cumplido da 15, 20 o 30 días según la antigüedad, y se gasta primero lo más
   viejo. Se cuentan días hábiles: sin domingos ni feriados. */

const ra = n => String(n).replace('.', ',')

export default function Vacaciones() {
  const [vista, setVista] = useState('solicitudes')
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Vacaciones" sub="Lo que cada colaborador tiene, programa y toma." />
        <Pestanas valor={vista} onCambio={setVista} items={[['solicitudes', 'Solicitudes'], ['saldos', 'Saldos']]} />
        {vista === 'solicitudes'
          ? <ListaSolicitudes tipo="vacacion" columna="Días" acciones={<button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Registrar vacación</button>} />
          : <Saldos />}
      </div>
      {nuevo && <RegistrarVacacion onCerrar={() => setNuevo(false)} />}
    </div>
  )
}

function RegistrarVacacion({ onCerrar }) {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [colabId, setColabId] = useState('')
  const [etapa, setEtapa] = useState('pedir')
  const [desde, setDesde] = useState(sumarDias(hoy, 7))
  const [hasta, setHasta] = useState(sumarDias(hoy, 11))
  const [medioDia, setMedioDia] = useState(false)
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState('enviar')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const fin = medioDia ? desde : hasta
  const trabajaSabado = p ? !!ap.programacionDe(p.id, desde).horario?.dias?.[6]?.length : true
  const dias = p ? diasHabiles(desde, fin, { feriadoDe: d => ap.feriadoDe(d, p.regionalId), trabajaSabado, medioDia }) : 0
  const saldo = p ? ap.saldoVacaciones(p.id) : null
  const queda = saldo ? saldo.saldo - saldo.pendientes - dias : 0
  const vence = sumarDias(hoy, ap.parametros.solicitudes.vencimientoProgramacion)

  const errores = useMemo(() => {
    if (!p) return []
    const e = []
    if (hasta < desde && !medioDia) e.push('La fecha final es anterior a la inicial.')
    if (!dias) e.push('En esas fechas no hay días hábiles.')
    if (etapa === 'pedir' && queda < 0) e.push(`No le alcanza el saldo: tiene ${ra(saldo.saldo - saldo.pendientes)} días libres y pide ${ra(dias)}.`)
    const cruce = ap.seCruza(p.id, desde, fin)
    if (cruce) e.push(`Se cruza con ${cruce.tipo === 'vacacion' ? 'otra vacación' : 'un permiso'} del ${fmtFecha(cruce.desde)} (${cruce.estado}).`)
    if (fechasEntre(desde, fin).some(d => ap.fechaCerrada(d, p.regionalId))) e.push('Alguna fecha cae en un período cerrado.')
    return e
  }, [ap, p, desde, hasta, fin, medioDia, dias, etapa, queda, saldo])
  const listo = p && !errores.length

  return (
    <Modal titulo="Registrar vacación" Icono={Palmtree} onCerrar={onCerrar} ancho={600}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{etapa === 'programar' ? 'Programar' : modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'}</button></>}>
      <Pestanas valor={etapa} onCambio={setEtapa} aria="Qué se registra" items={[['pedir', 'Pedir vacación'], ['programar', 'Programar (plan)']]} />
      <p className="dc-muted" style={{ fontSize: 12, margin: '8px 0 12px' }}>{etapa === 'programar' ? `El plan no descuenta saldo. Hay que confirmarlo antes del ${fmtFecha(vence)}; si no, vence.` : 'Se aprueba y descuenta del saldo.'}</p>
      <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={setColabId} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ingresó el ${fmtFecha(x.ingreso)}` }))} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Desde"><input type="date" className="pl-input" value={desde} onChange={e => { setDesde(e.target.value); if (hasta < e.target.value) setHasta(e.target.value) }} /></Campo>
        {!medioDia && <Campo label="Hasta"><input type="date" className="pl-input" value={hasta} min={desde} onChange={e => setHasta(e.target.value)} /></Campo>}
      </div>
      {ap.parametros.solicitudes.permitirMedioDia && <label className="ap-check" style={{ marginTop: 10 }}><input type="checkbox" checked={medioDia} onChange={e => setMedioDia(e.target.checked)} /> Medio día</label>}
      {saldo && (
        <div className="ap-saldo" style={{ marginTop: 12 }}>
          <span>Saldo<strong>{ra(saldo.saldo)} días</strong></span>
          {saldo.pendientes > 0 && <span>Ya pedidos<strong>{ra(saldo.pendientes)} días</strong></span>}
          <span>Esta vacación<strong>{ra(dias)} {dias === 1 ? 'día' : 'días'}</strong></span>
          <span className={queda < 0 ? 'mal' : ''}>Queda<strong>{ra(queda)} días</strong></span>
          <span>Retorna el<strong>{fmtFecha(sumarDias(fin, 1))}</strong></span>
        </div>
      )}
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Comentarios (opcional)"><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      {etapa === 'pedir' && <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Palmtree} zIndex={1100}
          titulo={etapa === 'programar' ? '¿Programar la vacación?' : modo === 'auto' ? '¿Registrar y aprobar la vacación?' : '¿Enviar la vacación a aprobación?'}
          descripcion={`${p.name}, del ${fmtFecha(desde)} al ${fmtFecha(fin)}: ${ra(dias)} ${dias === 1 ? 'día hábil' : 'días hábiles'}. ${etapa === 'programar' ? `Queda en el plan hasta el ${fmtFecha(vence)}.` : modo === 'auto' ? 'Se descuenta del saldo ahora.' : `Lo aprueba ${quienAprueba(ap)}.`}`}
          textoConfirmar={etapa === 'programar' ? 'Sí, programar' : modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.crearSolicitud({ tipo: 'vacacion', colabId: p.id, desde, hasta: fin, medioDia, dias, obs: obs.trim(), ...(etapa === 'programar' ? { estado: 'programada', vence } : {}) }, etapa === 'pedir' && modo === 'auto'); onCerrar() }} />
      )}
    </Modal>
  )
}

function Saldos() {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [pagina, setPagina] = useState(1)
  const [kardex, setKardex] = useState(null)
  const filas = useMemo(() => ap.personas.filter(p => (!regional || p.regionalId === regional) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase())).map(p => ({ p, s: ap.saldoVacaciones(p.id) })), [ap, regional, busca])
  const anios = iso => (iso ? Math.floor((new Date(hoyPro()) - new Date(iso)) / (365.25 * 86400000)) : 0)
  return (
    <>
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={v => { setBusca(v); setPagina(1) }} />
        <Filtro valor={regional} onCambio={v => { setRegional(v); setPagina(1) }} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
      </div>
      <div className="as-table-wrap">
        <table className="as-table ap-tabla">
          <thead><tr><th>Colaborador</th><th>Ingreso</th><th className="num">Antigüedad</th><th className="num">Días por año</th><th className="num">Ganados</th><th className="num">Tomados</th><th className="num">Pedidos</th><th className="num">Saldo</th></tr></thead>
          <tbody>{filas.slice((pagina - 1) * 20, pagina * 20).map(({ p, s }) => (
            <tr key={p.id} className="ap-clic" onClick={() => setKardex(p)}>
              <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.regionalNombre}`} size={28} /></td>
              <td>{fmtFecha(p.ingreso)}</td>
              <td className="num">{anios(p.ingreso)} {anios(p.ingreso) === 1 ? 'año' : 'años'}</td>
              <td className="num">{diasPorAntiguedad(Math.max(1, anios(p.ingreso) + 1))}</td>
              <td className="num">{ra(s.ganados)}</td>
              <td className={`num${s.tomados ? '' : ' ap-cero'}`}>{ra(s.tomados)}</td>
              <td className={`num${s.pendientes ? '' : ' ap-cero'}`}>{ra(s.pendientes)}</td>
              <td className={`num${s.saldo < 0 ? ' ap-mal' : ''}`}><strong>{ra(s.saldo)}</strong></td>
            </tr>
          ))}</tbody>
        </table>
        {!filas.length && <Vacio titulo="Nadie con ese filtro" />}
      </div>
      <Paginacion page={pagina} setPage={setPagina} total={filas.length} perPage={20} nombre="colaboradores" nombreUno="colaborador" />
      {kardex && <Kardex p={kardex} onCerrar={() => setKardex(null)} />}
    </>
  )
}

function Kardex({ p, onCerrar }) {
  const ap = useAsistenciaPro()
  const s = ap.saldoVacaciones(p.id)
  return (
    <Modal titulo="Kárdex de vacaciones" Icono={BookOpen} onCerrar={onCerrar} ancho={640}>
      <PersonaCelda persona={p} sub={`Ingresó el ${fmtFecha(p.ingreso)} · saldo ${ra(s.saldo)} días`} />
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Por gestión</p>
      <table className="as-table ap-tabla">
        <thead><tr><th>Gestión</th><th>Del</th><th>Al</th><th className="num">Ganados</th><th className="num">Tomados</th><th className="num">Saldo</th></tr></thead>
        <tbody>{s.gestiones.map(g => (
          <tr key={g.n}><td>Año {g.n}{!g.completa && <span className="dc-muted"> (en curso)</span>}</td><td>{fmtFecha(g.desde)}</td><td>{fmtFecha(g.hasta)}</td><td className="num">{ra(g.dias)}</td><td className="num">{ra(g.tomados)}</td><td className="num"><strong>{ra(g.dias - g.tomados)}</strong></td></tr>
        ))}</tbody>
      </table>
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Movimientos</p>
      {s.movimientos.length ? (
        <table className="as-table ap-tabla">
          <thead><tr><th>Fechas</th><th className="num">Días</th><th>Estado</th></tr></thead>
          <tbody>{[...s.movimientos].sort((a, b) => b.desde.localeCompare(a.desde)).map(m => <tr key={m.id}><td>{fmtRango(m)}</td><td className="num">{ra(m.dias)}</td><td><EstadoSolicitud estado={m.estado} /></td></tr>)}</tbody>
        </table>
      ) : <p className="dc-muted" style={{ fontSize: 12.5 }}>Sin vacaciones registradas.</p>}
    </Modal>
  )
}

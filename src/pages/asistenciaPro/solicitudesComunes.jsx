import { useMemo, useState } from 'react'
import { Handshake, Check, X, Ban, Eye, FileText, Paperclip, CalendarCheck } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { TIPOS, ESTADOS_SOLICITUD } from '../../data/asistenciaPro/solicitudes'
import { fmtHHMM } from '../../data/asistenciaPro/motor'
import { fmtFecha, fmtCuando } from '../../data/asistenciaPro/util'
import { fmtRango, detalleDe, diasEsperando, bloqueada } from '../../data/asistenciaPro/textos'
import { textoAsume, resumenAsume } from '../../data/asistenciaPro/clientes'
import { CambiarAsume } from './QuienAsume'
import { useAvisoHE } from '../../hooks/useAvisoHE'
import { Buscador, Filtro, Modal, Campo, PersonaCelda, MenuAcciones, Etiqueta, Vacio, ConfirmarAccionModal, TablaPaginada, Pestanas } from './comunes'

/* ── LAS SOLICITUDES DE ASISTENCIA PRO: LAS PIEZAS COMUNES ─────────────────────────────────────
   Un solo modelo para los cinco tipos, así que una sola tabla, un solo detalle y una sola forma de
   decidir. Cada pantalla le dice qué tipo mostrar y qué columna propia agregar. */

export const EstadoSolicitud = ({ estado }) => { const e = ESTADOS_SOLICITUD[estado] || ESTADOS_SOLICITUD.pendiente; return <Etiqueta tono={e.tono}>{e.label}</Etiqueta> }
export const TipoSolicitud = ({ tipo }) => <Etiqueta tono={TIPOS[tipo]?.tono}>{TIPOS[tipo]?.label}</Etiqueta>




/* La lista de solicitudes de un tipo (o de todos, en la bandeja), con sus filtros y su menú. */
export function ListaSolicitudes({ tipo, soloPendientes = false, columna, acciones }) {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [estado, setEstado] = useState(soloPendientes ? '' : '')
  const [tipoF, setTipoF] = useState('')
  const [ver, setVer] = useState(null)
  const [decidir, setDecidir] = useState(null)
  const [asumir, setAsumir] = useState(null)

  const lista = useMemo(() => ap.solicitudes
    .filter(s => (!tipo || s.tipo === tipo) && (!tipoF || s.tipo === tipoF) && (soloPendientes ? s.estado === 'pendiente' : !estado || s.estado === estado))
    .map(s => ({ s, p: ap.personaPorId.get(s.colabId) }))
    .filter(({ p }) => p && (!regional || p.regionalId === regional) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => (soloPendientes ? a.s.creada.localeCompare(b.s.creada) : b.s.desde.localeCompare(a.s.desde))), [ap, tipo, tipoF, soloPendientes, estado, regional, busca])

  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        {!tipo && <Filtro valor={tipoF} onCambio={setTipoF} ph="Tipo" ancho={200} opciones={[{ valor: '', etiqueta: 'Todos los tipos' }, ...Object.entries(TIPOS).map(([k, t]) => ({ valor: k, etiqueta: t.plural }))]} />}
        {!soloPendientes && <Filtro valor={estado} onCambio={setEstado} ph="Estado" ancho={160} opciones={[{ valor: '', etiqueta: 'Todos' }, ...Object.entries(ESTADOS_SOLICITUD).filter(([k]) => k !== 'vencida' && (tipo === 'vacacion' || k !== 'programada')).map(([k, e]) => ({ valor: k, etiqueta: e.label }))]} />}
        {acciones && <div className="ap-barra-der">{acciones}</div>}
      </div>
      <TablaPaginada lista={lista} clave={[tipo, busca, regional, tipoF, estado].join('|')} nombre="solicitudes" nombreUno="solicitud"
        vacio={<Vacio Icono={FileText} titulo={soloPendientes ? 'Nada por aprobar' : 'No hay solicitudes con ese filtro'} texto={soloPendientes ? 'Todo lo que llegó ya tiene respuesta.' : 'Prueba con otro estado u otra regional.'} />}>
          {visibles => <table className="as-table ap-tabla">
            <thead>
              <tr>
                <th>Colaborador</th>
                {!tipo && <th>Tipo</th>}
                <th>Fechas</th>
                <th>{columna || 'Detalle'}</th>
                <th>{soloPendientes ? 'Esperando' : 'Pedida el'}</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visibles.map(({ s, p }) => {
                const espera = diasEsperando(s)
                const recordar = s.estado === 'pendiente' && espera >= ap.parametros.solicitudes.recordatorioDias
                return (
                  <tr key={s.id} className="ap-clic" onClick={() => setVer(s)}>
                    <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.regionalNombre}`} size={28} /></td>
                    {!tipo && <td><TipoSolicitud tipo={s.tipo} /></td>}
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtRango(s)}</td>
                    <td style={{ fontSize: 12.5 }}>{detalleDe(s, ap)}{s.adjunto && <Paperclip size={12} className="dc-muted" style={{ marginLeft: 6, verticalAlign: -1 }} aria-label="Con adjunto" />}{s.asume && <div className="dc-muted" style={{ fontSize: 11, marginTop: 3 }}>Asume {resumenAsume(s.asume, ap.parametros.clientes.lista)}</div>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{soloPendientes ? <>{espera === 0 ? 'Hoy' : `${espera} ${espera === 1 ? 'día' : 'días'}`}{recordar && <> <Etiqueta tono="rojo" titulo="Ya pasó el plazo de recordatorio">Recordatorio</Etiqueta></>}</> : fmtFecha(s.creada)}</td>
                    <td><EstadoSolicitud estado={s.estado} />{s.estado === 'pendiente' && s.aprobJefe && <div className="dc-muted" style={{ fontSize: 11, marginTop: 3 }}>Aprobó su jefe · falta RR.HH.</div>}{s.despues && <div className="dc-muted" style={{ fontSize: 11, marginTop: 3 }}>Pedidas después de trabajarlas</div>}{s.origen === 'revision' && <div className="dc-muted" style={{ fontSize: 11, marginTop: 3 }}>Desde la revisión</div>}{s.estado === 'programada' && s.vence && <div className="dc-muted" style={{ fontSize: 11, marginTop: 3 }}>Vence el {fmtFecha(s.vence)}</div>}</td>
                    <td onClick={e => e.stopPropagation()} style={{ width: 44 }}>
                      <MenuAcciones items={[
                        { label: 'Ver detalle', Icono: Eye, onClick: () => setVer(s) },
                        s.estado === 'pendiente' && { label: 'Aprobar', Icono: Check, onClick: () => setDecidir({ s, accion: 'aprobar' }) },
                        s.estado === 'pendiente' && { label: 'Rechazar', Icono: X, peligro: true, onClick: () => setDecidir({ s, accion: 'rechazar' }) },
                        puedeAsumir(s, ap) && { label: 'Quién asume las horas', Icono: Handshake, onClick: () => setAsumir(s) },
                        s.estado === 'programada' && { label: 'Confirmar y pedir', Icono: CalendarCheck, onClick: () => setDecidir({ s, accion: 'confirmar' }) },
                        ['pendiente', 'aprobado', 'programada', 'propuesta'].includes(s.estado) && { label: s.estado === 'propuesta' ? 'Retirar la propuesta' : 'Anular', Icono: Ban, peligro: true, onClick: () => setDecidir({ s, accion: 'anular' }), disabled: bloqueada(s, ap), titulo: bloqueada(s, ap) ? 'Cae en un período cerrado' : undefined },
                      ]} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>}
      </TablaPaginada>
      </section>
      {ver && <DetalleSolicitud s={ap.solicitudes.find(x => x.id === ver.id) || ver} onCerrar={() => setVer(null)} onDecidir={accion => { setDecidir({ s: ver, accion }); setVer(null) }} />}
      {asumir && <CambiarAsume s={asumir} onCerrar={() => setAsumir(null)} />}
      {decidir && <Decidir {...decidir} onCerrar={() => setDecidir(null)} />}
    </>
  )
}


/* Se reparte con clientes mientras el período siga abierto. */
const puedeAsumir = (s, ap) => s.tipo === 'he' && ap.parametros.clientes.activo && ['pendiente', 'aprobado', 'propuesta'].includes(s.estado) && !bloqueada(s, ap)

export function DetalleSolicitud({ s, onCerrar, onDecidir }) {
  const ap = useAsistenciaPro()
  const p = ap.personaPorId.get(s.colabId)
  const filas = [
    ['Tipo', TIPOS[s.tipo]?.label],
    ['Fechas', fmtRango(s)],
    ['Detalle', detalleDe(s, ap)],
    s.tipo === 'permiso' && ['Con goce de haber', ap.motivoPorId.get(s.motivoId)?.goce === false ? 'No: se descuenta como falta con licencia' : 'Sí'],
    s.tipo === 'he' && s.sugeridos > 0 && ['Sugeridas por marcaciones', `${fmtHHMM(s.sugeridos)} h`],
    s.tipo === 'he' && (s.asume || ap.parametros.clientes.activo) && ['Quién asume las horas', textoAsume(s.asume, s.minutos, ap.parametros.clientes.lista)],
    s.tipo === 'vacacion' && s.retorno && ['Vuelve a trabajar', fmtFecha(s.retorno)],
    s.tipo === 'vacacion' && s.papeleta && ['N.° de papeleta', s.papeleta],
    s.adjunto && ['Adjunto', s.adjunto],
    s.obs && ['Observaciones', s.obs],
    ['Pedida por', s.solicitante],
  ].filter(Boolean)
  return (
    <Modal titulo={`${TIPOS[s.tipo]?.label} · ${ESTADOS_SOLICITUD[s.estado]?.label}`} Icono={FileText} onCerrar={onCerrar} ancho={560}
      pie={<>
        {['pendiente', 'aprobado', 'programada'].includes(s.estado) && !bloqueada(s, ap) && <button type="button" className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={() => onDecidir('anular')}>Anular</button>}
        {s.estado === 'programada' && <button type="button" className="pl-btn-save" onClick={() => onDecidir('confirmar')}>Confirmar y pedir</button>}
        {s.estado === 'pendiente' && <button type="button" className="pl-btn-cancel" onClick={() => onDecidir('rechazar')}>Rechazar</button>}
        {s.estado === 'pendiente' && <button type="button" className="pl-btn-save" onClick={() => onDecidir('aprobar')}>Aprobar</button>}
        {!['pendiente', 'programada'].includes(s.estado) && <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>}
      </>}>
      {p && <PersonaCelda persona={p} sub={`${p.cargo} · ${p.sucursalNombre}`} />}
      <dl className="ap-ficha">{filas.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>Historial</p>
      <ul className="ap-traza">
        {[...(s.historial || [])].reverse().map((h, i) => <li key={i}><strong>{h.texto}</strong> · {h.por} · {fmtCuando(h.cuando)}{h.motivo && <><br />{h.motivo}</>}</li>)}
      </ul>
    </Modal>
  )
}

const TEXTOS = {
  aprobar: { tit: '¿Aprobar la solicitud?', boton: 'Sí, aprobar', Icono: Check, motivo: false, ph: 'Opcional' },
  rechazar: { tit: '¿Rechazar la solicitud?', boton: 'Sí, rechazar', Icono: X, motivo: true, ph: 'Dile al colaborador por qué' },
  anular: { tit: '¿Anular la solicitud?', boton: 'Sí, anular', Icono: Ban, motivo: true, ph: 'Por qué se anula' },
  confirmar: { tit: '¿Confirmar la vacación programada?', boton: 'Sí, confirmar', Icono: CalendarCheck, motivo: false },
}
function efecto(accion, s, ap) {
  const p = ap.personaPorId.get(s.colabId)
  const quien = p?.name || 'El colaborador'
  const libre = s.tipo === 'vacacion' && accion === 'aprobar' ? ap.saldoVacaciones(s.colabId).enteros - s.dias : 0
  if (accion === 'confirmar') return `${quien} pide las vacaciones del ${fmtRango(s)}. Pasa a pendiente de aprobación.`
  if (accion === 'rechazar') return `${quien} verá el rechazo con tu motivo. No justifica nada en la asistencia.`
  if (accion === 'anular') return s.estado === 'aprobado' ? `Deja de justificar el ${fmtRango(s)}: al volver a procesar, esos días se calculan sin ella.` : 'Queda anulada con tu motivo.'
  return {
    permiso: `Justifica el ${fmtRango(s)} de ${quien}: no cuenta falta, atraso ni abandono en lo que cubre.`,
    vacacion: `Descuenta ${String(s.dias).replace('.', ',')} días del saldo de ${quien} y justifica esas fechas.${libre < 0 ? ` Ojo: no le alcanza, su saldo queda en ${String(Math.round(libre * 100) / 100).replace('.', ',')} días.` : ''}`,
    he: `Las ${fmtHHMM(s.minutos)} h pasan a «HE aprobada» del ${fmtFecha(s.desde)}, hasta lo que respalden las marcaciones.`,
    compensacion: `Suma ${fmtHHMM(s.minutos)} h al saldo por compensar de ${quien}.`,
    cambio: `El ${fmtFecha(s.desde)} ${quien} trabaja con el horario nuevo y se calcula con él.`,
  }[s.tipo]
}

export function Decidir({ s, accion, onCerrar }) {
  const ap = useAsistenciaPro()
  const t = TEXTOS[accion]
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(!t.motivo)
  const avisoHE = useAvisoHE()
  const muchas = accion === 'aprobar' && s.tipo === 'he' ? avisoHE(s.colabId, s.desde, s.minutos, s.id) : ''
  const hacer = () => {
    if (accion === 'aprobar') ap.aprobar(s.id, motivo.trim())
    if (accion === 'rechazar') ap.rechazar(s.id, motivo.trim())
    if (accion === 'anular') ap.anularSolicitud(s.id, motivo.trim())
    if (accion === 'confirmar') ap.confirmarProgramada(s.id)
    onCerrar()
  }
  if (confirmar) {
    return <ConfirmarAccionModal tono={accion === 'aprobar' || accion === 'confirmar' ? 'normal' : 'peligro'} icono={t.Icono} titulo={t.tit} descripcion={efecto(accion, s, ap) + muchas} textoConfirmar={t.boton} onCancelar={onCerrar} onConfirmar={hacer} />
  }
  return (
    <Modal titulo={accion === 'rechazar' ? 'Rechazar solicitud' : 'Anular solicitud'} Icono={t.Icono} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-delete" disabled={!motivo.trim()} onClick={() => setConfirmar(true)}>{accion === 'rechazar' ? 'Rechazar' : 'Anular'}</button></>}>
      <p style={{ margin: '0 0 12px', fontSize: 13 }}>{TIPOS[s.tipo]?.label} de {ap.personaPorId.get(s.colabId)?.name} · {fmtRango(s)}</p>
      <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder={t.ph} /></Campo>
    </Modal>
  )
}

/* El final de todo formulario de solicitud: enviarla a aprobación o, si quien registra puede,
   aprobarla de una vez (como en SALAR). */
export function ModoEnvio({ valor, onCambio }) {
  return <Pestanas valor={valor} onCambio={onCambio} aria="Cómo se registra" items={[['enviar', 'Enviar a aprobación'], ['auto', 'Aprobar directamente']]} />
}


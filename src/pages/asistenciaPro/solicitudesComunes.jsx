import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Handshake, Check, X, Ban, Eye, FileText, Paperclip, CalendarCheck, Printer, Download, Info } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import './procesamiento.css'
import { armarSolicitudPdf, numeroSolicitud } from '../../data/asistenciaPro/solicitudPdf'
import { leerLogo, descargarUrl, imprimirUrl } from './pdfs'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { TIPOS, ESTADOS_SOLICITUD } from '../../data/asistenciaPro/solicitudes'
import { fmtHHMM } from '../../data/asistenciaPro/motor'
import { fmtFecha, fmtCuando, coincide, hoyPro } from '../../data/asistenciaPro/util'
import { fmtRango, detalleDe, diasEsperando, bloqueada, avisoLimite, cuandoDe, pideDe, fechaCorta } from '../../data/asistenciaPro/textos'
import { textoAsume, resumenAsume } from '../../data/asistenciaPro/clientes'
import { CambiarAsume } from './QuienAsume'
import { useAvisoHE } from '../../hooks/useAvisoHE'
import { Buscador, Filtro, Modal, Campo, PersonaCelda, MenuAcciones, Etiqueta, Vacio, ConfirmarAccionModal, TablaPaginada, Pestanas } from './comunes'

/* ── LAS SOLICITUDES DE ASISTENCIA PRO: LAS PIEZAS COMUNES ─────────────────────────────────────
   Un solo modelo para los cinco tipos, así que una sola tabla, un solo detalle y una sola forma de
   decidir. Cada pantalla le dice qué tipo mostrar y qué columna propia agregar. */

export const EstadoSolicitud = ({ estado }) => { const e = ESTADOS_SOLICITUD[estado] || ESTADOS_SOLICITUD.pendiente; return <Etiqueta tono={e.tono}>{e.label}</Etiqueta> }

/* La lista de solicitudes de un tipo (o de todos, en la bandeja), con sus filtros y su menú. */
export function ListaSolicitudes({ tipo, soloPendientes = false, columna, acciones, inicial = {} }) {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState(inicial.regional || '')
  const [periodoId, setPeriodoId] = useState(inicial.periodo || '')
  const periodo = ap.periodos.find(x => x.id === periodoId)
  const [estado, setEstado] = useState('')
  const [tipoF, setTipoF] = useState('')
  const [ver, setVer] = useState(null)
  const [decidir, setDecidir] = useState(null)
  const [asumir, setAsumir] = useState(null)

  const tarda = s => s.estado === 'pendiente' && diasEsperando(s) >= ap.parametros.solicitudes.recordatorioDias
  /* Lo que pasa los demás filtros: de aquí salen los números de los botones de «Por aprobar». */
  const base = useMemo(() => ap.solicitudes
    .filter(s => (!tipo || s.tipo === tipo) && (soloPendientes ? s.estado === 'pendiente' : !estado || s.estado === estado)
      && (!periodo || (s.desde <= periodo.fin && (s.hasta || s.desde) >= periodo.inicio)))
    .map(s => ({ s, p: ap.personaPorId.get(s.colabId) }))
    .filter(({ p }) => p && (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca))
    .sort((a, b) => (soloPendientes ? a.s.creada.localeCompare(b.s.creada) : b.s.desde.localeCompare(a.s.desde))), [ap, tipo, soloPendientes, estado, regional, busca, periodo])
  const lista = base.filter(({ s }) => !tipoF || (tipoF === 'tarda' ? tarda(s) : s.tipo === tipoF))
  const botones = !tipo && [['', 'Todas', base.length], ['tarda', `Más de ${ap.parametros.solicitudes.recordatorioDias} días esperando`, base.filter(x => tarda(x.s)).length], ...Object.entries(TIPOS).map(([k, t]) => [k, t.plural, base.filter(x => x.s.tipo === k).length])].filter(([k, , n]) => !k || n > 0 || k === tipoF)

  return (
    <>
      <section className="at-q-card ap-lista">
      {botones && <div className="pc-pastillas" role="group" aria-label="Mostrar">{botones.map(([k, t, n]) => <button key={k} type="button" aria-pressed={tipoF === k} onClick={() => setTipoF(k)}>{t}<b>{n}</b></button>)}</div>}
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={190} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        {soloPendientes && <Filtro valor={periodo ? periodoId : ''} onCambio={setPeriodoId} ph="Período" ancho={180} opciones={[{ valor: '', etiqueta: 'Todos los períodos' }, ...ap.periodos.map(x => ({ valor: x.id, etiqueta: x.nombre }))]} />}
        {!soloPendientes && <Filtro valor={estado} onCambio={setEstado} ph="Estado" ancho={160} opciones={[{ valor: '', etiqueta: 'Todos' }, ...Object.entries(ESTADOS_SOLICITUD).filter(([k]) => k !== 'vencida' && (tipo === 'vacacion' || k !== 'programada')).map(([k, e]) => ({ valor: k, etiqueta: e.label }))]} />}
        {acciones && <div className="ap-barra-der">{acciones}</div>}
      </div>
      <TablaPaginada lista={lista} clave={[tipo, busca, regional, tipoF, estado, periodoId].join('|')} nombre="solicitudes" nombreUno="solicitud"
        vacio={<Vacio Icono={FileText} titulo={soloPendientes ? 'Nada por aprobar' : 'No hay solicitudes con ese filtro'} texto={soloPendientes ? 'Todo lo que llegó ya tiene respuesta.' : 'Prueba con otro estado u otra regional.'} />}>
          {visibles => <table className="as-table ap-tabla ap-simple ap-pedidos">
            <thead>
              <tr>
                <th className="c-col">Colaborador</th>
                <th>{tipo ? columna || 'Detalle' : 'Qué pide'}</th>
                <th className="c-cuando">{tipo === 'he' || tipo === 'cambio' ? 'Día' : 'Cuándo'}</th>
                <th className="c-pedida">{soloPendientes ? 'Espera hace' : 'Pedida el'}</th>
                {!soloPendientes && <th className="c-estado">Estado</th>}
                <th className="ap-simple-acc" aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {visibles.map(({ s, p }) => {
                const espera = diasEsperando(s), c = cuandoDe(s), q = pideDe(s, ap)
                const clip = s.adjunto && <span className="ap-clip" title={`Adjunto: ${s.adjunto}`}><Paperclip size={12} aria-hidden="true" /> Adjunto</span>
                const notas = [s.estado === 'pendiente' && s.aprobJefe && 'Aprobó su jefe, falta RR.HH.', s.despues && 'Pedidas después de trabajarlas', s.origen === 'revision' && 'Desde la revisión', s.estado === 'programada' && s.vence && `Vence el ${fechaCorta(s.vence)}`].filter(Boolean)
                return (
                  <tr key={s.id} className="ap-clic" onClick={() => setVer(s)}>
                    <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.regionalNombre}`} size={32} /></td>
                    <td>{tipo ? q.t : TIPOS[s.tipo].label}
                      {tipo ? (q.d || clip) && <small><span className={q.tono === 'rojo' ? 'pc-rojo' : q.tono === 'verde' ? 'pc-verde' : ''}>{q.d}</span>{clip}</small> : <small><span>{q.t}{q.tono === 'rojo' && <span className="pc-rojo"> · sin goce</span>}</span>{clip}</small>}
                      {s.asume && <small>Asume {resumenAsume(s.asume, ap.parametros.clientes.lista)}</small>}
                      {soloPendientes && notas.map(n => <small key={n}>{n}</small>)}</td>
                    <td>{c.t}{c.d && <small>{c.d}</small>}</td>
                    <td>{soloPendientes ? <span className={tarda(s) ? 'pc-rojo' : ''} style={tarda(s) ? { fontWeight: 600 } : undefined} title={tarda(s) ? 'Ya pasó el plazo para responder' : undefined}>{espera === 0 ? 'Hoy' : `${espera} ${espera === 1 ? 'día' : 'días'}`}</span> : <span className="ap-simple-suave">{fechaCorta(s.creada)}</span>}</td>
                    {!soloPendientes && <td><EstadoSolicitud estado={s.estado} />{notas.map(n => <small key={n}>{n}</small>)}</td>}
                    <td className="ap-simple-acc" onClick={e => e.stopPropagation()}>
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

const PaginasPdf = lazy(() => import('../../components/documentacion/PaginasPdf'))
const TITULOS = { vacacion: ['Solicitud de vacaciones', 'Vacación solicitada'], he: ['Solicitud de horas extra', 'Horas extra solicitadas'], compensacion: ['Solicitud de trabajo por compensar', 'Trabajo solicitado'], cambio: ['Solicitud de cambio de horario', 'Cambio solicitado'] }

/* Lo que pide, fila por fila: lo mismo en la hoja y en cualquier otra vista. El tercer dato resalta la fila. */
function filasPedido(s, ap) {
  const m = ap.motivoPorId.get(s.motivoId), unDia = !s.hasta || s.hasta === s.desde
  const fechas = unDia ? [['Fecha', fmtFecha(s.desde)]] : [['Desde', fmtFecha(s.desde)], ['Hasta', fmtFecha(s.hasta)]]
  const dias = s.dias ? `${String(s.dias).replace('.', ',')} ${s.dias <= 1 ? 'día' : 'días'}` : ''
  return [
    ...(s.tipo === 'permiso' ? [['Motivo', s.remoto ? 'Trabajo remoto' : m?.nombre || 'Permiso'], ...fechas, s.remoto && ['Marcación', 'Con rostro, sin pedir estar en su lugar', true], s.porHora ? ['Horario', `De ${s.horaIni} a ${s.horaFin}`, true] : dias && ['Duración', dias, true], !s.remoto && ['Con goce de haber', m?.goce === false ? 'No: se descuenta como falta con licencia' : 'Sí']]
      : s.tipo === 'vacacion' ? [...fechas, dias && ['Duración', dias, true], s.retorno && ['Vuelve a trabajar', fmtFecha(s.retorno)]]
        : [...fechas, [{ he: 'Horas', compensacion: 'Horario y horas', cambio: 'Horario nuevo' }[s.tipo] || 'Detalle', detalleDe(s, ap), true]]),
    s.tipo === 'he' && s.sugeridos > 0 && ['Sugeridas por marcaciones', `${fmtHHMM(s.sugeridos)} h`],
    s.tipo === 'he' && s.clasif && ['Clasificación', s.clasif],
    s.tipo === 'he' && (s.asume || ap.parametros.clientes.activo) && ['Quién asume las horas', textoAsume(s.asume, s.minutos, ap.parametros.clientes.lista)],
    s.adjunto && ['Respaldo', s.adjunto],
    ['Pedida por', `${s.solicitante || ap.personaPorId.get(s.colabId)?.name}, el ${fmtFecha(String(s.creada || s.desde).slice(0, 10))}`],
  ].filter(Boolean)
}

/* LA SOLICITUD EN PDF. Se vuelve a armar si cambia (al aprobarla, sale con su sello y quién respondió). */
function useSolicitudPdf(s) {
  const ap = useAsistenciaPro()
  const { empresa } = useOnboardingData()
  const [url, setUrl] = useState(null)
  const [error, setError] = useState(false)
  const p = ap.personaPorId.get(s.colabId), g = ap.parametros.solicitudes, numero = numeroSolicitud(s, ap.solicitudes)
  const estado = ESTADOS_SOLICITUD[s.estado] || ESTADOS_SOLICITUD.pendiente
  const respondio = [...(s.historial || [])].reverse().find(h => /^(Aprob|Rechaz|Anul)/.test(h.texto))
  const [titulo, pedidoTitulo] = TITULOS[s.tipo] || [g.papeletaTitulo || 'Solicitud de permiso', 'Permiso solicitado']
  const datos = {
    titulo, pedidoTitulo, numero, estado: { label: estado.label, tono: estado.tono },
    trabajador: [['Nombre completo', p?.name], ['Carnet de identidad', p?.documento], ['Código', p?.codigo], ['Fecha de ingreso', p?.ingreso ? fmtFecha(p.ingreso) : ''], ['Cargo', p?.cargo], ['Unidad', p?.unidad || p?.depto], ['Regional', p?.regionalNombre], ['Sucursal', p?.sucursalNombre]],
    pedido: filasPedido(s, ap), obs: s.obs,
    respuesta: respondio?.motivo ? `${respondio.por} la ${respondio.texto.toLowerCase()}: ${respondio.motivo}` : '',
    firmas: [{ nombre: p?.name, rol: 'Solicitante' }, { nombre: g.papeletaFirma || 'Líder inmediato', rol: 'Visto bueno' }, { nombre: 'Recursos Humanos', rol: 'Firma y sello', nota: respondio ? `${respondio.texto} · ${respondio.por} · ${fmtFecha(String(respondio.cuando).slice(0, 10))}` : '' }],
    empresa: empresa?.razonSocial || empresa?.nombre || '', nit: empresa?.nit, emitido: fmtFecha(hoyPro()),
  }
  const clave = JSON.stringify(datos)
  useEffect(() => {
    let vivo = true, hecha = null
    leerLogo().then(logo => armarSolicitudPdf({ ...JSON.parse(clave), logo })).then(doc => {
      if (!vivo) return
      hecha = URL.createObjectURL(doc.output('blob')); setUrl(hecha); setError(false)
    }).catch(() => vivo && setError(true))
    return () => { vivo = false; if (hecha) URL.revokeObjectURL(hecha) }
  }, [clave])
  return { url, error, titulo, numero, archivo: `${titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}-${numero}.pdf` }
}

/* VER UNA SOLICITUD, como en Asistencia: a la izquierda, el documento formal tal como se imprime; a la derecha, lo que hace falta para
   decidir. */
export function DetalleSolicitud({ s, onCerrar, onDecidir }) {
  const ap = useAsistenciaPro()
  const p = ap.personaPorId.get(s.colabId)
  const { url, error, titulo, numero, archivo } = useSolicitudPdf(s)
  const marco = useRef(null)
  useEffect(() => () => marco.current?.remove(), [])
  const espera = s.estado === 'pendiente' ? diasEsperando(s) : 0
  return (
    <Modal titulo={`${titulo} N.° ${numero}`} Icono={FileText} onCerrar={onCerrar} ancho={1060}
      pie={<>
        {['pendiente', 'aprobado', 'programada'].includes(s.estado) && !bloqueada(s, ap) && <button type="button" className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={() => onDecidir('anular')}>Anular</button>}
        {s.estado === 'programada' && <button type="button" className="pl-btn-save" onClick={() => onDecidir('confirmar')}>Confirmar y pedir</button>}
        {s.estado === 'pendiente' && <button type="button" className="pl-btn-cancel" onClick={() => onDecidir('rechazar')}>Rechazar</button>}
        {s.estado === 'pendiente' && <button type="button" className="pl-btn-save" onClick={() => onDecidir('aprobar')}>Aprobar</button>}
        {!['pendiente', 'programada'].includes(s.estado) && <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>}
      </>}>
      <div className="ap-sol">
        <div className="ap-previa">
          {error ? <p className="dc-pdf-nota">No se pudo armar el documento. Cierra y vuelve a abrir la solicitud.</p>
            : <Suspense fallback={<p className="dc-pdf-nota">Abriendo el documento…</p>}>{url ? <PaginasPdf key={url} url={url} /> : <p className="dc-pdf-nota">Abriendo el documento…</p>}</Suspense>}
        </div>
        <div className="ap-sol-lado">
          {p && <PersonaCelda persona={p} sub={`${p.cargo} · ${p.sucursalNombre}`} size={44} />}
          <p className="ap-sol-estado"><EstadoSolicitud estado={s.estado} />{espera > 0 && <span>Espera respuesta hace {espera} {espera === 1 ? 'día' : 'días'}</span>}</p>
          <div className="ap-sol-que"><strong>{detalleDe(s, ap)}</strong><span>{fmtRango(s)}</span></div>
          {s.estado === 'pendiente' && <div className="ap-sol-efecto"><Info size={16} aria-hidden="true" /><p><b>Si la apruebas:</b> {(t => t && t[0].toLowerCase() + t.slice(1))(efecto('aprobar', s, ap))}{avisoLimite(ap, s.desde)}</p></div>}
          <div className="ap-sol-acc">
            <button type="button" className="dc-btn" disabled={!url} onClick={() => imprimirUrl(url, marco)}><Printer size={14} /> Imprimir</button>
            <button type="button" className="dc-btn" disabled={!url} onClick={() => descargarUrl(url, archivo)}><Download size={14} /> Descargar PDF</button>
          </div>
          <p className="ap-modal-sec">Historial</p>
          <ul className="ap-traza">
            {[...(s.historial || [])].reverse().map((h, i) => <li key={i}><strong>{h.texto}</strong> · {h.por} · {fmtCuando(h.cuando)}{h.motivo && <><br />{h.motivo}</>}</li>)}
          </ul>
        </div>
      </div>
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
    permiso: s.remoto ? `${quien} trabaja desde donde esté el ${fmtRango(s)}: marca con su rostro, sin estar en su sucursal. Si no marca, cuenta como falta.` : `Justifica el ${fmtRango(s)} de ${quien}: no cuenta falta, atraso ni abandono en lo que cubre.`,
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
  const limite = accion === 'aprobar' && ['permiso', 'he', 'compensacion'].includes(s.tipo) ? avisoLimite(ap, s.desde, 'aprobar') : ''
  const hacer = () => {
    if (accion === 'aprobar') ap.aprobar(s.id, motivo.trim())
    if (accion === 'rechazar') ap.rechazar(s.id, motivo.trim())
    if (accion === 'anular') ap.anularSolicitud(s.id, motivo.trim())
    if (accion === 'confirmar') ap.confirmarProgramada(s.id)
    onCerrar()
  }
  if (confirmar) {
    return <ConfirmarAccionModal tono={accion === 'aprobar' || accion === 'confirmar' ? 'normal' : 'peligro'} icono={t.Icono} titulo={t.tit} descripcion={efecto(accion, s, ap) + muchas + limite} textoConfirmar={t.boton} onCancelar={onCerrar} onConfirmar={hacer} />
  }
  return (
    <Modal titulo={accion === 'rechazar' ? 'Rechazar solicitud' : 'Anular solicitud'} Icono={t.Icono} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-delete" disabled={!motivo.trim()} onClick={() => setConfirmar(true)}>{accion === 'rechazar' ? 'Rechazar' : 'Anular'}</button></>}>
      <p style={{ margin: '0 0 12px', fontSize: 13 }}>{TIPOS[s.tipo]?.label} de {ap.personaPorId.get(s.colabId)?.name} · {fmtRango(s)}</p>
      <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder={t.ph} /></Campo>
    </Modal>
  )
}

/* De qué tipo son las horas extra (Parámetros › Horas extra › Clasificaciones). Sin lista, no se pregunta. */
export function CampoClasificacion({ valor, onCambio }) {
  const lista = useAsistenciaPro().parametros.clasificaciones.lista
  if (!lista.length) return null
  return (
    <div className="ap-form" style={{ marginTop: 12 }}>
      <Campo label="Clasificación (opcional)"><Desplegable valor={valor} onCambio={onCambio} ariaLabel="Clasificación" opciones={[{ valor: '', etiqueta: 'Sin clasificar' }, ...lista.map(c => ({ valor: c.nombre, etiqueta: c.nombre }))]} /></Campo>
    </div>
  )
}

/* El final de todo formulario de solicitud: enviarla a aprobación o, si quien registra puede,
   aprobarla de una vez (como en SALAR). */
export function ModoEnvio({ valor, onCambio }) {
  return <Pestanas valor={valor} onCambio={onCambio} aria="Cómo se registra" items={[['enviar', 'Enviar a aprobación'], ['auto', 'Aprobar directamente']]} />
}


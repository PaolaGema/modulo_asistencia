import { useMemo, useRef, useState } from 'react'
import { Plus, Upload, Ban, Undo2, Fingerprint, MonitorSmartphone, FileSpreadsheet, CheckCircle2, AlertTriangle, Hand, Smartphone } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, hoyPro } from '../../data/asistenciaPro/util'
import { sumarDias, tsDe, fechaDeTs, horaDeTs } from '../../data/asistenciaPro/motor'
import { Cabecera, Buscador, Filtro, Pestanas, Modal, Campo, PersonaCelda, MenuAcciones, Etiqueta, Vacio, ConfirmarAccionModal, Paginacion } from './comunes'

/* ── ASISTENCIA PRO › MARCACIONES ──────────────────────────────────────────────────────────────
   Lo que pasó de verdad. Entran por cuatro caminos —biométrico, marcador virtual, registro manual
   y carga de Excel— y quedan en una sola lista. Una marcación no se borra: se ANULA con su motivo
   (y se puede restaurar), para que la revisión siempre pueda explicar de dónde salió un número.
   En un período cerrado no se registra ni se anula nada. */

const ORIGENES = {
  automatico: { label: 'Automático', tono: 'gris', Icono: Fingerprint },
  manual: { label: 'Manual', tono: 'violeta', Icono: Hand },
  excel: { label: 'Excel', tono: 'azul', Icono: FileSpreadsheet },
  app: { label: 'App', tono: 'verde', Icono: Smartphone },
}
const TIPOS = { entrada: 'Entrada', salida: 'Salida', sin_definir: 'Sin definir' }
const POR_PAGINA = 25

export default function Marcaciones() {
  const [vista, setVista] = useState('consulta')
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Marcaciones" sub="Todo lo que se marcó, venga de donde venga." />
        <Pestanas valor={vista} onCambio={setVista} items={[['consulta', 'Consulta'], ['marcadores', 'Marcadores']]} />
        {vista === 'consulta' ? <Consulta /> : <Marcadores />}
      </div>
    </div>
  )
}

function Consulta() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [origen, setOrigen] = useState('')
  const [estado, setEstado] = useState('vigente')
  const [desde, setDesde] = useState(sumarDias(hoy, -7))
  // Hasta hoy: las marcas que llegan desde la app (Parte 3) se ven en el día.
  const [hasta, setHasta] = useState(hoy)
  const [pagina, setPagina] = useState(1)
  const [registrar, setRegistrar] = useState(false)
  const [importar, setImportar] = useState(false)
  const [anular, setAnular] = useState(null)
  const [restaurar, setRestaurar] = useState(null)
  const marcadorPorId = useMemo(() => new Map(ap.marcadores.map(m => [m.id, m])), [ap.marcadores])

  const filas = useMemo(() => {
    if (!desde || !hasta || hasta < desde) return []
    const gente = ap.personas.filter(p => (!regional || p.regionalId === regional) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase()))
    return gente.flatMap(p => ap.marcacionesDe(p.id, desde, hasta, { conAnuladas: true }).map(m => ({ ...m, p })))
      .filter(m => (!origen || m.origen === origen) && (!estado || (estado === 'anulada' ? m.anulada : !m.anulada)))
      .sort((a, b) => b.ts - a.ts)
  }, [ap, desde, hasta, regional, busca, origen, estado])

  const reset = f => v => { f(v); setPagina(1) }
  return (
    <>
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={reset(setBusca)} />
        <Filtro valor={regional} onCambio={reset(setRegional)} ph="Regional" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={origen} onCambio={reset(setOrigen)} ph="Origen" ancho={150} opciones={[{ valor: '', etiqueta: 'Todos' }, ...Object.entries(ORIGENES).map(([k, o]) => ({ valor: k, etiqueta: o.label }))]} />
        <Filtro valor={estado} onCambio={reset(setEstado)} ph="Estado" ancho={140} opciones={[{ valor: '', etiqueta: 'Todas' }, { valor: 'vigente', etiqueta: 'Vigentes' }, { valor: 'anulada', etiqueta: 'Anuladas' }]} />
        <input type="date" className="pl-input" style={{ width: 150, height: 36 }} value={desde} max={hasta} onChange={e => reset(setDesde)(e.target.value)} aria-label="Desde" />
        <input type="date" className="pl-input" style={{ width: 150, height: 36 }} value={hasta} min={desde} onChange={e => reset(setHasta)(e.target.value)} aria-label="Hasta" />
        <div className="ap-barra-der">
          <button type="button" className="dc-btn" onClick={() => setImportar(true)}><Upload size={14} /> Importar Excel</button>
          <button type="button" className="pl-btn-new" onClick={() => setRegistrar(true)}><Plus size={15} /> Registrar marcación</button>
        </div>
      </div>
      <p className="ap-resultado">{filas.length.toLocaleString('es-BO')} marcaciones entre el {fmtFecha(desde)} y el {fmtFecha(hasta)}</p>

      {filas.length ? (
        <div className="as-table-wrap">
          <table className="as-table ap-tabla">
            <thead><tr><th>Colaborador</th><th>Fecha</th><th className="num">Hora</th><th>Tipo</th><th>Origen</th><th>Marcador</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(m => {
                const o = ORIGENES[m.origen] || ORIGENES.automatico
                const cerrada = ap.fechaCerrada(fechaDeTs(m.ts), m.p.regionalId)
                return (
                  <tr key={m.key} className={m.anulada ? 'ap-apagada' : ''}>
                    <td><PersonaCelda persona={m.p} sub={`${m.p.codigo} · ${m.p.sucursalNombre}`} size={28} /></td>
                    <td>{fmtDia(fechaDeTs(m.ts))} · {fmtFecha(fechaDeTs(m.ts))}</td>
                    <td className="num"><strong>{horaDeTs(m.ts)}</strong></td>
                    <td>{TIPOS[m.tipo] || 'Sin definir'}</td>
                    <td><Etiqueta tono={o.tono}>{o.label}</Etiqueta></td>
                    <td className="dc-muted" style={{ fontSize: 12 }}>{marcadorPorId.get(m.marcadorId)?.nombre || '—'}</td>
                    <td>{m.anulada ? <Etiqueta tono="rojo" titulo={`${m.anulada.motivo} · ${m.anulada.por}`}>Anulada</Etiqueta> : <Etiqueta tono="verde">Vigente</Etiqueta>}</td>
                    <td style={{ width: 44 }}>
                      <MenuAcciones items={[
                        !m.anulada && { label: 'Anular', Icono: Ban, peligro: true, onClick: () => setAnular(m), disabled: cerrada, titulo: cerrada ? 'El período está cerrado' : undefined },
                        m.anulada && { label: 'Restaurar', Icono: Undo2, onClick: () => setRestaurar(m), disabled: cerrada, titulo: cerrada ? 'El período está cerrado' : undefined },
                      ]} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="dc-tarjeta"><Vacio Icono={Fingerprint} titulo="No hay marcaciones con ese filtro" texto="Prueba con otras fechas u otro filtro. La demo tiene marcaciones desde el 01/09/2026 hasta ayer." /></div>}
      <Paginacion page={pagina} setPage={setPagina} total={filas.length} perPage={POR_PAGINA} nombre="marcaciones" nombreUno="marcación" />

      {registrar && <Registrar onCerrar={() => setRegistrar(false)} />}
      {importar && <Importar onCerrar={() => setImportar(false)} />}
      {anular && <Anular m={anular} onCerrar={() => setAnular(null)} />}
      {restaurar && (
        <ConfirmarAccionModal tono="normal" icono={Undo2} titulo="¿Restaurar la marcación?"
          descripcion={`La marcación de ${restaurar.p.name} del ${fmtFecha(fechaDeTs(restaurar.ts))} a las ${horaDeTs(restaurar.ts)} vuelve a contar en el próximo procesamiento.`}
          textoConfirmar="Sí, restaurar" onCancelar={() => setRestaurar(null)}
          onConfirmar={() => { ap.restaurarMarcacion(restaurar.key); setRestaurar(null) }} />
      )}
    </>
  )
}

function Registrar({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [colabId, setColabId] = useState('')
  const [fecha, setFecha] = useState(sumarDias(hoyPro(), -1))
  const [hora, setHora] = useState('08:00:00')
  const [tipo, setTipo] = useState('sin_definir')
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const cerrada = p && ap.fechaCerrada(fecha, p.regionalId)
  const futura = fecha > hoyPro()
  const listo = p && fecha && hora && motivo.trim() && !cerrada && !futura
  const hms = hora.length === 5 ? `${hora}:00` : hora
  return (
    <Modal titulo="Registrar marcación" Icono={Hand} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>Registrar</button></>}>
      <p className="dc-muted" style={{ fontSize: 12.5, marginTop: 0 }}>Para cuando el biométrico falló o el colaborador no pudo marcar. Queda como «Manual», con tu nombre y el motivo.</p>
      <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={setColabId} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Fecha"><input type="date" className="pl-input" value={fecha} max={hoyPro()} onChange={e => setFecha(e.target.value)} /></Campo>
        <Campo label="Hora"><input type="time" step="1" className="pl-input" value={hora} onChange={e => setHora(e.target.value)} /></Campo>
        <Campo label="Tipo"><Desplegable valor={tipo} onCambio={setTipo} opciones={Object.entries(TIPOS).map(([k, v]) => ({ valor: k, etiqueta: v }))} ariaLabel="Tipo" /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="El biométrico de la sucursal estuvo sin luz, etc." /></Campo>
      </div>
      {cerrada && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><p>Esa fecha está en un período cerrado de {p.regionalNombre}. Para registrarla hay que reabrir el período.</p></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Hand} zIndex={1100}
          titulo="¿Registrar la marcación?"
          descripcion={`${p.name}, ${fmtDia(fecha)} ${fmtFecha(fecha)} a las ${hms}. Cuenta desde el próximo procesamiento.`}
          textoConfirmar="Sí, registrar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.registrarMarcacion({ colabId, ts: tsDe(fecha, hms), tipo, motivo: motivo.trim(), marcadorId: null }); onCerrar() }} />
      )}
    </Modal>
  )
}

/* La carga por Excel: una fila por marcación, con código, fecha y hora. Se lee el archivo (CSV o
   pegado desde Excel), se valida cada fila y se importan solo las buenas. */
function Importar({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [texto, setTexto] = useState('')
  const [archivo, setArchivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const input = useRef(null)
  const porCodigo = useMemo(() => new Map(ap.personas.map(p => [String(p.codigo), p])), [ap.personas])

  const filas = useMemo(() => texto.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map((l, i) => {
    const [cod, f, h] = l.split(/[;,\t]/).map(x => (x || '').trim().replace(/^"|"$/g, ''))
    if (i === 0 && /c[oó]digo/i.test(cod)) return null
    const p = porCodigo.get(cod)
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(f) ? f.split('/').reverse().map(x => x.padStart(2, '0')).join('-') : null
    const hms = /^\d{1,2}:\d{2}(:\d{2})?$/.test(h || '') ? (h.length <= 5 ? `${h.padStart(5, '0')}:00` : h.padStart(8, '0')) : null
    let error = !p ? `No hay colaborador con el código ${cod || '(vacío)'}` : !iso ? `Fecha no válida: ${f || '(vacía)'}` : !hms ? `Hora no válida: ${h || '(vacía)'}` : iso > hoyPro() ? 'La fecha es futura' : ap.fechaCerrada(iso, p.regionalId) ? 'El período de esa fecha está cerrado' : null
    return { n: i + 1, cod, p, iso, hms, error }
  }).filter(Boolean), [texto, porCodigo, ap])
  const buenas = filas.filter(f => !f.error)

  const leer = e => {
    const f = e.target.files?.[0]
    if (!f) return
    setArchivo(f.name)
    f.text().then(setTexto)
  }
  const ejemplo = () => {
    const ps = ap.personas.slice(0, 3), d = sumarDias(hoyPro(), -1)
    setArchivo('ejemplo.csv')
    setTexto(['Código;Fecha;Hora', ...ps.flatMap(p => [`${p.codigo};${fmtFecha(d)};07:55`, `${p.codigo};${fmtFecha(d)};12:02`]), '9999999;01/12/2026;08:00'].join('\n'))
  }

  return (
    <Modal titulo="Importar marcaciones desde Excel" Icono={FileSpreadsheet} onCerrar={onCerrar} ancho={680}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!buenas.length} onClick={() => setConfirmar(true)}>Importar {buenas.length || ''}</button></>}>
      <p className="dc-muted" style={{ fontSize: 12.5, marginTop: 0 }}>Tres columnas: <strong>código del colaborador</strong>, <strong>fecha</strong> (dd/mm/aaaa) y <strong>hora</strong> (hh:mm o hh:mm:ss). Sube un CSV o pega las filas copiadas de Excel.</p>
      <div className="ap-barra" style={{ marginBottom: 10 }}>
        <input ref={input} type="file" accept=".csv,.txt" hidden onChange={leer} />
        <button type="button" className="dc-btn" onClick={() => input.current?.click()}><Upload size={14} /> Elegir archivo</button>
        <button type="button" className="dc-btn dc-btn-texto" onClick={ejemplo}>Cargar un ejemplo</button>
        {archivo && <span className="dc-muted" style={{ fontSize: 12 }}>{archivo}</span>}
      </div>
      <textarea className="pl-input ap-textarea" style={{ minHeight: 110, fontFamily: 'ui-monospace, monospace', fontSize: 12 }} value={texto} onChange={e => { setTexto(e.target.value); setArchivo('') }} placeholder={'1007919;14/12/2026;07:58\n1007919;14/12/2026;17:31'} />
      {filas.length > 0 && (
        <>
          <p className="ap-modal-sec" style={{ marginTop: 14 }}>{buenas.length} listas · {filas.length - buenas.length} con error</p>
          <div className="as-table-wrap" style={{ maxHeight: 220, overflowY: 'auto', boxShadow: 'none' }}>
            <table className="as-table ap-tabla">
              <thead><tr><th>Fila</th><th>Colaborador</th><th>Fecha</th><th className="num">Hora</th><th>Resultado</th></tr></thead>
              <tbody>{filas.map(f => (
                <tr key={f.n}>
                  <td className="num">{f.n}</td>
                  <td>{f.p?.name || <span className="ap-codigo">{f.cod}</span>}</td>
                  <td>{f.iso ? fmtFecha(f.iso) : '—'}</td>
                  <td className="num">{f.hms || '—'}</td>
                  <td>{f.error ? <span style={{ color: 'var(--dc-rojo)', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}><AlertTriangle size={12} /> {f.error}</span> : <span style={{ color: 'var(--dc-verde)', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}><CheckCircle2 size={12} /> Lista</span>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </>
      )}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={FileSpreadsheet} zIndex={1100}
          titulo={`¿Importar ${buenas.length} marcaciones?`}
          descripcion={`Quedan como origen «Excel»${archivo ? ` (${archivo})` : ''} y cuentan desde el próximo procesamiento.${filas.length - buenas.length ? ` Las ${filas.length - buenas.length} filas con error no se importan.` : ''}`}
          textoConfirmar="Sí, importar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.importarMarcaciones(buenas.map(f => ({ colabId: f.p.id, ts: tsDe(f.iso, f.hms), marcadorId: null })), archivo || 'pegado'); onCerrar() }} />
      )}
    </Modal>
  )
}

function Anular({ m, onCerrar }) {
  const ap = useAsistenciaPro()
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  return (
    <Modal titulo="Anular marcación" Icono={Ban} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-delete" disabled={!motivo.trim()} onClick={() => setConfirmar(true)}>Anular</button></>}>
      <PersonaCelda persona={m.p} sub={`${fmtDia(fechaDeTs(m.ts))} ${fmtFecha(fechaDeTs(m.ts))} · ${horaDeTs(m.ts)}`} />
      <div className="ap-form" style={{ marginTop: 14 }}>
        <Campo label="Motivo" ayuda="Queda guardado con tu nombre. La marcación se puede restaurar."><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Marcó dos veces, marcó por otra persona, etc." /></Campo>
      </div>
      {confirmar && (
        <ConfirmarAccionModal icono={Ban} zIndex={1100} titulo="¿Anular la marcación?"
          descripcion={`Deja de contar en el próximo procesamiento de ${m.p.name}. Puede cambiar sus faltas y atrasos de ese día.`}
          textoConfirmar="Sí, anular" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.anularMarcacion(m.key, motivo.trim()); onCerrar() }} />
      )}
    </Modal>
  )
}

function Marcadores() {
  const ap = useAsistenciaPro()
  const [tipo, setTipo] = useState('')
  const lista = ap.marcadores.filter(m => !tipo || m.tipo === tipo)
  return (
    <>
      <div className="ap-barra">
        <Filtro valor={tipo} onCambio={setTipo} ph="Tipo" opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'biometrico', etiqueta: 'Biométricos' }, { valor: 'virtual', etiqueta: 'Virtuales' }]} />
      </div>
      <div className="ap-aviso info"><MonitorSmartphone size={15} /><p>Un biométrico por sucursal y un marcador virtual (web y celular) por regional. El virtual acepta marcar hasta a {ap.parametros.generales.virtualDistancia} m de la sucursal y hasta {ap.parametros.generales.virtualDiasPrevios} días atrás.</p></div>
      <div className="as-table-wrap">
        <table className="as-table ap-tabla">
          <thead><tr><th>Código</th><th>Marcador</th><th>Tipo</th><th>Regional</th><th>Sucursal</th><th className="num">Días para recibir</th><th>Estado</th></tr></thead>
          <tbody>{lista.map(m => (
            <tr key={m.id}>
              <td className="ap-codigo">{m.codigo}</td>
              <td><strong>{m.nombre}</strong></td>
              <td>{m.tipo === 'biometrico' ? <Etiqueta tono="gris"><Fingerprint size={12} /> Biométrico</Etiqueta> : <Etiqueta tono="azul"><MonitorSmartphone size={12} /> Virtual</Etiqueta>}</td>
              <td>{ap.regionalPorId.get(m.regionalId)?.nombre || '—'}</td>
              <td>{m.sucursalId ? ap.sucursalPorId.get(m.sucursalId)?.nombre : <span className="dc-muted">Todas las de la regional</span>}</td>
              <td className="num">{m.diasRetraso}</td>
              <td><Etiqueta tono="verde">Activo</Etiqueta></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="ap-resultado" style={{ marginTop: 0 }}>Los marcadores salen de las sucursales de Organización › Estructura física.</p>
    </>
  )
}

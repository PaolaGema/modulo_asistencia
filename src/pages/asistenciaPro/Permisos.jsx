import { useMemo, useState } from 'react'
import { Plus, Pencil, Power, FileText, AlertTriangle, Tags } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { nombreMotivo, minutosEntre, diasHabiles, fueraDePlazo } from '../../data/asistenciaPro/solicitudes'
import { fmtHHMM, fechasEntre, permisoFueraDeHorario } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro, nuevoId } from '../../data/asistenciaPro/util'
import { PersonaCelda, Cabecera, Carpeta, Pestanas, Modal, Campo, Interruptor, Etiqueta, MenuAcciones, ConfirmarAccionModal, Filtro, TablaPaginada } from './comunes'
import './procesamiento.css'
import { ListaSolicitudes, ModoEnvio } from './solicitudesComunes'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { quienAprueba, avisoLimite } from '../../data/asistenciaPro/textos'

/* ── ASISTENCIA PRO › PERMISOS ─────────────────────────────────────────────────────────────────
   Justifican ausencias totales (por fecha) o parciales (por hora). El MOTIVO decide todo: si pide
   adjunto, si es con goce de haber y, si es «Compensación de horas», que gasta el saldo por
   compensar. No se puede pedir un permiso que se cruce con otro o con una vacación, ni en un
   período cerrado. */

export default function Permisos() {
  const [vista, setVista] = useState('solicitudes')
  const [nuevo, setNuevo] = useState(false)
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Permisos" sub="Ausencias justificadas, de días enteros o de algunas horas." />
        <Carpeta valor={vista} onCambio={setVista} items={[['solicitudes', 'Solicitudes'], ['motivos', 'Motivos']]} aria="Solicitudes o motivos">
          {vista === 'solicitudes'
            ? <ListaSolicitudes tipo="permiso" columna="Motivo" acciones={<button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Registrar permiso</button>} />
            : <Motivos />}
        </Carpeta>
      </div>
      {nuevo && <RegistrarPermiso onCerrar={() => setNuevo(false)} />}
    </div>
  )
}

/* `colabFijo` y `dia`: viene del cierre, con el colaborador y la fecha ya puestos; ahí lo normal es dejarlo aprobado. */
export function RegistrarPermiso({ onCerrar, colabFijo, dia }) {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [colabId, setColabId] = useState(colabFijo || '')
  const [porHora, setPorHora] = useState(false)
  const [desde, setDesde] = useState(dia || hoy)
  const [hasta, setHasta] = useState(dia || hoy)
  const [horaIni, setHoraIni] = useState('08:00')
  const [horaFin, setHoraFin] = useState('10:00')
  const [motivoId, setMotivoId] = useState('')
  const [adjunto, setAdjunto] = useState('')
  const [obs, setObs] = useState('')
  const [modo, setModo] = useState(dia ? 'auto' : 'enviar')
  const [confirmar, setConfirmar] = useState(false)
  const p = ap.personaPorId.get(colabId)
  const m = ap.motivoPorId.get(motivoId)
  const fin = porHora ? desde : hasta
  const dias = p ? diasHabiles(desde, fin, { feriadoDe: d => ap.feriadoDe(d, p.regionalId) }) : 0
  const minutos = porHora ? minutosEntre(horaIni, horaFin) : 0
  const saldoCmp = p && m?.compensa ? ap.saldoCompensacion(p.id) : null
  const usaCmp = m?.compensa ? (porHora ? minutos : 480 * fechasEntre(desde, fin).length) : 0

  /* Las validaciones de SALAR: bloquean, no avisan. */
  const errores = useMemo(() => {
    if (!p || !m || !desde) return []
    const e = []
    if (!porHora && hasta < desde) e.push('La fecha final es anterior a la inicial.')
    if (porHora && minutos <= 0) e.push('La hora final tiene que ser posterior a la inicial.')
    const s = ap.parametros.solicitudes, noCae = porHora && minutos > 0 && s.porHoraEnHorario ? permisoFueraDeHorario(ap.programacionDe(p.id, desde).horario, desde, horaIni, horaFin, +s.porHoraMargen || 0) : ''
    if (noCae) e.push(`El permiso cae fuera de su horario: ${noCae}.`)
    const cruce = ap.seCruza(p.id, desde, fin)
    if (cruce) e.push(`Se cruza con ${cruce.tipo === 'vacacion' ? 'una vacación' : 'otro permiso'} del ${fmtFecha(cruce.desde)} (${cruce.estado}).`)
    if (fechasEntre(desde, fin).some(d => ap.fechaCerrada(d, p.regionalId))) e.push('Alguna fecha cae en un período cerrado.')
    if (m.adjunto && !adjunto) e.push(`«${m.nombre}» pide un adjunto (certificado, boleta…).`)
    if (m.maxDias && dias > m.maxDias) e.push(`«${m.nombre}» es de hasta ${m.maxDias} ${m.maxDias === 1 ? 'día' : 'días'}.`)
    if (saldoCmp && usaCmp > saldoCmp.saldo) e.push(`No le alcanza el saldo por compensar: tiene ${fmtHHMM(saldoCmp.saldo)} h y pide ${fmtHHMM(usaCmp)} h.`)
    return e
  }, [ap, p, m, desde, hasta, fin, porHora, minutos, horaIni, horaFin, adjunto, dias, saldoCmp, usaCmp])
  const listo = p && m && !errores.length
  /* El plazo es para el colaborador: a RR.HH. solo le avisa. */
  const tarde = m ? fueraDePlazo(m, desde, ap.parametros.solicitudes, hoy) : ''

  const opcionesMotivo = ap.motivos.filter(x => x.estado === 'activo').map(x => ({ valor: x.id, etiqueta: nombreMotivo(x) }))
  return (
    <Modal titulo="Registrar permiso" Icono={FileText} onCerrar={onCerrar} ancho={620}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{modo === 'auto' ? 'Registrar y aprobar' : 'Enviar a aprobación'}</button></>}>
      {dia && p ? <PersonaCelda persona={p} sub={`${p.codigo} · ${fmtFecha(dia)}`} /> : <div className="ap-form">
        <Campo label="Colaborador"><Desplegable valor={colabId} onCambio={setColabId} conBuscador placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>
      </div>}
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Motivo"><Desplegable valor={motivoId} onCambio={setMotivoId} conBuscador placeholder="Elige el motivo" ariaLabel="Motivo" opciones={opcionesMotivo} /></Campo>
      </div>
      {m && <p className="dc-muted" style={{ fontSize: 12, margin: '6px 0 0' }}>{m.goce ? 'Con goce de haber' : 'Sin goce de haber: se descuenta como falta con licencia'}{m.adjunto ? ' · pide adjunto' : ''}{m.compensa ? ' · gasta horas por compensar' : ''}</p>}
      <div style={{ marginTop: 14 }}><Pestanas valor={porHora ? 'hora' : 'fecha'} onCambio={v => setPorHora(v === 'hora')} aria="Tipo de permiso" items={[['fecha', 'Por fecha'], ...(ap.parametros.solicitudes.permitirPorHora ? [['hora', 'Por hora']] : [])]} /></div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label={porHora ? 'Fecha' : 'Desde'}><SelectorFecha valor={desde} onCambio={v => { setDesde(v); if (hasta < v) setHasta(v) }} obligatorio /></Campo>
        {porHora ? <>
          <Campo label="De"><input type="time" className="pl-input" value={horaIni} onChange={e => setHoraIni(e.target.value)} /></Campo>
          <Campo label="A"><input type="time" className="pl-input" value={horaFin} onChange={e => setHoraFin(e.target.value)} /></Campo>
        </> : <Campo label="Hasta"><SelectorFecha valor={hasta} min={desde} onCambio={setHasta} obligatorio /></Campo>}
      </div>
      {p && <p className="dc-muted" style={{ fontSize: 12, margin: '6px 0 0' }}>{porHora ? `${fmtHHMM(minutos)} h` : `${dias} ${dias === 1 ? 'día hábil' : 'días hábiles'} (sin domingos ni feriados) · ${fechasEntre(desde, fin).length} calendario`}</p>}
      {saldoCmp && <div className="ap-saldo" style={{ marginTop: 12 }}><span>Saldo por compensar<strong>{fmtHHMM(saldoCmp.saldo)} h</strong></span><span>Usa<strong>{fmtHHMM(usaCmp)} h</strong></span><span className={saldoCmp.saldo - usaCmp < 0 ? 'mal' : ''}>Queda<strong>{fmtHHMM(saldoCmp.saldo - usaCmp)} h</strong></span></div>}
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label={`Adjunto${m?.adjunto ? '' : ' (opcional)'}`}><input type="file" className="pl-input" style={{ paddingTop: 6 }} accept=".pdf,.doc,.docx,.jpg,.png,.xls,.xlsx,.zip" onChange={e => setAdjunto(e.target.files?.[0]?.name || '')} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Observaciones (opcional)"><textarea className="pl-input ap-textarea" value={obs} onChange={e => setObs(e.target.value)} /></Campo>
      </div>
      {errores.length > 0 && <div className="ap-aviso" style={{ marginTop: 12 }}><AlertTriangle size={15} /><div>{errores.map(e => <p key={e}>{e}</p>)}</div></div>}
      <div style={{ marginTop: 14 }}><ModoEnvio valor={modo} onCambio={setModo} /></div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={FileText} zIndex={1100}
          titulo={modo === 'auto' ? '¿Registrar y aprobar el permiso?' : '¿Enviar el permiso a aprobación?'}
          descripcion={`${m.nombre} para ${p.name}, ${porHora ? `el ${fmtFecha(desde)} de ${horaIni} a ${horaFin}` : `del ${fmtFecha(desde)} al ${fmtFecha(fin)}`}. ${modo === 'auto' ? (dia ? 'Queda aprobado y se vuelve a calcular lo que se descuenta.' : 'Queda aprobado y justifica esas fechas desde el próximo procesamiento.') : `Lo aprueba ${quienAprueba(ap, 'permiso')}.`}${tarde && ` Ojo: está fuera de plazo, ${tarde}.`}${avisoLimite(ap, desde)}`}
          textoConfirmar={modo === 'auto' ? 'Sí, aprobar' : 'Sí, enviar'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.crearSolicitud({ tipo: 'permiso', colabId: p.id, desde, hasta: fin, porHora, horaIni: porHora ? horaIni : null, horaFin: porHora ? horaFin : null, motivoId, adjunto, obs: obs.trim(), dias }, modo === 'auto'); onCerrar() }} />
      )}
    </Modal>
  )
}

function Motivos() {
  const ap = useAsistenciaPro()
  const [grupo, setGrupo] = useState('')
  const [editar, setEditar] = useState(null)
  const [cambiar, setCambiar] = useState(null)
  const grupos = [...new Set(ap.motivos.map(m => m.grupo))]
  const usados = useMemo(() => { const n = {}; for (const s of ap.solicitudes) if (s.tipo === 'permiso') n[s.motivoId] = (n[s.motivoId] || 0) + 1; return n }, [ap.solicitudes])
  const lista = ap.motivos.filter(m => !grupo || m.grupo === grupo)
  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Filtro valor={grupo} onCambio={setGrupo} ph="Grupo" ancho={220} opciones={[{ valor: '', etiqueta: 'Todos los grupos' }, ...grupos.map(g => ({ valor: g, etiqueta: g }))]} />
        <div className="ap-barra-der"><button type="button" className="pl-btn-new" onClick={() => setEditar({})}><Plus size={15} /> Nuevo motivo</button></div>
      </div>
      <TablaPaginada lista={lista} clave={grupo} nombre="motivos" nombreUno="motivo">
        {visibles => <table className="as-table ap-tabla ap-simple">
          <thead><tr><th>Código</th><th>Motivo</th><th>Grupo</th><th>Pide adjunto</th><th>Con goce</th><th className="num" title="Permisos con este motivo">Usado</th><th className="ap-simple-acc" aria-label="Acciones" /></tr></thead>
          <tbody>{visibles.map(m => (
            <tr key={m.id} className={m.estado === 'activo' ? '' : 'ap-apagada'}>
              <td className="ap-codigo">{m.codigo}</td>
              <td><span className="ap-simple-nom">{m.maxDias ? m.nombre.replace(/\s*\(\d+ días?[^)]*\)$/, '') : m.nombre}{m.estado !== 'activo' && <Etiqueta>Inactivo</Etiqueta>}</span>{m.maxDias && <small>Hasta {m.maxDias} {m.maxDias === 1 ? 'día' : 'días'}</small>}</td>
              <td>{m.grupo}</td>
              <td>{m.adjunto ? 'Sí' : 'No'}</td>
              <td>{m.goce ? 'Sí' : <Etiqueta tono="ambar">Sin goce</Etiqueta>}</td>
              <td className="num">{usados[m.id] || <span className="dc-muted">—</span>}</td>
              <td className="ap-simple-acc"><MenuAcciones items={[
                { label: 'Editar', Icono: Pencil, onClick: () => setEditar(m) },
                { label: m.estado === 'activo' ? 'Desactivar' : 'Activar', Icono: Power, peligro: m.estado === 'activo', onClick: () => setCambiar(m) },
              ]} /></td>
            </tr>
          ))}</tbody>
        </table>}
      </TablaPaginada>
      </section>
      {editar && <EditarMotivo m={editar.id ? editar : null} grupos={grupos} onCerrar={() => setEditar(null)} />}
      {cambiar && (
        <ConfirmarAccionModal tono={cambiar.estado === 'activo' ? 'peligro' : 'normal'} icono={Power}
          titulo={`¿${cambiar.estado === 'activo' ? 'Desactivar' : 'Activar'} «${cambiar.nombre}»?`}
          descripcion={cambiar.estado === 'activo' ? 'Ya no se podrá elegir en permisos nuevos. Los permisos que ya lo usan no cambian.' : 'Vuelve a aparecer al registrar permisos.'}
          textoConfirmar={cambiar.estado === 'activo' ? 'Sí, desactivar' : 'Sí, activar'} onCancelar={() => setCambiar(null)}
          onConfirmar={() => { ap.setMotivos(prev => prev.map(x => (x.id === cambiar.id ? { ...x, estado: x.estado === 'activo' ? 'inactivo' : 'activo' } : x))); setCambiar(null) }} />
      )}
    </>
  )
}

function EditarMotivo({ m, grupos, onCerrar }) {
  const ap = useAsistenciaPro()
  const [v, setV] = useState(m || { grupo: grupos[0], nombre: '', codigo: '', adjunto: false, goce: true, estado: 'activo' })
  const [confirmar, setConfirmar] = useState(false)
  const pon = (k, x) => setV(o => ({ ...o, [k]: x }))
  return (
    <Modal titulo={m ? 'Editar motivo' : 'Nuevo motivo'} Icono={Tags} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!v.nombre.trim()} onClick={() => setConfirmar(true)}>{m ? 'Guardar' : 'Crear'}</button></>}>
      <div className="ap-form">
        <Campo label="Grupo"><Desplegable valor={v.grupo} onCambio={x => pon('grupo', x)} opciones={grupos} ariaLabel="Grupo" /></Campo>
        <Campo label="Código" ancho={110}><input className="pl-input" value={v.codigo} onChange={e => pon('codigo', e.target.value)} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Nombre"><input className="pl-input" value={v.nombre} onChange={e => pon('nombre', e.target.value)} placeholder="Día de la madre (1 día libre)" /></Campo>
      </div>
      <div style={{ marginTop: 10 }}>
        <div className="ap-ajuste"><div><p className="ap-ajuste-tit">Pide adjunto</p></div><Interruptor on={v.adjunto} onCambio={x => pon('adjunto', x)} label="Pide adjunto" /></div>
        <div className="ap-ajuste"><div><p className="ap-ajuste-tit">Con goce de haber</p><p className="ap-ajuste-desc">Apagado: el día se descuenta como falta con licencia.</p></div><Interruptor on={v.goce} onCambio={x => pon('goce', x)} label="Con goce" /></div>
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Tags} zIndex={1100} titulo={m ? '¿Guardar el motivo?' : '¿Crear el motivo?'}
          descripcion={m ? 'Los permisos nuevos usan las reglas nuevas; los ya aprobados se recalculan al volver a procesar.' : 'Queda disponible al registrar permisos.'}
          textoConfirmar={m ? 'Sí, guardar' : 'Sí, crear'} onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.setMotivos(prev => (m ? prev.map(x => (x.id === m.id ? { ...v, nombre: v.nombre.trim() } : x)) : [...prev, { ...v, id: nuevoId('m'), nombre: v.nombre.trim() }])); onCerrar() }} />
      )}
    </Modal>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Play, Lock, LockOpen, Download, AlertTriangle, Calculator, CheckCircle2, History, Ban } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtCuando, descargarCsv, hoyPro } from '../../data/asistenciaPro/util'
import { fmtHHMM, fmtFalta, sumarDias } from '../../data/asistenciaPro/motor'
import { filasPlanilla } from '../../data/asistenciaPro/planilla'
import { porRevisar, sinAprobar, atrasoDeTodos } from '../../data/asistenciaPro/cierre'
import { esperaHasta } from '../../data/asistenciaPro/marcadores'
import { Cabecera, Filtro, MenuAcciones, Modal, Campo, EstadoProceso, Vacio, ConfirmarAccionModal } from './comunes'
import { Pastillas, PorRevisar, TablaDescuentos, TablaPlanilla, VentanaCerrar } from './TablaCierre'

/* ── ASISTENCIA PRO › PROCESAMIENTO ────────────────────────────────────────────────────────────
   Se procesa por PERÍODO y REGIONAL. Sin procesar → En revisión ↔ Cerrado:
     · Procesar: el motor cruza horarios y marcaciones y deja el resultado en revisión (CAL = EFE).
       Se puede volver a procesar cuantas veces haga falta; los ajustes de RR.HH. se conservan.
     · Cerrar: congela el período; ya no se registran ni anulan marcaciones ni se reprograma en esas
       fechas, y su resumen queda listo para la planilla.
     · Reabrir: con motivo, vuelve a revisión. Todo queda en el historial.
   La tabla, su porqué, las marcaciones por revisar y la ventana de cierre viven en `TablaCierre.jsx`. */

export default function Procesamiento() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [params, setParams] = useSearchParams()
  const hoy = hoyPro()
  const porDefecto = [...ap.periodos].sort((a, b) => a.inicio.localeCompare(b.inicio)).filter(p => p.fin < hoy).pop() || ap.periodos[0]
  const periodo = ap.periodos.find(p => p.id === params.get('periodo')) || porDefecto
  const regionalId = params.get('regional') || ap.regionales[0]?.id
  const regional = ap.regionalPorId.get(regionalId)
  const pr = ap.procesoDe(periodo?.id, regionalId)
  const cambiar = (k, v) => { const n = new URLSearchParams(params); if (k !== 'ver') n.delete('ver'); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }) }

  const [vista, setVista] = useState('planilla')
  const [accion, setAccion] = useState(null)
  const [verHistorial, setVerHistorial] = useState(false)

  const gente = useMemo(() => ap.personas.filter(p => p.regionalId === regionalId), [ap.personas, regionalId])
  /* El resultado de cada colaborador. Cerrado, se lee el resumen congelado al cerrar. */
  const resultados = useMemo(() => {
    if (!periodo || pr.estado === 'no_iniciado') return []
    return gente.map(p => {
      if (pr.estado === 'cerrado' && pr.resumen?.[p.id]) return { persona: p, efe: pr.resumen[p.id], cal: pr.resumen[p.id].cal, editadas: pr.resumen[p.id].editadas, heApr: pr.resumen[p.id].heApr }
      return ap.resultadoDe(periodo, p.id)
    }).filter(Boolean)
  }, [ap, gente, periodo, pr])

  const suma = fn => resultados.reduce((t, r) => t + (fn(r) || 0), 0)
  const olvidadas = pr.estado === 'revision' ? resultados.flatMap(r => r.filas.filter(porRevisar)) : []
  const nRevisar = olvidadas.length, diasRevisar = olvidadas.reduce((t, f) => t + f.efe.falta, 0)
  const diasDto = suma(r => r.efe.descuentoDias)
  const heMin = suma(r => r.heApr), sinHe = suma(sinAprobar), ajustes = suma(r => r.editadas)
  const atrasoTxt = atrasoDeTodos(resultados)

  /* Lo que conviene mirar antes de procesar. */
  const previos = useMemo(() => {
    if (!periodo) return []
    const sinHorario = gente.filter(p => ap.programacionDe(p.id, periodo.inicio).origen === null && ap.programacionDe(p.id, periodo.fin).origen === null)
    const out = []
    if (periodo.fin >= hoy) out.push({ mal: true, txt: `El período todavía no terminó (cierra el ${fmtFecha(periodo.fin)}). Se procesa hasta ayer y los días que faltan quedan sin calcular.` })
    out.push(sinHorario.length ? { mal: true, txt: `${sinHorario.length} colaboradores sin horario: no se les calculan faltas ni atrasos.` } : { txt: `Los ${gente.length} colaboradores tienen horario.` })
    const equipos = ap.marcadores.filter(m => m.regionalId === regionalId && m.estado === 'activo')
    out.push({ txt: `${equipos.length} puntos de marcación activos en ${regional?.nombre}.` })
    const noCuentan = equipos.filter(m => !m.cuenta)
    if (noCuentan.length) out.push({ mal: true, txt: `No se toman en cuenta las marcaciones de ${noCuentan.map(m => m.nombre).join(', ')}.` })
    const espera = periodo.fin < hoy && esperaHasta(ap.marcadores, regionalId, periodo.fin, hoy)
    if (espera) out.push({ mal: true, txt: `Los biométricos todavía pueden enviar marcaciones de este período hasta el ${fmtFecha(espera)}.` })
    const heP = ap.hePendientes(periodo, regionalId)
    if (heP.length && ap.parametros.solicitudes.bloquearConHePendientes) out.push({ bloquea: true, txt: `${heP.length} ${heP.length === 1 ? 'solicitud' : 'solicitudes'} de horas extra sin aprobar en el período. Hay que aprobarlas o rechazarlas antes de procesar (Por aprobar).` })
    const otras = ap.solicitudesDelPeriodo(periodo, regionalId).filter(s => s.tipo !== 'he')
    if (otras.length) out.push({ mal: true, txt: `${otras.length} permisos, vacaciones u otras solicitudes siguen pendientes: no justifican hasta que se aprueben.` })
    return out
  }, [ap, gente, periodo, hoy, regionalId, regional])

  const exportar = () => descargarCsv(`asistencia-pro-${periodo.id}-${regional?.nombre}.csv`.toLowerCase(), filasPlanilla(resultados, periodo, ap.parametros.planilla.columnas))

  /* CERRAR EXIGE HABER RESPONDIDO TODO (28 dic 2026): lo pendiente del período se aprueba o se rechaza antes. Las
     propuestas que el colaborador no contestó no dependen de RR.HH.: solo se avisan. */
  const pendientes = periodo ? ap.solicitudesDelPeriodo(periodo, regionalId) : []
  const propuestas = periodo ? ap.solicitudesDelPeriodo(periodo, regionalId, 'propuesta').length : 0
  const aResponder = () => navegar(`/asistencia-pro/bandeja?periodo=${periodo.id}&regional=${regionalId}`)

  /* El plazo para revisar (Parámetros › Generales): cerrar antes avisa, no lo impide. */
  const plazo = pr.estado === 'revision' && pr.procesadoEl ? sumarDias(pr.procesadoEl.slice(0, 10), +ap.parametros.generales.diasLimiteRevision || 0) : null
  const enPlazo = !!plazo && hoy <= plazo && +ap.parametros.generales.diasLimiteRevision > 0

  /* La lista de marcaciones por revisar se abre en el lugar de la tabla (?ver=marcaciones). */
  const enMarcaciones = pr.estado === 'revision' && params.get('ver') === 'marcaciones'
  const abrir = r => navegar(`/asistencia-pro/procesamiento/${periodo.id}/${regionalId}/${r.persona.id}`)
  const titulo = `${periodo?.nombre} · ${regional?.nombre}`

  /* La acción principal va siempre en el mismo lugar; en revisión es «Cerrar período». A su lado, más suave, lo próximo
     que falta: primero las marcaciones, después las solicitudes. */
  const principal = pr.estado === 'no_iniciado' ? { t: 'Procesar', Ico: Play, al: () => setAccion('procesar') }
    : pr.estado === 'cerrado' ? { t: 'Resumen para planilla', Ico: Download, al: exportar }
    : { t: 'Cerrar período', Ico: Lock, al: () => setAccion('cerrar') }
  const falta = pr.estado !== 'revision' ? null
    : nRevisar && !enMarcaciones ? { t: `Revisar ${nRevisar} ${nRevisar === 1 ? 'marcación' : 'marcaciones'}`, al: () => cambiar('ver', 'marcaciones') }
    : pendientes.length ? { t: `Responder ${pendientes.length} ${pendientes.length === 1 ? 'solicitud' : 'solicitudes'}`, al: aResponder } : null
  const menu = [
    pr.historial?.length > 0 && { label: 'Historial', Icono: History, onClick: () => setVerHistorial(true) },
    pr.estado === 'revision' && { label: 'Volver a procesar', Icono: Play, onClick: () => setAccion('procesar') },
    pr.estado === 'cerrado' && { label: 'Reabrir', Icono: LockOpen, onClick: () => setAccion('reabrir') },
  ].filter(Boolean)
  const filtros = <>
    <Filtro valor={periodo?.id} onCambio={v => cambiar('periodo', v)} ph="Período" ancho={160} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} />
    <Filtro valor={regionalId} onCambio={v => cambiar('regional', v)} ph="Regional" ancho={130} opciones={ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))} />
  </>

  const confirmarCierre = () => {
    const resumen = Object.fromEntries(resultados.map(r => [r.persona.id, { ...r.efe, cal: r.cal, heApr: r.heApr, editadas: r.editadas }]))
    ap.cerrar(periodo.id, regionalId, resumen); setAccion(null)
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo={<span className="pc-titulo">Procesamiento <EstadoProceso estado={pr.estado} /></span>} sub={`Asistencia del ${fmtFecha(periodo?.inicio)} al ${fmtFecha(periodo?.fin)}, para la planilla de ${(periodo?.nombre || '').toLowerCase()}.`}>
          <span className="pc-mas">{menu.length > 0 && <MenuAcciones items={menu} />}</span>
          {falta && <button type="button" className="dc-btn pc-falta-btn" onClick={falta.al}>{falta.t}</button>}
          <button type="button" className="pl-btn-new" onClick={principal.al}><principal.Ico size={14} /> {principal.t}</button>
        </Cabecera>

        {pr.estado === 'no_iniciado' && (
          <section className="at-q-card ap-lista">
            <div className="ap-barra">{filtros}</div>
            <Vacio Icono={Calculator} titulo="Todavía no se procesó" texto={`Al procesar, se cruza el horario de cada uno de los ${gente.length} colaboradores con sus marcaciones y el resultado queda en revisión.`} />
          </section>
        )}
        {enMarcaciones && <PorRevisar key={titulo} periodo={periodo} resultados={resultados} onVolver={() => cambiar('ver', '')} filtros={filtros} />}
        {pr.estado === 'revision' && !enMarcaciones && <TablaDescuentos key={titulo} periodo={periodo} resultados={resultados} onAbrir={abrir} onExportar={exportar} filtros={filtros} />}
        {pr.estado === 'cerrado' && (() => {
          const pestanas = <Pastillas aria="Vista" valor={vista} onCambio={setVista} items={[['planilla', 'Lo que va a planilla'], ['resumen', 'Descuentos y ausencias']]} />
          return vista === 'planilla' ? <TablaPlanilla key={titulo} periodo={periodo} resultados={resultados} onAbrir={abrir} titulo={pestanas} filtros={filtros} />
            : <TablaDescuentos key={titulo} periodo={periodo} resultados={resultados} onAbrir={abrir} titulo={pestanas} filtros={filtros} />
        })()}
      </div>

      {accion === 'procesar' && (
        <Modal titulo={pr.estado === 'no_iniciado' ? 'Procesar asistencia' : 'Volver a procesar'} Icono={Play} onCerrar={() => setAccion(null)}
          pie={<><button type="button" className="pl-btn-cancel" onClick={() => setAccion(null)}>Cancelar</button>{previos.some(x => x.bloquea) ? <button type="button" className="pl-btn-save" onClick={aResponder}>Ir a Por aprobar</button> : <button type="button" className="pl-btn-save" onClick={() => { ap.procesar(periodo.id, regionalId); setAccion(null) }}>Sí, procesar</button>}</>}>
          <p style={{ margin: '0 0 12px', fontSize: 13 }}>Se calcula <strong>{periodo.nombre}</strong> de <strong>{regional?.nombre}</strong> ({fmtFecha(periodo.inicio)} – {fmtFecha(periodo.fin)}) para {gente.length} colaboradores.{pr.estado === 'revision' && ' Los ajustes que ya hiciste se conservan.'}</p>
          <p className="ap-modal-sec">Antes de procesar</p>
          <ul className="ap-lista-prev">
            {previos.map((x, i) => <li key={i}>{x.bloquea ? <Ban size={14} color="var(--dc-rojo)" /> : x.mal ? <AlertTriangle size={14} color="var(--dc-ambar)" /> : <CheckCircle2 size={14} color="var(--dc-verde)" />}{x.txt}</li>)}
          </ul>
        </Modal>
      )}
      {accion === 'cerrar' && (
        <VentanaCerrar titulo={titulo} pendientes={pendientes} nRevisar={nRevisar} colabRevisar={resultados.filter(r => r.efe.porRevisar > 0).length} diasRevisar={diasRevisar} sinAprobarMin={sinHe} propuestas={propuestas} plazo={enPlazo ? plazo : null}
          tot={[['Días a descontar', fmtFalta(diasDto)], ['Atraso a descontar', atrasoTxt], ['Horas extra a pagar', `${fmtHHMM(heMin)} h`], ['Ajustes de RR.HH.', ajustes]]}
          onRevisar={() => { setAccion(null); cambiar('ver', 'marcaciones') }} onResponder={aResponder} onCerrar={() => setAccion(null)} onConfirmar={confirmarCierre} />
      )}
      {accion === 'reabrir' && <Reabrir periodo={periodo} regional={regional} onCerrar={() => setAccion(null)} />}
      {verHistorial && (
        <Modal titulo="Historial del período" Icono={History} onCerrar={() => setVerHistorial(false)}>
          <ul className="ap-traza">
            {[...pr.historial].reverse().map((h, i) => <li key={i}><strong>{h.texto}</strong> · {h.por} · {fmtCuando(h.cuando)}{h.motivo && <><br />Motivo: {h.motivo}</>}</li>)}
          </ul>
        </Modal>
      )}
    </div>
  )
}

function Reabrir({ periodo, regional, onCerrar }) {
  const ap = useAsistenciaPro()
  const [motivo, setMotivo] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  return (
    <Modal titulo="Reabrir período" Icono={LockOpen} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!motivo.trim()} onClick={() => setConfirmar(true)}>Reabrir</button></>}>
      <p style={{ margin: '0 0 12px', fontSize: 13 }}>{periodo.nombre} de {regional?.nombre} vuelve a revisión. Si la planilla ya se calculó con este resumen, habrá que volver a calcularla.</p>
      <Campo label="Motivo"><textarea className="pl-input ap-textarea" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Llegó un permiso tarde, había una marcación mal cargada, etc." /></Campo>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={LockOpen} zIndex={1100} titulo="¿Reabrir el período?"
          descripcion="Vuelve a «En revisión». Queda en el historial con tu nombre y el motivo."
          textoConfirmar="Sí, reabrir" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.reabrir(periodo.id, regional.id, motivo.trim()); onCerrar() }} />
      )}
    </Modal>
  )
}

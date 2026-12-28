import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, Clock, Paperclip, Plus, Search, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import ConfirmarAccionModal from '../../components/layout/ConfirmarAccionModal'
import { mesDeReferencia, sumarMeses } from '../../data/remuneracion/bonosEmpresa'
import { FORMAS_INTERES, cronograma, cuotaDelMes, cuotasDeAntes, interesDeFabrica, interesTotal, pagadoPorPlanilla, saldoDe, totalDeDeuda, estadoPrestamo } from '../../data/remuneracion/descuentosEmpresa'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { redondear } from '../../data/remuneracion/redondeo'
import { ahora, diaLocal, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import { usePeriodos, usePrestamos } from './useRemuneracion'
import { Barrita, Paginacion, Persona, Segmentado, bs, num, sinTildes, usePaginado, usePersonasConUbicacion, pisoDeMeses } from './bonosComunes'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto, lugarTxt, useCategorias } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { CaminoAprobacion } from './aprobacionSolicitud'
import { avanzar, conCadena, useResolverCadena } from './useAprobacionSolicitud'
import { PorResolver } from './PorResolver'
import { Interruptor } from './EditorBono'
import './remuneracion.css'

/* DESCUENTOS › PRÉSTAMOS (20/10/2026; HTML «Descuentos · Ejemplo de diseño», v1 a v7).

   Lo que la empresa le prestó a cada persona, en cuotas que se descuentan solas de la planilla.
   Cada préstamo es de una persona, con su cronograma, su saldo, el pago adelantado (acorta el
   préstamo o baja la cuota) y la cancelación. La categoría es siempre «Préstamos».

   LO PAGADO NO SE ESCRIBE: sale de las planillas aprobadas (cada fila congela su cuota aplicada)
   y de los pagos adelantados. Si una cuota llega topada por el 20 %, lo que faltó se suma a la del
   mes siguiente y el préstamo queda «con cuota incompleta».

   EL INTERÉS Y LA APROBACIÓN (03/11/2026, P3 y P4). Cada préstamo guarda su interés (la forma y la
   tasa de Descuentos › Configuración, que se pueden cambiar al registrarlo) y, si la empresa configuró
   una cadena, queda «Por aprobar» hasta que la recorre: mientras tanto no se descuenta.

   LOS QUE VIENEN DE ANTES DE SOULY (17/12/2026, aviso 30; punto 2 de las preguntas de TI, HTML
   «Respuesta a TI · Punto 2 · Tres flujos en maqueta», flujo C). En «Nuevo préstamo», el interruptor
   «Viene de antes de Souly»: se escribe el total y lo ya pagado (o directamente lo que falta), las
   cuotas que faltan y, si se sabe, cuántas se pagaron. Se guarda como un préstamo por lo que falta,
   sin interés nuevo y sin cadena de aprobación; las cuotas ya pagadas solo numeran («3 de 5»). El
   cálculo de cada mes no cambia. Cuotas distintas a mano y el préstamo completo con su historia
   (flujo B) quedan para más adelante. */
const deAntesTxt = pr => {
  const a = pr.deAntes
  if (!a) return ''
  const partes = [a.total > 0 ? `total Bs ${bs(a.total)}` : '', a.pagado > 0 ? `ya pagado Bs ${bs(a.pagado)}` : '', cuotasDeAntes(pr) ? `${cuotasDeAntes(pr)} ${cuotasDeAntes(pr) === 1 ? 'cuota pagada' : 'cuotas pagadas'}` : ''].filter(Boolean)
  return partes.join(' · ')
}
const pctTxt = n => String(n).replace('.', ',')
const interesTxt = i => (!i || i.forma === 'no' || !(Number(i.tasa) > 0) ? 'Sin interés' : `${pctTxt(i.tasa)} % ${FORMAS_INTERES[i.forma].corto}`)

const fechaCorta = iso => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10).split('-').reverse().join('/') : '')

/* Lo pagado por planilla de un préstamo, mes por mes, y en total. */
function usePagosPorPlanilla() {
  const [periodos] = usePeriodos()
  return useMemo(() => {
    const aprobadas = aprobadasDe(periodos)
    const porMes = new Map()
    for (const [per, filas] of aprobadas) for (const r of filas) for (const x of r.descEmpresa || []) {
      if (!x.deuda) continue
      porMes.set(`${x.deuda}|${per}`, { aplicado: x.aplicado, programado: x.programado })
    }
    return { total: pagadoPorPlanilla(aprobadas, '9999-12'), porMes }
  }, [periodos])
}

/* El estado de un préstamo hoy: `estadoPrestamo` (descuentosEmpresa.js), compartido con la app del celular. */
const estadoDe = estadoPrestamo

export default function Prestamos() {
  const navigate = useNavigate()
  const [prestamos] = usePrestamos()
  const [periodos] = usePeriodos()
  const { items } = usePersonasConUbicacion()
  const pagos = usePagosPorPlanilla()
  const [filtro, setFiltro] = useState('activos')
  const [busca, setBusca] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const ref = mesDeReferencia(periodos)
  const filas = useMemo(() => prestamos.map(pr => {
    const pagado = pagos.total.get(`p:${pr.id}`) || 0
    const it = items.find(x => x.persona.id === pr.personaId)
    return { pr, it, pagado, saldo: saldoDe(pr, pagado), cuota: cuotaDelMes(pr, ref, pagado), plan: cronograma(pr), estado: estadoDe(pr, pagado, ref) }
  }), [prestamos, pagos, items, ref])
  const activos = filas.filter(x => !['cancelado', 'porAprobar', 'rechazado'].includes(x.estado.k))
  const porAprobar = filas.filter(x => x.estado.k === 'porAprobar')
  const cuenta = k => activos.filter(x => x.estado.k === k).length
  const base = { activos, porAprobar, incompleta: activos.filter(x => x.estado.k === 'incompleta'), termina: activos.filter(x => x.estado.k === 'termina'), cancelados: filas.filter(x => x.estado.k === 'cancelado' || x.estado.k === 'rechazado') }[filtro]
  const lista = base.filter(x => !busca || sinTildes(x.it?.persona.name).includes(sinTildes(busca)) || sinTildes(x.it?.persona.ficha?.['1.11']).includes(sinTildes(busca)))
    .sort((a, b) => (a.estado.k === 'incompleta' ? -1 : 0) - (b.estado.k === 'incompleta' ? -1 : 0) || (a.it?.persona.name || '').localeCompare(b.it?.persona.name || ''))
  const pag = usePaginado(lista, 10, `${filtro}|${busca}`)

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Préstamos</h1>
          <p className="pl-subtitle">Lo que la empresa le prestó a cada persona, en cuotas que se descuentan solas de la planilla. Cada préstamo es de una persona, con su cronograma y su saldo.</p>
        </div>
        <button className="pl-btn-save" onClick={() => setNuevo(true)}><Plus size={14} /> Nuevo préstamo</button>
      </div>
      <PorResolver pantalla="prestamos" />
      {!prestamos.length ? (
        <div className="sec-card"><EmptyState icon={Plus} title="Todavía no hay préstamos" description="Registre el primero con su capital, sus cuotas y la autorización firmada. La cuota se descuenta sola cada mes." actionLabel="Nuevo préstamo" onAction={() => setNuevo(true)} /></div>
      ) : (<>
        <div className="bc-resumen dc-resumen-4">
          <div><span className="bc-r-num">{num(activos.length)}</span><span className="bc-r-lbl">préstamos activos</span></div>
          <div><span className="bc-r-num">Bs {bs(activos.reduce((a, x) => a + totalDeDeuda(x.pr), 0))}</span><span className="bc-r-lbl">prestados</span></div>
          <div><span className="bc-r-num">Bs {bs(activos.reduce((a, x) => a + x.saldo, 0))}</span><span className="bc-r-lbl">saldo por cobrar</span></div>
          <div><span className="bc-r-num">Bs {bs(activos.reduce((a, x) => a + (x.cuota?.monto || 0), 0))}</span><span className="bc-r-lbl">cuotas de {nombreMes(ref).replace(' de ', ' ')}</span></div>
        </div>
        <div className="bc-barra">
          <div className="bc-filtros">
            {[['activos', 'Activos', activos.length], ...(porAprobar.length ? [['porAprobar', 'Por aprobar', porAprobar.length]] : []), ['incompleta', 'Con cuota incompleta', cuenta('incompleta')], ['termina', 'Terminan este mes', cuenta('termina')], ['cancelados', 'Cancelados o rechazados', filas.filter(x => x.estado.k === 'cancelado' || x.estado.k === 'rechazado').length]].map(([k, t, n]) => (
              <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
            ))}
          </div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o CI" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr><th>Colaborador</th><th className="n">Capital</th><th>Cuotas</th><th className="n">Cuota de {nombreMes(ref).split(' ')[0]}</th><th className="n">Saldo</th><th>Estado</th><th><span className="bc-sr">Abrir</span></th></tr></thead>
            <tbody>
              {pag.visibles.map(x => {
                const pagadas = x.plan.filter(c => c.per < ref).length + cuotasDeAntes(x.pr)
                const enTotal = x.plan.length + cuotasDeAntes(x.pr)
                const abrir = () => navigate(`/remuneracion/descuentos/prestamos/${x.pr.id}`)
                return (
                  <tr key={x.pr.id} className="bc-fila" onClick={abrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && abrir()}>
                    <td>{x.it ? <Persona persona={x.it.persona} sub={`${x.it.puesto?.nombre || x.it.persona.cargo || ''}${x.pr.deAntes ? ' · viene de antes de Souly' : ''}`} /> : `#${x.pr.personaId}`}</td>
                    <td className="n">{bs(totalDeDeuda(x.pr))}</td>
                    <td><span className="dc-cuotas"><Barrita pct={enTotal ? Math.min(100, (pagadas + (x.cuota ? 1 : 0)) / enTotal * 100) : 0} ancho={64} />{x.cuota ? `${x.cuota.nro} de ${x.cuota.de}` : `${enTotal} cuotas`}</span></td>
                    <td className="n">{x.cuota ? bs(x.cuota.monto) : '—'}</td>
                    <td className="n"><b>{bs(x.saldo)}</b></td>
                    <td><span className={`rm-chip ${x.estado.c}`}>{x.estado.t}</span></td>
                    <td className="bc-ir"><ChevronRight size={16} /></td>
                  </tr>
                )
              })}
              {!lista.length && <tr><td colSpan={7} className="bc-vacio">Ningún préstamo con este filtro.</td></tr>}
            </tbody>
          </table>
          <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {num(lista.length)} · primero los que tienen una cuota incompleta</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
        </div>
      </>)}
      {nuevo && <VentanaPrestamo onCerrar={() => setNuevo(false)} onGuardado={pr => navigate(`/remuneracion/descuentos/prestamos/${pr.id}`)} />}
    </div>
  )
}

/* ── UN PRÉSTAMO ─────────────────────────────────────────────────────────────────────────────── */
export function Prestamo() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const [prestamos, setPrestamos] = usePrestamos()
  const [periodos] = usePeriodos()
  const { items } = usePersonasConUbicacion()
  const { cats } = useCategorias()
  const pagos = usePagosPorPlanilla()
  const [verTodo, setVerTodo] = useState(false)
  const [monto, setMonto] = useState('')
  const [fecha, setFecha] = useState(() => diaLocal())
  const [modo, setModo] = useState('acorta')
  const [cancelando, setCancelando] = useState(false)
  const archivoResp = useRef(null)
  const pr = prestamos.find(x => x.id === id)
  const ref = mesDeReferencia(periodos)
  if (!pr) return <div className="content-scroll"><p>Ese préstamo no existe. <button className="bc-link" onClick={() => navigate('/remuneracion/descuentos/prestamos')}>Volver a préstamos</button></p></div>

  const it = items.find(x => x.persona.id === pr.personaId)
  const pagado = pagos.total.get(`p:${pr.id}`) || 0
  const saldo = saldoDe(pr, pagado)
  const plan = cronograma(pr)
  const estado = estadoDe(pr, pagado, ref)
  const lugar = cats.find(c => c.id === 'prestamos')?.lugar || 1
  const m = Number(String(monto).replace(',', '.')) || 0
  const simulado = m > 0 ? cronograma({ ...pr, pagos: [...(pr.pagos || []), { monto: m, fecha, modo }] }) : null
  const cambiar = (fn, que, quien = currentUser.name) => setPrestamos(prev => prev.map(x => (x.id === pr.id ? { ...fn(x), historial: [{ cuando: ahora(), quien, que }, ...(x.historial || [])] } : x)))
  const aprobarPaso = (quien, nota) => {
    const { cambios, fin } = avanzar(pr, quien, nota)
    const paso = pr.aprobacion.pasos[pr.aprobacion.actual]
    cambiar(x => ({ ...x, ...cambios, ...(fin ? { estado: 'activo' } : {}) }), `Aprobó «${paso.nombre}»${fin ? ': el préstamo queda listo para desembolsar' : ''}${nota ? ` (${nota})` : ''}`, quien)
  }
  const rechazar = (quien, motivo) => cambiar(x => ({ ...x, estado: 'rechazado', rechazo: { quien, motivo, cuando: ahora() } }), `Rechazó el préstamo: ${motivo}`, quien)
  const conInteres = interesTotal(pr) > 0
  const registrarPago = () => {
    cambiar(x => ({ ...x, pagos: [...(x.pagos || []), { id: `pg${Date.now().toString(36)}`, monto: m, fecha, modo }] }),
      `Registró un pago adelantado de Bs ${bs(m)} (${modo === 'acorta' ? 'acorta el préstamo' : 'baja la cuota'})`)
    setMonto('')
  }
  const cancelar = () => {
    cambiar(x => ({ ...x, pagos: [...(x.pagos || []), { id: `pg${Date.now().toString(36)}`, monto: saldo, fecha, modo: 'acorta' }], estado: 'cancelado' }), `Canceló el saldo: Bs ${bs(saldo)}`)
    setCancelando(false)
  }
  const filasPlan = plan.map(c => {
    const pg = pagos.porMes.get(`p:${pr.id}|${c.per}`)
    return { ...c, aplicado: pg?.aplicado, estado: pg ? (pg.aplicado + 0.005 < pg.programado ? 'incompleta' : 'pagada') : c.per === ref && pr.estado === 'activo' ? 'proxima' : c.per < ref ? 'sinPlanilla' : 'pendiente' }
  })
  const visiblesPlan = verTodo || filasPlan.length <= 6 ? filasPlan : [...filasPlan.slice(0, 3), null, filasPlan[filasPlan.length - 1]]
  const CH = { pagada: ['aprobada', 'Pagada'], incompleta: ['revision', 'Incompleta'], proxima: ['revision', 'Próxima'], pendiente: ['borrador', 'Pendiente'], sinPlanilla: ['borrador', 'Sin planilla aprobada'], antes: ['aprobada', 'Pagada antes de Souly'] }
  const nAntes = cuotasDeAntes(pr)

  return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate('/remuneracion/descuentos/prestamos')}><ChevronLeft size={15} /> Préstamos</button>
      <div className="pl-header" style={{ marginTop: 4 }}>
        <div>
          <h1 className="pl-title">Préstamo de {it?.persona.name || `#${pr.personaId}`}</h1>
          <p className="pl-subtitle">{it?.puesto?.nombre || it?.persona.cargo}{pr.deAntes ? ` · viene de antes de Souly${pr.registrado ? `, registrado el ${fechaCorta(pr.registrado)}` : ''}` : pr.otorgado ? ` · otorgado el ${fechaCorta(pr.otorgado)}` : ''}{pr.motivo ? ` · ${pr.motivo}` : ''}</p>
        </div>
        <span className={`rm-chip ${estado.c}`}>{estado.t}</span>
      </div>
      <div className="bc-resumen dc-resumen-4">
        {pr.deAntes ? <div><span className="bc-r-num">Bs {bs(Number(pr.capital) || 0)}</span><span className="bc-r-lbl">lo que faltaba al llegar a Souly{deAntesTxt(pr) ? ` (${deAntesTxt(pr)})` : ''}</span></div>
          : <div><span className="bc-r-num">Bs {bs(Number(pr.capital) || 0)}</span><span className="bc-r-lbl">capital{conInteres ? ` + Bs ${bs(interesTotal(pr))} de interés (${interesTxt(pr.interes)})` : ''}</span></div>}
        <div><span className="bc-r-num">{plan.length} <small>× Bs {bs(plan[0]?.cuota || 0)}</small></span><span className="bc-r-lbl">{cuotasDeAntes(pr) && plan.length ? `cuotas (${plan[0].nro} a ${plan[plan.length - 1].nro} de ${plan[0].de}), ` : 'cuotas, '}desde {nombreMes(pr.desde)}</span></div>
        <div><span className="bc-r-num">Bs {bs(saldo)}</span><span className="bc-r-lbl">saldo</span></div>
        <div><span className="bc-r-num">{plan.length ? nombreMes(plan[plan.length - 1].per).replace(' de ', ' ') : '—'}</span><span className="bc-r-lbl">última cuota</span></div>
      </div>
      <div className="bc-form">
        <div className="bc-form-col">
          <CaminoAprobacion sol={pr} textoFin="Listo para desembolsar" onAprobar={aprobarPaso} onRechazar={rechazar} />
          <section className="bc-bloque">
            <h2>Cronograma</h2>
            <div className="bc-tabla-x">
              <table className="bc-tb dc-tb-chica">
                <thead><tr><th>Cuota</th><th>Mes</th>{conInteres && <><th className="n">Capital</th><th className="n">Interés</th></>}<th className="n">Programado</th><th className="n">Aplicado</th><th>Estado</th></tr></thead>
                <tbody>
                  {pr.deAntes && (nAntes > 0 || pr.deAntes.pagado > 0) && (
                    <tr className="dc-fila-antes"><td>{nAntes > 1 ? `1 a ${nAntes} de ${nAntes + plan.length}` : nAntes === 1 ? `1 de ${1 + plan.length}` : '—'}</td><td>antes de Souly</td>{conInteres && <><td className="n">—</td><td className="n">—</td></>}<td className="n">{pr.deAntes.pagado > 0 ? bs(pr.deAntes.pagado) : '—'}</td><td className="n">—</td><td><span className={`rm-chip ${CH.antes[0]}`}>{CH.antes[1]}</span></td></tr>
                  )}
                  {visiblesPlan.map((c, i) => c ? (
                    <tr key={c.per}><td>{c.nro} de {c.de}</td><td>{nombreMes(c.per)}</td>{conInteres && <><td className="n">{bs(c.capital ?? c.cuota)}</td><td className="n">{bs(c.interes ?? 0)}</td></>}<td className="n">{bs(c.cuota)}</td><td className="n">{c.aplicado != null ? bs(c.aplicado) : '—'}</td><td><span className={`rm-chip ${CH[c.estado][0]}`}>{CH[c.estado][1]}</span></td></tr>
                  ) : <tr key={`mas${i}`}><td colSpan={conInteres ? 7 : 5} style={{ textAlign: 'center' }}><button type="button" className="bc-link" onClick={() => setVerTodo(true)}>Ver las {filasPlan.length - 4} cuotas del medio</button></td></tr>)}
                </tbody>
              </table>
            </div>
            <small className="bc-tenue">Si una cuota llega topada por el tope del mes, lo que falta se suma a la del mes siguiente. La última cuota se ajusta por los centavos.</small>
          </section>
          {!['cancelado', 'porAprobar', 'rechazado'].includes(estado.k) && (
            <section className="bc-bloque">
              <h2>Pago adelantado</h2>
              <small className="bc-tenue" style={{ marginTop: -6 }}>Cuando la persona paga por fuera de la planilla (en caja o por transferencia).</small>
              <div className="dc-dos">
                <label className="bc-campo"><span>Monto (Bs)</span><input type="number" min="0" max={saldo} step="0.01" value={monto} onChange={e => setMonto(e.target.value)} placeholder="1000" /></label>
                <label className="bc-campo"><span>Fecha</span><input type="date" value={fecha} onChange={e => setFecha(e.target.value)} /></label>
              </div>
              <div className="bc-campo">
                <span>Qué hace con el pago</span>
                <Segmentado opciones={[{ id: 'acorta', label: 'Acorta el préstamo' }, { id: 'baja', label: 'Baja la cuota' }]} valor={modo} onCambio={setModo} />
                <small>{modo === 'acorta' ? 'Se pagan las cuotas del final: el préstamo termina antes y las cuotas siguen iguales.' : 'El saldo se reparte en las cuotas que quedan: la cuota baja y el préstamo termina en la misma fecha.'}</small>
              </div>
              {simulado && m <= saldo && <p className="bc-leyenda"><Clock size={14} /> Saldo {bs(saldo)} → {bs(redondear(saldo - m))} · {modo === 'acorta' ? `termina en ${nombreMes(simulado[simulado.length - 1].per)}` : `cuota de Bs ${bs(simulado.find(c => c.per > String(fecha).slice(0, 7))?.cuota || 0)}`}</p>}
              {m > saldo && <p className="bc-asi-nota falta">El pago no puede pasar el saldo (Bs {bs(saldo)}). Para pagar todo, use «Cancelar todo el saldo».</p>}
              <div className="bc-acc">
                <button className="pl-btn-save" disabled={!(m > 0) || m > saldo} onClick={registrarPago}><Check size={14} /> Registrar el pago</button>
                <button className="pl-btn-cancel" onClick={() => setCancelando(true)}>Cancelar todo el saldo (Bs {bs(saldo)})</button>
              </div>
            </section>
          )}
        </div>
        <aside className="bc-asi">
          <span className="bc-ojo">Historial</span>
          <ul className="dc-hist">
            {(pr.historial || []).map((h, i) => <li key={i}><b>{fechaHora(h.cuando).split(' ')[0]}</b> {h.quien}: {h.que.charAt(0).toLowerCase() + h.que.slice(1)}</li>)}
            {[...pagos.porMes.entries()].filter(([k]) => k.startsWith(`p:${pr.id}|`)).map(([k, v]) => <li key={k}><b>{nombreMes(k.split('|')[1])}</b> planilla aprobada: Bs {bs(v.aplicado)}{v.aplicado + 0.005 < v.programado ? ` de ${bs(v.programado)} (topada)` : ''}</li>)}
            {!pr.historial?.length && <li className="bc-tenue">Sin movimientos todavía.</li>}
          </ul>
          {/* EL RESPALDO SE SUBE TAMBIÉN DESPUÉS (05/11/2026, HTML «Qué cambia fuera de Planillas» v2,
              comentario 7 de Israel: «solo que suban su respaldo es suficiente por el momento; ellos
              tendrán su plantilla»). La solicitud se firma después de aprobar (S1), así que se adjunta
              o se cambia desde acá y queda en el historial. La plantilla automática desde
              Documentación queda para otra etapa. */}
          <span className="bc-ojo">Respaldo</span>
          {pr.respaldo
            ? <div className="dc-adjunto"><Respaldo r={pr.respaldo} /><button type="button" className="bc-link-x" onClick={() => archivoResp.current?.click()}>Cambiar</button></div>
            : <div className="aq-sin-resp"><small className="bc-tenue">La solicitud o autorización firmada, con la plantilla de su empresa.</small><button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivoResp.current?.click()}><Paperclip size={13} /> Adjuntar</button></div>}
          <input ref={archivoResp} type="file" accept={ACEPTA_RESPALDO} hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const r = await leerAdjunto(f); if (r) cambiar(x => ({ ...x, respaldo: r }), `${pr.respaldo ? 'Cambió' : 'Adjuntó'} el respaldo: ${f.name}`) }} />
          {pr.aprobo && <p className="bc-tenue" style={{ fontSize: 12.5 }}>Aprobó: {pr.aprobo}</p>}
          <div className="bc-costo"><span>Entra al tope del mes</span><b>{lugarTxt(lugar)} en el orden</b><small>Se cambia en Configuración › Descuentos.</small></div>
          <p className="bc-tenue" style={{ fontSize: 12.5 }}>Si la persona se va con saldo, se avisa en la baja (futura sección Movimientos); lo que se hace lo define el procedimiento de finiquito (por confirmar).</p>
        </aside>
      </div>
      {cancelando && <ConfirmarAccionModal icono={Check} titulo="Cancelar todo el saldo" descripcion={`Se registra un pago de Bs ${bs(saldo)} el ${fechaCorta(fecha)} y el préstamo queda cancelado: no se descuentan más cuotas.`} textoConfirmar="Cancelar el saldo" onConfirmar={cancelar} onCancelar={() => setCancelando(false)} />}
    </div>
  )
}

/* ── NUEVO PRÉSTAMO ──────────────────────────────────────────────────────────────────────────── */
function VentanaPrestamo({ onCerrar, onGuardado }) {
  const { currentUser } = useUser()
  const [, setPrestamos] = usePrestamos()
  const { config } = useCategorias()
  const fabrica = interesDeFabrica(config)
  const [tasa, setTasa] = useState(String(fabrica.tasa))
  const resolver = useResolverCadena()
  const [periodos] = usePeriodos()
  const { piso } = pisoDeMeses(periodos, mesDeReferencia(periodos))
  const [personaId, setPersonaId] = useState(null)
  const [capital, setCapital] = useState('')
  const [cuotas, setCuotas] = useState('12')
  const [desde, setDesde] = useState(piso)
  const [motivo, setMotivo] = useState('')
  const [aprobo, setAprobo] = useState('')
  const [respaldo, setRespaldo] = useState(null)
  // Viene de antes de Souly (aviso 30): el total y lo ya pagado, o directamente lo que falta.
  const [deAntes, setDeAntes] = useState(false)
  const [total, setTotal] = useState('')
  const [pagadoAntes, setPagadoAntes] = useState('')
  const [faltaManual, setFaltaManual] = useState(null)
  const [yaPagadas, setYaPagadas] = useState('')
  const archivo = useRef(null)
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])
  const numero = v => Number(String(v).replace(',', '.')) || 0
  const tot = numero(total)
  const pag = numero(pagadoAntes)
  const faltaCalc = tot > 0 ? redondear(Math.max(0, tot - pag)) : 0
  const c = deAntes ? (faltaManual != null ? numero(faltaManual) : faltaCalc) : numero(capital)
  const n = Math.max(1, Math.min(60, parseInt(cuotas, 10) || 1))
  const ya = Math.max(0, Math.min(60, parseInt(yaPagadas, 10) || 0))
  const t = numero(tasa)
  const interes = deAntes ? { forma: 'no', tasa: 0 } : { forma: fabrica.forma, tasa: t }
  const falta = !personaId ? 'Elija a la persona'
    : deAntes ? (tot > 0 && pag >= tot ? 'Lo ya pagado tiene que ser menor que el total' : !(c > 0) ? 'Escriba el total y lo ya pagado, o lo que falta' : null)
    : !(c > 0) ? 'Escriba el capital' : fabrica.forma !== 'no' && !(t >= 0 && t <= 20) ? 'La tasa va entre 0 y 20 %' : null
  const meses = Array.from({ length: 13 }, (_, i) => sumarMeses(piso, i))
  const datos = { capital: c, cuotas: n, desde, interes, pagos: [], ...(deAntes ? { deAntes: { cuotas: ya } } : {}) }
  const plan = c > 0 ? cronograma(datos) : []
  // Uno que viene de antes ya estaba aprobado: no recorre la cadena.
  const pasos = personaId && !deAntes ? resolver(personaId) : []
  const numeracion = deAntes && ya && plan.length ? ` (cuotas ${plan[0].nro} a ${plan[plan.length - 1].nro} de ${plan[0].de})` : ''
  function guardar() {
    const hoy = diaLocal()
    const antesTxt = [tot > 0 ? `total Bs ${bs(tot)}` : '', pag > 0 ? `ya pagado Bs ${bs(pag)}` : ''].filter(Boolean).join(', ')
    const que = deAntes
      ? `Registró un préstamo que viene de antes de Souly${antesTxt ? ` (${antesTxt})` : ''}: faltan Bs ${bs(c)} en ${n} cuotas${numeracion}, sin interés nuevo y sin aprobación${respaldo ? '. Adjuntó la autorización' : ''}`
      : `Registró el préstamo: Bs ${bs(c)} en ${n} cuotas${fabrica.forma !== 'no' ? `, ${interesTxt(interes)}` : ''}${respaldo ? '. Adjuntó la autorización' : ''}${pasos.length ? `. Queda por aprobar: ${pasos.map(x => x.nombre).join(' → ')}` : ''}`
    const pr = { id: `pr${Date.now().toString(36)}`, personaId, capital: c, cuotas: n, desde, motivo: motivo.trim(), aprobo: deAntes ? '' : aprobo.trim(), respaldo, pagos: [], interes,
      ...(deAntes ? { otorgado: null, registrado: hoy, deAntes: { total: tot > 0 ? tot : null, pagado: pag > 0 ? pag : null, cuotas: ya } } : { otorgado: hoy }),
      ...conCadena(pasos, 'activo', currentUser.name),
      historial: [{ cuando: ahora(), quien: currentUser.name, que }] }
    setPrestamos(prev => [...(prev || []), pr])
    onGuardado?.(pr)
    onCerrar()
  }
  const ultima = plan[plan.length - 1]
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Nuevo préstamo" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Nuevo préstamo</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
          <Interruptor activo={deAntes} onCambio={setDeAntes} titulo="Viene de antes de Souly" ayuda="Ya estaba aprobado y tiene cuotas pagadas antes de usar Souly. Se registra lo que falta." />
          {deAntes ? (<>
            <div className="dc-dos">
              <label className="bc-campo"><span>Total del préstamo (Bs) <em>con interés, si tiene</em></span><input type="number" min="0" step="0.01" value={total} onChange={e => { setTotal(e.target.value); setFaltaManual(null) }} placeholder="845" /></label>
              <label className="bc-campo"><span>Ya pagado antes de Souly (Bs)</span><input type="number" min="0" step="0.01" value={pagadoAntes} onChange={e => { setPagadoAntes(e.target.value); setFaltaManual(null) }} placeholder="245" /></label>
            </div>
            <div className="dc-dos">
              <label className="bc-campo"><span>Lo que falta (Bs)</span><input type="number" min="0" step="0.01" value={faltaManual ?? (faltaCalc > 0 ? String(faltaCalc) : '')} onChange={e => setFaltaManual(e.target.value)} placeholder="600" /><small>Lo calcula Souly: el total menos lo pagado. Si solo sabe lo que falta, escríbalo aquí.</small></label>
              <label className="bc-campo"><span>Cuotas que faltan</span><input type="number" min="1" max="60" value={cuotas} onChange={e => setCuotas(e.target.value)} /></label>
            </div>
            <div className="dc-dos">
              <label className="bc-campo"><span>Próxima cuota en</span><select value={desde} onChange={e => setDesde(e.target.value)}>{meses.map(x => <option key={x} value={x}>{nombreMes(x)}</option>)}</select></label>
              <label className="bc-campo"><span>Cuotas ya pagadas <em>opcional</em></span><input type="number" min="0" max="60" value={yaPagadas} onChange={e => setYaPagadas(e.target.value)} placeholder="2" /><small>Solo para numerar: «cuota 3 de 5».</small></label>
            </div>
          </>) : (<>
            <div className="dc-dos">
              <label className="bc-campo"><span>Capital (Bs)</span><input type="number" min="0" step="0.01" value={capital} onChange={e => setCapital(e.target.value)} placeholder="6000" /></label>
              <label className="bc-campo"><span>Cuotas</span><input type="number" min="1" max="60" value={cuotas} onChange={e => setCuotas(e.target.value)} /></label>
            </div>
            <div className="dc-dos">
              <label className="bc-campo"><span>Primera cuota en</span><select value={desde} onChange={e => setDesde(e.target.value)}>{meses.map(x => <option key={x} value={x}>{nombreMes(x)}</option>)}</select></label>
              {pasos.length ? <div className="bc-campo"><span>Aprobación</span><small>La define Configuración › Descuentos.</small></div>
                : <label className="bc-campo"><span>Aprobó <em>opcional</em></span><input value={aprobo} onChange={e => setAprobo(e.target.value)} placeholder="Gerencia General" /></label>}
            </div>
          </>)}
          <label className="bc-campo"><span>Motivo <em>opcional</em></span><input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Gastos médicos" maxLength={120} /></label>
          <div className="bc-campo">
            <span>Solicitud o autorización firmada <em>opcional · también se adjunta después</em></span>
            {respaldo ? <div className="dc-adjunto"><Respaldo r={respaldo} /><button type="button" className="bc-link-x" onClick={() => setRespaldo(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={async e => { const f = e.target.files?.[0]; if (f) setRespaldo(await leerAdjunto(f)); e.target.value = '' }} />
          </div>
          {!deAntes && fabrica.forma !== 'no' && (
            <div className="dc-dos">
              <div className="bc-campo"><span>Interés</span><b style={{ fontSize: 13.5 }}>{FORMAS_INTERES[fabrica.forma].label}</b><small>Lo define Configuración › Descuentos.</small></div>
              <label className="bc-campo"><span>Tasa {fabrica.forma === 'mensual' ? 'mensual' : ''} (%)</span><input type="number" min="0" max="20" step="0.1" value={tasa} onChange={e => setTasa(e.target.value)} /><small>De fábrica, {pctTxt(fabrica.tasa)} %. Se puede cambiar en este préstamo.</small></label>
            </div>
          )}
          {c > 0 && <p className="bc-leyenda"><Clock size={14} /> {plan.length} {plan.length === 1 ? 'cuota' : 'cuotas'} de Bs {bs(plan[0]?.cuota || redondear(c / n))}{ultima && plan.length > 1 && ultima.cuota !== plan[0].cuota ? ` (la última de Bs ${bs(ultima.cuota)}, por los centavos)` : ''}, de {nombreMes(desde)} a {nombreMes(ultima?.per || sumarMeses(desde, n - 1))}{numeracion}{!deAntes && interesTotal(datos) > 0 ? ` · Bs ${bs(c)} de capital + Bs ${bs(interesTotal(datos))} de interés` : ''}.</p>}
          {deAntes && <p className="bc-leyenda"><Check size={14} /> Sin interés nuevo (si tenía, ya va dentro de lo que falta) y sin aprobación: ya estaba aprobado antes de Souly.</p>}
          {pasos.length > 0 && <p className="bc-leyenda"><Check size={14} /> Queda por aprobar: {pasos.map(x => (x.tipo === 'jefe' ? `${x.nombre} (${x.quien})` : x.nombre)).join(' → ')}. Mientras tanto no se descuenta.</p>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> Guardar préstamo</button>
        </div>
      </div>
    </div>
  )
}

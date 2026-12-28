import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Check, ChevronRight, Circle, DoorOpen, Download, FileSpreadsheet, Info, Paperclip, Plus, Printer, Settings, Undo2 } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import {
  ART16, DIAS_PLAZO_FINIQUITO, ESTADOS_RETIRO, MOTIVOS, PASOS_RETIRO, RC_VACACION, REQUISITOS_CARPETA, REQUISITOS_NO_APLICAN,
  calcularFiniquito, normalizarConfigRetiros, congeladoRetiro, diasHasta, diasParaFiniquito, diasParaFiniquitoTxt, esContrato, esForzoso, fechaTxt, mesesDelPromedio, nombreMotivo, plazoRetiro, plazoTxt, tiempoTrabajado, tiempoTxt,
} from '../../data/remuneracion/retiros'
import { conceptosDeFila, datosFiniquito, excelFormulario, imprimirFormulario, mesTxt, nombreArchivo, promedioPorConcepto } from '../../data/remuneracion/formularioMinisterio'
import { enLetras } from '../../data/remuneracion/boletas'
import { estadoVac, vacacionAlRetiro } from '../../data/remuneracion/vacaciones'
import { DIAS_PLAZO_QUINQUENIO } from '../../data/remuneracion/quinquenios'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { saldoDe } from '../../data/remuneracion/descuentosEmpresa'
import { cadenaDe, puedeAprobar } from '../../data/remuneracion/aprobacion'
import { ahora, diaLocal, fechaHora, nombreMesCorto } from '../../data/remuneracion/periodos'
import { SMN_INICIAL, smnVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useAguinaldos, useCadena, useConfigRetiros, useConfigVacaciones, useMaternidad, usePeriodos, usePrestamos, useQuinquenios, useRetiros, useSmnHoy, useVacaciones } from './useRemuneracion'
import { ACEPTA_RESPALDO, BuscarPersona, leerAdjunto } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { Persona } from './bonosComunes'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'
import './finiquito.css'
import { TablaPaginada } from '../asistenciaPro/comunes'
import './vacaciones/vacaciones.css'

/* INDEMNIZACIÓN Y RETIRO › RETIROS Y FINIQUITOS.

   23/11/2026 (decisión D9 de Israel): el protocolo del retiro, en una sola página por retiro.
   08/12/2026: Israel aprobó la maqueta «Finiquito y quinquenio · Flujos mejorados» y pidió pasarla
   al prototipo. Lo que cambia:
     · NUEVE PASOS: aviso, revisar, último mes, el finiquito, aprobar, formulario y carpeta, pago,
       visado y cierre (`PASOS_RETIRO`).
     · REGISTRAR ES UNA PÁGINA ENTERA, sin ventana, con «Así quedaría»: el finiquito estimado mientras
       se llena. Souly revisa más cosas: la vacación programada después del último día (se anula al
       registrar: esos días se pagan en el finiquito), la planilla de aguinaldo y el quinquenio pedido.
     · EL FINIQUITO ORDENADO COMO EL FORMULARIO: II el promedio por concepto (A haber básico, B lo
       demás), III el promedio, C·D lo que recibe, E lo que se descuenta, V el líquido con su literal.
     · APROBAR CON LA CADENA de Parámetros › Aprobación, la misma de la planilla (decisión 4).
     · EL FORMULARIO DEL MINISTERIO en Excel (la plantilla real, llena) y en PDF, tres copias; y la
       CARPETA que pide la Jefatura para visar, con lo que Souly ya tiene marcado.
     · EL PAGO SE PREPARA ANTES DEL VISADO y queda pagado al subir el finiquito visado (decisión 6).
     · EL PLAZO: 15 días desde el último día, con cuenta regresiva y aviso a 7 (decisión 5). No frena.
     · VERSIONES: si el Ministerio observa, «Calcular otra versión» rehace el finiquito y guarda la
       anterior (decisión 9).
   Souly AVISA y no bloquea (Israel, 23/11). Todo cambio queda en el historial del retiro. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const bs0 = n => Math.round(n ?? 0).toLocaleString('es-ES', { useGrouping: 'always' })
const pl = (n, uno, varios) => `${n} ${Number(n) === 1 ? uno : varios}`
const nuevoId = () => `re${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const FORMAS = ['Cheque', 'Transferencia', 'Efectivo']
const EN_CURSO = ['avisado', 'borrador', 'revision', 'aprobado', 'pagoListo']
const pasoTxt = r => { const e = ESTADOS_RETIRO[r.estado]; return e?.paso && e.paso <= 9 ? `${e.paso} de 9 · ${e.t}` : e?.t || '' }

/* LO QUE SOULY REVISA. Solo avisa: nada frena. `extra` son las tres revisiones nuevas del 08/12. */
function revisar({ persona, fechaRetiro, motivo, maternidad, prestamos, aprobadas, movsVac, cfgVac, cfgRet, aguinaldos, quinquenios, retiroId }) {
  const out = []
  const ingreso = persona?.ficha?.['3.25']
  const t = tiempoTrabajado(ingreso, fechaRetiro)
  if (!ingreso) out.push({ tono: 'rojo', t: 'Falta la fecha de ingreso en su ficha: no se puede calcular el tiempo.' })
  else if (diasParaFiniquito(t, cfgRet) < 90) out.push({ tono: 'amarillo', t: `Trabajó ${diasParaFiniquitoTxt(t, cfgRet)}: con menos de 90 no corresponde finiquito. Se cobra lo del mes en la planilla. Si la empresa quiere, puede generarlo igual.` })
  else out.push({ tono: 'ok', t: `Trabajó ${tiempoTxt(t)}${t.a ? '' : ` (${diasParaFiniquitoTxt(t, cfgRet)})`}: corresponde finiquito (90 días o más).` })
  if (motivo && ART16.includes(Number(motivo))) out.push({ tono: 'amarillo', t: `Motivo ${motivo} (art. 16): no se pagan indemnización ni desahucio.` })
  if (motivo && esForzoso(motivo)) out.push({ tono: 'ok', t: 'Retiro forzoso: se pagan 3 promedios de desahucio.' })
  const emb = (maternidad || []).find(r => r.personaId === persona?.id && !r.cerrado && (!r.nacimiento || fechaRetiro <= `${Number(r.nacimiento.slice(0, 4)) + 1}${r.nacimiento.slice(4)}`))
  if (emb) out.push({ tono: 'rojo', t: 'Tiene inamovilidad (embarazo o lactancia registrados en Subsidios). Retirarla puede traer consecuencias legales para la empresa: Souly solo avisa, la decisión es suya.' })
  else out.push({ tono: 'ok', t: 'Sin embarazo ni lactancia registrados en Subsidios: no tiene inamovilidad.' })
  // La vacación programada DESPUÉS del último día: se anula al registrar y esos días se pagan en el finiquito.
  const futuras = vacacionesFuturas(movsVac, persona?.id, fechaRetiro, retiroId)
  if (futuras.length) out.push({ tono: 'amarillo', t: `Tiene ${futuras.length === 1 ? 'una vacación programada' : `${futuras.length} vacaciones programadas`} después de su último día (${futuras.map(m => `del ${fechaTxt(m.desde)}${m.hasta && m.hasta !== m.desde ? ` al ${fechaTxt(m.hasta)}` : ''}`).join(', ')}). Al registrar el retiro se anula${futuras.length === 1 ? '' : 'n'} y esos días se pagan en el finiquito.`, k: 'vacFuturas' })
  const pagado = new Map()
  for (const [, filas] of aprobadas) for (const r of filas) for (const x of r.descEmpresa || []) if (x.deuda) pagado.set(x.deuda, (pagado.get(x.deuda) || 0) + (x.aplicado || 0))
  const pr = (prestamos || []).filter(d => d.personaId === persona?.id && !['cancelado', 'anulado', 'rechazado'].includes(d.estado)).map(d => ({ d, saldo: saldoDe(d, pagado.get(d.id) || 0) })).filter(x => x.saldo > 0)
  if (pr.length) out.push({ tono: 'amarillo', t: `Tiene ${pr.length === 1 ? 'un préstamo' : `${pr.length} préstamos`} con saldo de Bs ${bs(pr.reduce((a, x) => a + x.saldo, 0))}. Solo se descuenta del finiquito si firmó una autorización que lo diga; si no, queda «Por resolver» en Descuentos.` })
  // El aguinaldo del año: si su planilla está en camino, sale de ella; si ya se pagó, no va dos veces.
  const ag = aguinaldos?.[fechaRetiro?.slice(0, 4)]
  if (ag && ['borrador', 'revision'].includes(ag.estado)) out.push({ tono: 'amarillo', t: `La planilla de aguinaldo ${fechaRetiro.slice(0, 4)} está ${ag.estado === 'borrador' ? 'en borrador' : 'en aprobación'}. Sale de esa planilla y cobra el aguinaldo en el finiquito: no se paga dos veces.` })
  else if (ag && ['aprobada', 'pagada'].includes(ag.estado)) out.push({ tono: 'amarillo', t: `El aguinaldo ${fechaRetiro.slice(0, 4)} ya se aprobó en su planilla: en el finiquito marque «Ya se pagó» para no pagarlo dos veces.` })
  const qq = (quinquenios || []).filter(q => q.personaId === persona?.id && ['solicitado', 'aprobado', 'pagoListo'].includes(q.estado))
  out.push(qq.length ? { tono: 'amarillo', t: `Tiene ${qq.length === 1 ? 'un quinquenio pedido' : 'quinquenios pedidos'} sin pagar (${qq.map(q => `del ${fechaTxt(q.desde)} al ${fechaTxt(q.hasta)}`).join(', ')}). Páguelo o anúlelo antes: si no, el finiquito no lo descuenta.` } : { tono: 'ok', t: 'No tiene un quinquenio pedido ni por pagar.' })
  const v = persona ? vacacionAlRetiro(persona, movsVac, fechaRetiro, cfgVac) : null
  if (v) out.push({ tono: 'ok', t: v.dias ? `Vacación: ${(cfgRet?.redondeoVac === 'ex' ? v.dias : Math.round(v.dias * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: cfgRet?.redondeoVac === 'ex' ? 5 : 2 })} días de su saldo (Vacaciones) van al finiquito.` : v.nota || 'Sin días de vacación pendientes.' })
  if (fechaRetiro) out.push({ tono: 'info', t: `Plazo de pago: hasta el ${fechaTxt(plazoRetiro({ fechaRetiro }))} (15 días desde el último día). Souly avisa, no frena.` })
  return out
}

function vacacionesFuturas(movs, personaId, fechaRetiro, retiroId) {
  if (personaId == null || !fechaRetiro) return []
  return (movs || []).filter(m => m.personaId === personaId && m.tipo === 'tomada' && (m.desde || '') > fechaRetiro && ['aprobada', 'confirmada', 'pendiente'].includes(estadoVac(m)) && m.anuladaPorRetiro !== retiroId)
}

export function Checks({ checks }) {
  return <ul className="re-checks">{checks.map(c => <li key={c.t} className={c.tono === 'info' ? '' : c.tono}>{c.tono === 'ok' ? <Check size={14} /> : c.tono === 'info' ? <Info size={14} /> : <AlertTriangle size={14} />}<span>{c.t}</span></li>)}</ul>
}

export default function Retiros() {
  const { id } = useParams()
  if (id === 'nuevo') return <NuevoRetiro />
  if (id === 'configuracion') return <ConfiguracionRetiros />
  return id ? <DetalleRetiro id={id} /> : <ListaRetiros />
}

/* ── LA LISTA ─────────────────────────────────────────────────────────────────────────────── */
function ListaRetiros() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const [retiros] = useRetiros()
  const [filtro, setFiltro] = useState('curso')
  const hoy = diaLocal()
  const persona = id => colaboradores.find(c => c.id === id)
  /* «Estimado» (Israel, 11/12): antes de calcular el borrador, la lista muestra en gris el mismo
     líquido que el detalle, para que RR.HH. vea cuánto va a necesitar. No se guarda: se recalcula. */
  const d = useDatosFiniquito()
  const [smnLista] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const faltanSueldos = r => d.mesesDe(r).some(m => m.de === 'falta')
  const estimado = r => { const p = persona(r.personaId); if (!p) return null; try { return calcular(d, p, r, smnVigenteEn(smnLista, r.fechaRetiro)?.valor || 0).aPagar } catch { return null } }
  const todos = [...(retiros || [])].sort((a, b) => (b.fechaRetiro || '').localeCompare(a.fechaRetiro || ''))
  const enCurso = todos.filter(r => EN_CURSO.includes(r.estado))
  const conPlazo = enCurso.filter(r => r.fechaRetiro <= hoy || r.estado !== 'avisado')
  const vencidos = conPlazo.filter(r => plazoRetiro(r) < hoy)
  const pronto = conPlazo.filter(r => plazoRetiro(r) >= hoy && plazoTxt(plazoRetiro(r), hoy).tono === 'ambar')
  const porPagar = enCurso.reduce((a, r) => a + (r.finiquito?.aPagar || 0), 0)
  const grupos = {
    curso: { t: 'En curso', l: enCurso }, pagados: { t: 'Pagados', l: todos.filter(r => r.estado === 'pagado') },
    sin: { t: 'Sin finiquito', l: todos.filter(r => r.estado === 'sinFiniquito') }, anulados: { t: 'Anulados', l: todos.filter(r => r.estado === 'anulado') }, todos: { t: 'Todos', l: todos },
  }
  const lista = grupos[filtro].l
  const nombre = r => persona(r.personaId)?.name?.split(' ').slice(0, 2).join(' ') || `#${r.personaId}`
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Retiros y finiquitos</h1>
          <p className="pl-subtitle">Cuando alguien se va: el aviso, lo que le corresponde, el finiquito, el formulario del Ministerio, el pago y el visado. Quien se retira ya no entra a las planillas siguientes.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link className="pl-btn-cancel" to="/remuneracion/retiros/configuracion"><Settings size={14} /> Configuración</Link>
          <button className="pl-btn-save" onClick={() => navigate('/remuneracion/retiros/nuevo')}><Plus size={14} /> Registrar un retiro</button>
        </div>
      </div>
      {!todos.length ? (
        <div className="sec-card"><EmptyState icon={DoorOpen} title="Todavía no hay retiros" description="Registre el aviso de retiro: Souly revisa qué le corresponde, lo saca de las planillas siguientes y arma el finiquito y el formulario del Ministerio." /></div>
      ) : (
        <>
          <div className="fq-kpis">
            <div><span>En curso</span><b>{enCurso.length}</b><small>de {pl(todos.length, 'retiro', 'retiros')}</small></div>
            <div><span>Por pagar</span><b>Bs {bs0(porPagar)}</b><small>finiquitos para aprobar o aprobados</small></div>
            <div className={vencidos.length ? 'rojo' : ''}><span>Pasó el plazo de pago</span><b>{vencidos.length}</b><small>{vencidos[0] ? `${nombre(vencidos[0])}: ${plazoTxt(plazoRetiro(vencidos[0]), hoy).t.toLowerCase()}` : 'Ninguno'}</small></div>
            <div className={pronto.length ? 'ambar' : ''}><span>Vencen en 7 días o menos</span><b>{pronto.length}</b><small>{pronto[0] ? `${nombre(pronto[0])}: ${plazoTxt(plazoRetiro(pronto[0]), hoy).t.toLowerCase()}` : 'Ninguno'}</small></div>
          </div>
          <div className="fq-pills">{Object.entries(grupos).map(([k, g]) => <button key={k} type="button" className={`sl-pill${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{g.t}{k !== 'todos' && <b>{g.l.length}</b>}</button>)}</div>
          <TablaPaginada lista={lista} clave={filtro} nombre="retiros" nombreUno="retiro">{enPagina => <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th>Colaborador</th><th>Se retira</th><th>Motivo</th><th>En qué va</th><th>Plazo de pago</th><th className="num">A pagar</th><th /></tr></thead>
              <tbody>
                {enPagina.map(r => {
                  const p = persona(r.personaId)
                  const pz = EN_CURSO.includes(r.estado) ? (r.estado === 'avisado' && r.fechaRetiro > hoy ? { t: `Desde el ${fechaTxt(r.fechaRetiro)}`, tono: '' } : plazoTxt(plazoRetiro(r), hoy)) : null
                  return (
                    <tr key={r.id} className="rm-clic" onClick={() => navigate(`/remuneracion/retiros/${r.id}`)}>
                      <td>{p ? <Persona persona={p} /> : `#${r.personaId}`}</td>
                      <td>{fechaTxt(r.fechaRetiro)}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 240 }}>{r.motivo} · {nombreMotivo(r.motivo)}</td>
                      <td className="fq-paso" style={{ whiteSpace: 'normal', maxWidth: 220 }}><span className={`rm-chip ${ESTADOS_RETIRO[r.estado]?.tono}`}>{pasoTxt(r)}</span></td>
                      <td>{pz ? <span className={`fq-plazo ${pz.tono}`}>{pz.t}</span> : r.estado === 'pagado' && r.visado?.fecha ? <span className="pll-tenue" style={{ fontSize: 12.5 }}>Visado el {fechaTxt(r.visado.fecha)}</span> : '—'}</td>
                      <td className="num">{r.finiquito?.aPagar != null ? bs(r.finiquito.aPagar) : ['avisado', 'borrador'].includes(r.estado) && faltanSueldos(r) ? <span className="pll-tenue" style={{ fontSize: 12.5 }} title="Faltan sueldos del promedio: escríbalos en el finiquito">faltan sueldos</span> : ['avisado', 'borrador'].includes(r.estado) && estimado(r) != null ? <span className="pll-tenue" title="Todavía no está aprobado: cambia si cambian los datos">{bs(estimado(r))} <small>estimado</small></span> : '—'}</td>
                      <td><ChevronRight size={15} /></td>
                    </tr>
                  )
                })}
                {!lista.length && <tr><td colSpan={7} className="pll-tenue" style={{ textAlign: 'center', padding: 18 }}>No hay retiros en «{grupos[filtro].t}».</td></tr>}
              </tbody>
            </table>
          </div>}</TablaPaginada>
          <p className="ag-nota">El plazo cuenta 15 días desde el último día de trabajo (lo que usa Salar; la norma, a confirmar con Fabiola). Souly avisa, no frena. «Por pagar» suma los finiquitos enviados a aprobar y los aprobados.</p>
        </>
      )}
    </div>
  )
}

/* LOS DATOS QUE NECESITA EL CÁLCULO, para registrar y para la página del retiro. */
function useDatosFiniquito() {
  const [cfg] = useConfigRetiros()
  const [quinquenios] = useQuinquenios()
  const [periodos] = usePeriodos()
  const [movsVac, setMovsVac] = useVacaciones()
  const [cfgVac] = useConfigVacaciones()
  const [maternidad] = useMaternidad()
  const [prestamos] = usePrestamos()
  const [aguinaldos] = useAguinaldos()
  const aprobadas = useMemo(() => aprobadasDe(periodos), [periodos])
  const config = normalizarConfigRetiros(cfg)
  const filaDe = (per, personaId) => (aprobadas.get(per) || []).find(x => x.persona?.id === personaId) || null
  /* Los 3 meses del promedio: de las planillas aprobadas; lo que falte, escrito a mano. */
  const mesesDe = r => mesesDelPromedio(r.fechaRetiro).map(per => {
    const f = filaDe(per, r.personaId)
    const manual = r.mesesManuales?.[per]
    return { per, monto: manual ?? f?.totalGanado ?? 0, de: manual != null ? 'escrito' : f ? 'planilla' : 'falta', conceptos: manual == null && f ? conceptosDeFila(f) : null }
  })
  const ultimaFila = r => [...mesesDelPromedio(r.fechaRetiro)].reverse().map(per => filaDe(per, r.personaId)).find(Boolean) || null
  return { config, quinquenios, aprobadas, movsVac, setMovsVac, cfgVac, maternidad, prestamos, aguinaldos, mesesDe, ultimaFila }
}

function calcular(d, p, r, smn, cambio = {}) {
  const rr = { ...r, ...cambio }
  const u = d.ultimaFila(rr)
  const netoMes = u ? u.totalGanado - (u.gestora || 0) - (u.solidario || 0) : 0
  const vac = vacacionAlRetiro(p, d.movsVac, rr.fechaRetiro, d.cfgVac)
  return calcularFiniquito({ persona: p, retiro: rr, promedioMeses: d.mesesDe(rr), quinquenios: d.quinquenios, diasVacacion: vac.dias, cfg: d.config, smn, netoMes })
}

/* ── REGISTRAR UN RETIRO: página entera, con «Así quedaría» ─────────────────────────────────── */
function NuevoRetiro() {
  const navigate = useNavigate()
  const { colaboradores } = useOnboardingData()
  const { currentUser } = useUser()
  const [retiros, setRetiros] = useRetiros()
  const d = useDatosFiniquito()
  const hoy = diaLocal()
  const [personaId, setPersonaId] = useState(null)
  const [aviso, setAviso] = useState(hoy)
  const [fechaRetiro, setFechaRetiro] = useState('')
  const [motivo, setMotivo] = useState('')
  const [carta, setCarta] = useState(null)
  const archivo = useRef(null)
  const smn = useSmnHoy(fechaRetiro || hoy)
  const p = colaboradores.find(c => c.id === personaId)
  const ya = personaId != null && (retiros || []).some(r => r.personaId === personaId && r.estado !== 'anulado')
  const listo = p && fechaRetiro && motivo
  const checks = listo ? revisar({ persona: p, fechaRetiro, motivo, maternidad: d.maternidad, prestamos: d.prestamos, aprobadas: d.aprobadas, movsVac: d.movsVac, cfgVac: d.cfgVac, cfgRet: d.config, aguinaldos: d.aguinaldos, quinquenios: d.quinquenios }) : []
  const borrador = listo ? { personaId, fechaRetiro, motivo: Number(motivo) } : null
  const est = borrador ? calcular(d, p, borrador, smn) : null
  const comoForzoso = borrador && !esForzoso(motivo) && est?.corresponde ? calcular(d, p, borrador, smn, { motivo: 10 }) : null
  const falta = personaId == null ? 'Elija a la persona' : ya ? 'Ya tiene un retiro registrado' : !fechaRetiro ? 'Escriba el último día de trabajo' : fechaRetiro < (p?.ficha?.['3.25'] || '') ? 'El último día es antes de su ingreso' : !motivo ? 'Elija el motivo' : null
  async function adjuntar(e) { const f = e.target.files?.[0]; e.target.value = ''; if (f) setCarta(await leerAdjunto(f)) }
  function guardar() {
    if (falta) return
    const id = nuevoId()
    const futuras = vacacionesFuturas(d.movsVac, personaId, fechaRetiro)
    const detalle = [`Último día el ${fechaTxt(fechaRetiro)} · motivo ${motivo} · ${nombreMotivo(motivo)}`]
    if (futuras.length) detalle.push(`Anuló ${futuras.length === 1 ? 'la vacación programada' : `${futuras.length} vacaciones programadas`} después del último día: esos días se pagan en el finiquito`)
    setRetiros(prev => [...(prev || []), { id, personaId, fechaAviso: aviso, fechaRetiro, motivo: Number(motivo), carta, estado: 'avisado', creado: ahora(), por: currentUser.name,
      historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Registró el aviso de retiro', detalle }] }])
    if (futuras.length) {
      const ids = new Set(futuras.map(m => m.id))
      d.setMovsVac(prev => (prev || []).map(m => (ids.has(m.id) ? { ...m, estado: 'anulada', anuladaPorRetiro: id, eventos: [...(m.eventos || []), { cuando: ahora(), que: 'Anulada', quien: currentUser.name, nota: `Se retira el ${fechaTxt(fechaRetiro)}: los días se pagan en el finiquito` }] } : m)))
    }
    navigate(`/remuneracion/retiros/${id}`)
  }
  const t = p?.ficha?.['3.25'] && fechaRetiro ? tiempoTrabajado(p.ficha['3.25'], fechaRetiro) : null
  return (
    <div className="content-scroll">
      <Link to="/remuneracion/retiros" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Retiros</Link>
      <div className="pl-header"><div><h1 className="pl-title">Registrar un retiro</h1><p className="pl-subtitle">Mientras llena, a la derecha está «Así quedaría»: el finiquito estimado. Lo que Souly revisa solo avisa: la decisión es de la empresa.</p></div></div>
      <div className="fq-nuevo">
        <div>
          <section className="cfg-card">
            <h2 className="cfg-tit">Quién se va</h2>
            <div className="bc-campo"><span>Colaborador</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
            {p && <p className="cfg-desc" style={{ margin: '8px 0 0' }}>Ingreso el {fechaTxt(p.ficha?.['3.25']) || '—'} (de su ficha){t ? ` · al último día: ${tiempoTxt(t)}` : ''}.</p>}
          </section>
          <section className="cfg-card">
            <h2 className="cfg-tit">El aviso</h2>
            <div className="fq-campos">
              <label className="bc-campo"><span>Fecha del aviso</span><input type="date" value={aviso} onChange={e => setAviso(e.target.value)} /></label>
              <label className="bc-campo"><span>Último día de trabajo</span><input type="date" value={fechaRetiro} onChange={e => setFechaRetiro(e.target.value)} /></label>
              <label className="bc-campo"><span>Motivo <em>catálogo del Ministerio</em></span>
                <select value={motivo} onChange={e => setMotivo(e.target.value)}><option value="">Elegir…</option>{MOTIVOS.map(m => <option key={m.c} value={m.c}>{m.c} · {m.t}</option>)}</select>
              </label>
            </div>
            {/* FECHAS AL REVÉS (Israel, 14/12/2026: «si no afecta los cálculos y es mejora de UX, está bien»):
                solo avisa, no frena. La fecha del aviso no entra en ninguna cuenta. */}
            {aviso && fechaRetiro && fechaRetiro < aviso && <p className="bc-aviso-chico" style={{ marginTop: 10 }}><AlertTriangle size={14} /><span>El último día ({fechaTxt(fechaRetiro)}) es antes de la fecha del aviso ({fechaTxt(aviso)}). ¿Es correcto? Puede pasar en un abandono o si el retiro se registra tarde. Si es un error de tipeo, corrija la fecha.</span></p>}
            <div className="bc-campo" style={{ marginTop: 10 }}>
              <span>Carta de renuncia <em>la pide el Ministerio para visar (requisito 8) · opcional</em></span>
              {carta ? <div className="dc-adjunto"><Respaldo r={carta} /><button type="button" className="bc-link-x" onClick={() => setCarta(null)}>Quitar</button></div>
                : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar</button>}
              <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
            </div>
          </section>
          {checks.length > 0 && <section className="cfg-card"><h2 className="cfg-tit">Lo que Souly revisó</h2><p className="cfg-desc">Solo avisa: la decisión es de la empresa.</p><Checks checks={checks} /></section>}
          {listo && (
            <section className="cfg-card">
              <h2 className="cfg-tit">El último mes</h2>
              <p className="cfg-desc" style={{ margin: 0 }}>Lo que trabajó en {nombreMesCorto(fechaRetiro.slice(0, 7))} (del 1 al {Number(fechaRetiro.slice(8, 10))}) va en la planilla de ese mes: cobra hasta su día y su fila dice «Se retira». Desde el mes siguiente ya no entra. {d.config.bonoProrrateo === false ? 'El bono de antigüedad va entero (Configuración).' : 'El bono de antigüedad se prorratea por sus días.'}</p>
            </section>
          )}
          <div className="fq-pie">
            <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || 'Listo para registrar.'}</span>
            <button className="pl-btn-cancel" onClick={() => navigate('/remuneracion/retiros')}>Cancelar</button>
            <button className="pl-btn-save" disabled={!!falta} onClick={guardar}>Registrar el retiro</button>
          </div>
        </div>
        <aside className="fq-lado">
          <section className="cfg-card">
            <h4>Así quedaría</h4>
            {!est ? <p className="cfg-desc" style={{ margin: 0 }}>Elija a la persona, el último día y el motivo.</p> : !(est.promedio > 0) ? (
              <div className="fq-estima">
                <p className="cfg-desc" style={{ margin: 0 }}>Todavía no se puede estimar: no hay planillas aprobadas de {est.meses.map(m => nombreMesCorto(m.per)).join(', ')} para el promedio. Registre el retiro y escriba esos sueldos en el paso «El finiquito».</p>
                {est.lineas.filter(l => l.k === 'vacacion' && l.dias).map(l => <div key="v" className="fila"><span>Vacación</span><span>{bs(l.dias)} días</span></div>)}
              </div>
            ) : (
              <div className="fq-estima">
                <span className="bc-tenue" style={{ fontSize: 12 }}>Recibiría, aproximadamente</span>
                <span className="grande">Bs {bs(est.aPagar)}</span>
                {est.lineas.filter(l => l.monto > 0 || l.k === 'desahucio').map((l, i) => <div key={l.k + i} className="fila"><span>{l.t}{l.k === 'vacacion' && l.dias ? ` · ${bs(l.dias)} días` : ''}</span><span>{bs(l.monto)}</span></div>)}
                {est.descuentos.filter(x => x.monto > 0).map((x, i) => <div key={x.k + i} className="fila"><span>{x.t}</span><span>−{bs(x.monto)}</span></div>)}
                <p className="bc-tenue" style={{ fontSize: 12, margin: '6px 0 0' }}>Con el promedio de {est.meses.map(m => nombreMesCorto(m.per)).join(', ')}: Bs {bs(est.promedio)}. Se cierra en el paso «El finiquito».</p>
                {est.avisos.map(a => <p key={a} className="ag-nota ag-amarillo" style={{ margin: 0 }}>{a}</p>)}
                {comoForzoso && <div className="fila" style={{ borderTop: '1px dashed var(--border-soft)', paddingTop: 6 }}><span>Si fuera forzoso (desahucio)</span><span>+ {bs(comoForzoso.aPagar - est.aPagar)}</span></div>}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

/* ── LA PÁGINA DE UN RETIRO: los nueve pasos ─────────────────────────────────────────────────── */
function DetalleRetiro({ id }) {
  const { colaboradores, empresa } = useOnboardingData()
  const { currentUser, users } = useUser()
  const [retiros, setRetiros] = useRetiros()
  const [cadenaVigente] = useCadena()
  const d = useDatosFiniquito()
  const [aviso, mostrarAviso] = useAviso()
  const [confirmar, setConfirmar] = useState(null) // 'enviar' | 'sinFiniquito' | 'version' | 'anular' | 'pagoListo' | 'cerrar'
  const [devolver, setDevolver] = useState(null)
  const [pendiente, setPendiente] = useState(null)
  const r = (retiros || []).find(x => x.id === id)
  const p = r ? colaboradores.find(c => c.id === r.personaId) : null
  const smn = useSmnHoy(r?.fechaRetiro || diaLocal())
  const hoy = diaLocal()
  if (!r) return <div className="content-scroll"><p>No se encontró el retiro. <Link to="/remuneracion/retiros">Volver a Retiros</Link></p></div>

  const congelado = congeladoRetiro(r.estado) || r.estado === 'revision'
  const fin = p ? (congelado && r.finiquito ? r.finiquito : calcular(d, p, r, smn)) : null
  const checks = p ? revisar({ persona: p, fechaRetiro: r.fechaRetiro, motivo: r.motivo, maternidad: d.maternidad, prestamos: d.prestamos, aprobadas: d.aprobadas, movsVac: d.movsVac, cfgVac: d.cfgVac, cfgRet: d.config, aguinaldos: d.aguinaldos, quinquenios: d.quinquenios, retiroId: r.id }) : []
  const editable = r.estado === 'avisado' || r.estado === 'borrador'
  const nombreCuenta = uid => users.find(u => u.id === uid)?.name || `#${uid}`
  const plazo = plazoRetiro(r)
  const pz = plazoTxt(plazo, hoy)
  const paso = ESTADOS_RETIRO[r.estado]?.paso || 0

  const cambiar = (cambio, que, detalle, quien = currentUser.name) => {
    const antes = retiros
    setRetiros(prev => prev.map(x => (x.id === id ? { ...x, ...cambio, historial: [{ cuando: ahora(), quien, que, ...(detalle ? { detalle: [].concat(detalle).filter(Boolean) } : {}) }, ...(x.historial || [])] } : x)))
    mostrarAviso(`${que}: guardado`, () => setRetiros(antes))
  }
  const aBorrador = c => ({ ...c, estado: r.estado === 'avisado' ? 'borrador' : r.estado })
  const ajustar = (k, v, txt, det) => cambiar(aBorrador({ ajustes: { ...(r.ajustes || {}), [k]: v } }), txt, det)
  /* ERROR DE DEDO (25/11, Israel): lo que mueve la plata con un clic primero dice cuánto cambia. */
  const pedir = (cambio, que, detalle) => setPendiente({ cambio: aBorrador(cambio), que, detalle })
  const pedirAjuste = (k, v, txt) => pedir({ ajustes: { ...(r.ajustes || {}), [k]: v } }, txt)

  const info = { cadena: r.aprobacion?.cadena, pasoActual: r.aprobacion?.pasoActual || 0, envioId: r.aprobacion?.envioId }
  const cadena = cadenaDe(info)
  const permiso = r.estado === 'revision' ? puedeAprobar(info, currentUser, nombreCuenta) : { puede: false }
  const atajo = r.estado === 'revision' && !permiso.puede ? users.find(u => !u.mobile && puedeAprobar(info, u, nombreCuenta).puede) || null : null
  function aprobar(u = currentUser) {
    const n = info.pasoActual
    const aprobaciones = [...(r.aprobacion?.aprobaciones || []), { paso: n, nombre: cadena.pasos[n]?.nombre, quien: u.name, cuando: ahora() }]
    if (n < cadena.pasos.length - 1) { cambiar({ aprobacion: { ...r.aprobacion, pasoActual: n + 1, aprobaciones } }, `Aprobó «${cadena.pasos[n]?.nombre}»`, null, u.name); return }
    cambiar({ estado: 'aprobado', aprobacion: { ...r.aprobacion, aprobaciones }, finiquito: { ...r.finiquito, aprobado: ahora(), por: u.name } }, 'Aprobó el finiquito', `Líquido Bs ${bs(r.finiquito?.aPagar)} · los números quedaron fijos`, u.name)
  }

  function ejecutar() {
    const c = confirmar
    setConfirmar(null)
    if (c === 'enviar') cambiar({ estado: 'revision', finiquito: { ...fin, enviado: ahora() }, aprobacion: { cadena: cadenaVigente, pasoActual: 0, aprobaciones: [], envioId: currentUser.id, envioPor: currentUser.name } }, 'Envió el finiquito a aprobar', `Líquido Bs ${bs(fin.aPagar)}`)
    if (c === 'sinFiniquito') cambiar({ estado: 'sinFiniquito' }, 'Cerró el retiro sin finiquito', fin?.corresponde ? 'La empresa decidió no generarlo' : 'Menos de 90 días')
    if (c === 'version') {
      const versiones = [...(r.versiones || []), { n: (r.versiones?.length || 0) + 1, finiquito: r.finiquito, cuando: ahora(), por: currentUser.name, estado: r.estado }]
      cambiar({ estado: 'borrador', finiquito: null, aprobacion: null, versiones, pago: r.pago, visado: null }, `Calculó otra versión (la v${versiones.length} queda guardada)`, r.finiquito ? `La v${versiones.length} pagaba Bs ${bs(r.finiquito.aPagar)}` : null)
    }
    if (c === 'pagoListo') cambiar({ estado: 'pagoListo', pago: { ...r.pago, preparado: ahora() } }, 'Preparó el pago', [r.pago?.forma, r.pago?.banco, r.pago?.cheque && `N.º ${r.pago.cheque}`].filter(Boolean).join(' · '))
    if (c === 'cerrar') cambiar({ estado: 'pagado', pago: { ...r.pago, fecha: r.visado?.fecha || hoy } }, 'Subió el finiquito visado: pagado y cerrado', [r.visado?.fecha && `Visado el ${fechaTxt(r.visado.fecha)}`, r.visado?.jefatura, r.visado?.tramite && `trámite ${r.visado.tramite}`].filter(Boolean).join(' · '))
    if (c === 'anular') cambiar({ estado: 'anulado' }, 'Anuló el retiro: vuelve a entrar a las planillas')
  }

  /* El formulario: con lo aprobado (o lo de hoy, mientras sea borrador). */
  const datos = fin && p ? datosFiniquito({ retiro: r, persona: p, fin, empresa, cobrados: fin.cobrados || [], nombreMotivo }) : null
  const archivoXlsx = p ? nombreArchivo('Finiquito', p, r.fechaRetiro) : ''
  async function bajarExcel() {
    try { await excelFormulario(datos, archivoXlsx); cambiar({ descargas: [...(r.descargas || []), { cuando: ahora(), que: 'excel' }] }, 'Descargó el formulario del Ministerio en Excel', archivoXlsx) }
    catch (e) { mostrarAviso(`No se pudo armar el Excel: ${e.message}`) }
  }
  const pc = fin ? promedioPorConcepto(fin.meses) : null
  const ultima = d.ultimaFila(r)
  const saldoRc = ultima?.rc?.siguiente || 0

  return (
    <div className="content-scroll">
      <Link to="/remuneracion/retiros" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Retiros</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>{p?.name || `#${r.personaId}`} <span className={`rm-chip ${ESTADOS_RETIRO[r.estado]?.tono}`}>{ESTADOS_RETIRO[r.estado]?.t}</span></h1>
          <p className="pl-subtitle">Último día el {fechaTxt(r.fechaRetiro)} · motivo {r.motivo} · {nombreMotivo(r.motivo)} · aviso del {fechaTxt(r.fechaAviso)}{fin && !['pagado', 'sinFiniquito', 'anulado'].includes(r.estado) ? ` · líquido Bs ${bs(fin.aPagar)}` : ''}</p>
        </div>
        {!['pagado', 'anulado', 'sinFiniquito'].includes(r.estado) && <button className="pl-btn-cancel ag-rojo" onClick={() => setConfirmar('anular')}>Anular el retiro</button>}
      </div>

      <ol className="re-pasos">{PASOS_RETIRO.map((t, i) => <li key={t} className={i + 1 < paso ? 'hecho' : i + 1 === paso ? 'on' : ''}><span>{i + 1 < paso ? <Check size={11} /> : i + 1}</span>{t}</li>)}</ol>

      <div className="fq-det">
        <div>
          <section className="cfg-card">
            <h2 className="cfg-tit">Lo que Souly revisó</h2>
            <Checks checks={checks} />
          </section>

          <section className="cfg-card">
            <h2 className="cfg-tit">El último mes</h2>
            <p className="cfg-desc" style={{ margin: 0 }}>En la planilla de {nombreMesCorto(r.fechaRetiro.slice(0, 7))} cobra hasta el {fechaTxt(r.fechaRetiro)}, con sus días, y su fila dice «Se retira». Desde el mes siguiente ya no entra. {d.config.bonoProrrateo === false ? 'El bono de antigüedad va entero (Configuración).' : 'El bono de antigüedad se prorratea por sus días.'}</p>
          </section>

          {/* 4 · EL FINIQUITO, ordenado como el formulario */}
          <section className="cfg-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
              <h2 className="cfg-tit">El finiquito</h2>
              {fin && <div className="re-total">Líquido <b>Bs {bs(fin.aPagar)}</b></div>}
            </div>
            {r.estado === 'sinFiniquito' ? <p className="cfg-desc">Cerrado sin finiquito. Se cobra solo lo del mes en la planilla.</p> : fin && <>
              <p className="ag-nota" style={{ margin: '0 0 10px' }}>Ordenado como el formulario del Ministerio: cada bloque lleva su letra o número del papel (II, III, C, D, E, V) y sale igual en el Excel. Lo que vino de una planilla aprobada no se escribe a mano.</p>
              {fin.avisos.map(a => <p key={a} className="ag-nota ag-amarillo" style={{ margin: '0 0 8px', display: 'flex', gap: 6, alignItems: 'flex-start' }}><AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 2 }} /><span>{a}</span></p>)}

              <h3 style={{ fontSize: 14, margin: '6px 0 4px' }}><span className="fq-rom">II</span>El promedio de los 3 últimos meses</h3>
              <p className="cfg-desc" style={{ margin: '0 0 8px' }}>Los tres meses completos antes del mes del retiro, por concepto: el formulario pide el haber básico (A) separado de lo demás (B).</p>
              <div style={{ overflowX: 'auto' }}>
                <table className="fq-tc">
                  <thead><tr><th>Concepto</th>{fin.meses.map(m => <th key={m.per}>{mesTxt(m.per)}<small>{m.de === 'planilla' ? 'planilla aprobada' : m.de === 'escrito' ? 'escrito a mano' : 'falta'}</small></th>)}<th>Total</th></tr></thead>
                  <tbody>
                    {fin.meses.some(m => m.de === 'planilla') && <tr><td>A · Haber básico</td>{pc.A.map((v, i) => <td key={i}>{fin.meses[i].de === 'planilla' ? bs(v) : '—'}</td>)}<td>{bs(pc.totalA)}</td></tr>}
                    {pc.B.filter(x => !x.c.endsWith('(escrito)')).map(x => <tr key={x.c}><td>B · {x.c}</td>{x.meses.map((v, i) => <td key={i}>{v ? bs(v) : '—'}</td>)}<td>{bs(x.total)}</td></tr>)}
                    {fin.meses.some(m => m.de !== 'planilla') && (
                      <tr><td>Total escrito a mano <small className="bc-tenue">(sin planilla en Souly)</small></td>
                        {fin.meses.map(m => <td key={m.per}>{m.de === 'planilla' ? '' : editable
                          ? <input type="text" inputMode="decimal" defaultValue={m.monto ? bs(m.monto) : ''} placeholder="Escribir" onBlur={e => { const v = Number(String(e.target.value).replace(/\./g, '').replace(',', '.')); e.target.value = v ? bs(v) : ''; if (v !== (r.mesesManuales?.[m.per] ?? 0)) cambiar(aBorrador({ mesesManuales: { ...(r.mesesManuales || {}), [m.per]: v || 0 } }), `Escribió el total ganado de ${nombreMesCorto(m.per)}`, `Bs ${bs(v || 0)}`) }} />
                          : bs(m.monto)}</td>)}<td />
                      </tr>
                    )}
                    <tr className="tot"><td>Total del mes</td>{pc.totales.map((v, i) => <td key={i}>{bs(v)}</td>)}<td>{bs(pc.total)}</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="fq-prom"><span><span className="fq-rom">III</span><b>Promedio indemnizable</b> = {bs(pc.total)} ÷ {fin.meses.length}</span><b className="gr">Bs {bs(fin.promedio)}</b></div>

              <h3 style={{ fontSize: 14, margin: '16px 0 0' }}><span className="fq-rom">C · D</span>Lo que recibe</h3>
              {[...fin.lineas].sort((a, b) => (b.k === 'desahucio') - (a.k === 'desahucio')).map((l, i) => {
                const let_ = l.k === 'desahucio' ? 'C' : l.k === 'indem' ? 'D' : ''
                const pi = fin.periodoIndem || {}
                return (
                  <div key={l.k + i} className="fq-renglon">
                    <span>{let_ && <span className="let">{let_}</span>}</span>
                    <div><b>{l.t === 'Indemnización' ? 'Indemnización por tiempo de trabajo' : l.t}</b><div className="f">{l.formula}</div>
                      {l.k === 'indem' && l.monto > 0 && <div className="fq-desg">
                        <span>{pl(pi.a, 'año', 'años')}</span><span>{bs(fin.promedio)} × {pi.a}</span><span>{bs(fin.promedio * pi.a)}</span>
                        <span>{pl(pi.m, 'mes', 'meses')}</span><span>{bs(fin.promedio)} ÷ 12 × {pi.m}</span><span>{bs(fin.promedio / 12 * pi.m)}</span>
                        <span>{pl(pi.d, 'día', 'días')}</span><span>{bs(fin.promedio)} ÷ {fin.base || 360} × {pi.d}</span><span>{bs(fin.promedio / (fin.base || 360) * pi.d)}</span>
                      </div>}
                    </div>
                    <span className={`m${l.monto ? '' : ' cero'}`}>{bs(l.monto)}</span>
                    <span className="ctl">
                      {editable && l.k === 'indem' && (esContrato(r.motivo) || r.ajustes?.indemnizacion != null) && <label className="hf-chk"><input type="checkbox" checked={l.monto > 0 || r.ajustes?.indemnizacion === true} onChange={e => pedirAjuste('indemnizacion', e.target.checked, `Indemnización: ${e.target.checked ? 'se paga' : 'no se paga'}`)} /> Se paga</label>}
                      {editable && l.k === 'desahucio' && fin.corresponde && !ART16.includes(Number(r.motivo)) && <label className="hf-chk"><input type="checkbox" checked={r.ajustes?.desahucio ?? esForzoso(r.motivo)} onChange={e => pedirAjuste('desahucio', e.target.checked, `Desahucio: ${e.target.checked ? 'se paga' : 'no se paga'}`)} /> Se paga</label>}
                      {editable && l.k === 'aguinaldo' && (r.fechaRetiro.slice(5, 7) === '12' || r.ajustes?.aguinaldo === false) && <label className="hf-chk"><input type="checkbox" checked={r.ajustes?.aguinaldo === false} onChange={e => pedirAjuste('aguinaldo', e.target.checked ? false : null, `Aguinaldo: ${e.target.checked ? 'ya se pagó, no va en el finiquito' : 'va en el finiquito'}`)} /> Ya se pagó</label>}
                      {editable && l.k === 'vacacion' && <label className="hf-chk">Días <input type="text" inputMode="decimal" defaultValue={String(Math.round((l.dias || 0) * 100) / 100).replace('.', ',')} style={{ width: 64 }} onBlur={e => { const v = Number(String(e.target.value).replace(',', '.')); if (Number.isFinite(v) && v !== l.dias) ajustar('diasVacacion', v, 'Corrigió los días de vacación', `${bs(v)} días (Vacaciones decía ${bs(l.dias)})`) }} /></label>}
                    </span>
                  </div>
                )
              })}
              <div className="fq-renglon"><span /><div><b>Prima</b><div className="f">No va aquí: la paga la planilla de prima de la gestión, si la empresa tuvo utilidades. Esa planilla ya incluye a quienes se retiraron.</div></div><span className="m cero">—</span><span /></div>
              <div className="fq-subt"><span><span className="fq-rom">IV</span>Total beneficios sociales (C + D)</span><span>{bs(fin.ingresos)}</span></div>

              <h3 style={{ fontSize: 14, margin: '16px 0 0' }}><span className="fq-rom">E</span>Lo que se descuenta</h3>
              {fin.descuentos.map((l, i) => (
                <div key={l.k + i} className="fq-renglon">
                  <span>{i === 0 && <span className="let">E</span>}</span>
                  <div><b>{l.t}</b><div className="f">{l.formula}</div>
                    {l.k === 'rc' && <div className="fq-dato"><span>Su saldo de RC-IVA</span><b>Bs {bs(saldoRc)} a favor</b>{ultima && <span className="bc-tenue">· planilla tributaria de {nombreMesCorto(d.mesesDe(r).map(m => m.per).reverse().find(per => d.aprobadas.get(per)?.some(x => x.persona?.id === r.personaId)) || '')}</span>}</div>}
                  </div>
                  <span className={`m${l.monto ? '' : ' cero'}`}>{l.monto ? `−${bs(l.monto)}` : bs(0)}</span>
                  <span className="ctl">{editable && l.k === 'rc' && <select value={r.rcVacacion || d.config.rcVacacion} onChange={e => pedir({ rcVacacion: e.target.value }, 'Cambiar el RC-IVA de la vacación', RC_VACACION[e.target.value].t)}>{Object.entries(RC_VACACION).map(([k, x]) => <option key={k} value={k}>{x.t}</option>)}</select>}
                    {editable && l.k === 'prestamo' && <button type="button" className="bc-link ag-rojo" onClick={() => pedir({ prestamosFiniquito: (r.prestamosFiniquito || []).filter(x => `Saldo del préstamo${x.concepto ? ` · ${x.concepto}` : ''}` !== l.t) }, 'Quitar el descuento del préstamo', l.t)}>Quitar</button>}
                  </span>
                </div>
              ))}
              {editable && <PrestamosFiniquito r={r} d={d} pedir={pedir} />}
              {(fin.cobrados || []).length > 0 && (
                <div className="fq-renglon"><span /><div><b>Quinquenios y adelantos cobrados</b><div className="f">{fin.cobrados.map(q => `Pago de adelanto de beneficios de ${fechaTxt(q.desde)} a ${fechaTxt(q.hasta)}, Bs ${bs(q.monto)}`).join(' · ')}. {fin.metodo === 'A' ? 'Van como texto en el formulario y no restan: la indemnización cuenta desde el último (método A).' : 'Se restan de la indemnización (método B).'}</div></div><span className="m cero">{fin.metodo === 'A' ? '0,00' : '—'}</span><span /></div>
              )}
              <div className="fq-subt"><span>Total deducciones (E)</span><span>{bs(fin.totalDesc)}</span></div>
              {fin.ultimoQuinquenio && editable && (
                <div className="hf-rubros" style={{ marginTop: 10 }}>
                  <span className="bc-tenue" style={{ fontSize: 12.5 }}>Ya cobró un quinquenio (hasta el {fechaTxt(fin.ultimoQuinquenio.hasta)}). La indemnización se cuenta:</span>
                  {[['A', 'Desde el último quinquenio'], ['B', 'Desde el ingreso, restando lo cobrado']].map(([k, t]) => <label key={k} className={`hf-rubro${fin.metodo === k ? ' on' : ''}`}><input type="radio" checked={fin.metodo === k} onChange={() => pedir({ metodo: k }, 'Cambiar el método de la indemnización', t)} /><span>{t}</span></label>)}
                </div>
              )}
              {editable && <OtrosRenglones r={r} cambiar={cambiar} pedir={pedir} aBorrador={aBorrador} />}
              <div className="fq-liquido">
                <div><small><span className="fq-rom" style={{ background: '#fff', color: 'var(--navy, #0C2D40)' }}>V</span>Importe líquido a pagar (C + D − E)</small><b>Bs {bs(fin.aPagar)}</b></div>
                <span className="lit">{enLetras(fin.aPagar).toUpperCase()}<br />Así sale escrito en el formulario.</span>
              </div>
              <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 12, flexWrap: 'wrap' }}>
                {editable && <button className="pl-btn-save" onClick={() => setConfirmar('enviar')}><Check size={14} /> Enviar a aprobar</button>}
                {editable && <button className="pl-btn-cancel" onClick={() => setConfirmar('sinFiniquito')}>Cerrar sin finiquito</button>}
                {congeladoRetiro(r.estado) && r.estado !== 'pagado' && <button className="pl-btn-cancel" onClick={() => setConfirmar('version')}><Undo2 size={13} /> Calcular otra versión</button>}
              </div>
              {congeladoRetiro(r.estado) && <p className="ag-nota" style={{ marginTop: 6 }}>Aprobado el {fechaTxt(r.finiquito?.aprobado?.slice(0, 10))} por {r.finiquito?.por}: los números quedaron fijos. Si el Ministerio observa, «Calcular otra versión» lo rehace y guarda este.</p>}
            </>}
          </section>

          {/* 5 · APROBAR */}
          {r.estado !== 'sinFiniquito' && (
            <section className={`cfg-card${paso < 5 ? ' fq-bloq' : ''}`}>
              <h2 className="cfg-tit">Aprobar</h2>
              {paso < 5 ? <p className="cfg-desc" style={{ margin: 0 }}>Con «Enviar a aprobar» el finiquito sigue la cadena de Parámetros › Aprobación, la misma de la planilla{cadenaVigente.pasos.length ? `: ${cadenaVigente.pasos.map(x => x.nombre).join(' → ')}` : ''}.</p> : <>
                <ul className="fq-cadena">{cadena.pasos.map((x, i) => {
                  const ap = (r.aprobacion?.aprobaciones || []).find(a => a.paso === i)
                  const on = r.estado === 'revision' && i === info.pasoActual
                  return <li key={i} className={ap ? 'hecho' : on ? 'on' : ''}>{ap ? <Check size={15} /> : <Circle size={13} />}<span><b>{x.nombre}</b>{ap ? ` · ${ap.quien} el ${fechaTxt(ap.cuando.slice(0, 10))}` : x.personas ? ` · ${x.personas.map(nombreCuenta).join(' o ')}` : ''}</span></li>
                })}</ul>
                {r.estado === 'revision' && (
                  <div className="rm-acciones" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                    {permiso.puede ? <button className="pl-btn-save" onClick={() => aprobar()}><Check size={14} /> Aprobar</button> : <span className="bc-tenue" style={{ fontSize: 12.5 }}>{permiso.motivo}</span>}
                    {atajo && <button className="pl-btn-cancel" onClick={() => aprobar(atajo)}>Aprobar como {atajo.name} (demo)</button>}
                    {(permiso.puede || atajo) && <button className="pl-btn-cancel" onClick={() => setDevolver('')}>Devolver al borrador</button>}
                  </div>
                )}
              </>}
            </section>
          )}

          {/* 6 · FORMULARIO Y CARPETA */}
          {r.estado !== 'sinFiniquito' && (
            <section className={`cfg-card${paso < 6 ? ' fq-bloq' : ''}`}>
              <h2 className="cfg-tit">Formulario del Ministerio y carpeta</h2>
              {paso < 6 ? <p className="cfg-desc" style={{ margin: 0 }}>Al aprobarlo, Souly llena el formulario del Ministerio (la plantilla real, en Excel) y el PDF para firmar, y arma la carpeta que pide la Jefatura de Trabajo para visar.</p> : <>
                <p className="cfg-desc">El Excel es la plantilla del Ministerio llena con este finiquito: la hoja «FINIQUITO» lee todo de la hoja «Datos». El PDF trae las 3 copias que se firman a mano, con huella (requisito 5).</p>
                <div className="fq-acc">
                  <button className="pl-btn-save" onClick={bajarExcel}><FileSpreadsheet size={14} /> Descargar el Excel</button>
                  <button className="pl-btn-cancel" onClick={() => imprimirFormulario(datos, { titulo: archivoXlsx.replace('.xlsx', '') })}><Printer size={14} /> PDF · 3 copias</button>
                </div>
                <label className="hf-chk" style={{ marginBottom: 12 }}><input type="checkbox" disabled={r.estado === 'pagado'} checked={!!r.firmado} onChange={e => cambiar({ firmado: e.target.checked ? hoy : null }, e.target.checked ? 'Marcó el formulario como firmado' : 'Desmarcó el formulario firmado', e.target.checked ? '3 copias firmadas por la persona (con huella) y por la empresa' : null)} /> Las 3 copias ya están firmadas por la persona (con huella) y por la empresa{r.firmado ? ` · ${fechaTxt(r.firmado)}` : ''}</label>
                <Carpeta r={r} p={p} empresa={empresa} fin={fin} cambiar={cambiar} />
              </>}
            </section>
          )}

          {/* 7 · PAGO · 8 · VISADO · 9 · CIERRE */}
          {r.estado !== 'sinFiniquito' && (
            <section className={`cfg-card${paso < 6 ? ' fq-bloq' : ''}`}>
              <h2 className="cfg-tit">Pago</h2>
              <p className="cfg-desc">El cheque o la transferencia se prepara antes, porque el Ministerio pide su copia (requisito 6). Se entrega en el visado, no antes (Fabiola).</p>
              {paso >= 6 && <>
                <div className="fq-campos">
                  <label className="bc-campo"><span>Forma de pago</span><select disabled={r.estado !== 'aprobado'} value={r.pago?.forma || ''} onChange={e => cambiar({ pago: { ...(r.pago || {}), forma: e.target.value } }, 'Forma de pago', e.target.value)}><option value="">Elegir…</option>{FORMAS.map(f => <option key={f}>{f}</option>)}</select></label>
                  <label className="bc-campo"><span>Banco</span><input type="text" disabled={r.estado !== 'aprobado'} defaultValue={r.pago?.banco || ''} onBlur={e => e.target.value !== (r.pago?.banco || '') && cambiar({ pago: { ...(r.pago || {}), banco: e.target.value } }, 'Banco', e.target.value)} /></label>
                  <label className="bc-campo"><span>{r.pago?.forma === 'Transferencia' ? 'N.º de transferencia' : 'N.º de cheque'}</span><input type="text" disabled={r.estado !== 'aprobado'} defaultValue={r.pago?.cheque || ''} onBlur={e => e.target.value !== (r.pago?.cheque || '') && cambiar({ pago: { ...(r.pago || {}), cheque: e.target.value } }, 'N.º de cheque o transferencia', e.target.value)} /></label>
                </div>
                <Adjunto etiqueta="Copia del cheque o de la transferencia" valor={r.pago?.respaldo} bloqueado={r.estado !== 'aprobado'} onCambio={v => cambiar({ pago: { ...(r.pago || {}), respaldo: v } }, v ? 'Subió la copia del pago' : 'Quitó la copia del pago', v?.nombre)} />
                {r.estado === 'aprobado' && <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10 }}><button className="pl-btn-save" disabled={!r.pago?.forma} onClick={() => setConfirmar('pagoListo')}><Check size={14} /> Pago preparado</button>{!r.pago?.forma && <span className="bc-tenue" style={{ fontSize: 12.5 }}>Falta la forma de pago.</span>}</div>}
                {r.pago?.preparado && <p className="ag-nota" style={{ marginTop: 6 }}>Preparado el {fechaTxt(r.pago.preparado.slice(0, 10))}.</p>}
              </>}
            </section>
          )}
          {r.estado !== 'sinFiniquito' && (
            <section className={`cfg-card${paso < 8 ? ' fq-bloq' : ''}`}>
              <h2 className="cfg-tit">El visado en el Ministerio</h2>
              <p className="cfg-desc">RR.HH. va con la persona a la Jefatura de Trabajo. El funcionario le pregunta si está conforme, sellan y se le entrega el pago. Al subir el finiquito visado, queda pagado y cerrado.</p>
              {paso >= 8 && <>
                <div className="fq-campos">
                  <label className="bc-campo"><span>Fecha del visado</span><input type="date" disabled={r.estado === 'pagado'} value={r.visado?.fecha || ''} onChange={e => cambiar({ visado: { ...(r.visado || {}), fecha: e.target.value } }, 'Fecha del visado', fechaTxt(e.target.value))} /></label>
                  <label className="bc-campo"><span>Jefatura</span><input type="text" disabled={r.estado === 'pagado'} defaultValue={r.visado?.jefatura || `Jefatura Departamental de ${String(empresa?.direccionLegal || '').split(',').pop().trim() || 'Trabajo'}`} onBlur={e => e.target.value !== (r.visado?.jefatura || '') && cambiar({ visado: { ...(r.visado || {}), jefatura: e.target.value } }, 'Jefatura del visado', e.target.value)} /></label>
                  <label className="bc-campo"><span>N.º de trámite <em>opcional</em></span><input type="text" disabled={r.estado === 'pagado'} defaultValue={r.visado?.tramite || ''} onBlur={e => e.target.value !== (r.visado?.tramite || '') && cambiar({ visado: { ...(r.visado || {}), tramite: e.target.value } }, 'N.º de trámite', e.target.value)} /></label>
                </div>
                <Adjunto etiqueta="El finiquito visado (PDF o foto)" valor={r.visado?.archivo} bloqueado={r.estado === 'pagado'} onCambio={v => cambiar({ visado: { ...(r.visado || {}), archivo: v } }, v ? 'Subió el finiquito visado' : 'Quitó el finiquito visado', v?.nombre)} />
                {r.estado === 'pagoListo' && <div className="rm-acciones" style={{ justifyContent: 'flex-start', marginTop: 10, flexWrap: 'wrap' }}>
                  <button className="pl-btn-save" disabled={!r.visado?.fecha || !r.visado?.archivo} onClick={() => setConfirmar('cerrar')}><Check size={14} /> Pagado y cerrado</button>
                  {(!r.visado?.fecha || !r.visado?.archivo) && <span className="bc-tenue" style={{ fontSize: 12.5 }}>Falta {[!r.visado?.fecha && 'la fecha', !r.visado?.archivo && 'el finiquito visado'].filter(Boolean).join(' y ')}.</span>}
                  <span className="bc-tenue" style={{ fontSize: 12.5, flexBasis: '100%' }}>¿Lo observaron? «Calcular otra versión», arriba, rehace el finiquito y guarda este.</span>
                </div>}
              </>}
            </section>
          )}
          {r.estado !== 'sinFiniquito' && (
            <section className={`cfg-card${paso < 10 ? ' fq-bloq' : ''}`}>
              <h2 className="cfg-tit">Cierre</h2>
              <ul className="fq-cierre">
                <li><Check size={14} /><span><b>Planilla de {nombreMesCorto(r.fechaRetiro.slice(0, 7))}:</b> cobra hasta el {fechaTxt(r.fechaRetiro)} y su fila dice «Se retira».</span></li>
                <li><Check size={14} /><span><b>Planilla del Ministerio (OVT) de {nombreMesCorto(r.fechaRetiro.slice(0, 7))}:</b> «Fecha de retiro» {fechaTxt(r.fechaRetiro)} y «Motivo retiro» {r.motivo}.</span></li>
                <li><Check size={14} /><span><b>Gestora:</b> la novedad de retiro «R» con la fecha, en el archivo de {nombreMesCorto(r.fechaRetiro.slice(0, 7))}.</span></li>
                <li><Check size={14} /><span><b>Vacaciones:</b> {(() => { const v = fin?.lineas?.find(l => l.k === 'vacacion'); return v?.dias > 0 ? `el saldo queda en 0; sus ${v.diasTxt ?? bs(v.dias)} días van en el finiquito.` : 'no tenía días por pagar; el saldo queda en 0.' })()}</span></li>
                <li><Info size={14} /><span><b>La ficha:</b> la baja con fecha {fechaTxt(r.fechaRetiro)} llega con los desarrolladores (la ficha está en producción). Mientras, Remuneración ya lo saca de las planillas siguientes.</span></li>
              </ul>
            </section>
          )}
        </div>

        <aside className="fq-lado">
          <section className="cfg-card">
            <div className="fq-per"><b>{p?.name || `#${r.personaId}`}</b><span className="bc-tenue" style={{ fontSize: 12.5 }}>{p?.cargo || ''}</span></div>
            <dl className="fq-dl">
              <dt>CI</dt><dd>{[p?.ficha?.['1.11'], p?.ficha?.['1.12']].filter(Boolean).join(' ') || '—'}</dd>
              <dt>Ingreso</dt><dd>{fechaTxt(p?.ficha?.['3.25']) || '—'}</dd>
              <dt>Último día</dt><dd>{fechaTxt(r.fechaRetiro)}</dd>
              <dt>Tiempo</dt><dd>{fin ? `${fin.tiempo.a} a, ${fin.tiempo.m} m, ${fin.tiempo.d} d` : '—'}</dd>
              <dt>Motivo</dt><dd>{r.motivo} · {nombreMotivo(r.motivo).split(' ').slice(0, 2).join(' ')}</dd>
            </dl>
            {r.carta && <div style={{ marginTop: 8 }}><Respaldo r={r.carta} /></div>}
          </section>
          {EN_CURSO.includes(r.estado) && <div className={`fq-plazo-caja ${pz.tono}`}><b>Pagar hasta el {fechaTxt(plazo)}</b>{pz.tono ? `${pz.t}. ` : `Faltan ${diasHasta(plazo, hoy)} días. `}15 días desde el último día.</div>}
          <section className="cfg-card">
            <h4>Versiones</h4>
            {(r.versiones || []).length === 0 ? <p className="bc-tenue" style={{ fontSize: 12.5, margin: 0 }}>v1 · la que vale. Si el Ministerio observa, «Calcular otra versión» rehace el finiquito y guarda el anterior.</p>
              : <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5 }}>{r.versiones.map(v => <li key={v.n}>v{v.n} · {v.finiquito ? `Bs ${bs(v.finiquito.aPagar)}` : 'sin calcular'} · {fechaTxt(v.cuando.slice(0, 10))} · {v.por}</li>)}<li><b>v{r.versiones.length + 1} · la que vale</b></li></ul>}
          </section>
          <section className="cfg-card">
            <h4>Historial</h4>
            <ul className="ae-hist">{(r.historial || []).map((h, i) => <li key={i}><b>{h.que}</b> · {h.quien} · {fechaTxt(h.cuando.slice(0, 10))}{h.detalle?.map((x, j) => <div key={j} className="bc-tenue">{x}</div>)}</li>)}</ul>
          </section>
        </aside>
      </div>

      {confirmar && (
        <VentanaConfirmar
          titulo={{ enviar: 'Enviar el finiquito a aprobar', sinFiniquito: 'Cerrar sin finiquito', version: 'Calcular otra versión', anular: 'Anular el retiro', pagoListo: 'Pago preparado', cerrar: 'Pagado y cerrado' }[confirmar]}
          no="Cancelar" si={{ enviar: 'Enviar', sinFiniquito: 'Cerrar', version: 'Calcular otra versión', anular: 'Anular', pagoListo: 'Listo', cerrar: 'Cerrar el retiro' }[confirmar]}
          peligro={confirmar === 'anular'} onNo={() => setConfirmar(null)} onSi={ejecutar}>
          <p style={{ margin: 0 }}>{{
            enviar: `Quedan fijos los números mientras se aprueba: líquido Bs ${bs(fin?.aPagar)}. Sigue la cadena de Parámetros › Aprobación${cadenaVigente.pasos.length ? ` (${cadenaVigente.pasos.map(x => x.nombre).join(' → ')})` : ''}.`,
            sinFiniquito: fin?.corresponde ? 'Le corresponde finiquito: ¿la empresa decidió no generarlo? Se cobra solo lo del mes en la planilla.' : 'Con menos de 90 días no corresponde finiquito. Se cobra solo lo del mes en la planilla.',
            version: 'El finiquito vuelve a borrador y se recalcula con los datos de hoy. El que estaba queda guardado como versión anterior, con su monto.',
            anular: 'El retiro se anula y la persona vuelve a entrar a las planillas. Queda en el historial.',
            pagoListo: 'El pago queda listo para entregarse en el visado. Después se sube el finiquito visado.',
            cerrar: 'El retiro queda pagado y cerrado. Se puede ver, pero ya no se cambia.',
          }[confirmar]}</p>
        </VentanaConfirmar>
      )}
      {devolver != null && (
        <VentanaConfirmar titulo="Devolver el finiquito al borrador" no="Cancelar" si="Devolver" peligro={false} onNo={() => setDevolver(null)}
          onSi={() => { cambiar({ estado: 'borrador', finiquito: null, aprobacion: null }, 'Devolvió el finiquito al borrador', devolver ? `Comentario: ${devolver}` : null, permiso.puede ? currentUser.name : atajo?.name); setDevolver(null) }}>
          <label className="bc-campo"><span>Qué hay que corregir <em>opcional</em></span><textarea rows={3} value={devolver} onChange={e => setDevolver(e.target.value)} /></label>
        </VentanaConfirmar>
      )}
      {pendiente && fin && (() => {
        const x = calcular(d, p, r, smn, pendiente.cambio)
        const dif = Math.round((x.aPagar - fin.aPagar) * 100) / 100
        return (
          <VentanaConfirmar titulo="Cambiar el finiquito" no="No, dejarlo como está" si="Sí, cambiar" peligro={dif < 0} onNo={() => setPendiente(null)}
            onSi={() => { cambiar(pendiente.cambio, pendiente.que.replace(/^Cambiar /, 'Cambió ').replace(/^Quitar /, 'Quitó ').replace(/^Descontar /, 'Descontó '), pendiente.detalle); setPendiente(null) }}>
            <p style={{ margin: '0 0 8px' }}><b>{pendiente.que}</b>{pendiente.detalle && !pendiente.que.includes(pendiente.detalle) ? `: ${pendiente.detalle}` : ''}</p>
            <p style={{ margin: 0 }}>Líquido: <s className="bc-tenue">Bs {bs(fin.aPagar)}</s> → <b>Bs {bs(x.aPagar)}</b> {dif ? <span className={dif < 0 ? 'ag-rojo' : ''}>({dif > 0 ? '+' : '−'}Bs {bs(Math.abs(dif))})</span> : <span className="bc-tenue">(no cambia)</span>}</p>
            <p className="bc-tenue" style={{ margin: '8px 0 0', fontSize: 12.5 }}>Queda en el historial. Mientras el finiquito esté en borrador se puede volver a cambiar.</p>
          </VentanaConfirmar>
        )
      })()}
      {aviso}
    </div>
  )
}

/* LOS PRÉSTAMOS CON SALDO (decisión 3): se descuentan solo con la autorización firmada. */
function PrestamosFiniquito({ r, d, pedir }) {
  const pagado = new Map()
  for (const [, filas] of d.aprobadas) for (const x of filas) for (const y of x.descEmpresa || []) if (y.deuda) pagado.set(y.deuda, (pagado.get(y.deuda) || 0) + (y.aplicado || 0))
  const ya = new Set((r.prestamosFiniquito || []).map(x => x.id))
  const lista = (d.prestamos || []).filter(x => x.personaId === r.personaId && !['cancelado', 'anulado', 'rechazado'].includes(x.estado) && !ya.has(x.id)).map(x => ({ x, saldo: saldoDe(x, pagado.get(x.id) || 0) })).filter(y => y.saldo > 0)
  if (!lista.length) return null
  return lista.map(({ x, saldo }) => (
    <div key={x.id} className="fq-renglon"><span /><div><b>Préstamo con saldo{x.concepto || x.nombre ? ` · ${x.concepto || x.nombre}` : ''}</b><div className="f">Saldo de Bs {bs(saldo)}. Solo se descuenta del finiquito si la persona firmó una autorización que lo diga (el respaldo del préstamo); si no, queda «Por resolver» en Descuentos.</div></div>
      <span className="m cero">—</span>
      <span className="ctl"><button type="button" className="bc-link" onClick={() => pedir({ prestamosFiniquito: [...(r.prestamosFiniquito || []), { id: x.id, concepto: x.concepto || x.nombre || '', saldo }] }, 'Descontar el saldo del préstamo', `Bs ${bs(saldo)} · con la autorización firmada`)}>Firmó la autorización: descontar</button></span>
    </div>
  ))
}

/* LA CARPETA PARA EL MINISTERIO, con lo que Souly ya tiene marcado. */
function Carpeta({ r, p, empresa, fin, cambiar }) {
  const voluntario = Number(r.motivo) === 1
  const lista = REQUISITOS_CARPETA.filter(x => x.cuando !== 'voluntario' || voluntario)
  const estado = x => {
    if (x.de === 'souly') return x.k === 'formulario' ? { ok: !!r.firmado, d: r.firmado ? `Firmados el ${fechaTxt(r.firmado)}` : 'Souly los arma; falta marcarlos firmados' } : x.k === 'boletas' ? { ok: (fin?.meses || []).every(m => m.de === 'planilla'), d: (fin?.meses || []).map(m => nombreMesCorto(m.per)).join(', ') } : { ok: true, d: x.d }
    if (x.de === 'aviso') return { ok: !!r.carta, d: r.carta ? 'Subida en el aviso' : 'No se subió en el aviso: súbala aquí', subir: !r.carta }
    if (x.de === 'ficha') return { ok: !!p?.ficha?.['1.11'], d: p?.ficha?.['1.11'] ? 'De su ficha' : 'Falta el número de carnet en su ficha' }
    if (x.de === 'empresa') return { ok: !!empresa?.nit, d: x.d }
    if (x.de === 'pago') return { ok: !!r.pago?.respaldo, d: r.pago?.respaldo ? 'Del paso «Pago»' : 'Se sube en el paso «Pago»' }
    if (x.de === 'persona') return { ok: !!r.carpeta?.[x.k], d: x.d, marcar: true }
    return { ok: !!r.carpeta?.[x.k], d: x.d, subir: true }
  }
  const est = lista.map(x => ({ x, e: estado(x) }))
  const listos = est.filter(y => y.e.ok).length
  const DE = { souly: 'Souly', aviso: 'Aviso', ficha: 'Ficha', empresa: 'Empresa', pago: 'Paso «Pago»', subir: 'Subir', persona: 'Usted' }
  return (
    <>
      <div className="fq-cuenta"><span><b>La carpeta para el Ministerio</b> · lo que pide la Jefatura de Trabajo para visar (RM 840/21 y RM 1104/22)</span><b>{listos} de {lista.length}</b></div>
      <ul className="fq-carpeta">{est.map(({ x, e }) => (
        <li key={x.k} className={e.ok ? 'listo' : ''}>{e.ok ? <Check size={15} /> : <Circle size={13} />}
          <span>{x.t} <span className="bc-tenue">({x.n})</span><small>{e.d}</small></span>
          <span className="de">{e.subir && r.estado !== 'pagado'
            ? (r.carpeta?.[x.k] && typeof r.carpeta[x.k] === 'object' ? <Respaldo r={r.carpeta[x.k]} /> : <SubirChico onArchivo={v => cambiar(x.k === 'carta' ? { carta: v } : { carpeta: { ...(r.carpeta || {}), [x.k]: v } }, `Subió: ${x.t}`, v.nombre)} />)
            : e.marcar && r.estado !== 'pagado' ? <label className="hf-chk"><input type="checkbox" checked={!!r.carpeta?.[x.k]} onChange={ev => cambiar({ carpeta: { ...(r.carpeta || {}), [x.k]: ev.target.checked } }, ev.target.checked ? `Listo: ${x.t}` : `Falta: ${x.t}`)} /> Listo</label> : DE[x.de]}</span>
        </li>
      ))}</ul>
      <p className="bc-tenue" style={{ fontSize: 12.5, margin: '8px 0 0' }}>No aplican: {REQUISITOS_NO_APLICAN}.</p>
    </>
  )
}

export function SubirChico({ onArchivo }) {
  const ref = useRef(null)
  return <>
    <button type="button" className="pl-btn-cancel bc-chico" onClick={() => ref.current?.click()}><Paperclip size={12} /> Subir</button>
    <input ref={ref} type="file" accept={ACEPTA_RESPALDO} hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onArchivo(await leerAdjunto(f)) }} />
  </>
}

export function Adjunto({ etiqueta, valor, bloqueado, onCambio }) {
  const ref = useRef(null)
  return (
    <div className="bc-campo" style={{ marginTop: 10 }}>
      <span>{etiqueta}</span>
      {valor ? <div className="dc-adjunto"><Respaldo r={valor} />{!bloqueado && <button type="button" className="bc-link-x" onClick={() => onCambio(null)}>Quitar</button>}</div>
        : !bloqueado ? <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => ref.current?.click()}><Download size={13} style={{ transform: 'rotate(180deg)' }} /> Subir</button> : <span className="bc-tenue" style={{ fontSize: 12.5 }}>—</span>}
      <input ref={ref} type="file" accept={ACEPTA_RESPALDO} hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onCambio(await leerAdjunto(f)) }} />
    </div>
  )
}

/* OTROS INGRESOS PACTADOS Y DEDUCCIONES LIBRES (Fabiola, 21/11). */
function OtrosRenglones({ r, cambiar, pedir, aBorrador }) {
  const [tipo, setTipo] = useState(null)
  const [concepto, setConcepto] = useState('')
  const [monto, setMonto] = useState('')
  const lista = k => r[k] || []
  const agregar = () => {
    const k = tipo === 'ing' ? 'otrosIngresos' : 'deducciones'
    const v = Number(String(monto).replace(/\./g, '').replace(',', '.'))
    if (!concepto.trim() || !(v > 0)) return
    cambiar(aBorrador({ [k]: [...lista(k), { concepto: concepto.trim(), monto: v }] }), tipo === 'ing' ? 'Agregó un ingreso pactado' : 'Agregó una deducción', `${concepto.trim()}: Bs ${bs(v)}`)
    setTipo(null); setConcepto(''); setMonto('')
  }
  const quitar = (k, i) => pedir({ [k]: lista(k).filter((_, j) => j !== i) }, `${k === 'otrosIngresos' ? 'Quitar el ingreso pactado' : 'Quitar la deducción'} «${lista(k)[i]?.concepto}» (Bs ${bs(lista(k)[i]?.monto)})`, lista(k)[i]?.concepto)
  return (
    <div style={{ marginTop: 10 }}>
      {['otrosIngresos', 'deducciones'].map(k => lista(k).map((x, i) => <div key={k + i} className="bc-tenue" style={{ fontSize: 12.5 }}>{k === 'otrosIngresos' ? 'Ingreso pactado (va en «OTROS»)' : 'Deducción'}: {x.concepto} · Bs {bs(x.monto)} <button type="button" className="bc-link ag-rojo" onClick={() => quitar(k, i)}>Quitar</button></div>))}
      {tipo ? (
        <div className="re-otro">
          <input type="text" placeholder={tipo === 'ing' ? 'Por ejemplo: un bono de salida pactado' : 'Por ejemplo: equipo no devuelto'} value={concepto} onChange={e => setConcepto(e.target.value)} />
          <input type="text" inputMode="decimal" placeholder="Bs" value={monto} onChange={e => setMonto(e.target.value)} style={{ width: 110 }} />
          <button className="pl-btn-save bc-chico" onClick={agregar}>Agregar</button>
          <button className="pl-btn-cancel bc-chico" onClick={() => setTipo(null)}>Cancelar</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          <button type="button" className="bc-link" onClick={() => setTipo('ing')}><Plus size={13} /> Otro ingreso pactado</button>
          <button type="button" className="bc-link" onClick={() => setTipo('ded')}><Plus size={13} /> Una deducción</button>
        </div>
      )}
    </div>
  )
}

/* LA CONFIGURACIÓN: año de 360 o 365, método con quinquenio, RC-IVA de la vacación y el bono. */
/* ── LA CONFIGURACIÓN DE RETIROS Y QUINQUENIOS ─────────────────────────────────────────────
   14/12/2026: Israel aprobó la maqueta de la «Cuarta respuesta» («va así»). Antes era una ventana que
   se guardaba en un clic; ahora es una pantalla como Vacaciones › Configuración: abre SOLO PARA LEER,
   «Cambiar» por sección (las demás quedan bloqueadas), «Revisar y guardar» muestra antes → después y,
   en A, los retiros sin aprobar cuyo líquido cambia; el motivo es obligatorio y queda en el historial.
   Los finiquitos enviados a aprobar o aprobados no cambian: se guardaron calculados.
   A · el cálculo: el año (no es el de Parámetros), el quinquenio cobrado y dos reglas nuevas, los 90
       días y el redondeo de la vacación (error 5).
   B · impuesto y bonos: el RC-IVA de la vacación (las 4 opciones, como antes: Israel quiere probar el
       flujo con Fabiola antes de cambiarlo) y el bono de antigüedad del último mes.
   C · los plazos, FIJOS: «un ayuda memoria» para RR.HH. (Israel, 14/12); se confirman con Fabiola. */
const OPC_RET = {
  anio: [[360, '360 días (formato del Ministerio)'], [365, '365 días']],
  metodo: [['A', 'Desde el último quinquenio'], ['B', 'Desde el ingreso, restando lo cobrado']],
  dias90: [['cal', 'Días de calendario'], ['com', 'Meses de 30 días']],
  redondeoVac: [['2', 'Redondeados a 2 decimales'], ['ex', 'Exactos (5 decimales, como el kárdex)']],
  rcVacacion: Object.entries(RC_VACACION).map(([k, x]) => [k, x.t]),
  bonoProrrateo: [[true, 'Se prorratea por los días'], [false, 'Va entero']],
}
const NOMBRE_RET = {
  anio: 'Año para los días del finiquito', metodo: 'Con un quinquenio cobrado, la indemnización se cuenta', dias90: 'Los 90 días mínimos se cuentan en',
  redondeoVac: 'Días de vacación en el finiquito', rcVacacion: 'RC-IVA de la vacación', bonoProrrateo: 'Bono de antigüedad en el mes del retiro',
}
const SECCIONES_RET = { A: 'A · El cálculo del finiquito', B: 'B · Impuesto y bonos' }
const CLAVES_RET = { A: ['anio', 'metodo', 'dias90', 'redondeoVac'], B: ['rcVacacion', 'bonoProrrateo'] }
const txtRet = (k, v) => OPC_RET[k].find(x => x[0] === v)?.[1] || (v == null ? 'sin elegir' : String(v))

export function ConfiguracionRetiros() {
  const [cfg, setCfg] = useConfigRetiros()
  const { currentUser } = useUser()
  const { colaboradores } = useOnboardingData()
  const [retiros] = useRetiros()
  const [smnLista] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const d = useDatosFiniquito()
  const [aviso, mostrarAviso] = useAviso()
  const c0 = d.config
  const [b, setB] = useState(c0)
  const [editando, setEditando] = useState(null)
  const [revisando, setRevisando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [entiendo, setEntiendo] = useState(false)
  const cambios = Object.keys(NOMBRE_RET).filter(k => b[k] !== c0[k]).map(k => `${NOMBRE_RET[k]}: ${txtRet(k, c0[k])} → ${txtRet(k, b[k])}`)
  // Lo que cambia en los retiros que todavía no se enviaron a aprobar (los demás quedaron calculados).
  const impacto = useMemo(() => {
    if (!revisando || !cambios.length) return []
    const dB = { ...d, config: { ...c0, ...b } }
    return (retiros || []).filter(r => ['avisado', 'borrador'].includes(r.estado)).map(r => {
      const p = colaboradores.find(c => c.id === r.personaId)
      if (!p) return null
      const smn = smnVigenteEn(smnLista, r.fechaRetiro)?.valor || 0
      try {
        const antes = calcular(d, p, r, smn).aPagar, despues = calcular(dB, p, r, smn).aPagar
        return Math.abs(despues - antes) >= 0.005 ? { r, p, antes, despues } : null
      } catch { return null }
    }).filter(Boolean)
  }, [revisando, b]) // eslint-disable-line react-hooks/exhaustive-deps
  const salir = () => { setEditando(null); setRevisando(false); setMotivo(''); setEntiendo(false) }
  const cancelar = () => { setB(c0); salir() }
  const motivoOk = motivo.trim().length >= 10
  const pideEntiendo = editando === 'A'
  const guardar = () => {
    const antes = cfg
    setCfg({ ...b, historial: [{ cuando: ahora(), quien: currentUser.name, seccion: SECCIONES_RET[editando], motivo: motivo.trim(), cambios }, ...(c0.historial || [])] })
    salir()
    window.scrollTo?.(0, 0)
    mostrarAviso(`Se guardó la configuración (${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'})`, () => { setCfg(antes); setB(normalizarConfigRetiros(antes)) })
  }
  const radio = k => (
    <div className="vc-radio">{OPC_RET[k].map(([v, t]) => <label key={String(v)} className={b[k] === v ? 'on' : ''}><input type="radio" checked={b[k] === v} onChange={() => setB(x => ({ ...x, [k]: v }))} /> {t}</label>)}</div>
  )
  const sec = (id, titulo, sub, children) => {
    const fijo = !CLAVES_RET[id]
    return (
      <div className={`vc-sec ${editando === id ? 'vc-editando' : ''} ${editando && editando !== id ? 'vc-apagada' : ''}`}>
        <div className="vc-sec-tit"><h3>{titulo}</h3>
          {fijo ? <span className="vc-chip">Fijos</span> : !editando ? <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setEditando(id)}>Cambiar</button> : editando === id ? <span className="vc-chip ambar">Cambiando</span> : null}
        </div>
        <p>{sub}</p>
        <fieldset className="vc-fs" disabled={editando !== id}>{children}</fieldset>
        {editando === id && <div className="vc-sec-pie">
          <span className="vc-tenue">{cambios.length ? `${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'} sin guardar` : 'Todavía no cambió nada'}</span>
          <button type="button" className="pl-btn-cancel" onClick={cancelar}>Cancelar</button>
          <button type="button" className="pl-btn-save" disabled={!cambios.length} onClick={() => { setRevisando(true); window.scrollTo?.(0, 0) }}>Revisar y guardar</button>
        </div>}
      </div>
    )
  }
  const hist = c0.historial || []
  return (
    <div className="content-scroll vc">
      <Link to="/remuneracion/retiros" className="bc-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Retiros</Link>
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Configuración de retiros y quinquenios</h1><p className="pl-subtitle">{editando ? `Está cambiando ${SECCIONES_RET[editando]}. Lo demás queda bloqueado hasta que guarde o cancele.` : 'Solo para leer. Para cambiar algo, elija «Cambiar» en la sección: pide revisar y el motivo, y queda en el historial.'}</p></div>
      </div>
      {revisando ? (
        <div className="vc-sec vc-editando" style={{ maxWidth: 940 }}>
          <h3>Revise el cambio antes de guardarlo</h3>
          <p>{SECCIONES_RET[editando]}. Vale desde que lo guarde, para toda la empresa.</p>
          <table className="vc-mini" style={{ width: '100%', maxWidth: 'none' }}><thead><tr><th>Qué cambia</th></tr></thead><tbody>
            {cambios.map((c, i) => <tr key={i}><td>{c}</td></tr>)}
          </tbody></table>
          {editando === 'A' && (impacto.length ? <>
            <div className="vc-aviso" style={{ margin: '12px 0 6px' }}>Cambia el líquido de <b>{pl(impacto.length, 'retiro sin aprobar', 'retiros sin aprobar')}</b>. Los enviados a aprobar y los aprobados no cambian.</div>
            <table className="vc-mini" style={{ width: '100%', maxWidth: 'none' }}><thead><tr><th>Colaborador</th><th>Último día</th><th style={{ textAlign: 'right' }}>Líquido hoy</th><th style={{ textAlign: 'right' }}>Con el cambio</th><th style={{ textAlign: 'right' }}>Diferencia</th></tr></thead><tbody>
              {impacto.map(x => <tr key={x.r.id}><td>{x.p.name}</td><td>{fechaTxt(x.r.fechaRetiro)}</td><td style={{ textAlign: 'right' }}>{bs(x.antes)}</td><td style={{ textAlign: 'right' }}><b>{bs(x.despues)}</b></td><td style={{ textAlign: 'right' }}>{x.despues > x.antes ? '+' : ''}{bs(x.despues - x.antes)}</td></tr>)}
            </tbody></table>
          </> : <div className="vc-bien" style={{ margin: '12px 0 6px' }}>No cambia el líquido de ningún retiro sin aprobar. Los enviados a aprobar y los aprobados no cambian.</div>)}
          <label style={{ display: 'block', margin: '14px 0 4px', fontSize: 13, fontWeight: 600 }}>¿Por qué se cambia? <span className="vc-rojo">*</span></label>
          <textarea value={motivo} onChange={e => setMotivo(e.target.value)} rows={3} placeholder="Por ejemplo: la asesora legal confirmó que los 90 días se cuentan en meses de 30 días (nota AL-022/2027)." style={{ width: '100%', maxWidth: 640, font: 'inherit', fontSize: 13, padding: 8, borderRadius: 8, border: '1px solid var(--border)' }} />
          <small className="vc-tenue" style={{ display: 'block' }}>Queda en el historial con su nombre y la fecha. Al menos 10 letras.</small>
          {pideEntiendo && <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', margin: '12px 0 0', fontSize: 13 }}><input type="checkbox" checked={entiendo} onChange={e => setEntiendo(e.target.checked)} style={{ marginTop: 2 }} /> <span>Entiendo que esto cambia el cálculo de los finiquitos sin aprobar de toda la empresa.</span></label>}
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button type="button" className="pl-btn-cancel" onClick={() => setRevisando(false)}>Volver a cambiar</button>
            <button type="button" className="pl-btn-cancel" onClick={cancelar}>Cancelar todo</button>
            <button type="button" className="pl-btn-save" disabled={!motivoOk || (pideEntiendo && !entiendo)} onClick={guardar}>Guardar el cambio</button>
          </div>
        </div>
      ) : <>
        {sec('A', SECCIONES_RET.A, 'Cambia los finiquitos que todavía no se enviaron a aprobar. Los demás quedan como se calcularon.', <>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.anio}<small>Para la indemnización y el aguinaldo: promedio ÷ este número. No es el de Parámetros › Base de cálculo del año, que cuenta la antigüedad para el bono.</small></div><div>{radio('anio')}</div></div>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.metodo}</div><div>{radio('metodo')}</div></div>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.dias90} <span className="vc-nuevo">NUEVO</span><small>Con menos de 90 días no corresponde indemnización.</small></div><div>{radio('dias90')}<small>{b.dias90 === 'com' ? 'Como se resta a mano: del 12/11 al 09/02 son 2 meses y 28 días = 88 días.' : 'Los días corridos, con el primero y el último: del 12/11 al 09/02 son 90 días.'}</small></div></div>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.redondeoVac} <span className="vc-nuevo">NUEVO</span><small>Lo que se ve en la pantalla y en el formulario del Ministerio.</small></div><div>{radio('redondeoVac')}<small>{b.redondeoVac === 'ex' ? 'Se multiplica con todos los decimales y la pantalla los muestra: «25,77778 días × …».' : 'Se redondean antes de multiplicar, para que la cuenta se pueda rehacer con una calculadora: «25,78 días × …».'}</small></div></div>
        </>)}
        {sec('B', SECCIONES_RET.B, 'Lo que se descuenta y cómo entra el bono en el último mes.', <>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.rcVacacion}<small>Pendiente: probar el flujo con Fabiola.</small></div><div>{radio('rcVacacion')}<small>{RC_VACACION[b.rcVacacion]?.d}.</small></div></div>
          <div className="vc-fila-cfg"><div>{NOMBRE_RET.bonoProrrateo}<small>De fábrica, prorrateado. La empresa puede pagarlo entero.</small></div><div>{radio('bonoProrrateo')}<small>{b.bonoProrrateo === false ? 'Se paga el bono del mes completo, aunque trabaje solo unos días.' : 'Bono ÷ 30 × los días trabajados en el mes del retiro.'}</small></div></div>
        </>)}
        {sec('C', 'C · Plazos', 'Un ayuda memoria para RR.HH.: Souly cuenta los días y avisa, no frena. Son fijos; se confirman con Fabiola.', <>
          <div className="vc-fila-cfg"><div>Pagar el finiquito</div><div style={{ fontSize: 13 }}><b>{DIAS_PLAZO_FINIQUITO} días</b> desde el último día de trabajo<small>En la lista de retiros: «vence en …» y el aviso a 7 días.</small></div></div>
          <div className="vc-fila-cfg"><div>Pagar el quinquenio</div><div style={{ fontSize: 13 }}><b>{DIAS_PLAZO_QUINQUENIO} días</b> desde la carta<small>«Un mes desde la carta», contado como 30 días.</small></div></div>
        </>)}
      </>}
      <div className="vc-sec-cab" style={{ maxWidth: 940 }}><h2>Historial de cambios</h2></div>
      <div className="vc-tw" style={{ maxWidth: 940 }}><table>
        <thead><tr><th>Cuándo</th><th>Quién</th><th>Qué cambió</th><th>Por qué</th></tr></thead>
        <tbody>
          {hist.map((h, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{fechaHora(h.cuando)}</td><td>{h.quien}</td><td style={{ fontSize: 12.5 }}>{h.seccion && <b>{h.seccion.split(' · ')[0]} · </b>}{(h.cambios || []).join(' · ')}</td><td style={{ fontSize: 12.5 }}>{h.motivo || <span className="vc-tenue">—</span>}</td></tr>)}
          {!hist.length && <tr><td colSpan={4} className="vc-tenue">Todavía no hay cambios.</td></tr>}
        </tbody>
      </table></div>
      {aviso}
    </div>
  )
}

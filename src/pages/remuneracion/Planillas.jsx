import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Archive, ChevronDown, ChevronRight, Plus, TableProperties, UserPlus } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import { calcularMes, fotoDeEntradas } from '../../data/remuneracion/mes'
import { ESTADOS, ahora, esMesFuturo, fechaHora, hoyTxt, nombreMes, nombreMesCorto, ordenados, siguienteAGenerar } from '../../data/remuneracion/periodos'
import { VentanaConfirmar } from './confirmar'
import { useAjustes, useAnuladas, useBonosEmpresa, useMontosBonos, useEntradasDescuentos, useEntradasRcIva, useParametrosGuardados, usePeriodos, useCajasSalud, useSucursalesGestora, useSucursalesMinisterio } from './useRemuneracion'
import Bitacora from './Bitacora'
import { resumenObservaciones } from '../../data/remuneracion/observaciones'
import { planillaOVT } from '../../data/remuneracion/ovt'
import { PestanasPlanilla } from './PestanasPlanilla'
import './remuneracion.css'

/* PLANILLA DE SUELDOS › PLANILLAS — la lista de meses.

   De la propuesta A, con lo que Israel pidió mejorar (05/10/2026): el mes en curso arriba y
   resaltado, los meses agrupados por año, cada fila con EN QUÉ PASO VA (los cuatro puntos; eran cinco hasta el 06/10/2026), los
   descuentos además del líquido y la variación contra el mes anterior. Toda la fila se abre.

   CADA PLANILLA SE MUESTRA CON SU FOTO (06/10/2026): la de borrador o revisión, con los datos
   que tomó al generarse o al recalcular; la aprobada, con los números que congeló. Abajo, a
   pedido, las ANULADAS: no se borran, quedan en solo lectura con su motivo y su bitácora. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export function ChipEstado({ estado }) {
  return <span className={`rm-chip ${estado}`}>{ESTADOS[estado]?.label || estado}</span>
}

export default function Planillas() {
  const navigate = useNavigate()
  const { colaboradores, nodos, organigrama } = useOnboardingData()
  const { currentUser } = useUser()
  const guardados = useParametrosGuardados()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [periodos, setPeriodos] = usePeriodos()
  const [ajustes] = useAjustes()
  const [anuladas] = useAnuladas()
  const [bonosEmpresa] = useBonosEmpresa()
  const [montosBonos] = useMontosBonos()
  const entradasDesc = useEntradasDescuentos()
  const entradasRc = useEntradasRcIva()
  const [verAnuladas, setVerAnuladas] = useState(false)
  const [abierta, setAbierta] = useState(null) // la anulada que muestra su bitácora

  const filas = useMemo(() => ordenados(periodos).map(per => {
    const info = periodos[per]
    const mes = info.estado === 'aprobada' && info.congelada
      ? info.congelada
      : calcularMes(per, { ...(info.foto || { colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, ...entradasDesc, ...entradasRc }), nodos, organigrama, delMes: ajustes[per], periodos })
    return { per, info, suma: mes.suma, personas: mes.filas.length, mes }
  }), [periodos, colaboradores, nodos, organigrama, guardados, ajustes, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, entradasDesc, entradasRc])
  const lista = filas.map(x => x.per)
  /* EL MES ABIERTO VA APARTE, ARRIBA (20/10/2026): con su paso, sus números y lo que falta para
     enviarlo. Abajo, la historia. */
  const mesAbierto = filas.find(x => x.info.estado !== 'aprobada') || null
  const anteriores = filas.filter(x => x !== mesAbierto)

  const sig = siguienteAGenerar(periodos)
  const [futuro, setFuturo] = useState(false) // confirma antes de generar un mes que todavía no llegó
  function generar(confirmado = false) {
    if (sig.bloqueo) return
    if (!confirmado && esMesFuturo(sig.periodo)) { setFuturo(true); return }
    setFuturo(false)
    // Una planilla anulada de este mismo mes se menciona: se está generando de nuevo.
    const antes = anuladas.filter(a => a.periodo === sig.periodo).length
    setPeriodos(prev => ({
      ...prev,
      [sig.periodo]: {
        estado: 'borrador', generada: ahora(), por: currentUser.name,
        foto: fotoDeEntradas({ colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, ...entradasDesc, ...entradasRc }, sig.periodo),
        bitacora: [{ cuando: ahora(), quien: currentUser.name, que: antes ? `Generó la planilla de nuevo (hay ${antes === 1 ? 'una anulada' : `${antes} anuladas`} de este mes)` : 'Generó la planilla' }],
      },
    }))
    navigate(`/remuneracion/planilla/${sig.periodo}?paso=1`)
  }

  const cabecera = (
    <div className="pl-header">
      <div>
        <h1 className="pl-title">Planillas</h1>
        <p className="pl-subtitle">Una por mes, de toda la empresa. El mes abierto va arriba, con lo que falta para enviarlo.</p>
      </div>
      <button className="pl-btn-save" onClick={() => generar()} disabled={!!sig.bloqueo} title={sig.bloqueo || undefined}
        style={sig.bloqueo ? { opacity: .5, cursor: 'not-allowed' } : undefined}>
        <Plus size={14} /> Generar planilla de {nombreMes(sig.periodo)}
      </button>
      {futuro && (
        <VentanaConfirmar titulo={`Generar la planilla de ${nombreMes(sig.periodo)}`} no="No, esperar" si="Sí, generarla" peligro={false} onNo={() => setFuturo(false)} onSi={() => generar(true)}>
          <p style={{ margin: 0 }}>Hoy es <b>{hoyTxt()}</b>: {nombreMes(sig.periodo)} <b>todavía no llegó</b>.</p>
          <p className="bc-tenue" style={{ margin: '8px 0 0', fontSize: 13 }}>Se calcula con lo que hoy dice cada ficha y con los parámetros que rigen en ese mes: si hay un cambio programado (por ejemplo, un salario mínimo nuevo), ya se usa. Se puede generar igual, para adelantar.</p>
        </VentanaConfirmar>
      )}
    </div>
  )

  const pestanas = <PestanasPlanilla en="Sueldos" />

  if (!colaboradores.some(c => c.status !== 'desvinculado')) {
    return (
      <div className="content-scroll">
        {cabecera}
        <div className="sec-card">
          <EmptyState icon={UserPlus} title="Todavía no hay colaboradores"
            description="La planilla se arma con la gente de Gestión de personas y los datos de pago de su ficha. Dé de alta a los colaboradores o cargue los casos de prueba desde «Datos de la demo» › «Colaboradores para Remuneración»."
            actionLabel="Ir a Colaboradores" actionIcon={UserPlus} onAction={() => navigate('/personas/colaboradores')} />
        </div>
      </div>
    )
  }

  return (
    <div className="content-scroll">
      {cabecera}
      {pestanas}
      {!lista.length ? (
        <div className="sec-card">
          <EmptyState icon={TableProperties} title="Todavía no hay planillas"
            description={`La primera es la de ${nombreMes(sig.periodo)}. Después, el sistema propone siempre el mes que sigue: no se puede generar dos veces el mismo ni saltearse uno.`}
            actionLabel={`Generar planilla de ${nombreMes(sig.periodo)}`} actionIcon={Plus} onAction={() => generar()} />
        </div>
      ) : (
        <>
          {mesAbierto && <MesAbierto x={mesAbierto} onAbrir={q => navigate(`/remuneracion/planilla/${mesAbierto.per}${q || ''}`)} />}
          {anteriores.length > 0 && (<>
            {mesAbierto && <h3 className="rm-h3">Meses anteriores</h3>}
            <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="as-table rm-tabla pll-tabla rm-meses">
                <thead>
                  <tr>
                    <th>Mes</th><th>Estado</th><th className="num">Personas</th>
                    <th className="num">Total ganado</th><th className="num">Descuentos</th><th className="num">Líquido pagable</th>
                    <th>Contra el mes anterior</th><th />
                  </tr>
                </thead>
                <tbody>
                  {anteriores.map(({ per, info, suma, personas }, i) => {
                    const anio = per.slice(0, 4)
                    const prev = filas[filas.findIndex(f => f.per === per) + 1]
                    const d = prev?.suma.totalGanado ? (suma.totalGanado - prev.suma.totalGanado) / prev.suma.totalGanado * 100 : null
                    return [
                      (i === 0 || anteriores[i - 1].per.slice(0, 4) !== anio) && (
                        <tr key={`a${anio}`} className="rm-anio"><td colSpan={8}>{anio}</td></tr>
                      ),
                      <tr key={per} className="rm-clic" onClick={() => navigate(`/remuneracion/planilla/${per}`)}>
                        <td>
                          <div className="pll-fuerte">{nombreMesCorto(per)}</div>
                          <div className="rm-sub">
                            {info.estado === 'aprobada' && info.aprobada
                              ? `Aprobada el ${fechaHora(info.aprobada)}${info.aprobadaPor ? ` por ${info.aprobadaPor}` : ''}`
                              : `Generada el ${fechaHora(info.generada)} por ${info.por}`}
                          </div>
                        </td>
                        <td><ChipEstado estado={info.estado} /></td>
                        <td className="num">{personas}</td>
                        <td className="num">{bs(suma.totalGanado)}</td>
                        <td className="num">{bs(suma.descuentos)}</td>
                        <td className="num pll-liquido">{bs(suma.liquido)}</td>
                        <td>
                          {d === null ? <span className="rm-var igual">—</span>
                            : Math.abs(d) < 0.05 ? <span className="rm-var igual">Sin cambio</span>
                            : <span className={`rm-var ${d > 0 ? 'sube' : 'baja'}`}>{d > 0 ? '▲' : '▼'} {Math.abs(d).toFixed(1).replace('.', ',')} %</span>}
                        </td>
                        <td className="num"><ChevronRight size={16} style={{ color: 'var(--text-muted)' }} /></td>
                      </tr>,
                    ]
                  })}
                </tbody>
              </table>
            </div>
          </>)}
        </>
      )}

      {/* LAS ANULADAS, aparte y a pedido: no cuentan, no se editan y no se pueden volver a abrir.
          Se ven con su motivo y, al tocarlas, con su bitácora entera. */}
      {anuladas.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <button className="pl-btn-cancel" onClick={() => setVerAnuladas(v => !v)}>
            <Archive size={14} /> {verAnuladas ? 'Ocultar las anuladas' : `Ver las anuladas · ${anuladas.length}`}
          </button>
          {verAnuladas && (
            <div className="as-table-wrap" style={{ overflowX: 'auto', marginTop: 10 }}>
              <table className="as-table rm-tabla pll-tabla">
                <thead><tr><th>Mes</th><th>Estado</th><th>Anulada</th><th>Motivo</th><th className="num">Personas</th><th className="num">Líquido pagable</th><th /></tr></thead>
                <tbody>
                  {anuladas.map((a, i) => [
                    <tr key={`a${i}`} className="rm-clic rm-anulada" onClick={() => setAbierta(x => (x === i ? null : i))}>
                      <td><div className="pll-fuerte">{nombreMesCorto(a.periodo)}</div><div className="rm-sub">Generada el {fechaHora(a.generada)} por {a.por}</div></td>
                      <td><ChipEstado estado="anulada" /></td>
                      <td>{fechaHora(a.anulada)} · {a.anuladaPor}</td>
                      <td style={{ whiteSpace: 'normal' }}>{a.motivo}</td>
                      <td className="num">{a.personas}</td>
                      <td className="num">{bs(a.suma?.liquido)}</td>
                      <td className="num">{abierta === i ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</td>
                    </tr>,
                    abierta === i && (
                      <tr key={`b${i}`}><td colSpan={7} style={{ background: 'var(--surface-2, transparent)' }}><Bitacora items={a.bitacora} /></td></tr>
                    ),
                  ])}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* EL MES ABIERTO: en qué paso va, sus números y lo que falta antes de enviarlo a aprobación
   (las observaciones de la hoja, agrupadas como en el paso 3). */
const PASOS_MES = ['Personas', 'Novedades', 'Revisar y aprobar', 'Salidas']
function MesAbierto({ x, onAbrir }) {
  const { per, info, suma, personas, mes } = x
  const hechos = ESTADOS[info.estado].paso
  const obs = resumenObservaciones(mes.filas, mes.p, new Set(planillaOVT(mes.filas, mes.p).conErrores.map(y => y.persona.id)))
  const tipo = k => obs.tipos.find(t => t.key === k)
  const faltas = [
    obs.total > 0 && { t: `${obs.total} ${obs.total === 1 ? 'observación' : 'observaciones'} en ${obs.personas} ${obs.personas === 1 ? 'persona' : 'personas'}`, q: '?paso=3&obs=1' },
    tipo('tope')?.n > 0 && { t: `${tipo('tope').n} ${tipo('tope').n === 1 ? 'persona pasa' : 'personas pasan'} el tope de descuentos`, q: '?paso=3&obs=1' },
    tipo('variables')?.n > 0 && { t: `${tipo('variables').n} con montos variables sin cargar o sin aceptar`, q: '?paso=2' },
    // RC-IVA (22/10/2026): sin la UFV inicial y la final del mes, la planilla no se aprueba.
    !(mes.p.ufvInicial && mes.p.ufvFinal) && { t: 'Falta la UFV del mes (Parámetros › RC-IVA): sin ella no se aprueba', q: '?paso=3' },
  ].filter(Boolean)
  return (
    <section className="rm-abierta">
      <div className="rm-ab-cab">
        <div>
          <ChipEstado estado={info.estado} /> <h2>{nombreMes(per).replace(' de ', ' ')}</h2>
          <small>Generada el {fechaHora(info.generada)} por {info.por} · {personas.toLocaleString('es-ES')} {personas === 1 ? 'persona' : 'personas'}</small>
        </div>
        <div className="rm-ab-pasos">{PASOS_MES.map((t, i) => <span key={t} className={i < hechos ? 'ok' : i === hechos ? 'act' : ''}>{i < hechos ? '✓ ' : ''}{t}</span>)}</div>
        <button className="pl-btn-save" onClick={() => onAbrir(`?paso=${Math.min(4, hechos + 1)}`)}>Seguir con «{PASOS_MES[Math.min(3, hechos)]}» <ChevronRight size={14} /></button>
      </div>
      <div className="mc-num" style={{ marginBottom: 0 }}>
        <div><span>Total ganado</span><b>{bs(suma.totalGanado)}</b></div>
        <div><span>Descuentos</span><b>{bs(suma.descuentos)}</b></div>
        <div><span>Líquido pagable</span><b className="verde">{bs(suma.liquido)}</b></div>
        <div><span>Personas</span><b>{personas.toLocaleString('es-ES')}</b></div>
      </div>
      {info.estado === 'borrador' && (
        <div className="rm-ab-falta">
          {faltas.length ? <><b>Antes de enviar a aprobación:</b>{faltas.map(f => <button key={f.t} type="button" onClick={() => onAbrir(f.q)}><AlertTriangle size={13} /> {f.t}</button>)}</>
            : <span className="pll-tenue">Sin observaciones: lista para revisar y enviar.</span>}
        </div>
      )}
    </section>
  )
}

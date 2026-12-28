import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Banknote, Check, CalendarClock, ChevronRight, FileText, Gift, HeartHandshake, Handshake, Inbox, Palmtree, PlusCircle, Timer } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import Avatar from '../../components/personas/Avatar'
import { calcularMes } from '../../data/remuneracion/mes'
import { parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { diaLocal, fechaHora, nombreMes, nombreMesCorto, ordenados, siguienteAGenerar } from '../../data/remuneracion/periodos'
import { presentadas } from '../../data/remuneracion/reabrir'
import { fechaTxt, plazoRetiro, plazoTxt } from '../../data/remuneracion/retiros'
import { EN_CURSO_Q, plazoQuinquenio } from '../../data/remuneracion/quinquenios'
import { Etiqueta } from '../asistenciaPro/comunes'
import { bs, num, usePersonasConUbicacion } from './bonosComunes'
import { resumenDelBono } from './CatalogoBonos'
import { ChipEstado } from './Planillas'
import { usePendientesDescuentos } from './PorResolver'
import { useAjustes, useBoletas, useBonosEmpresa, useCajasSalud, useEntradasDescuentos, useEntradasRcIva, useMontosBonos, useParametrosGuardados, usePeriodos, useQuinquenios, useRetiros, useSucursalesGestora, useSucursalesMinisterio, useVacaciones } from './useRemuneracion'
import viaSaludando from '../../assets/imagenes/via_saludando.png'
import '../../components/asistencia/asistencia.css'
import './remuneracion.css'

/* PLANILLAS Y SALARIOS › INICIO (24/12/2026, pedido de la usuaria: «así mismo un inicio», como el de
   Asistencia Pro). Responde EN QUÉ PUNTO VA LA PLANILLA DEL MES: los cinco pasos dentro del banner, lo
   hecho en verde y el que toca resaltado. Debajo, los montos del mes y las últimas planillas; a la
   derecha, lo que falta resolver y los plazos de pago. Solo lee: no guarda ni calcula nada propio. */

const VER_MESES = 6
const EN_CURSO = ['avisado', 'borrador', 'revision', 'aprobado', 'pagoListo'] // los mismos estados que la lista de Retiros
const plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`
const mesTxt = per => nombreMes(per).replace(' de ', ' ')

export default function InicioRemuneracion() {
  const navegar = useNavigate()
  const { currentUser } = useUser()
  const { colaboradores, nodos, organigrama } = useOnboardingData()
  const guardados = useParametrosGuardados()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [periodos] = usePeriodos()
  const [ajustes] = useAjustes()
  const [bonosEmpresa] = useBonosEmpresa()
  const [montosBonos] = useMontosBonos()
  const entradasDesc = useEntradasDescuentos()
  const entradasRc = useEntradasRcIva()
  const [boletas] = useBoletas()
  const [vacaciones] = useVacaciones()
  const [retiros] = useRetiros()
  const [quinquenios] = useQuinquenios()
  const pend = usePendientesDescuentos()
  const ctx = usePersonasConUbicacion()
  const hoy = diaLocal()

  /* Los mismos números que Planillas: la aprobada, con lo que congeló; la abierta, con su foto. */
  const filas = useMemo(() => ordenados(periodos).slice(0, VER_MESES).map(per => {
    const info = periodos[per]
    const mes = info.estado === 'aprobada' && info.congelada
      ? info.congelada
      : calcularMes(per, { ...(info.foto || { colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, ...entradasDesc, ...entradasRc }), nodos, organigrama, delMes: ajustes[per], periodos })
    return { per, info, suma: mes.suma, personas: mes.filas.length }
  }), [periodos, colaboradores, nodos, organigrama, guardados, ajustes, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, entradasDesc, entradasRc])
  const actual = filas.find(x => x.info.estado !== 'aprobada') || filas[0] || null

  const perRef = mesDeReferencia(periodos)
  const bonosFaltan = useMemo(() => {
    const p = parametrosDelPeriodo(perRef, guardados)
    return bonosEmpresa.filter(b => b.estado === 'activo' && b.calculo === 'mes').reduce((a, b) => a + resumenDelBono(b, ctx, perRef, p, montosBonos[perRef]).faltan, 0)
  }, [perRef, guardados, bonosEmpresa, ctx, montosBonos])

  const cuenta = tipo => (pend?.items || []).filter(x => x.tipo === tipo).length
  const activos = new Set(colaboradores.filter(c => c.status !== 'desvinculado').map(c => c.id))
  const vacPorAprobar = (vacaciones || []).filter(v => v.origen === 'celular' && v.estado === 'pendiente' && activos.has(v.personaId)).length
  /* `mes`: cambia la planilla de este mes. Lo demás espera respuesta, pero no la frena. */
  const porResolver = [
    { n: bonosFaltan, mes: true, ico: PlusCircle, t: 'Bonos', d: 'Montos por cargar o aceptar', ir: `/remuneracion/bonos/carga?mes=${perRef}` },
    { n: (pend?.items || []).filter(x => x.tipo === 'monto').reduce((a, x) => a + x.n, 0), mes: true, ico: FileText, t: 'Descuentos', d: 'Montos por cargar o aceptar', ir: `/remuneracion/descuentos/carga?mes=${perRef}` },
    { n: cuenta('autorizacion'), mes: true, ico: FileText, t: 'Descuentos', d: 'Sin autorización firmada', ir: '/remuneracion/descuentos/catalogo' },
    { n: cuenta('anticipo'), mes: true, ico: Timer, t: 'Anticipos', d: 'Por aprobar', ir: '/remuneracion/descuentos/anticipos' },
    { n: cuenta('quincena'), mes: true, ico: Banknote, t: 'Quincena', d: 'Sin marcar como pagada', ir: '/remuneracion/descuentos/anticipos' },
    { n: cuenta('prestamo'), mes: true, ico: Handshake, t: 'Préstamos', d: 'Por aprobar', ir: '/remuneracion/descuentos/prestamos' },
    { n: vacPorAprobar, ico: Palmtree, t: 'Vacaciones', d: 'Pedidas desde el celular', ir: '/remuneracion/vacaciones/solicitudes' },
    { n: pend?.subsidios?.total || 0, ico: HeartHandshake, t: 'Subsidios', d: 'Entregas y pagos por registrar', ir: '/remuneracion/subsidios/maternidad' },
  ].filter(x => x.n > 0)
  const delMes = porResolver.filter(x => x.mes).reduce((a, x) => a + x.n, 0)
  const total = porResolver.reduce((a, x) => a + x.n, 0)

  /* Los plazos de pago que corren: finiquitos y quinquenios, el más cercano primero. */
  const persona = id => colaboradores.find(c => c.id === id)
  const plazos = [
    ...(retiros || []).filter(r => EN_CURSO.includes(r.estado) && (r.fechaRetiro <= hoy || r.estado !== 'avisado')).map(r => ({ id: r.id, p: persona(r.personaId), que: 'Finiquito', fecha: plazoRetiro(r), ir: `/remuneracion/retiros/${r.id}` })),
    ...(quinquenios || []).filter(q => EN_CURSO_Q.includes(q.estado) && plazoQuinquenio(q)).map(q => ({ id: q.id, p: persona(q.personaId), que: q.tipo === 'adelanto' ? 'Adelanto de indemnización' : 'Quinquenio', fecha: plazoQuinquenio(q), ir: `/remuneracion/quinquenio/${q.id}` })),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha))

  const sig = siguienteAGenerar(periodos)
  const estado = actual?.info.estado
  const nPres = actual ? presentadas(actual.info).length : 0
  const regBol = actual ? boletas[actual.per] : null
  const publicadas = !!regBol && (!!regBol.meta?.publicada || Object.values(regBol.personas || {}).some(x => x?.publicada))
  const per = actual?.per

  /* EL PASO QUE TOCA. */
  const toca = !actual ? 0 : estado === 'borrador' ? (delMes ? 0 : 2) : estado === 'revision' ? 2 : !nPres ? 3 : !publicadas ? 4 : 5
  const irPaso = n => (actual ? `/remuneracion/planilla/${per}?paso=${n}` : '/remuneracion/planilla')
  const pasos = [
    { tit: 'Datos del mes', dato: estado === 'aprobada' ? 'Cargados' : delMes ? `${num(delMes)} por resolver` : 'Todo cargado', ir: porResolver.find(x => x.mes)?.ir || '/remuneracion/bonos/catalogo' },
    { tit: 'Novedades', dato: actual ? plural(actual.personas, 'persona', 'personas') : 'Sin planilla', ir: irPaso(estado === 'aprobada' ? 1 : 2) },
    { tit: 'Aprobar', dato: estado === 'aprobada' ? 'Aprobada' : estado === 'revision' ? 'En aprobación' : 'Sin enviar', ir: irPaso(3) },
    { tit: 'Declarar', dato: nPres ? plural(nPres, 'presentada', 'presentadas') : 'Sin presentar', ir: irPaso(4) },
    { tit: 'Boletas', dato: publicadas ? 'Publicadas' : 'Sin publicar', ir: publicadas || estado === 'aprobada' ? `/remuneracion/boletas?mes=${per}` : '/remuneracion/boletas' },
  ]
  const queToca = !actual ? <>Todavía no hay planillas: la primera es la de {mesTxt(sig.periodo)}.</> : {
    0: <>Te toca completar los datos del mes: {delMes === 1 ? 'queda 1 por resolver' : `quedan ${num(delMes)} por resolver`}.</>,
    2: estado === 'revision' ? <>Está en aprobación: falta que la aprueben.</> : <>Te toca revisarla y enviarla a aprobación.</>,
    3: <>Está aprobada: te toca declararla.</>,
    4: <>Está declarada: te toca publicar las boletas.</>,
    5: <>Está cerrada. La siguiente es la de {mesTxt(sig.periodo)}.</>,
  }[toca]
  const boton = !actual || toca === 5 ? { t: 'Ir a Planillas', ir: '/remuneracion/planilla' }
    : toca === 0 ? { t: 'Completar los datos', ir: pasos[0].ir }
    : { t: ['', '', estado === 'revision' ? 'Ver la planilla' : 'Revisar la planilla', 'Declarar', 'Publicar las boletas'][toca], ir: pasos[toca].ir }

  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  const nombre = currentUser?.name?.split(' ')[0] || ''

  return (
    <div className="content-scroll at-q ri">
      <div className="at-q-barra"><h1 className="pl-title">Inicio</h1></div>

      <div className="two-col at-q-cols">
        <div className="at-q-izq">
          <section className="welcome-banner at-q-banner ap-camino-banner">
            <div className="welcome-left">
              <img src={viaSaludando} alt="" className="welcome-mascot" />
              <div className="welcome-content">
                <div className="welcome-title">{saludo}{nombre && `, ${nombre}`}</div>
                <div className="welcome-sub">{actual && <>La planilla de <strong className="at-q-verde">{mesTxt(per)}</strong>. </>}{queToca}</div>
                <div className="at-q-acciones">
                  <button type="button" className="at-q-btn-fuerte" onClick={() => navegar(boton.ir)}>{boton.t} <ArrowRight size={16} aria-hidden="true" /></button>
                </div>
              </div>
            </div>
            <ol className="ap-camino" style={{ '--ap-camino-avance': `${(Math.min(toca, 4) / 4) * 80}%` }} aria-label="De los datos del mes a las boletas">
              {pasos.map((p, i) => {
                const e = i < toca ? 'ok' : i === toca ? 'ahora' : ''
                return (
                  <li key={p.tit}>
                    <button type="button" className={`ap-camino-paso ${e}`} onClick={() => navegar(p.ir)} aria-current={e === 'ahora' ? 'step' : undefined}>
                      <i aria-hidden="true">{e === 'ok' ? <Check size={15} strokeWidth={3} /> : i + 1}</i>
                      <b>{p.tit}</b>
                      <small>{p.dato}</small>
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="at-q-card">
            <div className="at-q-card-cab" style={{ alignItems: 'center' }}>
              <h2>{actual ? `Planilla de ${mesTxt(per)}` : 'Planillas'}</h2>
            </div>
            {actual ? (<>
              {/* La cuenta del mes, en el orden en que se hace. */}
              <div className="ri-cuenta" role="group" aria-label={`Montos de ${mesTxt(per)}`}>
                <div><span>Total ganado</span><b><small>Bs</small> {bs(actual.suma.totalGanado)}</b></div>
                <i aria-hidden="true">−</i>
                <div><span>Descuentos</span><b><small>Bs</small> {bs(actual.suma.descuentos)}</b></div>
                <i aria-hidden="true">=</i>
                <div className="final"><span>Líquido pagable</span><b><small>Bs</small> {bs(actual.suma.liquido)}</b></div>
              </div>
              <div className="ri-sub"><h3>Últimas planillas</h3><button type="button" className="chip-link" onClick={() => navegar('/remuneracion/planilla')}>Ver todas</button></div>
              <div className="ap-tabla-pag">
                <table className="as-table ap-tabla">
                  <thead><tr><th>Mes</th><th>Estado</th><th className="num ri-ancho">Personas</th><th className="num">Líquido pagable</th><th /></tr></thead>
                  <tbody>
                    {filas.map(({ per: m, info, suma, personas }) => {
                      const abierta = info.estado !== 'aprobada'
                      const ir = () => navegar(`/remuneracion/planilla/${m}`)
                      return (
                        <tr key={m} className="ap-clic" onClick={ir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && ir()}>
                          <td style={{ whiteSpace: 'nowrap' }}><strong>{nombreMesCorto(m)}</strong><div className="dc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{!abierta && info.aprobada ? `Aprobada el ${fechaHora(info.aprobada).slice(0, 10)}` : `Generada el ${fechaHora(info.generada).slice(0, 10)}`}</div></td>
                          <td><ChipEstado estado={info.estado} /></td>
                          <td className="num ri-ancho">{num(personas)}</td>
                          <td className="num"><strong>{bs(suma.liquido)}</strong></td>
                          <td className="ri-ir"><ChevronRight size={16} aria-hidden="true" /></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>) : <p className="dc-muted" style={{ margin: 0 }}>Todavía no hay planillas. La primera es la de {mesTxt(sig.periodo)}.</p>}
          </section>
        </div>

        <aside className="at-q-rail" aria-label="Lo que falta y los plazos">
          <section className="sec-card">
            <div className="sc-hd">
              <span className="ap-inicio-mini t-ambar"><Inbox size={14} aria-hidden="true" /></span>
              <h3>Por resolver <span className="sc-hd-count">{num(total)}</span></h3>
            </div>
            <div className="sc-body at-q-lista">
              {porResolver.length ? porResolver.map(x => (
                <button key={x.t + x.d} type="button" className="at-q-fila ap-inicio-fila" onClick={() => navegar(x.ir)}>
                  <span className="ri-ico"><x.ico size={16} aria-hidden="true" /></span>
                  <span className="txt"><b>{x.t}</b><span>{x.d}</span></span>
                  <Etiqueta tono="ambar">{num(x.n)}</Etiqueta>
                </button>
              )) : <div className="at-q-ok"><Check size={17} aria-hidden="true" /> Nada por resolver</div>}
            </div>
          </section>

          <section className="sec-card">
            <div className="sc-hd">
              <CalendarClock size={15} style={{ color: 'var(--green-fuerte)' }} aria-hidden="true" />
              <h3>Plazos de pago</h3>
            </div>
            <div className="sc-body at-q-lista">
              {plazos.length ? plazos.slice(0, 5).map(x => {
                const pz = plazoTxt(x.fecha, hoy)
                return (
                  <button key={x.id} type="button" className="at-q-fila ap-inicio-fila" onClick={() => navegar(x.ir)}>
                    {x.p ? <Avatar persona={x.p} size={34} /> : <span className="ri-ico"><Gift size={16} /></span>}
                    <span className="txt"><b>{x.p?.name || '—'}</b><span>{x.que} · hasta el {fechaTxt(x.fecha)}</span></span>
                    {pz.tono && <Etiqueta tono={pz.tono}>{pz.t}</Etiqueta>}
                  </button>
                )
              }) : <div className="at-q-ok"><Check size={17} aria-hidden="true" /> No hay finiquitos ni quinquenios por pagar</div>}
              {plazos.length > 5 && <div className="at-q-truncado">Mostrando 5 de {plazos.length}</div>}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

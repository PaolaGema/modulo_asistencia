import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, ArrowRight, Inbox, PartyPopper, ScanFace } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { rostroPorAprobar } from '../../data/asistenciaData'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useUser } from '../../context/UserContext'
import { fmtFecha, fmtDia, fmtCuando, hoyPro, fijoVale } from '../../data/asistenciaPro/util'
import { TIPOS } from '../../data/asistenciaPro/solicitudes'
import { diasEsperando } from '../../data/asistenciaPro/textos'
import Avatar from '../../components/personas/Avatar'
import Indicadores from './Indicadores'
import { Carpeta, Etiqueta, Filtro, AvanceProceso, TablaPaginada } from './comunes'
import viaSaludando from '../../assets/imagenes/via_saludando.png'
import '../../components/asistencia/asistencia.css'

/* ── ASISTENCIA PRO › INICIO · «EL MES COMO CAMINO» ───────────────────────────────────────────────
   El Inicio de Pro no responde «qué pasa hoy» (eso es Asistencia › Hoy) sino EN QUÉ PUNTO VA EL
   CIERRE DEL MES. Por eso los cinco pasos (Ajustes → Turnos → Marcaciones → Solicitudes → Cierre
   del mes, con los nombres de lo que hay adentro, como Talana y Buk) viven dentro del banner,
   como un camino: lo hecho en verde, el paso que toca resaltado y lo que falta apagado.
   Debajo, cada regional con quiénes esperan aprobación y su avance Procesar → Revisar → Cerrar →
   Planilla; a la derecha, las personas que esperan respuesta y los feriados que vienen.
   Las piezas son las de Hoy (banner, sec-card, at-q-*): aquí solo se suman el camino y el avance. */

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const MAX_LISTA = 5
const corto = iso => fmtFecha(iso).slice(0, 5)
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
/* El avance de una regional en el período: el paso en curso según su estado de proceso. */
const accionDeEstado = { no_iniciado: 'Procesar', revision: 'Revisar', cerrado: 'Ver resumen' }

/* DOS PESTAÑAS (28 dic 2026): «El mes», lo de siempre, para trabajar el cierre; «Indicadores», para decidir. */
const PESTANAS = [['mes', 'El mes'], ['indicadores', 'Indicadores']]
export default function InicioPro() {
  const [params, setParams] = useSearchParams()
  const ver = params.get('ver') === 'indicadores' ? 'indicadores' : 'mes'
  return (
    <div className="content-scroll at-q">
      <div className="at-q-barra">
        <h1 className="pl-title">Inicio</h1>
      </div>
      <Carpeta valor={ver} onCambio={k => setParams(k === 'mes' ? {} : { ver: k })} items={PESTANAS} aria="Inicio" className="ap-inicio-mes">
        {ver === 'mes' ? <ElMes /> : <Indicadores />}
      </Carpeta>
    </div>
  )
}

/* LOS ROSTROS QUE ESPERAN A RR.HH. (31 dic 2026): sin ninguno, la tarjeta no aparece. */
function RostrosPorAprobar() {
  const ap = useAsistenciaPro()
  const at = useAsistencia()
  const navegar = useNavigate()
  const abrir = () => navegar('/asistencia-pro/rostros?ver=aprobar')
  const lista = ap.personas.map(p => ({ p, bio: at.personaPorId.get(String(p.id))?.bio })).filter(x => rostroPorAprobar(x.bio, at.ajustesGenerales))
    .sort((a, b) => a.bio.porAprobar.fecha.localeCompare(b.bio.porAprobar.fecha))
  if (!lista.length) return null
  return (
    <section className="sec-card">
      <div className="sc-hd">
        <span className="ap-inicio-mini t-ambar"><ScanFace size={14} aria-hidden="true" /></span>
        <h3>Rostros por aprobar <span className="sc-hd-count">{lista.length}</span></h3>
        <button type="button" className="chip-link" onClick={abrir}>Revisar</button>
      </div>
      <div className="sc-body at-q-lista">
        {lista.slice(0, 3).map(({ p, bio: { porAprobar: pa } }) => (
          <button key={p.id} type="button" className="at-q-fila ap-inicio-fila" onClick={abrir}>
            <Avatar persona={p} size={34} />
            <span className="txt"><b>{p.name}</b><span>{pa.repite ? 'Lo repite' : 'Primera vez'} · {corto(pa.fecha)}</span></span>
            {pa.parecido < at.ajustesGenerales.marcacion.umbral ? <Etiqueta tono="rojo">Se parece poco</Etiqueta> : <span />}
          </button>
        ))}
        {lista.length > 3 && <div className="at-q-truncado">Mostrando 3 de {lista.length} · el resto está en Rostros</div>}
      </div>
    </section>
  )
}

function ElMes() {
  const ap = useAsistenciaPro()
  const { currentUser } = useUser()
  const navegar = useNavigate()
  const hoy = hoyPro()
  /* El período de trabajo: el último que ya terminó (se procesa el mes vencido). */
  const actual = useMemo(() => [...ap.periodos].sort((a, b) => a.inicio.localeCompare(b.inicio)).filter(p => p.fin < hoy).pop() || ap.periodos[0], [ap.periodos, hoy])
  const [periodoId, setPeriodoId] = useState(actual?.id)
  const periodo = ap.periodos.find(p => p.id === periodoId) || actual

  const sinHorario = useMemo(() => ap.personas.filter(p => ap.programacionDe(p.id, hoy).origen === null), [ap, hoy])
  const deHoy = useMemo(() => ap.manuales.filter(m => m.cuando?.slice(0, 10) === hoy).length, [ap.manuales, hoy])
  /* Lo que espera respuesta, el que más espera primero. Sin las de quien ya no está en la empresa. */
  const pendientes = useMemo(() => ap.solicitudes.filter(s => s.estado === 'pendiente' && ap.personaPorId.has(s.colabId))
    .map(s => ({ s, p: ap.personaPorId.get(s.colabId), espera: diasEsperando(s) }))
    .sort((a, b) => b.espera - a.espera), [ap.solicitudes, ap.personaPorId])
  const n = ap.regionales.length
  const cerrados = ap.regionales.filter(r => ap.procesoDe(periodo?.id, r.id).estado === 'cerrado').length
  const recordatorio = ap.parametros.solicitudes?.recordatorioDias

  /* EL PASO QUE TOCA: sin horario no hay nada que medir (Turnos); con solicitudes abiertas el
     período no se puede cerrar bien (Solicitudes); después, cerrar cada regional (Cierre del mes). */
  const toca = sinHorario.length ? 1 : pendientes.length ? 3 : cerrados < n ? 4 : 5
  const pasos = [
    { tit: 'Ajustes', dato: `${ap.periodos.length} períodos · ${ap.feriados.fijos.length + ap.feriados.ocasionales.length} feriados`, ir: '/asistencia-pro/parametros' },
    { tit: 'Turnos', dato: sinHorario.length ? `${plural(sinHorario.length, 'colaborador', 'colaboradores')} sin horario` : `${ap.horarios.filter(h => h.estado === 'activo').length} horarios · ${ap.grupos.length} grupos`, ir: sinHorario.length ? '/asistencia-pro/grupos' : '/asistencia-pro/horarios' },
    { tit: 'Marcaciones', dato: `${ap.marcadores.filter(m => m.estado === 'activo').length} marcadores · ${deHoy} a mano hoy`, ir: '/asistencia-pro/marcaciones' },
    { tit: 'Solicitudes', dato: `${pendientes.length} por aprobar`, ir: '/asistencia-pro/bandeja' },
    { tit: 'Cierre del mes', dato: `${cerrados} de ${n} regionales cerradas`, ir: '/asistencia-pro/procesamiento' },
  ]
  const queToca = {
    1: <>Te toca revisar los turnos: {plural(sinHorario.length, 'colaborador no tiene', 'colaboradores no tienen')} horario hoy, y sin horario no se calculan faltas ni atrasos.</>,
    3: <>Te toca revisar solicitudes: hay {pendientes.length} por aprobar.</>,
    4: <>Te toca cerrar el mes: van {cerrados} de {n} regionales cerradas.</>,
    5: <>Las {n} regionales están cerradas: el resumen está listo para la planilla.</>,
  }[toca]

  /* Los feriados que vienen: los fijos en su próxima fecha y los ocasionales desde hoy. */
  const proximosFeriados = useMemo(() => {
    const anio = Number(hoy.slice(0, 4))
    // La próxima fecha en que vale: este año si no pasó, si no el que viene (respeta excepciones y fin).
    const fijos = ap.feriados.fijos.flatMap(f => [anio, anio + 1].map(a => `${a}-${f.dia}`).filter(x => x >= hoy && fijoVale(f, x.slice(0, 4))).slice(0, 1).map(fecha => ({ nombre: f.nombre, fecha, donde: 'Todo el país' })))
    const ocas = ap.feriados.ocasionales.filter(f => f.fecha >= hoy).map(f => ({ nombre: f.nombre, fecha: f.fecha, donde: f.regionales?.length ? f.regionales.map(id => ap.regionalPorId.get(id)?.nombre).join(', ') : 'Todo el país' }))
    return [...fijos, ...ocas].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 4)
  }, [ap.feriados, ap.regionalPorId, hoy])

  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  const nombre = currentUser?.name?.split(' ')[0] || ''
  const irProceso = r => navegar(`/asistencia-pro/procesamiento?periodo=${periodo.id}&regional=${r.id}`)

  return (
      <div className="two-col at-q-cols">
        <div className="at-q-izq">
          <section className="welcome-banner at-q-banner ap-camino-banner">
            <div className="welcome-left">
              <img src={viaSaludando} alt="" className="welcome-mascot" />
              <div className="welcome-content">
                <div className="welcome-title">{saludo}{nombre && `, ${nombre}`}</div>
                <div className="welcome-sub">
                  Estás cerrando <strong className="at-q-verde">{periodo?.nombre}</strong> (del {fmtFecha(periodo?.inicio).slice(0, 5)} al {fmtFecha(periodo?.fin).slice(0, 5)}). {queToca}
                </div>
                {toca === 1 && (
                  <div className="at-q-acciones">
                    <button type="button" className="at-q-btn-fuerte" onClick={() => navegar('/asistencia-pro/grupos')}>Asignar horario <ArrowRight size={16} aria-hidden="true" /></button>
                  </div>
                )}
              </div>
            </div>
            {/* EL CAMINO: la línea verde llega hasta el paso que toca. */}
            <ol className="ap-camino" style={{ '--ap-camino-avance': `${(Math.min(toca, 4) / 4) * 80}%` }} aria-label="Del horario a la planilla">
              {pasos.map((p, i) => {
                const estado = i < toca ? 'ok' : i === toca ? 'ahora' : ''
                return (
                  <li key={p.tit}>
                    <button type="button" className={`ap-camino-paso ${estado}`} onClick={() => navegar(p.ir)} aria-current={estado === 'ahora' ? 'step' : undefined}>
                      <i aria-hidden="true">{estado === 'ok' ? <Check size={15} strokeWidth={3} /> : i + 1}</i>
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
              <h2>Procesamiento por regional</h2>
              <Filtro valor={periodo?.id} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} onCambio={setPeriodoId} ph="Período" ancho={170} />
            </div>
            <TablaPaginada lista={ap.regionales} clave={periodo?.id} nombre="regionales" nombreUno="regional">
              {visibles => <table className="as-table ap-tabla">
                <thead>
                  <tr><th>Regional</th><th className="num">Colaboradores</th><th>Por aprobar</th><th>Avance</th><th /></tr>
                </thead>
                <tbody>
                  {visibles.map(r => {
                    const pr = ap.procesoDe(periodo?.id, r.id)
                    const ult = pr.historial?.[pr.historial.length - 1]
                    const suyas = pendientes.filter(x => x.p?.regionalId === r.id)
                    return (
                      <tr key={r.id} className="ap-clic" onClick={() => irProceso(r)}>
                        <td>
                          <strong>{r.nombre}</strong>
                          <div className="dc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{ult ? `${ult.texto} · ${ult.por} · ${fmtCuando(ult.cuando)}` : 'Sin movimientos'}</div>
                        </td>
                        <td className="num">{ap.personas.filter(p => p.regionalId === r.id).length}</td>
                        <td>
                          {suyas.length ? (
                            <span className="ap-caras" title={suyas.map(x => x.p?.name).join(', ')}>
                              {suyas.slice(0, 3).map(x => <Avatar key={x.s.id} persona={x.p} size={24} />)}
                              <em>{suyas.length}</em>
                            </span>
                          ) : <span className="dc-muted">—</span>}
                        </td>
                        <td>
                          <AvanceProceso estado={pr.estado} />
                        </td>
                        <td style={{ width: 1, whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                          <button type="button" className={pr.estado === 'cerrado' ? 'at-q-btn chico' : 'at-q-btn-fuerte chico'} onClick={() => irProceso(r)}>{accionDeEstado[pr.estado] || 'Procesar'}</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>}
            </TablaPaginada>
          </section>
        </div>

        <aside className="at-q-rail" aria-label="Lo que espera y lo que viene">
          <RostrosPorAprobar />
          <section className="sec-card">
            <div className="sc-hd">
              <span className="ap-inicio-mini t-ambar"><Inbox size={14} aria-hidden="true" /></span>
              <h3>Por aprobar <span className="sc-hd-count">{pendientes.length}</span></h3>
              {pendientes.length > 0 && <button type="button" className="chip-link" onClick={() => navegar('/asistencia-pro/bandeja')}>Ver {pendientes.length === 1 ? 'la' : `las ${pendientes.length}`}</button>}
            </div>
            <div className="sc-body at-q-lista">
              {pendientes.length ? pendientes.slice(0, MAX_LISTA).map(({ s, p, espera }) => (
                <button key={s.id} type="button" className="at-q-fila ap-inicio-fila" onClick={() => navegar(TIPOS[s.tipo]?.ruta || '/asistencia-pro/bandeja')}>
                  <Avatar persona={p} size={34} />
                  <span className="txt"><b>{p?.name || '—'}</b><span>{TIPOS[s.tipo]?.label} · {corto(s.desde)}{s.hasta && s.hasta !== s.desde ? ` – ${corto(s.hasta)}` : ''}</span></span>
                  <Etiqueta tono={recordatorio && espera >= recordatorio ? 'rojo' : TIPOS[s.tipo]?.tono} titulo="Días esperando respuesta">{espera === 0 ? 'Hoy' : plural(espera, 'día', 'días')}</Etiqueta>
                </button>
              )) : <div className="at-q-ok"><Check size={17} aria-hidden="true" /> Nada esperando respuesta</div>}
              {pendientes.length > MAX_LISTA && <div className="at-q-truncado">Mostrando {MAX_LISTA} de {pendientes.length} · el resto está en Por aprobar</div>}
            </div>
          </section>

          <section className="sec-card">
            <div className="sc-hd">
              <PartyPopper size={15} style={{ color: 'var(--green-fuerte)' }} aria-hidden="true" />
              <h3>Próximos feriados</h3>
              <button type="button" className="chip-link" onClick={() => navegar('/asistencia-pro/calendario')}>Ver todos</button>
            </div>
            <div className="sc-body at-q-lista">
              {proximosFeriados.length ? proximosFeriados.map(f => {
                const [, m, d] = f.fecha.split('-').map(Number)
                return (
                  <div key={`${f.fecha}-${f.nombre}`} className="at-q-fila">
                    <span className="ap-inicio-fecha"><b>{d}</b><small>{MESES[m - 1].slice(0, 3)}</small></span>
                    <span className="txt"><b>{f.nombre}</b><span>{fmtDia(f.fecha).split(' ')[0]} · {f.donde}</span></span>
                    <span />
                  </div>
                )
              }) : <div className="at-q-ok"><Check size={17} aria-hidden="true" /> No hay feriados cargados por delante</div>}
            </div>
          </section>
        </aside>
      </div>
  )
}

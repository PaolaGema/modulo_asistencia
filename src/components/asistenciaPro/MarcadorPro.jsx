import { useEffect, useMemo, useState } from 'react'
import { LogIn, LogOut, Check, ScanFace, Clock, Plus, PencilLine, Repeat, Hourglass, ChevronLeft, ChevronRight, House, Users } from 'lucide-react'
import BarraVolver from '../layout/BarraVolver'
import { DosCol } from '../layout/webDos'
import { useAncho } from '../../hooks/useAncho'
import { useProColaborador } from '../../hooks/useProColaborador'
import { sumarDias, diaSemana, fechasEntre } from '../../data/asistenciaPro/motor'
import { DIAS_CORTOS, DIAS_LARGOS, MESES, minDe, hhmm, hm, duracion, minDeHoy, diaDe, siguienteDe, estadoDia } from '../../data/asistenciaPro/colaborador'
import { hoyPro } from '../../data/asistenciaPro/util'
import { PedirExtraPro, CambioHorarioPro, CompensarPro, CorregirPro, ResponderPropuestaPro, PedirExtraEquipoPro } from './PedidosPro'
import { RegistroRostroPro, EsperaRostroPro } from './RostroPro'
import TerminalPro from './TerminalPro'
import { AvisoEquipo } from './EquipoPro'
import { dondeMarca } from '../../data/asistenciaPro/sucursalesExtra'
import { useAsistencia } from '../../context/AsistenciaContext'
import { useRostroPro } from '../../hooks/useRostroPro'
import { useEquipoPro } from '../../hooks/useEquipoPro'
import '../asistencia/asistencia.css'

/* ── MI ASISTENCIA EN ASISTENCIA PRO (Parte 3 · opciones A1 + C1 de la página de propuestas) ──────
   La misma pantalla del teléfono que la de siempre (Marcador.jsx, que no se toca), copiada y conectada
   a Pro. Lo único nuevo es lo que Pro trae y Asistencia no:
   · A1 · el día con dos jornadas (H1 mañana y H2 tarde): la tarjeta queda igual —etiqueta, reloj y UN
     botón que siempre es lo que sigue— y el botón nombra la marca: «Marcar salida de la mañana»,
     «Marcar entrada de la tarde». Entre las dos, la etiqueta ámbar «Almuerzo · vuelve a las 13:00».
   · C1 · tocar un día de la semana: si ya pasó, sus marcas por jornada; si viene, qué horario le toca
     (con el cambio de horario aprobado, si lo hay). «Ver el mes» hace lo mismo con todo el mes.
   · El «+» suma «Cambiar el horario de un día» y «Trabajo por compensar».
   Las marcas llegan a Asistencia Pro › Marcaciones con origen «App». */

const NAVY = '#0C2D40'
const TARJETA = { background: 'var(--in-carta)', borderRadius: 13, padding: '10px 11px', boxShadow: 'var(--in-sombra)' }
const CHIP = { gris: ['var(--tn-gris)', 'var(--tx-gris)', 'var(--in-suave)'], verde: ['var(--tn-verde)', 'var(--tx-verde)', '#00B876'], ambar: ['var(--tn-ambar)', 'var(--tx-ambar)', '#F5B544'] }
const ETIQ = { verde: ['var(--tn-verde)', 'var(--tx-verde)', '#00B876'], ambar: ['var(--tn-ambar)', 'var(--tx-ambar)', '#F5B544'], rojo: ['var(--in-rojo-bg)', 'var(--in-rojo)', '#E5484D'], azul: ['var(--tn-azul)', 'var(--tx-azul)', '#2E6FD6'], violeta: ['var(--tn-violeta)', 'var(--tx-violeta)', '#7C5AD6'], gris: ['var(--tn-gris)', 'var(--tx-gris)', 'var(--in-campo)'] }
function useHora() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id) }, [])
  return t
}

export default function MarcadorPro({ onVolver, volverA = 'Zona HR', iniciar = false, web = false }) {
  const pro = useProColaborador()
  const rostro = useRostroPro()
  const { geocercas } = useAsistencia()
  const { equipo } = useEquipoPro()
  const ancho = useAncho()
  const dos = web && ancho
  const t = useHora()
  const [flujo, setFlujo] = useState(!!iniciar)
  const [menuMas, setMenuMas] = useState(false)
  const [encima, setEncima] = useState(null) // { p: 'extra' | 'cambio' | 'compensar' | 'corregir' | 'propuesta', fecha, cuando, id }
  const [verMes, setVerMes] = useState(false)
  const [aviso, setAviso] = useState(null)
  if (!pro?.yo) return <SinFicha onVolver={onVolver} volverA={volverA} />
  const { ap, yo } = pro
  const hoy = hoyPro()
  const d = diaDe(ap, yo, hoy)
  const sig = siguienteDe(d)
  const nombre = yo.name.split(' ')[0]
  const h = t.getHours()

  const cerrarFlujo = () => { setFlujo(false); if (iniciar && onVolver) onVolver() }
  const apagado = ap.marcadores.find(m => m.id === `mv-${yo.regionalId}`)?.estado === 'inactivo'
  if (flujo && apagado) return <div className="at-marcador"><SinVirtual lugar={yo.sucursalNombre} onCerrar={cerrarFlujo} /></div>
  /* Mientras RR.HH. revisa su rostro, la marca vale pero queda «Por confirmar»; un día remoto, lo dice. */
  /* Su sucursal en el mapa (Puntos de marcación) y las otras donde puede marcar hoy (Grupos y asignación › Más de una
     sucursal). Si la suya no tiene punto, no se le puede exigir ninguna. */
  const donde = dondeMarca(yo, ap.sucursalesExtra[yo.id], ap.sucursales, hoy)
  const puntos = geocercas[yo.sucursalId] ? donde.filter(id => geocercas[id]).map(id => ({ id, nombre: ap.sucursalPorId.get(id)?.nombre || yo.sucursalNombre, geo: geocercas[id], radio: +ap.parametros.generales.virtualDistancia || 100 })) : []
  if (flujo) return <div className="at-marcador"><FlujoConRostro sig={sig} d={d} yo={yo} rostro={rostro} remoto={d.remoto} puntos={puntos} onMarcar={({ ubicacion, revisar, enSuLugar }) => { rostro.ubicar(enSuLugar); return ap.marcarApp(yo.id, { ubicacion, ...(revisar ? { porRevisar: 'ubicacion' } : {}), ...(rostro.revision ? { porConfirmar: true } : {}), ...(d.remoto ? { remoto: true } : {}) }) }} onCerrar={cerrarFlujo} /></div>

  const enviada = texto => { setEncima(null); setVerMes(false); setAviso(texto) }
  const volverA2 = dos ? 'Mi mes' : 'Mi asistencia'
  const pantallaEncima = !encima ? null
    : encima.p === 'propuesta' ? <ResponderPropuestaPro id={encima.id} volverA={volverA2} onVolver={() => setEncima(null)} onListo={enviada} />
    : encima.p === 'extra' ? <PedirExtraPro key={encima.cuando || 'antes'} cuando={encima.cuando} fecha={encima.cuando ? encima.fecha : undefined} volverA={volverA2} onVolver={() => setEncima(null)} onEnviada={() => enviada('Pidió horas extra. Su jefe le responderá.')} />
      : encima.p === 'cambio' ? <CambioHorarioPro fecha={encima.fecha} volverA={volverA2} onVolver={() => setEncima(null)} onEnviada={() => enviada('Pidió un cambio de horario. Su jefe le responderá.')} />
        : encima.p === 'equipo' ? <PedirExtraEquipoPro volverA={volverA2} onVolver={() => setEncima(null)} onEnviada={n => enviada(`Propuso horas extra a ${n === 1 ? '1 persona' : `${n} personas`}. Cada una le responderá.`)} />
        : encima.p === 'compensar' ? <CompensarPro volverA={volverA2} onVolver={() => setEncima(null)} onEnviada={() => enviada('Registró un trabajo por compensar. Su jefe le responderá.')} />
          : <CorregirPro fecha={encima.fecha} volverA={volverA2} onVolver={() => setEncima(null)} onEnviada={() => enviada('Pidió corregir una marcación. Su jefe le responderá.')} />
  if (!dos && pantallaEncima) return pantallaEncima
  if (!dos && verMes) return <MesPro onVolver={() => setVerMes(false)} onCorregir={f => setEncima({ p: 'corregir', fecha: f })} onCambio={f => setEncima({ p: 'cambio', fecha: f })} />

  const opciones = [
    [Clock, 'var(--tn-violeta)', 'var(--tx-violeta)', 'Pedir horas extra', 'Antes o después de quedarse', 'extra'],
    ...(equipo.length ? [[Users, 'var(--tn-azul)', 'var(--tx-azul)', 'Horas extra para mi equipo', 'Cada uno acepta en su celular', 'equipo']] : []),
    [Repeat, 'var(--tn-azul)', 'var(--tx-azul)', 'Cambiar el horario de un día', 'Trabajar con otro horario', 'cambio'],
    [Hourglass, 'var(--tn-verde)', 'var(--tx-verde)', 'Trabajo por compensar', `Tiene ${duracion(ap.saldoCompensacion(yo.id).saldo)} para usar`, 'compensar'],
    [PencilLine, 'var(--tn-ambar)', 'var(--tx-ambar)', 'Corregir una marcación', 'Olvidó marcar o marcó mal', 'corregir'],
  ]

  const principal = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      {onVolver && <BarraVolver texto={volverA} onVolver={onVolver} conTema />}
      <span style={{ fontSize: 7, color: 'var(--in-mute)', margin: '-6px 2px -6px' }}>{`${DIAS_LARGOS[diaSemana(hoy)]} ${+hoy.slice(8)} de ${MESES[+hoy.slice(5, 7) - 1]}`}</span>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '0 2px' }}>
        <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em' }}>
          {d.total && d.k >= d.total ? `¡Buen trabajo, ${nombre}!` : `${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}, ${nombre}`}
        </b>
        <button type="button" aria-label="Pedir algo" aria-expanded={menuMas} onClick={() => setMenuMas(v => !v)} style={{ position: 'relative', zIndex: 6, width: 24, height: 24, borderRadius: '50%', border: 'none', background: '#00E091', color: NAVY, display: 'grid', placeItems: 'center', cursor: 'pointer', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,184,118,.35)', transform: menuMas ? 'rotate(45deg)' : 'none', transition: 'transform .15s' }}>
          <Plus size={13} strokeWidth={2.6} />
        </button>
        {menuMas && (
          <>
            <div onClick={() => setMenuMas(false)} style={{ position: 'fixed', inset: 0, zIndex: 4 }} />
            <div role="menu" style={{ position: 'absolute', right: 0, top: 30, zIndex: 5, width: 158, background: 'var(--in-carta)', borderRadius: 11, padding: 4, display: 'grid', boxShadow: '0 0 0 1px var(--in-linea), 0 18px 32px -14px rgba(12,45,64,.55)', animation: 'vac-aparecer .15s ease-out' }}>
              {opciones.map(([Ico, bg, tx, tit, sub, p]) => (
                <button key={p} type="button" role="menuitem" onClick={() => { setMenuMas(false); setEncima({ p, fecha: hoy }) }} style={{ display: 'grid', gridTemplateColumns: '20px 1fr', gap: 7, alignItems: 'center', padding: '6px 6px', border: 'none', borderRadius: 8, background: 'transparent', fontFamily: 'inherit', textAlign: 'left', color: 'var(--in-texto)', cursor: 'pointer' }}>
                  <span style={{ width: 20, height: 20, borderRadius: 6, background: bg, color: tx, display: 'grid', placeItems: 'center' }}><Ico size={10} /></span>
                  <span style={{ display: 'grid' }}><b style={{ fontSize: 7.6 }}>{tit}</b><small style={{ fontSize: 6, color: 'var(--in-mute)' }}>{sub}</small></span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {aviso && <span style={{ fontSize: 7, fontWeight: 600, color: 'var(--tx-verde)', background: 'var(--tn-verde)', borderRadius: 9, padding: '6px 9px', display: 'flex', alignItems: 'center', gap: 5 }}><Check size={10} strokeWidth={2.6} /> {aviso}</span>}
      {!aviso && <AvisoHorasExtra ap={ap} yo={yo} hoy={hoy} onAbrir={setEncima} />}
      <HoyPro d={d} sig={sig} t={t} onPedir={() => setFlujo(true)} bloqueado={rostro.bloquea} />
      <SemanaPro onMes={dos ? null : () => setVerMes(true)} onCorregir={f => setEncima({ p: 'corregir', fecha: f })} onCambio={f => setEncima({ p: 'cambio', fecha: f })} />
    </div>
  )
  if (!dos) return principal
  return <DosCol anchoIzq={280} izq={principal} der={pantallaEncima || <MesPro embebido onCorregir={f => setEncima({ p: 'corregir', fecha: f })} onCambio={f => setEncima({ p: 'cambio', fecha: f })} />} />
}

function SinFicha({ onVolver, volverA }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      {onVolver && <BarraVolver texto={volverA} onVolver={onVolver} conTema />}
      <div style={{ ...TARJETA, fontSize: 7.6, color: 'var(--in-mute)', textAlign: 'center', lineHeight: 1.5 }}>Su usuario no está en el directorio de colaboradores, así que no tiene horario en Asistencia Pro. Pídale a RR.HH. que lo agregue.</div>
    </div>
  )
}

/* UNA LÍNEA DE HORAS EXTRA en el Inicio (como mucho una, la más urgente):
   1. Su jefe le propone horas extra → «Ver» abre la propuesta para aceptar o no.
   2. Ayer marcó su salida 15 min o más después de su hora y no pidió nada → «Pedirlas» abre
      «Ya las trabajé» con ese día. Solo si el mes sigue abierto. */
function AvisoHorasExtra({ ap, yo, hoy, onAbrir }) {
  const prop = ap.solicitudes.find(s => s.tipo === 'he' && s.colabId === yo.id && s.estado === 'propuesta' && s.desde >= hoy)
  let linea = null
  if (prop) linea = { tono: ['var(--tn-violeta)', 'var(--tx-violeta)'], txt: `${(prop.propuesta?.por || 'Su jefe').split(' ')[0]} le propone horas extra el ${+prop.desde.slice(8)} de ${MESES[+prop.desde.slice(5, 7) - 1]}`, btn: 'Ver', abrir: { p: 'propuesta', id: prop.id } }
  else {
    const ayer = sumarDias(hoy, -1)
    const da = diaDe(ap, yo, ayer)
    const pedida = ap.solicitudes.some(s => s.tipo === 'he' && s.colabId === yo.id && s.desde === ayer && s.estado !== 'anulado')
    if (da.js.length && !da.js[da.js.length - 1].flexible && da.marcas.length && !pedida && !ap.fechaCerrada(ayer, yo.regionalId) && !ap.pasoLimite(ayer)) {
      const salida = minDe(da.js[da.js.length - 1].fin), ultima = minDe(da.marcas[da.marcas.length - 1])
      if (ultima - salida >= Math.max(15, ap.parametros.generales.minMinutosHE || 0)) linea = { tono: ['var(--tn-ambar)', 'var(--tx-ambar)'], txt: `Ayer marcó su salida a las ${hm(ultima)}. Si fueron horas extra, pídalas antes del cierre.`, btn: 'Pedirlas', abrir: { p: 'extra', cuando: 'despues', fecha: ayer } }
    }
  }
  if (!linea) return null
  return (
    <span style={{ fontSize: 7, fontWeight: 600, color: linea.tono[1], background: linea.tono[0], borderRadius: 9, padding: '6px 9px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={10} /> {linea.txt}</span>
      <button type="button" onClick={() => onAbrir(linea.abrir)} style={{ border: 'none', background: 'none', padding: 0, font: 'inherit', fontWeight: 700, color: 'inherit', textDecoration: 'underline', cursor: 'pointer', whiteSpace: 'nowrap' }}>{linea.btn}</button>
    </span>
  )
}

/* ── HOY (A1) ── etiqueta del momento, reloj y un solo botón: lo que sigue. */
function HoyPro({ d, sig, t, onPedir, bloqueado }) {
  const ahora = minDeHoy(t)
  const fin = d.total > 0 && d.k >= d.total
  let tono, chip
  if (d.libreJust) [tono, chip] = ['verde', `Hoy: ${d.libreJust.toLowerCase()} · no marca`]
  else if (!d.js.length) [tono, chip] = ['gris', d.feriado ? `Feriado · ${d.feriado.nombre}` : d.prog.libre ? 'Hoy es su día libre' : 'Hoy no tiene jornada']
  else if (fin) {
    const tarde = d.js[0].flexible ? 0 : minDe(d.marcas[0]) - minDe(d.js[0].ini)
    ;[tono, chip] = ['verde', d.js[0].flexible ? 'Día completo' : `Día completo · ${tarde > 0 ? `llegó ${duracion(tarde)} tarde` : 'a tiempo'}`]
  } else if (sig.tipo === 'salida') [tono, chip] = ['verde', d.js.length > 1 ? `${d.n[sig.jn].titulo} · ${hhmm(sig.jornada.ini)} a ${hhmm(sig.jornada.fin)}` : `Trabajando desde las ${hhmm(d.marcas[d.marcas.length - 1])}`]
  else if (sig.i > 0) {
    const vuelve = minDe(sig.jornada.ini)
    ;[tono, chip] = ['ambar', ahora <= vuelve ? `Almuerzo · vuelve a las ${hm(vuelve)}` : `Almuerzo · su entrada era a las ${hm(vuelve)}`]
  } else {
    const ini = minDe(d.js[0].ini), finUlt = minDe(d.js[d.js.length - 1].fin)
    ;[tono, chip] = ['gris', ahora >= finUlt && finUlt > ini ? `Su turno terminó · ${hhmm(d.js[0].ini)} a ${hhmm(d.js[d.js.length - 1].fin)}` : ahora < ini ? (ini - ahora <= 180 ? `Su turno empieza en ${duracion(ini - ahora)}` : `Su entrada es a las ${hm(ini)}`) : `Su entrada era a las ${hm(ini)}`]
  }
  const [bg, tx, punto] = CHIP[tono]
  const IcoPrin = sig?.i === 0 ? ScanFace : sig?.tipo === 'salida' ? LogOut : LogIn
  return (
    <section style={{ ...TARJETA, borderRadius: 15, padding: '12px 11px 11px', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 9, background: fin ? 'linear-gradient(180deg, var(--in-ok-bg), var(--in-carta) 50%)' : 'var(--in-carta)' }}>
      <span style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 6.4, fontWeight: 700, borderRadius: 99, padding: '3px 8px', background: bg, color: tx }}>
        <i style={{ width: 5, height: 5, borderRadius: '50%', background: punto }} />{chip}
      </span>
      <div style={{ textAlign: 'center', fontSize: fin ? 25 : 32, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1 }} aria-live="off">
        {fin ? <>{duracion(d.trabajado)}<small style={{ fontSize: 9, color: 'var(--tx-verde)', fontWeight: 700, letterSpacing: 0 }}> trabajadas</small></>
          : <>{String(t.getHours()).padStart(2, '0')}:{String(t.getMinutes()).padStart(2, '0')}<small style={{ fontSize: 11, color: 'var(--tx-verde)', fontWeight: 700 }}>:{String(t.getSeconds()).padStart(2, '0')}</small></>}
      </div>
      {d.remoto && !fin && <span style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 6.8, color: 'var(--in-mute)' }}><House size={9} /> Hoy trabaja desde casa: marca desde donde esté</span>}
      {sig && bloqueado && <span style={{ textAlign: 'center', fontSize: 7.2, lineHeight: 1.5, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 10, padding: '7px 9px' }}>RR.HH. revisa su rostro. Cuando lo apruebe, podrá marcar.</span>}
      {sig && !bloqueado && (
        <button type="button" onClick={onPedir} style={{ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontWeight: 600, fontSize: 8.6, background: '#00E091', color: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, cursor: 'pointer' }}>
          <IcoPrin size={11} /> {sig.boton}
        </button>
      )}
    </section>
  )
}

/* La ventana «Va a marcar…» (la V2 de siempre, con las mismas clases): qué marca, la hora y un chip
   que dice qué significa. El escaneo empieza al tocar el botón. */
function SemanaPro({ onMes, onCorregir, onCambio }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const lunes = sumarDias(hoy, 1 - diaSemana(hoy))
  const dias = useMemo(() => fechasEntre(lunes, sumarDias(lunes, 6)).map(f => ({ fecha: f, ...estadoDia(ap, yo, f, hoy) })), [ap, yo, lunes, hoy])
  const [sel, setSel] = useState(null)
  const elegido = dias.find(x => x.fecha === sel)
  const pasados = dias.filter(x => x.fecha <= hoy && x.d.js.length && !x.d.libreJust)
  const trabajado = pasados.reduce((t, x) => t + x.d.trabajado, 0)
  const conEntrada = pasados.filter(x => x.d.marcas.length)
  const aTiempo = conEntrada.filter(x => x.tono === 'verde').length
  const extra = ap.solicitudes.filter(s => s.tipo === 'he' && s.colabId === yo.id && s.estado === 'aprobado' && s.desde >= lunes && s.desde <= hoy).reduce((t, s) => t + (s.minutos || 0), 0)
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '4px 2px -2px' }}>
        <span style={{ fontSize: 8.3, fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase', color: 'var(--in-texto)' }}>Esta semana</span>
        {onMes && <button type="button" onClick={onMes} style={{ border: 'none', background: 'none', padding: 0, fontFamily: 'inherit', fontSize: 8.4, fontWeight: 600, color: 'var(--in-acento-txt)', cursor: 'pointer' }}>Ver el mes →</button>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {dias.map(({ fecha, d, tono }) => {
          const esHoy = fecha === hoy, laboral = d.js.length > 0, marcado = sel === fecha
          const punto = tono ? ETIQ[tono][2] : 'transparent'
          return (
            <button type="button" key={fecha} onClick={() => setSel(marcado ? null : fecha)} aria-pressed={marcado} style={{
              display: 'grid', justifyItems: 'center', gap: 2, borderRadius: 9, padding: '5px 0 5px', border: 'none', fontFamily: 'inherit', cursor: 'pointer',
              background: esHoy ? 'var(--in-pill)' : laboral ? 'var(--in-carta)' : 'transparent',
              boxShadow: marcado ? (esHoy ? '0 0 0 2px #00E091' : '0 0 0 1.5px var(--in-texto)') : laboral && !esHoy ? '0 1px 2px rgba(12,45,64,.06)' : 'none',
            }}>
              <small style={{ fontSize: 5.4, fontWeight: 700, textTransform: 'uppercase', color: esHoy ? 'var(--in-pill-txt)' : 'var(--in-suave)' }}>{DIAS_CORTOS[diaSemana(fecha)]}</small>
              <b style={{ fontSize: 9, color: esHoy ? 'var(--in-pill-txt)' : laboral ? 'var(--in-texto)' : 'var(--in-suave)' }}>{+fecha.slice(8)}</b>
              <i style={{ width: 4, height: 4, borderRadius: '50%', background: esHoy && tono === 'gris' ? 'rgba(255,255,255,.35)' : punto }} />
            </button>
          )
        })}
      </div>
      {elegido ? <DiaPro {...elegido} hoy={hoy} onCorregir={onCorregir} onCambio={onCambio} /> : <span style={{ textAlign: 'center', fontSize: 6.4, color: 'var(--in-suave)', marginTop: -3 }}>Toque un día para ver a qué hora marcó o qué horario le toca.</span>}
      <div style={{ ...TARJETA, padding: '7px 4px 8px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
        <span style={{ gridColumn: '1 / -1', fontSize: 6.4, fontWeight: 700, color: 'var(--in-mute)', textAlign: 'center', marginBottom: 5 }}>Resumen de esta semana · del {+lunes.slice(8)} {MESES[+lunes.slice(5, 7) - 1].slice(0, 3)} a hoy</span>
        {[[duracion(trabajado), 'Trabajadas'], [`${aTiempo} de ${conEntrada.length}`, 'Días a tiempo'], [duracion(extra), 'Horas extra']].map(([v, k], i) => (
          <span key={k} style={{ display: 'grid', borderLeft: i ? '1px solid var(--in-linea)' : 'none' }}>
            <b style={{ fontSize: 9.4, letterSpacing: '-.01em' }}>{v}</b>
            <small style={{ fontSize: 5.8, color: 'var(--in-mute)' }}>{k}</small>
          </span>
        ))}
      </div>
    </>
  )
}

/* El día tocado: un bloque por jornada —su horario, la entrada y la salida con si fue antes o
   después—; un día que viene, qué le toca; uno libre, que es libre. */
function DiaPro({ fecha, d, etiqueta, tono, hoy, onCorregir, onCambio }) {
  const titulo = `${DIAS_LARGOS[diaSemana(fecha)]} ${+fecha.slice(8)}${fecha === hoy ? ' · hoy' : ''}`
  const futuro = fecha > hoy
  const fila = (key, Icono, nombre, bg, tx, hora, dif, apagada) => (
    <div key={key} style={{ display: 'grid', gridTemplateColumns: '20px 1fr auto', gap: 8, alignItems: 'center', padding: '3px 0', opacity: apagada ? 0.5 : 1 }}>
      <i style={{ width: 20, height: 20, borderRadius: '50%', background: bg, color: tx, display: 'grid', placeItems: 'center' }}><Icono size={10} /></i>
      <b style={{ fontSize: 8.2 }}>{nombre}</b>
      <b style={{ fontSize: 10, letterSpacing: '-.01em', textAlign: 'right', color: apagada ? 'var(--in-suave)' : 'var(--in-texto)' }}>
        {hora}{dif && <small style={{ display: 'block', fontSize: 5.8, fontWeight: 600, letterSpacing: 0, color: dif[1] }}>{dif[0]}</small>}
      </b>
    </div>
  )
  const difDe = (tipo, ts, prog) => {
    const dif = minDe(ts) - minDe(prog)
    if (!dif) return ['a la hora', 'var(--in-mute)']
    if (tipo === 'entrada') return dif < 0 ? [`${duracion(-dif)} antes`, 'var(--tx-verde)'] : [`${duracion(dif)} tarde`, 'var(--tx-ambar)']
    return dif > 0 ? [`${duracion(dif)} después`, 'var(--tx-verde)'] : [`${duracion(-dif)} antes`, 'var(--tx-ambar)']
  }
  const et = etiqueta && tono && ETIQ[tono]
  return (
    <div style={{ ...TARJETA, display: 'grid', gap: 7 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <span style={{ display: 'grid' }}>
          <b style={{ fontSize: 8.4 }}>{titulo}{futuro && d.js.length ? ' · le toca' : ''}</b>
          {d.prog.horario && <small style={{ fontSize: 6.2, color: 'var(--in-mute)' }}>{d.prog.horario.nombre}</small>}
        </span>
        {et && !futuro && <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', background: et[0], color: et[1] }}>{etiqueta}</em>}
      </div>
      {d.prog.origen === 'cambio' && <em style={{ justifySelf: 'start', fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', background: 'var(--tn-violeta)', color: 'var(--tx-violeta)' }}>Cambio de horario aprobado</em>}
      {!d.js.length ? (
        <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>{d.feriado ? `Feriado: ${d.feriado.nombre}.` : 'Día libre: no le toca trabajar.'}</span>
      ) : d.libreJust ? (
        <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>{d.libreJust}: no marca ese día.</span>
      ) : futuro ? (
        <div style={{ display: 'grid', gap: 4 }}>
          {d.js.map((j, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 7.6 }}><span style={{ color: 'var(--in-mute)' }}>{d.n[i].titulo}</span><b>{hhmm(j.ini)} – {hhmm(j.fin)}</b></div>)}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 6 }}>
          {d.js.map((j, i) => {
            const ent = d.marcas[i * 2], sal = d.marcas[i * 2 + 1]
            return (
              <div key={i} style={{ display: 'grid' }}>
                {d.js.length > 1 && <small style={{ fontSize: 6.2, fontWeight: 700, color: 'var(--in-mute)', textTransform: 'uppercase', letterSpacing: '.03em', marginBottom: 2 }}>{d.n[i].titulo} · {hhmm(j.ini)} a {hhmm(j.fin)}</small>}
                {fila(`e${i}`, LogIn, 'Entrada', 'var(--tn-verde)', 'var(--tx-verde)', ent != null ? hhmm(ent) : hhmm(j.ini), ent != null ? j.flexible ? null : difDe('entrada', ent, j.ini) : null, ent == null)}
                <span style={{ marginLeft: 9, borderLeft: '2px solid #C9F5E2', height: 7 }} />
                {fila(`s${i}`, LogOut, 'Salida', 'var(--tn-gris)', 'var(--in-texto)', sal != null ? hhmm(sal) : hhmm(j.fin), sal != null ? j.flexible ? null : difDe('salida', sal, j.fin) : null, sal == null)}
              </div>
            )
          })}
          {d.marcas.length > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--in-linea)', paddingTop: 7, fontSize: 6.8, color: 'var(--in-mute)' }}><span>{d.k >= d.total ? 'Trabajó' : 'Lleva'}</span><b style={{ fontSize: 9.6, color: 'var(--in-texto)' }}>{duracion(d.trabajado)}</b></div>}
        </div>
      )}
      {d.js.length > 0 && !d.libreJust && !futuro && onCorregir && (
        <button type="button" onClick={() => onCorregir(fecha)} style={ENLACE}><PencilLine size={9} /> ¿Algo está mal? Corregir una marca</button>
      )}
      {futuro && onCambio && (
        <button type="button" onClick={() => onCambio(fecha)} style={ENLACE}><Repeat size={9} /> Pedir otro horario para ese día</button>
      )}
    </div>
  )
}
const ENLACE = { border: 'none', background: 'none', padding: 0, fontFamily: 'inherit', fontSize: 6.8, fontWeight: 700, color: 'var(--tx-verde)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }

/* ── EL MES ── el calendario pintado por cómo le fue cada día; tocar uno muestra lo mismo que la semana. */
function MesPro({ onVolver, onCorregir, onCambio, embebido = false }) {
  const { ap, yo } = useProColaborador()
  const hoy = hoyPro()
  const [ym, setYm] = useState(hoy.slice(0, 7))
  const [sel, setSel] = useState(null)
  const primero = `${ym}-01`
  const [a, m] = ym.split('-').map(Number)
  const ultimoOk = sumarDias(m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, '0')}-01`, -1)
  const dias = useMemo(() => fechasEntre(primero, ultimoOk).map(f => ({ fecha: f, ...estadoDia(ap, yo, f, hoy) })), [ap, yo, primero, ultimoOk, hoy])
  const huecos = diaSemana(primero) - 1
  const mover = n => { const [a, m] = ym.split('-').map(Number); const t = a * 12 + (m - 1) + n; setYm(`${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`); setSel(null) }
  const elegido = dias.find(x => x.fecha === sel)
  const cuenta = k => dias.filter(x => x.fecha <= hoy && x.tono === k).length
  const leyenda = [['verde', 'A tiempo'], ['ambar', 'Tarde o falta una marca'], ['rojo', 'Faltó'], ['azul', 'Vacación'], ['violeta', 'Permiso']].filter(([k]) => cuenta(k))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      {!embebido && <BarraVolver texto="Mi asistencia" onVolver={onVolver} conTema />}
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: embebido ? '0 2px' : '-6px 2px 0' }}>Mi mes</b>
      <div style={{ ...TARJETA, borderRadius: 15, display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button type="button" aria-label="Mes anterior" onClick={() => mover(-1)} style={FLECHA}><ChevronLeft size={11} /></button>
          <b style={{ fontSize: 9.4 }}>{MESES[+ym.slice(5) - 1].replace(/^./, c => c.toUpperCase())} {ym.slice(0, 4)}</b>
          <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)} style={FLECHA}><ChevronRight size={11} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center' }}>
          {DIAS_CORTOS.slice(1).map(x => <small key={x} style={{ fontSize: 6, fontWeight: 600, color: 'var(--in-suave)' }}>{x}</small>)}
          {Array.from({ length: huecos }, (_, i) => <span key={`h${i}`} />)}
          {dias.map(({ fecha, tono, d }) => {
            const esHoy = fecha === hoy
            const pasado = fecha <= hoy && tono && tono !== 'gris'
            return (
              <button type="button" key={fecha} onClick={() => setSel(sel === fecha ? null : fecha)} style={{ height: 22, borderRadius: 7, border: 'none', fontFamily: 'inherit', fontSize: 7.6, fontWeight: 600, cursor: 'pointer',
                background: esHoy ? 'var(--in-pill)' : pasado ? ETIQ[tono][0] : 'transparent', color: esHoy ? 'var(--in-pill-txt)' : d.js.length ? 'var(--in-texto)' : 'var(--in-suave)',
                boxShadow: sel === fecha ? '0 0 0 1.5px var(--in-texto)' : 'none' }}>{+fecha.slice(8)}</button>
            )
          })}
        </div>
        {leyenda.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', fontSize: 6.2, color: 'var(--in-mute)' }}>{leyenda.map(([k, t]) => <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><i style={{ width: 6, height: 6, borderRadius: 2, background: ETIQ[k][0], boxShadow: `inset 0 0 0 1px ${ETIQ[k][2]}` }} />{t}</span>)}</div>}
      </div>
      {elegido ? <DiaPro {...elegido} hoy={hoy} onCorregir={onCorregir} onCambio={onCambio} /> : <span style={{ textAlign: 'center', fontSize: 6.4, color: 'var(--in-suave)' }}>Toque un día para ver a qué hora marcó o qué horario le toca.</span>}
    </div>
  )
}
const FLECHA = { width: 22, height: 22, borderRadius: '50%', border: 'none', background: 'var(--in-fondo)', color: 'var(--in-texto)', display: 'grid', placeItems: 'center', cursor: 'pointer' }

/* ── EL FLUJO DE MARCAR ── la terminal (TerminalPro.jsx), que también despide. La primera vez va antes el registro del rostro (RostroPro.jsx). */
/* RR.HH. desactivó el marcador virtual de su regional: no se marca desde aquí. */
const SinVirtual = ({ lugar, onCerrar }) => <AvisoEquipo titulo="Hoy no puede marcar desde aquí" sub={`Marque en el biométrico de ${lugar || 'su sucursal'}. Si no puede, hable con RR.HH.`} onCerrar={onCerrar} />

/* Primero el rostro: si le falta, lo registra aquí mismo y sigue con su marca; si RR.HH. lo revisa y la empresa
   eligió esperar, no se marca. Se decide al abrir. */
function FlujoConRostro({ rostro, ...props }) {
  const [previo, setPrevio] = useState(rostro.falta ? 'aviso' : null)
  if (previo === 'aviso' && props.sig) return <TerminalPro {...props} falta bio={rostro.bio} onRegistrar={() => setPrevio('registro')} />
  if (previo && props.sig) return <RegistroRostroPro yo={props.yo} rostro={rostro} tipo={props.sig.tipo} onSeguir={() => setPrevio(null)} onVolver={() => setPrevio('aviso')} onCerrar={props.onCerrar} />
  if (rostro.bloquea) return <EsperaRostroPro onCerrar={props.onCerrar} />
  /* Demo: como quien nunca registró su rostro. Borra el suyo, solo en este navegador. */
  const primeraVez = () => { rostro.guardar({ consentimiento: null, enrolado: null, porAprobar: null, aprobado: null, rechazado: null, pedidoRegistro: null }); setPrevio('aviso') }
  return <FlujoPro {...props} onPrimeraVez={primeraVez} />
}

function FlujoPro({ sig: sigInicial, d: dInicial, ...props }) {
  /* La marca con la que empezó: al guardarla, «lo que sigue» cambia (o se acaba) y el flujo no debe cambiar con ella. */
  const [{ sig, d }] = useState({ sig: sigInicial, d: dInicial })
  useEffect(() => { if (!sig) props.onCerrar() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return sig ? <TerminalPro {...props} sig={sig} d={d} /> : null
}

/* ── «HOY» DEL INICIO, EN PRO ── la misma franja navy de InicioPhone (HoyCompacto), con el botón de la
   marca que sigue (A1). Un toque abre la terminal en reposo (TerminalPro.jsx). */
/* `linea`: la línea de estado del rostro (LineaAviso del Inicio), que al tocarla abre la terminal. */
export function HoyCompactoPro({ onMarcar, linea }) {
  const pro = useProColaborador()
  const rostro = useRostroPro()
  const t = useHora()
  if (!pro) return null
  /* Sin ficha se dice: un Inicio sin la franja parecía que faltaba la asistencia. */
  if (!pro.yo) return <div style={{ ...TARJETA, marginBottom: 12, fontSize: 8, color: 'var(--in-mute)', lineHeight: 1.5 }}><b style={{ display: 'block', fontSize: 9.4, fontWeight: 600, color: 'var(--in-texto)' }}>Todavía no puede marcar</b>Su usuario no tiene ficha de colaborador. Pida a RR.HH. que la cree.</div>
  const { ap, yo } = pro
  const hoy = hoyPro()
  const d = diaDe(ap, yo, hoy)
  const bloqueado = rostro.bloquea
  const sig = bloqueado ? null : siguienteDe(d)
  const dia = `${DIAS_LARGOS[diaSemana(hoy)]} ${+hoy.slice(8)} ${MESES[+hoy.slice(5, 7) - 1].slice(0, 3)}`
  const turno = d.js.length ? `Turno ${d.js.map(j => `${hhmm(j.ini)}–${hhmm(j.fin)}`).join(' · ')}` : d.prog.libre ? 'Hoy es su día libre' : 'Sin jornada hoy'
  const fin = d.total > 0 && d.k >= d.total
  const ultima = d.marcas[d.marcas.length - 1]
  const detalle = d.libreJust ? `${d.libreJust} · no marca` : fin ? `Salió ${hhmm(ultima)} · ${duracion(d.trabajado)}`
    : bloqueado && !d.marcas.length ? 'Todavía no puede marcar' : !d.marcas.length ? d.remoto ? 'Hoy trabaja desde casa' : 'Sin marcar' : sig?.tipo === 'entrada' && !bloqueado ? `Almuerzo · vuelve a las ${hhmm(sig.jornada.ini)}` : `Entró ${hhmm(ultima)} · ${duracion(d.trabajado)}`
  const enTurno = sig?.tipo === 'salida'
  return (
    <>
    <div style={{ position: 'relative', overflow: 'hidden', background: 'var(--in-banda)', color: '#fff', borderRadius: 18, padding: '11px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10, boxShadow: '0 10px 22px -14px rgba(12,45,64,.6)' }}>
      <span aria-hidden="true" style={{ position: 'absolute', right: -40, top: -50, width: 130, height: 130, borderRadius: '50%', background: 'rgba(0,224,145,.08)' }} />
      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1, position: 'relative' }}>
        <span style={{ fontSize: 8, color: '#B7CBD8' }}>{dia}</span>
        <b style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>{hm(minDeHoy(t))}</b>
        <span style={{ fontSize: 7.8, color: '#B7CBD8', lineHeight: 1.35 }}>{turno}</span>
        <span style={{ fontSize: 7.8, color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
          {enTurno && <i style={{ width: 4, height: 4, borderRadius: '50%', background: '#00E091', flexShrink: 0 }} />}{detalle}
        </span>
      </span>
      {sig ? (
        <button type="button" onClick={() => onMarcar(sig.tipo)} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, border: 'none', cursor: 'pointer', background: '#00E091', color: NAVY, borderRadius: 99, padding: '7px 11px', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, whiteSpace: 'nowrap', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <ScanFace size={12} /> {sig.boton.replace(/^Marcar /, '').replace(/^./, c => c.toUpperCase())}
        </button>
      ) : fin && (
        <button type="button" onClick={() => onMarcar(null)} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, border: 'none', cursor: 'pointer', background: 'rgba(255,255,255,.1)', color: '#fff', borderRadius: 99, padding: '7px 11px', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, whiteSpace: 'nowrap' }}>
          <Check size={11} strokeWidth={2.4} /> Listo por hoy
        </button>
      )}
    </div>
    {linea?.(sig ? () => onMarcar(sig.tipo) : null)}
    </>
  )
}

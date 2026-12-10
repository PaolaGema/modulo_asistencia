import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LogIn, LogOut, Coffee, X, Check, ScanFace, MapPin, House, ChevronLeft, ChevronRight, RotateCcw, Navigation, Clock, Plus, PencilLine, FileDown, Loader2, Users } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { useEquipo } from '../../hooks/useEquipo'
import { fotoDe } from '../../pages/personas/colaboradoresData'
import { avatarUrl } from '../../utils/calendarEvents'
import viaSaludando from '../../assets/imagenes/via_saludando.png'
import { ahora, TIPOS_MARCA, ESTADOS_EXTRA, esAutorizada, fechaLarga, fechaCorta, nombreMes, mesVecino, hhmm, aMin, duracion, hoyISO, diasDelMes, mesDe, sumarDias, accionDelMomento, ETIQUETA_MARCA, ESTADOS, DIAS_CORTOS, diaISO, aFecha, semanasDe } from '../../data/asistenciaData'
import ConfirmarMarca from './ConfirmarMarca'
import ReporteMes from './ReporteMes'
import { cifrasDelMes } from '../../utils/cifrasMes'
import LineaTarde from './LineaTarde'
import LineaPermiso from './LineaPermiso'
import { textoPermiso } from '../../utils/permisoHoras'
import PapeletaCorreccion from './PapeletaCorreccion'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { ranurasDelDia, efectoDeCambios, pideRespaldo, preguntaDe, NOMBRE_MARCA } from '../../utils/correccion'
import { useLineaTarde } from '../../hooks/useLineaTarde'
import BarraVolver from '../layout/BarraVolver'
import { DosCol } from '../layout/webDos'
import { useAncho } from '../../hooks/useAncho'
import FechaCel from '../layout/FechaCel'
import HoraCel from '../layout/HoraCel'

/* ── EL MARCADOR DEL COLABORADOR ───────────────────────────────────────────
   La pantalla que se abre diez veces por semana, así que tiene una sola cosa grande: el botón de lo
   que toca ahora —entrar, salir, volver de la pausa—. Todo lo demás es contexto chico.

   MARCAR SON TRES PASOS Y SE VEN LOS TRES: ubicación, rostro, listo. Cada uno dice qué está
   comprobando y por qué falla si falla («estás a 640 m de Casa Matriz»), en vez del «error» genérico.

   SE MIDE EN `em`. El mismo componente vive en la página de escritorio y dentro del teléfono de la
   demo, que está dibujado a escala: el contenedor pone el tamaño de letra y todo lo demás lo sigue.

   EL CONSENTIMIENTO DICE LA VERDAD (riesgo P1): que cada marcación sube una selfie reducida, y
   cuántos días se guarda. */

const PASO_MS = 1700

function useHora() {
  const [t, setT] = useState(() => ahora())
  useEffect(() => { const i = setInterval(() => setT(ahora()), 1000); return () => clearInterval(i) }, [])
  return t
}

/* `telefono`: la versión del celular (lienzo «Cómo cambia la tarjeta al marcar», M1 sin la línea de color
   arriba). La página de escritorio sigue con la tarjeta K1. `volverA` es el texto de la barra de volver. */
/* `web` (opción B, 13 nov 2026): en Mi asistencia de la web, con la ventana ancha, el reloj y la semana a la
   izquierda y el mes a la derecha; corregir una marcación o pedir horas extra se abren a la derecha. */
export default function Marcador({ onVolver, iniciar = null, telefono = false, volverA = 'Zona HR', web = false }) {
  const ancho = useAncho()
  const dos = telefono && web && ancho
  const at = useAsistencia()
  const yo = at.yo
  const t = useHora()
  const j = at.jornadaDe(yo, at.hoy)
  /* `iniciar` llega del botón del inicio del teléfono: abre directo el paso que toca. */
  const ahora = t.getHours() * 60 + t.getMinutes()
  /* El horario de hoy, ya corrido por un permiso por horas (entra a las 13:00 si tiene permiso hasta las 13:00). */
  const hoyH = at.horarioDe(yo, at.hoy) || yo.horario
  // En un día libre entero de la empresa (su cumpleaños) no hay nada que marcar.
  const acc = j.justificacion?.diaLibre ? { principal: null, secundaria: null, temprano: false, falta: 0, deshacer: null } : accionDelMomento(j, hoyH, ahora)
  /* Viniendo del inicio del teléfono (`iniciar`) ya se confirmó en la ventana: va directo al escaneo. */
  const [flujo, setFlujo] = useState(iniciar ? { tipo: iniciar } : null) // { tipo }
  const ex = at.exigenciasDe(yo, at.hoy)
  /* Un toque abre la ventana «Vas a marcar…» (V2): ahí se avisa el atraso, la salida antes de tiempo,
     la pausa pasada. El escaneo empieza al confirmarla. */
  const [hoja, setHoja] = useState(null)
  /* En el teléfono, «Ver el mes» cambia la pantalla por el calendario del mes. */
  const [verMes, setVerMes] = useState(false)
  /* El «+» del saludo (lienzo H1): su menú y la pantalla «Pedir horas extra». */
  const [menuMas, setMenuMas] = useState(false)
  const [verExtra, setVerExtra] = useState(false)
  /* «Pedir horas extra para mi equipo» (opción C2, 5 nov 2026): solo para quien tiene equipo. */
  const [verExtraEquipo, setVerExtraEquipo] = useState(false)
  const equipo = useEquipo()
  /* Corregir una marcación: null, o { fecha } del día desde el que se pidió. */
  const [corregir, setCorregir] = useState(null)
  const [avisoExtra, setAvisoExtra] = useState(null)
  const tarde = useLineaTarde()
  /* La ventana se centra en el teléfono de la demo si el marcador vive ahí, y en la pantalla si no. */
  const raiz = useRef(null)
  const [enTelefono, setEnTelefono] = useState(null)
  const pedir = tipo => {
    setEnTelefono(raiz.current?.closest('#marco-telefono') || null)
    setHoja(tipo)
  }

  const siguiente = acc.principal
  const validas = j.marcas.filter(m => !m.rechazada && !m.anulada)
  const mes = diasDelMes(mesDe(at.hoy)).filter(d => d < at.hoy).map(d => at.jornadaDe(yo, d)).filter(x => x.estado !== 'libre')
  const saldo = mes.reduce((s, x) => s + x.trabajado - x.programado, 0)
  const nombre = yo.name.split(' ')[0]
  const extraHoy = at.horasExtra.find(x => String(x.personaId) === String(yo.id) && x.fecha === at.hoy && esAutorizada(x))
  const h = t.getHours()

  /* ── LO QUE PINTA LA TARJETA K1 ── el momento del día, la regla del turno, los tres datos y el recorrido. */
  const k1 = (() => {
    const hr = at.horarioDe(yo, at.hoy) || yo.horario
    if (!hr) return { momento: 'antes', marcasHora: [], datos: [], recorrido: [] }
    const ahoraMin = t.getHours() * 60 + t.getMinutes()
    const fijo = hr.modo === 'fijo'
    const A = fijo ? aMin(hr.entrada) : 9 * 60
    const B = fijo ? aMin(hr.salida) : 18 * 60
    const pct = m => Math.max(0, Math.min(100, ((m - A) / (B - A)) * 100))
    const pi = validas.filter(m => m.tipo === 'pausa_inicio')
    const pf = validas.filter(m => m.tipo === 'pausa_fin')
    const iniPausa = pi[pi.length - 1]; const finPausa = iniPausa ? pf.find(m => m.min >= iniPausa.min) : null
    const momento = j.salida != null ? 'fin' : j.enPausa ? 'pausa' : j.entrada != null ? 'turno' : 'antes'
    const dur = hr.pausa || 0
    const pausaPlan = dur ? [Math.round((A + B) / 2 - dur / 2), Math.round((A + B) / 2 + dur / 2)] : null
    const pausaReal = iniPausa ? [iniPausa.min, finPausa ? finPausa.min : ahoraMin] : null
    const pausa = (pausaReal || pausaPlan) && (pausaReal || pausaPlan).map(pct)
    const finLleno = j.salida != null ? j.salida : j.enPausa && iniPausa ? iniPausa.min : ahoraMin
    const lleno = j.entrada != null ? [pct(j.entrada), pct(finLleno)] : null
    const ahora = momento === 'fin' || ahoraMin < A || ahoraMin > B ? null : pct(ahoraMin)
    const marcasHora = []
    for (let m = Math.ceil(A / 60) * 60; m < B; m += 60) if (m > A) marcasHora.push({ h: m, x: pct(m), larga: (m / 60) % 3 === 0 })

    const vuelve = iniPausa && dur ? iniPausa.min + dur : null
    const chip = momento === 'pausa' ? `En pausa desde las ${hhmm(iniPausa?.min ?? ahoraMin)}`
      : momento === 'turno' ? `En turno desde las ${hhmm(j.entrada)}`
        : !j.laboral ? 'Hoy no tiene jornada' : fijo && ahoraMin >= B ? `Su turno ya terminó · ${hr.entrada} a ${hr.salida}` : fijo && ahoraMin > A + (yo.politica?.tolerancia ?? 10) ? `Su entrada era a las ${hr.entrada}` : fijo ? `Su entrada es a las ${hr.entrada}` : 'Horario flexible'
    const datos = momento === 'fin' ? [['Trabajó', duracion(j.trabajado)], ['Descanso', duracion(j.pausas || 0)], ['Saldo del mes', duracion(saldo, { signo: true, corto: true }), saldo >= 0 ? 'bien' : 'mal']]
      : momento === 'pausa' ? [['Lleva de descanso', duracion(ahoraMin - (iniPausa?.min ?? ahoraMin)), 'ojo'], ['Vuelve a las', vuelve != null ? hhmm(vuelve) : '—'], vuelve != null && ahoraMin > vuelve ? ['Se pasó', duracion(ahoraMin - vuelve), 'mal'] : ['Le quedan', vuelve != null ? duracion(vuelve - ahoraMin) : '—']]
        : momento === 'turno' ? [['Lleva', duracion(j.trabajado)], ['Le quedan', duracion(acc.falta)], ['Sale', fijo ? hr.salida : '—']]
          : [['Entrada', fijo ? hr.entrada : 'Libre'], ['Descanso', dur ? `${dur} min` : '—'], ['Salida', fijo ? hr.salida : '—']]

    const tol = yo.politica?.tolerancia ?? 10
    const dif = j.entrada != null && fijo ? j.entrada - A : null
    const recorrido = [
      j.entrada != null
        ? ['ok', LogIn, 'Entrada', dif <= 0 ? `A tiempo · ${duracion(-dif)} antes` : dif <= tol ? 'Dentro de la tolerancia' : `${duracion(dif)} tarde`, hhmm(j.entrada)]
        : ['despues', LogIn, 'Entrada', 'Por marcar', fijo ? hr.entrada : '—'],
      iniPausa
        ? [finPausa ? 'ok' : 'ahora', Coffee, 'Descanso', finPausa ? duracion(finPausa.min - iniPausa.min) : 'En curso', hhmm(iniPausa.min)]
        : [momento === 'turno' && dur ? 'ahora' : 'despues', Coffee, 'Descanso', dur ? `Sugerido · ${dur} min` : 'Sin descanso', pausaPlan ? hhmm(pausaPlan[0]) : '—'],
      j.salida != null
        ? ['ok', LogOut, 'Salida', 'Jornada completa', hhmm(j.salida)]
        : ['despues', LogOut, 'Salida', 'Fin de su turno', fijo ? hr.salida : '—'],
    ]
    return { momento, chip, pausa, lleno, ahora, marcasHora, datos, recorrido, desde: fijo ? hr.entrada : '09:00', hasta: fijo ? hr.salida : '18:00' }
  })()

  /* EL FLUJO OCUPA LA PANTALLA ENTERA, no se apoya encima: en el teléfono de la demo una capa
     encima medía lo que mide todo el contenido de abajo y el texto quedaba fuera de la vista. */
  /* Si se marcó desde el inicio del teléfono (`iniciar`), al cerrar se vuelve al inicio: la persona no
     vino al marcador, vino a marcar. Desde Mi asistencia o Zona HR, se queda en el marcador. */
  const cerrarFlujo = () => { setFlujo(null); if (iniciar && onVolver) onVolver() }
  if (flujo) return <div className="at-marcador"><Flujo tipo={flujo.tipo} onCerrar={cerrarFlujo} /></div>

  const ventana = hoja && createPortal(
    <div style={{ position: enTelefono ? 'absolute' : 'fixed', inset: 0, zIndex: enTelefono ? 40 : 300, fontSize: enTelefono ? 9.4 : 15 }}>
      <ConfirmarMarca tipo={hoja} onCancelar={() => setHoja(null)} onConfirmar={t => { setFlujo({ tipo: t }); setHoja(null) }} />
    </div>, enTelefono || document.body)

  /* Lo que en el teléfono reemplaza a la pantalla; en la web ancha va en la columna derecha, en lugar del mes. */
  const encima = corregir ? <CorregirMarcaCel fecha={corregir.fecha} abrir={corregir.abrir} volverA={dos ? 'Mi mes' : 'Mi asistencia'} onVolver={() => setCorregir(null)} onEnviada={() => { setCorregir(null); setVerMes(false); setAvisoExtra('Pidió corregir una marcación. RR.HH. le responderá.') }} />
    : verExtraEquipo ? <PedirExtraCel equipo volverA={dos ? 'Mi mes' : 'Mi asistencia'} onVolver={() => setVerExtraEquipo(false)} onEnviada={n => { setVerExtraEquipo(false); setAvisoExtra(`Pidió horas extra para ${n === 1 ? '1 persona' : `${n} personas`}. RR.HH. le responderá.`) }} />
      : verExtra ? <PedirExtraCel volverA={dos ? 'Mi mes' : 'Mi asistencia'} onVolver={() => setVerExtra(false)} onEnviada={() => { setVerExtra(false); setAvisoExtra('Pidió horas extra. RR.HH. le responderá.') }} />
        : null
  if (telefono && !dos && encima) return encima
  if (telefono && !dos && verMes) return <MesCel onVolver={() => setVerMes(false)} onCorregir={fecha => setCorregir({ fecha })} />
  if (telefono) {
    const principal = (
      <div ref={raiz} style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
        {onVolver && <BarraVolver texto={volverA} onVolver={onVolver} conTema />}
        <span style={{ fontSize: 7, color: 'var(--in-mute)', margin: '-6px 2px -6px' }}>{fechaLarga(at.hoy).replace(/^./, c => c.toUpperCase())}</span>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '0 2px' }}>
          <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em' }}>
            {j.salida != null ? `¡Buen trabajo, ${nombre}!` : `${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}, ${nombre}`}
          </b>
          <button type="button" aria-label="Pedir algo" aria-expanded={menuMas} onClick={() => setMenuMas(v => !v)} style={{ position: 'relative', zIndex: 6, width: 24, height: 24, borderRadius: '50%', border: 'none', background: '#00E091', color: NAVY, display: 'grid', placeItems: 'center', cursor: 'pointer', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,184,118,.35)', transform: menuMas ? 'rotate(45deg)' : 'none', transition: 'transform .15s' }}>
            <Plus size={13} strokeWidth={2.6} />
          </button>
          {menuMas && (
            <>
              <div onClick={() => setMenuMas(false)} style={{ position: 'fixed', inset: 0, zIndex: 4 }} />
              <div role="menu" style={{ position: 'absolute', right: 0, top: 30, zIndex: 5, width: 150, background: 'var(--in-carta)', borderRadius: 11, padding: 4, display: 'grid', boxShadow: '0 0 0 1px var(--in-linea), 0 18px 32px -14px rgba(12,45,64,.55)', animation: 'vac-aparecer .15s ease-out' }}>
                {[[Clock, 'var(--tn-violeta)', 'var(--tx-violeta)', 'Pedir horas extra', 'Para quedarse más tarde', () => { setMenuMas(false); setVerExtra(true) }],
                  ...(equipo.length ? [[Users, 'var(--tn-violeta)', 'var(--tx-violeta)', 'Pedir horas extra para mi equipo', 'RR.HH. aprueba y cada uno acepta', () => { setMenuMas(false); setVerExtraEquipo(true) }]] : []),
                  [PencilLine, 'var(--tn-ambar)', 'var(--tx-ambar)', 'Corregir una marcación', 'Olvidó marcar o marcó mal', () => { setMenuMas(false); setCorregir({ fecha: at.hoy }) }]].map(([Ico, bg, tx, t, sub, onClick]) => (
                  <button key={t} type="button" role="menuitem" disabled={!onClick} onClick={onClick} style={{ display: 'grid', gridTemplateColumns: '20px 1fr', gap: 7, alignItems: 'center', padding: '6px 6px', border: 'none', borderRadius: 8, background: 'transparent', fontFamily: 'inherit', textAlign: 'left', color: 'var(--in-texto)', cursor: onClick ? 'pointer' : 'default', opacity: onClick ? 1 : 0.5 }}>
                    <span style={{ width: 20, height: 20, borderRadius: 6, background: bg, color: tx, display: 'grid', placeItems: 'center' }}><Ico size={10} /></span>
                    <span style={{ display: 'grid' }}><b style={{ fontSize: 7.6 }}>{t}</b><small style={{ fontSize: 6, color: 'var(--in-mute)' }}>{sub}</small></span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        {avisoExtra && <span style={{ fontSize: 7, fontWeight: 600, color: 'var(--tx-verde)', background: 'var(--tn-verde)', borderRadius: 9, padding: '6px 9px', display: 'flex', alignItems: 'center', gap: 5 }}><Check size={10} strokeWidth={2.6} /> {avisoExtra}</span>}
        <AsignadasCel />
        {!yo.asig || !yo.horario
          ? <div style={{ ...TARJETA_CEL, fontSize: 7.6, color: 'var(--in-mute)', textAlign: 'center' }}>Todavía no tiene un horario asignado. Pídaselo a RR.HH.</div>
          : <HoyCel j={j} acc={acc} t={t} yo={yo} extraHoy={extraHoy} validas={validas} onPedir={pedir} onDeshacer={id => at.anular(id, 'La persona deshizo su salida desde la app')} />}
        {/* La misma línea ámbar del Inicio: si la entrada de hoy quedó tarde, corregirla está a un toque. */}
        {telefono && !tarde.ver && textoPermiso(hoyH, j) && <LineaPermiso texto={textoPermiso(hoyH, j)} />}
        {telefono && tarde.ver && <LineaTarde tardanza={tarde.tardanza} onCorregir={() => setCorregir({ fecha: at.hoy, abrir: 'entrada' })} onCerrar={tarde.cerrar} />}
        {yo.horario && <SemanaCel onMes={dos ? null : () => setVerMes(true)} onCorregir={fecha => setCorregir({ fecha })} />}
        {ventana}
      </div>
    )
    if (!dos) return principal
    return <DosCol anchoIzq={280} izq={principal} der={encima || (yo.horario ? <MesCel embebido onCorregir={fecha => setCorregir({ fecha })} /> : null)} />
  }

  return (
    <div className="at-marcador at-mc" ref={raiz}>
      {onVolver && (
        <button type="button" onClick={onVolver} style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '.3em', border: 'none', background: 'none', color: 'var(--text-heading)', font: 'inherit', fontSize: '.8em', fontWeight: 700, cursor: 'pointer', padding: 0 }}>
          <ChevronLeft size="1.2em" /> Asistencia
        </button>
      )}

      {/* ── K1 PULIDA («La hora manda») ── la tarjeta con la piel de «Hoy es» (borde menta y esquinas de 34;
          sin los círculos de adorno, que se pidió quitar), la hora grande y la REGLA DEL TURNO: de la entrada a la salida del
          horario, se llena con lo trabajado, la pausa va rayada y un tic marca «ahora». Cambia de tono según
          el momento: menta en turno, ámbar en pausa, y un check al terminar. */}
      <div className="at-k1-enc">
        <span>{fechaLarga(at.hoy)}</span>
        <b>{h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}, {nombre}</b>
      </div>

      {!yo.asig || !yo.horario ? (
        <section className="at-k1"><p className="at-k1-nota">Todavía no tiene un horario asignado. Pídaselo a RR.HH.</p></section>
      ) : (
        <section className={`at-k1 ${k1.momento}`}>
          <div className="at-k1-centro">
            {k1.momento === 'fin' ? (
              <>
                <span className="at-k1-check"><Check size="1.4em" strokeWidth={3} /></span>
                <b className="at-k1-titulo">Jornada completa</b>
                <span className="at-k1-sub">Salió a las {hhmm(j.salida)} · ¡que descanse!</span>
              </>
            ) : (
              <>
                <span className={`at-k1-chip ${k1.momento}`}><i />{k1.chip}</span>
                <div className="at-k1-hora" aria-live="off">{String(h).padStart(2, '0')}:{String(t.getMinutes()).padStart(2, '0')}<small>:{String(t.getSeconds()).padStart(2, '0')}</small></div>
                <span className="at-k1-lugar"><MapPin size="1.05em" /> {ex.remotoHoy ? 'Hoy en remoto' : yo.lugar?.nombre}</span>
              </>
            )}

            <div className="at-k1-regla" aria-hidden="true">
              {k1.marcasHora.map(p => <i key={p.h} className={p.larga ? 'larga' : ''} style={{ left: `${p.x}%` }} />)}
              <span className="riel" />
              {k1.pausa && <span className="pausa" style={{ left: `${k1.pausa[0]}%`, width: `${k1.pausa[1] - k1.pausa[0]}%` }} />}
              {k1.lleno && <span className="lleno" style={{ left: `${k1.lleno[0]}%`, width: `${k1.lleno[1] - k1.lleno[0]}%` }} />}
              {k1.ahora != null && <span className="ahora" style={{ left: `${k1.ahora}%` }} />}
              <span className="extremo izq">{k1.desde}</span><span className="extremo der">{k1.hasta}</span>
            </div>

            <div className="at-k1-datos">
              {k1.datos.map(([r, v, tono]) => <span key={r}><small>{r}</small><b className={tono || ''}>{v}</b></span>)}
            </div>
            {extraHoy && <span className="at-k1-extra">Hoy tiene horas extra autorizadas de {extraHoy.desde} a {extraHoy.hasta}</span>}

            {siguiente ? (
              <div className={`at-k1-botones${acc.secundaria ? '' : ' uno'}`}>
                {acc.secundaria && <button type="button" className="sec" onClick={() => pedir(acc.secundaria)}>{acc.secundaria === 'salida' ? <LogOut size="1.15em" /> : <Coffee size="1.15em" />} {acc.secundaria === 'salida' ? 'Salida' : 'Pausa'}</button>}
                <button type="button" className="prin" onClick={() => pedir(siguiente)}>
                  {siguiente === 'salida' ? <LogOut size="1.2em" /> : siguiente === 'entrada' ? <LogIn size="1.2em" /> : <Coffee size="1.2em" />} {ETIQUETA_MARCA[siguiente]}
                </button>
              </div>
            ) : acc.deshacer && (
              /* Diez minutos para arrepentirse de una salida marcada por error: se anula, no se borra. */
              <button type="button" className="at-k1-deshacer" onClick={() => at.anular(acc.deshacer.id, 'La persona deshizo su salida desde la app')}><RotateCcw size="1.1em" /> ¿Te equivocaste? Deshacer salida</button>
            )}
          </div>
        </section>
      )}

      {/* «Tu día» como recorrido: lo hecho en menta, lo que viene en gris. */}
      {yo.horario && (
        <section className="at-k1-dia">
          <div className="cab"><b>Su día</b><span>{ex.remotoHoy ? 'Remoto' : yo.lugar?.nombre}</span></div>
          {k1.recorrido.map(([est, Icono, titulo, detalle, horaTxt], i) => (
            <div key={titulo} className={`paso ${est}`}>
              {i < k1.recorrido.length - 1 && <span className="hilo" />}
              <span className="ico"><Icono size="1.15em" /></span>
              <span className="txt"><b>{titulo}</b><small>{detalle}</small></span>
              <b className="h">{horaTxt}</b>
            </div>
          ))}
        </section>
      )}

      <MisHorasExtra />

      <DiasPasados />

      {ventana}
    </div>
  )
}

/* ── EL MARCADOR EN EL TELÉFONO (línea de DISENO_MOBILE.md) ─────────────────
   Una tarjeta blanca con todo lo de hoy: la etiqueta del momento, el reloj, los tres pasos (Entrada ·
   Pausa · Salida) y un solo botón, que siempre es lo que sigue. Cada momento tiene su color: gris sin
   nada en curso, verde trabajando o listo, ámbar en la pausa. El botón siempre es menta; cambian su
   texto y su ícono. Al terminar no hay botón: se muestra lo trabajado. */
const NAVY = '#0C2D40'
const SOMBRA_CEL = 'var(--in-sombra)'
const TARJETA_CEL = { background: 'var(--in-carta)', borderRadius: 13, padding: '10px 11px', boxShadow: SOMBRA_CEL }
const CHIP_CEL = { gris: ['var(--tn-gris)', 'var(--tx-gris)', 'var(--in-suave)'], verde: ['var(--tn-verde)', 'var(--tx-verde)', '#00B876'], ambar: ['var(--tn-ambar)', 'var(--tx-ambar)', '#F5B544'] }
const ICONO_MARCA = { entrada: LogIn, pausa_inicio: Coffee, pausa_fin: Coffee, salida: LogOut }

function HoyCel({ j, acc, t, yo, extraHoy, validas, onPedir, onDeshacer }) {
  /* Como la M3 del lienzo: solo la etiqueta del momento, el reloj y el botón. Las marcas del día y los
     pasos están al tocar el día en la semana; así la tarjeta no se llena de texto. */
  const at = useAsistencia()
  const hr = at.horarioDe(yo, at.hoy) || yo.horario
  const fijo = hr.modo === 'fijo'
  const ahoraMin = t.getHours() * 60 + t.getMinutes()
  const A = fijo ? aMin(hr.entrada) : null
  const B = fijo ? aMin(hr.salida) : null
  const tol = yo.politica?.tolerancia ?? 10
  const dur = hr.pausa || 0
  const pi = validas.filter(m => m.tipo === 'pausa_inicio')
  const iniPausa = pi[pi.length - 1]
  const momento = j.salida != null ? 'fin' : j.enPausa ? 'pausa' : j.entrada != null ? 'turno' : 'antes'
  /* Una entrada después de la hora de salida no es «tarde»: es fuera de horario. */
  const fueraDeHorario = j.entrada != null && fijo && j.entrada >= B
  const dif = j.entrada != null && fijo && !fueraDeHorario ? j.entrada - A : null
  const vuelve = iniPausa && dur ? iniPausa.min + dur : null

  const [tono, chip] = momento === 'fin' ? ['verde', `Día completo · ${fueraDeHorario ? 'fuera de horario' : dif != null && dif > tol ? 'llegó tarde' : 'a tiempo'}`]
    : momento === 'pausa' ? ['ambar', vuelve != null ? (ahoraMin > vuelve ? `En pausa · se pasó ${duracion(ahoraMin - vuelve)}` : `En pausa · vuelva a las ${hhmm(vuelve)}`) : `En pausa desde las ${hhmm(iniPausa?.min ?? ahoraMin)}`]
      : momento === 'turno' ? [fueraDeHorario ? 'gris' : 'verde', fueraDeHorario ? `Fuera de su horario · entró a las ${hhmm(j.entrada)}` : `Trabajando desde las ${hhmm(j.entrada)}`]
        : !j.laboral ? ['gris', 'Hoy no tiene jornada']
          : fijo && ahoraMin >= B ? ['gris', `Su turno terminó · ${hr.entrada} a ${hr.salida}`]
            : fijo && ahoraMin < A ? ['gris', `Su turno empieza en ${duracion(A - ahoraMin)}`]
              : fijo ? ['gris', ahoraMin > A + tol ? `Su entrada era a las ${hr.entrada}` : `Su entrada es a las ${hr.entrada}`] : ['gris', 'Horario flexible']
  const [chipBg, chipTx, chipPunto] = CHIP_CEL[tono]
  const reloj = <>{String(t.getHours()).padStart(2, '0')}:{String(t.getMinutes()).padStart(2, '0')}<small style={{ fontSize: 11, color: 'var(--tx-verde)', fontWeight: 700 }}>:{String(t.getSeconds()).padStart(2, '0')}</small></>
  const enlace = { border: 'none', background: 'none', fontFamily: 'inherit', fontSize: 7, fontWeight: 700, color: 'var(--tx-verde)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 2 }
  const IcoPrin = acc.principal === 'entrada' ? ScanFace : ICONO_MARCA[acc.principal]

  return (
    <section style={{ ...TARJETA_CEL, borderRadius: 15, padding: '12px 11px 11px', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 9, background: momento === 'fin' ? 'linear-gradient(180deg, var(--in-ok-bg), var(--in-carta) 50%)' : 'var(--in-carta)' }}>
      <span style={{ alignSelf: 'center', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 6.4, fontWeight: 700, borderRadius: 99, padding: '3px 8px', background: chipBg, color: chipTx }}>
        <i style={{ width: 5, height: 5, borderRadius: '50%', background: chipPunto }} />{chip}
      </span>
      <div style={{ textAlign: 'center', fontSize: momento === 'fin' ? 25 : 32, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1 }} aria-live="off">
        {momento === 'fin' ? <>{duracion(j.trabajado)}<small style={{ fontSize: 9, color: 'var(--tx-verde)', fontWeight: 700, letterSpacing: 0 }}> trabajadas</small></> : reloj}
      </div>
      {extraHoy && <span style={{ fontSize: 6.6, color: 'var(--tx-violeta)', background: 'var(--tn-violeta)', borderRadius: 8, padding: '4px 7px', textAlign: 'center' }}>Hoy tiene horas extra autorizadas de {extraHoy.desde} a {extraHoy.hasta}</span>}
      {momento === 'fin' ? (
        acc.deshacer && <button type="button" onClick={() => onDeshacer(acc.deshacer.id)} style={enlace}><RotateCcw size={9} /> ¿Se equivocó? Deshacer la salida</button>
      ) : acc.principal && (
        <>
          {/* La píldora menta del Inicio («Marcar entrada» en la franja de hoy). */}
          <button type="button" onClick={() => onPedir(acc.principal)} style={{ ...BOTON_BASE_CEL, height: 30, borderRadius: 99, fontWeight: 600, fontSize: 8.6, background: '#00E091', color: NAVY }}>
            <IcoPrin size={11} /> {ETIQUETA_MARCA[acc.principal]}
          </button>
          {acc.secundaria && (
            <button type="button" onClick={() => onPedir(acc.secundaria)} style={{ ...enlace, marginTop: -4 }}>
              {acc.secundaria === 'salida' ? 'O marcar la salida' : 'O iniciar su descanso'}
            </button>
          )}
        </>
      )}
    </section>
  )
}
const BOTON_BASE_CEL = { height: 28, borderRadius: 9, border: 'none', fontFamily: 'inherit', fontSize: 8.2, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, cursor: 'pointer' }

/* ESTA SEMANA (lienzo «Mi asistencia», M3): de lunes a domingo, un punto por día —verde a tiempo,
   ámbar tarde, rojo ausente, gris lo que falta— con hoy en navy, y debajo lo trabajado, los días a
   tiempo y las horas extra de la semana. Tocar un día muestra debajo sus marcas: a qué hora entró,
   la pausa, a qué hora salió y cuánto trabajó (o su horario, si todavía no llega). */
const PUNTO_DIA = { verde: '#00B876', ambar: '#F5B544', rojo: '#E5484D', azul: '#2E6FD6', violeta: '#7C5AD6', gris: 'var(--in-campo)' }
function SemanaCel({ onMes, onCorregir }) {
  const at = useAsistencia()
  const yo = at.yo
  const lunes = sumarDias(at.hoy, 1 - diaISO(at.hoy))
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(lunes, i)
    return { fecha, j: fecha <= at.hoy ? at.jornadaDe(yo, fecha) : null, laboral: yo.horario.dias.includes(diaISO(fecha)) }
  })
  /* Las mismas cifras que el reporte del mes en PDF (utils/cifrasMes), sobre los días de esta semana. */
  const c = cifrasDelMes(dias.map(x => ({ d: x.fecha, j: x.j })), at.hoy)
  const { trabajado, aTiempo } = c
  const extra = c.extraTrabajada
  const [sel, setSel] = useState(null)
  const elegido = dias.find(d => d.fecha === sel)
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '4px 2px -2px' }}>
        {/* El rótulo y el enlace del Inicio («ACCIONES RÁPIDAS», «Ver más →»). */}
        <span style={{ fontSize: 8.3, fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase', color: 'var(--in-texto)' }}>Esta semana</span>
        {onMes && <button type="button" onClick={onMes} style={{ border: 'none', background: 'none', padding: 0, fontFamily: 'inherit', fontSize: 8.4, fontWeight: 600, color: 'var(--in-acento-txt)', cursor: 'pointer' }}>Ver el mes →</button>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {dias.map(({ fecha, j, laboral }) => {
          const hoy = fecha === at.hoy
          const punto = !laboral ? null : fecha > at.hoy || (hoy && j?.salida == null) ? PUNTO_DIA.gris : PUNTO_DIA[(ESTADOS[j.estado] || ESTADOS.presente).tono] || PUNTO_DIA.gris
          const marcado = sel === fecha
          return (
            <button type="button" key={fecha} onClick={() => setSel(marcado ? null : fecha)} aria-pressed={marcado} style={{
              display: 'grid', justifyItems: 'center', gap: 2, borderRadius: 9, padding: '5px 0 5px', border: 'none', fontFamily: 'inherit', cursor: 'pointer',
              background: hoy ? 'var(--in-pill)' : laboral ? 'var(--in-carta)' : 'transparent',
              boxShadow: marcado ? (hoy ? '0 0 0 2px #00E091' : '0 0 0 1.5px var(--in-texto)') : laboral && !hoy ? '0 1px 2px rgba(12,45,64,.06)' : 'none',
            }}>
              <small style={{ fontSize: 5.4, fontWeight: 700, textTransform: 'uppercase', color: hoy ? 'var(--in-pill-txt)' : 'var(--in-suave)' }}>{DIAS_CORTOS[diaISO(fecha)]}</small>
              <b style={{ fontSize: 9, color: hoy ? 'var(--in-pill-txt)' : laboral ? 'var(--in-texto)' : 'var(--in-suave)' }}>{aFecha(fecha).getDate()}</b>
              <i style={{ width: 4, height: 4, borderRadius: '50%', background: punto ? (hoy && punto === PUNTO_DIA.gris ? 'rgba(255,255,255,.35)' : punto) : 'transparent' }} />
            </button>
          )
        })}
      </div>
      {elegido ? <DiaElegido {...elegido} yo={yo} hoy={at.hoy} onCorregir={onCorregir} /> : <span style={{ textAlign: 'center', fontSize: 6.4, color: 'var(--in-suave)', marginTop: -3 }}>Toque un día para ver a qué hora marcó.</span>}
      <div style={{ ...TARJETA_CEL, padding: '7px 4px 8px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
        <span style={{ gridColumn: '1 / -1', fontSize: 6.4, fontWeight: 700, color: 'var(--in-mute)', textAlign: 'center', marginBottom: 5 }}>Resumen de esta semana · del {fechaCorta(lunes)} a hoy</span>
        {[[duracion(trabajado), 'Trabajadas'], [`${aTiempo} de ${c.conEntrada.length}`, 'Días a tiempo'], [duracion(extra), 'Horas extra']].map(([v, k], i) => (
          <span key={k} style={{ display: 'grid', borderLeft: i ? '1px solid var(--in-linea)' : 'none' }}>
            <b style={{ fontSize: 9.4, letterSpacing: '-.01em' }}>{v}</b>
            <small style={{ fontSize: 5.8, color: 'var(--in-mute)' }}>{k}</small>
          </span>
        ))}
      </div>
    </>
  )
}

/* El día que se tocó en la semana o en el mes (lienzo DD1): las marcas una debajo de otra —entrada,
   salida a la pausa, vuelta y salida— con la hora grande, si fue antes o después de lo que le tocaba
   y cómo se marcó (rostro, distancia). Entre la salida a la pausa y la vuelta, la pausa con su
   duración. Un día que todavía no llega muestra el horario; uno libre, que es libre. */
const MARCA_DD = {
  entrada: [LogIn, 'Entrada', 'var(--tn-verde)', 'var(--tx-verde)'], pausa_inicio: [Coffee, 'Salió a descansar', 'var(--tn-ambar)', 'var(--tx-ambar)'],
  pausa_fin: [Coffee, 'Volvió del descanso', 'var(--tn-ambar)', 'var(--tx-ambar)'], salida: [LogOut, 'Salida', 'var(--tn-gris)', 'var(--in-texto)'],
}
function DiaElegido({ fecha, j, laboral, yo, hoy, onCorregir }) {
  const at = useAsistencia()
  const hr = at.horarioDe(yo, fecha) || yo.horario
  const d = aFecha(fecha)
  const titulo = `${['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][diaISO(fecha)]} ${d.getDate()}${fecha === hoy ? ' · hoy' : ''}`
  const tol = yo.politica?.tolerancia ?? 10
  const marcas = j ? j.marcas.filter(m => !m.rechazada && !m.anulada) : []
  let etiqueta = null
  if (j && j.estado !== 'libre' && (fecha < hoy || j.salida != null)) {
    const e = ESTADOS[j.estado] || ESTADOS.presente
    const tarde = j.llegoTarde && hr.modo === 'fijo' && j.entrada != null ? j.entrada - aMin(hr.entrada) : null
    const [bg, tx] = ETIQ_DIA[e.tono] || ETIQ_DIA.gris
    etiqueta = [j.estado === 'tarde' && tarde != null ? `Tarde ${duracion(tarde)}` : j.estado === 'presente' ? (tarde != null && tarde > 0 && tarde <= tol ? 'En la tolerancia' : 'A tiempo') : e.label, bg, tx]
  }
  const fijo = hr.modo === 'fijo'
  /* Antes o después de lo que le tocaba: la entrada contra su hora de entrada, la salida contra la de salida. */
  const diferencia = m => {
    if (!fijo || (m.tipo !== 'entrada' && m.tipo !== 'salida')) return null
    const dif = m.min - aMin(m.tipo === 'entrada' ? hr.entrada : hr.salida)
    if (!dif) return ['a la hora', 'var(--in-mute)']
    if (m.tipo === 'entrada' && m.min >= aMin(hr.salida)) return ['fuera de horario', 'var(--in-mute)']
    if (m.tipo === 'entrada') return dif < 0 ? [`${duracion(-dif)} antes`, 'var(--tx-verde)'] : [`${duracion(dif)} tarde`, dif <= tol ? 'var(--in-mute)' : 'var(--tx-ambar)']
    return dif > 0 ? [`${duracion(dif)} después`, 'var(--tx-verde)'] : [`${duracion(-dif)} antes`, 'var(--tx-ambar)']
  }
  const como = m => [m.score != null && 'Rostro ✓', m.remoto ? 'remoto' : m.distancia != null && `a ${m.distancia} m`, m.origen === 'panel' && 'cargada por RR.HH.'].filter(Boolean).join(' · ')
  const hilo = <span style={{ marginLeft: 9, borderLeft: '2px solid #C9F5E2', height: 9 }} />
  const fila = (key, Icono, nombre, bg, tx, hora, nota, dif, apagada) => (
    <div key={key} style={{ display: 'grid', gridTemplateColumns: '20px 1fr auto', gap: 8, alignItems: 'center', padding: '3px 0', opacity: apagada ? 0.5 : 1 }}>
      <i style={{ width: 20, height: 20, borderRadius: '50%', background: bg, color: tx, display: 'grid', placeItems: 'center' }}><Icono size={10} /></i>
      <span style={{ display: 'grid', minWidth: 0 }}>
        <b style={{ fontSize: 8.2 }}>{nombre}</b>
        {nota && <small style={{ fontSize: 6.2, color: 'var(--in-mute)' }}>{nota}</small>}
      </span>
      <b style={{ fontSize: 10, letterSpacing: '-.01em', textAlign: 'right', color: apagada ? 'var(--in-suave)' : 'var(--in-texto)' }}>
        {hora}{dif && <small style={{ display: 'block', fontSize: 5.8, fontWeight: 600, letterSpacing: 0, color: dif[1] }}>{dif[0]}</small>}
      </b>
    </div>
  )
  /* La línea del día: cada marca, y entre la salida a la pausa y la vuelta, la pausa. */
  const lineaDelDia = () => {
    const filas = []
    marcas.forEach((m, i) => {
      const [Icono, nombre, bg, tx] = MARCA_DD[m.tipo] || [Clock, TIPOS_MARCA[m.tipo]?.label || 'Marca', 'var(--tn-gris)', 'var(--in-texto)']
      if (i) {
        const vuelve = m.tipo === 'pausa_fin' && marcas[i - 1].tipo === 'pausa_inicio'
        if (vuelve) {
          const dur = m.min - marcas[i - 1].min
          const demas = hr.pausa ? dur - hr.pausa : 0
          filas.push(
            <span key={`p${i}`} style={{ marginLeft: 9, borderLeft: '2px dashed #F5B544', minHeight: 20, display: 'flex', alignItems: 'center' }}>
              <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 99, padding: '2px 7px', marginLeft: 16 }}>
                Pausa de {duracion(dur)}{demas > 0 ? ` · ${duracion(demas)} de más` : ''}
              </em>
            </span>,
          )
        } else filas.push(<span key={`h${i}`} style={{ display: 'contents' }}>{hilo}</span>)
      }
      filas.push(fila(m.id, Icono, nombre, bg, tx, hhmm(m.min), como(m), diferencia(m)))
    })
    if (j.salida == null && fecha === hoy) {
      if (j.enPausa) filas.push(<span key="pa" style={{ marginLeft: 9, borderLeft: '2px dashed #F5B544', height: 12 }} />)
      else filas.push(<span key="hs" style={{ display: 'contents' }}>{hilo}</span>)
      filas.push(fila('falta', LogOut, 'Salida', 'var(--tn-gris)', 'var(--in-mute)', fijo ? hr.salida : '—', 'por marcar', null, true))
    }
    return filas
  }
  return (
    <div style={{ ...TARJETA_CEL, display: 'grid', gap: 7 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <span style={{ display: 'grid' }}>
          <b style={{ fontSize: 8.4 }}>{titulo}</b>
          {laboral && j?.entrada != null && <small style={{ fontSize: 6.2, color: 'var(--in-mute)' }}>{yo.lugar?.nombre}{fijo ? ` · turno ${hr.entrada} a ${hr.salida}` : ''}</small>}
        </span>
        {etiqueta && <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', background: etiqueta[1], color: etiqueta[2] }}>{etiqueta[0]}</em>}
      </div>
      {!laboral ? (
        <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>Día libre: no le toca trabajar.</span>
      ) : fecha > hoy || (fecha === hoy && j?.entrada == null) ? (
        <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>{hr.modo === 'fijo' ? <>Le toca de <b style={{ color: 'var(--in-texto)' }}>{hr.entrada}</b> a <b style={{ color: 'var(--in-texto)' }}>{hr.salida}</b>{hr.pausa ? `, con ${hr.pausa} min de pausa` : ''}.</> : 'Horario flexible.'}{fecha === hoy ? ' Todavía no marcó la entrada.' : ''}</span>
      ) : j?.entrada == null ? (
        <span style={{ fontSize: 7, color: 'var(--in-mute)' }}>{j?.justificacion ? `${j.justificacion.tipo || 'Ausencia justificada'}${j.justificacion.motivo ? ` · ${j.justificacion.motivo}` : ''}` : 'Ese día no tiene marcas.'}</span>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column' }}>{lineaDelDia()}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--in-linea)', paddingTop: 7, fontSize: 6.8, color: 'var(--in-mute)' }}>
            <span>{j.salida != null ? 'Trabajó' : 'Lleva'}</span><b style={{ fontSize: 9.6, color: 'var(--in-texto)' }}>{duracion(j.trabajado)}</b>
          </div>
        </>
      )}
      {/* Un día que ya pasó (o hoy) se puede corregir: falta una marca o quedó mal. */}
      {laboral && fecha <= hoy && onCorregir && (
        <button type="button" onClick={() => onCorregir(fecha)} style={{ border: 'none', background: 'none', padding: 0, fontFamily: 'inherit', fontSize: 6.8, fontWeight: 700, color: 'var(--tx-verde)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <PencilLine size={9} /> ¿Algo está mal? Corregir una marca
        </button>
      )}
    </div>
  )
}

/* CORREGIR SU DÍA (propuesta «Corregir una marcación», rondas 3 a 5, aplicada el 5 nov 2026).
   1 · Ve las marcas que su horario espera ese día —con la vuelta del descanso cuando su horario tiene
       descanso— y las que hizo de más. Toca la que está mal y elige la hora con el selector de siempre
       (el atajo es la hora de su horario); la que falta dice «+ Agregar»; la de más se puede quitar.
   2 · Debajo, el efecto en ámbar (lo calcula el sistema) y dos campos: «Qué pasó» y «Cómo se puede
       comprobar», que pasa a ser obligatorio cuando el cambio pesa (más de 15 min).
   3 · «Revisar solicitud» abre la misma papeleta que recibe RR.HH.; «Sí, enviar a RR.HH.» la manda.
   `abrir`: la marca que llega abierta (desde «Solicitar corrección de hora», la entrada). */
export function CorregirMarcaCel({ fecha: fechaInicial, onVolver, onEnviada, volverA = 'Mi asistencia', abrir = null }) {
  const at = useAsistencia()
  const yo = at.yo
  const { empresa } = useOnboardingData()
  const [fecha, setFecha] = useState(fechaInicial || at.hoy)
  const [horas, setHoras] = useState({})
  const [quitar, setQuitar] = useState(() => new Set())
  const [paso, setPaso] = useState('dia')
  const [texto, setTexto] = useState('')
  const [comprobar, setComprobar] = useState('')
  const todas = ranurasDelDia(at, yo, fecha)
  /* Hoy solo se corrige lo que ya pasó: la marca cuya hora todavía no llega (la salida de las 18:00 a las 16:52)
     no se pide por solicitud, se marca a su hora. Las que ya existen siempre se pueden corregir. */
  const yaPaso = f => fecha !== at.hoy || f.marca || (f.sugerida ? aMin(f.sugerida) <= t0() : f.tipo !== 'salida')
  const filas = todas.filas.filter(yaPaso)
  const despues = todas.filas.filter(f => !yaPaso(f))
  const extras = todas.extras
  const cambiarDia = d => { setFecha(d); setHoras({}); setQuitar(new Set()) }

  const cambios = [
    ...filas.filter(f => horas[f.key] && (!f.marca || hhmm(f.marca.min) !== horas[f.key]))
      .map(f => ({ tipo: f.tipo, hora: horas[f.key], antes: f.marca ? hhmm(f.marca.min) : null, marcaId: f.marca?.id || null })),
    ...extras.filter(m => quitar.has(m.id)).map(m => ({ tipo: m.tipo, antes: hhmm(m.min), marcaId: m.id, quitar: true })),
  ]
  /* La hora de cada marca, ya corregida, en el orden del día: cada una después de la anterior y nunca en el futuro. */
  const linea = filas.map(f => ({ nombre: f.nombre, hora: horas[f.key] || (f.marca ? hhmm(f.marca.min) : null) })).filter(x => x.hora)
  let error = null
  for (let i = 1; i < linea.length && !error; i++) if (aMin(linea[i].hora) <= aMin(linea[i - 1].hora)) error = `${linea[i].nombre} tiene que ser después de ${linea[i - 1].nombre.toLowerCase()} (${linea[i - 1].hora}).`
  if (!error && fecha === at.hoy) { const ahora = t0(); const futura = cambios.find(c => !c.quitar && aMin(c.hora) > ahora); if (futura) error = `Todavía no son las ${futura.hora}: no se puede corregir una hora que no pasó.` }
  const efecto = !error ? efectoDeCambios(at, yo, fecha, cambios) : []
  const conRespaldo = !error && pideRespaldo(at, yo, fecha, cambios)
  const listo = cambios.length > 0 && !error && texto.trim().length >= 4 && (!conRespaldo || comprobar.trim().length >= 3)

  const s = { id: 'borrador', tipo: 'correccion', personaId: yo.id, fecha, cambios, marca: cambios[0]?.tipo, hora: cambios[0]?.hora || cambios[0]?.antes, motivo: texto.trim(), respaldo: comprobar.trim(), estado: 'pendiente', cuando: at.hoy }
  const enviar = () => { const { id, estado, cuando, ...datos } = s; at.crearSolicitud(datos); onEnviada() } // eslint-disable-line no-unused-vars

  const campo = { width: '100%', boxSizing: 'border-box', border: 'none', borderRadius: 10, background: 'var(--in-fondo)', fontFamily: 'inherit', fontSize: 8.4, fontWeight: 500, color: 'var(--in-texto)', outline: 'none' }
  const rotulo = { fontSize: 7.2, fontWeight: 400, color: 'var(--in-mute)', display: 'grid', gap: 3 }
  const boton = on => ({ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, background: on ? '#00E091' : 'var(--in-plomo)', color: on ? '#0C2D40' : 'var(--in-suave)', cursor: on ? 'pointer' : 'default' })

  if (paso === 'revisar') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
        <BarraVolver texto="Su día" onVolver={() => setPaso('dia')} conTema />
        <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>Revise su solicitud</b>
        <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 0' }}>Así la recibe RR.HH. Si algo está mal, vuelva a su día y cámbielo.</span>
        <PapeletaCorreccion s={s} persona={yo} empresa={empresa} numero={`${at.hoy.slice(0, 4)}-${String(at.solicitudes.filter(x => x.tipo === 'correccion').length + 1).padStart(4, '0')}`} firma={{ estado: 'pendiente' }} />
        <button type="button" onClick={enviar} style={{ ...boton(true), height: 34, marginTop: 4 }}>Sí, enviar a RR.HH.</button>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      <BarraVolver texto={volverA} onVolver={onVolver} conTema />
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>Corregir su día</b>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 0', lineHeight: 1.5 }}>Toque la marca que está mal y elija la hora correcta.</span>
      <div style={{ ...TARJETA_CEL, display: 'grid', gap: 6 }}>
        <div style={rotulo}>Día<FechaCel valor={fecha} max={at.hoy} hoy={at.hoy} onCambio={cambiarDia} estilo={{ ...campo, height: 26, padding: '0 9px' }} ariaLabel="Día" /></div>
        <div style={{ display: 'grid' }}>
          {filas.map((f, i) => {
            const nueva = horas[f.key]
            const cambia = nueva && (!f.marca || hhmm(f.marca.min) !== nueva)
            return (
              <div key={`${fecha}-${f.key}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 96px', alignItems: 'center', gap: 8, padding: '6px 0', borderTop: i ? '1px solid var(--in-linea)' : 'none' }}>
                <span style={{ display: 'grid', minWidth: 0 }}>
                  <b style={{ fontSize: 8.6, fontWeight: 600 }}>{f.nombre}</b>
                  <small style={{ fontSize: 6.8, color: cambia ? 'var(--in-acento-txt)' : f.marca ? 'var(--in-mute)' : 'var(--tx-ambar)' }}>
                    {cambia ? (f.marca ? <>Decía <s>{hhmm(f.marca.min)}</s> · corregida</> : 'Agregada') : f.marca ? `Marcó a las ${hhmm(f.marca.min)}` : 'Sin marcar'}
                  </small>
                </span>
                <HoraCel valor={nueva || (f.marca ? hhmm(f.marca.min) : '')} vacio="+ Agregar" titulo={preguntaDe(f.tipo)} ariaLabel={`${f.nombre}: cambiar la hora`} alinear="der"
                  abrirAlInicio={abrir === f.tipo && i === filas.findIndex(x => x.tipo === abrir)}
                  onCambio={v => setHoras(h => ({ ...h, [f.key]: v }))}
                  atajos={f.sugerida ? [{ hora: f.sugerida, texto: f.tipo === 'entrada' ? 'su entrada' : f.tipo === 'salida' ? 'su salida' : f.tipo === 'pausa_inicio' ? 'su descanso' : 'fin del descanso' }] : []}
                  estilo={{ ...campo, height: 26, padding: '0 9px', fontWeight: 600, color: cambia ? 'var(--in-acento-txt)' : f.marca ? 'var(--in-texto)' : 'var(--in-acento-txt)', background: cambia ? 'var(--in-acento-bg)' : 'var(--in-fondo)' }} />
              </div>
            )
          })}
          {extras.map(m => {
            const fuera = quitar.has(m.id)
            return (
              <div key={m.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: 8, padding: '6px 0', borderTop: '1px solid var(--in-linea)' }}>
                <span style={{ display: 'grid' }}>
                  <b style={{ fontSize: 8.6, fontWeight: 600, textDecoration: fuera ? 'line-through' : 'none', color: fuera ? 'var(--in-suave)' : 'var(--in-texto)' }}>{NOMBRE_MARCA[m.tipo] || 'Marca'} de más · {hhmm(m.min)}</b>
                  <small style={{ fontSize: 6.8, color: 'var(--in-mute)' }}>{fuera ? 'Se quitará al aprobarse' : 'Sobra en su día'}</small>
                </span>
                <button type="button" onClick={() => setQuitar(q => { const n = new Set(q); if (n.has(m.id)) n.delete(m.id); else n.add(m.id); return n })}
                  style={{ height: 22, padding: '0 10px', borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 7.6, fontWeight: 600, cursor: 'pointer', background: fuera ? 'var(--in-fondo)' : 'var(--in-rojo-bg)', color: fuera ? 'var(--in-texto)' : 'var(--in-rojo)' }}>{fuera ? 'Dejarla' : 'Quitar'}</button>
              </div>
            )
          })}
        </div>
      </div>
      {despues.length > 0 && <span style={{ fontSize: 7, color: 'var(--in-mute)', margin: '-3px 2px 0', lineHeight: 1.45 }}>{despues.map(f => `${f.nombre.toLowerCase()}${f.sugerida ? ` (${f.sugerida})` : ""}`).join(', ').replace(/^./, c => c.toUpperCase())}: todavía no es la hora. Se marca{despues.length > 1 ? 'n' : ''} a su hora, no hace falta pedirla{despues.length > 1 ? 's' : ''}.</span>}
      {error && <span role="alert" style={{ fontSize: 7.4, color: 'var(--in-rojo)', background: 'var(--in-rojo-bg)', borderRadius: 9, padding: '6px 9px', lineHeight: 1.45 }}>{error}</span>}
      {!error && cambios.length > 0 && <span style={{ fontSize: 7.6, fontWeight: 600, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 9, padding: '6px 9px', lineHeight: 1.45 }}>Si se aprueba: {efecto.join(' · ')}</span>}
      <div style={{ ...TARJETA_CEL, display: 'grid', gap: 8 }}>
        <label style={rotulo}>Motivo
          <textarea value={texto} onChange={e => setTexto(e.target.value)} rows={3} placeholder="Por ejemplo: llegué a las 8:30 y me olvidé de marcar."
            style={{ ...campo, padding: '7px 9px', resize: 'none', lineHeight: 1.45 }} />
        </label>
        <label style={rotulo}>
          <span>Justificación {conRespaldo ? <b style={{ color: 'var(--tx-ambar)', fontWeight: 600 }}>· necesario: el cambio es de más de 15 min</b> : <i style={{ fontStyle: 'normal', color: 'var(--in-suave)' }}>· opcional</i>}</span>
          <input value={comprobar} onChange={e => setComprobar(e.target.value)} placeholder="Cómo se puede comprobar. Por ejemplo: las cámaras de la entrada" style={{ ...campo, height: 26, padding: '0 9px' }} />
        </label>
      </div>
      <button type="button" disabled={!listo} onClick={() => { setPaso('revisar'); document.querySelector('#marco-telefono .phone-scroll')?.scrollTo(0, 0) }} style={boton(listo)}>Revisar solicitud</button>
      {!listo && !error && <span style={{ textAlign: 'center', fontSize: 6.8, color: 'var(--in-suave)', marginTop: -3 }}>
        {!cambios.length ? 'Cambie al menos una marca.' : texto.trim().length < 4 ? 'Escriba el motivo.' : 'Escriba la justificación: cómo se puede comprobar.'}
      </span>}
    </div>
  )
}
const t0 = () => { const d = ahora(); return d.getHours() * 60 + d.getMinutes() }

/* Horas extra que RR.HH. le asignó y esperan su respuesta: van arriba de la tarjeta de hoy, porque piden
   una respuesta. Lo demás de las horas extra se ve en la semana y se pide desde el «+». */
function AsignadasCel() {
  const at = useAsistencia()
  const yo = at.yo
  const porAceptar = at.horasExtra.filter(x => String(x.personaId) === String(yo.id) && x.estado === 'asignada')
  if (!porAceptar.length) return null
  const boton = { flex: 1, height: 24, borderRadius: 8, border: 'none', fontFamily: 'inherit', fontSize: 7.4, fontWeight: 700, cursor: 'pointer' }
  return porAceptar.map(x => (
    <div key={x.id} style={{ ...TARJETA_CEL, display: 'grid', gap: 6, background: 'var(--tn-violeta)', boxShadow: '0 0 0 1px var(--tn-violeta-borde)' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ width: 22, height: 22, borderRadius: 7, background: 'var(--tn-violeta)', color: 'var(--tx-violeta)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Clock size={11} /></span>
        <span style={{ display: 'grid' }}>
          <b style={{ fontSize: 8 }}>{x.origen === 'lider' ? `${x.lider}, su jefe, pidió horas extra para usted` : 'RR.HH. le asignó horas extra'}</b>
          <small style={{ fontSize: 6.6, color: 'var(--in-mute)' }}>{x.fecha === at.hoy ? 'Hoy' : fechaLarga(x.fecha)} · de {x.desde} a {x.hasta}{x.motivo ? ` · ${x.motivo}` : ''}{x.origen === 'lider' ? '. RR.HH. ya las aprobó.' : ''}</small>
        </span>
      </span>
      <span style={{ display: 'flex', gap: 5 }}>
        <button type="button" onClick={() => at.responderExtra(x.id, 'rechazada', 'No puede')} style={{ ...boton, background: 'var(--in-carta)', color: 'var(--in-texto)', boxShadow: 'inset 0 0 0 1.2px var(--in-campo)' }}>No puedo</button>
        <button type="button" onClick={() => at.responderExtra(x.id, 'aceptada')} style={{ ...boton, background: '#00E091', color: NAVY }}>Acepto</button>
      </span>
    </div>
  ))
}

/* PEDIR HORAS EXTRA, en su pantalla: el día, desde y hasta, y para qué. Abajo, las que ya pidió. */
/* `equipo`: el jefe la pide para una o varias personas de su equipo (opción C2, 5 nov 2026). Se envía una por
   persona, con origen «lider»: RR.HH. la aprueba y cada uno la acepta en su celular. Abajo, lo que pidió y en qué quedó. */
export function PedirExtraCel({ onVolver, onEnviada, volverA = 'Mi asistencia', equipo: paraEquipo = false }) {
  const at = useAsistencia()
  const yo = at.yo
  const equipo = useEquipo()
  const [para, setPara] = useState(() => new Set())
  const alternar = id => setPara(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const salida = yo.horario?.salida || '18:00'
  const [fecha, setFecha] = useState(sumarDias(at.hoy, 1))
  const [desde, setDesde] = useState(salida)
  const [hasta, setHasta] = useState(hhmm(aMin(salida) + 120))
  const [motivo, setMotivo] = useState('')
  const valido = aMin(hasta) > aMin(desde) && motivo.trim().length >= 4 && fecha >= at.hoy && (!paraEquipo || para.size > 0)
  const mias = paraEquipo
    ? at.horasExtra.filter(x => x.origen === 'lider' && x.lider === yo.name && x.fecha >= at.hoy).sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
    : at.horasExtra.filter(x => String(x.personaId) === String(yo.id) && x.fecha >= at.hoy && x.estado !== 'asignada').sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
  const enviar = () => {
    if (!paraEquipo) { at.solicitarExtra({ personaId: yo.id, fecha, desde, hasta, motivo: motivo.trim(), por: yo.name }); onEnviada(); return }
    const grupo = `lider-${yo.id}-${Date.now().toString(36)}`
    para.forEach(id => at.solicitarExtra({ personaId: id, fecha, desde, hasta, motivo: motivo.trim(), por: yo.name, lider: yo.name, origen: 'lider', grupo }))
    onEnviada(para.size)
  }
  const nombreDe = id => at.personaPorId.get(id)?.name || at.personaPorId.get(String(id))?.name || ''
  const campo = { width: '100%', boxSizing: 'border-box', height: 26, padding: '0 9px', borderRadius: 10, border: 'none', background: 'var(--in-fondo)', fontFamily: 'inherit', fontSize: 8.4, fontWeight: 500, color: 'var(--in-texto)', outline: 'none' }
  const rotulo = { fontSize: 7.2, fontWeight: 400, color: 'var(--in-mute)', display: 'grid', gap: 3 }
  const ESTADO_EXTRA_CEL = { pendiente: ['Por aprobar', 'var(--tn-ambar)', 'var(--tx-ambar)'], aprobada: ['Aprobada', 'var(--tn-verde)', 'var(--tx-verde)'], aceptada: ['Aceptada', 'var(--tn-verde)', 'var(--tx-verde)'], rechazada: ['No aprobada', 'var(--in-rojo-bg)', 'var(--in-rojo)'] }
  const ESTADO_EQUIPO_CEL = { pendiente: ['Espera RR.HH.', 'var(--tn-ambar)', 'var(--tx-ambar)'], asignada: ['Por aceptar', 'var(--tn-azul)', 'var(--tx-azul)'], aceptada: ['Aceptada', 'var(--tn-verde)', 'var(--tx-verde)'], rechazada: ['No aprobada', 'var(--tn-gris)', 'var(--tx-gris)'], cancelada: ['Cancelada', 'var(--tn-gris)', 'var(--tx-gris)'] }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      <BarraVolver texto={volverA} onVolver={onVolver} conTema />
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>{paraEquipo ? 'Pedir horas extra para mi equipo' : 'Pedir horas extra'}</b>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 0', lineHeight: 1.5 }}>{paraEquipo ? 'RR.HH. las aprueba y cada persona las acepta en su celular.' : 'Se piden antes del día. Quedarse más tiempo sin pedirlas no cuenta como hora extra.'}</span>
      <div style={{ ...TARJETA_CEL, display: 'grid', gap: 8 }}>
        {paraEquipo && (
          <div style={rotulo}>Para quién
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {equipo.map(p => {
                const si = para.has(p.id)
                return (
                  <button key={p.id} type="button" aria-pressed={si} onClick={() => alternar(p.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 20, padding: '0 8px 0 3px', borderRadius: 99, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 7, fontWeight: 600, background: si ? 'var(--tn-verde)' : 'var(--in-fondo)', color: si ? 'var(--tx-verde)' : 'var(--in-texto)', boxShadow: si ? 'inset 0 0 0 1.2px #00E091' : 'none' }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: si ? '#00B876' : 'var(--in-campo)', color: '#fff', display: 'grid', placeItems: 'center' }}>{si ? <Check size={8} strokeWidth={3} /> : null}</span>
                    {p.name.split(' ').slice(0, 2).join(' ')}
                  </button>
                )
              })}
            </span>
          </div>
        )}
        <div style={rotulo}>Día<FechaCel valor={fecha} min={at.hoy} hoy={at.hoy} onCambio={setFecha} estilo={campo} ariaLabel="Día" /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <div style={rotulo}>Desde<HoraCel valor={desde} onCambio={setDesde} estilo={campo} ariaLabel="Desde" titulo="Desde" alinear="izq" atajos={[{ hora: salida, texto: 'su salida' }]} /></div>
          <div style={rotulo}>Hasta<HoraCel valor={hasta} onCambio={setHasta} estilo={campo} ariaLabel="Hasta" titulo="Hasta" alinear="der" atajos={[{ hora: hhmm(aMin(desde) + 60), texto: '1 h' }, { hora: hhmm(aMin(desde) + 120), texto: '2 h' }]} /></div>
        </div>
        <label style={rotulo}>Razón de la solicitud<input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: cierre de inventario" style={campo} /></label>
        {aMin(hasta) > aMin(desde) && <span style={{ fontSize: 6.6, color: 'var(--in-mute)' }}>Serían <b style={{ color: 'var(--in-texto)' }}>{duracion(aMin(hasta) - aMin(desde))}</b> de horas extra{paraEquipo && para.size > 1 ? <> para cada uno · <b style={{ color: 'var(--in-texto)' }}>{duracion((aMin(hasta) - aMin(desde)) * para.size)}</b> en total</> : ''}.</span>}
      </div>
      <button type="button" disabled={!valido} onClick={enviar} style={{ height: 30, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, background: valido ? '#00E091' : 'var(--in-plomo)', color: valido ? NAVY : 'var(--in-suave)', cursor: valido ? 'pointer' : 'default' }}>Enviar a RR.HH.</button>
      {!!mias.length && (
        <>
          <span style={{ fontSize: 8.3, fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase', color: 'var(--in-texto)', margin: '6px 2px -2px' }}>{paraEquipo ? 'Lo que pidió para su equipo' : 'Sus horas extra'}</span>
          {mias.map(x => {
            const [t, bg, tx] = (paraEquipo && x.estado === 'rechazada' && x.noPudo && ['No puede', 'var(--tn-gris)', 'var(--tx-gris)']) || (paraEquipo && ESTADO_EQUIPO_CEL[x.estado]) || ESTADO_EXTRA_CEL[x.estado] || [ESTADOS_EXTRA[x.estado]?.label || x.estado, 'var(--tn-gris)', 'var(--tx-gris)']
            return (
              <div key={x.id} style={{ ...TARJETA_CEL, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'grid' }}><b style={{ fontSize: 8.2 }}>{x.fecha === at.hoy ? 'Hoy' : fechaCorta(x.fecha)} · {x.desde} a {x.hasta}</b><small style={{ fontSize: 6.4, color: 'var(--in-mute)' }}>{paraEquipo ? nombreDe(x.personaId) : x.motivo}</small></span>
                <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', background: bg, color: tx, whiteSpace: 'nowrap' }}>{t}</em>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

const ETIQ_DIA = { verde: ['var(--tn-verde)', 'var(--tx-verde)', '#00B876'], ambar: ['var(--tn-ambar)', 'var(--tx-ambar)', '#E59A1A'], rojo: ['var(--in-rojo-bg)', 'var(--in-rojo)', '#E5484D'], azul: ['var(--tn-azul)', 'var(--tx-azul)', '#2E6FD6'], violeta: ['var(--tn-violeta)', 'var(--tx-violeta)', '#7C5AD6'], gris: ['var(--tn-gris)', 'var(--tx-gris)', 'var(--in-mute)'] }

/* ── EL MES (desde «Ver el mes»): el calendario con cada día pintado por cómo le fue —verde a tiempo,
   ámbar tarde, rojo ausente, azul o violeta justificado— y las cifras del mes. Tocar un día muestra
   sus marcas, igual que en la semana. Se puede ir a los meses anteriores. */
/* `embebido`: el mes en la columna derecha de Mi asistencia web (opción B), sin «‹ Mi asistencia». */
function MesCel({ onVolver, onCorregir, embebido = false }) {
  const at = useAsistencia()
  const yo = at.yo
  const [ym, setYm] = useState(mesDe(at.hoy))
  const [sel, setSel] = useState(null)
  /* El reporte del mes en PDF: el mismo que baja RR.HH. desde su ficha, del mes que esté mirando. */
  const [armando, setArmando] = useState(false)
  const [errorPdf, setErrorPdf] = useState(false)
  const dias = diasDelMes(ym).map(fecha => ({ fecha, j: fecha <= at.hoy ? at.jornadaDe(yo, fecha) : null, laboral: !!yo.horario?.dias.includes(diaISO(fecha)) }))
  // Las semanas completas, como el calendario de la vacación: los días del mes vecino, más claros.
  const semanas = semanasDe(ym)
  const hechos = dias.filter(d => d.j && d.j.estado !== 'libre' && (d.fecha < at.hoy || d.j.salida != null))
  /* Las mismas cifras que el PDF de este mes (utils/cifrasMes): el teléfono y el papel dicen lo mismo. */
  const c = cifrasDelMes(dias.map(x => ({ d: x.fecha, j: x.j })), at.hoy)
  const { trabajado, aTiempo } = c
  const tardes = c.tardes.length
  const elegido = dias.find(d => d.fecha === sel)
  const ir = n => { setYm(m => mesVecino(m, n)); setSel(null) }
  const flecha = (n, Icono, off) => (
    <button type="button" disabled={off} onClick={() => ir(n)} aria-label={n < 0 ? 'Mes anterior' : 'Mes siguiente'} style={{ width: 22, height: 22, borderRadius: 7, border: 'none', background: off ? 'transparent' : 'var(--in-fondo)', color: off ? 'var(--in-campo)' : 'var(--in-texto)', display: 'grid', placeItems: 'center', cursor: off ? 'default' : 'pointer' }}><Icono size={11} /></button>
  )
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Poppins, sans-serif', color: 'var(--in-texto)' }}>
      {embebido ? <div style={{ height: 26 }} /> : <BarraVolver texto="Mi asistencia" onVolver={onVolver} conTema />}
      <b style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-.01em', margin: '-6px 2px 0' }}>Mi mes</b>
      <div style={{ ...TARJETA_CEL, display: 'grid', gap: 7 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {flecha(-1, ChevronLeft, false)}
          <b style={{ fontSize: 9, textTransform: 'capitalize' }}>{nombreMes(ym)}</b>
          {flecha(1, ChevronRight, ym >= mesDe(at.hoy))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center' }}>
          {['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(x => <small key={x} style={{ fontSize: 6.6, fontWeight: 600, letterSpacing: '.06em', color: 'var(--in-suave)' }}>{x}</small>)}
          {semanas.map(fecha => {
            if (!fecha.startsWith(ym)) return <span key={fecha} style={{ height: 22, display: 'grid', placeItems: 'center', fontSize: 7.4, color: 'var(--in-campo)' }}>{aFecha(fecha).getDate()}</span>
            const { j, laboral } = dias.find(d => d.fecha === fecha)
            const hoy = fecha === at.hoy
            const listo = j && j.estado !== 'libre' && laboral && (fecha < at.hoy || j.salida != null)
            const [bg, tx] = listo ? ETIQ_DIA[(ESTADOS[j.estado] || ESTADOS.presente).tono] || ETIQ_DIA.gris : ['transparent', laboral ? 'var(--in-texto)' : 'var(--in-suave)']
            const marcado = sel === fecha
            return (
              <button type="button" key={fecha} onClick={() => setSel(marcado ? null : fecha)} style={{
                height: 22, borderRadius: 7, border: 'none', fontFamily: 'inherit', fontSize: 7.4, fontWeight: 600, cursor: 'pointer', padding: 0,
                background: hoy ? 'var(--in-pill)' : bg, color: hoy ? 'var(--in-pill-txt)' : tx,
                boxShadow: marcado ? (hoy ? '0 0 0 2px #00E091' : '0 0 0 1.5px var(--in-texto)') : 'none',
              }}>{aFecha(fecha).getDate()}</button>
            )
          })}
        </div>
        {/* La leyenda, solo con lo que aparece en el mes: «Horas extra» o «Justificado» sin ningún día así
            sobraban. */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, fontSize: 6.4, color: 'var(--in-mute)' }}>
          {[['verde', '#C9F5E2', 'A tiempo'], ['ambar', '#FBE3B3', 'Tarde'], ['rojo', '#F9CFCB', 'Faltó'], ['violeta', 'var(--tn-violeta-borde)', 'Salida sin marcar'], ['gris', 'var(--in-campo)', 'Vacaciones o permiso'], ['azul', '#D7E4F8', 'Horas extra']]
            .filter(([tono]) => hechos.some(d => d.laboral && (ESTADOS[d.j.estado] || ESTADOS.presente).tono === tono))
            .map(([, c, t]) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><i style={{ width: 6, height: 6, borderRadius: 2, background: c }} />{t}</span>
          ))}
        </div>
      </div>
      {elegido ? <DiaElegido {...elegido} yo={yo} hoy={at.hoy} onCorregir={onCorregir} /> : <span style={{ textAlign: 'center', fontSize: 6.4, color: 'var(--in-suave)', marginTop: -3 }}>Toque un día para ver a qué hora marcó.</span>}
      <div style={{ ...TARJETA_CEL, padding: '7px 4px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
        <span style={{ gridColumn: '1 / -1', fontSize: 6.8, fontWeight: 600, color: 'var(--in-mute)', textAlign: 'center', marginBottom: 5 }}>Resumen de {nombreMes(ym)}</span>
        {[[duracion(trabajado), 'Trabajadas'], [`${aTiempo} de ${c.conEntrada.length}`, 'Días a tiempo'], [String(tardes), tardes === 1 ? 'Llegada tarde' : 'Llegadas tarde']].map(([v, k], i) => (
          <span key={k} style={{ display: 'grid', borderLeft: i ? '1px solid var(--in-linea)' : 'none' }}>
            <b style={{ fontSize: 9.4, letterSpacing: '-.01em' }}>{v}</b>
            <small style={{ fontSize: 5.8, color: 'var(--in-mute)' }}>{k}</small>
          </span>
        ))}
      </div>
      <button type="button" disabled={armando} onClick={() => { setErrorPdf(false); setArmando(true) }} style={{
        height: 30, borderRadius: 99, border: 'none', background: 'var(--in-carta)', boxShadow: 'var(--in-sombra)', color: 'var(--in-texto)',
        fontFamily: 'inherit', fontSize: 8.4, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: armando ? 'default' : 'pointer',
      }}>
        {armando ? <Loader2 size={12} className="at-gira" /> : <FileDown size={12} />} {armando ? 'Armando el PDF…' : `Descargar el reporte de ${nombreMes(ym).split(' ')[0]} en PDF`}
      </button>
      {errorPdf && <span style={{ textAlign: 'center', fontSize: 7, color: 'var(--in-rojo)' }}>No se pudo armar el PDF. Pruebe de nuevo.</span>}
      {armando && <ReporteMes p={yo} mes={ym} onListo={e => { setArmando(false); if (e) setErrorPdf(true) }} />}
    </div>
  )
}

/* ── MIS HORAS EXTRA ──
   Lo que el colaborador hace con las horas extra: aceptar las que RR.HH. le asignó, pedir las que
   sabe que va a necesitar y ver cuántas lleva en el mes. Marcar sigue igual: su salida normal. */
function MisHorasExtra() {
  const at = useAsistencia()
  const yo = at.yo
  const [pedir, setPedir] = useState(false)
  const [fecha, setFecha] = useState(sumarDias(hoyISO(), 1))
  const [desde, setDesde] = useState(yo.horario?.salida || '18:00')
  const [hasta, setHasta] = useState(hhmm(aMin(yo.horario?.salida || '18:00') + 120))
  const [motivo, setMotivo] = useState('')
  const mias = at.horasExtra.filter(x => String(x.personaId) === String(yo.id))
  const porAceptar = mias.filter(x => x.estado === 'asignada')
  const proximas = mias.filter(x => x.fecha >= at.hoy && x.estado !== 'rechazada' && x.estado !== 'asignada').sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
  const delMes = mias.filter(x => esAutorizada(x) && mesDe(x.fecha) === mesDe(at.hoy))
  const trabajadas = delMes.filter(x => x.fecha <= at.hoy).reduce((t, x) => t + at.jornadaDe(yo, x.fecha).extra, 0)
  const valido = aMin(hasta) > aMin(desde) && motivo.trim().length >= 4
  const enviar = () => { at.solicitarExtra({ personaId: yo.id, fecha, desde, hasta, motivo: motivo.trim(), por: yo.name }); setPedir(false); setMotivo('') }
  const boton = { border: 'none', borderRadius: '.7em', font: 'inherit', fontSize: '.74em', fontWeight: 700, padding: '.55em .9em', cursor: 'pointer' }
  return (
    <section className="at-mc-hoy">
      <h3>Horas extra <span>{duracion(trabajadas, { corto: true })} este mes</span></h3>
      {porAceptar.map(x => (
        <div key={x.id} style={{ background: 'var(--dc-azul-bg)', borderRadius: '.8em', padding: '.7em .8em', marginBottom: '.5em' }}>
          <div style={{ fontSize: '.76em', fontWeight: 700, color: 'var(--text-heading)' }}>RR.HH. te asignó {fechaCorta(x.fecha)} de {x.desde} a {x.hasta}</div>
          <div style={{ fontSize: '.7em', color: 'var(--text-muted)', margin: '.2em 0 .5em' }}>{x.motivo}</div>
          <div style={{ display: 'flex', gap: '.4em' }}>
            <button type="button" style={{ ...boton, background: 'var(--surface-card)', color: 'var(--text-heading)' }} onClick={() => at.responderExtra(x.id, 'rechazada', 'No puede')}>No puedo</button>
            <button type="button" style={{ ...boton, background: 'var(--green)', color: '#06231B' }} onClick={() => at.responderExtra(x.id, 'aceptada')}>Acepto</button>
          </div>
        </div>
      ))}
      {proximas.slice(0, 3).map(x => (
        <div key={x.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '.5em', fontSize: '.76em', padding: '.3em 0' }}>
          <span>{x.fecha === at.hoy ? 'Hoy' : fechaCorta(x.fecha)} · {x.desde}–{x.hasta}</span>
          <span style={{ color: esAutorizada(x) ? 'var(--dc-verde)' : 'var(--dc-ambar)', fontWeight: 600 }}>{ESTADOS_EXTRA[x.estado].label}</span>
        </div>
      ))}
      {!porAceptar.length && !proximas.length && !pedir && <div style={{ fontSize: '.74em', color: 'var(--text-muted)' }}>No tiene horas extra programadas. Quedarse más tiempo no cuenta como hora extra.</div>}
      {pedir ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.45em', marginTop: '.6em', fontSize: '.78em' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '.2em' }}>Día<input type="date" className="pl-input" value={fecha} min={at.hoy} onChange={e => setFecha(e.target.value)} /></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.4em' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '.2em' }}>Desde<input type="time" className="pl-input" value={desde} onChange={e => setDesde(e.target.value)} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '.2em' }}>Hasta<input type="time" className="pl-input" value={hasta} onChange={e => setHasta(e.target.value)} /></label>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '.2em' }}>¿Para qué?<input className="pl-input" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Ej.: cierre de inventario" /></label>
          <div style={{ display: 'flex', gap: '.4em', justifyContent: 'flex-end' }}>
            <button type="button" style={{ ...boton, background: 'var(--surface-hover)', color: 'var(--text-heading)' }} onClick={() => setPedir(false)}>Cancelar</button>
            <button type="button" disabled={!valido} style={{ ...boton, background: 'var(--navy)', color: '#fff', opacity: valido ? 1 : 0.5 }} onClick={enviar}>Enviar a RR.HH.</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setPedir(true)} style={{ ...boton, marginTop: '.6em', background: 'var(--surface-hover)', color: 'var(--text-heading)', width: '100%' }}>Pedir horas extra</button>
      )}
    </section>
  )
}

/* ── TUS DÍAS ANTERIORES ── las asistencias pasadas, con los mismos números que ve RR.HH.: cada día con
   su entrada y su salida, lo trabajado y el estado (a tiempo, tarde, ausente, justificada…). Se ven 7 y
   se piden más; tocar un día muestra sus marcas. Los días libres no se listan. */
const TONO_DIA = { verde: ['#E3FAF0', '#0A7F55'], ambar: ['#FFF4DE', '#C77700'], rojo: ['#FDECEA', '#C0392B'], azul: ['#E6EEFF', '#2F6FEB'], violeta: ['#F0EAFE', '#7A4FE0'], gris: ['#EEF2F6', '#62788A'] }
function DiasPasados() {
  const at = useAsistencia()
  const yo = at.yo
  const [cuantos, setCuantos] = useState(7)
  const [abierto, setAbierto] = useState(null)
  const dias = []
  for (let i = 1; dias.length < cuantos && i <= 60; i++) {
    const fecha = sumarDias(at.hoy, -i)
    const j = at.jornadaDe(yo, fecha)
    if (j.estado !== 'libre') dias.push({ fecha, j })
  }
  const tol = yo.politica?.tolerancia ?? 10
  return (
    <section className="at-k1-pasados">
      <div className="cab"><b>Sus días anteriores</b><span>Lo mismo que ve RR.HH.</span></div>
      {dias.map(({ fecha, j }) => {
        const e = ESTADOS[j.estado] || ESTADOS.presente
        const [bg, fg] = TONO_DIA[e.tono] || TONO_DIA.gris
        const tarde = j.llegoTarde && yo.horario?.modo === 'fijo' ? j.entrada - aMin(yo.horario.entrada) : null
        const etiqueta = j.estado === 'tarde' && tarde != null ? `${duracion(tarde)} tarde` : j.estado === 'presente' ? (tarde != null && tarde > 0 && tarde <= tol ? 'Tolerancia' : 'A tiempo') : e.label
        const marcas = j.marcas.filter(m => !m.rechazada && !m.anulada)
        const d = aFecha(fecha)
        const esAbierto = abierto === fecha
        return (
          <div key={fecha} className={`dia${esAbierto ? ' abierto' : ''}`}>
            <button type="button" className="fila" onClick={() => setAbierto(esAbierto ? null : fecha)} aria-expanded={esAbierto}>
              <span className="fecha"><small>{DIAS_CORTOS[diaISO(fecha)]}</small><b>{d.getDate()}</b></span>
              <span className="horas">
                <b>{j.entrada != null ? `${hhmm(j.entrada)} → ${j.salida != null ? hhmm(j.salida) : '—'}` : j.justificacion ? (j.justificacion.tipo || 'Justificada') : 'Sin marcas'}</b>
                <small>{j.trabajado ? `Trabajaste ${duracion(j.trabajado)}` : e.desc}</small>
              </span>
              <span className="estado" style={{ background: bg, color: fg }}>{etiqueta}</span>
            </button>
            {esAbierto && (
              <ul className="marcas">
                {marcas.length ? marcas.map(m => (
                  <li key={m.id}><b>{hhmm(m.min)}</b> {TIPOS_MARCA[m.tipo].label}<span>{m.remoto ? 'Remoto' : m.distancia != null ? `a ${m.distancia} m` : m.origen === 'panel' ? 'Cargada por RR.HH.' : ''}</span></li>
                )) : <li className="vacio">Ese día no tiene marcas.</li>}
              </ul>
            )}
          </div>
        )
      })}
      {cuantos < 30 && <button type="button" className="mas" onClick={() => setCuantos(c => c + 7)}>Ver más días</button>}
    </section>
  )
}

/* ── EL REGISTRO DEL ROSTRO ── textos de cada toma y el aro de tres tramos alrededor del óvalo: el de la
   derecha, el de la izquierda y el de frente (arriba y abajo). Cada tramo se llena en menta con su toma. */
const TOMA_MS = 2400
const TOMAS = [
  { titulo: 'Mire un poco a su derecha', sub: 'Despacio. El teléfono quieto, a la altura del rostro.' },
  { titulo: 'Ahora, un poco a su izquierda', sub: 'Despacio. El teléfono quieto, a la altura del rostro.' },
  { titulo: 'Ahora mire al frente', sub: 'Quieto un segundo, con buena luz.' },
]
const SEGUIR = { entrada: 'entrada', salida: 'salida', pausa_inicio: 'pausa', pausa_fin: 'vuelta' }
const TRAMOS = (() => {
  const cx = 84, cy = 100, rx = 78, ry = 94
  const pt = a => { const r = a * Math.PI / 180; return `${(cx + rx * Math.cos(r)).toFixed(1)} ${(cy + ry * Math.sin(r)).toFixed(1)}` }
  const arco = (a1, a2) => `M${pt(a1)} A${rx} ${ry} 0 0 1 ${pt(a2)}`
  return [[arco(-52, 52)], [arco(128, 232)], [arco(242, 298), arco(62, 118)]]
})()

/* ── EL FLUJO DE CAPTURA ── */
function Flujo({ tipo, onCerrar }) {
  const at = useAsistencia()
  const yo = at.yo
  const ex = at.exigenciasDe(yo, hoyISO())
  const geo = yo.lugar?.geo
  const radio = yo.politica?.radio || geo?.radio || 150
  const necesitaConsent = ex.rostro && !yo.bio?.consentimiento
  const enrolando = ex.rostro && !yo.bio?.enrolado
  /* APROBACIÓN DEL ROSTRO (10 dic 2026 · pantalla final B): si la empresa la pide, al terminar se ven sus
     tres fotos y los pasos —tomó sus fotos ✓ → RR.HH. confirma → listo—. Si eligió «No puede marcar»,
     no sigue con la marca. */
  const ar = at.ajustesGenerales.aprobarRostro
  const aprueba = !!ar?.on
  const espera = aprueba && ar.mientras === 'espera'
  /* REGISTRO DEL ROSTRO (propuesta A · aro que se completa): la primera vez, antes de marcar, tres tomas
     guiadas —derecha, izquierda y frente— y una pantalla que dice que quedó registrado. */
  const [paso, setPaso] = useState(necesitaConsent ? 'consent' : enrolando ? 'registro' : 'ubicacion')
  const [tomas, setTomas] = useState(0)
  const [lejos, setLejos] = useState(false)
  const [pos, setPos] = useState(null) // { lat, lng, distancia }
  const [score, setScore] = useState(null)
  const [hecha, setHecha] = useState(null)

  /* Paso 3: se guarda. La hora la pone el servidor. */
  const guardar = (punto, s) => {
    setHecha(at.marcar(yo, tipo, { lat: punto?.lat, lng: punto?.lng, score: s }))
    setPaso('listo')
  }

  /* Paso 1: la ubicación. En la maqueta, un punto dentro de la geocerca (o lejos, si se pide). */
  useEffect(() => {
    if (paso !== 'ubicacion') return
    const tm = setTimeout(() => {
      const d = lejos ? 640 : 18 + Math.round(Math.random() * Math.min(80, radio * 0.5))
      const base = geo || { lat: -17.78, lng: -63.18 }
      const ang = Math.random() * 6.28
      const punto = { lat: base.lat + (d * Math.cos(ang)) / 111320, lng: base.lng + (d * Math.sin(ang)) / (111320 * Math.cos((base.lat * Math.PI) / 180)), distancia: d }
      setPos(punto)
      if (ex.geocerca && d > radio) { setPaso('fuera'); return }
      /* DOS PASOS (propuesta D1): encontrada la ubicación, no avanza sola. La persona decide si sigue con
         su rostro o se arrepiente; cancelar aquí no deja ninguna marca. */
    }, PASO_MS)
    return () => clearTimeout(tm)
  }, [paso, lejos]) // eslint-disable-line react-hooks/exhaustive-deps

  /* El registro: cada toma sale sola cuando la cara está en el ángulo (en la maqueta, por tiempo). Con las
     tres, queda guardado el rostro y recién ahí se puede seguir con la marca. */
  useEffect(() => {
    if (paso !== 'registro') return
    const tm = tomas < 3
      ? setTimeout(() => setTomas(t => t + 1), TOMA_MS)
      : setTimeout(() => {
        /* Con la aprobación del rostro prendida, queda «Por aprobar» hasta que RR.HH. lo revise. */
        const hora = ahora()
        at.actualizarBio(yo.id, { enrolado: hoyISO(), pedidoRegistro: null, rechazado: null, aprobado: null,
          porAprobar: aprueba ? { fecha: hoyISO(), hora: hhmm(hora.getHours() * 60 + hora.getMinutes()), parecido: +(0.86 + Math.random() * 0.09).toFixed(2), telefono: 'mismo', dentro: true } : null })
        setPaso('registrado')
      }, 900)
    return () => clearTimeout(tm)
  }, [paso, tomas]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Paso 2: el rostro. */
  useEffect(() => {
    if (paso !== 'rostro') return
    let siguiente
    const tm = setTimeout(() => {
      const s = +(0.86 + Math.random() * 0.1).toFixed(2)
      setScore(s)
      siguiente = setTimeout(() => guardar(pos, s), 700)
    }, PASO_MS + 900)
    return () => { clearTimeout(tm); clearTimeout(siguiente) }
  }, [paso]) // eslint-disable-line react-hooks/exhaustive-deps

  /* F1 · CLARO Y CONTINUO (lienzo «Mientras marcas»): la misma piel que la ventana V2, los pasos con
     nombre arriba y una sola cosa grande al centro. */
  const pasos = ex.rostro ? ['ubicacion', 'rostro', 'listo'] : ['ubicacion', 'listo']
  const idx = paso === 'consent' ? -1 : paso === 'fuera' ? 0 : paso === 'listo' ? pasos.length : pasos.indexOf(paso)
  const IconoTipo = tipo === 'entrada' ? LogIn : tipo === 'salida' ? LogOut : Coffee
  const lugar = yo.lugar?.nombre || 'su lugar'
  const enc = paso === 'registro' ? TOMAS[Math.min(tomas, 2)]
    : paso === 'registrado' ? (aprueba ? { titulo: 'Su rostro está en revisión', sub: 'RR.HH. confirma que es usted. Le avisamos cuando esté aprobado.' } : { titulo: 'Su rostro quedó registrado', sub: 'Desde ahora lo reconocemos al marcar.' })
    : paso === 'consent' ? { titulo: 'Antes de usar su rostro', sub: 'Lo que pasa con su rostro y su ubicación.' }
    : paso === 'fuera' ? { titulo: 'Está fuera de su lugar', sub: `A ${pos?.distancia} m de ${lugar} · se puede hasta ${radio} m` }
      : paso === 'ubicacion' ? (ex.remotoHoy ? { titulo: pos ? 'Ubicación lista' : 'Buscando su ubicación', sub: 'Hoy es día remoto: vale cualquier lugar.' }
        : pos ? { titulo: 'Está en su lugar', sub: `${lugar} · a ${pos.distancia} m` } : { titulo: 'Buscando su ubicación', sub: `${lugar} · hasta ${radio} m` })
        : paso === 'rostro' ? (score != null ? { titulo: 'Es usted', sub: 'Rostro verificado' }
          : { titulo: 'Mire la cámara', sub: 'Un segundo, quédese quieto · sin lentes oscuros ni gorra' })
          : null
  /* Al volver de la pausa, cuánto duró: lo único que le importa saber. */
  const pausaDuro = (() => { if (tipo !== 'pausa_fin' || !hecha) return null; const ini = [...at.jornadaDe(yo, at.hoy).marcas].reverse().find(m => m.tipo === 'pausa_inicio' && !m.anulada && !m.rechazada && m.min <= hecha.min); return ini ? hecha.min - ini.min : null })()
  const LISTO = { entrada: 'Entrada registrada', pausa_inicio: 'Pausa iniciada', pausa_fin: 'Volvió de su pausa', salida: 'Salida registrada' }
  const diferencia = tipo === 'entrada' && yo.horario?.modo === 'fijo' && hecha ? hecha.min - aMin(yo.horario.entrada) : null

  return (
    <div className="at-flujo claro" role="dialog" aria-modal="true" aria-label={TIPOS_MARCA[tipo].label}>
      <button type="button" className="at-flujo-cerrar" onClick={onCerrar} aria-label="Cerrar"><X size="1.1em" /></button>

      {/* ARRIBA, COMO LA AURORA: qué marcas y en qué paso vas, y un título grande con lo que pasa ahora.
          Reemplaza la fila «Ubicación · Rostro · Listo», que se leía como un formulario. */}
      {enc && (
        <div className="at-flujo-enc">
          {paso === 'registro' || paso === 'registrado'
            ? <span className="at-flujo-ceja"><ScanFace size="1.1em" /> REGISTRO DE SU ROSTRO · {paso === 'registrado' ? (aprueba ? 'ENVIADO' : 'LISTO') : `${Math.min(tomas + 1, 3)} DE 3`}</span>
            : <span className="at-flujo-ceja"><IconoTipo size="1.1em" /> {TIPOS_MARCA[tipo].label.toUpperCase()}{paso !== 'listo' && paso !== 'consent' ? ` · ${Math.min(idx + 1, pasos.length)} DE ${pasos.length}` : ''}</span>}
          <h2>{enc.titulo}</h2>
          {enc.sub && <p>{enc.sub}</p>}
        </div>
      )}

      <div className={`at-flujo-cuerpo${paso === 'listo' || (paso === 'registrado' && !aprueba) ? ' fin' : ''}${paso === 'registrado' && aprueba ? ' at-rr-fin' : ''}`}>
        {paso === 'consent' && (
          <>
            <ul className="at-consent">
              <li>Su teléfono convierte su rostro en un código numérico. <b>La empresa nunca compara fotos</b>, compara ese código.</li>
              <li>En cada marcación se envía una <b>selfie reducida</b> como evidencia. Se borra a los {at.ajustesGenerales.retencionSelfies} días.</li>
              <li>También se guarda <b>dónde marcó</b>, solo en el momento de marcar.</li>
              <li>Puede pedir que se borre su rostro cuando quiera, desde RR.HH.</li>
            </ul>
            <div style={{ width: '100%' }}>
              <button type="button" className="at-flujo-btn" onClick={() => { at.actualizarBio(yo.id, { consentimiento: { version: '2026-08-v1', aceptado: hoyISO() } }); setPaso(enrolando ? 'registro' : 'ubicacion') }}>Acepto y continúo</button>
              <button type="button" className="at-flujo-btn sec" onClick={onCerrar}>Ahora no</button>
            </div>
          </>
        )}

        {paso === 'registro' && (
          <>
            <div className="at-flujo-centro">
              <div className="at-registro">
                <svg className="at-registro-aro" viewBox="0 0 168 200" aria-hidden="true">
                  {TRAMOS.map((partes, i) => partes.map((d, j) => <path key={`p${i}${j}`} d={d} className={`pista${i === tomas ? ' ahora' : ''}`} />))}
                  {TRAMOS.map((partes, i) => partes.map((d, j) => <path key={`t${i}${j}`} d={d} pathLength="100" className={`tramo${i < tomas ? ' ok' : ''}`} />))}
                </svg>
                <Camara persona={yo} listo={tomas >= 3} />
                {tomas > 0 && <span key={tomas} className="at-registro-flash" />}
                <span className={`at-registro-chev der${tomas === 0 ? ' on' : ''}`} aria-hidden="true"><ChevronRight size="1.3em" strokeWidth={3} /><ChevronRight size="1.3em" strokeWidth={3} /></span>
                <span className={`at-registro-chev izq${tomas === 1 ? ' on' : ''}`} aria-hidden="true"><ChevronLeft size="1.3em" strokeWidth={3} /><ChevronLeft size="1.3em" strokeWidth={3} /></span>
              </div>
            </div>
            <div className="at-flujo-pie doble at-registro-pie" aria-live="polite">
              {['Derecha', 'Izquierda', 'Frente'].map((n, i) => (
                <span key={n} className={i < tomas ? 'ok' : i === tomas ? 'ahora' : 'falta'}><i>{i < tomas && <Check size="1em" strokeWidth={3.5} />}</i>{n}</span>
              ))}
            </div>
          </>
        )}

        {paso === 'registrado' && aprueba && (
          <>
            <div className="at-rr-envio">
            <div className="at-rr-trio" aria-hidden="true">
              {['der', 'izq', 'fre'].map(k => <span key={k} className={`toma-${k}`}>{fotoDe(yo) || avatarUrl(yo.name, 160) ? <img src={fotoDe(yo) || avatarUrl(yo.name, 160)} alt="" /> : null}</span>)}
            </div>
            <ol className="at-rr-pasitos">
              <li className="ok"><i><Check size="1em" strokeWidth={3.5} /></i><span><b>Tomó sus tres fotos</b>Hoy, {hhmm(ahora().getHours() * 60 + ahora().getMinutes())}</span></li>
              <li className="ahora"><i>2</i><span><b>RR.HH. confirma que es usted</b>Le avisamos en la app</span></li>
              <li><i>3</i><span><b>Listo para marcar con su rostro</b>{espera ? 'Recién entonces podrá marcar' : 'Mientras tanto, sus marcas quedan por confirmar'}</span></li>
            </ol>
            </div>
            {espera
              ? <button type="button" className="at-flujo-btn" onClick={onCerrar} style={{ marginTop: '.6em' }} autoFocus>Entendido</button>
              : <button type="button" className="at-flujo-btn" onClick={() => setPaso('ubicacion')} style={{ marginTop: '.6em' }} autoFocus>Seguir con mi {SEGUIR[tipo] || 'marca'}</button>}
          </>
        )}

        {paso === 'registrado' && !aprueba && (
          <>
            <span className="at-flujo-ok"><Check size="2.6em" strokeWidth={3} /></span>
            <div className="at-registro-hechas">
              {['Derecha', 'Izquierda', 'Frente'].map(n => <span key={n}><Check size="1em" strokeWidth={3} /> {n}</span>)}
            </div>
            <button type="button" className="at-flujo-btn" onClick={() => setPaso('ubicacion')} style={{ marginTop: '.6em' }} autoFocus>Seguir con mi {SEGUIR[tipo] || 'marca'}</button>
          </>
        )}

        {(paso === 'ubicacion' || paso === 'fuera') && (
          <>
            <div className="at-flujo-centro">
              <MapaBusqueda buscando={!pos} remoto={ex.remotoHoy} dentro={pos && !ex.remotoHoy ? pos.distancia <= radio : null} />
            </div>
            {/* DÍA REMOTO (propuesta «Mapa sin exigencia»): se busca igual y se muestra dónde está, pero se
                dice claro que hoy no se revisa la oficina, para que no parezca que algo falló. */}
            {ex.remotoHoy && pos && paso === 'ubicacion' && (
              <div className="at-remoto-nota">
                <span className="ico"><Check size="1.1em" strokeWidth={3} /></span>
                <div><b>Remoto · no se revisa la oficina</b><span>Su ubicación queda solo como registro</span></div>
              </div>
            )}
            {paso === 'fuera' ? (
              <div style={{ width: '100%' }}>
                <button type="button" className="at-flujo-btn" onClick={() => { setLejos(false); setPos(null); setPaso('ubicacion') }}><RotateCcw size="1em" style={{ verticalAlign: '-.15em' }} /> Volver a intentar</button>
                <button type="button" className="at-flujo-btn sec" onClick={onCerrar}>Cancelar</button>
              </div>
            ) : pos ? (
              <div className="at-flujo-decide">
                <button type="button" className="at-flujo-btn verde" onClick={() => (ex.rostro ? setPaso('rostro') : guardar(pos, null))} autoFocus>
                  {ex.rostro ? <><ScanFace size="1.2em" /> Escanear rostro</> : <><Check size="1.2em" /> Marcar ahora</>}
                </button>
                <button type="button" className="at-flujo-btn texto" onClick={onCerrar}>Ahora no, cancelar</button>
              </div>
            ) : ex.geocerca && (
              <button type="button" onClick={() => setLejos(true)} style={{ border: 'none', background: 'none', color: '#9AABBB', font: 'inherit', fontSize: '.7em', cursor: 'pointer', textDecoration: 'underline' }}>
                <Navigation size="1em" style={{ verticalAlign: '-.15em' }} /> Demo: probar desde lejos
              </button>
            )}
          </>
        )}

        {paso === 'rostro' && (
          <>
            <div className="at-flujo-centro"><Camara persona={yo} listo={score != null} /></div>
            <Globo via={viaSaludando} titulo={score != null ? '¡Es usted! 🙌' : `Sonría, ${yo.name.split(' ')[0]} 😄`} sub={score != null ? 'Guardando su marca…' : 'Quédese quieto un segundo.'} />
            <div className="at-flujo-pie doble">
              <span><Check size="1.15em" strokeWidth={3} /> Ubicación</span>
              <span className={score != null ? '' : 'ahora'}><ScanFace size="1.15em" /> {score != null ? 'Rostro reconocido' : 'Reconociendo…'}</span>
            </div>
          </>
        )}

        {paso === 'listo' && hecha && (
          <>
            <span className="at-flujo-ok"><Check size="2.6em" strokeWidth={3} /></span>
            <h2 className="at-flujo-tit" style={{ marginTop: '.4em' }}>{LISTO[tipo]}</h2>
            <div className="at-flujo-hora">{hhmm(hecha.min)}</div>
            <Globo via={viaSaludando} {...despedida(tipo, hecha, yo)} />
            {/* Solo lo que la persona necesita saber de esta marca; lo verificado (rostro, distancia) lo ve RR.HH. en el Libro. */}
            {(diferencia != null || tipo === 'salida' || (tipo === 'pausa_inicio' && yo.horario?.pausa > 0) || pausaDuro != null) && (
              <div className="at-flujo-resumen">
                {diferencia != null && (
                  <div><span><Clock size="1.15em" /> Llegada</span><b className={diferencia > (yo.politica?.tolerancia ?? 10) ? 'tarde' : ''}>{diferencia <= 0 ? `${duracion(-diferencia)} antes` : diferencia <= (yo.politica?.tolerancia ?? 10) ? 'Dentro de la tolerancia' : `${duracion(diferencia)} tarde`}</b></div>
                )}
                {tipo === 'pausa_inicio' && yo.horario?.pausa > 0 && <div><span><Clock size="1.15em" /> Vuelve a las</span><b>{hhmm(hecha.min + yo.horario.pausa)}</b></div>}
                {tipo === 'salida' && <div><span><Clock size="1.15em" /> Trabajaste</span><b>{duracion(at.jornadaDe(yo, at.hoy).trabajado)}</b></div>}
                {tipo === 'pausa_fin' && pausaDuro != null && <div><span><Clock size="1.15em" /> Su pausa duró</span><b>{duracion(pausaDuro)}</b></div>}
              </div>
            )}
            <button type="button" className="at-flujo-btn" onClick={onCerrar} style={{ marginTop: '.4em' }}>Listo</button>
          </>
        )}
      </div>
    </div>
  )
}

/* LOS GLOBOS DE VÍA (de la propuesta «Vía te acompaña»): la mascota dice una frase corta en el rostro
   y al terminar. Amigable sin ser cargoso: una línea y, si hace falta, un detalle. */
function Globo({ via, titulo, sub }) {
  return (
    <div className="at-globo">
      <img src={via} alt="" />
      <div className="at-globo-txt"><b>{titulo}</b>{sub && <span>{sub}</span>}</div>
    </div>
  )
}
function despedida(tipo, hecha, yo) {
  if (tipo === 'entrada') return { titulo: '¡Que tenga un gran día! ☀️', sub: 'Su entrada ya quedó guardada.' }
  if (tipo === 'pausa_inicio') return { titulo: '¡Disfrute su pausa! ☕', sub: yo.horario?.pausa ? `Lo esperamos a las ${hhmm(hecha.min + yo.horario.pausa)}.` : 'Aquí lo esperamos.' }
  if (tipo === 'pausa_fin') return { titulo: '¡Qué bueno verlo de vuelta! 💪', sub: 'Seguimos con su jornada.' }
  return { titulo: '¡Buen trabajo hoy! 🌙', sub: 'Descanse, nos vemos en su próxima jornada.' }
}

/* EL MAPA QUE BUSCA: calles, la zona de la sucursal y un haz de luz que gira mientras se busca la
   ubicación. Al encontrarla el haz se detiene y aparece tu punto: dentro de la zona, o afuera en rojo.
   En un día remoto no hay zona: el haz es azul y tu punto es una casita con «Estás aquí». */
function MapaBusqueda({ buscando, dentro, remoto }) {
  return (
    <div className={`at-mapa${dentro === false ? ' fuera' : ''}${remoto ? ' remoto' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="at-mapa-calles"><path d="M-5 32 L105 50 M28 -5 L40 105 M70 -5 L62 105 M-5 78 L105 84" /></svg>
      {!remoto && <span className="at-mapa-zona" />}
      {buscando && <span className="at-mapa-haz" />}
      {buscando ? <span className="at-mapa-centro" />
        : remoto ? <><span className="at-mapa-casa"><House size="1.3em" /></span><span className="at-mapa-aqui">Está aquí</span></>
          : <span className={`at-mapa-punto${dentro === false ? ' fuera' : ''}`} />}
    </div>
  )
}

/* La cámara frontal si el navegador la da; si no, el retrato de la persona. Nunca se guarda nada
   de lo que se ve aquí: en la maqueta es sólo para que se sienta como el teléfono de verdad. */
function Camara({ persona, listo }) {
  const video = useRef(null)
  const [vivo, setVivo] = useState(false)
  useEffect(() => {
    let flujo
    navigator.mediaDevices?.getUserMedia?.({ video: { facingMode: 'user' }, audio: false })
      .then(s => { flujo = s; if (video.current) { video.current.srcObject = s; setVivo(true) } })
      .catch(() => setVivo(false))
    return () => flujo?.getTracks().forEach(tr => tr.stop())
  }, [])
  /* Sin foto en el directorio (los usuarios de la demo), la misma foto que usa el inicio del teléfono. */
  const foto = fotoDe(persona) || avatarUrl(persona.name, 240)
  return (
    <>
      <div className={`at-ovalo${listo ? ' ok' : ''}`}>
        <video ref={video} autoPlay playsInline muted style={{ display: vivo ? 'block' : 'none' }} />
        {!vivo && (foto ? <img src={foto} alt="" /> : <div className="ini" style={{ background: persona.color }}>{persona.initials}</div>)}
        {!listo && <><span className="at-ovalo-malla" /><span className="at-ovalo-linea" /></>}
      </div>
    </>
  )
}

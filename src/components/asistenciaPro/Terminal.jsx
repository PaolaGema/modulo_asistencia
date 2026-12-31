import { useEffect, useState } from 'react'
import { Check, MapPin, MapPinOff, House, Clock, RotateCcw, Building2 } from 'lucide-react'
import { Camara } from './RostroPro'
import { hm, minDeHoy, DIAS_LARGOS, MESES } from '../../data/asistenciaPro/colaborador'
import { diaSemana } from '../../data/asistenciaPro/motor'
import { hoyPro } from '../../data/asistenciaPro/util'
import { useUbicacion, ubicacionDeMarca } from '../../hooks/useUbicacion'
import EquipoPro, { Apagada, Marco } from './EquipoPro'

/* ── LA TERMINAL (30 dic 2026 · opción A, «La negra»; 31 dic · ubicación con radar) ─────────────────
   El escaneo del rostro se ve como el biométrico de la pared. Abre EN REPOSO y busca dónde está la persona: el radar
   late mientras busca y después muestra su lugar (el círculo) y a ella (el punto azul). Esa pantalla es también la
   confirmación. La cámara no se enciende hasta que el colaborador toca «Marcar…»: él decide cuándo.
   Al reconocerlo, el mismo equipo despide y se cierra con «Listo»: no hay otra pantalla después.
   Los colores dicen lo mismo que el texto: azul busca o lee, verde está bien, ámbar RR.HH. lo revisa, rojo no.

   La usan Asistencia Pro (TerminalPro.jsx) y Asistencia (asistencia/FlujoMarca.jsx). Cada una dice qué se marca:
   `marca` = { que, boton, titulo, hecho, saludo, llega(min) → { ojo, chip, nota }, datos(min) → [[nombre, valor, ojo]],
   alterna? { texto, onClick } }. `onMarcar({ ubicacion, revisar, enSuLugar })` guarda y devuelve { min, hora }. */
const LEE_MS = 2200
const relojReal = () => new Date()

export default function Terminal({ marca, yo, puntos, exige = true, remoto, conRostro = true, falta, bio, onRegistrar, onPrimeraVez, onMarcar, onCerrar, reloj = relojReal, hoy = hoyPro() }) {
  const [t, setT] = useState(() => reloj())
  const [paso, setPaso] = useState('reposo') // reposo · lee · ok · no
  const [falla, setFalla] = useState(false)
  const [hecha, setHecha] = useState(null)
  const [intento, setIntento] = useState(0)
  const [lista, setLista] = useState(false) // la cámara ya muestra algo: recién ahí empieza a leer
  const u = useUbicacion({ puntos, exige: exige && !remoto, activa: !falta })
  useEffect(() => { const i = setInterval(() => setT(reloj()), 1000); return () => clearInterval(i) }, [reloj])
  const guardar = () => { setHecha(onMarcar({ ubicacion: ubicacionDeMarca(u), revisar: u.estado === 'aprox', enSuLugar: u.estado === 'ok' })); setPaso('ok') }
  useEffect(() => {
    if (paso !== 'lee' || !lista) return
    const tm = setTimeout(() => {
      if (falla) { setFalla(false); setPaso('no'); return }
      guardar()
    }, LEE_MS)
    return () => clearTimeout(tm)
  }, [paso, lista]) // eslint-disable-line react-hooks/exhaustive-deps
  const reposo = paso === 'reposo'
  const busca = u.estado === 'busca' || u.estado === 'pide'
  const frena = ['fuera', 'permiso', 'falla'].includes(u.estado)
  const puede = !busca && !frena
  const { ojo, chip, nota } = marca.llega(hecha ? hecha.min : minDeHoy(t))
  const fecha = `${DIAS_LARGOS[diaSemana(hoy)].slice(0, 3).toLowerCase()} ${+hoy.slice(8)} ${MESES[+hoy.slice(5, 7) - 1].slice(0, 3)}`
  const [tit, sub] = paso === 'lee' ? lista ? ['Leyendo…', 'Quédese quieto un segundo'] : ['Encendiendo la cámara…', 'Si el navegador pregunta, permita usarla']
    : paso === 'no' ? ['No reconocido', 'Busque más luz y pruebe otra vez']
      : falta ? [bio?.rechazado ? 'RR.HH. no aprobó su rostro' : bio?.pedidoRegistro ? 'Primero registraremos su rostro de nuevo' : 'Primero registraremos su rostro',
          `${bio?.rechazado ? `${bio.rechazado.texto}. Regístrelo de nuevo: se` : bio?.pedidoRegistro ? 'Se' : 'Es solo esta vez. Se'} toma tres fotos y después marca ${marca.que}.`]
        : u.estado === 'busca' ? ['Buscando su ubicación…', 'Para confirmar que está en su lugar de trabajo']
          : u.estado === 'pide' ? ['Necesitamos su ubicación', 'Toque «Permitir» en el aviso del navegador']
            : u.estado === 'fuera' ? ['Está fuera de su lugar', `A ${metros(u.pos.distancia)} de ${u.pos.lugar} · se puede hasta ${metros(u.pos.radio)}`]
              : u.estado === 'permiso' ? ['No podemos ver su ubicación', 'Actívela en los permisos del navegador y vuelva a intentar']
                : u.estado === 'falla' ? ['No encontramos su ubicación', 'Encienda la ubicación de su equipo y vuelva a intentar']
                  : u.estado === 'aprox' ? ['Ubicación aproximada', <>Este equipo no da su ubicación exacta. Puede marcar y <em>RR.HH. la revisará</em>.</>]
                    : u.estado === 'ok' ? ['Está en su lugar', `${u.pos.lugar} · a ${metros(u.pos.distancia)}`]
                      : remoto ? ['Hoy trabaja en remoto', 'Puede marcar desde cualquier lugar'] : [`Va a marcar ${marca.que}`, null]
  const enlace = (texto, onClick, activo) => <button key={texto} type="button" aria-pressed={activo} onClick={onClick}>{texto}{activo ? ' ✓' : ''}</button>
  const simula = (texto, d) => enlace(texto, () => u.probar(u.demo === d ? 'cerca' : d), u.demo === d)
  const demo = reposo && !falta && (
    <div className="tm-demo">Demo: {[
      onPrimeraVez && enlace('primera vez', onPrimeraVez),
      ...(exige && !remoto && puntos.length ? [...(puntos.length > 1 ? [simula('en otra sucursal', 'otra')] : []), simula('desde lejos', 'lejos'), simula('aproximada', 'aprox'), simula('sin permiso', 'permiso'), simula('ubicación real', 'real')] : []),
      conRostro && enlace('no lo reconoce', () => setFalla(v => !v), falla),
    ].filter(Boolean).flatMap((x, i) => (i ? [' · ', x] : [x]))}</div>
  )
  /* Sin nada que comprobar (no se le exige, o su sucursal no tiene su punto en el mapa), la hora manda. */
  const conRadar = !falta && (u.estado !== 'libre' || remoto)
  return (
    <EquipoPro estado={reposo ? falta ? 'reposo' : u.estado === 'busca' ? 'lee' : u.estado === 'fuera' ? 'no' : 'reposo' : paso} etiqueta={marca.boton} onCerrar={onCerrar} sinCerrar={paso === 'ok'} pie={demo} vista={
      reposo || (paso === 'ok' && !conRostro) ? conRadar ? <Radar estado={remoto ? 'remoto' : u.estado} pos={u.pos} /> : (
        <Apagada><b>{hm(minDeHoy(t))}</b><span>{fecha} · {marca.titulo}</span>{conRostro && <small>Cámara apagada</small>}</Apagada>
      ) : (
        <div className="tm-vista"><Camara key={intento} persona={yo} quieta={paso !== 'lee'} onLista={() => setLista(true)} /><Marco />{paso === 'lee' && lista && <span className="tm-linea" aria-hidden="true" />}</div>
      )}>
      {paso !== 'ok' ? <div className="tm-msg" role="status"><b>{tit}</b>{sub && <span>{sub}</span>}</div> : (
        <>
          <div className="tm-hecho" role="status">
            <span><Check size="1.2em" strokeWidth={3} /> {marca.hecho}</span>
            <b>{hecha.hora}</b>
            <p>{marca.saludo}</p>
          </div>
          <dl className="tm-dos">{marca.datos(hecha.min).map(([k, v, alerta]) => <div key={k}><dt>{k}</dt><dd className={alerta ? 'ojo' : ''}>{v}</dd></div>)}</dl>
          <button type="button" className="tm-btn" onClick={onCerrar} autoFocus>Listo</button>
        </>
      )}
      {reposo && !falta && puede && (
        <ul className="tm-datos">
          <li className={ojo ? 'ojo' : ''}><Clock size="1.15em" /> {chip}</li>
          {nota && <li className="nota">{nota}</li>}
        </ul>
      )}
      {reposo && (falta ? <button type="button" className="tm-btn" onClick={onRegistrar} autoFocus>Registrar mi rostro</button>
        : frena ? <button type="button" className="tm-btn" onClick={u.reintentar}><RotateCcw size="1.1em" /> Volver a intentar</button>
          : marca.alterna && puede ? <><button type="button" className="tm-btn" onClick={marca.alterna.onClick}>{marca.alterna.texto}</button><button type="button" className="tm-btn texto" onClick={() => (conRostro ? setPaso('lee') : guardar())}>{marca.boton}</button></>
            : <button type="button" className="tm-btn" disabled={busca} onClick={() => (conRostro ? setPaso('lee') : guardar())}>{marca.boton}</button>)}
      {paso === 'no' && <button type="button" className="tm-btn" onClick={() => { setLista(false); setIntento(n => n + 1); setPaso('lee') }} autoFocus><RotateCcw size="1.1em" /> Intentar otra vez</button>}
    </EquipoPro>
  )
}

const metros = m => (m >= 1000 ? `${(m / 1000).toLocaleString('es-BO', { maximumFractionDigits: 1 })} km` : `${m} m`)

/* EL RADAR: late mientras busca; después, el círculo es su lugar de trabajo y el punto azul, la persona, hacia donde
   está de verdad. Lejos, el punto queda afuera del círculo. */
function Radar({ estado, pos }) {
  const busca = estado === 'busca'
  const Icono = { ok: Building2, fuera: Building2, remoto: House, permiso: MapPinOff, falla: MapPinOff }[estado] || MapPin
  const con = (estado === 'ok' || estado === 'fuera') && pos
  const largo = con ? Math.hypot(pos.dx, pos.dy) || 1 : 1
  /* Dentro, a su distancia real pero sin tapar el ícono del centro; fuera, siempre pasado el borde. */
  const r = con ? estado === 'fuera' ? 9.6 : 2.7 + Math.min(1, pos.distancia / pos.radio) * 3 : 0
  return (
    <div className={`tm-radar ${estado}`} aria-hidden="true">
      <i className="c a" /><i className="c b" />
      {busca ? <><i className="c onda" /><i className="c onda dos" /></> : <i className="c zona" />}
      <span className="centro"><Icono size="1.7em" /></span>
      {con && <i className="yo" style={{ transform: `translate(${(pos.dx / largo * r).toFixed(2)}em, ${(pos.dy / largo * r).toFixed(2)}em)` }} />}
    </div>
  )
}

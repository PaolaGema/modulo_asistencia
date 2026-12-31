import { useEffect, useRef, useState } from 'react'
import { Camera as CameraIcon, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { fotoDe } from '../../pages/personas/colaboradoresData'
import { avatarUrl } from '../../utils/calendarEvents'
import { ahora, hhmm, hoyISO } from '../../data/asistenciaData'
import EquipoPro, { Apagada, Marco, AvisoEquipo } from './EquipoPro'

/* ── EL REGISTRO DEL ROSTRO EN ASISTENCIA PRO (30 dic 2026) ──────────────────────────────────────
   El consentimiento, las tres tomas y «Su rostro está en revisión», dentro del mismo biométrico con el que se marca
   (EquipoPro.jsx). Va una sola vez, antes de la primera marca; después `onSeguir` sigue con la marcación.
   Nada sale por tiempo: el colaborador se acomoda y toca «Tomar foto» en cada una; al final las ve y decide si las
   usa o las repite. */
const TOMAS = ['Mire un poco a su derecha', 'Ahora, un poco a su izquierda', 'Ahora mire al frente']
const LADOS = ['Derecha', 'Izquierda', 'Frente']

export function RegistroRostroPro({ yo, rostro, tipo, onSeguir, onVolver, onCerrar }) {
  /* Cómo estaba al abrir: al registrarlo cambia, y el paso no debe cambiar con él. */
  const [{ aprueba, espera }] = useState({ aprueba: rostro.aprueba, espera: rostro.espera })
  const [paso, setPaso] = useState(rostro.bio?.consentimiento ? 'registro' : 'consent')
  const [fotos, setFotos] = useState([]) // si RR.HH. aprueba los rostros, se guardan hasta que decida; si no, no se guardan
  const [lista, setLista] = useState(false)
  const camara = useRef(null)
  const tomas = fotos.length
  const tomar = () => { const f = camara.current?.(); if (f) setFotos(v => [...v, f]) }
  const repetir = () => { setLista(false); setFotos([]) }
  const enviar = () => {
    const hora = ahora()
    rostro.guardar({ enrolado: hoyISO(), pedidoRegistro: null, rechazado: null, aprobado: null,
      porAprobar: aprueba ? { fecha: hoyISO(), hora: hhmm(hora.getHours() * 60 + hora.getMinutes()), parecido: +(0.86 + Math.random() * 0.09).toFixed(2), telefono: 'mismo', dentro: null, repite: !!(rostro.bio?.rechazado || rostro.bio?.pedidoRegistro), fotos: fotos.map(f => f.chica || f.src) } : null })
    setPaso('registrado')
  }
  const cerrar = { etiqueta: 'Registro de su rostro', onCerrar }
  if (paso === 'consent') return (
    <EquipoPro {...cerrar} vista={<Apagada chica />}>
      <div className="tm-msg"><b>Antes de usar su rostro</b></div>
      <ul className="tm-consent">
        <li>Su rostro se convierte en un código numérico. <b>Al marcar no se comparan fotos</b>, se compara ese código.</li>
        {aprueba && <li>RR.HH. ve sus <b>tres fotos una sola vez</b>, para confirmar que es usted. Se borran apenas decide.</li>}
        <li>En cada marcación se envía una <b>selfie reducida</b> como evidencia. Se borra a los {rostro.diasSelfie} días.</li>
        <li>También se guarda <b>dónde marcó</b>, solo en el momento de marcar.</li>
        <li>Puede pedir que se borre su rostro cuando quiera, desde RR.HH.</li>
      </ul>
      <button type="button" className="tm-btn" onClick={() => { rostro.guardar({ consentimiento: { version: '2026-08-v1', aceptado: hoyISO() } }); if (rostro.bio?.enrolado) onSeguir(); else setPaso('registro') }}>Acepto y continúo</button>
      <button type="button" className="tm-btn texto" onClick={onVolver}>Ahora no</button>
    </EquipoPro>
  )
  const fin = paso === 'registrado'
  const revisa = !fin && tomas === 3
  const { titulo, sub } = revisa ? { titulo: '¿Se ve bien en las tres?', sub: 'Que su rostro esté claro, sin lentes oscuros ni gorra.' }
    : !fin ? { titulo: TOMAS[tomas], sub: 'Acomódese con calma. Cuando esté listo, toque el botón.' }
    : aprueba ? { titulo: 'Su rostro está en revisión', sub: `RR.HH. confirma que es usted y le avisamos en la app. ${espera ? 'Recién entonces podrá marcar.' : 'Mientras tanto puede marcar; sus marcas quedan por confirmar.'}` }
      : { titulo: 'Su rostro quedó registrado', sub: 'Desde ahora lo reconocemos al marcar.' }
  return (
    <EquipoPro {...cerrar} estado={fin ? 'ok' : revisa ? 'reposo' : 'lee'} vista={tomas === 3 ? (
      <div className="tm-trio">{fotos.map((f, i) => <figure key={LADOS[i]}><img src={f.src} alt="" className={f.espejo ? 'espejo' : ''} /><figcaption>{LADOS[i]}</figcaption></figure>)}</div>
    ) : (
      <div className="tm-vista">
        <Camara persona={yo} capturaRef={camara} onLista={() => setLista(true)} />
        <Marco />
        {tomas > 0 && <span key={tomas} className="tm-flash" />}
        {tomas === 0 && <span className="tm-gira der" aria-hidden="true"><ChevronRight size="2.4em" /></span>}
        {tomas === 1 && <span className="tm-gira izq" aria-hidden="true"><ChevronLeft size="2.4em" /></span>}
      </div>
    )}>
      <div className="tm-msg" role="status"><b>{titulo}</b><span>{sub}</span></div>
      {tomas < 3 && <ol className="tm-tomas">
        {LADOS.map((n, i) => <li key={n} className={i < tomas ? 'ok' : i === tomas ? 'ahora' : ''}>{i < tomas && <Check size="1.1em" strokeWidth={3} aria-label="Lista:" />}{n}</li>)}
      </ol>}
      {!fin && !revisa && <button type="button" className="tm-btn" disabled={!lista} onClick={tomar}><CameraIcon size="1.15em" /> Tomar foto</button>}
      {revisa && <><button type="button" className="tm-btn" onClick={enviar} autoFocus>Usar estas fotos</button><button type="button" className="tm-btn texto" onClick={repetir}>Tomarlas de nuevo</button></>}
      {fin && (aprueba && espera
        ? <button type="button" className="tm-btn" onClick={onCerrar} autoFocus>Entendido</button>
        : <button type="button" className="tm-btn" onClick={onSeguir} autoFocus>Seguir con mi {tipo}</button>)}
    </EquipoPro>
  )
}

/* RR.HH. todavía revisa su rostro y la empresa eligió que mientras tanto no se marque. */
export const EsperaRostroPro = ({ onCerrar }) => <AvisoEquipo titulo="RR.HH. todavía revisa su rostro" sub="Podrá marcar cuando lo apruebe. Le avisamos en la app." onCerrar={onCerrar} />

/* `onLista`: ya se ve algo (o no hay cámara). `capturaRef`: recibe la función que devuelve lo que se ve ahora. */
/* La cámara frontal si el navegador la da; si no, el retrato de la persona. Solo se guardan las tres fotos del registro,
   y solo mientras RR.HH. las revisa. */
export function Camara({ persona, quieta, onLista, capturaRef }) {
  const video = useRef(null)
  const [vivo, setVivo] = useState(false)
  const [fija, setFija] = useState(null)
  useEffect(() => {
    let flujo, cerrada = false
    navigator.mediaDevices?.getUserMedia?.({ video: { facingMode: 'user' }, audio: false })
      .then(s => { flujo = s; if (cerrada) return s.getTracks().forEach(tr => tr.stop()); if (video.current) { video.current.srcObject = s; setVivo(true) } })
      .catch(() => { if (!cerrada) onLista?.() })
    if (!navigator.mediaDevices?.getUserMedia) onLista?.()
    return () => { cerrada = true; flujo?.getTracks().forEach(tr => tr.stop()) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  /* `quieta`: ya leyó. Se apaga la cámara y queda la última imagen. */
  useEffect(() => {
    const v = video.current
    if (!quieta || !v?.srcObject) return
    setFija(cuadro(v))
    v.srcObject.getTracks().forEach(tr => tr.stop())
  }, [quieta])
  /* Sin foto en el directorio (los usuarios de la demo), la misma foto que usa el inicio del teléfono. */
  const foto = fotoDe(persona) || avatarUrl(persona.name, 240)
  useEffect(() => { if (capturaRef) capturaRef.current = () => vivo && video.current ? { src: cuadro(video.current), chica: cuadro(video.current, 240), espejo: true } : { src: foto } })
  return (
    <div className="tm-foto">
      <video ref={video} onLoadedData={() => onLista?.()} autoPlay playsInline muted style={{ display: vivo && !fija ? 'block' : 'none' }} />
      {fija && <img className="fija" src={fija} alt="" />}
      {!vivo && (foto ? <img src={foto} alt="" /> : <div className="ini" style={{ background: persona.color }}>{persona.initials}</div>)}
    </div>
  )
}

/* Lo que muestra la cámara en este instante, como imagen. `ancho`: más chica, para guardarla. */
function cuadro(v, ancho) {
  const c = document.createElement('canvas')
  const k = ancho && v.videoWidth ? Math.min(1, ancho / v.videoWidth) : 1
  c.width = Math.round((v.videoWidth || 1) * k); c.height = Math.round((v.videoHeight || 1) * k)
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', ancho ? 0.7 : 0.85)
}

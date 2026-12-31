import { useState } from 'react'
import { ScanFace, Check, X, Smartphone, MapPin, Clock, AlertTriangle } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { Modal } from '../documentacion/comunes'
import ConfirmarRostro from './ConfirmarRostro'
import Avatar from '../personas/Avatar'
import { fotoDe } from '../../pages/personas/colaboradoresData'
import { fechaCorta, hoyISO, sumarDias, MOTIVOS_RECHAZO_ROSTRO } from '../../data/asistenciaData'

/* ── REVISAR UN ROSTRO NUEVO (10 dic 2026 · propuesta «Aprobar el rostro», ventana B) ──────────────
   A la izquierda la foto de su ficha en Personas; a la derecha las tres tomas que hizo al registrarse.
   Arriba, cuánto se parece a su ficha: verde si llega al parecido mínimo de Configuración › Rostro, rojo si no.
   Abajo, cuándo, desde qué teléfono y dónde. Aprobar y rechazar se confirman en una segunda ventana;
   al rechazar se elige el motivo, que el colaborador ve en su app. */

const TOMAS = [['Derecha', 'der'], ['Izquierda', 'izq'], ['Frente', 'fre']]
const cuando = f => (f === hoyISO() ? 'Hoy' : f === sumarDias(hoyISO(), -1) ? 'Ayer' : fechaCorta(f))

/* `cola`: { i, n } y `onSiguiente`, para revisar uno detrás de otro (Asistencia Pro › Rostros › Por aprobar). */
export default function RevisarRostro({ persona, onCerrar, cola = null, onSiguiente = null, lugar = persona.lugar?.nombre }) {
  const at = useAsistencia()
  const pa = persona.bio?.porAprobar || {}
  const umbral = at.ajustesGenerales.marcacion.umbral
  const ficha = fotoDe(persona)
  /* Las tres fotos que se tomó de verdad; los rostros de ejemplo solo traen una. */
  const reales = pa.fotos?.length === 3 ? pa.fotos : null
  const tomada = pa.foto || ficha
  const nombre = persona.name.split(' ')[0]
  const por = at.yo?.name?.split(' ')[0] || 'RR.HH.'
  const [paso, setPaso] = useState(null) // null | 'aprobar' | 'rechazar'
  const [motivo, setMotivo] = useState('persona')
  const [texto, setTexto] = useState('')
  const alto = pa.parecido != null && pa.parecido >= umbral

  const decidir = datos => { at.resolverRostro(persona.id, { ...datos, por }); (onSiguiente || onCerrar)() }

  return (
    <>
      <Modal titulo={`Rostro de ${persona.name}${cola?.n > 1 ? ` · ${cola.i} de ${cola.n}` : ''}`} Icono={ScanFace} onCerrar={onCerrar} ancho={680}
        pie={<>
          {cola && cola.i < cola.n && <button type="button" className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={onSiguiente}>Después</button>}
          <button type="button" className="pl-btn-cancel at-rr-rechazar" onClick={() => setPaso('rechazar')}><X size={15} /> Rechazar</button>
          <button type="button" className="pl-btn-save" onClick={() => setPaso('aprobar')}><Check size={15} /> Sí, es {nombre} · Aprobar</button>
        </>}>
        <p className="at-rr-sub">{persona.cargo} · {lugar || persona.unidad} · {pa.repite ? 'Lo repite' : 'Primera vez'}</p>

        {!ficha ? (
          <div className="at-rr-par gris"><ScanFace size={16} /> Sin foto en su ficha para comparar <span>· revise las tomas con cuidado</span></div>
        ) : alto ? (
          <div className="at-rr-par verde"><Check size={16} strokeWidth={3} /> Se parece {Math.round(pa.parecido * 100)} % a la foto de su ficha</div>
        ) : (
          <div className="at-rr-par rojo"><AlertTriangle size={16} /> Se parece {Math.round((pa.parecido || 0) * 100)} % a la foto de su ficha <span>· el mínimo es {Math.round(umbral * 100)} %, revíselo con cuidado</span></div>
        )}

        <div className="at-rr-fotos">
          <div className="at-rr-ficha">
            <span className="at-rotulo-mini">Foto de su ficha</span>
            <span className="at-rr-foto">{ficha ? <img src={ficha} alt={`Foto de la ficha de ${persona.name}`} /> : <Avatar persona={persona} size={64} />}</span>
          </div>
          <div className="at-rr-tomas">
            <span className="at-rotulo-mini">Lo que registró {pa.fecha ? cuando(pa.fecha).toLowerCase() : ''}</span>
            <div className="at-rr-tres">
              {TOMAS.map(([t, k], i) => (
                <figure key={k}>
                  <span className={`at-rr-foto${reales ? '' : ` toma-${k}`}`}>{reales || tomada ? <img src={reales?.[i] || tomada} alt={`Toma de ${t.toLowerCase()}`} /> : <Avatar persona={persona} size={48} />}</span>
                  <figcaption>{t}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        <div className="at-rr-datos">
          <div><Clock size={14} /><span><small>Registró</small>{pa.fecha ? `${cuando(pa.fecha)}, ${pa.hora || ''}` : '—'}</span></div>
          <div className={pa.telefono === 'nuevo' ? 'ojo' : ''}><Smartphone size={14} /><span><small>Desde</small>{pa.telefono === 'nuevo' ? 'Un teléfono nuevo' : 'Su teléfono de siempre'}</span></div>
          <div className={pa.dentro === false ? 'ojo' : ''}><MapPin size={14} /><span><small>Dónde</small>{pa.dentro === false ? 'Fuera de su lugar' : pa.dentro === null ? 'Sin comprobar' : lugar || 'En su lugar'}</span></div>
        </div>
        <p className="at-rr-priv">Las tres fotos se guardan solo hasta que usted decida. Después queda solo la huella en números.</p>
      </Modal>

      {paso === 'aprobar' && (
        <ConfirmarRostro titulo={`¿Aprobar el rostro de ${nombre}?`} accion="Sí, aprobar" onCerrar={() => setPaso(null)} onConfirmar={() => decidir({ aprobar: true })}
          tel={{ marcar: true, linea: { tono: 'ok', titulo: 'RR.HH. aprobó su rostro', texto: 'Ya marca con él' } }}
          texto="Sus marcas «Por confirmar» quedan normales. Las tres fotos se borran y queda solo la huella." />
      )}

      {paso === 'rechazar' && (
        <ConfirmarRostro titulo={`¿Rechazar el rostro de ${nombre}?`} accion="Sí, rechazar" tono="rojo" listo={motivo !== 'otro' || !!texto.trim()}
          onCerrar={() => setPaso(null)} onConfirmar={() => decidir({ aprobar: false, motivo, texto: texto.trim() })}
          tel={{ marcar: true, linea: { tono: 'roja', titulo: 'Registre su rostro de nuevo', texto: `RR.HH.: ${motivo === 'otro' ? texto.trim() || '…' : MOTIVOS_RECHAZO_ROSTRO[motivo].app}` } }}
          texto="Las tres fotos se borran. Lo registrará de nuevo la próxima vez que marque.">
          <div className="at-elegir-dos una at-ct-motivos" role="radiogroup" aria-label="Motivo">
            {Object.entries(MOTIVOS_RECHAZO_ROSTRO).map(([k, m]) => (
              <button key={k} type="button" role="radio" aria-checked={motivo === k} className={motivo === k ? 'on' : ''} onClick={() => setMotivo(k)}>
                <i aria-hidden="true" /><span><b>{m.label}</b>{m.sub}</span>
              </button>
            ))}
          </div>
          {motivo === 'otro' && (
            <input className="pl-input at-ct-otro" aria-label="Motivo" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Ej.: Tenía lentes oscuros" autoFocus maxLength={80} />
          )}
        </ConfirmarRostro>
      )}
    </>
  )
}

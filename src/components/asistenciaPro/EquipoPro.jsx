import { X, ScanFace } from 'lucide-react'
import './terminal.css'

/* ── EL EQUIPO ── el armazón del biométrico: todo lo del rostro pasa aquí dentro (marcar, registrarlo y los
   avisos), nunca en otra pantalla. `estado` da la luz: reposo · lee (azul) · ok (verde) · no (rojo).
   `vista`: lo de la cámara; `children`: el texto y los botones. */
export default function EquipoPro({ estado = 'reposo', etiqueta, vista, onCerrar, sinCerrar, children, pie }) {
  return (
    <div className="tm-caja">
      <div className={`tm ${estado}`} role="dialog" aria-modal="true" aria-label={etiqueta}>
        <div className="tm-lente" aria-hidden="true"><span className="tm-ojo" /></div>
        <button type="button" className="tm-x" onClick={onCerrar} aria-label="Cancelar" disabled={sinCerrar}><X size="1.2em" /></button>
        <div className="tm-lcd">
          {vista}
          <div className="tm-res">{children}</div>
        </div>
        <div className="tm-pie" aria-hidden="true"><i />souly</div>
      </div>
      {pie}
    </div>
  )
}

/* La cámara apagada: el ícono y, si se pasa, la hora u otra línea. */
export const Apagada = ({ chica, children }) => <div className={`tm-reposo${chica ? ' chica' : ''}`}><ScanFace size="5.2em" strokeWidth={1.1} aria-hidden="true" />{children}</div>
export const Marco = () => <span className="tm-marco" aria-hidden="true"><i /><i /><i /><i /></span>

/* Un aviso en el equipo, con un solo botón. */
export function AvisoEquipo({ titulo, sub, onCerrar }) {
  return (
    <EquipoPro etiqueta={titulo} onCerrar={onCerrar} vista={<Apagada />}>
      <div className="tm-msg" role="status"><b>{titulo}</b><span>{sub}</span></div>
      <button type="button" className="tm-btn" onClick={onCerrar} autoFocus>Entendido</button>
    </EquipoPro>
  )
}

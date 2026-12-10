import { useEffect, useRef } from 'react'
import { ScanFace, Check, AlertTriangle } from 'lucide-react'
import { ahora as relojAhora, hhmm } from '../../data/asistenciaData'

/* ── CONFIRMAR UNA DECISIÓN SOBRE EL ROSTRO (10 dic 2026 · propuesta C de «Confirmaciones del rostro») ──
   La ventana centrada de confirmar del producto (.at-elim, la de «¿Borrar el rostro?»), pero arriba, en vez
   del ícono, un teléfono chico con el Inicio del colaborador tal como queda después de confirmar: la misma
   idea del teléfono en vivo de Configuración › Rostro. No pide escribir nada: se puede deshacer.
   `tel` = { marcar, linea: { tono: 'azul' | 'amb' | 'ok' | 'roja', titulo, texto } | null }.
   `tono` del botón: 'verde' para cambiar o aprobar, 'rojo' para rechazar. */

const ICONO_LINEA = { ok: Check, roja: AlertTriangle }

export function TelRostro({ marcar = true, linea }) {
  const h = relojAhora()
  const Ic = ICONO_LINEA[linea?.tono] || ScanFace
  return (
    <div className="at-ar-tel at-ct-tel" aria-hidden="true"><div className="at-ar-pan">
      <div className="banda">
        <span><small>Hoy</small><b>{hhmm(h.getHours() * 60 + h.getMinutes())}</b><small className="w">{marcar ? 'Sin marcar' : 'Todavía no puede marcar'}</small></span>
        {marcar && <span className="bm"><ScanFace size={9} /> Marcar entrada</span>}
      </div>
      {linea && (
        <div className={`lin ${linea.tono}`}>
          <i><Ic size={11} strokeWidth={linea.tono === 'ok' ? 3 : 2} /></i>
          <span><b>{linea.titulo}</b>{linea.texto}</span>
        </div>
      )}
      <div className="rel" />
    </div></div>
  )
}

export default function ConfirmarRostro({ tel, titulo, texto, children, accion, tono = 'verde', listo = true, onConfirmar, onCerrar }) {
  const ref = useRef(null)
  useEffect(() => {
    const tecla = e => {
      if (e.key !== 'Escape') return
      const todas = document.querySelectorAll('.pl-overlay')
      if (todas[todas.length - 1] === ref.current) onCerrar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onCerrar])
  return (
    <div className="pl-overlay" ref={ref} onClick={onCerrar}>
      <div className="at-elim at-ct" role="alertdialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <TelRostro {...tel} />
        <span className="at-rotulo-mini">Así lo verá el colaborador</span>
        <b className="at-elim-tit">{titulo}</b>
        {texto && <p className="at-elim-txt">{texto}</p>}
        {children}
        <div className="at-elim-pie">
          <button type="button" className={`at-elim-si${tono === 'verde' ? ' verde' : ''}`} disabled={!listo} autoFocus onClick={() => { if (listo) onConfirmar() }}>{accion}</button>
          <button type="button" className="at-elim-no" onClick={onCerrar}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}

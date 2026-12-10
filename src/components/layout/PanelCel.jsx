import { useEffect } from 'react'
import { createPortal } from 'react-dom'

/* UNA VENTANA DEL TELÉFONO (la papeleta, «¿Cancelar su vacación?»…), ABIERTA DONDE SE PUEDA.
   En la demo del celular se dibuja dentro del marco, que es su pantalla. En la web no hay marco: se abre
   en el centro de la página, sobre un velo, en una caja del tamaño del teléfono y con el mismo `zoom`,
   para que las piezas —que se posicionan con `absolute; inset: 0`— se vean igual que en el celular.
   `suelta`: una confirmación, que trae su propio velo y su tarjeta al centro: ocupa toda la página. */
export function CapaCel({ children, onCerrar, suelta = false }) {
  const marco = typeof document !== 'undefined' ? document.getElementById('marco-telefono') : null
  if (marco) return createPortal(children, marco)
  if (suelta) {
    return createPortal(
      <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, zIndex: 300, zoom: 1.6 }}>{children}</div>,
      document.body,
    )
  }
  return createPortal(
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'grid', placeItems: 'center' }}>
      <button type="button" aria-label="Cerrar" onClick={onCerrar} style={{ position: 'absolute', inset: 0, border: 'none', padding: 0, background: 'rgba(12,45,64,.42)', cursor: 'default' }} />
      <div style={{ position: 'relative', zoom: 1.6, width: 280, height: 'min(560px, calc(100vh / 1.6 - 24px))', borderRadius: 22, overflow: 'hidden', background: 'var(--in-fondo)', boxShadow: '0 30px 60px -20px rgba(12,45,64,.5)' }}>
        {children}
      </div>
    </div>,
    document.body,
  )
}

/* UN PEDIDO DEL TELÉFONO, ABIERTO EN LA WEB (Mi espacio, opción A de «Mi espacio web · Propuestas»).
   La web no tiene formularios propios para la vacación, el permiso o los beneficios: usa los mismos del
   teléfono, en un panel a la derecha del ancho del teléfono (280 × 1,6) y con el mismo `zoom`, así una
   persona pide igual desde las dos puertas. Se cierra con el «‹ volver» del formulario, con Escape o
   tocando afuera. */
export default function PanelCel({ abierto, onCerrar, etiqueta, children }) {
  useEffect(() => {
    if (!abierto) return
    const tecla = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierto, onCerrar])
  if (!abierto) return null
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={etiqueta} style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
      <button type="button" aria-label="Cerrar" onClick={onCerrar} style={{ position: 'absolute', inset: 0, border: 'none', padding: 0, background: 'rgba(12,45,64,.42)', cursor: 'default' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 448, maxWidth: '100%', background: 'var(--in-fondo)', overflowY: 'auto', boxShadow: '-20px 0 40px -20px rgba(12,45,64,.45)' }}>
        <div style={{ zoom: 1.6, padding: '12px 10px 14px', minHeight: 'calc(100vh / 1.6)', display: 'flex', flexDirection: 'column' }}>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}

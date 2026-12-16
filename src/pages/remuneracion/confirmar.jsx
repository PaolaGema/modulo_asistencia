import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { ahora } from '../../data/remuneracion/periodos'
import { useAviso } from './parametrosComunes'

/* PROTEGER DEL ERROR DE DEDO (11/11/2026, Israel: «desactivar cosas importantes como eso debe haber
   confirmación e histórico»). Dos piezas que usan los bonos y los descuentos:

   · VentanaConfirmar: dice el efecto antes de hacerlo. El botón que queda marcado es el de NO hacer
     nada, así un Enter o un Escape apurados no cambian nada. Se abre fuera de la pantalla que la
     llama (portal), para no heredar sus estilos.
   · useDeshacerAlVolver: al volver al catálogo después de guardar, desactivar o activar, el aviso
     dice qué se hizo y trae «Deshacer», que deja todo como estaba y anota en el historial el cambio
     y que se deshizo. Llega en el estado de la navegación y se limpia, para que no salga al recargar. */
export function VentanaConfirmar({ titulo, no, si, onNo, onSi, peligro = true, children }) {
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onNo() }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onNo])
  return createPortal(
    <div className="pl-overlay" onClick={onNo}>
      <div className="pl-modal dc-conf" role="alertdialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo}</h2><button className="pl-modal-close" onClick={onNo} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body">{children}</div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" autoFocus onClick={onNo}>{no}</button>
          <button className={peligro ? 'pl-btn-delete' : 'pl-btn-save'} onClick={onSi}>{si}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const minuscula = t => `${t.charAt(0).toLowerCase()}${t.slice(1)}`

// eslint-disable-next-line react-refresh/only-export-components
export function useDeshacerAlVolver(clave, setLista) {
  const location = useLocation()
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const ya = useRef(null)
  useEffect(() => {
    const x = location.state?.[clave]
    if (!x || ya.current === x) return
    ya.current = x
    navigate(location.pathname, { replace: true, state: null })
    mostrarAviso(`«${x.nombre}»: ${minuscula(x.que)}`, () => setLista(prev => prev.map(it => (it.id === x.id
      // Vuelve como estaba, y el historial guarda las dos cosas: el cambio y que se deshizo.
      ? { ...x.antes, historial: [{ cuando: ahora(), quien: currentUser.name, que: `Deshizo el cambio: ${minuscula(x.que)}` }, ...(it.historial || [])] } : it))))
  }, [location, navigate, mostrarAviso, setLista, currentUser, clave])
  return aviso
}

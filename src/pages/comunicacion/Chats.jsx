import { useLocalStorage } from '../../hooks/useLocalStorage'
import ChatsWhatsapp from './ChatsWhatsapp'
import ChatsSlack from './ChatsSlack'

/* MIS CHATS — DOS ESTILOS PARA DECIDIR CON EL EQUIPO (10 dic 2026).
   Slack (canales con #, mensajes directos, hilos y reacciones) es el que se abre; el de
   WhatsApp queda a un clic para comparar. La elección se recuerda en el navegador. Cuando el
   equipo decida, se borra este selector y el archivo que pierda.

   Alto fijo y scroll adentro, no scroll de página: se restan los 56 px de la barra de arriba y
   los 40 px del relleno vertical del `main` del Layout (antes se restaban solo 40 y la caja de
   escribir quedaba cortada abajo). */

const ESTILOS = [
  { key: 'slack', label: 'Slack' },
  { key: 'whatsapp', label: 'WhatsApp' },
]

export default function Chats() {
  const [estilo, setEstilo] = useLocalStorage('chats_estilo', 'slack')
  const actual = estilo === 'whatsapp' ? 'whatsapp' : 'slack'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: 'calc(100vh - 96px)', minHeight: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, flexShrink: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Estilo del chat</span>
        <div className="pl-tipo-tabs" role="tablist" aria-label="Estilo del chat" style={{ width: 220 }}>
          {ESTILOS.map(({ key, label }) => (
            <button
              key={key}
              role="tab"
              aria-selected={actual === key}
              className={`pl-tipo-tab${actual === key ? ' on' : ''}`}
              onClick={() => setEstilo(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        {actual === 'slack' ? <ChatsSlack /> : <ChatsWhatsapp />}
      </div>
    </div>
  )
}

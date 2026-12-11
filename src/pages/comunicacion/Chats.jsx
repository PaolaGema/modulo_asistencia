import ChatsSlack from './ChatsSlack'

/* MIS CHATS — ESTILO SLACK (canales con #, mensajes directos, hilos y reacciones).
   El 11 dic 2026 se quitó el selector Slack | WhatsApp: queda solo Slack.

   Alto fijo y scroll adentro, no scroll de página: se restan los 56 px de la barra de arriba y
   los 40 px del relleno vertical del `main` del Layout (antes se restaban solo 40 y la caja de
   escribir quedaba cortada abajo). */

export default function Chats() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 96px)', minHeight: 0 }}>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ChatsSlack />
      </div>
    </div>
  )
}

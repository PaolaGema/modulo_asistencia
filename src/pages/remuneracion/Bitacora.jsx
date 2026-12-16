import { fechaHora } from '../../data/remuneracion/periodos'

/* LA BITÁCORA DE UNA PLANILLA, como tabla: cuándo, quién, qué y su detalle.

   Es el «histórico de eventos» que Fabiola rescató del Salar (05/10/2026): «por tema de
   auditorías uno quiere saber quién modificó, quién ajustó, a qué hora lo hizo». Lo más nuevo
   arriba. El detalle es una línea por cosa —por ejemplo, por persona al recalcular—. */
export default function Bitacora({ items = [] }) {
  if (!items.length) return <div className="pll-tenue" style={{ fontSize: 13 }}>Todavía no hay eventos.</div>
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="rm-bita">
        <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Evento</th></tr></thead>
        <tbody>
          {items.map((b, i) => (
            <tr key={i}>
              <td className="cuando">{fechaHora(b.cuando)}</td>
              <td className="quien">{b.quien}</td>
              <td>
                {b.que}
                {(b.detalle || []).map((d, j) => <span key={j} className="det">{d}</span>)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── LISTA Y DETALLE, LADO A LADO (opción B de «Colaborador web · Propuestas», elegida el 13 nov 2026) ──
   En la web, las pantallas del celular se reparten en dos columnas: a la izquierda lo que se elige (la
   lista, las carpetas, el reloj), a la derecha lo elegido (el detalle, lo que tiene la carpeta, el mes).
   Las piezas son las mismas del teléfono, con el mismo `zoom`; solo cambia dónde van.
   Con la ventana angosta no caben dos columnas: vuelve a ser la columna del celular, tal cual (`useAncho`). */

/* Las dos columnas. `izq` es angosta (lo del teléfono, un poco más ancho); `der` toma el resto. */
export function DosCol({ izq, der, anchoIzq = 290 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `${anchoIzq}px minmax(0, 1fr)`, gap: 14, alignItems: 'start' }}>
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>{izq}</div>
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>{der}</div>
    </div>
  )
}

/* El título de una columna derecha («Así queda su papeleta», «Mi mes»): el rótulo de sección del Inicio. */
export function RotuloDer({ children, accion }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, margin: '2px 2px 0', minHeight: 26 }}>
      <span style={{ fontSize: 8.3, fontWeight: 600, letterSpacing: '.02em', textTransform: 'uppercase', color: 'var(--in-texto)' }}>{children}</span>
      {accion}
    </div>
  )
}

/* Lo que se ve a la derecha mientras no hay nada elegido. */
export function VacioDer({ Icono, titulo, texto }) {
  return (
    <div style={{ background: 'var(--in-carta)', borderRadius: 15, boxShadow: 'var(--in-sombra)', padding: '26px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, textAlign: 'center', color: 'var(--in-texto)' }}>
      {Icono && <span style={{ width: 34, height: 34, borderRadius: '50%', boxShadow: 'inset 0 0 0 1.4px #00E091', display: 'grid', placeItems: 'center', marginBottom: 3 }}><Icono size={14} strokeWidth={1.8} /></span>}
      <b style={{ fontSize: 9.6, fontWeight: 600 }}>{titulo}</b>
      {texto && <span style={{ fontSize: 7.4, color: 'var(--in-mute)', lineHeight: 1.5, maxWidth: 230 }}>{texto}</span>}
    </div>
  )
}

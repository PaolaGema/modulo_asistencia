import { useEffect } from 'react'
import { Check, ChevronRight, Clock, Pencil, X } from 'lucide-react'
import { nombreMes } from '../../data/remuneracion/periodos'
import AyudaCampo from '../../components/personas/AyudaCampo'
import { fecha, hoyISO, pctTasa } from './parametrosComunes'

/* LAS PIEZAS COMUNES DE LAS PESTAÑAS DE PARÁMETROS (17/10/2026). Nacieron en Generales y se
   sacaron acá para que cada pestaña que se pase al formato nuevo se cambie igual: una fila con el
   valor que rige, el cambio en un panel lateral y, antes de guardar, la revisión.

   EL ERROR DE DEDO NO LLEGA A LA PLANILLA. Pedido de Israel: «ojo con la seguridad de editar datos
   muy fácil». Lo que estas piezas ponen siempre: solo un botón abre la edición; nada se guarda sin
   «Revisar el cambio»; un salto grande pide marcar que se revisó; ninguna fecha cae dentro de un
   mes con la planilla aprobada; cerrar con algo cargado pregunta; y «Deshacer» durante 8 s. */

/* UNA FILA: el nombre, para qué sirve y el valor que rige. Solo el botón abre la edición: un clic
   en la fila no hace nada. `ayuda` es la explicación larga, detrás del «?». `debajo` es para lo que se lee entero, como la escala del bono. */
export function FilaParametro({ nombre, desc, ayuda, valor, detalle, vacio, proximo, onCambiar, debajo, accion, icono: Icono = Pencil }) {
  const etiqueta = accion || (vacio ? 'Configurar' : 'Cambiar')
  return (
    <div className="pg-fila-caja">
      <div className="pg-fila">
        <div>
          <div className="pg-fila-nom">{nombre}{ayuda && <AyudaCampo ancho={300}>{ayuda}</AyudaCampo>}</div>
          <div className="pg-fila-desc">{desc}</div>
        </div>
        <div className={`pg-fila-val${vacio ? ' vacio' : ''}`}>
          <b>{valor}</b>
          {detalle && <small>{detalle}</small>}
          {proximo && <span className="pg-chip-prog"><Clock size={12} /> {proximo}</span>}
        </div>
        {onCambiar && (
          <button type="button" className="pg-fila-btn" onClick={onCambiar} aria-label={`${etiqueta}: ${nombre}`}>
            <Icono size={13} /> <span>{etiqueta}</span>
          </button>
        )}
      </div>
      {debajo && <div className="pg-fila-debajo">{debajo}</div>}
    </div>
  )
}

/* EL PANEL LATERAL. Dos pasos —cargar y revisar— y un pie que cambia con el paso. Cerrar con algo
   a medio cargar no cierra: pregunta. */
export function PanelParametro({ titulo, largo, paso, sinGuardar, sucio, onPedirCerrar, onCerrar, onSeguir, onRevisar, onVolver, onConfirmar, falta, faltaConfirmar, ancho, children }) {
  useEffect(() => {
    const tecla = e => { if (e.key === 'Escape') onPedirCerrar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })
  return (
    <>
      <div className="rm-velo" onClick={onPedirCerrar} />
      <aside className={`rm-panel pg-panel${ancho ? ' ancho' : ''}`} role="dialog" aria-modal="true" aria-labelledby="pg-panel-tit">
        <header>
          <div style={{ flex: 1 }}>
            <h2 id="pg-panel-tit">{titulo}</h2>
            {largo && <p className="pg-panel-desc">{largo}</p>}
          </div>
          <button type="button" className="pg-cerrar" onClick={onPedirCerrar} aria-label="Cerrar"><X size={18} /></button>
        </header>
        <div className="cuerpo">{children}</div>
        <footer className="pg-panel-pie">
          {sinGuardar && sucio ? (
            <div className="pg-sin-guardar">
              <span>Hay un cambio sin guardar.</span>
              <button type="button" className="pl-btn-cancel" onClick={onSeguir} autoFocus>Seguir editando</button>
              <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Descartar el cambio</button>
            </div>
          ) : paso === 'cargar' ? (
            <>
              <button type="button" className="pl-btn-cancel" onClick={onPedirCerrar}>Descartar</button>
              <button type="button" className="pl-btn-save" disabled={!!falta} onClick={onRevisar}>
                Revisar el cambio <ChevronRight size={14} />
              </button>
            </>
          ) : (
            <>
              {faltaConfirmar && <span className="pg-pie-nota">{faltaConfirmar}</span>}
              <button type="button" className="pl-btn-cancel" onClick={onVolver}>Volver a editar</button>
              <button type="button" className="pl-btn-save" disabled={!!faltaConfirmar} onClick={onConfirmar}>
                <Check size={14} /> Confirmar el cambio
              </button>
            </>
          )}
        </footer>
      </aside>
    </>
  )
}

/* LA REVISIÓN: lo de antes tachado, lo nuevo, desde cuándo y qué toca. Es el último lugar donde se
   ve el error antes de que llegue a la planilla. `cambios` es para lo que no cabe en un valor,
   como los tramos de una escala; `salto`, para la confirmación aparte. */
export function Revision({ antes, nuevo, desde, toca, abiertas, cambios, salto, vigencia, planillas, rotuloAntes = 'Hoy', rotuloNuevo = 'Pasa a', tachar = true }) {
  const hoy = hoyISO()
  return (
    <>
      <div className="pg-rev">
        <div className="pg-rev-fila">
          <div><small>{rotuloAntes}</small><span className={tachar ? 'antes' : 'antes sin-tachar'}>{antes}</span></div>
          <ChevronRight size={18} className="pg-rev-flecha" />
          <div><small>{rotuloNuevo}</small><span className="nuevo">{nuevo}</span></div>
        </div>
        <div className="pg-rev-desde">
          {vigencia || <>Rige desde {desde ? <>el <b>{fecha(desde)}</b>{desde > hoy && ' · queda programado'}</> : <><b>hoy, {fecha(hoy)}</b></>}</>}
        </div>
      </div>
      {cambios}
      {salto && (
        <div className="pg-cuidado">
          <b>{salto.titulo}</b> {salto.texto}
          <label>
            <input type="checkbox" checked={salto.revisado} onChange={e => salto.onChange(e.target.checked)} />
            {salto.marca}
          </label>
        </div>
      )}
      <div className="pg-toca">
        <b>Qué toca</b>
        <ul>{toca.map(t => <li key={t}>{t}</li>)}</ul>
      </div>
      <div className="pg-toca">
        <b>Qué planillas</b>
        <ul>
          {planillas ? planillas.map((t, i) => <li key={i}>{t}</li>) : (
            <>
              {abiertas.map(per => <li key={per}>La de <b>{nombreMes(per)}</b>, que está abierta: se recalcula y avisa el cambio.</li>)}
              <li>Las que se generen desde esa fecha.</li>
              <li>Las aprobadas no cambian.</li>
            </>
          )}
        </ul>
      </div>
    </>
  )
}

/* EL HISTORIAL: lo vigente en verde, lo programado en ámbar y lo anterior en gris. Cada fila trae
   `estado` y, según el parámetro, `desde` (lista con fechas) o `hasta` (lo que rige desde el día
   del cambio). */
export function Historial({ filas, texto }) {
  if (!filas.length) return null
  return (
    <div className="pg-hist">
      <span className="pg-hist-tit">Historial</span>
      <ol>
        {filas.map((h, i) => (
          <li key={i} className={h.estado}>
            <b>{texto(h.v)}</b> · {h.estado === 'prog' ? 'Programado' : h.estado === 'vig' ? 'Vigente' : 'Anterior'}
            <small>
              {h.hasta ? `Hasta el ${fecha(h.hasta)}` : h.desde ? `Desde el ${fecha(h.desde)}` : 'Desde la apertura de la empresa'}
              {h.por && ` · ${h.por}`}
            </small>
          </li>
        ))}
      </ol>
    </div>
  )
}


/* LOS COMPONENTES DE UN APORTE (Gestora laboral y patronal): la tabla de solo lectura y la que se
   edita en el panel. Lo que se guarda son los componentes; el total es su suma. */
export function TablaComponentes({ componentes, onEditar, llevaTope }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className={`as-table rm-tabla${onEditar ? ' pg-tabla-edit' : ''}`}>
        <thead>
          <tr><th>Componente</th><th>Tasa</th><th>Tope</th><th>Qué es</th></tr>
        </thead>
        <tbody>
          {componentes.map((c, i) => (
            <tr key={c.nombre}>
              <td>{c.nombre}</td>
              <td>
                {onEditar
                  ? <input type="number" min="0" max="100" step="0.01" value={c.pct} onChange={e => onEditar(i, 'pct', e.target.value)} aria-label={`Tasa de ${c.nombre}`} />
                  : <span style={{ fontVariantNumeric: 'tabular-nums' }}>{pctTasa(c.pct)} %</span>}
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                {onEditar ? (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={llevaTope(c)} onChange={e => onEditar(i, 'conTope', e.target.checked)} />
                    {llevaTope(c) ? 'Con tope' : <span style={{ color: 'var(--text-muted)' }}>Sin tope</span>}
                  </label>
                ) : llevaTope(c) ? 'Con tope' : <span style={{ color: 'var(--text-muted)' }}>Sin tope</span>}
              </td>
              <td style={{ color: 'var(--text-muted)' }}>{c.que}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* La lista de lo que cambia, para la revisión: «Renta de vejez: 10 % → 10,5 %». */
export function ListaCambios({ titulo, items }) {
  return (
    <div className="pg-toca">
      <b>{titulo}</b>
      <ul>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </div>
  )
}

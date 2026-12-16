import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FileDown, FileSpreadsheet, FileText } from 'lucide-react'

/* TRES FORMATOS: Excel, PDF y separado por comas. Se eligen según para qué se baja: Excel para
   revisar o seguir calculando, PDF para archivar o firmar, separado por comas para subir a otro
   sistema.

   UN BOTÓN «DESCARGAR ▾» CON LOS TRES ADENTRO (20/10/2026, pedido de Israel): eran tres botones a
   la vista, y en Salidas, con siete filas, quedaba una pared de botones. El menú dice para qué
   sirve cada formato. `enLinea` deja los tres a la vista, para un lugar donde ya están dentro de
   otro menú (la descarga de la vista en la hoja). */
const FORMATOS = [
  { f: 'xlsx', Icono: FileSpreadsheet, t: 'Excel', d: 'Para revisar o seguir calculando' },
  { f: 'pdf', Icono: FileText, t: 'PDF', d: 'Para archivar o firmar' },
  { f: 'csv', Icono: FileDown, t: 'Separado por comas', d: 'Para subir a otro sistema' },
]

export default function BotonesDescarga({ onDescargar, activa = true, motivo, etiquetaCsv = 'Separado por comas', enLinea = false }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    const esc = e => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc) }
  }, [abierto])
  const formatos = FORMATOS.map(x => (x.f === 'csv' ? { ...x, t: etiquetaCsv, d: etiquetaCsv === 'Separado por comas' ? x.d : 'El archivo que se sube a la entidad' } : x))

  if (enLinea) {
    return (
      <div className="bd-lista">
        {formatos.map(({ f, Icono, t, d }) => (
          <button key={f} type="button" className="bd-op" disabled={!activa} title={activa ? undefined : motivo} onClick={() => onDescargar(f)}>
            <Icono size={15} /><span><b>{t}</b><small>{d}</small></span>
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className="bd-menu" ref={ref}>
      <button type="button" className="pl-btn-save" disabled={!activa} title={activa ? undefined : motivo} aria-haspopup="menu" aria-expanded={abierto}
        onClick={() => setAbierto(a => !a)} style={activa ? undefined : { opacity: .5, cursor: 'not-allowed' }}>
        <Download size={14} /> Descargar <ChevronDown size={13} />
      </button>
      {abierto && (
        <div className="bd-pop" role="menu">
          {formatos.map(({ f, Icono, t, d }) => (
            <button key={f} type="button" role="menuitem" className="bd-op" onClick={() => { setAbierto(false); onDescargar(f) }}>
              <Icono size={15} /><span><b>{t}</b><small>{d}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

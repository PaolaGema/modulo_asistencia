import { useState } from 'react'
import { X } from 'lucide-react'
import { COLUMNAS_A_ELEGIR, armarPlanillaInterna } from '../../data/remuneracion/columnasInternas'
import { descargarCSV, descargarXLSX, imprimirPDF } from '../../data/remuneracion/descargas'
import { useColumnasInternas } from './useRemuneracion'
import BotonesDescarga from './BotonesDescarga'

/* DESCARGAR LA PLANILLA INTERNA (D5 de la prima, 10/11/2026; también el aguinaldo).

   Las columnas de siempre van siempre. Las demás se marcan aquí y Souly las recuerda para la
   empresa: la próxima vez ya vienen marcadas. La hoja de revisión en pantalla no cambia, para
   que siga simple. */
export default function DescargaInterna({ tipo, titulo, fijas, filas, nombre, subtitulo, hoja, alcance, filtrado, omitir = [], sinOvt = false, onCerrar, onDescargado }) {
  // Lo que la planilla ya trae entre las fijas no se ofrece de nuevo (el aguinaldo ya lleva el tipo).
  const opciones = COLUMNAS_A_ELEGIR.filter(c => !omitir.includes(c.k))
  const [guardadas, setGuardadas] = useColumnasInternas()
  const [elegidas, setElegidas] = useState(() => (guardadas?.[tipo] || []).filter(k => !omitir.includes(k)))
  const alternar = k => setElegidas(v => (v.includes(k) ? v.filter(x => x !== k) : [...v, k]))
  function descargar(formato) {
    setGuardadas(prev => ({ ...(prev || {}), [tipo]: elegidas }))
    const { titulos, datos, numericas } = armarPlanillaInterna(filas, fijas, elegidas)
    if (formato === 'pdf') imprimirPDF({ titulo, subtitulo, titulos, filas: datos, numericas })
    else if (formato === 'csv') descargarCSV(`${nombre}.csv`, titulos, datos)
    else descargarXLSX(`${nombre}.xlsx`, titulos, datos, { hoja, numericas })
    onDescargado?.(formato, elegidas)
    onCerrar()
  }
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal" style={{ width: 'min(560px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Descargar la {titulo.toLowerCase()}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body">
          {/* Sale lo que muestran los filtros: se dice aquí, para que nadie baje una parte creyendo que es todo. */}
          {alcance && <p className={`di-alcance${filtrado ? ' filtrado' : ''}`}>{alcance}</p>}
          <p className="di-siempre"><b>Siempre:</b> {fijas.filter(c => c.l !== 'Nro').map(c => c.l).join(' · ')}</p>
          <p className="di-sub">Sume las que necesite:</p>
          <div className="di-lista">
            {opciones.map(c => (
              <label key={c.k} className={`di-op${elegidas.includes(c.k) ? ' on' : ''}`}>
                <input type="checkbox" checked={elegidas.includes(c.k)} onChange={() => alternar(c.k)} />{c.l}
              </label>
            ))}
          </div>
          <p className="ag-nota" style={{ margin: '10px 0 12px' }}>Souly recuerda esta elección para la empresa: la próxima vez ya vienen marcadas.{sinOvt ? '' : ' El archivo de la OVT no cambia: es el formato oficial.'}</p>
          <BotonesDescarga enLinea activa={filas.length > 0} motivo="No hay personas con estos filtros" onDescargar={descargar} />
        </div>
      </div>
    </div>
  )
}

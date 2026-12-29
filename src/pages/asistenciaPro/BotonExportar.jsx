import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2, Printer } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { fmtFecha, hoyPro, descargarCsv } from '../../data/asistenciaPro/util'
import { armarPdf } from '../../data/asistenciaPro/reportePdf'
import { leerLogo, descargarUrl, imprimirUrl } from './pdfs'
import { Modal } from './comunes'

/* El visor (pdf.js) pesa: se baja recién al pedir una vista previa. */
const PaginasPdf = lazy(() => import('../../components/documentacion/PaginasPdf'))

/* EXPORTAR UN REPORTE: un solo botón. Excel baja directo (lo que lleva ya se ve en pantalla); el PDF se muestra antes, hoja por
   hoja, y desde ahí se imprime o se descarga. Los dos llevan la misma tabla y los mismos filtros; la fila de total, si hay, va
   solo en el PDF. `reporte()` da { archivo, titulo, detalle, nota, cols, filas, total } y se arma recién al elegir. */
export default function BotonExportar({ reporte, disabled }) {
  const { empresa } = useOnboardingData()
  const [abierto, setAbierto] = useState(false)
  const [armando, setArmando] = useState(false)
  const [error, setError] = useState(false)
  const [previa, setPrevia] = useState(null)
  const caja = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const fuera = e => { if (!caja.current?.contains(e.target)) setAbierto(false) }
    const tecla = e => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', fuera); document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])
  const excel = () => {
    setAbierto(false)
    const r = reporte()
    descargarCsv(`${r.archivo}.csv`, [[[r.titulo, r.detalle].filter(Boolean).join(' · ')], r.cols, ...r.filas])
  }
  const pdf = async () => {
    setAbierto(false); setArmando(true); setError(false)
    try {
      await new Promise(ok => setTimeout(ok, 30)) // que alcance a verse «Armando…»
      const r = reporte()
      const doc = await armarPdf({ ...r, empresa: empresa?.razonSocial || empresa?.nombre || '', nit: empresa?.nit, emitido: fmtFecha(hoyPro()), logo: await leerLogo() })
      setPrevia({ url: URL.createObjectURL(doc.output('blob')), archivo: `${r.archivo}.pdf`, titulo: r.titulo, detalle: r.detalle, hojas: doc.getNumberOfPages() })
    } catch { setError(true) } finally { setArmando(false) }
  }
  return (
    <div className="ap-exportar" ref={caja}>
      <button type="button" className="pl-btn-new" disabled={disabled || armando} aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        {armando ? <><Loader2 size={14} className="ap-gira" /> Armando el PDF…</> : <><Download size={14} /> Exportar <ChevronDown size={14} /></>}
      </button>
      {abierto && (
        <div className="ap-exportar-menu" role="menu">
          <button type="button" role="menuitem" onClick={excel}><FileSpreadsheet size={16} aria-hidden="true" /><span>Excel<small>Para trabajar los datos</small></span></button>
          <button type="button" role="menuitem" onClick={pdf}><FileText size={16} aria-hidden="true" /><span>PDF<small>Lo ves antes de imprimir o bajar</small></span></button>
        </div>
      )}
      {error && <p role="alert">No se pudo armar el PDF. Prueba de nuevo.</p>}
      {previa && <VistaPrevia {...previa} onCerrar={() => { URL.revokeObjectURL(previa.url); setPrevia(null) }} />}
    </div>
  )
}

function VistaPrevia({ url, archivo, titulo, detalle, hojas, onCerrar }) {
  const marco = useRef(null)
  useEffect(() => () => marco.current?.remove(), [])
  return (
    <Modal titulo={`Vista previa: ${titulo}`} Icono={FileText} onCerrar={onCerrar} ancho={1020}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button><button type="button" className="pl-btn-cancel" onClick={() => imprimirUrl(url, marco)}><Printer size={14} /> Imprimir</button><button type="button" className="pl-btn-save" onClick={() => descargarUrl(url, archivo)}><Download size={14} /> Descargar PDF</button></>}>
      <p className="ap-previa-dato"><strong>{hojas} {hojas === 1 ? 'hoja' : 'hojas'}</strong> A4 horizontal · {detalle}</p>
      {hojas > 40 && <div className="ap-aviso info" style={{ marginBottom: 12 }}><p>Son muchas hojas para imprimir. Con una regional o un colaborador elegido sale más corto.</p></div>}
      <div className="ap-previa"><Suspense fallback={<p className="dc-pdf-nota">Abriendo el PDF…</p>}><PaginasPdf url={url} /></Suspense></div>
    </Modal>
  )
}

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Download, Minus, Plus, Printer } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { CSS_BOLETA, boletaHTML, datosBoleta } from '../../data/remuneracion/boletas'
import { aLocal, ordenados } from '../../data/remuneracion/periodos'
import { useBoletas, usePeriodos } from './useRemuneracion'

/* LAS PIEZAS QUE COMPARTEN LAS PANTALLAS DE LA BOLETA (20/10/2026): Boletas del mes, una boleta,
   Por persona, Configuración y Mis boletas. Salen del HTML «Boleta · Ejemplo de diseño», v3. */

/* Los meses con planilla aprobada, del más reciente al más viejo: solo esos tienen boletas. */
export function useMesesConBoletas() {
  const [periodos] = usePeriodos()
  return useMemo(() => ordenados(periodos).filter(per => periodos[per].estado === 'aprobada' && periodos[per].congelada), [periodos])
}

/* Las boletas de un mes: las filas congeladas de la planilla aprobada que tienen cálculo (quien
   no tiene haber básico en la ficha no tiene boleta), y cómo armar los datos de cada una. La
   empresa es la que congeló la planilla; las aprobadas antes del 20/10 no la tienen y usan la
   de hoy. */
export function useBoletasDelMes(periodo, cfg) {
  const [periodos] = usePeriodos()
  const { empresa } = useOnboardingData()
  const [boletas] = useBoletas()
  const corr = boletas[periodo]?.meta?.corregida
  return useMemo(() => {
    const info = periodos[periodo]
    if (!info || info.estado !== 'aprobada' || !info.congelada) return null
    const { p, filas } = info.congelada
    const emp = info.congelada.empresa || empresa || {}
    const conBoleta = (filas || []).filter(r => !r.sinCalculo)
    return { info, p, filas: conBoleta, sinBoleta: (filas || []).filter(r => r.sinCalculo), empresa: emp,
      // «Corregida el …» en la boleta de quien tuvo algún monto distinto al reabrir (06/11/2026, R1).
      datos: r => ({ ...datosBoleta(r, { periodo, p, empresa: emp, cfg }), corregida: corr?.ids?.includes(String(r.persona.id)) ? corr.cuando : null }) }
  }, [periodos, periodo, empresa, cfg, corr])
}

/* LA BOLETA EN PANTALLA: el mismo HTML que sale en el PDF, para que lo que se ve sea lo que se
   imprime. `resaltar` hace titilar en verde la parte que acaba de cambiar (Configuración). */
let estiloPuesto = false
export function BoletaDoc({ datos, cfg, modo = '', origen = false, aprobada = '', resaltar = null, zoom = 1 }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (estiloPuesto || typeof document === 'undefined') return
    const st = document.createElement('style')
    st.dataset.boleta = '1'
    st.textContent = CSS_BOLETA
    document.head.appendChild(st)
    estiloPuesto = true
  }, [])
  const html = useMemo(() => (datos ? boletaHTML(datos, cfg, { modo, origen, aprobada }) : ''), [datos, cfg, modo, origen, aprobada])
  useEffect(() => {
    if (!resaltar || !ref.current) return
    const els = resaltar.k ? ref.current.querySelectorAll(`[data-k="${resaltar.k}"]`) : [ref.current.firstElementChild]
    els.forEach(e => { if (!e) return; e.classList.remove('bp-flash'); void e.offsetWidth; e.classList.add('bp-flash') })
  }, [resaltar, html])
  return <div ref={ref} className="bl-doc" style={zoom !== 1 ? { zoom } : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}

/* La barra flotante del documento (ref. Mercury): zoom, imprimir, descargar. */
export function Herramientas({ zoom, setZoom, onImprimir, onDescargar, children }) {
  return (
    <div className="bl-herr" role="toolbar" aria-label="Herramientas de la boleta">
      {children}
      {children && <span className="bl-herr-sep" />}
      <button type="button" onClick={() => setZoom(z => Math.max(0.6, Math.round((z - 0.1) * 10) / 10))} aria-label="Alejar"><Minus size={14} /></button>
      <span className="bl-herr-z">{Math.round(zoom * 100)} %</span>
      <button type="button" onClick={() => setZoom(z => Math.min(1.4, Math.round((z + 0.1) * 10) / 10))} aria-label="Acercar"><Plus size={14} /></button>
      {(onImprimir || onDescargar) && <span className="bl-herr-sep" />}
      {onImprimir && <button type="button" onClick={onImprimir} aria-label="Imprimir" title="Imprimir"><Printer size={15} /></button>}
      {onDescargar && <button type="button" onClick={onDescargar} aria-label="Descargar PDF" title="Descargar PDF"><Download size={15} /></button>}
    </div>
  )
}

export function ChipBoleta({ est }) {
  return (<>
    {est.publicada ? <span className="rm-chip aprobada">Publicada</span> : <span className="rm-chip gris" title={est.retirada ? `Se retiró el ${fechaCortaDia(est.retirada)} al reabrir la planilla` : undefined}>{est.retirada ? 'Retirada' : 'Sin publicar'}</span>}
    {est.corregida && <span className="rm-chip revision" title="Al reabrir la planilla le cambió algún monto">Corregida</span>}
  </>)
}

export const fechaHoraCorta = iso => (iso ? (l => `${l.slice(8, 10)}/${l.slice(5, 7)} ${l.slice(11, 16)}`)(aLocal(iso)) : '')
export const fechaCortaDia = iso => (iso ? (l => `${l.slice(8, 10)}/${l.slice(5, 7)}`)(aLocal(iso)) : '')

/* Un aviso abajo que se va solo: «Aviso copiado», «4 boletas publicadas». */
export function useAviso() {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    if (!txt) return
    const t = setTimeout(() => setTxt(''), 3400)
    return () => clearTimeout(t)
  }, [txt])
  const nodo = txt ? <div className="dc-toast" role="status"><span>{txt}</span></div> : null
  return [nodo, setTxt]
}

export async function copiarTexto(texto) {
  try { await navigator.clipboard.writeText(texto); return true } catch {
    const t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select()
    try { document.execCommand('copy') } catch { /* sin portapapeles */ }
    t.remove(); return true
  }
}

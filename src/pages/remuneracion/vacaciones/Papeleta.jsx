import { useRef } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { ahora } from '../../../data/remuneracion/periodos'
import { Miga, PapeletaCopia, RAIZ, ft, imprimirNodo, numPap, useVac } from './comunes'
import { kardexSin } from './Solicitudes'
import '../remuneracion.css'
import './vacaciones.css'

/* LA PAPELETA DE VACACIÓN (aviso 23): el formulario «Solicitud de vacación» del Salar, con los datos de
   Souly. La persona con su foto, las fechas, el retorno, los días, cómo queda el saldo y, si se elige,
   de qué gestión se descuenta (desde la más antigua). El sello dice en qué está. Por duplicado:
   original para RRHH y copia para la persona, en la misma hoja, con línea para cortar. */

/* Las copias de una papeleta, también para «Reportes › Papeletas». */
export function PapeletaHoja({ v, V }) {
  const g = V.porPersona.get(v.personaId)
  const p = g?.p || V.personaDe(v.personaId)
  if (!p) return null
  const k0 = kardexSin(p, V.movs, v, V.hoy, V.cfg)
  const datos = { v, persona: p, unidad: g?.unidad || '—', k0, cfg: V.cfg, pasos: V.pasosDe(p.id), empresa: V.empresa, hoy: V.hoy }
  return (
    <div className="vc-hoja pap-hoja">
      {V.cfg.papDuplicado
        ? <><PapeletaCopia {...datos} copia="Original · RRHH" /><div className="corte"><span>✂ cortar aquí</span></div><PapeletaCopia {...datos} copia="Copia · Colaborador" /></>
        : <PapeletaCopia {...datos} copia="" />}
      <div className="h-pie"><span>Souly HR · Papeleta N° {numPap(v)} · emitida el {ft(V.hoy)}</span><span>Página 1 de 1</span></div>
    </div>
  )
}

export default function Papeleta() {
  const { id } = useParams()
  const { pathname } = useLocation()
  const V = useVac()
  const ref = useRef(null)
  const v = V.vacs.find(x => String(x.id) === id)
  if (!v) return V.movs ? <Navigate to={`${RAIZ}/todas`} replace /> : null
  const p = V.personaDe(v.personaId)
  const desdeSol = pathname.includes('/solicitudes/')
  const volver = desdeSol ? `${RAIZ}/solicitudes/${v.id}` : `${RAIZ}/todas/${v.id}`
  const archivo = `Papeleta ${numPap(v)} - ${p?.name || ''}.pdf`
  /* Lo que lleva la papeleta es la Configuración › B: cambiarlo aquí cambia para todas (queda en el historial). */
  const casilla = (clave, t) => (
    <label className="hf-chk" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <input type="checkbox" checked={!!V.cfg[clave]} onChange={e => {
        const antes = V.cfg
        V.setCfg(prev => ({ ...prev, [clave]: e.target.checked, historial: [{ cuando: ahora(), quien: V.yo, cambios: [`Papeleta · ${t}: ${e.target.checked ? 'sí' : 'no'}`] }, ...((prev || {}).historial || [])] }))
        V.mostrarAviso('Cambió para todas las papeletas (Configuración › B)', () => V.setCfg(antes))
      }} /> {t}
    </label>
  )
  return (
    <div className="content-scroll vc">
      <Miga items={[desdeSol ? ['Solicitudes', `${RAIZ}/solicitudes`] : ['Todas las vacaciones', `${RAIZ}/todas`], [`N° ${numPap(v)} · ${p?.name || ''}`, volver], ['Papeleta']]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Papeleta de vacación · N° {numPap(v)}</h1><p className="pl-subtitle">Así queda la papeleta que se descarga e imprime. Archivo: <b>{archivo}</b></p></div>
        <div className="vc-acciones"><Link className="pl-btn-cancel" to={volver}>‹ Volver</Link><button type="button" className="pl-btn-save" onClick={() => imprimirNodo(ref.current, archivo)}>Imprimir o guardar como PDF</button></div>
      </div>
      <div className="vc-filtros card" style={{ gap: 18 }}>
        <b style={{ fontSize: 13 }}>La papeleta lleva:</b>
        {casilla('papDuo', 'Las duodécimas')}{casilla('papGestion', 'De qué gestión se descuenta')}{casilla('papDuplicado', 'Por duplicado')}
        <span className="vc-tenue" style={{ fontSize: 12 }}>Es la Configuración › B: lo que cambie aquí cambia para todas.</span>
      </div>
      <div className="vc-hoja-wrap"><div ref={ref}><PapeletaHoja v={v} V={V} /></div></div>
      {V.aviso}
    </div>
  )
}

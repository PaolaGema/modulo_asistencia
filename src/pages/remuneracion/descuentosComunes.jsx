import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Check, Clock, Paperclip, Search, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import { calcularMes, VACIA } from '../../data/remuneracion/mes'
import { categoriasDe, agregarCategoria, CONFIG_INICIAL } from '../../data/remuneracion/descuentosEmpresa'
import { mesDeReferencia, sumarMeses } from '../../data/remuneracion/bonosEmpresa'
import { ahora, nombreMes } from '../../data/remuneracion/periodos'
import {
  useAjustes, useBonosEmpresa, useCajasSalud, useConfigDescuentos, useEntradasDescuentos, useEntradasRcIva, useIndividuales, useMontosBonos,
  useParametrosGuardados, usePeriodos, useSucursalesGestora, useSucursalesMinisterio,
} from './useRemuneracion'
import { Persona, Segmentado, bs, sinTildes, usePersonasConUbicacion, pisoDeMeses } from './bonosComunes'
import { Respaldo } from './CargaMensual'

/* LAS PIEZAS QUE COMPARTEN LAS PANTALLAS DE DESCUENTOS (20/10/2026): el selector de categorías,
   la ventana «Descuento a una persona» y el mes calculado para los avisos del tope. Salen del
   HTML «Descuentos · Ejemplo de diseño», versiones 1 a 7, aprobado por Israel. */

/* El color de cada categoría: un punto, no una etiqueta (v5 y v6: con 19 categorías, las
   etiquetas cargaban la tabla). Las propias van todas en verde. */
const COLOR = { prestamos: '#3B82F6', seguros: '#8B5CF6', faltas: '#D97706', otros: '#94A3B8' }
export const colorCat = id => COLOR[id] || '#10B981'
export function CatTxt({ cat, sub }) {
  return <span className="dc-cat"><i style={{ background: cat ? colorCat(cat.id) : '#94A3B8' }} />{cat?.nombre || 'Otros'}{sub && <small>{sub}</small>}</span>
}

export const lugarTxt = n => `${n}.º`

/* Las categorías de la empresa, en el orden del tope, y cómo crear una nueva. */
export function useCategorias() {
  const [config, setConfig] = useConfigDescuentos()
  const cats = useMemo(() => categoriasDe(config || CONFIG_INICIAL), [config])
  const crear = nombre => {
    const r = agregarCategoria(config || CONFIG_INICIAL, nombre)
    setConfig(r.config)
    return r.id
  }
  return { config: { ...CONFIG_INICIAL, ...(config || {}) }, setConfig, cats, crear }
}

/* EL MES CALCULADO CON LOS DATOS DE HOY: para saber quién pasa el tope y cuánto queda pendiente.
   Una planilla aprobada se lee de lo que congeló. */
export function useMesCalculado(per) {
  const { colaboradores, nodos, organigrama } = useOnboardingData()
  const guardados = useParametrosGuardados()
  const sucursalesMinisterio = useSucursalesMinisterio()
  const sucursalesGestora = useSucursalesGestora()
  const cajasSalud = useCajasSalud()
  const [bonosEmpresa] = useBonosEmpresa()
  const [montosBonos] = useMontosBonos()
  const entradas = useEntradasDescuentos()
  const entradasRc = useEntradasRcIva()
  const [periodos] = usePeriodos()
  const [ajustes] = useAjustes()
  return useMemo(() => {
    const info = periodos[per]
    if (info?.estado === 'aprobada' && info.congelada) return info.congelada
    return calcularMes(per, { colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, ...entradas, ...entradasRc, nodos, organigrama, delMes: ajustes[per] || VACIA, periodos })
  }, [per, periodos, colaboradores, guardados, sucursalesMinisterio, sucursalesGestora, cajasSalud, bonosEmpresa, montosBonos, entradas, entradasRc, nodos, organigrama, ajustes])
}

/* Lo del tope en un mes: quiénes pasan y cuánto queda para el siguiente. */
export function resumenDelTope(mes) {
  const topadas = (mes?.filas || []).filter(r => (r.descEmpresa || []).some(x => x.pendiente > 0))
  const pendiente = topadas.reduce((a, r) => a + r.descEmpresa.reduce((b, x) => b + (x.pendiente || 0), 0), 0)
  return { topadas, pendiente }
}

/* ── EL SELECTOR DE CATEGORÍA (v4 y v5 del HTML) ─────────────────────────────────────────────────

   Pensado para 19 categorías o más: un campo que se abre en una lista con buscador, en dos
   grupos —de base y de la empresa—, dos columnas en pantalla ancha, con cuántos descuentos usa
   cada una. Si lo buscado no existe, se crea ahí mismo y entra antes de «Otros». */
export function SelectorCategoria({ valor, onCambio, sin = [], usos = {} }) {
  const { cats, crear } = useCategorias()
  const [abierto, setAbierto] = useState(false)
  const [busca, setBusca] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [abierto])
  const elegida = cats.find(c => c.id === valor) || cats.find(c => c.id === 'otros')
  const visibles = cats.filter(c => !sin.includes(c.id) && c.activa !== false && (!busca || sinTildes(c.nombre).includes(sinTildes(busca))))
  const base = visibles.filter(c => c.base)
  const propias = visibles.filter(c => !c.base)
  const exacta = cats.some(c => sinTildes(c.nombre) === sinTildes(busca))
  const elegir = id => { onCambio(id); setAbierto(false); setBusca('') }
  const nueva = () => { const n = busca.trim(); elegir(crear(n.charAt(0).toUpperCase() + n.slice(1))) }
  const op = c => (
    <button key={c.id} type="button" role="option" aria-selected={c.id === valor} className={`dc-op${c.id === valor ? ' on' : ''}`} onClick={() => elegir(c.id)}
      title={`${c.nombre} · va a «${c.columna}» · ${usos[c.id] || 0} ${usos[c.id] === 1 ? 'descuento' : 'descuentos'}`}>
      <i style={{ background: colorCat(c.id) }} /><span className="dc-op-nom">{c.nombre}{c.base && c.columna !== c.nombre && c.columna !== 'Otros descuentos' && <small> → {c.columna}</small>}</span>
      <span className="dc-op-n">{usos[c.id] || '—'}</span>{c.id === valor && <Check size={13} className="dc-op-ok" />}
    </button>
  )
  return (
    <div className="dc-sel" ref={ref}>
      <button type="button" className="dc-sel-btn" aria-haspopup="listbox" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}>
        <i style={{ background: colorCat(elegida?.id) }} /><b>{elegida?.nombre}</b><small>{lugarTxt(elegida?.lugar)} en el tope</small><span className="dc-sel-fl">▾</span>
      </button>
      {abierto && (
        <div className="dc-sel-pop">
          <label className="bc-buscar"><Search size={14} /><input autoFocus placeholder={`Buscar entre ${cats.length} categorías`} value={busca} onChange={e => setBusca(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (visibles[0]) elegir(visibles[0].id); else if (busca.trim()) nueva() } if (e.key === 'Escape') setAbierto(false) }} /></label>
          <div className="dc-sel-lista" role="listbox">
            {base.length > 0 && <><div className="dc-sel-g">De base</div><div className="dc-sel-grid">{base.map(op)}</div></>}
            {propias.length > 0 && <><div className="dc-sel-g">De la empresa · {propias.length}<small>van a «Otros descuentos» en la descarga</small></div><div className="dc-sel-grid">{propias.map(op)}</div></>}
            {!visibles.length && <div className="dc-sel-vacio">Ninguna categoría se llama así.</div>}
          </div>
          <div className="dc-sel-pie">
            {busca.trim() && !exacta && <button type="button" onClick={nueva}>+ Crear la categoría «{busca.trim()}»</button>}
            <small>El número: cuántos descuentos la usan</small>
          </div>
        </div>
      )}
    </div>
  )
}

/* Cuántos descuentos usan cada categoría (del catálogo, préstamos y a una persona). */
export function usosDeCategorias(descuentos = [], individuales = [], prestamos = []) {
  const u = {}
  for (const d of descuentos) u[d.categoria] = (u[d.categoria] || 0) + 1
  for (const d of individuales.filter(x => x.estado === 'activo')) u[d.categoria || 'otros'] = (u[d.categoria || 'otros'] || 0) + 1
  if (prestamos.some(x => x.estado === 'activo')) u.prestamos = (u.prestamos || 0) + 1
  return u
}

/* Un archivo adjunto: los chicos se guardan enteros para poder abrirlos; los grandes, solo su
   nombre (el prototipo vive en el navegador). */
export async function leerAdjunto(f) {
  const url = f.size <= 400 * 1024 ? await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(f) }) : null
  return { nombre: f.name, tamano: f.size, tipo: f.type, url }
}
export const ACEPTA_RESPALDO = '.pdf,application/pdf,image/*,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

/* ── LA VENTANA «DESCUENTO A UNA PERSONA» (v3, v6 del HTML) ───────────────────────────────────────

   Para lo único de alguien: una multa, un daño. Se abre desde «Nuevo descuento» del catálogo, la
   lista de descuentos a una persona y el «+ Descuento» de la hoja del paso 3 (con la persona ya
   elegida). Si la persona ya llegó al tope en el mes, lo avisa: la cuota pasa al siguiente. */
export function VentanaDescuentoPersona({ personaId: inicial = null, onCerrar, onGuardado }) {
  const { currentUser } = useUser()
  const { items } = usePersonasConUbicacion()
  const [, setIndividuales] = useIndividuales()
  const [periodos] = usePeriodos()
  const ref = mesDeReferencia(periodos)
  const { piso } = pisoDeMeses(periodos, ref)
  const [personaId, setPersonaId] = useState(inicial)
  const [motivo, setMotivo] = useState('')
  const [categoria, setCategoria] = useState('otros')
  const [monto, setMonto] = useState('')
  const [desde, setDesde] = useState(piso)
  const [modo, setModo] = useState('uno')
  const [cuotas, setCuotas] = useState('3')
  const [respaldo, setRespaldo] = useState(null)
  const archivo = useRef(null)
  const mes = useMesCalculado(desde)
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])

  const it = items.find(x => x.persona.id === personaId)
  const n = modo === 'cuo' ? Math.max(2, Math.min(36, parseInt(cuotas, 10) || 2)) : 1
  const m = Number(String(monto).replace(',', '.')) || 0
  const fila = mes?.filas?.find(r => r.persona.id === personaId)
  const libre = fila?.topeDesc != null ? fila.topeDesc - (fila.descEmpresaTotal || 0) : null
  const yaTopada = libre != null && libre <= 0.005
  const nombre = it?.persona.name.split(' ')[0]
  const falta = !personaId ? 'Elija a la persona' : !motivo.trim() ? 'Escriba el motivo' : !(m > 0) ? 'Escriba el monto' : null
  const meses = Array.from({ length: 13 }, (_, i) => sumarMeses(piso, i))

  function guardar() {
    const nuevo = { id: `in${Date.now().toString(36)}`, personaId, motivo: motivo.trim(), categoria, monto: m, cuotas: n, desde, respaldo, estado: 'activo',
      historial: [{ cuando: ahora(), quien: currentUser.name, que: `Registró el descuento: Bs ${bs(m)}${n > 1 ? ` en ${n} cuotas` : ''}` }] }
    setIndividuales(prev => [...(prev || []), nuevo])
    onGuardado?.(nuevo)
    onCerrar()
  }
  async function adjuntar(e) {
    const f = e.target.files?.[0]
    if (f) setRespaldo(await leerAdjunto(f))
    e.target.value = ''
  }

  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Descuento a una persona" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Descuento a una persona</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p className="bc-tenue" style={{ margin: 0 }}>Para algo único de esta persona. Si se repite con otras (pérdidas, compras a crédito), va en la Carga mensual.</p>
          <div className="bc-campo">
            <span>Persona</span>
            <BuscarPersona personaId={personaId} onCambio={setPersonaId} />
          </div>
          <label className="bc-campo"><span>Motivo</span><input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Por ejemplo: daño al montacargas (informe 112/2026)" maxLength={120} /></label>
          <div className="bc-campo"><span>Categoría</span><SelectorCategoria valor={categoria} onCambio={setCategoria} sin={['prestamos']} /></div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Monto total (Bs)</span><input type="number" min="0" step="0.01" value={monto} onChange={e => setMonto(e.target.value)} placeholder="1200" /></label>
            <label className="bc-campo"><span>Desde la planilla de</span><select value={desde} onChange={e => setDesde(e.target.value)}>{meses.map(x => <option key={x} value={x}>{nombreMes(x)}</option>)}</select></label>
          </div>
          <div className="dc-dos">
            <div className="bc-campo"><span>Cómo se descuenta</span>
              <Segmentado opciones={[{ id: 'uno', label: 'En un mes' }, { id: 'cuo', label: 'En cuotas' }]} valor={modo} onCambio={setModo} /></div>
            {modo === 'cuo' && <label className="bc-campo"><span>Cuántas cuotas</span><input type="number" min="2" max="36" value={cuotas} onChange={e => setCuotas(e.target.value)} /></label>}
          </div>
          <div className="bc-campo">
            <span>Respaldo <em>PDF, imagen o Word · opcional</em></span>
            {respaldo ? <div className="dc-adjunto"><Respaldo r={respaldo} /><button type="button" className="bc-link-x" onClick={() => setRespaldo(null)}>Quitar</button></div>
              : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => archivo.current?.click()}><Paperclip size={13} /> Adjuntar respaldo</button>}
            <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
          </div>
          {m > 0 && it && <p className="bc-leyenda"><Clock size={14} /> A {nombre} se le descuentan Bs {bs(n > 1 ? m / n : m)}{n > 1 ? ` al mes, de ${nombreMes(desde)} a ${nombreMes(sumarMeses(desde, n - 1))} (${n} cuotas)` : ` en la planilla de ${nombreMes(desde)}`}.</p>}
          {yaTopada && <div className="bc-alerta" style={{ margin: 0 }}><AlertTriangle size={15} /><span><b>{nombre} ya llegó al tope en {nombreMes(desde)}.</b> Lo de este mes no entra: pasa al siguiente, en el orden de Parámetros.</span></div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> Guardar descuento</button>
        </div>
      </div>
    </div>
  )
}

/* ELEGIR A UNA PERSONA ENTRE 2.500: un buscador por nombre, CI o cargo; elegida, se ve con su
   cargo y sucursal y se puede cambiar (v6 del HTML). */
export function BuscarPersona({ personaId, onCambio }) {
  const { items } = usePersonasConUbicacion()
  const [busca, setBusca] = useState('')
  const it = items.find(x => x.persona.id === personaId)
  const sub = x => `${x.puesto?.nombre || x.persona.cargo}${x.ub?.nombres?.sucursal ? ` · ${x.ub.nombres.sucursal}` : ''}`
  if (it) return <div className="dc-persona-sel"><Persona persona={it.persona} sub={sub(it)} /><button type="button" className="bc-link" onClick={() => { onCambio(null); setBusca('') }}>Cambiar</button></div>
  const encontrados = busca.trim().length >= 2
    ? items.filter(x => [x.persona.name, x.persona.cargo, x.persona.ficha?.['1.11']].some(v => sinTildes(v).includes(sinTildes(busca)))).slice(0, 6)
    : []
  return (
    <div className="dc-persona-busca">
      <label className="bc-buscar"><Search size={14} /><input autoFocus placeholder={`Buscar por nombre, CI o cargo entre ${items.length.toLocaleString('es-ES')}`} value={busca} onChange={e => setBusca(e.target.value)} /></label>
      {encontrados.map(x => (
        <button key={x.persona.id} type="button" className="dc-pb-op" onClick={() => onCambio(x.persona.id)}>
          <Persona persona={x.persona} sub={`${sub(x)}${x.persona.ficha?.['1.11'] ? ` · CI ${x.persona.ficha['1.11']}` : ''}`} />
        </button>
      ))}
      <small className="bc-tenue">{busca.trim().length < 2 ? 'Escriba al menos dos letras.' : `${encontrados.length} ${encontrados.length === 1 ? 'encontrada' : 'encontradas'} · los dados de baja no aparecen`}</small>
    </div>
  )
}

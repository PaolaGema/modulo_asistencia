import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Paperclip, Upload, X } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'
import { pendientesDescuentos } from '../../data/remuneracion/pendientes'
import { pendientesSubsidios } from '../../data/remuneracion/subsidios'
import { diaLocal } from '../../data/remuneracion/periodos'
import { useBajas, useConfigSubsidios, useDescuentosEmpresa, useMaternidad, usePeriodos, usePrestamos, usePuntuales, useQuincenaPagos } from './useRemuneracion'
import { ACEPTA_RESPALDO, leerAdjunto, useMesCalculado } from './descuentosComunes'
import { useAviso } from './parametrosComunes'

/* «POR RESOLVER» EN DESCUENTOS (11/11/2026, decisiones P1 = A y P2 del HTML «Descuentos · Los
   pendientes y cómo verlos»).

   Los pendientes se calculan UNA VEZ, en un contexto que envuelve a Remuneración (App.jsx): de ahí
   leen el menú (el número ámbar de Descuentos y de cada pantalla) y la franja de cada pantalla. Lo
   que se resuelve en una pantalla baja el número en todas, porque las llaves del navegador se
   avisan entre sí (`useLocalStorage`). Fuera de Remuneración el contexto no existe y el menú no
   muestra números. */
const Ctx = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const usePendientesDescuentos = () => useContext(Ctx)

export function PendientesDescuentosProvider({ children }) {
  const { colaboradores } = useOnboardingData()
  const [periodos] = usePeriodos()
  const [descuentos] = useDescuentosEmpresa()
  const [prestamos] = usePrestamos()
  const [puntuales] = usePuntuales()
  const [quincenaPagos] = useQuincenaPagos()
  const per = mesDeReferencia(periodos)
  const mes = useMesCalculado(per)
  // Subsidios (16/11/2026): sus pendientes suman al mismo número del menú; su franja es la suya.
  const [bajas] = useBajas()
  const [maternidad] = useMaternidad()
  const [cfgSub] = useConfigSubsidios()
  const hoy = diaLocal()
  const valor = useMemo(() => {
    const d = pendientesDescuentos({ per, mes, estadoMes: periodos[per]?.estado || null, descuentos, prestamos, puntuales, quincenaPagos, personas: colaboradores })
    const s = pendientesSubsidios({ bajas, maternidad, colaboradores, config: cfgSub, hoy })
    return { ...d, porPath: { ...d.porPath, ...s.porPath }, subsidios: s }
  }, [per, mes, periodos, descuentos, prestamos, puntuales, quincenaPagos, colaboradores, bajas, maternidad, cfgSub, hoy])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

/* LA FRANJA DE UNA PANTALLA: lo que falta resolver ahí, con su botón. Las primeras 5 y «Ver los N»
   (con 2.500 personas puede haber cientos de autorizaciones). Sin pendientes, no aparece. */
const VISIBLES = 5
const MAXIMO = 100
export function PorResolver({ pantalla }) {
  const pend = usePendientesDescuentos()
  const navigate = useNavigate()
  const [, setDescuentos] = useDescuentosEmpresa()
  const [aviso, mostrarAviso] = useAviso()
  const [todos, setTodos] = useState(false)
  const [adjuntando, setAdjuntando] = useState(null) // el pendiente de autorización
  const lista = pend?.porPantalla?.[pantalla] || []
  if (!lista.length) return aviso
  const visibles = todos ? lista.slice(0, MAXIMO) : lista.slice(0, VISIBLES)

  const guardarAutorizacion = (it, adj) => {
    setDescuentos(prev => prev.map(d => (d.id === it.descuentoId ? { ...d, respaldos: { ...(d.respaldos || {}), [it.personaId]: adj } } : d)))
    setAdjuntando(null)
    mostrarAviso(`Autorización de ${it.titulo} guardada: desde ahora se le descuenta`, () => setDescuentos(prev => prev.map(d => {
      if (d.id !== it.descuentoId) return d
      const r = { ...(d.respaldos || {}) }
      delete r[it.personaId]
      return { ...d, respaldos: r }
    })))
  }
  const accion = it => {
    if (it.tipo === 'autorizacion') return { t: 'Adjuntar', ico: <Paperclip size={13} />, fn: () => setAdjuntando(it) }
    if (it.tipo === 'monto') return { t: 'Cargar', fn: () => navigate(`/remuneracion/descuentos/carga/${it.descuentoId}?mes=${pend.per}`) }
    if (it.tipo === 'prestamo') return { t: 'Revisar', fn: () => navigate(`/remuneracion/descuentos/prestamos/${it.prestamoId}`) }
    if (it.tipo === 'anticipo') return { t: 'Revisar', fn: () => navigate('/remuneracion/descuentos/anticipos?tab=puntuales&filtro=esperan') }
    return { t: 'Ver la quincena', fn: () => navigate('/remuneracion/descuentos/anticipos?tab=quincena&ver=pago') }
  }
  return (
    <section className="pr-franja" aria-label="Por resolver">
      <div className="pr-franja-cab"><span className="pr-franja-cuenta">{lista.length}</span> Por resolver en {nombreMes(pend.per)}
        <small>{lista.length === 1 ? 'Hasta resolverlo, algo no se descuenta o sale en 0.' : 'Hasta resolverlos, algo no se descuenta o sale en 0.'}</small></div>
      {visibles.map(it => {
        const a = accion(it)
        return (
          <div key={it.id} className="pr-franja-it">
            <AlertTriangle size={14} className="pr-franja-ico" />
            <span className="pr-franja-txt"><b>{it.titulo}</b> {it.texto}<small>{it.detalle}</small></span>
            <button type="button" className="pl-btn-cancel bc-chico" onClick={a.fn}>{a.ico}{a.t}{!a.ico && <ArrowRight size={13} />}</button>
          </div>
        )
      })}
      {lista.length > VISIBLES && (
        <button type="button" className="pr-franja-mas" onClick={() => setTodos(v => !v)}>
          {todos ? 'Ver menos' : `Ver los ${lista.length.toLocaleString('es-ES')}`}{todos && lista.length > MAXIMO ? ` · se muestran los primeros ${MAXIMO}` : ''}
        </button>
      )}
      {adjuntando && <VentanaAutorizacion it={adjuntando} onCerrar={() => setAdjuntando(null)} onGuardar={adj => guardarAutorizacion(adjuntando, adj)} />}
      {aviso}
    </section>
  )
}

/* ADJUNTAR SIN SALIR DE LA PANTALLA: la autorización de una persona para un descuento. */
function VentanaAutorizacion({ it, onCerrar, onGuardar }) {
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')
  const [encima, setEncima] = useState(false)
  const input = useRef(null)
  async function tomar(f) {
    setError('')
    if (!f) return
    try { setArchivo(await leerAdjunto(f)) } catch (e) { setError(e.message || 'No se pudo leer el archivo') }
  }
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onCerrar() }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onCerrar])
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal" style={{ width: 'min(460px, 94vw)', maxWidth: 'none' }} role="dialog" aria-modal="true" aria-label={`Autorización de ${it.titulo}`} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Autorización de {it.titulo}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body">
          <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>Para descontarle el «{it.descuento}», Bs {(it.monto || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })} al mes, hace falta su autorización firmada.</p>
          <div className={`pr-drop${encima ? ' encima' : ''}${archivo ? ' lleno' : ''}`}
            onDragOver={e => { e.preventDefault(); setEncima(true) }} onDragLeave={() => setEncima(false)}
            onDrop={e => { e.preventDefault(); setEncima(false); tomar(e.dataTransfer.files?.[0]) }}>
            {archivo ? <><Paperclip size={15} /> <b>{archivo.nombre}</b> <button type="button" className="bc-link-x" onClick={() => setArchivo(null)}>Cambiar</button></>
              : <>Arrastre el archivo aquí o <button type="button" className="bc-link" onClick={() => input.current?.click()}><Upload size={13} /> elíjalo</button><small>PDF, imagen (foto o escaneo) o Word</small></>}
          </div>
          <input ref={input} type="file" accept={ACEPTA_RESPALDO} hidden onChange={e => { tomar(e.target.files?.[0]); e.target.value = '' }} />
          {error && <p className="ag-bloqueo"><AlertTriangle size={14} /> {error}</p>}
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!archivo} onClick={() => onGuardar(archivo)}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* EL NÚMERO DEL MENÚ: ámbar, solo si hay algo. */
export function CuentaMenu({ n }) {
  if (!n) return null
  return <span className="mn-cuenta" aria-label={`${n} por resolver`}>{n > 99 ? '99+' : n}</span>
}

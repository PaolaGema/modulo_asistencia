import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowDown, ArrowUp, Check, ChevronDown, FileText, Pencil, Search, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { ahora, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import CabeceraParametros from './CabeceraParametros'
import { GrupoAjustes, Ajuste, Interruptor } from '../asistenciaPro/comunes'
import { useAviso } from './parametrosComunes'
import { useCadena, usePeriodos } from './useRemuneracion'
import './remuneracion.css'

/* PARÁMETROS › APROBACIÓN — quién aprueba la planilla de sueldos antes de cerrarla.

   La cadena (la maqueta del 06/10/2026, ver `aprobacion.js`): los pasos en orden, cada uno con las
   cuentas que pueden aprobarlo, y «quien envía no puede aprobarla».

   SIMPLE (20/10/2026, HTML «Aprobación · Ejemplo simple v5», aprobado por Israel): la v4 decía la
   cadena tres veces y sumaba simulador, etiquetas y actividad, y «marea al usuario». Ahora, una
   sola lista de pasos; al editar, campos normales en la misma página —«Aprueba» y «Suplente»
   (opcional)—, un «+ Agregar paso» al final y ↑ ↓ para cambiar el orden (pedido de Israel: un paso
   nuevo suele ir al principio); al guardar, una confirmación corta que solo avisa
   si un paso puede trabarse.

   «APRUEBA» Y «SUPLENTE» SON LAS PERSONAS DEL PASO: la primera y la segunda. Cualquiera de las dos
   puede aprobar, así que el suplente es también el que salva el paso si el titular es quien envía.

   EL NOMBRE DEL PASO YA NO SE ESCRIBE: se guarda el cargo de quien aprueba (lo usa la planilla del
   mes para decir en qué paso está). */

const LLAVE_HISTORIAL = 'remuneracion_cadena_historial'

/* Los pasos que se trabarían: una sola persona y «quien envía no aprueba» encendido. */
const trabados = c => (c.separar ? c.pasos.map((p, i) => ({ p, i })).filter(x => x.p.personas.length === 1) : [])

export default function Aprobacion() {
  const { users, currentUser } = useUser()
  const { setDirty } = useUnsavedChanges()
  const [cadena, setCadena] = useCadena()
  const [historial, setHistorial] = useLocalStorage(LLAVE_HISTORIAL, [])
  const [periodos] = usePeriodos()
  const [aviso, mostrarAviso] = useAviso()
  const [b, setB] = useState(null) // el borrador mientras se edita
  const [confirmando, setConfirmando] = useState(false)

  const sucio = !!b && JSON.stringify(b) !== JSON.stringify(cadena)
  useEffect(() => { setDirty(sucio); return () => setDirty(false) }, [sucio, setDirty])

  // Las cuentas que pueden aprobar: las de escritorio con acceso a Remuneración.
  const cuentas = users.filter(u => !u.mobile && ['admin', 'manager'].includes(u.role))
  const cuenta = id => users.find(u => u.id === id)
  const nombreDe = id => cuenta(id)?.name || `Cuenta ${id}`
  const corto = id => nombreDe(id).split(' ').slice(0, 2).join(' ')
  const enAprobacion = Object.entries(periodos || {}).filter(([, i]) => i.estado === 'revision')

  const editar = fn => setB(x => ({ ...x, pasos: fn(x.pasos.map(p => ({ ...p, personas: [...p.personas] }))) }))
  const mover = (i, d) => editar(ps => { const [x] = ps.splice(i, 1); ps.splice(i + d, 0, x); return ps })
  const falta = b?.pasos.some(p => !p.personas.length) ? 'Cada paso necesita a alguien que lo apruebe.' : null

  function guardar() {
    const antes = cadena
    const nueva = { ...b, pasos: b.pasos.map(p => ({ ...p, nombre: cuenta(p.personas[0])?.cargo || nombreDe(p.personas[0]) })) }
    setCadena(nueva)
    setHistorial(h => [{ cuando: ahora(), quien: currentUser.name, que: `Cambió la aprobación: ${nueva.pasos.map(p => corto(p.personas[0])).join(' → ')}` }, ...(h || [])])
    setB(null)
    setConfirmando(false)
    setDirty(false)
    mostrarAviso('Aprobación guardada. Vale para las planillas que se envíen desde ahora', () => setCadena(antes))
  }

  const trampaVigente = trabados(cadena)
  return (
    <div className="content-scroll">
      <CabeceraParametros>
        <GrupoAjustes titulo={b ? 'Editar la aprobación' : 'Aprobación de la planilla'} desc={b ? 'Agregue los pasos en el orden en que se aprueba.' : 'Quién aprueba la planilla de sueldos antes de cerrarla, en orden.'} contar={false}>
      <div className="ap5">
        <div className="ap5-caja">
          <div className="ap5-paso">
            <span className="ap5-n gris"><FileText size={14} /></span>
            <div><small>Prepara y envía</small><b>Quien tenga acceso a Planillas</b></div>
          </div>

          {(b || cadena).pasos.map((p, i) => (b ? (
            <div key={i} className="ap5-paso ed">
              <span className="ap5-n">{i + 1}</span>
              <div className="ap5-campos">
                <small>Aprueba</small>
                <Elegir valor={p.personas[0]} cuentas={cuentas} cuenta={cuenta} pasos={b.pasos} i={i} placeholder="Elegir quién aprueba"
                  onElegir={id => editar(ps => { ps[i].personas = [id, ...ps[i].personas.slice(1).filter(x => x !== id)]; return ps })} />
                {(p.personas.length > 1 ? p.personas.slice(1) : [null]).map((id, k) => (
                  <div key={id ?? 'nuevo'}>
                    <small className="ap5-mt">Suplente <span className="ap5-opc">(opcional)</span></small>
                    <Elegir valor={id} cuentas={cuentas} cuenta={cuenta} pasos={b.pasos} i={i} placeholder="Elegir suplente" disabled={!p.personas.length}
                      onElegir={nid => editar(ps => { const l = ps[i].personas; if (id == null) l.push(nid); else l[k + 1] = nid; return ps })}
                      onQuitar={id == null ? null : () => editar(ps => { ps[i].personas = ps[i].personas.filter(x => x !== id); return ps })} />
                  </div>
                ))}
              </div>
              <div className="ap5-mov">
                <button type="button" className="ap5-x" title="Subir" aria-label={`Subir el paso ${i + 1}`} disabled={i === 0} onClick={() => mover(i, -1)}><ArrowUp size={16} /></button>
                <button type="button" className="ap5-x" title="Bajar" aria-label={`Bajar el paso ${i + 1}`} disabled={i === b.pasos.length - 1} onClick={() => mover(i, 1)}><ArrowDown size={16} /></button>
                <button type="button" className="ap5-x quitar" title="Quitar el paso" aria-label={`Quitar el paso ${i + 1}`} disabled={b.pasos.length === 1}
                  onClick={() => editar(ps => ps.filter((_, j) => j !== i))}><X size={16} /></button>
              </div>
            </div>
          ) : (
            <div key={i} className="ap5-paso">
              <span className="ap5-n">{i + 1}</span>
              <Av u={cuenta(p.personas[0])} />
              <div>
                <small>Aprueba</small>
                <b>{nombreDe(p.personas[0])}</b>
                <span className="ap5-hoy">
                  {[cuenta(p.personas[0])?.cargo, p.personas.length > 1 && `Suplente: ${p.personas.slice(1).map(corto).join(', ')}`].filter(Boolean).join(' · ')}
                </span>
              </div>
            </div>
          )))}

          {b
            ? <button type="button" className="ap5-add" onClick={() => editar(ps => [...ps, { nombre: `Paso ${ps.length + 1}`, personas: [] }])}>+ Agregar paso</button>
            : <div className="ap5-paso fin"><span className="ap5-n ok"><Check size={14} /></span><b>Planilla aprobada</b></div>}
        </div>

        {b ? (
          <>
            <Ajuste titulo="Quien envía la planilla no puede aprobarla"><Interruptor on={!!b.separar} onCambio={v => setB(x => ({ ...x, separar: v }))} label="Quien envía la planilla no puede aprobarla" /></Ajuste>
            <div className="ap5-acc">
              {falta && <span className="ap5-falta">{falta}</span>}
              <button type="button" className="pl-btn-cancel" onClick={() => { setB(null); setDirty(false) }}>Cancelar</button>
              <button type="button" className="pl-btn-save" disabled={!!falta || !sucio} title={falta || (!sucio ? 'Sin cambios' : undefined)} onClick={() => setConfirmando(true)}>Guardar</button>
            </div>
          </>
        ) : (
          <>
            {trampaVigente.length > 0 && (
              <p className="ap5-ojo"><AlertTriangle size={14} /> Si {trampaVigente.map(x => corto(x.p.personas[0])).join(', ').replace(/, ([^,]*)$/, ' o $1')} envía la planilla, nadie puede aprobar {trampaVigente.length === 1 ? `el paso ${trampaVigente[0].i + 1}` : 'sus pasos'}. Un suplente lo resuelve.</p>
            )}
            <div className="pg-pie"><button type="button" className="pl-btn-cancel ap5-editar" onClick={() => setB(JSON.parse(JSON.stringify(cadena)))}><Pencil size={14} /> Editar la aprobación</button></div>
            <p className="ap5-pie">
              {cadena.separar ? 'Quien envía la planilla no puede aprobarla.' : 'Quien envía la planilla también puede aprobarla.'}
              {enAprobacion.length > 0 && ` ${enAprobacion.map(([per]) => nombreMes(per)).join(', ')} ya está en aprobación y sigue como estaba.`}
              {historial?.length > 0 && <><br />Último cambio: {fechaHora(historial[0].cuando)} · {historial[0].quien}</>}
            </p>
          </>
        )}
      </div>
        </GrupoAjustes>
      </CabeceraParametros>

      {confirmando && <Confirmar b={b} corto={corto} cuenta={cuenta} enAprobacion={enAprobacion} onVolver={() => setConfirmando(false)} onGuardar={guardar} />}
      {aviso}
    </div>
  )
}

function Av({ u, size = 32 }) {
  return <span className="ap-av" style={{ background: u?.color || '#64748B', width: size, height: size, fontSize: size * .36 }}>{u?.initials || '?'}</span>
}

/* EL CAMPO «APRUEBA» O «SUPLENTE»: se ve como un desplegable y abre un buscador de cuentas con
   acceso a Remuneración. Dice si alguien ya está en otro paso. */
function Elegir({ valor, cuentas, cuenta, pasos, i, placeholder, disabled, onElegir, onQuitar }) {
  const [abierto, setAbierto] = useState(false)
  const [busca, setBusca] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setAbierto(false) }
    const esc = e => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc) }
  }, [abierto])
  const q = busca.trim().toLowerCase()
  const lista = cuentas.filter(u => !pasos[i].personas.includes(u.id) && (!q || `${u.name} ${u.cargo || ''}`.toLowerCase().includes(q)))
  const enOtro = id => pasos.findIndex((p, j) => j !== i && p.personas.includes(id))
  const u = valor != null ? cuenta(valor) : null
  return (
    <div className="ap5-elegir" ref={ref}>
      <div className="ap5-fila">
        <button type="button" className={`ap5-sel${u ? '' : ' vacio'}`} disabled={disabled} aria-expanded={abierto} onClick={() => { setAbierto(a => !a); setBusca('') }}>
          {u ? <><Av u={u} size={24} /><span className="ap5-txt">{u.name}{u.cargo && <small>{u.cargo}</small>}</span></> : <span className="ap5-txt">{placeholder}</span>}
          <ChevronDown size={14} className="ap5-flecha" />
        </button>
        {onQuitar && <button type="button" className="ap5-quitar" onClick={onQuitar}>Quitar</button>}
      </div>
      {abierto && (
        <div className="ap5-pop">
          <label className="ap5-bus"><Search size={15} /><input autoFocus placeholder="Buscar por nombre o cargo" value={busca} onChange={e => setBusca(e.target.value)} /></label>
          {lista.map(x => {
            const j = enOtro(x.id)
            return (
              <button key={x.id} type="button" className="ap5-op" onClick={() => { onElegir(x.id); setAbierto(false) }}>
                <Av u={x} size={28} /><span><b>{x.name}</b><small>{x.cargo}{j >= 0 ? ` · ya está en el paso ${j + 1}` : ''}</small></span>
              </button>
            )
          })}
          {!lista.length && <p className="ap5-nadie">Nadie con ese nombre o cargo.</p>}
        </div>
      )}
    </div>
  )
}

/* GUARDAR: una frase con cómo queda y, solo si hace falta, el aviso del paso que se traba. */
function Confirmar({ b, corto, cuenta, enAprobacion, onVolver, onGuardar }) {
  useEffect(() => { const k = e => { if (e.key === 'Escape') onVolver() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onVolver])
  const trampa = trabados(b)
  const quien = id => <b>{corto(id)}</b>
  return (
    <div className="pl-overlay" onClick={onVolver}>
      <div className="pl-modal ap5-modal" role="dialog" aria-modal="true" aria-label="Guardar la aprobación" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>¿Guardar la aprobación?</h2><button className="pl-modal-close" onClick={onVolver} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body">
          <p>La planilla la {b.pasos.length === 1 ? 'aprobará' : 'aprobarán'} {b.pasos.map((p, i) => (
            <span key={i}>{i === 0 ? (b.pasos.length > 1 ? 'primero ' : '') : i === b.pasos.length - 1 ? ' y después ' : ', luego '}{quien(p.personas[0])}{cuenta(p.personas[0])?.cargo ? ` (${cuenta(p.personas[0]).cargo})` : ''}</span>
          ))}.</p>
          {trampa.length > 0 && (
            <div className="ap5-aviso"><b>Ojo:</b> si {trampa.map(x => corto(x.p.personas[0])).join(', ').replace(/, ([^,]*)$/, ' o $1')} envía la planilla, nadie puede aprobar {trampa.length === 1 ? `el paso ${trampa[0].i + 1}` : 'sus pasos'}. <button type="button" className="ap5-link" onClick={onVolver}>Agregar un suplente</button></div>
          )}
          <p className="ap5-gris">{enAprobacion.length ? `${enAprobacion.map(([per]) => nombreMes(per)).join(', ')}, que ya está en aprobación, sigue como estaba.` : 'Vale para las planillas que se envíen desde ahora.'}</p>
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onVolver}>Volver</button>
          <button className="pl-btn-save" onClick={onGuardar}><Check size={14} /> {trampa.length ? 'Guardar igual' : 'Guardar'}</button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Check, Info, Plus, Search, Trash2, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { FORMAS_INTERES, agregarCategoria, aprobacionDeFabrica, cronograma, interesDeFabrica, interesTotal } from '../../data/remuneracion/descuentosEmpresa'
import { TIPOS_PASO } from '../../data/remuneracion/aprobacion'
import { Carpeta, GrupoAjustes } from '../asistenciaPro/comunes'
import { FilaParametro } from './PanelParametro'
import { useDescuentosEmpresa, useIndividuales, usePrestamos } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { Segmentado, bs, sinTildes } from './bonosComunes'
import { colorCat, useCategorias, usosDeCategorias } from './descuentosComunes'

/* DESCUENTOS › CONFIGURACIÓN (Etapa 2, 20/10/2026; HTML «Descuentos · Ejemplo de diseño», v1 a v7).
   Hasta el 04/11/2026 vivía en Parámetros › Descuentos, debajo de los de ley; Israel pidió llevarlo
   al menú Descuentos, como la configuración del RC-IVA y la de la boleta: es de la empresa, no de
   la ley. Dos grupos: el tope del mes con sus categorías, y los préstamos y anticipos.

   Lo que hay: EL TOPE (el % del total ganado que no pueden pasar los
   descuentos de la empresa en un mes; 20 %, a confirmar con Fabiola y sin norma todavía, V28) y
   LAS CATEGORÍAS CON SU ORDEN, en una sola tabla (v4 y v6: con 19 categorías). El orden es en el
   que se aplica el tope; se cambia arrastrando la fila o escribiendo el lugar, no con flechas de
   una en una. Las cuatro de base no se borran; una propia que algo usa se desactiva, sin uso se
   borra. Cada cambio corre desde la próxima planilla que se genere o recalcule, y se puede
   deshacer. */

export default function DescuentosEmpresaParametros({ mostrarAviso }) {
  const [tab, setTab] = useState('tope')
  const { config, setConfig, cats } = useCategorias()
  const [descuentos] = useDescuentosEmpresa()
  const [individuales] = useIndividuales()
  const [prestamos] = usePrestamos()
  const usos = usosDeCategorias(descuentos, individuales, prestamos)
  const [editandoTope, setEditandoTope] = useState(false)
  const [editandoCuotas, setEditandoCuotas] = useState(false)
  const [editandoInteres, setEditandoInteres] = useState(false)
  const [editandoCadena, setEditandoCadena] = useState(false)
  const { users } = useUser()
  const interes = interesDeFabrica(config)
  const cadena = aprobacionDeFabrica(config)
  const conPrestamos = cambio => ({ ...config, prestamos: { ...(config.prestamos || {}), ...cambio } })
  const cuotasAnt = Math.max(1, parseInt(config.anticipos?.cuotas, 10) || 1)
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState(null) // { nueva: true } o la categoría que se renombra
  const [arrastrada, setArrastrada] = useState(null)

  const poner = (nuevo, texto, cuando = 'Corre desde la próxima planilla que se genere o recalcule') => {
    const antes = config
    setConfig(nuevo)
    mostrarAviso(`${texto}. ${cuando}`, () => setConfig(antes))
  }
  const mover = (id, lugar) => {
    const orden = cats.map(c => c.id).filter(x => x !== id)
    const i = Math.max(0, Math.min(orden.length, (Number(lugar) || 1) - 1))
    orden.splice(i, 0, id)
    if (orden.join() === cats.map(c => c.id).join()) return
    poner({ ...config, orden }, `«${cats.find(c => c.id === id)?.nombre}» pasa al lugar ${i + 1}`)
  }
  const propia = (id, cambio) => ({ ...config, propias: (config.propias || []).map(p => (p.id === id ? { ...p, ...cambio } : p)) })
  const borrar = id => poner({ ...config, propias: (config.propias || []).filter(p => p.id !== id), orden: (config.orden || []).filter(x => x !== id) }, 'Categoría borrada')
  /* CREAR O RENOMBRAR, desde su ventana (05/11/2026: antes era un campo suelto entre los filtros y
     la tabla, sin elegir el lugar). La nueva entra en el lugar que se elija; de fábrica, antes de
     «Otros». */
  const guardarCategoria = ({ nombre, lugar }) => {
    const n = nombre.charAt(0).toUpperCase() + nombre.slice(1)
    if (categoria?.nueva) {
      const { config: c2, id } = agregarCategoria(config, n)
      const orden = c2.orden.filter(x => x !== id)
      orden.splice(lugar - 1, 0, id)
      poner({ ...c2, orden }, `Categoría «${n}» creada, en el lugar ${lugar}`)
    } else {
      poner(propia(categoria.id, { nombre: n }), `«${categoria.nombre}» ahora se llama «${n}»`)
    }
    setCategoria(null)
  }

  const lista = cats
    .filter(c => filtro === 'todas' || (filtro === 'propias' && !c.base) || (filtro === 'sinUso' && !usos[c.id]) || (filtro === 'desactivadas' && c.activa === false))
    .filter(c => !busca || sinTildes(c.nombre).includes(sinTildes(busca)))

  return (
    <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} aria="Configuración de los descuentos" items={[['tope', 'Tope y categorías'], ['prestamos', 'Préstamos y anticipos']]}>
    {tab === 'tope' && <GrupoAjustes titulo="El tope del mes" desc="Cuánto se puede descontar por mes y en qué orden." contar={false}>
        <FilaParametro
          nombre="Tope de los descuentos de la empresa"
          desc="Lo que pasa del tope en un mes queda para el siguiente: nunca se pierde. No cuentan los descuentos de ley ni los anticipos (por confirmar). Falta la norma que fija el 20 %."
          valor={config.tope.activo === false ? 'Sin tope' : `${String(config.tope.pct).replace('.', ',')} %`}
          detalle={config.tope.activo === false ? 'los descuentos de la empresa se aplican enteros' : 'del total ganado del mes (base por confirmar)'}
          onCambiar={() => setEditandoTope(true)}
        />
        <FilaParametro
          nombre="Categorías y orden al aplicar el tope"
          desc="La categoría ubica cada descuento: en qué columna cae en la descarga estándar y en qué lugar se aplica el tope. Dentro de una categoría, primero lo más antiguo."
          valor={`${cats.filter(c => c.base).length} de base + ${cats.filter(c => !c.base).length} propias`}
          detalle={cats.slice(0, 4).map(c => c.nombre).join(' → ') + (cats.length > 4 ? ' → …' : '')}
          accion="Nueva categoría"
          icono={Plus}
          onCambiar={() => setCategoria({ nueva: true })}
          debajo={(
            <>
              <div className="bc-barra" style={{ margin: '4px 0 8px' }}>
                <div className="bc-filtros">
                  {[['todas', 'Todas', cats.length], ['propias', 'Propias', cats.filter(c => !c.base).length], ['sinUso', 'Sin uso', cats.filter(c => !usos[c.id]).length], ['desactivadas', 'Desactivadas', cats.filter(c => c.activa === false).length]].map(([k, t, n]) => (
                    <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
                  ))}
                </div>
                <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar categoría" value={busca} onChange={e => setBusca(e.target.value)} /></label>
              </div>
              <div className="bc-tabla-x">
                <table className="bc-tb dc-tcat">
                  <thead><tr><th>Lugar</th><th>Categoría</th><th>En la descarga estándar</th><th className="n">Descuentos</th><th /></tr></thead>
                  <tbody>
                    {lista.map(c => (
                      <tr key={c.id} className={`${c.base ? 'dc-base' : ''}${arrastrada === c.id ? ' dc-arrastrando' : ''}${c.activa === false ? ' apagada' : ''}`}
                        draggable onDragStart={() => setArrastrada(c.id)} onDragEnd={() => setArrastrada(null)}
                        onDragOver={e => e.preventDefault()} onDrop={() => { if (arrastrada && arrastrada !== c.id) mover(arrastrada, c.lugar); setArrastrada(null) }}>
                        <td><span className="dc-asa" aria-hidden="true">⋮⋮</span><LugarInput valor={c.lugar} max={cats.length} nombre={c.nombre} onCambio={v => mover(c.id, v)} /></td>
                        <td>
                          <span className="dc-cat"><i style={{ background: colorCat(c.id) }} />{c.nombre}{c.base && <small>de base</small>}{c.activa === false && <small>desactivada</small>}</span>
                        </td>
                        <td>{c.columna}</td>
                        <td className="n">{usos[c.id] || <span className="bc-tenue">sin uso</span>}</td>
                        <td className="bc-acc-fila">{!c.base && <>
                          <button type="button" className="bc-link-x" onClick={() => setCategoria(c)}>Renombrar</button>
                          {usos[c.id]
                            ? <button type="button" className="bc-link-x" onClick={() => poner(propia(c.id, { activa: c.activa === false }), c.activa === false ? 'Categoría activada' : 'Categoría desactivada: no se ofrece para descuentos nuevos')}>{c.activa === false ? 'Activar' : 'Desactivar'}</button>
                            : <button type="button" className="bc-link-x" onClick={() => borrar(c.id)}>Borrar</button>}
                        </>}</td>
                      </tr>
                    ))}
                    {!lista.length && <tr><td colSpan={5} className="bc-vacio">Ninguna categoría con este filtro.</td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="pg-nota" style={{ marginTop: 8 }}>El lugar se cambia arrastrando la fila o escribiendo el número. Una categoría nueva entra antes de «Otros». Las propias tienen su columna en la hoja de revisión y, en la descarga estándar, caen en «Otros descuentos».</p>
            </>
          )}
        />
    </GrupoAjustes>}

    {tab === 'prestamos' && <GrupoAjustes titulo="Préstamos y anticipos" desc="El interés, quién aprueba y cómo se recupera lo adelantado." contar={false}>
        {/* LOS PRÉSTAMOS (03/11/2026, P3 y P4): el interés de fábrica y quién aprueba. */}
        <FilaParametro
          nombre="Interés de los préstamos"
          desc="Si la empresa cobra interés por sus préstamos, y cómo. La tasa de fábrica se puede cambiar en cada préstamo al registrarlo. Corre para los préstamos nuevos."
          valor={interes.forma === 'no' ? 'No cobra' : `${String(interes.tasa).replace('.', ',')} %`}
          detalle={interes.forma === 'no' ? 'los préstamos se devuelven sin interés' : FORMAS_INTERES[interes.forma].label.toLowerCase()}
          onCambiar={() => setEditandoInteres(true)}
        />
        <FilaParametro
          nombre="Aprobación de préstamos y anticipos"
          desc="Quién aprueba un préstamo o un anticipo puntual antes de que se pague. Sin pasos, lo que registra el área de planillas queda aprobado. Mientras espera, no se descuenta."
          valor={cadena.pasos.length ? `${cadena.pasos.length} ${cadena.pasos.length === 1 ? 'paso' : 'pasos'}` : 'Sin aprobación'}
          detalle={cadena.pasos.length ? cadena.pasos.map(x => x.nombre).join(' → ') : 'queda aprobado al registrarlo'}
          onCambiar={() => setEditandoCadena(true)}
        />
        {/* LO ADELANTADO QUE NO ALCANZÓ (03/11/2026, P1b): de fábrica, en cuántas cuotas se recupera. */}
        <FilaParametro
          nombre="Anticipos mayores que el líquido"
          desc="Si en un mes lo adelantado (quincena y anticipos) pasa el líquido pagable, ese mes no se paga nada y lo que falta se recupera desde el mes siguiente, dentro del tope. En cada planilla se puede decidir distinto, persona por persona."
          valor={cuotasAnt === 1 ? 'En una cuota' : `En ${cuotasAnt} cuotas`}
          detalle="desde el mes siguiente, respetando el tope"
          onCambiar={() => setEditandoCuotas(true)}
        />
    </GrupoAjustes>}
      {categoria && <VentanaCategoria cats={cats} categoria={categoria} onCerrar={() => setCategoria(null)} onGuardar={guardarCategoria} />}
      {editandoInteres && <VentanaInteres interes={interes} onCerrar={() => setEditandoInteres(false)} onGuardar={i => { poner(conPrestamos({ interes: i }), i.forma === 'no' ? 'Los préstamos nuevos van sin interés' : `Interés de los préstamos: ${String(i.tasa).replace('.', ',')} % ${FORMAS_INTERES[i.forma].corto}`, 'Corre para los préstamos nuevos'); setEditandoInteres(false) }} />}
      {editandoCadena && <VentanaCadena cadena={cadena} users={users} onCerrar={() => setEditandoCadena(false)} onGuardar={c => { poner(conPrestamos({ aprobacion: c }), c.pasos.length ? `Aprobación de préstamos y anticipos: ${c.pasos.map(x => x.nombre).join(' → ')}` : 'Préstamos y anticipos sin aprobación', 'Corre para lo que se registre desde ahora'); setEditandoCadena(false) }} />}
      {editandoCuotas && <VentanaCuotas cuotas={cuotasAnt} onCerrar={() => setEditandoCuotas(false)} onGuardar={n => { poner({ ...config, anticipos: { ...(config.anticipos || {}), cuotas: n } }, `Anticipos mayores que el líquido: ${n === 1 ? 'en una cuota' : `en ${n} cuotas`}`); setEditandoCuotas(false) }} />}
      {editandoTope && <VentanaTope tope={config.tope} onCerrar={() => setEditandoTope(false)} onGuardar={t => { poner({ ...config, tope: t }, t.activo === false ? 'Tope desactivado' : `Tope: ${String(t.pct).replace('.', ',')} %`); setEditandoTope(false) }} />}
    </Carpeta>
  )
}

/* NUEVA CATEGORÍA O RENOMBRAR UNA PROPIA (05/11/2026, Israel: «el tema de agregar categoría no me
   gusta»). En una ventana, como las demás filas de esta pantalla: el nombre, y para una nueva, el
   lugar en el orden del tope con el orden completo a la vista y la nueva marcada. Dice dónde cae en
   la descarga estándar y en la hoja de revisión. */
function VentanaCategoria({ cats, categoria, onCerrar, onGuardar }) {
  const nueva = !!categoria.nueva
  const [nombre, setNombre] = useState(nueva ? '' : categoria.nombre)
  const otros = cats.findIndex(c => c.id === 'otros')
  const [lugar, setLugar] = useState((otros >= 0 ? otros : cats.length) + 1)
  const limpio = nombre.trim()
  const repetida = cats.some(c => c.id !== categoria.id && sinTildes(c.nombre) === sinTildes(limpio))
  const falta = !limpio ? 'Escriba el nombre' : repetida ? 'Ya hay una categoría con ese nombre' : !nueva && limpio === categoria.nombre ? 'El nombre es el mismo' : null
  const orden = nueva ? [...cats.slice(0, lugar - 1), { id: '·nueva', nombre: limpio || 'Nueva categoría' }, ...cats.slice(lugar - 1)] : cats
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label={nueva ? 'Nueva categoría' : 'Renombrar la categoría'} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{nueva ? 'Nueva categoría' : `Renombrar «${categoria.nombre}»`}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <label className="bc-campo">
            <span>Nombre</span>
            <input autoFocus value={nombre} maxLength={40} onChange={e => setNombre(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !falta) onGuardar({ nombre: limpio, lugar }) }} />
            <small>{repetida ? <b className="dc-mal">Ya hay una categoría con ese nombre.</b> : 'Por ejemplo: Cooperativa, Sindicato, Seguro de vida.'}</small>
          </label>
          {nueva && (
            <div className="bc-campo">
              <span>Lugar al aplicar el tope</span>
              <select value={lugar} onChange={e => setLugar(Number(e.target.value))}>
                {cats.map((c, i) => <option key={c.id} value={i + 1}>Antes de «{c.nombre}» (lugar {i + 1})</option>)}
                <option value={cats.length + 1}>Al final (lugar {cats.length + 1})</option>
              </select>
              <small>Cuando los descuentos de una persona pasan el tope, se aplican en este orden y lo que no entra pasa al mes siguiente. Se puede cambiar después arrastrando la fila.</small>
              <ol className="dc-orden-prev">
                {orden.map(c => <li key={c.id} className={c.id === '·nueva' ? 'on' : ''}><i style={{ background: c.id === '·nueva' ? 'var(--text-heading)' : colorCat(c.id) }} />{c.nombre}{c.id === '·nueva' && <small>nueva</small>}</li>)}
              </ol>
            </div>
          )}
          <div className="dc-aviso ok"><Info size={15} /><span>{nueva ? 'En la hoja de revisión tiene su propia columna. En la descarga estándar cae en «Otros descuentos», que es la columna que la ley tiene para lo que no es préstamo, seguro ni faltas.' : 'Los descuentos que ya la usan siguen en ella, con el nombre nuevo.'}</span></div>
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{repetida ? '' : falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ nombre: limpio, lugar })}><Check size={14} /> {nueva ? 'Crear categoría' : 'Guardar el nombre'}</button>
        </div>
      </div>
    </div>
  )
}

/* El lugar se escribe y se aplica al salir del campo o con Enter. */
function LugarInput({ valor, max, nombre, onCambio }) {
  const [v, setV] = useState(String(valor))
  const [antes, setAntes] = useState(valor)
  if (antes !== valor) { setAntes(valor); setV(String(valor)) }
  const aplicar = () => { const n = parseInt(v, 10); if (n >= 1 && n <= max && n !== valor) onCambio(n); else setV(String(valor)) }
  return <input className="dc-lugar" type="number" min="1" max={max} value={v} aria-label={`Lugar de ${nombre}`} onChange={e => setV(e.target.value)} onBlur={aplicar} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />
}

/* CAMBIAR EL TOPE: un salto grande (más de 5 puntos) pide marcar que se revisó (el error de dedo). */
function VentanaTope({ tope, onCerrar, onGuardar }) {
  const [activo, setActivo] = useState(tope.activo !== false)
  const [pct, setPct] = useState(String(tope.pct))
  const [revisado, setRevisado] = useState(false)
  const n = Number(String(pct).replace(',', '.'))
  const salto = activo && Math.abs(n - Number(tope.pct)) > 5
  const falta = activo && !(n > 0 && n <= 100) ? 'El tope va entre 1 y 100 %' : salto && !revisado ? 'Marque que revisó el número' : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal pl-modal-sm" role="dialog" aria-modal="true" aria-label="Tope de los descuentos de la empresa" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Tope de los descuentos de la empresa</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <Interruptor activo={activo} onCambio={setActivo} titulo="Aplicar un tope" ayuda="Sin tope, los descuentos de la empresa se aplican enteros, aunque dejen el líquido muy bajo." />
          {activo && <label className="bc-campo corto"><span>Tope al mes (% del total ganado)</span><input type="number" min="1" max="100" step="0.5" value={pct} onChange={e => { setPct(e.target.value); setRevisado(false) }} autoFocus /></label>}
          {salto && <label className="dc-revisado"><input type="checkbox" checked={revisado} onChange={e => setRevisado(e.target.checked)} /> Revisé el número: pasa de {String(tope.pct).replace('.', ',')} % a {String(n).replace('.', ',')} %</label>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ activo, pct: activo ? n : Number(tope.pct) })}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}


/* EN CUÁNTAS CUOTAS SE RECUPERA LO ADELANTADO QUE NO ALCANZÓ (03/11/2026). */
function VentanaCuotas({ cuotas, onCerrar, onGuardar }) {
  const [v, setV] = useState(String(cuotas))
  const n = parseInt(v, 10)
  const falta = !(n >= 1 && n <= 12) ? 'Entre 1 y 12 cuotas' : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal pl-modal-sm" role="dialog" aria-modal="true" aria-label="Anticipos mayores que el líquido" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Anticipos mayores que el líquido</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <label className="bc-campo corto"><span>Se recupera en (cuotas)</span><input type="number" min="1" max="12" step="1" value={v} onChange={e => setV(e.target.value)} autoFocus /><small>Desde la planilla del mes siguiente. Si una cuota no entra en el tope, lo que falta se suma a la siguiente.</small></label>
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar(n)}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* EL INTERÉS DE FÁBRICA (03/11/2026, P3): la forma y la tasa, con el ejemplo de Bs 5.000 en 6 cuotas
   para ver la diferencia entre las dos formas antes de guardar. */
function VentanaInteres({ interes, onCerrar, onGuardar }) {
  const [forma, setForma] = useState(interes.forma)
  const [tasa, setTasa] = useState(String(interes.tasa))
  const t = Number(String(tasa).replace(',', '.'))
  const falta = forma !== 'no' && !(t > 0 && t <= 20) ? 'La tasa va entre 0 y 20 %' : null
  const ej = { capital: 5000, cuotas: 6, desde: '2027-01', pagos: [], interes: { forma, tasa: t } }
  const plan = !falta && forma !== 'no' ? cronograma(ej) : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Interés de los préstamos" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Interés de los préstamos</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <div className="bc-campo"><span>¿La empresa cobra interés?</span><Segmentado opciones={[{ id: 'no', label: 'No' }, { id: 'unaVez', label: 'Una vez' }, { id: 'mensual', label: 'Mensual' }]} valor={forma} onCambio={setForma} />
            <small>{forma === 'no' ? 'Los préstamos se devuelven sin interés.' : forma === 'unaVez' ? 'El % se calcula una sola vez sobre el capital y se reparte en las cuotas.' : 'Cada mes se cobra el % de lo que todavía se debe, con cuota fija, como un banco.'}</small></div>
          {forma !== 'no' && <label className="bc-campo corto"><span>Tasa de fábrica (%{forma === 'mensual' ? ' al mes' : ''})</span><input type="number" min="0" max="20" step="0.1" value={tasa} onChange={e => setTasa(e.target.value)} autoFocus /></label>}
          {plan && <div className="dc-aviso ok"><Check size={15} /><span>Un préstamo de Bs 5.000 en 6 cuotas: cuota de Bs {bs(plan[0].cuota)} y Bs {bs(interesTotal(ej))} de interés en total.</span></div>}
          {forma === 'mensual' && t >= 2 && <div className="dc-aviso"><Check size={15} /><span>Un {String(t).replace('.', ',')} % mensual es cerca del {Math.round(t * 12)} % al año. Revise que sea la política de la empresa.</span></div>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ forma, tasa: forma === 'no' ? interes.tasa : t })}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* LA CADENA DE APROBACIÓN DE PRÉSTAMOS Y ANTICIPOS (03/11/2026, P4): de 0 a N pasos. Cada paso es el
   jefe inmediato (del organigrama) o una o más cuentas, de las que cualquiera alcanza. */
function VentanaCadena({ cadena, users, onCerrar, onGuardar }) {
  const [con, setCon] = useState(cadena.pasos.length > 0)
  const [pasos, setPasos] = useState(() => (cadena.pasos.length ? cadena.pasos : [{ id: 'p1', tipo: 'jefe', nombre: 'Jefe inmediato', personas: [] }, { id: 'p2', tipo: 'cuentas', nombre: 'Recursos Humanos', personas: [] }]))
  const cuentas = users.filter(u => !u.mobile)
  const cambiar = (i, cambio) => setPasos(prev => prev.map((x, j) => (j === i ? { ...x, ...cambio } : x)))
  const alternar = (i, id) => setPasos(prev => prev.map((x, j) => (j === i ? { ...x, personas: x.personas.includes(id) ? x.personas.filter(y => y !== id) : [...x.personas, id] } : x)))
  const falta = !con ? null : !pasos.length ? 'Agregue al menos un paso' : pasos.some(x => !x.nombre.trim()) ? 'Cada paso necesita un nombre' : pasos.some(x => x.tipo === 'cuentas' && !x.personas.length) ? 'Elija quién aprueba cada paso de personas' : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Aprobación de préstamos y anticipos" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Aprobación de préstamos y anticipos</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <Segmentado opciones={[{ id: 'sin', label: 'Sin aprobación' }, { id: 'con', label: 'Con aprobación' }]} valor={con ? 'con' : 'sin'} onCambio={v => setCon(v === 'con')} />
          {!con && <small className="bc-tenue">Lo que registra el área de planillas queda aprobado: el préstamo se descuenta desde su primera cuota.</small>}
          {con && pasos.map((x, i) => (
            <div key={x.id} className="aq-paso-ed">
              <div className="dc-dos">
                <label className="bc-campo"><span>Paso {i + 1}</span><select value={x.tipo} onChange={e => cambiar(i, { tipo: e.target.value })}>{Object.entries(TIPOS_PASO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label className="bc-campo"><span>Nombre del paso</span><input value={x.nombre} onChange={e => cambiar(i, { nombre: e.target.value })} maxLength={40} /></label>
              </div>
              {x.tipo === 'jefe'
                ? <small className="bc-tenue">El jefe de cada persona según el organigrama. Si no tiene jefe, el paso se salta.</small>
                : <div className="aq-cuentas">{cuentas.map(u => <label key={u.id}><input type="checkbox" checked={x.personas.includes(u.id)} onChange={() => alternar(i, u.id)} /> {u.name}</label>)}<small className="bc-tenue">Cualquiera de las elegidas alcanza.</small></div>}
              <button type="button" className="bc-link-x" onClick={() => setPasos(prev => prev.filter((_, j) => j !== i))}><Trash2 size={13} /> Quitar el paso</button>
            </div>
          ))}
          {con && <button type="button" className="pl-btn-cancel" style={{ alignSelf: 'flex-start' }} onClick={() => setPasos(prev => [...prev, { id: `p${Date.now().toString(36)}`, tipo: 'cuentas', nombre: '', personas: [] }])}><Plus size={14} /> Agregar paso</button>}
          {con && <small className="bc-tenue">Corre para los préstamos y anticipos que se registren desde ahora. Los que ya están en camino siguen con su cadena.</small>}
        </div>
        <div className="pl-modal-footer">
          <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{falta || ''}</span>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ pasos: con ? pasos.map(x => ({ ...x, nombre: x.nombre.trim(), personas: x.tipo === 'cuentas' ? x.personas : [] })) : [] })}><Check size={14} /> Guardar</button>
        </div>
      </div>
    </div>
  )
}

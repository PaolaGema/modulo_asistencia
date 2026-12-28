import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Banknote, CalendarDays, ChartLine, Check, ChevronLeft, ClipboardPen, FileCheck, Paperclip, Power, Search, Users } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { personasDelBono, mesDeReferencia, repartoDeCarga, responsablesDe } from '../../data/remuneracion/bonosEmpresa'
import { CALCULOS_DESCUENTO, descuentoNuevo, normalizarDescuento, faltaEnDescuento } from '../../data/remuneracion/descuentosEmpresa'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { useArea, useDescuentosEmpresa, useIndividuales, usePeriodos, usePrestamos } from './useRemuneracion'
import { Paginacion, Persona, bs, num, sinTildes, textoRegla, textoVigencia, pisoDeMeses, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { Bloque, BloqueCarga, BloqueCuando, BloqueQuien, Interruptor } from './EditorBono'
import { ConceptoContext, CONCEPTO_DESCUENTO } from './concepto'
import { ACEPTA_RESPALDO, SelectorCategoria, leerAdjunto, lugarTxt, useCategorias, usosDeCategorias } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import { VentanaConfirmar } from './confirmar'
import { SubirLista, useListaExcel } from './subirLista'
import { CrearPorPasos, FilaRevisar, Opciones, faltasPorPaso, useEnPasos } from './pasos'
import './remuneracion.css'

/* DESCUENTOS › UN DESCUENTO, PARA CREARLO O EDITARLO (20/10/2026).

   La misma pantalla que un bono (HTML «Descuentos · Ejemplo de diseño», v1 a v4):
     1 · Qué descuento es   nombre, descripción, CATEGORÍA (selector con buscador, v4–v5),
                            fijo o variable, y el monto
     2 · Cuándo corre       igual que en los bonos
     3 · A quién le toca    igual que en los bonos: con Organización (v2)
     4 · Quién carga        solo en los variables: igual que en los bonos
       · Respaldo           en los fijos: la autorización firmada de cada persona. Sin ella, a esa
                            persona no se le descuenta
   «Así queda» dice además en qué lugar del orden del tope entra. */

export default function EditorDescuento() {
  return <ConceptoContext.Provider value={CONCEPTO_DESCUENTO}><Editor /></ConceptoContext.Provider>
}

function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const { setDirty, setSaveHandler, setTextos, guardNavigate } = useUnsavedChanges()
  const area = useArea()
  const [descuentos, setDescuentos] = useDescuentosEmpresa()
  const [individuales] = useIndividuales()
  const [prestamos] = usePrestamos()
  const [periodos] = usePeriodos()
  const ctx = usePersonasConUbicacion()
  const { items, porId, organigrama } = ctx
  const { cats, config } = useCategorias()
  const ref = mesDeReferencia(periodos)
  const { piso, ultimoAprobado } = pisoDeMeses(periodos, ref)
  const existente = id && id !== 'nuevo' ? descuentos.find(x => x.id === id) : null
  const [d, setD] = useState(() => (existente ? JSON.parse(JSON.stringify(existente)) : { ...descuentoNuevo(), vigencia: { tipo: 'siempre', desde: piso, hasta: '' } }))
  const [tocado, setTocado] = useState(false)
  const [paso, setPaso] = useState('que') // al crear, se va por pasos (24/12/2026)
  const [confirmarEstado, setConfirmarEstado] = useState(false) // desactivar o activar: pide confirmar
  /* ¿HAY CAMBIOS DE VERDAD? (11/11/2026): tocó algo y no lo dejó igual que lo guardado. Solo
     mirando no hay nada que guardar: el botón dice «Sin cambios», apagado, y guardar no anota un
     «Editó el descuento» vacío en el historial. */
  const conCambios = tocado && (!existente || JSON.stringify(d) !== JSON.stringify(existente))
  useEffect(() => { setDirty(conCambios); return () => setDirty(false) }, [conCambios, setDirty])
  /* SALIR CON CAMBIOS SIN GUARDAR (11/11/2026): el aviso de siempre —el mismo que al irse por el
     menú—, en usted y sobre este descuento. Su «Guardar y salir» ahora guarda de verdad: antes esta
     pantalla no le decía cómo, y salía sin guardar. */
  useEffect(() => {
    setTextos({ titulo: 'Cambios sin guardar', texto: 'Cambió este descuento y todavía no lo guardó. ¿Qué quiere hacer?', guardar: 'Guardar y salir', descartar: 'Salir sin guardar', quedarse: 'Seguir editando' })
    return () => { setSaveHandler(null); setTextos(null) }
  }, [setSaveHandler, setTextos])


  const cambiar = cambio => { setTocado(true); setD(prev => normalizarDescuento({ ...prev, ...cambio })) }
  const lista = useListaExcel(d, cambiar, currentUser.name)
  const gente = personasDelBono(d, items, porId)
  const falta = faltaEnDescuento(d, gente.length, area)
  const cat = cats.find(c => c.id === d.categoria) || cats.find(c => c.id === 'otros')
  const sinRespaldo = d.calculo === 'fijo' && d.pideRespaldo ? gente.filter(it => !d.respaldos?.[it.persona.id]).length : 0
  const usos = usosDeCategorias(descuentos, individuales, prestamos)

  /* EL HISTORIAL DICE QUÉ CAMBIÓ DEL RESPALDO (11/11/2026, «error de dedo»): dejar de pedir la
     autorización hace que se descuente a quien no firmó; quitar una, que se le deje de descontar.
     Y al volver al catálogo, el aviso trae «Deshacer» con el descuento como estaba. */
  // `salir` en falso: guarda desde el aviso de «Cambios sin guardar», que se encarga de salir.
  function guardar(salir = true) {
    if (existente && !conCambios) return
    const { que, detalle: delRespaldo } = existente ? cambiosDeRespaldo(existente, d, gente) : { que: 'Creó el descuento', detalle: [] }
    const detalle = [...delRespaldo, ...(lista.detalle(existente) || [])]
    const evento = { cuando: ahora(), quien: currentUser.name, que, ...(detalle.length ? { detalle } : {}) }
    const limpio = { ...d, nombre: d.nombre.trim(), descripcion: (d.descripcion || '').trim(), historial: [evento, ...(d.historial || [])] }
    setDescuentos(prev => (existente ? prev.map(x => (x.id === d.id ? limpio : x)) : [...prev, limpio]))
    setDirty(false); setTocado(false)
    const estado = existente ? { state: { deshacerDescuento: { id: d.id, nombre: limpio.nombre, que, antes: existente } } } : undefined
    if (salir) setTimeout(() => navigate('/remuneracion/descuentos/catalogo', estado), 0)
  }
  /* DESACTIVAR O ACTIVAR PIDE CONFIRMAR (11/11/2026): deja de descontarse —o vuelve a
     descontarse— a todas sus personas desde la próxima planilla. Queda en el historial y el
     catálogo ofrece «Deshacer». Los cambios sin guardar de la pantalla se descartan, y lo dice. */
  function alternar() {
    const activo = existente.estado === 'activo'
    const que = activo ? 'Desactivó el descuento' : 'Activó el descuento'
    const evento = { cuando: ahora(), quien: currentUser.name, que, detalle: [`${activo ? 'Deja de descontarse' : 'Vuelve a descontarse'} a ${gente.length === 1 ? '1 persona' : `${gente.length} personas`} desde la próxima planilla`] }
    setDescuentos(prev => prev.map(x => (x.id === existente.id ? { ...x, estado: activo ? 'inactivo' : 'activo', historial: [evento, ...(x.historial || [])] } : x)))
    setDirty(false); setTocado(false); setConfirmarEstado(false)
    setTimeout(() => navigate('/remuneracion/descuentos/catalogo', { state: { deshacerDescuento: { id: existente.id, nombre: existente.nombre, que, antes: existente } } }), 0)
  }
  const ctxRegla = { items, porId, organigrama, criterios: ctx.criterios }

  /* Con lo de este dibujo: si falta algo, «Guardar y salir» no sale y se queda para completarlo.
     Va después de todo lo que usa y antes del «no existe», para que el gancho no sea condicional. */
  useEffect(() => { setSaveHandler(() => (falta ? 'diferido' : guardar(false))) })

  if (id && id !== 'nuevo' && !existente) {
    return <div className="content-scroll"><p>Ese descuento no existe. <button className="bc-link" onClick={() => navigate('/remuneracion/descuentos/catalogo')}>Volver al catálogo</button></p></div>
  }
  // «Desde un Excel» (08/12/2026): en pantalla entera, sin perder lo que se está editando.
  if (lista.subiendo) return <SubirLista {...lista.props(d.nombre, ctx, gente)} />

  if (!existente) {
    const f = faltasPorPaso(d, gente.length, (x, n) => faltaEnDescuento(x, n, area), piso)
    const variable = d.calculo === 'mes'
    const salir = () => guardNavigate(() => navigate('/remuneracion/descuentos/catalogo'))
    const responsables = variable ? responsablesDe(repartoDeCarga(d, gente, organigrama)).length : 0
    const verTotal = !variable && gente.length > 0 && !f.quien
    const monto = Number(d.monto) || 0
    const pasos = [
      { id: 'que', titulo: 'El descuento', falta: f.que, contenido: <BloqueQueDescuento d={d} cambiar={cambiar} cat={cat} cats={cats} usos={usos} /> },
      { id: 'cuando', titulo: 'Cuándo se descuenta', falta: f.cuando, contenido: <BloqueCuando b={d} cambiar={cambiar} piso={piso} ultimoAprobado={ultimoAprobado} /> },
      { id: 'quien', titulo: 'A quiénes', falta: f.quien, contenido: <BloqueQuien b={d} cambiar={cambiar} ctx={ctx} gente={gente} lista={lista} /> },
      variable
        ? { id: 'carga', titulo: 'Quién carga los montos', falta: f.carga, contenido: <BloqueCarga b={d} cambiar={cambiar} ctx={ctx} gente={gente} per={ref} /> }
        : { id: 'respaldo', titulo: 'Autorización', falta: null, contenido: <BloqueRespaldo d={d} cambiar={cambiar} gente={gente} /> },
      { id: 'revisar', titulo: 'Revisar', falta: f.todo, contenido: (
        <Bloque titulo="Revise antes de crear">
          <div>
            <FilaRevisar icono={Banknote} titulo="El descuento" onCambiar={() => setPaso('que')}>
              <b>{d.nombre.trim()} · {variable ? 'variable, se carga cada mes' : `Bs ${bs(monto)} fijo al mes, sin prorrateo`}</b>
              <small>{cat.nombre} · columna «{cat.columna}»{d.descripcion?.trim() ? ` · ${d.descripcion.trim()}` : ''}</small>
            </FilaRevisar>
            <FilaRevisar icono={CalendarDays} tono="a" titulo="Cuándo se descuenta" onCambiar={() => setPaso('cuando')}><b>{textoVigencia(d.vigencia, { largo: true })}</b></FilaRevisar>
            <FilaRevisar icono={Users} tono="m" titulo="A quiénes" onCambiar={() => setPaso('quien')}><b>{num(gente.length)} {gente.length === 1 ? 'persona' : 'personas'}</b><small>{d.asignacion.modo === 'nombre' ? textoRegla(d, ctxRegla, { corto: true }).replace(/ o (?=[^,]*$)/, ' y ') : textoRegla(d, ctxRegla, { corto: true })}</small></FilaRevisar>
            {variable ? (
              <FilaRevisar icono={ClipboardPen} tono="n" titulo="Quién carga los montos" onCambiar={() => setPaso('carga')}>
                <b>{d.carga.modo === 'rrhh' ? `Solo ${area.por}` : `${responsables} ${responsables === 1 ? 'responsable' : 'responsables'}`}, hasta el día {d.carga.diaLimite}</b>
                {d.carga.modo === 'responsables' && <small>Al enviar: {[d.carga.pideRespaldo && 'con respaldo firmado', d.carga.aprobacion.activa && `aprueba ${items.find(it => it.persona.id === d.carga.aprobacion.personaId)?.persona.name || 'un superior'}`].filter(Boolean).join(' y ') || 'sin controles extra'}</small>}
              </FilaRevisar>
            ) : (
              <FilaRevisar icono={FileCheck} tono="n" titulo="Autorización firmada" onCambiar={() => setPaso('respaldo')}>
                <b>{d.pideRespaldo ? 'Se pide' : 'No se pide'}</b>
                {d.pideRespaldo && <small>{sinRespaldo ? `${sinRespaldo === 1 ? 'Falta 1' : `Faltan ${num(sinRespaldo)}`}. ${sinRespaldo === 1 ? 'A esa persona no se le descuenta' : 'A esas personas no se les descuenta'} hasta adjuntarla.` : 'Están todas.'}</small>}
              </FilaRevisar>
            )}
          </div>
        </Bloque>
      ) },
    ]
    return (
      <div className="content-scroll">
        <button type="button" className="bc-volver" onClick={salir}><ChevronLeft size={15} /> Catálogo de descuentos</button>
        <div className="pl-header" style={{ marginTop: 4 }}>
          <div>
            <h1 className="pl-title">Nuevo descuento</h1>
            <p className="pl-subtitle">Para un grupo: se crea una vez y sale solo en cada planilla mientras esté vigente.</p>
          </div>
        </div>
        <CrearPorPasos pasos={pasos} actual={paso} onIr={setPaso} onCancelar={salir} onCrear={() => guardar()} textoCrear="Crear descuento" lado={<>
          <h2>Así se verá en la boleta</h2>
          <p>En los descuentos de cada colaborador</p>
          <div className="ps-boleta">
            <b>Descuentos del mes</b>
            <div className="on"><span>{d.nombre.trim() || 'Este descuento'}</span><span>{variable ? 'según el mes' : bs(monto)}</span></div>
          </div>
          {!variable && <div className="ps-costo">
            <span>{verTotal ? `Se descuenta al mes a ${num(gente.length)} ${gente.length === 1 ? 'persona' : 'personas'}` : 'Se descuenta por persona al mes'}</span>
            <b><em>Bs</em> {bs(verTotal ? monto * (gente.length - sinRespaldo) : monto)}</b>
            {verTotal && sinRespaldo > 0 && <small>{sinRespaldo === 1 ? 'sin contar a 1 persona' : `sin contar a ${num(sinRespaldo)} personas`} sin autorización</small>}
          </div>}
          <p className="ps-orden"><b>{config.tope.activo === false ? 'Sin tope activo; si se activa, entra' : `Entra al tope del ${config.tope.pct} %`}: {lugarTxt(cat.lugar)} en el orden</b>{cats.slice(0, 4).map(c => c.id === cat.id ? `[${c.nombre}]` : c.nombre).join(' → ')}{cats.length > 4 ? ' → …' : ''}. Se cambia en Configuración › Descuentos.</p>
        </>} />
      </div>
    )
  }

  return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate('/remuneracion/descuentos/catalogo')}><ChevronLeft size={15} /> Catálogo de descuentos</button>
      <div className="pl-header" style={{ marginTop: 4 }}>
        <div>
          <h1 className="pl-title">{existente ? existente.nombre : 'Nuevo descuento'}</h1>
          <p className="pl-subtitle">{existente ? 'Editar el descuento. Los cambios corren desde la próxima vez que se genere o recalcule la planilla.' : 'Para un grupo: se crea una vez y sale solo en cada planilla mientras esté vigente.'}</p>
        </div>
        {existente?.estado === 'inactivo' && <span className="rm-chip anulada">Desactivado</span>}
      </div>

      <div className="bc-form">
        <div className="bc-form-col">
          <BloqueQueDescuento d={d} cambiar={cambiar} cat={cat} cats={cats} usos={usos} />
          <BloqueCuando b={d} cambiar={cambiar} piso={piso} ultimoAprobado={ultimoAprobado} />
          <BloqueQuien b={d} cambiar={cambiar} ctx={ctx} gente={gente} lista={lista} />
          {d.calculo === 'mes'
            ? <BloqueCarga b={d} cambiar={cambiar} ctx={ctx} gente={gente} per={ref} />
            : <BloqueRespaldo d={d} cambiar={cambiar} gente={gente} />}
        </div>

        <aside className="bc-asi">
          <span className="bc-ojo">{existente && !conCambios ? 'Así está' : 'Así queda'}</span>
          <h3>{d.nombre.trim() || 'Descuento sin nombre'}</h3>
          {d.descripcion?.trim() && <p className="bc-asi-desc">{d.descripcion.trim()}</p>}
          <dl>
            <dt>Categoría</dt><dd>{cat.nombre} · columna «{cat.columna}»</dd>
            <dt>Cálculo</dt><dd>{d.calculo === 'fijo' ? `Bs ${bs(Number(d.monto) || 0)} fijo al mes, sin prorrateo` : 'Variable, se carga cada mes'}</dd>
            <dt>Vigencia</dt><dd>{textoVigencia(d.vigencia, { largo: true })}</dd>
            <dt>Personas</dt><dd>{num(gente.length)} · {textoRegla(d, ctxRegla, { corto: true })}</dd>
            {d.calculo === 'mes' && <><dt>Carga</dt><dd>{d.carga.modo === 'rrhh' ? `Solo ${area.por}` : (n => `${n} ${n === 1 ? 'responsable' : 'responsables'}`)(responsablesDe(repartoDeCarga(d, gente, organigrama)).length)}, hasta el día {d.carga.diaLimite}</dd></>}
            {d.calculo === 'fijo' && <><dt>Respaldo</dt><dd>{d.pideRespaldo ? <>Pide autorización firmada{sinRespaldo ? <span className="dc-falta-amb"> · {sinRespaldo === 1 ? 'falta 1' : `faltan ${sinRespaldo}`}</span> : ' · están todas'}</> : 'No se pide'}</dd></>}
          </dl>
          <div className="bc-costo">
            <span>{config.tope.activo === false ? 'Sin tope activo; si se activa, entra' : `Entra al tope del ${config.tope.pct} %`}</span>
            <b>{lugarTxt(cat.lugar)} en el orden</b>
            <small>{cats.slice(0, 4).map(c => c.id === cat.id ? `[${c.nombre}]` : c.nombre).join(' → ')}{cats.length > 4 ? ' → …' : ''}. Se cambia en Configuración › Descuentos.</small>
          </div>
          <button className="pl-btn-save bc-ancho" disabled={!!falta || (existente && !conCambios)} onClick={() => guardar()}>{existente && !conCambios ? 'Sin cambios' : <><Check size={14} /> {existente ? 'Guardar cambios' : 'Guardar descuento'}</>}</button>
          {/* Sin cambios, es volver; con cambios, pregunta antes de perderlos (11/11/2026). */}
          <button className="pl-btn-cancel bc-ancho" onClick={() => (conCambios ? guardNavigate(() => navigate('/remuneracion/descuentos/catalogo')) : navigate('/remuneracion/descuentos/catalogo'))}>{conCambios ? 'Descartar los cambios' : 'Volver al catálogo'}</button>
          <p className={`bc-asi-nota${falta ? ' falta' : ''}`}>{existente && !conCambios
            ? 'Está como se guardó. Cuando cambie algo, se guarda desde aquí.'
            : falta || 'Listo para guardar. Corre desde la próxima vez que se genere o recalcule la planilla.'}</p>
          {existente && (
            <div className="bc-asi-pie">
              {d.historial?.length > 0 && <span>Último cambio: {d.historial[0].que.toLowerCase()} · {d.historial[0].quien} · {fechaHora(d.historial[0].cuando)}</span>}
              <button type="button" className="bc-link-x" onClick={() => setConfirmarEstado(true)}><Power size={13} /> {existente.estado === 'activo' ? 'Desactivar el descuento' : 'Activarlo de nuevo'}</button>
            </div>
          )}
        </aside>
      </div>
      {confirmarEstado && existente && (existente.estado === 'activo' ? (
        <VentanaConfirmar titulo={`¿Desactivar «${existente.nombre}»?`} no="Dejarlo activo" si="Desactivar" onNo={() => setConfirmarEstado(false)} onSi={alternar}>
          <p>Desde la próxima planilla <b>no se le descuenta a nadie</b>: {gente.length === 1 ? '1 persona' : `${num(gente.length)} personas`}{existente.calculo === 'fijo' ? `, Bs ${bs(Number(existente.monto) || 0)} a cada una` : ''}.</p>
          <p className="dc-conf-nota">Las planillas ya aprobadas no cambian. Se puede activar de nuevo cuando quiera.{conCambios ? ' Los cambios sin guardar de esta pantalla se descartan.' : ''}</p>
        </VentanaConfirmar>
      ) : (
        <VentanaConfirmar titulo={`¿Activar «${existente.nombre}» de nuevo?`} no="Dejarlo desactivado" si="Activarlo" peligro={false} onNo={() => setConfirmarEstado(false)} onSi={alternar}>
          <p>Desde la próxima planilla <b>se les vuelve a descontar</b> a {gente.length === 1 ? '1 persona' : `${num(gente.length)} personas`}{existente.calculo === 'fijo' ? `, Bs ${bs(Number(existente.monto) || 0)} a cada una` : ''}.</p>
          {conCambios && <p className="dc-conf-nota">Los cambios sin guardar de esta pantalla se descartan.</p>}
        </VentanaConfirmar>
      ))}
    </div>
  )
}

/* ── 1 · QUÉ DESCUENTO ES ───────────────────────────────────────────────────────────────────────── */
function BloqueQueDescuento({ d, cambiar, cat, cats, usos }) {
  const enPasos = useEnPasos()
  return (
    <Bloque n={1} titulo="Qué descuento es" pregunta={false}>
      <label className="bc-campo">
        <span>{enPasos ? '¿Cómo se llama el descuento?' : 'Nombre'}</span>
        <input value={d.nombre} onChange={e => cambiar({ nombre: e.target.value })} placeholder="Por ejemplo: Seguro de salud, Cooperativa, Uniformes" autoFocus={!d.nombre} />
      </label>
      <label className="bc-campo">
        <span className="bc-lbl-fila"><span>Descripción <em>opcional</em></span><span className="bc-contador">{(d.descripcion || '').length} / 300</span></span>
        <textarea rows={2} maxLength={300} value={d.descripcion || ''} onChange={e => cambiar({ descripcion: e.target.value })} placeholder="Para qué es, quién lo autorizó o a dónde va el dinero" />
      </label>
      <div className="bc-campo">
        <span>Categoría</span>
        <SelectorCategoria valor={d.categoria} onCambio={c => cambiar({ categoria: c })} sin={['prestamos']} usos={usos} />
        <small>Va a «{cat.columna}» en la descarga estándar y es la {lugarTxt(cat.lugar)} de {cats.length} en el orden del tope.{!cat.base && ' Es propia: en la hoja del paso 3 tiene su columna.'} Los préstamos se crean en su pantalla.</small>
      </div>
      <div className="bc-campo">
        <span>{enPasos ? '¿Cómo se descuenta?' : 'Cómo se calcula'}</span>
        <Opciones aria="Cómo se descuenta" opciones={Object.entries(CALCULOS_DESCUENTO).map(([k, c]) => ({ id: k, label: c.label, ...(k === 'fijo' ? { ayuda: 'El mismo monto cada mes', icono: Banknote, tono: 'v' } : { titulo: 'Cambia cada mes', ayuda: 'El monto se carga mes a mes', icono: ChartLine, tono: 'm' }) }))} valor={d.calculo} onCambio={k => cambiar({ calculo: k })} />
        <small>{CALCULOS_DESCUENTO[d.calculo].ayuda}</small>
      </div>
      {d.calculo === 'fijo' && (
        <label className="bc-campo corto"><span>{enPasos ? '¿Cuánto al mes? (Bs)' : 'Monto al mes (Bs)'}</span><input type="number" min="0" step="0.01" value={d.monto} onChange={e => cambiar({ monto: e.target.value })} placeholder="150" /></label>
      )}
    </Bloque>
  )
}

/* ── 4 · RESPALDO (los fijos) ─────────────────────────────────────────────────────────────────────
   La autorización del trabajador para descontarle, una por persona. Mientras falte, a esa persona
   no se le descuenta (el cálculo lo dice en su fórmula). */
function BloqueRespaldo({ d, cambiar, gente }) {
  const [confirmar, setConfirmar] = useState(null) // { tipo: 'apagar' } | { tipo: 'quitar', persona }
  const [filtro, setFiltro] = useState('faltan')
  const [busca, setBusca] = useState('')
  const [para, setPara] = useState(null)
  const archivo = useRef(null)
  const faltan = gente.filter(it => !d.respaldos?.[it.persona.id])
  const base = filtro === 'faltan' ? faltan : gente
  const lista = base.filter(it => !busca || sinTildes(it.persona.name).includes(sinTildes(busca)))
  const pag = usePaginado(lista, 8, `${filtro}|${busca}`)
  async function adjuntar(e) {
    const f = e.target.files?.[0]
    if (f && para) cambiar({ respaldos: { ...(d.respaldos || {}), [para]: await leerAdjunto(f) } })
    e.target.value = ''
    setPara(null)
  }
  return (
    <Bloque n={4} titulo="Respaldo" pregunta="¿Pide autorización firmada?" cuenta={d.pideRespaldo ? (faltan.length ? `${faltan.length === 1 ? 'falta' : 'faltan'} ${faltan.length}` : 'completo') : undefined} tono={d.pideRespaldo && faltan.length ? 'ambar' : undefined}>
      {/* APAGARLO PIDE CONFIRMAR (11/11/2026): desde la próxima planilla se le descuenta también a
          quien no firmó. Encenderlo no: protege. */}
      <Interruptor activo={!!d.pideRespaldo} onCambio={v => (v || !gente.length ? cambiar({ pideRespaldo: v }) : setConfirmar({ tipo: 'apagar' }))} titulo="Pide respaldo firmado"
        ayuda="La autorización del trabajador para descontarle: PDF, imagen (foto o escaneo) o Word. Se adjunta a cada persona; mientras falte, a esa persona no se le descuenta." />
      {d.pideRespaldo && gente.length > 0 && (<>
        {faltan.length > 0 && <div className="bc-alerta" style={{ margin: 0 }}><AlertTriangle size={15} /><span><b>{faltan.length === 1 ? 'Falta 1 autorización' : `Faltan ${num(faltan.length)} autorizaciones`}</b> de las {num(gente.length)}. {faltan.length === 1 ? 'Mientras falte, a esa persona no se le descuenta.' : 'Mientras falten, a esas personas no se les descuenta.'}</span></div>}
        <div className="bc-barra" style={{ margin: 0 }}>
          <div className="bc-filtros">{[['faltan', 'Sin autorización', faltan.length], ['todas', 'Todas', gente.length]].map(([k, t, n]) => <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>)}</div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        <div className="bc-lista">
          {pag.visibles.map(it => {
            const r = d.respaldos?.[it.persona.id]
            return (
              <div key={it.persona.id} className="dc-resp-fila">
                <Persona persona={it.persona} sub={it.puesto?.nombre || it.persona.cargo} />
                {r ? <><Respaldo r={r} /><button type="button" className="bc-link-x" onClick={() => setConfirmar({ tipo: 'quitar', persona: it.persona })}>Quitar</button></>
                  : <button type="button" className="pl-btn-cancel dc-adj-btn" onClick={() => { setPara(it.persona.id); archivo.current?.click() }}><Paperclip size={13} /> Adjuntar</button>}
              </div>
            )
          })}
          {!lista.length && <p className="bc-tenue" style={{ margin: 8 }}>{filtro === 'faltan' ? 'Están todas las autorizaciones.' : 'Nadie con ese nombre.'}</p>}
        </div>
        {pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}
        <input ref={archivo} type="file" accept={ACEPTA_RESPALDO} hidden onChange={adjuntar} />
      </>)}
      {confirmar?.tipo === 'apagar' && (
        <VentanaConfirmar titulo="¿Dejar de pedir la autorización firmada?" no="Seguir pidiéndola" si="Dejar de pedirla"
          onNo={() => setConfirmar(null)} onSi={() => { cambiar({ pideRespaldo: false }); setConfirmar(null) }}>
          <p>Desde la próxima planilla se les descuentan Bs {bs(Number(d.monto) || 0)} a {gente.length === 1 ? 'la persona' : `las ${num(gente.length)} personas`} de este descuento{faltan.length ? <>, <b>también a {faltan.length === 1 ? 'quien no la firmó' : `las ${num(faltan.length)} que no la firmaron`}: {faltan.slice(0, 5).map(it => it.persona.name).join(', ')}{faltan.length > 5 ? ` y ${num(faltan.length - 5)} más` : ''}</b></> : ''}.</p>
          <p className="dc-conf-nota">Las autorizaciones ya adjuntas se guardan. El cambio corre recién al tocar «Guardar cambios».</p>
        </VentanaConfirmar>
      )}
      {confirmar?.tipo === 'quitar' && (
        <VentanaConfirmar titulo={`¿Quitar la autorización de ${confirmar.persona.name}?`} no="Dejarla" si="Quitarla"
          onNo={() => setConfirmar(null)} onSi={() => { const x = { ...d.respaldos }; delete x[confirmar.persona.id]; cambiar({ respaldos: x }); setConfirmar(null) }}>
          <p>Desde la próxima planilla <b>no se le descuentan los Bs {bs(Number(d.monto) || 0)}</b> hasta que se adjunte otra.</p>
          <p className="dc-conf-nota">El cambio corre recién al tocar «Guardar cambios».</p>
        </VentanaConfirmar>
      )}
    </Bloque>
  )
}

/* LO QUE CAMBIÓ DEL RESPALDO, en palabras, para el historial y el aviso. */
function cambiosDeRespaldo(antes, d, gente) {
  const nombre = id => gente.find(it => it.persona.id === Number(id) || it.persona.id === id)?.persona.name || `Persona ${id}`
  const lista = ns => (ns.length > 3 ? `${ns.slice(0, 3).join(', ')} y ${ns.length - 3} más` : ns.join(', '))
  const detalle = []
  let que = 'Editó el descuento'
  const sinFirma = gente.filter(it => !d.respaldos?.[it.persona.id]).map(it => it.persona.name)
  if (antes.pideRespaldo && !d.pideRespaldo) {
    que = 'Dejó de pedir la autorización firmada'
    if (sinFirma.length) detalle.push(`${lista(sinFirma)} ${sinFirma.length === 1 ? 'pasa' : 'pasan'} a descontarse sin autorización`)
  } else if (!antes.pideRespaldo && d.pideRespaldo) {
    que = 'Empezó a pedir la autorización firmada'
    if (sinFirma.length) detalle.push(`${lista(sinFirma)} ${sinFirma.length === 1 ? 'deja' : 'dejan'} de descontarse hasta adjuntarla`)
  }
  if (d.pideRespaldo) {
    const a = antes.respaldos || {}, b = d.respaldos || {}
    const quitadas = Object.keys(a).filter(k => !b[k]).map(nombre)
    const nuevas = Object.keys(b).filter(k => !a[k]).map(nombre)
    if (quitadas.length) detalle.push(`Quitó la autorización de ${lista(quitadas)}`)
    if (nuevas.length) detalle.push(`Adjuntó la autorización de ${lista(nuevas)}`)
    if (que === 'Editó el descuento' && quitadas.length && !nuevas.length) que = quitadas.length === 1 ? 'Quitó una autorización' : `Quitó ${quitadas.length} autorizaciones`
  }
  return { que, detalle }
}

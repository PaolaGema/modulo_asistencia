import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Banknote, Building2, CalendarCheck, CalendarDays, CalendarRange, ChartLine, Check, ChevronLeft, ClipboardPen, Clock, FileSpreadsheet, Infinity as SinFin, Info, Lock, MinusCircle, Network, Percent, Plus, Power, UserCheck, Users } from 'lucide-react'
import AyudaCampo from '../../components/personas/AyudaCampo'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import {
  CALCULOS, TERMINA, SUGERENCIAS, MES_VACIO,
  bonoNuevo, normalizarBono, personasDelBono, cumplenLaRegla, montoDelBono, costoParaLaEmpresa, mesDeReferencia,
  faltaEnBono, sumarMeses, mesesEntre, repartoDeCarga, responsablesDe, esExterno,
} from '../../data/remuneracion/bonosEmpresa'
import { datosDeFicha, parametrosDelPeriodo } from '../../data/remuneracion/planilla'
import { ahora, fechaHora, nombreMes } from '../../data/remuneracion/periodos'
import { useArea, useBonosEmpresa, useParametrosGuardados, usePeriodos } from './useRemuneracion'
import {
  Barrita, Persona, Segmentado, bs, num, nombreValor, textoRegla, textoVigencia,
  pisoDeMeses, usePersonasConUbicacion,
} from './bonosComunes'
import { useConcepto } from './concepto'
import { CriteriosOrg, NotaSugerencia, TablaPersonas, VentanaPersonas, sugerenciaOrg } from './asignacion'
import { VentanaConfirmar } from './confirmar'
import { BloqueExcel, SubirLista, useListaExcel } from './subirLista'
import { CrearPorPasos, FilaRevisar, Opciones, faltasPorPaso, useEnPasos } from './pasos'
import './remuneracion.css'

/* BONOS › UN BONO, PARA CREARLO O EDITARLO (20/10/2026).

   Una pantalla propia (pedido de Israel, v2 del HTML «Bonos · Ejemplo de mejora»): cuatro
   bloques numerados a la izquierda y, a la derecha, «Así queda», que dice en palabras lo elegido,
   lo que cuesta y tiene Guardar. Cada bloque sale de una versión del HTML:
     1 · Qué bono es       nombre, descripción (v4) y cómo se calcula
     2 · Cuándo corre      el «desde» primero, «¿termina?», y el fin como mes o como cantidad (v8)
     3 · A quién le toca   los criterios salen de los niveles de Organización, las personas en tablas
                           y una ventana para elegir entre 1.000 (HTML «Bonos · Elegir personas», v1–v5)
     4 · Quién carga       solo en los variables: responsables por organigrama, respaldo,
                           aprobación de un superior y el recorrido de cada mes (v10) */

const tasasDe = p => ({ pctCaja: p.pctCaja, pctPatronal: (p.componentesPatronal || []).reduce((a, c) => a + c.pct, 0) })
const diasDelMes = per => { const [a, m] = per.split('-').map(Number); return new Date(a, m, 0).getDate() }

export default function EditorBono() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const { setDirty, setSaveHandler, setTextos, guardNavigate } = useUnsavedChanges()
  const [bonos, setBonos] = useBonosEmpresa()
  const [periodos] = usePeriodos()
  const guardados = useParametrosGuardados()
  const ctx = usePersonasConUbicacion()
  const area = useArea()
  const { items, porId, organigrama } = ctx
  const ref = mesDeReferencia(periodos)
  const { piso, ultimoAprobado } = pisoDeMeses(periodos, ref)
  const existente = id && id !== 'nuevo' ? bonos.find(x => x.id === id) : null
  const [b, setB] = useState(() => (existente ? JSON.parse(JSON.stringify(existente)) : { ...bonoNuevo(), vigencia: { tipo: 'siempre', desde: piso, hasta: '' } }))
  const [tocado, setTocado] = useState(false)
  const [paso, setPaso] = useState('que') // al crear, se va por pasos (24/12/2026)
  const [confirmarEstado, setConfirmarEstado] = useState(false) // desactivar o activar: pide confirmar
  /* ¿HAY CAMBIOS DE VERDAD? (11/11/2026): tocó algo y no lo dejó igual que lo guardado. Solo
     mirando no hay nada que guardar: el botón dice «Sin cambios», apagado, y guardar no anota un
     «Editó el bono» vacío en el historial. */
  const conCambios = tocado && (!existente || JSON.stringify(b) !== JSON.stringify(existente))
  useEffect(() => { setDirty(conCambios); return () => setDirty(false) }, [conCambios, setDirty])
  /* SALIR CON CAMBIOS SIN GUARDAR (11/11/2026): el aviso de siempre —el mismo que al irse por el
     menú—, en usted y sobre este bono. Su «Guardar y salir» ahora guarda de verdad: antes esta
     pantalla no le decía cómo, y salía sin guardar. */
  useEffect(() => {
    setTextos({ titulo: 'Cambios sin guardar', texto: 'Cambió este bono y todavía no lo guardó. ¿Qué quiere hacer?', guardar: 'Guardar y salir', descartar: 'Salir sin guardar', quedarse: 'Seguir editando' })
    return () => { setSaveHandler(null); setTextos(null) }
  }, [setSaveHandler, setTextos])


  const cambiar = cambio => { setTocado(true); setB(prev => normalizarBono({ ...prev, ...cambio })) }
  const lista = useListaExcel(b, cambiar, currentUser.name)
  const p = parametrosDelPeriodo(ref, guardados)
  const tasas = tasasDe(p)
  const gente = personasDelBono(b, items, porId)
  const falta = faltaEnBono(b, gente.length)
  const montos = gente.map(it => {
    const d = datosDeFicha(it.persona)
    return { aporta: d.aportaGestora, monto: montoDelBono({ ...b, estado: 'activo' }, { personaId: it.persona.id, haber: d.haber || 0, dias: p.diasMes, diasMes: p.diasMes }, MES_VACIO).monto }
  })
  const total = montos.reduce((a, x) => a + x.monto, 0)
  const costo = costoParaLaEmpresa(total, tasas, montos.reduce((a, x) => a + (x.aporta ? x.monto : 0), 0))
  const ctxRegla = { items, porId, organigrama, criterios: ctx.criterios }

  // `salir` en falso: guarda desde el aviso de «Cambios sin guardar», que se encarga de salir.
  function guardar(salir = true) {
    if (existente && !conCambios) return
    const evento = { cuando: ahora(), quien: currentUser.name, que: existente ? 'Editó el bono' : 'Creó el bono', detalle: lista.detalle(existente) }
    const limpio = { ...b, nombre: b.nombre.trim(), descripcion: (b.descripcion || '').trim(), historial: [evento, ...(b.historial || [])] }
    setBonos(prev => (existente ? prev.map(x => (x.id === b.id ? limpio : x)) : [...prev, limpio]))
    setDirty(false)
    setTocado(false)
    // Al volver, el catálogo ofrece «Deshacer» (11/11/2026).
    const estado = existente ? { state: { deshacerBono: { id: b.id, nombre: limpio.nombre, que: 'Editó el bono', antes: existente } } } : undefined
    if (salir) setTimeout(() => navigate('/remuneracion/bonos/catalogo', estado), 0)
  }
  /* DESACTIVAR O ACTIVAR PIDE CONFIRMAR (11/11/2026): deja de pagarse —o vuelve a pagarse— a
     todas sus personas desde la próxima planilla. Queda en el historial y el catálogo ofrece
     «Deshacer». Los cambios sin guardar de la pantalla se descartan, y lo dice. */
  function alternar() {
    const activo = existente.estado === 'activo'
    const que = activo ? 'Desactivó el bono' : 'Activó el bono'
    const evento = { cuando: ahora(), quien: currentUser.name, que, detalle: [`${activo ? 'Deja de pagarse' : 'Vuelve a pagarse'} a ${gente.length === 1 ? '1 persona' : `${gente.length} personas`} desde la próxima planilla`] }
    setBonos(prev => prev.map(x => (x.id === existente.id ? { ...x, estado: activo ? 'inactivo' : 'activo', historial: [evento, ...(x.historial || [])] } : x)))
    setDirty(false)
    setTocado(false)
    setConfirmarEstado(false)
    setTimeout(() => navigate('/remuneracion/bonos/catalogo', { state: { deshacerBono: { id: existente.id, nombre: existente.nombre, que, antes: existente } } }), 0)
  }

  /* Con lo de este dibujo: si falta algo, «Guardar y salir» no sale y se queda para completarlo.
     Va después de todo lo que usa y antes del «no existe», para que el gancho no sea condicional. */
  useEffect(() => { setSaveHandler(() => (falta ? 'diferido' : guardar(false))) })

  if (id && id !== 'nuevo' && !existente) {
    return <div className="content-scroll"><p>Ese bono no existe. <button className="bc-link" onClick={() => navigate('/remuneracion/bonos/catalogo')}>Volver al catálogo</button></p></div>
  }
  // «Desde un Excel» (08/12/2026): en pantalla entera, sin perder lo que se está editando.
  if (lista.subiendo) return <SubirLista {...lista.props(b.nombre, ctx, gente)} />

  if (!existente) {
    const f = faltasPorPaso(b, gente.length, faltaEnBono, piso)
    const variable = b.calculo === 'mes'
    const nombre = b.nombre.trim() || 'Este bono'
    const salir = () => guardNavigate(() => navigate('/remuneracion/bonos/catalogo'))
    const ejemplo = montoDelBono({ ...b, estado: 'activo' }, { personaId: 0, haber: p.smn, dias: p.diasMes, diasMes: p.diasMes }, MES_VACIO).monto || 0
    const responsables = variable ? responsablesDe(repartoDeCarga(b, gente, organigrama)).length : 0
    const verTotal = !variable && gente.length > 0 && !f.quien
    const pasos = [
      { id: 'que', titulo: 'El bono', falta: f.que, contenido: <BloqueQue b={b} cambiar={cambiar} /> },
      { id: 'cuando', titulo: 'Cuándo se paga', falta: f.cuando, contenido: <BloqueCuando b={b} cambiar={cambiar} piso={piso} ultimoAprobado={ultimoAprobado} /> },
      { id: 'quien', titulo: 'Quiénes lo reciben', falta: f.quien, contenido: <BloqueQuien b={b} cambiar={cambiar} ctx={ctx} gente={gente} lista={lista} /> },
      ...(variable ? [{ id: 'carga', titulo: 'Quién carga los montos', falta: f.carga, contenido: <BloqueCarga b={b} cambiar={cambiar} ctx={ctx} gente={gente} per={ref} /> }] : []),
      { id: 'revisar', titulo: 'Revisar', falta: f.todo, contenido: (
        <Bloque titulo="Revise antes de crear">
          <div>
            <FilaRevisar icono={Banknote} titulo="El bono" onCambiar={() => setPaso('que')}>
              <b>{b.nombre.trim()} · {b.calculo === 'fijo' ? `Bs ${bs(Number(b.monto) || 0)} fijo, se prorratea` : b.calculo === 'pct' ? `${String(b.pct || 0).replace('.', ',')} % del haber básico, se prorratea` : 'variable, sin prorrateo'}</b>
              {b.descripcion?.trim() && <small>{b.descripcion.trim()}</small>}
            </FilaRevisar>
            <FilaRevisar icono={CalendarDays} tono="a" titulo="Cuándo se paga" onCambiar={() => setPaso('cuando')}><b>{textoVigencia(b.vigencia, { largo: true })}</b></FilaRevisar>
            <FilaRevisar icono={Users} tono="m" titulo="Quiénes lo reciben" onCambiar={() => setPaso('quien')}><b>{num(gente.length)} {gente.length === 1 ? 'persona' : 'personas'}</b><small>{b.asignacion.modo === 'nombre' ? textoRegla(b, ctxRegla, { corto: true }).replace(/ o (?=[^,]*$)/, ' y ') : textoRegla(b, ctxRegla, { corto: true })}</small></FilaRevisar>
            {variable && (
              <FilaRevisar icono={ClipboardPen} tono="n" titulo="Quién carga los montos" onCambiar={() => setPaso('carga')}>
                <b>{b.carga.modo === 'rrhh' ? `Solo ${area.por}` : `${responsables} ${responsables === 1 ? 'responsable' : 'responsables'}`}, hasta el día {b.carga.diaLimite}</b>
                {b.carga.modo === 'responsables' && <small>Al enviar: {[b.carga.pideRespaldo && 'con respaldo firmado', b.carga.aprobacion.activa && `aprueba ${items.find(it => it.persona.id === b.carga.aprobacion.personaId)?.persona.name || 'un superior'}`].filter(Boolean).join(' y ') || 'sin controles extra'}</small>}
              </FilaRevisar>
            )}
          </div>
        </Bloque>
      ) },
    ]
    return (
      <div className="content-scroll">
        <button type="button" className="bc-volver" onClick={salir}><ChevronLeft size={15} /> Catálogo de bonos</button>
        <div className="pl-header" style={{ marginTop: 4 }}>
          <div>
            <h1 className="pl-title">Nuevo bono</h1>
            <p className="pl-subtitle">Se crea una vez y sale solo en cada planilla mientras esté vigente.</p>
          </div>
        </div>
        <CrearPorPasos pasos={pasos} actual={paso} onIr={setPaso} onCancelar={salir} onCrear={() => guardar()} textoCrear="Crear bono" lado={<>
          <h2>Así se verá en la boleta</h2>
          <p>Ejemplo con el salario mínimo</p>
          <div className="ps-boleta">
            <b>Ingresos del mes</b>
            <div><span>Haber básico</span><span>{bs(p.smn)}</span></div>
            <div className="on"><span>{nombre}</span><span>{variable ? 'según el mes' : bs(ejemplo)}</span></div>
            {!variable && <div className="tot"><span>Total ganado</span><span>{bs(p.smn + ejemplo)}</span></div>}
          </div>
          <div className="ps-costo">
            <span>{variable ? 'Costo por cada Bs 100' : verTotal ? `Costo al mes por ${num(gente.length)} ${gente.length === 1 ? 'persona' : 'personas'}` : 'Costo por persona al mes'}
              <AyudaCampo>Caja de Salud {String(tasas.pctCaja).replace('.', ',')} % + Gestora patronal {String(Math.round(tasas.pctPatronal * 100) / 100).replace('.', ',')} % de quienes aportan, en un mes completo. Sin provisiones de aguinaldo ni indemnización.</AyudaCampo></span>
            <b><em>Bs</em> {bs(variable ? costoParaLaEmpresa(100, tasas).total : verTotal ? costo.total : costoParaLaEmpresa(ejemplo, tasas).total)}</b>
            <small>incluye los aportes de la empresa</small>
          </div>
        </>} />
      </div>
    )
  }

  return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate('/remuneracion/bonos/catalogo')}><ChevronLeft size={15} /> Catálogo de bonos</button>
      <div className="pl-header" style={{ marginTop: 4 }}>
        <div>
          <h1 className="pl-title">{existente ? existente.nombre : 'Nuevo bono'}</h1>
          <p className="pl-subtitle">{existente ? 'Editar el bono. Los cambios corren desde la próxima vez que se genere o recalcule la planilla.' : 'Se crea una vez y sale solo en cada planilla mientras esté vigente.'}</p>
        </div>
        {existente?.estado === 'inactivo' && <span className="rm-chip anulada">Desactivado</span>}
      </div>

      <div className="bc-form">
        <div className="bc-form-col">
          <BloqueQue b={b} cambiar={cambiar} />
          <BloqueCuando b={b} cambiar={cambiar} piso={piso} ultimoAprobado={ultimoAprobado} />
          <BloqueQuien b={b} cambiar={cambiar} ctx={ctx} gente={gente} lista={lista} />
          {b.calculo === 'mes' && <BloqueCarga b={b} cambiar={cambiar} ctx={ctx} gente={gente} per={ref} />}
        </div>

        <aside className="bc-asi">
          <span className="bc-ojo">{existente && !conCambios ? 'Así está' : 'Así queda'}</span>
          <h3>{b.nombre.trim() || 'Bono sin nombre'}</h3>
          {b.descripcion?.trim() && <p className="bc-asi-desc">{b.descripcion.trim()}</p>}
          <dl>
            <dt>Cálculo</dt><dd>{b.calculo === 'fijo' ? `Bs ${bs(Number(b.monto) || 0)} fijo, se prorratea` : b.calculo === 'pct' ? `${String(b.pct || 0).replace('.', ',')} % del haber básico, se prorratea` : 'Variable, sin prorrateo'}</dd>
            <dt>Vigencia</dt><dd>{textoVigencia(b.vigencia, { largo: true })}</dd>
            <dt>Personas</dt><dd>{num(gente.length)} · {textoRegla(b, ctxRegla, { corto: true })}</dd>
            {b.calculo === 'mes' && <>
              <dt>Carga</dt><dd>{b.carga.modo === 'rrhh' ? `Solo ${area.por}` : (n => `${n} ${n === 1 ? 'responsable' : 'responsables'}`)(responsablesDe(repartoDeCarga(b, gente, organigrama)).length)}, hasta el día {b.carga.diaLimite}</dd>
              {b.carga.modo === 'responsables' && <><dt>Al enviar</dt><dd>{[b.carga.pideRespaldo && 'con respaldo firmado', b.carga.aprobacion.activa && `aprueba ${items.find(it => it.persona.id === b.carga.aprobacion.personaId)?.persona.name.split(' ').slice(0, 2).join(' ') || 'un superior'}`].filter(Boolean).join(' y ').replace(/^./, c => c.toUpperCase()) || 'Sin controles extra'}</dd></>}
            </>}
          </dl>
          <div className="bc-costo">
            {b.calculo === 'mes'
              ? <><span>Por cada Bs 100 de bono, la empresa paga</span><b>Bs {bs(costoParaLaEmpresa(100, tasas).total)}</b></>
              : <><span>Le cuesta a la empresa al mes ({num(gente.length)} {gente.length === 1 ? 'persona' : 'personas'}, mes completo)</span><b>Bs {bs(costo.total)}</b></>}
            <small>Caja de Salud {String(tasas.pctCaja).replace('.', ',')} % + Gestora patronal {String(Math.round(tasas.pctPatronal * 100) / 100).replace('.', ',')} % de quienes aportan. Sin provisiones de aguinaldo ni indemnización (Etapa 3).</small>
          </div>
          <button className="pl-btn-save bc-ancho" disabled={!!falta || (existente && !conCambios)} onClick={() => guardar()}>{existente && !conCambios ? 'Sin cambios' : <><Check size={14} /> {existente ? 'Guardar cambios' : 'Guardar bono'}</>}</button>
          {/* Sin cambios, es volver; con cambios, pregunta antes de perderlos (11/11/2026). */}
          <button className="pl-btn-cancel bc-ancho" onClick={() => (conCambios ? guardNavigate(() => navigate('/remuneracion/bonos/catalogo')) : navigate('/remuneracion/bonos/catalogo'))}>{conCambios ? 'Descartar los cambios' : 'Volver al catálogo'}</button>
          <p className={`bc-asi-nota${falta ? ' falta' : ''}`}>{existente && !conCambios
            ? 'Está como se guardó. Cuando cambie algo, se guarda desde aquí.'
            : falta || 'Listo para guardar. Corre desde la próxima vez que se genere o recalcule la planilla.'}</p>
          {existente && (
            <div className="bc-asi-pie">
              {b.historial?.length > 0 && <span>Último cambio: {b.historial[0].que.toLowerCase()} · {b.historial[0].quien} · {fechaHora(b.historial[0].cuando)}</span>}
              <button type="button" className="bc-link-x" onClick={() => setConfirmarEstado(true)}><Power size={13} /> {existente.estado === 'activo' ? 'Desactivar el bono' : 'Activarlo de nuevo'}</button>
            </div>
          )}
        </aside>
      </div>
      {confirmarEstado && existente && (existente.estado === 'activo' ? (
        <VentanaConfirmar titulo={`¿Desactivar «${existente.nombre}»?`} no="Dejarlo activo" si="Desactivar" onNo={() => setConfirmarEstado(false)} onSi={alternar}>
          <p>Desde la próxima planilla <b>deja de pagarse</b> a {gente.length === 1 ? '1 persona' : `${num(gente.length)} personas`}{existente.calculo === 'fijo' ? `, Bs ${bs(Number(existente.monto) || 0)} a cada una` : existente.calculo === 'pct' ? `, el ${String(existente.pct || 0).replace('.', ',')} % de su haber básico` : ''}.</p>
          <p className="dc-conf-nota">Las planillas ya aprobadas no cambian. Se puede activar de nuevo cuando quiera.{conCambios ? ' Los cambios sin guardar de esta pantalla se descartan.' : ''}</p>
        </VentanaConfirmar>
      ) : (
        <VentanaConfirmar titulo={`¿Activar «${existente.nombre}» de nuevo?`} no="Dejarlo desactivado" si="Activarlo" peligro={false} onNo={() => setConfirmarEstado(false)} onSi={alternar}>
          <p>Desde la próxima planilla <b>vuelve a pagarse</b> a {gente.length === 1 ? '1 persona' : `${num(gente.length)} personas`}{existente.calculo === 'fijo' ? `, Bs ${bs(Number(existente.monto) || 0)} a cada una` : existente.calculo === 'pct' ? `, el ${String(existente.pct || 0).replace('.', ',')} % de su haber básico` : ''}.</p>
          {conCambios && <p className="dc-conf-nota">Los cambios sin guardar de esta pantalla se descartan.</p>}
        </VentanaConfirmar>
      ))}
    </div>
  )
}

// `tono` 'ambar' cuando la cuenta dice que falta algo (11/11/2026): el verde es «todo bien».
export function Bloque({ n, titulo, pregunta, cuenta, tono, children }) {
  const enPasos = useEnPasos()
  if (enPasos) return (
    <div className="ps-bloque">
      {pregunta !== false && <h2>{pregunta || titulo}{cuenta && <span className={`bc-h2-cuenta${tono ? ` ${tono}` : ''}`}>{cuenta}</span>}</h2>}
      {children}
    </div>
  )
  return (
    <section className="bc-bloque">
      <h2><span className="bc-num">{n}</span>{titulo}{cuenta && <span className={`bc-h2-cuenta${tono ? ` ${tono}` : ''}`}>{cuenta}</span>}</h2>
      {children}
    </section>
  )
}

/* ── 1 · QUÉ BONO ES ─────────────────────────────────────────────────────────────────────────── */
function BloqueQue({ b, cambiar }) {
  const area = useArea()
  const enPasos = useEnPasos()
  const ayudas = { fijo: 'El mismo monto cada mes', pct: 'Del haber básico de cada uno', mes: 'Como una comisión de ventas' }
  const titulos = { fijo: 'Monto fijo', pct: 'Un porcentaje', mes: 'Cambia cada mes' }
  const iconos = { fijo: [Banknote, 'v'], pct: [Percent, 'a'], mes: [ChartLine, 'm'] }
  return (
    <Bloque n={1} titulo="Qué bono es" pregunta={false}>
      <label className="bc-campo">
        <span>{enPasos ? '¿Cómo se llama el bono?' : 'Nombre'}</span>
        <input value={b.nombre} onChange={e => cambiar({ nombre: e.target.value })} placeholder="Por ejemplo: Responsabilidad, Comisión de ventas, Producción" autoFocus={!b.nombre} />
        <small>En la planilla del Ministerio va a «Otros bonos y pagos»; en la de sueldos se ve con este nombre.</small>
      </label>
      <label className="bc-campo">
        <span className="bc-lbl-fila"><span>Descripción <em>opcional</em></span><span className="bc-contador">{(b.descripcion || '').length} / 300</span></span>
        <textarea rows={3} maxLength={300} value={b.descripcion || ''} onChange={e => cambiar({ descripcion: e.target.value })} placeholder="Para qué es, de dónde sale el monto o quién lo aprueba" />
        <small>La ven {area.por}, quien aprueba la planilla y los responsables que cargan los montos.</small>
      </label>
      <div className="bc-campo">
        <span>{enPasos ? '¿Cómo se paga?' : 'Cómo se calcula'}</span>
        <Opciones aria="Cómo se paga" opciones={Object.entries(CALCULOS).map(([k, c]) => ({ id: k, label: c.label, titulo: titulos[k], ayuda: ayudas[k], icono: iconos[k][0], tono: iconos[k][1] }))} valor={b.calculo} onCambio={k => cambiar({ calculo: k })} />
        <small>{CALCULOS[b.calculo].ayuda}</small>
      </div>
      {b.calculo === 'fijo' && (
        <label className="bc-campo corto"><span>{enPasos ? '¿Cuánto al mes? (Bs)' : 'Monto al mes (Bs)'}</span><input type="number" min="0" step="0.01" value={b.monto} onChange={e => cambiar({ monto: e.target.value })} placeholder="500" /></label>
      )}
      {b.calculo === 'pct' && (
        <label className="bc-campo corto"><span>{enPasos ? '¿Qué porcentaje? (%)' : 'Porcentaje del haber básico (%)'}</span><input type="number" min="0" step="0.01" value={b.pct} onChange={e => cambiar({ pct: e.target.value })} placeholder="5" /></label>
      )}
    </Bloque>
  )
}

/* ── 2 · CUÁNDO CORRE ─────────────────────────────────────────────────────────────────────────
   El «desde» no puede ser un mes cuya planilla ya está aprobada: ese mes no se recalcula. Un bono
   que ya corrió antes del piso conserva su inicio (no se le puede mover para atrás). */
export function BloqueCuando({ b, cambiar, piso, ultimoAprobado }) {
  const k = useConcepto()
  const enPasos = useEnPasos()
  const paga = k.tipo === 'bono' ? 'se paga' : 'se descuenta'
  const v = b.vigencia
  const primero = v.desde && v.desde < piso ? v.desde : piso
  const meses = Array.from({ length: 25 }, (_, i) => sumarMeses(primero, i))
  const hastas = v.desde ? Array.from({ length: 24 }, (_, i) => sumarMeses(v.desde, i)) : []
  const setV = cambio => cambiar({ vigencia: { ...v, ...cambio } })
  const n = v.tipo === 'rango' && v.hasta ? mesesEntre(v.desde, v.hasta) : ''
  return (
    <Bloque n={2} titulo="Cuándo corre" pregunta={false}>
      <label className="bc-campo corto">
        <span>{enPasos ? `¿Desde qué mes ${paga}?` : 'Desde el mes'}</span>
        <select value={v.desde} onChange={e => setV({ desde: e.target.value, hasta: v.hasta && v.hasta < e.target.value ? e.target.value : v.hasta })}>
          {meses.map(m => <option key={m} value={m} disabled={m < piso && m !== v.desde}>{nombreMes(m)}</option>)}
        </select>
        {ultimoAprobado && <small className="bc-piso"><Lock size={12} /> {nombreMes(ultimoAprobado)} ya está aprobada: el {k.uno} puede correr desde {nombreMes(piso)}.</small>}
      </label>
      <div className="bc-campo">
        <span>{enPasos ? '¿Hasta cuándo?' : '¿Termina?'}</span>
        <Opciones aria="Hasta cuándo" opciones={Object.entries(TERMINA).map(([k, t]) => ({ id: k, label: t, ...{
          siempre: { titulo: 'No tiene fin', ayuda: 'Hasta que lo desactive', icono: SinFin, tono: 'v' },
          rango: { titulo: 'Hasta un mes', ayuda: 'Termina solo en ese mes', icono: CalendarRange, tono: 'a' },
          unaVez: { titulo: 'Una sola vez', ayuda: v.desde ? `Solo en ${nombreMes(v.desde)}` : 'Solo ese mes', icono: CalendarCheck, tono: 'm' },
        }[k] }))} valor={v.tipo}
          onCambio={k => setV({ tipo: k, hasta: k === 'rango' ? (v.hasta || sumarMeses(v.desde, 5)) : '' })} />
      </div>
      {v.tipo === 'rango' && (
        <div className="bc-dos">
          <label className="bc-campo corto">
            <span>Hasta el mes</span>
            <select value={v.hasta} onChange={e => setV({ hasta: e.target.value })}>{hastas.map(m => <option key={m} value={m}>{nombreMes(m)}</option>)}</select>
          </label>
          <span className="bc-o">o</span>
          <label className="bc-campo mini">
            <span>Durante</span>
            <span className="bc-sufijo"><input type="number" min="1" max="24" step="1" value={n} onChange={e => { const k = Math.max(1, Math.min(24, parseInt(e.target.value, 10) || 1)); setV({ hasta: sumarMeses(v.desde, k - 1) }) }} /><span>meses</span></span>
          </label>
        </div>
      )}
      <p className="bc-leyenda"><Clock size={14} /> {v.tipo === 'siempre' ? `${textoVigencia(v, { largo: true })}, hasta que se desactive` : textoVigencia(v, { largo: true })}</p>
    </Bloque>
  )
}

/* ── 3 · A QUIÉN LE TOCA ──────────────────────────────────────────────────────────────────────── */
export function BloqueQuien({ b, cambiar, ctx, gente, lista }) {
  const k = useConcepto()
  const enPasos = useEnPasos()
  const { items, porId } = ctx
  const a = b.asignacion
  const setA = cambio => cambiar({ asignacion: { ...a, ...cambio } })
  const [reparto, setReparto] = useState('sucursal')
  const [pestana, setPestana] = useState('cumplen')
  const [ventana, setVentana] = useState(null) // 'nombre' · 'extra' · 'excl'
  const ctxC = { ...ctx, uno: k.uno }
  const internos = useMemo(() => items.filter(it => !esExterno(it)), [items])
  const externos = items.length - internos.length
  const porIdP = useMemo(() => new Map(items.map(it => [it.persona.id, it])), [items])
  const deIds = ids => ids.map(id => porIdP.get(id)).filter(Boolean)
  const cumplen = useMemo(() => (a.modo === 'todos' ? internos : cumplenLaRegla(b, items, porId)), [a.modo, internos, b, items, porId])
  const cumplenIds = useMemo(() => new Set(cumplen.map(it => it.persona.id)), [cumplen])
  const lesToca = cumplen.filter(it => !a.excluidas.includes(it.persona.id))
  const conNombre = deIds(a.personas)
  const excluidas = deIds(a.excluidas)
  const tab = a.modo === 'todos' && pestana === 'extra' ? 'cumplen' : pestana
  const sug = a.modo === 'nombre' ? sugerenciaOrg(conNombre, ctxC) : null

  // CÓMO SE REPARTEN: barras por sucursal, unidad o cargo, las cinco primeras y «otras».
  const grupos = useMemo(() => {
    const m = new Map()
    for (const it of gente) {
      const key = reparto === 'cargo' ? (it.puesto?.nombre || it.persona.cargo || 'Sin cargo') : (it.ub?.nombres?.[reparto] || `Sin ${reparto === 'unidad' ? 'unidad' : 'sucursal'}`)
      m.set(key, (m.get(key) || 0) + 1)
    }
    const l = [...m.entries()].sort((x, y) => y[1] - x[1])
    return l.length > 6 ? [...l.slice(0, 5), [`Otras ${l.length - 5}`, l.slice(5).reduce((s, x) => s + x[1], 0), true]] : l
  }, [gente, reparto])

  const confirmar = ids => {
    if (ventana === 'excl') setA({ excluidas: [...a.excluidas, ...ids.filter(id => !a.excluidas.includes(id))], personas: a.personas.filter(x => !ids.includes(x)) })
    else setA({ personas: [...a.personas, ...ids.filter(id => !a.personas.includes(id))], excluidas: a.excluidas.filter(x => !ids.includes(x)) })
    setVentana(null)
  }
  const V = {
    nombre: { titulo: `Agregar personas al ${k.uno}`, sub: 'Se pueden elegir varias personas o pegar una lista de CI.', cand: internos, ya: new Set(a.personas), etq: 'Ya está', verbo: 'Agregar' },
    extra: { titulo: 'Agregar con nombre', sub: 'Para sumar a quien no cumple la regla. Solo aparecen quienes no la cumplen.', cand: internos.filter(it => !cumplenIds.has(it.persona.id)), ya: new Set(a.personas), etq: 'Ya está', verbo: 'Agregar' },
    excl: { titulo: `Excluir del ${k.uno}`, sub: `Para sacar a quien le toca. Solo aparecen quienes ${a.modo === 'todos' ? 'son de la empresa' : 'cumplen la regla'}.`, cand: cumplen, ya: new Set(a.excluidas), etq: 'Ya excluida', verbo: 'Excluir' },
  }[ventana]

  // Por pasos, las listas aparecen cuando ya se eligió algo: tres listas en 0 no dicen nada.
  const sinElegir = enPasos && a.modo === 'org' && !Object.values(a.criterios).some(l => l.length) && !a.personas.length && !a.excluidas.length
  const lesTocaTxt = a.modo === 'todos' || enPasos ? 'Les toca' : 'Cumplen la regla'

  return (
    <Bloque n={3} titulo="A quién le toca" pregunta={k.tipo === 'bono' ? '¿Quiénes lo reciben?' : '¿A quiénes se les descuenta?'} cuenta={`${num(gente.length)} ${gente.length === 1 ? 'persona' : 'personas'}`}>
      <Opciones aria="A quién le toca" opciones={[
        { id: 'todos', label: 'Toda la empresa', ayuda: `Las ${num(internos.length)} personas`, icono: Building2, tono: 'a' },
        { id: 'org', label: 'Según Organización', titulo: 'Un área o un cargo', ayuda: 'Sigue solo a quien entra o sale', icono: Network, tono: 'm' },
        { id: 'nombre', label: 'Solo con nombre', titulo: 'Personas que yo elija', ayuda: 'Se buscan por nombre o CI', icono: UserCheck, tono: 'v' },
        ...(lista ? [{ id: 'excel', label: 'Desde un Excel', titulo: 'Una lista en Excel', ayuda: 'Se sube el archivo con los CI', icono: FileSpreadsheet, tono: 'n' }] : []),
      ]} valor={a.modo} onCambio={m => setA({ modo: m })} />
      {/* Con criterios, la frase va DEBAJO (06/11/2026): arriba crecía al marcar valores, empujaba la
          lista abierta y el clic siguiente caía en otra opción. */}
      {a.modo !== 'org' && !(enPasos && !gente.length) && <p className="bc-oracion"><Oracion b={b} ctx={ctx} /></p>}
      {a.modo === 'org' && <CriteriosOrg criterios={a.criterios} ctx={ctxC} onCambio={criterios => setA({ criterios })} />}
      {a.modo === 'org' && !sinElegir && <p className="bc-oracion"><Oracion b={b} ctx={ctx} /></p>}

      {a.modo === 'excel' && lista ? (
        <BloqueExcel a={a} gente={gente} ctx={ctx} aviso={lista.aviso} onSubir={lista.abrir} onDeshacer={lista.deshacer} onCerrarAviso={lista.cerrarAviso}
          onQuitar={id => setA({ excel: { ...a.excel, personas: a.excel.personas.filter(x => x !== id) } })}
          onQuitarTodas={() => setA({ excel: { ...a.excel, personas: [] } })} />
      ) : a.modo === 'nombre' ? (<>
        <TablaPersonas titulo="Personas con nombre" gente={conNombre} ctx={ctx}
          accion={{ label: 'Quitar', onClick: id => setA({ personas: a.personas.filter(x => x !== id) }) }}
          boton={{ label: 'Agregar personas', icono: <Plus size={14} />, onClick: () => setVentana('nombre') }}
          vacio={`Todavía no le toca a nadie`} ayuda="Se pueden buscar por nombre, CI o cargo, o pegar una lista de CI."
          todo={conNombre.length > 1 ? { label: 'Quitar a todas', onClick: () => setA({ personas: [] }) } : null} />
        <NotaSugerencia sug={sug} onUsar={() => setA({ modo: 'org', criterios: { ...a.criterios, ...sug.criterios }, personas: [] })} />
      </>) : sinElegir ? null : (<>
        <div className="qp-tabs-x">
          <Segmentado className="corto mini" valor={tab} onCambio={setPestana} opciones={[
            { id: 'cumplen', label: `${lesTocaTxt} · ${num(lesToca.length)}` },
            ...(a.modo === 'org' ? [{ id: 'extra', label: `Agregadas con nombre · ${num(a.personas.length)}` }] : []),
            { id: 'excl', label: `Excluidas · ${num(a.excluidas.length)}` },
          ]} />
        </div>
        {tab === 'cumplen' && <TablaPersonas titulo={lesTocaTxt} gente={lesToca} ctx={ctx}
          accion={{ label: 'Excluir', onClick: id => setA({ excluidas: [...a.excluidas, id] }) }}
          boton={{ label: 'Excluir personas', icono: <MinusCircle size={14} />, onClick: () => setVentana('excl') }}
          vacio={a.modo === 'todos' ? 'Nadie: todas están excluidas' : 'Nadie cumple la regla'} ayuda={a.modo === 'todos' ? '' : 'Agregue un criterio o revise los que hay: entre criterios es «y».'} />}
        {tab === 'extra' && <TablaPersonas titulo="Agregadas con nombre" gente={conNombre} ctx={ctx}
          accion={{ label: 'Quitar', onClick: id => setA({ personas: a.personas.filter(x => x !== id) }) }}
          boton={{ label: 'Agregar personas', icono: <Plus size={14} />, onClick: () => setVentana('extra') }}
          vacio="Nadie agregado con nombre" ayuda="Para sumar a alguien que no cumple la regla."
          todo={conNombre.length > 1 ? { label: 'Quitar a todas', onClick: () => setA({ personas: [] }) } : null} />}
        {tab === 'excl' && <TablaPersonas titulo="Excluidas" gente={excluidas} ctx={ctx}
          accion={{ label: 'Volver a incluir', onClick: id => setA({ excluidas: a.excluidas.filter(x => x !== id) }) }}
          boton={{ label: 'Excluir personas', icono: <MinusCircle size={14} />, onClick: () => setVentana('excl') }}
          vacio="Nadie excluido" ayuda={`Para sacar a alguien a quien le toca el ${k.uno}.`}
          todo={excluidas.length > 1 ? { label: 'Incluir a todas', onClick: () => setA({ excluidas: [] }) } : null} />}
      </>)}

      {a.modo !== 'excel' && <p className="bc-nota-ext"><Info size={14} /><span>Los cargos de tipo <b>Externo</b> no entran nunca: no generan planilla{externos ? ` (hoy ${externos})` : ''}. Quien se cambia de sucursal o de unidad en Organización entra o sale del {k.uno} solo.</span></p>}

      {gente.length > 0 && (
        <div className="bc-reparto">
          <div className="bc-rep-cab"><span>Cómo se reparten</span>
            <Segmentado className="mini" opciones={[{ id: 'sucursal', label: 'Por sucursal' }, { id: 'unidad', label: 'Por unidad organizacional' }, { id: 'cargo', label: 'Por cargo' }]} valor={reparto} onCambio={setReparto} />
          </div>
          {grupos.map(([key, n, otras]) => (
            <div key={key} className="bc-rep-fila"><span className={otras ? 'bc-tenue' : ''}>{key}</span><Barrita pct={n / gente.length * 100} /><b>{num(n)}</b></div>
          ))}
        </div>
      )}

      {V && <VentanaPersonas titulo={V.titulo} subtitulo={V.sub} candidatos={V.cand} yaEstan={V.ya} etiquetaYa={V.etq} verbo={V.verbo} ctx={ctx}
        onConfirmar={confirmar} onCerrar={() => setVentana(null)} />}
    </Bloque>
  )
}

/* La regla en una oración, con «o» y «y» resaltados. Los criterios se nombran como en Organización
   («trabaja en Agencia Sopocachi», «está en Ventas (y lo de adentro)»). */
function Oracion({ b, ctx }) {
  const a = b.asignacion
  const n = (id, k) => nombreValor(k, id, ctx)
  const lista = (vals, k) => vals.map((v, i) => (
    <span key={v}>{i > 0 && (i === vals.length - 1 ? <i> o </i> : ', ')}<b>{n(v, k)}</b></span>
  ))
  const cola = []
  if (a.modo !== 'nombre' && a.personas.length) cola.push(`más ${a.personas.length} con nombre`)
  if (a.excluidas.length) cola.push(`menos ${a.excluidas.length} ${a.excluidas.length === 1 ? 'excluida' : 'excluidas'}`)
  if (a.modo === 'excel') {
    const x = a.excel, n = x?.personas?.length || 0
    if (!n) return <>Todavía no le toca a nadie: arme la plantilla o suba su Excel.</>
    return <>Le toca a {n === 1 ? 'la persona' : <>las <b>{num(n)} personas</b></>} de la lista <b>{x.archivo}</b>, subida el {fechaHora(x.fecha).slice(0, 10)}.</>
  }
  if (a.modo === 'todos') return <>Le toca a <b>toda la empresa</b>{cola.length ? `, ${cola.join(', ')}` : ''}.</>
  if (a.modo === 'nombre') {
    const nombres = a.personas.map(id => ctx.items.find(it => it.persona.id === id)?.persona.name || `#${id}`)
    if (!nombres.length) return <>Todavía no le toca a nadie: elija a las personas.</>
    if (nombres.length > 3) return <>Le toca solo a <b>{num(nombres.length)} personas con nombre</b>.</>
    return <>Le toca solo a {nombres.map((x, i) => <span key={x}>{i > 0 && (i === nombres.length - 1 ? <i> y </i> : ', ')}<b>{x}</b></span>)}.</>
  }
  const crits = ctx.criterios || []
  const usados = Object.keys(a.criterios).filter(key => a.criterios[key].length)
    .sort((x, y) => crits.findIndex(c => c.key === x) - crits.findIndex(c => c.key === y))
  if (!usados.length) return <>Agregue un criterio de Organización o personas con nombre.</>
  const deCrit = key => crits.find(x => x.key === key) || { key, label: key, eje: 'fisica' }
  const verboDe = c => (c.eje === 'fisica' ? 'trabaja en' : c.key === 'unidad' || c.anidable ? 'está en' : c.eje === 'organizacional' ? `es de ${c.label.toLowerCase()}` : c.key === 'cargo' ? 'es' : `tiene ${c.label.toLowerCase()}`)
  return (
    <>Le toca a quien {usados.map((key, i) => {
      const c = deCrit(key)
      const verbo = verboDe(c)
      // «trabaja en Valles y en Sucursal Sopocachi»: el verbo no se repite
      const dicho = i > 0 && verbo === 'trabaja en' && verboDe(deCrit(usados[i - 1])) === verbo ? 'en' : verbo
      return (
        <span key={key}>{i > 0 && <i> y </i>}{dicho} {lista(a.criterios[key], key)}{(c.key === 'unidad' || c.anidable) && ' (y lo de adentro)'}</span>
      )
    })}{cola.length ? `, ${cola.join(', ')}` : ''}.</>
  )
}

/* ── 4 · QUIÉN CARGA LOS MONTOS (solo los variables) ──────────────────────────────────────────── */
export function BloqueCarga({ b, cambiar, ctx, gente, per }) {
  const k = useConcepto()
  const area = useArea()
  const enPasos = useEnPasos()
  const { items, organigrama } = ctx
  const c = b.carga
  const setC = cambio => cambiar({ carga: { ...c, ...cambio } })
  const reparto = useMemo(() => repartoDeCarga(b, gente, organigrama), [b, gente, organigrama])
  const responsables = responsablesDe(reparto).sort((x, y) => y.ven.length - x.ven.length)
  const sinJefe = gente.filter(it => reparto.get(it.persona.id)?.origen === 'sinJefe')
  const [verSinJefe, setVerSinJefe] = useState(false)
  const [cambiando, setCambiando] = useState(null)
  const [todos, setTodos] = useState(false)
  const persona = id => items.find(it => it.persona.id === id)
  const cierre = diasDelMes(per)
  const dia = Number(c.diaLimite) || 0
  const resp = c.modo === 'responsables'

  // «Cambiar» un responsable: todas las personas que cargaba pasan a otro, o a RRHH.
  const reasignar = (r, nuevo) => {
    const cambios = { ...c.cambios }
    for (const id of r.ven) cambios[id] = nuevo === 'rrhh' ? 'rrhh' : Number(nuevo)
    setC({ cambios })
    setCambiando(null)
  }
  const pasos = [
    resp ? 'El responsable carga' : `${area.suj} carga`,
    resp && c.pideRespaldo && 'adjunta el respaldo firmado',
    resp && c.aprobacion.activa && `${persona(c.aprobacion.personaId)?.persona.name.split(' ').slice(0, 2).join(' ') || 'El superior'} aprueba`,
    resp && `${area.suj} acepta`,
    'cuenta para la planilla',
  ].filter(Boolean)

  return (
    <Bloque n={4} titulo="Quién carga los montos" pregunta="¿Quién carga los montos?" cuenta={resp ? `${responsables.length} ${responsables.length === 1 ? 'responsable' : 'responsables'}` : area.firma}>
      <small className="bc-tenue" style={{ marginTop: -6 }}>{enPasos ? 'El monto cambia cada mes: alguien lo tiene que cargar.' : k.tipo === 'bono' ? 'Solo en los bonos variables: los fijos y los de porcentaje salen solos.' : 'Solo en los descuentos variables: los fijos salen solos.'}</small>
      <Opciones aria="Quién carga los montos" opciones={[{ id: 'rrhh', label: `Solo ${area.por}`, ayuda: 'Se carga todo desde un solo lugar', icono: UserCheck, tono: 'v' }, { id: 'responsables', label: 'Responsables', ayuda: 'Cada jefe carga los de su equipo', icono: Users, tono: 'a' }]} valor={c.modo} onCambio={m => setC({ modo: m })} />

      {resp && (<>
        <div className="bc-linea">
          <label htmlFor="bc-sug">Sugerir como responsable</label>
          <select id="bc-sug" value={c.sugerencia} onChange={e => setC({ sugerencia: e.target.value })}>
            {Object.entries(SUGERENCIAS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
          <span className="bc-tenue">según el organigrama · se puede cambiar cualquiera</span>
        </div>
        {sinJefe.length > 0 && (
          <p className="bc-aviso-chico"><AlertTriangle size={14} /><span><b>{sinJefe.length === 1 ? 'Una persona no tiene' : `${num(sinJefe.length)} personas no tienen`} jefe en el organigrama</b> (su jefe es una vacante o no está en un cuadro): {sinJefe.length === 1 ? 'la carga' : 'las carga'} {area.por}. <button type="button" className="bc-link" onClick={() => setVerSinJefe(v => !v)}>{verSinJefe ? 'Ocultar' : 'Ver quiénes'}</button>
            {verSinJefe && <span className="bc-sin-jefe">{sinJefe.map(it => it.persona.name).join(', ')}</span>}</span></p>
        )}
        {responsables.length > 0 ? (
          <div className="bc-tabla-x chica">
            <table className="bc-tb chica">
              <thead><tr><th>Responsable</th><th className="n">Carga a</th><th>Origen</th><th /></tr></thead>
              <tbody>
                {(todos ? responsables : responsables.slice(0, 5)).map(r => {
                  const it = persona(r.personaId)
                  return (
                    <tr key={r.personaId}>
                      <td>{it ? <Persona persona={it.persona} sub={it.puesto?.nombre || it.persona.cargo} /> : `#${r.personaId}`}</td>
                      <td className="n" title={r.ven.map(id => persona(id)?.persona.name).join(', ')}>{num(r.ven.length)}</td>
                      <td>{r.mano ? <span className="rm-chip borrador">Cambiado a mano</span> : <span className="rm-chip anulada">Organigrama</span>}</td>
                      <td className="bc-acc-fila">
                        {cambiando === r.personaId ? (
                          <select autoFocus value="" onChange={e => e.target.value && reasignar(r, e.target.value)} onBlur={() => setCambiando(null)} aria-label="Nuevo responsable">
                            <option value="">Elegir…</option>
                            <option value="rrhh">Que lo cargue {area.por}</option>
                            {items.filter(x => x.persona.id !== r.personaId && !esExterno(x)).map(x => <option key={x.persona.id} value={x.persona.id}>{x.persona.name} · {x.puesto?.nombre || x.persona.cargo}</option>)}
                          </select>
                        ) : <button type="button" className="bc-link-x" onClick={() => setCambiando(r.personaId)}>Cambiar</button>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {responsables.length > 5 && <div className="bc-pie">Mostrando {todos ? responsables.length : 5} de {responsables.length} · <button type="button" className="bc-link" onClick={() => setTodos(v => !v)}>{todos ? 'Ver menos' : 'Ver todos'}</button></div>}
          </div>
        ) : <p className="bc-tenue" style={{ margin: 0 }}>Con esta sugerencia nadie tiene responsable en el organigrama: todos los carga {area.por}. Elija otra sugerencia o «Solo {area.por}».</p>}
        {Object.keys(c.cambios).length > 0 && <button type="button" className="bc-link-x" style={{ alignSelf: 'flex-start' }} onClick={() => setC({ cambios: {} })}>Volver a lo que sugiere el organigrama ({Object.keys(c.cambios).length} {Object.keys(c.cambios).length === 1 ? 'cambio' : 'cambios'} a mano)</button>}
        <div className="bc-linea">
          <span className="bc-linea-lbl">El monto del propio responsable lo carga</span>
          <Segmentado className="corto" opciones={[{ id: 'rrhh', label: area.firma }, { id: 'superior', label: 'Su superior' }]} valor={c.propio} onCambio={x => setC({ propio: x })} />
          <span className="bc-tenue">nadie carga su propio monto</span>
        </div>
      </>)}

      <div className="bc-linea">
        <label htmlFor="bc-dia">Fecha límite</label>
        <span className="bc-sufijo pre"><span>día</span><input id="bc-dia" type="number" min="1" max="31" value={c.diaLimite} onChange={e => setC({ diaLimite: e.target.value === '' ? '' : Number(e.target.value) })} /><span>de cada mes</span></span>
        {dia >= 1 && (dia < cierre
          ? <span className="bc-ok"><Check size={13} /> {cierre - dia} {cierre - dia === 1 ? 'día' : 'días'} antes del cierre de la planilla (fin de mes)</span>
          : <span className="bc-ok mal"><AlertTriangle size={13} /> Cae el día del cierre o después: no daría tiempo a revisar</span>)}
      </div>

      {resp && (
        <div className="bc-al-enviar">
          <span className="bc-lbl">Al enviar los montos</span>
          <Interruptor activo={c.pideRespaldo} onCambio={v => setC({ pideRespaldo: v })} titulo="Pide respaldo firmado"
            ayuda={`PDF, imagen (foto o escaneo) o Word. No se puede enviar sin adjuntarlo; ${area.suj} lo ve al aceptar y queda guardado para auditorías.`} />
          <Interruptor activo={c.aprobacion.activa} onCambio={v => setC({ aprobacion: { ...c.aprobacion, activa: v } })} titulo={`Lo aprueba un superior antes ${area.nombre ? `de ${area.nombre}` : 'del área de planillas'}`}
            ayuda="Los montos pasan primero por esa persona; si los devuelve, vuelven al responsable." />
          {c.aprobacion.activa && (
            <div className="bc-linea bc-apr-quien">
              <label htmlFor="bc-apr">Quién aprueba</label>
              <select id="bc-apr" value={c.aprobacion.personaId || ''} onChange={e => setC({ aprobacion: { ...c.aprobacion, personaId: Number(e.target.value) || null } })}>
                <option value="">Elegir…</option>
                {items.filter(x => !esExterno(x)).map(x => <option key={x.persona.id} value={x.persona.id}>{x.persona.name} · {x.puesto?.nombre || x.persona.cargo}</option>)}
              </select>
            </div>
          )}
        </div>
      )}

      <div className="bc-recorrido">
        <span className="bc-lbl">Así va a pasar cada mes</span>
        <ol>{pasos.map((t, i) => <li key={t} className={i === pasos.length - 1 ? 'fin' : (t.includes('respaldo') || t.endsWith('aprueba')) ? 'nuevo' : ''}>{t}</li>)}</ol>
      </div>
    </Bloque>
  )
}

export function Interruptor({ activo, onCambio, titulo, ayuda }) {
  return (
    <label className="bc-interr">
      <input type="checkbox" checked={activo} onChange={e => onCambio(e.target.checked)} /><span className="bc-sw" />
      <span><b>{titulo}</b><small>{ayuda}</small></span>
    </label>
  )
}


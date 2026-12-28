import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Check, ChevronLeft, Download, Info, Search, Upload } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { cumplenLaRegla, esExterno, mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { anticipoQuincena } from '../../data/remuneracion/descuentosEmpresa'
import { datosDeFicha } from '../../data/remuneracion/planilla'
import { nombreMes } from '../../data/remuneracion/periodos'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { leerPlanilla, montoDeTexto } from '../../data/remuneracion/lectura'
import { CriteriosOrg, TablaPersonas } from './asignacion'
import { Paginacion, Persona, Segmentado, bs, num, sinTildes, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { columnasPosibles, esTituloCi } from './plantillaExcel'
import { usePeriodos, useQuincenaMes, useQuincenaPagos } from './useRemuneracion'
import { useAplicarQuincena, valorQuincena as valorTxt } from './useQuincenaLote'
import './remuneracion.css'

/* LA QUINCENA A MUCHAS PERSONAS A LA VEZ, EN PANTALLA ENTERA (05/11/2026).

   Primero fueron ventanas (decisión Q1 = D del HTML «Qué cambia fuera de Planillas» v2). Israel
   pidió el mismo día: «aplicar a un grupo puede ser una pantalla entera y no un modal, para que los
   datos se vean de mejor manera», y para el Excel, «elegir los datos de las personas que deseo
   agregar, con filtros, y que se descargue el cargo y la ubicación, o que la empresa lo decida».

     · QuincenaGrupo  /remuneracion/descuentos/anticipos/grupo. Arriba a quién (la pieza «A
                      quién le toca» de los bonos), cuánto y para cuándo, arriba en una fila; abajo,
                      a lo ancho, la tabla de quiénes con CI, lugar, antes, después y el monto del mes.
     · QuincenaExcel  /remuneracion/descuentos/anticipos/excel. 1 · Arme la plantilla: a quiénes (toda
                      la empresa o por organización, con o sin quincena) y qué columnas lleva (cargo,
                      niveles de Organización, código, ingreso, haber; se recuerdan). 2 · Súbala: se
                      reconoce por CI; las filas con error se bajan en otro Excel. 3 · Revise y aplique.

   NO QUEDA UNA REGLA GUARDADA: se cambian las fichas de quienes están hoy. Al aplicar se vuelve a
   Anticipos, que muestra el aviso con «Deshacer». */

const iguales = (a, b) => (!a?.tipo && !b?.tipo) || (a?.tipo === b?.tipo && Number(a?.valor) === Number(b?.valor))
const QUE = { nueva: 'Empieza a recibir', cambia: 'Cambia', quita: 'Deja de recibir', igual: 'Sin cambios' }
const queLePasa = (antes, nuevo) => (iguales(antes, nuevo) ? 'igual' : !nuevo?.tipo ? 'quita' : !antes?.tipo ? 'nueva' : 'cambia')
const VOLVER = '/remuneracion/descuentos/anticipos'

/* EL PERÍODO DE PRUEBA: los primeros tres meses desde la fecha de ingreso (art. 13 de la Ley General
   del Trabajo), contados al día 15 del mes. La ficha no tiene un campo propio (a confirmar). */
const enPrueba = (persona, per) => {
  const ing = String(persona.ficha?.['3.25'] || '')
  if (!/^\d{4}-\d{2}-\d{2}/.test(ing)) return false
  const fin = new Date(`${ing.slice(0, 10)}T00:00:00`)
  fin.setMonth(fin.getMonth() + 3)
  return fin > new Date(`${per}-15T00:00:00`)
}
/* Lo que rige hoy: «solo este mes» compara con lo del mes; «en adelante», con la ficha. */
const vigente = (it, delMes, cuando) => {
  const d = datosDeFicha(it.persona)
  return { d, antes: (cuando === 'mes' ? delMes[it.persona.id] : null) || d.anticipo || null }
}

/* Lo común de las dos pantallas: el mes, lo cargado del mes, si ya se pagó y cómo aplicar. */
function useBase() {
  const navigate = useNavigate()
  const ctx = usePersonasConUbicacion()
  const [periodos] = usePeriodos()
  const per = mesDeReferencia(periodos)
  const [quincenaMes] = useQuincenaMes()
  const [pagos] = useQuincenaPagos()
  const { aplicar } = useAplicarQuincena()
  const delMes = quincenaMes[per] || {}
  const terminar = args => navigate(VOLVER, { state: { deshacerQuincena: aplicar({ per, ...args }) } })
  return { navigate, ctx, per, delMes, pagada: !!pagos[per], terminar }
}

function Cabecera({ titulo, sub }) {
  const navigate = useNavigate()
  return (<>
    <button type="button" className="bc-volver" onClick={() => navigate(VOLVER)}><ChevronLeft size={15} /> Anticipos</button>
    <div className="pl-header"><div><h1 className="pl-title">{titulo}</h1><p className="pl-subtitle">{sub}</p></div></div>
  </>)
}

function ParaCuando({ per, pagada, cuando, setCuando }) {
  return (<>
    {pagada
      ? <small className="bc-tenue">La quincena de {nombreMes(per)} ya se pagó: el cambio va a la ficha y se nota desde la quincena siguiente.</small>
      : <Segmentado opciones={[{ id: 'mes', label: `Solo ${nombreMes(per)}` }, { id: 'ficha', label: `De ${nombreMes(per).split(' ')[0]} en adelante` }]} valor={cuando} onCambio={setCuando} />}
    {!pagada && <small className="bc-tenue">{!cuando ? 'Elija una: el cambio no se aplica hasta decir para cuándo.' : cuando === 'mes' ? 'No toca las fichas: el mes siguiente vuelven a su valor.' : 'Cambia la ficha de cada persona: queda así hasta que alguien la cambie.'}</small>}
  </>)
}

/* LA TABLA DE QUIÉNES: CI, lugar, antes, después y el monto del mes, con filtros por lo que les
   pasa y buscador. Sin valor todavía, muestra solo lo de hoy. */
function TablaQuienes({ filas, per, sinValor }) {
  const [ver, setVer] = useState('cambian')
  const [busca, setBusca] = useState('')
  const vista = sinValor ? 'todas' : ver
  const cuenta = k => filas.filter(f => (k === 'cambian' ? f.que !== 'igual' : f.que === k)).length
  const lista = filas.filter(f => vista === 'todas' || (vista === 'cambian' ? f.que !== 'igual' : f.que === vista))
    .filter(f => !busca || sinTildes(`${f.it.persona.name} ${f.it.persona.ficha?.['1.11'] || ''} ${f.it.puesto?.nombre || f.it.persona.cargo || ''}`).includes(sinTildes(busca)))
    .sort((a, b) => a.it.persona.name.localeCompare(b.it.persona.name))
  const pag = usePaginado(lista, 15, `${vista}|${busca}|${filas.length}`)
  const mes = nombreMes(per).split(' ')[0].replace(/^./, c => c.toUpperCase())
  return (<>
    <div className="bc-barra" style={{ margin: 0 }}>
      <div className="bc-filtros">
        {sinValor
          ? <span className="bc-tenue" style={{ fontSize: 12.5 }}>Escriba el valor para ver el antes y el después.</span>
          : [['cambian', 'Cambian'], ['nueva', 'Empiezan'], ['cambia', 'Cambian de valor'], ['quita', 'Dejan de recibir'], ['igual', 'Sin cambios'], ['todas', 'Todas']]
            .filter(([k]) => k === 'cambian' || k === 'todas' || cuenta(k) > 0)
            .map(([k, t]) => <button key={k} type="button" className={`bc-fil${ver === k ? ' on' : ''}`} onClick={() => setVer(k)}>{t} <b>{num(k === 'todas' ? filas.length : cuenta(k))}</b></button>)}
      </div>
      <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona, CI o cargo" value={busca} onChange={e => setBusca(e.target.value)} /></label>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb">
        <thead><tr><th>Colaborador</th><th>CI</th><th>Lugar</th><th className="n">Antes</th><th className="n">Después</th><th className="n">{mes}</th></tr></thead>
        <tbody>
          {pag.visibles.map(f => (
            <tr key={f.it.persona.id} className={!sinValor && f.que === 'igual' ? 'ql-igual' : ''}>
              <td><Persona persona={f.it.persona} sub={f.it.puesto?.nombre || f.it.persona.cargo} /></td>
              <td className="qp-ci">{f.it.persona.ficha?.['1.11'] || '—'}</td>
              <td>{f.it.ub?.nombres?.sucursal || '—'}</td>
              <td className={`n${!sinValor && f.que !== 'igual' ? ' dc-tachado' : ''}`}>{valorTxt(f.antes)}</td>
              <td className="n">{sinValor ? '—' : <><b>{valorTxt(f.nuevo)}</b>{f.que !== 'igual' && <small className="aq-que">{QUE[f.que]}</small>}</>}</td>
              <td className="n">{sinValor ? '—' : bs(f.monto)}</td>
            </tr>
          ))}
          {!lista.length && <tr><td colSpan={6} className="bc-vacio">Nadie en esta vista.</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="bc-pie bc-pie-pag"><span>{lista.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(lista.length)}` : '0'}</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
  </>)
}

/* LAS FILAS CON ERROR (06/11/2026, decisión B de «Lo que sigue en Planillas»): se nombran las 3
   primeras y «Ver los N» despliega el resto ahí mismo, en un recuadro que se desplaza. El Excel de
   errores sigue: es para corregirlas y volver a subir. Lo usan la quincena y el RC-IVA. */
export function AvisoErrores({ errores, onBajar }) {
  const [todos, setTodos] = useState(false)
  const n = errores.length
  if (!n) return null
  return (
    <div className="dc-aviso ql-errs"><AlertTriangle size={15} /><div>
      <b>{n === 1 ? 'Una fila no se puede aplicar' : `${num(n)} filas no se pueden aplicar`}</b> y quedan fuera:
      <ul className={todos && n > 8 ? 'larga' : ''}>{(todos ? errores : errores.slice(0, 3)).map(e => <li key={e.n}>fila {e.n}: {e.motivo}</li>)}</ul>
      <div className="ql-errs-acc">
        {n > 3 && <button type="button" className="bc-link" aria-expanded={todos} onClick={() => setTodos(x => !x)}>{todos ? 'Ver menos' : `Ver los ${num(n)}`}</button>}
        <button type="button" className="bc-link" onClick={onBajar}><Download size={13} /> Bajar las filas con error</button>
      </div>
    </div></div>
  )
}

export function Pie({ falta, etiqueta, onCancelar, onAplicar }) {
  return (
    <div className="ql-pie">
      <span className="bc-tenue">{falta || ''}</span>
      <button className="pl-btn-cancel" onClick={onCancelar}>Cancelar</button>
      <button className="pl-btn-save" disabled={!!falta} onClick={onAplicar}><Check size={14} /> {falta ? 'Aplicar' : etiqueta}</button>
    </div>
  )
}
const etiquetaDe = (cuando, n, per) => (cuando === 'mes' ? `Aplicar solo a ${nombreMes(per).split(' ')[0]} (${num(n)})` : `Cambiar la ficha de ${num(n)} ${n === 1 ? 'persona' : 'personas'}`)
const AvisoFicha = ({ n, per }) => <div className="dc-aviso"><AlertTriangle size={15} /><span><b>Se modifica la ficha de {num(n)} {n === 1 ? 'persona' : 'personas'}</b> (Remuneración › Anticipo de quincena) desde {nombreMes(per)}. Queda anotado con su nombre y la fecha.</span></div>

/* ═════════════════════════ APLICAR A UN GRUPO ═════════════════════════ */
export function QuincenaGrupo() {
  const { navigate, ctx, per, delMes, pagada, terminar } = useBase()
  const [modo, setModo] = useState('org')
  const [criterios, setCriterios] = useState({})
  const [sinPrueba, setSinPrueba] = useState(true)
  const [tipo, setTipo] = useState('porcentaje')
  const [valor, setValor] = useState('')
  const [cuando, setCuando] = useState(pagada ? 'ficha' : null)
  const hayCrit = Object.values(criterios).some(v => v?.length)
  const grupo = useMemo(() => (modo === 'todos' ? ctx.items.filter(it => !esExterno(it))
    : hayCrit ? cumplenLaRegla({ asignacion: { modo: 'org', criterios } }, ctx.items, ctx.porId) : []), [modo, hayCrit, criterios, ctx])
  const deprueba = grupo.filter(it => enPrueba(it.persona, per))
  const gente = sinPrueba ? grupo.filter(it => !enPrueba(it.persona, per)) : grupo
  const v = Number(String(valor).replace(',', '.')) || 0
  const nuevo = v > 0 ? { tipo, valor: v } : null
  const filas = gente.map(it => {
    const { d, antes } = vigente(it, delMes, cuando)
    return { it, antes, nuevo, que: nuevo ? queLePasa(antes, nuevo) : 'igual', monto: nuevo ? anticipoQuincena(d, nuevo).monto : 0 }
  })
  const cambian = nuevo ? filas.filter(f => f.que !== 'igual') : []
  const falta = !gente.length ? (modo === 'org' && !hayCrit ? 'Elija a quién' : 'Nadie en el grupo')
    : !nuevo ? 'Escriba el valor' : tipo === 'porcentaje' && v > 100 ? 'El porcentaje no puede pasar de 100'
      : !cuando ? 'Elija para cuándo es el cambio' : !cambian.length ? 'Todos ya tienen ese valor' : null
  return (
    <div className="content-scroll ql">
      <Cabecera titulo="Aplicar la quincena a un grupo" sub={`Cambia la quincena de quienes están hoy en el grupo, para ${nombreMes(per)} o de ahí en adelante. Es el mismo dato de la ficha.`} />
      <div className="ql-arriba">
          <section className="bc-bloque">
            <h2>A quién</h2>
            <Segmentado opciones={[{ id: 'org', label: 'Según organización' }, { id: 'todos', label: 'Toda la empresa' }]} valor={modo} onCambio={setModo} />
            {modo === 'org' && <CriteriosOrg criterios={criterios} ctx={{ ...ctx, uno: 'quincena' }} onCambio={setCriterios} />}
            <label className="aq-check">
              <input type="checkbox" checked={sinPrueba} onChange={e => setSinPrueba(e.target.checked)} />
              <span>Excluir a quienes están en período de prueba{deprueba.length ? ` (${num(deprueba.length)})` : ''}<small>Sus primeros 3 meses desde la fecha de ingreso.</small></span>
            </label>
          </section>
          <section className="bc-bloque">
            <h2>Cuánto</h2>
            <Segmentado opciones={[{ id: 'porcentaje', label: '% del básico' }, { id: 'monto', label: 'Monto fijo' }]} valor={tipo} onCambio={setTipo} />
            <label className="bc-campo"><span>{tipo === 'monto' ? 'Monto (Bs)' : 'Porcentaje del haber básico'}</span><input type="number" min="0" step="0.01" value={valor} onChange={e => setValor(e.target.value)} placeholder={tipo === 'monto' ? 'Ej.: 500' : 'Ej.: 10'} /></label>
          </section>
          <section className="bc-bloque">
            <h2>Para cuándo</h2>
            <ParaCuando per={per} pagada={pagada} cuando={cuando} setCuando={setCuando} />
            <div className="dc-aviso ok"><Info size={15} /><span><b>No queda una regla guardada.</b> Quien entre después viene sin quincena y aparece en «Sin quincena».</span></div>
          </section>
      </div>
      <section className="bc-bloque ql-lista">
          <h2>Quiénes <span className="ql-n">{num(gente.length)} en el grupo{nuevo ? ` · ${num(cambian.length)} cambian` : ''}</span></h2>
          {gente.length
            ? <TablaQuienes filas={filas} per={per} sinValor={!nuevo} />
            : <div className="qp-t-vacio"><b>{modo === 'org' && !hayCrit ? 'Todavía no hay nadie' : 'Nadie cumple los criterios'}</b><span>{modo === 'org' && !hayCrit ? 'Agregue un criterio arriba (regional, sucursal, cargo…) o elija «Toda la empresa».' : 'Pruebe con otros valores o quite un criterio.'}</span></div>}
          {cuando === 'ficha' && cambian.length > 0 && <AvisoFicha n={cambian.length} per={per} />}
      </section>
      <Pie falta={falta} etiqueta={etiquetaDe(cuando, cambian.length, per)} onCancelar={() => navigate(VOLVER)}
        onAplicar={() => terminar({ ids: cambian.map(f => f.it.persona.id), nuevo, cuando, que: `Aplicó a un grupo: ${valorTxt(nuevo)}` })} />
    </div>
  )
}

/* ═════════════════════════ SUBIR EXCEL ═════════════════════════ */
const TIPO_LARGO = { porcentaje: 'Porcentaje del haber básico', monto: 'Monto fijo' }
const tipoDeTexto = t => {
  const s = sinTildes(t)
  if (!s || /^(no|sin|ninguna?)\b/.test(s)) return { tipo: null }
  if (/porc|%|basico/.test(s)) return { tipo: 'porcentaje' }
  if (/monto|fijo|bs/.test(s)) return { tipo: 'monto' }
  return { error: `No se entiende «${t}»: escriba Porcentaje, Monto fijo o Sin quincena` }
}
/* RECONOCER LO SUBIDO: la fila de títulos (o la primera), CI o nombre, cómo y cuánto. Las demás
   columnas se ignoran. Devuelve lo que se aplica, lo que queda igual y las filas con error. */
function reconocer(filasExcel, items, delMes, cuando) {
  const iTit = filasExcel.findIndex(f => f.some(esTituloCi))
  const tit = iTit >= 0 ? filasExcel[iTit].map(sinTildes) : []
  const col = (re, porDefecto) => { const i = tit.findIndex(t => re.test(t)); return i >= 0 ? i : (iTit >= 0 ? -1 : porDefecto) }
  const cCi = iTit >= 0 ? filasExcel[iTit].findIndex(esTituloCi) : 0, cNom = col(/^nombre/, 1), cTipo = col(/^(como se calcula|tipo de anticipo|tipo$)/, 2), cVal = col(/^(valor|monto$|cuanto)/, 3)
  const celda = (f, i) => (i >= 0 ? f[i] : '')
  const porCi = new Map(items.map(it => [String(it.persona.ficha?.['1.11'] || '').replace(/\s/g, '').toLowerCase(), it]))
  const porNombre = new Map(items.map(it => [sinTildes(it.persona.name), it]))
  const vistos = new Set()
  const ok = [], errores = []
  filasExcel.slice(iTit >= 0 ? iTit + 1 : 1).forEach((f, i) => {
    if (!f.some(c => String(c ?? '').trim())) return
    const n = i + (iTit >= 0 ? iTit + 2 : 2)
    const mal = motivo => errores.push({ n, f, motivo })
    if (cTipo < 0 || cVal < 0) return mal('Faltan las columnas «Cómo se calcula» y «Valor»')
    const ci = String(celda(f, cCi) ?? '').replace(/\s/g, '').toLowerCase()
    const it = (ci && porCi.get(ci)) || porNombre.get(sinTildes(celda(f, cNom)))
    if (!it) return mal(ci ? 'No hay nadie activo con ese CI' : 'Falta el CI')
    if (vistos.has(it.persona.id)) return mal(`${it.persona.name} aparece más de una vez`)
    vistos.add(it.persona.id)
    const t = tipoDeTexto(celda(f, cTipo))
    if (t.error) return mal(t.error)
    const v = montoDeTexto(celda(f, cVal))
    const { d, antes } = vigente(it, delMes, cuando)
    let nuevo = { tipo: null, valor: 0 }
    if (t.tipo) {
      if (!(v > 0)) return mal('Falta el valor, o no es un número mayor que cero')
      if (t.tipo === 'porcentaje' && v > 100) return mal('El porcentaje no puede pasar de 100')
      if (t.tipo === 'monto' && d.haber && v > d.haber) return mal(`El monto pasa el haber básico (Bs ${bs(d.haber)})`)
      nuevo = { tipo: t.tipo, valor: v }
    }
    ok.push({ it, antes, nuevo, que: queLePasa(antes, nuevo), monto: anticipoQuincena(d, nuevo).monto })
  })
  return { ok, errores, sinTitulos: iTit < 0, titulos: iTit >= 0 ? filasExcel[iTit] : ['CI', 'Nombre', 'Cómo se calcula', 'Valor'] }
}

export function QuincenaExcel() {
  const { navigate, ctx, per, delMes, pagada, terminar } = useBase()
  const posibles = useMemo(() => columnasPosibles(ctx), [ctx])
  // Las columnas que lleva la plantilla se recuerdan: cada empresa decide las suyas.
  const [cols, setCols] = useLocalStorage('remuneracion_quincena_plantilla_columnas', ['cargo', 'sucursal'])
  const [modo, setModo] = useState('todos')
  const [criterios, setCriterios] = useState({})
  const [conQ, setConQ] = useState('todas')
  const archivo = useRef(null)
  const [crudo, setCrudo] = useState(null) // { nombre, filas }
  const [leyendo, setLeyendo] = useState(false)
  const [errorArchivo, setErrorArchivo] = useState('')
  const [cuando, setCuando] = useState(pagada ? 'ficha' : null)

  const hayCrit = Object.values(criterios).some(v => v?.length)
  const base = useMemo(() => (modo === 'todos' ? ctx.items.filter(it => !esExterno(it))
    : hayCrit ? cumplenLaRegla({ asignacion: { modo: 'org', criterios } }, ctx.items, ctx.porId) : []), [modo, hayCrit, criterios, ctx])
  const tiene = it => !!(delMes[it.persona.id]?.tipo || datosDeFicha(it.persona).anticipo?.tipo)
  const enPlantilla = base.filter(it => conQ === 'todas' || (conQ === 'con' ? tiene(it) : !tiene(it)))
  const elegidas = posibles.filter(c => cols.includes(c.id))
  const alternar = id => setCols(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))

  function bajarPlantilla() {
    const titulos = ['CI', 'Nombre', ...elegidas.map(c => c.label), 'Cómo se calcula', 'Valor']
    const filas = [...enPlantilla].sort((a, b) => a.persona.name.localeCompare(b.persona.name)).map(it => {
      const a = datosDeFicha(it.persona).anticipo
      return [it.persona.ficha?.['1.11'] || '', it.persona.name, ...elegidas.map(c => c.de(it)), a?.tipo ? TIPO_LARGO[a.tipo] : 'Sin quincena', a?.tipo ? Number(a.valor) : '']
    })
    const numericas = new Set([titulos.length - 1, ...elegidas.map((c, i) => (c.numero ? i + 2 : -1)).filter(i => i >= 0)])
    descargarXLSX(`Quincena - plantilla (${num(filas.length)} personas).xlsx`, titulos, filas, { hoja: 'Quincena', numericas })
  }
  const r = useMemo(() => (crudo ? reconocer(crudo.filas, ctx.items, delMes, cuando) : null), [crudo, ctx.items, delMes, cuando])
  const cambian = r ? r.ok.filter(f => f.que !== 'igual') : []
  function bajarErrores() {
    descargarXLSX(`Quincena - filas con error de ${crudo.nombre.replace(/\.(xlsx|csv)$/i, '')}.xlsx`, ['Fila', ...r.titulos, 'Motivo'],
      r.errores.map(e => [e.n, ...r.titulos.map((_, i) => e.f[i] ?? ''), e.motivo]), { hoja: 'Con error', numericas: new Set([0]) })
  }
  async function subir(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setLeyendo(true); setErrorArchivo('')
    try { setCrudo({ nombre: f.name, filas: await leerPlanilla(f) }) } catch (err) { setCrudo(null); setErrorArchivo(err.message || 'No se pudo leer el archivo') }
    setLeyendo(false)
  }
  const falta = !r ? 'Suba el archivo' : !r.ok.length ? 'Ninguna fila se puede aplicar' : !cuando ? 'Elija para cuándo es el cambio' : !cambian.length ? 'Nadie cambia con este archivo' : null

  return (
    <div className="content-scroll ql">
      <Cabecera titulo="Subir la quincena desde Excel" sub="Baje la plantilla con las personas y las columnas que necesite, cámbiela y súbala. Se reconoce a cada persona por su CI; quien no viene en el archivo queda como está." />

      <section className="bc-bloque">
        <h2><span className="ql-paso">1</span> Arme la plantilla</h2>
        <div className="ql-grid ql-grid-plantilla">
          <div className="ql-form">
            <div className="bc-campo"><span>A quiénes</span><Segmentado opciones={[{ id: 'todos', label: 'Toda la empresa' }, { id: 'org', label: 'Según organización' }]} valor={modo} onCambio={setModo} /></div>
            {modo === 'org' && <CriteriosOrg criterios={criterios} ctx={{ ...ctx, uno: 'quincena' }} onCambio={setCriterios} />}
            <div className="bc-campo"><span>Su quincena hoy</span><Segmentado opciones={[{ id: 'todas', label: 'Todas' }, { id: 'con', label: 'Con quincena' }, { id: 'sin', label: 'Sin quincena' }]} valor={conQ} onCambio={setConQ} /></div>
            <div className="bc-campo">
              <span>Columnas que lleva, además de CI, nombre, cómo y valor</span>
              <div className="ql-cols">
                {posibles.map(c => <label key={c.id} className={`ql-col${cols.includes(c.id) ? ' on' : ''}`}><input type="checkbox" checked={cols.includes(c.id)} onChange={() => alternar(c.id)} />{c.label}</label>)}
              </div>
              <small>Solo informan: al subir se leen CI, nombre, cómo se calcula y valor. Se recuerdan para la próxima vez.</small>
            </div>
            <button type="button" className="pl-btn-save bc-chico ql-bajar" disabled={!enPlantilla.length} onClick={bajarPlantilla}><Download size={14} /> Bajar la plantilla ({num(enPlantilla.length)} {enPlantilla.length === 1 ? 'persona' : 'personas'})</button>
          </div>
          <TablaPersonas titulo="En la plantilla" gente={enPlantilla} ctx={ctx} sinFiltros
            columnas={[...elegidas.map(c => ({ id: c.id, label: c.label, n: c.numero, de: it => (c.numero ? bs(Number(c.de(it)) || 0) : c.de(it)) })),
              { id: 'quincena', label: 'Quincena hoy', n: true, de: it => valorTxt(delMes[it.persona.id] || datosDeFicha(it.persona).anticipo) }]}
            vacio={modo === 'org' && !hayCrit ? 'Todavía no hay nadie' : 'Nadie con estos filtros'}
            ayuda={modo === 'org' && !hayCrit ? 'Agregue un criterio (regional, sucursal, cargo…) o elija «Toda la empresa».' : 'Pruebe con otros valores.'} />
        </div>
      </section>

      <section className="bc-bloque">
        <h2><span className="ql-paso">2</span> Súbala</h2>
        <div className="aq-subir">
          <button type="button" className={crudo ? 'pl-btn-cancel bc-chico' : 'pl-btn-save bc-chico'} onClick={() => archivo.current?.click()} disabled={leyendo}><Upload size={14} /> {crudo ? 'Subir otro archivo' : 'Subir Excel'}</button>
          <span className="bc-tenue">{leyendo ? 'Leyendo…' : crudo ? crudo.nombre : 'Excel (.xlsx) o separado por comas (.csv)'}</span>
          <input ref={archivo} type="file" accept=".xlsx,.csv" hidden onChange={subir} />
        </div>
        {errorArchivo && <div className="dc-aviso"><AlertTriangle size={15} /><span>{errorArchivo}</span></div>}
        {r && <>
          {r.sinTitulos && <div className="dc-aviso"><Info size={15} /><span>No hay una fila de títulos con «CI»: se leyeron las columnas en el orden de la plantilla (<b>CI, nombre, cómo se calcula y valor</b>). Si no es así, ponga esos títulos y vuelva a subirlo.</span></div>}
          <div className="aq-res">
            <div><b>{num(cambian.length)}</b><small>cambian</small></div>
            <div><b>{num(r.ok.length - cambian.length)}</b><small>sin cambios</small></div>
            <div className={r.errores.length ? 'mal' : ''}><b>{num(r.errores.length)}</b><small>con error</small></div>
          </div>
          <AvisoErrores key={crudo?.nombre} errores={r.errores} onBajar={bajarErrores} />
        </>}
      </section>

      {r && r.ok.length > 0 && (
        <section className="bc-bloque">
          <h2><span className="ql-paso">3</span> Revise y aplique <span className="ql-n">{num(r.ok.length)} {r.ok.length === 1 ? 'fila' : 'filas'} · {num(cambian.length)} cambian</span></h2>
          <div className="bc-campo"><span>¿Para cuándo?</span><ParaCuando per={per} pagada={pagada} cuando={cuando} setCuando={setCuando} /></div>
          <TablaQuienes filas={r.ok} per={per} />
          {cuando === 'ficha' && cambian.length > 0 && <AvisoFicha n={cambian.length} per={per} />}
        </section>
      )}

      {/* El pie, solo con un archivo subido: antes tapaba el paso 1 con «Aplicar» apagado. */}
      {r && <Pie falta={falta} etiqueta={etiquetaDe(cuando, cambian.length, per)} onCancelar={() => navigate(VOLVER)}
        onAplicar={() => terminar({ ids: cambian.map(f => f.it.persona.id), nuevos: Object.fromEntries(cambian.map(f => [f.it.persona.id, f.nuevo])), cuando, que: `Subió el Excel «${crudo.nombre}»` })} />}
    </div>
  )
}

import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ChevronLeft, Download, Info, Search, Upload } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUser } from '../../context/UserContext'
import { cumplenLaRegla } from '../../data/remuneracion/bonosEmpresa'
import { ahora, nombreMes } from '../../data/remuneracion/periodos'
import { estadoF110 } from '../../data/remuneracion/formulario110'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { leerPlanilla, montoDeTexto } from '../../data/remuneracion/lectura'
import { CriteriosOrg, TablaPersonas } from './asignacion'
import { Paginacion, Persona, Segmentado, bs, num, sinTildes, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { useMesCalculado } from './descuentosComunes'
import { useConfigRcIva, useF110, usePeriodos } from './useRemuneracion'
import { impuestoNetoDe, simularRc, sinFormularioDe, useMesesRcIva } from './rcIvaComunes'
import { columnasPosibles, esTituloCi } from './plantillaExcel'
import { AvisoErrores, Pie } from './QuincenaLote'
import './remuneracion.css'

/* RC-IVA › SUBIR LA CASILLA 693 DESDE EXCEL, EN PANTALLA ENTERA (05/11/2026, paquete 4).

   Reemplaza a «Pegar desde Excel». Decisión P6 del HTML «Propuestas para decidir» (30/10): un solo
   botón «Subir Excel»; QUIEN NO VIENE EN EL ARCHIVO QUEDA COMO ESTÁ, así se pueden subir varios en
   el mes (por sucursal, por ejemplo) sin que uno borre al otro; y su comentario: poder bajar en otro
   Excel las filas con error. Las reglas que acompañaban la propuesta:
     · Se reconoce SOLO POR CI: para un impuesto, un nombre parecido es un riesgo.
     · Un monto que ya estaba se reemplaza y la revisión muestra el antes y el después.
     · Las filas con error no frenan a las demás: se listan y se aplican las buenas.
     · Pasado el día límite o con la planilla aprobada, el botón no se muestra (en el Registro).
   Arma la plantilla como la de la quincena (pedido del 05/11): a quiénes, con filtros, y qué columnas
   lleva, que la empresa decide y se recuerdan. Lo subido lo carga RRHH: queda verificado. Al aplicar
   se vuelve al Registro, que muestra el aviso con «Deshacer». */

const VOLVER = '/remuneracion/rc-iva/registro'
const QUE = { nuevo: 'Nuevo', cambia: 'Cambia el monto', verifica: 'Queda verificado', igual: 'Sin cambios' }
const COL_693 = /^(casilla ?693|casilla|693|credito|monto)/

/* El monto que rige hoy para una persona: lo registrado, salvo que se haya rechazado. */
const vigente = reg => (reg && !reg.rechazado ? Number(reg.casilla693) || 0 : null)

/* RECONOCER LO SUBIDO: la fila de títulos (la que tiene «CI»), el CI y la casilla 693. Las demás
   columnas se ignoran. Una celda de la casilla vacía no es error: esa persona queda como está. */
function reconocer(filasExcel, filas) {
  const iTit = filasExcel.findIndex(f => f.some(esTituloCi))
  const tit = iTit >= 0 ? filasExcel[iTit].map(sinTildes) : []
  const col = (re, porDefecto) => { const i = tit.findIndex(t => re.test(t)); return i >= 0 ? i : (iTit >= 0 ? -1 : porDefecto) }
  const cCi = iTit >= 0 ? filasExcel[iTit].findIndex(esTituloCi) : 0
  const c693 = col(COL_693, 1)
  const porCi = new Map(filas.map(x => [String(x.r.f?.['1.11'] || '').replace(/\s/g, '').toLowerCase(), x]))
  const vistos = new Set()
  const ok = [], errores = []
  let vacias = 0
  filasExcel.slice(iTit >= 0 ? iTit + 1 : 1).forEach((f, i) => {
    if (!f.some(c => String(c ?? '').trim())) return
    const n = i + (iTit >= 0 ? iTit + 2 : 2)
    const mal = motivo => errores.push({ n, f, motivo })
    if (c693 < 0) return mal('Falta la columna «Casilla 693»')
    const ci = String(f[cCi] ?? '').replace(/\s/g, '').toLowerCase()
    if (!ci) return mal('Falta el CI')
    const x = porCi.get(ci)
    if (!x) return mal(`Nadie con el CI ${f[cCi]} en la planilla del mes`)
    if (vistos.has(x.r.persona.id)) return mal(`${x.r.persona.name} aparece más de una vez`)
    vistos.add(x.r.persona.id)
    const crudo = String(f[c693] ?? '').trim()
    if (!crudo) { vacias++; return }
    const monto = montoDeTexto(crudo)
    if (monto == null) return mal(`«${crudo}» no es un monto`)
    if (!(monto > 0)) return mal('El monto debe ser mayor que cero')
    if (x.est === 'aplicado') return mal('Ya está aplicado: la planilla está aprobada')
    const antes = vigente(x.reg)
    const que = antes == null ? 'nuevo' : antes !== monto ? 'cambia' : x.reg.verificado ? 'igual' : 'verifica'
    ok.push({ x, antes, monto, que, sim: x.r.rc ? simularRc(x.r.rc, monto) : null })
  })
  return { ok, errores, vacias, sinTitulos: iTit < 0, titulos: iTit >= 0 ? filasExcel[iTit] : ['CI', 'Casilla 693'] }
}

/* LA TABLA DE LA REVISIÓN: el antes y el después de la casilla 693 y lo que se retendría con ella. */
function TablaRevision({ filas }) {
  const [ver, setVer] = useState('cambian')
  const [busca, setBusca] = useState('')
  const cuenta = k => filas.filter(f => (k === 'cambian' ? f.que !== 'igual' : f.que === k)).length
  const lista = filas.filter(f => ver === 'todas' || (ver === 'cambian' ? f.que !== 'igual' : f.que === ver))
    .filter(f => !busca || sinTildes(`${f.x.r.persona.name} ${f.x.r.f?.['1.11'] || ''}`).includes(sinTildes(busca)))
    .sort((a, b) => a.x.r.persona.name.localeCompare(b.x.r.persona.name))
  const pag = usePaginado(lista, 15, `${ver}|${busca}|${filas.length}`)
  return (<>
    <div className="bc-barra" style={{ margin: 0 }}>
      <div className="bc-filtros">
        {[['cambian', 'Cambian'], ['nuevo', 'Nuevos'], ['cambia', 'Cambian el monto'], ['verifica', 'Quedan verificados'], ['igual', 'Sin cambios'], ['todas', 'Todas']]
          .filter(([k]) => k === 'cambian' || k === 'todas' || cuenta(k) > 0)
          .map(([k, t]) => <button key={k} type="button" className={`bc-fil${ver === k ? ' on' : ''}`} onClick={() => setVer(k)}>{t} <b>{num(k === 'todas' ? filas.length : cuenta(k))}</b></button>)}
      </div>
      <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o CI" value={busca} onChange={e => setBusca(e.target.value)} /></label>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb ql-rev">
        <thead><tr><th>Colaborador</th><th className="n">RC-IVA del mes</th><th className="n">Casilla 693</th><th>Con este monto</th></tr></thead>
        <tbody>
          {pag.visibles.map(f => (
            <tr key={f.x.r.persona.id} className={f.que === 'igual' ? 'ql-igual' : ''}>
              {/* Cuatro columnas (prueba de UX del 05/11): el CI va con la persona y el antes con el
                  después, para que lo que pasa se vea sin desplazar la tabla en una pantalla chica. */}
              <td><Persona persona={f.x.r.persona} sub={[`CI ${f.x.r.f?.['1.11'] || '—'}`, f.x.r.persona.cargo].filter(Boolean).join(' · ')} /></td>
              <td className="n">{bs(impuestoNetoDe(f.x.r))}</td>
              <td className="n">{f.que === 'cambia' && <span className="dc-tachado">{bs(f.antes)}</span>}{f.que === 'cambia' && ' → '}<b>{bs(f.monto)}</b>{f.que !== 'igual' && <small className="aq-que">{QUE[f.que]}</small>}</td>
              <td>{!f.sim ? <span className="bc-tenue">—</span> : f.sim.rcIva > 0
                ? <span className="rc-res"><span>Se retendría <b>{f.sim.sinUfv ? '≈ ' : ''}{bs(f.sim.rcIva)}</b></span></span>
                : <span className={`rc-res${f.sim.siguiente > 0 ? ' verde' : ''}`}><span>No paga{f.sim.siguiente > 0 && <> · <b>le quedan {f.sim.sinUfv ? '≈ ' : ''}Bs {bs(f.sim.siguiente)}</b></>}</span></span>}</td>
            </tr>
          ))}
          {!lista.length && <tr><td colSpan={4} className="bc-vacio">Nadie en esta vista.</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="bc-pie bc-pie-pag"><span>{lista.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(lista.length)}` : '0'}</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
  </>)
}

export default function RcIvaExcel() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const meses = useMesesRcIva()
  const per = params.get('mes') && meses.includes(params.get('mes')) ? params.get('mes') : meses[0]
  const volver = `${VOLVER}?mes=${per}`
  const mesTxt = nombreMes(per)
  const [periodos] = usePeriodos()
  const aprobada = periodos[per]?.estado === 'aprobada'
  const [f110, setF110] = useF110()
  const [cfg] = useConfigRcIva()
  const { currentUser } = useUser()
  const ctx = usePersonasConUbicacion()
  const mes = useMesCalculado(per)

  const regs = useMemo(() => f110[per] || {}, [f110, per])
  const filas = useMemo(() => (mes?.filas || []).filter(r => !r.sinCalculo).map(r => {
    const reg = regs[r.persona.id] || null
    return { r, reg, est: estadoF110(reg, aprobada), paga: sinFormularioDe(r) > 0 }
  }), [mes, regs, aprobada])

  const posibles = useMemo(() => [...columnasPosibles(ctx), { id: 'rciva', label: 'RC-IVA del mes', numero: true, rc: true }], [ctx])
  const [cols, setCols] = useLocalStorage('remuneracion_rciva_plantilla_columnas', ['cargo', 'sucursal'])
  const [quienes, setQuienes] = useState('paga')
  const [modo, setModo] = useState('todos')
  const [criterios, setCriterios] = useState({})
  const archivo = useRef(null)
  const [crudo, setCrudo] = useState(null) // { nombre, filas }
  const [leyendo, setLeyendo] = useState(false)
  const [errorArchivo, setErrorArchivo] = useState('')

  const hayCrit = Object.values(criterios).some(v => v?.length)
  const enOrg = useMemo(() => (modo === 'todos' ? null
    : new Set((hayCrit ? cumplenLaRegla({ asignacion: { modo: 'org', criterios } }, ctx.items, ctx.porId) : []).map(it => it.persona.id))), [modo, hayCrit, criterios, ctx])
  const sinPresentar = x => x.paga && (x.est === 'sin' || x.est === 'rechazado')
  const FILTRO = { paga: x => x.paga, sin: sinPresentar, todos: () => true }
  const cuantos = k => filas.filter(x => FILTRO[k](x) && (!enOrg || enOrg.has(x.r.persona.id))).length
  const enPlantilla = filas.filter(x => FILTRO[quienes](x) && (!enOrg || enOrg.has(x.r.persona.id)))
  const itDe = useMemo(() => new Map(ctx.items.map(it => [it.persona.id, it])), [ctx.items])
  const gente = enPlantilla.map(x => itDe.get(x.r.persona.id)).filter(Boolean)
  const filaDe = new Map(filas.map(x => [x.r.persona.id, x]))
  const elegidas = posibles.filter(c => cols.includes(c.id))
  const alternar = id => setCols(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))

  function bajarPlantilla() {
    const titulos = ['CI', 'Nombre', ...elegidas.map(c => c.label), 'Casilla 693']
    const lineas = [...enPlantilla].sort((a, b) => a.r.persona.name.localeCompare(b.r.persona.name)).map(x => {
      const it = itDe.get(x.r.persona.id) || { persona: x.r.persona }
      const v = vigente(x.reg)
      return [x.r.f?.['1.11'] || '', x.r.persona.name, ...elegidas.map(c => (c.rc ? impuestoNetoDe(x.r) : c.de(it))), v ?? '']
    })
    const numericas = new Set([titulos.length - 1, ...elegidas.map((c, i) => (c.numero ? i + 2 : -1)).filter(i => i >= 0)])
    descargarXLSX(`Formulario 110 de ${mesTxt} - plantilla (${num(lineas.length)} personas).xlsx`, titulos, lineas, { hoja: 'Casilla 693', numericas })
  }

  const r = useMemo(() => (crudo ? reconocer(crudo.filas, filas) : null), [crudo, filas])
  const cambian = r ? r.ok.filter(f => f.que !== 'igual') : []
  function bajarErrores() {
    descargarXLSX(`Formulario 110 - filas con error de ${crudo.nombre.replace(/\.(xlsx|csv)$/i, '')}.xlsx`, ['Fila', ...r.titulos, 'Motivo'],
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

  /* Aplicar: lo subido lo carga RRHH y queda verificado. Si había un formulario subido por el
     trabajador, se guarda lo que él escribió (como al verificar a mano) y se conserva su foto. */
  function aplicar() {
    const cuando = ahora()
    const verificado = { por: currentUser.name, cuando }
    const antes = cambian.map(f => [f.x.r.persona.id, regs[f.x.r.persona.id] || null])
    setF110(prev => {
      const m = { ...(prev[per] || {}) }
      for (const { x, monto } of cambian) {
        const a = m[x.r.persona.id]
        m[x.r.persona.id] = a && !a.rechazado
          ? { ...a, casilla693: monto, ...(a.cargo === 'trabajador' && a.antes == null && a.casilla693 !== monto ? { antes: a.casilla693 } : {}), deExcel: true, verificado }
          : { casilla693: monto, respaldo: null, cargo: 'rrhh', por: currentUser.name, cuando, verificado, deExcel: true }
      }
      return { ...prev, [per]: m }
    })
    const n = cambian.length
    navigate(volver, { state: { deshacerF110: { per, antes, texto: `${num(n)} ${n === 1 ? 'formulario registrado' : 'formularios registrados'} desde «${crudo.nombre}».${r.errores.length ? ` ${num(r.errores.length)} con error quedaron fuera.` : ''}` } } })
  }

  const falta = !r ? 'Suba el archivo' : !r.ok.length ? 'Ninguna fila se puede aplicar' : !cambian.length ? 'Nadie cambia con este archivo' : null

  if (aprobada) {
    return (
      <div className="content-scroll ql">
        <button type="button" className="bc-volver" onClick={() => navigate(volver)}><ChevronLeft size={15} /> Registro del Formulario 110</button>
        <div className="bl-info"><Info size={16} /><span>La planilla de {mesTxt} está aprobada: los formularios quedaron aplicados y no se suben más.</span></div>
      </div>
    )
  }

  return (
    <div className="content-scroll ql">
      <button type="button" className="bc-volver" onClick={() => navigate(volver)}><ChevronLeft size={15} /> Registro del Formulario 110</button>
      <div className="pl-header"><div>
        <h1 className="pl-title">Subir la casilla 693 de {mesTxt}</h1>
        <p className="pl-subtitle">Baje la plantilla con las personas y las columnas que necesite, llene la casilla 693 y súbala. Se reconoce a cada persona por su CI; quien no viene en el archivo, o viene con la casilla vacía, queda como está.</p>
      </div></div>

      <section className="bc-bloque">
        <h2><span className="ql-paso">1</span> Arme la plantilla</h2>
        <div className="ql-grid ql-grid-plantilla">
          <div className="ql-form">
            <div className="bc-campo"><span>A quiénes</span><Segmentado opciones={[{ id: 'todos', label: 'Toda la empresa' }, { id: 'org', label: 'Según organización' }]} valor={modo} onCambio={setModo} /></div>
            {modo === 'org' && <CriteriosOrg criterios={criterios} ctx={{ ...ctx, uno: 'lugar en la plantilla' }} onCambio={setCriterios} />}
            <div className="bc-campo"><span>Su RC-IVA este mes</span>
              <Segmentado opciones={[{ id: 'paga', label: `Pagan RC-IVA (${num(cuantos('paga'))})` }, { id: 'sin', label: `Sin presentar (${num(cuantos('sin'))})` }, { id: 'todos', label: `Todos (${num(cuantos('todos'))})` }]} valor={quienes} onCambio={setQuienes} />
            </div>
            <div className="bc-campo">
              <span>Columnas que lleva, además de CI, nombre y casilla 693</span>
              <div className="ql-cols">
                {posibles.map(c => <label key={c.id} className={`ql-col${cols.includes(c.id) ? ' on' : ''}`}><input type="checkbox" checked={cols.includes(c.id)} onChange={() => alternar(c.id)} />{c.label}</label>)}
              </div>
              <small>Solo informan: al subir se leen el CI y la casilla 693. Se recuerdan para la próxima vez.</small>
            </div>
            <button type="button" className="pl-btn-save bc-chico ql-bajar" disabled={!enPlantilla.length} onClick={bajarPlantilla}><Download size={14} /> Bajar la plantilla ({num(enPlantilla.length)} {enPlantilla.length === 1 ? 'persona' : 'personas'})</button>
          </div>
          <TablaPersonas titulo="En la plantilla" gente={gente} ctx={ctx} sinFiltros
            columnas={[...elegidas.map(c => ({ id: c.id, label: c.label, n: c.numero, de: it => (c.rc ? bs(impuestoNetoDe(filaDe.get(it.persona.id)?.r)) : c.numero ? bs(Number(c.de(it)) || 0) : c.de(it)) })),
              { id: '693', label: 'Casilla 693', n: true, de: it => { const v = vigente(filaDe.get(it.persona.id)?.reg); return v == null ? '' : bs(v) } }]}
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
          {r.sinTitulos && <div className="dc-aviso"><Info size={15} /><span>No hay una fila de títulos con «CI»: se leyó la <b>primera columna como CI</b> y la <b>segunda como casilla 693</b>. Si no es así, ponga esos títulos y vuelva a subirlo.</span></div>}
          <div className="aq-res">
            <div><b>{num(cambian.length)}</b><small>se registran</small></div>
            <div><b>{num(r.ok.length - cambian.length + r.vacias)}</b><small>quedan como están</small></div>
            <div className={r.errores.length ? 'mal' : ''}><b>{num(r.errores.length)}</b><small>con error</small></div>
          </div>
          <AvisoErrores key={crudo?.nombre} errores={r.errores} onBajar={bajarErrores} />
        </>}
      </section>

      {r && r.ok.length > 0 && (
        <section className="bc-bloque">
          <h2><span className="ql-paso">3</span> Revise y aplique <span className="ql-n">{num(r.ok.length)} {r.ok.length === 1 ? 'fila' : 'filas'} con monto · {num(cambian.length)} cambian</span></h2>
          <TablaRevision filas={r.ok} />
          {cfg.respaldo === 'obligatorio' && cambian.some(f => !f.x.reg?.respaldo) && <div className="dc-aviso"><Info size={15} /><span>La configuración pide respaldo: quienes no tienen la foto o el PDF quedan marcados «sin respaldo» hasta que se adjunte en su fila.</span></div>}
        </section>
      )}

      {/* El pie, solo con un archivo subido: antes tapaba el paso 1 con «Aplicar» apagado. */}
      {r && <Pie falta={falta} etiqueta={`Registrar ${num(cambian.length)} ${cambian.length === 1 ? 'formulario' : 'formularios'}`} onCancelar={() => navigate(volver)} onAplicar={aplicar} />}
    </div>
  )
}

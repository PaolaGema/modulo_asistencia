import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, Check, ChevronLeft, Download, FileSpreadsheet, Info, Lock, RotateCcw, Search, Upload, X } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { esExterno } from '../../data/remuneracion/bonosEmpresa'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { leerPlanilla } from '../../data/remuneracion/lectura'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { TablaPersonas, ciDe, codigoDe, columnaLugar, valorDe } from './asignacion'
import { Paginacion, Segmentado, num, nombreValor, opcionesCriterio, sinTildes, usePaginado } from './bonosComunes'
import { useConcepto } from './concepto'
import { esTituloCi } from './plantillaExcel'
import { useEnPasos } from './pasos'

/* A QUIÉN LE TOCA › DESDE UN EXCEL (08/12/2026, HTML «Bonos y descuentos · Subir la lista de a
   quién le toca · Ejemplo de mejora», v2, aprobado por Israel). La cuarta forma del bloque 3: una
   lista FIJA de personas que se sube en un Excel. Sirve igual para bonos y descuentos.

     · SubirLista   pantalla entera, sin ventanas (pedido de siempre de Israel), en tres pasos:
                    1 · Armar la plantilla  se eligen las columnas (CI fijo; código, nombre, los
                        niveles de Organización y cargo) y si viene con todo el personal o vacía.
                        Sucursal, área y cargo llevan una lista desplegable con los nombres de
                        Organización (hoja «Listas de Souly»). «¿Aplica?» (Sí/No) va solo cuando
                        viene con todo el personal: vacía, la que está en el Excel es la que entra.
                    2 · Subir  y, SOLO si el archivo no es la plantilla de Souly, decir qué es cada
                        columna (ref. Mailchimp «Match column labels», Rox «Map your columns»).
                    3 · Revisar y corregir  una tabla con lo que se leyó (ref. Resend: todas ·
                        bien · con error). En rojo lo que no está escrito como en Organización: se
                        elige el bueno en una lista, el más parecido primero (★); «Corregir de una
                        vez» arregla todas las filas con el mismo valor. En ámbar, si el valor existe
                        pero la ficha de la persona dice otro.
     · BloqueExcel  lo que se ve en el bloque 3 con este modo: el archivo, la lista y «Subir otra vez».

   DECISIONES (pantalla «Para decidir» del HTML):
     1 · El CI decide; sucursal, área y cargo solo CONTROLAN. Corregirlos cambia lo leído, nunca
         Organización.
     2 · Se puede seguir con filas por corregir: quedan afuera y el botón dice cuántas entran.
     3 · La plantilla trae listas desplegables.
     5 · La lista queda fija: quien se cambia de área sigue; quien se va de la empresa sale solo.
     6 · Si ya había una lista, se pregunta: reemplazarla (marcado) o sumar. Y el aviso trae «Deshacer».
     7 · Sin montos: los montos que cambian por persona van en «Carga mensual».
   Las mayúsculas, las tildes y los espacios de más no cuentan como error: «logistica» es Logística. */

const APLICA = { id: 'aplica', label: '¿Aplica?' }
const POR_PAGINA = 20
const cargoDe = it => it.puesto?.nombre || it.persona.cargo || ''

/* Las columnas que puede llevar la plantilla. Los niveles son los que la empresa encendió en
   Organización, con su nombre («Agencia», «Área organizacional»). */
export function camposDe(ctx) {
  const org = (ctx.criterios || []).filter(c => c.on && (c.eje === 'fisica' || c.eje === 'organizacional'))
  return [
    { id: 'ci', label: 'CI', grupo: 'encontrar', fijo: true, ayuda: 'Siempre va: con esto Souly encuentra a cada uno.', de: ciDe },
    { id: 'codigo', label: 'Código', grupo: 'encontrar', ayuda: 'El de la ficha. Para quien no tiene CI cargado.', de: codigoDe },
    { id: 'nombre', label: 'Nombre completo', grupo: 'ubicar', de: it => it.persona.name },
    ...org.map(c => ({
      id: c.key, key: c.key, label: c.label, grupo: 'ubicar', lista: true, anidable: c.key === 'unidad' || !!c.anidable,
      de: it => { const v = valorDe(it, c.key); return v ? nombreValor(c.key, v, ctx) : '' },
    })),
    { id: 'cargo', key: 'cargo', label: 'Cargo', grupo: 'ubicar', lista: true, de: cargoDe },
  ]
}
const opcionesDe = (campo, ctx) => [...new Set(opcionesCriterio(campo.key, ctx).map(o => o.nombre))]

/* Los nombres que «valen» para una persona en un nivel: el suyo y, si el nivel se anida (la unidad),
   también los de arriba. Quien está en «Ventas Santa Cruz» también está en «Gerencia Comercial». */
function suyos(it, campo, ctx) {
  if (!campo.anidable) return [campo.de(it)].filter(Boolean)
  const out = []
  let n = ctx.porId.get(valorDe(it, campo.key))
  for (let i = 0; n && i < 30; i++) { out.push(n.nombre); n = ctx.porId.get(n.padreId) }
  return out
}

/* ¿Qué tan parecido es lo escrito a un nombre de Organización? De 0 a 1. Reconoce abreviaturas
   («Vtas» → Ventas, «Sta. Cruz» → Santa Cruz), siglas («RRHH» → Recursos Humanos) y errores de dedo. */
const limpio = s => sinTildes(s).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const enOrden = (s, t) => { let i = 0; for (const ch of t) if (ch === s[i]) i++; return i === s.length }
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
export function parecido(escrito, nombre) {
  const x = limpio(escrito), y = limpio(nombre)
  if (!x || !y) return 0
  if (x === y) return 1
  if (y.startsWith(x) || x.startsWith(y)) return 0.9
  const px = x.split(' '), py = y.split(' ')
  const sigla = py.map(w => w[0]).join('')
  if (x.replace(/ /g, '').replace(/(.)\1+/g, '$1') === sigla.replace(/(.)\1+/g, '$1') && sigla.length > 1) return 0.88
  if (px.length === py.length && px.every((w, i) => w[0] === py[i][0] && enOrden(w, py[i]))) return 0.86
  if (y.includes(x) || x.includes(y)) return 0.75
  return Math.max(0, 1 - distancia(x, y) / Math.max(x.length, y.length))
}
const ordenarPorParecido = (escrito, opciones) => opciones.map(o => ({ o, p: parecido(escrito, o) })).sort((a, b) => b.p - a.p || a.o.localeCompare(b.o))

/* Qué es cada columna del archivo, adivinando por el título (y por lo que trae, para Sí/No). */
function adivinar(titulo, campos, muestra) {
  const s = limpio(titulo)
  if (!s) return 'no'
  const exacto = [...campos, APLICA].find(c => limpio(c.label) === s)
  if (exacto) return exacto.id
  if (esTituloCi(titulo)) return 'ci'
  if (/^cod/.test(s)) return 'codigo'
  if (/nombre|apellido|colaborador|empleado|trabajador|persona/.test(s)) return 'nombre'
  if (/cargo|puesto/.test(s)) return 'cargo'
  const sinonimos = { sucursal: /sucursal|agencia|ciudad|oficina|sede|filial/, regional: /regional|region|zona/, unidad: /area|unidad|departamento|depto|seccion/, centro: /centro/, negocio: /negocio/ }
  for (const c of campos.filter(c => c.lista && c.id !== 'cargo')) if (sinonimos[c.key]?.test(s) || s.includes(limpio(c.label))) return c.id
  const vals = muestra.map(limpio).filter(Boolean)
  if (/aplica|le toca|corresponde/.test(s) || (vals.length && vals.every(v => /^(si|no|s|n|x)$/.test(v)))) return 'aplica'
  return 'no'
}
const esSi = t => /^(si|s|x|1|ok|aplica)$/.test(limpio(t))
const normCi = s => String(s ?? '').replace(/[\s.]/g, '').toLowerCase()
const digitos = s => String(s ?? '').replace(/\D/g, '')

/* ── LO QUE LLEVA EL EDITOR (del bono o del descuento) ─────────────────────────────────────────
   Si está subiendo una lista, el editor muestra esta pantalla en lugar del formulario: así no se
   pierde lo que se estaba editando. Al usar la lista, vuelve al formulario con el aviso y «Deshacer».
   `cambiar` es el del editor (marca que hay cambios y normaliza). */
export function useListaExcel(b, cambiar, quien) {
  const [subiendo, setSubiendo] = useState(null) // 'plantilla' · 'subir'
  const [aviso, setAviso] = useState(null) // { n, archivo, corregidas, como, antes }
  const a = b.asignacion
  const hayLista = a.modo === 'excel' && !!a.excel?.personas?.length
  function usar(r) {
    const previas = hayLista && r.como === 'sumar' ? a.excel.personas : []
    const personas = [...new Set([...previas, ...r.ids])]
    cambiar({ asignacion: { ...a, modo: 'excel', excel: { personas, archivo: r.archivo, fecha: ahora(), quien, conSi: r.conSi + (previas.length ? a.excel.conSi || 0 : 0), corregidas: r.corregidas } } })
    setAviso({ n: r.ids.length, archivo: r.archivo, corregidas: r.corregidas, como: r.como, antes: a })
    setSubiendo(null)
  }
  return {
    subiendo, aviso,
    abrir: paso => { setAviso(null); setSubiendo(paso) },
    cerrarAviso: () => setAviso(null),
    deshacer: () => { if (aviso) cambiar({ asignacion: aviso.antes }); setAviso(null) },
    // Para el historial al guardar: «Subió la lista premio-dic.xlsx: 193 personas, 11 celdas corregidas».
    detalle: existente => {
      const x = a.modo === 'excel' ? a.excel : null
      const antes = existente?.asignacion?.excel
      if (!x?.personas?.length || (antes && antes.fecha === x.fecha)) return undefined
      return [`Subió la lista ${x.archivo}: ${x.personas.length} ${x.personas.length === 1 ? 'persona' : 'personas'}${x.corregidas ? `, ${x.corregidas} ${x.corregidas === 1 ? 'celda corregida' : 'celdas corregidas'}` : ''}`]
    },
    props: (nombre, ctx, gente) => ({ inicio: subiendo, nombre, ctx, yaLesToca: new Set(gente.map(it => it.persona.id)), hayLista, onVolver: () => setSubiendo(null), onUsar: usar }),
  }
}

/* ── LA PANTALLA ENTERA ─────────────────────────────────────────────────────────────────────── */
export function SubirLista({ inicio = 'plantilla', nombre, ctx, yaLesToca, hayLista, onVolver, onUsar }) {
  const k = useConcepto()
  const [paso, setPaso] = useState(inicio) // 'plantilla' · 'subir' · 'columnas' · 'revisar'
  const [crudo, setCrudo] = useState(null) // { nombre, filas, iTit, titulos, propia }
  const [mapa, setMapa] = useState([])
  const campos = useMemo(() => camposDe(ctx), [ctx])
  const titulo = nombre?.trim() || `${k.Uno} sin nombre`
  const pasos = crudo && !crudo.propia ? ['El archivo', 'Columnas', 'Revisar y corregir'] : ['El archivo', 'Revisar y corregir']
  const actual = { subir: 0, columnas: 1, revisar: crudo && !crudo.propia ? 2 : 1 }[paso]

  const leido = (archivo, filas) => {
    let iTit = filas.findIndex(f => f.some(esTituloCi))
    if (iTit < 0) iTit = filas.findIndex(f => f.some(c => /^cod/.test(limpio(c))))
    if (iTit < 0) iTit = 0
    const titulos = (filas[iTit] || []).map(x => String(x ?? '').trim())
    const datos = filas.slice(iTit + 1)
    const m = []
    titulos.forEach((t, c) => { const g = adivinar(t, campos, datos.slice(0, 8).map(f => f[c])); m.push(g !== 'no' && m.includes(g) ? 'no' : g) })
    // ¿Es la plantilla de Souly? Todos sus títulos son de Souly y está el CI: no hace falta preguntar.
    const conTitulo = titulos.filter(Boolean)
    const propia = conTitulo.length > 0 && m.includes('ci') && conTitulo.every(t => [...campos, APLICA].some(c => limpio(c.label) === limpio(t)))
    setCrudo({ nombre: archivo, filas, iTit, titulos, propia })
    setMapa(m)
    setPaso(propia ? 'revisar' : 'columnas')
  }

  return (
    <div className="content-scroll sl" key={paso}>
      <button type="button" className="bc-volver" onClick={paso === 'columnas' || (paso === 'revisar' && crudo) ? () => setPaso(paso === 'revisar' && !crudo.propia ? 'columnas' : 'subir') : onVolver}>
        <ChevronLeft size={15} /> {paso === 'columnas' ? 'Elegir otro archivo' : paso === 'revisar' ? (crudo.propia ? 'Elegir otro archivo' : 'Volver a las columnas') : `Volver al ${k.uno}`}
      </button>
      <div className="rm-miga">{k.Unos} de la empresa › {titulo} › A quién le toca › <b>Desde un Excel</b></div>
      {paso !== 'plantilla' && (
        <div className="sl-pasos">{pasos.map((p, i) => <span key={p} className={i < actual ? 'hecho' : i === actual ? 'on' : ''}><i>{i < actual ? <Check size={12} /> : i + 1}</i>{p}</span>)}</div>
      )}
      {paso === 'plantilla' && <PasoPlantilla nombre={titulo} ctx={ctx} campos={campos} yaLesToca={yaLesToca} onSubir={() => setPaso('subir')} />}
      {paso === 'subir' && <PasoSubir onLeido={leido} onPlantilla={() => setPaso('plantilla')} />}
      {paso === 'columnas' && <PasoColumnas crudo={crudo} mapa={mapa} setMapa={setMapa} campos={campos} ctx={ctx} onSeguir={() => setPaso('revisar')} onAtras={() => setPaso('subir')} />}
      {paso === 'revisar' && <PasoRevisar crudo={crudo} mapa={mapa} campos={campos} ctx={ctx} hayLista={hayLista} onCancelar={onVolver} onUsar={onUsar} />}
    </div>
  )
}

/* ── 1 · ARMAR LA PLANTILLA ─────────────────────────────────────────────────────────────────── */
function PasoPlantilla({ nombre, ctx, campos, yaLesToca, onSubir }) {
  const k = useConcepto()
  const [elegidas, setElegidas] = useLocalStorage('remuneracion_lista_excel_columnas', ['nombre', 'sucursal', 'unidad', 'cargo'])
  const [conQuien, setConQuien] = useState('todos')
  const [bajada, setBajada] = useState(false)
  const todos = conQuien === 'todos'
  const cols = [...campos.filter(c => c.fijo || elegidas.includes(c.id)), ...(todos ? [APLICA] : [])]
  const conLista = cols.filter(c => c.lista)
  const lugar = columnaLugar(ctx.criterios)
  const gente = useMemo(() => (todos ? ctx.items.filter(it => !esExterno(it)) : []).map(it => ({
    it, orden: [lugar ? nombreValor(lugar.key, valorDe(it, lugar.key), ctx) : '', it.persona.name].join('|'),
  })).sort((a, b) => a.orden.localeCompare(b.orden)).map(x => x.it), [todos, ctx, lugar])
  const valor = (c, it) => (c.id === 'aplica' ? (yaLesToca.has(it.persona.id) ? 'Sí' : '') : c.de(it))
  const archivo = `A quién le toca · ${nombre} · ${new Date().toISOString().slice(0, 10)}.xlsx`
  const alternar = id => setElegidas(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))

  function bajar() {
    const listas = conLista.map(c => ({ c, ops: opcionesDe(c, ctx) }))
    const largo = Math.max(1, ...listas.map(l => l.ops.length))
    const validaciones = [
      ...listas.map((l, j) => ({ col: cols.indexOf(l.c), formula: `'Listas de Souly'!$${String.fromCharCode(65 + j)}$2:$${String.fromCharCode(65 + j)}$${l.ops.length + 1}`, filas: gente.length })),
      ...(todos ? [{ col: cols.length - 1, formula: '"Sí,No"', filas: gente.length }] : []),
    ]
    const como = [
      [`${k.Uno}: ${nombre}. Descargada el ${new Date().toLocaleDateString('es-BO')}.`],
      [todos ? `1. Escriba Sí en «¿Aplica?» a quien le corresponde el ${k.uno}. Vacío o «No» = no le aplica.` : `1. Escriba solo a las personas a quienes les aplica el ${k.uno}: todas las filas entran.`],
      ['2. No cambie el CI: con eso Souly encuentra a cada persona.'],
      ['3. Sucursal, área y cargo se eligen de la lista desplegable (los nombres de Organización).'],
      ['4. Sirven para ubicarse y para que Souly controle que el CI sea de quien usted cree. Cambiarlos acá no cambia nada en Organización.'],
      [`5. Súbala en Souly › ${k.Unos} de la empresa › ${nombre} › A quién le toca › Desde un Excel.`],
    ]
    descargarXLSX(archivo, cols.map(c => c.label), gente.map(it => cols.map(c => valor(c, it))), {
      hoja: 'Lista', validaciones,
      otras: [
        { hoja: 'Cómo llenarla', titulos: ['Cómo llenar esta plantilla'], filas: como },
        ...(listas.length ? [{ hoja: 'Listas de Souly', titulos: listas.map(l => l.c.label), filas: Array.from({ length: largo }, (_, i) => listas.map(l => l.ops[i] ?? '')) }] : []),
      ],
    })
    setBajada(true)
  }

  const grupo = (g, tit) => (
    <div className="sl-grupo">
      <div className="sl-gt">{tit}</div>
      {campos.filter(c => c.grupo === g).map(c => (
        <label key={c.id} className={`sl-ck${c.fijo ? ' fijo' : ''}`}>
          <input type="checkbox" checked={c.fijo || elegidas.includes(c.id)} disabled={c.fijo} onChange={() => alternar(c.id)} />
          <span>{c.fijo ? <b>{c.label}</b> : c.label}{c.lista && <span className="sl-tag">con lista</span>}{c.ayuda && <small>{c.ayuda}</small>}</span>
        </label>
      ))}
    </div>
  )
  const muestra = gente.slice(0, 9)
  return (<>
    <div className="pl-header" style={{ marginTop: 4 }}>
      <div>
        <h1 className="pl-title">Arme la plantilla</h1>
        <p className="pl-subtitle">Elija qué columnas trae. A la derecha se ve el Excel tal como lo va a descargar. Sucursal, área y cargo vienen con una <b>lista desplegable con los nombres de Organización</b>, para que sea difícil escribirlos mal.</p>
      </div>
    </div>
    <div className="sl-arma">
      <section className="bc-bloque sl-cols">
        <h2>Columnas <span className="bc-h2-cuenta">{cols.length} de {campos.length + 1}</span></h2>
        {grupo('encontrar', 'Para encontrar a la persona')}
        {grupo('ubicar', 'Para ubicarse y controlar')}
        <div className="sl-grupo">
          <div className="sl-gt">Quién entra</div>
          <label className={`sl-ck fijo${todos ? '' : ' apagado'}`}>
            <input type="checkbox" checked={todos} disabled />
            <span><b>¿Aplica?</b><small>{todos
              ? <>Va siempre que la plantilla trae a todo el personal: se pone <b>Sí</b> a quien le aplica el {k.uno} y <b>No</b> (o vacío) al resto.</>
              : <>No hace falta: el {k.uno} es para todas las personas que escriba en el Excel. Si escribe 15, son esas 15.</>}</small></span>
          </label>
        </div>
        <div className="sl-grupo">
          <div className="sl-gt">Con quién viene</div>
          <Segmentado className="corto" opciones={[{ id: 'todos', label: 'Todo el personal' }, { id: 'vacia', label: 'Vacía' }]} valor={conQuien} onCambio={setConQuien} />
          <small className="bc-tenue">{todos ? `Las ${num(gente.length)} personas, ordenadas por ${lugar ? lugar.label.toLowerCase() : 'nombre'}. ${yaLesToca.size ? `Quienes ya tienen el ${k.uno} vienen con «Sí».` : ''}` : 'Solo los títulos y las listas desplegables. Para quien prefiere escribir los CI.'}</small>
        </div>
      </section>

      <div className="sl-derecha">
        <div className="sl-xl">
          <div className="sl-xl-tit"><FileSpreadsheet size={14} /> {archivo}</div>
          <div className="sl-xl-x">
            <table>
              <thead>
                <tr><th className="rn" />{cols.map((c, i) => <th key={c.id}>{String.fromCharCode(65 + i)}</th>)}</tr>
              </thead>
              <tbody>
                <tr className="tit"><td className="rn">1</td>{cols.map(c => <td key={c.id} className={c.id === 'aplica' ? 'ap' : ''}>{c.label}{c.lista && <span className="sl-xl-fl">▾</span>}</td>)}</tr>
                {(todos ? muestra : [0, 1, 2]).map((it, i) => (
                  <tr key={todos ? it.persona.id : i}><td className="rn">{i + 2}</td>{cols.map(c => <td key={c.id} className={c.id === 'aplica' ? 'si' : ''}>{todos ? valor(c, it) : ''}</td>)}</tr>
                ))}
                {todos && gente.length > muestra.length && <tr><td className="rn">{muestra.length + 2}</td>{cols.map(c => <td key={c.id} className="bc-tenue">…</td>)}</tr>}
              </tbody>
            </table>
          </div>
          <div className="sl-xl-hojas"><span className="on">Lista</span><span>Cómo llenarla</span>{conLista.length > 0 && <span>Listas de Souly</span>}</div>
        </div>
        <div className="sl-bajar">
          <span className="bc-tenue"><b>{cols.length} columnas</b> · {todos ? `${num(gente.length)} filas` : 'vacía'}{conLista.length ? ' · la hoja «Listas de Souly» trae los nombres de Organización' : ''}</span>
          <button type="button" className="pl-btn-save" onClick={bajar}><Download size={14} /> Descargar el Excel</button>
        </div>
        {bajada && (
          <div className="dc-aviso ok"><Check size={15} /><span><b>Se descargó la plantilla.</b> Llénela en Excel y súbala acá. <button type="button" className="bc-link" onClick={onSubir}>Ya la llené: subirla <ArrowRight size={13} /></button></span></div>
        )}
        {!bajada && <button type="button" className="bc-link-x" style={{ alignSelf: 'flex-end' }} onClick={onSubir}>Ya tengo mi Excel: subirlo <ArrowRight size={13} /></button>}
      </div>
    </div>
  </>)
}

/* ── 2 · SUBIR ──────────────────────────────────────────────────────────────────────────────── */
function PasoSubir({ onLeido, onPlantilla }) {
  const k = useConcepto()
  const input = useRef(null)
  const [leyendo, setLeyendo] = useState(false)
  const [error, setError] = useState('')
  const [encima, setEncima] = useState(false)
  async function leer(f) {
    if (!f) return
    setLeyendo(true); setError('')
    try {
      const filas = await leerPlanilla(f)
      if (!filas.some(r => r.some(c => String(c ?? '').trim()))) throw new Error(`«${f.name}» está vacío.`)
      onLeido(f.name, filas)
    } catch (e) { setError(e.message || 'No se pudo leer el archivo') }
    setLeyendo(false)
  }
  return (<>
    <div className="pl-header" style={{ marginTop: 4 }}>
      <div>
        <h1 className="pl-title">Suba la lista</h1>
        <p className="pl-subtitle">La plantilla de Souly o un Excel que ya tenga. Se reconoce a cada persona por su CI (o su código). Si el archivo tiene otras columnas, Souly le pregunta qué es cada una.</p>
      </div>
    </div>
    <label className={`sl-drop${encima ? ' encima' : ''}`} onDragOver={e => { e.preventDefault(); setEncima(true) }} onDragLeave={() => setEncima(false)}
      onDrop={e => { e.preventDefault(); setEncima(false); leer(e.dataTransfer.files?.[0]) }}>
      <Upload size={26} />
      <b>{leyendo ? 'Leyendo…' : 'Arrastre el archivo acá o haga clic para elegirlo'}</b>
      <span>Excel (.xlsx) o separado por comas (.csv)</span>
      <input ref={input} type="file" accept=".xlsx,.csv" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; leer(f) }} />
    </label>
    {error && <div className="dc-aviso"><AlertTriangle size={15} /><span>{error}</span></div>}
    <p className="bc-nota-ext"><Info size={14} /><span>¿No tiene la plantilla? <button type="button" className="bc-link" onClick={onPlantilla}>Armarla</button>. Con ella no hace falta decir qué es cada columna, y sucursal, área y cargo vienen con lista desplegable. Acá solo se sube a quién le toca el {k.uno}: los montos que cambian por persona van en «Carga mensual».</span></p>
  </>)
}

/* ── 2b · QUÉ ES CADA COLUMNA (solo si no es la plantilla de Souly) ──────────────────────────── */
function PasoColumnas({ crudo, mapa, setMapa, campos, ctx, onSeguir, onAtras }) {
  const datos = crudo.filas.slice(crudo.iTit + 1).filter(f => f.some(c => String(c ?? '').trim()))
  const opciones = [...campos, APLICA]
  const ops = useMemo(() => Object.fromEntries(campos.filter(c => c.lista).map(c => [c.id, opcionesDe(c, ctx).map(limpio)])), [campos, ctx])
  const adivinado = useMemo(() => crudo.titulos.map((t, c) => adivinar(t, campos, datos.slice(0, 8).map(f => f[c]))), [crudo]) // eslint-disable-line react-hooks/exhaustive-deps
  const usados = mapa.filter(m => m !== 'no')
  const repetido = opciones.find(o => usados.filter(m => m === o.id).length > 1)
  const falta = !mapa.includes('ci') && !mapa.includes('codigo') ? 'Diga cuál columna es el CI (o el Código): con eso Souly encuentra a cada persona'
    : repetido ? `«${repetido.label}» está en dos columnas: deje una sola` : null
  const conSi = mapa.includes('aplica') ? datos.filter(f => esSi(f[mapa.indexOf('aplica')])).length : null
  return (<>
    <div className="pl-header" style={{ marginTop: 4 }}>
      <div>
        <h1 className="pl-title">¿Qué es cada columna de su archivo?</h1>
        <p className="pl-subtitle">Souly reconoció {usados.length} de las {crudo.titulos.filter(Boolean).length} columnas de <b>{crudo.nombre}</b>. Revise y cambie lo que haga falta. A la derecha, lo que trae cada columna en sus primeras filas.</p>
      </div>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb sl-map">
        <thead><tr><th>Columna de su archivo</th><th /><th>En Souly es</th><th>Lo que trae</th><th /></tr></thead>
        <tbody>
          {crudo.titulos.map((t, c) => {
            const m = mapa[c] || 'no'
            const ej = datos.map(f => String(f[c] ?? '').trim()).filter(Boolean).slice(0, 4)
            return (
              <tr key={c} className={m === 'no' ? 'no' : ''}>
                <td><code className="sl-colx">{t || `(columna ${String.fromCharCode(65 + c)} sin título)`}</code></td>
                <td className="bc-tenue"><ArrowRight size={14} /></td>
                <td>
                  <select className="sl-sel-map" value={m} onChange={e => setMapa(prev => prev.map((x, i) => (i === c ? e.target.value : x)))} aria-label={`Qué es la columna ${t}`}>
                    {opciones.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                    <option value="no">No usar</option>
                  </select>
                </td>
                <td className="sl-ej">{ej.length ? ej.map((v, i) => <span key={i}>{i > 0 && ' · '}{ops[m] && !ops[m].includes(limpio(v)) ? <b className="sl-rojo">{v}</b> : v}</span>) : <span className="bc-tenue">(vacía)</span>}</td>
                <td>{m === 'no' ? <span className="rm-chip anulada">No se usa</span> : m === adivinado[c] ? <span className="rm-chip aprobada">Reconocida</span> : <span className="rm-chip revision">Elegida</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
    <p className="bc-nota-ext"><Info size={14} /><span>Lo único obligatorio es una columna de <b>CI</b> o de <b>Código</b>. Lo que está <b className="sl-rojo">en rojo</b> no está escrito como en Organización: en el paso siguiente se corrige eligiendo de una lista. Una columna «¿Aplica?» con Sí/No deja afuera a quien tiene «No» o vacío.</span></p>
    <div className="ql-pie">
      <span className={falta ? 'sl-falta' : 'bc-tenue'}>{falta || <><b>{usados.length} columnas</b> se van a leer · {mapa.length - usados.length} {mapa.length - usados.length === 1 ? 'se ignora' : 'se ignoran'} · {num(datos.length)} filas{conSi != null ? `, ${num(conSi)} con «Sí»` : ''}.</>}</span>
      <button className="pl-btn-cancel" onClick={onAtras}>Atrás</button>
      <button className="pl-btn-save" disabled={!!falta} onClick={onSeguir}>Seguir: revisar los datos</button>
    </div>
  </>)
}

/* ── 3 · REVISAR Y CORREGIR ─────────────────────────────────────────────────────────────────── */
function PasoRevisar({ crudo, mapa, campos, ctx, hayLista, onCancelar, onUsar }) {
  const k = useConcepto()
  const [arreglos, setArreglos] = useState({}) // por fila: { campos: { id: valor }, persona, dif: 'ok'|'sacar', sacada }
  const [filtro, setFiltro] = useState(null)
  const [como, setComo] = useState('reemplazar')
  const [ciEscrito, setCiEscrito] = useState({})
  const [noHay, setNoHay] = useState({})
  const [grupoSel, setGrupoSel] = useState({})
  const col = id => mapa.indexOf(id)
  const enLista = campos.filter(c => c.lista && col(c.id) >= 0)
  const conAplica = col('aplica') >= 0
  const ops = useMemo(() => Object.fromEntries(enLista.map(c => [c.id, opcionesDe(c, ctx)])), [enLista, ctx])
  const porIdP = useMemo(() => new Map(ctx.items.map(it => [it.persona.id, it])), [ctx.items])
  const buscar = useMemo(() => {
    const ci = new Map(), dig = new Map(), cod = new Map()
    for (const it of ctx.items) {
      if (ciDe(it)) { ci.set(normCi(ciDe(it)), it); if (digitos(ciDe(it)).length >= 5) dig.set(digitos(ciDe(it)), it) }
      if (codigoDe(it)) cod.set(normCi(codigoDe(it)), it)
    }
    return (c, cd) => (c && (ci.get(normCi(c)) || (digitos(c).length >= 5 && dig.get(digitos(c))))) || (cd && cod.get(normCi(cd))) || null
  }, [ctx.items])

  // Las filas del archivo, con lo que dice cada columna usada.
  const leidas = useMemo(() => {
    const out = []
    crudo.filas.slice(crudo.iTit + 1).forEach((f, i) => {
      if (!f.some(c => String(c ?? '').trim())) return
      const vals = {}
      mapa.forEach((m, c) => { if (m !== 'no') vals[m] = String(f[c] ?? '').trim() })
      out.push({ n: crudo.iTit + i + 2, vals })
    })
    return out
  }, [crudo, mapa])
  const noAplican = conAplica ? leidas.filter(r => !esSi(r.vals.aplica)).length : 0

  // Lo que pasa con cada fila, con los arreglos hechos.
  const filas = useMemo(() => {
    const vistos = new Map()
    return leidas.filter(r => !conAplica || esSi(r.vals.aplica)).map(r => {
      const ar = arreglos[r.n] || {}
      const it = ar.persona ? porIdP.get(ar.persona) : buscar(r.vals.ci, r.vals.codigo)
      const valores = {}, mal = {}, dif = {}, corregidos = []
      for (const c of enLista) {
        const original = r.vals[c.id]
        if (!original) continue
        let v = ar.campos?.[c.id]
        if (v) corregidos.push(c.id)
        else v = ops[c.id].find(o => limpio(o) === limpio(original))
        if (!v) { mal[c.id] = original; continue }
        valores[c.id] = v
        if (it) { const s = suyos(it, c, ctx); if (!s.some(x => limpio(x) === limpio(v))) dif[c.id] = s[0] || '—' }
      }
      const hayMal = Object.keys(mal).length > 0, hayDif = Object.keys(dif).length > 0
      let estado = 'lista', motivo = ''
      if (ar.sacada) { estado = 'fuera'; motivo = 'La sacó de la lista' }
      else if (!it) { estado = 'corregir'; motivo = 'sinCi' }
      else if (esExterno(it)) { estado = 'fuera'; motivo = 'Su cargo es externo: no genera planilla' }
      else if (vistos.has(it.persona.id)) { estado = 'fuera'; motivo = `Repetida: ya está en la fila ${vistos.get(it.persona.id)}` }
      else if (hayMal) estado = 'corregir'
      else if (hayDif && ar.dif !== 'ok') { estado = ar.dif === 'sacar' ? 'fuera' : 'corregir'; motivo = ar.dif === 'sacar' ? 'Era otra persona: la sacó' : 'dif' }
      else if (corregidos.length || ar.persona || ar.dif === 'ok') estado = 'corregida'
      if (it && estado !== 'fuera') vistos.set(it.persona.id, r.n)
      return { ...r, it, valores, mal, dif, corregidos, estado, motivo, ar }
    })
  }, [leidas, conAplica, arreglos, porIdP, buscar, enLista, ops, ctx])

  const cuenta = e => filas.filter(f => (e === 'lista' ? f.estado === 'lista' || f.estado === 'corregida' : f.estado === e)).length
  const listas = cuenta('lista'), porCorregir = cuenta('corregir'), fuera = cuenta('fuera'), corregidas = cuenta('corregida')
  const celdasCorregidas = filas.reduce((s, f) => s + f.corregidos.length + (f.ar.persona ? 1 : 0), 0)
  const fil = filtro || (porCorregir ? 'corregir' : 'todas')
  const vis = filas.filter(f => fil === 'todas' || (fil === 'corregida' ? f.estado === 'corregida' : f.estado === fil))
  const pag = usePaginado(vis, POR_PAGINA, fil)

  // «Corregir de una vez»: el mismo valor mal escrito en varias filas.
  const grupos = useMemo(() => {
    const m = new Map()
    for (const f of filas) if (f.estado !== 'fuera') for (const [cid, orig] of Object.entries(f.mal)) {
      const key = `${cid}|${limpio(orig)}`
      if (!m.has(key)) m.set(key, { key, cid, orig, filas: [] })
      m.get(key).filas.push(f.n)
    }
    return [...m.values()].sort((a, b) => b.filas.length - a.filas.length)
  }, [filas])

  const arreglar = (n, cambio) => setArreglos(prev => ({ ...prev, [n]: { ...prev[n], ...cambio } }))
  const ponerValor = (n, cid, v) => setArreglos(prev => ({ ...prev, [n]: { ...prev[n], campos: { ...prev[n]?.campos, [cid]: v } } }))
  const quitarValor = (n, cid) => setArreglos(prev => { const c = { ...prev[n]?.campos }; delete c[cid]; return { ...prev, [n]: { ...prev[n], campos: c } } })
  const aplicarGrupo = g => {
    const v = grupoSel[g.key] || ordenarPorParecido(g.orig, ops[g.cid])[0]?.o
    if (!v) return
    setArreglos(prev => { const nx = { ...prev }; for (const n of g.filas) nx[n] = { ...nx[n], campos: { ...nx[n]?.campos, [g.cid]: v } }; return nx })
  }
  const buscarCi = n => {
    const it = buscar(ciEscrito[n], ciEscrito[n])
    if (it) { arreglar(n, { persona: it.persona.id }); setNoHay(p => ({ ...p, [n]: false })) } else setNoHay(p => ({ ...p, [n]: true }))
  }
  function bajarCorregido() {
    const titulos = [...crudo.titulos, 'Estado en Souly']
    const est = f => (f.estado === 'fuera' ? `No entra: ${f.motivo}` : f.estado === 'corregir' ? 'Por corregir' : f.estado === 'corregida' ? 'Corregida' : 'Lista')
    const porN = new Map(filas.map(f => [f.n, f]))
    const out = crudo.filas.slice(crudo.iTit + 1).map((r, i) => {
      const f = porN.get(crudo.iTit + i + 2)
      if (!f) return null
      return [...crudo.titulos.map((_, c) => { const m = mapa[c]; return f.valores[m] ?? (m === 'ci' && f.ar.persona ? ciDe(f.it) : r[c] ?? '') }), est(f)]
    }).filter(Boolean)
    descargarXLSX(crudo.nombre.replace(/\.(xlsx|csv|txt)$/i, '') + ' (revisado en Souly).xlsx', titulos, out, { hoja: 'Lista' })
  }
  const usar = () => onUsar({
    ids: [...new Set(filas.filter(f => f.estado === 'lista' || f.estado === 'corregida').map(f => f.it.persona.id))],
    como: hayLista ? como : 'reemplazar', archivo: crudo.nombre, conSi: filas.length, corregidas: celdasCorregidas, porCorregir, fuera,
  })

  const celda = (f, c) => {
    if (f.mal[c.id]) {
      const orden = ordenarPorParecido(f.mal[c.id], ops[c.id])
      return (
        <td key={c.id} className="sl-c mal">
          <select className="sl-sel" value="" onChange={e => ponerValor(f.n, c.id, e.target.value)} aria-label={`Corregir ${c.label} de la fila ${f.n}`}>
            <option value="" disabled>{f.mal[c.id]} → elegir</option>
            {orden.map(({ o, p }, i) => <option key={o} value={o}>{i === 0 && p >= 0.6 ? `★ ${o}` : o}</option>)}
          </select>
        </td>
      )
    }
    const v = f.valores[c.id]
    if (f.corregidos.includes(c.id)) return <td key={c.id} className="sl-c ok"><s>{f.vals[c.id]}</s><span>{v} <button type="button" className="sl-x" onClick={() => quitarValor(f.n, c.id)} aria-label="Deshacer la corrección"><X size={11} /></button></span></td>
    if (f.dif[c.id] && f.ar.dif !== 'ok') return <td key={c.id} className="sl-c dif">{v}<small>En Souly: {f.dif[c.id]}</small></td>
    return <td key={c.id} className="sl-c">{v || <span className="bc-tenue">—</span>}</td>
  }
  const estadoDe = f => {
    if (f.estado === 'fuera') return <span className="sl-est"><span className="rm-chip anulada">No entra</span><small>{f.motivo}</small>{f.ar.sacada || f.ar.dif === 'sacar' ? <button type="button" className="bc-link" onClick={() => arreglar(f.n, { sacada: false, dif: undefined })}>Volver a ponerla</button> : null}</span>
    if (f.motivo === 'sinCi') return <span className="sl-est"><span className="sl-chip rojo">CI no encontrado</span><small>Corrija el CI o <button type="button" className="bc-link" onClick={() => arreglar(f.n, { sacada: true })}>sáquela</button></small></span>
    if (f.motivo === 'dif') return (
      <select className="sl-sel ambar" value="" onChange={e => arreglar(f.n, { dif: e.target.value })} aria-label={`¿Es la persona de la fila ${f.n}?`}>
        <option value="" disabled>¿Es {f.it.persona.name.split(' ')[0]}? Elegir…</option>
        <option value="ok">Sí, le aplica igual</option>
        <option value="sacar">No, sacarla de la lista</option>
      </select>
    )
    if (f.estado === 'corregir') return <span className="sl-chip rojo">{Object.keys(f.mal).length} por corregir</span>
    return f.estado === 'corregida' ? <span className="rm-chip revision">Corregida</span> : <span className="rm-chip aprobada">Lista</span>
  }

  return (<>
    <div className="pl-header" style={{ marginTop: 4 }}>
      <div>
        <h1 className="pl-title">Revise y corrija lo que subió</h1>
        <p className="pl-subtitle">Es lo que se leyó de <b>{crudo.nombre}</b>. {enLista.length ? <>Lo que está <b className="sl-rojo">en rojo</b> no está escrito como en Organización: elija el bueno de la lista. </> : ''}Corregir acá cambia solo lo que subió, <b>nunca Organización</b>.</p>
      </div>
    </div>
    <div className="sl-kpis">
      <div><b>{num(filas.length)}</b><small>{conAplica ? 'con «Sí»' : 'filas'}{noAplican ? ` · ${num(noAplican)} con «No» o vacío no cuentan` : ''}</small></div>
      <div className="ok"><b>{num(listas)}</b><small>listas{corregidas ? ` · ${num(corregidas)} corregidas` : ''}</small></div>
      <div className={porCorregir ? 'mal' : ''}><b>{num(porCorregir)}</b><small>por corregir</small></div>
      <div><b>{num(fuera)}</b><small>no entran</small></div>
    </div>

    {grupos.length > 0 && (
      <section className="bc-bloque sl-grupos">
        <h2>Corregir de una vez <span className="bc-h2-cuenta">{grupos.length} {grupos.length === 1 ? 'valor' : 'valores'} distintos</span></h2>
        <small className="bc-tenue" style={{ marginTop: -6 }}>El mismo valor mal escrito en varias filas se corrige una sola vez. La ★ es el nombre más parecido de Organización.</small>
        {grupos.map(g => {
          const c = enLista.find(x => x.id === g.cid)
          const orden = ordenarPorParecido(g.orig, ops[g.cid])
          return (
            <div key={g.key} className="sl-g">
              <span className="sl-g-l">{c.label}</span>
              <span className="sl-g-v"><code>{g.orig}</code><small>{g.filas.length} {g.filas.length === 1 ? 'fila' : 'filas'}</small></span>
              <ArrowRight size={14} className="bc-tenue" />
              <select className="sl-sel-map" value={grupoSel[g.key] || orden[0]?.o || ''} onChange={e => setGrupoSel(p => ({ ...p, [g.key]: e.target.value }))} aria-label={`Corregir «${g.orig}»`}>
                {orden.map(({ o, p }, i) => <option key={o} value={o}>{i === 0 && p >= 0.6 ? `★ ${o}` : o}</option>)}
              </select>
              <button type="button" className="pl-btn-save bc-chico" onClick={() => aplicarGrupo(g)}>{g.filas.length === 1 ? 'Corregir la fila' : `Corregir las ${g.filas.length}`}</button>
            </div>
          )
        })}
      </section>
    )}

    <div className="sl-filtros">
      {[['corregir', 'Por corregir', porCorregir], ['todas', 'Todas', filas.length], ['corregida', 'Corregidas', corregidas], ['fuera', 'No entran', fuera]].map(([id, t, n]) => (
        <button key={id} type="button" className={`sl-pill${fil === id ? ' on' : ''}${id === 'corregir' && n ? ' rojo' : ''}`} onClick={() => setFiltro(id)}>{t} <b>{num(n)}</b></button>
      ))}
      <button type="button" className="bc-link" style={{ marginLeft: 'auto' }} onClick={bajarCorregido}><Download size={13} /> Descargar el archivo revisado</button>
    </div>
    <div className="bc-tabla-x">
      <table className="bc-tb sl-hoja">
        <thead><tr><th className="n">Fila</th><th>CI</th><th>Nombre</th>{enLista.map(c => <th key={c.id}>{c.label}<small>de Organización</small></th>)}<th>Estado</th></tr></thead>
        <tbody>
          {pag.visibles.map(f => (
            <tr key={f.n} className={f.estado === 'fuera' ? 'fuera' : ''}>
              <td className="n bc-tenue">{f.n}</td>
              {f.motivo === 'sinCi' ? (
                <td className="sl-c mal">
                  <span className="sl-ci">
                    <input value={ciEscrito[f.n] ?? f.vals.ci ?? f.vals.codigo ?? ''} onChange={e => setCiEscrito(p => ({ ...p, [f.n]: e.target.value }))} onKeyDown={e => e.key === 'Enter' && buscarCi(f.n)} aria-label={`CI de la fila ${f.n}`} />
                    <button type="button" className="pl-btn-cancel bc-chico" onClick={() => buscarCi(f.n)}><Search size={13} /> Buscar</button>
                  </span>
                  {noHay[f.n] && <small className="sl-rojo">Tampoco hay nadie con ese.</small>}
                </td>
              ) : <td className={f.ar.persona ? 'sl-c ok' : ''}>{f.ar.persona ? <><s>{f.vals.ci || f.vals.codigo}</s><span>{ciDe(f.it) || codigoDe(f.it)}</span></> : (f.vals.ci || f.vals.codigo)}</td>}
              <td className="sl-nom">{f.vals.nombre || f.it?.persona.name || '—'}{f.it && f.vals.nombre && limpio(f.vals.nombre) !== limpio(f.it.persona.name) && <small>En Souly: {f.it.persona.name}</small>}</td>
              {enLista.map(c => celda(f, c))}
              <td>{estadoDe(f)}</td>
            </tr>
          ))}
          {!vis.length && <tr><td colSpan={enLista.length + 4} className="bc-vacio">{fil === 'corregir' ? '¡Nada por corregir!' : 'No hay filas acá.'}</td></tr>}
        </tbody>
      </table>
    </div>
    {pag.paginas > 1 && <div className="bc-pie bc-pie-pag"><span>{num(pag.desde)}–{num(pag.hasta)} de {num(vis.length)}</span><Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} /></div>}
    <div className="sl-leyenda"><span><i className="mal" /> No está en Organización: elija de la lista</span><span><i className="dif" /> Existe, pero la ficha dice otra cosa</span><span><i className="ok" /> Corregida</span></div>

    <div className="ql-pie sl-pie">
      <span>Al confirmar, <b>{num(listas)} {listas === 1 ? 'persona pasa' : 'personas pasan'}</b> a la lista del {k.uno}.{porCorregir ? <> Las <b>{num(porCorregir)}</b> {porCorregir === 1 ? 'fila' : 'filas'} por corregir quedan afuera si sigue ahora.</> : ''}{hayLista ? ' Ya tenía una lista:' : ''}</span>
      {hayLista && <Segmentado className="corto mini" opciones={[{ id: 'reemplazar', label: 'Reemplazarla' }, { id: 'sumar', label: 'Sumar a la lista' }]} valor={como} onCambio={setComo} />}
      <button className="pl-btn-cancel" onClick={onCancelar}>Cancelar</button>
      <button className="pl-btn-save" disabled={!listas} onClick={usar}><Check size={14} /> Usar {listas === 1 ? 'esta persona' : `estas ${num(listas)} personas`}</button>
    </div>
  </>)
}

/* ── EN EL BLOQUE 3 ─────────────────────────────────────────────────────────────────────────── */
export function BloqueExcel({ a, gente, ctx, aviso, onSubir, onDeshacer, onCerrarAviso, onQuitar, onQuitarTodas }) {
  const enPasos = useEnPasos()
  const k = useConcepto()
  const x = a.excel
  const ref = useRef(null)
  // Al volver de subir la lista, el aviso queda a la vista (el formulario se abre arriba).
  useEffect(() => { if (aviso) ref.current?.scrollIntoView({ block: 'center' }) }, [aviso])
  if (!x?.personas?.length) return (
    <div className="sl-vacio">
      <FileSpreadsheet size={28} />
      <div>
        <b>Elija a la gente en un Excel, en tres pasos</b>
        <ol>
          <li><b>Arme la plantilla</b>: elija las columnas (CI, nombre, sucursal, área, cargo…). Puede venir con todo el personal.</li>
          <li>En Excel, marque <b>«Sí»</b> a quien le aplica, o escriba solo a esas personas.</li>
          <li><b>Súbala</b>. Souly le muestra lo que leyó en una tabla y le deja corregir lo que no coincide con Organización.</li>
        </ol>
        <div className="sl-vacio-acc">
          <button type="button" className="pl-btn-save bc-chico" onClick={() => onSubir('plantilla')}><Download size={14} /> Armar la plantilla</button>
          <button type="button" className="pl-btn-cancel bc-chico" onClick={() => onSubir('subir')}><Upload size={14} /> Ya tengo mi Excel</button>
        </div>
        <small className="bc-tenue">Una lista fija: le toca a quien está en el archivo. Si quiere que se mueva sola cuando alguien entra a un área o cambia de sucursal, use «{enPasos ? 'Un área o un cargo' : 'Según Organización'}».</small>
      </div>
    </div>
  )
  const bajarLista = () => descargarXLSX(`${x.archivo.replace(/\.(xlsx|csv|txt)$/i, '')} · en Souly.xlsx`, ['CI', 'Nombre completo', 'Cargo'],
    gente.map(it => [ciDe(it), it.persona.name, cargoDe(it)]), { hoja: 'Lista' })
  return (<>
    {aviso && (
      <div className="dc-aviso ok sl-aviso" ref={ref}><Check size={15} /><span><b>Se {aviso.como === 'sumar' ? 'sumaron' : 'cargaron'} {num(aviso.n)} {aviso.n === 1 ? 'persona' : 'personas'}</b> desde {aviso.archivo}{aviso.corregidas ? `, con ${num(aviso.corregidas)} ${aviso.corregidas === 1 ? 'celda corregida' : 'celdas corregidas'}` : ''}. Todavía falta guardar el {k.uno}.</span>
        <button type="button" className="bc-link" onClick={onDeshacer}><RotateCcw size={13} /> Deshacer</button>
        <button type="button" className="sl-x" onClick={onCerrarAviso} aria-label="Cerrar el aviso"><X size={13} /></button>
      </div>
    )}
    <div className="sl-archivo">
      <FileSpreadsheet size={22} />
      <span><b>{x.archivo}</b><small>Subido por {x.quien} el {fechaHora(x.fecha)} · {num(x.conSi)} {x.conSi === 1 ? 'fila' : 'filas'}, {num(x.personas.length)} en la lista{x.corregidas ? `, ${num(x.corregidas)} ${x.corregidas === 1 ? 'celda corregida' : 'celdas corregidas'}` : ''}</small></span>
      <button type="button" className="pl-btn-cancel bc-chico" onClick={() => onSubir('subir')}><Upload size={14} /> Subir otra vez</button>
      <button type="button" className="bc-link" onClick={bajarLista}><Download size={13} /> Descargar la lista</button>
    </div>
    <TablaPersonas titulo="En la lista" gente={gente} ctx={ctx}
      accion={{ label: 'Quitar', onClick: onQuitar }}
      vacio="La lista quedó vacía" ayuda="Suba el Excel otra vez."
      todo={gente.length > 1 ? { label: 'Quitar a todas', onClick: onQuitarTodas } : null} />
    <p className="bc-nota-ext"><Lock size={14} /><span>Esta lista <b>no se mueve sola</b>: si alguien de la lista se cambia de sucursal o de área, sigue en el {k.uno}. Si se va de la empresa, sale solo. Los cargos de tipo <b>Externo</b> no entran nunca.</span></p>
  </>)
}

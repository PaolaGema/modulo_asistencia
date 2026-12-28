import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Upload } from 'lucide-react'
import { cuentaDias, dec, masAnios, masDias, papeletasNuevas, r5 } from '../../../data/remuneracion/vacaciones'
import { ahora } from '../../../data/remuneracion/periodos'
import { descargarXLSX } from '../../../data/remuneracion/descargas'
import { BarraAcc, Chip, Miga, Per, RAIZ, VerEn, fd, fechasTxt, fk, fm, ft, nuevoId, useVac, useVer } from './comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* PROGRAMAR POR LOTE (Excel) · aviso 23. Para cargar el plan del año de muchas personas a la vez, en
   cuatro pasos: (1) descargar la plantilla, que ya trae a la gente con su código y su saldo; (2) subir el
   archivo lleno; (3) revisar fila por fila ANTES de guardar —lista, con aviso o con error—; (4) listo.
   Como en el Salar, se valida que no se crucen con otras vacaciones. Nada se programa hasta confirmar. */

export const codigoDe = p => `C-${String(p.id).padStart(3, '0')}`
const AP = 'Aprobar automáticamente', EA = 'Enviar a aprobación'

/* ── LEER EL ARCHIVO: .xlsx (un zip con XML) o separado por comas, sin librerías ─────────────── */
async function leerZip(buf) {
  const dv = new DataView(buf)
  let eocd = -1
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break }
  if (eocd < 0) throw new Error('No es un Excel (.xlsx)')
  const n = dv.getUint16(eocd + 10, true)
  let p = dv.getUint32(eocd + 16, true)
  const out = {}
  for (let e = 0; e < n; e++) {
    const metodo = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true)
    const ln = dv.getUint16(p + 28, true), lx = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), local = dv.getUint32(p + 42, true)
    const nombre = new TextDecoder().decode(new Uint8Array(buf, p + 46, ln))
    const ini = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true)
    out[nombre] = { metodo, datos: new Uint8Array(buf, ini, tam) }
    p += 46 + ln + lx + lc
  }
  const texto = async nombre => {
    const x = out[nombre]; if (!x) return null
    if (x.metodo === 0) return new TextDecoder().decode(x.datos)
    const s = new Blob([x.datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
    return new TextDecoder().decode(await new Response(s).arrayBuffer())
  }
  return texto
}
const colIdx = ref => { const l = ref.replace(/\d+/g, ''); let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1 }
async function leerXlsx(buf) {
  const texto = await leerZip(buf)
  const xml = s => new DOMParser().parseFromString(s, 'application/xml')
  const ss = await texto('xl/sharedStrings.xml')
  const comp = ss ? [...xml(ss).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : []
  const hoja = await texto('xl/worksheets/sheet1.xml')
  if (!hoja) throw new Error('El archivo no tiene hojas')
  return [...xml(hoja).getElementsByTagName('row')].map(r => {
    const fila = []
    for (const c of r.getElementsByTagName('c')) {
      const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0]?.textContent ?? ''
      fila[colIdx(c.getAttribute('r') || 'A')] = t === 's' ? comp[Number(v)] ?? '' : t === 'inlineStr' ? [...c.getElementsByTagName('t')].map(x => x.textContent).join('') : t === 'str' || t === 'b' ? v : v === '' ? '' : Number(v)
    }
    return fila
  })
}
const leerCsv = txt => { const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ','; return txt.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()).map(l => l.split(sep).map(x => x.replace(/^"|"$/g, '').trim())) }
/* Una fecha del Excel: número de serie (si la celda es fecha), «dd/mm/aaaa» o «aaaa-mm-dd». */
const aFecha = v => {
  if (v === '' || v == null) return ''
  if (typeof v === 'number' && v > 20000) return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5).toISOString().slice(0, 10)
  const s = String(v).trim(), m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : `?${s}`
}
/* Las filas del archivo, por el nombre de cada columna (el orden puede cambiar). */
function filasDeTabla(tabla) {
  const sin = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  const h = tabla.findIndex(f => (f || []).some(x => sin(x) === 'codigo'))
  if (h < 0) throw new Error('No se encontró la columna «Código»: use la plantilla')
  const cab = tabla[h].map(sin), col = n => cab.indexOf(n)
  const c = { cod: col('codigo'), desde: col('desde'), hasta: col('hasta'), medio: col('medio dia'), dias: col('dias tomados'), accion: col('accion'), coment: col('comentario') }
  return tabla.slice(h + 1).map((f, i) => ({ fila: h + i + 2, f: f || [] }))
    .filter(({ f }) => f[c.cod] && (f[c.desde] !== '' && f[c.desde] != null))
    .map(({ fila, f }) => [String(f[c.cod]).trim(), aFecha(f[c.desde]), aFecha(f[c.hasta]), c.medio >= 0 ? String(f[c.medio] ?? '') : '', String(f[c.coment] ?? ''), f[c.dias] === '' || f[c.dias] == null ? '' : String(f[c.dias]), c.accion >= 0 ? String(f[c.accion] ?? '').replace(/\s*▾$/, '') : '', fila])
}

/* EL ARCHIVO DE EJEMPLO, armado con la gente de la empresa: algunas filas bien, algunas con aviso y
   algunas con error, para ver la revisión sin tener que llenar un Excel. */
function archivoEjemplo(gente, kdx, hoy) {
  const a = Number(hoy.slice(0, 4)) + 1
  const ya = gente.filter(g => kdx.get(g.p.id)?.cumplioAnio)
  const nuevo = gente.find(g => { const k = kdx.get(g.p.id); return k?.ingreso && !k.cumplioAnio })
  const c = i => (ya[i % Math.max(1, ya.length)] ? codigoDe(ya[i % ya.length].p) : 'C-000')
  const f = (m, d) => `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  return [
    [c(0), f(4, 5), f(4, 16), '', 'Semana Santa', '', AP], [c(1), f(5, 3), f(5, 7), '', '', '5', EA], [c(2), f(2, 1), f(2, 26), '', 'Viaje largo', '', EA],
    [c(3), f(1, 18), f(1, 22), '', '', '4', AP], [c(4), f(2, 15), f(2, 19), '', '', '', ''], [nuevo ? codigoDe(nuevo.p) : c(5), f(3, 1), f(3, 5), '', '', '', EA],
    ['C-999', f(4, 12), f(4, 16), '', '', '', ''], [c(5), f(6, 14), f(6, 10), '', '', '', AP], [c(6), f(8, 2), f(8, 13), '', '', '10', 'Aprobado'],
    [c(1), f(5, 6), f(5, 10), '', '', '', ''], [c(0), masDias(hoy, -5), masDias(hoy, -1), '', '', '', ''], [c(3), f(7, 9), f(7, 9), 'Sí', 'Trámite', '0,5', ''],
  ].map((x, i) => [...x, i + 2])
}

/* LA REVISIÓN: cada fila con su resultado. El saldo se encadena por persona. */
function revisar(filas, { gente, kdx, vacs, cfg, hoy }) {
  const out = [], saldo = {}
  for (const [c, desde, hasta, medio, coment, diasX, accion, fila] of filas) {
    const g = gente.find(x => codigoDe(x.p) === c)
    const r = { fila, cod: c, g, desde, hasta, medio: /^s[ií]$/i.test(String(medio).trim()), coment, diasX, accionX: accion, accion: accion === AP ? 'ahora' : accion === EA ? 'aprobacion' : '', msgs: [], nivel: 'ok' }
    const err = t => { r.msgs.push(t); r.nivel = 'error' }
    const avi = t => { r.msgs.push(t); if (r.nivel !== 'error') r.nivel = 'aviso' }
    if (!g) err(`No hay nadie con el código ${c}`)
    if (!desde || !hasta) err('Faltan las fechas')
    else if (desde.startsWith('?') || hasta.startsWith('?')) err('Una fecha no se entiende: use dd/mm/aaaa')
    else if (hasta < desde) err('«Hasta» es antes que «Desde»')
    else if (desde <= hoy) err('La fecha ya pasó: por lote solo se programa a futuro')
    else if (r.medio && desde !== hasta) err('Medio día: «Desde» y «Hasta» deben ser el mismo día')
    if (r.medio && cfg.medioDia === 'no') err('Su empresa no usa medio día (Configuración › C): solo días completos')
    if (accion && !r.accion) err(`Acción «${accion}» no válida: use «${EA}» o «${AP}»`)
    if (g && r.nivel !== 'error') {
      const o = vacs.find(v => v.personaId === g.p.id && ['aprobada', 'confirmada', 'pendiente'].includes(v.estado) && v.desde <= hasta && v.hasta >= desde)
      if (o) err(`Se cruza con otra vacación suya: ${fechasTxt(o)}`)
      const x = out.find(y => y.g && y.g.p.id === g.p.id && y.nivel !== 'error' && y.desde <= hasta && y.hasta >= desde)
      if (x) err(`Se cruza con la fila ${x.fila} de este mismo archivo`)
    }
    if (r.nivel !== 'error') {
      // Con el calendario de feriados de la empresa (aviso 26).
      const cd = cuentaDias(desde, hasta, cfg, { forma: r.medio ? 'medio' : 'dias' })
      r.calc = cd.total
      r.dias = r.calc
      r.ret = cd.retorno
      r.fer = cd.feriados
      if (!r.calc) err('En esas fechas no hay días hábiles')
      else if (diasX) {
        const n = Number(String(diasX).replace(',', '.'))
        if (!(n > 0)) err(`«Días tomados» no es un número válido (${diasX})`)
        else if (r.medio && n !== 0.5) err('Medio día: «Días tomados» debe ser 0,5')
        else { r.dias = n; if (n !== r.calc) avi(`Escribió ${dec(n, n % 1 ? 1 : 0)} días; según las fechas son ${dec(r.calc, r.calc % 1 ? 1 : 0)}. Se usa lo que escribió.`) }
      }
    }
    if (r.nivel !== 'error') {
      const k = kdx.get(g.p.id)
      r.k = k; r.antes = saldo[g.p.id] ?? k.saldo; r.despues = r5(r.antes - r.dias); saldo[g.p.id] = r.despues
      if (r.despues < 0) avi('Pide más de lo que tiene: si se importa, queda como excepción')
      if (!cfg.antesDelAnio && k.ingreso && desde < masAnios(k.ingreso, 1)) avi(`Todavía no cumple el año (lo cumple el ${ft(masAnios(k.ingreso, 1))})`)
    }
    out.push(r)
  }
  return out
}

export default function Lote() {
  const V = useVac()
  const { gente, kdx, vacs, cfg, hoy } = V
  const [ver, setVer] = useVer(cfg)
  const [sp, setSp] = useSearchParams()
  const [lote, setLote] = useState({ archivo: null, filas: [], filtro: '', modo: 'aprobacion', conAviso: true, hecho: null, error: '' })
  const set = c => setLote(prev => ({ ...prev, ...c }))
  let paso = Number(sp.get('paso')) || 1
  if (paso === 3 && !lote.archivo) paso = 2
  if (paso === 4 && !lote.hecho) paso = lote.archivo ? 3 : 1
  const ir = n => setSp(n === 1 ? {} : { paso: String(n) })
  const conMedio = cfg.medioDia !== 'no'
  const nombres = ['Descargar la plantilla', 'Subir el archivo', 'Revisar fila por fila', 'Listo']

  function bajarPlantilla() {
    const tit = ['Código', 'Colaborador', 'Unidad', 'Saldo hoy', 'Desde', 'Hasta', ...(conMedio ? ['Medio día'] : []), 'Días tomados', 'Acción', 'Comentario']
    descargarXLSX('Plantilla - programar vacaciones por lote.xlsx', tit, gente.map(g => [codigoDe(g.p), g.p.name, g.unidad, Math.round(kdx.get(g.p.id).saldo * 100000) / 100000, '', '', ...(conMedio ? [''] : []), '', '', '']),
      { hoja: 'Vacaciones', numericas: new Set([3]), otras: [{ hoja: 'Instrucciones', titulos: ['Cómo llenar la plantilla'], filas: [['Una fila por vacación. Para dos vacaciones de la misma persona, copie la fila.'], ['Desde y Hasta: dd/mm/aaaa. Souly calcula el retorno.'], ...(conMedio ? [['Medio día: «Sí» o vacío. Con medio día, Desde y Hasta son el mismo día.']] : []), ['Días tomados (opcional): vacío = lo calcula Souly con las fechas, el sábado y los feriados.'], [`Acción (opcional): «${EA}» o «${AP}». Vacía = lo que elija al importar.`], ['Souly lee el código: las columnas Colaborador, Unidad y Saldo hoy son solo para guiarse.']] }] })
  }
  async function subir(file) {
    try {
      const tabla = /\.csv$/i.test(file.name) ? leerCsv(await file.text()) : await leerXlsx(await file.arrayBuffer())
      const filas = filasDeTabla(tabla)
      if (!filas.length) throw new Error('El archivo no trae ninguna fila con código y fechas')
      set({ archivo: file.name, filas, filtro: '', error: '' }); ir(3)
      V.mostrarAviso(`Se leyó «${file.name}»: ${filas.length} filas. Revise el resultado de cada una.`)
    } catch (e) { set({ error: e.message || 'No se pudo leer el archivo' }) }
  }
  function usarEjemplo() {
    const filas = archivoEjemplo(gente, kdx, hoy)
    set({ archivo: `vacaciones-${Number(hoy.slice(0, 4)) + 1}.xlsx (ejemplo)`, filas, filtro: '', error: '' }); ir(3)
    V.mostrarAviso(`Se cargó el archivo de ejemplo: ${filas.length} filas. Revise el resultado de cada una.`)
  }

  const rev = lote.archivo ? revisar(lote.filas, { gente, kdx, vacs, cfg, hoy }) : []
  const n = l => rev.filter(r => r.nivel === l).length
  const aImp = rev.filter(r => r.nivel === 'ok' || (lote.conAviso && r.nivel === 'aviso'))
  const accionDe = r => r.accion || lote.modo
  function importar() {
    const errores = n('error'), sinAviso = lote.conAviso ? 0 : n('aviso')
    const paps = papeletasNuevas(V.movs, hoy.slice(0, 4), aImp.length)
    const nuevas = aImp.map((r, j) => {
      const auto = accionDe(r) === 'ahora'
      return { id: nuevoId(), personaId: r.g.p.id, tipo: 'tomada', origen: 'programacion', forma: r.medio ? 'medio' : 'dias', parte: r.medio ? 'tarde' : undefined, desde: r.desde, hasta: r.hasta, dias: r.dias, retorno: r.ret, feriados: r.fer || [], nota: r.coment.trim(), pap: paps[j],
        estado: auto ? 'aprobada' : 'pendiente', vence: masDias(r.desde, -cfg.diasVence), excepcion: r.nivel === 'aviso' && r.msgs.some(m => /más de lo que tiene|cumple el año/.test(m)) ? true : undefined, lote: { archivo: lote.archivo, fila: r.fila }, creado: ahora(), por: V.yo,
        eventos: [V.evento('Programación', `Por lote: ${lote.archivo}, fila ${r.fila}`), ...(auto ? [V.evento('Aprobación', 'Aprobada automáticamente al importar')] : [])] }
    })
    V.agregar(nuevas, `Se programaron ${nuevas.length} vacaciones desde «${lote.archivo}».`)
    set({ hecho: nuevas, errores, sinAviso }); ir(4)
  }
  const bajarErrores = () => descargarXLSX(`Errores - ${String(lote.archivo).replace(/\s*\(ejemplo\)$/, '').replace(/\.xlsx$|\.csv$/i, '')}.xlsx`, ['Fila', 'Código', 'Desde', 'Hasta', 'Medio día', 'Días tomados', 'Acción', 'Comentario', 'Qué corregir'],
    rev.filter(r => r.nivel === 'error').map(r => [r.fila, r.cod, ft(r.desde) || r.desde, ft(r.hasta) || r.hasta, r.medio ? 'Sí' : '', r.diasX, r.accionX, r.coment, r.msgs.join(' · ')]), { hoja: 'Con error' })

  return (
    <div className="content-scroll vc">
      <Miga items={[['Programación', `${RAIZ}/programacion`], ['Programar por lote (Excel)']]} />
      <div className="vc-cabeza"><div><h1 className="pl-title">Programar por lote (Excel)</h1><p className="pl-subtitle">Para cargar el plan del año de muchas personas a la vez. Souly revisa cada fila <b>antes</b> de guardar: nada se programa hasta que usted lo confirme.</p></div></div>
      <div className="vc-pasos">{nombres.map((t, i) => <span key={t} className={i + 1 === paso ? 'on' : i + 1 < paso ? 'ok' : ''}><i>{i + 1 < paso ? '✓' : i + 1}</i>{t}</span>)}</div>

      {paso === 1 && (<>
        <div className="vc-info">La plantilla ya viene llena con su gente: código, nombre, unidad y saldo de hoy. Se llenan <b>Desde</b> y <b>Hasta</b>{conMedio ? ', medio día si hace falta' : ''} y, si quiere, <b>Días tomados</b> (vacío = lo calcula Souly) y <b>Acción</b> ({EA} o {AP}). Una fila por vacación; quien no salga, se deja en blanco. El retorno lo calcula Souly.</div>
        <div className="vc-xls">
          <div className="vc-xls-bar">Plantilla - programar vacaciones por lote.xlsx</div>
          <div className="vc-xls-scroll"><table>
            <thead><tr><th />{['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].slice(0, conMedio ? 10 : 9).map(l => <th key={l}>{l}</th>)}</tr></thead>
            <tbody>
              <tr><th>1</th>{['Código', 'Colaborador', 'Unidad', 'Saldo hoy', 'Desde', 'Hasta', ...(conMedio ? ['Medio día'] : []), 'Días tomados', 'Acción', 'Comentario'].map(t => <td key={t} className="h">{t}</td>)}</tr>
              {gente.slice(0, 8).map((g, r) => <tr key={g.p.id}><th>{r + 2}</th><td>{codigoDe(g.p)}</td><td className="g">{g.p.name}</td><td className="g">{g.unidad}</td><td className="g n">{fk(kdx.get(g.p.id).saldo, kdx.get(g.p.id), ver)}</td><td className="ph">dd/mm/aaaa</td><td className="ph">dd/mm/aaaa</td>{conMedio && <td className="ph">No</td>}<td className="ph n">(opcional)</td><td className="ph">{EA} ▾</td><td /></tr>)}
              {gente.length > 8 && <tr><th>…</th><td colSpan={conMedio ? 10 : 9} className="g">y {gente.length - 8} personas más</td></tr>}
            </tbody>
          </table></div>
          <div className="vc-xls-tabs"><span className="on">Vacaciones</span><span>Instrucciones</span></div>
        </div>
        <BarraAcc msg="Descárguela, llénela en Excel y vuelva aquí para subirla.">
          <Link className="pl-btn-cancel" to={`${RAIZ}/programacion`}>Cancelar</Link>
          <button type="button" className="pl-btn-cancel" onClick={bajarPlantilla}>Descargar la plantilla</button>
          <button type="button" className="pl-btn-save" onClick={() => ir(2)}>Ya la tengo llena · Subir ›</button>
        </BarraAcc>
      </>)}

      {paso === 2 && (<>
        <div className="vc-subir">
          <Upload size={28} style={{ color: 'var(--text-muted)', marginBottom: 6 }} />
          <b>Elija el Excel lleno</b><span className="vc-tenue">.xlsx o separado por comas (.csv)</span>
          <div className="vc-acciones" style={{ justifyContent: 'center', marginTop: 16 }}>
            <label className="pl-btn-cancel" style={{ cursor: 'pointer' }}>Elegir archivo…<input type="file" accept=".xlsx,.csv" style={{ display: 'none' }} onChange={e => e.target.files[0] && subir(e.target.files[0])} /></label>
            <button type="button" className="pl-btn-save" onClick={usarEjemplo}>Usar el archivo de ejemplo</button>
          </div>
          {lote.error && <div className="vc-rojo" style={{ marginTop: 12, fontSize: 13 }}>{lote.error}</div>}
          <div className="vc-tenue" style={{ fontSize: 12, marginTop: 12 }}>El archivo de ejemplo se arma con su gente: algunas filas bien, algunas con aviso y algunas con error.</div>
        </div>
        <BarraAcc msg="Todavía no se guarda nada: primero va a ver la revisión."><button type="button" className="pl-btn-cancel" onClick={() => ir(1)}>‹ Volver a la plantilla</button></BarraAcc>
      </>)}

      {paso === 3 && (<>
        <div className="vc-kpis">
          <div className="vc-kpi"><small>Archivo</small><b style={{ fontSize: 14 }}>{lote.archivo}</b><span className="vc-rs">{rev.length} filas</span></div>
          <div className="vc-kpi prox"><small>Listas</small><b>{n('ok')}</b></div>
          <div className={`vc-kpi${n('aviso') ? ' ambar' : ''}`}><small>Con aviso</small><b>{n('aviso')}</b></div>
          <div className={`vc-kpi${n('error') ? ' rojo' : ''}`}><small>Con error</small><b className={n('error') ? 'vc-rojo' : ''}>{n('error')}</b></div>
        </div>
        <div className="vc-filtros">
          <div className="bc-seg corto">{[['', 'Todas', rev.length], ['error', 'Con error', n('error')], ['aviso', 'Con aviso', n('aviso')], ['ok', 'Listas', n('ok')]].map(([x, t, c]) => <button key={x} type="button" className={lote.filtro === x ? 'on' : ''} onClick={() => set({ filtro: x })}>{t} ({c})</button>)}</div>
          <span style={{ marginLeft: 'auto' }}><VerEn ver={ver} setVer={setVer} /></span>
        </div>
        <div className="vc-tw"><table>
          <thead><tr><th>Fila · Colaborador</th><th>Resultado</th><th>Fechas y retorno</th><th className="num">Días tomados</th><th className="num">Saldo después</th><th>Acción</th></tr></thead>
          <tbody>
            {rev.filter(r => !lote.filtro || r.nivel === lote.filtro).map(r => (
              <tr key={r.fila} className={r.nivel === 'error' ? 'f-error' : r.nivel === 'aviso' ? 'f-aviso' : ''}>
                <td>{r.g ? <Per persona={r.g.p} sub={`Fila ${r.fila} · ${r.cod}`} /> : <><b className="vc-rojo">{r.cod}</b><span className="vc-rs">Fila {r.fila} · código sin persona</span></>}</td>
                <td style={{ minWidth: 190, maxWidth: 270 }}><Chip est={r.nivel === 'ok' ? ['Lista', 'verde'] : r.nivel === 'aviso' ? ['Con aviso', 'ambar'] : ['Error', 'rojo']} />{r.msgs.map(m => <div key={m} className={`vc-msgs ${r.nivel === 'error' ? 'vc-rojo' : 'vc-ambar'}`}>{m}</div>)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.medio ? `${ft(r.desde) || r.desde} · medio día` : `${ft(r.desde) || r.desde} – ${ft(r.hasta) || r.hasta}`}<span className="vc-rs">{[r.ret ? `vuelve el ${fd(r.ret)}` : '', r.coment].filter(Boolean).join(' · ')}</span></td>
                <td className="num">{r.dias ? fm(r.dias, ver) : '—'}<span className="vc-rs">{r.dias ? (r.diasX ? (r.dias !== r.calc ? `fechas: ${fm(r.calc, ver)}` : 'del Excel') : 'calculado') : ''}</span></td>
                <td className="num" style={{ whiteSpace: 'nowrap' }}>{r.antes != null ? <><b className={r.despues < 0 ? 'vc-rojo' : ''}>{fk(r.despues, r.k, ver)}</b><span className="vc-rs">antes {fk(r.antes, r.k, ver)}</span></> : '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.accionX && !r.accion ? <span className="vc-chip rojo">{r.accionX}</span> : <><span className={`vc-chip ${accionDe(r) === 'ahora' ? 'verde' : 'azul'}`} title={accionDe(r) === 'ahora' ? AP : EA}>{accionDe(r) === 'ahora' ? 'Automática' : 'A aprobación'}</span>{!r.accion && <span className="vc-rs">por defecto</span>}</>}</td>
              </tr>
            ))}
            {!rev.filter(r => !lote.filtro || r.nivel === lote.filtro).length && <tr><td colSpan={6} className="vc-tenue" style={{ textAlign: 'center', padding: 18 }}>No hay filas en este grupo.</td></tr>}
          </tbody>
        </table></div>
        <div className="vc-card" style={{ marginTop: 14, maxWidth: 760 }}>
          <div className="bc-campo"><span>Para las filas que no dicen «Acción» en el Excel ({rev.filter(r => !r.accionX && r.nivel !== 'error').length})</span>
            <div className="vc-radio">
              <label className={lote.modo === 'aprobacion' ? 'on' : ''}><input type="radio" checked={lote.modo === 'aprobacion'} onChange={() => set({ modo: 'aprobacion' })} /> {EA}</label>
              <label className={lote.modo === 'ahora' ? 'on' : ''}><input type="radio" checked={lote.modo === 'ahora'} onChange={() => set({ modo: 'ahora' })} /> {AP} <span className="vc-tenue">(tiene permiso)</span></label>
            </div><small>Las que sí lo dicen siguen lo del Excel.</small></div>
          <label className="hf-chk" style={{ marginTop: 10, display: 'flex', gap: 7, alignItems: 'center' }}><input type="checkbox" checked={lote.conAviso} onChange={e => set({ conAviso: e.target.checked })} /> Importar también las {n('aviso')} filas con aviso (quedan marcadas como excepción)</label>
        </div>
        <BarraAcc msg={<>Se van a programar <b>{aImp.length}</b> vacaciones de {new Set(aImp.map(r => r.g.p.id)).size} personas: {aImp.filter(r => accionDe(r) === 'ahora').length} se aprueban automáticamente y {aImp.filter(r => accionDe(r) !== 'ahora').length} van a aprobación.{n('error') ? ` Las ${n('error')} filas con error no se importan.` : ''}</>}>
          {n('error') > 0 && <button type="button" className="pl-btn-cancel" onClick={bajarErrores}>Descargar las filas con error</button>}
          <button type="button" className="pl-btn-cancel" onClick={() => ir(2)}>Volver a subir</button>
          <button type="button" className="pl-btn-save" disabled={!aImp.length} onClick={importar}>Importar {aImp.length} vacaciones</button>
        </BarraAcc>
      </>)}

      {paso === 4 && lote.hecho && (<>
        <div className="vc-bien" style={{ fontSize: 14 }}>✓ <b>Listo: se programaron {lote.hecho.length} vacaciones para {new Set(lote.hecho.map(v => v.personaId)).size} personas</b> desde «{lote.archivo}». {lote.hecho.filter(v => v.estado === 'aprobada').length} quedaron <b>aprobadas automáticamente</b>{cfg.confirmar ? ' (a cada persona le llega el aviso para confirmarlas desde su celular)' : ''} y {lote.hecho.filter(v => v.estado === 'pendiente').length} quedaron <b>por aprobar</b>.</div>
        {lote.errores > 0 && <div className="vc-aviso">{lote.errores} filas con error{lote.sinAviso ? ` y ${lote.sinAviso} con aviso` : ''} no se importaron. Corríjalas y súbalas en otro archivo.</div>}
        <div className="vc-tw"><table>
          <thead><tr><th>Fila</th><th>Colaborador</th><th>Fechas</th><th className="num">Días</th><th>Retorno</th><th>Estado</th></tr></thead>
          <tbody>{lote.hecho.map(v0 => { const v = V.vacs.find(x => x.id === v0.id) || v0; const g = gente.find(x => x.p.id === v.personaId); return (
            <tr key={v.id}><td>{v.lote?.fila}</td><td><Per persona={g?.p} /></td><td>{fechasTxt(v)}<span className="vc-rs">{v.desde.slice(0, 4)}</span></td><td className="num">{fm(v.dias, ver)}</td><td>{fd(v.retorno)}</td><td><Chip est={V.estadoDe(v)} />{v.excepcion && <> <span className="vc-chip ambar">excepción</span></>}</td></tr>
          ) })}</tbody>
        </table></div>
        <div className="vc-acciones" style={{ marginTop: 14 }}><Link className="pl-btn-save" to={`${RAIZ}/programacion`}>Ver en Programación</Link><button type="button" className="pl-btn-cancel" onClick={() => { setLote({ archivo: null, filas: [], filtro: '', modo: 'aprobacion', conAviso: true, hecho: null, error: '' }); ir(1) }}>Subir otro archivo</button></div>
      </>)}
      {V.aviso}
    </div>
  )
}

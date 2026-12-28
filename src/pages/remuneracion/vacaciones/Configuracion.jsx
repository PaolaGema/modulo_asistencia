import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ahora } from '../../../data/remuneracion/periodos'
import { ESCALA_LEY, MARCA_FERIADOS, dec, diasDeGestion, escalaDeAnios, escalaPorAnio, escalaTxt, escalaValida, kardex, r5 } from '../../../data/remuneracion/vacaciones'
import { Chip, Miga, RAIZ, cuandoTxt, diaSemana, ft, useVac } from './comunes'
import { Carpeta } from '../../asistenciaPro/comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* VACACIONES › CONFIGURACIÓN (aviso 23): una pantalla, ya no una ventana. A · las reglas de la empresa
   (las usará tal cual Asistencia Pro), B · cómo se ven los días, C · solicitudes desde el celular y
   quién aprueba, D · programación, E · quién maneja las vacaciones. Se edita un borrador; «Guardar»
   lo deja en el historial con lo que cambió, y el aviso trae «Deshacer».
   11/12/2026 (aviso 26), en A: la ESCALA ya no es fija. Se muestra como el D.S. 17288 (la foto que dejó
   Israel en la bandeja): una fila por año cumplido, con lo que dice la ley al lado de lo que da la
   empresa, que no puede ser menos; y lo que cambia en los saldos antes de guardar; el CALENDARIO DE FERIADOS de la empresa; y QUIÉN puede
   marcar o desmarcar un feriado en una vacación (RRHH, también el colaborador, o nadie).
   Ese mismo día (Israel: «que las cosas no sean tan fáciles de cambiar, recuerda es configuración»): la
   pantalla abre SOLO PARA LEER. Para cambiar algo se elige «Cambiar» en una sección; las demás quedan
   bloqueadas. «Revisar y guardar» lleva a revisar lo que cambia (antes → después), con el motivo
   obligatorio y, en A, la confirmación de que cambia el cálculo de toda la empresa. El motivo queda en
   el historial. */

const OPC = {
  sabado: [['medio', 'Medio día'], ['completo', 'Día completo'], ['no', 'No se cuenta']],
  antesDelAnio: [[false, 'No'], [true, 'Sí']],
  verRRHH: [['duo', 'Duodécimas'], ['ent', 'Días enteros']],
  verCelular: [['ent', 'Días enteros'], ['duo', 'Duodécimas']],
  decReportes: [['5', '5 (duodécimas)'], ['2', '2'], ['0', 'Días enteros']],
  celular: [[true, 'Sí'], [false, 'No: solo las carga RRHH']],
  medioDia: [['todos', 'Sí, también el colaborador desde el celular'], ['rrhh', 'Solo RRHH, al registrar'], ['no', 'No: solo días completos']],
  aprueba: [['rrhh', 'RRHH'], ['jefe', 'Su jefe inmediato y después RRHH'], ['cadena', 'Una cadena personalizada']],
  excesoSaldo: [['no', 'No'], ['excepcion', 'Sí, y aprobarla queda como excepción']],
  confirmar: [[true, 'Sí, desde su celular'], [false, 'No: aprobada ya vale']],
  cadenaSinResp: [['recordar', 'Recordarle cada día'], ['pasar', 'Pasa al siguiente paso']],
  gestor: [['planillas', 'Remuneración › Vacaciones'], ['pro', 'Asistencia Pro (próximamente)']],
  feriadosMarca: Object.entries(MARCA_FERIADOS),
}
const ALCANCES = ['Nacional', 'Departamental', 'De la empresa']
const SECCIONES = {
  A: 'A · Las reglas de la empresa', B: 'B · Cómo se ven los días', C: 'C · Solicitudes desde el celular', D: 'D · Programación', E: 'E · ¿Quién maneja las vacaciones?',
}
const CARPETAS = [['A', 'Reglas'], ['B', 'Días'], ['C', 'Solicitudes'], ['D', 'Programación'], ['E', 'Quién las maneja'], ['historial', 'Historial']]
const escalaCorta = e => e.map(t => `${t.dias} desde ${t.desde} ${t.desde === 1 ? 'año' : 'años'}`).join(' · ')
const NOMBRE = {
  sabado: 'Sábado', antesDelAnio: 'Usar antes del año', verRRHH: 'Ver en (RRHH)', verCelular: 'Ver en (celular)', decReportes: 'Decimales en los reportes',
  papDuo: 'Papeleta · duodécimas', papGestion: 'Papeleta · detalle por gestión', papDuplicado: 'Papeleta · por duplicado',
  celular: 'Pedir desde el celular', medioDia: 'Medio día', aprueba: 'Quién aprueba', excesoSaldo: 'Pedir más de lo que tiene',
  cadenaDias: 'Días para responder', cadenaSinResp: 'Si un paso no responde', confirmar: 'El colaborador confirma lo programado',
  feriadosMarca: 'Quién marca feriados', diasAviso: 'Recordar que confirme (días antes)', diasVence: 'Se anula sola (días antes)', semAmarillo: 'Semáforo amarillo desde (%)', semVerde: 'Semáforo verde desde (%)', avisoGestiones: 'Avisar la vacación acumulada (más de N gestiones sin tomar)', gestor: 'Las maneja',
}
const TIPOS = [['jefe', 'Su jefe inmediato'], ['jefe2', 'El jefe de su jefe'], ['rrhh', 'RRHH'], ['cargo', 'Un cargo'], ['persona', 'Una persona']]
const txtDe = (clave, val) => {
  if (typeof val === 'boolean' && !OPC[clave]) return val ? 'sí' : 'no'
  const o = OPC[clave]?.find(x => x[0] === val)
  return o ? o[1] : val == null ? 'sin elegir' : String(val)
}

export default function Configuracion() {
  const [tab, setTab] = useState('A')
  const V = useVac()
  const { cfg, setCfg } = V
  const [b, setB] = useState(cfg)
  const set = c => setB(prev => ({ ...prev, ...c }))
  // Solo para leer hasta que se elige «Cambiar» en una sección; después, revisar antes de guardar.
  const [editando, setEditando] = useState(null)
  const [revisando, setRevisando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [entiendo, setEntiendo] = useState(false)
  const tipoTxt = x => (x.tipo === 'cargo' ? x.valor || 'Un cargo' : x.tipo === 'persona' ? V.personaDe(Number(x.valor))?.name || 'Una persona' : TIPOS.find(t => t[0] === x.tipo)[1].replace(/^Su /, '').replace(/^El /, ''))
  const cadTxt = c => c.map(tipoTxt).join(' → ')
  const ruta = b.aprueba === 'rrhh' ? ['RRHH'] : b.aprueba === 'jefe' ? ['Jefe inmediato', 'RRHH'] : b.cadena.map(tipoTxt)

  // Lo que cambió respecto de lo guardado, en palabras (va al historial).
  const cambios = [
    ...Object.keys(NOMBRE).filter(c => b[c] !== cfg[c]).map(c => `${NOMBRE[c]}: ${txtDe(c, cfg[c])} → ${txtDe(c, b[c])}`),
    ...(JSON.stringify(b.cadena) !== JSON.stringify(cfg.cadena) ? [`Cadena: ${cadTxt(cfg.cadena)} → ${cadTxt(b.cadena)}`] : []),
    ...(JSON.stringify(b.escala) !== JSON.stringify(cfg.escala) ? [`Escala: ${escalaCorta(cfg.escala)} → ${escalaValida(b.escala) ? escalaCorta(b.escala) : 'incompleta'}`] : []),
    ...(() => {
      const antes = new Set(cfg.feriados.map(x => x.f)), ahoraF = new Set(b.feriados.map(x => x.f))
      const mas = b.feriados.filter(x => !antes.has(x.f)), menos = cfg.feriados.filter(x => !ahoraF.has(x.f))
      return [...(mas.length ? [`Feriados: agregó ${mas.map(x => `${ft(x.f)} (${x.t})`).join(', ')}`] : []), ...(menos.length ? [`Feriados: quitó ${menos.map(x => `${ft(x.f)} (${x.t})`).join(', ')}`] : [])]
    })(),
  ]
  // LA ESCALA: lo que cambia en los saldos de hoy si se guarda (aviso 26).
  const escalaOk = escalaValida(b.escala)
  const impacto = (() => {
    if (!escalaOk || JSON.stringify(b.escala) === JSON.stringify(cfg.escala)) return null
    let n = 0, a = 0, d = 0
    for (const g of V.gente) {
      const k0 = V.kdx.get(g.p.id), k1 = kardex(g.p, V.movs, V.hoy, { ...cfg, escala: b.escala }, { conProgramadas: true })
      a += k0.saldo; d += k1.saldo; if (r5(k1.saldo - k0.saldo)) n += 1
    }
    return { n, a: r5(a), d: r5(d) }
  })()
  // Año por año, como el decreto: hasta el último tramo (al menos 10) o los años que se agreguen.
  const [filasN, setFilasN] = useState(null)
  const [crudo, setCrudo] = useState({}) // lo que se está escribiendo y todavía no es un número válido
  const M = Math.max(10, b.escala[b.escala.length - 1].desde, filasN || 0)
  const anios = escalaPorAnio(b.escala, M)
  const ley = n => diasDeGestion(n, ESCALA_LEY)
  const cambiarAnio = (n, v) => {
    const x = Number(String(v).replace(',', '.'))
    if (v === '' || !(x > 0)) { setCrudo(c => ({ ...c, [n]: v })); return }
    setCrudo(c => { const k = { ...c }; delete k[n]; return k })
    set({ escala: escalaDeAnios(anios.map(f => (f.n === n ? { ...f, dias: x } : f))) })
  }
  const menosLey = anios.filter(f => f.dias < ley(f.n))
  const escalaMala = Object.keys(crudo).length > 0 || menosLey.length > 0
  // EL CALENDARIO DE FERIADOS, por año.
  const aniosFer = [...new Set([Number(V.hoy.slice(0, 4)), Number(V.hoy.slice(0, 4)) + 1, ...b.feriados.map(x => Number(x.f.slice(0, 4)))])].sort()
  const [anioFer, setAnioFer] = useState(Number(V.hoy.slice(0, 4)))
  const [nuevoFer, setNuevoFer] = useState({ f: '', t: '', alcance: 'Nacional' })
  const ferAnio = b.feriados.filter(x => x.f.startsWith(String(anioFer))).sort((x, y) => x.f.localeCompare(y.f))
  const ferRepetido = b.feriados.some(x => x.f === nuevoFer.f)
  const agregarFer = () => { set({ feriados: [...b.feriados, { ...nuevoFer, t: nuevoFer.t.trim() }].sort((x, y) => x.f.localeCompare(y.f)) }); setAnioFer(Number(nuevoFer.f.slice(0, 4))); setNuevoFer({ f: '', t: '', alcance: nuevoFer.alcance }) }
  // Una cadena con un cargo o una persona sin elegir no se puede guardar.
  const cadenaIncompleta = b.aprueba === 'cadena' && b.cadena.some(x => ['cargo', 'persona'].includes(x.tipo) && !x.valor)
  const numMalo = ['diasAviso', 'diasVence', 'cadenaDias'].some(c => !(Number(b[c]) >= 0)) || !(Number.isInteger(b.avisoGestiones) && b.avisoGestiones >= 1) || b.diasVence > b.diasAviso || !escalaValida(b.escala) || escalaMala
  const salir = () => { setEditando(null); setRevisando(false); setMotivo(''); setEntiendo(false); setCrudo({}); setFilasN(null); setNuevoFer({ f: '', t: '', alcance: 'Nacional' }) }
  const cancelar = () => { setB(cfg); salir() }
  const motivoOk = motivo.trim().length >= 10
  const pideEntiendo = editando === 'A'
  const guardar = () => {
    const antes = cfg
    setCfg({ ...b, historial: [{ cuando: ahora(), quien: V.yo, seccion: SECCIONES[editando], motivo: motivo.trim(), cambios }, ...(cfg.historial || [])] })
    salir()
    window.scrollTo?.(0, 0)
    V.mostrarAviso(`Se guardó la configuración (${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'})`, () => { setCfg(antes); setB(antes) })
  }
  // Cada sección: «Cambiar» si no se está cambiando nada; bloqueada (fieldset) si no es la que se cambia.
  const sec = (id, sub, children) => tab === id && (
    <section className={`cfg-card ap-grupo vc-grupo${editando === id ? ' vc-editando' : ''}`}>
      <div className="ap-grupo-cab">
        <div><p className="ap-grupo-tit">{SECCIONES[id].slice(4)}</p><p className="ap-grupo-desc">{sub}</p></div>
        {!editando && <button type="button" className="pg-fila-btn" onClick={() => setEditando(id)}>Cambiar</button>}
        {editando === id && <span className="vc-chip ambar">Cambiando</span>}
      </div>
      <div className="ap-grupo-cuerpo">
      <fieldset className="vc-fs" disabled={editando !== id}>{children}</fieldset>
      {editando === id && <div className="vc-sec-pie">
        <span className="vc-tenue">{cambios.length ? `${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'} sin guardar` : 'Todavía no cambió nada'}</span>
        <button type="button" className="pl-btn-cancel" onClick={cancelar}>Cancelar</button>
        <button type="button" className="pl-btn-save" disabled={!cambios.length || cadenaIncompleta || numMalo} onClick={() => { setRevisando(true); window.scrollTo?.(0, 0) }}>Revisar y guardar</button>
      </div>}
      </div>
    </section>
  )

  const radio = (clave, deshab = []) => (
    <div className="vc-radio">{OPC[clave].map(([v, t]) => {
      const off = deshab.includes(v)
      return <label key={String(v)} className={`${b[clave] === v ? 'on' : ''} ${off ? 'off' : ''}`}><input type="radio" checked={b[clave] === v} disabled={off} onChange={() => set({ [clave]: v })} /> {t}</label>
    })}</div>
  )
  const casilla = (clave, t) => <label style={{ display: 'flex', gap: 7, alignItems: 'center', margin: '0 0 6px', fontSize: 13 }}><input type="checkbox" checked={!!b[clave]} onChange={e => set({ [clave]: e.target.checked })} /> {t}</label>
  const num = (clave, extra = {}) => <input type="number" min={0} value={b[clave]} onChange={e => set({ [clave]: e.target.value === '' ? '' : Number(e.target.value) })} {...extra} />

  const cad = b.cadena
  const setPaso = (i, c) => set({ cadena: cad.map((x, j) => (j === i ? { ...x, ...c } : x)) })
  const verRuta = () => <div className="vc-cad-ruta">{ruta.map((t, i) => <span key={i} style={{ display: 'contents' }}>{i > 0 && <span className="vc-tenue">→</span>}<Chip est={[`${i + 1}. ${t[0].toUpperCase()}${t.slice(1)}`, t === 'RRHH' ? 'navy' : 'azul']} /></span>)}</div>

  return (
    <div className="content-scroll vc">
      <Miga items={[['Configuración']]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Configuración de vacaciones</h1><p className="pl-subtitle">{editando ? `Está cambiando «${SECCIONES[editando].slice(4)}». Lo demás queda bloqueado hasta que guarde o cancele.` : 'Solo para leer. Para cambiar algo, elija «Cambiar» en la sección: pide revisar y el motivo, y queda en el historial.'}</p></div>
      </div>
      <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} bloqueada={!!editando} aria="Configuración de vacaciones" items={CARPETAS}>
      {revisando ? (
        <div className="vc-sec vc-editando" style={{ maxWidth: 940 }}>
          <h3>Revise el cambio antes de guardarlo</h3>
          <p>{SECCIONES[editando].slice(4)}. Vale desde que lo guarde, para toda la empresa.</p>
          <table className="vc-mini" style={{ width: '100%' }}><thead><tr><th>Qué cambia</th></tr></thead><tbody>
            {cambios.map((c, i) => <tr key={i}><td>{c}</td></tr>)}
          </tbody></table>
          {impacto && <div className="vc-aviso" style={{ margin: '10px 0 0' }}>Cambia el saldo de <b>{impacto.n} {impacto.n === 1 ? 'persona' : 'personas'}</b>: en total, de {dec(impacto.a, 2)} a <b>{dec(impacto.d, 2)}</b> días. Se recalcula lo ganado de todas las gestiones (saldo, kárdex y finiquito); lo usado no cambia.</div>}
          <label style={{ display: 'block', margin: '14px 0 4px', fontSize: 13, fontWeight: 600 }}>¿Por qué se cambia? <span className="vc-rojo">*</span></label>
          <textarea value={motivo} onChange={e => setMotivo(e.target.value)} rows={3} placeholder="Por ejemplo: la gerencia aprobó dar 25 días desde los 8 años (memo GG-014/2026)." style={{ width: '100%', maxWidth: 640, font: 'inherit', fontSize: 13, padding: 8, borderRadius: 8, border: '1px solid var(--border)' }} />
          <small className="vc-tenue" style={{ display: 'block' }}>Queda en el historial con su nombre y la fecha. Al menos 10 letras.</small>
          {pideEntiendo && <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', margin: '12px 0 0', fontSize: 13 }}><input type="checkbox" checked={entiendo} onChange={e => setEntiendo(e.target.checked)} style={{ marginTop: 2 }} /> <span>Entiendo que esto cambia cómo se cuentan las vacaciones de toda la empresa{impacto ? <>, y el saldo, el kárdex y el finiquito de <b>{impacto.n} {impacto.n === 1 ? 'persona' : 'personas'}</b></> : ''}.</span></label>}
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            <button type="button" className="pl-btn-cancel" onClick={() => setRevisando(false)}>Volver a cambiar</button>
            <button type="button" className="pl-btn-cancel" onClick={cancelar}>Cancelar todo</button>
            <button type="button" className="pl-btn-save" disabled={!motivoOk || (pideEntiendo && !entiendo)} onClick={guardar}>Guardar el cambio</button>
          </div>
        </div>
      ) : <>
      {cambios.length > 0 && <div className="vc-aviso">Tiene {cambios.length} {cambios.length === 1 ? 'cambio' : 'cambios'} sin guardar: {cambios.join(' · ')}.{cadenaIncompleta && <><br /><b>Falta elegir el cargo o la persona de un paso de la cadena.</b></>}{numMalo && <><br /><b>{escalaMala ? 'Revise la escala: cada año necesita sus días, y no pueden ser menos que la ley.' : !(Number.isInteger(b.avisoGestiones) && b.avisoGestiones >= 1) ? 'Revise el aviso de vacación acumulada: un número entero, desde 1.' : 'Revise los días: «se anula sola» no puede ser más que «recordarle».'}</b></>}</div>}

      {sec('A', 'Valen para el saldo, el finiquito y, más adelante, Asistencia Pro.', <>
        <div className="vc-fila-cfg"><div>Días por año (la escala) <span className="vc-nuevo">NUEVO</span><small>De fábrica, la de la ley. La empresa puede dar más días, nunca menos.</small></div><div style={{ fontSize: 13 }}>
          <table className="vc-mini vc-escala"><thead><tr><th>Años cumplidos de trabajo</th><th className="num">La ley</th><th>Su empresa</th></tr></thead><tbody>
            {anios.map(f => {
              const l = ley(f.n), cambia = f.n === 1 || l !== ley(f.n - 1), dif = r5(f.dias - l)
              return (
                <tr key={f.n} className={dif < 0 || crudo[f.n] != null ? 'mal' : dif > 0 ? 'mas' : ''}>
                  <td>{f.n < M ? `De ${f.n} a ${f.n + 1} años cumplidos` : `De ${f.n} años cumplidos adelante`}<span className="vc-rs">{f.n}.ª gestión{f.n === M ? ' y las siguientes' : ''}</span></td>
                  <td className="num">{cambia ? <b><u>{l} días</u></b> : `${l} días`}</td>
                  <td style={{ whiteSpace: 'nowrap' }}><input type="text" inputMode="decimal" value={crudo[f.n] ?? String(f.dias).replace('.', ',')} onChange={e => cambiarAnio(f.n, e.target.value)} style={{ width: 56 }} /> días
                    {dif > 0 && <span className="vc-chip verde" style={{ marginLeft: 6 }}>+{String(dif).replace('.', ',')} sobre la ley</span>}
                    {dif < 0 && <span className="vc-rojo" style={{ marginLeft: 6, fontSize: 12 }}>menos que la ley</span>}
                  </td>
                </tr>
              )
            })}
          </tbody></table>
          <div className="vc-solo-edit" style={{ display: 'flex', gap: 8, margin: '8px 0 6px', flexWrap: 'wrap' }}>
            {M < 40 && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setFilasN(M + 1)}>+ Agregar un año</button>}
            {M > 10 && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => { set({ escala: escalaDeAnios(anios.slice(0, M - 1)) }); setFilasN(M - 1); setCrudo(c => { const k = { ...c }; delete k[M]; return k }) }}>Quitar el último año</button>}
            {JSON.stringify(b.escala) !== JSON.stringify(ESCALA_LEY) && <button type="button" className="pl-btn-cancel bc-chico" onClick={() => { set({ escala: ESCALA_LEY }); setCrudo({}); setFilasN(null) }}>Volver a la de la ley</button>}
          </div>
          {escalaMala ? <div className="vc-rojo">{menosLey.length ? `No puede dar menos días que la ley: revise ${menosLey.map(f => `${f.n} ${f.n === 1 ? 'año' : 'años'}`).join(', ')}.` : 'Escriba los días de cada año (más que 0).'}</div> : <div>Así queda: <b>{escalaTxt(b.escala)}</b>.</div>}
          {impacto && !escalaMala && <div className="vc-aviso" style={{ margin: '8px 0 0' }}>Si guarda, cambia el saldo de <b>{impacto.n} {impacto.n === 1 ? 'persona' : 'personas'}</b>: en total, de {dec(impacto.a, 2)} a <b>{dec(impacto.d, 2)}</b> días. Se recalcula lo ganado de todas las gestiones (saldo, kárdex y finiquito); lo usado no cambia.</div>}
          <small style={{ display: 'block', marginTop: 6 }}>Cada fila es una gestión: la de «5 a 6 años cumplidos» es la 5.ª, la que se gana al cumplir 5 años. La gestión va de aniversario a aniversario; la que está en curso se gana por día sobre 360 (duodécimas, 5 decimales). «+ Agregar un año» sirve para dar más desde cierta antigüedad (por ejemplo, 35 días desde los 15 años).</small>
        </div></div>
        <div className="vc-fila-cfg"><div>¿Cómo cuenta el sábado?{!b.sabado && <small className="vc-ambar">Sin elegir: mientras tanto Souly no lo cuenta al sugerir los días.</small>}</div><div>{radio('sabado')}</div></div>
        <div className="vc-fila-cfg"><div>Feriados <span className="vc-nuevo">NUEVO</span><small>Al elegir las fechas de una vacación, Souly no cuenta los que caen y el retorno los salta.</small></div><div style={{ fontSize: 13 }}>
          {/* Los años son pestañas para mirar: van como <span> para que sigan andando con la sección bloqueada. */}
          <div className="bc-seg corto vc-tabs" style={{ marginBottom: 8 }}>{aniosFer.map(a => <span key={a} role="button" tabIndex={0} className={anioFer === a ? 'on' : ''} onClick={() => setAnioFer(a)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setAnioFer(a)}>{a} ({b.feriados.filter(x => x.f.startsWith(String(a))).length})</span>)}</div>
          <table className="vc-mini"><thead><tr><th>Fecha</th><th>Feriado</th><th>Alcance</th><th className="vc-solo-edit" /></tr></thead><tbody>
            {ferAnio.map(x => (
              <tr key={x.f}><td style={{ whiteSpace: 'nowrap' }}>{diaSemana(x.f)} {ft(x.f)}</td><td>{x.t}</td><td className="vc-tenue">{x.alcance}</td>
                <td className="vc-solo-edit"><button type="button" className="vc-link" style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: 12.5 }} onClick={() => set({ feriados: b.feriados.filter(y => y.f !== x.f) })}>Quitar</button></td></tr>
            ))}
            {!ferAnio.length && <tr><td colSpan={4} className="vc-tenue">No hay feriados cargados en {anioFer}.</td></tr>}
            <tr className="vc-solo-edit">
              <td><input type="date" value={nuevoFer.f} onChange={e => setNuevoFer({ ...nuevoFer, f: e.target.value })} /></td>
              <td><input type="text" placeholder="Por ejemplo: Aniversario de La Paz" value={nuevoFer.t} onChange={e => setNuevoFer({ ...nuevoFer, t: e.target.value })} style={{ width: '100%' }} /></td>
              <td><select value={nuevoFer.alcance} onChange={e => setNuevoFer({ ...nuevoFer, alcance: e.target.value })}>{ALCANCES.map(a => <option key={a}>{a}</option>)}</select></td>
              <td><button type="button" className="pl-btn-cancel bc-chico" disabled={!nuevoFer.f || nuevoFer.t.trim().length < 3 || ferRepetido} onClick={agregarFer}>Agregar</button></td>
            </tr>
          </tbody></table>
          {ferRepetido && <small className="vc-ambar" style={{ display: 'block' }}>Esa fecha ya está en el calendario.</small>}
          <small style={{ display: 'block', marginTop: 6 }}>De fábrica, los nacionales de Bolivia de {aniosFer.filter(a => a <= 2027).join(' y ')}. Carnaval, Viernes Santo y Corpus Christi cambian cada año, y el Gobierno a veces traslada un feriado: revíselo cuando salga el decreto. Cambiar el calendario no toca las vacaciones ya cargadas: cada una guarda sus feriados.</small>
        </div></div>
        <div className="vc-fila-cfg"><div>¿Quién puede marcar o desmarcar un feriado en una vacación? <span className="vc-nuevo">NUEVO</span><small>Para un feriado que no está en el calendario o uno que no aplica.</small></div><div>{radio('feriadosMarca')}<small>{b.feriadosMarca === 'todos' ? 'El colaborador ve los días uno por uno al pedir desde el celular y puede marcar un feriado; RRHH lo ve al revisar.' : b.feriadosMarca === 'rrhh' ? 'El colaborador ve los feriados del calendario al pedir, pero no los cambia; RRHH sí, al registrar, programar y revisar.' : 'Nadie los cambia: valen solo los del calendario.'}</small></div></div>
        <div className="vc-fila-cfg"><div>¿Se puede usar antes de cumplir el año?<small>La ley la da al cumplir el año</small></div><div>{radio('antesDelAnio')}</div></div>
      </>)}

      {sec('B', 'Duodécimas: lo ganado día a día, con 5 decimales (como el Salar). Días enteros: solo los días completos; la fracción sigue sumando.', <>
        <div className="vc-fila-cfg"><div>En las pantallas de RRHH<small>Por defecto. Cada pantalla tiene «Ver en» para cambiarlo en el momento.</small></div><div>{radio('verRRHH')}</div></div>
        <div className="vc-fila-cfg"><div>Lo que ve el colaborador en el celular</div><div>{radio('verCelular')}<small>En el Salar: «Duodécimas visibles para usuarios regulares».</small></div></div>
        <div className="vc-fila-cfg"><div>Decimales en los reportes</div><div>{radio('decReportes')}<small>El valor en Bs y la provisión usan siempre lo exacto.</small></div></div>
        <div className="vc-fila-cfg"><div>La papeleta lleva</div><div>{casilla('papDuo', 'Las duodécimas')}{casilla('papGestion', 'El detalle por gestión')}{casilla('papDuplicado', 'Por duplicado (una para la persona, otra para RRHH)')}</div></div>
      </>)}

      {sec('C', 'Lo que el colaborador puede pedir en Zona HR › Mis vacaciones.', <>
        <div className="vc-fila-cfg"><div>¿Pueden pedir vacaciones desde el celular?</div><div>{radio('celular')}</div></div>
        <div className="vc-fila-cfg"><div>¿Se puede pedir medio día? <span className="vc-nuevo">NUEVO</span><small>En el Salar: «¿Solicitud por medio día?»</small></div><div>{radio('medioDia')}<small>{b.medioDia === 'todos' ? 'El colaborador ve «Días completos | Medio día» al pedir.' : b.medioDia === 'rrhh' ? 'El colaborador solo pide días completos; RRHH puede registrar medio día.' : 'Nadie ve «Medio día»: ni el celular, ni Registrar, ni la plantilla del Excel por lote.'}</small></div></div>
        <div className="vc-fila-cfg"><div>¿Quién aprueba?<small>Vale para lo pedido desde el celular y para lo programado que se envía a aprobación.</small></div><div>{radio('aprueba')}<small>El jefe inmediato sale de Organización.</small>
          {b.aprueba !== 'cadena' ? <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}><span className="vc-tenue" style={{ fontSize: 12.5 }}>Hoy:</span>{verRuta()}</div> : (
            <div className="vc-cadena">
              {cad.map((x, i) => (
                <div key={i}>
                  {i > 0 && <div className="vc-cad-flecha">↓ si aprueba, pasa a</div>}
                  <div className="vc-cad-paso"><span className="vc-cad-n">{i + 1}</span>
                    <select value={x.tipo} onChange={e => setPaso(i, { tipo: e.target.value, valor: undefined })}>{TIPOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
                    {x.tipo === 'cargo' && <select value={x.valor || ''} onChange={e => setPaso(i, { valor: e.target.value })}><option value="">Elija un cargo…</option>{V.nombresCargos.map(t => <option key={t}>{t}</option>)}</select>}
                    {x.tipo === 'persona' && <select value={x.valor || ''} onChange={e => setPaso(i, { valor: e.target.value })}><option value="">Elija una persona…</option>{V.gente.map(g => <option key={g.p.id} value={g.p.id}>{g.p.name}</option>)}</select>}
                    {(x.tipo === 'jefe' || x.tipo === 'jefe2') && <span className="vc-tenue" style={{ fontSize: 12 }}>sale de Organización</span>}
                    {cad.length > 1 && <button type="button" className="vc-link vc-solo-edit" style={{ marginLeft: 'auto', fontSize: 12.5, background: 'none', border: 0, cursor: 'pointer' }} onClick={() => set({ cadena: cad.filter((_, j) => j !== i) })}>Quitar</button>}
                  </div>
                </div>
              ))}
              <div className="vc-solo-edit" style={{ margin: '10px 0 4px' }}>{cad.length < 5 ? <button type="button" className="pl-btn-cancel" onClick={() => set({ cadena: [...cad, { tipo: 'rrhh' }] })}>+ Agregar un paso</button> : <span className="vc-tenue" style={{ fontSize: 12 }}>Hasta 5 pasos.</span>}</div>
              <div style={{ borderTop: '1px solid var(--border)', marginTop: 10, paddingTop: 10 }}>Si un paso no responde en {num('cadenaDias', { style: { width: 56 } })} días:
                <div style={{ marginTop: 6 }}>{radio('cadenaSinResp')}</div></div>
              <div style={{ marginTop: 10, display: 'flex', gap: 6, alignItems: 'center' }}><span className="vc-tenue">Así queda:</span>{verRuta()}</div>
              <small style={{ display: 'block', marginTop: 6 }}>Cada paso aprueba o rechaza. Si uno rechaza, termina ahí y la persona lee el motivo. Sin a quién preguntar (cargo vacante), el paso se salta. En este prototipo, RRHH registra la respuesta de cada paso.</small>
            </div>
          )}
        </div></div>
        <div className="vc-fila-cfg"><div>¿Puede pedir más de lo que tiene?</div><div>{radio('excesoSaldo')}</div></div>
      </>)}

      {sec('D', 'El plan del año.', <>
        <div className="vc-fila-cfg"><div>¿El colaborador confirma lo programado?</div><div>{radio('confirmar')}</div></div>
        {b.confirmar && <>
          <div className="vc-fila-cfg"><div>Recordarle que confirme</div><div style={{ fontSize: 13 }}>{num('diasAviso')} días antes del inicio</div></div>
          <div className="vc-fila-cfg"><div>Si no la confirma, se anula sola</div><div style={{ fontSize: 13 }}>{num('diasVence')} días antes del inicio <small><b>A decidir:</b> en el Salar son «30 días»; no queda claro si desde la aprobación o antes del inicio.</small></div></div>
        </>}
        <div className="vc-fila-cfg"><div>Avisar la vacación acumulada <span className="vc-nuevo">NUEVO</span><small>La vacación de cada gestión se debe tomar en esa gestión; el aviso ayuda a programarla a tiempo.</small></div><div style={{ fontSize: 13 }}>Cuando alguien acumula más de {num('avisoGestiones', { min: 1, step: 1, style: { width: 56 } })} {b.avisoGestiones === 1 ? 'gestión' : 'gestiones'} sin tomar
          <small>De fábrica, 1: apenas termina una gestión sin que la persona tome sus días. Se ve en Saldos (recuadro, filtro y etiqueta en la persona) y en Programación. En el finiquito se pagan todos los días, sin tope.</small>
          {b.avisoGestiones !== '' && !(Number.isInteger(b.avisoGestiones) && b.avisoGestiones >= 1) && <div className="vc-rojo" style={{ fontSize: 12 }}>Escriba un número entero, desde 1.</div>}</div></div>
        <div className="vc-fila-cfg"><div>Semáforo del cumplimiento<small>En Programación y en Reportes › Cumplimiento del plan</small></div><div style={{ fontSize: 13 }}>Amarillo desde {num('semAmarillo')} % · verde desde {num('semVerde')} %</div></div>
      </>)}

      {sec('E', 'Solo uno puede cargar y aprobar a la vez, para que nunca haya dos saldos.', <>
        <div className="vc-fila-cfg"><div>Las maneja</div><div>{radio('gestor', ['pro'])}<small>Con Asistencia Pro: los mismos datos, sin migrar; esta sección queda para mirar (Saldos, Todas las vacaciones y Reportes).</small></div></div>
      </>)}
      </>}

      {tab === 'historial' && <>
      <div className="vc-tw"><table>
        <thead><tr><th>Cuándo</th><th>Quién</th><th>Qué cambió</th><th>Por qué</th></tr></thead>
        <tbody>
          {(cfg.historial || []).map((h, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{cuandoTxt(h.cuando)}</td><td>{h.quien}</td><td style={{ fontSize: 12.5 }}>{h.seccion && <b>{h.seccion.split(' · ')[0]} · </b>}{(h.cambios || []).join(' · ')}</td><td style={{ fontSize: 12.5 }}>{h.motivo || <span className="vc-tenue">—</span>}</td></tr>)}
          {!(cfg.historial || []).length && <tr><td colSpan={4} className="vc-tenue">Todavía no hay cambios.</td></tr>}
        </tbody>
      </table></div>
      <p className="vc-tenue" style={{ fontSize: 12.5 }}>Lo que se cambia en la papeleta (<Link className="vc-link" to={`${RAIZ}/todas`}>desde una vacación</Link>) también queda aquí.</p>
      </>}
      </Carpeta>
      {V.aviso}
    </div>
  )
}

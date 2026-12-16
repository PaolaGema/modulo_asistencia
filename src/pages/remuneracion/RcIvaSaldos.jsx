import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Plus, Search, Wallet, X } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { useUser } from '../../context/UserContext'
import { ahora, mesAnterior, mesSiguiente, nombreMes, ordenados } from '../../data/remuneracion/periodos'
import { finDePeriodo } from '../../data/remuneracion/planilla'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { enFacturas, movimientosDelMes } from '../../data/remuneracion/formulario110'
import { useConfigRcIva, usePeriodos, useSaldosIniciales } from './useRemuneracion'
import { Paginacion, Persona, bs, num, sinTildes, usePaginado } from './bonosComunes'
import { BuscarPersona, useMesCalculado } from './descuentosComunes'
import { fechaCortaDia, useAviso } from './boletasComunes'
import { ElegirRespaldo, Respaldo, numeroBo } from './rcIvaComunes'
import './remuneracion.css'

/* RC-IVA › SALDOS A FAVOR (22/10/2026, HTML «RC-IVA y Formulario 110», v2 a v4).

   EL SALDO NO SE GUARDA: sale de las planillas aprobadas, mes a mes («dato derivado no se guarda»).

   LO ÚNICO QUE SE CARGA ACÁ ES EL SALDO INICIAL: el que la persona traía antes de entrar al sistema
   (de otra empresa o de antes de Souly), con su certificado. Entra a la planilla del mes elegido y
   desde ahí sigue solo.

   EL DESGLOSE, EN UN PANEL AL COSTADO (29/10/2026, opción B del HTML «Saldos a favor · Propuestas
   del desglose», con referencias de Mercury y Manus). Antes la fila se abría en una planilla chica
   de ocho columnas que mezclaba el impuesto con el saldo, sin signos y sin decir qué iba a pasar.
   Ahora:
     · La lista dice el último movimiento de cada saldo y qué pasa con él en el mes que se está
       trabajando («Se usa todo · cubre ≈ 343,83 de 356,17»). «Para la planilla de» (siempre el mes
       siguiente) y «Saldo inicial» (casi siempre «—») dejan de ser columnas.
     · Al tocar una persona se abre un panel a la derecha y la lista no se mueve: el saldo grande,
       el mes que viene (estimado, con el sueldo de hoy) y los movimientos por mes, con signo y el
       saldo que queda. Cada mes se abre para ver su cuenta completa. */

const POR_PAGINA = 50
const mesTitulo = per => nombreMes(per).replace(' de ', ' ').replace(/^./, c => c.toUpperCase())
const mesNombre = per => nombreMes(per).split(' de ')[0]
const conSigno = n => `${n >= 0 ? '+' : '−'}${bs(Math.abs(n))}`
const ufv5 = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: 5, maximumFractionDigits: 5 })
const diaMes = f => f.split('-').reverse().slice(0, 2).join('/')

/* Qué es cada movimiento, en palabras. */
function textoMov(m, per, est) {
  if (m.tipo === 'inicial') return { d: 'Saldo inicial', sub: [m.inicial?.nota, m.inicial?.por && `lo registró ${m.inicial.por.split(' ').slice(0, 2).join(' ')}`].filter(Boolean).join(' · ') }
  if (m.tipo === 'ufv') return { d: 'Actualización con la UFV', sub: `${ufv5(m.ufvInicial)} → ${ufv5(m.ufvFinal)}` }
  if (m.tipo === 'sobro') return { d: 'Sobró del Formulario 110', sub: `${bs(m.f110)} del formulario − ${bs(m.impuesto)} de impuesto` }
  return { d: `${est ? 'Se usaría' : 'Usado'} en el RC-IVA de ${mesNombre(per)}`, sub: null }
}
const cortoMov = { inicial: 'saldo inicial', ufv: 'actualización con la UFV', sobro: 'sobró del formulario', uso: 'usado en el RC-IVA' }

export default function RcIvaSaldos() {
  const [periodos] = usePeriodos()
  const [iniciales, setIniciales] = useSaldosIniciales()
  const [busca, setBusca] = useState('')
  const [ver, setVer] = useState('saldo') // 'saldo' · 'todos': también quien ya usó todo su saldo
  const [abierto, setAbierto] = useState(null) // personaId del panel
  const [ventana, setVentana] = useState(null) // null · { personaId }
  const [toast, avisar] = useAviso()
  const { colaboradores } = useOnboardingData()

  /* Las planillas aprobadas, de la más vieja a la más nueva: el saldo se va pasando de una a otra. */
  const aprobadas = useMemo(() => ordenados(periodos).filter(per => periodos[per].estado === 'aprobada' && periodos[per].congelada).reverse(), [periodos])
  const ultima = aprobadas[aprobadas.length - 1] || null
  const ref = mesDeReferencia(periodos)
  /* El mes que se está trabajando, calculado con las fichas de hoy: de ahí sale «En diciembre». */
  const mesRef = useMesCalculado(ref)
  const filaRef = useMemo(() => new Map((mesRef?.filas || []).filter(r => !r.sinCalculo).map(r => [r.persona.id, r])), [mesRef])

  /* Una entrada por persona: sus meses aprobados con movimientos, el saldo al cierre y su saldo
     inicial si lo tiene. */
  const personas = useMemo(() => {
    const m = new Map()
    for (const per of aprobadas) for (const r of periodos[per].congelada.filas || []) {
      if (r.sinCalculo || !r.rc) continue
      const ini = iniciales.find(s => s.personaId === r.persona.id && s.periodo === per)
      const mov = movimientosDelMes(r, ini)
      const x = m.get(r.persona.id) || { persona: r.persona, ub: r.ub, meses: [] }
      x.meses.push({ per, ...mov })
      x.ultimo = { per, siguiente: r.rc.siguiente || 0 }
      x.tuvo = x.tuvo || mov.movs.length > 0 || (r.rc.f110 || 0) > 0
      m.set(r.persona.id, x)
    }
    // Los saldos iniciales que todavía no entraron a una planilla aprobada.
    for (const s of iniciales.filter(s => !aprobadas.includes(s.periodo))) {
      const x = m.get(s.personaId) || { persona: colaboradores.find(c => c.id === s.personaId) || s.persona, ub: null, meses: [] }
      x.inicial = s
      m.set(s.personaId, x)
    }
    return [...m.values()].filter(x => x.tuvo || x.inicial)
  }, [aprobadas, periodos, iniciales, colaboradores])
  /* El saldo de la persona: el del cierre de la última aprobada, más el saldo inicial que todavía no
     entró, si lo tiene. */
  const saldoDe = x => (x.ultimo?.siguiente || 0) + (Number(x.inicial?.monto) || 0)
  const conSaldo = personas.filter(x => saldoDe(x) > 0 || x.inicial)

  const total = personas.reduce((a, x) => a + (x.ultimo?.siguiente || 0), 0)
  const pendientes = iniciales.filter(s => !aprobadas.includes(s.periodo))
  const lista = (ver === 'todos' ? personas : conSaldo)
    .filter(x => !busca || sinTildes(x.persona.name).includes(sinTildes(busca)))
    .sort((a, b) => saldoDe(b) - saldoDe(a) || a.persona.name.localeCompare(b.persona.name))
  const pag = usePaginado(lista, POR_PAGINA, `${ver}|${busca}`)
  const sel = abierto ? personas.find(x => x.persona.id === abierto) : null

  useEffect(() => {
    if (!abierto) return undefined
    const k = e => e.key === 'Escape' && !ventana && setAbierto(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [abierto, ventana])

  const quitarInicial = s => {
    setIniciales(prev => prev.filter(x => x.id !== s.id))
    avisar(`Saldo inicial de ${s.persona?.name?.split(' ')[0] || 'la persona'} quitado.`)
  }

  /* «Último movimiento»: el último de los meses aprobados; si no hay, el saldo inicial por entrar. */
  function ultimoMov(x) {
    const conMov = [...x.meses].reverse().find(m => m.movs.length)
    if (conMov) {
      const m = conMov.movs[conMov.movs.length - 1]
      return <span className="sf-ult"><span><b className={m.monto >= 0 ? 'sf-mas' : ''}>{conSigno(m.monto)}</b> · {mesNombre(conMov.per)}</span><small>{cortoMov[m.tipo]}</small></span>
    }
    if (x.inicial) return <span className="sf-ult"><span className="rm-chip gris">Saldo inicial</span><small>entra en {mesNombre(x.inicial.periodo)}</small></span>
    const u = x.meses[x.meses.length - 1]
    return <span className="sf-ult bc-tenue"><span>Sin saldo</span>{u?.rc?.f110 > 0 && <small>el formulario de {mesNombre(u.per)} no alcanzó</small>}</span>
  }

  /* «En diciembre»: qué pasa con el saldo en el mes que se está trabajando. */
  function enElMes(x) {
    const rc = filaRef.get(x.persona.id)?.rc
    if (!rc || !(rc.anterior > 0)) return <span className="bc-tenue">—</span>
    const a = rc.sinUfv ? '≈ ' : ''
    const act = rc.actualizado ?? rc.anterior
    if (!(rc.utilizado > 0)) return <span className="sf-ult"><span>No se usa</span><small>{rc.impuestoNeto > 0 ? 'lo cubre su formulario' : 'no paga RC-IVA este mes'}</small></span>
    if (rc.utilizado >= act - 0.005) return <span className="sf-ult"><span>Se usa todo</span><small>cubre {a}{bs(rc.utilizado)} de {bs(rc.impuestoNeto)}</small></span>
    return <span className="sf-ult"><span>Se usa una parte</span><small>cubre {bs(rc.utilizado)}; le quedan {a}{bs(act - rc.utilizado)}</small></span>
  }

  return (
    <div className={`content-scroll${sel ? ' sf-con-panel' : ''}`}>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Saldos a favor</h1>
          <p className="pl-subtitle">Lo que cada persona tiene a favor del RC-IVA para los meses que vienen. Sale de las planillas aprobadas: no se escribe a mano, salvo el saldo inicial.</p>
        </div>
        <div className="bl-acciones">
          <button type="button" className="pl-btn-save" onClick={() => setVentana({ personaId: null })}><Plus size={14} /> Registrar saldo inicial</button>
        </div>
      </div>

      <div className="bc-resumen dc-resumen-4">
        <div><span className="bc-r-num">{num(personas.filter(x => (x.ultimo?.siguiente || 0) > 0).length)}</span><span className="bc-r-lbl">personas con saldo{ultima ? ` al cierre de ${nombreMes(ultima).replace(' de ', ' ')}` : ''}</span></div>
        <div><span className="bc-r-num">Bs {bs(total)}</span><span className="bc-r-lbl">saldo a favor en total</span></div>
        <div><span className="bc-r-num">{num(pendientes.length)}</span><span className="bc-r-lbl">saldos iniciales por entrar</span></div>
        {/* El mes como cifra y el día debajo (29/10/2026, punto 12): «28/10 · noviembre» se leía como
            si noviembre se hubiera aprobado en octubre. */}
        <div><span className="bc-r-num">{ultima ? mesTitulo(ultima) : '—'}</span><span className="bc-r-lbl">{ultima ? `última planilla aprobada · el ${fechaCortaDia(periodos[ultima].aprobada)}` : 'todavía no hay planillas aprobadas'}</span></div>
      </div>

      {!personas.length ? (
        <div className="sec-card">
          <EmptyState icon={Wallet} title="Nadie tiene saldo a favor"
            description="El saldo aparece cuando el Formulario 110 de alguien pasa su RC-IVA del mes y la planilla se aprueba. Si alguien trae saldo de antes, se registra como saldo inicial." />
        </div>
      ) : (<>
        <div className="bc-barra">
          <div className="bc-filtros">
            <button type="button" className={`bc-fil${ver === 'saldo' ? ' on' : ''}`} onClick={() => setVer('saldo')}>Con saldo <b>{num(conSaldo.length)}</b></button>
            <button type="button" className={`bc-fil${ver === 'todos' ? ' on' : ''}`} onClick={() => setVer('todos')}>Con movimientos <b>{num(personas.length)}</b></button>
          </div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        <div className="bc-tabla-x">
          <table className="bc-tb">
            {/* Con el panel abierto, la lista queda en persona y saldo: lo demás está en el panel. */}
            <thead><tr><th>Colaborador</th><th className="n">Saldo a favor</th><th className="sf-opc">Último movimiento</th><th className="sf-opc">En {mesNombre(ref)}</th><th style={{ width: 28 }} /></tr></thead>
            <tbody>
              {!lista.length && <tr><td colSpan={5} className="bc-vacio">Nadie tiene saldo a favor ahora. En «Con movimientos» está quien ya lo usó.</td></tr>}
              {pag.visibles.map(x => {
                const id = x.persona.id
                const abrir = () => setAbierto(abierto === id ? null : id)
                return (
                  <tr key={id} className={`bc-fila${abierto === id ? ' sf-sel' : ''}`} onClick={abrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && abrir()} aria-label={`Ver el saldo de ${x.persona.name}`}>
                    <td><Persona persona={x.persona} sub={`${x.persona.cargo || ''}${x.ub?.nombres?.sucursal ? ` · ${x.ub.nombres.sucursal}` : ''}`} /></td>
                    <td className="n"><b className={saldoDe(x) > 0 ? '' : 'bc-tenue'}>{bs(saldoDe(x))}</b>{x.inicial && <small className="bc-tenue" style={{ display: 'block' }}>con saldo inicial</small>}</td>
                    <td className="sf-opc">{ultimoMov(x)}</td>
                    <td className="sf-opc">{enElMes(x)}</td>
                    <td><ChevronRight size={15} className="bc-tenue" /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="bc-pie bc-pie-pag">
            <span>{lista.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(lista.length)}` : '0'} · ordenadas por saldo, de mayor a menor</span>
            <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />
          </div>
        </div>
      </>)}
      <p className="bc-nota">El saldo se actualiza cada mes con la UFV inicial y la final de la planilla (<Link to="/remuneracion/parametros/rc-iva">Parámetros › RC-IVA</Link>). Cada persona ve el suyo en su boleta y en Mi RC-IVA.</p>

      {sel && <PanelSaldo key={sel.persona.id} x={sel} refPer={ref} filaRef={filaRef.get(sel.persona.id) || null} ultima={ultima} periodos={periodos}
        onCerrar={() => setAbierto(null)} onQuitarInicial={quitarInicial} onRegistrarInicial={() => setVentana({ personaId: sel.persona.id })} />}
      {ventana && <VentanaInicial iniciales={iniciales} aprobadas={aprobadas} periodos={periodos} ref0={ref} personaInicial={ventana.personaId}
        onCerrar={() => setVentana(null)} onGuardar={s => { setIniciales(prev => [...prev, s]); setVentana(null); avisar(`Saldo inicial registrado: entra a la planilla de ${nombreMes(s.periodo).replace(' de ', ' ')}.`) }} />}
      {toast}
    </div>
  )
}

/* EL PANEL DE UNA PERSONA: el saldo grande, el mes que viene y los movimientos por mes (del más
   nuevo al más viejo). El mes abierto va primero, marcado «estimado». */
function PanelSaldo({ x, refPer, filaRef, ultima, onCerrar, onQuitarInicial, onRegistrarInicial }) {
  const iniRef = x.inicial?.periodo === refPer ? x.inicial : null
  const est = filaRef ? movimientosDelMes(filaRef, iniRef) : null
  const meses = [...(est && (est.movs.length || est.desde > 0) ? [{ per: refPer, est: true, ...est }] : []), ...[...x.meses].reverse()]
  const [abiertos, setAbiertos] = useState(() => new Set([x.meses[x.meses.length - 1]?.per].filter(Boolean)))
  const alternar = per => setAbiertos(prev => { const n = new Set(prev); if (n.has(per)) n.delete(per); else n.add(per); return n })
  const saldo = (x.ultimo?.siguiente || 0) + (Number(x.inicial?.monto) || 0)

  return (
    <aside className="sf-panel" aria-label={`Saldo a favor de ${x.persona.name}`}>
      <div className="sf-p-cab">
        <Persona persona={x.persona} sub={`${x.persona.cargo || ''}${x.ub?.nombres?.sucursal ? ` · ${x.ub.nombres.sucursal}` : ''}`} />
        <button type="button" className="pl-modal-close sf-cerrar" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button>
      </div>
      <div className="sf-p-saldo">
        <span>{x.inicial ? `Saldo a favor para ${mesNombre(x.inicial.periodo)}, con el saldo inicial` : `Saldo a favor al cierre de ${mesNombre(x.ultimo.per)}`}</span>
        <b>Bs {bs(saldo)}</b>
      </div>
      {est && <Proximo est={est} per={refPer} />}

      <div className="sf-p-tit">Movimientos del saldo <small>toque un mes para ver su cuenta</small></div>
      {meses.length ? (
        <div className="sf-meses">
          {meses.map(m => <MesSaldo key={m.per} m={m} abierto={abiertos.has(m.per)} onAlternar={() => alternar(m.per)} />)}
        </div>
      ) : <p className="bc-tenue sf-vacio">Todavía no entró a ninguna planilla aprobada.</p>}

      <div className="sf-p-pie">
        {x.inicial ? (
          <span>Saldo inicial: <b>Bs {bs(Number(x.inicial.monto))}</b>, entra en {mesNombre(x.inicial.periodo)}{x.inicial.respaldo && <> · <Respaldo respaldo={x.inicial.respaldo} /></>}
            {' · '}<button type="button" className="bc-link" onClick={() => onQuitarInicial(x.inicial)}>Quitar</button></span>
        ) : x.meses.some(m => m.movs.some(v => v.tipo === 'inicial')) ? (
          (i => <span>Saldo inicial: <b>Bs {bs(Number(i.monto))}</b>, entró en {mesNombre(i.periodo)}{i.respaldo && <> · <Respaldo respaldo={i.respaldo} /></>}</span>)(x.meses.flatMap(m => m.movs).find(v => v.tipo === 'inicial').inicial)
        ) : (
          <span>Saldo inicial: no tiene · <button type="button" className="bc-link" onClick={onRegistrarInicial}>Registrar</button></span>
        )}
        <Link className="bc-link" to={`/remuneracion/rc-iva/registro?mes=${refPer}`}>Ver los formularios de {mesNombre(refPer)} en el Registro →</Link>
        {ultima && <small className="bc-tenue">Los meses aprobados no cambian; el de {mesNombre(refPer)} se recalcula hasta que se apruebe.</small>}
      </div>
    </aside>
  )
}

/* EL MES QUE VIENE, estimado con el sueldo de hoy: cuánto sería el RC-IVA, cuánto cubren el
   formulario y el saldo, y cuánto se retendría. */
function Proximo({ est, per }) {
  const rc = est.rc
  const a = rc.sinUfv ? '≈ ' : ''
  const imp = rc.impuestoNeto || 0
  const form = Math.min(rc.f110 || 0, imp)
  const cubre = form + (rc.utilizado || 0)
  const falta = rc.rcIva || 0
  return (
    <div className="sf-p-prox">
      <div className="sf-p-prox-cab"><span>{mesTitulo(per)} · estimado</span><span className="rm-chip gris">con el sueldo de hoy</span></div>
      {imp > 0 ? (<>
        <span>Su RC-IVA sería <b>{bs(imp)}</b>.{form > 0 && <> Su formulario cubre <b>{bs(form)}</b>.</>}{rc.utilizado > 0 && <> El saldo cubre <b>{a}{bs(rc.utilizado)}</b>.</>}{' '}
          {falta > 0 ? <>Se le retendrían <b>{a}{bs(falta)}</b>.</> : <>No se le retiene nada.</>}</span>
        <div className="rc-barra" role="img" aria-label={`Cubierto ${bs(cubre)} de ${bs(imp)}`}>
          <span className="cubre" style={{ width: `${(cubre / imp) * 100}%` }} />
          <span className="falta" style={{ width: `${(falta / imp) * 100}%` }} />
        </div>
        {falta > 0 && !(rc.f110 > 0) && <small className="bc-tenue">Con un Formulario 110 de unos Bs {Math.ceil(enFacturas(falta, rc.alicuota || 13)).toLocaleString('es-ES')} en facturas no pagaría nada.</small>}
      </>) : <span>No paga RC-IVA en {mesNombre(per)}: el saldo pasa entero al mes siguiente.</span>}
      {rc.sinUfv && <small className="bc-tenue">Falta la UFV del {diaMes(!(rc.ufvInicial > 0) ? finDePeriodo(mesAnterior(per)) : finDePeriodo(per))} para actualizar el saldo.</small>}
    </div>
  )
}

/* UN MES DEL SALDO: la cabecera con lo retenido y el cambio del saldo; abierto, los movimientos con
   el saldo que queda y la cuenta del mes. */
function MesSaldo({ m, abierto, onAlternar }) {
  const neto = m.hasta - m.desde
  const rc = m.rc
  const f110 = rc.f110 || 0
  const vacio = f110 > 0 ? `El formulario (${bs(f110)}) no alcanzó: se le retuvo ${bs(m.retenido)}.`
    : rc.impuestoNeto > 0 ? 'Sin formulario ni saldo: se le retuvo todo el impuesto.' : 'No pagó RC-IVA este mes.'
  const cuenta = [
    ['Impuesto del mes', bs(rc.impuestoNeto || 0)],
    ['Formulario 110 (casilla 693)', f110 ? `− ${bs(f110)}` : '—'],
    [m.est ? 'Saldo que se usaría' : 'Saldo usado', rc.utilizado ? `− ${bs(rc.utilizado)}` : '—'],
    [m.est ? 'Se le retendría' : 'Se le retuvo', `${m.est && rc.sinUfv ? '≈ ' : ''}${bs(m.retenido)}`, true],
    ...((rc.aFavorDependiente || 0) > 0 ? [['Sobró, pasa a su saldo', `+ ${bs(rc.aFavorDependiente)}`, true]] : []),
  ]
  return (
    <div className={`sf-mes${m.est ? ' est' : ''}${abierto ? ' abierto' : ''}`}>
      <button type="button" onClick={onAlternar} aria-expanded={abierto}>
        <span><b>{mesTitulo(m.per)}{m.est ? ' · estimado' : ''}</b><small>{m.est ? `se le retendrían ${m.rc.sinUfv ? '≈ ' : ''}` : 'se le retuvo '}{bs(m.retenido)}</small></span>
        <span className={`sf-neto${Math.abs(neto) < 0.005 ? ' bc-tenue' : neto > 0 ? ' sf-mas' : ''}`}>{Math.abs(neto) < 0.005 ? (m.movs.length ? '0,00' : 'sin movimiento') : conSigno(neto)}</span>
        <ChevronRight size={14} className="sf-ch" />
      </button>
      {abierto && (
        <div className="sf-cuerpo">
          {m.movs.length ? m.movs.map((v, i) => {
            const t = textoMov(v, m.per, m.est)
            return (
              <div key={i} className="sf-mov">
                <span>{t.d}{t.sub && <small>{t.sub}</small>}</span>
                <span className={`sf-monto${v.monto >= 0 ? ' sf-mas' : ''}`}>{conSigno(v.monto)}</span>
                <span className="sf-queda">{m.est && m.rc.sinUfv ? '≈ ' : ''}{bs(v.saldo)}</span>
              </div>
            )
          }) : <div className="sf-mov vacio"><span>{vacio}</span></div>}
          <div className="sf-cuenta">
            <div className="sf-cuenta-tit">La cuenta del mes</div>
            {cuenta.map(([k, v, tot]) => <div key={k} className={`sf-cuenta-f${tot ? ' tot' : ''}`}><span>{k}</span><span>{v}</span></div>)}
          </div>
        </div>
      )}
    </div>
  )
}

/* REGISTRAR UN SALDO INICIAL: a quién, cuánto, en qué planilla entra y el certificado. No se puede
   para un mes ya aprobado, ni para quien ya estuvo en la planilla aprobada del mes anterior: su
   saldo sale de ahí. */
function VentanaInicial({ iniciales, aprobadas, periodos, ref0, personaInicial = null, onCerrar, onGuardar }) {
  const { currentUser } = useUser()
  const { colaboradores } = useOnboardingData()
  const [cfg] = useConfigRcIva()
  const [personaId, setPersonaId] = useState(personaInicial)
  const [valor, setValor] = useState('')
  const [periodo, setPeriodo] = useState(ref0)
  const [respaldo, setRespaldo] = useState(null)
  const [nota, setNota] = useState('')
  const opciones = [ref0, mesSiguiente(ref0)]
  const n = numeroBo(valor)
  const anterior = periodos[mesAnterior(periodo)]
  const estuvo = anterior?.estado === 'aprobada' && (anterior.congelada?.filas || []).some(r => r.persona.id === personaId && !r.sinCalculo)
  const falta = !personaId ? 'Elija a la persona.'
    : !(n > 0) ? 'Escriba el monto del saldo.'
    : aprobadas.includes(periodo) ? 'Esa planilla ya está aprobada.'
    : iniciales.some(s => s.personaId === personaId) ? 'Ya tiene un saldo inicial: para cambiarlo, primero hay que quitarlo.'
    : estuvo ? `Estuvo en la planilla aprobada de ${nombreMes(mesAnterior(periodo)).replace(' de ', ' ')}: su saldo sale de ahí, no hace falta un saldo inicial.`
    : cfg.respaldo === 'obligatorio' && !respaldo ? 'Falta el certificado: la configuración pide respaldo.'
    : null
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Registrar saldo inicial" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Registrar saldo inicial</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: 0 }}>El saldo a favor que la persona traía antes de entrar al sistema. Entra en la planilla que se elija y desde ahí sigue solo.</p>
          <div className="bc-campo"><span>Persona</span><BuscarPersona personaId={personaId} onCambio={setPersonaId} /></div>
          <label className="bc-campo"><span>Saldo a favor (Bs)</span><input inputMode="decimal" value={valor} placeholder="0,00" onChange={e => setValor(e.target.value)} /></label>
          <label className="bc-campo"><span>Entra en la planilla de</span>
            <select value={periodo} onChange={e => setPeriodo(e.target.value)}>
              {opciones.map(m => <option key={m} value={m}>{mesTitulo(m)}</option>)}
            </select>
            <small className="bc-tenue">Se actualiza con la UFV del {fechaCortaDia(finDePeriodo(mesAnterior(periodo)))} y la del {fechaCortaDia(finDePeriodo(periodo))}.</small>
          </label>
          <ElegirRespaldo respaldo={respaldo} onCambio={setRespaldo} obligatorio={cfg.respaldo === 'obligatorio'} />
          <label className="bc-campo"><span>Nota <em>opcional</em></span><input value={nota} placeholder="Ej.: certificado de la empresa anterior" onChange={e => setNota(e.target.value)} /></label>
          {falta && <small className="pg-ayuda">{falta}</small>}
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ id: `si-${Date.now().toString(36)}`, personaId, persona: (c => ({ id: personaId, name: c?.name || 'Persona', cargo: c?.cargo || '' }))(colaboradores.find(c => c.id === personaId)), monto: n, periodo, respaldo, nota: nota.trim(), por: currentUser.name, cuando: ahora() })}>Registrar</button>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock, Download, FileText,
  HandCoins, Image as ImagenIcono, Megaphone, Palmtree, Percent, Plus, Receipt, Share,
} from 'lucide-react'
import { imprimirBoletas } from '../../data/remuneracion/boletas'
import { enFacturas, ESTADOS_F110 } from '../../data/remuneracion/formulario110'
import { mesSiguiente } from '../../data/remuneracion/periodos'
import { TIPOS_MOV, dec } from '../../data/remuneracion/vacaciones'
import { bs } from '../../pages/remuneracion/bonosComunes'
import { BoletaDoc, fechaCortaDia, fechaHoraCorta } from '../../pages/remuneracion/boletasComunes'
import { leerFormulario, numeroBo, simularRc } from '../../pages/remuneracion/rcIvaComunes'
import { mesTitulo, mesTxt, useMiRcIva, useMisBoletas, useMisPrestamos, useMisVacaciones } from '../../pages/remuneracion/delColaborador'
import '../../pages/remuneracion/remuneracion.css'
import './remuneracionPhone.css'

/* ZONA HR › MIS REMUNERACIONES, la app del celular (26/11/2026, aviso 18).

   Hasta hoy el ícono «Mis remuneraciones» de la Zona HR no abría nada, y lo que se mostraba como
   «celular» era la web en una ventana angosta. Esto es la app: sale de las maquetas «App de Souly ·
   Remuneración» v2 (26/11), repasadas con Refero, con lo que decidió Israel:
   - D1: el ícono abre una pantalla con la última boleta y dos entradas, Mis boletas y Mi RC-IVA.
   - D2: la boleta se comparte y se descarga.

   Seis pantallas con su propia navegación, como el resto de los módulos que se abren desde la Zona
   HR (pantalla completa, sin la barra de pestañas): la de entrada, Mis boletas, una boleta, Mi
   RC-IVA, el Formulario 110 y la hoja para elegir cómo subir la foto. Lo que leen y escriben es lo
   mismo que la web (`delColaborador.js`): abrir una boleta la marca «vista» para RRHH y el
   formulario enviado llega al Registro del RC-IVA «por verificar».

   LA BOLETA ES LA BOLETA: el mismo documento de la web y del PDF en su modo «movil», no un resumen
   en tarjetas (Israel, 26/11: «que se vea como una boleta como tal, la que tenemos»).

   MIS VACACIONES Y MIS PRÉSTAMOS Y ANTICIPOS (26/11/2026, mismo aviso): Israel pidió revisar que el
   colaborador tenga todo lo de su remuneración y eligió sumar estas dos. Solo para leer: los días
   que le quedan (el kárdex de Remuneración › Vacaciones) y lo que debe a la empresa, con su cuota. */

const FECHA_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const diaDe = iso => FECHA_DIA[new Date(`${iso}T12:00:00`).getDay()]
const diasHasta = iso => Math.ceil((new Date(`${iso}T23:59:59`) - new Date()) / 86400000)
const num0 = n => n.toLocaleString('es-ES', { useGrouping: 'always' })

export default function RemuneracionPhone({ currentUser, onSalir }) {
  const yo = currentUser.colaboradorId
  const bol = useMisBoletas(yo)
  const rc = useMiRcIva(currentUser)
  const vac = useMisVacaciones(yo)
  const deu = useMisPrestamos(yo)
  const [pant, setPant] = useState({ v: 'inicio' })
  const [toast, setToast] = useState('')
  const raiz = useRef(null)
  const [marco, setMarco] = useState(null)

  // Lo que va encima (la hoja de opciones, el aviso) se dibuja en el marco del teléfono y no en lo
  // que se desplaza: así queda abajo aunque la pantalla esté scrolleada.
  useLayoutEffect(() => { setMarco(raiz.current?.closest('.phone-scroll')?.parentElement || null) }, [])
  // Cada pantalla arranca arriba.
  useEffect(() => { raiz.current?.closest('.phone-scroll')?.scrollTo(0, 0) }, [pant])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t) }, [toast])

  const ir = (v, extra = {}) => setPant({ v, ...extra })
  const capa = hijos => (marco ? createPortal(<div className="mr-capa">{hijos}</div>, marco) : null)

  let cuerpo
  if (!yo) {
    cuerpo = (
      <div className="mr-pad">
        <button type="button" className="mr-volver" onClick={onSalir}><span className="mr-bt"><ChevronLeft size={18} /></span><b>Zona HR</b></button>
        <h1 className="mr-tit">Mis remuneraciones</h1>
        <div className="mr-card mr-vacio" style={{ marginTop: 16 }}><b>Su cuenta no está unida a una ficha</b>Las boletas y el RC-IVA se leen de la ficha de cada persona. En la demo, pruebe «Ver la demo como» con Lucía en el celular.</div>
      </div>
    )
  } else if (pant.v === 'boletas') cuerpo = <MisBoletasCel bol={bol} onVolver={() => ir('inicio')} onAbrir={it => ir('boleta', { it, desde: 'boletas' })} />
  else if (pant.v === 'boleta') cuerpo = <BoletaCel bol={bol} it={pant.it} area={rc.area} onVolver={() => ir(pant.desde)} avisar={setToast} />
  else if (pant.v === 'rciva') cuerpo = <MiRcIvaCel rc={rc} onVolver={() => ir('inicio')} onSubir={() => ir('f110')} />
  else if (pant.v === 'f110') cuerpo = <FormularioCel rc={rc} capa={capa} onVolver={() => ir('rciva')} onEnviado={() => { ir('rciva'); setToast(`Formulario enviado ${rc.area.a}.`) }} />
  else if (pant.v === 'vacaciones') cuerpo = <VacacionesCel vac={vac} onVolver={() => ir('inicio')} />
  else if (pant.v === 'prestamos') cuerpo = <PrestamosCel deu={deu} onVolver={() => ir('inicio')} />
  else cuerpo = <InicioCel bol={bol} rc={rc} vac={vac} deu={deu} onSalir={onSalir} onIr={ir} onAbrir={it => ir('boleta', { it, desde: 'inicio' })} />

  return (
    <div className="mr" ref={raiz}>
      {cuerpo}
      {toast && capa(<div className="mr-toast" role="status"><CircleCheck size={18} />{toast}</div>)}
    </div>
  )
}

function Volver({ texto, onVolver }) {
  return <button type="button" className="mr-volver" onClick={onVolver}><span className="mr-bt"><ChevronLeft size={18} /></span><b>{texto}</b></button>
}

/* ── 2 · La entrada: la última boleta y las dos entradas (D1) ─────────────────────────────────── */
function InicioCel({ bol, rc, vac, deu, onSalir, onIr, onAbrir }) {
  // La última que se publicó, de cualquier tipo.
  const ultima = [...bol.items].sort((a, b) => String(b.est.publicada).localeCompare(String(a.est.publicada)))[0]
  const pide = rc.pedido && (rc.est === 'sin' || rc.est === 'rechazado')
  const subRc = rc.est === 'rechazado' ? 'Su formulario volvió: súbalo de nuevo'
    : pide ? `Formulario 110 hasta el ${fechaCortaDia(rc.limite)}`
      : rc.est === 'porVerificar' ? `Formulario de ${mesTxt(rc.per).split(' ')[0]} por verificar`
        : rc.saldo > 0 ? `Saldo a favor: Bs ${bs(rc.saldo)}` : 'Su impuesto y su saldo a favor'
  const k = vac.k
  const subVac = !k ? '' : !k.ingreso ? 'Falta su fecha de ingreso'
    : k.cumplioAnio || vac.antesDelAnio ? `Le quedan ${dec(k.disponible)} días` : `Podrá usar ${dec(k.saldo)} días desde el ${fechaLarga(vac.desdeCuando)}`
  const activos = deu.prestamos.filter(x => !['cancelado', 'rechazado'].includes(x.estado.k))
  const subDeu = deu.debe > 0 ? `Debe Bs ${bs(deu.debe)}` : activos.some(x => x.estado.k === 'porAprobar') ? 'Un préstamo por aprobar'
    : deu.quincena.monto > 0 ? `Quincena de Bs ${bs(deu.quincena.monto)}` : 'No debe nada a la empresa'
  return (
    <div className="mr-pad">
      <Volver texto="Zona HR" onVolver={onSalir} />
      <h1 className="mr-tit">Mis remuneraciones</h1>
      <p className="mr-sub">Lo que cobra y sus impuestos. Solo usted lo ve.</p>
      {ultima ? (
        <button type="button" className="mr-ultima" onClick={() => onAbrir(ultima)}>
          <small>Su última boleta · {ultima.titulo}</small>
          <div className="monto"><em>Bs</em>{bs(ultima.liquido)}</div>
          <small>Líquido pagable</small>
          <div className="pie">{!ultima.est.vista && <span className="mr-chip nueva">Nueva</span>}<span className="ver">Ver boleta <ChevronRight size={16} /></span></div>
        </button>
      ) : (
        <div className="mr-card mr-vacio" style={{ marginTop: 16 }}><b>Todavía no tiene boletas publicadas</b>La de este mes aparecerá aquí cuando se publique.</div>
      )}
      <div className="mr-sec">Todo lo suyo</div>
      <div className="mr-lista">
        <button type="button" className="mr-it" onClick={() => onIr('boletas')}>
          <span className="ic"><Receipt size={19} /></span>
          <span className="tx"><b>Mis boletas</b><small>Sueldo, aguinaldo, prima y retroactivo</small></span>
          <ChevronRight size={18} className="flecha" />
        </button>
        <button type="button" className="mr-it" onClick={() => onIr('rciva')}>
          <span className="ic"><Percent size={19} /></span>
          <span className="tx"><b>Mi RC-IVA</b><small>{subRc}</small></span>
          {(pide || rc.est === 'rechazado') && <span className="mr-punto" title="Le piden algo" />}
          <ChevronRight size={18} className="flecha" />
        </button>
        <button type="button" className="mr-it" onClick={() => onIr('vacaciones')}>
          <span className="ic"><Palmtree size={19} /></span>
          <span className="tx"><b>Mis vacaciones</b><small>{subVac}</small></span>
          <ChevronRight size={18} className="flecha" />
        </button>
        <button type="button" className="mr-it" onClick={() => onIr('prestamos')}>
          <span className="ic"><HandCoins size={19} /></span>
          <span className="tx"><b>Mis préstamos y anticipos</b><small>{subDeu}</small></span>
          <ChevronRight size={18} className="flecha" />
        </button>
      </div>
    </div>
  )
}

/* ── 3 · Mis boletas: el año en un selector, el sueldo arriba y los pagos del año aparte ───────── */
function MisBoletasCel({ bol, onVolver, onAbrir }) {
  const anios = [...new Set([...bol.items.map(it => it.anio), ...bol.enCorreccion.map(p => p.slice(0, 4))])].sort().reverse()
  const [anio, setAnio] = useState(anios[0] || '')
  const ver = anios.includes(anio) ? anio : anios[0]
  const sueldo = bol.items.filter(it => it.tipo === 'sueldo' && it.anio === ver).sort((a, b) => b.clave.localeCompare(a.clave))
  const corr = bol.enCorreccion.filter(p => p.startsWith(ver || ''))
  const anuales = bol.items.filter(it => it.tipo !== 'sueldo' && it.anio === ver)
  const fila = it => (
    <button key={`${it.tipo}${it.clave}`} type="button" className={`mr-it${it.est.vista ? '' : ' nueva'}`} onClick={() => onAbrir(it)}>
      <span className="tx"><b>{it.titulo}</b><small>{it.tipo === 'sueldo' ? '' : `${it.clase} · `}Publicada el {fechaCortaDia(it.est.publicada)}{it.est.corregida ? ' · corregida' : ''}</small></span>
      <span className="der"><b>Bs {bs(it.liquido)}</b>{!it.est.vista && <span className="mr-chip nueva">Nueva</span>}</span>
    </button>
  )
  return (
    <div className="mr-pad">
      <Volver texto="Mis remuneraciones" onVolver={onVolver} />
      <h1 className="mr-tit">Mis boletas</h1>
      <p className="mr-sub">Sus boletas de pago. Solo usted las ve.</p>
      {!anios.length ? (
        <div className="mr-card mr-vacio" style={{ marginTop: 16 }}><b>Todavía no tiene boletas publicadas</b>La de este mes aparecerá aquí cuando se publique.</div>
      ) : (<>
        <label className="mr-anio">
          <span><small>Año</small><b>{ver}</b></span><ChevronDown size={18} color="#64748b" />
          <select value={ver} onChange={e => setAnio(e.target.value)} aria-label="Año">{anios.map(a => <option key={a} value={a}>{a}</option>)}</select>
        </label>
        {(sueldo.length > 0 || corr.length > 0) && (<>
          <div className="mr-sec">Sueldo</div>
          <div className="mr-lista">
            {corr.map(p => (
              <div key={p} className="mr-it estatico" role="status"><span className="tx"><b>{mesTitulo(p)}</b><small className="mr-corr">La empresa la está corrigiendo. Le avisarán cuando esté lista.</small></span><span className="mr-chip ambar">En corrección</span></div>
            ))}
            {sueldo.map(fila)}
          </div>
        </>)}
        {anuales.length > 0 && (<>
          <div className="mr-sec">Pagos del año</div>
          <div className="mr-lista">{anuales.map(fila)}</div>
        </>)}
        {bol.primera && <p className="mr-pie-lista">Sus boletas desde que entró a la empresa.</p>}
      </>)}
    </div>
  )
}

/* ── 4 · Una boleta: el documento, con compartir y descargar (D2) ──────────────────────────────── */
function BoletaCel({ bol, it, area, onVolver, avisar }) {
  // La boleta puede haber cambiado de estado al abrirla («vista»): se busca de nuevo en la lista.
  const actual = bol.items.find(x => x.tipo === it.tipo && x.clave === it.clave) || it
  const datos = bol.datosDe(actual)
  useEffect(() => { bol.marcar(actual, 'vista') }, [actual.tipo, actual.clave]) // eslint-disable-line react-hooks/exhaustive-deps
  const descargar = () => { imprimirBoletas([datos], bol.cfg, { titulo: bol.tituloPdf(actual), aprobada: bol.aprobadaDe(actual) }); bol.marcar(actual, 'descargada') }
  /* COMPARTIR (D2): en la app real abre el menú del teléfono con el PDF de la boleta, para mandarla
     por WhatsApp o correo a un banco o a un trámite. El prototipo corre en una computadora y no
     tiene ese menú: lo dice y deja el PDF a mano. */
  const compartir = () => avisar('En el celular se elige WhatsApp, correo u otra app para mandar el PDF.')
  return (
    <div className="mr-visor">
      <div className="mr-vbar">
        <button type="button" className="mr-bt" onClick={onVolver} aria-label="Volver"><ChevronLeft size={18} /></button>
        <div className="t"><b>{actual.titulo}</b><small>Boleta de pago · {actual.clase.toLowerCase()}</small></div>
        <button type="button" className="mr-bt" onClick={compartir} aria-label="Compartir" title="Compartir"><Share size={17} /></button>
        <button type="button" className="mr-bt" onClick={descargar} aria-label="Descargar PDF" title="Descargar PDF"><Download size={17} /></button>
      </div>
      {datos && <div className="mr-hoja"><BoletaDoc datos={datos} cfg={bol.cfg} modo="movil" aprobada={bol.aprobadaDe(actual)} /></div>}
      {actual.est.vista && <p className="mr-vista"><Check size={15} />{area.suj} ve que la abrió el {fechaCortaDia(actual.est.vista)}.</p>}
      <div className="mr-fijo"><button type="button" className="mr-btn p" onClick={descargar}><Download size={18} />Descargar PDF</button></div>
    </div>
  )
}

/* ── 6 · Mi RC-IVA: lo que tiene que hacer arriba, en una tarjeta ─────────────────────────────── */
function MiRcIvaCel({ rc, onVolver, onSubir }) {
  const { per, reg, est, pedido, limite, alicuota, historia, saldo, mia, area } = rc
  const mes = mesTxt(per).split(' ')[0]
  const sin = mia?.rc ? simularRc(mia.rc, 0) : null
  const paga = !!sin && sin.impuestoNeto > 0
  const falta = sin?.rcIva || 0
  const cubre = sin?.utilizado || 0
  const aprox = mia?.rc?.sinUfv ? '≈ ' : ''
  const quedan = diasHasta(limite)
  const conRc = historia.filter(x => x.r.rc)
  const subir = est === 'rechazado' ? 'Subir de nuevo' : 'Subir Formulario 110'

  let arriba
  if (est === 'sin' || est === 'rechazado') {
    arriba = paga && falta > 0 ? (
      <div className="mr-tarea">
        {pedido && <div className="tope"><span><Megaphone size={15} color="#d97706" />{area.suj} le pide</span>{quedan >= 0 && quedan <= 7 && <b>{quedan === 0 ? 'Vence hoy' : quedan === 1 ? 'Falta 1 día' : `Faltan ${quedan} días`}</b>}</div>}
        <div className="cuerpo">
          <h4>Formulario 110 de {mes}</h4>
          <p className="hasta">{quedan < 0 ? `Venció el ${fechaCortaDia(limite)}.` : `Entréguelo hasta el ${diaDe(limite)} ${fechaCortaDia(limite)}.`}</p>
          <div className="mr-compara">
            <div><span>Sin facturas paga<small>estimado, con su sueldo de hoy</small></span><b>{aprox}Bs {bs(falta)}</b></div>
            {cubre > 0 && <div><span>Su saldo a favor ya cubre<small>actualizado con la UFV</small></span><b>{aprox}Bs {bs(cubre)}</b></div>}
            <div className="bien"><span>Con unos Bs {num0(Math.ceil(enFacturas(falta, alicuota)))} en facturas paga</span><b>Bs 0</b></div>
          </div>
          <div style={{ marginTop: 13 }}><button type="button" className="mr-btn v" onClick={onSubir}><Plus size={18} />{subir}</button></div>
          <p className="mr-papel">Si no usa la app, entréguelo {area.a}.</p>
        </div>
      </div>
    ) : (
      <div className="mr-calma">
        <div className="ic"><Check size={22} strokeWidth={2.6} /></div>
        {paga ? (<><h4>Su saldo cubre todo</h4><p>Este mes no se le retiene nada. Si igual sube facturas, suman a su saldo.</p></>)
          : (<><h4>Con su sueldo no paga RC-IVA</h4><p>No necesita juntar facturas ni entregar el Formulario 110.</p></>)}
        <button type="button" className="mr-enlace" onClick={onSubir}>Subir un formulario igual</button>
      </div>
    )
  } else {
    // Ya lo envió: dónde está y qué falta (Refero: Coinbase).
    const verif = est === 'verificado' || est === 'aplicado'
    const conForm = mia?.rc ? simularRc(mia.rc, reg.casilla693) : null
    arriba = (
      <div className="mr-card mr-f110">
        <div className="cab"><b>Formulario 110 de {mes}</b><span className={`mr-chip ${verif ? 'verde' : 'ambar'}`}>{ESTADOS_F110[est].t}</span></div>
        <p className="monto">Casilla 693: <b>Bs {bs(reg.casilla693)}</b></p>
        <div className="mr-pasos">
          <div className="mr-pa ok"><span className="c"><Check size={14} strokeWidth={3} /></span><div><b>{reg.cargo === 'trabajador' ? 'Usted lo envió' : `Lo cargó ${area.por}`}</b><small>{fechaHoraCorta(reg.cuando)}</small></div></div>
          <div className={`mr-pa ${verif ? 'ok' : 'va'}`}><span className="c">{verif ? <Check size={14} strokeWidth={3} /> : 2}</span><div><b>{verif ? `Lo verificó ${reg.verificado?.por?.split(' ')[0] || area.suj}` : `${area.suj} lo revisa`}</b><small>{verif ? 'El monto coincide con el formulario' : 'Compara el monto con la foto'}</small></div></div>
          <div className={`mr-pa ${est === 'aplicado' ? 'ok' : 'falta'}`}><span className="c">{est === 'aplicado' ? <Check size={14} strokeWidth={3} /> : 3}</span><div><b>{est === 'aplicado' ? 'Ya está en su planilla' : `Entra en su planilla de ${mes}`}</b>
            {conForm && <small>{conForm.rcIva > 0 ? `Se le retendrían ${aprox}Bs ${bs(conForm.rcIva)}` : 'No pagaría RC-IVA este mes'}{conForm.siguiente > 0 ? ` y le quedan ${aprox}Bs ${bs(conForm.siguiente)} a favor` : ''}</small>}</div></div>
        </div>
        {est === 'porVerificar' && <button type="button" className="mr-enlace" onClick={onSubir}>Cambiar el formulario</button>}
      </div>
    )
  }

  return (
    <div className="mr-pad">
      <Volver texto="Mis remuneraciones" onVolver={onVolver} />
      <h1 className="mr-tit">Mi RC-IVA</h1>
      <p className="mr-sub">El impuesto que se descuenta de su sueldo. Solo usted lo ve.</p>
      {est === 'rechazado' && <div className="mr-rechazo"><AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} /><span>{area.suj} no aceptó el formulario que envió (Bs {bs(reg.casilla693)}): «{String(reg.rechazado?.motivo || '').replace(/[.\s]+$/, '')}». Súbalo de nuevo.</span></div>}
      {arriba}
      {saldo > 0 && (
        <div className="mr-card mr-saldo"><div><small>Saldo a favor</small><b>Bs {bs(saldo)}</b><div className="para">Se usa en su planilla de {mes}, actualizado con la UFV</div></div></div>
      )}
      {conRc.length > 0 && (<>
        <div className="mr-sec">Mes a mes</div>
        <div className="mr-lista">
          {conRc.map(({ per: p, r }) => (
            <div key={p} className="mr-it estatico">
              <span className="tx"><b>{mesTitulo(p)}</b><small>{r.rc.f110 ? `Formulario por Bs ${bs(r.rc.f110)}` : 'Sin formulario'}{r.rc.siguiente > 0 ? ` · le quedan Bs ${bs(r.rc.siguiente)} para ${mesTxt(mesSiguiente(p)).split(' ')[0]}` : ''}</small></span>
              <span className="der"><b>Bs {bs(r.rcIva || 0)}</b><small>{r.rcIva > 0 ? 'se le retuvo' : 'no pagó'}</small></span>
            </div>
          ))}
        </div>
      </>)}
    </div>
  )
}

/* ── 7 y 8 · El Formulario 110: dos datos, y la hoja para elegir cómo subir la foto ──────────── */
function FormularioCel({ rc, capa, onVolver, onEnviado }) {
  const { per, reg, est, alicuota, impuestoNeto, cfg, area, enviar } = rc
  const [valor, setValor] = useState(est === 'porVerificar' && reg ? String(reg.casilla693).replace('.', ',') : '')
  const [respaldo, setRespaldo] = useState(est === 'porVerificar' ? reg?.respaldo || null : null)
  const [revisado, setRevisado] = useState(false)
  const [hoja, setHoja] = useState(false)
  const n = numeroBo(valor)
  // Un cero de más deja un saldo a favor falso por meses: si es mucho, pide marcar que se revisó.
  const raro = n > 0 && n > Math.max(3 * impuestoNeto, 2000)
  const obligatorio = cfg.respaldo === 'obligatorio'
  const falta = !(n > 0) || (obligatorio && !respaldo) || (raro && !revisado)
  const elegir = async e => { const f = e.target.files?.[0]; e.target.value = ''; setHoja(false); if (f) setRespaldo(await leerFormulario(f)) }
  const esImagen = respaldo?.url && (respaldo.tipo || '').startsWith('image/')

  return (
    <div className="mr-pad">
      <Volver texto="Mi RC-IVA" onVolver={onVolver} />
      <h1 className="mr-tit">Formulario 110 de {mesTxt(per).split(' ')[0]}</h1>
      <p className="mr-sub">Dos datos y listo.</p>

      <label className="mr-et" htmlFor="mr-casilla">Casilla 693 <small>· el crédito de sus facturas</small></label>
      <div className="mr-inp"><span>Bs</span><input id="mr-casilla" inputMode="decimal" placeholder="0,00" value={valor} onChange={e => { setValor(e.target.value); setRevisado(false) }} /></div>
      <p className="mr-ayuda-c">{n > 0 ? `Equivale a Bs ${bs(enFacturas(n, alicuota))} en facturas.` : 'Está en su Formulario 110 (Impuestos Nacionales › Mis Facturas).'}</p>
      {raro && (
        <label className="mr-revisar">
          <input type="checkbox" checked={revisado} onChange={e => setRevisado(e.target.checked)} />
          <span>Es mucho más que su RC-IVA del mes (Bs {bs(impuestoNeto)}). <b>Revisé el monto: es Bs {bs(n)}.</b></span>
        </label>
      )}

      <span className="mr-et">Foto o PDF del formulario <small>· {obligatorio ? 'obligatorio' : 'opcional'}</small></span>
      {respaldo ? (
        <div className="mr-adj">
          <span className="mini" style={esImagen ? { backgroundImage: `url(${respaldo.url})` } : undefined}>{!esImagen && <FileText size={22} />}</span>
          <span className="tx"><b>{respaldo.nombre}</b><small><Check size={14} />Lista para enviar</small></span>
          <button type="button" className="quitar" onClick={() => setRespaldo(null)}>Quitar</button>
        </div>
      ) : (
        <button type="button" className="mr-agregar" onClick={() => setHoja(true)}><Plus size={18} />Agregar foto o PDF</button>
      )}
      {obligatorio && n > 0 && !respaldo && <span className="mr-error">Falta la foto o el PDF de su formulario.</span>}

      <p className="mr-ayuda"><Clock size={16} style={{ flexShrink: 0, marginTop: 1 }} /><span>{area.suj} lo revisa antes de usarlo en su planilla. Hasta entonces lo puede cambiar.</span></p>
      <div className="mr-fijo"><button type="button" className="mr-btn p" disabled={falta} onClick={() => { enviar(n, respaldo); onEnviado() }}>Enviar formulario</button></div>

      {/* La hoja que sube desde abajo (Refero: REKKI): las tres formas de subirla. */}
      {hoja && capa(<>
        <div className="mr-velo" onClick={() => setHoja(false)} aria-hidden="true" />
        <div className="mr-hojaop" role="dialog" aria-label="Subir el formulario">
          <div className="asa" />
          <h4>Subir el formulario</h4>
          <p>Que se vean la casilla 693 y su firma.</p>
          <label className="mr-op"><span className="ic"><Camera size={19} /></span><span><b>Tomar foto</b><small>Con la cámara, ahora</small></span><input type="file" accept="image/*" capture="environment" onChange={elegir} /></label>
          <label className="mr-op"><span className="ic"><ImagenIcono size={19} /></span><span><b>Elegir de la galería</b><small>Una foto que ya sacó</small></span><input type="file" accept="image/*" onChange={elegir} /></label>
          <label className="mr-op"><span className="ic"><FileText size={19} /></span><span><b>Subir un PDF</b><small>Si lo tiene en archivo</small></span><input type="file" accept="application/pdf,.pdf" onChange={elegir} /></label>
          <button type="button" className="mr-cancelar" onClick={() => setHoja(false)}>Cancelar</button>
        </div>
      </>)}
    </div>
  )
}

/* ── Mis vacaciones: cuántos días le quedan, por gestión, y lo registrado ─────────────────────── */
const fechaLarga = iso => (iso ? iso.split('-').reverse().join('/') : '')
function VacacionesCel({ vac, onVolver }) {
  const { k, hoy, desdeCuando, antesDelAnio } = vac
  const puede = k && (k.cumplioAnio || antesDelAnio)
  const gestiones = (k?.gestiones || []).filter(g => !g.antes).slice().reverse()
  return (
    <div className="mr-pad">
      <Volver texto="Mis remuneraciones" onVolver={onVolver} />
      <h1 className="mr-tit">Mis vacaciones</h1>
      <p className="mr-sub">Los días hábiles de vacación que le quedan, según lo registrado por el área.</p>
      {!k?.ingreso ? (
        <div className="mr-card mr-vacio" style={{ marginTop: 16 }}><b>Falta su fecha de ingreso</b>Sin ella no se pueden contar sus vacaciones. Consúltelo con el área de planillas.</div>
      ) : (<>
        <div className={`mr-grande${puede ? '' : ' espera'}`}>
          <small>{puede ? 'Le quedan' : 'Va ganando'}</small>
          <div className="monto">{dec(puede ? k.disponible : k.saldo)}<em> días</em></div>
          <small>{puede ? 'días hábiles para usar' : `Podrá usarlos desde el ${fechaLarga(desdeCuando)}, cuando cumpla un año.`}</small>
        </div>
        {k.avisos.filter(a => !/fecha de ingreso/.test(a)).map(a => <div key={a} className="mr-rechazo"><AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} /><span>{a}.</span></div>)}
        {k.enCurso && (
          <p className="mr-nota">En esta gestión le corresponden <b>{k.enCurso.escala} días</b>; lleva ganados {dec(k.enCurso.ganados)}. Se cuentan día a día hasta el {fechaLarga(k.enCurso.hasta)}.</p>
        )}
        {gestiones.length > 0 && (<>
          <div className="mr-sec">Por gestión</div>
          <div className="mr-lista">
            {gestiones.map(g => (
              <div key={g.n} className="mr-it estatico">
                <span className="tx"><b>{g.n}.ª gestión{!g.cumplida && <span className="mr-chip ambar" style={{ margin: '0 0 0 8px' }}>en curso</span>}</b><small>{fechaLarga(g.desde)} al {fechaLarga(g.hasta)} · ganó {dec(g.desdeIni ?? g.ganados)}, usó {dec(g.usados)}</small></span>
                <span className="der"><b>{dec(g.saldo)}</b><small>le quedan</small></span>
              </div>
            ))}
          </div>
        </>)}
        <div className="mr-sec">Lo registrado</div>
        {k.movimientos.length ? (
          <div className="mr-lista">
            {k.movimientos.slice().reverse().map(m => (
              <div key={m.id} className="mr-it estatico">
                <span className="tx"><b>{TIPOS_MOV[m.tipo]?.t}{m.tipo === 'tomada' && (m.desde || '') > hoy && <span className="mr-chip gris" style={{ margin: '0 0 0 8px' }}>programada</span>}</b>
                  <small>{m.desde ? `${fechaLarga(m.desde)}${m.hasta ? ` al ${fechaLarga(m.hasta)}` : ''}` : ''}{m.nota ? ` · ${m.nota}` : ''}</small></span>
                <span className="der"><b>{m.tipo === 'tomada' ? '−' : m.dias >= 0 ? '+' : ''}{dec(Math.abs(m.tipo === 'tomada' ? m.dias : m.dias))}</b><small>días</small></span>
              </div>
            ))}
          </div>
        ) : <div className="mr-card mr-vacio">Todavía no tiene vacaciones registradas.</div>}
        <p className="mr-pie-lista">15 días por año hasta la 4.ª gestión, 20 desde la 5.ª y 30 desde la 10.ª. Para pedir una vacación, hable con su jefe o con el área de planillas.</p>
      </>)}
    </div>
  )
}

/* ── Mis préstamos y anticipos: lo que debe a la empresa y cómo se descuenta ─────────────────── */
function PrestamosCel({ deu, onVolver }) {
  const { ref, prestamos, enCuotas, porRecuperar, anticipos, quincena, ultimaQuincena } = deu
  const vivos = prestamos.filter(x => !['cancelado', 'rechazado'].includes(x.estado.k))
  const pagados = prestamos.filter(x => x.estado.k === 'cancelado')
  const nada = !vivos.length && !enCuotas.length && !porRecuperar.length && !anticipos.length && !(quincena.monto > 0) && !pagados.length
  const mesRef = mesTxt(ref)
  const chipDe = k => (k === 'incompleta' || k === 'porAprobar' ? 'ambar' : k === 'termina' ? 'gris' : 'verde')
  return (
    <div className="mr-pad">
      <Volver texto="Mis remuneraciones" onVolver={onVolver} />
      <h1 className="mr-tit">Mis préstamos y anticipos</h1>
      <p className="mr-sub">Lo que le prestó o adelantó la empresa y cómo se descuenta de su sueldo.</p>
      {nada && (
        <div className="mr-calma"><div className="ic"><Check size={22} strokeWidth={2.6} /></div><h4>No debe nada a la empresa</h4><p>Si le dan un préstamo o un anticipo, aquí verá cuánto debe y la cuota de cada mes.</p></div>
      )}
      {deu.debe > 0 && (
        <div className="mr-grande"><small>Debe en total</small><div className="monto"><em>Bs </em>{bs(deu.debe)}</div><small>Se descuenta en cuotas de su sueldo</small></div>
      )}
      {vivos.length > 0 && <div className="mr-sec">Préstamos</div>}
      {vivos.map(x => (
        <div key={x.pr.id} className="mr-card mr-deuda">
          <div className="cab"><b>{x.pr.motivo || 'Préstamo de la empresa'}</b><span className={`mr-chip ${chipDe(x.estado.k)}`}>{x.estado.t}</span></div>
          <p className="det">Bs {bs(x.total)} en {x.plan.length} {x.plan.length === 1 ? 'cuota' : 'cuotas'}{x.pr.otorgado ? ` · desde el ${fechaLarga(x.pr.otorgado)}` : ''}</p>
          {x.estado.k === 'porAprobar' ? <p className="det">Todavía no se descuenta: espera la aprobación.</p> : (<>
            <div className="mr-barra" role="img" aria-label={`Pagó Bs ${bs(x.pagado)} de Bs ${bs(x.total)}`}><span style={{ width: `${x.total ? Math.min(100, (x.pagado / x.total) * 100) : 0}%` }} /></div>
            <div className="fila"><span>Pagó <b>Bs {bs(x.pagado)}</b></span><span>Le falta <b>Bs {bs(x.saldo)}</b></span></div>
            {x.cuota && <div className="fila cuota"><span>Cuota de {mesRef}{x.cuota.atrasada ? ' (con lo que faltó del mes anterior)' : ''}</span><b>Bs {bs(x.cuota.monto)} · {x.cuota.nro} de {x.cuota.de}</b></div>}
            {x.termina && <p className="det">La última cuota es la de {mesTxt(x.termina)}.</p>}
          </>)}
        </div>
      ))}
      {enCuotas.length > 0 && <div className="mr-sec">Descuentos en cuotas</div>}
      {enCuotas.map(x => (
        <div key={x.d.id} className="mr-card mr-deuda">
          <div className="cab"><b>{x.d.motivo}</b></div>
          <div className="fila"><span>Le falta <b>Bs {bs(x.saldo)}</b> de Bs {bs(x.total)}</span></div>
          {x.cuota && <div className="fila cuota"><span>Cuota de {mesRef}</span><b>Bs {bs(x.cuota.monto)} · {x.cuota.nro} de {x.cuota.de}</b></div>}
        </div>
      ))}
      {porRecuperar.length > 0 && <div className="mr-sec">Anticipos por devolver</div>}
      {porRecuperar.map(x => (
        <div key={x.d.id} className="mr-card mr-deuda">
          <div className="cab"><b>Lo adelantado de más en {mesTxt(x.d.de)}</b></div>
          <p className="det">En ese mes le adelantaron más de lo que cobró. Se devuelve en {x.d.cuotas} {x.d.cuotas === 1 ? 'cuota' : 'cuotas'}.</p>
          <div className="fila"><span>Le falta <b>Bs {bs(x.saldo)}</b></span>{x.cuota && <b>Bs {bs(x.cuota.monto)} en {mesRef.split(' ')[0]}</b>}</div>
        </div>
      ))}
      {(quincena.monto > 0 || anticipos.length > 0) && <div className="mr-sec">Anticipos</div>}
      {(quincena.monto > 0 || anticipos.length > 0) && (
        <div className="mr-lista">
          {quincena.monto > 0 && (
            <div className="mr-it estatico"><span className="tx"><b>Quincena</b><small>Se paga a mitad de mes y se descuenta en la planilla{ultimaQuincena ? ` · la última, el ${fechaLarga(ultimaQuincena.fecha)}` : ''}</small></span><span className="der"><b>Bs {bs(quincena.monto)}</b><small>cada mes</small></span></div>
          )}
          {anticipos.map(a => (
            <div key={a.id} className="mr-it estatico">
              <span className="tx"><b>Anticipo de {mesTxt(a.per)}</b><small>{{ pendiente: `Pidió Bs ${bs(a.pedido)} el ${fechaLarga(a.fecha)}: espera la aprobación`, aprobado: `Se descuenta en la planilla de ${mesTxt(a.per)}`, rechazado: 'No se aprobó', prestamo: 'Se pasó a un préstamo en cuotas' }[a.estado] || ''}</small></span>
              <span className="der"><b>Bs {bs(a.estado === 'aprobado' ? a.aprobado : a.pedido)}</b><span className={`mr-chip ${a.estado === 'aprobado' ? 'verde' : a.estado === 'rechazado' ? 'rojo' : a.estado === 'pendiente' ? 'ambar' : 'gris'}`}>{{ pendiente: 'Pedido', aprobado: 'Aprobado', rechazado: 'Rechazado', prestamo: 'En cuotas' }[a.estado] || a.estado}</span></span>
            </div>
          ))}
        </div>
      )}
      {pagados.length > 0 && (<>
        <div className="mr-sec">Préstamos pagados</div>
        <div className="mr-lista">{pagados.map(x => <div key={x.pr.id} className="mr-it estatico"><span className="tx"><b>{x.pr.motivo || 'Préstamo de la empresa'}</b><small>{x.pr.estado === 'cancelado' ? 'Cancelado' : 'Pagado'}</small></span><span className="der"><b>Bs {bs(x.total)}</b></span></div>)}</div>
      </>)}
      {!nada && <p className="mr-pie-lista">Cada cuota también aparece en su boleta de ese mes.</p>}
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Check, FileText, ImageOff, Info, Paperclip, X } from 'lucide-react'
import { mesAnterior, ordenados } from '../../data/remuneracion/periodos'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { finDePeriodo } from '../../data/remuneracion/planilla'
import { ESTADOS_F110, enFacturas, rcIvaDelMes } from '../../data/remuneracion/formulario110'
import { usePeriodos } from './useRemuneracion'
import { Persona, bs } from './bonosComunes'
import { ACEPTA_RESPALDO, leerAdjunto } from './descuentosComunes'
import { fechaHoraCorta } from './boletasComunes'

/* LAS PIEZAS QUE COMPARTEN LAS PANTALLAS DEL RC-IVA (22/10/2026): Registro del Formulario 110,
   Saldos a favor, Configuración y Mi RC-IVA. Salen del HTML «RC-IVA y Formulario 110 · Análisis y
   propuesta», v1 a v4. */

/* Los meses que se pueden mirar: los que tienen planilla y el que se está por trabajar (el abierto,
   o el siguiente a generar), del más reciente al más viejo. El formulario se registra antes de
   generar la planilla: por eso entra también el que todavía no existe. */
export function useMesesRcIva() {
  const [periodos] = usePeriodos()
  return useMemo(() => [...new Set([mesDeReferencia(periodos), ...ordenados(periodos)])].sort().reverse(), [periodos])
}

export const ChipF110 = ({ estado }) => <span className={`rm-chip ${ESTADOS_F110[estado].chip}`}>{ESTADOS_F110[estado].t}</span>

/* Un monto escrito a mano o pegado de Excel: «1.234,56», «1234.56», «650». */
export function numeroBo(txt) {
  const s = String(txt ?? '').trim().replace(/\s|Bs\.?/gi, '')
  if (!s) return NaN
  const limpio = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s
  return Number(limpio)
}

/* El impuesto neto de una fila: lo que pagaría sin formulario. Una planilla aprobada antes del
   22/10 no lo guardó: se rehace. */
export const impuestoNetoDe = r => r?.rc?.impuestoNeto ?? Math.max(0, (r?.rc?.impuesto || 0) - (r?.rc?.credito || 0))

/* EL RESULTADO DE UNA PERSONA (punto 1 de la revisión de UX del 28/10/2026, aprobado el 29/10).
   Las pantallas mostraban lo que entra —el impuesto, la casilla 693— y la resta quedaba de cabeza.
   `simularRc` rehace la cascada del mes con otra casilla 693, con el mismo saldo que trae y las
   mismas UFV: sirve para «sin formulario» (casilla 0) y para un formulario por verificar. */
export const simularRc = (rc, casilla693 = 0) => rcIvaDelMes(
  { ...rc, impuesto: rc?.impuesto ?? impuestoNetoDe({ rc }), credito: rc?.impuesto != null ? rc.credito || 0 : 0 },
  { casilla693, anterior: rc?.anterior || 0, ufvInicial: rc?.ufvInicial, ufvFinal: rc?.ufvFinal })

/* Lo que se le retendría a una persona SIN formulario, contando el saldo que trae. Es lo que decide
   si «paga RC-IVA» en el Registro: a quien su saldo le cubre todo no hay formulario que pedirle. */
export const sinFormularioDe = r => (r?.rc ? simularRc(r.rc, 0).rcIva : 0)

/* La UFV que falta para actualizar el saldo, como fecha: la inicial o la final del mes. */
const ufvQueFalta = (rc, per) => (!(rc?.ufvInicial > 0) ? finDePeriodo(mesAnterior(per)) : finDePeriodo(per))
const diaMes = f => f.split('-').reverse().slice(0, 2).join('/')

/* LA CELDA «RESULTADO» DEL REGISTRO. Con la planilla aprobada, lo que pasó; abierta, lo que pasaría
   (con el formulario por verificar, si lo hay, para que se vea qué cambia al verificarlo). */
export function ResultadoRc({ r, reg, est, per, aprobada }) {
  const rc = r.rc
  if (!rc) return <span className="bc-tenue">—</span>
  if (aprobada) {
    const ret = r.rcIva ?? rc.rcIva ?? 0
    if (ret > 0) return <span className="rc-res"><span>Se retuvo <b>{bs(ret)}</b></span>{rc.siguiente > 0 && <small>Le quedan Bs {bs(rc.siguiente)} a favor.</small>}</span>
    return rc.siguiente > 0 ? <span className="rc-res verde"><span>No pagó · <b>Bs {bs(rc.siguiente)} a favor</b></span></span> : <span className="rc-res bc-tenue"><span>No pagó</span></span>
  }
  const sim = est === 'porVerificar' ? simularRc(rc, reg.casilla693) : rc
  const aprox = rc.sinUfv ? '≈ ' : ''
  const notas = [
    est === 'porVerificar' ? 'Si se verifica.' : est === 'sin' || est === 'rechazado' ? 'Sin formulario.' : null,
    rc.sinUfv ? `Falta la UFV del ${diaMes(ufvQueFalta(rc, per))} para actualizar el saldo.` : null,
  ].filter(Boolean).join(' ')
  return sim.rcIva > 0
    ? <span className="rc-res"><span>Se retendría <b>{aprox}{bs(sim.rcIva)}</b></span>{notas && <small>{notas}</small>}</span>
    : <span className={`rc-res${sim.siguiente > 0 ? ' verde' : ''}`}><span>No paga{sim.siguiente > 0 && <> · <b>le quedan {aprox}Bs {bs(sim.siguiente)}</b></>}</span>{notas && <small>{notas}</small>}</span>
}

/* EL EFECTO EN VIVO (punto 5 de la revisión de UX del 28/10, aprobado el 29/10): mientras se
   escribe la casilla 693, lo que pasaría sin formulario y lo que pasa con el monto escrito. Lo usan
   la ventana del Registro y el formulario de Mi RC-IVA. */
export function EfectoRc({ rc, casilla, persona = 'tercera' }) {
  if (!rc || !(casilla > 0)) return null
  const sin = simularRc(rc, 0)
  const con = simularRc(rc, casilla)
  const a = rc.sinUfv ? '≈ ' : ''
  // A la persona se le habla en condicional: todavía no se verificó nada.
  const yo = persona === 'usted'
  const texto = x => (x.rcIva > 0 ? `${yo ? 'Se le retendrían' : 'Se retiene'} ${a}Bs ${bs(x.rcIva)}`
    : `${yo ? 'No pagaría' : 'No paga'}${x.siguiente > 0 ? ` · ${yo ? 'le quedarían' : 'le quedan'} ${a}Bs ${bs(x.siguiente)}` : ''}`)
  return (
    <div className="rc-efecto">
      <div><span>Sin formulario</span><b>{texto(sin)}</b></div>
      <span className="rc-efecto-flecha" aria-hidden="true">→</span>
      <div><span>Con Bs {bs(casilla)}</span><b className={con.rcIva > 0 ? '' : 'verde'}>{texto(con)}</b></div>
    </div>
  )
}

/* LA CUENTA DE UN MES, ESCRITA (punto 4): «700,00 del formulario − 356,17 de impuesto = 343,83 para
   diciembre». La usan el detalle de Saldos a favor y el «Mes a mes» de Mi RC-IVA. */
export function cuentaRc(rc, retenido, mesSig) {
  const imp = rc.impuestoNeto ?? impuestoNetoDe({ rc })
  const f = rc.f110 || 0
  const act = rc.actualizado ?? rc.anterior ?? 0
  const uso = rc.utilizado || 0
  const sig = rc.siguiente || 0
  if (!(imp > 0)) return `Sin impuesto este mes${act > 0 ? `: el saldo pasa entero, ${bs(sig)} para ${mesSig}` : ''}.`
  if (f >= imp) return `${bs(f)} del formulario − ${bs(imp)} de impuesto${act > 0 ? ` + ${bs(act)} de saldo que traía` : ''} = ${bs(sig)} para ${mesSig}.`
  const partes = [`${bs(imp)} de impuesto`, f > 0 && `${bs(f)} del formulario`, uso > 0 && `${bs(uso)} del saldo`].filter(Boolean)
  const t = partes.length > 1 ? `${partes.join(' − ')} = ${bs(retenido)} retenido` : `${bs(imp)} de impuesto, sin formulario ni saldo: se retuvo entero`
  return `${t}${sig > 0 ? `. Quedan ${bs(sig)} para ${mesSig}` : ''}.`
}

/* Una lista en castellano: «15/12, 17/12 y 19/12». */
export const enLista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)

/* LA AYUDA DE UNA COLUMNA (29/10/2026, punto 9 de la revisión de UX): un ⓘ en el encabezado que
   explica la columna al pasar el mouse, o al tocarlo en el celular. Reemplaza la nota larga al pie,
   que quedaba lejos de lo que explicaba. El globo va «fijo» en la pantalla y no dentro de la tabla:
   la tabla se desplaza de costado y lo recortaría. */
export function AyudaColumna({ titulo, children }) {
  const [pos, setPos] = useState(null)
  const ref = useRef(null)
  const abrir = () => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const ancho = 280
    setPos({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left + r.width / 2 - ancho / 2, window.innerWidth - ancho - 12)), ancho })
  }
  useEffect(() => {
    if (!pos) return
    const cerrar = e => { if (!ref.current?.contains(e.target)) setPos(null) }
    const esc = e => e.key === 'Escape' && setPos(null)
    const mover = () => setPos(null)
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', esc)
    window.addEventListener('scroll', mover, true)
    return () => { document.removeEventListener('mousedown', cerrar); document.removeEventListener('keydown', esc); window.removeEventListener('scroll', mover, true) }
  }, [pos])
  return (
    <span className="rc-ayuda" ref={ref} onMouseEnter={abrir} onMouseLeave={() => setPos(null)} onClick={e => e.stopPropagation()}>
      <button type="button" className="rc-ayuda-btn" aria-label={`Qué es «${titulo}»`} aria-expanded={!!pos} onClick={() => (pos ? setPos(null) : abrir())}><Info size={12} /></button>
      {pos && <span className="rc-ayuda-globo" role="tooltip" style={{ top: pos.top, left: pos.left, width: pos.ancho }}>{children}</span>}
    </span>
  )
}

/* El adjunto, corto, para la tabla del Registro (punto 10): «foto» o «PDF» con el clip, en vez del
   nombre del archivo, que ocupaba toda la columna. La foto se ve al abrir la fila. */
export function AdjuntoCorto({ respaldo }) {
  if (!respaldo) return null
  const t = (respaldo.tipo || '').startsWith('image/') || respaldo.url?.startsWith('data:image/') ? 'foto'
    : respaldo.tipo === 'application/pdf' || /\.pdf$/i.test(respaldo.nombre || '') ? 'PDF' : 'archivo'
  return <span className="rc-adj-corto" title={respaldo.nombre}><Paperclip size={12} /> {t}</span>
}

/* EL ADJUNTO DEL FORMULARIO: la foto o el PDF. Los chicos se guardan enteros para poder abrirlos. */
export function Respaldo({ respaldo }) {
  if (!respaldo) return null
  return respaldo.url
    ? <a className="bc-link rc-adj" href={respaldo.url} target="_blank" rel="noreferrer"><FileText size={13} /> {respaldo.nombre}</a>
    : <span className="rc-adj"><FileText size={13} /> {respaldo.nombre}</span>
}

/* La foto del formulario se achica antes de guardarla (29/10/2026): una foto de celular pesa 2 a 4 MB
   y el prototipo guarda entero solo lo de hasta 400 KB, así que no se podía ver para verificar. A
   1.600 px de ancho la casilla 693 se sigue leyendo. Lo que no es foto va como cualquier adjunto. */
export async function leerFormulario(f) {
  if (!f.type.startsWith('image/') || f.size <= 400 * 1024) return leerAdjunto(f)
  try {
    const img = await createImageBitmap(f)
    const escala = Math.min(1, 1600 / img.width)
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.round(img.width * escala)
    lienzo.height = Math.round(img.height * escala)
    lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height)
    const url = lienzo.toDataURL('image/jpeg', 0.72)
    return { nombre: f.name, tamano: f.size, tipo: 'image/jpeg', url: url.length <= 1100 * 1024 ? url : null }
  } catch {
    return leerAdjunto(f)
  }
}

export function ElegirRespaldo({ respaldo, onCambio, obligatorio, error }) {
  return (
    <div className="bc-campo">
      <span>Foto o PDF del formulario {obligatorio ? <em>obligatorio</em> : <em>opcional</em>}</span>
      {respaldo ? (
        <div className="rc-adj-sel"><Respaldo respaldo={respaldo} /><button type="button" className="bc-link" onClick={() => onCambio(null)}>Quitar</button></div>
      ) : (
        <label className="rc-subir"><Paperclip size={14} /> Elegir archivo
          <input type="file" accept={ACEPTA_RESPALDO} onChange={async e => { const f = e.target.files?.[0]; if (f) onCambio(await leerFormulario(f)) }} />
        </label>
      )}
      {error && !respaldo && <small className="rc-error">{error}</small>}
    </div>
  )
}

/* EL CAMPO DE LA CASILLA 693, con lo que equivale en facturas al lado (solo para controlar). Si el
   monto es muy grande para lo que paga la persona, pide marcar que se revisó: un cero de más deja
   un saldo a favor falso por meses (proteger del error de dedo). */
export function CampoCasilla({ valor, onCambio, alicuota, impuestoNeto, revisado, onRevisado, autoFocus }) {
  const n = numeroBo(valor)
  const raro = n > 0 && n > Math.max(3 * impuestoNeto, 2000)
  return (
    <>
      <label className="bc-campo">
        <span>Casilla 693 del Formulario 110 (Bs)</span>
        <input inputMode="decimal" value={valor} placeholder="0,00" autoFocus={autoFocus} onChange={e => onCambio(e.target.value)} />
        {n > 0 && <small className="bc-tenue">Equivale a Bs {bs(enFacturas(n, alicuota))} en facturas.</small>}
      </label>
      {raro && (
        <label className="rc-revisar">
          <input type="checkbox" checked={!!revisado} onChange={e => onRevisado(e.target.checked)} />
          <span><AlertTriangle size={13} /> Es mucho más que su RC-IVA del mes (Bs {bs(impuestoNeto)}): lo que sobre queda como saldo a favor para los meses siguientes. <b>Revisé el monto: es Bs {bs(n)}.</b></span>
        </label>
      )}
    </>
  )
}

/* EL DOCUMENTO, GRANDE (punto 3): la foto se ve entera y el PDF dentro de la ventana. El PDF pasa de
   «data:» a un enlace del navegador: algunos no muestran un «data:» dentro de la página. En el
   prototipo los archivos de más de 400 KB no se guardan enteros: de esos queda solo el nombre. */
function useUrlVisible(respaldo) {
  const [url, setUrl] = useState(null)
  const esPdf = !!respaldo?.url && (respaldo.tipo === 'application/pdf' || respaldo.url.startsWith('data:application/pdf'))
  useEffect(() => {
    if (!esPdf) return undefined
    let viva = true
    let hecha = null
    fetch(respaldo.url).then(x => x.blob()).then(b => { if (viva) { hecha = URL.createObjectURL(b); setUrl(hecha) } }).catch(() => {})
    return () => { viva = false; if (hecha) URL.revokeObjectURL(hecha) }
  }, [esPdf, respaldo?.url])
  return { esPdf, url: esPdf ? url : respaldo?.url || null }
}

export function VistaDocumento({ respaldo }) {
  const { esPdf, url } = useUrlVisible(respaldo)
  if (!respaldo) return <div className="rc-doc vacio"><FileText size={28} /><span>Sin foto ni PDF del formulario</span></div>
  if (!respaldo.url) return <div className="rc-doc vacio"><ImageOff size={28} /><span><b>{respaldo.nombre}</b>No se puede mostrar: es un archivo grande, y en el prototipo solo se guarda el nombre.</span></div>
  return (
    <div className="rc-doc">
      {esPdf ? (url ? <object data={url} type="application/pdf" aria-label={respaldo.nombre}><a href={url} target="_blank" rel="noreferrer">Abrir el PDF</a></object> : <span className="bc-tenue">Abriendo el PDF…</span>)
        : (respaldo.tipo || '').startsWith('image/') || url.startsWith('data:image/') ? <a href={url} target="_blank" rel="noreferrer" title="Abrir en otra pestaña"><img src={url} alt={`Formulario 110: ${respaldo.nombre}`} /></a>
          : <div className="vacio"><FileText size={28} /><span><b>{respaldo.nombre}</b>No es una foto ni un PDF: <a className="bc-link" href={url} download={respaldo.nombre}>descargarlo</a>.</span></div>}
    </div>
  )
}

/* ── LA VENTANA DE UN FORMULARIO, PARA EL ÁREA DE PLANILLAS ──────────────────────────────────────

   Desde el 29/10/2026 (punto 3 de la revisión de UX), en dos columnas: a la izquierda el documento,
   grande; a la derecha el número cargado y su efecto en la planilla. Verificar es comparar los dos,
   así que tienen que estar juntos.

   Cuatro casos en la misma ventana:
     · nadie lo cargó: el área lo registra con el papel en la mano y queda verificado;
     · lo subió el trabajador: el área mira la foto, corrige el monto si hace falta y marca «El
       número coincide con la foto»; o lo rechaza con un motivo, que la persona ve en Mi RC-IVA;
     · ya está verificado: se puede corregir o quitar mientras la planilla no esté aprobada;
     · la planilla está aprobada: solo se mira. */
export function VentanaF110({ it, mesTxt, cfg, alicuota, soloVer, onCerrar, onGuardar, onQuitar, onRechazar }) {
  const { r, reg, est } = it
  const delTrabajador = est === 'porVerificar'
  const [valor, setValor] = useState(reg && est !== 'rechazado' ? String(reg.casilla693).replace('.', ',') : '')
  const [respaldo, setRespaldo] = useState(est === 'rechazado' ? null : reg?.respaldo || null)
  const [revisado, setRevisado] = useState(false)
  const [verifique, setVerifique] = useState(false)
  const [rechazo, setRechazo] = useState(null) // el motivo, mientras se escribe
  const n = numeroBo(valor)
  const neto = impuestoNetoDe(r)
  const raro = n > 0 && n > Math.max(3 * neto, 2000)
  /* Cada aviso va en su campo (punto 5): el de la foto, debajo de la foto, apenas hay un monto; el
     del monto raro y el de verificar son sus propias marcas. El botón queda apagado hasta tenerlo todo. */
  const faltaFoto = cfg.respaldo === 'obligatorio' && !respaldo
  const falta = !(n > 0) || faltaFoto || (raro && !revisado) || (delTrabajador && !verifique)
  const titulo = soloVer ? 'Formulario 110' : delTrabajador ? 'Verificar el Formulario 110' : reg && est !== 'rechazado' ? 'Formulario 110' : 'Registrar el Formulario 110'
  const nombre = r.persona.name.split(' ')[0]
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal rc-ventana" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>{titulo} · {r.persona.name} · {mesTxt}</h2>{reg && <ChipF110 estado={est} />}<button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body rc-ventana-cuerpo">
          <div className="rc-ventana-doc">
            <VistaDocumento respaldo={respaldo} />
            {reg && est !== 'rechazado' && <small className="bc-tenue">{reg.cargo === 'trabajador' ? <>Lo subió {nombre} desde Mi RC-IVA el {fechaHoraCorta(reg.cuando)}{reg.antes != null && reg.antes !== reg.casilla693 ? <> (declaró Bs {bs(reg.antes)})</> : null}.</> : <>Lo cargó {reg.por} el {fechaHoraCorta(reg.cuando)}.</>}
              {reg.verificado && <> Verificó {reg.verificado.por} el {fechaHoraCorta(reg.verificado.cuando)}.</>}</small>}
          </div>
          <div className="rc-ventana-datos dc-modal-body">
            <Persona persona={r.persona} sub={`${r.persona.cargo}${r.ub?.nombres?.sucursal ? ` · ${r.ub.nombres.sucursal}` : ''} · RC-IVA del mes: Bs ${bs(neto)}${r.rc?.anterior > 0 ? ` · trae Bs ${bs(r.rc.anterior)} a favor` : ''}`} />
            {est === 'rechazado' && <p className="rc-quien">Se rechazó el {fechaHoraCorta(reg.rechazado.cuando)}: «{reg.rechazado.motivo.replace(/[.\s]+$/, '')}». {nombre} lo puede subir de nuevo, o se registra aquí.</p>}
            {soloVer ? (
              <>
                <div className="rc-dato"><span>Casilla 693</span><b>{reg ? `Bs ${bs(reg.casilla693)}` : '—'}</b></div>
                <div className="rc-dato"><span>Resultado</span><ResultadoRc r={r} reg={reg} est={est} aprobada /></div>
              </>
            ) : (<>
              <CampoCasilla valor={valor} onCambio={v => { setValor(v); setRevisado(false); setVerifique(false) }} alicuota={alicuota} impuestoNeto={neto} revisado={revisado} onRevisado={setRevisado} autoFocus={!delTrabajador} />
              <EfectoRc rc={r.rc} casilla={n} />
              {(!delTrabajador || !respaldo) && <ElegirRespaldo respaldo={respaldo} onCambio={setRespaldo} obligatorio={cfg.respaldo === 'obligatorio'} error={n > 0 && faltaFoto ? 'Falta la foto o el PDF: la configuración lo pide.' : null} />}
              {delTrabajador && rechazo == null && (
                <label className="rc-revisar ok">
                  <input type="checkbox" checked={verifique} onChange={e => setVerifique(e.target.checked)} />
                  <span><Check size={13} /> <b>El número coincide con la foto</b>: es la casilla 693 del formulario.</span>
                </label>
              )}
              {rechazo != null && (
                <label className="bc-campo">
                  <span>Motivo del rechazo</span>
                  <textarea rows={3} value={rechazo} autoFocus placeholder="Ej.: la foto no se lee; súbala de nuevo." onChange={e => setRechazo(e.target.value)} />
                  <small className="bc-tenue">{nombre} lo ve en Mi RC-IVA y puede subirlo de nuevo.</small>
                </label>
              )}
              {!delTrabajador && !reg && <p className="bc-tenue" style={{ margin: 0 }}>Lo que se carga aquí queda verificado: entra a la planilla del mes.</p>}
            </>)}
          </div>
        </div>
        <div className="pl-modal-footer">
          {soloVer ? <button className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>
            : rechazo != null ? (<>
              <button className="pl-btn-cancel" onClick={() => setRechazo(null)}>Volver</button>
              <button className="pl-btn-save rc-btn-rechazo" disabled={!rechazo.trim()} onClick={() => onRechazar(rechazo.trim())}>Rechazar el formulario</button>
            </>) : (<>
              {delTrabajador ? <button className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={() => setRechazo('')}>Rechazar…</button>
                : reg && est !== 'rechazado' && <button className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={onQuitar}>Quitar</button>}
              <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
              <button className="pl-btn-save" disabled={!!falta} onClick={() => onGuardar({ casilla693: n, respaldo, verificar: true })}>
                <Check size={14} /> {delTrabajador ? 'Verificar' : reg && est !== 'rechazado' ? 'Guardar' : 'Registrar'}
              </button>
            </>)}
        </div>
      </div>
    </div>
  )
}

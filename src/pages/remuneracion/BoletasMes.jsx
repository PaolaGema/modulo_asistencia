import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CalendarClock, Info, ChevronRight, Copy, Download, FileArchive, Mail, Printer, Receipt, Search, Send, X } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { useUser } from '../../context/UserContext'
import { avisoPara, avisoTexto, estadoBoleta, imprimirBoletas } from '../../data/remuneracion/boletas'
import { esCorregida } from '../../data/remuneracion/reabrir'
import { ahora, ahoraLocal, nombreMes } from '../../data/remuneracion/periodos'
import { useArea, useBoletas, useConfigBoleta, usePeriodos } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { Paginacion, Segmentado, bs, num, sinTildes, usePaginado } from './bonosComunes'
import { ChipBoleta, copiarTexto, fechaCortaDia, fechaHoraCorta, useAviso, useBoletasDelMes, useMesesConBoletas } from './boletasComunes'
import './remuneracion.css'

/* BOLETAS DE PAGO › BOLETAS DEL MES (20/10/2026, HTML «Boleta · Ejemplo de diseño» v1 a v3).

   Una boleta por persona, tal como quedó la planilla aprobada. No se editan: si un monto está mal,
   se corrige la planilla. Acá RRHH ve cuáles están publicadas, quién ya la vio y a quién hay que
   avisarle a mano porque no tiene correo; publica las que faltan, las baja para imprimir y copia
   el aviso para un grupo de WhatsApp.

   Pensada para 2.500 personas: resumen en una línea, filtros que dicen cuántas hay en cada uno,
   páginas de a 50, y la acción que hace falta en cada fila (publicar, copiar el aviso, descargar). */

const POR_PAGINA = 50

export default function BoletasMes() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const meses = useMesesConBoletas()
  const periodo = params.get('mes') && meses.includes(params.get('mes')) ? params.get('mes') : meses[0]
  const [cfg] = useConfigBoleta()
  const [boletas, setBoletas] = useBoletas()
  const [, setPeriodos] = usePeriodos()
  const { currentUser } = useUser()
  const mes = useBoletasDelMes(periodo, cfg)
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')
  const [menu, setMenu] = useState(false)
  const [ventana, setVentana] = useState(null) // 'publicar' · 'imprimir'
  const [toast, avisar] = useAviso()
  const area = useArea()

  const reg = boletas[periodo]
  const enEsteMomento = ahoraLocal()
  const filas = useMemo(() => (mes?.filas || []).map(r => ({ r, est: estadoBoleta(reg, r.persona.id, r, enEsteMomento) })), [mes, reg]) // eslint-disable-line react-hooks/exhaustive-deps
  const sinPub = filas.filter(x => !x.est.publicada)
  const sinVer = filas.filter(x => x.est.publicada && !x.est.vista)
  const sinCorreo = filas.filter(x => x.est.aviso?.estado === 'sin' || (!x.est.publicada && !avisoPara(x.r, '').correo))
  const conError = filas.filter(x => x.est.aviso?.estado === 'error')
  const vistas = filas.filter(x => x.est.vista).length
  const FILTROS = { todas: filas, sinpub: sinPub, sinver: sinVer, sincorreo: sinCorreo, error: conError }
  const lista = (FILTROS[filtro] || filas)
    .filter(x => !busca || sinTildes(x.r.persona.name).includes(sinTildes(busca)) || String(x.r.f?.['1.11'] || '').includes(busca.trim()))
    .sort((a, b) => a.r.persona.name.localeCompare(b.r.persona.name))
  const pag = usePaginado(lista, POR_PAGINA, `${periodo}|${filtro}|${busca}`)
  const programada = filas.find(x => x.est.programada)?.est.programada
  const retiradas = filas.filter(x => x.est.retirada && !x.est.publicada).length
  const mesTxt = periodo ? nombreMes(periodo).replace(' de ', ' ') : ''

  if (!meses.length) {
    return (
      <div className="content-scroll">
        <div className="pl-header"><div><h1 className="pl-title">Boletas del mes</h1>
          <p className="pl-subtitle">Una boleta por persona, tal como quedó la planilla aprobada.</p></div></div>
        <div className="sec-card">
          <EmptyState icon={Receipt} title="Todavía no hay boletas"
            description="Las boletas existen cuando se aprueba una planilla: son esa planilla, vista por cada persona. Se aprueba en Planilla de sueldos."
            actionLabel="Ir a Planillas" onAction={() => navigate('/remuneracion/planilla')} />
        </div>
      </div>
    )
  }

  /* PUBLICAR: desde ahora las ven en Mis boletas. Con el aviso, a cada una le sale un correo al
     corporativo o al personal; a quien no tiene, le queda «Copiar aviso». */
  const publicar = (ids, conAviso) => {
    const cuando = ahora()
    const porId = new Map(filas.map(x => [x.r.persona.id, x.r]))
    setBoletas(prev => {
      const p = prev[periodo] || { meta: { modo: 'mano' }, personas: {} }
      const personas = { ...(p.personas || {}) }
      /* Tras reabrir (06/11/2026): a quien se le retiró y no le cambió nada no se le avisa de nuevo;
         a la corregida, sí, con su texto (R3). */
      const estDe = new Map(filas.map(x => [x.r.persona.id, x.est]))
      for (const id of ids) {
        const e = estDe.get(id) || {}
        const avisar1 = conAviso && !(e.retirada && !e.corregida)
        personas[id] = { ...(personas[id] || {}), publicada: cuando, por: currentUser.name, ...(avisar1 ? { aviso: { ...avisoPara(porId.get(id), cuando), ...(e.corregida ? { corregida: true } : {}) } } : {}) }
      }
      return { ...prev, [periodo]: { ...p, personas } }
    })
    const sinAvisoNuevo = new Set(filas.filter(x => x.est.retirada && !x.est.corregida).map(x => x.r.persona.id))
    const enviados = conAviso ? ids.filter(id => !sinAvisoNuevo.has(id) && avisoPara(porId.get(id), '').estado === 'enviado').length : 0
    setPeriodos(prev => ({ ...prev, [periodo]: { ...prev[periodo], bitacora: [{ cuando, quien: currentUser.name, que: `Publicó ${ids.length === 1 ? `la boleta de ${porId.get(ids[0])?.persona.name}` : `${ids.length} boletas`}`, ...(conAviso ? { detalle: [`Avisos por correo: ${enviados}`] } : {}) }, ...(prev[periodo].bitacora || [])] } }))
    avisar(`${ids.length === 1 ? 'Boleta publicada' : `${num(ids.length)} boletas publicadas`}.${conAviso && enviados ? ` ${enviados === 1 ? 'Se envió un aviso' : `Se enviaron ${num(enviados)} avisos`} por correo.` : ''}`)
    setVentana(null)
  }
  const copiarAviso = (r) => {
    copiarTexto(avisoTexto({ nombre: r?.persona.name, mes: mesTxt, empresa: mes.empresa.nombre, area, corregida: !!(r && esCorregida(reg, r.persona.id)) }))
    avisar(r ? `Aviso para ${r.persona.name.split(' ')[0]} copiado, para pegar en WhatsApp.` : 'Aviso general copiado, para pegar en un grupo de WhatsApp o donde se necesite.')
  }
  const reenviar = r => {
    const cuando = ahora()
    setBoletas(prev => {
      const p = prev[periodo] || { meta: { modo: 'mano' }, personas: {} }
      return { ...prev, [periodo]: { ...p, personas: { ...p.personas, [r.persona.id]: { ...(p.personas?.[r.persona.id] || {}), aviso: avisoPara(r, cuando) } } } }
    })
    avisar(`Aviso reenviado a ${avisoPara(r, '').correo}`)
  }
  const descargarUna = r => imprimirBoletas([mes.datos(r)], cfg, { titulo: `Boleta ${mesTxt} · ${r.persona.name}`, aprobada: mes.info.aprobada })

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Boletas del mes</h1>
          <p className="pl-subtitle">Una boleta por persona, tal como quedó la planilla aprobada. No se editan: si un monto está mal, se corrige la planilla.</p>
        </div>
        <div className="bl-acciones">
          <label className="bl-mes">
            <CalendarClock size={15} />
            <select value={periodo} onChange={e => setParams({ mes: e.target.value })} aria-label="Mes">
              {meses.map(m => <option key={m} value={m}>{nombreMes(m).replace(' de ', ' ').replace(/^./, c => c.toUpperCase())}</option>)}
            </select>
          </label>
          <div className="bl-menu-w">
            <button type="button" className="pl-btn-cancel" onClick={() => setMenu(v => !v)} aria-expanded={menu}><Download size={14} /> Descargar ▾</button>
            {menu && (
              <div className="bl-menu" onMouseLeave={() => setMenu(false)}>
                <button type="button" onClick={() => { setMenu(false); setVentana('imprimir') }}><span className="bl-menu-ico"><Printer size={15} /></span><span><b>Para imprimir</b><small>Un solo PDF, una boleta por hoja, en el orden que se elija. Con duplicado, si se firman en persona.</small></span></button>
                <button type="button" disabled title="Pronto: hace falta una herramienta de PDF que el prototipo no tiene"><span className="bl-menu-ico"><FileArchive size={15} /></span><span><b>Un PDF por persona (ZIP)</b><small>Pronto. Para archivar o mandar por otro medio.</small></span></button>
              </div>
            )}
          </div>
          <button type="button" className="pl-btn-cancel" onClick={() => copiarAviso(null)}><Copy size={14} /> Copiar aviso general</button>
          {sinPub.length > 0 && <button type="button" className="pl-btn-save" onClick={() => setVentana('publicar')}><Send size={14} /> Publicar {num(sinPub.length)}</button>}
        </div>
      </div>

      <div className="bc-resumen dc-resumen-4">
        <div><span className="bc-r-num">{num(filas.length)}</span><span className="bc-r-lbl">boletas · planilla aprobada el {fechaCortaDia(mes.info.aprobada)}</span></div>
        <div><span className="bc-r-num">{num(filas.length - sinPub.length)} <small>de {num(filas.length)}</small></span><span className="bc-r-lbl">publicadas</span></div>
        <div><span className="bc-r-num">{num(vistas)} {filas.length > 0 && <small>{Math.round(vistas / filas.length * 100)} %</small>}</span><span className="bc-r-lbl">ya la vieron</span></div>
        <div><span className={`bc-r-num${sinCorreo.length ? ' dc-ambar' : ''}`}>{num(sinCorreo.length)}</span><span className="bc-r-lbl">sin correo · avisar a mano</span></div>
      </div>

      {/* REABIERTA Y APROBADA DE NUEVO (06/11/2026, P7): qué pasó con las boletas. */}
      {reg?.meta?.corregida && (
        <div className="bl-info"><Info size={16} /><span>La planilla se reabrió y se aprobó de nuevo el <b>{fechaCortaDia(reg.meta.corregida.cuando)}</b>. {reg.meta.corregida.ids.length ? <><b>{reg.meta.corregida.ids.length === 1 ? 'Una boleta sale' : `${num(reg.meta.corregida.ids.length)} boletas salen`} como «Corregida»</b>: ya se había{reg.meta.corregida.ids.length === 1 ? '' : 'n'} publicado y le{reg.meta.corregida.ids.length === 1 ? '' : 's'} cambió algún monto; al publicar{reg.meta.corregida.ids.length === 1 ? 'la' : 'las'} se avisa. </> : 'Ninguna boleta publicada cambió de monto. '}{retiradas > 0 ? `${retiradas === 1 ? 'La retirada espera' : `Las ${num(retiradas)} retiradas esperan`} «Publicar», como las demás.` : ''}</span></div>
      )}
      {programada && (
        <div className="bl-info"><CalendarClock size={16} /><span>Se publican solas el <b>{fechaHoraCorta(programada).replace(' ', ' a las ')}</b>, como dice la configuración. Se pueden publicar antes.</span><Link to="/remuneracion/boletas/configuracion">Configuración →</Link></div>
      )}
      {!programada && sinPub.length > 0 && sinPub.length < filas.length && (
        <div className="bc-alerta"><AlertTriangle size={16} /><span><b>{sinPub.length === 1 ? 'Una boleta sin publicar' : `${num(sinPub.length)} boletas sin publicar`}.</b> {conError.length > 0 && <>Además, <b>{conError.length === 1 ? 'un correo no es válido' : `${conError.length} correos no son válidos`}</b>.</>}</span><button type="button" className="bc-link" onClick={() => setFiltro('sinpub')}>Ver {sinPub.length === 1 ? 'la' : `las ${num(sinPub.length)}`} →</button></div>
      )}
      {mes.sinBoleta.length > 0 && (
        <p className="bc-nota" style={{ marginTop: 0 }}>{mes.sinBoleta.length === 1 ? 'Una persona de la planilla no tiene boleta' : `${mes.sinBoleta.length} personas de la planilla no tienen boleta`}: le faltaba el haber básico en la ficha al aprobar.</p>
      )}

      <div className="bc-barra">
        <div className="bc-filtros">
          {[['todas', 'Todas', filas.length], ['sinpub', 'Sin publicar', sinPub.length], ['sinver', 'Sin ver', sinVer.length], ['sincorreo', 'Sin correo', sinCorreo.length], ['error', 'Correo no válido', conError.length]]
            .filter(([k, , n]) => k === 'todas' || n > 0 || filtro === k)
            .map(([k, t, n]) => <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{num(n)}</b></button>)}
        </div>
        <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o CI" value={busca} onChange={e => setBusca(e.target.value)} /></label>
      </div>

      <div className="bc-tabla-x">
        <table className="bc-tb">
          <thead><tr><th>Colaborador</th><th>Sucursal</th><th className="n">Líquido</th><th>Estado</th><th>Aviso</th><th /><th><span className="bc-sr">Abrir</span></th></tr></thead>
          <tbody>
            {pag.visibles.map(({ r, est }) => {
              const abrir = () => navigate(`/remuneracion/boletas/${periodo}/${r.persona.id}`)
              const av = est.aviso
              return (
                <tr key={r.persona.id} className="bc-fila" onClick={abrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && abrir()}>
                  <td><span className="bl-nom"><b>{r.persona.name}</b><small>{r.persona.cargo}</small></span></td>
                  <td>{r.ub?.nombres?.sucursal || '—'}</td>
                  <td className="n"><b>{bs(r.liquido)}</b></td>
                  <td><ChipBoleta est={est} /> {est.publicada && <small className="bc-tenue">{est.vista ? `vista ${fechaCortaDia(est.vista)}` : 'sin ver'}</small>}</td>
                  <td><AvisoCelda est={est} r={r} /></td>
                  <td className="bl-acc" onClick={e => e.stopPropagation()}>
                    {!est.publicada ? <button type="button" className="bl-ico-b" title="Publicar solo esta" onClick={() => publicar([r.persona.id], cfg.aviso)}><Send size={14} /></button>
                      : <>
                        {/* «Copiar aviso» en todas las publicadas (28/10/2026): el aviso es opcional y
                            puede ir por WhatsApp aunque la persona tenga correo. */}
                        <button type="button" className="bl-ico-b" title="Copiar aviso, para WhatsApp" onClick={() => copiarAviso(r)}><Copy size={14} /></button>
                        {av?.estado === 'enviado'
                          ? <button type="button" className="bl-ico-b" title="Reenviar aviso por correo" onClick={() => reenviar(r)}><Mail size={14} /></button>
                          : <button type="button" className="bl-ico-b" title="Descargar PDF" onClick={() => descargarUna(r)}><Download size={14} /></button>}
                      </>}
                  </td>
                  <td className="bc-ir"><ChevronRight size={16} /></td>
                </tr>
              )
            })}
            {!lista.length && <tr><td colSpan={7} className="bc-vacio">Ninguna boleta con este filtro.</td></tr>}
          </tbody>
        </table>
        <div className="bc-pie bc-pie-pag">
          <span>{lista.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(lista.length)}` : '0'} · ordenadas por nombre</span>
          <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />
        </div>
      </div>
      <p className="bc-nota">La columna «Aviso» dice a qué correo fue: al corporativo si lo tiene, si no al personal. Quien no tiene correo queda en «Sin correo». «Copiar aviso» está en todas las filas, para avisar por WhatsApp a quien haga falta. En el prototipo no se envía ningún correo de verdad: se registra.</p>

      {ventana === 'publicar' && <VentanaPublicar n={sinPub.length} mesTxt={mesTxt} conCorreo={sinPub.filter(x => avisoPara(x.r, '').estado === 'enviado').length} avisoInicial={cfg.aviso}
        onCerrar={() => setVentana(null)} onPublicar={aviso => publicar(sinPub.map(x => x.r.persona.id), aviso)} />}
      {ventana === 'imprimir' && <VentanaImprimir total={filas.length} filtradas={lista.length} onCerrar={() => setVentana(null)}
        onImprimir={({ cuales, orden, duplicado }) => {
          const base = (cuales === 'filtradas' ? lista : filas).map(x => x.r)
          const ord = [...base].sort((a, b) => (orden === 'sucursal' ? (a.ub?.nombres?.sucursal || '').localeCompare(b.ub?.nombres?.sucursal || '') : 0) || a.persona.name.localeCompare(b.persona.name))
          imprimirBoletas(ord.map(mes.datos), cfg, { titulo: `Boletas de pago · ${mesTxt}`, duplicado, aprobada: mes.info.aprobada })
          setVentana(null)
        }} />}
      {toast}
    </div>
  )
}

function AvisoCelda({ est, r }) {
  const av = est.aviso
  if (!est.publicada) {
    if (est.retirada && !est.corregida) return <small className="bc-tenue" title="Se retiró al reabrir la planilla y no le cambió nada: ya tenía el aviso">ya tenía el aviso</small>
    const c = avisoPara(r, '')
    return <small className={c.estado === 'sin' ? 'dc-ambar' : 'bc-tenue'}>{c.estado === 'sin' ? 'Sin correo' : 'se avisa al publicar'}</small>
  }
  if (!av) return <small className="bc-tenue">sin aviso</small>
  if (av.estado === 'sin') return <span className="bl-av dc-ambar"><AlertTriangle size={13} /> Sin correo</span>
  if (av.estado === 'error') return <span className="bl-av dc-ambar" title={av.correo}><AlertTriangle size={13} /> Correo no válido</span>
  return <span className="bl-av" title={av.correo}><Mail size={13} /> {av.tipo} · enviado</span>
}

function VentanaPublicar({ n, mesTxt, conCorreo, avisoInicial, onCerrar, onPublicar }) {
  const [aviso, setAviso] = useState(avisoInicial)
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Publicar boletas" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Publicar {n === 1 ? 'una boleta' : `${num(n)} boletas`} de {mesTxt}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: 0 }}>Desde ahora {n === 1 ? 'la ve' : 'las ven'} en Mis boletas y en la app. Una boleta publicada no cambia.</p>
          <Interruptor activo={aviso} onCambio={setAviso} titulo="Enviar aviso por correo"
            ayuda={`Opcional · ${num(conCorreo)} con correo${n - conCorreo > 0 ? ` · ${num(n - conCorreo)} sin correo o con un correo no válido` : ''}`} />
          <p className="bc-tenue" style={{ margin: 0, fontSize: 12.5 }}>Para avisar por WhatsApp: «Copiar aviso» en la fila de cada persona, o «Copiar aviso general» para un grupo.</p>
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" onClick={() => onPublicar(aviso)}><Send size={14} /> Publicar {n === 1 ? 'la boleta' : `${num(n)} boletas`}</button>
        </div>
      </div>
    </div>
  )
}

function VentanaImprimir({ total, filtradas, onCerrar, onImprimir }) {
  const [cuales, setCuales] = useState('todas')
  const [orden, setOrden] = useState('sucursal')
  const [duplicado, setDuplicado] = useState(false)
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Descargar para imprimir" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Descargar para imprimir</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: 0 }}>Un solo PDF, una boleta por hoja (dos, si la configuración dice media hoja). Se abre el cuadro de impresión: elija «Guardar como PDF».</p>
          <div className="bc-campo"><span>Cuáles</span><Segmentado opciones={[{ id: 'todas', label: `Las ${num(total)}` }, { id: 'filtradas', label: `Las que se ven (${num(filtradas)})` }]} valor={cuales} onCambio={setCuales} /></div>
          <div className="bc-campo"><span>Orden</span><Segmentado opciones={[{ id: 'sucursal', label: 'Por sucursal y nombre' }, { id: 'nombre', label: 'Alfabético' }]} valor={orden} onCambio={setOrden} /></div>
          <Interruptor activo={duplicado} onCambio={setDuplicado} titulo="Con duplicado" ayuda="Cada boleta sale dos veces: una para el colaborador y otra que firma y devuelve." />
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" onClick={() => onImprimir({ cuales, orden, duplicado })}><Printer size={14} /> Descargar PDF</button>
        </div>
      </div>
    </div>
  )
}

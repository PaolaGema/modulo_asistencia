import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CalendarClock, Copy, Lock, Megaphone, Plus, Search, Upload, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { ahora, diaLocal, nombreMes } from '../../data/remuneracion/periodos'
import { correoDe } from '../../data/remuneracion/boletas'
import { avisoF110, estadoF110, limiteDe, recordatoriosDe } from '../../data/remuneracion/formulario110'
import { useArea, useConfigRcIva, useF110, usePedidosF110, usePeriodos } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { Paginacion, sinTildes, bs, num, usePaginado } from './bonosComunes'
import { useMesCalculado } from './descuentosComunes'
import { copiarTexto, fechaCortaDia, useAviso } from './boletasComunes'
import { AdjuntoCorto, AyudaColumna, enLista, ChipF110, ResultadoRc, VentanaF110, impuestoNetoDe, sinFormularioDe, useMesesRcIva } from './rcIvaComunes'
import './remuneracion.css'

/* RC-IVA › REGISTRO DEL FORMULARIO 110 (22/10/2026, HTML «RC-IVA y Formulario 110», v4).

   UNA SOLA PANTALLA PARA LOS TRES CAMINOS: RRHH pide el formulario a quienes pagan RC-IVA; el
   trabajador lo sube desde Mi RC-IVA y queda «por verificar»; o RRHH lo carga para quien no usa la
   app (gerentes, gente mayor) y queda verificado. Cada fila dice quién lo cargó y quién lo
   verificó. Solo lo verificado entra a la planilla del mes.

   Pensada para 2.500 personas: de entrada muestra solo a quienes pagan RC-IVA (los demás no tienen
   nada que descargar), con filtros que dicen cuántos hay, búsqueda y páginas de a 50. Para cargar
   muchos de una vez, «Subir Excel» (CI y monto; ver RcIvaExcel.jsx, 05/11/2026). Con la planilla del
   mes aprobada, el registro queda «aplicado» y no se toca más.

   EL RESULTADO A LA VISTA (29/10/2026, puntos 1 y 3 de la revisión de UX del 28/10). La tabla
   mostraba lo que entra —el impuesto, la casilla 693— y la resta quedaba de cabeza: ahora dice el
   saldo que trae cada persona y qué le pasa («Se retuvo 3.263,31», «No pagó · Bs 343,83 a favor»).
   «Pagan RC-IVA» cuenta solo a quien se le retendría algo sin formulario, contando su saldo: a quien
   el saldo le cubre todo no hay nada que pedirle. Y al abrir una fila, la foto del formulario va
   al lado del número, para verificar comparando.

   LA CABECERA Y LAS CIFRAS (29/10/2026, puntos 7 y 8). El mes define toda la pantalla: va junto al
   título, y las acciones en una fila aparte. «(sin generar)» no va en el selector: ya lo dice la
   línea de debajo de las cifras. Con el mes aprobado ya no se recibe nada, así que las cifras pasan
   a ser las del cierre: cuánto se retuvo, cuántos presentaron y cuánto saldo a favor se generó.

   UNA TABLA QUE ENTRA EN LA PANTALLA (29/10/2026, puntos 9 a 11). Con «Saldo que trae» y «Resultado»
   había que desplazarla de costado. Lo que explicaba la nota del pie va en un ⓘ en cada encabezado;
   la columna «Pedido», casi siempre «—», se va: el pedido se lee debajo del estado; el archivo es
   un clip con «foto» o «PDF» (se ve al abrir la fila), y «Cargó · verificó» no repite el nombre. */

const corto = n => (n || '').split(' ').slice(0, 2).join(' ')
const pila = n => (n || '').split(' ')[0]

const POR_PAGINA = 50
const mesTitulo = per => nombreMes(per).replace(' de ', ' ').replace(/^./, c => c.toUpperCase())

export default function RcIvaRegistro() {
  const [params, setParams] = useSearchParams()
  const meses = useMesesRcIva()
  // De entrada, el mes que se está trabajando (el abierto, o el siguiente a generar): el primero.
  const per = params.get('mes') && meses.includes(params.get('mes')) ? params.get('mes') : meses[0]
  const [periodos] = usePeriodos()
  const [f110, setF110] = useF110()
  const [pedidos, setPedidos] = usePedidosF110()
  const [cfg] = useConfigRcIva()
  const { currentUser } = useUser()
  const { empresa } = useOnboardingData()
  const mes = useMesCalculado(per)
  const [filtro, setFiltro] = useState(params.get('ver') || 'paga')
  const [busca, setBusca] = useState('')
  const [abierto, setAbierto] = useState(null) // personaId
  const [ventana, setVentana] = useState(null) // 'pedir'
  const navigate = useNavigate()
  const location = useLocation()
  /* Al volver de «Subir Excel», el aviso con «Deshacer» llega en el estado de la navegación (como
     datos) y se limpia, para que no vuelva a salir al recargar. */
  const [deshacer, setDeshacer] = useState(() => location.state?.deshacerF110 || null)
  useEffect(() => { if (location.state?.deshacerF110) navigate(`${location.pathname}${location.search}`, { replace: true, state: null }) }, [location, navigate])
  useEffect(() => { if (!deshacer) return undefined; const t = setTimeout(() => setDeshacer(null), 10000); return () => clearTimeout(t) }, [deshacer])
  const [toast, avisar] = useAviso()
  const area = useArea()

  const aprobada = periodos[per]?.estado === 'aprobada'
  const regs = useMemo(() => f110[per] || {}, [f110, per])
  const ped = useMemo(() => pedidos[per] || {}, [pedidos, per])
  const mesTxt = nombreMes(per).replace(' de ', ' ')
  const limite = limiteDe(per, cfg)
  const recordatorios = recordatoriosDe(per, cfg)
  const alicuota = mes?.p?.alicuota ?? 13

  const filas = useMemo(() => (mes?.filas || []).filter(r => !r.sinCalculo).map(r => {
    const reg = regs[r.persona.id] || null
    return { r, reg, est: estadoF110(reg, aprobada), paga: sinFormularioDe(r) > 0, pedido: ped[r.persona.id] || null }
  }), [mes, regs, ped, aprobada])
  const pagan = filas.filter(x => x.paga)
  const sinPresentar = pagan.filter(x => x.est === 'sin' || x.est === 'rechazado')
  const porVerificar = filas.filter(x => x.est === 'porVerificar')
  const verificados = filas.filter(x => x.est === 'verificado' || x.est === 'aplicado')
  const FILTROS = { paga: pagan, sin: sinPresentar, porVerificar, verificado: verificados, todas: filas }
  const lista = (FILTROS[filtro] || pagan)
    .filter(x => !busca || sinTildes(x.r.persona.name).includes(sinTildes(busca)) || String(x.r.f?.['1.11'] || '').includes(busca.trim()))
    .sort((a, b) => (a.est === 'porVerificar' ? 0 : 1) - (b.est === 'porVerificar' ? 0 : 1) || a.r.persona.name.localeCompare(b.r.persona.name))
  const pag = usePaginado(lista, POR_PAGINA, `${per}|${filtro}|${busca}`)
  const it = abierto ? filas.find(x => x.r.persona.id === abierto) : null

  const guardar = (id, { casilla693, respaldo }) => {
    const cuando = ahora()
    setF110(prev => {
      const m = { ...(prev[per] || {}) }
      const antes = m[id]
      m[id] = antes && !antes.rechazado
        ? { ...antes, casilla693, respaldo, ...(antes.cargo === 'trabajador' && antes.antes == null ? { antes: antes.casilla693 } : {}), verificado: { por: currentUser.name, cuando } }
        : { casilla693, respaldo, cargo: 'rrhh', por: currentUser.name, cuando, verificado: { por: currentUser.name, cuando } }
      return { ...prev, [per]: m }
    })
    const r = filas.find(x => x.r.persona.id === id)
    avisar(r?.reg?.cargo === 'trabajador' && !r.reg.verificado ? `Formulario de ${r.r.persona.name.split(' ')[0]} verificado: entra a la planilla.` : 'Formulario registrado: entra a la planilla.')
    setAbierto(null)
  }
  /* Rechazar: queda lo que subió, con el motivo, para que la persona sepa qué corregir. */
  const rechazar = (id, motivo) => {
    setF110(prev => ({ ...prev, [per]: { ...(prev[per] || {}), [id]: { ...prev[per][id], verificado: null, rechazado: { motivo, por: currentUser.name, cuando: ahora() } } } }))
    const r = filas.find(x => x.r.persona.id === id)
    avisar(`Formulario de ${r?.r.persona.name.split(' ')[0] || 'la persona'} rechazado: lo ve en Mi RC-IVA con el motivo.`)
    setAbierto(null)
  }
  const quitar = id => {
    const antes = regs[id]
    setF110(prev => { const m = { ...(prev[per] || {}) }; delete m[id]; return { ...prev, [per]: m } })
    setAbierto(null)
    avisar(`Formulario quitado${antes?.cargo === 'trabajador' ? ': el trabajador lo puede subir de nuevo' : ''}.`)
  }
  const copiarAviso = r => {
    copiarTexto(avisoF110({ nombre: r?.persona.name, mes: mesTxt, limite, empresa: empresa?.nombre, area }))
    avisar(r ? `Aviso para ${r.persona.name.split(' ')[0]} copiado, para pegar en WhatsApp.` : 'Aviso general copiado, para pegar en un grupo de WhatsApp.')
  }
  const pedir = (ids, porCorreo) => {
    const cuando = ahora()
    const porId = new Map(filas.map(x => [x.r.persona.id, x.r]))
    setPedidos(prev => {
      const m = { ...(prev[per] || {}) }
      for (const id of ids) m[id] = { cuando, por: currentUser.name, via: porCorreo && correoDe(porId.get(id)?.f)?.valido ? 'correo' : 'app' }
      return { ...prev, [per]: m }
    })
    const conCorreo = porCorreo ? ids.filter(id => correoDe(porId.get(id)?.f)?.valido).length : 0
    avisar(`Pedido a ${num(ids.length)} ${ids.length === 1 ? 'persona' : 'personas'}: ${porCorreo ? `${num(conCorreo)} por correo y ` : ''}todos con el aviso en la app.`)
    setVentana(null)
  }
  const deshacerExcel = d => {
    setF110(prev => {
      const m = { ...(prev[d.per] || {}) }
      for (const [id, reg] of d.antes) { if (reg) m[id] = reg; else delete m[id] }
      return { ...prev, [d.per]: m }
    })
    setDeshacer(null)
  }
  /* «Subir Excel» (decisión P6): no se muestra pasado el día límite ni con la planilla aprobada. */
  const subeExcel = !aprobada && diaLocal() <= limite

  return (
    <div className="content-scroll">
      <div className="pl-header rc-cab">
        <div>
          <div className="rc-cab-tit">
            <h1 className="pl-title">Registro del Formulario 110</h1>
            <label className="bl-mes">
              <CalendarClock size={15} />
              <select value={per} onChange={e => setParams({ mes: e.target.value })} aria-label="Mes">
                {meses.map(m => <option key={m} value={m}>{mesTitulo(m)}</option>)}
              </select>
            </label>
          </div>
          <p className="pl-subtitle">El crédito fiscal de las facturas de cada persona, mes a mes. Lo sube el trabajador desde Mi RC-IVA o lo carga {area.por}; solo lo verificado entra a la planilla.</p>
        </div>
        <div className="bl-acciones rc-cab-acc">
          {!aprobada && (<>
            {subeExcel && <button type="button" className="pl-btn-cancel" onClick={() => navigate(`/remuneracion/rc-iva/registro/excel?mes=${per}`)}><Upload size={14} /> Subir Excel</button>}
            {sinPresentar.length > 0 && <button type="button" className="pl-btn-save" onClick={() => setVentana('pedir')}><Megaphone size={14} /> Pedir el Formulario 110</button>}
          </>)}
        </div>
      </div>

      {aprobada ? (
        <div className="bc-resumen">
          <div><span className="bc-r-num">Bs {bs(filas.reduce((a, x) => a + (x.r.rcIva ?? x.r.rc?.rcIva ?? 0), 0))}</span><span className="bc-r-lbl">se retuvo en total</span></div>
          <div><span className="bc-r-num">{num(pagan.filter(x => x.reg).length)} <small>de {num(pagan.length)}</small></span><span className="bc-r-lbl">presentaron el formulario</span></div>
          <div><span className="bc-r-num">Bs {bs(filas.reduce((a, x) => a + (x.r.rc?.aFavorDependiente || 0), 0))}</span><span className="bc-r-lbl">saldo a favor generado</span></div>
        </div>
      ) : (
      <div className="bc-resumen dc-resumen-4">
        <div><span className="bc-r-num">{num(pagan.length)} <small>de {num(filas.length)}</small></span><span className="bc-r-lbl">pagan RC-IVA este mes <AyudaColumna titulo="Pagan RC-IVA">A quienes se les retendría algo sin formulario, contando su saldo a favor. A quien el saldo le cubre todo no hay nada que pedirle.</AyudaColumna></span></div>
        <div><span className="bc-r-num">{num(pagan.length - sinPresentar.length)}</span><span className="bc-r-lbl">presentaron el formulario</span></div>
        <div><span className={`bc-r-num${porVerificar.length ? ' dc-ambar' : ''}`}>{num(porVerificar.length)}</span><span className="bc-r-lbl">por verificar</span></div>
        <div><span className="bc-r-num">{fechaCortaDia(limite)}</span><span className="bc-r-lbl">día límite{recordatorios.length ? ` · recordatorios ${enLista(recordatorios.map(fechaCortaDia))}` : ''}</span></div>
      </div>
      )}

      {aprobada ? (
        <div className="bl-info"><Lock size={16} /><span>La planilla de {mesTxt} está <b>aprobada</b>: los formularios quedaron aplicados y no se cambian.</span></div>
      ) : !periodos[per] ? (
        <p className="bc-nota" style={{ marginTop: 0 }}>La planilla de {mesTxt} todavía no se generó: la lista es la gente que entraría hoy, con su RC-IVA calculado con las fichas de hoy.</p>
      ) : periodos[per]?.foto && (
        <p className="bc-nota" style={{ marginTop: 0 }}>La planilla de {mesTxt} ya está generada: lo que se registre aquí se toma al <b>recalcularla</b> (la planilla avisa que hay cambios).</p>
      )}
      {porVerificar.length > 0 && filtro !== 'porVerificar' && (
        <div className="bc-alerta"><AlertTriangle size={16} /><span><b>{porVerificar.length === 1 ? 'Un formulario subido por el trabajador' : `${num(porVerificar.length)} formularios subidos por los trabajadores`}</b> {porVerificar.length === 1 ? 'espera su verificación. Hasta entonces no entra a la planilla.' : 'esperan su verificación. Hasta entonces no entran a la planilla.'}</span><button type="button" className="bc-link" onClick={() => setFiltro('porVerificar')}>{porVerificar.length === 1 ? 'Verlo' : `Ver los ${num(porVerificar.length)}`} →</button></div>
      )}

      <div className="bc-barra">
        <div className="bc-filtros">
          {[['paga', 'Pagan RC-IVA', pagan.length], ['sin', 'Sin presentar', sinPresentar.length], ['porVerificar', 'Por verificar', porVerificar.length], ['verificado', 'Verificados', verificados.length], ['todas', 'Todos', filas.length]]
            .filter(([k, , n]) => k === 'paga' || k === 'todas' || n > 0 || filtro === k)
            .map(([k, t, n]) => <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{num(n)}</b></button>)}
        </div>
        <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o CI" value={busca} onChange={e => setBusca(e.target.value)} /></label>
      </div>

      <div className="bc-tabla-x">
        <table className="bc-tb rc-registro">
          <thead><tr><th>Colaborador</th>
            <th className="n">RC-IVA del mes <AyudaColumna titulo="RC-IVA del mes">El impuesto del mes antes de facturas y saldo a favor.</AyudaColumna></th>
            <th className="n">Saldo que trae <AyudaColumna titulo="Saldo que trae">El saldo a favor que dejó la planilla del mes anterior (o el saldo inicial), antes de actualizarlo con la UFV.</AyudaColumna></th>
            <th className="n">Casilla 693 <AyudaColumna titulo="Casilla 693">El crédito de las facturas, que el Formulario 110 ya calculó. Al abrir la fila se ve la foto o el PDF.</AyudaColumna></th>
            <th>Resultado <AyudaColumna titulo="Resultado">Primero se usa la casilla 693 y después el saldo, actualizado con la UFV. Lo que falta se retiene; lo que sobra pasa al mes siguiente.</AyudaColumna></th>
            <th>Cargó · verificó</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {pag.visibles.map(({ r, reg, est, pedido, paga }) => {
              // Con la planilla aprobada solo se abre la que tiene formulario, para mirarlo.
              const abre = !aprobada || !!reg
              const abrir = () => abre && setAbierto(r.persona.id)
              return (
                <tr key={r.persona.id} className={abre ? 'bc-fila' : ''} onClick={abrir} tabIndex={abre ? 0 : undefined} onKeyDown={e => e.key === 'Enter' && abrir()}>
                  <td><span className="bl-nom"><b>{r.persona.name}</b><small>{r.persona.cargo}{r.ub?.nombres?.sucursal ? ` · ${r.ub.nombres.sucursal}` : ''}</small></span></td>
                  <td className="n">{bs(impuestoNetoDe(r))}</td>
                  <td className={`n${r.rc?.anterior > 0 ? ' rc-verde' : ''}`}>{r.rc?.anterior > 0 ? bs(r.rc.anterior) : <span className="bc-tenue">—</span>}</td>
                  <td className="n">{reg ? <b className={est === 'rechazado' ? 'rc-tachado' : ''}>{bs(reg.casilla693)}</b> : <span className="bc-tenue">—</span>}{reg?.respaldo && <div><AdjuntoCorto respaldo={reg.respaldo} /></div>}</td>
                  <td><ResultadoRc r={r} reg={reg} est={est} per={per} aprobada={aprobada} /></td>
                  {/* Una línea si cargó y verificó la misma persona; la segunda solo si es otra. */}
                  <td>{!reg ? <span className="bc-tenue">—</span> : reg.cargo === 'trabajador' ? (
                    <span className="bl-nom"><span>{pila(r.persona.name)}, desde la app · {fechaCortaDia(reg.cuando)}</span>
                      {reg.rechazado ? <small>rechazó {pila(reg.rechazado.por)} · {fechaCortaDia(reg.rechazado.cuando)}</small>
                        : reg.verificado ? <small>verificó {pila(reg.verificado.por)} · {fechaCortaDia(reg.verificado.cuando)}</small>
                          : <small className="dc-ambar">sin verificar</small>}</span>
                  ) : (
                    <span className="bl-nom"><span>{corto(reg.por)}{reg.deExcel ? ' · Excel' : ''} · {fechaCortaDia(reg.cuando)}</span>
                      {reg.verificado && reg.verificado.por !== reg.por && <small>verificó {pila(reg.verificado.por)} · {fechaCortaDia(reg.verificado.cuando)}</small>}</span>
                  )}</td>
                  {/* El pedido va debajo del estado, solo mientras falta el formulario. */}
                  <td><ChipF110 estado={est} />
                    {reg && !reg.respaldo && cfg.respaldo === 'obligatorio' && <small className="dc-ambar" style={{ display: 'block' }}>sin respaldo</small>}
                    {!aprobada && (est === 'sin' || est === 'rechazado') && (pedido ? (
                      <small className="rc-pedido">Pedido el {fechaCortaDia(pedido.cuando)} · {pedido.via === 'correo' ? 'correo y app' : 'solo app'}
                        <button type="button" className="bl-ico-b" title="Copiar aviso para WhatsApp" aria-label={`Copiar el aviso para ${pila(r.persona.name)}`} onClick={e => { e.stopPropagation(); copiarAviso(r) }}><Copy size={13} /></button>
                      </small>
                    ) : paga && <small className="bc-tenue" style={{ display: 'block' }}>Todavía no se pidió</small>)}
                  </td>
                  <td className="bl-acc" onClick={e => e.stopPropagation()}>
                    {aprobada ? (reg && <button type="button" className="bc-link" onClick={abrir}>Ver</button>) : (est === 'sin' || est === 'rechazado'
                      ? <button type="button" className="pl-btn-cancel bc-chico" onClick={abrir}><Plus size={13} /> Registrar</button>
                      : est === 'porVerificar' ? <button type="button" className="pl-btn-save bc-chico" onClick={abrir}>Verificar</button>
                        : <button type="button" className="bc-link" onClick={abrir}>Ver</button>)}
                  </td>
                </tr>
              )
            })}
            {!lista.length && <tr><td colSpan={8} className="bc-vacio">{filtro === 'paga' && !pagan.length ? `Nadie paga RC-IVA en ${mesTxt}, contando los saldos a favor: no hay formularios que pedir.` : 'Nadie con este filtro.'}</td></tr>}
          </tbody>
        </table>
        <div className="bc-pie bc-pie-pag">
          <span>{lista.length ? `${num(pag.desde)}–${num(pag.hasta)} de ${num(lista.length)}` : '0'} · primero los que esperan verificación</span>
          <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />
        </div>
      </div>
      <p className="bc-nota">En el prototipo no se envía ningún correo de verdad: se registra.</p>

      {it && <VentanaF110 it={it} mesTxt={mesTxt} cfg={cfg} alicuota={alicuota} soloVer={aprobada} onCerrar={() => setAbierto(null)} onGuardar={d => guardar(it.r.persona.id, d)} onQuitar={() => quitar(it.r.persona.id)} onRechazar={motivo => rechazar(it.r.persona.id, motivo)} />}
      {ventana === 'pedir' && <VentanaPedir gente={sinPresentar} mesTxt={mesTxt} limite={limite} recordatorios={recordatorios} cfg={cfg} empresa={empresa?.nombre} area={area}
        onCerrar={() => setVentana(null)} onPedir={porCorreo => pedir(sinPresentar.map(x => x.r.persona.id), porCorreo)} onCopiarGeneral={() => copiarAviso(null)} />}
      {toast}
      {deshacer && <div className="dc-toast" role="status"><span>{deshacer.texto}</span><button type="button" onClick={() => deshacerExcel(deshacer)}>Deshacer</button></div>}
    </div>
  )
}

/* PEDIR EL FORMULARIO a quienes pagan RC-IVA y no lo presentaron: correo a quien tiene, aviso en la
   app a todos, y «Copiar aviso» para quien no tiene correo (WhatsApp). Sin montos. */
function VentanaPedir({ gente, mesTxt, limite, recordatorios, cfg, empresa, area, onCerrar, onPedir, onCopiarGeneral }) {
  const [porCorreo, setPorCorreo] = useState(cfg.aviso)
  const conCorreo = gente.filter(x => correoDe(x.r.f)?.valido).length
  const ejemplo = gente[0]?.r.persona.name
  return (
    <div className="pl-overlay" onClick={onCerrar}>
      <div className="pl-modal dc-modal" role="dialog" aria-modal="true" aria-label="Pedir el Formulario 110" onClick={e => e.stopPropagation()}>
        <div className="pl-modal-header"><h2>Pedir el Formulario 110 de {mesTxt}</h2><button className="pl-modal-close" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
        <div className="pl-modal-body dc-modal-body">
          <p style={{ margin: 0 }}>A <b>{num(gente.length)} {gente.length === 1 ? 'persona' : 'personas'}</b> que pagan RC-IVA este mes y todavía no lo presentaron, <b>hasta el {fechaCortaDia(limite)}</b>{recordatorios.length ? <>, con recordatorios el {enLista(recordatorios.map(fechaCortaDia))}</> : null}.</p>
          <Interruptor activo={porCorreo} onCambio={setPorCorreo} titulo="Enviar también por correo"
            ayuda={`${num(conCorreo)} con correo · todos ven el aviso en Mi RC-IVA (web y app)${gente.length - conCorreo > 0 ? ` · ${num(gente.length - conCorreo)} sin correo: para ellas, «Copiar aviso» en su fila` : ''}`} />
          <div className="bc-campo"><span>El mensaje</span><div className="rc-msg">{avisoF110({ nombre: ejemplo, mes: mesTxt, limite, empresa, area })}</div></div>
        </div>
        <div className="pl-modal-footer">
          <button className="pl-btn-cancel" style={{ marginRight: 'auto' }} onClick={onCopiarGeneral}><Copy size={14} /> Copiar aviso general</button>
          <button className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
          <button className="pl-btn-save" onClick={() => onPedir(porCorreo)}><Megaphone size={14} /> Pedir a {num(gente.length)}</button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Copy, Download, Mail, Receipt, Send } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { useUser } from '../../context/UserContext'
import { avisoPara, avisoTexto, estadoBoleta, imprimirBoletas } from '../../data/remuneracion/boletas'
import { ahora, nombreMes } from '../../data/remuneracion/periodos'
import { useArea, useBoletas, useConfigBoleta } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { BoletaDoc, ChipBoleta, Herramientas, copiarTexto, fechaHoraCorta, useAviso, useBoletasDelMes } from './boletasComunes'
import './remuneracion.css'

/* UNA BOLETA (20/10/2026, HTML «Boleta · Ejemplo de diseño» v3).

   La boleta de una persona en un mes, sobre un panel y con su barra de herramientas —zoom,
   imprimir, descargar— (ref. Mercury, revisar una transferencia). Al costado, lo que pasó con
   ella: aprobada, publicada, aviso, vista, descargada.

   «Mostrar de dónde sale cada monto» es solo para RRHH: debajo de cada línea, la cuenta o el
   catálogo de donde viene. No sale en el PDF ni en Mis boletas.

   No hay versiones: una boleta publicada no cambia. Corregir una planilla aprobada (reabrirla si
   no se presentó nada a las instituciones, como propuso Israel) se define con Fabiola. */

export default function Boleta() {
  const { periodo, id } = useParams()
  const navigate = useNavigate()
  const [cfg] = useConfigBoleta()
  const [boletas, setBoletas] = useBoletas()
  const { currentUser } = useUser()
  const mes = useBoletasDelMes(periodo, cfg)
  const [origen, setOrigen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [toast, avisar] = useAviso()
  const area = useArea()

  const orden = (mes?.filas || []).slice().sort((a, b) => a.persona.name.localeCompare(b.persona.name))
  const i = orden.findIndex(r => String(r.persona.id) === String(id))
  const r = orden[i]
  const volver = `/remuneracion/boletas?mes=${periodo}`
  if (!mes || !r) {
    return (
      <div className="content-scroll">
        <Link to={volver} className="bl-volver"><ChevronLeft size={15} />Boletas del mes</Link>
        <div className="sec-card"><EmptyState icon={Receipt} title="No hay boleta" description="Esta persona no tiene boleta en ese mes, o la planilla todavía no está aprobada." actionLabel="Ir a Boletas del mes" onAction={() => navigate(volver)} /></div>
      </div>
    )
  }
  const mesTxt = nombreMes(periodo).replace(' de ', ' ')
  const est = estadoBoleta(boletas[periodo], r.persona.id, r)
  const datos = mes.datos(r)
  const guardar = cambio => setBoletas(prev => {
    const p = prev[periodo] || { meta: { modo: 'mano' }, personas: {} }
    return { ...prev, [periodo]: { ...p, personas: { ...p.personas, [r.persona.id]: { ...(p.personas?.[r.persona.id] || {}), ...cambio } } } }
  })
  const publicar = () => {
    const cuando = ahora()
    const avisar1 = cfg.aviso && !(est.retirada && !est.corregida) // retirada sin cambios: ya tenía el aviso
    guardar({ publicada: cuando, por: currentUser.name, ...(avisar1 ? { aviso: { ...avisoPara(r, cuando), ...(est.corregida ? { corregida: true } : {}) } } : {}) })
    avisar(`Boleta publicada.${cfg.aviso && avisoPara(r, '').estado === 'enviado' ? ' Se le envió el aviso por correo.' : ''}`)
  }
  const reenviar = () => { guardar({ aviso: avisoPara(r, ahora()) }); avisar(`Aviso reenviado a ${avisoPara(r, '').correo}`) }
  const copiar = () => { copiarTexto(avisoTexto({ nombre: r.persona.name, mes: mesTxt, empresa: datos.empresa.nombre, area, corregida: !!est.corregida })); avisar('Aviso copiado para pegar en WhatsApp.') }
  const imprimir = () => imprimirBoletas([datos], cfg, { titulo: `Boleta ${mesTxt} · ${r.persona.name}`, aprobada: mes.info.aprobada })
  const ir = j => navigate(`/remuneracion/boletas/${periodo}/${orden[j].persona.id}`)
  const av = est.aviso

  /* Si la planilla se reabrió (06/11/2026, P7), la historia cuenta también la versión anterior. */
  const ultimaCorr = (mes.info.correcciones || []).slice(-1)[0]
  const linea = [
    est.antes && ultimaCorr && { t: 'Primera versión publicada', d: `${fechaHoraCorta(est.antes.publicada)}${est.antes.vista ? ` · la vio el ${fechaHoraCorta(est.antes.vista)}` : ' · no la llegó a ver'}` },
    est.retirada && ultimaCorr && { t: 'Retirada al reabrir la planilla', d: `${fechaHoraCorta(est.retirada)} · «${ultimaCorr.motivo}»`, ambar: true },
    { t: ultimaCorr ? 'Planilla aprobada de nuevo' : 'Planilla aprobada', d: `${fechaHoraCorta(mes.info.aprobada)}${mes.info.aprobadaPor ? ` · ${mes.info.aprobadaPor}` : ''}` },
    est.corregida && { t: 'Corregida', d: 'Le cambió algún monto respecto de la versión retirada' },
    est.programada && { t: 'Se publica sola', d: fechaHoraCorta(est.programada), futuro: true },
    est.publicada && { t: 'Publicada', d: `${fechaHoraCorta(est.publicada)}${est.por ? ` · ${est.por}` : ''}` },
    av && { t: av.estado === 'enviado' ? 'Aviso enviado' : av.estado === 'error' ? 'Aviso no enviado: correo no válido' : 'Sin correo: avisar a mano', d: av.estado === 'sin' ? 'Con «Copiar aviso», para mandarlo por WhatsApp' : `${av.cuando ? `${fechaHoraCorta(av.cuando)} · ` : ''}${av.correo} (${av.tipo?.toLowerCase()})`, ambar: av.estado !== 'enviado' },
    est.vista && { t: `Vista por ${r.persona.name.split(' ')[0]}`, d: fechaHoraCorta(est.vista) },
    est.descargada && { t: 'Descargada', d: fechaHoraCorta(est.descargada) },
  ].filter(Boolean)

  return (
    <div className="content-scroll">
      <Link to={volver} className="bl-volver"><ChevronLeft size={15} />Boletas de {mesTxt}</Link>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">{r.persona.name}</h1>
          <p className="pl-subtitle bl-sub">Boleta de {mesTxt} · <ChipBoleta est={est} />{est.vista && <> · la vio el {fechaHoraCorta(est.vista).replace(' ', ' a las ')}</>}</p>
        </div>
        <div className="bl-acciones">
          {!est.publicada && <button type="button" className="pl-btn-save" onClick={publicar}><Send size={14} /> Publicar esta boleta</button>}
          {est.publicada && av?.estado === 'enviado' && <button type="button" className="pl-btn-cancel" onClick={reenviar}><Mail size={14} /> Reenviar aviso</button>}
          {est.publicada && <button type="button" className="pl-btn-cancel" onClick={copiar} title="Para avisar por WhatsApp"><Copy size={14} /> Copiar aviso</button>}
          <button type="button" className={est.publicada ? 'pl-btn-save' : 'pl-btn-cancel'} onClick={imprimir}><Download size={14} /> Descargar PDF</button>
        </div>
      </div>

      <div className="bl-una">
        <div>
          <Interruptor activo={origen} onCambio={setOrigen} titulo="Mostrar de dónde sale cada monto" ayuda="Solo se ve aquí; no sale en el PDF ni en Mis boletas." />
          <div className="bl-panel">
            <div className="bl-papel"><BoletaDoc datos={datos} cfg={cfg} origen={origen} aprobada={mes.info.aprobada} zoom={zoom} /></div>
            <Herramientas zoom={zoom} setZoom={setZoom} onImprimir={imprimir} onDescargar={imprimir} />
          </div>
          <div className="bl-nav-per">
            <button type="button" className="pl-btn-cancel bc-chico" disabled={i <= 0} onClick={() => ir(i - 1)}><ChevronLeft size={14} />{i > 0 ? orden[i - 1].persona.name.split(' ').slice(0, 2).join(' ') : 'Anterior'}</button>
            <span>{i + 1} de {orden.length}</span>
            <button type="button" className="pl-btn-cancel bc-chico" disabled={i >= orden.length - 1} onClick={() => ir(i + 1)}>{i < orden.length - 1 ? orden[i + 1].persona.name.split(' ').slice(0, 2).join(' ') : 'Siguiente'}<ChevronRight size={14} /></button>
          </div>
        </div>
        <aside className="bc-bloque bl-hist">
          <h2>Lo que pasó con esta boleta</h2>
          <ol className="bl-linea">
            {linea.map(x => <li key={x.t} className={x.futuro ? 'futuro' : x.ambar ? 'ambar' : ''}><b>{x.t}</b><small>{x.d}</small></li>)}
          </ol>
          <p className="bc-tenue" style={{ margin: 0, fontSize: 12 }}>Una boleta publicada no se edita. Para corregirla se reabre la planilla, mientras no se haya presentado nada: la boleta se retira y, al aprobarla de nuevo, sale «Corregida» si le cambió algún monto.</p>
        </aside>
      </div>
      {toast}
    </div>
  )
}

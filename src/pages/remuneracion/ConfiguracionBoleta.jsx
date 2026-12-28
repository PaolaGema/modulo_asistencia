import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Upload } from 'lucide-react'
import { datosBoleta, imprimirBoletas, programadaPara } from '../../data/remuneracion/boletas'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useConfigBoleta, usePeriodos } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { Segmentado } from './bonosComunes'
import { useMesCalculado } from './descuentosComunes'
import { BoletaDoc, Herramientas, fechaHoraCorta, useAviso, useMesesConBoletas } from './boletasComunes'
import './remuneracion.css'

/* BOLETAS DE PAGO › CONFIGURACIÓN (20/10/2026, HTML «Boleta · Ejemplo de diseño» v3).

   Cómo se ve la boleta de esta empresa y cuándo la ven los colaboradores. Vive junto a las
   boletas y no en Parámetros (pedido de Israel): Parámetros es lo que mueve el cálculo, y esto no
   cambia ningún monto.

   LA PANTALLA PARTIDA (ref. Mercury, crear una factura): a la izquierda las opciones; a la
   derecha la boleta flotando, que cambia en vivo, con pestañas Boleta · Correo · En el celular.
   Lo que cambia se resalta un momento en verde, para que se vea qué parte tocó cada interruptor.
   Abajo, la barra «Cambios sin guardar», que aparece solo cuando se tocó algo.

   UNA PLANTILLA FIJA CON INTERRUPTORES, no un editor libre: con 30 bonos o 15 categorías un
   editor libre se rompe, y casi nadie lo usa (decisión del análisis, v2).

   LA FIRMA ES UNA IMAGEN, no una firma digital con certificado: esa espera a conocer la norma
   boliviana. Con la firma apagada queda la línea en blanco, para firmar a mano. */

const PUBLICAR = [
  { id: 'mano', titulo: 'A mano, cuando se decida', texto: 'Aparece el botón «Publicar» en Boletas del mes. Recomendado: así no llega antes que el comunicado de la empresa.' },
  { id: 'aprobar', titulo: 'Apenas se aprueba la planilla', texto: 'Se publican solas con la última aprobación.' },
  { id: 'fecha', titulo: 'En una fecha fija', texto: 'Por ejemplo, el día 5 del mes siguiente.' },
]
const MOSTRAR = [
  ['banco', 'Banco y cuenta', 'La cuenta, solo con los últimos 4 dígitos'],
  ['nua', 'NUA/CUA', ''],
  ['ant', 'Antigüedad y días trabajados', ''],
  ['letras', 'Líquido en letras', ''],
  // 26/11/2026 (aviso 17): lo que le queda a favor para el mes siguiente, arriba con sus datos.
  ['rcSaldo', 'Saldo a favor del RC-IVA', 'En el encabezado: lo que le queda a favor para el mes siguiente. Solo en la boleta de sueldo'],
]

export default function ConfiguracionBoleta() {
  const [guardada, setGuardada] = useConfigBoleta()
  const [cfg, setCfg] = useState(guardada)
  const [tab, setTab] = useState('pdf')
  const [zoom, setZoom] = useState(1)
  const [resaltar, setResaltar] = useState(null)
  const [toast, avisar] = useAviso()
  const [periodos] = usePeriodos()
  const { empresa } = useOnboardingData()
  const meses = useMesesConBoletas()

  /* LA MUESTRA: la boleta de alguien de la última planilla aprobada; si todavía no hay ninguna,
     la del mes en curso, calculada. Se elige de quién. */
  const enCurso = useMesCalculado(mesDeReferencia(periodos))
  const fuente = meses.length ? { per: meses[0], mes: periodos[meses[0]].congelada } : { per: mesDeReferencia(periodos), mes: enCurso }
  const conBoleta = useMemo(() => (fuente.mes?.filas || []).filter(r => !r.sinCalculo).sort((a, b) => a.persona.name.localeCompare(b.persona.name)), [fuente.mes])
  const [quien, setQuien] = useState(null)
  // De entrada, la boleta con más renglones (bonos y descuentos de la empresa): se ve más de la configuración.
  const renglones = r => (r.bonosEmpresa || []).filter(x => x.monto > 0).length + (r.descEmpresa || []).filter(x => x.aplicado > 0).length
  const fila = conBoleta.find(r => r.persona.id === quien) || [...conBoleta].sort((a, b) => renglones(b) - renglones(a))[0]
  const datos = useMemo(() => (fila ? datosBoleta(fila, { periodo: fuente.per, p: fuente.mes.p, empresa: fuente.mes.empresa || empresa || {}, cfg }) : null), [fila, fuente.per, fuente.mes, empresa, cfg])

  const sucio = JSON.stringify(cfg) !== JSON.stringify(guardada)
  const cambiar = (cambio, k, verTab = 'pdf') => {
    setCfg(c => ({ ...c, ...cambio }))
    if (verTab) setTab(verTab)
    if (k != null) setResaltar(r => ({ k, n: (r?.n || 0) + 1 }))
  }
  const mostrar = (k, v) => cambiar({ mostrar: { ...cfg.mostrar, [k]: v } }, v ? k : null)
  const firma = (cambio, k) => cambiar({ firma: { ...cfg.firma, ...cambio } }, k)

  return (
    <div className="bl-conf">
      <div className="bl-conf-izq">
        <h1 className="pl-title">Configuración de la boleta</h1>
        <p className="pl-subtitle">Cómo se ve y cuándo la ven los colaboradores. Ningún monto se cambia acá: salen siempre de la planilla aprobada.</p>

        <section className="bl-sec">
          <h2>Cuándo la ven</h2>
          <div className="bl-radios" role="radiogroup">
            {PUBLICAR.map(o => (
              <label key={o.id} className={`bl-rcard${cfg.publicar === o.id ? ' on' : ''}`}>
                <input type="radio" name="publicar" checked={cfg.publicar === o.id} onChange={() => cambiar({ publicar: o.id }, null, null)} />
                <span className="bl-rdot" />
                <span>
                  <b>{o.titulo}</b><small>{o.texto}</small>
                  {o.id === 'fecha' && cfg.publicar === 'fecha' && (
                    <span className="bl-rextra">
                      <span className="bl-cin"><span>Día</span><input type="number" min={1} max={28} value={cfg.dia} onChange={e => cambiar({ dia: e.target.value }, null, null)} aria-label="Día del mes siguiente" /></span>
                      <span className="bl-cin"><span>Hora</span><input type="time" value={cfg.hora} onChange={e => cambiar({ hora: e.target.value }, null, null)} aria-label="Hora" /></span>
                      <small className="bl-rej">Con noviembre: el {fechaHoraCorta(programadaPara('2026-11', cfg)).replace(' ', ' a las ')}</small>
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
          <p className="bc-tenue bl-nota-s">Vale para las planillas que se aprueben desde ahora. Con cualquiera de las tres, se puede publicar antes o publicar una sola.</p>
        </section>

        <section className="bl-sec">
          <h2>Aviso</h2>
          <Interruptor activo={cfg.aviso} onCambio={v => cambiar({ aviso: v }, null, 'mail')} titulo="Enviar aviso por correo al publicar"
            ayuda="Opcional. Al corporativo; si no tiene, al personal. Sin montos, con un enlace que pide entrar. Para WhatsApp, «Copiar aviso» en Boletas del mes." />
        </section>

        {/* EL QR (06/11/2026, P8): quien lo escanea —un banco, otra empresa— ve solo que es auténtica. */}
        <section className="bl-sec">
          <h2>Verificación</h2>
          <Interruptor activo={!!cfg.qr} onCambio={v => cambiar({ qr: v }, v ? 'qr' : null)} titulo="QR para verificar la boleta"
            ayuda="Abajo a la derecha, con un código corto para quien no puede escanear. Quien lo verifica ve la empresa, el mes, el nombre con la inicial del apellido y la fecha. Nunca los montos." />
        </section>

        <section className="bl-sec">
          <h2>Qué muestra</h2>
          {MOSTRAR.map(([k, t, a]) => <Interruptor key={k} activo={cfg.mostrar[k]} onCambio={v => mostrar(k, v)} titulo={t} ayuda={a} />)}
          <div className="bl-fila-op"><span><b>Aporte a la Gestora</b><small>Una línea con el total, o cada componente</small></span>
            <Segmentado className="corto" opciones={[{ id: 'una', label: 'Una línea' }, { id: 'des', label: 'Desglosado' }]} valor={cfg.gestora} onCambio={v => cambiar({ gestora: v }, 'gestora')} /></div>
          <div className="bl-fila-op"><span><b>Tamaño</b><small>Media hoja ahorra papel al imprimir: dos boletas por hoja</small></span>
            <Segmentado className="corto" opciones={[{ id: 'completa', label: 'Hoja completa' }, { id: 'media', label: 'Media hoja' }]} valor={cfg.hoja} onCambio={v => cambiar({ hoja: v }, '')} /></div>
        </section>

        <section className="bl-sec">
          <h2>Firma</h2>
          <div className="bl-firmas">
            <SubirImagen etiqueta="Firma" valor={cfg.firma.firma} onCambio={v => firma({ firma: v }, 'firma')} avisar={avisar} />
            <SubirImagen etiqueta="Sello" valor={cfg.firma.sello} onCambio={v => firma({ sello: v }, 'firma')} avisar={avisar} />
          </div>
          <div className="dc-dos">
            <label className="bc-campo"><span>Quién firma</span><input value={cfg.firma.nombre} placeholder="Ana Rojas Suárez" onChange={e => firma({ nombre: e.target.value }, 'firma')} /></label>
            <label className="bc-campo"><span>Cargo</span><input value={cfg.firma.cargo} placeholder="Ej.: Gerente General" onChange={e => firma({ cargo: e.target.value }, 'firma')} /></label>
          </div>
          <Interruptor activo={cfg.firma.poner} onCambio={v => firma({ poner: v }, 'firma')} titulo="Poner la firma y el sello" ayuda="Apagado: queda la línea en blanco para firmar a mano." />
          <Interruptor activo={cfg.firma.colaborador} onCambio={v => firma({ colaborador: v }, v ? 'colaborador' : '')} titulo="Línea «Recibí conforme» del colaborador" ayuda="Para cuando se imprime y se firma en persona." />
          <p className="bc-tenue bl-nota-s">Es una imagen, no una firma digital con certificado. El logo, la razón social y el NIT salen de <Link to="/organizacion/datos">Datos de la empresa</Link>.</p>
        </section>
      </div>

      <div className="bl-conf-der">
        <div className="ap-carpeta-tabs" role="tablist" aria-label="Vista previa">
          {[['pdf', 'Boleta'], ['mail', 'Correo'], ['cel', 'En el celular']].map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>
          ))}
        </div>
        <div className="bl-zona">
          {!datos ? <p className="bc-tenue" style={{ margin: 40 }}>Para ver la vista previa hace falta al menos una persona con haber básico en su ficha.</p> : (<>
            {tab === 'pdf' && <div className="bl-papel bl-anim" key="pdf"><BoletaDoc datos={datos} cfg={cfg} resaltar={resaltar} zoom={zoom} aprobada={meses.length ? periodos[meses[0]].aprobada : ''} /></div>}
            {tab === 'mail' && (
              <div className="bl-anim" key="mail">
                {cfg.aviso ? (
                  <div className="bl-mail">
                    <div className="bl-mail-meta"><span className="bl-mail-logo">{datos.empresa.corto}</span><span><b>{datos.empresa.nombre} · RRHH</b><small>para {datos.correo?.correo || 'su correo'}</small></span></div>
                    <h3>Su boleta de pago de {datos.mes} ya está disponible</h3>
                    <p>Hola, {datos.persona.nombre.split(' ')[0]}: para verla, ingrese con su usuario. Por seguridad, este correo no trae montos.</p>
                    <span className="pl-btn-save" style={{ pointerEvents: 'none', width: 'max-content' }}>Ver mi boleta</span>
                    <p className="bc-tenue" style={{ marginTop: 14, fontSize: 12 }}>Si no recuerda su contraseña, puede recuperarla en la misma página.</p>
                  </div>
                ) : (
                  <div className="bl-mail-off"><Mail size={28} /><b>No se envía ningún correo</b><span>La boleta aparece en Mis boletas y en la app. El aviso se puede copiar desde Boletas del mes, para WhatsApp.</span></div>
                )}
              </div>
            )}
            {tab === 'cel' && <div className="bl-tel bl-anim" key="cel"><div className="bl-tel-in"><div className="bl-tel-top"><span>‹ Mis boletas</span><b>{datos.mes}</b></div><BoletaDoc datos={datos} cfg={cfg} modo="movil" resaltar={resaltar} /></div></div>}
          </>)}
        </div>
        {datos && (
          <Herramientas zoom={zoom} setZoom={setZoom} onDescargar={() => imprimirBoletas([datos], cfg, { titulo: 'Muestra de boleta' })}>
            <label className="bl-herr-q">Con la boleta de
              <select value={fila.persona.id} onChange={e => setQuien(Number(e.target.value))}>
                {conBoleta.map(r => <option key={r.persona.id} value={r.persona.id}>{r.persona.name}</option>)}
              </select>
              <small>· {nombreMes(fuente.per).replace(' de ', ' ')}{meses.length ? '' : ' (sin aprobar)'}</small>
            </label>
          </Herramientas>
        )}
      </div>

      {sucio && (
        <div className="bl-guardar" role="status">
          <span><b>Cambios sin guardar.</b> Se aplican a las boletas que se publiquen desde ahora; las ya publicadas quedan como se vieron.</span>
          <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setCfg(guardada)}>Descartar</button>
          <button type="button" className="pl-btn-save bc-chico" onClick={() => { setGuardada(cfg); avisar('Configuración guardada.') }}>Guardar</button>
        </div>
      )}
      {toast}
    </div>
  )
}

/* La firma y el sello: una imagen chica, guardada con la configuración. PNG con fondo
   transparente queda mejor sobre la línea. */
function SubirImagen({ etiqueta, valor, onCambio, avisar }) {
  const ref = useRef(null)
  const leer = e => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) { avisar('Tiene que ser una imagen (PNG o JPG).'); return }
    if (archivo.size > 400 * 1024) { avisar('La imagen pesa más de 400 KB: use una más liviana.'); return }
    const fr = new FileReader()
    fr.onload = () => onCambio(String(fr.result))
    fr.readAsDataURL(archivo)
  }
  return (
    <div className="bl-sube">
      <span className="bl-sube-img">{valor ? <img src={valor} alt={etiqueta} /> : <Upload size={16} />}</span>
      <span><b>{etiqueta}</b><small>{valor ? 'Imagen cargada' : 'PNG o JPG, hasta 400 KB'}</small></span>
      <button type="button" className="bc-link" onClick={() => ref.current?.click()}>{valor ? 'Cambiar' : 'Subir'}</button>
      {valor && <button type="button" className="bc-link bl-quitar" onClick={() => onCambio('')}>Quitar</button>}
      <input ref={ref} type="file" accept="image/png,image/jpeg" hidden onChange={leer} />
    </div>
  )
}


import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ScanFace, RotateCcw, Check, Zap, Eye, Lock, UserCheck, ShieldCheck } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fotoDe } from '../personas/colaboradoresData'
import Avatar from '../../components/personas/Avatar'
import RevisarRostro from '../../components/asistencia/RevisarRostro'
import ConfirmarRostro from '../../components/asistencia/ConfirmarRostro'
import ConfirmarEliminar from '../../components/asistencia/ConfirmarEliminar'
import { ahora as relojAhora, hhmm, hoyISO, rostroPorAprobar } from '../../data/asistenciaData'
import { coincide } from '../../data/asistenciaPro/util'
import { fechaCorta } from '../../data/asistenciaPro/textos'
import { Cabecera, Carpeta, Buscador, Filtro, PersonaCelda, MenuAcciones, Etiqueta, Vacio, TablaPaginada } from './comunes'

/* ── ASISTENCIA PRO › ROSTROS (30 dic 2026) ─────────────────────────────────────────────────────
   Quién registró su rostro, cuáles esperan que RR.HH. los revise y las reglas de la empresa. El rostro es del
   colaborador, no del módulo: es el mismo de Asistencia (mismo registro, misma aprobación), así que usa sus
   ventanas de revisar y confirmar tal cual. La columna de estados es la de Asistencia › Asignaciones, y las
   reglas, las de su Configuración › Rostro. */

const ESTADOS = {
  revisar: { label: 'Por aprobar', tono: 'azul' },
  si: { label: 'Registrado', tono: 'verde' },
  repetir: { label: 'Debe registrarlo de nuevo', tono: 'violeta' },
  rechazado: { label: 'Rechazado', tono: 'rojo' },
  no: { label: 'Sin registrar', tono: 'gris' },
}
function estadoDe(b, g) {
  if (rostroPorAprobar(b, g)) return ['revisar', `Lo registró el ${fechaCorta(b.porAprobar.fecha)}, ${b.porAprobar.hora}`]
  if (b?.reenrolar) return ['repetir', 'Pidió cambiarlo']
  if (!b?.enrolado && b?.rechazado) return ['rechazado', `${b.rechazado.texto} · debe repetirlo`]
  if (!b?.enrolado && b?.pedidoRegistro) return ['repetir', `Lo pidió ${b.pedidoRegistro.por} el ${fechaCorta(b.pedidoRegistro.fecha)}`]
  if (b?.enrolado && b?.consentimiento) return ['si', `El ${fechaCorta(b.enrolado)}${b.aprobado ? ` · lo aprobó ${b.aprobado.por}` : ''}`]
  return ['no', b?.consentimiento ? 'Lo hace al marcar por primera vez' : 'Todavía no aceptó el consentimiento']
}

export default function Rostros() {
  const at = useAsistencia()
  const [params, setParams] = useSearchParams()
  const g = at.ajustesGenerales
  const n = useAsistenciaPro().personas.filter(p => rostroPorAprobar(at.personaPorId.get(String(p.id))?.bio, g)).length
  /* Se abre en lo que espera respuesta; si no hay nada, en la lista. No cambia sola al aprobar el último. */
  const [alAbrir] = useState(n ? 'aprobar' : 'gente')
  const pedida = params.get('ver') || alAbrir
  const vista = pedida === 'reglas' ? 'reglas' : pedida === 'aprobar' && g.aprobarRostro.on ? 'aprobar' : 'gente'
  const ver = v => setParams({ ver: v }, { replace: true })
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Rostros" sub="Para marcar desde el celular o la web, cada colaborador registra su rostro una vez." />
        <Carpeta valor={vista} onCambio={ver} aria="Sección de rostros" items={[...(g.aprobarRostro.on ? [['aprobar', n ? `Por aprobar · ${n}` : 'Por aprobar']] : []), ['gente', 'Colaboradores'], ['reglas', 'Reglas']]}>
          {vista === 'aprobar' ? <PorAprobar at={at} /> : vista === 'gente' ? <Gente at={at} /> : <Reglas at={at} onRevisar={() => ver('aprobar')} />}
        </Carpeta>
      </div>
    </div>
  )
}

/* POR APROBAR (31 dic 2026): la foto de su ficha junto a la que registró, para comparar sin abrir nada. Solo va en rojo
   lo que se parece poco. Se revisan uno detrás de otro; no hay «aprobar todos»: cada rostro se mira. */
function PorAprobar({ at }) {
  const ap = useAsistenciaPro()
  const g = at.ajustesGenerales
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [cola, setCola] = useState(null) // { ids, i }
  const lista = ap.personas.filter(p => (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca))
    .map(p => ({ p, q: at.personaPorId.get(String(p.id)) })).filter(({ q }) => rostroPorAprobar(q?.bio, g))
    .sort((a, b) => `${a.q.bio.porAprobar.fecha}${a.q.bio.porAprobar.hora}`.localeCompare(`${b.q.bio.porAprobar.fecha}${b.q.bio.porAprobar.hora}`))
  /* Empieza por el que tocó y sigue con los demás. */
  const revisar = id => { const ids = lista.map(x => x.p.id), k = ids.indexOf(id); setCola({ ids: [...ids.slice(k), ...ids.slice(0, k)], i: 0 }) }
  const actual = cola && at.personaPorId.get(String(cola.ids[cola.i]))
  const siguiente = () => setCola(c => (c.i + 1 < c.ids.length ? { ...c, i: c.i + 1 } : null))
  const foto = (src, alt) => <span className="ap-rostro-mini">{src ? <img src={src} alt={alt} /> : 'Sin foto'}</span>
  return (
    <section className="ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={190} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
      </div>
      <TablaPaginada lista={lista} clave={`${busca}|${regional}`} nombre="rostros por aprobar" nombreUno="rostro por aprobar"
        vacio={<Vacio Icono={ScanFace} titulo={busca || regional ? 'Nadie coincide' : 'No hay rostros por aprobar'} texto={busca || regional ? 'Prueba con otro nombre u otra regional.' : 'Todos los rostros nuevos ya fueron revisados.'} />}>
        {visibles => (
          <table className="as-table ap-tabla">
            <thead><tr><th>Colaborador</th><th>Su ficha</th><th>Lo que registró</th><th>Parecido</th><th>Cuándo</th><th /></tr></thead>
            <tbody>{visibles.map(({ p, q }) => {
              const pa = q.bio.porAprobar, ficha = fotoDe(q)
              const pct = Math.round((pa.parecido || 0) * 100)
              return (
                <tr key={p.id} className="ap-clic" onClick={() => revisar(p.id)}>
                  <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.cargo}`} size={32} /></td>
                  <td>{foto(ficha, `Ficha de ${p.name}`)}</td>
                  <td>{foto(pa.fotos?.[2] || pa.foto || ficha, `Lo que registró ${p.name}`)}</td>
                  <td>{!ficha ? <span className="dc-muted">Sin foto para comparar</span> : pa.parecido >= g.marcacion.umbral ? `${pct} %` : <Etiqueta tono="rojo">Se parece poco · {pct} %</Etiqueta>}</td>
                  <td>{pa.repite ? 'Lo repite' : 'Primera vez'}<small style={{ display: 'block' }}>{fechaCorta(pa.fecha)}, {pa.hora}</small></td>
                  <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}><button type="button" className="dc-btn" onClick={() => revisar(p.id)}>Revisar</button></td>
                </tr>
              )
            })}</tbody>
          </table>
        )}
      </TablaPaginada>
      {actual && <RevisarRostro key={actual.id} persona={actual} lugar={ap.personaPorId.get(actual.id)?.sucursalNombre} cola={{ i: cola.i + 1, n: cola.ids.length }} onSiguiente={siguiente} onCerrar={() => setCola(null)} />}
    </section>
  )
}

function Gente({ at }) {
  const ap = useAsistenciaPro()
  const g = at.ajustesGenerales
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [estado, setEstado] = useState('')
  const [revisar, setRevisar] = useState(null)
  const [borrar, setBorrar] = useState(null)
  const base = ap.personas.filter(p => (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca))
    .map(p => { const q = at.personaPorId.get(String(p.id)); const [e, sub] = estadoDe(q?.bio, g); return { p, q, e, sub } })
  /* Los que esperan a RR.HH. van primero. */
  const lista = base.filter(x => !estado || x.e === estado).sort((a, b) => (b.e === 'revisar') - (a.e === 'revisar'))
  const enRevision = revisar && at.personaPorId.get(String(revisar))
  return (
    <section className="ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={190} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={estado} onCambio={setEstado} ph="Rostro" ancho={230} opciones={[{ valor: '', etiqueta: 'Todos los estados' }, ...Object.entries(ESTADOS).map(([k, x]) => ({ valor: k, etiqueta: `${x.label} (${base.filter(y => y.e === k).length})` }))]} />
      </div>
      <TablaPaginada lista={lista} clave={[busca, regional, estado].join('|')} nombre="colaboradores" nombreUno="colaborador"
        vacio={<Vacio Icono={ScanFace} titulo={estado === 'revisar' ? 'No hay rostros por aprobar' : 'Nadie coincide'} texto={estado === 'revisar' ? 'Todos los rostros nuevos ya fueron revisados.' : 'Prueba con otro estado u otra regional.'} />}>
        {visibles => (
          <table className="as-table ap-tabla ap-simple">
            <thead><tr><th>Colaborador</th><th>Regional</th><th>Rostro</th><th className="ap-simple-acc" aria-label="Acciones" /></tr></thead>
            <tbody>
              {visibles.map(({ p, q, e, sub }) => (
                <tr key={p.id} className={e === 'revisar' ? 'ap-clic' : ''} onClick={() => e === 'revisar' && setRevisar(p.id)}>
                  <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.cargo}`} size={32} /></td>
                  <td>{p.regionalNombre}<small>{p.sucursalNombre}</small></td>
                  <td><Etiqueta tono={ESTADOS[e].tono}>{ESTADOS[e].label}</Etiqueta><small>{sub}</small></td>
                  <td className="ap-simple-acc" onClick={ev => ev.stopPropagation()}>
                    <MenuAcciones items={[
                      e === 'revisar' && { label: 'Revisar su rostro', Icono: ScanFace, onClick: () => setRevisar(p.id) },
                      q?.bio?.reenrolar && { label: 'Aprobar el nuevo registro', Icono: Check, onClick: () => setBorrar({ p, tipo: 'aprobar' }) },
                      q?.bio?.enrolado && !q.bio.reenrolar && { label: 'Pedir que lo registre de nuevo', Icono: RotateCcw, onClick: () => setBorrar({ p, tipo: 'pedir' }) },
                    ].filter(Boolean)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TablaPaginada>

      {enRevision && <RevisarRostro persona={enRevision} lugar={ap.personaPorId.get(enRevision.id)?.sucursalNombre} onCerrar={() => setRevisar(null)} />}
      {/* Borrar un rostro tiene consecuencias: la misma ventana de Asistencia. */}
      {borrar && (
        <ConfirmarEliminar
          titulo={<>¿Borrar el rostro de {borrar.p.name}?</>}
          texto={borrar.tipo === 'pedir'
            ? 'La próxima vez que marque, la app le pedirá registrarlo de nuevo.'
            : 'Pidió registrar su rostro otra vez. Al aprobarlo se borra el que tiene y lo registra de nuevo la próxima vez que marque.'}
          pasos={['Se borra su rostro guardado', 'Le llega un aviso a su app', 'Lo registra de nuevo al marcar']}
          palabra="BORRAR" accion={borrar.tipo === 'pedir' ? 'Borrar su rostro' : 'Aprobar y borrar su rostro'}
          cabeza={<span className="at-elim-caras" aria-hidden="true"><Avatar persona={borrar.p} size={54} /><span className="flecha">→</span><span className="at-elim-cara"><ScanFace size={26} /></span></span>}
          onCerrar={() => setBorrar(null)}
          onConfirmar={() => at.actualizarBio(borrar.p.id, { reenrolar: null, enrolado: null, porAprobar: null, pedidoRegistro: { por: ap.yo.split(' ')[0], fecha: hoyISO() } })} />
      )}
    </section>
  )
}

function Reglas({ at, onRevisar }) {
  const g = at.ajustesGenerales
  const m = g.marcacion
  const pct = Math.round(m.umbral * 100)
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <section className="at-card at-regla-parecido">
        <div className="at-regla-cab">
          <span className="ico"><ScanFace size={18} /></span>
          <div><b>Parecido mínimo del rostro</b><small>Cuánto tiene que parecerse la selfie al rostro registrado.</small></div>
          <span className="valor">{pct} %</span>
        </div>
        <input type="range" className="at-rango" min="60" max="95" step="1" value={pct} onChange={e => at.setAjustesGenerales({ ...g, marcacion: { ...m, umbral: Number(e.target.value) / 100 } })} aria-label="Parecido mínimo del rostro" />
        <div className="at-regla-ext"><span>60 % · menos rechazos</span><span>95 % · más seguro</span></div>
      </section>
      <AprobacionRostro onRevisar={onRevisar} />
      <section className="at-card at-regla-parecido">
        <div className="at-regla-cab">
          <span className="ico"><ShieldCheck size={18} /></span>
          <div><b>Privacidad del rostro</b><small>El sistema no guarda la foto del rostro: guarda una huella en números. La selfie de cada marcación es solo evidencia y se borra sola a los {g.retencionSelfies} días.</small></div>
        </div>
      </section>
    </div>
  )
}

/* La misma pieza de Asistencia › Configuración › Rostro: una pregunta con tres respuestas y, al lado, el Inicio del
   colaborador en vivo. Cambiarla se confirma. */
const MODOS_ROSTRO = [
  { v: 'solo', Icono: Zap, t: 'Queda activo enseguida', sub: 'Puede marcar en el momento. Nadie lo revisa.', pregunta: '¿Activar los rostros enseguida?', ajuste: { on: false } },
  { v: 'marca', Icono: Eye, t: 'RR.HH. lo revisa y puede marcar', sub: 'Sus marcas quedan «Por confirmar».', pregunta: '¿Revisar cada rostro y dejar marcar?', ajuste: { on: true, mientras: 'marca' } },
  { v: 'espera', Icono: Lock, t: 'RR.HH. lo revisa y espera', sub: 'No marca hasta que se apruebe. Más seguro.', pregunta: '¿Revisar cada rostro antes de marcar?', ajuste: { on: true, mientras: 'espera' } },
]
/* El Inicio del colaborador que acaba de registrar su rostro, según cada respuesta (para la confirmación). */
const TEL_MODO = {
  solo: { marcar: true, linea: null },
  marca: { marcar: true, linea: { tono: 'azul', titulo: 'Su rostro está en revisión', texto: 'RR.HH. lo confirma · puede marcar' } },
  espera: { marcar: false, linea: { tono: 'amb', titulo: 'RR.HH. revisa su rostro', texto: 'Cuando lo apruebe, podrá marcar' } },
}
function AprobacionRostro({ onRevisar }) {
  const at = useAsistencia()
  const g = at.ajustesGenerales
  const ar = g.aprobarRostro
  const actual = !ar.on ? 'solo' : ar.mientras === 'espera' ? 'espera' : 'marca'
  const esperan = at.personas.filter(p => rostroPorAprobar(p.bio, g))
  const [cambio, setCambio] = useState(null) // la respuesta elegida, antes de confirmarla
  const h = relojAhora()
  const hora = hhmm(h.getHours() * 60 + h.getMinutes())
  const n = esperan.length

  /* Qué pasa para toda la empresa al pasar de la respuesta actual a la elegida. */
  const efecto = !cambio ? null
    : cambio === 'solo' ? [n ? `Los ${n} que esperan quedan aprobados y sus marcas, normales.` : null, 'Cada rostro nuevo sirve para marcar en el momento, apenas se registra.'].filter(Boolean)
      : [
          actual === 'solo' ? 'Los rostros que ya están quedan aprobados.' : null,
          cambio === 'espera' ? 'Cada rostro nuevo espera a RR.HH. y, mientras, no marca.' : 'Cada rostro nuevo espera a RR.HH. y, mientras, marca «Por confirmar».',
          actual !== 'solo' && n ? `Ya vale para los ${n} que esperan.` : null,
        ].filter(Boolean)

  return (
    <section className="at-card at-ar">
      <div className="at-ar-cab">
        <span className="ico"><UserCheck size={18} /></span>
        <div><b>Aprobación del rostro</b><small>Para que nadie registre un rostro que no es el suyo.</small></div>
        {ar.on && n > 0 && (
          <span className="at-ar-pild">
            <span className="caras" aria-hidden="true">
              {esperan.slice(0, 3).map(p => <Avatar key={p.id} persona={p} size={24} />)}
              {n > 3 && <i>+{n - 3}</i>}
            </span>
            {n} {n === 1 ? 'espera' : 'esperan'}
            <button type="button" onClick={onRevisar}>Revisar</button>
          </span>
        )}
      </div>

      <div className="at-ar-cuerpo">
        <div className="at-ar-preg">
          <span className="q">¿Qué pasa cuando alguien registra su rostro?</span>
          <div className="at-ar-resps una" role="radiogroup" aria-label="Qué pasa cuando alguien registra su rostro">
            {MODOS_ROSTRO.map(({ v, Icono, t, sub }) => (
              <button key={v} type="button" role="radio" aria-checked={actual === v} className={actual === v ? 'on' : ''} onClick={() => actual !== v && setCambio(v)}>
                <span className="e"><Icono size={17} /></span><span><b>{t}</b><small>{sub}</small></span><span className="radio" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        {/* La vista en vivo: el Inicio del celular, con las mismas piezas (franja navy y la línea de estado). */}
        <div className="at-ar-vista" aria-label="Así lo ve el colaborador">
          <span className="at-rotulo-mini">Así lo ve el colaborador</span>
          <div className="at-ar-tel"><div className="at-ar-pan">
            <div className="banda">
              <span><small>Hoy</small><b>{hora}</b><small className="w">{actual === 'espera' ? 'Todavía no puede marcar' : 'Sin marcar'}</small></span>
              {actual !== 'espera' && <span className="bm"><ScanFace size={10} /> Marcar entrada</span>}
            </div>
            {actual !== 'solo' && (
              <div key={actual} className={`lin${actual === 'espera' ? ' amb' : ''}`}>
                <i><ScanFace size={11} /></i>
                <span><b>{actual === 'espera' ? 'RR.HH. revisa su rostro' : 'Su rostro está en revisión'}</b>{actual === 'espera' ? 'Cuando lo apruebe, podrá marcar' : 'RR.HH. lo confirma · puede marcar'}</span>
              </div>
            )}
            <div className="rel" /><div className="rel" />
          </div></div>
          <small className="pie">{actual === 'solo' ? 'Registra su rostro y marca enseguida' : 'Después de registrar su rostro'}</small>
        </div>
      </div>

      {cambio && (
        <ConfirmarRostro tel={TEL_MODO[cambio]} titulo={MODOS_ROSTRO.find(x => x.v === cambio).pregunta} accion="Sí, cambiar" onCerrar={() => setCambio(null)}
          onConfirmar={() => {
            if (cambio === 'solo') esperan.forEach(p => at.resolverRostro(p.id, { aprobar: true, por: at.yo?.name?.split(' ')[0] || 'RR.HH.' }))
            at.setAjustesGenerales({ ...g, aprobarRostro: { ...ar, ...MODOS_ROSTRO.find(x => x.v === cambio).ajuste } }); setCambio(null)
          }}>
          <p className="at-elim-txt">Para toda la empresa. {efecto.join(' ')}</p>
        </ConfirmarRostro>
      )}
    </section>
  )
}

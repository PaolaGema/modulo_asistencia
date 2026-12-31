import { useState } from 'react'
import { Check, X, ChevronRight, Palmtree, Clock, Timer, Repeat, Hourglass, PencilLine, House, Inbox } from 'lucide-react'
import { CapaCel } from '../layout/PanelCel'
import { useProColaborador } from '../../hooks/useProColaborador'
import { useEquipoPro } from '../../hooks/useEquipoPro'
import { useAvisoHE } from '../../hooks/useAvisoHE'
import { fotoDe } from '../../pages/personas/colaboradoresData'
import { avatarUrl } from '../../utils/calendarEvents'
import { TIPOS } from '../../data/asistenciaPro/solicitudes'
import { duracion } from '../../data/asistenciaData'
import { cuandoDe, detalleDe, diasEsperando, reglaAprobacion, avisoLimite } from '../../data/asistenciaPro/textos'

/* ── EL JEFE APRUEBA DESDE SU CELULAR (30 dic 2026) ─────────────────────────────────────────────
   Lo que pidió su equipo y le toca responder a él, con las piezas de Mis solicitudes: la lista, el detalle en dos
   columnas y la ventana de confirmar. Aprobar y rechazar hacen lo mismo que en Asistencia Pro › Por aprobar
   (`ap.aprobar` y `ap.rechazar`); para rechazar hay que decir por qué, y el colaborador lo ve. */

const NAVY = '#0C2D40'
const SOMBRA = 'var(--in-sombra)'
const TITULO = { fontSize: 12.5, fontWeight: 600, color: 'var(--in-texto)', letterSpacing: '-.01em' }
const ICONO = { remoto: House, correccion: PencilLine, vacacion: Palmtree, permiso: Clock, he: Timer, cambio: Repeat, compensacion: Hourglass }
const claveDe = s => (s.remoto ? 'remoto' : s.motivoId === 'm-olvido' ? 'correccion' : s.tipo)
const tipoDe = s => (s.remoto ? 'Trabajo remoto' : s.motivoId === 'm-olvido' ? 'Corrección de marcación' : TIPOS[s.tipo].label)
/* En una línea: a qué hora y cuánto, o lo que pide. */
const resumenDe = (s, ap) => (s.remoto || s.tipo === 'permiso' && !s.porHora ? '' : s.horaIni && s.horaFin ? `${s.horaIni} a ${s.horaFin}` : s.tipo === 'vacacion' ? `${String(s.dias).replace('.', ',')} ${s.dias === 1 ? 'día' : 'días'}` : detalleDe(s, ap))
const esperaDe = s => { const n = diasEsperando(s); return n === 0 ? 'Llegó hoy' : `Espera hace ${n} ${n === 1 ? 'día' : 'días'}` }

function Foto({ persona, size = 30 }) {
  const f = fotoDe(persona) || avatarUrl(persona.name, 80)
  return f ? <img src={f} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
    : <span style={{ width: size, height: size, borderRadius: '50%', background: 'var(--in-pill)', color: 'var(--in-pill-txt)', display: 'grid', placeItems: 'center', fontSize: size * 0.34, fontWeight: 600, flexShrink: 0 }}>{persona.initials}</span>
}

export function ListaPorAprobar({ atras, onAbrir }) {
  const pro = useProColaborador()
  const { porAprobar } = useEquipoPro()
  if (!pro?.yo) return <div>{atras}</div>
  const { ap } = pro
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      {atras}
      <b style={{ ...TITULO, margin: '-2px 2px 0' }}>Por aprobar</b>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', margin: '-5px 2px 2px' }}>Lo que pidió su equipo. Primero, lo que más espera.</span>
      {!porAprobar.length && (
        <div style={{ background: 'var(--in-carta)', borderRadius: 15, boxShadow: SOMBRA, padding: '20px 12px', textAlign: 'center', color: 'var(--in-mute)', fontSize: 7.6, lineHeight: 1.5 }}>
          <Inbox size={20} strokeWidth={1.5} /><b style={{ display: 'block', fontSize: 9.2, color: 'var(--in-texto)', margin: '5px 0 2px' }}>Nada por aprobar</b>
          Cuando alguien de su equipo pida algo, aparecerá aquí.
        </div>
      )}
      {porAprobar.map(s => {
        const p = ap.personaPorId.get(s.colabId), tarda = diasEsperando(s) >= ap.parametros.solicitudes.recordatorioDias
        return (
          <button key={s.id} type="button" onClick={() => onAbrir(s.id)} style={{
            display: 'grid', gridTemplateColumns: '30px 1fr 10px', alignItems: 'center', gap: 9, width: '100%', boxSizing: 'border-box', textAlign: 'left', border: 'none', cursor: 'pointer',
            background: 'var(--in-carta)', borderRadius: 15, padding: '9px 10px', fontFamily: 'inherit', boxShadow: SOMBRA,
          }}>
            <Foto persona={p} />
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: 6.2, fontWeight: 600, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--in-mute)' }}>{tipoDe(s)}</span>
              <b style={{ fontSize: 9.6, fontWeight: 600, color: 'var(--in-texto)', letterSpacing: '-.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</b>
              <span style={{ fontSize: 7.2, color: 'var(--in-mute)' }}>{cuandoDe(s).t}{resumenDe(s, ap) && ` · ${resumenDe(s, ap)}`}</span>
              {tarda && <em style={{ fontStyle: 'normal', fontSize: 6, fontWeight: 700, borderRadius: 99, padding: '2px 7px', marginTop: 3, width: 'fit-content', color: 'var(--tx-ambar)', background: 'var(--tn-ambar)' }}>{esperaDe(s)}</em>}
            </span>
            <ChevronRight size={10} style={{ color: 'var(--in-suave)' }} />
          </button>
        )
      })}
    </div>
  )
}

/* Qué pasa si la aprueba, para la persona que decide. */
function efectoDe(s, ap, nombre) {
  if (s.remoto) return `${nombre} trabaja esos días desde donde esté. Marca igual, con su rostro.`
  if (s.tipo === 'vacacion') { const q = Math.round((ap.saldoVacaciones(s.colabId).enteros - s.dias) * 100) / 100; return `Se descuentan de su saldo: le ${q === 1 ? 'queda 1 día' : `quedan ${String(q).replace('.', ',')} días`}.${q < 0 ? ' No le alcanza.' : ''}` }
  if (s.tipo === 'permiso') return ap.motivoPorId.get(s.motivoId)?.goce === false ? 'Es sin goce de haber: ese tiempo se le descuenta.' : 'No le cuenta falta, atraso ni salida antes en ese tiempo.'
  if (s.tipo === 'he') return 'Se le pagan hasta lo que muestren sus marcaciones.'
  if (s.tipo === 'compensacion') return 'Esas horas se suman a su saldo para usarlas libres.'
  return 'Ese día trabaja y marca con el horario nuevo.'
}

export function DetallePorAprobar({ id, atras, onListo }) {
  const pro = useProColaborador()
  const { porAprobar } = useEquipoPro()
  const avisoHE = useAvisoHE()
  const [accion, setAccion] = useState(null) // 'aprobar' | 'rechazar'
  const s = porAprobar.find(x => x.id === id)
  if (!pro?.yo || !s) return <div>{atras}</div>
  const { ap } = pro
  const p = ap.personaPorId.get(s.colabId), nombre = p.name.split(' ')[0], c = cuandoDe(s), Icono = ICONO[claveDe(s)]
  const falta = reglaAprobacion(ap, s.tipo) === 'ambos'
  const ojo = [s.tipo === 'he' && avisoHE(s.colabId, s.desde, s.minutos, s.id), ['permiso', 'he', 'compensacion'].includes(s.tipo) && avisoLimite(ap, s.desde, 'aprobar')].filter(Boolean).join(' ').trim()
  const datos = [
    [s.hasta && s.hasta !== s.desde ? 'Días' : 'Día', c.t],
    s.horaIni && s.horaFin && ['Horario', `${s.horaIni} a ${s.horaFin}`],
    s.tipo === 'permiso' && !s.remoto ? ['Motivo', ap.motivoPorId.get(s.motivoId)?.nombre || 'Permiso'] : ['he', 'compensacion'].includes(s.tipo) ? ['Horas', duracion(s.minutos)] : s.tipo === 'vacacion' ? ['Pide', resumenDe(s, ap)] : !s.remoto && ['Pide', detalleDe(s, ap)],
    s.despues && ['Cuándo', 'Las pidió después de trabajarlas'],
    s.obs && ['Comentario', s.obs],
    s.adjunto && ['Respaldo', s.adjunto],
    ['Espera', esperaDe(s)],
  ].filter(Boolean)
  const boton = { height: 32, borderRadius: 99, border: 'none', fontFamily: 'inherit', fontSize: 8.6, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }
  const decidir = motivo => {
    if (accion === 'aprobar') ap.aprobar(s.id, '')
    else ap.rechazar(s.id, motivo)
    onListo(accion === 'rechazar' ? `Le avisamos a ${nombre} que no se aprobó.` : falta ? 'Aprobada. Ahora la revisa RR.HH.' : `Aprobada. Le avisamos a ${nombre}.`)
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: '100%' }}>
      {atras}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Foto persona={p} size={34} />
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 6.8, fontWeight: 600, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--in-mute)' }}><Icono size={9} /> {tipoDe(s)}</span>
          <b style={{ ...TITULO, lineHeight: 1.2 }}>{p.name}</b>
          <span style={{ fontSize: 7.2, color: 'var(--in-mute)' }}>{p.cargo}</span>
        </span>
      </div>
      <div style={{ background: 'var(--in-carta)', borderRadius: 15, boxShadow: SOMBRA, overflow: 'hidden' }}>
        {datos.map(([k, v], i) => (
          <div key={k} style={{ display: 'grid', gridTemplateColumns: '34% 1fr', gap: 8, alignItems: 'baseline', padding: '6px 10px', borderTop: i ? '1px solid var(--in-linea)' : 'none' }}>
            <span style={{ fontSize: 7.2, color: 'var(--in-mute)' }}>{k}</span>
            <b style={{ fontSize: 8.4, fontWeight: 500, color: 'var(--in-texto)', overflowWrap: 'anywhere' }}>{v}</b>
          </div>
        ))}
      </div>
      <span style={{ fontSize: 7.4, color: 'var(--in-mute)', lineHeight: 1.5, margin: '0 2px' }}><b style={{ color: 'var(--in-texto)', fontWeight: 600 }}>Si la aprueba:</b> {efectoDe(s, ap, nombre)}{falta ? ' Después la revisa RR.HH.' : ''}</span>
      {ojo && <span style={{ fontSize: 7, lineHeight: 1.5, color: 'var(--tx-ambar)', background: 'var(--tn-ambar)', borderRadius: 10, padding: '7px 9px' }}>{ojo}</span>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
        <button type="button" onClick={() => setAccion('rechazar')} style={{ ...boton, background: 'var(--in-carta)', boxShadow: SOMBRA, color: 'var(--in-rojo)' }}><X size={11} /> Rechazar</button>
        <button type="button" onClick={() => setAccion('aprobar')} style={{ ...boton, background: '#00E091', color: NAVY }}><Check size={11} strokeWidth={2.6} /> Aprobar</button>
      </div>
      {accion && <CapaCel suelta onCerrar={() => setAccion(null)}><Confirmar accion={accion} que={`${tipoDe(s)} de ${p.name}`} cuando={c.t} nombre={nombre} onSi={decidir} onNo={() => setAccion(null)} /></CapaCel>}
    </div>
  )
}

/* La ventana de confirmar del teléfono (la de «¿Cancelar su vacación?»). Rechazar pide el motivo. */
function Confirmar({ accion, que, cuando, nombre, onSi, onNo }) {
  const [motivo, setMotivo] = useState('')
  const no = accion === 'rechazar', listo = !no || motivo.trim().length >= 4
  const titulo = no ? '¿Rechazar la solicitud?' : '¿Aprobar la solicitud?'
  const Icono = no ? X : Check
  const boton = { height: 30, width: '100%', borderRadius: 9, border: 'none', fontFamily: 'inherit', fontSize: 8.2, fontWeight: 600, cursor: 'pointer' }
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40, display: 'grid', placeItems: 'center', padding: 16, fontFamily: 'Poppins, sans-serif' }}>
      <div onClick={onNo} style={{ position: 'absolute', inset: 0, background: 'rgba(12,45,64,.42)' }} />
      <div role="alertdialog" aria-label={titulo} style={{ position: 'relative', width: '100%', maxWidth: 248, boxSizing: 'border-box', background: 'var(--in-carta)', borderRadius: 18, padding: '16px 13px 13px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9, textAlign: 'center', color: 'var(--in-texto)', boxShadow: '0 24px 50px -20px rgba(12,45,64,.7)' }}>
        <span style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', background: no ? 'var(--in-rojo-bg)' : 'var(--tn-verde)', color: no ? 'var(--in-rojo)' : 'var(--tx-verde)' }}><Icono size={17} strokeWidth={2.2} /></span>
        <b style={{ fontSize: 10.5, lineHeight: 1.3, letterSpacing: '-.01em' }}>{titulo}</b>
        <span style={{ fontSize: 7.8, lineHeight: 1.55, color: 'var(--in-mute)' }}>{que}<br />{cuando}</span>
        {no && (
          <label style={{ width: '100%', display: 'grid', gap: 3, textAlign: 'left', fontSize: 7.2, color: 'var(--in-mute)' }}>Motivo
            <input value={motivo} onChange={e => setMotivo(e.target.value)} autoFocus maxLength={120} placeholder={`${nombre} lo verá en su app`}
              style={{ width: '100%', boxSizing: 'border-box', height: 26, padding: '0 9px', borderRadius: 10, border: 'none', background: 'var(--in-fondo)', fontFamily: 'inherit', fontSize: 8.4, color: 'var(--in-texto)', outline: 'none' }} />
          </label>
        )}
        <div style={{ display: 'grid', gap: 6, width: '100%', marginTop: 2 }}>
          <button type="button" disabled={!listo} onClick={() => onSi(motivo.trim())} style={{ ...boton, ...(!listo ? { background: 'var(--in-plomo)', color: 'var(--in-suave)', cursor: 'default' } : no ? { background: '#D92D20', color: '#fff' } : { background: '#00E091', color: NAVY }) }}>{no ? 'Sí, rechazar' : 'Sí, aprobar'}</button>
          <button type="button" onClick={onNo} style={{ ...boton, background: 'var(--in-carta)', color: 'var(--in-texto)', boxShadow: 'inset 0 0 0 1.2px var(--in-campo)' }}>Volver</button>
        </div>
      </div>
    </div>
  )
}

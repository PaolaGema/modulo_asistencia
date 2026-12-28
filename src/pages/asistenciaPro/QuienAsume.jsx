import { useState } from 'react'
import { Handshake, Plus, Trash2 } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtHHMM } from '../../data/asistenciaPro/motor'
import { asumeAForma, asumeDe, asumeListo, nombreCliente, repartir, sumaPct, textoAsume } from '../../data/asistenciaPro/clientes'
import { Modal, Campo, Numero, Pestanas, PersonaCelda, ConfirmarAccionModal } from './comunes'

/* ── ¿QUIÉN ASUME ESTAS HORAS? ─────────────────────────────────────────────────────────────────
   La empresa, un cliente, o compartido entre uno o varios clientes y la empresa. Lo llena quien registra,
   convierte o revisa las horas extra (su jefe o RR.HH.); el colaborador no lo ve. Los clientes y su parte de
   siempre están en Parámetros › Horas extra. Se escribe el porcentaje o las horas, y lo otro se calcula. */

const leer = t => { const [h, m] = String(t).split(':').map(Number); return (h || 0) * 60 + (m || 0) }
const dos = n => Math.round(n * 100) / 100

/* Un cliente del reparto: quién, su porcentaje y sus horas. `tope` = lo que dejan libre los demás. */
function Parte({ parte, minutos, suyos, tope, opciones, onCambio, onQuitar, parteDe }) {
  const [txt, setTxt] = useState(null) // las horas mientras se escriben
  const ponPct = p => onCambio({ ...parte, pct: p === '' ? '' : Math.min(tope, p) })
  const ponHoras = t => { setTxt(t); ponPct(dos(leer(t) / minutos * 100)) }
  return (
    <div className="ap-parte">
      <Desplegable valor={parte.clienteId} onCambio={id => onCambio({ clienteId: id, pct: Math.min(tope, parteDe(id)) })} placeholder="Elige el cliente" ariaLabel="Cliente que asume" opciones={opciones} />
      <Numero valor={parte.pct} onCambio={ponPct} unidad="%" paso={5} aria="parte del cliente" />
      <input className="pl-input" disabled={!minutos} aria-label="Horas que asume (hh:mm)" value={txt ?? (minutos ? fmtHHMM(suyos) : '')} onChange={e => ponHoras(e.target.value)} onBlur={() => setTxt(null)} placeholder="01:00" />
      {onQuitar && <button type="button" className="ap-cliente-quitar" title="Quitar este cliente" aria-label="Quitar este cliente" onClick={onQuitar}><Trash2 size={15} /></button>}
    </div>
  )
}

export default function QuienAsume({ valor: v, onCambio, minutos }) {
  const { parametros } = useAsistenciaPro()
  const lista = parametros.clientes.lista
  const parteDe = id => { const p = lista.find(c => c.id === id)?.pct; return p < 100 ? p : 50 }
  const r = repartir(minutos, { partes: v.partes })
  const poner = partes => onCambio({ ...v, partes })
  const libre = dos(100 - sumaPct(v.partes))
  /* Cada cliente, una vez. Uno que ya salió de la lista sigue apareciendo en las horas que lo tenían. */
  const opcionesDe = x => {
    const otros = new Set(v.modo === 'compartido' ? v.partes.filter(y => y !== x).map(y => y.clienteId) : [])
    return [...lista.filter(c => !otros.has(c.id)).map(c => ({ valor: c.id, etiqueta: c.nombre })), ...(x.clienteId && !lista.some(c => c.id === x.clienteId) ? [{ valor: x.clienteId, etiqueta: nombreCliente(x, lista) }] : [])]
  }
  const cambiarModo = modo => {
    const [a, ...resto] = v.partes
    onCambio({ modo, partes: modo === 'compartido' ? [{ ...a, pct: Math.min(dos(100 - sumaPct(resto)), a.pct < 100 ? a.pct : parteDe(a.clienteId)) }, ...resto] : v.partes })
  }
  return (
    <>
      <p className="ap-modal-sec" style={{ marginTop: 16 }}>¿Quién asume estas horas?</p>
      <div><Pestanas valor={v.modo} onCambio={cambiarModo} aria="Quién asume" items={[['empresa', 'La empresa'], ['cliente', 'Un cliente'], ['compartido', 'Compartido']]} /></div>
      {v.modo === 'cliente' && (
        <div className="ap-form" style={{ marginTop: 12 }}>
          <Campo label="Cliente"><Desplegable valor={v.partes[0].clienteId} onCambio={id => poner([{ clienteId: id, pct: parteDe(id) }])} placeholder="Elige el cliente" ariaLabel="Cliente que asume" opciones={opcionesDe(v.partes[0])} /></Campo>
        </div>
      )}
      {v.modo === 'compartido' && (
        <>
          <div className="ap-partes">
            <div className="ap-parte ap-parte-cab" aria-hidden="true"><span>Cliente</span><span>Su parte</span><span>O sus horas</span></div>
            {v.partes.map((x, i) => (
              <Parte key={i} parte={x} minutos={minutos} suyos={r.partes[i]} tope={dos(libre + (+x.pct || 0))} opciones={opcionesDe(x)} parteDe={parteDe}
                onCambio={n => poner(v.partes.map((y, k) => (k === i ? n : y)))} onQuitar={v.partes.length > 1 ? () => poner(v.partes.filter((_, k) => k !== i)) : null} />
            ))}
            {v.partes.length < lista.length && <button type="button" className="ap-parte-mas" disabled={libre <= 0} title={libre <= 0 ? 'Entre todos ya asumen el 100 %: baja la parte de alguno' : undefined} onClick={() => poner([...v.partes, { clienteId: '', pct: Math.min(libre, 50) }])}><Plus size={14} /> Agregar otro cliente</button>}
          </div>
          {minutos > 0 && (
            <div className="ap-saldo" style={{ marginTop: 12 }}>
              <span>{v.partes.length > 1 ? 'Los clientes' : 'El cliente'}<strong>{fmtHHMM(r.clientes)} h</strong></span>
              <span>La empresa<strong>{fmtHHMM(r.empresa)} h</strong></span>
              <span>Al colaborador se le pagan<strong>{fmtHHMM(minutos)} h</strong></span>
            </div>
          )}
        </>
      )}
    </>
  )
}

/* Cambiarlo en horas extra ya pedidas: las que llegan del celular, o las que se registraron sin cliente. */
export function CambiarAsume({ s, onCerrar }) {
  const ap = useAsistenciaPro()
  const lista = ap.parametros.clientes.lista
  const p = ap.personaPorId.get(s.colabId)
  const [v, setV] = useState(() => asumeAForma(s.asume))
  const [confirmar, setConfirmar] = useState(false)
  const nuevo = asumeListo(v) ? asumeDe(v, lista) : null
  const firma = a => (a ? asumeAForma(a).partes.map(x => `${x.clienteId}:${x.pct}`).join('|') : '')
  const igual = firma(nuevo) === firma(s.asume)
  return (
    <Modal titulo="Quién asume las horas" Icono={Handshake} onCerrar={onCerrar} ancho={560}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!asumeListo(v) || igual} onClick={() => setConfirmar(true)}>Guardar</button></>}>
      {p && <PersonaCelda persona={p} sub={`${fmtHHMM(s.minutos)} h extra · ${s.desde.split('-').reverse().join('/')}`} />}
      <QuienAsume valor={v} onCambio={setV} minutos={s.minutos} />
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Handshake} zIndex={1100} titulo="¿Cambiar quién asume las horas?"
          descripcion={`${textoAsume(nuevo, s.minutos, lista)}. A ${p?.name || 'la persona'} se le pagan igual. Queda en el historial con tu nombre.`}
          textoConfirmar="Sí, cambiar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { ap.asignarAsume(s, nuevo); onCerrar() }} />
      )}
    </Modal>
  )
}

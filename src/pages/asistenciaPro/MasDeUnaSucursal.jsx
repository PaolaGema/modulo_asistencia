import { useMemo, useState } from 'react'
import { Plus, Pencil, MapPin, X } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useAsistencia } from '../../context/AsistenciaContext'
import { hoyPro, coincide } from '../../data/asistenciaPro/util'
import { terminada, vale, textoCuando } from '../../data/asistenciaPro/sucursalesExtra'
import { Buscador, Filtro, Modal, Campo, PersonaCelda, MenuAcciones, Vacio, TablaPaginada, ConfirmarAccionModal } from './comunes'

/* ── GRUPOS Y ASIGNACIÓN › SUCURSALES POR PERSONA (31 dic 2026) ──
   Dónde marca es una asignación de la persona, como su horario. Solo aparecen las excepciones: un gerente que recorre
   varias, una cobertura de unos días. Los demás marcan en la sucursal de su ficha. Lo que ya terminó sale solo. */
export default function MasDeUnaSucursal() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [editar, setEditar] = useState(null) // { persona } o { nuevo: true }
  const [quitar, setQuitar] = useState(null)
  const nombre = id => ap.sucursalPorId.get(id)?.nombre
  const filas = ap.personas.map(p => ({ p, x: ap.sucursalesExtra[p.id] })).filter(({ p, x }) => x && !terminada(x, hoy) && (!regional || p.regionalId === regional) && coincide(`${p.name} ${p.codigo}`, busca))
  return (
    <section className="ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <div className="ap-barra-der"><button type="button" className="pl-btn-new" onClick={() => setEditar({ nuevo: true })}><Plus size={15} /> Agregar colaborador</button></div>
      </div>
      <p className="ap-resultado" style={{ marginTop: 0 }}>Solo quienes marcan en otra sucursal además de la suya.</p>
      <TablaPaginada lista={filas} clave={`${busca}|${regional}`} nombre="colaboradores" nombreUno="colaborador"
        vacio={<Vacio Icono={MapPin} titulo={busca || regional ? 'Nadie con ese filtro' : 'Todos marcan solo en su sucursal'} texto="Agrega a quien trabaja en varias, siempre o por unos días." />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Colaborador</th><th>Su sucursal</th><th>También marca en</th><th>Hasta cuándo</th><th /></tr></thead>
          <tbody>{visibles.map(({ p, x }) => {
            const otras = x.sucursales.map(nombre).filter(Boolean)
            return (
              <tr key={p.id} className="ap-clic" onClick={() => setEditar({ persona: p })}>
                <td><PersonaCelda persona={p} sub={`${p.cargo} · ${p.codigo}`} /></td>
                <td>{p.sucursalNombre}</td>
                <td title={otras.join(', ')}><strong>{x.todas ? 'Todas las sucursales' : otras.length > 2 ? `${otras[0]} y ${otras.length - 1} más` : otras.join(' y ')}</strong></td>
                <td className="dc-muted">{textoCuando(x)}{!vale(x, hoy) && <small style={{ display: 'block' }}>Todavía no empieza</small>}</td>
                <td onClick={e => e.stopPropagation()} style={{ width: 44 }}><MenuAcciones items={[
                  { label: 'Editar', Icono: Pencil, onClick: () => setEditar({ persona: p }) },
                  { label: 'Que marque solo en la suya', Icono: X, peligro: true, onClick: () => setQuitar(p) },
                ]} /></td>
              </tr>
            )
          })}</tbody>
        </table>}
      </TablaPaginada>
      {editar && <DondePuedeMarcar persona={editar.persona} onCerrar={() => setEditar(null)} />}
      {quitar && (
        <ConfirmarAccionModal tono="peligro" icono={MapPin} titulo={`¿Que ${quitar.name} marque solo en ${quitar.sucursalNombre}?`}
          descripcion="Desde ahora no podrá marcar en las otras con el celular ni la web. Lo que ya marcó se conserva."
          textoConfirmar="Sí, solo en la suya" onCancelar={() => setQuitar(null)} onConfirmar={() => { ap.asignarSucursales(quitar.id, null); setQuitar(null) }} />
      )}
    </section>
  )
}

/* La ventana: a qué otras sucursales y hasta cuándo. También se abre desde Horario por persona › ⋯. */
export function DondePuedeMarcar({ persona, onCerrar }) {
  const ap = useAsistenciaPro()
  const { geocercas } = useAsistencia()
  const hoy = hoyPro()
  const [colabId, setColabId] = useState(persona?.id || '')
  const p = persona || ap.personaPorId.get(colabId)
  const guardada = persona && ap.sucursalesExtra[persona.id]
  const antes = guardada && !terminada(guardada, hoy) ? guardada : null
  const [todas, setTodas] = useState(!!antes?.todas)
  const [ids, setIds] = useState(antes?.sucursales || [])
  const [dias, setDias] = useState(!!antes?.hasta)
  const [desde, setDesde] = useState(antes?.desde || hoy)
  const [hasta, setHasta] = useState(antes?.hasta || hoy)
  const [confirmar, setConfirmar] = useState(false)
  const nombre = id => ap.sucursalPorId.get(id)?.nombre
  const libres = useMemo(() => ap.sucursales.filter(s => s.id !== p?.sucursalId && !ids.includes(s.id)), [ap.sucursales, p, ids])
  const elegidas = todas ? ap.sucursales.filter(s => s.id !== p?.sucursalId).map(s => s.id) : ids.filter(id => id !== p?.sucursalId)
  const sinPunto = elegidas.filter(id => !geocercas[id]).map(nombre)
  const datos = { todas, sucursales: todas ? [] : elegidas, desde: dias ? desde : null, hasta: dias ? hasta : null }
  const listo = p && elegidas.length && (!dias || (desde && hasta && hasta >= desde && hasta >= hoy)) && JSON.stringify(datos) !== JSON.stringify(antes)
  const opcion = (on, onClick, titulo, sub) => <button type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={onClick}><i aria-hidden="true" /><span><b>{titulo}</b>{sub}</span></button>
  return (
    <Modal titulo={p ? `Dónde marca ${p.name}` : 'Marcar en más de una sucursal'} Icono={MapPin} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>Guardar</button></>}>
      {!persona && <Campo label="Colaborador"><Desplegable conBuscador valor={colabId} onCambio={setColabId} placeholder="Elige al colaborador" ariaLabel="Colaborador" opciones={ap.personas.filter(x => !ap.sucursalesExtra[x.id] || terminada(ap.sucursalesExtra[x.id], hoy)).map(x => ({ valor: x.id, etiqueta: x.name, persona: x, sub: `${x.codigo} · ${x.sucursalNombre}` }))} /></Campo>}
      {p && <p className="dc-muted" style={{ fontSize: 13, margin: persona ? 0 : '12px 0 0' }}>Siempre puede marcar en su sucursal: <b>{p.sucursalNombre}</b>.</p>}
      <div className="cfg-campo ap-campo" style={{ marginTop: 16 }}><span>También puede marcar en</span>
        <div className="at-elegir-dos" role="radiogroup" aria-label="También puede marcar en">
          {opcion(!todas, () => setTodas(false), 'Algunas sucursales', 'Las que elijas')}
          {opcion(todas, () => setTodas(true), 'Todas', 'También las nuevas')}
        </div>
      </div>
      {!todas && (
        <div className="ap-varios" style={{ marginTop: 12 }}>
          <Desplegable valor="" onCambio={id => setIds(v => [...v, id])} placeholder="Agregar una sucursal" ariaLabel="Agregar una sucursal" opciones={libres.map(s => ({ valor: s.id, etiqueta: s.nombre }))} />
          {elegidas.length > 0 && <div className="ap-suc-chips">{elegidas.map(id => <span key={id}>{nombre(id)}<button type="button" aria-label={`Quitar ${nombre(id)}`} onClick={() => setIds(v => v.filter(x => x !== id))}><X size={13} /></button></span>)}</div>}
        </div>
      )}
      <div className="cfg-campo ap-campo" style={{ marginTop: 16 }}><span>¿Hasta cuándo?</span>
        <div className="at-elegir-dos" role="radiogroup" aria-label="Hasta cuándo">
          {opcion(!dias, () => setDias(false), 'Siempre', 'Hasta que lo quites')}
          {opcion(dias, () => setDias(true), 'Solo unos días', 'Se quita solo')}
        </div>
      </div>
      {dias && (
        <div className="ap-form" style={{ marginTop: 12 }}>
          <Campo label="Desde"><SelectorFecha valor={desde} onCambio={v => { setDesde(v); if (hasta < v) setHasta(v) }} obligatorio /></Campo>
          <Campo label="Hasta"><SelectorFecha valor={hasta} min={desde} onCambio={setHasta} obligatorio /></Campo>
        </div>
      )}
      {sinPunto.length > 0 && <div className="ap-aviso" style={{ marginTop: 14 }}><p>{sinPunto.join(', ')} todavía no {sinPunto.length === 1 ? 'tiene' : 'tienen'} su punto en el mapa: ahí no podrá marcar con el celular ni la web. Se pone en Puntos de marcación.</p></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={MapPin} zIndex={1100} titulo={`¿Guardar dónde marca ${p.name}?`}
          descripcion={`Además de ${p.sucursalNombre}, podrá marcar en ${todas ? 'todas las sucursales' : elegidas.map(nombre).join(', ')}. ${dias ? `${textoCuando(datos)}; después vuelve a marcar solo en la suya.` : 'Vale hasta que lo quites.'}`}
          textoConfirmar="Sí, guardar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { ap.asignarSucursales(p.id, datos); onCerrar() }} />
      )}
    </Modal>
  )
}

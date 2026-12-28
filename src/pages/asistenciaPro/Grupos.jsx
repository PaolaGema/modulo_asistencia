import { useMemo, useState } from 'react'
import { Plus, Pencil, Users, UserCog, X, CalendarClock, Undo2 } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { horariosPara, valeEn, textoPasan } from '../../data/asistenciaPro/horarios'
import { sumarDias } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro, nuevoId } from '../../data/asistenciaPro/util'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { Cabecera, Buscador, Filtro, Carpeta, Modal, Campo, PersonaCelda, MenuAcciones, Etiqueta, Vacio, TablaPaginada, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › GRUPOS Y ASIGNACIÓN ──────────────────────────────────────────────────────
   Dos formas de decir qué horario tiene cada colaborador:
     · por GRUPO: un conjunto de colaboradores que comparte horario (los administrativos de una
       regional). Se le asigna un horario desde una fecha; cambiarlo es agregar una asignación
       nueva, así lo anterior queda para los períodos pasados;
     · INDIVIDUAL: un horario solo para una persona, que manda sobre el de su grupo.
   Lo de un solo día (cambiar un turno, dar el día libre) va en Programación. */

export default function Grupos() {
  const [vista, setVista] = useState('grupos')
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Grupos y asignación" sub="Quién trabaja con qué horario, desde cuándo." />
        <Carpeta valor={vista} onCambio={setVista} items={[['grupos', 'Grupos'], ['individual', 'Asignación individual']]} aria="Grupos o asignación individual">
          {vista === 'grupos' ? <VistaGrupos /> : <VistaIndividual />}
        </Carpeta>
      </div>
    </div>
  )
}

function VistaGrupos() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [regional, setRegional] = useState('')
  const [editar, setEditar] = useState(null)
  const lista = ap.grupos.filter(g => !regional || g.regionalId === regional)
  const vigenteDe = g => [...g.asignaciones].reverse().find(a => a.desde <= hoy && (!a.hasta || a.hasta >= hoy))

  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <div className="ap-barra-der"><button type="button" className="pl-btn-new" onClick={() => setEditar({ nuevo: true })}><Plus size={15} /> Nuevo grupo</button></div>
      </div>
      <TablaPaginada lista={lista} clave={regional} nombre="grupos" nombreUno="grupo" vacio={<Vacio Icono={Users} titulo="No hay grupos en esa regional" />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Grupo</th><th>Regional</th><th className="num">Colaboradores</th><th>Horario de hoy</th><th>Desde</th><th>Próximo cambio</th><th /></tr></thead>
          <tbody>
            {visibles.map(g => {
              const v = vigenteDe(g), h = v && ap.horarioPorId.get(v.horarioId)
              const prox = g.asignaciones.find(a => a.desde > hoy)
              return (
                <tr key={g.id} className="ap-clic" onClick={() => setEditar(g)}>
                  <td><strong>{g.nombre}</strong></td>
                  <td>{ap.regionalPorId.get(g.regionalId)?.nombre || '—'}</td>
                  <td className="num">{g.miembros.length}</td>
                  <td>{h ? <><span className="ap-codigo">{h.codigo}</span> {h.nombre}</> : <span className="dc-muted">Sin horario</span>}</td>
                  <td>{v ? fmtFecha(v.desde) : '—'}</td>
                  <td>{prox ? `${ap.horarioPorId.get(prox.horarioId)?.codigo} desde ${fmtFecha(prox.desde)}` : <span className="dc-muted">—</span>}</td>
                  <td onClick={e => e.stopPropagation()} style={{ width: 44 }}><MenuAcciones items={[{ label: 'Editar', Icono: Pencil, onClick: () => setEditar(g) }]} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>}
      </TablaPaginada>
      </section>
      {editar && <EditarGrupo grupo={editar.nuevo ? null : editar} onCerrar={() => setEditar(null)} />}
    </>
  )
}

function EditarGrupo({ grupo, onCerrar }) {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [nombre, setNombre] = useState(grupo?.nombre || '')
  const [regionalId, setRegionalId] = useState(grupo?.regionalId || ap.regionales[0]?.id)
  const [miembros, setMiembros] = useState(grupo?.miembros || [])
  const [asignaciones, setAsignaciones] = useState(grupo?.asignaciones || [])
  const [nueva, setNueva] = useState({ horarioId: '', desde: hoy })
  const [confirmar, setConfirmar] = useState(false)

  /* Una persona está en un solo grupo: las de otro grupo aparecen con el suyo al lado, y pasarla
     aquí la saca de allá. */
  const candidatos = ap.personas.filter(p => p.regionalId === regionalId && !miembros.includes(p.id))
  const activos = horariosPara(ap.horarios, regionalId)
  // Al cambiar el grupo de regional, su horario puede no valer ahí.
  const fuera = asignaciones.filter(a => !a.hasta || a.hasta >= hoy).map(a => ap.horarioPorId.get(a.horarioId)).find(h => h && !valeEn(h, regionalId))
  const agregarAsig = () => {
    if (!nueva.horarioId) return
    // La asignación anterior termina el día antes de la nueva.
    const antes = asignaciones.map(a => (!a.hasta || a.hasta >= nueva.desde) && a.desde < nueva.desde ? { ...a, hasta: sumarDias(nueva.desde, -1) } : a).filter(a => a.desde < nueva.desde)
    setAsignaciones([...antes, { id: nuevoId('a'), horarioId: nueva.horarioId, desde: nueva.desde, hasta: null }])
    setNueva({ horarioId: '', desde: hoy })
  }
  const ultimo = ap.horarioPorId.get(asignaciones[asignaciones.length - 1]?.horarioId)
  const listo = nombre.trim() && asignaciones.length && !fuera

  const guardar = () => {
    const id = grupo?.id || nuevoId('g')
    ap.guardarGrupos(prev => {
      const sinEllos = prev.map(g => (g.id === id ? g : { ...g, miembros: g.miembros.filter(m => !miembros.includes(m)) }))
      const nuevo = { id, nombre: nombre.trim(), regionalId, miembros, asignaciones }
      return sinEllos.some(g => g.id === id) ? sinEllos.map(g => (g.id === id ? nuevo : g)) : [...sinEllos, nuevo]
    })
    onCerrar()
  }

  return (
    <Modal titulo={grupo ? `Editar ${grupo.nombre}` : 'Nuevo grupo'} Icono={Users} onCerrar={onCerrar} ancho={640}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{grupo ? 'Guardar cambios' : 'Crear grupo'}</button></>}>
      <div className="ap-form">
        <Campo label="Nombre del grupo"><input className="pl-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Administrativos Oriente" /></Campo>
        <Campo label="Regional" ancho={200}><Desplegable valor={regionalId} onCambio={v => { setRegionalId(v); setMiembros([]); setNueva(n => ({ ...n, horarioId: '' })) }} opciones={ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))} ariaLabel="Regional" /></Campo>
      </div>

      <p className="ap-modal-sec" style={{ marginTop: 18 }}>Horario del grupo</p>
      {asignaciones.length ? (
        <TablaPaginada lista={asignaciones} nombre="horarios" nombreUno="horario">
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Horario</th><th>Desde</th><th>Hasta</th></tr></thead>
          <tbody>{visibles.map(a => <tr key={a.id}><td><span className="ap-codigo">{ap.horarioPorId.get(a.horarioId)?.codigo}</span> {ap.horarioPorId.get(a.horarioId)?.nombre}</td><td>{fmtFecha(a.desde)}</td><td>{a.hasta ? fmtFecha(a.hasta) : 'Sin fecha de fin'}</td></tr>)}</tbody>
        </table>}
        </TablaPaginada>
      ) : <p className="dc-muted" style={{ fontSize: 12.5 }}>Todavía sin horario.</p>}
      <div className="ap-form" style={{ alignItems: 'flex-end' }}>
        <Campo label={asignaciones.length ? 'Cambiar a' : 'Horario'}><Desplegable valor={nueva.horarioId} onCambio={v => setNueva(n => ({ ...n, horarioId: v }))} opciones={activos.map(h => ({ valor: h.id, etiqueta: `${h.codigo} · ${h.nombre}` }))} placeholder="Elige un horario" ariaLabel="Horario" /></Campo>
        <Campo label="Desde" ancho={150}><SelectorFecha valor={nueva.desde} onCambio={v => setNueva(n => ({ ...n, desde: v }))} obligatorio /></Campo>
        <button type="button" className="dc-btn" style={{ height: 36 }} disabled={!nueva.horarioId} onClick={agregarAsig}><CalendarClock size={14} /> Asignar</button>
      </div>

      {fuera && <div className="ap-aviso" style={{ marginTop: 12 }}><p>«{fuera.nombre}» no vale en {ap.regionalPorId.get(regionalId)?.nombre}. Asigna otro horario desde hoy.</p></div>}

      <p className="ap-modal-sec" style={{ marginTop: 18 }}>Colaboradores ({miembros.length})</p>
      <div className="ap-chips" style={{ marginBottom: 10 }}>
        {miembros.map(id => { const p = ap.personaPorId.get(id); return p && <span key={id} className="ap-miembro">{p.name}<button type="button" aria-label={`Quitar a ${p.name}`} onClick={() => setMiembros(m => m.filter(x => x !== id))}><X size={12} /></button></span> })}
        {!miembros.length && <span className="dc-muted" style={{ fontSize: 12.5 }}>Nadie todavía.</span>}
      </div>
      <Desplegable valor="" onCambio={v => setMiembros(m => [...m, v])} placeholder="Agregar colaborador…" ariaLabel="Agregar colaborador" conBuscador
        opciones={candidatos.map(p => ({ valor: p.id, etiqueta: p.name, persona: p, sub: `${p.cargo}${ap.grupoDe.get(p.id) && ap.grupoDe.get(p.id).id !== grupo?.id ? ` · hoy en ${ap.grupoDe.get(p.id).nombre}` : ''}` }))} />

      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Users} zIndex={1100}
          titulo={grupo ? `¿Guardar «${nombre}»?` : `¿Crear «${nombre}»?`}
          descripcion={`${miembros.length} colaboradores trabajarán con el horario del grupo desde las fechas indicadas. Quien estaba en otro grupo sale de ese.${textoPasan(ultimo, miembros.map(id => ap.personaPorId.get(id)), ap.parametros.generales)}`}
          textoConfirmar={grupo ? 'Sí, guardar' : 'Sí, crear'}
          onCancelar={() => setConfirmar(false)} onConfirmar={guardar} />
      )}
    </Modal>
  )
}

function VistaIndividual() {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [origen, setOrigen] = useState('')
  const [asignar, setAsignar] = useState(null)
  const [quitar, setQuitar] = useState(null)

  const filas = useMemo(() => ap.personas.map(p => ({ p, prog: ap.programacionDe(p.id, hoy) }))
    .filter(({ p, prog }) => (!regional || p.regionalId === regional) && (!origen || (origen === 'sin' ? !prog.origen : prog.origen === origen)) && `${p.name} ${p.codigo}`.toLowerCase().includes(busca.toLowerCase())), [ap, hoy, busca, regional, origen])

  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={origen} onCambio={setOrigen} ph="De dónde sale" opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'grupo', etiqueta: 'Del grupo' }, { valor: 'individual', etiqueta: 'Individual' }, { valor: 'sin', etiqueta: 'Sin horario' }]} />
      </div>
      <TablaPaginada lista={filas} clave={`${busca}|${regional}|${origen}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio Icono={Users} titulo="Nadie con ese filtro" />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Colaborador</th><th>Regional</th><th>Grupo</th><th>Horario de hoy</th><th>Sale de</th><th /></tr></thead>
          <tbody>
            {visibles.map(({ p, prog }) => {
              const ind = (ap.individuales[p.id] || []).find(a => a.desde <= hoy && (!a.hasta || a.hasta >= hoy))
              return (
                <tr key={p.id}>
                  <td><PersonaCelda persona={p} sub={`${p.cargo} · ${p.codigo}`} /></td>
                  <td>{p.regionalNombre}</td>
                  <td>{ap.grupoDe.get(p.id)?.nombre || <span className="dc-muted">—</span>}</td>
                  <td>{prog.horario ? <><span className="ap-codigo">{prog.horario.codigo}</span> {prog.horario.nombre}</> : <span className="dc-muted">Sin horario</span>}</td>
                  <td>{prog.origen === 'individual' ? <Etiqueta tono="violeta">Individual</Etiqueta> : prog.origen === 'grupo' ? <Etiqueta tono="gris">Grupo</Etiqueta> : prog.origen === 'reprogramado' ? <Etiqueta tono="azul">Reprogramado hoy</Etiqueta> : <Etiqueta tono="rojo">Sin horario</Etiqueta>}</td>
                  <td style={{ width: 44 }}>
                    <MenuAcciones items={[
                      { label: 'Asignar horario individual', Icono: UserCog, onClick: () => setAsignar(p) },
                      ind && { label: 'Volver al horario del grupo', Icono: Undo2, onClick: () => setQuitar(p), disabled: !ap.grupoDe.get(p.id), titulo: ap.grupoDe.get(p.id) ? undefined : 'No está en ningún grupo' },
                    ]} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>}
      </TablaPaginada>
      </section>
      {asignar && <AsignarIndividual persona={asignar} onCerrar={() => setAsignar(null)} />}
      {quitar && (
        <ConfirmarAccionModal tono="normal" icono={Undo2}
          titulo={`¿Volver ${quitar.name} al horario del grupo?`}
          descripcion={`Desde hoy trabaja con el horario de ${ap.grupoDe.get(quitar.id)?.nombre}. Lo de días pasados no cambia.`}
          textoConfirmar="Sí, volver al grupo" onCancelar={() => setQuitar(null)}
          onConfirmar={() => {
            const ayer = sumarDias(hoy, -1)
            ap.setIndividuales(prev => ({ ...prev, [quitar.id]: (prev[quitar.id] || []).filter(a => a.desde < hoy).map(a => (!a.hasta || a.hasta >= hoy ? { ...a, hasta: ayer } : a)) }))
            setQuitar(null)
          }} />
      )}
    </>
  )
}

function AsignarIndividual({ persona, onCerrar }) {
  const ap = useAsistenciaPro()
  const hoy = hoyPro()
  const [horarioId, setHorarioId] = useState('')
  const [desde, setDesde] = useState(hoy)
  const [hasta, setHasta] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  const h = ap.horarioPorId.get(horarioId)
  const cerrada = ap.fechaCerrada(desde, persona.regionalId)
  return (
    <Modal titulo="Horario individual" Icono={UserCog} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!horarioId || cerrada || (hasta && hasta < desde)} onClick={() => setConfirmar(true)}>Asignar</button></>}>
      <PersonaCelda persona={persona} sub={`${persona.cargo} · ${ap.grupoDe.get(persona.id)?.nombre || 'Sin grupo'}`} />
      <div className="ap-form" style={{ marginTop: 16 }}>
        <Campo label="Horario"><Desplegable valor={horarioId} onCambio={setHorarioId} placeholder="Elige un horario" ariaLabel="Horario" opciones={horariosPara(ap.horarios, persona.regionalId).map(x => ({ valor: x.id, etiqueta: `${x.codigo} · ${x.nombre}` }))} /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Desde"><SelectorFecha valor={desde} onCambio={setDesde} obligatorio /></Campo>
        <Campo label="Hasta" ayuda="Vacío: sin fecha de fin"><SelectorFecha valor={hasta} onCambio={setHasta} /></Campo>
      </div>
      {cerrada && <div className="ap-aviso" style={{ marginTop: 12 }}><p>Esa fecha está en un período cerrado. Elige una fecha posterior o reabre el período.</p></div>}
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={UserCog} zIndex={1100}
          titulo={`¿Asignar ${h?.codigo} a ${persona.name}?`}
          descripcion={`Desde el ${fmtFecha(desde)}${hasta ? ` hasta el ${fmtFecha(hasta)}` : ''} trabaja con «${h?.nombre}» en vez del horario de su grupo.${textoPasan(h, [persona], ap.parametros.generales)}`}
          textoConfirmar="Sí, asignar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => { ap.setIndividuales(prev => ({ ...prev, [persona.id]: [...(prev[persona.id] || []), { id: nuevoId('i'), horarioId, desde, hasta: hasta || null }] })); onCerrar() }} />
      )}
    </Modal>
  )
}

import { useState } from 'react'
import { Plus, Trash2, CalendarDays, PartyPopper } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, nuevoId } from '../../data/asistenciaPro/util'
import { periodoDeMes } from '../../data/asistenciaPro/semilla'
import { Cabecera, Pestanas, Modal, Campo, Etiqueta, MenuAcciones, EstadoProceso, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › PERÍODOS Y FERIADOS ──────────────────────────────────────────────────────
   Los períodos de procesamiento (cada uno lleva el nombre del mes de la planilla y cubre el mes
   anterior: «Noviembre 2026» = 01/10 – 31/10) y los feriados, fijos (se repiten cada año) y
   ocasionales (los de fecha móvil y los departamentales, que valen solo en su regional). */

export default function Calendario() {
  const [vista, setVista] = useState('periodos')
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Períodos y feriados" sub="Qué fechas se procesan juntas y qué días no se trabaja." />
        <Pestanas valor={vista} onCambio={setVista} items={[['periodos', 'Períodos'], ['feriados', 'Feriados']]} />
        {vista === 'periodos' ? <Periodos /> : <Feriados />}
      </div>
    </div>
  )
}

function Periodos() {
  const ap = useAsistenciaPro()
  const [confirmar, setConfirmar] = useState(null)
  const orden = [...ap.periodos].sort((a, b) => b.inicio.localeCompare(a.inicio))
  const ultimo = orden[0]
  const siguiente = ultimo ? (() => { const [a, m] = ultimo.fin.split('-').map(Number); return m === 12 ? periodoDeMes(a + 1, 1) : periodoDeMes(a, m + 1) })() : periodoDeMes(2026, 12)
  const usado = p => ap.regionales.some(r => ap.procesoDe(p.id, r.id).estado !== 'no_iniciado')
  return (
    <>
      <div className="ap-barra"><div className="ap-barra-der"><button type="button" className="pl-btn-new" onClick={() => setConfirmar({ tipo: 'nuevo' })}><Plus size={15} /> Abrir {siguiente.nombre}</button></div></div>
      <div className="as-table-wrap">
        <table className="as-table ap-tabla">
          <thead><tr><th>Período</th><th>Desde</th><th>Hasta</th>{ap.regionales.map(r => <th key={r.id}>{r.nombre}</th>)}<th /></tr></thead>
          <tbody>{orden.map(p => (
            <tr key={p.id}>
              <td><strong>{p.nombre}</strong></td>
              <td>{fmtFecha(p.inicio)}</td><td>{fmtFecha(p.fin)}</td>
              {ap.regionales.map(r => <td key={r.id}><EstadoProceso estado={ap.procesoDe(p.id, r.id).estado} /></td>)}
              <td style={{ width: 44 }}><MenuAcciones items={[{ label: 'Eliminar', Icono: Trash2, peligro: true, disabled: usado(p), titulo: usado(p) ? 'Ya se procesó en alguna regional' : undefined, onClick: () => setConfirmar({ tipo: 'borrar', p }) }]} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono={confirmar.tipo === 'nuevo' ? 'normal' : 'peligro'} icono={confirmar.tipo === 'nuevo' ? CalendarDays : Trash2}
          titulo={confirmar.tipo === 'nuevo' ? `¿Abrir ${siguiente.nombre}?` : `¿Eliminar ${confirmar.p.nombre}?`}
          descripcion={confirmar.tipo === 'nuevo' ? `Cubre del ${fmtFecha(siguiente.inicio)} al ${fmtFecha(siguiente.fin)}, para todas las regionales.` : 'Nunca se procesó, así que no se pierde ningún resultado.'}
          textoConfirmar={confirmar.tipo === 'nuevo' ? 'Sí, abrir' : 'Sí, eliminar'}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => { ap.setPeriodos(prev => (confirmar.tipo === 'nuevo' ? [...prev, siguiente] : prev.filter(x => x.id !== confirmar.p.id))); setConfirmar(null) }} />
      )}
    </>
  )
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const fmtDiaMes = d => { const [m, dd] = d.split('-').map(Number); return `${dd} de ${MESES[m - 1]}` }

function Feriados() {
  const ap = useAsistenciaPro()
  const [nuevo, setNuevo] = useState(false)
  const [borrar, setBorrar] = useState(null)
  const ocas = [...ap.feriados.ocasionales].sort((a, b) => a.fecha.localeCompare(b.fecha))
  return (
    <>
      <div className="dc-tarjeta">
        <div className="dc-tarjeta-cab"><h2>Fijos · todos los años</h2></div>
        <table className="as-table ap-tabla">
          <thead><tr><th>Día</th><th>Feriado</th><th>Vale en</th><th /></tr></thead>
          <tbody>{ap.feriados.fijos.map(f => (
            <tr key={f.dia}><td>{fmtDiaMes(f.dia)}</td><td><strong>{f.nombre}</strong></td><td>Todo el país</td>
              <td style={{ width: 44 }}><MenuAcciones items={[{ label: 'Eliminar', Icono: Trash2, peligro: true, onClick: () => setBorrar({ fijo: true, f }) }]} /></td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="dc-tarjeta">
        <div className="dc-tarjeta-cab"><h2>Ocasionales y departamentales</h2><button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Nuevo feriado</button></div>
        <table className="as-table ap-tabla">
          <thead><tr><th>Fecha</th><th>Feriado</th><th>Tipo</th><th>Vale en</th><th /></tr></thead>
          <tbody>{ocas.map(f => (
            <tr key={f.id}><td>{fmtDia(f.fecha)} · {fmtFecha(f.fecha)}</td><td><strong>{f.nombre}</strong></td>
              <td><Etiqueta tono={f.naturaleza === 'nacional' ? 'azul' : 'violeta'}>{f.naturaleza === 'nacional' ? 'Nacional' : 'Departamental'}</Etiqueta></td>
              <td>{f.regionales?.length ? f.regionales.map(id => ap.regionalPorId.get(id)?.nombre).join(', ') : 'Todo el país'}</td>
              <td style={{ width: 44 }}><MenuAcciones items={[{ label: 'Eliminar', Icono: Trash2, peligro: true, onClick: () => setBorrar({ f }) }]} /></td></tr>
          ))}</tbody>
        </table>
      </div>
      {nuevo && <NuevoFeriado onCerrar={() => setNuevo(false)} />}
      {borrar && (
        <ConfirmarAccionModal icono={Trash2} titulo={`¿Eliminar «${borrar.f.nombre}»?`}
          descripcion="Ese día vuelve a ser laborable para lo que se procese desde ahora. Los períodos cerrados no cambian."
          textoConfirmar="Sí, eliminar" onCancelar={() => setBorrar(null)}
          onConfirmar={() => { ap.setFeriados(prev => (borrar.fijo ? { ...prev, fijos: prev.fijos.filter(x => x.dia !== borrar.f.dia) } : { ...prev, ocasionales: prev.ocasionales.filter(x => x.id !== borrar.f.id) })); setBorrar(null) }} />
      )}
    </>
  )
}

function NuevoFeriado({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [fecha, setFecha] = useState('')
  const [nombre, setNombre] = useState('')
  const [regional, setRegional] = useState('')
  const [fijo, setFijo] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const listo = fecha && nombre.trim()
  return (
    <Modal titulo="Nuevo feriado" Icono={PartyPopper} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>Agregar</button></>}>
      <div className="ap-form">
        <Campo label="Fecha" ancho={170}><input type="date" className="pl-input" value={fecha} onChange={e => setFecha(e.target.value)} /></Campo>
        <Campo label="Nombre"><input className="pl-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Aniversario de Tarija" /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Vale en"><Desplegable valor={fijo ? '' : regional} onCambio={setRegional} ariaLabel="Vale en" opciones={[{ valor: '', etiqueta: 'Todo el país' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: `Solo ${r.nombre}` }))]} /></Campo>
      </div>
      <label className="ap-check" style={{ marginTop: 12 }}><input type="checkbox" checked={fijo} onChange={e => { setFijo(e.target.checked); if (e.target.checked) setRegional('') }} /> Se repite todos los años en la misma fecha (nacional)</label>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={PartyPopper} zIndex={1100} titulo={`¿Agregar «${nombre}»?`}
          descripcion={`El ${fmtFecha(fecha)}${fijo ? ' y cada año en la misma fecha' : ''} no se espera a nadie${regional ? ` en ${ap.regionalPorId.get(regional)?.nombre}` : ''}, salvo en los horarios que trabajan feriados.`}
          textoConfirmar="Sí, agregar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => {
            ap.setFeriados(prev => (fijo ? { ...prev, fijos: [...prev.fijos, { dia: fecha.slice(5), nombre: nombre.trim() }] } : { ...prev, ocasionales: [...prev.ocasionales, { id: nuevoId('f'), fecha, nombre: nombre.trim(), naturaleza: regional ? 'departamental' : 'nacional', regionales: regional ? [regional] : [] }] }))
            onCerrar()
          }} />
      )}
    </Modal>
  )
}

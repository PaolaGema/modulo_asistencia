import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Copy, Power, Clock } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { hoyPro, nuevoId } from '../../data/asistenciaPro/util'
import { NOMBRES_DIA, minutosJornada, valeEn, esDeNoche, semanaAgrupada } from '../../data/asistenciaPro/horarios'
import { Cabecera, Buscador, Filtro, Etiqueta, MenuAcciones, Vacio, TablaPaginada, ConfirmarAccionModal, Modal } from './comunes'

/* ── ASISTENCIA PRO › HORARIOS ─────────────────────────────────────────────────────────────────
   El catálogo de plantillas de jornada. Cada horario es una cabecera (tolerancias, tiempos muertos,
   cómo se detecta la falta) y un detalle de lunes a domingo con hasta dos tramos por día,
   cada una con su ventana de marcación y su valor de falta. Un horario no se borra: se desactiva,
   porque los períodos ya procesados lo siguen leyendo.

   COMO PROGRAMACIÓN (24 dic 2026, elegido por la usuaria): un horario por fila y un cuadro por día con
   sus horas exactas, la mañana y la tarde. Se lee la semana completa sin abrir nada, y sirve igual para
   un horario parejo, uno de noche o uno distinto cada día. El color dice el turno: verde de día, azul de
   noche. Tocar la fila abre una ventana SOLO PARA LEER; se edita desde su botón o desde «···». */

const DIAS = [1, 2, 3, 4, 5, 6, 7]
const jornadasDe = (h, d) => h.dias?.[d] || []
// Se busca sin tildes: «almacen» encuentra «almacén».
const sinTildes = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const horas = js => {
  const m = Math.round(js.reduce((t, j) => t + minutosJornada(j), 0))
  return m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m / 60} h`
}

/* EL HORARIO, PARA LEER: la semana con los días iguales juntos y las reglas que importan. */
function VerHorario({ h, usan, regionales, onCerrar, onEditar }) {
  const fila = (a, b, apagada) => <div key={a} className={apagada ? 'apagada' : undefined}><dt>{a}</dt><dd>{b}</dd></div>
  const min = n => (n ? `${n} min` : 'Sin tolerancia')
  return (
    <Modal titulo={h.nombre} Icono={Clock} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button><button type="button" className="pl-btn-save" onClick={onEditar}>Editar horario</button></>}>
      <p className="ap-modal-sec">Semana · {horas(Object.values(h.dias).flat())}</p>
      <dl className="ap-ficha">
        {semanaAgrupada(h).map(({ dias, js }) => fila(dias, !js.length ? 'Libre' : <>
          {js.map(j => `${j.inicio}–${j.fin}`).join(' · ')}
          {js.some(j => j.flexible) && <small>Flexible: cuentan las horas</small>}
          {js.filter(j => j.descanso?.hab).map((j, i) => <small key={i}>{j.descanso.min} min de descanso, entre las {j.descanso.desde} y las {j.descanso.hasta}</small>)}
        </>, !js.length))}
      </dl>
      <p className="ap-modal-sec">Reglas</p>
      <dl className="ap-ficha">
        {fila('Código', h.codigo)}
        {h.estado !== 'activo' && fila('Estado', 'Inactivo')}
        {fila('Regionales', regionales || 'Todas')}
        {fila('Tolerancia de atraso', min(h.toleranciaAtraso))}
        {h.toleranciaAdelanto > 0 && fila('Tolerancia de salida', min(h.toleranciaAdelanto))}
        {fila('Feriados', h.programarFeriados ? 'Se trabajan' : 'No se trabajan')}
        {h.rn && fila('Recargo nocturno', 'Sí')}
        {h.restringido && fila('Restringido', 'Solo lo asigna RR.HH.')}
        {fila('Lo usan', usan ? `${usan} ${usan === 1 ? 'colaborador' : 'colaboradores'}` : 'Nadie hoy', !usan)}
      </dl>
    </Modal>
  )
}

export default function Horarios() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [estado, setEstado] = useState('activo')
  const [cambiar, setCambiar] = useState(null)
  const [ver, setVer] = useState(null)
  const hoy = hoyPro()

  const usan = useMemo(() => {
    const m = {}
    for (const p of ap.personas) { const h = ap.programacionDe(p.id, hoy).horario; if (h) m[h.id] = (m[h.id] || 0) + 1 }
    return m
  }, [ap, hoy])

  const lista = ap.horarios.filter(h => (!estado || h.estado === estado) && valeEn(h, regional) && sinTildes(`${h.codigo} ${h.nombre}`).includes(sinTildes(busca.trim())))

  // Solo se dice cuando no vale en todas: lo normal se calla.
  const donde = h => (h.regionales?.length ? h.regionales.map(id => ap.regionalPorId.get(id)?.nombre || 'Otra regional').join(', ').replace(/, ([^,]*)$/, ' y $1') : '')

  const editar = h => navegar(`/asistencia-pro/horarios/${h.id}`)

  const duplicar = h => {
    const id = nuevoId('h')
    ap.guardarHorario({ ...structuredClone(h), id, codigo: `${h.codigo}-C`, nombre: `${h.nombre} (copia)` })
    navegar(`/asistencia-pro/horarios/${id}`)
  }

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Horarios" sub="Las plantillas de jornada: qué se trabaja cada día de la semana y con qué reglas.">
          <button type="button" className="pl-btn-new" onClick={() => navegar('/asistencia-pro/horarios/nuevo')}><Plus size={15} /> Nuevo horario</button>
        </Cabecera>

        <section className="at-q-card ap-lista">
        <div className="ap-barra">
          <Buscador valor={busca} onCambio={setBusca} ph="Código o nombre…" />
          <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
          <Filtro base="activo" valor={estado} onCambio={setEstado} ph="Estado" opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'activo', etiqueta: 'Activos' }, { valor: 'inactivo', etiqueta: 'Inactivos' }]} ancho={160} />
        </div>

        <div className="ap-leyenda ap-horarios-ley"><span><i className="dia" /> Diurno</span><span><i className="noche" /> Nocturno</span></div>

        <TablaPaginada lista={lista} clave={`${busca}|${regional}|${estado}`} nombre="horarios" nombreUno="horario"
          vacio={<Vacio Icono={Clock} titulo="No hay horarios con ese filtro" texto="Prueba con otra regional, otro estado o crea un horario nuevo." />}>
          {visibles => (
            <table className="as-table ap-tabla ap-prog ap-horarios">
              <thead>
                <tr><th className="ap-horarios-cod">Código</th><th className="ap-horarios-hor">Horario</th>{DIAS.map(d => <th key={d} className="ap-dia" aria-label={NOMBRES_DIA[d]}>{NOMBRES_DIA[d].slice(0, 3)}.</th>)}<th className="num">Horas</th><th className="num" title="Colaboradores con este horario hoy">Lo usan</th><th aria-label="Acciones" /></tr>
              </thead>
              <tbody>
                {visibles.map(h => {
                  const n = usan[h.id] || 0
                  return (
                    <tr key={h.id} onClick={() => setVer(h)}>
                      <td className="ap-horarios-cod">{h.codigo}</td>
                      <td className="ap-horarios-hor">
                        <span className="ap-horarios-nom">
                          <button type="button" onClick={e => { e.stopPropagation(); setVer(h) }}>{h.nombre}</button>
                          {h.estado !== 'activo' && <Etiqueta>Inactivo</Etiqueta>}
                        </span>
                        {donde(h) && <small>Solo {donde(h)}</small>}
                      </td>
                      {DIAS.map(d => {
                        const js = jornadasDe(h, d)
                        return <td key={d} className="ap-dia"><span className={`ap-turno ${!js.length ? 'libre' : esDeNoche(js, ap.parametros.rn) ? 'noche' : 'dia'}`}>{js.length ? js.map((j, i) => <span key={i}>{j.inicio}–{j.fin}</span>) : 'Libre'}</span></td>
                      })}
                      <td className="num"><strong>{horas(Object.values(h.dias).flat())}</strong></td>
                      <td className="num">{n || <span className="dc-muted">—</span>}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <MenuAcciones items={[
                          { label: 'Editar', Icono: Pencil, onClick: () => editar(h) },
                          { label: 'Duplicar', Icono: Copy, onClick: () => duplicar(h) },
                          { label: h.estado === 'activo' ? 'Desactivar' : 'Activar', Icono: Power, peligro: h.estado === 'activo', onClick: () => setCambiar(h),
                            disabled: h.estado === 'activo' && n > 0, titulo: n > 0 ? 'Hay colaboradores con este horario hoy: cámbialos de horario antes.' : undefined },
                        ]} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </TablaPaginada>
        </section>
      </div>

      {ver && <VerHorario h={ver} usan={usan[ver.id] || 0} regionales={donde(ver)} onCerrar={() => setVer(null)} onEditar={() => editar(ver)} />}

      {cambiar && (
        <ConfirmarAccionModal
          tono={cambiar.estado === 'activo' ? 'peligro' : 'normal'} icono={Power}
          titulo={cambiar.estado === 'activo' ? `¿Desactivar «${cambiar.nombre}»?` : `¿Activar «${cambiar.nombre}»?`}
          descripcion={cambiar.estado === 'activo' ? 'Ya no se podrá asignar a grupos ni a colaboradores. Los períodos ya procesados lo siguen leyendo; se puede volver a activar.' : 'Vuelve a aparecer para asignarlo a grupos y colaboradores.'}
          textoConfirmar={cambiar.estado === 'activo' ? 'Sí, desactivar' : 'Sí, activar'}
          onCancelar={() => setCambiar(null)}
          onConfirmar={() => { ap.guardarHorario({ ...cambiar, estado: cambiar.estado === 'activo' ? 'inactivo' : 'activo' }); setCambiar(null) }}
        />
      )}
    </div>
  )
}

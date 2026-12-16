import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Copy, Power, Clock } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { hoyPro, nuevoId } from '../../data/asistenciaPro/util'
import { resumenHorario, horasSemana } from '../../data/asistenciaPro/horarios'
import { Cabecera, Buscador, Filtro, Etiqueta, MenuAcciones, Vacio, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › HORARIOS ─────────────────────────────────────────────────────────────────
   El catálogo de plantillas de jornada. Cada horario es una cabecera (tolerancias, tiempos muertos,
   cómo se detecta la falta) y un detalle de lunes a domingo con hasta dos jornadas por día (H1/H2),
   cada una con su ventana de marcación y su valor de falta. Un horario no se borra: se desactiva,
   porque los períodos ya procesados lo siguen leyendo. */

export default function Horarios() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [busca, setBusca] = useState('')
  const [estado, setEstado] = useState('activo')
  const [cambiar, setCambiar] = useState(null)
  const hoy = hoyPro()

  const usan = useMemo(() => {
    const m = {}
    for (const p of ap.personas) { const h = ap.programacionDe(p.id, hoy).horario; if (h) m[h.id] = (m[h.id] || 0) + 1 }
    return m
  }, [ap, hoy])

  const lista = ap.horarios.filter(h => (!estado || h.estado === estado) && `${h.codigo} ${h.nombre}`.toLowerCase().includes(busca.toLowerCase()))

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

        <div className="ap-barra">
          <Buscador valor={busca} onCambio={setBusca} ph="Código o nombre…" />
          <Filtro valor={estado} onCambio={setEstado} ph="Estado" opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'activo', etiqueta: 'Activos' }, { valor: 'inactivo', etiqueta: 'Inactivos' }]} ancho={160} />
        </div>

        {lista.length ? (
          <div className="as-table-wrap">
            <table className="as-table ap-tabla">
              <thead>
                <tr><th>Código</th><th>Horario</th><th>Jornadas de la semana</th><th className="num">Horas por semana</th><th className="num">Tolerancia</th><th className="num">Colaboradores hoy</th><th>Estado</th><th /></tr>
              </thead>
              <tbody>
                {lista.map(h => (
                  <tr key={h.id} className="ap-clic" onClick={() => navegar(`/asistencia-pro/horarios/${h.id}`)}>
                    <td className="ap-codigo">{h.codigo}</td>
                    <td><strong>{h.nombre}</strong>{h.rn && <> <Etiqueta tono="violeta">Recargo nocturno</Etiqueta></>}</td>
                    <td className="dc-muted" style={{ fontSize: 12 }}>{resumenHorario(h)}</td>
                    <td className="num">{horasSemana(h)} h</td>
                    <td className="num">{h.toleranciaAtraso ? `${h.toleranciaAtraso} min` : 'Sin tolerancia'}</td>
                    <td className="num">{usan[h.id] || 0}</td>
                    <td><Etiqueta tono={h.estado === 'activo' ? 'verde' : 'gris'}>{h.estado === 'activo' ? 'Activo' : 'Inactivo'}</Etiqueta></td>
                    <td onClick={e => e.stopPropagation()} style={{ width: 44 }}>
                      <MenuAcciones items={[
                        { label: 'Editar', Icono: Pencil, onClick: () => navegar(`/asistencia-pro/horarios/${h.id}`) },
                        { label: 'Duplicar', Icono: Copy, onClick: () => duplicar(h) },
                        { label: h.estado === 'activo' ? 'Desactivar' : 'Activar', Icono: Power, peligro: h.estado === 'activo', onClick: () => setCambiar(h),
                          disabled: h.estado === 'activo' && usan[h.id] > 0, titulo: usan[h.id] > 0 ? 'Hay colaboradores con este horario hoy: cámbialos de horario antes.' : undefined },
                      ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="dc-tarjeta"><Vacio Icono={Clock} titulo="No hay horarios con ese filtro" texto="Prueba con otro estado o crea un horario nuevo." /></div>
        )}
      </div>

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

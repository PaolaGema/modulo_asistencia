import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SlidersHorizontal, CalendarClock, Fingerprint, FileCheck2, Calculator, ChevronRight, AlertTriangle } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtCuando, hoyPro } from '../../data/asistenciaPro/util'
import { Cabecera, EstadoProceso, Filtro } from './comunes'

/* ── ASISTENCIA PRO › INICIO ───────────────────────────────────────────────────────────────────
   La cadena entera en una mirada: configurar → planificar → capturar → justificar → liquidar
   (informe SALAR, §1), y en qué punto está cada regional en el período. Cada paso lleva a su
   pantalla; «Justificar» llega en la Parte 2. */

export default function InicioPro() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const hoy = hoyPro()
  /* El período de trabajo: el último que ya empezó. */
  const actual = useMemo(() => [...ap.periodos].sort((a, b) => a.inicio.localeCompare(b.inicio)).filter(p => p.fin < hoy).pop() || ap.periodos[0], [ap.periodos, hoy])
  const [periodoId, setPeriodoId] = useState(actual?.id)
  const periodo = ap.periodos.find(p => p.id === periodoId) || actual

  const sinHorario = useMemo(() => ap.personas.filter(p => ap.programacionDe(p.id, hoy).origen === null), [ap, hoy])
  const deHoy = useMemo(() => ap.manuales.filter(m => m.cuando?.slice(0, 10) === hoy).length, [ap.manuales, hoy])
  const cerrados = ap.regionales.filter(r => ap.procesoDe(periodo?.id, r.id).estado === 'cerrado').length

  const pasos = [
    { Icono: SlidersHorizontal, tit: 'Configurar', txt: 'Faltas, atrasos, recargo nocturno, períodos y feriados.', dato: `${ap.periodos.length} períodos · ${ap.feriados.fijos.length + ap.feriados.ocasionales.length} feriados`, ir: '/asistencia-pro/parametros' },
    { Icono: CalendarClock, tit: 'Planificar', txt: 'Horarios, grupos y lo que cada colaborador tiene que trabajar cada día.', dato: `${ap.horarios.filter(h => h.estado === 'activo').length} horarios · ${ap.grupos.length} grupos`, ir: '/asistencia-pro/horarios' },
    { Icono: Fingerprint, tit: 'Capturar', txt: 'Lo que pasó de verdad: biométricos, marcador virtual, manual y Excel.', dato: `${ap.marcadores.length} marcadores · ${deHoy} registradas a mano hoy`, ir: '/asistencia-pro/marcaciones' },
    { Icono: FileCheck2, tit: 'Justificar', txt: 'Permisos, vacaciones, horas extra, compensaciones y cambios de horario.', dato: `${ap.solicitudes.filter(s => s.estado === 'pendiente').length} por aprobar`, ir: '/asistencia-pro/bandeja' },
    { Icono: Calculator, tit: 'Liquidar', txt: 'Procesar, revisar CAL/EFE, cerrar y pasar a la planilla.', dato: `${cerrados} de ${ap.regionales.length} regionales cerradas`, ir: '/asistencia-pro/procesamiento' },
  ]

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Asistencia Pro" sub="Del horario a la planilla: lo programado, lo que pasó y lo que se paga." />

        <div className="ap-cadena">
          {pasos.map((p, i) => (
            <button key={p.tit} type="button" className="dc-tarjeta ap-paso" disabled={p.pronto} onClick={() => navegar(p.ir)}>
              <div className="ap-paso-cab">
                <span className="ap-paso-num"><p.Icono size={15} /></span>
                <p className="ap-paso-tit">{i + 1}. {p.tit}</p>
              </div>
              <p className="ap-paso-txt">{p.txt}</p>
              <span className="ap-paso-dato">{p.dato}</span>
            </button>
          ))}
        </div>

        {sinHorario.length > 0 && (
          <div className="ap-aviso">
            <AlertTriangle size={15} />
            <p><strong>{sinHorario.length} colaboradores no tienen horario hoy.</strong> Sin horario el motor no sabe qué esperar y no calcula faltas ni atrasos. Asígnalos a un grupo o dales un horario individual en <button type="button" className="dc-btn dc-btn-sm dc-btn-texto" onClick={() => navegar('/asistencia-pro/grupos')}>Grupos y asignación</button></p>
          </div>
        )}

        <div className="dc-tarjeta">
          <div className="dc-tarjeta-cab">
            <h2>Procesamiento por regional</h2>
            <Filtro valor={periodo?.id} opciones={ap.periodos.map(p => ({ valor: p.id, etiqueta: p.nombre }))} onCambio={setPeriodoId} ph="Período" ancho={200} />
          </div>
          <table className="as-table ap-tabla">
            <thead>
              <tr><th>Regional</th><th>Fechas</th><th className="num">Colaboradores</th><th>Estado</th><th>Último movimiento</th><th /></tr>
            </thead>
            <tbody>
              {ap.regionales.map(r => {
                const pr = ap.procesoDe(periodo?.id, r.id)
                const ult = pr.historial?.[pr.historial.length - 1]
                return (
                  <tr key={r.id} className="ap-clic" onClick={() => navegar(`/asistencia-pro/procesamiento?periodo=${periodo.id}&regional=${r.id}`)}>
                    <td><strong>{r.nombre}</strong></td>
                    <td>{fmtFecha(periodo?.inicio)} – {fmtFecha(periodo?.fin)}</td>
                    <td className="num">{ap.personas.filter(p => p.regionalId === r.id).length}</td>
                    <td><EstadoProceso estado={pr.estado} /></td>
                    <td className="dc-muted">{ult ? `${ult.texto} · ${ult.por} · ${fmtCuando(ult.cuando)}` : '—'}</td>
                    <td style={{ width: 40 }}><ChevronRight size={16} className="dc-muted" /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

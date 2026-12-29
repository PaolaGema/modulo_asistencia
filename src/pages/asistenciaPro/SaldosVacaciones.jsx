import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { fmtFecha, hoyPro, coincide } from '../../data/asistenciaPro/util'
import { VER_EN, avisoDe, descargarSaldos, fmtDias, fmtGanado } from '../../data/asistenciaPro/kardexVacaciones'
import { Buscador, Filtro, MenuAcciones, PersonaCelda, TablaPaginada, Vacio } from './comunes'
import './procesamiento.css'

/* VACACIONES › SALDOS (24 dic 2026, traído de Planillas y salarios). El saldo de cada colaborador, del
   registro único: es el mismo que paga el finiquito. La fila lleva a su kárdex. El valor en bolivianos
   se queda en Remuneración: Asistencia no muestra sueldos. */
export default function SaldosVacaciones() {
  const ap = useAsistenciaPro()
  const { empresa } = useOnboardingData()
  const navegar = useNavigate()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [aviso, setAviso] = useState('')
  const [ver, setVer] = useState(ap.cfgVacaciones.verRRHH)
  const todas = useMemo(() => ap.personas.map(p => { const s = ap.saldoVacaciones(p.id); return { p, s, aviso: avisoDe(s.k, ap.cfgVacaciones) } }), [ap])
  const avisos = [...new Set(todas.map(x => x.aviso).filter(Boolean))].sort()
  const filas = todas.filter(x => (!regional || x.p.regionalId === regional) && (!aviso || x.aviso === aviso) && coincide(`${x.p.name} ${x.p.codigo}`, busca))
  const bajar = formato => descargarSaldos(formato, filas, { ver, hoy: hoyPro(), empresa: empresa?.razonSocial || empresa?.nombre || '' })
  return (
    <>
      <section className="at-q-card ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" ancho={190} opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={aviso} onCambio={setAviso} ph="Aviso" ancho={190} opciones={[{ valor: '', etiqueta: 'Todos los avisos' }, ...avisos.map(a => ({ valor: a, etiqueta: a }))]} />
        <Filtro valor={ver} onCambio={setVer} ph="Ver en" ancho={150} opciones={VER_EN} />
        <div className="ap-barra-der">
          <MenuAcciones items={[
            { label: 'Descargar en Excel', Icono: FileSpreadsheet, onClick: () => bajar('excel') },
            { label: 'Imprimir o guardar en PDF', Icono: Printer, onClick: () => bajar('pdf') },
          ]} />
        </div>
      </div>
      <TablaPaginada lista={filas} clave={`${busca}|${regional}|${aviso}`} nombre="colaboradores" nombreUno="colaborador" vacio={<Vacio titulo="Nadie con ese filtro" />}>
          {visibles => <table className="as-table ap-tabla ap-simple">
            <thead><tr><th>Colaborador</th><th>Ingreso</th><th className="num">Ganados</th><th className="num">Tomados</th><th className="num">Por tomar</th><th className="num">Pedidos</th><th className="num">Saldo</th></tr></thead>
            <tbody>{visibles.map(({ p, s, aviso: a }) => (
              <tr key={p.id} className="ap-clic" onClick={() => navegar(`/asistencia-pro/vacaciones/saldos/${p.id}`)}>
                <td><PersonaCelda persona={p} sub={`${p.codigo} · ${p.regionalNombre}`} size={28} /></td>
                <td>{fmtFecha(s.k.ingreso)}{s.k.enCurso && <div className="dc-muted" style={{ fontSize: 11.5 }}>{s.k.enCurso.n}.ª gestión · {s.k.enCurso.escala} días por año</div>}</td>
                <td className="num">{fmtGanado(s.ganados, s.k, ver)}</td>
                <td className={`num${s.tomados ? '' : ' ap-cero'}`}>{fmtDias(s.tomados)}</td>
                <td className={`num${s.porTomar ? '' : ' ap-cero'}`}>{fmtDias(s.porTomar)}</td>
                <td className={`num${s.pendientes ? '' : ' ap-cero'}`}>{fmtDias(s.pendientes)}</td>
                <td className={`num${s.saldo < 0 ? ' ap-mal' : ''}`}><strong>{fmtGanado(s.saldo, s.k, ver)}</strong>{a && <div className="dc-muted" style={{ fontSize: 11.5 }}>{a}</div>}</td>
              </tr>
            ))}</tbody>
          </table>}
      </TablaPaginada>
      </section>
    </>
  )
}

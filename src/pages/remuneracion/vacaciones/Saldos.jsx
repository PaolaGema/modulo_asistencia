import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Plus } from 'lucide-react'
import { acumula, acumulaTxt, dec, enVer, escalaTxt, r5 } from '../../../data/remuneracion/vacaciones'
import { SIN_FILTROS, filtrar } from '../../../data/remuneracion/ubicacion'
import { descargarXLSX, imprimirPDF } from '../../../data/remuneracion/descargas'
import { Paginacion, usePaginado } from '../bonosComunes'
import FiltrosPlanilla from '../FiltrosPlanilla'
import { AyudaVer, Descargar, Miga, Per, RAIZ, VerEn, fk, fm, ft, hoyArchivo, useVac, useVer } from './comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* VACACIONES › SALDOS (aviso 23): el saldo de cada persona. Es el que se paga en el finiquito; la
   planilla del mes no cambia, porque los días de vacación se pagan completos. La fila lleva al kárdex
   de la persona, en su propia pantalla (antes se desplegaba dentro de la fila). Aguanta 2.500
   personas: filtros de Organización, búsqueda y páginas. */

export const avisosDe = (k, n) => {
  const a = []
  if (k.ingreso && !k.cumplioAnio) a.push('antes del año')
  if (k.ingreso && !k.inicial && k.gestiones.filter(g => g.cumplida).length > 1) a.push('sin saldo inicial')
  if (acumula(k, n)) a.push(acumulaTxt(n))
  if (!k.ingreso) a.push('falta el ingreso')
  return a
}

export default function Saldos() {
  const V = useVac()
  const { gente, kdx, vacs, cfg, hoy, porId, nodos } = V
  const navigate = useNavigate()
  const [ver, setVer] = useVer(cfg)
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState('')
  // Desde cuántas gestiones sin tomar se avisa: Configuración › D (de fábrica, 1).
  const nAcum = cfg.avisoGestiones
  const txtAcum = acumulaTxt(nAcum)
  const kpiAcum = txtAcum.replace(/^acumula/, 'Acumulan')

  const filas = useMemo(() => gente.map(g => ({ ...g, persona: g.p, k: kdx.get(g.p.id) })), [gente, kdx])
  const vistas = filtrar(filas, filtros, busqueda, porId).filter(x => !aviso || avisosDe(x.k, nAcum).includes(aviso))
  const pg = usePaginado(vistas, 10, `${busqueda}|${aviso}|${JSON.stringify(filtros)}`)
  const pend = vacs.filter(v => v.estado === 'pendiente').length
  const acum = filas.filter(x => acumula(x.k, nAcum)).length
  const sinIni = filas.filter(x => avisosDe(x.k, nAcum).includes('sin saldo inicial')).length
  const totalDias = r5(vistas.reduce((a, x) => a + Math.max(0, enVer(x.k.saldo, x.k, ver)), 0))
  const totalBs = vistas.reduce((a, x) => a + Math.max(0, x.k.saldo) * x.haber / 30, 0)
  const ganadosDe = k => k.ganados + k.extra

  const titulos = ['Colaborador', 'Unidad', 'Cargo', 'Ingreso', 'Gestión en curso', 'Ganados', 'Tomados', 'Por tomar', 'Saldo', 'Pedidos', 'Valor (Bs)']
  const archivo = `Saldos de vacaciones al ${hoyArchivo(hoy)}`
  const bajar = formato => {
    if (formato === 'xlsx') {
      descargarXLSX(`${archivo}.xlsx`, titulos, vistas.map(x => [x.p.name, x.unidad, x.p.cargo, ft(x.k.ingreso), x.k.enCurso ? `${x.k.enCurso.n}.ª` : '', ganadosDe(x.k), x.k.tomados, x.k.porTomar, x.k.saldo, x.k.pedidos, Math.round(Math.max(0, x.k.saldo) * x.haber / 30 * 100) / 100]),
        { hoja: 'Saldos', numericas: new Set([5, 6, 7, 8, 9, 10]), arriba: [[V.empresa?.razonSocial || V.empresa?.nombre || ''], [`Saldos de vacaciones al ${ft(hoy)} · cada celda guarda el número exacto (5 decimales)`]] })
    } else {
      imprimirPDF({ titulo: `Saldos de vacaciones al ${ft(hoy)}`, subtitulo: `${V.empresa?.razonSocial || ''} · días en ${ver === 'duo' ? 'duodécimas (5 decimales)' : 'días enteros'} · ${vistas.length} personas`, titulos,
        filas: vistas.map(x => [x.p.name, x.unidad, x.p.cargo, ft(x.k.ingreso), x.k.enCurso ? `${x.k.enCurso.n}.ª` : '', fk(ganadosDe(x.k), x.k, ver), fm(x.k.tomados, ver), fm(x.k.porTomar, ver), fk(x.k.saldo, x.k, ver), fm(x.k.pedidos, ver), dec(Math.max(0, x.k.saldo) * x.haber / 30)]), numericas: new Set([5, 6, 7, 8, 9, 10]) })
    }
  }

  return (
    <div className="content-scroll vc">
      <Miga items={[['Saldos']]} />
      <div className="vc-cabeza">
        <div>
          <h1 className="pl-title">Saldos de vacaciones</h1>
          <p className="pl-subtitle">El saldo de cada persona. Es el que se paga en el finiquito; la planilla del mes no cambia, porque los días de vacación se pagan completos. Toque una persona para ver su kárdex.</p>
        </div>
        <div className="vc-acciones">
          <Descargar opciones={[{ t: 'Excel', sub: 'Para filtrar y sumar', fn: () => bajar('xlsx') }, { t: 'PDF', sub: 'Para imprimir o firmar', fn: () => bajar('pdf') }]} />
          <Link className="pl-btn-cancel" to={`${RAIZ}/programacion/nueva`}>Programar</Link>
          <Link className="pl-btn-save" to={`${RAIZ}/registrar`}><Plus size={14} /> Registrar una vacación</Link>
        </div>
      </div>
      {!cfg.sabado && <p className="su-fabi"><AlertTriangle size={13} /> Falta elegir cómo cuenta el sábado (<Link to={`${RAIZ}/configuracion`} className="vc-link">Configuración</Link>). Mientras tanto, Souly no lo cuenta al sugerir los días.</p>}

      <div className="vc-kpis">
        <div className="vc-kpi"><small>Personas</small><b>{filas.length.toLocaleString('es-ES')}</b></div>
        <div className="vc-kpi"><small>Días de saldo {vistas.length !== filas.length ? '(filtradas)' : 'en total'}</small><b>{fm(totalDias, ver)}</b></div>
        <div className="vc-kpi"><small>Valen hoy</small><b>Bs {dec(totalBs)}</b></div>
        <div className={`vc-kpi${pend ? ' ambar' : ''}`}><small>Por aprobar</small><b>{pend}</b> {pend > 0 && <Link to={`${RAIZ}/solicitudes`} className="vc-link" style={{ fontSize: 12 }}>Responder →</Link>}</div>
        <div className={`vc-kpi${acum ? ' ambar' : ''}`}><small>{kpiAcum}</small><b>{acum}</b>{acum > 0 && <span className="vc-tenue" style={{ display: 'block', fontSize: 11.5 }}>Conviene programarles la vacación</span>}</div>
      </div>
      {sinIni > 0 && <div className="vc-aviso">{sinIni} {sinIni === 1 ? 'persona no tiene' : 'personas no tienen'} su saldo al empezar en Souly: se cuentan todas sus gestiones desde el ingreso como no usadas. Cárguelo en el kárdex de cada una.</div>}

      <FiltrosPlanilla items={filas} nodos={nodos} porId={porId} filtros={filtros} setFiltros={setFiltros} busqueda={busqueda} setBusqueda={setBusqueda}
        derecha={<VerEn ver={ver} setVer={setVer} />}>
        <select className="vc-sel" value={aviso} onChange={e => setAviso(e.target.value)} style={{ border: '1px solid var(--border-dark)', borderRadius: 9, height: 34, padding: '0 10px', background: 'var(--surface-card)', color: 'var(--text-heading)', font: 'inherit', fontSize: 13 }}>
          <option value="">Todos los avisos</option>
          <option value={txtAcum}>{kpiAcum}</option>
          <option value="sin saldo inicial">Sin saldo inicial</option>
          <option value="antes del año">Antes del año</option>
          <option value="falta el ingreso">Falta el ingreso</option>
        </select>
      </FiltrosPlanilla>

      <div className="vc-tw">
        <table>
          <thead><tr><th>Colaborador</th><th>Ingreso</th><th className="num">Ganados</th><th className="num">Tomados</th><th className="num">Por tomar</th><th className="num">Saldo</th><th className="num">Pedidos</th><th className="num">Vale hoy (Bs)</th><th /></tr></thead>
          <tbody>
            {pg.visibles.map(({ p, k, haber }) => (
              <tr key={p.id} className="clic" onClick={() => navigate(`${RAIZ}/saldos/${p.id}`)}>
                <td><Per persona={p} sub={k.enCurso ? `${k.enCurso.n}.ª gestión · ${k.enCurso.escala} días por año` : p.cargo} /></td>
                <td>{k.ingreso ? ft(k.ingreso) : <span className="vc-rojo">Falta en la ficha</span>}</td>
                <td className="num">{fk(ganadosDe(k), k, ver)}</td>
                <td className="num">{fm(k.tomados, ver)}</td>
                <td className="num">{k.porTomar ? fm(k.porTomar, ver) : '—'}</td>
                <td className="num"><b className={k.saldo < 0 ? 'vc-rojo' : ''}>{fk(k.saldo, k, ver)}</b>{avisosDe(k, nAcum).filter(a => a !== 'falta el ingreso').map(a => <span key={a} className={`vc-rs${a === 'antes del año' ? '' : ' vc-ambar'}`}>{a}</span>)}</td>
                <td className="num">{k.pedidos ? <span className="vc-chip ambar">{fm(k.pedidos, ver)}</span> : '—'}</td>
                <td className="num" title="Saldo × haber básico ÷ 30. El finiquito usa el promedio de los 3 últimos meses">{haber ? dec(Math.max(0, k.saldo) * haber / 30) : '—'}</td>
                <td className="vc-tenue" style={{ whiteSpace: 'nowrap' }}>Kárdex ›</td>
              </tr>
            ))}
            {!pg.visibles.length && <tr><td colSpan={9} className="vc-tenue" style={{ textAlign: 'center', padding: 22 }}>Nadie coincide con los filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="vc-pie">
        <span>{vistas.length ? `${pg.desde}–${pg.hasta} de ${vistas.length.toLocaleString('es-ES')} personas` : '0 personas'}</span>
        {pg.paginas > 1 && <Paginacion pagina={pg.pagina} paginas={pg.paginas} onPagina={pg.setPagina} />}
        <AyudaVer ver={ver} />
      </div>
      <p className="ag-nota">Escala de la empresa (<Link className="vc-link" to={`${RAIZ}/configuracion`}>Configuración</Link>): {escalaTxt(cfg.escala)}. La gestión va de aniversario a aniversario desde la fecha de ingreso. Lo de la gestión en curso se gana por día, sobre un año de 360.</p>
      {V.aviso}
    </div>
  )
}

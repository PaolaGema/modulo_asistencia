import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, Check, ChevronRight, Download, Gift, Plus, Settings, Upload, X } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import EmptyState from '../../components/layout/EmptyState'
import { calcularAguinaldo, fechaTxt, fotoAguinaldo, leerFilasPrevios, nombreDeMes, requisitos } from '../../data/remuneracion/aguinaldo'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { leerPlanilla, montoDeTexto } from '../../data/remuneracion/lectura'
import { descargarXLSX } from '../../data/remuneracion/descargas'
import { useAguinaldos, useConfigAguinaldo, useMesesPrevios, usePeriodos, useRetiros } from './useRemuneracion'
import { esTituloCi } from './plantillaExcel'
import { sinTildes } from './bonosComunes'
import { ChipEstado } from './Planillas'
import { PestanasPlanilla } from './PestanasPlanilla'
import { conRetiros } from '../../data/remuneracion/retiros'
import './remuneracion.css'

/* PAGOS ANUALES › AGUINALDO (09/11/2026).

   Una planilla de aguinaldo por gestión, de toda la empresa. Se genera cuando la planilla de sueldos
   de noviembre está aprobada (Fabiola, 31/10: «sin noviembre aprobada y congelada, no se puede
   generar»). La fecha de pago no se pide al generar: Fabiola pidió sacarla de ahí (31/10).

   LOS MESES DE ANTES DE SOULY: una empresa que empezó con Souly en octubre no tiene septiembre. Ese
   mes se sube en un Excel con el carnet y el total ganado; Souly lo cruza por carnet. Es un
   escenario nuevo: queda para que Fabiola lo valide. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const Mes = per => `${nombreDeMes(per)[0].toUpperCase()}${nombreDeMes(per).slice(1)}`

export default function Aguinaldo() {
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const { colaboradores: fichas } = useOnboardingData()
  const [retiros] = useRetiros()
  const colaboradores = useMemo(() => conRetiros(fichas, retiros), [fichas, retiros])
  const [periodos] = usePeriodos()
  const [aguinaldos, setAguinaldos] = useAguinaldos()
  const [previos, setPrevios] = useMesesPrevios()
  const [cfg] = useConfigAguinaldo()
  const [subiendo, setSubiendo] = useState(false)

  /* LA GESTIÓN QUE TOCA: la del último noviembre con planilla, o la del año en curso. */
  const anios = Object.keys(periodos).map(p => p.slice(0, 4))
  const gestion = useMemo(() => {
    const conNov = [...new Set(anios)].filter(a => periodos[`${a}-11`]).sort().reverse()[0]
    return conNov || String(new Date().getFullYear())
  }, [anios, periodos])
  const req = requisitos(gestion, periodos, previos)
  const yaGenerado = aguinaldos[gestion]
  // Mientras el aguinaldo está en borrador, los meses de antes de Souly se pueden corregir.
  const verMeses = !yaGenerado || yaGenerado.estado === 'borrador'
  // La gestión que se ve arriba, en su tarjeta, no se repite en la tabla.
  const lista = Object.keys(aguinaldos).sort().reverse().filter(g => !(g === gestion && (!aguinaldos[g] || aguinaldos[g].estado === 'borrador')))
  const novFilas = periodos[`${gestion}-11`]?.congelada?.filas || []
  const faltantes = req.meses.filter(m => m.estado === 'falta' || m.estado === 'previo').map(m => m.per)

  function generar() {
    if (!req.puede || yaGenerado) return
    setAguinaldos(prev => ({
      ...prev,
      [gestion]: {
        estado: 'borrador', generada: ahora(), por: currentUser.name, foto: fotoAguinaldo({ cfg, previos, colaboradores }, gestion),
        bitacora: [{ cuando: ahora(), quien: currentUser.name, que: 'Generó la planilla de aguinaldo', detalle: [`Con la planilla de noviembre aprobada${faltantes.length ? ` y ${faltantes.map(nombreDeMes).join(' y ')} del Excel de antes de Souly` : ''}`] }],
      },
    }))
    navigate(`/remuneracion/aguinaldo/${gestion}?paso=1`)
  }

  /* SOLO PARA EL PROTOTIPO: llena los meses de antes de Souly con el haber de la ficha de noviembre,
     para probar sin armar un Excel. Queda anotado como de la demo. */
  function llenarDemo() {
    const out = { ...previos }
    for (const per of faltantes) {
      out[per] = { filas: Object.fromEntries(novFilas.filter(r => String(r.f?.['1.11'] || '').trim() && (r.f['3.25'] || '') <= `${per}-31`).map(r => [String(r.f['1.11']).trim(), r.haber || r.totalGanado || 0])),
        subido: ahora(), por: currentUser.name, archivo: 'Demo: el haber de la ficha', demo: true }
    }
    setPrevios(out)
  }

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Aguinaldo de Navidad</h1>
          <p className="pl-subtitle">Una planilla por año, de toda la empresa. Se calcula con septiembre, octubre y noviembre de las planillas de sueldos aprobadas.</p>
        </div>
        <Link className="pl-btn-cancel" to="/remuneracion/aguinaldo/configuracion"><Settings size={14} /> Configuración</Link>
      </div>
      {/* Las mismas pestañas que «Planillas» de sueldos: se pasa de una a otra sin perder el marco. */}
      <PestanasPlanilla>

      {verMeses && (
        <section className="ag-gen">
          <div className="ag-gen-cab">
            <div>
              <h2>Aguinaldo {gestion}{yaGenerado && <ChipEstado estado={yaGenerado.estado} />}</h2>
              <small>Entran los administrativos que ingresaron hasta el {fechaTxt(`${gestion}-${cfg.topeAdm}`).slice(0, 5)} y los obreros hasta el {fechaTxt(`${gestion}-${cfg.topeObr}`).slice(0, 5)}. <Link to="/remuneracion/aguinaldo/configuracion">Cambiar</Link></small>
            </div>
            {yaGenerado ? <button className="pl-btn-save" onClick={() => navigate(`/remuneracion/aguinaldo/${gestion}`)}>Abrir el aguinaldo {gestion} <ChevronRight size={14} /></button>
              : <button className="pl-btn-save" disabled={!req.puede} title={req.bloqueo || undefined} onClick={generar}
                style={req.puede ? undefined : { opacity: .5, cursor: 'not-allowed' }}><Plus size={14} /> Generar el aguinaldo {gestion}</button>}
          </div>
          {yaGenerado && (() => {
            const c = calcularAguinaldo(gestion, { periodos, colaboradores: yaGenerado.foto?.colaboradores || [], config: yaGenerado.foto?.cfg || cfg, previos: yaGenerado.foto?.previos || previos })
            return <div className="ag-gen-num"><span>Entran<b>{c.filas.length}</b></span><span>No entran<b>{c.fuera.length}</b></span><span>Aguinaldo<b>{bs(c.suma.aguinaldo)}</b></span><span>Generado el {fechaHora(yaGenerado.generada)} por {yaGenerado.por}</span></div>
          })()}
          <p className="ag-gen-t">Los tres meses del promedio</p>
          <div className="ag-meses">
            {req.meses.map(m => (
              <div key={m.per} className={`ag-mes ${m.estado}`}>
                <span className="ag-mes-ico">{m.estado === 'aprobada' || m.estado === 'previo' ? <Check size={14} /> : <AlertTriangle size={14} />}</span>
                <span className="ag-mes-txt">
                  <b>{Mes(m.per)} {gestion}</b>
                  <small>
                    {m.estado === 'aprobada' && `Planilla de sueldos aprobada · ${m.personas} personas`}
                    {m.estado === 'abierta' && <>La planilla de sueldos no está aprobada. <Link to={`/remuneracion/planilla/${m.per}`}>Ir a la planilla</Link></>}
                    {m.estado === 'previo' && `De antes de Souly · Excel subido el ${fechaHora(previos[m.per].subido)}${previos[m.per].demo ? ' (demo)' : ''} · ${m.personas} personas`}
                    {m.estado === 'falta' && (m.per.endsWith('-11') ? 'Falta la planilla de sueldos de noviembre: se genera y se aprueba en Planilla de sueldos.' : 'Es de antes de Souly: súbalo en un Excel con el carnet y el total ganado.')}
                  </small>
                </span>
                {(m.estado === 'falta' || m.estado === 'previo') && !m.per.endsWith('-11') && novFilas.length > 0 && (
                  <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setSubiendo(true)}><Upload size={13} /> {m.estado === 'previo' ? 'Cambiar' : 'Subir Excel'}</button>
                )}
              </div>
            ))}
          </div>
          {yaGenerado && <p className="ag-nota" style={{ marginTop: 10 }}>En borrador: si corrige un mes de antes de Souly, en el aguinaldo use «Recalcular».</p>}
          {req.bloqueo && <p className="ag-bloqueo"><AlertTriangle size={14} /> {req.bloqueo}.</p>}
          {faltantes.some(per => req.meses.find(m => m.per === per).estado === 'falta') && novFilas.length > 0 && (
            <button type="button" className="rm-demo" onClick={llenarDemo} title="Solo en el prototipo">Demo · llenar {faltantes.map(nombreDeMes).join(' y ')} con el haber de la ficha</button>
          )}
          {subiendo && <SubirPrevios gestion={gestion} meses={faltantes} novFilas={novFilas} previos={previos}
            onCerrar={() => setSubiendo(false)}
            onGuardar={(porMes, archivo) => {
              setPrevios(prev => ({ ...prev, ...Object.fromEntries(Object.entries(porMes).map(([per, filas]) => [per, { filas, subido: ahora(), por: currentUser.name, archivo }])) }))
              setSubiendo(false)
            }} />}
        </section>
      )}

      {lista.length > 0 ? (
        <div className="as-table-wrap" style={{ overflowX: 'auto', marginTop: 16 }}>
          <table className="as-table rm-tabla pll-tabla rm-meses">
            <thead><tr><th>Gestión</th><th>Estado</th><th className="num">Entran</th><th className="num">No entran</th><th className="num">Aguinaldo</th><th /></tr></thead>
            <tbody>
              {lista.map(g => <FilaGestion key={g} g={g} info={aguinaldos[g]} periodos={periodos} previos={previos} cfg={cfg} onAbrir={() => navigate(`/remuneracion/aguinaldo/${g}`)} />)}
            </tbody>
          </table>
        </div>
      ) : !novFilas.length && !yaGenerado && (
        <div className="sec-card" style={{ marginTop: 16 }}>
          <EmptyState icon={Gift} title="Todavía no hay planillas de aguinaldo"
            description={`Se genera cuando la planilla de sueldos de noviembre de ${gestion} esté aprobada.`} />
        </div>
      )}
      </PestanasPlanilla>
    </div>
  )
}

function FilaGestion({ g, info, periodos, previos, cfg, onAbrir }) {
  const c = info.estado === 'aprobada' && info.congelada ? info.congelada
    : calcularAguinaldo(g, { periodos, colaboradores: info.foto?.colaboradores || [], config: info.foto?.cfg || cfg, previos: info.foto?.previos || previos })
  return (
    <tr className="rm-clic" onClick={onAbrir}>
      <td><div className="pll-fuerte">Aguinaldo {g}</div><div className="rm-sub">{info.estado === 'aprobada' ? `Aprobado el ${fechaHora(info.aprobada)} por ${info.aprobadaPor}` : `Generado el ${fechaHora(info.generada)} por ${info.por}`}</div></td>
      <td><ChipEstado estado={info.estado} /></td>
      <td className="num">{c.filas.length}</td>
      <td className="num">{c.fuera.length}</td>
      <td className="num pll-liquido">{bs(c.suma.aguinaldo)}</td>
      <td className="num"><ChevronRight size={16} style={{ color: 'var(--text-muted)' }} /></td>
    </tr>
  )
}

/* SUBIR LOS MESES DE ANTES DE SOULY: la plantilla trae a la gente de noviembre con su carnet; se
   llena el total ganado de cada mes que falta y se sube. Se ve qué se leyó antes de guardar. */
function SubirPrevios({ gestion, meses, novFilas, previos, onCerrar, onGuardar }) {
  const [leido, setLeido] = useState(null) // { archivo, porMes, errores, malas }
  const [error, setError] = useState('')
  const input = useRef(null)
  const plantilla = () => descargarXLSX(`aguinaldo-${gestion}-meses-antes-de-souly.xlsx`, ['CI', 'Nombre', ...meses.map(Mes)],
    novFilas.map(r => [String(r.f?.['1.11'] || ''), r.persona.name, ...meses.map(per => (previos[per]?.filas?.[String(r.f?.['1.11'] || '').trim()] ?? ''))]),
    { hoja: 'Meses', numericas: new Set(meses.map((_, i) => i + 2)) })
  async function leer(file) {
    setError(''); setLeido(null)
    try {
      const filas = await leerPlanilla(file)
      const r = leerFilasPrevios(filas, meses, { esTituloCi, montoDeTexto, sinTildes })
      if (r.errores.length) { setError(r.errores.join(' ')); return }
      setLeido({ archivo: file.name, ...r })
    } catch (e) { setError(e.message || 'No se pudo leer el archivo') }
  }
  const cis = new Set(novFilas.map(r => String(r.f?.['1.11'] || '').trim()))
  const sinMonto = leido ? novFilas.filter(r => meses.some(per => (r.f?.['3.25'] || '') <= `${per}-31` && leido.porMes[per]?.[String(r.f?.['1.11'] || '').trim()] === undefined)) : []
  const leidos = leido ? Object.values(leido.porMes).reduce((n, o) => n + Object.keys(o).length, 0) : 0
  const deMas = leido ? [...new Set(Object.values(leido.porMes).flatMap(o => Object.keys(o)))].filter(ci => !cis.has(ci)) : []
  return (
    <div className="ag-subir">
      <div className="ag-subir-cab"><b>Los meses de antes de Souly · {meses.map(Mes).join(' y ')}</b><button type="button" className="ag-cerrar" onClick={onCerrar} aria-label="Cerrar"><X size={16} /></button></div>
      <ol className="ag-subir-pasos">
        <li>Baje la plantilla: trae a las {novFilas.length} personas de noviembre con su carnet. <button type="button" className="bc-link" onClick={plantilla}><Download size={13} /> Plantilla en Excel</button></li>
        <li>Llene el total ganado de cada mes, como se pagó. Deje vacío el mes en que la persona todavía no trabajaba.</li>
        <li>Súbala. <button type="button" className="pl-btn-cancel bc-chico" onClick={() => input.current?.click()}><Upload size={13} /> Elegir el archivo</button>
          <input ref={input} type="file" accept=".xlsx,.csv" hidden onChange={e => e.target.files[0] && leer(e.target.files[0])} /></li>
      </ol>
      {error && <p className="ag-bloqueo"><AlertTriangle size={14} /> {error}</p>}
      {leido && (
        <div className="ag-subir-res">
          <p><b>{leido.archivo}</b>: {meses.map(per => `${Object.keys(leido.porMes[per] || {}).length} montos de ${nombreDeMes(per)}`).join(' · ')}.</p>
          {leido.malas.length > 0 && <p className="ag-bloqueo"><AlertTriangle size={14} /> {leido.malas.length} {leido.malas.length === 1 ? 'celda no se pudo leer' : 'celdas no se pudieron leer'}: {leido.malas.slice(0, 3).map(m => `línea ${m.linea} (${m.motivo})`).join('; ')}{leido.malas.length > 3 ? '…' : ''}</p>}
          {sinMonto.length > 0 && <p className="ag-aviso"><AlertTriangle size={14} /> {sinMonto.length} {sinMonto.length === 1 ? 'persona que ya trabajaba no tiene' : 'personas que ya trabajaban no tienen'} monto: {sinMonto.slice(0, 3).map(r => r.persona.name).join(', ')}{sinMonto.length > 3 ? '…' : '.'} Quedarán con una observación.</p>}
          {deMas.length > 0 && <p className="ag-aviso"><AlertTriangle size={14} /> {deMas.length} {deMas.length === 1 ? 'carnet no está' : 'carnets no están'} en la planilla de noviembre: no se usan.</p>}
          <div className="rc-cfg-acc">
            <button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="pl-btn-save" disabled={!leidos} title={leidos ? undefined : 'El archivo no trae ningún monto'} onClick={() => onGuardar(leido.porMes, leido.archivo)}><Check size={14} /> Guardar los montos</button>
          </div>
        </div>
      )}
    </div>
  )
}


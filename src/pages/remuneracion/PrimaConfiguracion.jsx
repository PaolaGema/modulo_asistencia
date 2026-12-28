import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { CIERRES, MESES_DEL_ANIO, nombreCierre, promedioDelCierre } from '../../data/remuneracion/prima'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { useConfigPrima } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { FilaParametro } from './PanelParametro'
import { Carpeta, GrupoAjustes } from '../asistenciaPro/comunes'
import './remuneracion.css'

/* PAGOS ANUALES › PRIMA › CONFIGURACIÓN (10/11/2026).

   Como la del aguinaldo, vive en su sección y no en Parámetros. Guarda solo lo que no cambia de un
   año a otro: EL CIERRE DE LA GESTIÓN, que define la gestión y los meses del promedio (Fabiola,
   31/10: «los 3 meses del promedio varían según el cierre de gestión»). Lo demás se elige al generar
   (D4b) o es regla fija (el mes en que no trabajaba). El cambio pide confirmar con su efecto, queda
   en el historial y se puede deshacer.

   CUALQUIER MES (Fabiola, 14/11, S14: las empresas deben poder elegir su propio cierre): los cuatro
   por rubro van como sugeridos y «Otro mes» abre la lista de los doce. */

export default function PrimaConfiguracion() {
  const [tab, setTab] = useState('gestion')
  const [cfg, setCfg] = useConfigPrima()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const [ed, setEd] = useState(null) // el cierre que se está eligiendo
  const [otro, setOtro] = useState(false) // eligiendo un mes fuera de los sugeridos
  const abrir = () => { setEd(cfg.cierre); setOtro(!CIERRES[cfg.cierre]) }

  function guardar() {
    const antes = cfg
    setCfg({ ...cfg, cierre: ed, historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Cierre de la gestión', desde: nombreCierre(cfg.cierre), hasta: nombreCierre(ed) }, ...(cfg.historial || [])] })
    setEd(null)
    setOtro(false)
    mostrarAviso('Cierre de la gestión: guardado', () => setCfg(antes))
  }
  const editor = ed != null && (
    <div className="rc-cfg-ed">
      {Object.entries(CIERRES).sort((a, b) => (Number(b[0]) === 12) - (Number(a[0]) === 12) || a[0] - b[0]).map(([k, o]) => (
        <label key={k} className={`rp-pub-op${!otro && ed === Number(k) ? ' on' : ''}`}>
          <input type="radio" name="pr-cierre" checked={!otro && ed === Number(k)} onChange={() => { setOtro(false); setEd(Number(k)) }} />
          <span><b>{o.t}{o.fabrica ? ' · de fábrica' : ''}</b><small>{o.d}</small></span>
        </label>
      ))}
      <label className={`rp-pub-op${otro ? ' on' : ''}`}>
        <input type="radio" name="pr-cierre" checked={otro} onChange={() => setOtro(true)} />
        <span><b>Otro mes</b><small>Si la gestión de la empresa cierra en otro mes.{otro && <> El promedio: {promedioDelCierre(ed)}.</>}</small>
          {otro && (
            <select value={ed} onChange={e => setEd(Number(e.target.value))} aria-label="Mes de cierre de la gestión" style={{ marginTop: 6, maxWidth: 200 }}>
              {MESES_DEL_ANIO.map(m => <option key={m.c} value={m.c}>{m.t}</option>)}
            </select>
          )}
        </span>
      </label>
      {ed !== cfg.cierre && <small className="ag-efecto">Cambia la gestión y los meses del promedio de la próxima prima. Las primas en borrador lo toman al recalcular; las aprobadas no cambian.</small>}
      <div className="rc-cfg-acc">
        <button type="button" className="pl-btn-cancel bc-chico" onClick={() => { setEd(null); setOtro(false) }}>Cancelar</button>
        <button type="button" className="pl-btn-save bc-chico" disabled={ed === cfg.cierre} onClick={guardar}>Guardar el cambio</button>
      </div>
    </div>
  )

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/prima">Pagos anuales › Prima</Link> › Configuración</div>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración de la prima</h1>
          <p className="pl-subtitle">Lo que no cambia de un año a otro. Lo demás se elige al generar cada prima.</p>
        </div>
      </div>
      <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} aria="Configuración de la prima" items={[['gestion', 'La gestión'], ['historial', 'Historial']]}>
        {tab === 'gestion' && <GrupoAjustes titulo="La gestión" desc="En qué mes cierra el año de la empresa." contar={false}>
            <FilaParametro nombre="Cierre de la gestión" desc="Sugeridos por rubro: diciembre, marzo, junio o septiembre; puede ser cualquier mes. Define los meses del promedio."
              valor={nombreCierre(cfg.cierre)} detalle={cfg.cierre === 12 ? 'de fábrica' : 'de fábrica: diciembre'}
              onCambiar={ed != null ? null : abrir} debajo={editor} />
          <p className="ag-nota">Los retirados que entran se eligen al generar cada prima, por motivo de retiro. El mes en que la persona todavía no trabajaba no cuenta en su promedio: es una regla fija.</p>
        </GrupoAjustes>}
        {tab === 'historial' && <GrupoAjustes titulo="Historial" desc="Quién cambió algo, cuándo y qué." contar={false}>
          {cfg.historial.length ? (
            <table className="rm-bita">
              <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Cambio</th></tr></thead>
              <tbody>{cfg.historial.map((h, i) => <tr key={i}><td className="cuando">{fechaHora(h.cuando)}</td><td className="quien">{h.quien}</td><td>{h.que}<span className="det">{h.desde} → {h.hasta}</span></td></tr>)}</tbody>
            </table>
          ) : <p className="pll-tenue" style={{ fontSize: 13 }}>Sin cambios: rige lo de fábrica.</p>}
        </GrupoAjustes>}
      </Carpeta>
      {aviso}
    </div>
  )
}

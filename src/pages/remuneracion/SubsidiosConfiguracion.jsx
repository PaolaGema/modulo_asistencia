import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { SUBSIDIOS_MAT } from '../../data/remuneracion/subsidios'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { useConfigSubsidios } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { FilaParametro } from './PanelParametro'
import { Carpeta, GrupoAjustes } from '../asistenciaPro/comunes'
import './remuneracion.css'

/* SUBSIDIOS › CONFIGURACIÓN (16/11/2026).

   Como la del aguinaldo y la prima, vive en su sección y no en Parámetros:
     · los montos de los subsidios de maternidad, en Bs fijos (23/11/2026, Fabiola: Bs 2.000);
     · con cuántos días de anticipación avisa (D8: 7).
   Lo de la Caja (porcentajes por tipo de baja) salió con las bajas médicas: queda para después.
   Todo a validar con Fabiola. Cada cambio queda en el historial y se puede deshacer. */

const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

export default function SubsidiosConfiguracion() {
  const [tab, setTab] = useState('montos')
  const [cfg, setCfg] = useConfigSubsidios()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const [ed, setEd] = useState(null) // { id, v }

  function guardar(cambio, que, desde, hasta) {
    const antes = cfg
    setCfg({ ...cfg, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que, desde, hasta }, ...(cfg.historial || [])] })
    setEd(null)
    mostrarAviso(`${que}: guardado`, () => setCfg(antes))
  }
  const pie = (listo, alGuardar, efecto) => (
    <>
      {efecto && <small className="ag-efecto">{efecto}</small>}
      <div className="rc-cfg-acc">
        <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setEd(null)}>Cancelar</button>
        <button type="button" className="pl-btn-save bc-chico" disabled={!listo} onClick={alGuardar}>Guardar el cambio</button>
      </div>
    </>
  )
  const editorNumero = (id, actual, { min, max, etiqueta, despues, texto, efecto }) => {
    if (ed?.id !== id) return null
    const n = Number(ed.v)
    const valido = ed.v !== '' && Number.isFinite(n) && n >= min && n <= max
    return (
      <div className="rc-cfg-ed">
        <label className="rc-cfg-linea">{etiqueta}
          <input type="number" min={min} max={max} step="any" value={ed.v} autoFocus onChange={e => setEd(x => ({ ...x, v: e.target.value }))} style={{ width: 90 }} /> {despues}
        </label>
        {!valido && <small className="ag-rojo">Entre {min} y {max}</small>}
        {pie(valido && n !== Number(actual), () => guardar(...texto(n)), valido && n !== Number(actual) ? efecto : null)}
      </div>
    )
  }

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/subsidios/bajas">Subsidios</Link> › Configuración</div>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración de subsidios</h1>
          <p className="pl-subtitle">Los montos de los subsidios de maternidad y los avisos. Cada cambio queda en el historial y se puede deshacer.</p>
        </div>
      </div>
      <div className="bc-alerta" style={{ marginBottom: 14 }}><span><b>Pendiente de confirmar.</b> Si el mes del parto lleva prenatal y cuándo empieza la lactancia.</span></div>

      <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} aria="Configuración de subsidios" items={[['montos', 'Montos'], ['avisos', 'Avisos'], ['historial', 'Historial']]}>
        {tab === 'montos' && <GrupoAjustes titulo="Los montos" desc="Lo que se paga por cada hijo en los subsidios de maternidad." contar={false}>
            {Object.entries(SUBSIDIOS_MAT).map(([k, x]) => (
              <FilaParametro key={k} nombre={x.t} desc={`${x.d}. Por cada hijo.`}
                valor={`Bs ${bs(cfg.montosBs[k])}`} detalle="de fábrica: Bs 2.000"
                onCambiar={ed ? null : () => setEd({ id: `montoBs.${k}`, v: String(cfg.montosBs[k]) })}
                debajo={editorNumero(`montoBs.${k}`, cfg.montosBs[k], { min: 0, max: 100000, etiqueta: 'Son', despues: 'bolivianos', texto: n => [{ montosBs: { ...cfg.montosBs, [k]: n } }, `Monto de ${x.t.toLowerCase()}`, `Bs ${bs(cfg.montosBs[k])}`, `Bs ${bs(n)}`], efecto: 'Las entregas ya registradas no cambian.' })} />
            ))}
          <p className="ag-nota">Montos fijos en bolivianos, como van en la planilla.</p>
        </GrupoAjustes>}

        {tab === 'avisos' && <GrupoAjustes titulo="Los avisos" desc="Cuándo avisa Souly lo que se acerca." contar={false}>
            <FilaParametro nombre="Con cuánta anticipación" desc="El parto que se acerca y la lactancia que termina aparecen en «Por resolver» y en el número del menú."
              valor={`${cfg.avisoDias} días antes`} detalle="de fábrica: 7"
              onCambiar={ed ? null : () => setEd({ id: 'avisoDias', v: String(cfg.avisoDias) })}
              debajo={editorNumero('avisoDias', cfg.avisoDias, { min: 0, max: 60, etiqueta: 'Avisar', despues: 'días antes', texto: n => [{ avisoDias: n }, 'Días de aviso', String(cfg.avisoDias), String(n)], efecto: null })} />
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

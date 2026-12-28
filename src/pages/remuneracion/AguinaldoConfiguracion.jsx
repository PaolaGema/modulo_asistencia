import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { fechaTxt } from '../../data/remuneracion/aguinaldo'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { useConfigAguinaldo } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { FilaParametro } from './PanelParametro'
import { Carpeta, GrupoAjustes } from '../asistenciaPro/comunes'
import './remuneracion.css'

/* PAGOS ANUALES › AGUINALDO › CONFIGURACIÓN (09/11/2026).

   Vive en la sección del aguinaldo y no en Parámetros: pedido de Israel sobre el HTML «D2 a D7»,
   v2 («lo podríamos tener en la sección de aguinaldo como configuración de esa sección»). Tres
   datos, los tres mueven el cálculo:
     · D1 · la fecha tope de ingreso de los administrativos (de fábrica 01/10) y la de los obreros
       (de fábrica 30/11). Fabiola: «parametrizable, porque algunas empresas usan el 30 de
       septiembre» y «dale espacio para personalizar».
     · D2 · qué hacer con el mes en que la persona todavía no trabajaba (opción A: es el único
       parámetro del promedio).
   Como mueven montos, cada cambio pide confirmar diciendo a qué afecta, queda en el historial con
   la fecha y quién, y el aviso ofrece «Deshacer» (memoria «Proteger del error de dedo»). Una
   planilla de aguinaldo ya aprobada no cambia: guarda la configuración con la que se calculó. */

const ANIO = String(new Date().getFullYear())
const mmdd = iso => iso.slice(5, 10)

export default function AguinaldoConfiguracion() {
  const [tab, setTab] = useState('quien')
  const [cfg, setCfg] = useConfigAguinaldo()
  const { currentUser } = useUser()
  const [aviso, mostrarAviso] = useAviso()
  const [editando, setEditando] = useState(null) // { id, v }

  const abrir = (id, v) => setEditando({ id, v })
  const cambiar = v => setEditando(x => ({ ...x, v }))
  function guardar(cambio, que, desde, hasta) {
    const antes = cfg
    setCfg({ ...cfg, ...cambio, historial: [{ cuando: ahora(), quien: currentUser.name, que, desde, hasta }, ...(cfg.historial || [])] })
    setEditando(null)
    mostrarAviso(`${que}: guardado`, () => setCfg(antes))
  }
  const pie = (listo, alGuardar, efecto) => (
    <>
      {efecto && <small className="ag-efecto">{efecto}</small>}
      <div className="rc-cfg-acc">
        <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setEditando(null)}>Cancelar</button>
        <button type="button" className="pl-btn-save bc-chico" disabled={!listo} onClick={alGuardar}>Guardar el cambio</button>
      </div>
    </>
  )
  const ed = editando
  const editorTope = (id, quien, actual) => ed?.id === id && (
    <div className="rc-cfg-ed">
      <label className="rc-cfg-linea">Entran si ingresaron hasta el
        <input type="date" value={`${ANIO}-${ed.v}`} min={`${ANIO}-01-01`} max={`${ANIO}-12-31`} autoFocus onChange={e => e.target.value && cambiar(mmdd(e.target.value))} />
      </label>
      {pie(ed.v !== actual, () => guardar({ [id]: ed.v }, `Tope de los ${quien}`, fechaTxt(`${ANIO}-${actual}`).slice(0, 5), fechaTxt(`${ANIO}-${ed.v}`).slice(0, 5)),
        ed.v !== actual ? `Mueve quién entra: los ${quien} que ingresaron entre las dos fechas ${ed.v > actual ? 'entran' : 'quedan fuera'}. Las planillas de aguinaldo en borrador lo toman al recalcular; las aprobadas no cambian.` : null)}
    </div>
  )
  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/aguinaldo">Pagos anuales › Aguinaldo</Link> › Configuración</div>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración del aguinaldo</h1>
          <p className="pl-subtitle">Quién entra. Mueve el cálculo: cada cambio queda en el historial. Las planillas de aguinaldo aprobadas no cambian.</p>
        </div>
      </div>

      <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} aria="Configuración del aguinaldo" items={[['quien', 'Quién entra'], ['promedio', 'El promedio'], ['historial', 'Historial']]}>
        {tab === 'quien' && <GrupoAjustes titulo="Quién entra" desc="Hasta qué fecha de ingreso entra cada tipo de trabajador." contar={false}>
            <FilaParametro nombre="Administrativos" desc="Entran si su fecha de ingreso es hasta esta fecha. La ley pide 3 meses de trabajo; algunas empresas usan el 30/09."
              valor={`Hasta el ${fechaTxt(`${ANIO}-${cfg.topeAdm}`).slice(0, 5)}`} detalle={cfg.topeAdm === '10-01' ? 'de fábrica' : 'de fábrica: 01/10'}
              onCambiar={ed?.id === 'topeAdm' ? null : () => abrir('topeAdm', cfg.topeAdm)} debajo={editorTope('topeAdm', 'administrativos', cfg.topeAdm)} />
            <FilaParametro nombre="Obreros" desc="Entran si su fecha de ingreso es hasta esta fecha. Al obrero le basta 1 mes de trabajo."
              valor={`Hasta el ${fechaTxt(`${ANIO}-${cfg.topeObr}`).slice(0, 5)}`} detalle={cfg.topeObr === '11-30' ? 'de fábrica' : 'de fábrica: 30/11'}
              onCambiar={ed?.id === 'topeObr' ? null : () => abrir('topeObr', cfg.topeObr)} debajo={editorTope('topeObr', 'obreros', cfg.topeObr)} />
          <p className="ag-nota">Si es obrero o administrativo lo dice su ficha, en «Tipo de trabajador». Quien tiene «¿Aplica aguinaldo de Navidad?» en No queda fuera.</p>
        </GrupoAjustes>}
        {tab === 'promedio' && <GrupoAjustes titulo="El promedio" desc="No se configura: así lo calcula Souly." contar={false}>
          <p className="ag-nota">El promedio no se configura: es el total ganado de septiembre, octubre y noviembre, y se promedian solo los meses que la persona trabajó. El mes en que todavía no había entrado no cuenta. El mes de ingreso incompleto y un bono de una sola vez cuentan como se pagaron. La baja médica cuenta como el mes completo, y del aguinaldo no se descuenta nada.</p>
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

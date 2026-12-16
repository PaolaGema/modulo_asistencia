import { useEffect, useState } from 'react'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { CONFIG_NOVEDADES_INICIAL, RUBROS, factorHENDe, normalizarConfigNovedades } from '../../data/remuneracion/novedades'
import { ahora } from '../../data/remuneracion/periodos'
import CabeceraParametros from './CabeceraParametros'
import { useConfigNovedades } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* PARÁMETROS › HORAS Y FALTAS (23/11/2026).

   Cómo convierte Souly las horas, las faltas y los atrasos del paso «Novedades» en bolivianos.
   Fabiola, 21/11: «colocarlo… 240, pero que lo modifiquen». Vienen con lo de la ley o lo más
   común; lo que es política de cada empresa (descontar también el descanso de la semana) viene
   sin elegir (Israel, D7: «no es decisión de Souly»).

   MUEVE LA PLANILLA: no se guarda de un clic. «Guardar» muestra lo que cambia y pide confirmar;
   después queda «Deshacer» y una línea en el historial. Las planillas aprobadas no cambian. */

const n2 = v => String(v ?? '').replace('.', ',')
const aNum = v => { const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN }

export default function ParametrosNovedades() {
  const { currentUser } = useUser()
  const { setDirty } = useUnsavedChanges()
  const [guardada, setGuardada] = useConfigNovedades()
  const cfg = normalizarConfigNovedades(guardada)
  const [f, setF] = useState(() => aForm(cfg))
  const [confirmar, setConfirmar] = useState(false)
  const [aviso, mostrarAviso] = useAviso()
  const nuevo = deForm(f, cfg)
  const cambios = cambiosEntre(cfg, nuevo)
  const error = problema(nuevo)
  useEffect(() => { setDirty(cambios.length > 0); return () => setDirty(false) }, [cambios.length, setDirty])

  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  const setRec = (k, v) => setF(x => ({ ...x, recargos: { ...x.recargos, [k]: v } }))
  const rubroPct = Number(nuevo.recargos[nuevo.rubro])
  function guardar() {
    const antes = guardada
    setGuardada({ ...nuevo, historial: [{ cuando: ahora(), quien: currentUser.name, cambios: cambios.map(c => c.texto) }, ...(cfg.historial || [])] })
    setConfirmar(false)
    mostrarAviso('Guardado. Las planillas abiertas piden recalcular.', () => { setGuardada(antes); setF(aForm(normalizarConfigNovedades(antes))) })
  }

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Cómo se convierten en bolivianos las horas, las faltas y los atrasos que se cargan en Novedades. Se cargan cantidades; Souly pone los montos.
      </CabeceraParametros>

      <div className="pg-grupos">
        <section className="cfg-card">
          <h2 className="cfg-tit">El valor de la hora y del día</h2>
          <div className="hf-filas">
            <Fila t="Valor de la hora" d="Haber básico ÷ este número. Para las horas y los atrasos." a="Haber ÷"><input type="text" inputMode="decimal" value={f.horasMes} onChange={e => set('horasMes', e.target.value)} /> <span>horas</span></Fila>
            <Fila t="Valor del día" d="Haber básico ÷ este número. Para las faltas y la licencia sin goce." a="Haber ÷"><input type="text" inputMode="decimal" value={f.diasValor} onChange={e => set('diasValor', e.target.value)} /> <span>días</span></Fila>
          </div>
        </section>

        <section className="cfg-card">
          <h2 className="cfg-tit">Las horas</h2>
          <div className="hf-filas">
            <Fila t="Hora extra" d="También el feriado y el día de descanso entre semana. Ley General del Trabajo, art. 55: el doble." a="Valor hora ×"><input type="text" inputMode="decimal" value={f.factorHE} onChange={e => set('factorHE', e.target.value)} /></Fila>
            <Fila t="Hora extra con recargo nocturno" d={f.henAuto ? `El doble más el recargo nocturno: hoy × ${n2(factorHENDe({ ...nuevo, factorHEN: null }, rubroPct))} (con el ${rubroPct} % del rubro).` : 'Un número fijo para toda la empresa.'} a="Valor hora ×">
              <label className="hf-chk"><input type="checkbox" checked={f.henAuto} onChange={e => set('henAuto', e.target.checked)} /> El doble más el recargo</label>
              {!f.henAuto && <input type="text" inputMode="decimal" value={f.factorHEN} onChange={e => set('factorHEN', e.target.value)} />}
            </Fila>
            <Fila t="Domingo" d="Las horas trabajadas en domingo (dominical). Art. 55: triple." a="Valor hora ×"><input type="text" inputMode="decimal" value={f.factorDom} onChange={e => set('factorDom', e.target.value)} /></Fila>
            <Fila t="Aviso de horas extra" d="Pasado este número en el mes, Souly avisa. Se pagan todas." a="Más de"><input type="text" inputMode="numeric" value={f.topeHoras} onChange={e => set('topeHoras', e.target.value)} /> <span>horas</span></Fila>
          </div>
        </section>

        <section className="cfg-card">
          <h2 className="cfg-tit">El recargo nocturno</h2>
          <p className="cfg-desc">Las horas de noche dentro de la jornada llevan solo el recargo: la hora ya está en el sueldo. La ley dice «del 25 al 50 %, según los casos»; la tabla trae lo que se usa en la práctica y la empresa la puede cambiar.</p>
          <div className="hf-rubros">
            {RUBROS.map(r => (
              <label key={r.id} className={`hf-rubro${f.rubro === r.id ? ' on' : ''}`}>
                <input type="radio" name="rubro" checked={f.rubro === r.id} onChange={() => set('rubro', r.id)} />
                <span>{r.t}</span>
                <span className="hf-pct"><input type="text" inputMode="decimal" value={f.recargos[r.id]} onChange={e => setRec(r.id, e.target.value)} aria-label={`Recargo de ${r.t}`} /> %</span>
              </label>
            ))}
          </div>
          <label className="hf-chk" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={f.mujeresActivo} onChange={e => set('mujeresActivo', e.target.checked)} />
            Mujeres: <input type="text" inputMode="decimal" value={f.mujeresPct} onChange={e => set('mujeresPct', e.target.value)} style={{ width: 54 }} aria-label="Recargo de las mujeres" /> % si es mayor que el del rubro
          </label>
          <p className="ag-nota" style={{ marginTop: 6 }}>El 40 % de las mujeres viene de la tabla de la empresa. Ojo: el art. 52 de la Ley General del Trabajo prohíbe pagar distinto por sexo; queda a criterio de la empresa.</p>
        </section>

        <section className="cfg-card">
          <h2 className="cfg-tit">Las faltas</h2>
          <p className="cfg-desc">Una falta descuenta un día de sueldo, en los descuentos. No baja los días pagados. ¿La empresa descuenta también el descanso de esa semana? Es política de cada empresa: elíjalo.</p>
          <div className="hf-rubros">
            {[[false, 'No: un día por falta'], [true, 'Sí: dos días por falta (con el descanso)']].map(([v, t]) => (
              <label key={String(v)} className={`hf-rubro${f.faltaDoble === v ? ' on' : ''}`}><input type="radio" name="doble" checked={f.faltaDoble === v} onChange={() => set('faltaDoble', v)} /><span>{t}</span></label>
            ))}
          </div>
          {f.faltaDoble === null && <p className="ag-nota ag-amarillo" style={{ marginTop: 6 }}>Sin elegir: mientras tanto, una falta descuenta un día.</p>}
          <p className="ag-nota" style={{ marginTop: 6 }}>La licencia sin goce nunca se descuenta doble. Los atrasos se cargan en los minutos que se descuentan: Souly los multiplica por el valor del minuto.</p>
        </section>
      </div>

      <div className="rm-acciones" style={{ position: 'sticky', bottom: 0, background: 'var(--bg-page, #f6f8fa)', padding: '12px 0' }}>
        <span className="bc-tenue" style={{ marginRight: 'auto', fontSize: 12.5 }}>{error || (cambios.length ? `${cambios.length} ${cambios.length === 1 ? 'cambio' : 'cambios'} sin guardar` : 'Sin cambios')}</span>
        {cambios.length > 0 && <button className="pl-btn-cancel" onClick={() => setF(aForm(cfg))}>Descartar</button>}
        <button className="pl-btn-save" disabled={!cambios.length || !!error} onClick={() => setConfirmar(true)}>Guardar</button>
      </div>

      {cfg.historial?.length > 0 && (
        <section className="cfg-card" style={{ marginTop: 14 }}>
          <h2 className="cfg-tit">Historial</h2>
          <ul className="ae-hist">{cfg.historial.slice(0, 20).map((h, i) => <li key={i}><b>{h.quien}</b> · {h.cuando.slice(0, 10).split('-').reverse().join('/')}{h.cambios.map((c, j) => <div key={j} className="bc-tenue">{c}</div>)}</li>)}</ul>
        </section>
      )}

      {confirmar && (
        <VentanaConfirmar titulo="Guardar los cambios" no="Cancelar" si="Guardar" peligro={false} onNo={() => setConfirmar(false)} onSi={guardar}>
          <p style={{ marginTop: 0 }}>Cambia cómo se valoran las novedades de todas las personas:</p>
          <ul style={{ margin: '0 0 8px 18px', padding: 0 }}>{cambios.map(c => <li key={c.texto}>{c.texto}</li>)}</ul>
          <p className="bc-tenue" style={{ margin: 0 }}>Las planillas aprobadas no cambian; las abiertas piden recalcular.</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}

function Fila({ t, d, a, children }) {
  return (
    <div className="hf-fila">
      <div><b>{t}</b><div className="bc-tenue" style={{ fontSize: 12.5 }}>{d}</div></div>
      <div className="hf-valor"><span className="bc-tenue">{a}</span> {children}</div>
    </div>
  )
}

function aForm(c) {
  return {
    horasMes: n2(c.horasMes), diasValor: n2(c.diasValor), factorHE: n2(c.factorHE), factorDom: n2(c.factorDom), topeHoras: n2(c.topeHoras),
    henAuto: c.factorHEN == null || c.factorHEN === '', factorHEN: n2(c.factorHEN ?? ''), rubro: c.rubro,
    recargos: Object.fromEntries(Object.entries(c.recargos).map(([k, v]) => [k, n2(v)])),
    mujeresActivo: !!c.mujeres.activo, mujeresPct: n2(c.mujeres.pct), faltaDoble: c.faltaDoble ?? null,
  }
}
function deForm(f, c) {
  return {
    ...c, horasMes: aNum(f.horasMes), diasValor: aNum(f.diasValor), factorHE: aNum(f.factorHE), factorDom: aNum(f.factorDom), topeHoras: aNum(f.topeHoras),
    factorHEN: f.henAuto ? null : aNum(f.factorHEN), rubro: f.rubro,
    recargos: Object.fromEntries(Object.entries(f.recargos).map(([k, v]) => [k, aNum(v)])),
    mujeres: { activo: f.mujeresActivo, pct: aNum(f.mujeresPct) }, faltaDoble: f.faltaDoble,
  }
}
function problema(c) {
  const pos = [c.horasMes, c.diasValor, c.factorHE, c.factorDom, ...Object.values(c.recargos), c.mujeres.pct]
  if (pos.some(v => !(v > 0))) return 'Hay un número vacío, en cero o mal escrito.'
  if (c.factorHEN !== null && !(c.factorHEN > 0)) return 'Falta el número de la hora extra con recargo nocturno.'
  if (!(c.topeHoras >= 0)) return 'El aviso de horas extra va de 0 en adelante.'
  return null
}
function cambiosEntre(a, b) {
  const out = []
  const ver = (va, vb, texto) => { if (String(va ?? '') !== String(vb ?? '')) out.push({ texto: texto(va, vb) }) }
  const b0 = CONFIG_NOVEDADES_INICIAL
  ver(a.horasMes, b.horasMes, (x, y) => `Valor de la hora: haber ÷ ${n2(x)} → ÷ ${n2(y)}`)
  ver(a.diasValor, b.diasValor, (x, y) => `Valor del día: haber ÷ ${n2(x)} → ÷ ${n2(y)}`)
  ver(a.factorHE, b.factorHE, (x, y) => `Hora extra: × ${n2(x)} → × ${n2(y)}`)
  ver(a.factorHEN, b.factorHEN, (x, y) => `Hora extra con recargo nocturno: ${x == null ? 'el doble más el recargo' : `× ${n2(x)}`} → ${y == null ? 'el doble más el recargo' : `× ${n2(y)}`}`)
  ver(a.factorDom, b.factorDom, (x, y) => `Domingo: × ${n2(x)} → × ${n2(y)}`)
  ver(a.topeHoras, b.topeHoras, (x, y) => `Aviso de horas extra: más de ${n2(x)} → más de ${n2(y)}`)
  ver(a.rubro, b.rubro, (x, y) => `Rubro: ${RUBROS.find(r => r.id === x)?.t} → ${RUBROS.find(r => r.id === y)?.t}`)
  for (const r of RUBROS) ver(a.recargos[r.id] ?? b0.recargos[r.id], b.recargos[r.id], (x, y) => `Recargo de ${r.t.toLowerCase()}: ${n2(x)} % → ${n2(y)} %`)
  ver(a.mujeres.activo, b.mujeres.activo, (x, y) => `Recargo de las mujeres: ${x ? 'sí' : 'no'} → ${y ? 'sí' : 'no'}`)
  ver(a.mujeres.pct, b.mujeres.pct, (x, y) => `Recargo de las mujeres: ${n2(x)} % → ${n2(y)} %`)
  ver(a.faltaDoble, b.faltaDoble, (x, y) => `Faltas: ${x === true ? 'dos días' : x === false ? 'un día' : 'sin elegir'} → ${y === true ? 'dos días' : 'un día'}`)
  return out
}

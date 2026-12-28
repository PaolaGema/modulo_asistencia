import { useEffect, useState } from 'react'
import { useUser } from '../../context/UserContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { CONFIG_NOVEDADES_INICIAL, RUBROS, factorHENDe, normalizarConfigNovedades } from '../../data/remuneracion/novedades'
import { ahora } from '../../data/remuneracion/periodos'
import { GrupoAjustes, Ajuste, Numero, Interruptor } from '../asistenciaPro/comunes'
import CabeceraParametros, { AvisoCambios, HistorialParametros } from './CabeceraParametros'
import { useConfigNovedades } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import './remuneracion.css'

/* PARÁMETROS › HORAS Y FALTAS (23/11/2026).

   Cómo convierte Souly las horas, las faltas y los atrasos del paso «Novedades» en bolivianos.
   Fabiola, 21/11: «colocarlo… 240, pero que lo modifiquen». Vienen con lo de la ley o lo más
   común. Los días que descuenta cada falta (1, o 2 si la empresa descuenta también el descanso
   de la semana) los pone la empresa, como el valor de la hora y del día (Israel, 05/12/2026).
   Viene en 1; es política de cada empresa (D7: «no es decisión de Souly»).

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
  const num = (k, unidad, paso) => <Numero valor={f[k]} onCambio={v => set(k, v)} unidad={unidad} paso={paso} aria={unidad} />
  function guardar() {
    const antes = guardada
    setGuardada({ ...nuevo, historial: [{ cuando: ahora(), quien: currentUser.name, cambios: cambios.map(c => c.texto) }, ...(cfg.historial || [])] })
    setConfirmar(false)
    mostrarAviso('Guardado. Las planillas abiertas piden recalcular.', () => { setGuardada(antes); setF(aForm(normalizarConfigNovedades(antes))) })
  }

  return (
    <div className="content-scroll">
      <CabeceraParametros pie={<AvisoCambios n={cambios.length} error={error} onDescartar={() => setF(aForm(cfg))} onGuardar={() => setConfirmar(true)} />}>
        <GrupoAjustes titulo="Cuánto vale la hora y el día" desc="Con esto se convierten en bolivianos las horas, las faltas y los atrasos que se cargan en Novedades. Se cargan cantidades; Souly pone los montos." contar={false}>
          <Ajuste titulo="Valor de la hora" desc="Haber básico ÷ estas horas. Para las horas y los atrasos.">{num('horasMes', 'horas')}</Ajuste>
          <Ajuste titulo="Valor del día" desc="Haber básico ÷ estos días. Para las faltas y la licencia sin goce.">{num('diasValor', 'días')}</Ajuste>
        </GrupoAjustes>

        <GrupoAjustes titulo="Horas extra y domingos" desc="Cuántas veces se paga el valor de la hora." contar={false}>
          <Ajuste titulo="Hora extra" desc="También el feriado y el día de descanso entre semana. Ley General del Trabajo, art. 55: el doble.">{num('factorHE', 'veces', 0.5)}</Ajuste>
          <Ajuste titulo="Hora extra nocturna: el doble más el recargo" desc={f.henAuto ? `Hoy, ${n2(factorHENDe({ ...nuevo, factorHEN: null }, rubroPct))} veces, con el ${n2(rubroPct)} % del rubro.` : 'Apagado: un número fijo para toda la empresa.'}>
            <Interruptor on={f.henAuto} onCambio={v => { set('henAuto', v); if (!v && f.factorHEN === '') set('factorHEN', factorHENDe({ ...nuevo, factorHEN: null }, rubroPct)) }} label="Hora extra nocturna: el doble más el recargo" />
          </Ajuste>
          {!f.henAuto && <Ajuste hijo titulo="Cuántas veces se paga">{num('factorHEN', 'veces', 0.25)}</Ajuste>}
          <Ajuste titulo="Domingo" desc="Las horas trabajadas en domingo (dominical). Art. 55: el triple.">{num('factorDom', 'veces', 0.5)}</Ajuste>
          <Ajuste titulo="Aviso de horas extra" desc="Pasado este número en el mes, Souly avisa. Se pagan todas.">{num('topeHoras', 'horas')}</Ajuste>
        </GrupoAjustes>

        <GrupoAjustes titulo="Recargo nocturno" desc="Las horas de noche dentro de la jornada llevan solo el recargo: la hora ya está en el sueldo. La ley dice del 25 al 50 %, según los casos." contar={false}>
          {/* Los rubros se ven TODOS con su recargo, como en el original: es la tabla que la empresa compara. */}
          <Ajuste titulo="Rubro de la empresa" desc="La tabla trae lo que se usa en la práctica; la empresa la puede cambiar. Elija el suyo." />
          <div className="hf-rubros pm-rubros" role="radiogroup" aria-label="Rubro de la empresa">
            {RUBROS.map(r => (
              <div key={r.id} className={`hf-rubro${f.rubro === r.id ? ' on' : ''}`}>
                <input type="radio" id={`rubro-${r.id}`} name="rubro" checked={f.rubro === r.id} onChange={() => set('rubro', r.id)} />
                <label htmlFor={`rubro-${r.id}`}>{r.t}</label>
                <Numero valor={f.recargos[r.id]} onCambio={v => setRec(r.id, v)} unidad="%" aria={`Recargo de ${r.t}`} />
              </div>
            ))}
          </div>
          <Ajuste titulo="Otro recargo para las mujeres" desc="Si es mayor que el del rubro. El 40 % viene de la tabla de la empresa. Ojo: el art. 52 de la Ley General del Trabajo prohíbe pagar distinto por sexo; queda a criterio de la empresa.">
            <Interruptor on={f.mujeresActivo} onCambio={v => set('mujeresActivo', v)} label="Otro recargo para las mujeres" />
          </Ajuste>
          {f.mujeresActivo && <Ajuste hijo titulo="Recargo de las mujeres">{num('mujeresPct', '%')}</Ajuste>}
        </GrupoAjustes>

        <GrupoAjustes titulo="Faltas" desc="Los atrasos se cargan en minutos: Souly los multiplica por el valor del minuto." contar={false}>
          <Ajuste titulo="Falta sin permiso" desc="Va a los descuentos; no baja los días pagados. Con 2 se descuenta también el descanso de esa semana: es política de cada empresa. La licencia sin goce nunca se descuenta doble.">{num('diasPorFalta', 'días', 0.5)}</Ajuste>
        </GrupoAjustes>

        <HistorialParametros filas={cfg.historial} />
      </CabeceraParametros>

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

/* El formulario guarda números (así los lee el campo con − y +); la coma va solo al mostrarlos. */
function aForm(c) {
  return {
    horasMes: c.horasMes, diasValor: c.diasValor, factorHE: c.factorHE, factorDom: c.factorDom, topeHoras: c.topeHoras,
    henAuto: c.factorHEN == null || c.factorHEN === '', factorHEN: c.factorHEN ?? '', rubro: c.rubro,
    recargos: Object.fromEntries(Object.entries(c.recargos).map(([k, v]) => [k, v])),
    mujeresActivo: !!c.mujeres.activo, mujeresPct: c.mujeres.pct, diasPorFalta: c.diasPorFalta,
  }
}
function deForm(f, c) {
  return {
    ...c, horasMes: aNum(f.horasMes), diasValor: aNum(f.diasValor), factorHE: aNum(f.factorHE), factorDom: aNum(f.factorDom), topeHoras: aNum(f.topeHoras),
    factorHEN: f.henAuto ? null : aNum(f.factorHEN), rubro: f.rubro,
    recargos: Object.fromEntries(Object.entries(f.recargos).map(([k, v]) => [k, aNum(v)])),
    mujeres: { activo: f.mujeresActivo, pct: aNum(f.mujeresPct) }, diasPorFalta: aNum(f.diasPorFalta),
  }
}
function problema(c) {
  const pos = [c.horasMes, c.diasValor, c.diasPorFalta, c.factorHE, c.factorDom, ...Object.values(c.recargos), c.mujeres.pct]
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
  ver(a.diasPorFalta, b.diasPorFalta, (x, y) => `Falta: × ${n2(x)} → × ${n2(y)}`)
  return out
}

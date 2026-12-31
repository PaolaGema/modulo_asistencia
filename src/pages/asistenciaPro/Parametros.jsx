import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SlidersHorizontal, AlertTriangle, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { useConfigNovedades } from '../remuneracion/useRemuneracion'
import { RUBROS, factorHENDe, normalizarConfigNovedades } from '../../data/remuneracion/novedades'
import { errorAtrasos } from '../../data/asistenciaPro/motor'
import { errorClientes } from '../../data/asistenciaPro/clientes'
import { columnasDe } from '../../data/asistenciaPro/planilla'
import { nuevoId } from '../../data/asistenciaPro/util'
import { Cabecera, Carpeta, Numero, Hora, Ajuste, GrupoAjustes, Interruptor, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › PARÁMETROS ───────────────────────────────────────────────────────────────
   Las reglas de toda la empresa, por temas, como en SALAR (generales, faltas, atrasos, horas extra,
   recargo nocturno, domingos, feriados y solicitudes). Cuánto se paga cada hora se define en un solo
   lugar, Remuneración › Parámetros › Horas y faltas: aquí solo se lee. Los valores de fábrica son los observados en el relevamiento. Lo que cambia
   aquí vale para lo que se procese desde ahora; lo cerrado no se mueve. */

const veces = n => `× ${String(n).replace('.', ',')}`
const Valor = ({ children }) => <strong className="ap-valor-fijo">{children}</strong>

/* Lo que paga la planilla: se lee aquí y se cambia en Remuneración. */
function GrupoPago({ titulo, desc, sinGuardar, children }) {
  const navegar = useNavigate()
  return (
    <section className="cfg-card ap-grupo">
      <div className="ap-grupo-cab">
        <div><p className="ap-grupo-tit">{titulo}</p><p className="ap-grupo-desc">{desc}</p></div>
        <button type="button" className="chip-link" disabled={sinGuardar} title={sinGuardar ? 'Primero guarda o descarta tus cambios' : undefined} onClick={() => navegar('/remuneracion/parametros/horas-y-faltas')}>Cambiar en Remuneración</button>
      </div>
      <div className="ap-grupo-cuerpo">{children}</div>
    </section>
  )
}

const APRUEBA = [{ valor: 'superior', etiqueta: 'Su jefe inmediato' }, { valor: 'administrador', etiqueta: 'RR.HH.' }, { valor: 'ambos', etiqueta: 'Su jefe y después RR.HH.' }]

const CADA = [{ valor: 0, etiqueta: 'No redondear' }, { valor: 5, etiqueta: 'Cada 5 min' }, { valor: 10, etiqueta: 'Cada 10 min' }, { valor: 15, etiqueta: 'Cada 15 min' }, { valor: 30, etiqueta: 'Cada 30 min' }]
const HACIA = [{ valor: 'abajo', etiqueta: 'Hacia abajo' }, { valor: 'cercano', etiqueta: 'Al más cercano' }, { valor: 'arriba', etiqueta: 'Hacia arriba' }]

export default function Parametros() {
  const ap = useAsistenciaPro()
  const [vista, setVista] = useState('generales')
  const [b, setB] = useState(() => structuredClone(ap.parametros))
  const [confirmar, setConfirmar] = useState(false)
  // Cuántos ajustes cambiaron respecto de lo guardado: cada campo de cada pestaña cuenta uno.
  const cambios = Object.keys(b).reduce((n, sec) => n + Object.keys(b[sec]).filter(k => JSON.stringify(b[sec][k]) !== JSON.stringify(ap.parametros[sec]?.[k])).length, 0)

  const pago = normalizarConfigNovedades(useConfigNovedades()[0])
  const recargo = Number(pago.recargos[pago.rubro])
  const rubro = RUBROS.find(r => r.id === pago.rubro)?.t.toLowerCase()
  const deNoche = veces(factorHENDe(pago, recargo))
  const mujeres = pago.mujeres.activo && Number(pago.mujeres.pct) > recargo ? ` Para las mujeres, ${pago.mujeres.pct} %.` : ''
  const domPierde = b.domingos.pierdeSinLicencia

  const clientes = b.clientes.lista
  const clasif = b.clasificaciones.lista, nombres = clasif.map(c => c.nombre.trim().toLowerCase())
  const errorClasif = nombres.some(n => !n) ? 'Escribe el nombre de cada clasificación.' : new Set(nombres).size < nombres.length ? 'Hay dos clasificaciones con el mismo nombre.' : null
  const columnas = columnasDe(b.planilla.columnas)
  const ponColumnas = l => pon('planilla', 'columnas', l.map(c => ({ id: c.id, on: c.on })))
  const mover = (i, d) => { const l = [...columnas]; [l[i], l[i + d]] = [l[i + d], l[i]]; ponColumnas(l) }
  const error = errorAtrasos(b.atrasos) || (b.clientes.activo ? errorClientes(clientes) : null) || errorClasif
  const ponCliente = (id, campos) => pon('clientes', 'lista', clientes.map(c => (c.id === id ? { ...c, ...campos } : c)))

  const pon = (sec, k, v) => setB(x => ({ ...x, [sec]: { ...x[sec], [k]: v } }))
  const num = (sec, k, unidad, paso) => <Numero paso={paso} valor={b[sec][k]} onCambio={v => pon(sec, k, v)} unidad={unidad} aria={k} />
  const desp = (sec, k, opciones) => <div className="ap-desp"><Desplegable valor={b[sec][k]} onCambio={v => pon(sec, k, v)} opciones={opciones} ariaLabel={k} /></div>
  const descuenta = b.generales.marcaIncompleta !== 'horario'
  const sw = (sec, k, label) => <Interruptor on={b[sec][k]} onCambio={v => pon(sec, k, v)} label={label} />

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Parámetros" sub="Las reglas con las que se calculan faltas, atrasos, horas extra, noche, domingos y feriados." />
        <Carpeta valor={vista} onCambio={setVista} aria="Sección de parámetros" items={[['generales', 'Generales'], ['faltas', 'Faltas'], ['atrasos', 'Atrasos'], ['he', 'Horas extra'], ['rn', 'Recargo nocturno'], ['domingos', 'Domingos'], ['feriados', 'Feriados'], ['solicitudes', 'Solicitudes'], ['planilla', 'Planilla']]}>

        {vista === 'generales' && (
          <>
            <GrupoAjustes titulo="Marcaciones" desc="Qué marcaciones valen.">
              <Ajuste titulo="Tiempo mínimo entre marcaciones" ayuda={{"que":"Evita contar dos veces la misma marcación cuando alguien marca seguido sin querer.","caso":"Luis marcó a las 08:00 y otra vez a las 08:01, por si acaso. Mínimo: 3 min.","si":[["Resultado","Queda solo la de las 08:00."]]}} desc="Dos marcaciones más juntas que esto son la misma: la segunda se ignora.">{num('generales', 'minEntreMarcaciones', 'min')}</Ajuste>
              <Ajuste titulo="Distancia máxima al marcar con el celular o la web" ayuda={{"que":"Qué tan lejos de su sucursal puede estar alguien para marcar desde el celular o la web.","caso":"Carla marca desde el celular. Límite: 100 m.","si":[["A 30 m","Puede marcar."],["A 200 m","No puede: le pide acercarse."],["Su computadora no da una ubicación exacta","Puede marcar, y la marcación queda «Por revisar»."]]}} desc="Desde el punto de la sucursal en el mapa, que se pone en Puntos de marcación.">{num('generales', 'virtualDistancia', 'm')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Tiempo trabajado" desc="Cómo se suman las horas trabajadas del período.">
              <Ajuste titulo="De dónde salen las horas" ayuda={{"que":"Decide si las horas trabajadas se cuentan con las marcaciones reales o con las horas del horario. No cambia los atrasos ni las faltas.","caso":"Horario de Raúl: 08:00 a 17:00. Llegó a las 08:20 y salió a las 17:00.","si":[["De las marcaciones","Cuenta desde las 08:20."],["Del horario","Cuenta desde las 08:00."]]}}>
                {desp('generales', 'tiempoTrabajado', [{ valor: 'marcaciones', etiqueta: 'De las marcaciones' }, { valor: 'programado', etiqueta: 'Del horario programado' }])}
              </Ajuste>
              <Ajuste titulo="Sumar vacaciones y permisos con goce" ayuda={{"que":"Si las horas de una vacación o de un permiso con goce cuentan como trabajadas.","caso":"Ana tiene un día de vacación. Su jornada es de 8 horas.","si":[["Prendido","Ese día suma 8 horas."],["Apagado","Ese día suma 0 horas. Tampoco es falta."]]}} desc="Apagado: esos días suman 0 horas, sin ser falta.">{sw('generales', 'sumarVacPermisos', 'Sumar vacaciones y permisos con goce')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Tope de horas por semana" desc="Avisa al crear un horario o asignarlo a alguien. No lo impide.">
              <Ajuste titulo="Hombres" ayuda={{"que":"El máximo de horas normales por semana. Si un horario suma más, el sistema avisa.","caso":"Tope: 48 horas.","si":[["Horario de 48 h","No avisa."],["Horario de 50 h","Avisa que se pasa."]]}}>{num('generales', 'horasSemanaHombres', 'h')}</Ajuste>
              <Ajuste titulo="Mujeres" ayuda={{"que":"Lo mismo, para las mujeres. Se toma el sexo de la ficha de cada colaborador.","caso":"Tope: 40 horas.","si":[["Horario de 40 h","No avisa."],["Horario de 48 h","Avisa quiénes se pasan."]]}}>{num('generales', 'horasSemanaMujeres', 'h')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Revisión" desc="El tiempo para revisar antes de cerrar.">
              <Ajuste titulo="Días para revisar después de procesar" ayuda={{"que":"Los días que hay para revisar la asistencia antes de cerrar el período. Si se cierra antes, el sistema avisa.","caso":"Se procesa el 2 de enero. Plazo: 1 día.","si":[["Cerrar el 2 o el 3","Avisa que el plazo no terminó. Se puede cerrar igual."],["Desde el 4","Cierra sin aviso."]]}} desc="Si se cierra antes de ese plazo, avisa.">{num('generales', 'diasLimiteRevision', 'días')}</Ajuste>
            </GrupoAjustes>
          </>
        )}

        {vista === 'faltas' && (
          <>
            <GrupoAjustes titulo="Cuando falta a trabajar" desc="Cuánto se descuenta en la planilla por cada día de falta.">
              <Ajuste titulo="Falta sin licencia, día hábil" ayuda={{"que":"Cuántos días de sueldo se descuentan por cada día que alguien falta sin permiso en un día de trabajo normal.","caso":"Juan falta un martes sin permiso. Valor: 1 día.","si":[["Resultado","Se le descuenta el martes."],["Su dominical","Va aparte, en la pestaña Domingos: se pierde uno por semana como máximo."]]}} desc="Días que se descuentan por cada día de falta, sin contar el dominical.">
                <Numero valor={b.faltas.multSinLicencia.regular} paso={0.5} unidad="días" aria="Falta sin licencia, día hábil" onCambio={v => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, regular: v })} />
              </Ajuste>
              <Ajuste titulo="Falta sin licencia en domingo o feriado" ayuda={{"que":"Lo mismo, pero cuando la falta es en un domingo o feriado que le tocaba trabajar.","caso":"Rosa trabaja domingos y falta uno sin permiso. Valor: 1 día.","si":[["Resultado","Se le descuenta 1 día."]]}}>
                <Numero valor={b.faltas.multSinLicencia.domingo} paso={0.5} unidad="días" aria="Falta sin licencia en domingo o feriado" onCambio={v => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, domingo: v, feriado: v })} />
              </Ajuste>
              <Ajuste titulo="Falta con licencia sin goce" ayuda={{"que":"Cuántos días se descuentan cuando alguien pidió permiso sin goce de haber: tuvo permiso, pero ese día no se le paga.","caso":"Luis pide un día sin goce para un trámite. Valor: 1 día.","si":[["Resultado","Se le descuenta 1 día, sin dominical."]]}}>{num('faltas', 'multConLicencia', 'días')}</Ajuste>
              <Ajuste titulo="Máximo de días que se descuentan" ayuda={{"que":"El tope de días que se descuentan en un período por faltas sin licencia. Las licencias sin goce y los dominicales van aparte.","caso":"Pedro faltó 12 días sin licencia en el mes.","si":[["Con 10","Se le descuentan 10 días."],["Con 99","Se le descuentan los 12."]]}} desc="Por período, solo faltas sin licencia. Con 99, en la práctica no hay tope.">{num('faltas', 'limiteDias', 'días')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Cuando le falta una marcación" desc="Vino, pero solo tiene la entrada o solo la salida.">
              {/* Sin ninguna marca, el tramo es falta siempre (no es un ajuste). Con una sola, queda por revisar en
                    Procesamiento; esto decide qué pasa si nadie la corrige antes del cierre. Primero sí o no; si es
                    sí, cuánto: las tres de SALAR (toda la falta, la mitad, un cuarto). Apagado = se toma la hora del horario. */}
              <Ajuste titulo="¿Se descuenta si le falta una marcación?" desc="Marcó al llegar, pero no al irse (o al revés), y nadie lo corrigió antes del cierre." ayuda={{"que":"Cuando alguien marca la entrada pero no la salida (o al revés) y nadie lo corrige antes del cierre, este ajuste decide si eso se descuenta como falta.","caso":"La tarde de Ana es de 14:00 a 18:00. Marcó solo una de las dos.","si":[["Prendido","Se le descuenta. Cuánto, lo eliges en «¿Cuánto se descuenta?»."],["Apagado, sin salida","Se le pone 18:00 como salida. No se le descuenta nada."],["Apagado, sin entrada","Se le pone 14:00 como entrada. No se le descuenta nada."]]}}>
                <Interruptor on={descuenta} onCambio={v => pon('generales', 'marcaIncompleta', v ? 'falta' : 'horario')} label="Se descuenta si le falta una marcación" />
              </Ajuste>
              {descuenta && (
                <Ajuste hijo titulo="¿Cuánto se descuenta?" ayuda={{"que":"Cada parte del día tiene un valor de falta en su horario, en días: 0,5 es medio día. Aquí eliges qué parte de ese valor se descuenta.","caso":"A Ana le faltó marcar la salida de la tarde, que en su horario vale 0,5.","si":[["Toda la falta","0,5 día."],["La mitad","0,25 día."],["Un cuarto","0,125 día."]]}} desc="Del valor de falta que esa parte del día tiene en su horario. El ejemplo es con 0,5 (medio día).">
                  {desp('generales', 'marcaIncompleta', [{ valor: 'falta', etiqueta: 'Toda la falta (0,5 → 0,5)' }, { valor: 'media', etiqueta: 'La mitad (0,5 → 0,25)' }, { valor: 'cuarto', etiqueta: 'Un cuarto (0,5 → 0,125)' }])}
                </Ajuste>
              )}
            </GrupoAjustes>
            <GrupoPago titulo="Cuánto vale un día de falta" desc="Asistencia Pro cuenta los días; la planilla los pasa a bolivianos con este valor." sinGuardar={cambios > 0}>
              <Ajuste titulo="Valor del día" desc="Sin bonos."><Valor>Haber básico ÷ {pago.diasValor}</Valor></Ajuste>
            </GrupoPago>
          </>
        )}

        {vista === 'atrasos' && (
          <>
            <GrupoAjustes titulo="Cada día" desc="Los minutos de gracia para llegar se ponen en cada horario.">
              <Ajuste titulo="Si pasa los minutos de gracia, cuentan todos" ayuda={{"que":"Cada horario tiene unos minutos de gracia para llegar. Esto decide qué pasa cuando alguien llega después de ese margen.","caso":"Entrada 08:00, con 5 minutos de gracia. Ana llega 08:08.","si":[["Prendido","Cuentan los 8 minutos."],["Apagado","Cuentan solo 3: los que pasaron del margen."]]}} desc="Apagado: cuentan solo los que pasaron de la gracia.">{sw('atrasos', 'toleranciaCuenta', 'Si pasa los minutos de gracia, cuentan todos')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Al sumar el mes" desc="Qué se perdona de los atrasos de todo el período.">
              <Ajuste titulo="Tolerancia del mes" ayuda={{"que":"Los minutos de atraso que se perdonan al sumar todo el mes. Con 0, no se perdona nada.","caso":"Tolerancia: 15 minutos en el mes.","si":[["Suma 12 min","No se le descuenta nada."],["Suma 20 min","Se pasó: se le descuenta."]]}} desc="Si el mes suma hasta esto, no se descuenta nada.">{num('atrasos', 'tolerancia', 'min', 5)}</Ajuste>
              {b.atrasos.tolerancia > 0 && <Ajuste hijo titulo="Si se pasa, se descuenta todo" ayuda={{"que":"Qué se descuenta cuando alguien pasa la tolerancia del mes.","caso":"Tolerancia: 15 minutos. Ana suma 20.","si":[["Prendido","Se descuentan los 20 minutos."],["Apagado","Se descuentan 5: los que pasaron."]]}} desc="Apagado: solo lo que pasa de la tolerancia.">{sw('atrasos', 'toleranciaMesCuenta', 'Si se pasa, se descuenta todo')}</Ajuste>}
              <Ajuste titulo="Las salidas anticipadas suman como atraso" ayuda={{"que":"Irse antes de la hora de salida se llama abandono. Esto decide si se junta con los atrasos del mes o va por separado.","caso":"Tolerancia del mes: 15 minutos. Luis llega 10 minutos tarde un día y otro se va 10 minutos antes.","si":[["Prendido","Suma 20 minutos: se pasa de la tolerancia."],["Apagado","Los 10 de atraso se perdonan; los 10 de salida se descuentan aparte."]]}} desc="Apagado: se descuentan aparte, sin tolerancia.">{sw('atrasos', 'juntarAbandonos', 'Las salidas anticipadas suman como atraso')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Cómo se descuenta" desc="En qué se convierten los minutos que no se perdonaron.">
              <Ajuste titulo="Forma de descontar" ayuda={{"que":"Cómo se convierten en plata los minutos de atraso del mes.","caso":"Ana tiene 30 minutos para descontar. Haber básico: Bs 3.000.","si":[["Proporcional","Se descuenta lo que valen esos minutos de su sueldo: unos Bs 6."],["En faltas","Cada cierta cantidad de minutos cuenta como una falta."],["Monto fijo","Cada minuto se descuenta a un monto fijo."]]}} desc={b.atrasos.modo === 'haber_basico' ? 'La planilla pone el valor del minuto según el sueldo.' : undefined}>
                {desp('atrasos', 'modo', [{ valor: 'haber_basico', etiqueta: 'Proporcional al haber básico' }, { valor: 'minutos_a_faltas', etiqueta: 'Convertir minutos en faltas' }, { valor: 'monto_por_minuto', etiqueta: 'Monto fijo por minuto' }])}
              </Ajuste>
              {b.atrasos.modo === 'minutos_a_faltas' && <>
                <Ajuste hijo titulo="Minutos que hacen una falta" ayuda={{"que":"Cada cuántos minutos de atraso se cuenta una falta. Solo cuentan los grupos completos.","caso":"Cada 60 minutos hacen una falta.","si":[["Suma 50 min","Ninguna falta."],["Suma 130 min","2 faltas; los 10 que sobran no se descuentan."]]}} desc="Los que no completan una falta no se descuentan.">{num('atrasos', 'minutosFalta', 'min', 10)}</Ajuste>
                <Ajuste hijo titulo="Cuánto descuenta cada una" desc="En días de sueldo. No quita el dominical.">{num('atrasos', 'diasFalta', 'días', 0.5)}</Ajuste>
              </>}
              {b.atrasos.modo === 'monto_por_minuto' && <Ajuste hijo titulo="Monto por minuto" desc="El mismo para todos, en bolivianos.">{num('atrasos', 'montoMinuto', 'Bs', 0.5)}</Ajuste>}
              <Ajuste titulo="Coeficiente" ayuda={{"que":"Un multiplicador para los minutos de atraso antes de descontarlos.","caso":"Ana tiene 20 minutos para descontar.","si":[["Con 1","Se descuentan 20 minutos."],["Con 2","Se descuentan 40 minutos."]]}}>{num('atrasos', 'coeficiente', '×', 0.5)}</Ajuste>
            </GrupoAjustes>
          </>
        )}

        {vista === 'he' && (
          <>
            <GrupoAjustes titulo="Qué cuenta como hora extra" desc="Desde cuándo cuentan y cuánto se puede pedir.">
              <Ajuste titulo="Tiempo mínimo para contar horas extra" ayuda={{"que":"Cuánto tiene que quedarse alguien después de su salida para que se pueda contar como hora extra. Si se queda menos, no cuenta, aunque la pida o se la aprueben.","caso":"La salida de María es a las 18:00. Tiempo mínimo: 30 min.","si":[["Marca 18:20","No cuenta: se quedó 20 min."],["Marca 18:45","Cuentan los 45 min, si se acordaron."]]}} desc="Si se queda menos que esto después de su salida, no cuenta como hora extra.">{num('generales', 'minMinutosHE', 'min')}</Ajuste>
              <Ajuste titulo="Horas extra de más que se pueden pedir" ayuda={{"que":"Al registrar horas extra, el sistema compara con lo que muestran las marcaciones. No deja pedir más que eso, salvo este margen. Con 0, no se puede pedir ni un minuto de más.","caso":"Pedro se quedó 1 h 50 min después de su salida, según sus marcaciones. Margen: 10 min.","si":[["Pide 1 h 50 min","Se acepta."],["Pide 2 h","Se acepta: son 10 min de más."],["Pide 2 h 30 min","No se acepta: pasa del margen."]]}} desc="Cuánto más de lo marcado se acepta al pedir horas extra.">{num('generales', 'toleranciaValidacionHE', 'min')}</Ajuste>
              <Ajuste titulo="No procesar con horas extra pendientes" ayuda={{"que":"Obliga a aprobar o rechazar todas las horas extra antes de procesar el mes, para que ninguna quede afuera.","caso":"Quedan 2 horas extra de Pedro sin decidir.","si":[["Prendido","No se puede procesar el mes hasta decidirlas."],["Apagado","Se procesa igual; esas horas quedan pendientes."]]}} desc="Obliga a decidir las HE antes de procesar el período, como en SALAR.">{sw('solicitudes', 'bloquearConHePendientes', 'Bloquear con HE pendientes')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Redondeo" desc="Cómo se redondean los minutos de horas extra de cada día.">
              <Ajuste titulo="Redondear las horas extra" ayuda={{"que":"Lleva los minutos de más de cada día a un múltiplo fijo, antes de sugerirlos o pagarlos.","caso":"Pedro se quedó 1 h 50 min. Redondeo: cada 15 min.","si":[["Hacia abajo","1 h 45 min."],["Al más cercano","1 h 45 min."],["Hacia arriba","2 h."]]}}>{desp('generales', 'redondeoHE', CADA)}</Ajuste>
              {b.generales.redondeoHE > 0 && <Ajuste hijo titulo="Hacia dónde">{desp('generales', 'redondeoHEModo', HACIA)}</Ajuste>}
            </GrupoAjustes>
            <section className="cfg-card ap-grupo">
              <div className="ap-grupo-cab">
                <div><p className="ap-grupo-tit">Clasificaciones</p><p className="ap-grupo-desc">De qué tipo son las horas extra. Se elige al registrarlas y es opcional.</p></div>
                <button type="button" className="pl-btn-new" onClick={() => pon('clasificaciones', 'lista', [...clasif, { id: nuevoId('cla'), nombre: '' }])}><Plus size={15} /> Agregar clasificación</button>
              </div>
              <div className="ap-grupo-cuerpo">
                {!clasif.length && <p className="ap-ajuste-desc" style={{ padding: '14px 0' }}>Todavía no hay clasificaciones: no se pregunta al registrar.</p>}
                {clasif.map(c => (
                  <div key={c.id} className="ap-ajuste ap-cliente">
                    <input className="pl-input" value={c.nombre} autoFocus={!c.nombre} onChange={e => pon('clasificaciones', 'lista', clasif.map(y => (y.id === c.id ? { ...y, nombre: e.target.value } : y)))} placeholder="Nombre de la clasificación" aria-label="Nombre de la clasificación" />
                    <button type="button" className="ap-cliente-quitar" title="Quitar de la lista" aria-label={`Quitar ${c.nombre || 'clasificación'}`} onClick={() => pon('clasificaciones', 'lista', clasif.filter(y => y.id !== c.id))}><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </section>
            <GrupoAjustes titulo="Quién asume las horas extra" desc="Cuando se trabaja para un cliente, él puede asumir todas las horas o una parte.">
              <Ajuste titulo="Repartir horas extra con clientes" ayuda={{"que":"Al registrar horas extra aparece la pregunta «¿Quién asume estas horas?»: la empresa, un cliente o los dos. Solo sirve para saber a quién cobrarlas.","caso":"Pedro hace 4 horas extra para un cliente que asume el 60 %.","si":[["Asume el cliente","2 h 24 min."],["Asume la empresa","1 h 36 min."],["A Pedro","Se le pagan sus 4 horas igual."]]}} desc="Al registrar horas extra se elige quién las asume. Al colaborador se le pagan todas igual.">{sw('clientes', 'activo', 'Repartir horas extra con clientes')}</Ajuste>
            </GrupoAjustes>
            {b.clientes.activo && (
              <section className="cfg-card ap-grupo">
                <div className="ap-grupo-cab">
                  <div><p className="ap-grupo-tit">Clientes</p><p className="ap-grupo-desc">Qué parte asume cada uno normalmente. Se puede cambiar en cada registro.</p></div>
                  <button type="button" className="pl-btn-new" onClick={() => pon('clientes', 'lista', [...clientes, { id: nuevoId('cli'), nombre: '', pct: 100 }])}><Plus size={15} /> Agregar cliente</button>
                </div>
                <div className="ap-grupo-cuerpo">
                  {!clientes.length && <p className="ap-ajuste-desc" style={{ padding: '14px 0' }}>Todavía no hay clientes. Sin clientes, todas las horas las asume la empresa.</p>}
                  {clientes.map(c => (
                    <div key={c.id} className="ap-ajuste ap-cliente">
                      <input className="pl-input" value={c.nombre} autoFocus={!c.nombre} onChange={e => ponCliente(c.id, { nombre: e.target.value })} placeholder="Nombre del cliente" aria-label="Nombre del cliente" />
                      <div className="ap-ajuste-ctl">
                        <Numero valor={c.pct} onCambio={v => ponCliente(c.id, { pct: v === '' ? '' : Math.min(100, v) })} unidad="%" paso={5} aria={`parte de ${c.nombre || 'el cliente'}`} />
                        <button type="button" className="ap-cliente-quitar" title="Quitar de la lista" aria-label={`Quitar ${c.nombre || 'cliente'}`} onClick={() => pon('clientes', 'lista', clientes.filter(x => x.id !== c.id))}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            <GrupoPago titulo="Aviso por muchas horas extra" desc="Avisa al registrar o aprobar horas extra. No lo impide." sinGuardar={cambios > 0}>
              <Ajuste titulo="Avisar cuando alguien pase de" desc="Suma las aprobadas y las pendientes del período."><Valor>{Number(pago.topeHoras) ? `${String(pago.topeHoras).replace('.', ',')} h` : 'No avisa'}</Valor></Ajuste>
            </GrupoPago>
            <GrupoPago titulo="Cuánto se paga cada hora extra" desc="Asistencia Pro cuenta las horas y las separa; la planilla las paga con estos valores." sinGuardar={cambios > 0}>
              <Ajuste titulo="En día normal" desc="De lunes a sábado."><Valor>{veces(pago.factorHE)}</Valor></Ajuste>
              <Ajuste titulo="De noche" desc="La hora extra más el recargo nocturno."><Valor>{deNoche}</Valor></Ajuste>
              <Ajuste titulo="En domingo"><Valor>{veces(pago.factorDom)}</Valor></Ajuste>
              <Ajuste titulo="En feriado"><Valor>{veces(pago.factorHE)}</Valor></Ajuste>
            </GrupoPago>
          </>
        )}

        {vista === 'rn' && (
          <>
          <GrupoAjustes titulo="Recargo nocturno" desc="Para los horarios marcados con recargo nocturno.">
            <Ajuste titulo="Calcular recargo nocturno" ayuda={{"que":"Las horas trabajadas de noche se pagan con un recargo. Esto lo activa para los horarios marcados como nocturnos.","caso":"Pedro trabaja de 22:00 a 06:00.","si":[["Prendido","Sus horas de noche llevan recargo."],["Apagado","Se pagan como horas normales."]]}}>{sw('rn', 'habilitado', 'Calcular recargo nocturno')}</Ajuste>
            <Ajuste titulo="Tramo nocturno" ayuda={{"que":"Desde qué hora y hasta qué hora se considera trabajo nocturno.","caso":"Nocturno: 20:00 a 06:00. Pedro trabaja de 18:00 a 02:00.","si":[["Con recargo","De 20:00 a 02:00: 6 horas."],["Sin recargo","De 18:00 a 20:00: 2 horas."]]}} desc="Las horas trabajadas dentro de este tramo llevan recargo.">
              <Hora valor={b.rn.inicio} onCambio={v => pon('rn', 'inicio', v)} aria="Desde" />
              <span className="ap-unidad">a</span>
              <Hora valor={b.rn.fin} onCambio={v => pon('rn', 'fin', v)} aria="Hasta" />
            </Ajuste>
            <Ajuste titulo="Tope por día" ayuda={{"que":"El máximo de horas con recargo nocturno que se pagan en un mismo día.","caso":"Tope: 10 horas.","si":[["Trabaja 8 h de noche","Las 8 llevan recargo."],["Trabaja 12 h de noche","Solo 10 llevan recargo."]]}}>{num('rn', 'limiteHorasDia', 'h')}</Ajuste>
            <Ajuste hijo titulo="Lo que pasa del tope" ayuda={{"que":"Qué se hace con las horas de noche de su horario que superan el tope del día.","caso":"Tope: 7 horas. Pedro trabaja 8 horas de noche.","si":[["Hora extra normal","7 con recargo y 1 como hora extra normal."],["Hora extra de noche","7 con recargo y 1 como hora extra de noche, que se paga más."]]}} desc="Cómo se cuentan las horas de noche que superan el tope.">
              {desp('rn', 'pasaTope', [{ valor: 'extra', etiqueta: 'Hora extra normal' }, { valor: 'noche', etiqueta: 'Hora extra de noche' }])}
            </Ajuste>
            <Ajuste titulo="Redondear las horas de noche" ayuda={{"que":"Lleva los minutos con recargo nocturno de cada día a un múltiplo fijo.","caso":"Pedro hizo 3 h 50 min de noche. Redondeo: cada 30 min, hacia abajo.","si":[["Resultado","Cuentan 3 h 30 min con recargo."]]}}>{desp('generales', 'redondeoRN', CADA)}</Ajuste>
            {b.generales.redondeoRN > 0 && <Ajuste hijo titulo="Hacia dónde">{desp('generales', 'redondeoRNModo', HACIA)}</Ajuste>}
          </GrupoAjustes>
          <GrupoPago titulo="Cuánto se paga" desc={`Según el rubro de la empresa: ${rubro}.`} sinGuardar={cambios > 0}>
            <Ajuste titulo="Hora de noche dentro de su horario" desc={`Se agrega a su hora normal.${mujeres}`}><Valor>+ {recargo} %</Valor></Ajuste>
            <Ajuste titulo="Hora extra de noche" desc="Es la hora extra con el recargo ya incluido."><Valor>{deNoche}</Valor></Ajuste>
          </GrupoPago>
          </>
        )}

        {vista === 'domingos' && (
          <>
            <GrupoAjustes titulo="Trabajar en domingo" desc="Cómo se cuentan las horas de ese día.">
              <Ajuste titulo="Domingo que le tocaba trabajar" ayuda={{"que":"Hay personas que trabajan domingos por su horario. Esto decide si esas horas se cuentan aparte, como domingo, o como un día más.","caso":"Rosa atiende la tienda los domingos de 09:00 a 13:00, según su horario.","si":[["Como domingo","Sus 4 horas van a la planilla como horas de domingo."],["Como día normal","Van como horas normales, igual que un martes."]]}} desc="Por ejemplo, turnos de guardia o de atención al público.">
                {desp('domingos', 'trabajado', [{ valor: 'domingo', etiqueta: 'Se paga como domingo' }, { valor: 'normal', etiqueta: 'Se paga como día normal' }])}
              </Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Dominical" desc="El pago del domingo de descanso. Se pierde como máximo uno por semana.">
              <Ajuste titulo="Se pierde por falta sin licencia" ayuda={{"que":"Quien trabaja toda la semana cobra también su domingo de descanso. Esto decide si lo pierde cuando falta sin permiso. Por medio día de falta, pierde medio dominical.","caso":"Juan falta sin permiso.","si":[["Falta el martes","Se le descuentan 2 días: el martes y el dominical."],["Falta martes y jueves","Se le descuentan 3 días: la semana tiene un solo domingo."],["Apagado","Solo se le descuentan los días que faltó."]]}} desc="Faltó sin permiso algún día de esa semana.">{sw('domingos', 'pierdeSinLicencia', 'Se pierde por falta sin licencia')}</Ajuste>
              {domPierde && Number(pago.diasPorFalta) > 1 && <div className="ap-aviso"><AlertTriangle size={15} /><p>En Remuneración cada falta ya descuenta {String(pago.diasPorFalta).replace('.', ',')} días. Con esto prendido, el dominical se descontaría dos veces: deja allá 1 día por falta.</p></div>}
              <Ajuste titulo="Se pierde por licencia sin goce" ayuda={{"que":"Lo mismo, cuando la persona pidió permiso sin goce de haber.","caso":"Luis pide el miércoles sin goce para un trámite.","si":[["Prendido","Se le descuentan 2 días: el miércoles y el dominical."],["Apagado","Se le descuenta solo el miércoles."]]}} desc="Tuvo permiso, pero ese día no se paga.">{sw('domingos', 'pierdeConLicencia', 'Se pierde por licencia sin goce')}</Ajuste>
              <Ajuste titulo="Se pierde por atrasos" ayuda={{"que":"Quita el dominical a quien suma muchos atrasos en la misma semana, aunque no haya faltado.","caso":"Límite: 60 minutos por semana.","si":[["Ana suma 40 min","Cobra su dominical."],["Ana suma 75 min","Pierde el dominical de esa semana."]]}} desc="Cuando los atrasos de la semana pasan de un límite.">{sw('domingos', 'pierdePorAtrasos', 'Se pierde por atrasos')}</Ajuste>
              {b.domingos.pierdePorAtrasos && <Ajuste hijo titulo="Límite de atraso por semana" desc="Si suma más que esto, pierde el dominical.">{num('domingos', 'minutosAtraso', 'min')}</Ajuste>}
            </GrupoAjustes>
            <GrupoPago titulo="Cuánto se paga" desc="La planilla paga con este valor cada hora trabajada en domingo." sinGuardar={cambios > 0}>
              <Ajuste titulo="Hora trabajada en domingo"><Valor>{veces(pago.factorDom)}</Valor></Ajuste>
            </GrupoPago>
          </>
        )}

        {vista === 'feriados' && (
          <>
            <GrupoAjustes titulo="Feriado en día de trabajo" desc="Qué pasa con las horas de ese día. Las fechas están en Períodos y feriados.">
              <Ajuste titulo="El feriado cuenta como día trabajado" ayuda={{"que":"Cuando un feriado cae en un día de trabajo, la persona descansa. Esto decide si igual se le suman las horas de ese día. Nunca es una falta.","caso":"El feriado cae jueves. El horario de Ana ese día es de 8 horas.","si":[["Prendido","Se le suman 8 horas trabajadas."],["Apagado","Ese día suma 0 horas."]]}} desc="Si cae en día hábil y no trabaja, igual suma sus horas del día.">{sw('feriados', 'cuentaTrabajado', 'El feriado cuenta como día trabajado')}</Ajuste>
            </GrupoAjustes>
            <GrupoPago titulo="Cuánto se paga" desc="Para quien trabaja en feriado. La planilla lo paga como hora extra." sinGuardar={cambios > 0}>
              <Ajuste titulo="Hora trabajada en feriado"><Valor>{veces(pago.factorHE)}</Valor></Ajuste>
            </GrupoPago>
          </>
        )}

        {vista === 'solicitudes' && (
          <>
            <GrupoAjustes titulo="Aprobación" desc="Quién aprueba cada tipo de solicitud. RR.HH. siempre puede aprobar.">
              {/* Una regla por tipo (17 dic 2026). Lo guardado antes en `aprobacion` (una para todas) es el valor de los que no tienen la suya. */}
              {[['permiso', 'Permisos'], ['vacacion', 'Vacaciones'], ['he', 'Horas extra'], ['compensacion', 'Trabajos por compensar'], ['cambio', 'Cambios de horario']].map(([k, t], i) => (
                <Ajuste key={k} titulo={t} ayuda={i === 0 ? {"que":"Cada tipo de solicitud puede tener su propia regla. «Permisos» incluye las licencias (baja médica, maternidad, duelo, sin goce). RR.HH. siempre puede aprobar cualquiera.","caso":"Ana, del área de Ventas, pide algo. Su jefe es Carlos.","si":[["Su jefe inmediato","Lo aprueba Carlos."],["RR.HH.","Lo aprueba RR.HH."],["Su jefe y después RR.HH.","Primero Carlos y después RR.HH. Hasta que aprueben los dos, queda pendiente."]]} : undefined}>
                  <div className="ap-desp"><Desplegable valor={b.solicitudes.aprobacionPor?.[k] || b.solicitudes.aprobacion} onCambio={v => pon('solicitudes', 'aprobacionPor', { ...b.solicitudes.aprobacionPor, [k]: v })} opciones={APRUEBA} ariaLabel={`Quién aprueba: ${t}`} /></div>
                </Ajuste>
              ))}
              <Ajuste titulo="Recordatorio al aprobador" ayuda={{"que":"Si una solicitud lleva estos días sin respuesta, se resalta para que no se olvide.","caso":"Ana pide un permiso el lunes. Plazo: 3 días.","si":[["Jueves","Si nadie respondió, aparece resaltada en «Por aprobar»."]]}} desc="Pasado este plazo, la solicitud se marca en «Por aprobar».">{num('solicitudes', 'recordatorioDias', 'días')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Plazo para pedir permisos" desc="Cuándo puede pedirlos el colaborador. RR.HH. puede registrarlos fuera de plazo, con un aviso.">
              <Ajuste titulo="Limitar cuándo se piden" desc="Apagado: se pueden pedir hasta que se cierre el período.">{sw('solicitudes', 'restringirPlazo', 'Limitar cuándo se piden')}</Ajuste>
              {b.solicitudes.restringirPlazo && <Ajuste hijo titulo="Anticipación para pedir un permiso" ayuda={{"que":"Cuántos días antes tiene que pedir el permiso. Las licencias (enfermedad, duelo, maternidad) no necesitan anticipación.","caso":"Ana pide permiso el lunes 1. Anticipación: 2 días.","si":[["Para el martes 2","No puede: es muy pronto."],["Desde el miércoles 3","Sí puede pedirlo."]]}} desc="Con 0, se puede pedir para el mismo día. No aplica a licencias.">{num('solicitudes', 'permisoAntes', 'días')}</Ajuste>}
              {b.solicitudes.restringirPlazo && <Ajuste hijo titulo="Días para pedirlo después" ayuda={{"que":"Hasta cuántos días después de haber faltado se puede pedir el permiso o la licencia. Si se pide anticipación, después de la fecha solo se piden licencias. Corregir una marcación no tiene este plazo: se puede hasta el cierre del mes.","caso":"Luis se enfermó el 1 de marzo. Plazo: 7 días.","si":[["Hasta el 8 de marzo","Puede pedir la licencia."],["Desde el 9","Ya no puede. La registra RR.HH."]]}} desc="Con 0, no se puede pedir después de la fecha.">{num('solicitudes', 'permisoDespues', 'días')}</Ajuste>}
            </GrupoAjustes>
            <GrupoAjustes titulo="Fecha límite del período" desc="Para permisos, correcciones, horas extra y trabajos por compensar. A RR.HH. solo le avisa.">
              <Ajuste titulo="Poner fecha límite para pedir" ayuda={{"que":"Después de esta fecha, el colaborador ya no puede pedir nada de ese período, aunque siga abierto.","caso":"El período termina el 30 de noviembre. Límite: 3 días.","si":[["Hasta el 3 de diciembre","Puede pedir."],["Desde el 4","Ya no. Lo registra RR.HH."]]}} desc="Apagado: se puede pedir hasta que se cierre el período.">{sw('solicitudes', 'limitePedir', 'Poner fecha límite para pedir')}</Ajuste>
              {b.solicitudes.limitePedir && <Ajuste hijo titulo="Días después de que termina el período">{num('solicitudes', 'limitePedirDias', 'días')}</Ajuste>}
              <Ajuste titulo="Poner fecha límite para aprobar" desc="Pasada la fecha, avisa al aprobar. No lo impide.">{sw('solicitudes', 'limiteAprobar', 'Poner fecha límite para aprobar')}</Ajuste>
              {b.solicitudes.limiteAprobar && <Ajuste hijo titulo="Días después de que termina el período">{num('solicitudes', 'limiteAprobarDias', 'días')}</Ajuste>}
            </GrupoAjustes>
            <GrupoAjustes titulo="Documento de la solicitud" desc="La hoja formal que se ve al abrir una solicitud, para imprimir y firmar.">
              <Ajuste titulo="Título de los permisos"><input className="pl-input ap-texto" value={b.solicitudes.papeletaTitulo} onChange={e => pon('solicitudes', 'papeletaTitulo', e.target.value)} aria-label="Título de la papeleta" /></Ajuste>
              <Ajuste titulo="Quién firma" desc="Además del colaborador y Recursos Humanos. Vale para todas las solicitudes."><input className="pl-input ap-texto" value={b.solicitudes.papeletaFirma} onChange={e => pon('solicitudes', 'papeletaFirma', e.target.value)} aria-label="Quién firma la papeleta" /></Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Permisos y vacaciones" desc="Qué se puede pedir.">
              <Ajuste titulo="Permisos por hora" ayuda={{"que":"Permite pedir permiso por unas horas, no solo por días completos.","caso":"Ana necesita salir de 10:00 a 12:00 para un trámite.","si":[["Prendido","Pide permiso solo por esas 2 horas."],["Apagado","Tiene que pedir el día completo."]]}}>{sw('solicitudes', 'permitirPorHora', 'Permisos por hora')}</Ajuste>
              {b.solicitudes.permitirPorHora && (
                <Ajuste titulo="Solo dentro de su horario" ayuda={{"que":"Un permiso por horas tiene que caer dentro del horario de ese día, con unos minutos de margen a cada lado.","caso":"Ana trabaja de 08:00 a 17:00. Margen: 2 min.","si":[["Pide de 10:00 a 12:00","Sí puede."],["Pide de 17:30 a 18:30","No puede: ya salió."]]}}>{sw('solicitudes', 'porHoraEnHorario', 'Solo dentro de su horario')}</Ajuste>
              )}
              {b.solicitudes.permitirPorHora && b.solicitudes.porHoraEnHorario && <Ajuste titulo="Margen antes y después de su horario">{num('solicitudes', 'porHoraMargen', 'min')}</Ajuste>}
              <Ajuste titulo="Vacaciones de medio día" ayuda={{"que":"Permite pedir vacación solo por la mañana o solo por la tarde.","caso":"Luis quiere la tarde del viernes libre.","si":[["Prendido","Usa medio día de vacación."],["Apagado","Tiene que usar el día completo."]]}}>{sw('solicitudes', 'permitirMedioDia', 'Medio día')}</Ajuste>
              <Ajuste titulo="Vencimiento de la vacación programada" ayuda={{"que":"Cuando alguien programa sus vacaciones con anticipación, tiene este plazo para confirmarlas.","caso":"Ana programa sus vacaciones el 1 de marzo. Plazo: 30 días.","si":[["Confirma antes del 31","Sus vacaciones quedan firmes."],["No confirma","El plan vence y tiene que pedirlas de nuevo."]]}} desc="Si no se confirma en este plazo, el plan vence.">{num('solicitudes', 'vencimientoProgramacion', 'días')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Trabajos por compensar" desc="Cómo se acumulan las horas.">
              <Ajuste titulo="Coeficiente de compensación" ayuda={{"que":"Cuando alguien trabaja un día que no le tocaba, gana horas para tomarse libres después. Esto dice cuántas horas gana por cada hora trabajada.","caso":"Rosa trabaja 4 horas un domingo.","si":[["Con 1","Le quedan 4 horas para compensar."],["Con 2","Le quedan 8 horas para compensar."]]}} desc="Cuántas horas por compensar vale cada hora trabajada, según el día.">
                <div className="ap-columna-num">
                  {['regular', 'domingo', 'feriado'].map(k => (
                    <div key={k}>
                      <span className="ap-unidad">{k === 'regular' ? 'Hábil' : k === 'domingo' ? 'Domingo' : 'Feriado'}</span>
                      <Numero valor={b.solicitudes.coefCompensacion[k]} paso={0.5} aria={`Coeficiente ${k}`} onCambio={v => pon('solicitudes', 'coefCompensacion', { ...b.solicitudes.coefCompensacion, [k]: v })} />
                    </div>
                  ))}
                </div>
              </Ajuste>
            </GrupoAjustes>
          </>
        )}
        {vista === 'planilla' && (
          <GrupoAjustes titulo="Columnas del resumen para planilla" desc="Qué lleva el archivo que se baja al cerrar un período, y en qué orden. Los datos del colaborador van siempre primero." contar={false}>
            {columnas.map((c, i) => (
              <Ajuste key={c.id} titulo={c.titulo}>
                <button type="button" className="ap-cliente-quitar" disabled={!i} title="Subir" aria-label={`Subir ${c.titulo}`} onClick={() => mover(i, -1)}><ArrowUp size={15} /></button>
                <button type="button" className="ap-cliente-quitar" disabled={i === columnas.length - 1} title="Bajar" aria-label={`Bajar ${c.titulo}`} onClick={() => mover(i, 1)}><ArrowDown size={15} /></button>
                <Interruptor on={c.on} onCambio={v => ponColumnas(columnas.map(y => (y.id === c.id ? { ...y, on: v } : y)))} label={c.titulo} />
              </Ajuste>
            ))}
          </GrupoAjustes>
        )}
        </Carpeta>

        {/* El aviso aparece solo cuando hay algo que guardar; sin cambios, la pantalla queda limpia. */}
        {cambios > 0 && (
          <div className="ap-aviso-cambios" role="status">
            <div>
              <span className="ap-aviso-txt"><i />{error || (cambios === 1 ? 'Tienes 1 cambio sin guardar' : `Tienes ${cambios} cambios sin guardar`)}</span>
              <button type="button" className="ap-aviso-descartar" onClick={() => setB(structuredClone(ap.parametros))}>Descartar</button>
              <button type="button" className="ap-aviso-guardar" disabled={!!error} onClick={() => setConfirmar(true)}>Guardar cambios</button>
            </div>
          </div>
        )}
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={SlidersHorizontal}
          titulo={cambios === 1 ? '¿Guardar el cambio?' : `¿Guardar los ${cambios} cambios?`}
          descripcion="Valen para lo que se procese desde ahora. Los períodos cerrados no cambian; los que están en revisión cambian al volver a procesar."
          textoConfirmar="Sí, guardar"
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => { const limpio = { ...b, clientes: { ...b.clientes, lista: clientes.map(c => ({ ...c, nombre: c.nombre.trim() })) } }; ap.setParametros(limpio); setB(structuredClone(limpio)); setConfirmar(null) }} />
      )}
    </div>
  )
}

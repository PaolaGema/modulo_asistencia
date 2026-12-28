import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { Cabecera, Carpeta, Numero, Hora, Ajuste, GrupoAjustes, Interruptor, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › PARÁMETROS ───────────────────────────────────────────────────────────────
   Las reglas de toda la empresa, en cuatro pestañas como en SALAR (generales, faltas, atrasos,
   recargo nocturno). Los valores de fábrica son los observados en el relevamiento. Lo que cambia
   aquí vale para lo que se procese desde ahora; lo cerrado no se mueve. */

const APRUEBA = [{ valor: 'superior', etiqueta: 'Su jefe inmediato' }, { valor: 'administrador', etiqueta: 'RR.HH.' }, { valor: 'ambos', etiqueta: 'Su jefe y después RR.HH.' }]

export default function Parametros() {
  const ap = useAsistenciaPro()
  const [vista, setVista] = useState('generales')
  const [b, setB] = useState(() => structuredClone(ap.parametros))
  const [confirmar, setConfirmar] = useState(false)
  // Cuántos ajustes cambiaron respecto de lo guardado: cada campo de cada pestaña cuenta uno.
  const cambios = Object.keys(b).reduce((n, sec) => n + Object.keys(b[sec]).filter(k => JSON.stringify(b[sec][k]) !== JSON.stringify(ap.parametros[sec]?.[k])).length, 0)

  const pon = (sec, k, v) => setB(x => ({ ...x, [sec]: { ...x[sec], [k]: v } }))
  const num = (sec, k, unidad) => <Numero valor={b[sec][k]} onCambio={v => pon(sec, k, v)} unidad={unidad} aria={k} />
  const desp = (sec, k, opciones) => <div className="ap-desp"><Desplegable valor={b[sec][k]} onCambio={v => pon(sec, k, v)} opciones={opciones} ariaLabel={k} /></div>
  const descuenta = b.generales.marcaIncompleta !== 'horario'
  const sw = (sec, k, label) => <Interruptor on={b[sec][k]} onCambio={v => pon(sec, k, v)} label={label} />

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Parámetros" sub="Las reglas con las que el motor calcula faltas, atrasos, horas extra y recargo nocturno." />
        <Carpeta valor={vista} onCambio={setVista} aria="Sección de parámetros" items={[['generales', 'Generales'], ['faltas', 'Faltas'], ['atrasos', 'Atrasos'], ['rn', 'Recargo nocturno'], ['solicitudes', 'Solicitudes']]}>

        {vista === 'generales' && (
          <>
            <GrupoAjustes titulo="Procesamiento" desc="Cómo lee el motor las marcaciones.">
              {/* Sin ninguna marca, el tramo es falta siempre (no es un ajuste). Con una sola, queda por revisar en
                    Procesamiento; esto decide qué pasa si nadie la corrige antes del cierre. Primero sí o no; si es
                    sí, cuánto: las tres de SALAR (toda la falta, la mitad, un cuarto). Apagado = se toma la hora del horario. */}
              <Ajuste titulo="¿Se descuenta si le falta una marcación?" desc="Marcó al llegar, pero no al irse (o al revés), y nadie lo corrigió antes del cierre." ayuda={{"que":"Cuando alguien marca la entrada pero no la salida (o al revés) y nadie lo corrige antes del cierre, este ajuste decide si eso se descuenta como falta.","caso":"La tarde de Ana es de 14:00 a 18:00. Marcó solo una de las dos.","si":[["Prendido","Se le descuenta. Cuánto, lo eliges en «¿Cuánto se descuenta?»."],["Apagado, sin salida","Se le pone 18:00 como salida. No se le descuenta nada."],["Apagado, sin entrada","Se le pone 14:00 como entrada. No se le descuenta nada."]]}}>
                <Interruptor on={descuenta} onCambio={v => pon('generales', 'marcaIncompleta', v ? 'falta' : 'horario')} label="Se descuenta si le falta una marcación" />
              </Ajuste>
              {descuenta && (
                <Ajuste hijo titulo="¿Cuánto se descuenta?" ayuda={{"que":"Cada parte del día tiene un valor en su horario (medio día o un día). Aquí eliges qué parte de ese valor se descuenta.","caso":"A Ana le faltó marcar la salida de la tarde, que vale medio día.","si":[["Toda la falta","Medio día."],["La mitad","Un cuarto de día."],["Un cuarto","Un octavo de día."]]}} desc="Del valor de falta de esa parte del día (por ejemplo, medio día).">
                  {desp('generales', 'marcaIncompleta', [{ valor: 'falta', etiqueta: 'Toda la falta' }, { valor: 'media', etiqueta: 'La mitad' }, { valor: 'cuarto', etiqueta: 'Un cuarto' }])}
                </Ajuste>
              )}
              <Ajuste titulo="Tiempo mínimo entre marcaciones" ayuda={{"que":"Evita contar dos veces la misma marcación cuando alguien marca seguido sin querer.","caso":"Luis marcó a las 08:00 y otra vez a las 08:01, por si acaso. Mínimo: 3 min.","si":[["Resultado","Queda solo la de las 08:00."]]}} desc="Dos marcaciones más juntas que esto son la misma: la segunda se ignora.">{num('generales', 'minEntreMarcaciones', 'min')}</Ajuste>
              <Ajuste titulo="Tiempo mínimo para contar horas extra" ayuda={{"que":"Cuánto tiene que quedarse alguien después de su salida para que se pueda contar como hora extra. Si se queda menos, no cuenta, aunque la pida o se la aprueben.","caso":"La salida de María es a las 18:00. Tiempo mínimo: 30 min.","si":[["Marca 18:20","No cuenta: se quedó 20 min."],["Marca 18:45","Cuentan los 45 min, si se acordaron."]]}} desc="Si se queda menos que esto después de su salida, no cuenta como hora extra.">{num('generales', 'minMinutosHE', 'min')}</Ajuste>
              <Ajuste titulo="Horas extra de más que se pueden pedir" ayuda={{"que":"Al registrar horas extra, el sistema compara con lo que muestran las marcaciones. No deja pedir más que eso, salvo este margen. Con 0, no se puede pedir ni un minuto de más.","caso":"Pedro se quedó 1 h 50 min después de su salida, según sus marcaciones. Margen: 10 min.","si":[["Pide 1 h 50 min","Se acepta."],["Pide 2 h","Se acepta: son 10 min de más."],["Pide 2 h 30 min","No se acepta: pasa del margen."]]}} desc="Cuánto más de lo marcado se acepta al pedir horas extra.">{num('generales', 'toleranciaValidacionHE', 'min')}</Ajuste>
              <Ajuste titulo="Tiempo trabajado" ayuda={{"que":"Decide si las horas trabajadas se cuentan con las marcaciones reales o con las horas del horario.","caso":"Horario de Raúl: 08:00 a 17:00. Llegó a las 08:20.","si":[["De las marcaciones","Cuenta desde las 08:20."],["Del horario","Cuenta desde las 08:00."]]}} desc="De dónde sale el tiempo trabajado efectivo (TEF).">
                {desp('generales', 'tiempoTrabajado', [{ valor: 'marcaciones', etiqueta: 'De las marcaciones' }, { valor: 'programado', etiqueta: 'Del horario programado' }])}
              </Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Jornada laboral" desc="El tope semanal según la Ley General del Trabajo.">
              <Ajuste titulo="Horas por semana, hombres" ayuda={{"que":"El máximo de horas normales por semana. Sirve para saber cuándo empieza el tiempo extra.","caso":"Ley General del Trabajo.","si":[["Tope","48 horas a la semana."],["Lo que pase","Es tiempo extra."]]}}>{num('generales', 'horasSemanaHombres', 'h')}</Ajuste>
              <Ajuste titulo="Horas por semana, mujeres" ayuda={{"que":"El máximo de horas normales por semana. Sirve para saber cuándo empieza el tiempo extra.","caso":"Ley General del Trabajo.","si":[["Tope","40 horas a la semana."],["Lo que pase","Es tiempo extra."]]}}>{num('generales', 'horasSemanaMujeres', 'h')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Revisión y marcación virtual" desc="Plazos de la revisión y reglas del marcador web y celular.">
              <Ajuste titulo="Días para revisar después de procesar" ayuda={{"que":"Los días que tienen los jefes para revisar la asistencia del mes antes de que RR.HH. pueda cerrarlo.","caso":"Diciembre se procesa el 2 de enero. Plazo: 1 día.","si":[["Hasta el 3 de enero","Los jefes revisan."],["Desde el 4 de enero","RR.HH. puede cerrar aunque falten revisiones."]]}} desc="Pasado este plazo, el período se puede cerrar aunque falten revisiones.">{num('generales', 'diasLimiteRevision', 'días')}</Ajuste>
              <Ajuste titulo="Distancia máxima al marcar virtual" ayuda={{"que":"Qué tan lejos de su sucursal puede estar alguien para marcar desde el celular o la web.","caso":"Carla marca desde el celular. Límite: 50 m.","si":[["A 30 m","Puede marcar."],["A 200 m","No puede: tiene que acercarse."]]}} desc="Desde la ubicación de la sucursal.">{num('generales', 'virtualDistancia', 'm')}</Ajuste>
            </GrupoAjustes>
          </>
        )}

        {vista === 'faltas' && (
          <GrupoAjustes titulo="Descuento por faltas" desc="Cuánto se descuenta en la planilla por cada día de falta.">
            <Ajuste titulo="Falta sin licencia, día hábil" ayuda={{"que":"Cuántos días de sueldo se descuentan por cada día que alguien falta sin permiso en un día de trabajo normal.","caso":"Juan falta un martes sin permiso. Valor: 2 días.","si":[["Resultado","Se le descuentan 2 días: el martes y el dominical de esa semana."]]}} desc="Días que se descuentan por cada día de falta. Lo común es descontar el día y el dominical: 2.">
              <Numero valor={b.faltas.multSinLicencia.regular} paso={0.5} unidad="días" aria="Falta sin licencia, día hábil" onCambio={v => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, regular: v })} />
            </Ajuste>
            <Ajuste titulo="Falta sin licencia en domingo o feriado" ayuda={{"que":"Lo mismo, pero cuando la falta es en un domingo o feriado que le tocaba trabajar.","caso":"Rosa trabaja domingos y falta uno sin permiso. Valor: 1 día.","si":[["Resultado","Se le descuenta 1 día."]]}}>
              <Numero valor={b.faltas.multSinLicencia.domingo} paso={0.5} unidad="días" aria="Falta sin licencia en domingo o feriado" onCambio={v => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, domingo: v, feriado: v })} />
            </Ajuste>
            <Ajuste titulo="Falta con licencia sin goce" ayuda={{"que":"Cuántos días se descuentan cuando alguien pidió permiso sin goce de haber: tuvo permiso, pero ese día no se le paga.","caso":"Luis pide un día sin goce para un trámite. Valor: 1 día.","si":[["Resultado","Se le descuenta 1 día, sin dominical."]]}}>{num('faltas', 'multConLicencia', 'días')}</Ajuste>
            <Ajuste titulo="¿De qué sueldo sale el descuento?" ayuda={{"que":"Para descontar una falta hay que saber cuánto vale un día de sueldo: se toma este sueldo y se divide entre 30. La planilla hace la cuenta en plata; aquí se elige qué sueldo usa.","caso":"Ana tiene Bs 3.000 de haber básico. Con bonos, este mes gana Bs 3.600; el mes pasado ganó Bs 3.450.","si":[["Haber básico","Un día vale Bs 100 (3.000 ÷ 30). Los bonos no cuentan."],["Total ganado del mes","Un día vale Bs 120 (3.600 ÷ 30). Cuenta con los bonos."],["Total ganado del mes anterior","Un día vale Bs 115 (3.450 ÷ 30). Sirve cuando el mes todavía no tiene su total."]]}} desc="Un día de falta vale ese sueldo dividido entre 30.">
              {desp('faltas', 'base', [{ valor: 'monto_base', etiqueta: 'Haber básico' }, { valor: 'total_ganado', etiqueta: 'Total ganado del mes' }, { valor: 'total_ganado_anterior', etiqueta: 'Total ganado del mes anterior' }])}
            </Ajuste>
            <Ajuste titulo="Si hay permiso, no hay falta" ayuda={{"que":"Si alguien no marcó pero tenía un permiso aprobado para ese día, no se le cuenta falta.","caso":"Juan no marca el lunes porque tenía permiso por cita médica.","si":[["Prendido","No hay falta."],["Apagado","Se le cuenta falta aunque tenga permiso."]]}} desc="Un permiso aprobado del mismo día anula la falta.">{sw('faltas', 'disminuirSiPermiso', 'Si hay permiso, no hay falta')}</Ajuste>
          </GrupoAjustes>
        )}

        {vista === 'atrasos' && (
          <GrupoAjustes titulo="Descuento por atrasos" desc="Cómo se convierten los minutos de atraso en descuento.">
            <Ajuste titulo="Forma de descontar" ayuda={{"que":"Cómo se convierten en plata los minutos de atraso del mes.","caso":"Ana suma 30 minutos de atraso en el mes. Haber básico: Bs 3.000.","si":[["Proporcional","Se descuenta lo que valen esos minutos de su sueldo: unos Bs 6."],["En faltas","Los minutos se juntan y se descuentan como días de falta."],["Monto fijo","Cada minuto se descuenta a un monto fijo."]]}}>
              {desp('atrasos', 'modo', [{ valor: 'haber_basico', etiqueta: 'Proporcional al haber básico' }, { valor: 'minutos_a_faltas', etiqueta: 'Convertir minutos en faltas' }, { valor: 'monto_por_minuto', etiqueta: 'Monto fijo por minuto' }])}
            </Ajuste>
            <Ajuste titulo="Tolerancia del mes" ayuda={{"que":"Los minutos de atraso que se perdonan en el mes. Solo se descuenta lo que pase de ahí.","caso":"Tolerancia: 15 minutos en el mes.","si":[["Suma 12 min","No se le descuenta nada."],["Suma 20 min","Se le descuenta el atraso."]]}} desc="Minutos de atraso acumulados en el mes que no se descuentan.">{num('atrasos', 'tolerancia', 'min')}</Ajuste>
            <Ajuste titulo="Si se pasa la tolerancia, cuenta todo" ayuda={{"que":"Cada horario tiene unos minutos de gracia para llegar. Esto decide qué pasa cuando alguien llega después de ese margen.","caso":"Entrada 08:00, con 5 minutos de gracia. Ana llega 08:08.","si":[["Prendido","Cuentan los 8 minutos."],["Apagado","Cuentan solo 3: los que pasaron del margen."]]}} desc="Encendido: pasar la tolerancia de un horario cuenta todos los minutos. Apagado: solo los que la exceden.">{sw('atrasos', 'toleranciaCuenta', 'Cuenta todo')}</Ajuste>
            <Ajuste titulo="Coeficiente" ayuda={{"que":"Un multiplicador para los minutos de atraso antes de descontarlos.","caso":"Ana suma 20 minutos de atraso.","si":[["Con 1","Se descuentan 20 minutos."],["Con 2","Se descuentan 40 minutos."]]}}>{num('atrasos', 'coeficiente', '×')}</Ajuste>
            <Ajuste titulo="Las salidas anticipadas suman como atraso" ayuda={{"que":"Irse antes de la hora de salida se llama abandono. Esto decide si se junta con los atrasos o va por separado.","caso":"Salida 17:00. Luis se va 16:50.","si":[["Prendido","Sus 10 minutos se suman a sus atrasos."],["Apagado","Se descuentan aparte, como abandono."]]}} desc="Apagado: el abandono se descuenta aparte.">{sw('atrasos', 'juntarAbandonos', 'Juntar abandonos')}</Ajuste>
          </GrupoAjustes>
        )}

        {vista === 'rn' && (
          <GrupoAjustes titulo="Recargo nocturno" desc="Para los horarios marcados con recargo nocturno.">
            <Ajuste titulo="Calcular recargo nocturno" ayuda={{"que":"Las horas trabajadas de noche se pagan con un recargo. Esto lo activa para los horarios marcados como nocturnos.","caso":"Pedro trabaja de 22:00 a 06:00.","si":[["Prendido","Sus horas de noche llevan recargo."],["Apagado","Se pagan como horas normales."]]}}>{sw('rn', 'habilitado', 'Calcular recargo nocturno')}</Ajuste>
            <Ajuste titulo="Tramo nocturno" ayuda={{"que":"Desde qué hora y hasta qué hora se considera trabajo nocturno.","caso":"Nocturno: 20:00 a 06:00. Pedro trabaja de 18:00 a 02:00.","si":[["Con recargo","De 20:00 a 02:00: 6 horas."],["Sin recargo","De 18:00 a 20:00: 2 horas."]]}} desc="Las horas trabajadas dentro de este tramo llevan recargo.">
              <Hora valor={b.rn.inicio} onCambio={v => pon('rn', 'inicio', v)} aria="Desde" />
              <span className="ap-unidad">a</span>
              <Hora valor={b.rn.fin} onCambio={v => pon('rn', 'fin', v)} aria="Hasta" />
            </Ajuste>
            <Ajuste titulo="Tope por día" ayuda={{"que":"El máximo de horas con recargo nocturno que se pagan en un mismo día.","caso":"Tope: 10 horas.","si":[["Trabaja 8 h de noche","Las 8 llevan recargo."],["Trabaja 12 h de noche","Solo 10 llevan recargo."]]}}>{num('rn', 'limiteHorasDia', 'h')}</Ajuste>
          </GrupoAjustes>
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
              <Ajuste titulo="No procesar con horas extra pendientes" ayuda={{"que":"Obliga a aprobar o rechazar todas las horas extra antes de procesar el mes, para que ninguna quede afuera.","caso":"Quedan 2 horas extra de Pedro sin decidir.","si":[["Prendido","No se puede procesar el mes hasta decidirlas."],["Apagado","Se procesa igual; esas horas quedan pendientes."]]}} desc="Obliga a decidir las HE antes de procesar el período, como en SALAR.">{sw('solicitudes', 'bloquearConHePendientes', 'Bloquear con HE pendientes')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Permisos y vacaciones" desc="Qué se puede pedir.">
              <Ajuste titulo="Permisos por hora" ayuda={{"que":"Permite pedir permiso por unas horas, no solo por días completos.","caso":"Ana necesita salir de 10:00 a 12:00 para un trámite.","si":[["Prendido","Pide permiso solo por esas 2 horas."],["Apagado","Tiene que pedir el día completo."]]}}>{sw('solicitudes', 'permitirPorHora', 'Permisos por hora')}</Ajuste>
              <Ajuste titulo="Vacaciones de medio día" ayuda={{"que":"Permite pedir vacación solo por la mañana o solo por la tarde.","caso":"Luis quiere la tarde del viernes libre.","si":[["Prendido","Usa medio día de vacación."],["Apagado","Tiene que usar el día completo."]]}}>{sw('solicitudes', 'permitirMedioDia', 'Medio día')}</Ajuste>
              <Ajuste titulo="Vencimiento de la vacación programada" ayuda={{"que":"Cuando alguien programa sus vacaciones con anticipación, tiene este plazo para confirmarlas.","caso":"Ana programa sus vacaciones el 1 de marzo. Plazo: 30 días.","si":[["Confirma antes del 31","Sus vacaciones quedan firmes."],["No confirma","El plan vence y tiene que pedirlas de nuevo."]]}} desc="Si no se confirma en este plazo, el plan vence.">{num('solicitudes', 'vencimientoProgramacion', 'días')}</Ajuste>
            </GrupoAjustes>
            <GrupoAjustes titulo="Horas extra y compensaciones" desc="Cómo se pagan y cómo se acumulan.">
              <Ajuste titulo="Multiplicador de horas extra" ayuda={{"que":"Por cuánto se multiplica cada hora extra aprobada para pagarla.","caso":"Pedro hace 3 horas extra aprobadas. Multiplicador: 2.","si":[["Resultado","Se le pagan como 6 horas."]]}} desc="Cada hora extra aprobada se paga por este factor (Ley General del Trabajo: doble).">{num('solicitudes', 'multiplicadorHE', '×')}</Ajuste>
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
        </Carpeta>

        {/* El aviso aparece solo cuando hay algo que guardar; sin cambios, la pantalla queda limpia. */}
        {cambios > 0 && (
          <div className="ap-aviso-cambios" role="status">
            <div>
              <span className="ap-aviso-txt"><i />{cambios === 1 ? 'Tienes 1 cambio sin guardar' : `Tienes ${cambios} cambios sin guardar`}</span>
              <button type="button" className="ap-aviso-descartar" onClick={() => setB(structuredClone(ap.parametros))}>Descartar</button>
              <button type="button" className="ap-aviso-guardar" onClick={() => setConfirmar(true)}>Guardar cambios</button>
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
          onConfirmar={() => { ap.setParametros(b); setConfirmar(null) }} />
      )}
    </div>
  )
}

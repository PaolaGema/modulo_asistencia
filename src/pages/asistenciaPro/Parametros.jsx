import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { PARAMETROS_FABRICA } from '../../data/asistenciaPro/semilla'
import { Cabecera, Pestanas, Ajuste, Interruptor, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › PARÁMETROS ───────────────────────────────────────────────────────────────
   Las reglas de toda la empresa, en cuatro pestañas como en SALAR (generales, faltas, atrasos,
   recargo nocturno). Los valores de fábrica son los observados en el relevamiento. Lo que cambia
   aquí vale para lo que se procese desde ahora; lo cerrado no se mueve. */

export default function Parametros() {
  const ap = useAsistenciaPro()
  const [vista, setVista] = useState('generales')
  const [b, setB] = useState(() => structuredClone(ap.parametros))
  const [confirmar, setConfirmar] = useState(null)
  const sucio = JSON.stringify(b) !== JSON.stringify(ap.parametros)

  const pon = (sec, k, v) => setB(x => ({ ...x, [sec]: { ...x[sec], [k]: v } }))
  const num = (sec, k, unidad, ancho) => (
    <><input type="number" min="0" className="pl-input" style={ancho ? { width: ancho } : undefined} value={b[sec][k]} onChange={e => pon(sec, k, e.target.value === '' ? '' : +e.target.value)} />{unidad && <span className="ap-unidad">{unidad}</span>}</>
  )
  const desp = (sec, k, opciones) => <div className="ap-desp"><Desplegable valor={b[sec][k]} onCambio={v => pon(sec, k, v)} opciones={opciones} ariaLabel={k} /></div>
  const sw = (sec, k, label) => <Interruptor on={b[sec][k]} onCambio={v => pon(sec, k, v)} label={label} />

  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Parámetros" sub="Las reglas con las que el motor calcula faltas, atrasos, horas extra y recargo nocturno." />
        <Pestanas valor={vista} onCambio={setVista} items={[['generales', 'Generales'], ['faltas', 'Faltas'], ['atrasos', 'Atrasos'], ['rn', 'Recargo nocturno'], ['solicitudes', 'Solicitudes']]} />

        {vista === 'generales' && (
          <>
            <div className="cfg-card">
              <p className="cfg-tit">Procesamiento</p>
              <p className="cfg-desc">Cómo lee el motor las marcaciones.</p>
              <Ajuste titulo="Si falta una marcación" desc="Qué cuenta cuando la jornada no tiene entrada o salida.">
                {desp('generales', 'sinMarcacion', [{ valor: 'falta', etiqueta: 'Falta completa' }, { valor: 'media', etiqueta: 'Media falta' }, { valor: 'cuarto', etiqueta: 'Un cuarto de falta' }, { valor: 'atraso', etiqueta: 'Solo atraso, sin falta' }])}
              </Ajuste>
              <Ajuste titulo="Tiempo mínimo entre marcaciones" desc="Dos marcaciones más juntas que esto son la misma: la segunda se ignora.">{num('generales', 'minEntreMarcaciones', 'min')}</Ajuste>
              <Ajuste titulo="Mínimo para contar horas extra" desc="Por debajo de esto, lo que se quedó no cuenta como hora extra potencial.">{num('generales', 'minMinutosHE', 'min')}</Ajuste>
              <Ajuste titulo="Tolerancia para validar horas extra" desc="Margen entre las horas extra pedidas y las marcadas.">{num('generales', 'toleranciaValidacionHE', 'min')}</Ajuste>
              <Ajuste titulo="Tiempo trabajado" desc="De dónde sale el tiempo trabajado efectivo (TEF).">
                {desp('generales', 'tiempoTrabajado', [{ valor: 'marcaciones', etiqueta: 'De las marcaciones' }, { valor: 'programado', etiqueta: 'Del horario programado' }])}
              </Ajuste>
            </div>
            <div className="cfg-card">
              <p className="cfg-tit">Jornada laboral</p>
              <p className="cfg-desc">El tope semanal según la Ley General del Trabajo.</p>
              <Ajuste titulo="Horas por semana, hombres">{num('generales', 'horasSemanaHombres', 'h')}</Ajuste>
              <Ajuste titulo="Horas por semana, mujeres">{num('generales', 'horasSemanaMujeres', 'h')}</Ajuste>
            </div>
            <div className="cfg-card">
              <p className="cfg-tit">Revisión y marcación virtual</p>
              <p className="cfg-desc">Plazos de la revisión y reglas del marcador web y celular.</p>
              <Ajuste titulo="Días para revisar después de procesar" desc="Pasado este plazo, el período se puede cerrar aunque falten revisiones.">{num('generales', 'diasLimiteRevision', 'días')}</Ajuste>
              <Ajuste titulo="Distancia máxima al marcar virtual" desc="Desde la ubicación de la sucursal.">{num('generales', 'virtualDistancia', 'm')}</Ajuste>
              <Ajuste titulo="Días atrás para marcar virtual" desc="Cuántos días después se acepta una marcación desde el celular.">{num('generales', 'virtualDiasPrevios', 'días')}</Ajuste>
            </div>
          </>
        )}

        {vista === 'faltas' && (
          <div className="cfg-card">
            <p className="cfg-tit">Descuento por faltas</p>
            <p className="cfg-desc">Cuánto se descuenta en la planilla por cada día de falta.</p>
            <Ajuste titulo="Falta sin licencia, día hábil" desc="Días que se descuentan por cada día de falta. La ley permite descontar el día y el dominical: 2.">
              <input type="number" min="0" step="0.5" className="pl-input" value={b.faltas.multSinLicencia.regular} onChange={e => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, regular: +e.target.value })} /><span className="ap-unidad">días</span>
            </Ajuste>
            <Ajuste titulo="Falta sin licencia en domingo o feriado">
              <input type="number" min="0" step="0.5" className="pl-input" value={b.faltas.multSinLicencia.domingo} onChange={e => pon('faltas', 'multSinLicencia', { ...b.faltas.multSinLicencia, domingo: +e.target.value, feriado: +e.target.value })} /><span className="ap-unidad">días</span>
            </Ajuste>
            <Ajuste titulo="Falta con licencia sin goce">{num('faltas', 'multConLicencia', 'días')}</Ajuste>
            <Ajuste titulo="Se descuenta del" desc="La base sobre la que se calcula el día.">
              {desp('faltas', 'base', [{ valor: 'monto_base', etiqueta: 'Haber básico' }, { valor: 'total_ganado', etiqueta: 'Total ganado' }, { valor: 'total_ganado_anterior', etiqueta: 'Total ganado del mes anterior' }])}
            </Ajuste>
            <Ajuste titulo="Si hay permiso, no hay falta" desc="Un permiso aprobado del mismo día anula la falta.">{sw('faltas', 'disminuirSiPermiso', 'Si hay permiso, no hay falta')}</Ajuste>
          </div>
        )}

        {vista === 'atrasos' && (
          <div className="cfg-card">
            <p className="cfg-tit">Descuento por atrasos</p>
            <p className="cfg-desc">Cómo se convierten los minutos de atraso en descuento.</p>
            <Ajuste titulo="Forma de descontar">
              {desp('atrasos', 'modo', [{ valor: 'haber_basico', etiqueta: 'Proporcional al haber básico' }, { valor: 'minutos_a_faltas', etiqueta: 'Convertir minutos en faltas' }, { valor: 'monto_por_minuto', etiqueta: 'Monto fijo por minuto' }])}
            </Ajuste>
            <Ajuste titulo="Tolerancia del mes" desc="Minutos de atraso acumulados en el mes que no se descuentan.">{num('atrasos', 'tolerancia', 'min')}</Ajuste>
            <Ajuste titulo="Si se pasa la tolerancia, cuenta todo" desc="Encendido: pasar la tolerancia de un horario cuenta todos los minutos. Apagado: solo los que la exceden.">{sw('atrasos', 'toleranciaCuenta', 'Cuenta todo')}</Ajuste>
            <Ajuste titulo="Coeficiente">{num('atrasos', 'coeficiente', '×')}</Ajuste>
            <Ajuste titulo="Las salidas anticipadas suman como atraso" desc="Apagado: el abandono se descuenta aparte.">{sw('atrasos', 'juntarAbandonos', 'Juntar abandonos')}</Ajuste>
          </div>
        )}

        {vista === 'rn' && (
          <div className="cfg-card">
            <p className="cfg-tit">Recargo nocturno</p>
            <p className="cfg-desc">Para los horarios marcados con recargo nocturno.</p>
            <Ajuste titulo="Calcular recargo nocturno">{sw('rn', 'habilitado', 'Calcular recargo nocturno')}</Ajuste>
            <Ajuste titulo="Tramo nocturno" desc="Las horas trabajadas dentro de este tramo llevan recargo.">
              <input type="time" className="pl-input" style={{ width: 120 }} value={b.rn.inicio} onChange={e => pon('rn', 'inicio', e.target.value)} aria-label="Desde" />
              <span className="ap-unidad">a</span>
              <input type="time" className="pl-input" style={{ width: 120 }} value={b.rn.fin} onChange={e => pon('rn', 'fin', e.target.value)} aria-label="Hasta" />
            </Ajuste>
            <Ajuste titulo="Tope por día">{num('rn', 'limiteHorasDia', 'h')}</Ajuste>
          </div>
        )}

        {vista === 'solicitudes' && (
          <>
            <div className="cfg-card">
              <p className="cfg-tit">Aprobación</p>
              <p className="cfg-desc">Quién aprueba permisos, vacaciones, horas extra, compensaciones y cambios de horario.</p>
              <Ajuste titulo="Aprueba" desc="«Su jefe»: el cargo del que depende en el organigrama. «RR.HH.»: siempre Recursos Humanos. RR.HH. puede aprobar todo en los dos casos.">
                {desp('solicitudes', 'aprobacion', [{ valor: 'superior', etiqueta: 'Su jefe inmediato' }, { valor: 'administrador', etiqueta: 'RR.HH.' }])}
              </Ajuste>
              <Ajuste titulo="Recordatorio al aprobador" desc="Pasado este plazo, la solicitud se marca en «Por aprobar».">{num('solicitudes', 'recordatorioDias', 'días')}</Ajuste>
              <Ajuste titulo="No procesar con horas extra pendientes" desc="Obliga a decidir las HE antes de procesar el período, como en SALAR.">{sw('solicitudes', 'bloquearConHePendientes', 'Bloquear con HE pendientes')}</Ajuste>
            </div>
            <div className="cfg-card">
              <p className="cfg-tit">Permisos y vacaciones</p>
              <p className="cfg-desc">Qué se puede pedir.</p>
              <Ajuste titulo="Permisos por hora">{sw('solicitudes', 'permitirPorHora', 'Permisos por hora')}</Ajuste>
              <Ajuste titulo="Vacaciones de medio día">{sw('solicitudes', 'permitirMedioDia', 'Medio día')}</Ajuste>
              <Ajuste titulo="Vencimiento de la vacación programada" desc="Si no se confirma en este plazo, el plan vence.">{num('solicitudes', 'vencimientoProgramacion', 'días')}</Ajuste>
            </div>
            <div className="cfg-card">
              <p className="cfg-tit">Horas extra y compensaciones</p>
              <p className="cfg-desc">Cómo se pagan y cómo se acumulan.</p>
              <Ajuste titulo="Multiplicador de horas extra" desc="Cada hora extra aprobada se paga por este factor (Ley General del Trabajo: doble).">{num('solicitudes', 'multiplicadorHE', '×')}</Ajuste>
              <Ajuste titulo="Coeficiente de compensación" desc="Cuántas horas por compensar vale cada hora trabajada, según el día.">
                {['regular', 'domingo', 'feriado'].map(k => (
                  <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="ap-unidad">{k === 'regular' ? 'Hábil' : k === 'domingo' ? 'Domingo' : 'Feriado'}</span>
                    <input type="number" min="0" step="0.5" className="pl-input" style={{ width: 70 }} value={b.solicitudes.coefCompensacion[k]} onChange={e => pon('solicitudes', 'coefCompensacion', { ...b.solicitudes.coefCompensacion, [k]: +e.target.value })} />
                  </span>
                ))}
              </Ajuste>
            </div>
          </>
        )}

        <div className="ap-pie">
          <button type="button" className="pl-btn-cancel" onClick={() => setConfirmar('fabrica')}>Valores de fábrica</button>
          <button type="button" className="pl-btn-cancel" disabled={!sucio} onClick={() => setB(structuredClone(ap.parametros))}>Descartar</button>
          <button type="button" className="pl-btn-save" disabled={!sucio} onClick={() => setConfirmar('guardar')}>Guardar cambios</button>
        </div>
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={SlidersHorizontal}
          titulo={confirmar === 'guardar' ? '¿Guardar los parámetros?' : '¿Volver a los valores de fábrica?'}
          descripcion={confirmar === 'guardar' ? 'Valen para lo que se procese desde ahora. Los períodos cerrados no cambian; los que están en revisión cambian al volver a procesar.' : 'Se reemplazan todos los parámetros de las cuatro pestañas por los de fábrica.'}
          textoConfirmar={confirmar === 'guardar' ? 'Sí, guardar' : 'Sí, volver'}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => { if (confirmar === 'guardar') ap.setParametros(b); else { ap.setParametros(PARAMETROS_FABRICA); setB(structuredClone(PARAMETROS_FABRICA)) } setConfirmar(null) }} />
      )}
    </div>
  )
}

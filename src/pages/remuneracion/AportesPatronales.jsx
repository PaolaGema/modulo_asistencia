import { useEffect, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useUser } from '../../context/UserContext'
import {
  APORTE_CAJA_INICIAL, aporteCajaVigenteEn,
  APORTE_PATRONAL_GESTORA_INICIAL, aportePatronalVigenteEn,
} from '../../data/remuneracion/aportesPatronales'
import { totalGestora, llevaTope } from '../../data/remuneracion/descuentos'
import CabeceraParametros from './CabeceraParametros'
import { FilaParametro, PanelParametro, Revision, Historial, TablaComponentes, ListaCambios } from './PanelParametro'
import { pct, pctTasa, fecha, hoyISO, SALTO, usePlanillasCerradas, useAviso, filasDeLista, saltoEntre, cambiosDeComponentes } from './parametrosComunes'

/* LOS APORTES PATRONALES — lo que la empresa paga por cada trabajador, además de su sueldo.

   VAN EN SU PROPIA PESTAÑA Y NO EN DESCUENTOS: no le tocan el líquido al colaborador. Ponerlos
   junto a los descuentos haría parecer que al trabajador le descuentan más de lo que le
   descuentan.

   SE EDITAN IGUAL QUE LOS DESCUENTOS (formato nuevo desde el 17/10/2026): una fila por aporte con
   lo que rige, y el cambio en el panel lateral con revisión. La Gestora patronal, por componentes,
   como la laboral: lo que cambia es un componente, no «el total». */

const TOCA = {
  caja: ['La columna «Aporte caja de salud» de la planilla del Ministerio', 'El costo de la empresa por cada trabajador; no le toca el líquido'],
  gestora: ['El aporte patronal a la Gestora de cada trabajador y su planilla', 'El costo de la empresa; no le toca el líquido'],
}

export default function AportesPatronales() {
  const { setDirty } = useUnsavedChanges()
  const { currentUser } = useUser()
  const hoy = hoyISO()
  const cerradas = usePlanillasCerradas()
  const [aviso, mostrarAviso] = useAviso()

  const [caja, setCaja] = useLocalStorage('remuneracion_aporte_caja', APORTE_CAJA_INICIAL)
  const cajaVigente = aporteCajaVigenteEn(caja, hoy)
  const cajaProxima = caja.filter(x => x.desde && x.desde > hoy).pop()

  const [gestora, setGestora] = useLocalStorage('remuneracion_aporte_patronal_gestora', APORTE_PATRONAL_GESTORA_INICIAL)
  const juego = aportePatronalVigenteEn(gestora, hoy)
  const juegoProximo = gestora.filter(x => x.desde && x.desde > hoy).pop()

  const [panel, setPanel] = useState(null) // { id, paso, v, filas, desde, revisado, sinGuardar }

  const nuevosComp = panel?.id === 'gestora' ? panel.filas.map(c => ({ ...c, pct: Number(c.pct), conTope: llevaTope(c) })) : null
  const cambiosComp = nuevosComp ? cambiosDeComponentes(juego.componentes, nuevosComp, llevaTope) : []
  const variacion = panel?.id === 'caja' && Number(panel.v) > 0 ? Number(panel.v) / cajaVigente.pct - 1 : 0
  const sucio = !!panel && (!!panel.desde || (panel.id === 'caja' ? panel.v !== '' : cambiosComp.length > 0))

  useEffect(() => {
    setDirty(sucio)
    return () => setDirty(false)
  }, [sucio, setDirty])

  const ultima = panel ? (panel.id === 'caja' ? caja : gestora)[0]?.desde : null
  const fechaMinima = panel ? cerradas.fechaMinima(ultima) : null
  const saltoGrande = !panel ? false
    : panel.id === 'caja' ? Math.abs(variacion) > SALTO
    : cambiosComp.some(c => c.tipo === 'tope' || saltoEntre(c.de, c.a))

  function problema() {
    if (!panel) return null
    if (panel.id === 'caja') {
      if (panel.v === '') return 'Falta la tasa.'
      if (!(Number(panel.v) > 0) || Number(panel.v) > 100) return 'La tasa va de 0 a 100.'
      if (Number(panel.v) === cajaVigente.pct && !cajaProxima) return 'Es el valor que ya rige.'
    } else {
      if (panel.filas.some(c => c.pct === '')) return 'Hay componentes sin completar.'
      if (panel.filas.some(c => Number(c.pct) < 0)) return 'Ninguna tasa puede ser negativa.'
      if (totalGestora(panel.filas) > 100) return 'La suma de los componentes no puede pasar de 100 %.'
      if (!cambiosComp.length) return 'Sin cambios.'
    }
    return cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima)
  }
  const falta = problema()
  const faltaFecha = panel ? cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima) : null

  function abrir(id) {
    const base = { id, paso: 'cargar', desde: '', revisado: false, sinGuardar: false }
    setPanel(id === 'caja' ? { ...base, v: '' } : { ...base, filas: juego.componentes.map(c => ({ ...c, pct: String(c.pct), conTope: llevaTope(c) })) })
  }
  const cerrar = () => setPanel(null)
  const pedirCerrar = () => (sucio ? setPanel(x => ({ ...x, sinGuardar: true })) : cerrar())
  const cambiar = cambio => setPanel(x => ({ ...x, ...cambio, sinGuardar: false }))
  const editarFila = (i, campo, valor) => cambiar({ revisado: false, filas: panel.filas.map((f, j) => (i === j ? { ...f, [campo]: valor } : f)) })

  function guardar() {
    const por = currentUser?.name
    const [valor, poner, nuevo] = panel.id === 'caja'
      ? [caja, setCaja, { pct: Number(panel.v), desde: panel.desde, por }]
      : [gestora, setGestora, { desde: panel.desde, componentes: nuevosComp, por }]
    poner([nuevo, ...valor])
    const futuro = panel.desde > hoy
    setPanel(null)
    setDirty(false)
    mostrarAviso(futuro ? `Programado: rige desde el ${fecha(panel.desde)}` : 'Guardado', () => poner(valor))
  }

  const desdeTexto = x => (x.desde ? `desde el ${fecha(x.desde)}` : 'desde la apertura de la empresa')

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Lo que la empresa paga por cada trabajador además de su sueldo. No se le descuenta al colaborador: es costo de la empresa.
      </CabeceraParametros>

      <div className="pg-grupos">
        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">Aportes de la empresa</h2>
          <div className="pg-lista">
            <FilaParametro
              nombre="Aporte patronal a la Caja de Salud"
              desc="Sobre el total ganado de cada trabajador, y lo paga entero la empresa. Comprobado contra una planilla real: 10 % exacto en cada fila."
              valor={`${pctTasa(cajaVigente.pct)} %`}
              detalle={`del total ganado · ${desdeTexto(cajaVigente)}`}
              proximo={cajaProxima && `Desde el ${fecha(cajaProxima.desde)}: ${pctTasa(cajaProxima.pct)} %`}
              onCambiar={() => abrir('caja')}
            />
            <FilaParametro
              nombre="Aporte patronal a la Gestora"
              desc="Sobre el total ganado, aparte del aporte que se le descuenta al trabajador."
              valor={`${pctTasa(totalGestora(juego.componentes))} %`}
              detalle={`la suma de los tres componentes · ${desdeTexto(juego)}`}
              proximo={juegoProximo && `Tasas nuevas desde el ${fecha(juegoProximo.desde)}`}
              onCambiar={() => abrir('gestora')}
              debajo={(
                <>
                  <TablaComponentes componentes={juego.componentes} llevaTope={llevaTope} />
                  <p className="pg-nota" style={{ marginTop: 10 }}>
                    Falta confirmar si el tope de 60 salarios mínimos alcanza a estos aportes: mientras tanto van <b>sin tope</b>. El «aporte patronal solidario» <b>no es</b> el Aporte Nacional Solidario que se le descuenta al trabajador.
                  </p>
                </>
              )}
            />
          </div>
        </section>
      </div>

      {panel && (
        <PanelParametro
          titulo={panel.id === 'caja' ? 'Aporte patronal a la Caja de Salud' : 'Aporte patronal a la Gestora'}
          largo={panel.id === 'caja' ? 'La tasa sobre el total ganado. La anterior queda vigente hasta el día antes.' : 'Se editan los componentes; el total es su suma.'}
          ancho={panel.id === 'gestora'}
          paso={panel.paso}
          sinGuardar={panel.sinGuardar}
          sucio={sucio}
          onPedirCerrar={pedirCerrar}
          onCerrar={cerrar}
          onSeguir={() => cambiar({})}
          onRevisar={() => cambiar({ paso: 'revisar' })}
          onVolver={() => cambiar({ paso: 'cargar' })}
          onConfirmar={guardar}
          falta={falta}
          faltaConfirmar={saltoGrande && !panel.revisado ? 'Marque que revisó el cambio.' : null}
        >
          {panel.paso === 'cargar' ? (
            <>
              {panel.id === 'caja' ? (
                <label className="cfg-campo pg-campo">
                  <span>Tasa (%)</span>
                  <input type="number" inputMode="decimal" min="0" max="100" step="0.01" value={panel.v} placeholder={`Hoy: ${pctTasa(cajaVigente.pct)}`} onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                  {Number(panel.v) > 0 && (
                    <small className="pg-lectura">
                      Se va a guardar <b>{pctTasa(panel.v)} %</b> · <span className={saltoGrande ? 'alerta' : ''}>{variacion >= 0 ? '+' : ''}{pct(variacion)} % sobre la vigente</span>
                    </small>
                  )}
                </label>
              ) : (
                <>
                  <TablaComponentes componentes={panel.filas} llevaTope={llevaTope} onEditar={editarFila} />
                  <small className="pg-lectura" style={{ display: 'block', margin: '8px 0 16px' }}>
                    El total pasa a <b>{pctTasa(totalGestora(panel.filas.map(c => ({ pct: Number(c.pct) || 0 }))))} %</b>
                  </small>
                  {falta && falta !== faltaFecha && falta !== 'Sin cambios.' && (
                    <small className="pg-ayuda error" style={{ display: 'block', marginBottom: 12 }}>{falta}</small>
                  )}
                </>
              )}

              <label className="cfg-campo pg-campo">
                <span>Vigente desde</span>
                <input type="date" min={fechaMinima} value={panel.desde} onChange={e => cambiar({ desde: e.target.value })} />
                {falta && falta === faltaFecha && <small className={`pg-ayuda${panel.desde ? ' error' : ''}`}>{falta}</small>}
              </label>

              <Historial
                filas={panel.id === 'caja'
                  ? filasDeLista(caja.map(x => ({ v: x.pct, desde: x.desde, por: x.por })), hoy)
                  : filasDeLista(gestora.map(x => ({ v: x.componentes, desde: x.desde, por: x.por })), hoy)}
                texto={panel.id === 'caja' ? v => `${pctTasa(v)} %` : v => `${pctTasa(totalGestora(v))} % en total`}
              />
            </>
          ) : (
            <Revision
              antes={panel.id === 'caja' ? `${pctTasa(cajaVigente.pct)} %` : `${pctTasa(totalGestora(juego.componentes))} % en total`}
              nuevo={panel.id === 'caja' ? `${pctTasa(panel.v)} %` : `${pctTasa(totalGestora(nuevosComp))} % en total`}
              desde={panel.desde}
              toca={TOCA[panel.id]}
              abiertas={cerradas.abiertasDesde(panel.desde)}
              cambios={panel.id === 'gestora' && (
                <ListaCambios titulo="Qué cambia en los componentes" items={cambiosComp.map(c => (c.tipo === 'tasa'
                  ? <>{c.nombre}: <b>{pctTasa(c.de)} % → {pctTasa(c.a)} %</b></>
                  : <>{c.nombre}: <b>{c.de ? 'con tope' : 'sin tope'} → {c.a ? 'con tope' : 'sin tope'}</b></>))} />
              )}
              salto={saltoGrande && {
                titulo: 'Revise el cambio:',
                texto: panel.id === 'caja'
                  ? `la tasa ${variacion > 0 ? 'sube' : 'baja'} un ${pct(Math.abs(variacion))} %. Revise que no sobre ni falte un dígito.`
                  : 'un componente cambia de tope, o una tasa se mueve más de un 25 %.',
                marca: panel.id === 'caja' ? `Revisé la tasa: es ${pctTasa(panel.v)} %` : 'Revisé el cambio: es lo que dice la norma',
                revisado: panel.revisado,
                onChange: v => cambiar({ revisado: v }),
              }}
            />
          )}
        </PanelParametro>
      )}

      {aviso}
    </div>
  )
}

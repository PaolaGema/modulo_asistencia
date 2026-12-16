import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useUser } from '../../context/UserContext'
import {
  APORTE_GESTORA_INICIAL, aporteGestoraVigenteEn, totalGestora, TIPOS_ASEGURADO, llevaTope,
  TOPE_INICIAL, topeVigenteEn,
  TRAMOS_SOLIDARIO_INICIAL, tramosSolidarioVigentesEn, tasaAcumuladaHasta,
} from '../../data/remuneracion/descuentos'
import { SMN_INICIAL, smnVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import CabeceraParametros from './CabeceraParametros'
import { FilaParametro, PanelParametro, Revision, Historial, TablaComponentes, ListaCambios } from './PanelParametro'
import { bs, pct, pctTasa, fecha, hoyISO, SALTO, usePlanillasCerradas, useAviso, filasDeLista, saltoEntre, cambiosDeComponentes, cambiosDeTramos } from './parametrosComunes'

/* LOS DESCUENTOS DE LEY AL COLABORADOR — los dos que, con el RC-IVA, forman la columna de
   descuentos de la boleta.

   EL RC-IVA NO ESTÁ ACÁ aunque sea un descuento: tiene sección propia porque además de la tasa
   necesita la UFV y el manejo de saldos a favor.

   Y TAMPOCO ESTÁN LOS APORTES PATRONALES —el 10 % de la Caja de Salud, por ejemplo—: esos no le
   tocan el líquido al colaborador, son costo de la empresa. Tienen su propia pestaña, Aportes
   patronales. Mezclarlos acá haría parecer que al trabajador le descuentan más de lo que le
   descuentan.

   LOS DOS SE CARGAN, NO SE ELIGEN. Las tasas las fija la ley; la empresa no opina. Pero cambian:
   las del Aporte Nacional Solidario se incrementaron hace poco, y esa es justamente la razón por
   la que llevan fecha de vigencia en vez de estar escritas en el código.

   EN EL FORMATO DE GENERALES (17/10/2026): una fila por parámetro con lo que rige —las tablas se
   leen enteras debajo de su fila— y el cambio en el panel lateral, con revisión y los cuidados
   contra el error de dedo (`PanelParametro.jsx`). */

const TOCA = {
  gestora: ['El aporte a la Gestora de cada persona, sobre su total ganado', 'Con él, el líquido pagable y la planilla de la Gestora'],
  tope: ['El aporte a la Gestora de quien gana más que el tope, en los componentes marcados con tope'],
  solidario: ['El Aporte Nacional Solidario de quien gana más que el primer piso', 'Con él, el líquido pagable y la planilla del Solidario'],
}

export default function Descuentos() {
  const { setDirty } = useUnsavedChanges()
  const { currentUser } = useUser()
  const hoy = hoyISO()
  const cerradas = usePlanillasCerradas()
  const [aviso, mostrarAviso] = useAviso()

  /* El mínimo se lee de Parámetros generales, no se copia: el tope son 60 de ellos. */
  const [smn] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const minimo = smnVigenteEn(smn, hoy)
  const smnProx = smn.filter(x => x.desde > hoy).pop()

  const [gestora, setGestora] = useLocalStorage('remuneracion_aporte_gestora', APORTE_GESTORA_INICIAL)
  const juegoGestora = aporteGestoraVigenteEn(gestora, hoy)
  const gestoraProxima = gestora.filter(x => x.desde && x.desde > hoy).pop()

  const [topes, setTopes] = useLocalStorage('remuneracion_tope_aportes', TOPE_INICIAL)
  const topeVigente = topeVigenteEn(topes, hoy)
  const topeProximo = topes.filter(x => x.desde && x.desde > hoy).pop()
  const montoTope = minimo.valor * topeVigente.salariosMinimos
  // A qué alcanza el tope no se guarda acá: lo dicen las marcas de los componentes de la Gestora.
  const componentesConTope = juegoGestora.componentes.filter(llevaTope).map(c => c.nombre)

  const [solidario, setSolidario] = useLocalStorage('remuneracion_tramos_solidario', TRAMOS_SOLIDARIO_INICIAL)
  const juegoSolidario = tramosSolidarioVigentesEn(solidario, hoy)
  const solidarioProximo = solidario.filter(x => x.desde && x.desde > hoy).pop()

  const [panel, setPanel] = useState(null) // { id, paso, v, filas, desde, revisado, sinGuardar }

  // ── Lo que cambia en el panel abierto ──
  const nuevosComp = panel?.id === 'gestora' ? panel.filas.map(c => ({ ...c, pct: Number(c.pct), conTope: llevaTope(c) })) : null
  const cambiosComp = nuevosComp ? cambiosDeComponentes(juegoGestora.componentes, nuevosComp, llevaTope) : []
  const nuevosTramos = panel?.id === 'solidario' ? panel.filas.map(t => ({ piso: Number(t.piso), pct: Number(t.pct) })) : null
  const cambiosTramos = nuevosTramos ? cambiosDeTramos(juegoSolidario.tramos, nuevosTramos, 'piso') : []
  const variacionTope = panel?.id === 'tope' && Number(panel.v) > 0 ? Number(panel.v) / topeVigente.salariosMinimos - 1 : 0

  const sucio = !!panel && (!!panel.desde || (panel.id === 'tope' ? panel.v !== '' : panel.id === 'gestora' ? cambiosComp.length > 0 : cambiosTramos.length > 0))

  useEffect(() => {
    setDirty(sucio)
    return () => setDirty(false)
  }, [sucio, setDirty])

  const lista = { gestora, tope: topes, solidario }
  const ultima = panel ? lista[panel.id][0]?.desde : null
  const fechaMinima = panel ? cerradas.fechaMinima(ultima) : null

  /* El salto que pide marcar «Revisé…»: el tope, más de un 25 %; en las tablas, un componente que
     cambia de tope, o una tasa que se mueve más de un 25 %, o un tramo que se quita. */
  const saltoGrande = !panel ? false
    : panel.id === 'tope' ? Math.abs(variacionTope) > SALTO
    : panel.id === 'gestora' ? cambiosComp.some(c => c.tipo === 'tope' || saltoEntre(c.de, c.a))
    : cambiosTramos.some(d => d.tipo === 'quita' || (d.tipo === 'cambia' && saltoEntre(d.v.pct, d.t.pct)))

  /* Un aviso por vez. En el Solidario, los pisos tienen que ir en orden creciente: si el segundo
     quedara por debajo del primero, la suma acumulativa cobraría de más sin que nadie lo note —y
     el resultado seguiría pareciendo un número razonable, que es lo que lo vuelve peligroso. */
  function problema() {
    if (!panel) return null
    if (panel.id === 'tope') {
      if (panel.v === '') return 'Falta el número de salarios mínimos.'
      if (!(Number(panel.v) > 0)) return 'Tiene que ser mayor a cero.'
      if (Number(panel.v) === topeVigente.salariosMinimos && !topeProximo) return 'Es el valor que ya rige.'
    } else if (panel.id === 'gestora') {
      if (panel.filas.some(c => c.pct === '')) return 'Hay componentes sin completar.'
      if (panel.filas.some(c => Number(c.pct) < 0)) return 'Ninguna tasa puede ser negativa.'
      if (totalGestora(panel.filas) > 100) return 'La suma de los componentes no puede pasar de 100 %.'
      if (!cambiosComp.length) return 'Sin cambios.'
    } else {
      const t = panel.filas
      if (!t.length) return 'Hace falta al menos un tramo.'
      if (t.some(x => x.piso === '' || x.pct === '')) return 'Hay tramos sin completar.'
      if (!t.every(x => Number(x.piso) > 0 && Number(x.pct) > 0)) return 'Los pisos y las tasas tienen que ser mayores a cero.'
      if (!t.every((x, i) => i === 0 || Number(x.piso) > Number(t[i - 1].piso))) return 'Los pisos tienen que ir en aumento, fila por fila.'
      if (!cambiosTramos.length) return 'Sin cambios.'
    }
    return cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima)
  }
  const falta = problema()
  const faltaFecha = panel ? cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima) : null

  function abrir(id) {
    const base = { id, paso: 'cargar', desde: '', revisado: false, sinGuardar: false }
    if (id === 'tope') setPanel({ ...base, v: '' })
    if (id === 'gestora') setPanel({ ...base, filas: juegoGestora.componentes.map(c => ({ ...c, pct: String(c.pct), conTope: llevaTope(c) })) })
    if (id === 'solidario') setPanel({ ...base, filas: juegoSolidario.tramos.map(t => ({ piso: String(t.piso), pct: String(t.pct) })) })
  }
  const cerrar = () => setPanel(null)
  const pedirCerrar = () => (sucio ? setPanel(x => ({ ...x, sinGuardar: true })) : cerrar())
  const cambiar = cambio => setPanel(x => ({ ...x, ...cambio, sinGuardar: false }))
  const editarFila = (i, campo, valor) => cambiar({ revisado: false, filas: panel.filas.map((f, j) => (i === j ? { ...f, [campo]: valor } : f)) })

  /* VERSIONA, NO PISA: cada juego entra con su fecha y el anterior queda vigente hasta el día
     antes. «Deshacer» vuelve a la foto de antes. */
  function guardar() {
    const por = currentUser?.name
    const [valor, poner, nuevo] = panel.id === 'tope'
      ? [topes, setTopes, { salariosMinimos: Number(panel.v), desde: panel.desde, por }]
      : panel.id === 'gestora'
        ? [gestora, setGestora, { desde: panel.desde, componentes: nuevosComp, por }]
        : [solidario, setSolidario, { desde: panel.desde, tramos: nuevosTramos, por }]
    poner([nuevo, ...valor])
    const futuro = panel.desde > hoy
    setPanel(null)
    setDirty(false)
    mostrarAviso(futuro ? `Programado: rige desde el ${fecha(panel.desde)}` : 'Guardado', () => poner(valor))
  }

  const resumenSolidario = tramos => `${tramos.length} tramos · hasta ${pctTasa(tasaAcumuladaHasta(tramos, tramos.length - 1))} % acumulado`
  const desdeTexto = x => (x.desde ? `desde el ${fecha(x.desde)}` : 'desde la apertura de la empresa')

  const tablaSolidario = (tramos, editar) => (
    <div style={{ overflowX: 'auto' }}>
      <table className={`as-table rm-tabla${editar ? ' pg-tabla-edit' : ''}`}>
        <thead>
          <tr>
            <th>Sobre lo que excede (Bs)</th>
            <th>Tasa del tramo</th>
            {/* La columna que faltaba: sin ella, quien lee «11,48 %» en la última fila cree que
                esa es la tasa de los sueldos altos. No lo es — son 18,37 %. */}
            <th>Tasa real acumulada</th>
            {editar && <th></th>}
          </tr>
        </thead>
        <tbody>
          {tramos.map((t, i) => (
            <tr key={i}>
              <td>{editar
                ? <input type="number" min="0" step="1000" value={t.piso} onChange={e => editarFila(i, 'piso', e.target.value)} aria-label={`Piso, tramo ${i + 1}`} style={{ width: 110 }} />
                : <span style={{ fontVariantNumeric: 'tabular-nums' }}>Bs {bs(t.piso)}</span>}</td>
              <td>{editar
                ? <input type="number" min="0" max="100" step="0.01" value={t.pct} onChange={e => editarFila(i, 'pct', e.target.value)} aria-label={`Tasa, tramo ${i + 1}`} />
                : <span style={{ fontVariantNumeric: 'tabular-nums' }}>{pctTasa(t.pct)} %</span>}</td>
              <td style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                {t.pct === '' ? <span style={{ color: 'var(--text-muted)' }}>—</span> : <>{pctTasa(tasaAcumuladaHasta(tramos, i))} %</>}
              </td>
              {editar && (
                <td style={{ textAlign: 'right' }}>
                  <button type="button" className="cfg-ico cfg-ico-borrar" title="Quitar este tramo" onClick={() => cambiar({ revisado: false, filas: panel.filas.filter((_, j) => j !== i) })}>
                    <Trash2 size={14} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const TITULOS = {
    gestora: ['Aporte del colaborador a la Gestora', 'Se editan los componentes; el total es su suma. Los que dicen con tope se calculan hasta el tope de la base de aportes.'],
    tope: ['Tope de la base de aportes', 'Cuántos salarios mínimos forman el tope. Sube solo cuando sube el mínimo.'],
    solidario: ['Aporte Nacional Solidario', 'Los pisos y la tasa de cada tramo. Es acumulativo: quien supera los tres pisos paga los tres tramos.'],
  }

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Los descuentos de ley que se le retienen al colaborador del total ganado. El RC-IVA, que es el tercero, tiene su propia pestaña. Los de la empresa (tope, categorías, préstamos y anticipos) se configuran en <Link to="/remuneracion/descuentos/configuracion">Descuentos › Configuración</Link>.
      </CabeceraParametros>

      <div className="pg-grupos">
        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">Gestora</h2>
          <div className="pg-lista">
            {/* EL TOTAL NO SE GUARDA: SE SUMA. Lo que se edita son los cuatro componentes, porque
                cuando este aporte cambia, cambia UN componente, no «el total». */}
            <FilaParametro
              nombre="Aporte del colaborador a la Gestora"
              desc="Sobre el total ganado, no sobre el haber básico. No se prorratea: quien trabajó ocho días aporta sobre lo que ganó, con la tasa entera."
              valor={`${pctTasa(totalGestora(juegoGestora.componentes))} %`}
              detalle={`la suma de los cuatro componentes, para un dependiente · ${desdeTexto(juegoGestora)}`}
              proximo={gestoraProxima && `Tasas nuevas desde el ${fecha(gestoraProxima.desde)}`}
              onCambiar={() => abrir('gestora')}
              debajo={(
                <>
                  <TablaComponentes componentes={juegoGestora.componentes} llevaTope={llevaTope} />
                  {/* La trampa del nombre, escrita donde se puede tropezar con ella. */}
                  <p className="pg-nota" style={{ marginTop: 10 }}>
                    El «aporte solidario del asegurado» es el 0,5 % que paga todo el mundo: <b>no es</b> el Aporte Nacional Solidario.
                  </p>
                </>
              )}
            />
            {/* El tope va pegado a la Gestora porque se lee sobre ella: primero las tasas, después
                el techo al que se aplican. */}
            <FilaParametro
              nombre="Tope de la base de aportes"
              desc={`Quien gana más aporta sobre el tope, pero solo en los componentes con tope (${componentesConTope.length ? componentesConTope.map(n => n[0].toLowerCase() + n.slice(1)).join(' y ') : 'ninguno, hoy'}).`}
              valor={`Bs ${bs(montoTope)}`}
              detalle={`${topeVigente.salariosMinimos} salarios mínimos de Bs ${bs(minimo.valor)}`}
              proximo={topeProximo ? `Desde el ${fecha(topeProximo.desde)}: ${topeProximo.salariosMinimos} salarios mínimos` : smnProx && `Desde el ${fecha(smnProx.desde)}: Bs ${bs(topeVigente.salariosMinimos * smnProx.valor)}, por el mínimo de Bs ${bs(smnProx.valor)}`}
              onCambiar={() => abrir('tope')}
            />
          </div>
        </section>

        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">Aporte Nacional Solidario</h2>
          <div className="pg-lista">
            <FilaParametro
              nombre="Tramos del Aporte Nacional Solidario"
              desc="Solo lo pagan los sueldos altos, cada tramo sobre lo que excede su piso. Sobre todo el total ganado: no tiene tope."
              valor={resumenSolidario(juegoSolidario.tramos)}
              detalle={desdeTexto(juegoSolidario)}
              proximo={solidarioProximo && `Tramos nuevos desde el ${fecha(solidarioProximo.desde)}`}
              onCambiar={() => abrir('solidario')}
              debajo={(
                <>
                  {tablaSolidario(juegoSolidario.tramos, false)}
                  <p className="pg-nota" style={{ marginTop: 10 }}>Estas tasas se incrementaron hace poco —antes eran 1, 5 y 10 %—, por eso llevan fecha de vigencia. Se declara por separado del aporte a la Gestora.</p>
                </>
              )}
            />
          </div>
        </section>

        {/* LOS TIPOS DE ASEGURADO no son un parámetro: son un hueco a la vista. Mostrar solo el
            12,71 % daría a entender que se le aplica a todo el mundo, y no es así. */}
        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">Tipos de asegurado</h2>
          <div className="pg-lista">
            <FilaParametro
              nombre="Tasa según el tipo de asegurado"
              desc="La de arriba es la del dependiente, el caso normal; los otros tres tienen trato propio."
              valor="Solo dependiente"
              detalle="las otras tres, sin definir"
              debajo={(
                <>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="as-table rm-tabla">
                      <thead><tr><th>Tipo</th><th>Tasa</th><th></th></tr></thead>
                      <tbody>
                        {TIPOS_ASEGURADO.map(t => (
                          <tr key={t.id}>
                            <td>{t.nombre}</td>
                            <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {t.id === 'dependiente' ? <>{pctTasa(totalGestora(juegoGestora.componentes))} %</> : <span style={{ color: 'var(--text-muted)' }}>Sin definir</span>}
                            </td>
                            <td style={{ color: 'var(--text-muted)' }}>{t.nota}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="pg-nota" style={{ marginTop: 10 }}>
                    Las tasas de minero, estacional y consultor en línea <b>todavía no las tenemos</b>: quedaron pendientes de que la especialista traiga los catálogos de la Gestora. Hasta entonces, el sistema solo puede calcular dependientes.
                  </p>
                </>
              )}
            />
          </div>
        </section>

        {/* Los descuentos de la empresa (Etapa 2, 20/10/2026): el tope, el orden y las categorías. */}
      </div>

      {panel && (
        <PanelParametro
          titulo={TITULOS[panel.id][0]}
          largo={TITULOS[panel.id][1]}
          ancho={panel.id !== 'tope'}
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
              {panel.id === 'tope' && (
                <>
                  <label className="cfg-campo pg-campo">
                    <span>Salarios mínimos</span>
                    <input type="number" inputMode="numeric" min="0" step="1" value={panel.v} placeholder={`Hoy: ${topeVigente.salariosMinimos}`} onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                    {Number(panel.v) > 0 && (
                      <small className="pg-lectura">
                        Tope nuevo: <b>Bs {bs(minimo.valor * Number(panel.v))}</b> · <span className={saltoGrande ? 'alerta' : ''}>{variacionTope >= 0 ? '+' : ''}{pct(variacionTope)} % sobre el vigente</span>
                      </small>
                    )}
                  </label>
                  {/* El caso real va acá: se lee justo antes de tocarlo, y explica por qué existe. */}
                  <p className="pg-nota">Una empresa descubrió que su sistema <b>no lo tenía parametrizado</b> y le aplicaba los porcentajes enteros al sueldo de un gerente: eso le generó diferencias con la Gestora.</p>
                </>
              )}
              {panel.id === 'gestora' && (
                <>
                  <TablaComponentes componentes={panel.filas} llevaTope={llevaTope} onEditar={editarFila} />
                  <small className="pg-lectura" style={{ display: 'block', margin: '8px 0 16px' }}>
                    El total pasa a <b>{pctTasa(totalGestora(panel.filas.map(c => ({ pct: Number(c.pct) || 0 }))))} %</b>
                  </small>
                </>
              )}
              {panel.id === 'solidario' && (
                <>
                  {tablaSolidario(panel.filas, true)}
                  <button type="button" className="pl-btn-cancel" style={{ margin: '10px 0 16px' }} onClick={() => cambiar({ filas: [...panel.filas, { piso: '', pct: '' }] })}>
                    <Plus size={14} /> Añadir tramo
                  </button>
                </>
              )}
              {panel.id !== 'tope' && falta && falta !== faltaFecha && falta !== 'Sin cambios.' && (
                <small className="pg-ayuda error" style={{ display: 'block', marginBottom: 12 }}>{falta}</small>
              )}

              <label className="cfg-campo pg-campo">
                <span>Vigente desde</span>
                <input type="date" min={fechaMinima} value={panel.desde} onChange={e => cambiar({ desde: e.target.value })} />
                {falta && falta === faltaFecha && <small className={`pg-ayuda${panel.desde ? ' error' : ''}`}>{falta}</small>}
              </label>

              <Historial
                filas={panel.id === 'tope'
                  ? filasDeLista(topes.map(x => ({ v: x.salariosMinimos, desde: x.desde, por: x.por })), hoy)
                  : panel.id === 'gestora'
                    ? filasDeLista(gestora.map(x => ({ v: x.componentes, desde: x.desde, por: x.por })), hoy)
                    : filasDeLista(solidario.map(x => ({ v: x.tramos, desde: x.desde, por: x.por })), hoy)}
                texto={panel.id === 'tope' ? v => `${v} salarios mínimos` : panel.id === 'gestora' ? v => `${pctTasa(totalGestora(v))} % en total` : resumenSolidario}
              />
            </>
          ) : (
            <Revision
              antes={panel.id === 'tope' ? `${topeVigente.salariosMinimos} salarios mínimos · Bs ${bs(montoTope)}`
                : panel.id === 'gestora' ? `${pctTasa(totalGestora(juegoGestora.componentes))} % en total` : resumenSolidario(juegoSolidario.tramos)}
              nuevo={panel.id === 'tope' ? `${panel.v} salarios mínimos · Bs ${bs(minimo.valor * Number(panel.v))}`
                : panel.id === 'gestora' ? `${pctTasa(totalGestora(nuevosComp))} % en total`
                : `${cambiosTramos.length} ${cambiosTramos.length === 1 ? 'tramo cambia' : 'tramos cambian'}`}
              desde={panel.desde}
              toca={TOCA[panel.id]}
              abiertas={cerradas.abiertasDesde(panel.desde)}
              cambios={panel.id === 'gestora'
                ? <ListaCambios titulo="Qué cambia en los componentes" items={cambiosComp.map(c => (c.tipo === 'tasa'
                    ? <>{c.nombre}: <b>{pctTasa(c.de)} % → {pctTasa(c.a)} %</b></>
                    : <>{c.nombre}: <b>{c.de ? 'con tope' : 'sin tope'} → {c.a ? 'con tope' : 'sin tope'}</b></>))} />
                : panel.id === 'solidario'
                  ? <ListaCambios titulo="Qué cambia en los tramos" items={cambiosTramos.map(d => (d.tipo === 'cambia'
                      ? <>Sobre Bs {bs(d.t.piso)}: <b>{pctTasa(d.v.pct)} % → {pctTasa(d.t.pct)} %</b></>
                      : d.tipo === 'nuevo' ? <>Tramo nuevo sobre Bs {bs(d.t.piso)}: <b>{pctTasa(d.t.pct)} %</b></>
                      : <>Se quita el tramo sobre Bs {bs(d.v.piso)} ({pctTasa(d.v.pct)} %)</>))} />
                  : null}
              salto={saltoGrande && {
                titulo: 'Revise el cambio:',
                texto: panel.id === 'tope'
                  ? `el tope ${variacionTope > 0 ? 'sube' : 'baja'} un ${pct(Math.abs(variacionTope))} %.`
                  : panel.id === 'gestora'
                    ? 'un componente cambia de tope, o una tasa se mueve más de un 25 %.'
                    : 'hay un tramo que se quita o una tasa que se mueve más de un 25 %.',
                marca: panel.id === 'tope' ? `Revisé el número: son ${panel.v} salarios mínimos` : 'Revisé el cambio: es lo que dice la norma',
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

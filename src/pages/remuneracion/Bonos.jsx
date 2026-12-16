import { useEffect, useState } from 'react'
import { Info, Plus, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useUser } from '../../context/UserContext'
import { ESCALA_INICIAL, escalaVigenteEn, hastaDe, MULTIPLICADOR_INICIAL, multiplicadorVigenteEn } from '../../data/remuneracion/bonos'
import { SMN_INICIAL, smnVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import CabeceraParametros from './CabeceraParametros'
import { FilaParametro, PanelParametro, Revision, Historial } from './PanelParametro'
import { bs, pct, fecha, hoyISO, SALTO, usePlanillasCerradas, useAviso, filasDeLista } from './parametrosComunes'

/* LOS BONOS DE LEY. Por ahora uno solo, el de antigüedad, y son sus dos piezas propias: la escala
   y el multiplicador del mínimo.

   EN EL FORMATO DE GENERALES (17/10/2026): una fila por pieza con lo que rige, y el cambio en el
   panel lateral, con revisión antes de guardar y los mismos cuidados contra el error de dedo
   (`PanelParametro.jsx`). La escala se lee entera debajo de su fila, porque es lo que alguien viene
   a consultar —«¿cuánto le toca a quien tiene 8 años?»—; se edita en el panel.

   LA ESCALA SE EDITA, PERO AVISANDO QUE ES LA LEY. El decreto la fija como «escala única aplicable
   a todos los sectores laborales», así que no es una preferencia de la empresa; pero un decreto
   nuevo puede cambiarla, y entonces tiene que poder actualizarse sin tocar código. De ahí el aviso
   encima de la tabla del panel y el versionado con fecha.

   DE CADA TRAMO SE EDITAN DOS COSAS: desde qué año empieza y su porcentaje. El «hasta» no es un
   campo porque no es información propia —es el «desde» de la fila siguiente— y se muestra con
   palabras, «menos de 5 años», porque un 5 pelado no dice de qué lado del corte caen los cinco
   años. Caen en el tramo de arriba.

   LA TABLA MUESTRA EL MONTO, no solo el porcentaje. Un 18 % no dice nada; Bs 1.782 sí. Y hace
   visible que el bono cuelga del salario mínimo: cuando sube el mínimo, suben los ocho renglones
   de esta tabla y con ellos el bono de TODA la planilla. */

const TOCA = {
  base: ['El bono de antigüedad de todas las personas con tramo: cada porcentaje de la escala se aplica sobre esta base'],
  escala: ['El bono de antigüedad de quienes estén en los tramos que cambian'],
}

/* Una escala en pocas palabras, para la fila, la revisión y el historial. */
const resumen = tramos => {
  const conBono = tramos.filter(t => Number(t.pct) > 0).map(t => Number(t.pct))
  return conBono.length
    ? `${tramos.length} tramos · del ${Math.min(...conBono)} % al ${Math.max(...conBono)} %`
    : `${tramos.length} tramos, sin bono`
}

/* Qué cambia de una escala a otra, tramo por tramo, comparando por el año en que empieza. */
function diferencias(antes, ahora) {
  const out = []
  for (const t of ahora) {
    const v = antes.find(x => x.desde === t.desde)
    if (!v) out.push({ tipo: 'nuevo', t })
    else if (v.pct !== t.pct) out.push({ tipo: 'cambia', t, v })
  }
  for (const v of antes) if (!ahora.some(t => t.desde === v.desde)) out.push({ tipo: 'quita', v })
  return out.sort((a, b) => (a.t ?? a.v).desde - (b.t ?? b.v).desde)
}

export default function Bonos() {
  const { setDirty } = useUnsavedChanges()
  const { currentUser } = useUser()
  const hoy = hoyISO()
  const cerradas = usePlanillasCerradas()
  const [aviso, mostrarAviso] = useAviso()

  /* Se leen de donde viven, no se copian: el mínimo es de Parámetros generales y acá solo se
     consulta para poder mostrar los montos. */
  const [smn] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const minimo = smnVigenteEn(smn, hoy)
  // Un mínimo programado mueve la base aunque el multiplicador no cambie: se avisa igual.
  const smnProx = smn.filter(x => x.desde > hoy).pop()

  const [multiplicadores, setMultiplicadores] = useLocalStorage('remuneracion_multiplicador_antiguedad', MULTIPLICADOR_INICIAL)
  const vigente = multiplicadorVigenteEn(multiplicadores, hoy)
  const proximo = multiplicadores.filter(v => v.desde && v.desde > hoy).pop()
  const base = minimo.valor * vigente.valor

  const [escalas, setEscalas] = useLocalStorage('remuneracion_escala_antiguedad', ESCALA_INICIAL)
  const escalaVigente = escalaVigenteEn(escalas, hoy)
  const escalaProxima = escalas.filter(e => e.desde && e.desde > hoy).pop()

  /* El panel: qué pieza, en qué paso y lo cargado. Para la base, `v` es el número de mínimos; para
     la escala, `tramos` es la tabla en edición. */
  const [panel, setPanel] = useState(null) // { id, paso, v, tramos, desde, revisado, sinGuardar }

  const tramosNuevos = panel?.id === 'escala' ? panel.tramos.map(t => ({ desde: Number(t.desde), pct: Number(t.pct) })) : null
  const difs = tramosNuevos ? diferencias(escalaVigente.tramos, tramosNuevos) : []
  const sucio = !!panel && (!!panel.desde || (panel.id === 'base' ? panel.v !== '' : difs.length > 0))

  useEffect(() => {
    setDirty(sucio)
    return () => setDirty(false)
  }, [sucio, setDirty])

  const ultima = panel?.id === 'base' ? multiplicadores[0]?.desde : escalas[0]?.desde
  const fechaMinima = panel ? cerradas.fechaMinima(ultima) : null
  const variacion = panel?.id === 'base' && Number(panel.v) > 0 ? Number(panel.v) / vigente.valor - 1 : 0

  /* El salto que pide marcar «Revisé…»: en la base, más del 25 %; en la escala, quitar un tramo o
     mover un porcentaje más del 25 %, que es como se ve un dedo que se corrió de casilla. */
  const saltoGrande = panel?.id === 'base'
    ? Math.abs(variacion) > SALTO
    : difs.some(d => d.tipo === 'quita' || (d.tipo === 'cambia' && (d.v.pct === 0 || Math.abs(d.t.pct / d.v.pct - 1) > SALTO)))

  /* Un aviso por vez, y el que corresponde a lo que falta primero. Lo único que puede estar mal en
     la escala es que el primer tramo no arranque en cero —quedaría gente sin tramo— o que los años
     no suban: sin un campo «hasta», no se pueden escribir superposiciones. */
  function problema() {
    if (!panel) return null
    if (panel.id === 'base') {
      if (panel.v === '') return 'Falta el número de salarios mínimos.'
      if (!(Number(panel.v) > 0)) return 'Tiene que ser mayor a cero.'
      if (Number(panel.v) === vigente.valor && !proximo) return 'Es el valor que ya rige.'
    } else {
      const t = panel.tramos
      if (!t.length) return 'La escala necesita al menos un tramo.'
      if (t.some(x => x.desde === '' || x.pct === '')) return 'Hay tramos sin completar.'
      if (Number(t[0].desde) !== 0) return 'El primer tramo tiene que empezar en 0, o quien tiene poca antigüedad se queda sin tramo.'
      if (!t.every((x, i) => i === 0 || Number(x.desde) > Number(t[i - 1].desde))) return 'Los años tienen que ir en aumento, fila por fila.'
      if (t.some(x => Number(x.pct) < 0 || Number(x.pct) > 100)) return 'Cada porcentaje va de 0 a 100.'
      if (!difs.length) return 'La escala es igual a la vigente.'
    }
    return cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima)
  }
  const falta = problema()
  const faltaFecha = panel ? cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima) : null

  function abrir(id) {
    setPanel(id === 'base'
      ? { id, paso: 'cargar', v: '', desde: '', revisado: false, sinGuardar: false }
      : { id, paso: 'cargar', tramos: escalaVigente.tramos.map(t => ({ desde: String(t.desde), pct: String(t.pct) })), desde: '', revisado: false, sinGuardar: false })
  }
  const cerrar = () => setPanel(null)
  const pedirCerrar = () => (sucio ? setPanel(x => ({ ...x, sinGuardar: true })) : cerrar())
  const cambiar = cambio => setPanel(x => ({ ...x, ...cambio, sinGuardar: false }))
  const editarTramo = (i, campo, valor) => cambiar({ revisado: false, tramos: panel.tramos.map((t, j) => (i === j ? { ...t, [campo]: valor } : t)) })

  /* VERSIONA, NO PISA: la escala o la base nueva entra con su fecha y la anterior queda, para que
     una planilla cerrada pueda decir con cuál se calculó. «Deshacer» vuelve a la foto de antes. */
  function guardar() {
    const por = currentUser?.name
    let deshacer
    if (panel.id === 'base') {
      const antes = multiplicadores
      setMultiplicadores([{ valor: Number(panel.v), desde: panel.desde, por }, ...multiplicadores])
      deshacer = () => setMultiplicadores(antes)
    } else {
      const antes = escalas
      setEscalas([{ desde: panel.desde, tramos: tramosNuevos, por }, ...escalas])
      deshacer = () => setEscalas(antes)
    }
    const futuro = panel.desde > hoy
    setPanel(null)
    setDirty(false)
    mostrarAviso(futuro ? `Programado: rige desde el ${fecha(panel.desde)}` : 'Guardado', deshacer)
  }

  const montoDe = (b, p) => (Number(p) === 0 ? <span style={{ color: 'var(--text-muted)' }}>Sin bono</span> : <>Bs {bs(b * Number(p) / 100)}</>)
  const textoBase = v => `${v} salarios mínimos`

  /* La escala de solo lectura, debajo de su fila. */
  const tablaEscala = (
    <>
      <div style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla">
          <thead>
            <tr><th>Desde</th><th>Hasta</th><th>Porcentaje</th><th>Bono del mes</th></tr>
          </thead>
          <tbody>
            {escalaVigente.tramos.map((t, i) => {
              const hasta = hastaDe(escalaVigente.tramos, i)
              return (
                <tr key={i}>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{t.desde} años</td>
                  <td style={{ color: 'var(--text-muted)' }}>{hasta === null ? 'en adelante' : <>menos de {hasta} años</>}</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{t.pct} %</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{montoDe(base, t.pct)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {/* Esto no es un detalle: la fila de 0 % la pusimos nosotros, no el decreto. Quien lea la
          tabla mañana tiene derecho a saber cuál es norma y cuál no. */}
      <p className="pg-nota" style={{ marginTop: 10 }}>
        El bono <b>no se descuenta por faltas ni atrasos</b>: solo se prorratea en el mes de retiro.
        La fila que arranca en 0 no está en el decreto: la escala empieza en 2 años y por debajo no
        hay tramo.
      </p>
    </>
  )

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Los bonos de ley, que suman al total ganado. Por ahora el de antigüedad. Los que la empresa decide pagar están en el menú Bonos › Bonos de la empresa.
      </CabeceraParametros>

      <div className="pg-grupos">
        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">Bono de antigüedad</h2>
          <div className="pg-lista">
            {/* La base va primero porque es de lo que cuelga la escala: sin saber sobre cuánto se
                aplica el porcentaje, la escala son ocho números sueltos. */}
            <FilaParametro
              nombre="Base del bono de antigüedad"
              desc="Sobre cuánto se aplica el porcentaje de la escala: varios salarios mínimos, no el sueldo de la persona."
              valor={`Bs ${bs(base)}`}
              detalle={`${vigente.valor} salarios mínimos de Bs ${bs(minimo.valor)}`}
              proximo={proximo ? `Desde el ${fecha(proximo.desde)}: ${textoBase(proximo.valor)}` : smnProx && `Desde el ${fecha(smnProx.desde)}: Bs ${bs(vigente.valor * smnProx.valor)}, por el mínimo de Bs ${bs(smnProx.valor)}`}
              onCambiar={() => abrir('base')}
            />
            <FilaParametro
              nombre="Escala del bono de antigüedad"
              desc="Qué porcentaje de la base le toca a cada tramo de antigüedad."
              valor={resumen(escalaVigente.tramos)}
              detalle={escalaVigente.desde ? `desde el ${fecha(escalaVigente.desde)}` : 'la escala legal, desde la apertura de la empresa'}
              proximo={escalaProxima && `Escala nueva desde el ${fecha(escalaProxima.desde)}`}
              onCambiar={() => abrir('escala')}
              debajo={tablaEscala}
            />
          </div>
        </section>
      </div>

      {panel && (
        <PanelParametro
          titulo={panel.id === 'base' ? 'Base del bono de antigüedad' : 'Escala del bono de antigüedad'}
          largo={panel.id === 'base'
            ? 'Cuántos salarios mínimos forman la base. El bono es el mismo para todos los que estén en el mismo tramo.'
            : 'Qué porcentaje de la base le toca a cada tramo. Los montos se mueven solos cuando cambia el mínimo o la base.'}
          ancho={panel.id === 'escala'}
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
          faltaConfirmar={saltoGrande && !panel.revisado ? (panel.id === 'base' ? 'Marque que revisó el número.' : 'Marque que revisó los tramos.') : null}
        >
          {panel.paso === 'cargar' ? (
            <>
              {panel.id === 'base' ? (
                <>
                  <label className="cfg-campo pg-campo">
                    <span>Salarios mínimos</span>
                    <input type="number" inputMode="numeric" min="0" step="1" value={panel.v} placeholder={`Hoy: ${vigente.valor}`} onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                    {Number(panel.v) > 0 && (
                      <small className="pg-lectura">
                        Base nueva: <b>Bs {bs(minimo.valor * Number(panel.v))}</b> · <span className={saltoGrande ? 'alerta' : ''}>{variacion >= 0 ? '+' : ''}{pct(variacion)} % sobre la vigente</span>
                      </small>
                    )}
                  </label>
                  {/* La única pieza de esta pantalla sin norma detrás: se lee justo antes de tocarla. */}
                  <p className="pg-nota">Los tres mínimos están comprobados en una planilla real, pero <b>no tenemos el decreto que los fija</b> y podrían depender del rubro.</p>
                </>
              ) : (
                <>
                  <div className="est-aviso" style={{ marginBottom: 14 }}>
                    <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>
                      <strong>Esta tabla es la escala legal vigente.</strong> Modifícala solo si hay una
                      nueva disposición del Ministerio de Trabajo, no para ajustar un caso particular.
                    </span>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="as-table rm-tabla pg-tabla-edit">
                      <thead>
                        <tr><th>Desde (años)</th><th>Hasta</th><th>Porcentaje</th><th>Bono del mes</th><th></th></tr>
                      </thead>
                      <tbody>
                        {panel.tramos.map((t, i) => {
                          const hasta = hastaDe(panel.tramos, i)
                          return (
                            <tr key={i}>
                              <td><input type="number" min="0" step="1" value={t.desde} onChange={e => editarTramo(i, 'desde', e.target.value)} aria-label={`Desde, tramo ${i + 1}`} /></td>
                              <td style={{ color: 'var(--text-muted)' }}>{hasta === null || hasta === '' ? 'en adelante' : <>menos de {hasta} años</>}</td>
                              <td><input type="number" min="0" max="100" step="1" value={t.pct} onChange={e => editarTramo(i, 'pct', e.target.value)} aria-label={`Porcentaje, tramo ${i + 1}`} /></td>
                              <td style={{ fontVariantNumeric: 'tabular-nums' }}>{t.pct === '' ? '—' : montoDe(base, t.pct)}</td>
                              <td style={{ textAlign: 'right' }}>
                                {/* El primero no se puede quitar: sin un tramo que arranque en cero,
                                    quien tiene poca antigüedad se queda sin ninguno. */}
                                {i > 0 && (
                                  <button type="button" className="cfg-ico cfg-ico-borrar" title="Quitar este tramo" onClick={() => cambiar({ revisado: false, tramos: panel.tramos.filter((_, j) => j !== i) })}>
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  {falta && falta !== faltaFecha && falta !== 'La escala es igual a la vigente.' && (
                    <small className="pg-ayuda error" style={{ display: 'block', marginTop: 8 }}>{falta}</small>
                  )}
                  <button type="button" className="pl-btn-cancel" style={{ margin: '10px 0 16px' }} onClick={() => cambiar({ tramos: [...panel.tramos, { desde: '', pct: '' }] })}>
                    <Plus size={14} /> Añadir tramo
                  </button>
                </>
              )}

              <label className="cfg-campo pg-campo">
                <span>Vigente desde</span>
                <input type="date" min={fechaMinima} value={panel.desde} onChange={e => cambiar({ desde: e.target.value })} />
                {falta && falta === faltaFecha && (
                  <small className={`pg-ayuda${panel.desde ? ' error' : ''}`}>{falta}</small>
                )}
              </label>

              <Historial
                filas={panel.id === 'base'
                  ? filasDeLista(multiplicadores.map(x => ({ v: x.valor, desde: x.desde, por: x.por })), hoy)
                  : filasDeLista(escalas.map(x => ({ v: x.tramos, desde: x.desde, por: x.por })), hoy)}
                texto={panel.id === 'base' ? textoBase : resumen}
              />
            </>
          ) : (
            <Revision
              antes={panel.id === 'base' ? `${textoBase(vigente.valor)} · Bs ${bs(base)}` : resumen(escalaVigente.tramos)}
              nuevo={panel.id === 'base' ? `${textoBase(panel.v)} · Bs ${bs(minimo.valor * Number(panel.v))}` : `${difs.length} ${difs.length === 1 ? 'tramo cambia' : 'tramos cambian'}`}
              desde={panel.desde}
              toca={TOCA[panel.id]}
              abiertas={cerradas.abiertasDesde(panel.desde)}
              cambios={panel.id === 'escala' && (
                <div className="pg-toca">
                  <b>Qué cambia en la escala</b>
                  <ul>
                    {difs.map((d, i) => (
                      <li key={i}>
                        {d.tipo === 'cambia' && <>Desde {d.t.desde} años: <b>{d.v.pct} % → {d.t.pct} %</b> (Bs {bs(base * d.v.pct / 100)} → Bs {bs(base * d.t.pct / 100)})</>}
                        {d.tipo === 'nuevo' && <>Tramo nuevo desde {d.t.desde} años: <b>{d.t.pct} %</b> (Bs {bs(base * d.t.pct / 100)})</>}
                        {d.tipo === 'quita' && <>Se quita el tramo desde {d.v.desde} años ({d.v.pct} %)</>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              salto={saltoGrande && (panel.id === 'base'
                ? {
                    titulo: 'Es un salto grande:',
                    texto: `la base ${variacion > 0 ? 'sube' : 'baja'} un ${pct(Math.abs(variacion))} % y mueve el bono de toda la planilla.`,
                    marca: `Revisé el número: son ${panel.v} salarios mínimos`,
                    revisado: panel.revisado,
                    onChange: v => cambiar({ revisado: v }),
                  }
                : {
                    titulo: 'Revise los tramos:',
                    texto: 'hay un tramo que se quita o un porcentaje que se mueve más de un 25 %.',
                    marca: 'Revisé los tramos: es la escala nueva',
                    revisado: panel.revisado,
                    onChange: v => cambiar({ revisado: v }),
                  })}
            />
          )}
        </PanelParametro>
      )}

      {aviso}
    </div>
  )
}

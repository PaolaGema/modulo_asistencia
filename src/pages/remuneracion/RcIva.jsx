import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Pencil } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useUser } from '../../context/UserContext'
import { ALICUOTA_INICIAL, alicuotaVigenteEn } from '../../data/remuneracion/rcIva'
import { DECIMALES, esFinDeSemana, ufvDe } from '../../data/remuneracion/ufv'
import { finDePeriodo } from '../../data/remuneracion/planilla'
import { mesAnterior, nombreMes } from '../../data/remuneracion/periodos'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { usePeriodos, useUfvs } from './useRemuneracion'
import CabeceraParametros from './CabeceraParametros'
import { FilaParametro, PanelParametro, Revision, Historial } from './PanelParametro'
import { pct, pctTasa, fecha, hoyISO, SALTO, usePlanillasCerradas, useAviso, filasDeLista } from './parametrosComunes'

/* La UFV se mueve centésimas por mes: con un decimal, «+0,02 %» se leía «+0 %». */
const pctUfv = n => (n * 100).toLocaleString('es-ES', { maximumFractionDigits: Math.abs(n * 100) < 1 ? 2 : 1 })

/* LA SECCIÓN DEL RC-IVA — Régimen Complementario al Impuesto al Valor Agregado.

   UNA SECCIÓN CON SUS PARÁMETROS ADENTRO, no un parámetro por pantalla. Es la forma que ya usa
   Parámetros generales y la que Israel pidió el 28/09: la UFV tuvo pantalla propia un rato y se
   trajo acá, porque suelta en el menú no se veía de quién era.

   LOS DOS SON DISTINTOS Y LA PANTALLA LOS TRATA DISTINTO:

     · La ALÍCUOTA se carga y se olvida. La fija la ley, es igual para todo el país y lleva
       décadas sin moverse. Una fila con el valor, y el cambio en el panel con revisión.

     · La UFV cambia TODOS LOS DÍAS y hace falta una por planilla. Por eso tiene además su
       histórico, debajo de su fila: es lo que permite decir con qué índice se calculó una planilla
       vieja, y es donde se corrige un valor que todavía no se usó.

   LA UFV NO «RIGE DESDE»: es el valor de un día. Por eso no le alcanza el piso de los meses
   aprobados —se carga una fecha vieja a propósito para reprocesar un mes— y su salto se mide
   contra el valor del día más cercano: de un día al otro se mueve centésimas, así que un 2 % ya es
   un dígito corrido.

   EN EL FORMATO DE GENERALES desde el 17/10/2026 (`PanelParametro.jsx`).

   LA UFV SE VE POR PLANILLA desde el 22/10/2026 (HTML «RC-IVA y Formulario 110», v4, pedido de
   Israel: «se debería poder agregar la UFV y conocer la UFV final e inicial con la que se usa en la
   planilla mensual»). Cada planilla usa dos: la del cierre del mes anterior (inicial) y la del
   cierre del mes (final); la final de un mes es la inicial del siguiente, así que se carga una vez.
   Lo que falta se registra desde la misma celda. Las UFV de otras fechas quedan aparte.

   UNA UFV QUE BAJA PIDE REVISAR (29/10/2026, punto 6 de la revisión de UX del 28/10). La UFV sube con
   la inflación y casi nunca baja: un valor menor que el del día anterior cargado es, casi seguro, un
   dígito mal puesto. Se compara con la fecha anterior más cercana (no con la más cercana a secas: al
   cargar un día viejo, la siguiente es mayor y está bien). Pide la misma marca que un salto grande,
   y en la tabla toda variación negativa queda en ámbar, aunque ya esté guardada. */

const SALTO_UFV = 0.02

const ufv = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: DECIMALES, maximumFractionDigits: DECIMALES })

export default function RcIva() {
  const { setDirty } = useUnsavedChanges()
  const { currentUser } = useUser()
  const hoy = hoyISO()
  const cerradas = usePlanillasCerradas()
  const [aviso, mostrarAviso] = useAviso()

  // ── La alícuota ──
  const [alicuotas, setAlicuotas] = useLocalStorage('remuneracion_alicuota_rciva', ALICUOTA_INICIAL)
  const vigente = alicuotaVigenteEn(alicuotas, hoy)
  /* Una alícuota con fecha futura no es la vigente, así que la fila no la muestra como valor —y
     sin la etiqueta, guardarla se vería como si no hubiera pasado nada—. Es el caso del decreto que
     sale antes de entrar en vigencia. */
  const proxima = alicuotas.filter(v => v.desde && v.desde > hoy).pop()

  // ── La UFV ──
  const [valores, setValores] = useUfvs()
  const ultimaUfv = valores[0]
  const [periodos] = usePeriodos()
  /* Los meses que se muestran: los que tienen planilla y el que se está trabajando. Las UFV que no
     usa ninguno de ellos van aparte, abajo. */
  const esFinDeMes = f => f === finDePeriodo(f.slice(0, 7))
  const meses = useMemo(() => [...new Set([mesDeReferencia(periodos), ...Object.keys(periodos)])].sort().reverse(), [periodos])
  const filasUfv = meses.map(per => {
    const fIni = finDePeriodo(mesAnterior(per))
    const fFin = finDePeriodo(per)
    return { per, fIni, fFin, ini: ufvDe(valores, fIni), fin: ufvDe(valores, fFin), aprobada: periodos[per]?.estado === 'aprobada' }
  })
  const enUso = new Set(filasUfv.flatMap(x => [x.fIni, x.fFin]))
  const otras = valores.filter(v => !enUso.has(v.fecha))
  // Al registrar, se propone la primera que falte de un mes sin aprobar.
  const sugerida = (() => { const x = [...filasUfv].reverse().find(f => !f.aprobada && (!f.ini || !f.fin)); return x ? (!x.ini ? x.fIni : x.fFin) : null })()

  /* El panel: la alícuota, o la UFV (nueva o corrección de una sin usar, `original`). */
  const [panel, setPanel] = useState(null) // { id, paso, v, desde, fecha, original, revisado, sinGuardar }

  const esUfv = panel?.id === 'ufv'
  /* Una fecha repetida es el único choque posible: dos valores distintos para el mismo día dejarían
     el cálculo dependiendo de cuál se leyó primero. */
  const repetida = (f, excepto) => valores.some(v => v.fecha === f && v.fecha !== excepto)
  /* El valor contra el que se mide el salto de una UFV: el del día más cercano, sin contarse a sí
     mismo cuando se corrige. */
  const vecina = f => valores.filter(v => v.fecha !== panel?.original)
    .reduce((m, v) => (!m || Math.abs(new Date(v.fecha) - new Date(f)) < Math.abs(new Date(m.fecha) - new Date(f)) ? v : m), null)
  const referencia = esUfv && panel.fecha ? vecina(panel.fecha) : null

  const variacion = !panel || !(Number(panel.v) > 0) ? 0
    : esUfv ? (referencia ? Number(panel.v) / referencia.valor - 1 : 0)
    : Number(panel.v) / vigente.valor - 1
  const saltoGrande = !!panel && Math.abs(variacion) > (esUfv ? SALTO_UFV : SALTO)
  /* La del día anterior cargado más cercano, sin contarse a sí misma cuando se corrige. */
  const previa = esUfv && panel.fecha ? valores.filter(v => v.fecha < panel.fecha && v.fecha !== panel.original).sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0] || null : null
  const baja = !!previa && Number(panel.v) > 0 && Number(panel.v) < previa.valor
  const bajaPct = baja ? 1 - Number(panel.v) / previa.valor : 0
  const revisar = saltoGrande || baja

  const original = esUfv && panel.original ? valores.find(v => v.fecha === panel.original) : null
  const sucio = !!panel && (esUfv
    ? (original ? (panel.fecha !== original.fecha || Number(panel.v) !== original.valor) : panel.v !== '')
    : panel.v !== '' || !!panel.desde)

  useEffect(() => {
    setDirty(sucio)
    return () => setDirty(false)
  }, [sucio, setDirty])

  const ultima = alicuotas[0]?.desde
  const fechaMinima = panel && !esUfv ? cerradas.fechaMinima(ultima) : null

  /* Un aviso por vez. Una alícuota es un porcentaje: por encima de 100 no es un error de criterio,
     es un error de dedo. */
  function problema() {
    if (!panel) return null
    if (esUfv) {
      if (!panel.fecha) return 'Falta la fecha del valor.'
      if (repetida(panel.fecha, panel.original)) return `Ya hay un valor cargado para el ${fecha(panel.fecha)}. Se corrige desde el histórico.`
      if (panel.v === '') return 'Falta el valor.'
      if (!(Number(panel.v) > 0)) return 'Tiene que ser mayor a cero.'
      if (original && !sucio) return 'Sin cambios.'
      return null
    }
    if (panel.v === '') return 'Falta la alícuota.'
    if (!(Number(panel.v) > 0) || Number(panel.v) > 100) return 'La alícuota va de 0 a 100.'
    if (Number(panel.v) === vigente.valor && !proxima) return 'Es el valor que ya rige.'
    return cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima)
  }
  const falta = problema()
  const faltaFecha = panel && !esUfv ? cerradas.problemaDeFecha(panel.desde, ultima, fechaMinima) : null

  const base = { paso: 'cargar', revisado: false, sinGuardar: false }
  const abrirAlicuota = () => setPanel({ ...base, id: 'alicuota', v: '', desde: '' })
  const abrirUfv = (v, f) => setPanel({ ...base, id: 'ufv', fecha: v ? v.fecha : (f || sugerida || hoy), v: v ? String(v.valor) : '', original: v ? v.fecha : null })
  const cerrar = () => setPanel(null)
  const pedirCerrar = () => (sucio ? setPanel(x => ({ ...x, sinGuardar: true })) : cerrar())
  const cambiar = cambio => setPanel(x => ({ ...x, ...cambio, sinGuardar: false }))

  function guardar() {
    const por = currentUser?.name
    if (esUfv) {
      const antes = valores
      const nuevo = { fecha: panel.fecha, valor: Number(panel.v), usadaEn: null, por }
      setValores((panel.original ? valores.map(v => (v.fecha === panel.original ? { ...v, ...nuevo, usadaEn: v.usadaEn } : v)) : [...valores, nuevo])
        .sort((a, b) => (a.fecha < b.fecha ? 1 : -1)))
      setPanel(null)
      setDirty(false)
      mostrarAviso(panel.original ? 'Corregido' : 'Guardado', () => setValores(antes))
      return
    }
    const antes = alicuotas
    setAlicuotas([{ valor: Number(panel.v), desde: panel.desde, por }, ...alicuotas])
    const futuro = panel.desde > hoy
    setPanel(null)
    setDirty(false)
    mostrarAviso(futuro ? `Programado: rige desde el ${fecha(panel.desde)}` : 'Guardado', () => setAlicuotas(antes))
  }

  /* LA UFV DE CADA PLANILLA, debajo de su fila: la inicial y la final con las que se calcula (o se
     calculó) cada mes. Lo que falta se registra desde su celda. Un valor que ya usó una planilla
     aprobada no se corrige: cambiarlo cambiaría lo que se le pagó a la gente ese mes. */
  const celda = (u, f, aprobada) => (u ? (
    <span className="rc-ufv">
      <small>{fecha(f)}</small> <b>{ufv(u.valor)}</b>
      {!u.usadaEn && !aprobada && (
        <button type="button" className="cfg-ico" title="Corregir este valor" aria-label={`Corregir la UFV del ${fecha(f)}`} onClick={() => abrirUfv(u)}><Pencil size={13} /></button>
      )}
    </span>
  ) : aprobada ? <span style={{ color: 'var(--text-muted)' }}>{fecha(f)} · no se cargó</span> : (
    <button type="button" className="bc-link" onClick={() => abrirUfv(null, f)}>{fecha(f)} · <b>Registrar</b></button>
  ))
  const historico = (
    <>
      <div style={{ overflowX: 'auto' }}>
        <table className="as-table rm-tabla">
          <thead><tr><th>Planilla</th><th>UFV inicial</th><th>UFV final</th><th style={{ textAlign: 'right' }}>Variación</th><th>Estado</th></tr></thead>
          <tbody>
            {filasUfv.map(x => (
              <tr key={x.per}>
                <td><b>{nombreMes(x.per).replace(' de ', ' ').replace(/^./, c => c.toUpperCase())}</b></td>
                <td>{celda(x.ini, x.fIni, x.aprobada)}</td>
                <td>{celda(x.fin, x.fFin, x.aprobada)}</td>
                <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{!(x.ini && x.fin) ? '—' : x.fin.valor < x.ini.valor
                  ? <span className="rc-ufv-baja" title="La UFV bajó en el mes: casi nunca pasa. Revise los dos valores con los del Banco Central.">{pctUfv(x.fin.valor / x.ini.valor - 1)} % <AlertTriangle size={13} /></span>
                  : `+${pctUfv(x.fin.valor / x.ini.valor - 1)} %`}</td>
                <td>{x.aprobada ? (x.ini && x.fin ? <span className="rm-chip aprobada">Usada · aprobada</span> : <span className="rm-chip gris" title="Se aprobó antes de que la UFV fuera obligatoria (22/10/2026)">Aprobada sin UFV</span>)
                  : !x.ini || !x.fin ? <span className="rm-chip revision" title="Sin las dos la planilla de ese mes no se aprueba">{!x.ini && !x.fin ? 'Faltan las dos' : !x.ini ? 'Falta la inicial' : 'Falta la final'}</span>
                    : <span className="rm-chip gris">Lista</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pg-nota" style={{ marginTop: 10 }}>Cada planilla usa la UFV del último día del mes anterior (inicial) y la del último día de su mes (final): con las dos se actualiza el saldo a favor que viene del mes anterior, y van en la hoja «DATOS» de la planilla tributaria. La final de un mes es la inicial del siguiente. Sin las dos, la planilla no se aprueba. El valor se busca en el Banco Central de Bolivia y se carga a mano.</p>
      {otras.length > 0 && (
        <details className="rc-otras">
          <summary>{otras.length === 1 ? 'Una UFV de otra fecha' : `${otras.length} UFV de otras fechas`}: ninguna planilla de la lista las usa</summary>
          <table className="as-table rm-tabla">
            <tbody>{otras.map(v => (
              <tr key={v.fecha}><td>{fecha(v.fecha)}</td><td style={{ fontVariantNumeric: 'tabular-nums' }}>{ufv(v.valor)}</td>
                <td style={{ textAlign: 'right' }}>{!v.usadaEn && <button type="button" className="cfg-ico" title="Corregir este valor" aria-label={`Corregir la UFV del ${fecha(v.fecha)}`} onClick={() => abrirUfv(v)}><Pencil size={13} /></button>}</td></tr>
            ))}</tbody>
          </table>
        </details>
      )}
    </>
  )

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        El impuesto que se le retiene al colaborador sobre su ingreso. Sus dos parámetros: la alícuota que fija la ley y la UFV con la que se actualiza el saldo a favor.
      </CabeceraParametros>

      <div className="pg-grupos">
        <section className="pg-grupo">
          <h2 className="pg-grupo-tit">RC-IVA</h2>
          <div className="pg-lista">
            <FilaParametro
              nombre="Alícuota del RC-IVA"
              desc="La fija la ley. Se aplica al importe sujeto a impuesto, al crédito de un salario mínimo y a las facturas del Formulario 110."
              valor={`${pctTasa(vigente.valor)} %`}
              detalle={vigente.desde ? `desde el ${fecha(vigente.desde)}` : 'desde la apertura de la empresa'}
              proximo={proxima && `Desde el ${fecha(proxima.desde)}: ${pctTasa(proxima.valor)} %`}
              onCambiar={abrirAlicuota}
            />
            {/* La UFV es lo único de Parámetros que se toca todos los meses: se carga la del día de
                corte antes de correr la planilla. */}
            <FilaParametro
              nombre="Unidad de Fomento a la Vivienda (UFV)"
              desc="La publica el Banco Central cada día. Cada planilla usa dos: la del cierre del mes anterior y la del cierre de su mes. Con ellas se actualiza el saldo a favor."
              valor={ultimaUfv ? ufv(ultimaUfv.valor) : '—'}
              detalle={ultimaUfv ? `la última, al ${fecha(ultimaUfv.fecha)}` : 'sin cargar'}
              accion="Registrar"
              onCambiar={() => abrirUfv(null)}
              debajo={historico}
            />
          </div>
        </section>
      </div>

      {panel && (
        <PanelParametro
          titulo={esUfv ? (panel.original ? `Corregir la UFV del ${fecha(panel.original)}` : 'Registrar una UFV') : 'Alícuota del RC-IVA'}
          largo={esUfv ? 'El valor de un día, tal como lo publica el Banco Central.' : 'La fija la ley, no la empresa. La anterior no se borra: queda vigente hasta el día antes.'}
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
          faltaConfirmar={revisar && !panel.revisado ? 'Marque que revisó el valor.' : null}
        >
          {panel.paso === 'cargar' ? (
            esUfv ? (
              <>
                <label className="cfg-campo pg-campo">
                  <span>Fecha del valor</span>
                  <input type="date" value={panel.fecha} onChange={e => cambiar({ fecha: e.target.value, revisado: false })} />
                  {/* El aviso dice qué pasa, no «datos inválidos». La fecha repetida es el error
                      realista: se carga dos veces el mismo día sin darse cuenta. */}
                  {panel.fecha && repetida(panel.fecha, panel.original)
                    ? <small className="pg-ayuda error">{falta}</small>
                    : panel.fecha && !esFinDeMes(panel.fecha) ? (
                      <small className="pg-ayuda">No es fin de mes: ninguna planilla la usa. La planilla de {nombreMes(panel.fecha.slice(0, 7))} usa la del {fecha(finDePeriodo(panel.fecha.slice(0, 7)))}.</small>
                    ) : panel.fecha && (
                      <small className="pg-lectura">Es la UFV final de {nombreMes(panel.fecha.slice(0, 7))} y la inicial del mes siguiente.{esFinDeSemana(panel.fecha) ? ' Cae en fin de semana: el Banco Central la publica igual.' : ''}</small>
                    )}
                </label>
                <label className="cfg-campo pg-campo">
                  <span>UFV</span>
                  <input type="number" inputMode="decimal" min="0" step="0.00001" placeholder={ultimaUfv ? ufv(ultimaUfv.valor) : '3,30000'} value={panel.v} onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                  {Number(panel.v) > 0 && (
                    <small className="pg-lectura">
                      Se va a guardar <b>{ufv(panel.v)}</b>
                      {referencia && <> · <span className={saltoGrande ? 'alerta' : ''}>{variacion >= 0 ? '+' : ''}{pct(variacion)} % sobre la del {fecha(referencia.fecha)}</span></>}
                    </small>
                  )}
                  {baja && <small className="pg-ayuda error">La UFV baja: es {pctUfv(bajaPct)} % menos que la del {fecha(previa.fecha)} ({ufv(previa.valor)}). Casi nunca baja: revise que sea el valor del Banco Central.</small>}
                </label>
                <p className="pg-nota">Se puede cargar una fecha anterior a la última: hace falta al reprocesar un mes viejo.</p>
              </>
            ) : (
              <>
                <label className="cfg-campo pg-campo">
                  <span>Nueva alícuota (%)</span>
                  <input type="number" inputMode="decimal" min="0" max="100" step="0.5" value={panel.v} placeholder={`Hoy: ${pctTasa(vigente.valor)}`} onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                  {Number(panel.v) > 0 && (
                    <small className="pg-lectura">
                      Se va a guardar <b>{pctTasa(panel.v)} %</b> · <span className={saltoGrande ? 'alerta' : ''}>{variacion >= 0 ? '+' : ''}{pct(variacion)} % sobre la vigente</span>
                    </small>
                  )}
                </label>
                <label className="cfg-campo pg-campo">
                  <span>Vigente desde</span>
                  <input type="date" min={fechaMinima} value={panel.desde} onChange={e => cambiar({ desde: e.target.value })} />
                  {falta && falta === faltaFecha && <small className={`pg-ayuda${panel.desde ? ' error' : ''}`}>{falta}</small>}
                </label>
                <Historial filas={filasDeLista(alicuotas.map(x => ({ v: x.valor, desde: x.desde, por: x.por })), hoy)} texto={v => `${pctTasa(v)} %`} />
              </>
            )
          ) : esUfv ? (
            <Revision
              antes={original ? ufv(original.valor) : ultimaUfv ? `${ufv(ultimaUfv.valor)} al ${fecha(ultimaUfv.fecha)}` : '—'}
              rotuloAntes={original ? 'Hoy' : 'La última cargada'}
              rotuloNuevo={original ? 'Pasa a' : 'Se suma'}
              tachar={!!original}
              nuevo={ufv(panel.v)}
              vigencia={<>Valor del día <b>{fecha(panel.fecha)}</b>{original && panel.fecha !== original.fecha && <> (antes, del {fecha(original.fecha)})</>}</>}
              toca={['El saldo a favor del RC-IVA que se arrastra: como UFV final de su mes y como inicial del siguiente']}
              planillas={esFinDeMes(panel.fecha) ? [`La de ${nombreMes(panel.fecha.slice(0, 7))} y la del mes siguiente, si no están aprobadas.`, 'Las aprobadas guardan la UFV que usaron y no cambian.'] : ['Ninguna: no es fin de mes.']}
              salto={revisar && {
                titulo: baja ? 'La UFV baja:' : 'Revise el valor:',
                texto: baja
                  ? `${ufv(panel.v)} es ${pctUfv(bajaPct)} % menos que la del ${fecha(previa.fecha)} (${ufv(previa.valor)}). La UFV casi nunca baja; revise que el valor sea el del Banco Central.`
                  : `se aparta un ${pct(Math.abs(variacion))} % de la del ${fecha(referencia.fecha)}. De un día al otro la UFV se mueve centésimas: es probable un dígito corrido.`,
                marca: `Revisé el valor: es ${ufv(panel.v)}`,
                revisado: panel.revisado,
                onChange: v => cambiar({ revisado: v }),
              }}
            />
          ) : (
            <Revision
              antes={`${pctTasa(vigente.valor)} %`}
              nuevo={`${pctTasa(panel.v)} %`}
              desde={panel.desde}
              toca={['El impuesto bruto, el crédito de un salario mínimo y el crédito de las facturas: los tres a la vez']}
              abiertas={cerradas.abiertasDesde(panel.desde)}
              salto={saltoGrande && {
                titulo: 'Es un salto grande:',
                texto: `la alícuota ${variacion > 0 ? 'sube' : 'baja'} un ${pct(Math.abs(variacion))} %. Revise que no sobre ni falte un dígito.`,
                marca: `Revisé la alícuota: es ${pctTasa(panel.v)} %`,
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

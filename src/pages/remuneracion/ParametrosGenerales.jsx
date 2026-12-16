import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useUser } from '../../context/UserContext'
import { BASES, BASES_MES, SMN_INICIAL, smnVigenteEn, CLASIFICACIONES_LABORALES, CLASIFICACION_INICIAL, clasificacionVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import CabeceraParametros from './CabeceraParametros'
import { useAreaPlanillas } from './useRemuneracion'
import { FilaParametro, PanelParametro, Revision, Historial } from './PanelParametro'
import { bs, pct, fecha, hoyISO, SALTO, usePlanillasCerradas, useAviso, filasDeLista } from './parametrosComunes'

/* LA PRIMERA PANTALLA DE TRABAJO DEL MÓDULO, y es de configuración a propósito: no se puede
   calcular un bono de antigüedad sin saber con cuántos días cuenta el año ni cuánto vale el
   mínimo nacional.

   SOLO LOS PARÁMETROS, NADA DE ANÁLISIS. Hubo una versión con la comparación de las bases
   calculada en vivo y el mapa completo de a qué afecta cada una, y se sacó entera: era análisis,
   no producto. Eso vive en la documentación del módulo —`Parametros-de-Empresa-Remuneracion.md` y
   el HTML del PRD—, que es donde se puede leer sin estorbar a quien solo viene a cargar un número.

   UNA FILA POR PARÁMETRO, Y SE CAMBIA EN UN PANEL (17/10/2026, aprobado por Israel sobre el
   ejemplo «Parametros · Ejemplo de mejora · Generales.html», con referencias de Refero: Kitchen y
   Fingerprint para las filas, Lemon Squeezy para el panel). Antes eran cuatro tarjetas grandes y en
   la pantalla entraban dos; ahora se ve el valor que rige de los cuatro sin bajar, y lo que se
   elige o se carga va adentro del panel.

   UN ERROR DE DEDO NO LLEGA A LA PLANILLA. Pedido de Israel al ver el ejemplo: «ojo con la
   seguridad de editar datos muy fácil». Lo que se edita poco y mueve el cálculo entero pasa por
   cinco cuidados: solo el botón «Cambiar» abre la edición; el monto se lee de vuelta con miles y
   con su variación; nada se guarda sin pasar por «Revisar el cambio»; un salto de más del 25 % pide
   marcar que se revisó; y después de guardar, «Deshacer» durante ocho segundos. Tampoco se acepta
   una fecha dentro de un mes con la planilla aprobada: esa planilla guarda sus números y no se
   mueve, así que un valor que diga regir ese mes mentiría.

   LAS DOS BASES SIGUEN RIGIENDO DESDE EL DÍA EN QUE SE CAMBIAN, sin fecha que elegir: el cálculo
   lee un solo valor de cada una (`useParametrosGuardados`), y darles vigencia es otro paso, con el
   motor. El mínimo y la clasificación ya eran una lista con fechas. */

/* `desde: null` no es un hueco por llenar: significa «es el valor con el que se abrió la empresa,
   nadie lo cambió todavía», y la pantalla lo dice con esas palabras en vez de inventar una fecha. */
const ARRANQUE = { base: 360, desde: null, historial: [] }
const ARRANQUE_MES = { base: 30, desde: null, historial: [] }

/* Qué mueve cada parámetro, para la revisión antes de guardar. Es la consecuencia del clic, y por
   eso va al lado del botón que lo confirma y no en la página. */
const TOCA = {
  anio: ['El bono de antigüedad de cada persona', 'Los años de antigüedad de la planilla del Ministerio'],
  mes: ['El valor del día: faltas, atrasos y el sueldo de quien entra o sale a mitad de mes', 'Los bonos de la empresa que se prorratean por días pagados', 'El finiquito no: va a 30 días igual'],
  smn: ['El bono de antigüedad, que se calcula sobre salarios mínimos', 'El RC-IVA: el mínimo no imponible y el crédito del 13 %', 'El tope de 60 salarios mínimos de la Gestora'],
  clasif: ['La columna «Clasificación laboral» de la planilla del Ministerio, igual para todos'],
  area: ['Lo que ve la persona: quién le pide el Formulario 110, a quién se lo entrega, quién le devuelve los montos', 'La firma del aviso de la boleta'],
}

const PARAMETROS = [
  { grupo: 'Cálculo', ids: ['anio', 'mes'] },
  { grupo: 'Valores legales', ids: ['smn'] },
  { grupo: 'Empresa ante el Ministerio', ids: ['clasif'] },
  /* QUIÉN LLEVA LAS PLANILLAS (28/10/2026): solo nombra; no mueve ningún cálculo. */
  { grupo: 'Quién lleva las planillas', ids: ['area'] },
]

export default function ParametrosGenerales() {
  const { setDirty } = useUnsavedChanges()
  const { currentUser } = useUser()
  const hoy = hoyISO()

  const [config, setConfig] = useLocalStorage('remuneracion_base_calculo', ARRANQUE)
  const [configMes, setConfigMes] = useLocalStorage('remuneracion_base_mes', ARRANQUE_MES)
  const [smn, setSmn] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const [clasificaciones, setClasificaciones] = useLocalStorage('remuneracion_clasificacion_laboral', CLASIFICACION_INICIAL)
  const [area, setArea] = useAreaPlanillas()
  const cerradas = usePlanillasCerradas()
  const [aviso, mostrarAviso] = useAviso()

  /* El panel: qué parámetro, en qué paso (cargar o revisar) y lo cargado hasta ahora. */
  const [panel, setPanel] = useState(null) // { id, paso, v, desde, revisado, sinGuardar }

  // ── Lo que rige de cada uno ──
  const smnVig = smnVigenteEn(smn, hoy)
  const smnProx = smn.filter(v => v.desde > hoy).pop()
  const clasifVig = clasificacionVigenteEn(clasificaciones, hoy)
  const clasifProx = clasificaciones.filter(c => c.desde > hoy).pop()
  const nomClasif = codigo => { const c = CLASIFICACIONES_LABORALES.find(x => x.codigo === codigo); return c ? `${c.codigo} · ${c.nombre}` : codigo }

  const P = {
    anio: {
      nombre: 'Base de cálculo del año', tipo: 'elegir', opciones: BASES,
      desc: 'Con cuántos días cuenta el año para la antigüedad.',
      largo: 'La ley no lo fija: las comerciales suelen usar 360 y las industriales 365.',
      actual: config.base, desde: config.desde, texto: v => BASES.find(b => b.id === v)?.dias,
      historial: config.historial.map(h => ({ v: h.base, hasta: h.hasta })),
    },
    mes: {
      nombre: 'Base de cálculo del mes', tipo: 'elegir', opciones: BASES_MES,
      desc: 'En cuántos días se divide el sueldo para saber cuánto vale un día.',
      largo: 'De acá salen las faltas, los atrasos y el sueldo de quien entra o sale a mitad de mes.',
      actual: configMes.base, desde: configMes.desde, texto: v => BASES_MES.find(b => b.id === v)?.dias,
      historial: configMes.historial.map(h => ({ v: h.base, hasta: h.hasta })),
    },
    smn: {
      nombre: 'Salario mínimo nacional', tipo: 'monto', conFecha: true,
      desc: 'Lo fija el decreto; la planilla de cada mes usa el que regía ese mes.',
      largo: 'Lo fija el decreto, no la empresa: acá se carga el vigente. Cada valor queda con su fecha, y el anterior no se borra.',
      actual: smnVig.valor, desde: smnVig.desde, texto: v => `Bs ${bs(v)}`,
      proximo: smnProx && { v: smnProx.valor, desde: smnProx.desde },
      lista: smn.map(x => ({ v: x.valor, desde: x.desde, por: x.por })), ultima: smn[0]?.desde,
    },
    clasif: {
      nombre: 'Clasificación laboral de la empresa', tipo: 'catalogo', conFecha: true,
      desc: 'El rubro, con el código del Ministerio. Va igual para todos en la planilla.',
      largo: 'Es de la empresa, no de cada persona: la planilla del Ministerio la pide como dato opcional.',
      actual: clasifVig?.codigo ?? null, desde: clasifVig?.desde, texto: nomClasif,
      proximo: clasifProx && { v: clasifProx.codigo, desde: clasifProx.desde },
      lista: clasificaciones.map(x => ({ v: x.codigo, desde: x.desde, por: x.por })), ultima: clasificaciones[0]?.desde,
    },
    area: {
      nombre: 'Área que lleva las planillas', tipo: 'texto',
      desc: 'Como la nombran los textos que ven las personas: quién les pide el Formulario 110, a quién se lo entregan.',
      largo: 'Puede ser Recursos Humanos, Contabilidad, Administración u otra: lo que use la empresa. Mientras no se cargue, los textos dicen «el área de planillas».',
      actual: area || null, texto: v => v, siVacio: 'los textos dicen «el área de planillas»', sinFecha: 'se usa en todos los textos',
    },
  }

  const p = panel && P[panel.id]

  /* Hay algo a medio cargar: otra opción marcada, un monto o una fecha. */
  const sucio = !!panel && (!!panel.desde || (p.tipo === 'monto' ? panel.v !== '' : String(panel.v ?? '') !== String(p.actual ?? '')))

  /* El aviso de «tienes cambios sin guardar» del resto de la app sigue valiendo si se navega con el
     panel a medio cargar. */
  useEffect(() => {
    setDirty(sucio)
    return () => setDirty(false)
  }, [sucio, setDirty])

  // ── Las reglas del panel ──
  const fechaMinima = p?.conFecha ? cerradas.fechaMinima(p.ultima) : null
  const variacion = p?.tipo === 'monto' && panel.v !== '' && Number(panel.v) > 0 ? Number(panel.v) / p.actual - 1 : 0
  const saltoGrande = Math.abs(variacion) > SALTO

  /* Un aviso por vez, y el que corresponde a lo que falta primero: decirle «falta la fecha» a quien
     todavía no eligió nada lo manda a mirar el campo equivocado. */
  function problema() {
    if (!panel) return null
    if (p.tipo === 'texto') return !String(panel.v || '').trim() ? 'Escriba el nombre del área.' : String(panel.v).trim() === p.actual ? 'Es el nombre que ya se usa.' : null
    if (panel.v === '' || panel.v == null) return p.tipo === 'monto' ? 'Falta el monto.' : 'Elija una opción.'
    if (p.tipo === 'monto' && !(Number(panel.v) > 0)) return 'El monto tiene que ser mayor a cero.'
    if (p.tipo !== 'monto' && String(panel.v) === String(p.actual) && !p.proximo) return 'Es el valor que ya rige.'
    if (!p.conFecha) return null
    return cerradas.problemaDeFecha(panel.desde, p.ultima, fechaMinima)
  }
  const falta = problema()

  function abrir(id) {
    setPanel({ id, paso: 'cargar', v: P[id].tipo === 'monto' ? '' : (P[id].actual ?? ''), desde: '', revisado: false, sinGuardar: false })
  }
  const cerrar = () => setPanel(null)
  const pedirCerrar = () => (sucio ? setPanel(x => ({ ...x, sinGuardar: true })) : cerrar())
  const cambiar = cambio => setPanel(x => ({ ...x, ...cambio, sinGuardar: false }))

  /* VERSIONA, NO PISA. Cada cambio deja fila nueva con su fecha en vez de sobreescribir: un
     parámetro que decide cuánto se pagó en un mes ya cerrado no puede perder su rastro. «Deshacer»
     vuelve a la foto de antes, que es exactamente lo que había. */
  function guardar() {
    const por = currentUser?.name
    let deshacer
    if (panel.id === 'anio' || panel.id === 'mes') {
      const [valor, poner] = panel.id === 'anio' ? [config, setConfig] : [configMes, setConfigMes]
      poner({ base: panel.v, desde: hoy, por, historial: [{ base: valor.base, hasta: hoy }, ...valor.historial] })
      deshacer = () => poner(valor)
    } else if (panel.id === 'smn') {
      const antes = smn
      setSmn([{ valor: Number(panel.v), desde: panel.desde, por }, ...smn])
      deshacer = () => setSmn(antes)
    } else if (panel.id === 'area') {
      const antes = area
      setArea(String(panel.v).trim())
      deshacer = () => setArea(antes)
    } else {
      const antes = clasificaciones
      setClasificaciones([{ codigo: panel.v, desde: panel.desde, por }, ...clasificaciones])
      deshacer = () => setClasificaciones(antes)
    }
    const futuro = p.conFecha && panel.desde > hoy
    setPanel(null)
    setDirty(false)
    mostrarAviso(futuro ? `Programado: rige desde el ${fecha(panel.desde)}` : 'Guardado', deshacer)
  }

  // ── El historial que se ve en el panel ──
  function historial() {
    if (p.lista) return filasDeLista(p.lista, hoy)
    return [
      { v: p.actual, desde: p.desde, estado: 'vig' },
      ...p.historial.map(h => ({ v: h.v, hasta: h.hasta, estado: 'ant' })),
    ]
  }

  const desdeRevision = p?.conFecha ? panel.desde : hoy
  const recalcula = panel ? cerradas.abiertasDesde(desdeRevision) : []

  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Lo que se define una vez, por empresa, y de lo que cuelga el resto del módulo.
      </CabeceraParametros>

      <div className="pg-grupos">
        {PARAMETROS.map(({ grupo, ids }) => (
          <section key={grupo} className="pg-grupo">
            <h2 className="pg-grupo-tit">{grupo}</h2>
            <div className="pg-lista">
              {ids.map(id => {
                const x = P[id]
                const hay = x.actual != null
                return (
                  <FilaParametro
                    key={id}
                    nombre={x.nombre}
                    desc={x.desc}
                    vacio={!hay}
                    valor={hay ? x.texto(x.actual) : 'Sin configurar'}
                    detalle={hay ? (x.desde ? `desde el ${fecha(x.desde)}` : x.sinFecha || 'desde la apertura de la empresa') : x.siVacio || 'la columna de la planilla queda vacía'}
                    proximo={x.proximo && `Desde el ${fecha(x.proximo.desde)}: ${x.texto(x.proximo.v)}`}
                    onCambiar={() => abrir(id)}
                  />
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {panel && (
        <PanelParametro
          titulo={p.nombre}
          largo={p.largo}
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
          faltaConfirmar={saltoGrande && !panel.revisado ? 'Marque que revisó el monto.' : null}
        >
              {panel.paso === 'cargar' ? (
                <>
                  {p.tipo === 'elegir' && (
                    <div className="pg-opciones-col" role="radiogroup" aria-label="Valor">
                      {p.opciones.map(b => {
                        const sel = panel.v === b.id
                        return (
                          <button key={b.id} type="button" role="radio" aria-checked={sel} className={`pg-opcion${sel ? ' sel' : ''}`} onClick={() => cambiar({ v: b.id })}>
                            <span className="pg-opcion-cab">
                              <span className="pg-opcion-dias">{b.dias}</span>
                              {sel && <Check size={15} className="pg-opcion-check" />}
                            </span>
                            <span className="pg-opcion-tit">{b.titulo}</span>
                            <span className="pg-opcion-txt">{b.resumen}</span>
                            <span className="pg-opcion-quien">{b.quien}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {p.tipo === 'monto' && (
                    <label className="cfg-campo pg-campo">
                      <span>Nuevo monto (Bs)</span>
                      <input type="number" inputMode="decimal" min="0" step="50" value={panel.v} placeholder="Ej.: 3500" onChange={e => cambiar({ v: e.target.value, revisado: false })} autoFocus />
                      {/* Se lee de vuelta lo tipeado, con miles y la variación: un cero de más salta
                          a la vista acá, antes de llegar a la revisión. */}
                      {Number(panel.v) > 0 && (
                        <small className="pg-lectura">
                          Se va a guardar <b>Bs {bs(Number(panel.v))}</b> · <span className={saltoGrande ? 'alerta' : ''}>{variacion >= 0 ? '+' : ''}{pct(variacion)} % sobre el vigente</span>
                        </small>
                      )}
                    </label>
                  )}

                  {p.tipo === 'catalogo' && (
                    <label className="cfg-campo pg-campo">
                      <span>Clasificación</span>
                      <select value={panel.v ?? ''} onChange={e => cambiar({ v: e.target.value })} autoFocus>
                        <option value="">Elegir…</option>
                        {CLASIFICACIONES_LABORALES.map(c => <option key={c.codigo} value={c.codigo}>{c.codigo} · {c.nombre}</option>)}
                      </select>
                    </label>
                  )}

                  {p.tipo === 'texto' && (
                    <label className="cfg-campo pg-campo">
                      <span>Nombre del área</span>
                      <input type="text" maxLength={60} value={panel.v ?? ''} placeholder="Ej.: Contabilidad" onChange={e => cambiar({ v: e.target.value })} autoFocus />
                      <small className="pg-ayuda">Así aparece en frases como «Contabilidad le pidió el Formulario 110».</small>
                    </label>
                  )}

                  {p.tipo === 'texto' ? null : p.conFecha ? (
                    <label className="cfg-campo pg-campo">
                      <span>Vigente desde</span>
                      <input type="date" min={fechaMinima} value={panel.desde} onChange={e => cambiar({ desde: e.target.value })} />
                      {falta && (panel.desde || falta.startsWith('Falta la fecha')) && (
                        <small className={`pg-ayuda${panel.desde ? ' error' : ''}`}>{falta}</small>
                      )}
                    </label>
                  ) : (
                    <p className="pg-nota">Rige desde hoy: vale para las planillas abiertas y las que se generen. Las aprobadas no cambian.</p>
                  )}

                  {p.tipo !== 'texto' && <Historial filas={historial()} texto={p.texto} />}
                </>
              ) : (
                <>
                <Revision
                  antes={p.actual != null ? p.texto(p.actual) : 'Sin configurar'}
                  nuevo={p.texto(p.tipo === 'monto' ? Number(panel.v) : panel.v)}
                  desde={p.conFecha ? panel.desde : null}
                  toca={TOCA[panel.id]}
                  abiertas={recalcula}
                  {...(p.tipo === 'texto' ? { vigencia: 'Se usa desde ahora', planillas: ['Ninguna: no cambia ningún monto, solo los textos.'] } : {})}
                  salto={saltoGrande && {
                    titulo: 'Es un salto grande:',
                    texto: `el monto ${variacion > 0 ? 'sube' : 'baja'} un ${pct(Math.abs(variacion))} % respecto al vigente. Revise que no sobre ni falte un cero.`,
                    marca: `Revisé el monto: es Bs ${bs(Number(panel.v))}`,
                    revisado: panel.revisado,
                    onChange: v => cambiar({ revisado: v }),
                  }}
                />
                </>
              )}
        </PanelParametro>
      )}

      {aviso}
    </div>
  )
}

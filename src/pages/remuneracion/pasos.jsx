import { createContext, useContext, useEffect, useRef } from 'react'
import { Check, ChevronLeft } from 'lucide-react'
import { Segmentado } from './bonosComunes'

/* CREAR POR PASOS (24/12/2026, propuesta C «Cuatro pasos, con la boleta al lado»).

   Lo usan «Nuevo bono» y «Nuevo descuento». Por dentro son los MISMOS bloques del editor
   (BloqueCuando, BloqueQuien, BloqueCarga…): cambia el dibujo, no los datos ni las reglas. Editar
   uno que ya existe sigue siendo una sola página: ahí se entra a cambiar un dato.

     · EnPasos      avisa a los bloques que se dibujen como preguntas y tarjetas
     · Opciones     tarjetas con ícono al crear; el segmento de siempre al editar
     · CrearPorPasos  el camino, la hoja del paso, «Atrás» y «Seguir», y lo de al lado */

const EnPasos = createContext(false)
// eslint-disable-next-line react-refresh/only-export-components
export const useEnPasos = () => useContext(EnPasos)

/* opciones: [{ id, label, titulo?, ayuda?, icono?, tono? }] */
export function Opciones({ opciones, valor, onCambio, aria }) {
  const enPasos = useEnPasos()
  if (!enPasos) return <Segmentado opciones={opciones} valor={valor} onCambio={onCambio} />
  return (
    <div className={`ps-ops n${opciones.length}`} role="radiogroup" aria-label={aria}>
      {opciones.map(o => {
        const Icono = o.icono
        return (
          <button key={o.id} type="button" role="radio" aria-checked={valor === o.id} className={`ps-op${valor === o.id ? ' on' : ''}`} onClick={() => onCambio(o.id)}>
            {Icono && <span className={`ps-ic ${o.tono || 'v'}`}><Icono size={20} aria-hidden="true" /></span>}
            <span><b>{o.titulo || o.label}</b>{o.ayuda && <small>{o.ayuda}</small>}</span>
            {valor === o.id && <span className="ps-ok" aria-hidden="true"><Check size={13} strokeWidth={3} /></span>}
          </button>
        )
      })}
    </div>
  )
}

/* Una fila del paso «Revisar»: lo elegido y «Cambiar», que lleva a su paso. */
export function FilaRevisar({ icono: Icono, tono = 'v', titulo, onCambiar, children }) {
  return (
    <div className="ps-rev">
      <span className={`ps-ic ${tono}`}><Icono size={20} aria-hidden="true" /></span>
      <div><span>{titulo}</span>{children}</div>
      <button type="button" className="bc-link" onClick={onCambiar} aria-label={`Cambiar: ${titulo}`}>Cambiar</button>
    </div>
  )
}

/* pasos: [{ id, titulo, falta, contenido }]. `falta` dice qué le falta a ESE paso, o null. El
   último es «Revisar». Se puede volver a cualquiera; adelante, hasta el primero sin completar. */
export function CrearPorPasos({ pasos, actual, onIr, onCancelar, onCrear, textoCrear, lado }) {
  const i = Math.max(0, pasos.findIndex(p => p.id === actual))
  const paso = pasos[i]
  const ultimo = i === pasos.length - 1
  const primeroSinCompletar = pasos.findIndex(p => p.falta)
  const tope = primeroSinCompletar < 0 ? pasos.length - 1 : primeroSinCompletar
  const hoja = useRef(null)
  const antes = useRef(actual)
  // Al cambiar de paso, arriba y con el foco en la hoja: la anterior podía ser larga.
  useEffect(() => {
    if (antes.current === actual) return
    antes.current = actual
    hoja.current?.closest('.content-scroll')?.scrollTo({ top: 0 })
    hoja.current?.focus({ preventScroll: true })
  }, [actual])
  return (
    <EnPasos.Provider value={true}>
      <div className="bc-form ps-form">
        <div className="bc-form-col">
          <nav className="ps-tarjeta" aria-label="Pasos">
            <ol className="ps-camino">
              {pasos.map((p, n) => {
                const hecho = n < i && !p.falta
                return (
                  <li key={p.id} className={n === i ? 'on' : hecho ? 'ok' : ''}>
                    <button type="button" disabled={n > tope} aria-current={n === i ? 'step' : undefined} onClick={() => onIr(p.id)}>
                      <i>{hecho ? <Check size={16} strokeWidth={3} aria-label="Completo" /> : n + 1}</i><span>{p.titulo}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
          <section className="ps-tarjeta ps-hoja" ref={hoja} tabIndex={-1} aria-label={`Paso ${i + 1} de ${pasos.length}: ${paso.titulo}`}>
            {paso.contenido}
            <div className="ps-pie">
              <button type="button" className="pl-btn-cancel" onClick={() => (i ? onIr(pasos[i - 1].id) : onCancelar())}>{i ? <><ChevronLeft size={15} /> Atrás</> : 'Cancelar'}</button>
              <span className="ps-falta" role="status">{paso.falta || ''}</span>
              <button type="button" className="pl-btn-save" disabled={!!paso.falta} onClick={() => (ultimo ? onCrear() : onIr(pasos[i + 1].id))}>{ultimo ? <><Check size={15} /> {textoCrear}</> : 'Seguir'}</button>
            </div>
          </section>
        </div>
        <aside className="ps-tarjeta ps-lado">{lado}</aside>
      </div>
    </EnPasos.Provider>
  )
}

/* LO QUE LE FALTA A CADA PASO, con la misma función que apaga «Guardar» (`faltaEnBono` o
   `faltaEnDescuento`): se le da por bueno lo de los otros pasos. Así la regla vive en un solo lugar. */
// eslint-disable-next-line react-refresh/only-export-components
export function faltasPorPaso(x, cuantos, faltaEn, piso) {
  const bien = {
    que: { nombre: 'x', calculo: 'mes' },
    cuando: { vigencia: { tipo: 'siempre', desde: piso, hasta: '' } },
    quien: { asignacion: { ...x.asignacion, modo: 'todos' } },
    carga: { carga: { ...x.carga, modo: 'rrhh' } },
  }
  return {
    que: faltaEn({ ...x, ...bien.cuando, ...bien.quien, ...bien.carga }, 1),
    cuando: faltaEn({ ...x, ...bien.que, ...bien.quien, ...bien.carga }, 1),
    quien: faltaEn({ ...x, ...bien.que, ...bien.cuando, ...bien.carga }, cuantos),
    carga: faltaEn({ ...x, nombre: 'x', ...(x.calculo === 'mes' ? {} : bien.que), ...bien.cuando, ...bien.quien }, 1),
    todo: faltaEn(x, cuantos),
  }
}

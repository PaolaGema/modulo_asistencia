import CargaMensual, { CargaDeUnBono, MiCargaDeBonos } from './CargaMensual'
import { ConceptoContext, CONCEPTO_DESCUENTO } from './concepto'

/* DESCUENTOS › CARGA MENSUAL DE DESCUENTOS VARIABLES (20/10/2026). Es la carga de los bonos —el
   resumen con su avance, un descuento con su selector, responsables, Excel y acciones en lote, y
   el Mi espacio de quien carga o aprueba— con las palabras y los montos de los descuentos
   (HTML «Descuentos · Ejemplo de diseño»: «igual que la de bonos»). */
const conDescuentos = Pantalla => function ConDescuentos() {
  return <ConceptoContext.Provider value={CONCEPTO_DESCUENTO}><Pantalla /></ConceptoContext.Provider>
}
export default conDescuentos(CargaMensual)
export const CargaDeUnDescuento = conDescuentos(CargaDeUnBono)
export const MiCargaDeDescuentos = conDescuentos(MiCargaDeBonos)

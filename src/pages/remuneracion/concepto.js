import { createContext, useContext } from 'react'
import { useBonosEmpresa, useMontosBonos, useDescuentosEmpresa, useMontosDescuentos } from './useRemuneracion'

/* BONOS O DESCUENTOS (20/10/2026). La carga mensual de los variables, el bloque «A quién le toca»
   y el de «Quién carga» son los mismos para un bono y para un descuento (lo aprobado en el HTML
   «Descuentos · Ejemplo de diseño»: «igual que en los bonos»). Lo que cambia son las palabras,
   las rutas y dónde se guarda: eso viaja en este contexto. Sin proveedor, es «bono». */
export const CONCEPTO_BONO = {
  tipo: 'bono', uno: 'bono', unos: 'bonos', Uno: 'Bono', Unos: 'Bonos',
  ruta: '/remuneracion/bonos', miEspacio: '/mi-espacio/carga-bonos', catalogo: 'catálogo de bonos',
  ejemplo: 'como las comisiones', usarLista: useBonosEmpresa, usarMontos: useMontosBonos,
}
export const CONCEPTO_DESCUENTO = {
  tipo: 'descuento', uno: 'descuento', unos: 'descuentos', Uno: 'Descuento', Unos: 'Descuentos',
  ruta: '/remuneracion/descuentos', miEspacio: '/mi-espacio/carga-descuentos', catalogo: 'catálogo de descuentos',
  ejemplo: 'como las cuentas por cobrar o las pérdidas', usarLista: useDescuentosEmpresa, usarMontos: useMontosDescuentos,
}
export const ConceptoContext = createContext(CONCEPTO_BONO)
export const useConcepto = () => useContext(ConceptoContext)

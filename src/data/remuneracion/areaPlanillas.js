/* QUIÉN LLEVA LAS PLANILLAS (28/10/2026, punto 7 de la prueba).

   Según la empresa, la planilla la lleva Recursos Humanos, Contabilidad, Administración u otra
   área, así que los textos no suponen ninguna: antes decían «RRHH» en unos 60 lugares. La empresa
   escribe el nombre una vez en Parámetros › Generales y los textos lo usan donde aporta —quién le
   pide el Formulario 110 a la persona, a quién se lo entrega, quién le devuelve los montos, la firma
   del aviso de la boleta—. Mientras no lo cargue, dicen «el área de planillas». Nunca un área por
   defecto. */

export const LLAVE_AREA_PLANILLAS = 'remuneracion_area_planillas'

/* Las formas que piden las frases: «Contabilidad le pidió…», «Devuelto por Contabilidad»,
   «entréguelo a Contabilidad», «FarmaVida · Contabilidad». */
export function textosArea(nombre) {
  const n = String(nombre || '').trim()
  return {
    nombre: n,
    suj: n || 'El área de planillas',
    por: n || 'el área de planillas',
    a: n ? `a ${n}` : 'al área de planillas',
    firma: n || 'Área de planillas',
  }
}

/* PARÁMETROS DEL RC-IVA — Régimen Complementario al Impuesto al Valor Agregado.

   El impuesto que se le retiene al colaborador sobre su ingreso, y que él puede compensar con el
   crédito fiscal de las facturas que presenta en el Formulario 110.

   ── POR AHORA, UN SOLO PARÁMETRO: LA ALÍCUOTA ──

   El 13 % no es una decisión de la empresa: lo fija la ley y es igual para todo el país. O sea que
   es de la misma naturaleza que el salario mínimo —se CARGA, no se elige— y por eso lleva el mismo
   tratamiento: una lista de valores con su fecha de vigencia, no un número que se pisa.

   Se pisara, y una planilla vieja quedaría recalculándose con una alícuota que no era la de su
   mes. Es improbable que cambie —el 13 % lleva décadas— pero «improbable» no es «imposible», y el
   día que cambie el historial es la diferencia entre poder reconstruir un mes cerrado y no poder.

   ── DÓNDE ENTRA: TRES VECES EN LA MISMA CADENA ──

     1) impuesto bruto   = importe sujeto a impuesto × 13 %
     2) crédito mínimo   = un salario mínimo × 13 %      ← lo recibe todo trabajador, sin facturas
     3) crédito fiscal   = facturas del Formulario 110 × 13 %

   Es un solo parámetro con tres usos, no tres parámetros que casualmente valen lo mismo. Si
   cambiara la alícuota, cambian los tres a la vez.

   ── LO QUE NO ES PARÁMETRO, AUNQUE LO PAREZCA ──

   La deducción de DOS salarios mínimos de la base imponible no se configura: está cerrada por la
   declaración oficial, que rotula la columna «Dos (2) SMN Imponibles». Hubo una discusión sobre si
   eran dos o tres y quedó resuelta en dos. Tampoco se configura el saldo a favor de cada
   colaborador ni su código de dependiente: esos son datos de la persona y viven en su ficha.

   ⚠️ Estado del respaldo: el valor está comprobado en la declaración real de Pío Rico `[F15]`
   —trae la columna «13 % de Un (1) SMN»— pero el texto de la norma que lo fija no está archivado.
   En el libro figura como 🟡. */

/* `desde: null` no es un hueco por llenar: significa «es el valor con el que se abrió la empresa,
   nadie lo cambió todavía». Preferimos eso antes que inventar una fecha de vigencia que no
   tenemos respaldada. La lista va de la más reciente a la más vieja. */
export const ALICUOTA_INICIAL = [
  { valor: 13, desde: null },
]

/* La alícuota que regía en una fecha dada. El valor sin fecha es el fondo de la lista: si ninguno
   de los fechados alcanza, rige ese. */
export function alicuotaVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

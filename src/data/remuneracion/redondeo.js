/* REDONDEAR UN MONTO A DOS DECIMALES, con el medio centavo para arriba, como Excel y como se hace
   a mano.

   `Math.round(n * 100) / 100` NO ALCANZA: la computadora guarda 68,335 como 68,33499999…, así que
   13.667 × 0,5 % daba 68,33 en vez de 68,34. Lo encontró la planilla de prueba para Fabiola
   (06/10/2026): el Excel daba un centavo distinto en un componente de la Gestora. Correr la coma
   en el texto del número («68.335e2» = 6833,5) evita el error de la multiplicación.

   Los negativos se redondean igual, alejándose del cero: −0,005 da −0,01. */
export function redondear(n) {
  const x = Number(n)
  if (!Number.isFinite(x)) return 0
  const s = Math.sign(x)
  return s * Number(Math.round(Number(`${Math.abs(x)}e2`)) + 'e-2')
}

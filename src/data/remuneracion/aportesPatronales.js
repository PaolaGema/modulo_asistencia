/* APORTES PATRONALES — lo que la empresa paga por cada trabajador además de su sueldo.

   NO SON DESCUENTOS: no le tocan el líquido al colaborador, son costo de la empresa. Por eso no
   están en Descuentos, que sería hacer parecer que al trabajador le descuentan más de lo que le
   descuentan. Se declaran a la Caja de Salud y a la Gestora, y son la base del reporte de costo
   empleador que pidió Fabiola (05/10/2026), que todavía no existe.

   LA BASE ES EL TOTAL GANADO, igual que la de los aportes laborales: el 10 % de la Caja está
   comprobado contra la planilla real de junio (F10), 10,00 % exacto en las ocho filas. */

/* ── LA CAJA DE SALUD ──────────────────────────────────────────────────────────────────────
   Una tasa sola, con fecha de vigencia. «La única tasa que Fabiola dijo de forma consistente»
   (libro, RN-18). Hasta el 06/10/2026 estaba escrita en el código como 0,10. */
export const APORTE_CAJA_INICIAL = [
  { pct: 10, desde: null },
]

export function aporteCajaVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

/* ── LA GESTORA, APORTE PATRONAL ───────────────────────────────────────────────────────────
   Como el aporte laboral: SE GUARDAN LOS COMPONENTES y el total (7,21 %) es su suma. El precedente
   es justamente este aporte: cuando subió medio punto en diciembre, subió UN componente —el
   solidario patronal, de 3 % a 3,5 %— y no «el total» (infografía de la Gestora, F17).

   ⚠️ EL TOPE DE 60 MÍNIMOS: SIN DEFINIR. La Gestora confirmó a qué aportes LABORALES alcanza
   (05/10/2026), no a los patronales. Israel se lo preguntó a Fabiola el 06/10; mientras tanto,
   los tres van SIN tope. La marca se edita en Parámetros con su fecha, como en el aporte laboral,
   así que la respuesta se carga sin programar.

   El minero tiene su propio solidario (2 % → 2,30 %), que se deja para después junto con los
   tipos de asegurado; y falta aclarar si es del empleador o del trabajador. */
export const APORTE_PATRONAL_GESTORA_INICIAL = [
  {
    desde: null,
    componentes: [
      { nombre: 'Riesgo profesional', pct: 1.71, conTope: false, que: 'Seguro de accidentes de trabajo y enfermedad profesional' },
      { nombre: 'Provivienda', pct: 2, conTope: false, que: 'Aporte para vivienda' },
      { nombre: 'Aporte patronal solidario', pct: 3.5, conTope: false, que: 'Subió de 3 % a 3,5 %. No confundir con el Aporte Nacional Solidario' },
    ],
  },
]

export function aportePatronalVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

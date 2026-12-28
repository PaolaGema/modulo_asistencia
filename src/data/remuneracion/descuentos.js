import { redondear } from './redondeo'
/* DESCUENTOS DE LEY AL COLABORADOR.

   Son los dos que, junto al RC-IVA, forman la columna de descuentos de la boleta:

     líquido pagable = total ganado − aporte a la Gestora − Aporte Nacional Solidario − RC-IVA

   El RC-IVA no está acá: tiene su propia sección, porque además de la tasa necesita la UFV y el
   manejo de saldos a favor.

   ⚠️ LO QUE NO VA EN ESTA SECCIÓN: el aporte PATRONAL a la Caja de Salud (10 %) y los demás
   aportes del empleador. No son descuentos del colaborador —no le tocan el líquido— sino costo de
   la empresa. Van en su propia sección: `aportesPatronales.js` (Parámetros › Aportes patronales).

   LA BASE DE LOS DOS ES EL TOTAL GANADO, no el haber básico y no el líquido: «vos declarás total
   ganado a la gestora, no declarás líquido pagable». Y la tasa NO se prorratea: se aplica sobre el
   total ganado del período, sea completo o parcial — comprobado en una planilla real con un
   trabajador que se retiró a mitad de mes y cotizó sobre 8 días. */

/* ── APORTE LABORAL A LA GESTORA ─────────────────────────────────────────────────────────────

   LO QUE SE GUARDA SON LOS CUATRO COMPONENTES; EL 12,71 % ES SU SUMA. Guardar el total como un
   número aparte sería tenerlo en dos sitios, y tarde o temprano dejarían de coincidir.

   Y no es una precaución teórica: cuando el aporte PATRONAL subió medio punto, subió UN componente
   —el solidario, de 3 % a 3,5 %— y no «el total». Una versión anterior de la ficha del libro
   atribuyó mal ese aumento justamente por razonar sobre el total. Editando un total suelto se
   pierde QUÉ cambió.

   ⚠️ CUIDADO CON EL NOMBRE «SOLIDARIO»: uno de estos cuatro componentes se llama así y NO es el
   Aporte Nacional Solidario de más abajo. El 0,5 % lo paga todo el mundo; el escalonado, solo los
   sueldos altos. Son conceptos distintos y el modelo de datos tiene que separarlos.

   ⚠️ Y ESTO ES LA TASA DEL DEPENDIENTE, NO LA DE TODOS. El tipo de asegurado cambia la tasa:
   «según lo que yo seleccioné va a llegar a modificar la tasa de aportes… cuando es dependencia
   directa, indiferentemente del rubro, es el 12,71 %, pero en los otros tratos es distinto»
   (Fabiola, 19/09). Minero, estacional y consultor en línea tienen tratos propios y **todavía no
   tenemos sus catálogos** — ella quedó en traerlos. Por eso acá solo está el dependiente. */

export const APORTE_GESTORA_INICIAL = [
  {
    desde: null,
    componentes: [
      { nombre: 'Renta de vejez', pct: 10, conTope: true, que: 'Cuenta individual de vejez' },
      { nombre: 'Riesgo común', pct: 1.71, conTope: false, que: 'Seguro individual contra accidentes' },
      { nombre: 'Comisión de la Gestora', pct: 0.5, conTope: true, que: 'Comisión por el servicio' },
      { nombre: 'Aporte solidario del asegurado', pct: 0.5, conTope: false, que: 'No confundir con el Aporte Nacional Solidario' },
    ],
  },
]

export function aporteGestoraVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

/* La suma, redondeada a dos decimales para que 10 + 1,71 + 0,5 + 0,5 dé 12,71 y no 12,709999… */
export function totalGestora(componentes) {
  return Math.round(componentes.reduce((a, c) => a + Number(c.pct), 0) * 100) / 100
}

/* Los tipos de asegurado que la Gestora distingue. Solo sabemos la tasa del primero; los otros
   tres quedan a la vista justamente para que se note que falta el dato, en vez de dar a entender
   que a todos se les aplica el 12,71 %. */
export const TIPOS_ASEGURADO = [
  { id: 'dependiente', nombre: 'Dependiente', nota: 'El caso normal. Indiferente del rubro de la empresa' },
  { id: 'minero', nombre: 'Minero', nota: 'Tasa solidaria propia — falta el catálogo de la Gestora' },
  { id: 'estacional', nombre: 'Estacional', nota: 'Trato distinto — falta el catálogo' },
  { id: 'consultor', nombre: 'Consultor en línea', nota: 'Trato distinto — falta el catálogo' },
]

/* ── EL TOPE DE APORTES ──────────────────────────────────────────────────────────────────────

   Hay un TECHO de 60 salarios mínimos: quien gana más que eso aporta sobre el techo, no sobre lo
   que ganó. Decisión acordada el 19/09, con un caso de incumplimiento real: una empresa le
   aplicaba los porcentajes a todo el sueldo de un gerente general extranjero y eso «generó
   diferencias en la Gestora».

   ⚠️ PERO NO ALCANZA A TODO. Lo cerró la prima de Fabiola, que trabaja en la Gestora, en vivo en
   la reunión del 05/10/2026: el tope va SOLO sobre la renta de vejez (10 %) y la comisión de la
   Gestora (0,5 %). El riesgo común (1,71 %) y el aporte solidario del asegurado (0,5 %) se
   calculan sobre TODO el total ganado, y el Aporte Nacional Solidario también: «en el solidario
   toma todo… no tiene tope». Corrige lo que se había programado antes, un tope sobre el 12,71 %
   completo y sobre el Solidario.

   POR ESO EL TOPE ES UNA MARCA DE CADA COMPONENTE (`conTope`) y no una regla escrita en el
   cálculo: según la prima «hubo una modificación», y si la norma vuelve a cambiar se corrige en
   Parámetros, con su fecha, como los porcentajes. */
export const TOPE_INICIAL = [
  { salariosMinimos: 60, desde: null },
]

export function topeVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

/* La base topada: el total ganado, hasta el techo. */
export function baseAportable(totalGanado, salarioMinimo, salariosMinimosTope) {
  return Math.min(totalGanado, salarioMinimo * salariosMinimosTope)
}

/* Lo que se guardó en el navegador antes del 06/10/2026 no tiene la marca: se la pone el nombre,
   con lo que dijo la Gestora. Un componente nuevo sin marca va sin tope. Sirve igual para los
   componentes del aporte patronal (`aportesPatronales.js`), que la traen siempre. */
const CON_TOPE_POR_NOMBRE = ['Renta de vejez', 'Comisión de la Gestora']
export function llevaTope(c) {
  return typeof c.conTope === 'boolean' ? c.conTope : CON_TOPE_POR_NOMBRE.includes(c.nombre)
}

/* EL APORTE A LA GESTORA, COMPONENTE POR COMPONENTE (el laboral y, con sus componentes, el
   patronal): cada uno sobre su base (la topada o el total ganado entero).

   EL REDONDEO (16/12/2026, decisión de Israel con TI): CADA COMPONENTE SE REDONDEA AL CENTAVO POR
   SEPARADO Y EL TOTAL ES SU SUMA. Antes el total se redondeaba una sola vez y el último componente
   absorbía la diferencia: con Bs 16.495, la comisión y el aporte solidario (0,5 % cada uno, 82,475)
   quedaban en 82,48 y 82,47. Ahora quedan los dos en 82,48 y el total da 2.096,52, no 2.096,51.
   Por qué: es lo que construyó TI, es como ya calculaba el retroactivo (D6, la planilla de 2025 de
   Fabiola) y cada línea de la boleta se comprueba con una calculadora. Puede dar 1 o 2 centavos
   distintos del total × 12,71 %.

   ⚠️ PENDIENTE: confirmarlo con Fabiola (cómo redondea la Gestora). Y si una empresa pide otro
   método, A FUTURO puede ser una opción en Parámetros › Descuentos de ley («Redondeo del aporte a
   la Gestora»): por eso el redondeo está solo acá. Hoy no existe la opción. */
export function aporteGestora(totalGanado, techo, componentes) {
  const topada = Math.min(totalGanado, techo)
  const partes = componentes.map(c => {
    const base = llevaTope(c) ? topada : totalGanado
    return { nombre: c.nombre, pct: Number(c.pct), conTope: llevaTope(c), base, exacto: base * Number(c.pct) / 100 }
  })
  const montos = partes.map(x => redondear(x.exacto))
  const total = redondear(montos.reduce((a, b) => a + b, 0))
  return { total, partes: partes.map((x, i) => ({ ...x, monto: montos[i] })) }
}

/* ── APORTE NACIONAL SOLIDARIO ───────────────────────────────────────────────────────────────

   ES ACUMULATIVO, NO MARGINAL POR TRAMO ÚNICO: quien gana mucho paga los tres a la vez. Cada tramo
   se calcula sobre lo que excede SU propio piso, y los resultados se suman.

     solidario = max(0, TG − 13.000) × 1,15 %
               + max(0, TG − 25.000) × 5,74 %
               + max(0, TG − 35.000) × 11,48 %

   Lo cerró la especialista en vivo, mirando un caso: «a este señor le aplicó los tres aportes…
   las tres etapas».

   SE CALCULA SOBRE TODO EL TOTAL GANADO, SIN TOPE (reunión del 05/10/2026): quien gana 250.000
   aporta sobre 250.000, no sobre el techo de 60 mínimos.

   LAS TASAS VIGENTES SON LAS INCREMENTADAS, y Fabiola lo comprobó en la misma reunión con un caso
   real suyo: 16.874 → 44,55, que solo sale con el 1,15 %. Las notas automáticas de esa reunión
   dicen «1 / 5 / 10 %»: se equivocan, esas son las anteriores.

   ⚠️ LAS TASAS CAMBIARON HACE POCO, y es la mejor prueba de por qué esto necesita fecha de
   vigencia: las anteriores eran 1 / 5 / 10 % y las vigentes son las incrementadas. El Excel de la
   especialista tenía los dos juegos conviviendo en hojas distintas, y eso parecía un error de
   fórmula hasta que se entendió que eran la vieja y la nueva. */
export const TRAMOS_SOLIDARIO_INICIAL = [
  {
    desde: null,
    tramos: [
      { piso: 13000, pct: 1.15 },
      { piso: 25000, pct: 5.74 },
      { piso: 35000, pct: 11.48 },
    ],
  },
]

export function tramosSolidarioVigentesEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

/* LA TASA QUE DE VERDAD SE PAGA sobre el siguiente boliviano una vez superado este piso: la suma
   de este tramo y de todos los anteriores, porque se acumulan.

   Es el número que la tabla escondía. Ver «11,48 %» en la última fila y creer que esa es la tasa
   de los sueldos altos es la lectura natural — y es falsa: son 18,37 %. Las dos lecturas dan
   idéntico, está comprobado: por franjas, 12.000 × 1,15 % + 10.000 × 6,89 % + 2.000 × 18,37 % da
   los mismos Bs 1.194,40 que la fórmula acumulativa sobre un total ganado de 37.000. */
export function tasaAcumuladaHasta(tramos, i) {
  return Math.round(tramos.slice(0, i + 1).reduce((a, t) => a + Number(t.pct), 0) * 100) / 100
}

export function aporteSolidario(totalGanado, tramos) {
  return tramos.reduce((acc, t) => acc + (totalGanado > t.piso ? (totalGanado - t.piso) * t.pct / 100 : 0), 0)
}

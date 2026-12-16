/* LA UFV — UNIDAD DE FOMENTO A LA VIVIENDA.

   El índice que publica el Banco Central de Bolivia y que CAMBIA TODOS LOS DÍAS. En el módulo
   entra en un solo lugar —la actualización del saldo a favor del RC-IVA— pero su efecto llega a
   toda la planilla: ese saldo cambia el crédito fiscal, el crédito fiscal cambia el descuento de
   RC-IVA, y el descuento cambia el líquido pagable de la persona.

   Es la corrección C2 de Fabiola al Flujo 1 (21/08/2026), que conviene tener presente porque
   contradice lo que se había asumido antes: «impacta a la planilla mensual y a la tributaria; no
   es solo del RC-IVA».

   Y la C1 de la misma revisión dice DÓNDE va: «no es un paso del cálculo, es una parametrización
   previa… si no está cargada antes de correr la planilla, todo el cálculo sale mal y hay que
   reprocesar». Por eso esta pantalla existe aparte, y por eso además la corrida —cuando se
   construya— tiene que pedirla al abrir la planilla, junto con la fecha de corte.

   ── EN QUÉ SE DIFERENCIA DEL SALARIO MÍNIMO, que es el otro valor que se carga con fecha ──

   El mínimo nacional rige HASTA QUE SALGA EL SIGUIENTE: vale para todos los meses que vengan
   después. La UFV no: es el valor de UN DÍA. No se hereda hacia adelante. Si falta la del día de
   corte, el sistema la pide; no usa la de ayer en silencio, porque usar la de ayer da un número
   distinto y nadie se enteraría.

   Esa es la razón de que acá se pueda cargar una fecha anterior a la última —caso normal cuando
   hay que reprocesar un mes viejo— mientras que en el mínimo nacional eso está prohibido. */

/* Los dos valores de la declaración tributaria real de julio 2026 `[F15]`, que es de donde
   salieron: la cabecera trae «UFV anterior» (cierre de junio) y «UFV actual» (cierre de julio).

   El de junio va marcado como ya usado por una corrida para que se vea en pantalla la regla de
   que un valor usado no se edita. Ordenada de la fecha más reciente a la más vieja: las búsquedas
   de acá abajo dan por supuesto ese orden. */
export const UFV_INICIAL = [
  { fecha: '2026-07-31', valor: 3.32078, usadaEn: null },
  { fecha: '2026-06-30', valor: 3.29380, usadaEn: 'Planilla de junio 2026' },
]

/* Cinco decimales, como los declara la planilla tributaria: 3,29380 · 3,32078. */
export const DECIMALES = 5

/* COINCIDENCIA EXACTA DE FECHA, a propósito — no «la más cercana» ni «la anterior». Es la regla
   de arriba escrita en código: si no está la del día, no hay valor, y quien llame a esto tiene
   que pedirlo en vez de arreglárselas con otro. */
export function ufvDe(lista, fechaISO) {
  return lista.find(v => v.fecha === fechaISO) || null
}

/* La «UFV anterior» de la declaración: el último valor cargado antes de esa fecha. Es el otro
   extremo de la actualización del saldo. */
export function ufvAnteriorA(lista, fechaISO) {
  return lista.find(v => v.fecha < fechaISO) || null
}

/* MANTENIMIENTO DE VALOR. Lo único que la UFV hace en el módulo: el saldo a favor del RC-IVA que
   viene del mes pasado no se arrastra nominal, se actualiza por la variación del índice `[F15]`.
   Sin esto, el saldo se va quedando corto todos los meses y la declaración descuadra por
   centavos. */
export function actualizarSaldo(saldo, ufvAnterior, ufvActual) {
  if (!ufvAnterior || !ufvActual) return saldo
  return saldo * (ufvActual / ufvAnterior)
}

/* La fecha de corte de una planilla «debe ser un día hábil» (Fabiola, C1). Acá solo se avisa: el
   Banco Central publica la UFV todos los días, así que cargar la de un sábado no está mal —lo que
   estaría mal es cerrar una planilla con corte en sábado—. La validación dura va en la corrida.

   ⚠️ Sin feriados: el calendario oficial todavía no existe en el sistema (está marcado como
   faltante en los parámetros del libro), así que esto solo distingue fin de semana. */
export function esFinDeSemana(fechaISO) {
  const [a, m, d] = fechaISO.split('-').map(Number)
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay()
  return dia === 0 || dia === 6
}

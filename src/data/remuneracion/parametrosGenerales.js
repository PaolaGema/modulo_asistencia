/* PARÁMETROS GENERALES DEL MÓDULO DE REMUNERACIÓN.

   Los dos números que se cargan una vez y de los que cuelga después todo lo demás: con cuántos
   días cuenta el año, y cuánto vale el salario mínimo nacional. Son de naturaleza distinta y la
   pantalla los trata distinto:

     · La BASE DEL AÑO se ELIGE. La ley no la fija —«las comerciales se basan en las 360 y las
       industriales en los 365… dejen campo abierto en esa parte» `[S05 T2 02:17:17]`— así que hay
       dos opciones válidas y la empresa toma partido.

     · El SALARIO MÍNIMO se CARGA. No hay nada que elegir: lo fija un decreto y es el mismo para
       todo el país. Lo que la empresa hace es tener el valor vigente al día, y sobre todo
       conservar los anteriores con su fecha, porque la planilla de un mes se calcula con el
       mínimo que regía ese mes, no con el de hoy `[F16]`.

   El alcance de cada uno —a qué afecta y a qué no— está en la documentación del módulo:
   `Modulo de Planillas y Salarios/Parametros-de-Empresa-Remuneracion.md`. */

/* ── LA BASE DEL AÑO ────────────────────────────────────────────────────────────────────────
   OJO CON EL ALCANCE, QUE ES MÁS CHICO DE LO QUE PARECE: no decide la base del mes (30 días, de
   donde salen el sueldo del día, la falta y la hora extra) ni la del finiquito (360 siempre, lo
   fija el formato oficial del Ministerio `[F16 hoja Datos]`). Solo el conteo de años para la
   antigüedad. */

export const BASES = [
  {
    id: 360,
    titulo: 'Año comercial',
    dias: '360 días',
    resumen: 'Doce meses de treinta días. Los años salen de dividir los días corridos entre 360.',
    quien: 'Es lo que usan casi todas las comerciales.',
    /* El default, y no por creerlo «el correcto» —eso es justo lo que no está resuelto— sino
       porque es lo que calcula hoy el Excel que arma la planilla a mano, y porque coincide con la
       base del finiquito: elegirlo deja a la persona con UNA sola antigüedad en todo el sistema. */
    porDefecto: true,
  },
  {
    id: 365,
    titulo: 'Año calendario',
    dias: '365 días',
    resumen: 'Aniversarios cumplidos. Se cumple un año el día que se cumple.',
    quien: 'Es lo que suelen usar las industriales.',
    porDefecto: false,
  },
]

function aDia(iso) {
  const [a, m, d] = iso.split('-').map(Number)
  return Date.UTC(a, m - 1, d)
}

/* Años, meses y días de calendario, como los cuenta cualquiera y como los cuenta la columna
   informativa del Excel de Fabiola: `DATEDIF(ingreso, corte, "y")`. */
export function desglose(desde, hasta) {
  const [a1, m1, d1] = desde.split('-').map(Number)
  const [a2, m2, d2] = hasta.split('-').map(Number)
  let anios = a2 - a1, meses = m2 - m1, dias = d2 - d1
  if (dias < 0) {
    meses -= 1
    dias += new Date(Date.UTC(a2, m2 - 1, 0)).getUTCDate() // días del mes anterior al corte
  }
  if (meses < 0) { anios -= 1; meses += 12 }
  return { anios, meses, dias }
}

/* AÑOS CUMPLIDOS SEGÚN LA BASE ELEGIDA.

   360 divide los días corridos entre 360 y trunca, que es lo que hace la columna que alimenta el
   cálculo en el Excel real: `INT((corte − ingreso) / 360)`.

   365 NO es dividir entre 365 —eso sería una tercera forma de contar, desviada del calendario un
   día cada cuatro años por los bisiestos—. «Año calendario» quiere decir aniversarios cumplidos. */
export function aniosPorBase(ingreso, corte, base) {
  if (base === 360) return Math.floor(Math.round((aDia(corte) - aDia(ingreso)) / 86400000) / 360)
  return desglose(ingreso, corte).anios
}

/* ── LA BASE DEL MES ────────────────────────────────────────────────────────────────────────

   EN CUÁNTOS DÍAS SE DIVIDE EL SUELDO PARA SACAR EL VALOR DE UN DÍA. Es un parámetro distinto al
   de arriba y conviene no confundirlos: aquel cuenta AÑOS para la antigüedad, este parte un SUELDO
   mensual. Nunca se divide el sueldo entre 360 ni entre 365.

   SON SOLO DOS OPCIONES, y el principio que las deja en dos es que el numerador y el denominador
   usen la misma regla. El sistema del competidor ofrece nueve porque las mezcla —cuenta los días
   trabajados con una regla y divide con otra—; exigiendo coherencia quedan estas.

   LO QUE NO CAMBIA, ELIJA LO QUE ELIJA LA EMPRESA: el finiquito va a 30 y a 360 siempre, por el
   formato oficial del Ministerio; las provisiones son porcentajes fijos; y el aguinaldo y la prima
   se calculan sobre meses trabajados, no sobre días.

   ⚠️ OJO CON LO QUE NO ES ESTE PARÁMETRO: dividir entre días hábiles NO es una tercera opción de
   acá. Un jornalero no cobra «sueldo ÷ días hábiles», cobra jornal × días trabajados — es otro
   tipo de remuneración, no otro divisor. Y aplicárselo a un asalariado le cobra de más cada falta,
   porque el domingo ya va pagado dentro del sueldo mensual. */

export const BASES_MES = [
  {
    id: 30,
    titulo: 'Mes comercial',
    dias: '30 días',
    resumen: 'Todos los meses valen 30. El día vale lo mismo en febrero que en enero.',
    quien: 'Es el estándar, y lo que usa hoy la planilla que se arma a mano.',
    porDefecto: true,
  },
  {
    id: 'calendario',
    titulo: 'Días calendario',
    dias: 'Días reales',
    resumen: 'Cada mes vale sus días reales: febrero 28, enero 31.',
    quien: 'El día vale distinto cada mes, así que una falta en febrero cuesta más que en enero.',
    porDefecto: false,
  },
]

/* Los días por los que se divide el sueldo en un mes dado. `mes` va de 1 a 12.
   El día 0 del mes siguiente es el último del mes pedido, así que los bisiestos salen solos. */
export function diasDelMes(base, anio, mes) {
  if (base === 30) return 30
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate()
}

/* ── EL SALARIO MÍNIMO NACIONAL ─────────────────────────────────────────────────────────────

   UNA LISTA DE VALORES CON FECHA, NO UN NÚMERO. Es la diferencia que hace que esto sirva: un
   número suelto obliga a pisarlo cada enero y deja sin forma de recalcular diciembre. La planilla
   de diciembre de 2025 se calcula con Bs 2.750 y la de enero de 2026 con Bs 3.300 — el mismo
   trabajador, con el mismo tramo del 18 %, cobra Bs 1.485 y Bs 1.782 de bono `[F16]`.

   Arranca con los dos valores que ya están documentados en el libro. Ordenada de la más reciente
   a la más vieja; `smnVigenteEn` da por supuesto ese orden. */
export const SMN_INICIAL = [
  { valor: 3300, desde: '2026-01-01' },
  { valor: 2750, desde: '2025-01-01' },
]

export function smnVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde <= fechaISO) || lista[lista.length - 1]
}

/* ── LA CLASIFICACIÓN LABORAL DE LA EMPRESA ──────────────────────────────────────────────

   Una columna de la planilla del Ministerio, con un catálogo oficial de diez códigos (libro,
   D-01b). ES DE LA EMPRESA, NO DE CADA PERSONA: *«es de la empresa, del rubro»* (Fabiola, julio)
   y todos los colaboradores comparten la misma (Fabiola, 12/09/2026). El Salar la pide en cada
   alta; acá se configura una vez (regla RV-06 del libro). Por eso la ficha no tiene ese campo.

   ES OPCIONAL PARA EL MINISTERIO: el instructivo la pone entre los campos opcionales. Sin
   configurar, la columna queda vacía; no es un error.

   Va con fecha de vigencia como los demás parámetros: si la empresa cambia de rubro, los meses
   anteriores se siguen declarando con la que tenían.

   ⚠️ Queda abierto si una empresa puede tener MÁS DE UNA —Fabiola dio el ejemplo de Hansa:
   vendedores, farmacéutico, automovilístico—; si es así, se resolvería por unidad de negocio. */
export const CLASIFICACIONES_LABORALES = [
  { codigo: '1', nombre: 'Ocupaciones de dirección en la administración pública y empresas' },
  { codigo: '2', nombre: 'Ocupaciones de profesionales científicos e intelectuales' },
  { codigo: '3', nombre: 'Ocupaciones de técnicos y profesionales de apoyo' },
  { codigo: '4', nombre: 'Empleados de oficina' },
  { codigo: '5', nombre: 'Trabajadores de los servicios y vendedores del comercio' },
  { codigo: '6', nombre: 'Productores y trabajadores en la agricultura, pecuaria, agropecuaria y pesca' },
  { codigo: '7', nombre: 'Trabajadores de la industria extractiva, construcción, industria manufacturera y otros oficios' },
  { codigo: '8', nombre: 'Operadores de instalaciones y maquinarias' },
  { codigo: '9', nombre: 'Trabajadores no calificados' },
  { codigo: '10', nombre: 'Fuerzas armadas' },
]

// La empresa arranca sin clasificación: la elige ella.
export const CLASIFICACION_INICIAL = []

/* La que regía en una fecha, o null si todavía no había ninguna. La lista va de la más reciente
   a la más vieja. */
export function clasificacionVigenteEn(lista, fechaISO) {
  const v = (lista || []).find(c => c.desde <= fechaISO)
  return v ? { ...v, nombre: CLASIFICACIONES_LABORALES.find(c => c.codigo === v.codigo)?.nombre || '' } : null
}

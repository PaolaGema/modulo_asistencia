/* BONOS DE LEY — por ahora uno solo: el bono de antigüedad.

   La fórmula completa, del libro:

     bono = salario_mínimo × multiplicador × %escala(años)

   Tres piezas, y cada una vive en otro lado: el mínimo es parámetro general, los años los cuenta
   la base del año, y acá quedan las dos propias — la escala y el multiplicador.

   ⚠️ OJO CON EL PRORRATEO, QUE ESTUVO MAL ESCRITO HASTA EL 02/10. El bono NO se divide por días
   trabajados en un mes normal: quien faltó cobra el bono entero. Fabiola fue explícita el 12/09:
   «solo el bono de antigüedad lo podés disminuir siempre y cuando sean retiros… en tema de una
   persona que haya trabajado menos días por tema de asistencia, NO podés tocarla».

   O sea que el `× (días_trabajados / 30)` que trae la ficha del libro solo aplica en el MES DE
   RETIRO. Y ni siquiera siempre: «hay otras compañías que hacen la práctica de directamente no
   tocar el bono de antigüedad», así que el prorrateo en el retiro es política de empresa y
   probablemente termine siendo un parámetro. El sistema del competidor, de hecho, lo tiene como
   interruptor propio.

   ── LAS DOS SE EDITAN, PERO POR RAZONES DISTINTAS ──

   La escala la fija un decreto, con todas las letras: «En sustitución de toda otra forma de
   cálculo del Bono de Antigüedad, se establece la siguiente ESCALA ÚNICA APLICABLE A TODOS LOS
   SECTORES LABORALES» `[DS 21060 Art. 60]`. La empresa no decide nada — pero un decreto nuevo
   puede cambiarla, y entonces tiene que poder actualizarse sin tocar código. De ahí que se edite
   con un aviso legal encima y versionando.

   El multiplicador es otra historia: hoy está en 3 mínimos y eso está comprobado contra una
   planilla real, pero el decreto original aplicaba el porcentaje sobre UN mínimo y la base de tres
   viene de modificaciones posteriores que, según la fuente, rigen para «empresas del sector
   privado y productivo». No tenemos el texto de esos decretos. Si la base depende del rubro, esto
   tiene que poder cambiarse — por eso se deja abierto, con su advertencia. Es la verificación V32
   del libro. */

/* ── LA ESCALA ───────────────────────────────────────────────────────────────────────────────

   CADA TRAMO GUARDA SOLO DESDE QUÉ AÑO EMPIEZA Y SU PORCENTAJE. El «hasta» no se guarda porque no
   es información propia: es el «desde» del tramo siguiente. Guardarlo sería escribir dos veces el
   mismo número y abrir la puerta a que los dos dejen de coincidir.

   EL CORTE ES POR ABAJO, NUNCA POR ARRIBA: quien lleva 1 año, 11 meses y 29 días sigue en el
   primer tramo, y al cumplir los 2 años exactos pasa al siguiente. Los 2 años ya son del tramo de
   arriba, no del de abajo.

   ⚠️ OJO CON QUÉ SIGNIFICA «2 AÑOS»: eso lo decide el parámetro de base del año, no esta tabla.
   Contando por aniversarios, los cumple el día de su aniversario; contando con años comerciales de
   360 días, los cumple a los 720 días corridos, que caen unos 10 días antes. La diferencia se
   acumula: al tramo de 25 años se llega unos cuatro meses antes.

   OJO TAMBIÉN CON EL PRIMER TRAMO: el 0 % NO está en el decreto. La escala simplemente empieza en
   2 años y por debajo no hay bono porque no hay tramo. Está escrito porque el motor necesita un
   valor para todos los casos, pero es inferencia nuestra, no texto de la norma.

   SE VERSIONA, COMO TODO LO QUE MUEVE DINERO. Si un decreto cambia la escala, la nueva entra con
   su fecha y la vieja queda: una planilla cerrada tiene que poder recalcularse con la que regía. */

export const ESCALA_INICIAL = [
  {
    desde: null,
    tramos: [
      { desde: 0, pct: 0 },
      { desde: 2, pct: 5 },
      { desde: 5, pct: 11 },
      { desde: 8, pct: 18 },
      { desde: 11, pct: 26 },
      { desde: 15, pct: 34 },
      { desde: 20, pct: 42 },
      { desde: 25, pct: 50 },
    ],
  },
]

export function escalaVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

/* El tramo que corresponde a una antigüedad: el último cuyo «desde» ya se alcanzó. Al no haber
   «hasta», el corte por abajo sale solo y no hay forma de que dos tramos se pisen. */
export function tramoDe(tramos, anios) {
  let encontrado = null
  for (const t of tramos) if (anios >= t.desde) encontrado = t
  return encontrado
}

/* Hasta dónde llega un tramo, para mostrarlo. El último no termina: sigue «en adelante». */
export function hastaDe(tramos, i) {
  return i + 1 < tramos.length ? tramos[i + 1].desde : null
}

/* El multiplicador del salario mínimo. Lista con fecha de vigencia, igual que el mínimo mismo:
   si alguna vez cambia, las planillas viejas tienen que poder recalcularse con el que regía. */
export const MULTIPLICADOR_INICIAL = [
  { valor: 3, desde: null },
]

export function multiplicadorVigenteEn(lista, fechaISO) {
  return lista.find(v => v.desde && v.desde <= fechaISO) || lista[lista.length - 1]
}

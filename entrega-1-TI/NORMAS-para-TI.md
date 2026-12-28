# Planillas · Las normas que aplica Souly

> Al 01/12/2026 · aviso 21. Esta es la lista de **qué ley o decreto respalda cada regla del cálculo**,
> **qué tan firme es ese respaldo** y **dónde está la regla en el código**. Los textos oficiales que
> tenemos están en la carpeta [`normativa/`](normativa/).
>
> Sirve para dos cosas: saber qué valores **no se pueden cambiar sin una norma nueva**, y saber cuáles
> **todavía no tienen el texto legal archivado** (están comprobados en planillas reales o los confirmó
> la especialista, Fabiola, pero falta la norma).

## Cómo leer el respaldo

| Marca | Qué quiere decir |
|---|---|
| 🟢 **Norma** | Tenemos el texto de la norma en [`normativa/`](normativa/) y la regla sale de ahí. |
| 🟠 **Norma citada** | Sabemos qué norma es, pero **no tenemos su texto**: viene de una fuente que la cita (abogados, la Gestora, el Ministerio). |
| 🟡 **Práctica comprobada** | No hay norma a mano. La regla está comprobada al centavo en planillas o declaraciones reales, o la validó la especialista. |
| 🔵 **Decide la empresa** | La ley no lo fija. Souly no trae un valor de ley, solo uno de fábrica que la empresa cambia. |
| 🔴 **Choque o pendiente** | La práctica choca con la ley, o falta confirmarlo. Souly **avisa, no bloquea**. |

**Dos reglas de construcción que salen de esto:**

1. **Todo valor que fija una norma es un parámetro con vigencia (fecha desde) e historial, nunca una
   constante en el código.** Las normas cambian por decreto: el salario mínimo cada año, la Gestora
   subió medio punto un componente. Un mes cerrado se recalcula con el valor que regía ese mes.
2. **Si una tasa tiene partes, se guardan las partes, no el total.** El 12,71 % y el 7,21 % de la
   Gestora son sumas: cuando subió el aporte patronal, subió **un** componente, no el total.

---

## 1 · Parámetros base

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Salario mínimo nacional (SMN) | Lista de valores con fecha desde; cada mes usa el que regía. Bs 3.300 en 2026 | Decreto anual del Gobierno | 🟡 el valor está comprobado en planillas reales; **el texto del decreto no está archivado** | `parametrosGenerales.js` |
| Base del año: 360 o 365 días | La elige la empresa; 360 de fábrica | La ley no la fija | 🔵 | `parametrosGenerales.js` |
| Valor del día y de la hora | Día = haber ÷ 30 · hora = haber ÷ 240 (editables) | Sin norma que fije el divisor | 🟡 planilla real; 🔵 editable | `novedades.js` |

## 2 · Lo que se gana

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Bono de antigüedad: la escala | 0 / 5 / 11 / 18 / 26 / 34 / 42 / 50 % según años | **DS 21060, art. 60** (1985): «escala única aplicable a todos los sectores laborales» | 🟢 [transcripción](normativa/) | `bonos.js` |
| Bono de antigüedad: la base | 3 × SMN × % de la escala | **DS 21137** y **DS 23113** (cambian la base de 1 a 3 SMN para el sector privado y productivo) | 🟠 sin texto; 🟡 comprobado al centavo en planillas reales | `bonos.js` |
| Bono de antigüedad: el prorrateo | Por días **pagados**, no por asistencia: quien faltó cobra el bono entero | No está en el decreto | 🟡 | `bonos.js`, `planilla.js` |
| Qué es «total ganado» (base de los aportes) | Todo bono suma al total ganado, cotiza y entra al RC-IVA | **Ley 065 de Pensiones**, glosario: «bonos de cualquier clase o denominación, comisiones, compensaciones en dinero» | 🟢 | `planilla.js`, `bonosEmpresa.js` |
| Refrigerios y viáticos | Hoy suman como cualquier bono | El DS 2029 habla de consultores, no de dependientes | 🔴 pendiente con la especialista | `bonosEmpresa.js` |

## 3 · Horas, faltas y atrasos (Novedades)

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Hora extra | Valor hora × 2 | **LGT art. 55** (Ley General del Trabajo): «con el 100 % de recargo» | 🟢 | `novedades.js` |
| Feriado y descanso entre semana | Se cargan como hora extra (× 2) | **LGT art. 55** («los días feriados… 100 % de recargo») · **art. 41** (qué es feriado: los domingos, los civiles y los que se declaren) | 🟢 | `novedades.js` |
| Domingo | Valor hora × 3 | **LGT art. 55**: «se paga triple» (art. 23 del DS 3691 de 1954, elevado a ley en 1959) | 🟢 | `novedades.js` |
| Tope de horas extra | Aviso pasadas las 16 horas en el mes; se pagan todas | **LGT art. 50**: hasta 2 horas extra por día, con permiso de la Inspección del Trabajo | 🟢 la ley; 🔵 el 16 mensual es de la empresa | `novedades.js` |
| Horario nocturno | De 20:00 a 06:00; jornada nocturna de hasta 7 horas | **LGT art. 46** | 🟢 | `novedades.js` |
| Recargo nocturno | 25 % comercio · 30 % industria · 50 % minería (por rubro, editable) | **LGT art. 55**: «del 25 al 50 %, según los casos». El reparto por rubro sale de un decreto reglamentario | 🟢 el rango; 🟡 el reparto por rubro | `novedades.js` |
| Hora extra nocturna | El doble más el recargo del rubro (2,25 con 25 %) | Sin norma que lo combine | 🟡 planilla real (13,75 × 2,25) | `novedades.js` |
| Recargo nocturno del 40 % para mujeres | Está en la tabla de la empresa, **encendido de fábrica** | **DS de 24/06/1944** (40 %) contra **LGT art. 52** («no pudiendo hacerse diferencias por sexo») y **art. 60** (las mujeres solo trabajan de día) | 🔴 normas de los años 40 que se contradicen; la pantalla lo advierte. **No derivarlo solo del sexo de la ficha** | `novedades.js`, `ParametrosNovedades.jsx` |
| Faltas y licencia sin goce | **No bajan los días pagados**: van a descuentos por el valor del día | Bajar los días pagados de quien trabajó es ilegal (validado con la especialista) | 🟡 | `novedades.js` |
| Atrasos y tolerancia | Llegan en minutos ya decididos; Souly solo los valora | Es política interna, no ley | 🔵 | `novedades.js` |

## 4 · Descuentos de ley y aportes

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Aporte laboral a la Gestora (dependiente) | 12,71 % del total ganado = vejez 10 + riesgo común 1,71 + comisión 0,5 + solidario del asegurado 0,5 | Ley 065 y normativa de la Gestora | 🟡 comprobado al centavo contra la declaración real; **falta la norma de las tasas** | `descuentos.js` |
| Tope de 60 SMN | Solo sobre vejez (10 %) y comisión (0,5 %) | Lo confirmó la Gestora por escrito y en reunión (05/10) | 🟡 sin norma | `descuentos.js` |
| Redondeo del aporte a la Gestora (laboral y patronal) | Cada componente se redondea al centavo por separado y el aporte es su suma (desde el 16/12/2026, aviso 29). Puede dar 1 o 2 centavos distintos del total × 12,71 % | — | 🔴 pendiente: confirmar con Fabiola cómo redondea la Gestora. A futuro, si una empresa pide otro método, puede ser una opción en Parámetros › Descuentos de ley (hoy no existe) | `descuentos.js` |
| Aporte Nacional Solidario | Acumulativo por tramos: 1,15 % sobre lo que pasa de Bs 13.000 · 5,74 % sobre Bs 25.000 · 11,48 % sobre Bs 35.000 | **Ley 035** (incremento de las tasas 1 / 5 / 10 %) | 🟠 [infografía oficial de la Gestora](normativa/) que cita la Ley 035, sin artículo; 🟡 caso real | `descuentos.js` |
| Aporte patronal a la Caja de Salud | 10 % del total ganado | Código de Seguridad Social | 🟠 sin texto; 🟡 10,00 % exacto en planilla real | `aportesPatronales.js` |
| Aporte patronal a la Gestora | 7,21 % = riesgo profesional 1,71 + provivienda 2 + solidario patronal 3,5 | **Ley 035** (el solidario patronal sube de 3 % a 3,5 %) | 🟠 infografía de la Gestora; 🟡 planilla real. Tope de 60 SMN en patronales: sin definir (van sin tope) | `aportesPatronales.js` |
| Mayores de 65 y jubilados que trabajan | Desde los 65 no se cobran los dos riesgos (riesgo común y profesional); el jubilado elige si aporta a vejez | **Ley 065, art. 83**; folletos de la Gestora | 🟢 la ley y los [folletos](normativa/); 🔴 el caso de cada tipo de asegurado sigue pendiente de confirmar | `aportesEspeciales.js` |
| Otros tipos de asegurado (minero, estacional, consultor) | Solo está el dependiente | Folletos de la Gestora (F27 a F29) | 🔴 faltan los catálogos; el solidario minero 2,30 % no se sabe si es laboral o patronal | — |

## 5 · RC-IVA

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Alícuota | 13 %, con vigencia | Régimen Complementario al IVA (ley tributaria) | 🟡 comprobado contra la declaración real; **el texto de la norma no está archivado** | `rcIva.js` |
| La cadena del cálculo | Neto = total ganado − Gestora − Solidario · base = neto − 2 SMN · impuesto = base × 13 % − 13 % de 1 SMN − crédito fiscal del Formulario 110 | La columna oficial «Dos (2) SMN Imponibles» del formato de Impuestos | 🟡 comprobado contra la declaración real | `planilla.js`, `formulario110.js` |
| Saldo a favor actualizado por UFV | El saldo del mes anterior se actualiza con la UFV (Unidad de Fomento a la Vivienda) | Normativa tributaria | 🟡 | `ufv.js`, `formulario110.js` |
| Redondeo | Ver la prueba con planillas reales de Ransa: el RC-IVA se declara entero | — | 🔴 propuesta sin respuesta | `redondeo.js` |

## 6 · Pagos anuales

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Aguinaldo: quién cobra | Fecha tope de ingreso por tipo de trabajador: administrativos hasta el 01/10, obreros hasta el 30/11 (editable) | **Instructivo del Ministerio 0119/2025**: mínimo 3 meses ininterrumpidos (obreros, 1 mes). El instructivo cita la **Ley de 18/12/1944** y el **DS 229 de 21/12/1944** | 🟢 [instructivo](normativa/); las leyes que cita, sin texto | `aguinaldo.js` |
| Aguinaldo: el monto | Promedio de sep., oct. y nov. ÷ 12 × meses trabajados | Instructivos del Ministerio (cuenta lo «permanente, regular y continuo») | 🟡 la ventana de 3 meses, comprobada en planilla real | `aguinaldo.js` |
| Aguinaldo: sin descuentos | El líquido es el aguinaldo: ni Gestora, ni Caja, ni RC-IVA | Lo dice un abogado que cita la norma; validado con la especialista | 🟠 / 🟡 | `aguinaldo.js` |
| Segundo aguinaldo «Esfuerzo por Bolivia» | No está; se agrega cuando se decrete | **DS 1802/2013** | 🟠 | — |
| Prima: obligación y monto | Un porcentaje del monto a repartir que entrega contabilidad (Souly no calcula la utilidad) | **CPE art. 49** (Constitución) · **LGT art. 57** (prima de un mes de sueldo si hubo utilidades) · **DS 224, arts. 48 a 51** · **Ley de 31/05/1947** (prima y aguinaldo se pagan aparte) | 🟢 LGT; 🟠 el resto, citado por abogados | `prima.js` |
| Prima: lo que sobra de la bolsa | Se paga como segunda prima | **Choca con el tope de un sueldo del LGT art. 57** | 🔴 a validar | `prima.js` |
| Prima: cierre de la gestión | Cualquier mes; los cuatro por rubro quedan sugeridos | **DS 24051, art. 39** | 🟠 | `prima.js` |
| Prima: impuestos | Sin Gestora ni Caja; sí paga el 13 % de RC-IVA | Fuente secundaria (abogado) | 🟠 | `prima.js` |
| Prima: retirados por los motivos 4 a 9 | Entran como todos y Souly avisa; la empresa decide con su asesor legal | Lo que se citaba del DS 224 no es claro | 🔵 | `prima.js` |
| Retroactivo | Se cargan del decreto el SMN nuevo, el % de incremento y las fechas; dos mecánicas: el mínimo y el % al haber | Decreto anual del Gobierno | 🟡 comprobado en un retroactivo real; los decretos no están archivados | `retroactivo.js` |

## 7 · Retiros, finiquito, quinquenio y vacaciones

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Indemnización | Desde 90 días: promedio × años + promedio ÷ 12 × meses + promedio ÷ 360 × días | **LGT art. 13** | 🟢 la ley; 🟡 los 90 días y la fórmula, comprobados al centavo en finiquitos reales | `retiros.js` |
| Promedio | Total ganado de los 3 meses completos antes del retiro | Formato del Ministerio | 🟡 | `retiros.js` |
| Desahucio | 3 promedios, solo en el retiro forzoso | LGT | 🟡 validado con la especialista | `retiros.js` |
| Motivos que quitan la indemnización | Los motivos 4 a 9 del catálogo del Ministerio apagan indemnización y desahucio (p. ej. más de 6 días seguidos de ausencia) | **LGT art. 16** y el catálogo de la OVT | 🟢 | `retiros.js`, `prima.js` (`MOTIVOS_RETIRO`) |
| Aguinaldo y vacación en el finiquito | Aguinaldo proporcional del año; días de vacación × promedio ÷ 30 | LGT art. 44 (vacaciones) | 🟢 / 🟡 | `retiros.js` |
| Quinquenio | Siempre 5 años: promedio × 5. Lo demás es adelanto de indemnización | Visado según **RM 840/21** y **RM 1104/22** (requisitos de refrendo) | 🟡 caso real; las RM, sin texto | `quinquenios.js` |
| Método del finiquito | Hay más de un método; Souly guarda cuál se usó | No hay norma que fije uno («depende del que atienda en el Ministerio») | 🔴 por diseño, se elige y se registra | `retiros.js` |
| Escala de vacaciones | 15 días hábiles · 20 · 30 según antigüedad | **LGT art. 44**, texto del **DS 3150 de 1952** | 🟢 la escala | `vacaciones.js` |
| Desde cuándo rige el tramo de 20 días | Desde la 5.ª gestión; el de 30, desde la 10.ª | La ley dice «de 5 a 10 años» | 🟡 como lo hace el sistema de la competencia; el de 30, por analogía | `vacaciones.js` |
| Vacación antes del año | No, de fábrica (la empresa puede permitirla) | Ley: se gana al año | 🟢 / 🔵 | `vacaciones.js` |

## 8 · Subsidios y bajas médicas

| Regla | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Baja médica | La empresa paga el sueldo completo; la Caja devuelve 75 % (enfermedad) o 90 % (maternidad) desde el 4.º día | Código de Seguridad Social | 🟠 sin texto; 🟡 dicho por la especialista | `subsidios.js` |
| Subsidios de maternidad (prenatal, natalidad, lactancia, sepelio) | Bs 2.000 cada uno, editable | Normativa de seguridad social | 🔴 **todo el bloque se revisa caso por caso** (ver la sección 8 de la guía) | `subsidios.js` |
| Inamovilidad por embarazo | Alerta hasta el año del bebé; no bloquea | Normativa laboral de protección a la maternidad | 🟠 sin texto | `subsidios.js` |

## 9 · Declaraciones (formatos oficiales)

| Declaración | Lo que hace Souly | Norma | Respaldo | Código |
|---|---|---|---|---|
| Planilla mensual del Ministerio (OVT) | 46 columnas en el orden oficial, CSV en UTF-8 | **Instructivo de llenado del Ministerio** (puede estar desactualizado en algún campo). Plazo: hasta el día 15 del mes siguiente (**DS 3433/2017**, **RM 212/2018**) | 🟢 [instructivo](normativa/); 🟢 aceptada por la OVT en una planilla real | `ovt.js` |
| Aguinaldo y prima (OVT) | 34 columnas | Formato del Ministerio; la prima se declara hasta 30 días después de pagarla (**RM 855/2014, art. 4**) | 🟡 planillas reales | `aguinaldo.js`, `prima.js` |
| Retroactivo (OVT) | 38 columnas | Formato del Ministerio | 🟡 | `retroactivo.js` |
| Gestora: SIP y Solidario | 16 y 11 columnas | Formato de la Gestora | 🟡 declaraciones reales | `declaraciones.js` |
| Impuestos: planilla del RC-IVA | 18 columnas | Formato de Impuestos Nacionales | 🟡 declaración real | `declaraciones.js` |

Todo el código del cálculo está en `src/data/remuneracion/`.

---

## Lo que está en la carpeta `normativa/`

| Archivo | Qué es |
|---|---|
| 01 · Ley General del Trabajo (1942) | La ley entera. Artículos que usa Souly: 13, 16, 41, 44, 46, 50, 52, 55, 57, 60 |
| 02 · DS 21060, artículo 60 | Transcripción de la escala del bono de antigüedad, con lo que el texto no dice |
| 03 · Ley 065 de Pensiones (2010) | Texto original, copia pública del Banco Central. Glosario (total ganado), art. 83 (mayores de 65) |
| 04 · Gestora · Aportes al fondo solidario | Infografía oficial: tasas vigentes del Solidario y del aporte patronal solidario (cita la Ley 035) |
| 05 a 07 · Gestora · Folletos 2023 | Sector minero, cooperativas mineras y consultores: tasas por tipo de asegurado |
| 08 · Instructivo 0119/2025 del Ministerio | Aguinaldo de Navidad 2025: quién cobra, plazos, normas que lo rigen |
| 09 · Instructivo de llenado de la OVT | Los 46 campos de la planilla mensual y sus catálogos (PDF escaneado + el texto para buscar) |

No se suben las notas internas, las fuentes secundarias (artículos de abogados y blogs) ni los
documentos con datos de personas o empresas reales.

## Lo que falta conseguir (normas sin texto archivado)

Ninguna frena la construcción: los valores ya están comprobados en planillas reales. Pero si alguna
cambia, hay que saberlo por la norma.

1. **La Ley 035 y la resolución del incremento de la Gestora**: respaldan el Aporte Nacional
   Solidario y el aporte patronal (el pedido que más reglas sube a 🟢).
2. **DS 21137 y DS 23113**: la base de tres salarios mínimos del bono de antigüedad.
3. **El decreto del salario mínimo y del incremento de cada año.**
4. **La norma del RC-IVA**: alícuota, los dos SMN no imponibles y la actualización por UFV.
5. **DS 224 (reglamento de la LGT)** y **DS 24051**: prima.
6. **Código de Seguridad Social**: Caja de salud, bajas médicas y subsidios.
7. **La Gaceta del DS 21060** (hoy tenemos una transcripción).

Cuando llegue alguna, se suma a `normativa/` con un aviso nuevo en `CAMBIOS-para-TI.md`.

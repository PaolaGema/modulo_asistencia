# Planillas · Entrega 1 a TI · Guía de lectura

**Versión 1 · 17/11/2026.** Para José, Cristhian, Alejandro y Benjamin.

## En un minuto

- Este repositorio es el **prototipo navegable** del módulo de Remuneración (Planillas y Salarios). Es React y **todo vive en el navegador**: no hay servidor ni base de datos, ni usuarios o permisos reales. Es **referencia, no código para copiar**.
- **Construyan solo la entrega 1**: la base que calcula, aprueba y declara la planilla mensual de sueldos (sección 1).
- **Al 25/11/2026:** si ya construyeron todo lo que había en el repositorio al 17/11, empiecen por el resumen de los avisos 03 a 16 en [`CAMBIOS-para-TI.md`](CAMBIOS-para-TI.md): qué cambia en lo que ya hicieron y qué es nuevo.
- **Al 26/11/2026:** dos avisos más. El **17** (la boleta puede mostrar el saldo a favor del RC-IVA en el encabezado) y el **18** (la app del celular: Zona HR › Mis remuneraciones, con Mis boletas, Mi RC-IVA, Mis vacaciones y Mis préstamos y anticipos). Qué lee y escribe la app: PRD «App celular - Mis remuneraciones», sección «Cómo se conecta con Remuneración».
- **Al 01/12/2026:** las normas. [`NORMAS-para-TI.md`](NORMAS-para-TI.md) dice qué ley o decreto respalda cada regla del cálculo, qué tan firme es ese respaldo y en qué archivo está; los textos oficiales que tenemos van en [`normativa/`](normativa/) (aviso 21).
- El resto del prototipo (bonos, descuentos, boletas, RC-IVA, aguinaldo, prima, retroactivo) **se lee pero no se construye todavía**. Sirve para que la base no se tenga que abrir de nuevo cuando lleguen esas partes (sección 2).
- **El cálculo se da por bueno cuando el motor de ustedes dé, al centavo, lo mismo que los 12 casos de prueba** (sección 7).
- **Repositorio de solo lectura:** bajen, no suban cambios. Lo que cambie en el prototipo después de la marca `entrega-1` (reglas, pantallas, diseño) les llega como **aviso numerado en [`CAMBIOS-para-TI.md`](CAMBIOS-para-TI.md)**, con su marca en git para ver qué archivos cambiaron. Revísenlo cada vez que bajen.
- **El producto no sale a la venta hasta que estén todas las entregas.** Las entregas son el orden de construcción, no de venta.

---

## 1 · Qué construyen en la entrega 1

Son cinco partes. Cada una tiene sus casos de QA (en `documentacion-remuneracion/Casos-de-usuario-QA.md`), sus secciones de PRD (en `documentacion-remuneracion/PRD Etapa 1/`) y su pantalla en el prototipo.

| Parte | Qué hace | Casos de QA | PRD Etapa 1 | En el prototipo |
|---|---|---|---|---|
| **1 · Parámetros y entidades** (FL-REM-1) | Salario mínimo, base del año y del mes, bono de antigüedad, descuentos de ley (Gestora, Aporte Nacional Solidario, tope de 60 mínimos), aportes patronales, alícuota del RC-IVA y UFV, clasificación laboral. Las entidades: sucursales del Ministerio, cajas de salud, sucursales de la Gestora. La cadena de aprobación. **Cada parámetro tiene vigencia e historial.** | CU-REM-01 a 05, 28, 31, 58 a 62 | Estructura del módulo · Parámetros Generales (los dos) · Base de cálculo del mes · Clasificación laboral · Bono de antigüedad · Descuentos de ley · Aportes patronales · RC-IVA y UFV · Entidades · La cadena de aprobación | `/remuneracion/parametros` y sus pestañas |
| **2 · Lo que se lee de la ficha** (FL-REM-2) | Los datos de cada persona salen de la ficha del colaborador, que ya está en producción. | CU-REM-06, 07 (y 08: datos de prueba) | — (es el contrato de la sección 5) | `/personas/colaboradores` |
| **3 · La planilla del mes y su aprobación** (FL-REM-3) | Generar el mes, quién entra, filtrar, corregir los días pagados, enviar, devolver y aprobar paso a paso. Al aprobar, la planilla se **congela**. Recalcular, anular (no eliminar) y el historial de eventos. | CU-REM-09 a 13, 29, 32 a 36, 78, 79, 109, 110 | Planillas por mes · Planilla desglosada · La cadena de aprobación | `/remuneracion/planilla` |
| **4 · El cálculo** (FL-REM-4) | Días del primer mes, bono de antigüedad, Gestora y Solidario, RC-IVA sin facturas, líquido pagable. Lo que la ficha no tiene se **marca**, no se inventa. | CU-REM-14 a 19 | Planilla de sueldos - El cálculo | La hoja de la planilla |
| **5 · Las salidas** (FL-REM-5) | Planilla desglosada, filtros por Organización, la planilla del Ministerio (OVT), la declaración de la Gestora (SIP y Aporte Nacional Solidario), la planilla tributaria del RC-IVA y la planilla de sueldos en formato estándar. En Excel, PDF y CSV. | CU-REM-20 a 22, 30, 37 a 40, 111, 114 | Salida Planilla del Ministerio · Salidas Gestora e Impuestos · Salida formato estándar | Paso «Salidas» de cada mes |

Del PRD Etapa 2 hay **dos secciones que también son de la base**:

- *Ajustes de la prueba del 28-10*: aprobar con confirmación, el área que lleva las planillas y el trato de usted.
- *Anticipos - Líquido pagable, a pagar y la quincena pagada*: los dos totales.

**El porqué de cada decisión** está en `documentacion-remuneracion/Etapa-1-PRD-de-Trabajo.md` (la bitácora). **Qué norma respalda cada regla**, qué tan firme es y dónde está en el código: [`NORMAS-para-TI.md`](NORMAS-para-TI.md), con los textos oficiales en [`normativa/`](normativa/). El detalle de los dos primeros parámetros (base del año y salario mínimo) sigue en `documentacion-remuneracion/Parametros-de-Empresa-Remuneracion.md`.

---

## 2 · Lo que la base tiene que dejar previsto

Casi todo lo que viene después lee o escribe sobre la base. Construir de más no hace falta; diseñar de menos sale caro.

| Lo que construyen ahora | Lo que después se apoya ahí | Qué dejar previsto |
|---|---|---|
| La planilla aprobada se congela | La boleta, el saldo a favor del RC-IVA, lo ya descontado de un préstamo, reabrir, el aguinaldo, la prima y el retroactivo (leen los meses aprobados) | La fila congelada **es** el historial. Lo que se puede calcular desde ahí no se guarda aparte. |
| Las columnas de la fila | «Otros bonos», «Otros descuentos» del Ministerio, una columna por categoría de descuento, el anticipo | Que la fila acepte conceptos que se suman después, no solo las 46 columnas del Ministerio. |
| Líquido pagable | El anticipo de quincena separa «Líquido pagable» de «A pagar» (lo que va al banco) | **Dos totales desde el principio**, aunque en la entrega 1 den lo mismo. |
| La cadena de aprobación | Préstamos, anticipos puntuales, reabrir y los pagos anuales usan la misma pieza | Una pieza común, no algo propio de la planilla de sueldos. |
| Los filtros de Organización | Las salidas («sucursal 1 y 2 de Ventas») y «a quién le toca» de bonos, descuentos y quincena | Los niveles salen de Organización y aceptan **varios valores**. |
| Parámetros con vigencia | La UFV de cada planilla, los meses pasados que leen el aguinaldo y el retroactivo | Cada parámetro con fecha desde la que rige; la planilla usa el que regía **en su mes**. |
| Las novedades del mes | Faltas, atrasos, horas extra, recargos y licencias, a mano o por Excel (entrega 2); después, desde Asistencia PRO | **Un lugar para las novedades de cada persona en cada mes.** En la entrega 1 solo se corrigen los días pagados; lo demás llega a ese mismo lugar. |
| La fila de la persona | Las bajas (retiro a mitad de mes), en su propia entrega | Que la fila pueda llevar **fecha y motivo de retiro**, aunque hoy no haya pantalla para cargarlos. La OVT tiene esas columnas. |

---

## 3 · Cómo levantar el prototipo

```bash
npm install
npm run dev
```

Abre en `http://localhost:5173`. Es React 19, Vite y Tailwind 4.

1. En el menú lateral, **Datos de la demo › Colaboradores para Remuneración**. Carga los siete casos de prueba y una estructura de Organización con organigrama (CU-REM-08). Sin esto, la planilla sale vacía.
2. Ir a **`/remuneracion/planilla`**, abrir un mes y recorrer los cuatro pasos: Personas · Novedades · Revisar y aprobar · Salidas.
3. Para ver la escala: **Datos de la demo › Empresa grande de ejemplo** (100 personas).

**Toda la documentación en un solo lugar:** `documentacion-remuneracion/Documentacion-Remuneracion.html`. Tiene índice, buscador (tecla `/`), los PRD, los casos de QA con filtros, la bitácora, el glosario y capturas animadas. Ábranlo en el navegador.

---

## 4 · El orden de lectura

Cada paso dice qué abrir y qué devuelven. **Israel revisa lo que devuelvan antes de que empiecen a construir.**

| # | Qué abrir | Qué devuelven |
|---|---|---|
| 1 | **El recorrido.** El prototipo andando (sección 3) y la documentación unificada. | Sus dudas generales, antes de leer código. |
| 2 | **De dónde salen los datos de cada persona.** `datosDeFicha` en `src/data/remuneracion/planilla.js` y la tabla de la sección 5. | **El contrato con la ficha**: campo por campo, contra lo que hay en producción. Qué existe, con qué sentido y qué falta. |
| 3 | **Qué se guarda.** La sección 6 y los archivos de `src/data/remuneracion/` de la entrega 1. | **El modelo de datos**: qué cosas existen, cuáles tienen vigencia y qué no se guarda porque se calcula. |
| 4 | **El cálculo.** PRD «Planilla de sueldos - El cálculo», `calcularFila` en `planilla.js` y los 12 casos (sección 7). | Que su motor da lo mismo, al centavo. |
| 5 | **Lo que se apoya encima.** La sección 2 y una pasada por los menús Bonos, Descuentos, Boletas, RC-IVA y Pagos anuales del prototipo. | Qué dejan previsto en la base para las entregas siguientes. |

### Dónde está cada cosa en el código

| Archivo | Qué tiene |
|---|---|
| `src/data/remuneracion/planilla.js` | **El motor**: `datosDeFicha`, `parametrosDelPeriodo`, `diasPorIngreso`, `rcIvaSinFacturas`, `calcularFila`, `totales` |
| `src/data/remuneracion/mes.js` | Armar el mes: quién entra, la foto de las entradas, recalcular, congelar |
| `src/data/remuneracion/periodos.js` | Los estados de la planilla (borrador → en aprobación → aprobada; anulada) |
| `src/data/remuneracion/aprobacion.js` | La cadena de aprobación |
| `src/data/remuneracion/parametrosGenerales.js`, `bonos.js`, `descuentos.js`, `aportesPatronales.js`, `rcIva.js`, `ufv.js` | Los parámetros y cómo se busca el que rige en una fecha (`...VigenteEn`) |
| `src/data/remuneracion/entidades.js` | Ministerio, cajas y Gestora |
| `src/data/remuneracion/ovt.js`, `declaraciones.js`, `planillaEstandar.js`, `descargas.js` | Las salidas y sus validaciones |
| `src/data/remuneracion/columnasPlanilla.js`, `hoja.js`, `ubicacion.js` | Las columnas de la hoja y los filtros de Organización |
| `src/data/remuneracion/redondeo.js` | **El redondeo**: cada monto se redondea a 2 decimales en cada paso. Usen la misma regla o no van a cuadrar al centavo. |
| `src/pages/remuneracion/Planillas.jsx`, `PlanillaMes.jsx`, `HojaPlanilla.jsx` | Las pantallas de la planilla |

---

## 5 · El contrato con la ficha (punto de partida)

Son los **50 campos que el código de Remuneración lee de la ficha hoy** (se sacaron del código el 17/11/2026). Los nombres son los del formulario de alta v1.2. La ficha está en producción: confirmen que cada uno exista con ese sentido.

| Grupo | Campos | Para qué | Entrega |
|---|---|---|---|
| Identidad | Primer, segundo y tercer nombre (1.1 a 1.3) · Apellido paterno, materno y de casada (1.4 a 1.6) · Tipo de documento, número, extensión y complemento SEGIP (1.10 a 1.13) · Fecha de nacimiento (1.21) · ¿Es de nacionalidad boliviana? y Nacionalidad (1.24, 1.25) · Sexo (1.27) · ¿Tiene discapacidad? (1.60) · ¿Es tutor de persona con discapacidad? (1.62) | Planilla del Ministerio y declaraciones de la Gestora | 1 |
| Organización | Código de colaborador (3.1) · Unidad de negocio (3.3) · Unidad organizacional (3.5) · Región (3.7) · Sucursal (3.8) · Centro de trabajo (3.10) · Cargo (3.11) · Tipo de trabajador (3.12) | Filtros, salidas por sucursal, el cargo en la planilla | 1 |
| Contrato | Fecha de ingreso legal (3.25) · Modalidad de contrato (3.32) · Tipo de contrato (3.33) | Días del primer mes, antigüedad, planilla del Ministerio | 1 |
| Sueldo | Haber básico (3.65) · ¿Sujeto a bono de antigüedad? (3.73) · Horas de trabajo por día (3.99) | El cálculo y la OVT | 1 |
| Gestora | ¿Aporta a la Gestora? (3.43) · Administradora (3.44) · NUA / CUA (3.45) · Sucursal Gestora (3.46) · Tipo de asegurado (3.47) · ¿Está jubilado? (3.48) | Descuentos de ley, declaración SIP y Solidario | 1 |
| Caja de salud | ¿Aplica caja de salud? (3.49) · Caja de salud (3.50) | Aporte patronal y la OVT | 1 |
| Ministerio y RC-IVA | Sucursal OVT (3.55) · Código dependiente RC-IVA (3.57) | Salidas al Ministerio y tributaria | 1 |
| Contacto | Correo personal (1.39) · Correo corporativo (3.22) | El aviso de la boleta | 2 |
| Pago | Forma / método de pago (3.88) · Banco (3.89) · Tipo de cuenta (3.90) · Número de cuenta (3.91) | Lista de la quincena, archivo del banco, boleta | 2 |
| Quincena | ¿Recibe anticipo de quincena? (3.69a) · Tipo de anticipo (3.69b) · Valor (3.69c) | El anticipo de quincena. **Remuneración también lo escribe**: un dato en la ficha, dos puertas (decidido el 05/11). | 2 |
| Aguinaldo | ¿Aplica aguinaldo de Navidad? (3.74) | Quién entra al aguinaldo | 3 |

**Tres reglas del contrato:**

1. **Sucursal OVT, Caja de salud y Sucursal Gestora salen de Entidades** (catálogos propios de Remuneración, CU-REM-07). La sucursal OVT **no** se deduce de la sucursal de Organización.
2. **El haber básico de un mes pasado se lee de la planilla aprobada, no de la ficha.** La ficha guarda solo el valor de hoy.
3. **Campos que piden aviso a los devs de la ficha** (no existen o cambian, y vienen en entregas siguientes): «¿Se declara al Ministerio?», «¿Controla asistencia?», «Horas de trabajo por mes» (3.101, en la propuesta de la ficha pero no en producción), el motivo de retiro y «¿Recibe el incremento del decreto?». Israel avisa cuando toque cada uno.

---

## 6 · Qué se guarda (punto de partida para el modelo de datos)

El prototipo guarda todo en `localStorage`, con llaves `remuneracion_*`. No es la base de datos que van a hacer, pero dice qué cosas existen. Son de la entrega 1:

| Grupo | Llaves del prototipo |
|---|---|
| Parámetros con vigencia | `smn`, `base_calculo`, `base_mes`, `escala_antiguedad`, `multiplicador_antiguedad`, `aporte_gestora`, `tope_aportes`, `tramos_solidario`, `aporte_caja`, `aporte_patronal_gestora`, `alicuota_rciva`, `ufv`, `clasificacion_laboral` |
| Entidades | `sucursales_ministerio`, `cajas_salud`, `sucursales_gestora` |
| La planilla del mes | `periodos` (estado, la foto de las entradas, las filas congeladas al aprobar), `planillas` (los días corregidos de cada persona), `planillas_anuladas` (con motivo) |
| Aprobación | `cadena_aprobacion`, `cadena_historial`, `area_planillas` |
| Solo preferencias de pantalla | `hoja_columnas`, `hoja_comprimir`, `hoja_vista` |

### La regla que más errores les va a ahorrar: lo que se calcula no se guarda

- El pasado del haber básico se lee de las planillas aprobadas, no de la ficha.
- El saldo a favor del RC-IVA sale de la planilla aprobada del mes anterior.
- Lo ya descontado de un préstamo sale de las planillas aprobadas.
- El promedio del aguinaldo sale de las planillas de septiembre a noviembre.

**Una planilla en borrador no cambia sola.** Guarda una foto de lo que usó (fichas, parámetros, entidades). Si algo cambia después, avisa y ofrece «Recalcular» (CU-REM-32). Una vez aprobada, se lee solo de sus filas congeladas.

**Abierto:** el aumento de sueldo cargado por adelantado (un sueldo nuevo que rige desde el mes que viene) no tiene dónde vivir, porque la ficha guarda solo el valor de hoy. Va con Movimientos de personal, más adelante (CU-REM-26).

---

## 7 · Cómo saber si el cálculo está bien

En `entrega-1-TI/casos-de-prueba/`:

| Archivo | Qué es |
|---|---|
| `12-casos-octubre-2026.json` | **Los 12 casos de octubre de 2026**: lo que trae la ficha (entrada) y lo que debe dar la planilla, al centavo (esperado). Úsenlo como prueba automática de su motor. |
| `Calculo manual por persona.html` | Los mismos 12 casos, explicados **paso a paso** con cada operación. Ábranlo en el navegador. |
| `Planilla de prueba (escenarios).xlsx` | El Excel de prueba, con la hoja de escenarios. |

Los 12 casos cubren: ingreso a mitad de mes, obrero cerca del mínimo, jubilado que no aporta, los tres tramos del Aporte Nacional Solidario, sueldo por encima del tope de 60 mínimos, RC-IVA sin facturas y anticipo de quincena.

**Comprobado el 17/11/2026: el motor del prototipo da lo mismo en los 12** (204 valores, ninguna diferencia):

```bash
node herramientas/probar-12-casos.mjs
```

> Ojo: los 12 casos coinciden con nuestro motor, pero **Fabiola** (la especialista en planillas que valida las reglas) todavía no los validó todos. Si corrige algo, les llega como aviso.

---

## 8 · Supuestos y lo que falta decidir (al día al 30/11/2026)

Ninguno frena el trabajo: son reglas en los bordes, que se ajustan con un parámetro o una condición sin cambiar la base. **La regla para todos: el sistema calcula con el supuesto y lo avisa, para que quien lleva las planillas lo revise.**

### Resueltos desde la entrega 1

| Caso | Cómo quedó | Aviso |
|---|---|---|
| **Jubilado y mayor de 65 años** | Una lista aparte, **Aportes especiales**, con una casilla por cada parte de la Gestora y por persona. Souly marca solo lo que no se cobra según la situación y la edad. Quien tiene 65 o más y no está jubilado sigue con el 12,71 % hasta que RRHH lo registre: a los 65, Souly solo avisa. **Diseñen el aporte a la Gestora por componentes y por persona.** | 03 |
| **Licencia sin goce** (CU-REM-219) | Va en su propia columna de Novedades y se descuenta por el valor del día, igual que las faltas. **No baja los días pagados ni el total ganado.** Si con los descuentos de la empresa pasa el 20 %, solo se avisa. | 04 |
| **Retiro a mitad de mes** (CU-REM-23) | Se registra en **Retiros**: la planilla de ese mes paga hasta el día del retiro y la persona sale de las siguientes. El bono de antigüedad se prorratea solo si la empresa lo elige. | 06 y 16 |

### Pendientes de confirmar con Fabiola

El prototipo los calcula así y lo marca «pendiente de confirmar».

| Caso | Qué hace hoy el prototipo | Aviso |
|---|---|---|
| Aportes especiales: lo que paga la empresa | El patronal solidario y la provivienda vienen marcados. Al jubilado no se le cobra el riesgo profesional. | 03 |
| Subsidios de maternidad | La Caja no cubre los 3 primeros días de la baja, también en maternidad y en accidente. La lactancia empieza el mes del nacimiento, y ese mes no lleva prenatal. Después del retiro hay hasta 2 entregas, mes a mes. | 08 |
| Vacaciones desde la 10.ª gestión | 30 días, por analogía con la escala. | 05 |
| RC-IVA de la vacación en el finiquito | De fábrica, como en la planilla tributaria del mes, y se descuenta del finiquito. La empresa puede elegir otra de las 4 opciones. | 06 |
| «Meses trabajados» en la OVT del aguinaldo | Con decimales (3 meses y 1 día = 3,03). | — |

### Preguntas abiertas

| Caso | Qué hace hoy el prototipo |
|---|---|
| **Tipo de asegurado** (minero, consultor de línea, estacional) | Usa la tasa del dependiente y lo avisa en la fila. Faltan las tasas de cada tipo. |
| **Quitar de la planilla a una persona activa** | En sueldos se puede. En los pagos anuales se frena, porque según Fabiola no puede faltar nadie activo en una planilla aprobada. En sueldos falta decidir. |
| Empresa con más de un rubro | Una sola clasificación laboral para toda la empresa. |
| Aporte Nacional Solidario en la OVT | No lo pone en «otros descuentos». |
| Tope de 60 mínimos en lo que aporta la empresa | No lo aplica: lo calcula sobre todo lo ganado. |

---

## 9 · Lo que es solo del prototipo

Para que nadie lo construya pensando que es parte del producto:

- Los atajos violetas **«Demo · …»**: ver como otra persona, enviar y aprobar en un clic, llenar meses.
- **«Datos de la demo»** y la empresa grande de 100 personas.
- El aviso de **falta de espacio del navegador** (CU-REM-141) y la limpieza de meses viejos: en el producto hay base de datos.
- Que todo viva en el navegador: no hay usuarios reales, ni permisos, ni correo de verdad.

---

## 10 · Lo que viene después (leer, no construir)

| Entrega | Qué trae | Casos de QA |
|---|---|---|
| 2 | Bonos de la empresa · Descuentos, préstamos, anticipos y quincena · **Novedades del mes** (faltas, atrasos, horas extra y licencias, también por Excel: la asistencia se importa, la empresa no deja su sistema) · Boleta de pago · RC-IVA con el Formulario 110 · Reabrir y presentaciones | CU-REM-41 a 156, salvo los de la sección 1 |
| 3 | Aguinaldo | CU-REM-157 a 168 |
| Siguientes | Prima, retroactivo, bajas y finiquito, subsidios, movimientos de personal | CU-REM-169 en adelante |

Esto **puede cambiar**: Fabiola revisó partes y quedan preguntas abiertas. No lo construyan, pero no lo bloqueen.

---

## Siglas

| Sigla | Qué es |
|---|---|
| **OVT** | La planilla que se presenta al Ministerio de Trabajo (Oficina Virtual de Trámites). |
| **Gestora** | La Gestora Pública, que cobra los aportes de pensiones (antes, las AFP). |
| **SIP** | El archivo de la declaración mensual a la Gestora. |
| **Aporte Nacional Solidario** | Lo que pagan solo los sueldos de más de Bs 13.000, por tramos. |
| **RC-IVA** | El impuesto a los sueldos (13 %). El **Formulario 110** es donde la persona presenta sus facturas para compensarlo. |
| **UFV** | Unidad de Fomento a la Vivienda: actualiza el saldo a favor del RC-IVA de un mes a otro. |
| **Mínimo / SMN** | El salario mínimo nacional del año. |
| **CU-REM / FL-REM** | Los casos de usuario para QA y los flujos que los agrupan. |
| **PRD** | El documento de requisitos de cada parte. |
| **Riesgo común y profesional** | Dos seguros dentro del aporte a la Gestora: el común lo paga la persona (1,71 %) y el profesional la empresa (1,71 %). |

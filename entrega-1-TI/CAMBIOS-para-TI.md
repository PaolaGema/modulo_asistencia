# Planillas · Cambios para TI

Lo que cambia en el prototipo **después de la marca `entrega-1`** llega acá, como un **aviso numerado**. Puede ser una regla de cálculo, una pantalla, el diseño o un dato de la ficha.

## Cómo leer un aviso

- **Cada aviso tiene su marca en git** (`aviso-01`, `aviso-02`…). Para ver exactamente qué archivos cambiaron:

  ```bash
  git fetch --tags
  git diff --stat entrega-1 aviso-01      # desde la entrega hasta el aviso 1
  git diff --stat aviso-01 aviso-02       # solo lo del aviso 2
  ```

- **La marca `entrega-1` no se mueve nunca.** Es la base que recibieron.
- **«¿Toca lo ya construido?»** es lo primero que hay que mirar: dice si hay que corregir algo que ya desarrollaron o si es solo para lo que viene.

## Plantilla de cada aviso

> **Aviso NN · DD/MM/AAAA · título corto**
> - **Qué cambió:** en una o dos frases.
> - **Por qué:** quién lo decidió o lo pidió y cuándo.
> - **¿Toca lo ya construido?** Sí / No. Si sí: qué hay que corregir.
> - **Entrega:** 1, 2, 3…
> - **Dónde:** pantallas (rutas) y archivos del prototipo.
> - **Documentación:** casos de QA (CU-REM) y secciones del PRD nuevas o cambiadas.
> - **Marca en git:** `aviso-NN`.

---

## Avisos

### Aviso 01 · 17/11/2026 · Documentación al día con los arreglos del 13/11

- **Qué cambió:** solo documentación, no el código. Los arreglos de la prueba del 13/11 ya estaban en el prototipo de `entrega-1`, pero faltaban en los casos de QA y en el PRD. Son estos:
  1. **Entidades:** cambiar el código, el nombre o el estado de una sucursal o caja que ya usan personas pide confirmar y se puede deshacer. Las planillas aprobadas no cambian.
  2. **Quien gana menos que el salario mínimo** se avisa **antes de aprobar** (en la celda del haber y en las observaciones), sin bloquear. Antes solo se avisaba al bajar la planilla del Ministerio.
  3. **Días pagados:** van enteros, de 0 a los del mes. Un número imposible se acomoda y se dice por qué.
  4. **Parámetros:** un salario mínimo programado se ve en la base del bono y en el tope de aportes; una tasa negativa tiene su propio aviso; los componentes sin tope dicen «Sin tope».
  5. El `LEEME.md` viejo de `documentacion-remuneracion/` (del 02/10) ahora solo apunta a la guía.
- **Por qué:** revisión de la documentación antes de que TI empiece.
- **¿Toca lo ya construido?** No: TI recién empieza. Tomen estos comportamientos como parte de la entrega 1.
- **Entrega:** 1.
- **Dónde:** pantallas `/remuneracion/parametros/entidades`, `/remuneracion/parametros/bonos`, `/remuneracion/parametros/descuentos`, `/remuneracion/parametros/aportes-patronales` y el paso «Novedades» y «Revisar y aprobar» de `/remuneracion/planilla/:periodo`. Código (sin cambios en este aviso): `Entidades.jsx`, `PlanillaMes.jsx`, `observaciones.js`, `columnasPlanilla.js`, `Bonos.jsx`, `Descuentos.jsx`, `AportesPatronales.jsx`.
- **Documentación:** casos de QA CU-REM-03 (escenario 7), CU-REM-11 (escenario 3), CU-REM-30, CU-REM-78 (escenario 4), CU-REM-59 (escenario 7) y CU-REM-60 (escenarios 8 y 9). PRD Etapa 1: Entidades, Planilla desglosada, Planilla del Ministerio y Cómo se cambia un parámetro. `Documentacion-Remuneracion.html` regenerado.
- **Marca en git:** `aviso-01`.
- **Ojo:** las capturas animadas de la documentación todavía son del 19/10/2026. Se rehacen en un próximo aviso; mientras, lo que vale es el prototipo y el texto.

### Aviso 02 · 17/11/2026 · Capturas animadas al día

- **Qué cambió:** las 52 capturas animadas de `Documentacion-Remuneracion.html` se rehicieron con las pantallas de hoy. Eran del 19/10/2026. Ahora muestran:
  - la cabecera nueva de la planilla (estado y acciones arriba; Historial y «Anular» en el menú «⋯»);
  - los menús «Filtros» (varios valores por nivel) y «Vista»;
  - la cadena de aprobación de fábrica, de un paso, y su pantalla con «Editar»;
  - la ventana que confirma antes de aprobar;
  - las salidas como lista, con «Ver cómo sale» en una ventana y la sucursal del Ministerio elegida desde «Filtros»;
  - los días pagados imposibles que se acomodan (aviso 01).
- **Por qué:** la documentación de la entrega 1 tenía que mostrar las pantallas tal como están.
- **¿Toca lo ya construido?** No. Las pantallas no cambiaron en este aviso: solo sus imágenes en la documentación.
- **Entrega:** 1.
- **Dónde:** `documentacion-remuneracion/capturas/` y `Documentacion-Remuneracion.html`. El recorrido que las toma es `herramientas/capturar-prototipo.mjs`; se adaptó a las pantallas nuevas.
- **Documentación:** sin cambios de texto en casos de QA ni PRD.
- **Marca en git:** `aviso-02`.


## Avisos 03 a 16 · resumen para quien ya construyó lo que había al 17/11

**Subidos juntos el 25/11/2026**, cada uno con su marca (`aviso-03` a `aviso-16`).

Si ya construyeron **todo lo que había en el repositorio al 17/11** (marca `aviso-02`), esto es lo que trae este paquete, separado en dos: **lo que cambia en lo que ya hicieron** y **lo nuevo**. El detalle de cada punto está en su aviso, más abajo.

**Para ver qué archivos cambiaron:** `git diff --stat aviso-02 aviso-16 -- src/` (36 archivos; 14 son nuevos).

**El cálculo de antes no se rompe:** sin datos nuevos (sin aportes especiales, novedades, retiros ni bajas con fecha), la planilla da lo mismo que antes. Los 12 casos de prueba siguen dando 204 valores bien, 0 mal, y las pruebas de aguinaldo, prima, retroactivo y subsidios también pasan (`node herramientas/probar-*.mjs`).

### 1 · Cambia lo que ya construyeron

| Parte | Qué cambia | ¿Cambia el cálculo? | Avisos |
|---|---|---|---|
| **Planilla mensual · el cálculo** | Tres datos nuevos entran al motor: **(a)** quién paga solo algunas partes de la Gestora (jubilados y mayores de 65); **(b)** las novedades: horas extra, recargo nocturno y domingo suman al total ganado; faltas, licencia sin goce y atrasos van a los descuentos, sin bajar los días pagados; **(c)** quien se retira cobra hasta su último día y desde el mes siguiente no entra, sea por un retiro registrado o por la baja con fecha de la ficha. Antes, quien la ficha daba de baja quedaba fuera también de los meses que trabajó. | **Sí**, solo para quien tiene esos datos | 03, 04, 06, 16 |
| **Planilla mensual · pantallas** | Paso 2 «Novedades» con tres vistas (Horas · Faltas y atrasos · Bonos y descuentos) y el botón «Subir Excel». Aviso al generar o aprobar la planilla de un mes que todavía no llegó (no bloquea). La alerta del salario mínimo nombra el mes y el monto. | No | 04, 09, 13, 14 |
| **Salidas** | Planilla del Ministerio (OVT): las columnas de horas ya no van en 0; «Otros bonos y pagos» suma el recargo de la jornada; «Otros descuentos» suma faltas, licencia y atrasos. Planilla desglosada: columnas nuevas de horas y de faltas. Boleta: cada hora y cada descuento de novedades con su nombre. | Sí, cuando hay novedades | 04 |
| **Parámetros** | Dos pestañas nuevas: «Horas y faltas» (cómo se valoran) y «Archivo de novedades» (cómo viene el Excel del reloj). | Sí: de ahí salen los valores de las horas | 04, 09 |
| **Subsidios** | **Rehecho: reemplaza lo que construyeron.** Queda solo Maternidad: un caso por embarazo, montos fijos en Bs (2.000, ya no en salarios mínimos), control prenatal obligatorio (el mes sin control se pierde), como mucho 2 entregas tras el retiro, inamovilidad solo como aviso, pérdida con sepelio. El desglose de cada caso pasa a cuatro montos y una línea de tiempo por mes; marcar o quitar una entrega pide confirmar. Las bajas médicas salen de Subsidios y pasan a Planilla de sueldos como registro simple (sin lo que devuelve la Caja). | **Sí** | 08, 10, 11, 12 |
| **Aguinaldo, prima y retroactivo** | Toman el retiro registrado en Retiros aunque la ficha siga «activa». Sin esto, quien se retiraba cobraba el aguinaldo dos veces (en su planilla y en el finiquito), se quedaba sin prima o frenaba el retroactivo. | **Sí** | 16 |
| **Menú** | Entradas nuevas (Aportes especiales, Bajas médicas, Vacaciones) y otras que dejan de estar apagadas (Retiros y finiquitos, Quinquenio). | No | 03 a 08 |

**No cambia:** bonos de la empresa, descuentos, préstamos, anticipos y quincena, boletas (salvo las líneas de novedades), RC-IVA y Formulario 110, la cadena de aprobación, las entidades ni el resto de Parámetros.

### 2 · Nuevo: no existía al 17/11

| Qué | Dónde | Avisos |
|---|---|---|
| Aportes especiales (jubilados y mayores de 65) | Planilla de sueldos › Aportes especiales | 03 |
| Vacaciones: saldo, kárdex por gestión, registrar (también por adelantado) y ajustar | Remuneración › Vacaciones | 05, 15 |
| Retiros y finiquito: el protocolo, el finiquito cuenta por cuenta, aprobar y pagar | Indemnización y retiro › Retiros y finiquitos | 06, 11, 12, 16 |
| Quinquenio | Indemnización y retiro › Quinquenio | 07 |
| Bajas médicas como registro simple | Planilla de sueldos › Bajas médicas | 08 |
| Archivo de novedades: el Excel del biométrico | Parámetros › Archivo de novedades y el paso 2 | 09 |

### 3 · Qué hacer

1. Bajar el repositorio con sus marcas: `git fetch --tags`.
2. Corregir lo de la **sección 1** en lo que ya construyeron. Lo más importante: el motor de la planilla mensual (03, 04, 06, 16), Subsidios (08) y el retiro en aguinaldo, prima y retroactivo (16).
3. Construir lo de la **sección 2**.
4. Correr las pruebas (`node herramientas/probar-12-casos.mjs` y las demás `probar-*.mjs`) contra su motor: tienen que dar lo mismo.
5. Los casos de QA de cada punto están en `documentacion-remuneracion/Casos-de-usuario-QA.md` (CU-REM-231 a 266) y el porqué, en los PRD de la Etapa 1 y 2.
>
> ```bash
> git fetch --tags
> git diff --stat aviso-02 aviso-09   # todo lo de esta subida
> ```

### Aviso 03 · 23/11/2026 · Aportes especiales: jubilados y mayores de 65

- **Qué cambió:** una pantalla nueva, **Planilla de sueldos › Aportes especiales**, con la lista de personas que no aportan a la Gestora como todos (jubilados que siguen trabajando y mayores de 65), cada una con una casilla por parte del aporte. **El cálculo de la planilla cambia para esas personas:** pagan solo las partes marcadas; el Aporte Nacional Solidario se cobra siempre. Si la persona está en la lista, manda la lista y no la ficha (3.43).
- **Por qué:** decisiones de Israel del 23/11 sobre la sesión con Fabiola del 21/11 (D2: a los 65 no cambia nada solo, solo aviso; D3: la lista vive en Remuneración y no en la ficha, por ahora).
- **¿Toca lo ya construido?** **Sí**, en el motor de la planilla mensual (entrega 1):
  1. `parametrosDelPeriodo` agrega `especiales` (quién está en la lista ese mes) a partir de `guardados.aportesEspeciales`.
  2. `calcularFila`: la Gestora laboral y la patronal se calculan sin las partes que no se cobran (`aporteConPartes`); esas partes quedan en 0 en su posición, para que las columnas por componente sigan alineadas. Devuelve `aporteEspecial` y `datos.aportaGestora = true` para quien está en la lista.
  3. `columnasPlanilla.js`: las fórmulas de las columnas de la Gestora explican «No se cobra: … (Aportes especiales)».
  4. `mes.js` (`cambiosEntre`): un cambio de la Gestora o del patronal también pide recalcular.
  5. `useParametrosGuardados` lee la llave nueva `remuneracion_aportes_especiales`, así la lista entra en la foto de cada planilla.
  Quien no está en la lista se calcula igual que antes: los 12 casos de prueba de la entrega 1 no cambian.
- **Entrega:** 1 (cálculo) y 2 (pantalla nueva).
- **Dónde:** ruta `/remuneracion/aportes-especiales` (menú Planilla de sueldos). Archivos nuevos: `src/data/remuneracion/aportesEspeciales.js`, `src/pages/remuneracion/AportesEspeciales.jsx`. Cambiados: `planilla.js`, `columnasPlanilla.js`, `mes.js`, `useRemuneracion.js`, `App.jsx`, `ModuleNav.jsx`, `remuneracion.css`.
- **Documentación:** casos de QA CU-REM-231 a 235 (flujo nuevo FL-REM-14). PRD Etapa 2: «Aportes especiales - Jubilados y mayores de 65».
- **Pendiente, aparte:** el retroactivo todavía recalcula la Gestora con la ficha; la planilla del Ministerio dice «aporta» según la ficha; el dato pasará a la ficha más adelante (ficha en producción: se avisa antes).
- **Marca en git:** `aviso-03`.

### Aviso 04 · 23/11/2026 · Novedades del mes: horas, faltas, licencia sin goce y atrasos

- **Qué cambió:** el paso 2 «Novedades» de la planilla deja de ser solo días. Se cargan horas (hora extra, recargo nocturno, hora extra con recargo nocturno, domingo), faltas y licencia sin goce (días) y atrasos (minutos). Las horas suman al total ganado; faltas, licencia y atrasos van a los descuentos **sin bajar los días pagados**. Pestaña nueva **Parámetros › Horas y faltas** con 240, 30, × 2, × 3, la hora extra nocturna, el recargo por rubro, el 40 % de las mujeres y la falta doble.
- **Por qué:** sesión con Fabiola del 21/11 (HTML «Novedades del mes», P1 a P12) y decisiones de Israel del 23/11 (D4 a D8).
- **¿Toca lo ya construido?** **Sí** (entrega 1):
  1. `calcularFila`: `totalGanado` suma `novedades.totalIngresos`; `descuentos` suma `novedades.totalDescuentos`; devuelve `novedades`, `novIngresos`, `novDescuentos`; aviso de 16 horas y del 20 % con faltas y atrasos (solo aviso).
  2. `parametrosDelPeriodo` agrega `novedades` (de `guardados.novedadesConfig`, llave `remuneracion_config_novedades`).
  3. Los ajustes del mes (llave `remuneracion_planillas`, `useAjustes`) guardan, además de `dias`, `he`, `rn`, `hen`, `dom`, `faltas`, `lsg`, `atraso` por persona.
  4. OVT (`ovt.js`): las columnas de horas dejan de ir en 0; «Otros bonos y pagos» suma el recargo de la jornada; «Otros descuentos» suma faltas, licencia y atrasos.
  5. Columnas de la planilla desglosada: las de horas con su fórmula, una nueva «Recargo nocturno de la jornada» y otra «Faltas, licencia sin goce y atrasos».
  6. Boleta (`boletas.js`): cada hora y cada descuento de Novedades con su nombre.
  Sin novedades cargadas, el cálculo es el mismo de antes: los 12 casos de prueba no cambian.
- **Entrega:** 1 (cálculo y planilla) y 2 (parámetros).
- **Dónde:** `/remuneracion/planilla/:periodo?paso=2` y `/remuneracion/parametros/horas-y-faltas`. Nuevos: `src/data/remuneracion/novedades.js`, `src/pages/remuneracion/ParametrosNovedades.jsx`. Cambiados: `planilla.js`, `columnasPlanilla.js`, `ovt.js`, `boletas.js`, `PlanillaMes.jsx`, `CabeceraParametros.jsx`, `useRemuneracion.js`, `App.jsx`, `remuneracion.css`.
- **Documentación:** CU-REM-236 a 239 (FL-REM-15) y CU-REM-219 (pasa de pendiente a construido). PRD Etapa 2: «Novedades - Horas, faltas, licencia sin goce y atrasos».
- **Marca en git:** `aviso-04`.

### Aviso 05 · 23/11/2026 · Vacaciones: el saldo y el kárdex

- **Qué cambió:** una sección nueva, **Remuneración › Vacaciones**: el saldo de cada persona, su kárdex por gestión (15 / 20 desde la 5.ª / 30 desde la 10.ª; la en curso por día sobre 360), registrar vacaciones, ajustar el saldo, el saldo al empezar en Souly y la configuración (sábado, antes del año).
- **Por qué:** sesión con Fabiola del 21/11: el saldo vive en Planillas aunque no haya Asistencia, y la 5.ª gestión ya da 20 días.
- **¿Toca lo ya construido?** **No** en el cálculo de la planilla: los días pagados no cambian por vacación. Solo se suman una entrada al menú y una ruta. El finiquito (aviso siguiente) lee `vacacionAlRetiro`.
- **Entrega:** 2.
- **Dónde:** `/remuneracion/vacaciones`. Nuevos: `src/data/remuneracion/vacaciones.js`, `src/pages/remuneracion/Vacaciones.jsx`. Cambiados: `useRemuneracion.js` (llaves `remuneracion_vacaciones` y `remuneracion_config_vacaciones`), `App.jsx`, `ModuleNav.jsx`.
- **Documentación:** CU-REM-240 a 243 (FL-REM-16). PRD Etapa 2: «Vacaciones - El saldo y el kardex».
- **Marca en git:** `aviso-05`.

### Aviso 06 · 23/11/2026 · Retiros y finiquito

- **Qué cambió:** **Indemnización y retiro › Retiros y finiquitos** deja de estar apagado: el protocolo de retiro (aviso, lo que corresponde, la planilla del mes, el finiquito, el pago y el visado) y el cálculo del finiquito. Y **la planilla del mes respeta la fecha de retiro**.
- **Por qué:** decisión D9 de Israel (23/11) y lo que validó Fabiola el 21/11 (casos F1 a F5).
- **¿Toca lo ya construido?** **Sí** (entrega 1):
  1. `calcularMes` (`mes.js`): quien tiene un retiro con fecha anterior al mes queda afuera, con el motivo «Se retiró el … (Retiros)» (`retiroAntesDe`, `motivoFuera` recibe los retiros).
  2. `parametrosDelPeriodo`: agrega `retiros` (los del mes) y `bonoProrrateo` (de `guardados.configRetiros`).
  3. `calcularFila`: en el mes del retiro, `diasSugeridos` llega hasta el día de retiro (con el ingreso del mismo mes, del ingreso al retiro), con un aviso; el bono de antigüedad se prorratea solo si la empresa lo eligió; devuelve `retiro`.
  4. `useParametrosGuardados` lee `remuneracion_retiros` y `remuneracion_config_retiros` (entran en la foto de la planilla).
  Sin retiros, todo sigue igual: los 12 casos no cambian.
- **Entrega:** 1 (planilla) y 2 (retiros y finiquito).
- **Dónde:** `/remuneracion/retiros` y `/remuneracion/retiros/:id`. Nuevos: `src/data/remuneracion/retiros.js`, `src/pages/remuneracion/Retiros.jsx`. Cambiados: `planilla.js`, `mes.js`, `useRemuneracion.js`, `ModuleNav.jsx` (el grupo deja de estar apagado), `App.jsx`, `remuneracion.css`.
- **Documentación:** CU-REM-244 a 248 (FL-REM-17). PRD Etapa 2: «Retiros - El protocolo y el finiquito».
- **Marca en git:** `aviso-06`.

### Aviso 07 · 23/11/2026 · Quinquenio

- **Qué cambió:** **Indemnización y retiro › Quinquenio** deja de estar apagado: registrar la carta (período de 5 años, promedio de los 3 meses antes de la carta, monto × 5), adelantos de indemnización y quinquenios cobrados antes de Souly; aprobar, pagar y anular.
- **Por qué:** sesión con Fabiola del 21/11 (un quinquenio es siempre de 5 años; el promedio, antes de la carta).
- **¿Toca lo ya construido?** **No**: pantalla nueva. El menú deja de mostrar «Quinquenio» como apagado. El finiquito (aviso 06) lee `remuneracion_quinquenios`.
- **Entrega:** 2.
- **Dónde:** `/remuneracion/quinquenio`. Nuevos: `src/data/remuneracion/quinquenios.js`, `src/pages/remuneracion/Quinquenios.jsx`. Cambiados: `App.jsx`, `ModuleNav.jsx`, `remuneracion.css`.
- **Documentación:** CU-REM-249 a 251 (FL-REM-18). PRD Etapa 2: «Quinquenio - La carta, el periodo y el monto».
- **Marca en git:** `aviso-07`.

### Aviso 08 · 23/11/2026 · Subsidios rehecho y bajas médicas como registro simple

- **Qué cambió:** Subsidios queda solo con **Maternidad**: un caso por embarazo con su línea de tiempo, control prenatal obligatorio (el mes sin control se pierde), Bs 2.000 fijos por hijo, como mucho 2 entregas tras el retiro, la inamovilidad (desde el registro hasta el año del bebé, solo aviso) y la pérdida con sepelio. Las **bajas médicas** pasan a **Planilla de sueldos › Bajas médicas** como un registro simple; la planilla de incapacidad y el saldo con la Caja salen del menú (para después).
- **Por qué:** sesión con Fabiola del 21/11 sobre el HTML «Subsidios · Revisión desde cero» y decisiones D10 y D11 de Israel.
- **¿Toca lo ya construido?** **Sí**, lo de Subsidios de la entrega 1:
  1. `subsidios.js`: `montoSubsidio` usa `config.montosBs` (Bs fijos, 2.000) en vez de salarios mínimos; `mesesPrenatal` arranca en el control registrado (`controlDesde`, `fechaControl`) y termina el mes antes del parto; `leTocaEnElMes(reg, per, { hoyPer, retiro })` devuelve `perdido`, `noCorresponde` e `hijos`; nuevos `inamovilidadDe`, `hijosDe`, `beneficiariaTxt`; `pendientesSubsidios` ya no genera pendientes de bajas.
  2. El registro de embarazo suma `hijos`, `controlDesde`, `fechaControl` y `beneficiaria` como objeto `{ nombre, ci }` (se aceptan los viejos con texto).
  3. Menú: Subsidios › Maternidad y Configuración; Planilla de sueldos › Bajas médicas. `/remuneracion/subsidios/bajas` redirige a `/remuneracion/bajas-medicas`.
  4. La marca «De baja» en la planilla de sueldos no cambia (misma lista `remuneracion_bajas_medicas`).
  La planilla de sueldos no cambia: los 12 casos siguen igual.
- **Entrega:** 1 y 2.
- **Dónde:** `/remuneracion/subsidios/maternidad`, `/remuneracion/subsidios/configuracion`, `/remuneracion/bajas-medicas`. Nuevo: `src/pages/remuneracion/BajasMedicas.jsx`. Cambiados: `subsidios.js`, `Subsidios.jsx`, `SubsidiosConfiguracion.jsx`, `ModuleNav.jsx`, `App.jsx`, `remuneracion.css`.
- **Documentación:** CU-REM-252 a 255 (FL-REM-19, reemplaza a FL-REM-13). PRD Etapa 2: «Subsidios - Rehecho, un caso por embarazo».
- **Marca en git:** `aviso-08`.

### Aviso 09 · 23/11/2026 · Archivo de novedades: el Excel del biométrico

- **Qué cambió:** pestaña nueva **Parámetros › Archivo de novedades** (cómo viene el Excel del reloj: identificador, título y unidad de cada dato) y botón **«Subir Excel»** en el paso 2 de la planilla (elegir, revisar, aplicar).
- **Por qué:** decisión D4 de Israel (23/11): quien compra Planillas sin Asistencia necesita subir las cantidades de su biométrico.
- **¿Toca lo ya construido?** **Sí, poco**: `PlanillaMes.jsx` suma el botón y `aplicarArchivo` (escribe en los ajustes del mes, como la carga a mano del aviso 04, y anota en la bitácora). El cálculo no cambia.
- **Entrega:** 2.
- **Dónde:** `/remuneracion/parametros/archivo-novedades` y `/remuneracion/planilla/:periodo?paso=2`. Nuevos: `src/data/remuneracion/formatoNovedades.js`, `src/pages/remuneracion/ParametrosFormato.jsx`, `src/pages/remuneracion/SubirNovedades.jsx`. Cambiados: `PlanillaMes.jsx`, `CabeceraParametros.jsx`, `App.jsx`, `remuneracion.css`. Llave nueva: `remuneracion_formato_novedades`.
- **Documentación:** CU-REM-256 y 257 (FL-REM-20). PRD Etapa 2: «Archivo de novedades - El Excel del biometrico».
- **Marca en git:** `aviso-09`.

### Aviso 10 · 24/11/2026 · Textos de pantalla sin nombres de personas

- **Qué cambió:** tres textos que se ven en pantalla citaban a la especialista por su nombre; ahora dicen lo mismo sin nombre. Y en los nombres inventados de la «Empresa grande de ejemplo», «Fabiola» pasa a «Fernanda».
- **Por qué:** regla del prototipo: en pantalla nunca va el nombre de quien validó algo (en comentarios y documentación sí).
- **¿Toca lo ya construido?** **Sí, solo texto**: `ParametrosNovedades.jsx` (nota de la tabla de recargos), `SubsidiosConfiguracion.jsx` (nota de montos), `Subsidios.jsx` (inamovilidad) y `empresaGrande.js` (lista de nombres de la demo). El cálculo no cambia: los 12 casos siguen dando 204 bien, 0 mal.
- **Entrega:** 2 (la empresa grande de ejemplo es de la entrega 1).
- **Documentación:** sin cambios.
- **Marca en git:** `aviso-10`.

### Aviso 11 · 24/11/2026 · Mejoras de pantalla: el desglose de Subsidios y detalles de formato

- **Qué cambió:**
  1. **Subsidios › Maternidad:** al abrir un embarazo, el desglose ya no es una fila de etiquetas. Arriba, la plata del caso (previsto, entregado, no se entregó, por entregar). Abajo, una línea de tiempo con un casillero por mes, agrupada en prenatal, natalidad y lactancia: lleno = entregado, con borde = por entregar, gris = no se entregó, punteado = estimado (la lactancia antes del nacimiento se cuenta desde la fecha probable de parto), tenue = ya no le toca (después de las 2 entregas tras el retiro, o después del cierre del caso), y un anillo en el mes de hoy. La leyenda muestra solo los estados que aparecen. Lo previsto usa lo que de verdad se pagó (la natalidad pagada, el monto de cada entrega) y no cuenta lo que ya no le toca; con la pérdida del embarazo no se estima lactancia. Las entregas guardadas antes del 23/11 no traen el monto: se cuentan con el monto del subsidio. La inamovilidad pasa a una franja de aviso. En la tabla, la columna «Prenatal» pasa a «Entregado», con lo entregado de lo previsto y una barra.
  2. **Vacaciones:** la gestión en curso muestra 2 decimales (antes 5); los montos llevan separador de miles; la columna dice «Vale hoy (Bs)»; «sin saldo inicial» va en gris (el aviso de arriba ya lo explica).
  3. **Retiros:** el RC-IVA en cero muestra «0,00» (antes «−0,00»); la fórmula de la indemnización no muestra los términos en cero; el aviso del aguinaldo lleva el ícono en la misma línea; el selector del RC-IVA pasa debajo de su renglón («Cómo se descuenta»), para que se lea entero; los sueldos escritos del promedio se muestran con formato (4.500,00); el aviso de los sueldos que faltan dice los meses en palabras («agosto, septiembre y octubre de 2026», antes «2026-08, 2026-09, 2026-10»). En la lista, el finiquito en borrador dice «al aprobar» en lugar de «—». **Arreglo del aguinaldo en el finiquito:** la casilla «Va aquí» se marcaba según el monto, así que con el promedio en cero salía vacía aunque el aguinaldo sí iba, y al tocarla no cambiaba nada. Ahora es «Ya se pagó» y solo aparece si la persona se retira en diciembre, el único mes en que el aguinaldo puede haberse pagado ya. Marcada, el aguinaldo queda en 0 con el texto «Ya se pagó en la planilla de aguinaldo» (antes decía «Menos de 90 días»), y el aviso de diciembre desaparece. Se guarda en `ajustes.aguinaldo = false`; desmarcada, vuelve a la regla de fábrica (`null`).
  4. **Parámetros › Archivo de novedades:** columnas más anchas, y el campo del título usa todo el ancho (una regla general de las tablas lo limitaba a 120 px).
  5. **Modo oscuro en Remuneración:** `remuneracion.css` usaba `--surface` y `--surface-2`, que no existen en el tema: en modo oscuro caían al blanco (el detalle abierto de Aguinaldo, Prima, Subsidios y otros salía blanco con letra blanca). Se cambian por `--surface-card` y `--bg-secondary`, que sí cambian con el tema. Solo dentro de Remuneración; `index.css` no se toca.
- **Por qué:** revisión de pantallas pedida por Israel el 24/11 (con referencias de Refero: el calendario de pagos de Square y la grilla mensual de pagos de ShareWillow).
- **¿Toca lo ya construido?** **Sí, solo pantalla.** El cálculo de la planilla no cambia: los 12 casos siguen dando 204 bien, 0 mal. Nueva prueba `herramientas/probar-finiquito.mjs` (17 bien, 0 mal): la fórmula sin términos en cero, el aguinaldo «ya se pagó» y el aviso de los meses. La lista de lo que toca cada mes y «Por resolver» no cambian.
- **Entrega:** 2.
- **Dónde:** `Subsidios.jsx` (nuevos `desgloseCaso` y `CasoMaternidad`), `Vacaciones.jsx`, `vacaciones.js` (solo `dec`), `Retiros.jsx`, `retiros.js` (el texto de la fórmula y el aguinaldo «ya se pagó»), `ParametrosFormato.jsx`, `remuneracion.css` (clases `su-caso`, `su-mes` con el estado `fuera`, `su-avance`, `re-rc`; se quitan `su-linea` y `su-hito`; `--surface`/`--surface-2` → variables del tema), `herramientas/probar-finiquito.mjs` (nuevo).
- **Documentación:** sin cambios de reglas.
- **Marca en git:** `aviso-11`.

### Aviso 12 · 25/11/2026 · Error de dedo: confirmar antes de mover plata con un clic

- **Qué cambió:**
  1. **Subsidios › Maternidad:** «Trajo el control: entregado» y «Marcar entregado» ya no guardan con un clic. Primero abren una confirmación con la persona, el subsidio, el mes y el monto, y recuerdan que el prenatal solo se entrega con el control del mes. El enlace junto a «Entregado» pasa de «Deshacer» a «Quitar», y también pide confirmar. El botón marcado es el de no hacer nada: un Enter o un Escape apurados no cambian nada. Al guardar sigue el aviso de abajo con «Deshacer».
  2. **Retiros › El finiquito (en borrador):** lo que cambia la plata con un clic pide confirmar y dice cuánto cambia «A pagar» (antes tachado → nuevo, con la diferencia). Son las casillas «Se paga» de la indemnización y el desahucio, «Ya se pagó» del aguinaldo, el método de la indemnización (A/B), el RC-IVA de la vacación y «Quitar» un ingreso pactado o una deducción. Al cancelar, la casilla o el selector quedan como estaban.
- **Por qué:** pedido de Israel el 25/11: «le doy clic y se activa, no hay una verificación para error de dedo». Es la misma regla del 11/11 para bonos y descuentos (`confirmar.jsx`).
- **Revisado y sin cambios** (ya confirmaban o están dentro de una ventana con «Guardar»): Vacaciones (anular un movimiento), Quinquenio (aprobar, pagar, anular), Bajas médicas (anular; presentada y devuelta con su formulario), Aportes especiales (desglose dentro de la ventana; quitar con confirmación), Parámetros › Novedades y Archivo de novedades (Guardar con confirmación), Configuración de subsidios (Guardar el cambio con su efecto), Retiros (aprobar, pagar, anular, cerrar sin finiquito, reabrir). Lo que se escribe a mano (sueldos del promedio, días de vacación, datos del pago) se guarda al salir del campo, con «Deshacer»; el finiquito queda fijo recién al aprobarlo, y esa aprobación muestra el total.
- **¿Toca lo ya construido?** **Sí, solo pantalla.** El cálculo no cambia: 204 bien en los 12 casos y 17 bien en `probar-finiquito.mjs`.
- **Entrega:** 2.
- **Dónde:** `Subsidios.jsx` (estado `aEntregar` y su `VentanaConfirmar`), `Retiros.jsx` (estado `pendiente`, `pedir`, `pedirAjuste` y `finCon`, que calcula el finiquito con el cambio para mostrar la diferencia).
- **Documentación:** sin cambios de reglas.
- **Marca en git:** `aviso-12`.

### Aviso 13 · 25/11/2026 · Aviso al generar o aprobar la planilla de un mes que todavía no llegó

- **Qué cambió:**
  1. **Planillas › «Generar planilla de …»:** si el mes todavía no llegó (es posterior al mes de hoy), antes de generarla abre una confirmación: «Hoy es 25/11/2026: febrero de 2027 todavía no llegó», y explica que se calcula con las fichas de hoy y con los parámetros que rigen en ese mes (si hay un cambio programado, como un salario mínimo nuevo, ya se usa). Botones «No, esperar» (marcado) y «Sí, generarla». El mes en curso y los anteriores se generan como antes, de un clic.
  2. **Aprobar la planilla (último paso):** la ventana suma un aviso en ámbar cuando el mes todavía no llegó: «Febrero de 2027 todavía no llegó (hoy es 25/11/2026). Revise que sea la planilla que quiere aprobar: al aprobar, sus montos quedan congelados».
- **Por qué:** Israel vio en la planilla de febrero de 2027 a 14 personas «debajo del mínimo» mientras Parámetros decía Bs 3.300. Era correcto, porque la planilla usa el mínimo de su mes (Bs 3.500, programado desde el 01/01/2027) y Parámetros muestra el de hoy. Pero la demo tenía aprobadas planillas de meses futuros sin que nada lo dijera. Souly avisa y no bloquea: se puede adelantar, pero se dice.
- **¿Toca lo ya construido?** **Sí, solo pantalla.** El cálculo no cambia: 204 bien en los 12 casos.
- **Entrega:** 1 (planilla mensual).
- **Dónde:** `periodos.js` (nuevas `esMesFuturo` y `hoyTxt`), `Planillas.jsx` (estado `futuro` y `generar(confirmado)`), `PlanillaMes.jsx` (aviso en la ventana de aprobar).
- **Documentación:** sin cambios de reglas.
- **Marca en git:** `aviso-13`.

### Aviso 14 · 25/11/2026 · La alerta del salario mínimo dice de qué mes es

- **Qué cambió:** en el panel de observaciones de la planilla, el título del grupo pasa de «Ganan menos que el salario mínimo» a «Ganan menos que el mínimo de febrero de 2027: Bs 3.500», con el mes de la planilla y el mínimo que rige en ese mes. La explicación y los nombres quedan igual.
- **Por qué:** Parámetros muestra el mínimo de hoy y la planilla usa el de su mes. Con un cambio programado (Bs 3.500 desde el 01/01/2027), la alerta parecía contradecir a Parámetros. Israel prefirió la versión corta: solo el título.
- **¿Toca lo ya construido?** **Sí, solo pantalla.** El cálculo no cambia.
- **Entrega:** 1 (planilla mensual).
- **Dónde:** `PlanillaMes.jsx` (el título del grupo `minimo` en el panel de observaciones).
- **Documentación:** sin cambios de reglas.
- **Marca en git:** `aviso-14`.

### Aviso 15 · 25/11/2026 · Vacaciones: la vacación registrada por adelantado ya cuenta

- **Qué cambió:** una vacación con fecha posterior a hoy (programada) no bajaba el saldo ni aparecía en los movimientos hasta que llegaba su fecha. La ventana mostraba «Saldo 130,56 → 130,56», y al guardar parecía que no había pasado nada. Ahora cuenta desde que se registra (son días comprometidos) y en los movimientos lleva la marca «programada». El finiquito no cambia: `vacacionAlRetiro` sigue contando solo lo tomado hasta el día del retiro.
- **Por qué:** lo encontró la revisión general antes del envío (25/11), en la prueba de punta a punta de Vacaciones.
- **¿Toca lo ya construido?** **Sí.** `kardex()` suma la opción `{ conProgramadas }` (de fábrica `false`). La pantalla de Vacaciones la usa en `true`; el finiquito, no. Los 12 casos dan 204 bien y `probar-finiquito.mjs` da 17 bien.
- **También en esta revisión:** `probar-subsidios.mjs` actualizado a las reglas del 21–23/11 (sin prenatal el mes del parto, montos fijos en Bs, sin pendientes de bajas médicas): 34 bien. Dos arreglos menores de código (una variable sin usar en `Subsidios.jsx` y la marca invisible del inicio de un CSV escrita como `\uFEFF` en `lectura.js`).
- **Entrega:** 2.
- **Dónde:** `vacaciones.js` (`kardex`), `Vacaciones.jsx`, `herramientas/probar-subsidios.mjs`, `Subsidios.jsx`, `lectura.js`.
- **Documentación:** sin cambios de reglas.
- **Marca en git:** `aviso-15`.

### Aviso 16 · 25/11/2026 · Los retiros y las bajas llegan a todos los cálculos

- **Qué cambió:**
  1. **Aguinaldo, prima y retroactivo toman el retiro de Remuneración › Retiros.** Antes reconocían a quien se fue solo por la ficha («desvinculado» y su fecha). Como la ficha está en producción y Remuneración no la toca, quien tenía un retiro registrado y la ficha todavía «activa» tenía tres problemas: entraba a la planilla de aguinaldo y además lo cobraba en el finiquito (pago doble); se quedaba sin prima si se retiró antes del cierre; o frenaba el retroactivo («no figura en la planilla aprobada»). Ahora `conRetiros(colaboradores, retiros)` lo trata como dado de baja en esa fecha, solo para calcular: no escribe en la ficha. Cuando la ficha reciba la baja desde Retiros, sobra.
  2. **La planilla mensual respeta la fecha de la baja de la ficha.** Antes, quien la ficha decía «desvinculado» quedaba fuera de toda planilla, también de los meses que sí trabajó: al recalcular octubre salía alguien que se fue en enero. Ahora `conBajasDeFicha` cuenta esa baja como un retiro, así que entra hasta su último día (con sus días ese mes) y desde el mes siguiente ya no. Sin fecha en la ficha, sigue sin entrar. La foto de la planilla incluye a esas personas hasta su mes de retiro.
- **Por qué:** lo encontró la limpieza de la demo del 25/11 (Israel: «adáptalo a una demo completa para que esté todo bien»). Al rearmar las planillas, el retroactivo frenó por dos personas: Jorge (retiro registrado, ficha activa) y Edwin (baja en la ficha con fecha 20/01/2027).
- **¿Toca lo ya construido?** **Sí, el cálculo.** La planilla de un mes cambia solo si alguien tiene baja con fecha en la ficha. Pruebas: 12 casos 204 bien; aguinaldo 96, prima 92, retroactivo 85, subsidios 34, pendientes 19, todo bien; `probar-finiquito.mjs` suma 3 casos (20 bien).
- **La demo:** se quitó a la persona de prueba (Paula, sin carnet, que frenaba la OVT y la Gestora). Octubre y noviembre de 2026 se rehicieron con la empresa completa (eran de 7 personas): se reabrieron enero, diciembre, noviembre y octubre, en ese orden, y se aprobaron de nuevo con el flujo normal. Febrero quedó en aprobación, como estaba, y el retroactivo se aprobó de nuevo. Respaldo del estado anterior en `maqueta completa /respaldos-demo/`.
- **Entrega:** 1 (planilla mensual) y 2 (aguinaldo, prima, retroactivo).
- **Dónde:** `retiros.js` (`conRetiros`), `mes.js` (`conBajasDeFicha` y la foto), `Aguinaldo.jsx`, `AguinaldoPlanilla.jsx`, `PrimaPlanilla.jsx`, `RetroactivoPlanilla.jsx`, `herramientas/probar-finiquito.mjs`.
- **Documentación:** regla nueva para el PRD de Retiros: el retiro registrado cuenta como baja para los cálculos aunque la ficha no la tenga todavía.
- **Marca en git:** `aviso-16`.

### Aviso 17 · 26/11/2026 · Boleta: el saldo a favor del RC-IVA en el encabezado

*Los avisos 17 y 18 se subieron juntos el 26/11/2026.*

- **Qué cambió:** Boletas de pago › Configuración › Qué muestra suma el interruptor **«Saldo a favor del RC-IVA»**, apagado de fábrica. Encendido, la boleta de sueldo muestra en el encabezado, con los datos de la persona, «Saldo a favor RC-IVA · Bs 22,33 para febrero» (el saldo que le queda después de ese mes; con cero, «Bs 0,00»), y el renglón del RC-IVA deja de repetirlo. Vale en pantalla, PDF, Mis boletas y el celular. No aparece en aguinaldo, prima ni retroactivo, ni si la planilla no tiene cálculo de RC-IVA. De paso, la boleta dice «1 año» y «1 día» en singular.
- **Por qué:** lo pidió Israel el 26/11, al revisar las maquetas de la app: que quien lleva las planillas pueda configurar la boleta para que el saldo del RC-IVA se vea arriba. Apagado de fábrica porque ninguna ley lo pide y no debe cambiar las boletas de quien no lo eligió.
- **¿Toca lo ya construido?** **Sí, solo la boleta y su configuración.** El cálculo no cambia. La configuración guardada gana la clave `mostrar.rcSaldo`; sin ella vale `false`. Los datos de la boleta suman `persona.rcSaldo = { monto, para }` desde `fila.rc.siguiente`.
- **Entrega:** 2 (boletas de pago).
- **Dónde:** `boletas.js` (`CONFIG_BOLETA_INICIAL.mostrar.rcSaldo`, `datosBoleta`, `boletaHTML`), `ConfiguracionBoleta.jsx` (el interruptor).
- **Documentación:** caso CU-REM-267; PRD nuevo `PRD Etapa 2/Boleta - Saldo a favor del RC-IVA en el encabezado.html`.
- **Marca en git:** `aviso-17`.

### Aviso 18 · 26/11/2026 · La app del celular: Zona HR › Mis remuneraciones

- **Qué cambió:** en la app del teléfono, el ícono «Mis remuneraciones» de la Zona HR, que no abría nada, abre ahora las pantallas del colaborador: la entrada con la última boleta y dos entradas; Mis boletas con el año en un selector; la boleta (el mismo documento de la web en modo «movil») con «Compartir» y «Descargar»; Mi RC-IVA con lo que tiene que hacer arriba (o «Con su sueldo no paga RC-IVA»); el Formulario 110 con la hoja «Tomar foto / Elegir de la galería / Subir un PDF»; y, al enviarlo, los tres pasos. Un punto verde en el ícono avisa una boleta nueva. Suma también, solo para leer, **Mis vacaciones** (el kárdex de Remuneración › Vacaciones: los días que le quedan, por gestión y lo registrado) y **Mis préstamos y anticipos** (lo que debe, cada préstamo con la cuota del mes, los descuentos en cuotas, lo adelantado por devolver, la quincena y los anticipos).
- **Por qué:** Israel pidió ver la app, no la web angosta (26/11). Se hicieron maquetas, se repasaron con Refero y decidió D1 (la entrada con la última boleta) y D2 (compartir y descargar).
- **¿Toca lo ya construido?** **Sí, poco.** Las reglas no cambian. (1) La lógica de Mis boletas y Mi RC-IVA de la web pasa a `delColaborador.js` (`useMisBoletas`, `useMiRcIva`) para que la usen la web y la app; las dos pantallas web quedan iguales. (2) `leerFormulario` de `rcIvaComunes.jsx` se exporta. (3) El marco del teléfono (`Layout.jsx`) suma el destino `remuneraciones` y deja ese destino sin el relleno de 10 px; `ZonaHRPhone.jsx` le da destino al ícono. (4) La demo suma el usuario «Lucía · Colaboradora Mobile» (`UserContext.jsx`, id 13, `colaboradorId` 73). (5) El estado de un préstamo (`estadoDe` de `Prestamos.jsx`) pasa a `descuentosEmpresa.js` como `estadoPrestamo`, sin cambios.
- **Para la app real:** «Compartir» abre la hoja de compartir del sistema con el PDF; «Tomar foto» usa la cámara. Cada pantalla consulta al servidor filtrando por la persona de la sesión; la app solo escribe «vista», «descargada» y el Formulario 110. **Qué lee y escribe cada pantalla, de dónde sale cada dato y dónde lo ve RR.HH.:** PRD «App celular - Mis remuneraciones», sección «Cómo se conecta con Remuneración».
- **Entrega:** 2 (boletas y RC-IVA, del lado del colaborador).
- **Dónde:** `RemuneracionPhone.jsx` y `remuneracionPhone.css` (nuevos), `delColaborador.js` (nuevo: `useMisBoletas`, `useMiRcIva`, `useMisVacaciones`, `useMisPrestamos`), `MisBoletas.jsx`, `MiRcIva.jsx`, `rcIvaComunes.jsx`, `descuentosEmpresa.js`, `Prestamos.jsx`, `ZonaHRPhone.jsx`, `Layout.jsx`, `UserContext.jsx`.
- **Documentación:** flujo FL-REM-21, casos CU-REM-268 a 275; PRD nuevo `PRD Etapa 2/App celular - Mis remuneraciones.html`. Maquetas en `Tareas y pedidos/2026-11-26 · App celular de Remuneración/`.
- **Marca en git:** `aviso-18`.

### Aviso 19 · 30/11/2026 · Guía para QA y la prueba de punta a punta

- **Qué cambió:** solo documentación, no el código. Hay una carpeta nueva, `QA/`, para quienes prueban el sistema con la documentación. Trae dos cosas:
  - `LEEME-para-QA.md`: qué se prueba, el orden de los flujos, cómo pasar de un caso de usuario a un protocolo (con un ejemplo), qué no es un error y cómo reportar.
  - `prueba-punta-a-punta/`: 7 HTML con una empresa que llega con historia. Son 6 personas, de octubre a diciembre de 2026, con cada monto paso a paso.

  El `README.md` suma la línea «¿Son de QA?».
- **Por qué:** Israel suma a Paola y Naihara al testeo (30/11). La prueba de punta a punta se armó el 29/11 para probar el sistema de TI con Fabiola.
- **¿Toca lo ya construido?** **No.** Les puede servir a ustedes: la prueba de punta a punta trae los montos que su sistema tiene que dar en altas, planillas, aguinaldo, finiquito, quinquenio, vacaciones y subsidios.
- **Entrega:** todas (es para probar).
- **Dónde:** `QA/` y `README.md`.
- **Documentación:** no cambia ningún caso ni PRD.
- **Marca en git:** `aviso-19`.

### Aviso 20 · 30/11/2026 · La guía de TI, al día en los supuestos

- **Qué cambió:** solo documentación, no el código. En `LEEME-para-TI.md`, la **sección 8** («Supuestos») se ordena en tres partes:
  - **Resueltos desde la entrega 1:** jubilados y mayores de 65 (aviso 03), licencia sin goce (aviso 04) y retiro a mitad de mes (avisos 06 y 16).
  - **Pendientes de confirmar con Fabiola:** lo que pagan los jubilados a la empresa, los supuestos de subsidios, vacaciones desde la 10.ª gestión, el RC-IVA de la vacación en el finiquito y los meses con decimales en la OVT del aguinaldo.
  - **Preguntas abiertas:** las que ya estaban.

  En la **sección 9** sale la línea que decía que Subsidios y Retiros estaban «en revisión»: se rehicieron el 23/11 (avisos 06 y 08).
- **Por qué:** la sección 8 seguía como el 17/11, y daba por abiertos casos ya resueltos. Se vio al armar la guía para QA (aviso 19).
- **¿Toca lo ya construido?** **No.** Las reglas son las de los avisos 03 a 16. Esto solo las junta en un lugar.
- **Entrega:** todas.
- **Dónde:** `entrega-1-TI/LEEME-para-TI.md`.
- **Documentación:** no cambia ningún caso ni PRD.
- **Marca en git:** `aviso-20`.

### Aviso 21 · 01/12/2026 · Las normas que aplica Souly

- **Qué cambió:** solo documentación, no el código. Dos cosas nuevas en `entrega-1-TI/`:
  - **`NORMAS-para-TI.md`**: por tema (parámetros, lo que se gana, horas, aportes, RC-IVA, pagos anuales, retiros, subsidios y declaraciones), cada regla del cálculo con **la norma que la respalda**, **qué tan firme es** (norma con texto, norma citada, práctica comprobada, decisión de la empresa o choque con la ley) y **el archivo** de `src/data/remuneracion/` donde está. Al final, las normas que todavía no tenemos.
  - **`normativa/`**: los textos oficiales que tenemos. Ley General del Trabajo, DS 21060 art. 60 (transcripción), Ley 065 de Pensiones, la infografía y los folletos de la Gestora, el instructivo del aguinaldo 2025 y el de llenado de la OVT.

  La guía (`LEEME-para-TI.md`) y la de QA (`QA/LEEME-para-QA.md`) apuntan ahí.
- **Por qué:** Israel pidió revisar si las normas aplicadas estaban en el repositorio. Estaban citadas, sueltas en los PRD, y no había una lista ni los textos.
- **¿Toca lo ya construido?** **No.** Las reglas son las mismas. Dos cosas para tener presentes:
  - El recargo nocturno del 40 % para mujeres choca con el art. 52 de la LGT. Está encendido de fábrica en la tabla de la empresa: no lo deriven solo del sexo de la ficha.
  - Todo valor que fija una norma va como parámetro con vigencia, no como constante en el código.
- **Entrega:** todas.
- **Dónde:** `entrega-1-TI/NORMAS-para-TI.md`, `entrega-1-TI/normativa/`, `entrega-1-TI/LEEME-para-TI.md`, `QA/LEEME-para-QA.md`.
- **Documentación:** no cambia ningún caso ni PRD.
- **Marca en git:** `aviso-21`.

### Aviso 22 · 05/12/2026 · Casos de finiquito de ejemplo en la demo

- **Qué cambió:** solo el prototipo, para mostrarlo. En «Datos de la demo» (el ícono de base de datos, abajo a la izquierda) hay un botón nuevo, **«Casos de finiquito»**. Carga seis personas inventadas (ids 650 a 655), cada una con su retiro en un punto distinto del protocolo:
  - Rodrigo Vargas: renuncia con 4 años y 7 meses (finiquito en borrador).
  - Carla Mendoza: retiro forzoso con 8 años, con desahucio (aprobado, falta pagar).
  - Jorge Quispe: renuncia con 12 años y dos quinquenios ya cobrados; la indemnización cuenta desde el último (pagado y visado).
  - Valeria Soria: se va a los 88 días, no corresponde finiquito (solo el aviso).
  - Marco Flores: más de 6 días seguidos sin ir, motivo 7 del art. 16 (borrador).
  - Silvia Choque: vence su contrato a plazo fijo de 1 año (solo el aviso).

  Sus sueldos de los tres meses del promedio van escritos a mano, y las fechas se arman alrededor del mes abierto de la planilla.
- **Por qué:** Israel lo pidió el 05/12 para mostrarle el finiquito con datos al CEO; ya estaba en la demo publicada y se sube aquí para que los dos repositorios queden iguales.
- **¿Toca lo ya construido?** **No.** No cambia ninguna regla ni pantalla del módulo: son datos de ejemplo, como «Bonos de la empresa de ejemplo». Sirve para recorrer Retiros y finiquitos con casos listos.
- **Entrega:** ninguna (es de la demo).
- **Dónde:** `src/data/remuneracion/retirosEjemplo.js` (los casos), `src/context/OnboardingDataContext.jsx` (`loadRetirosEjemplo`) y `src/components/layout/Sidebar.jsx` (el botón).
- **Documentación:** no cambia ningún caso ni PRD.
- **Marca en git:** `aviso-22`.

### Aviso 23 · 05/12/2026 · Vacaciones reestructuradas: submenú, solicitudes, programación y reportes

> **Qué construir ahora (11/12/2026, Israel):** primero **Vacaciones: avisos 23 y 26**, que van juntos (el 26 corrige y completa al 23). Los **avisos 24 y 25 quedan en espera**: están en el prototipo para verlos, pero no se construyen todavía.

- **Estado:** **listo para construir, va primero**, junto con el aviso 26.
- **Qué cambió:** Remuneración › Vacaciones deja de ser una pantalla con ventanas y pasa a ser un **submenú de pantallas completas**, cada una con su dirección:
  - **Saldos** (`/remuneracion/vacaciones/saldos`): ganados, tomados, por tomar, saldo, pedidos y vale hoy, con avisos y descarga en Excel o PDF. De ahí: el **kárdex de una persona** (`saldos/:personaId`, con foto, Anterior/Siguiente, ajustar el saldo y saldo inicial en un recuadro de la misma pantalla), el **kárdex para firmar** (`saldos/:personaId/kardex`, y `?formato=excel`) y **Registrar una vacación** (`registrar?persona=`, con el desglose día por día, feriados, medio día y retorno).
  - **Solicitudes** (`solicitudes`, `solicitudes/:id`): lo pedido desde el celular, con «Para decidir», la línea de tiempo de su unidad, quién aprueba y en qué paso va, Anterior/Siguiente, y Aprobar o Rechazar confirmados en la franja de abajo. La **papeleta** (`solicitudes/:id/papeleta` y `todas/:id/papeleta`): por duplicado, con duodécimas y de qué gestión se descuenta, según la Configuración.
  - **Programación** (`programacion`, `programacion/nueva`, `programacion/lote`): el plan del año, programar varias filas con saldo encadenado y **por lote con Excel** en 4 pasos (plantilla, subir, revisar sin guardar, resumen).
  - **Todas las vacaciones** (`todas`, `todas/:id`): filtros por estado y origen, exportar, anular una o varias con motivo, historial.
  - **Reportes** (`reportes`, `reportes/:clave`): saldos a una fecha, kárdex por persona, vacaciones en un período, cronograma, cumplimiento del plan, valor de los saldos y papeletas, con Excel y/o PDF.
  - **Configuración** (`configuracion`): secciones A a E (B nueva: cómo se ven los días; C con la cadena de aprobación de 1 a 5 pasos), con historial y deshacer.
  - **Duodécimas o días enteros** en todas las pantallas («Ver en»). Se guarda lo exacto; días enteros quita solo la fracción de la gestión en curso, cortando. Antes del año, lo disponible no se toca. El dinero, siempre exacto.
  - **La app** (Zona HR › Mis remuneraciones › Mis vacaciones): pedir con un calendario, cancelar mientras está por aprobar, confirmar lo programado o decir «No puedo» con motivo, y ver el motivo de un rechazo.
  - **Vencimiento:** una programada aprobada que nadie confirmó se anula sola N días antes del inicio (de fábrica, 7) y los días vuelven.
  - **Demo:** «Datos de la demo › Vacaciones de ejemplo».
- **Por qué:** Israel aprobó la maqueta «Vacaciones reestructuradas» v2 el 05/12/2026 («Queda aprobada la maqueta. Puedes implementarlo en el prototipo.»). Regla de diseño de Israel: pantallas completas en vez de ventanas, submenú, duodécimas o días enteros donde haya días y reportes con descarga. Pensado para que Asistencia Pro escriba más adelante en el mismo libro de vacaciones.
- **¿Toca lo ya construido?** **Sí**, en Vacaciones (aviso 05) y en Mis vacaciones de la app (aviso 18). **El saldo y el kárdex no cambian de cálculo** y el finiquito sigue leyendo `vacacionAlRetiro`. Lo que cambia:
  1. **Un solo libro de vacaciones por persona.** Cada vacación es un registro con `origen` (registro · programacion · celular · excel · asistencia_pro reservado), `forma` (dias · medio, con `parte`), `desde`, `hasta`, `dias` (se guarda, no se recalcula), `feriados`, `retorno`, `nota`, `estado` (pendiente · aprobada · confirmada · rechazada · cancelada · anulada), `pap` (N° de papeleta de lo pedido desde el celular, único por empresa y año), `vence` (programadas), `motivo`, `excepcion`, `aprobaciones` y `eventos` (el historial). «Tomada» y «En curso» no se guardan: salen de las fechas.
  2. **Baja el saldo** lo aprobado y lo confirmado, con cualquier fecha. Lo **pendiente** no: se muestra como «pedidos». Rechazado, cancelado y anulado no cuentan.
  3. **Pasar lo que ya existe:** cada vacación de antes se lee como `origen = registro`, `estado = aprobada` (o `anulada`), con el retorno sugerido y un evento «Registro». En el prototipo se completa al leer, sin migrar; en el sistema real, una migración.
  4. **La configuración crece** (B a E) y se guarda con historial. El sábado sigue sin opción de fábrica.
  5. **Quién aprueba:** RRHH; jefe inmediato y después RRHH; o una cadena de 1 a 5 pasos (jefe, jefe del jefe, RRHH, un cargo, una persona). El jefe sale de Organización (el cargo al que reporta). Un paso sin nadie se salta; si uno rechaza, termina ahí. En el prototipo RRHH registra la respuesta de cada paso.
  6. **El menú:** «Vacaciones» pasa a padre con `hijos`, como Bonos o Descuentos.
- **Entrega:** 2.
- **Dónde:** rutas `/remuneracion/vacaciones/…` (arriba). Nuevos: `src/pages/remuneracion/vacaciones/` (`comunes.jsx`, `Saldos.jsx`, `KardexPersona.jsx`, `HojaKardex.jsx`, `Registrar.jsx`, `Solicitudes.jsx`, `Papeleta.jsx`, `Programacion.jsx`, `Lote.jsx`, `Todas.jsx`, `Reportes.jsx`, `Configuracion.jsx`, `vacaciones.css`), `src/data/remuneracion/vacacionesEjemplo.js`. Cambiados: `src/data/remuneracion/vacaciones.js` (configuración, estados, desglose, retorno, kárdex por gestión, días enteros), `useRemuneracion.js`, `delColaborador.js` (`useMisVacaciones`), `RemuneracionPhone.jsx` y `remuneracionPhone.css`, `App.jsx`, `ModuleNav.jsx`, `OnboardingDataContext.jsx` y `Sidebar.jsx` (la demo). Borrado: `src/pages/remuneracion/Vacaciones.jsx`.
- **Documentación:** casos de QA CU-REM-276 a 287 (FL-REM-16 y FL-REM-21); nota en CU-REM-240 a 243. PRD Etapa 2: sección nueva «Vacaciones - Submenu, solicitudes, programacion y reportes» y nota en «Vacaciones - El saldo y el kardex». Maqueta aprobada: `documentacion-remuneracion/maquetas/Propuesta - Vacaciones reestructuradas.html` (su pestaña «Qué cambia» trae el detalle de campos, reglas y reportes para construir).
- **Por decidir antes de construir:**
  1. Días enteros: ¿se corta (26,56 → 26) o se baja a medio día (26,5)? El prototipo corta.
  2. ¿Desde cuándo vence una programada sin confirmar? En el Salar, «30 días» sin decir desde cuándo. El prototipo: N días antes del inicio.
  3. ¿Desde dónde aprueba cada paso de la cadena: celular, web o los dos?
  4. Feriados: ¿Souly tendrá el calendario nacional y departamental? Mientras, RRHH los marca a mano.
  5. Vacaciones colectivas: después de este aviso.
  6. ¿Los reportes de Vacaciones también van en Remuneración › Reportes?
- **Marca en git:** `aviso-23`.

### Aviso 24 · 08/12/2026 · A quién le toca un bono o un descuento: «Desde un Excel»

- **Estado:** **en espera, no construir todavía** (Israel, 11/12: primero vacaciones).
- **Qué cambió:** en el bloque 3 de un bono o un descuento («A quién le toca») hay una **cuarta opción, «Desde un Excel»**, junto a Toda la empresa, Según Organización y Solo con nombre. Se sube una lista fija de personas. Es una pantalla entera, en este orden:
  1. **Armar la plantilla.**
     - Columnas a elegir: CI, que es fijo; Código; Nombre; los niveles de Organización encendidos, con su nombre; y Cargo.
     - Viene **con todo el personal**, con la columna «¿Aplica?» Sí/No, o **vacía**.
     - Trae 3 hojas: «Lista», «Cómo llenarla» y «Listas de Souly».
     - Los niveles y el cargo traen listas desplegables (validación de datos) con los nombres de Organización.
  2. **Subir** un .xlsx o un .csv.
  3. **Columnas.** Aparece **solo si el archivo no es la plantilla de Souly**: hay que decir qué es cada columna, y Souly adivina por el título y por lo que trae.
  4. **Revisar y corregir.**
     - En **rojo**, el valor que no está escrito como en Organización. Se elige el bueno de una lista, con el más parecido primero (★). «Corregir de una vez» arregla todas las filas con el mismo valor.
     - En **ámbar**, el valor existe pero la ficha de esa persona dice otro: «¿Es ella?».
     - También se marcan el CI no encontrado (se corrige ahí mismo), las filas repetidas y los Externos.
     - Se puede seguir con filas por corregir: quedan afuera.
  5. **Al volver al bono:**
     - si ya había una lista, se elige entre Reemplazar y Sumar;
     - el aviso «Se cargaron N personas», con «Deshacer»;
     - la tarjeta del archivo y la tabla «En la lista»;
     - al guardar, el historial anota la subida.
- **Por qué:** Israel aprobó la maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 el 08/12/2026 («listo lo puedo subir al prototipo»). Pidió que no se llame «lote».
- **¿Toca lo ya construido?** **Sí, poco**, en «A quién le toca» (CU-REM-42 y 91 a 97). No cambia ningún cálculo de la planilla. Lo que cambia:
  1. **Un modo nuevo:** `asignacion.modo = 'excel'`.
  2. **La lista va aparte:** `asignacion.excel = { personas: [ids], archivo, fecha (ISO), quien, conSi, corregidas }`. Así, cambiar de modo y volver no la mezcla con `asignacion.personas` de «Solo con nombre».
  3. **`leToca`:**
     - con modo `excel`, le toca a quien está en `excel.personas`, y nunca a un cargo Externo;
     - `excluidas`, `personas` y `criterios` no se usan en ese modo;
     - la comprobación va **antes** de la de `excluidas`.
  4. **No deja guardar sin lista:** `faltaEnBono` y `faltaEnDescuento` devuelven «Suba la lista desde un Excel».
  5. **Carga mensual:** aceptar la propuesta de sumar a alguien a un bono en modo `excel` lo agrega a `excel.personas`, no a `personas`.
  6. **Las descargas a Excel** aceptan validaciones de lista (`validaciones` en `xlsx()`), en la primera hoja.
- **Reglas que no hay que perder al construir:**
  1. **Las filas del Excel son a quienes les toca.** Si trae 15 personas, son esas 15. Solo con la columna «¿Aplica?» se filtra: cuentan las filas con Sí, S, X, 1 u OK.
  2. **El CI decide** (o el Código, si no hay CI).
     - El CI se compara sin puntos, espacios ni mayúsculas.
     - Si tiene 5 dígitos o más, también solo por los dígitos: «4.567.890 LP» = «4567890».
     - Sucursal, área y cargo **solo controlan**.
     - **Corregirlos en la revisión nunca cambia Organización ni la ficha.**
  3. **Mayúsculas, tildes y espacios de más no son error:** «logistica» es Logística y se acepta sin preguntar.
  4. **Ámbar** cuando el valor está en Organización pero no es el de esa persona. En las unidades cuentan también las de arriba: quien está en «Ventas Santa Cruz» está en «Gerencia Comercial».
  5. **No entran:**
     - la misma persona en otra fila: entra la primera;
     - los cargos Externos;
     - las filas sacadas a mano;
     - las que siguen por corregir.
  6. **La lista es fija:**
     - quien cambia de área sigue;
     - quien se va de la empresa sale solo;
     - si se quiere que se mueva sola, es «Según Organización».
  7. **Sin montos:** los montos por persona siguen en Carga mensual.
  8. **Nada se guarda** hasta guardar el bono. «Deshacer» vuelve a la asignación que había antes de subir.
- **Entrega:** 2.
- **Dónde:**
  - Pantallas: Bonos › Catálogo › un bono, y Descuentos › Catálogo › un descuento; en los dos, bloque 3 › «Desde un Excel». La subida no tiene ruta propia: el editor muestra la pantalla de subir en lugar del formulario y no pierde lo que se estaba editando.
  - Nuevo: `src/pages/remuneracion/subirLista.jsx`. Tiene todo, con un comentario arriba que explica las decisiones:
    - `useListaExcel`: lo que usa el editor;
    - `SubirLista`: la pantalla y sus pasos;
    - `BloqueExcel`: lo que se ve en el bloque 3;
    - `camposDe`: las columnas;
    - `parecido`: el ★.
  - Cambiados:
    - `bonosEmpresa.js`: `leToca` y `faltaEnBono`;
    - `descuentosEmpresa.js`: `faltaEnDescuento`;
    - `descargas.js`: `xlsx()` con `validaciones`;
    - `EditorBono.jsx` y `EditorDescuento.jsx`: el modo nuevo, la pantalla y el historial;
    - `bonosComunes.jsx`: `textoRegla`;
    - `CargaMensual.jsx`: `aceptarPropuesta`;
    - `remuneracion.css`: la sección `.sl-*`.
- **Documentación:**
  - Casos de QA: CU-REM-288 a 294.
  - PRD Etapa 2: sección nueva «Bonos y descuentos - A quien le toca desde un Excel», que trae el dato guardado, las reglas y lo que falta. Nota en «Bonos y descuentos - A quien le toca».
  - Maqueta aprobada: `documentacion-remuneracion/maquetas/Propuesta - A quien le toca desde un Excel.html`. Su pantalla «Para decidir» trae las 8 decisiones con lo que se recomendó.
- **Para construirlo con Claude:** pásenle este aviso y estos tres archivos: `subirLista.jsx`, la sección del PRD y los casos CU-REM-288 a 294. Pídanle que construya el modo `excel` siguiendo las «Reglas que no hay que perder» y que pruebe cada caso de QA. Ojo con tres cosas que un asistente tiende a «simplificar»:
  1. que corregir en la revisión **no** toque Organización;
  2. que la lista vaya **aparte** de `personas`;
  3. que el paso «Columnas» **no** aparezca con la plantilla de Souly.
- **Por decidir antes de construir:**
  1. ¿Avisar cuando alguien de la lista se va de la empresa? Hoy sale sin aviso.
  2. ¿Se guarda el archivo subido como respaldo? Hoy se guardan solo el nombre, quién y cuándo.
  3. ¿Hay un tope de filas? El prototipo se probó con 100 personas, y la revisión pagina de a 20.
- **Marca en git:** `aviso-24`.

### Aviso 25 · 08/12/2026 · Finiquito y quinquenio: los nueve pasos, el formulario del Ministerio y Mi quinquenio

- **Estado:** **en espera, no construir todavía** (Israel, 11/12: primero vacaciones). Además tiene preguntas abiertas con Fabiola. **Léanlo junto con el aviso 28**, que lo corrige y lo completa con la revisión de Israel (09 al 15/12).
- **Qué cambió:** Indemnización y retiro pasa de calcular a **acompañar todo el trámite**.
  - **Retiros y finiquitos:**
    - **Nueve pasos:** Aviso, Revisar, Último mes, El finiquito, Aprobar, Formulario y carpeta, Pago, Visado, Cierre.
    - **«Registrar un retiro» es una página entera** (`/remuneracion/retiros/nuevo`), con «Así quedaría»: el finiquito estimado mientras se llena.
    - **Revisiones nuevas:**
      - la vacación programada después del último día, que se anula al registrar y se paga en el finiquito;
      - la planilla de aguinaldo del año;
      - un quinquenio pedido sin pagar;
      - el plazo.
    - **El finiquito, ordenado como el formulario:** II promedio por concepto, III promedio, C desahucio, D indemnización (años, meses y días aparte), IV, E descuentos y V líquido con su literal. El saldo a favor del RC-IVA aparece como dato.
    - **El préstamo** se descuenta solo con la autorización firmada.
    - **Aprobar** con la cadena de Parámetros › Aprobación.
    - **El formulario del Ministerio**, en **Excel** (la plantilla real, llena) y en **PDF de 3 copias**.
    - **La carpeta para visar**, con lo que Souly ya tiene marcado.
    - **El pago** se prepara antes; queda **pagado y cerrado al subir el finiquito visado**.
    - **El plazo:** 15 días, con aviso a 7.
    - **«Calcular otra versión»**, que guarda la anterior.
    - **La lista** con indicadores y filtros.
  - **Quinquenio:**
    - **Página entera** para registrar (`/remuneracion/quinquenio/nuevo`) y para ver uno (`/remuneracion/quinquenio/:id`).
    - **La historia** en una línea y el **promedio por concepto**.
    - **Aprobar** con la cadena, **corregir el período** y **rechazar con motivo**.
    - **El adelanto de indemnización puede ser de menos de 5 años.**
    - **Formulario** (Excel y PDF), **carpeta, pago y visado**, como en el finiquito.
    - **Plazo** de un mes.
    - **Quién cumple 5 años en los próximos 60 días.**
  - **La app:** Mis remuneraciones › **Mi quinquenio**. Muestra el pedido en camino, «Pedir mi quinquenio» o cuándo cumple. El pedido vale como carta y llega como «Pedido · por revisar».
  - **Reportes** (`/remuneracion/indemnizacion/reportes`, en el menú): la provisión de indemnización por sucursal y los quinquenios de los próximos 12 meses, con Excel y PDF.
  - **OVT y Gestora:**
    - la OVT llena «FECHA DE RETIRO» y «MOTIVO RETIRO»;
    - la Gestora lleva la novedad «R» con la fecha.
  - **Demo:** «Casos de finiquito» suma dos quinquenios en camino:
    - Gabriela, pedido desde el celular;
    - Andrés, un adelanto de 3 años.

    Marco queda «Para aprobar» y Jorge, cerrado con su visado.
- **Por qué:** Israel aprobó la maqueta «Finiquito y quinquenio · Flujos mejorados» y pidió aplicarla al prototipo (08/12/2026: «aplica finiquito y quinquenio al prototipo»), con lo recomendado en «Para decidir» y dos respuestas suyas:
  1. el título grande del formulario sigue diciendo «FINIQUITO» también en el quinquenio y el adelanto («déjalo así»);
  2. el adelanto de indemnización se puede pedir por menos de 5 años.
- **¿Toca lo ya construido?** **Sí**, en Retiros y finiquito (CU-REM-244 a 248) y en Quinquenio (CU-REM-249 a 251). **El cálculo del finiquito no cambia.** Lo que cambia:
  1. **Estados del retiro:** `avisado`, `borrador`, `revision` (nuevo), `aprobado`, `pagoListo` (nuevo), `pagado`, `sinFiniquito` y `anulado`. Se congela el finiquito desde `revision`.
  2. **Estados del quinquenio:** `solicitado`, `aprobado`, `pagoListo` (nuevo), `pagado`, `rechazado` (nuevo) y `anulado`. Campos nuevos: `origen` (pantalla · celular), `tiempo`, `meses[].conceptos`, `aprobacion`, `motivoRechazo`, `firmado`, `carpeta`, `pago` y `visado`.
  3. **Campos nuevos del retiro:** `aprobacion`, `versiones[]`, `prestamosFiniquito[]`, `firmado`, `carpeta`, `pago.{respaldo, preparado}`, `visado.{fecha, jefatura, tramite, archivo}` y `carta`.
  4. **El finiquito solo toma en cuenta los quinquenios PAGADOS.** Antes contaba todo lo no anulado.
  5. **`calcularFiniquito`** devuelve además `cobrados` y `base`. El renglón de la indemnización trae `bruto` y `restar`; el del aguinaldo, `tiempo`. Hay un descuento nuevo, `prestamo`.
  6. **Al registrar un retiro**, las vacaciones aprobadas o pendientes que empiezan después del último día pasan a `anulada` con `anuladaPorRetiro`.
  7. **`filaOVT` y `planillaSIP`** leen `r.retiro` (fecha y motivo) en el mes del retiro.
  8. **`zip()` de `descargas.js`** acepta bytes además de texto (lo usa el Excel del formulario).
- **Reglas que no hay que perder al construir:**
  1. **La plantilla del Ministerio no se rehace:**
     - se llena su hoja «Datos» (B2 a B133) y la hoja «FINIQUITO» la lee con sus fórmulas;
     - Souly calcula los valores para que se vea lleno al abrir, y Excel recalcula.
     - El archivo de la plantilla está guardado **sin comprimir** a propósito.
     - Se le quitaron los datos del caso real: nombres, vínculos externos y metadatos.
  2. **El subtítulo cambia según el tipo:** «FINIQUITO», «QUINQUENIO» o «ADELANTO DE INDEMNIZACIÓN». El título grande, no.
  3. **En el quinquenio, lo cobrado antes va como texto en las deducciones y no resta.** En el finiquito con método A, tampoco.
  4. **Souly avisa y no frena.** Lo único que apaga un botón:
     - «Pago preparado», sin la forma de pago;
     - «Pagado y cerrado», sin la fecha y el archivo del visado;
     - aprobar un quinquenio, sin monto.
  5. **Lo que mueve la plata con un clic** pide confirmar, con el líquido antes y después.
  6. **El pago se entrega en el visado, no antes** (Fabiola).
- **Entrega:** 2.
- **Dónde:**
  - **Nuevos:**
    - `src/data/remuneracion/formularioMinisterio.js`: los datos del formulario, el Excel y el PDF;
    - `public/plantillas/formulario-mteps.xlsx`: la plantilla limpia;
    - `src/pages/remuneracion/ReportesIndemnizacion.jsx`;
    - `src/pages/remuneracion/finiquito.css`: la sección `.fq-*`.
  - **Rehechos:** `Retiros.jsx` y `Quinquenios.jsx`.
  - **Cambiados:**
    - `retiros.js`: pasos, estados, plazo, carpeta, préstamo y campos del cálculo;
    - `quinquenios.js`: pasos, estados, plazo, carpeta y `cumplenPronto`;
    - `ovt.js`;
    - `declaraciones.js`;
    - `descargas.js`;
    - `retirosEjemplo.js`;
    - `RemuneracionPhone.jsx` y `remuneracionPhone.css`: Mi quinquenio;
    - `App.jsx`: las rutas `quinquenio/:id` e `indemnizacion/reportes`;
    - `ModuleNav.jsx`: «Reportes».
- **Documentación:**
  - Casos de QA: CU-REM-295 a 306.
  - PRD Etapa 2: sección nueva «Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio». En el portal, el grupo nuevo «Etapa 2 · Indemnización y retiro» también trae las dos secciones que ya existían.
  - Maqueta aprobada: `documentacion-remuneracion/maquetas/Propuesta - Finiquito y quinquenio flujos mejorados.html`. Su pantalla «Para decidir» trae las 10 decisiones.
- **Para construirlo con Claude:** pásenle este aviso y estos archivos:
  - `formularioMinisterio.js`;
  - `retiros.js`;
  - `quinquenios.js`;
  - la sección del PRD;
  - los casos CU-REM-295 a 306.

  Pídanle que construya los pasos siguiendo las «Reglas que no hay que perder» y que pruebe cada caso. Ojo con tres cosas que un asistente tiende a «simplificar»:
  1. **usar la plantilla del Ministerio tal cual** (llenar «Datos»), no dibujar un formulario propio;
  2. que el finiquito cuente **solo los quinquenios pagados**;
  3. que el adelanto **pueda ser de menos de 5 años**.
- **Por decidir antes de construir (con Fabiola):**
  1. **El plazo del finiquito:** ¿15 días desde el último día? (Es lo que usa Salar; falta la norma.)
  2. **El último mes:** ¿en la planilla del mes, como hoy, o dentro del finiquito? Ver «El último mes · Dos escenarios».
  3. **El RC-IVA de la vacación:** cuál va de fábrica.
  4. ~~**El bono de antigüedad en el mes del retiro:** ¿se prorratea o va entero?~~ Resuelto en el aviso 28: prorrateado de fábrica (Israel, 15/12).
  5. **La carpeta:** ¿pide algo más en otros departamentos?
- **Marca en git:** `aviso-25`.

### Aviso 26 · 11/12/2026 · Vacaciones: la escala y los feriados se configuran, y toda papeleta lleva número

- **Estado:** **listo para construir, va primero**, junto con el aviso 23 (lo corrige y lo completa: léanlos juntos).
- **Qué cambió:** ajustes de la revisión del aviso 23, en Remuneración › Vacaciones y en la app.
  1. **La escala se configura** (Configuración › A · «Días por año»), y se ve como el decreto (**D.S. 17288 del 18/03/1980, art. 1.º**; la pantalla no muestra la norma, a pedido de Israel):
     - una fila por año cumplido de trabajo («De 4 a 5 años cumplidos», «De 10 años cumplidos adelante»), con la columna **La ley** (15, 20 y 30, en negrita donde cambia) y la columna **Su empresa**, editable;
     - cada fila es una gestión: la de «5 a 6 años cumplidos» es la 5.ª, la que se gana al cumplir 5 años; la última vale también para las siguientes;
     - **la empresa puede dar más días, nunca menos**: más que la ley se marca «+5 sobre la ley»; menos, en rojo, y no deja guardar;
     - «+ Agregar un año» sirve para dar más desde cierta antigüedad (por ejemplo, 35 días desde los 15 años); también hay «Quitar el último año» y «Volver a la de la ley»;
     - antes de guardar dice cuántas personas cambian de saldo y cuánto suman los saldos antes y después;
     - se guarda en tramos (`escala: [{ desde, dias }]`, `escalaDeAnios` / `escalaPorAnio`); queda en el historial y se puede deshacer.
     - De fábrica, la de la ley, que coincide con la del Salar (foto F48). El decreto confirma la 10.ª gestión, que antes estaba «por analogía».
  2. **El calendario de feriados** (Configuración › A · «Feriados»):
     - por año, con fecha, nombre y alcance (Nacional, Departamental o De la empresa); se agregan y se quitan;
     - de fábrica, los nacionales de Bolivia de 2026 y 2027;
     - al elegir fechas (Registrar, Programar, por lote, el celular y los ejemplos), Souly marca los feriados que caen, no los cuenta y el retorno los salta;
     - **cada vacación guarda sus feriados**: cambiar el calendario no toca lo ya cargado.
  3. **Quién marca o desmarca un feriado en una vacación** (Configuración › A, `feriadosMarca`): `rrhh` (de fábrica: al registrar, programar y revisar), `todos` (también el colaborador al pedir) o `no` (vale solo el calendario).
  4. **Revisar una solicitud** trae «Así se cuentan los días». Mientras está por aprobar, RRHH marca o desmarca un día; los días, el retorno y «Para decidir» se corrigen solos, con «Deshacer», y el historial guarda «Corrección de días».
  5. **Toda vacación lleva N° de papeleta** («2026-0012», único por empresa y año), venga de donde venga. Se pone al crearla, con el año de ese día. Una anulada o rechazada conserva el suyo. Las guardadas antes sin número lo reciben una vez, por orden de creación. Ya no aparece «R-…». Todas las vacaciones tiene la columna N°.
  6. **La app:** arriba dice siempre «Mis días disponibles». Antes del año: 0, y aparte «Va ganando N días: podrá usarlos desde…» (antes decía «Va ganando 12» arriba y «Le quedan 0» al pedir). El calendario marca los feriados con un punto y la leyenda del mes, y la cuenta dice qué feriado no se contó. «Ver día por día» permite marcar un feriado si la Configuración lo deja.
  7. **Programación:** «N personas sin programar · Ver quiénes ›» en vez de nombres sueltos (se repetían: «Adriana, Adriana»). Abre el filtro «Sin programar (N)»: la lista con saldo y «Programar ›». Plurales correctos («1 confirmada»).
  8. **Reportes › Cumplimiento del plan** abre en el año del plan (desde octubre, el siguiente), también desde Programación. Si el año elegido no tiene nada, ofrece el que sí tiene.
  9. **Todas las vacaciones:** la columna «Ver ›» ya no se corta (Tipo pasa a Días, con «medio día» debajo).
  10. **La Configuración abre solo para leer** (Israel: «que las cosas no sean tan fáciles de cambiar, recuerda es configuración»):
      - cada sección (A a E) tiene **«Cambiar»**; mientras se cambia una, las demás quedan grises y bloqueadas;
      - leyendo, los botones de editar («Quitar», «+ Agregar un año», la fila para agregar un feriado, los pasos de la cadena) no se ven; las pestañas de los años de feriados sí andan;
      - la sección que se cambia tiene abajo, fijo, «N cambios sin guardar · Cancelar · **Revisar y guardar**»;
      - **Revisar** es un paso aparte: la lista de lo que cambia (antes → después), cuántas personas cambian de saldo si es la escala, **el motivo obligatorio** (al menos 10 letras) y, en A (las reglas que mueven el saldo y el finiquito), la casilla «Entiendo que esto cambia cómo se cuentan las vacaciones de toda la empresa…»; «Volver a cambiar» o «Cancelar todo»;
      - el historial suma la sección y la columna **«Por qué»** (`historial[].seccion`, `historial[].motivo`); «Deshacer» del aviso sigue.
- **Por qué:** Israel probó el aviso 23 el 11/12/2026. Feriados: «que sea parametrizable para rrhh o el usuario». Escala: «en configuración debe estar la escala de vacaciones y que sea parametrizable»; con eso no hace falta confirmarla con Fabiola, porque cada empresa pone su regla. Después dejó en la bandeja la tabla del D.S. 17288 («puede ser algo como eso»): la pantalla de la escala la sigue. Los puntos 5 a 9 son recomendaciones de esa misma revisión.
- **¿Toca lo ya construido?** **Sí**, en lo del aviso 23 (si ya empezaron):
  1. `gestionesHasta` y `diasDeGestion` reciben la escala (la pantalla la muestra año por año con `escalaPorAnio` y la guarda en tramos con `escalaDeAnios`; `ESCALA_LEY` es el piso); `kardex` la lee de la configuración (`cfg.escala`). El finiquito la usa por `vacacionAlRetiro`.
  2. El conteo de días pasa por **`cuentaDias`** (desglose, total, retorno y feriados guardados) en todas las pantallas. `desglose` sigue igual, pero ahora puede mostrar el nombre del feriado.
  3. `pap` lo lleva **toda** vacación, no solo la del celular. Hace falta una migración para las que no lo tienen (`numerarPapeletas`).
  4. La configuración suma `escala`, `feriados` y `feriadosMarca`. Si no están, se completan al leer (`normalizarConfigVacaciones`).
  5. Responde el punto 4 de «Por decidir» del aviso 23: el calendario lo tiene cada empresa, con los nacionales de fábrica.
- **Entrega:** 2.
- **Dónde:** `/remuneracion/vacaciones/configuracion`, `registrar`, `solicitudes/:id`, `programacion` (y `nueva`, `lote`), `todas`, `reportes/plan`, y la app (Mis vacaciones). Archivos:
  - `src/data/remuneracion/vacaciones.js`: `ESCALA_VAC_INICIAL`, `escalaValida`, `escalaTxt`, `FERIADOS_INICIALES`, `MARCA_FERIADOS`, `puedeMarcar`, `calendarioFeriados`, `cuentaDias`, `alternarFeriado`, `marcasDe`, `papeletasNuevas`, `numerarPapeletas`;
  - `src/data/remuneracion/vacacionesEjemplo.js`: con feriados y N° para todas (Lucía pide la semana de Carnaval);
  - `src/pages/remuneracion/vacaciones/`: `Configuracion.jsx`, `Registrar.jsx`, `Solicitudes.jsx`, `Programacion.jsx`, `Lote.jsx`, `Todas.jsx`, `Reportes.jsx`, `Saldos.jsx`, `HojaKardex.jsx`, `comunes.jsx` y `vacaciones.css`;
  - `src/components/layout/RemuneracionPhone.jsx` y `remuneracionPhone.css`, `src/pages/remuneracion/delColaborador.js`.
- **Documentación:** casos de QA CU-REM-307 a 313 (FL-REM-16 y FL-REM-21). PRD Etapa 2: «Vacaciones - Submenu, solicitudes, programacion y reportes» (sección nueva «Aviso 26») y la fila de la escala en «Vacaciones - El saldo y el kardex». Las dos secciones de vacaciones ahora salen en el portal de documentación (grupo «Etapa 2 · Vacaciones»).
- **Para construirlo con Claude:** pásenle este aviso, `vacaciones.js` y los casos CU-REM-307 a 312. Ojo con tres cosas que un asistente tiende a «simplificar»:
  1. **guardar los feriados en cada vacación**, no recalcularlos con el calendario de hoy;
  2. que el retorno salte también los feriados que caen **después** de «hasta»;
  3. que el número de papeleta **no se reuse** al anular.
- **Por decidir antes de construir:**
  1. **Feriados departamentales:** hoy un feriado vale para toda la empresa. ¿Se aplica por sucursal o por departamento de la persona?
  2. **¿Quién carga el calendario nacional cada año?** ¿Souly lo trae al día para todas las empresas, o cada empresa lo completa? El prototipo trae 2026 y 2027, y la empresa edita.
  3. **Cambiar la escala:** el prototipo recalcula todas las gestiones, también las pasadas. ¿O debería valer desde una fecha, como la escala del bono de antigüedad?
  4. **El año del N° de papeleta:** el del día en que se crea (prototipo) o el de la vacación.
  5. **¿Quién puede cambiar la Configuración?** Va a salir de una **sección especial de roles y permisos** que se diseña después (Israel, 11/12). Mientras tanto el prototipo la deja cambiar a cualquiera con acceso a la pantalla, siempre con el motivo. Constrúyanlo de forma que el permiso se pueda enchufar después (por ejemplo, quién ve «Cambiar» y si A pide la aprobación de un segundo).
- **Marca en git:** `aviso-26`.

### Aviso 27 · 14/12/2026 · La Gestora del jubilado: la ficha y Aportes especiales, conectados

- **Estado:** construido en el prototipo. **La prueba con Fabiola se hace cuando TI lo tenga construido** (Israel, 14/12/2026): la guía «Para probar con Fabiola» y los casos de ejemplo quedan listos para esa sesión. Hasta entonces, lo de «Por decidir» sigue abierto.
- **Qué cambió:** el jubilado y el mayor de 65 se registran en la ficha y en Aportes especiales con **la misma información y el mismo bloque de tasas**, y los avisos pasan a una pantalla propia.
  1. **En la ficha** (2.3 › Datos de Gestora Pública):
     - 3.43 pasa a ser **«¿Está afiliado a la Gestora?»**: un jubilado que no aporta al SIP sigue afiliado y paga una parte;
     - con afiliado Sí: «¿Está jubilado?» (3.48);
     - con jubilado Sí: «Fecha de jubilación» (3.48b), **«Aporte al SIP como jubilado»** (3.48c: Sigue aportando / Decidió no aportar) y «Resolución de jubilación» (3.48e, opcional);
     - con «Decidió no aportar»: **«Desde (fecha del trámite)»** (3.48d) y «Resolución de la Gestora» (3.48f, opcional);
     - al pie, el bloque **«Tasas de la Gestora»**. Se guarda con «Guardar cambios» o «Dar de alta», y solo si se tocó algo de la Gestora.
  2. **El bloque de tasas** (igual en las dos puertas):
     - siete casillas y **«Se cobran desde»** (mes);
     - chip «Sugerido por Souly», «Ajustado por RRHH» o «Por revisar» (lo guardado no es lo sugerido y nadie lo decidió; agregado el 15/12 tras la prueba completa);
     - «Revisar y guardar» (en «Para revisar») abre la página de la persona con lo sugerido ya puesto: Guardar lo aplica, igual que «Aplicar lo sugerido» para una sola persona. Desde «Ver · Cambiar» no se pone solo (15/12);
     - si es jubilado y falta «Aporte al SIP», la situación dice «Jubilado, falta si sigue aportando»; las tasas se calculan como si siguiera aportando (15/12);
     - «Hoy guardado → Al guardar», con las tasas de persona y empresa.
     - **Souly sugiere, RRHH guarda.** Si cambian los hechos, las casillas siguen la sugerencia. Si no, se ve lo guardado y, si difiere, «Usar lo sugerido».
     - **Distinto de lo sugerido → motivo obligatorio**; sin motivo no se guarda. Se quitó «Otro caso».
  3. **Aportes especiales:**
     - la franja de avisos pasa a ser **una línea de alerta** («N personas para revisar · … · Ver y resolver ›»);
     - lleva a **«Para revisar»** (`/remuneracion/aportes-especiales/revisar`), con filtros por tipo y su número, búsqueda, «Ahora no» (solo ese mes), «Revisar y guardar», «Completar en la ficha» y **«Aplicar lo sugerido» a varias personas**, con «Deshacer»;
     - **sin ventanas:** «Agregar persona» (`/agregar`) y la página de cada persona (`/:personaId`, «Ver · Cambiar»), con las preguntas de su ficha y el mismo bloque;
     - la página de la persona va **en dos columnas** (rehecha el 14/12 porque Israel la vio «desproporcional»): a la izquierda «Situación en la Gestora» (las preguntas en dos columnas y los respaldos como adjuntos de una línea), «Tasas de la Gestora» y el historial; a la derecha, fijo al bajar, «Al guardar» (desde qué mes, hoy → al guardar con persona y empresa en grande, Guardar y Cancelar);
     - la tabla suma «Último cambio» y «Ver ficha ›»;
     - el mes viaja en la dirección (`?mes=AAAA-MM`).
  4. **Los avisos** (`avisosGestora`):
     - **65:** cumplió 65 y todavía se le cobran los riesgos. Sale cada mes, también si ya está en la lista;
     - **noap:** decidió no aportar y todavía se le cobra la renta de vejez;
     - **otro:** las tasas no coinciden con la sugerencia;
     - **dato:** falta el NUA, la fecha de jubilación, si sigue aportando o la fecha del trámite, o la ficha está guardada a la antigua.
     - Con motivo escrito, no se avisa.
     - Si decidió no aportar y además tiene 65 o más, el aviso es «No aporta» (es el cambio grande). Con la ficha del jubilado incompleta no se sugieren tasas: solo «Faltan datos».
  5. **Guardar desde un mes** (`conTasas`): la entrada que regía se cierra el mes anterior (`hasta`) y se abre otra. Lo pasado no cambia, y el historial dice quién, cuándo y desde qué puerta.
  6. **Casos de ejemplo para probar con Fabiola:** Datos de la demo › «Jubilados y mayores de 65 de ejemplo» carga siete personas (660–666, `jubiladosEjemplo.js`), una por caso, con las fechas en el mes de hoy. Guía: «2026-12-14 · La Gestora del jubilado · Para probar con Fabiola.html».
- **Por qué:** Israel, 14/12/2026:
  - respuestas P1 = A, P2 = B, P4 (opcional), P5 = A, P6 = A y P7 = A del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»;
  - «que souly solo avise es responsabilidad de rrhh parametrizar esto»;
  - sobre la maqueta: «imagina una empresa de 100 personas y que 30 personas les toca la alerta, que sea un boton de alerta».
- **¿Toca lo ya construido?** **Sí:**
  1. La ficha está en producción: suma 3.48c a 3.48f y cambia el rótulo de 3.43. **Los datos ya guardados no se convierten solos.** Quien tenga 3.43 = no y 3.48 = sí (el «no aporta» de antes) sale en «Faltan datos» para que RRHH lo corrija a afiliado Sí + «Decidió no aportar». Decidan si hacen esa migración en la base.
  2. **El cálculo de la planilla no cambió:** sigue leyendo la lista (`especiales`) y `3.43`. Pruebas: `probar-12-casos` 204/204 y `probar-retroactivo` 85/85, iguales que antes.
  3. La ventana de Aportes especiales y «Otro caso» desaparecen.
- **Entrega:** 2.
- **Dónde:** `/personas/colaboradores/:id/editar?paso=remuneracion` y `/remuneracion/aportes-especiales` (+ `revisar`, `agregar`, `:personaId`). Archivos:
  - `src/data/camposPropuesta.js` (3.43, 3.48c, 3.48d, 3.48e y 3.48f), `src/data/fichaColaborador.js` (las condiciones);
  - `src/data/remuneracion/aportesEspeciales.js`: `APORTE_SIP`, `finDeMes`, `hechosDe`, `sugeridoDe`, `situacionDe`, `situacionLarga`, `vigenteDe`, `faltanDe`, `mismasPartes`, `avisosGestora` y `conTasas`;
  - `src/data/remuneracion/tasasGestora.js` (`estadoTasas`, `guardarTasas`) y `src/pages/remuneracion/TasasGestora.jsx` (el bloque);
  - `src/data/remuneracion/jubiladosEjemplo.js`, `src/context/OnboardingDataContext.jsx` (`loadJubiladosEjemplo`) y `src/components/layout/Sidebar.jsx` (el botón de la demo);
  - `src/pages/remuneracion/AportesEspeciales.jsx` (lista, `ParaRevisar`, `AgregarPersona`, `AportePersona`), `src/pages/personas/ColaboradorNuevo.jsx`, `src/App.jsx` (rutas), `remuneracion.css` (`tg-*`, `ap-*`) y `columnasPlanilla.js` (texto del ojo de la Gestora).
- **Documentación:** casos de QA CU-REM-314 a 318 (FL-REM-14). PRD Etapa 2: «Aportes especiales · Jubilados y mayores de 65», sección nueva «Aviso 27».
- **Para construirlo con Claude:** pásenle este aviso, `aportesEspeciales.js`, `tasasGestora.js` y los casos CU-REM-314 a 318. Ojo con lo que un asistente tiende a «simplificar»:
  1. **nada se guarda solo:** abrir y guardar una ficha sin tocar la Gestora no escribe en la lista;
  2. el aviso de 65 **no desaparece** porque la persona ya esté en la lista;
  3. guardar desde un mes **cierra** la entrada anterior; no la pisa.
- **Por decidir antes de construir:**
  1. **Fabiola (F7):** si por el dependiente jubilado la empresa sigue pagando la provivienda (hoy viene marcada). El patronal solidario sí corresponde a dependientes (tabla 2 de la Gestora, revisado el 11/12).
  2. **Fabiola (F5):** qué va en «¿Aporta?» de la planilla del Ministerio para el jubilado que decidió no aportar.
  3. **El retroactivo** todavía recalcula la Gestora de meses pasados con la ficha y no con la lista de cada mes.
  4. La migración de los datos guardados a la antigua (punto 1 de «¿Toca lo ya construido?»).
  5. **Fabiola (F1 a F4, F6, F8):** se prueban con los casos de ejemplo; ver el HTML «Para probar con Fabiola».
- **Marca en git:** `aviso-27`.

### Aviso 28 · 15/12/2026 · Finiquito y quinquenio: la revisión de Israel y la Configuración protegida

- **Estado:** **va con el aviso 25** (en espera: primero vacaciones). Léanlos juntos: este corrige y completa el 25. El punto 9 (vacación acumulada) es de Vacaciones y puede ir con los avisos 23 y 26.
- **Qué cambió:** Israel probó el aviso 25 en Brave (09/12) y lo revisó en cinco rondas, hasta el 15/12.
  1. **El tiempo trabajado cuenta el último día**, igual que el quinquenio (`tiempoTrabajado`). Del 01/08/2019 al 30/11/2026 son 7 años y 4 meses justos.
  2. **Los 90 días mínimos** se cuentan, de fábrica, en **días de calendario** (`corridos`). La empresa puede elegir **meses de 30** (Configuración › A, `dias90`). Usan la misma regla «Lo que Souly revisa», el finiquito, la casilla del desahucio y el reporte de provisión (`diasParaFiniquito`).
  3. **La lista de retiros** muestra el líquido **«estimado»** (en gris) mientras el retiro está «Avisado» o en borrador; si faltan los sueldos del promedio, **«faltan sueldos»**. No se guarda: se recalcula.
  4. **El desahucio lo decide RR.HH.:** la casilla «Se paga» aparece en todos los retiros con 90 días o más, **salvo los motivos 4 a 9 (art. 16)**. De fábrica, solo se paga en el forzoso. El renglón dice si RR.HH. lo marcó o lo desmarcó.
  5. **Aviso amarillo** en «Registrar un retiro» si el último día es antes de la fecha del aviso. **No frena** y no cambia ningún cálculo.
  6. **La Configuración de retiros y quinquenios es una pantalla** (`/remuneracion/retiros/configuracion`, en el menú Indemnización y retiro › Configuración). Ya no es una ventana. Funciona como Vacaciones › Configuración (aviso 26, punto 10):
     - abre **solo para leer**; **«Cambiar»** por sección (A y B); las demás, grises y bloqueadas;
     - **A · El cálculo del finiquito:** año para los días (360/365; con la aclaración de que **no es** Parámetros › Base de cálculo del año), método A/B con quinquenio cobrado, **los 90 días** (nuevo) y **los días de vacación** (nuevo, punto 7);
     - **B · Impuesto y bonos:** RC-IVA de la vacación (las 4 opciones, sin cambios: **pendiente de probar el flujo con Fabiola**) y el bono de antigüedad del último mes (punto 8);
     - **C · Plazos, fijos** («un ayuda memoria para RR.HH.»): finiquito 15 días desde el último día, quinquenio 30 días desde la carta. Se confirman con Fabiola;
     - **«Revisar y guardar»:** lo que cambia (antes → después); en A, **los retiros sin aprobar cuyo líquido cambia** (persona, último día, hoy, con el cambio, diferencia); **motivo obligatorio** (10 letras) y, en A, «Entiendo que esto cambia el cálculo de los finiquitos sin aprobar…»;
     - el historial suma `seccion` y `motivo`; el aviso trae «Deshacer»;
     - los finiquitos enviados a aprobar o aprobados **no cambian**: ya se guardaron calculados.
  7. **Los días de vacación del finiquito** se **redondean a 2 decimales antes de multiplicar** (de fábrica, `redondeoVac: '2'`), para que la cuenta se rehaga con calculadora. Era el error 5 de la prueba: la pantalla decía 25,78 días pero multiplicaba con 25,7778 (64 centavos). Con «Exactos» (`'ex'`) se multiplica con 5 decimales y la pantalla los muestra. El formulario del Ministerio lleva los mismos días que la pantalla. **Cambia el líquido de los finiquitos sin aprobar por centavos** (Rodrigo, de la demo: 45.448,34 → 45.448,02).
  8. **El bono de antigüedad en el mes del retiro se prorratea de fábrica** (`bonoProrrateo: true`). Antes no tenía opción de fábrica y, sin elegir, iba entero. Lo guardado como `null` se lee como prorrateado (`normalizarConfigRetiros`). Va entero solo si la empresa lo elige.
  9. **Vacación acumulada:** el aviso sale desde **1 gestión sin tomar** (antes, desde más de 2). Se configura en Vacaciones › Configuración › D (`avisoGestiones`, entero desde 1, de fábrica 1). Se ve en Saldos (recuadro «Acumulan más de 1 gestión», etiqueta y filtro) y en Programación (`acumula`, `acumulaTxt`). En el finiquito se pagan todos los días, sin tope (Israel, 11/12).
  10. **Reportes de indemnización:**
      - **la provisión** usa las **3 últimas planillas aprobadas**, sean del mes que sean; si hay menos, las que haya, y lo dice («solo hay N planillas aprobadas», «prom. de N meses»);
      - **los quinquenios en 12 meses** cuentan los pedidos en camino (por revisar, aprobados, pago preparado): «Ya lo pidieron: N · Bs X en camino», «Ya lo pidió», «Pidió un adelanto» y «Adelanto hasta el dd/mm». Quien ya pidió no sale en «Ya pueden pedirlo».
  11. **Detalles de pantalla:**
      - el cierre dice «no tenía días por pagar» si no había vacación, o «sus N días van en el finiquito»;
      - «La historia» del quinquenio: las etiquetas ya no se salen de la tarjeta;
      - plurales («1 año», «de 1 retiro»);
      - la lista de quinquenios dice «Pedido desde el celular», sin ícono;
      - fuera del módulo, el inicio del celular muestra la fecha de hoy (decía siempre «Junio 22, 2026»).
  12b. **Arreglos de la prueba completa del 15/12** (Claude recorrió 57 pantallas y los flujos nuevos en el navegador; sin errores de consola):
      - con «Exactos», «Lo que Souly revisó» y el cierre mostraban «17,61 días» mientras la cuenta usaba 17,61111: ahora los tres lugares muestran los mismos días (`diasTxt` en la línea de vacación);
      - «Registrar un retiro» repetía «Desde el mes siguiente ya no entra»: el pie ahora dice «Listo para registrar», y «El último mes» dice si el bono de antigüedad se prorratea o va entero, igual que en el detalle;
      - Mis vacaciones (celular) y Registrar una vacación decían «3 pedidos por aprobar» cuando eran 3 días: ahora «3 días pedidos por aprobar»;
      - Aportes especiales (aviso 27): «Completar en la ficha» e «Ir a la ficha» abren la ficha con «Datos de Gestora Pública» desplegada y el campo resaltado (`?campo=3.43` en `ColaboradorNuevo.jsx`).
  12. **Demo:** «Casos de finiquito» dice en el menú que carga también los quinquenios de Gabriela y Andrés. Valeria sigue siendo el caso de menos de 90 días (su ingreso se corrió para que lo siga siendo con el último día contado).
- **Por qué:** Israel, del 09 al 15/12/2026, en los HTML «Prueba del prototipo en Brave», «Respuesta a su revisión» y las respuestas segunda a quinta (en `Tareas y pedidos/`). Sus palabras: «sí se cuente el último día»; «el usuario o RR.HH. debe saber qué pagar»; «¿por qué no lo hacemos parametrizable para el usuario?»; la maqueta de la Configuración, «va así»; los plazos, «somos como un ayuda memoria»; el RC-IVA, «debemos testearlo el flujo con Fabiola»; el bono, «pongámoslo en prorrateado por defecto»; la vacación, «se busca no arrastrar vacaciones a otra gestión».
- **¿Toca lo ya construido?** **Sí**, en tres cosas que pueden estar construidas desde los avisos 06 y 23:
  1. **El bono de antigüedad del mes del retiro** (planilla, aviso 06): de fábrica **se prorratea** (`planilla.js`: `p.bonoProrrateo !== false`; antes `=== true`). Revisen las planillas sin aprobar del mes de un retiro.
  2. **La Configuración de retiros** (aviso 06): `CONFIG_RETIROS_INICIAL` suma `dias90: 'cal'` y `redondeoVac: '2'`, y `bonoProrrateo` pasa de `null` a `true`. La ventana se reemplaza por la pantalla. El historial suma `seccion` y `motivo`.
  3. **El aviso de vacación acumulada** (aviso 23): de «más de 2 gestiones» fijo a `avisoGestiones` (de fábrica 1). `avisosDe(k, n)` recibe el número.
  
  Lo demás es del aviso 25, que todavía no se construye. **Pruebas:** `probar-finiquito` 25/25 (se actualizaron 3 casos que esperaban el tiempo sin el último día y se sumaron 5 de las reglas nuevas), `probar-12-casos` 204/204, `probar-aguinaldo` 96/96, `probar-prima` 92/92, `probar-retroactivo` 85/85, `probar-subsidios` 34/34 y `probar-pendientes` 19/19.
- **Entrega:** 2.
- **Dónde:** `/remuneracion/retiros` (lista, `nuevo`, `:id` y `configuracion`), `/remuneracion/indemnizacion/reportes`, `/remuneracion/quinquenio`, `/remuneracion/vacaciones/configuracion`, `saldos` y `programacion`. Archivos:
  - `src/data/remuneracion/retiros.js`: `CONFIG_RETIROS_INICIAL`, `normalizarConfigRetiros`, `diasParaFiniquito`, `diasParaFiniquitoTxt`, `tiempoTrabajado` (último día y `corridos`), la vacación con `redondeoVac` y el desahucio;
  - `src/pages/remuneracion/Retiros.jsx`: la lista («estimado»), Registrar (aviso de fechas), el finiquito (casilla del desahucio, cierre) y `ConfiguracionRetiros` (reemplaza a `VentanaConfigRetiros`);
  - `src/data/remuneracion/planilla.js` (el bono), `src/data/remuneracion/formularioMinisterio.js` (los días de vacación);
  - `src/pages/remuneracion/ReportesIndemnizacion.jsx`, `src/pages/remuneracion/Quinquenios.jsx`;
  - `src/data/remuneracion/vacaciones.js` (`avisoGestiones`, `acumula`, `acumulaTxt`), `src/pages/remuneracion/vacaciones/` (`Configuracion.jsx`, `Saldos.jsx`, `Programacion.jsx`);
  - `src/components/layout/ModuleNav.jsx` (menú), `Sidebar.jsx` (texto de la demo), `Layout.jsx` (fecha del celular), `src/data/remuneracion/retirosEjemplo.js`;
  - `herramientas/probar-finiquito.mjs`.
- **Documentación:** casos de QA **CU-REM-319 a 327** (FL-REM-16, 17 y 18); CU-REM-246 y 248 dicen qué cambió. PRD Etapa 2: «Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio», sección nueva «Aviso 28».
- **Para construirlo con Claude:** pásenle los avisos 25 y 28, `retiros.js` y los casos CU-REM-295 a 306 y 319 a 327. Ojo con tres cosas que un asistente tiende a «simplificar»:
  1. **redondear los días de vacación antes de multiplicar**, no solo al mostrarlos;
  2. que **cambiar la Configuración no toque los finiquitos enviados a aprobar o aprobados**;
  3. que **el desahucio nunca se ofrezca en los motivos 4 a 9**.
- **Por decidir antes de construir (con Fabiola; Israel la ve el sábado 19/12):**
  1. **El RC-IVA de la vacación:** probar el flujo. Pregunta: ¿la vacación del finiquito se suma al sueldo del mes en la planilla tributaria? Si se suma, ¿se descuenta en el finiquito o en el sueldo? Hoy, con la opción 1, si la planilla del mes no existe, Souly toma el sueldo en 0 y no descuenta; la opción 2 dice que se descuenta en la planilla, pero la planilla no lo hace.
  2. **Los 90 días:** ¿días de calendario o meses de 30? (Hoy, calendario de fábrica; la empresa elige.)
  3. **El desahucio con preaviso:** si la empresa avisó el despido con 3 meses, ¿no paga desahucio? (Hoy lo decide RR.HH. con la casilla.)
  4. **El plazo del finiquito:** ¿15 días desde el último día?
  5. **Quién puede cambiar la Configuración:** como en el aviso 26, va a salir de roles y permisos. Constrúyanlo para enchufar el permiso después.
- **Marca en git:** `aviso-28`.

### Aviso 29 · 16/12/2026 · La Gestora: cada componente redondeado por separado

- **Qué cambió:** el aporte a la Gestora ahora redondea **cada componente al centavo por separado** y el aporte es **su suma**. Antes el prototipo redondeaba el total (12,71 % del total ganado) una sola vez y el último componente absorbía la diferencia. Con Bs 16.495, la comisión y el aporte solidario del asegurado (82,475 cada uno) quedan los dos en 82,48 y el aporte es **2.096,52** (antes 2.096,51). Lo mismo en el **aporte patronal** a la Gestora (riesgo profesional, provivienda y solidario patronal). Puede dar **1 o 2 centavos** distintos del total × 12,71 %.
- **Por qué:** TI preguntó el 16/12/2026: su módulo ya redondeaba cada componente y el prototipo no. Israel decidió quedarse con el criterio de TI: «ya dejémoslo así». Además es como ya calculaba el retroactivo (decisión D6, la planilla de 2025 de Fabiola), y cada línea de la boleta se comprueba con una calculadora.
- **¿Toca lo ya construido?** **No en el módulo de TI**: ya calcula así. Usen el mismo criterio en el aporte patronal. **Sí en los montos esperados de las pruebas**, que salían del prototipo:
  1. **Los 12 casos de octubre** (`casos-de-prueba/`): Rubén 583,27 (líquido 4.005,73), Daniela 800,10 (líquido 5.494,90), Jorge 1.737,09 (líquido 11.659,35, patronal 985,40) y Mónica 825,52 (líquido 5.669,48, a pagar 3.869,48). Se actualizaron el JSON, «Calculo manual por persona.html» y el Excel (fórmulas de la Gestora y la hoja «Validación»).
  2. **La prueba de punta a punta** (`QA/prueba-punta-a-punta`, ahora **v2 · 17/12**): cambian 6 de 14 cálculos del aporte laboral (Carla y Elena, de octubre a diciembre) y 4 de 14 del patronal, con sus líquidos y totales. En el finiquito de Elena solo cambia el «sueldo neto del mes» del renglón del RC-IVA (8.806,68); el impuesto no cambia. Los montos del RC-IVA no cambian en ninguna prueba. Se regeneró con el motor tal como estaba al hacer la prueba (30/11) más este cambio: no trae otros cambios de los avisos 23 a 28.
- **Lo que no cambia:** los archivos para la Gestora (llevan el total ganado, no los aportes), el retroactivo, el aguinaldo, la prima y las planillas aprobadas (guardan lo que se aprobó).
- **Pendiente:** confirmar con Fabiola cómo redondea la Gestora (Israel la ve el sábado 19/12). **A futuro**, si una empresa pide otro método, puede ser una opción en Parámetros › Descuentos de ley («Redondeo del aporte a la Gestora»), hoy no existe. Para que sea fácil, **dejen el redondeo de la Gestora en un solo lugar del cálculo**.
- **Entrega:** 1.
- **Dónde:** el cálculo de la planilla y sus columnas, `/remuneracion/planilla/:periodo` (paso «Revisar»: las cuatro columnas de la Gestora y la fórmula del aporte, que ahora muestra la suma de las partes). Archivos:
  - `src/data/remuneracion/descuentos.js`: `aporteGestora` (redondea cada parte; el total es la suma);
  - `src/data/remuneracion/columnasPlanilla.js`: la fórmula del aporte (`partesTxt`) y la de cada componente (ya no dice «el último absorbe el redondeo»);
  - comentarios en `ovt.js` y `retroactivo.js`;
  - `entrega-1-TI/casos-de-prueba/` (los tres archivos) y `QA/prueba-punta-a-punta/`.
- **Documentación:** caso de QA nuevo **CU-REM-328** (FL-REM-4); CU-REM-14 a 19 y los de la boleta y los anticipos, con los centavos de Rubén y Daniela. PRD Etapa 1 «Planilla de sueldos - El cálculo» (el redondeo y la tabla de casos); PRD Etapa 2 «Anticipos» y «Boleta de pago» (el ejemplo de Rubén). `NORMAS-para-TI.md`, sección 4: fila nueva «Redondeo del aporte a la Gestora», 🔴 pendiente.
- **Pruebas:** `probar-12-casos` 204/204, `probar-aguinaldo` 96/96, `probar-prima` 92/92, `probar-retroactivo` 85/85, `probar-subsidios` 34/34, `probar-finiquito` 25/25 y `probar-pendientes` 19/19.
- **Marca en git:** `aviso-29`.

### Aviso 30 · 17/12/2026 · Préstamos que vienen de antes de Souly

- **Qué cambió:** en «Nuevo préstamo» hay un interruptor nuevo, **«Viene de antes de Souly»**. Encendido, el formulario pide:
  - el **total del préstamo** (con el interés, si tiene) y lo **ya pagado antes de Souly**. Souly calcula **lo que falta**, y RRHH lo puede escribir directo si solo sabe eso;
  - las **cuotas que faltan** y el mes de la **próxima cuota**;
  - opcional, cuántas **cuotas ya se pagaron**.

  Se guarda como un préstamo **por lo que falta**, **sin interés nuevo** (si tenía, ya va dentro de lo que falta) y **sin cadena de aprobación**, porque ya estaba aprobado. Las cuotas ya pagadas **solo sirven para numerar**: la planilla, la boleta y el celular dicen «cuota 3 de 4». Ejemplo: total Bs 845, ya pagado Bs 245, 2 cuotas pagadas. Faltan Bs 600, que se cobran en 2 cuotas de Bs 300, las cuotas 3 y 4 de 4.
- **Por qué:** es la respuesta al **punto 2** de las preguntas de TI del 16/12/2026: ¿se registra solo el saldo o el préstamo completo con sus cuotas pagadas? Israel comparó tres flujos y eligió el más rápido de construir (17/12): el que no toca el cálculo de cada mes. El otro camino (el préstamo completo con las cuotas viejas marcadas) **cobraría de nuevo lo pagado** si una sola parte del cálculo se olvida de la marca: el cálculo cobra lo que el cronograma dice que ya debería estar pagado. Lo comprobamos con el motor: sin la marca, el primer mes intentaba cobrar las tres primeras cuotas juntas. Cargar el total y lo ya pagado fue idea de Israel.
- **¿Toca lo ya construido?** **Sí**, en préstamos (entrega 2), pero poco:
  1. **El formulario:** el interruptor y sus campos. Cuando está encendido no se muestran ni el interés ni la aprobación. Lo ya pagado tiene que ser menor que el total.
  2. **Los datos del préstamo:** `capital` = lo que falta, `cuotas` = las que faltan, `desde` = la próxima, `interes` = sin interés, `estado` = activo, y además `deAntes: { total, pagado, cuotas }` y `registrado` (la fecha de registro, en vez de `otorgado`).
  3. **La numeración:** donde se arma el número de la cuota, sumen `deAntes.cuotas` al número y al total (`cronograma` y `cuotaDelMes`). **No cambien nada más del cálculo:** cuota del mes, saldo, tope del 20 %, cuota incompleta, pagos adelantados y cancelación siguen igual.
  4. **Lo que se ve:** en la lista dice «viene de antes de Souly». En el préstamo se ve lo que faltaba al llegar (con el total y lo ya pagado) y una fila gris «Pagada antes de Souly» en el cronograma. En Mis préstamos (celular), el total y lo pagado incluyen lo de antes («Bs 845 en 4 cuotas · viene de antes de Souly»).
- **Para más adelante (no lo construyan ahora):**
  - cuotas distintas escritas a mano, que sumen lo que falta;
  - la forma «El contrato»: capital original y tasa. Souly calcula el capital que falta y cada cuota se ve como capital + interés en la planilla, la boleta y el celular, en todos los préstamos con interés;
  - el préstamo completo con cada cuota vieja.
  
  Si ustedes ya cargan los saldos iniciales de vacaciones y RC-IVA por Excel, los préstamos podrían entrar por el mismo camino. Avísennos.
- **Entrega:** 2 (descuentos de la empresa).
- **Dónde:** `/remuneracion/descuentos/prestamos` («Nuevo préstamo», la lista y el préstamo) y Zona HR › Mis remuneraciones › Mis préstamos y anticipos. Archivos:
  - `src/data/remuneracion/descuentosEmpresa.js`: `cuotasDeAntes`, y la numeración en `cronograma` y `cuotaDelMes`;
  - `src/pages/remuneracion/Prestamos.jsx`: el interruptor en `VentanaPrestamo`, la lista y el préstamo;
  - `src/pages/remuneracion/delColaborador.js` y `src/components/layout/RemuneracionPhone.jsx`: el celular;
  - `src/pages/remuneracion/remuneracion.css`: la fila gris.
- **Documentación:**
  - caso de QA nuevo **CU-REM-329** (FL-REM-7);
  - PRD Etapa 2 «Descuentos · Préstamos, a una persona y anticipos», sección nueva «Préstamos que vienen de antes de Souly»;
  - bitácora de `Etapa-2-PRD-de-Trabajo.md`.
- **Pruebas:** la nueva `probar-prestamos-de-antes` 18/18, más las de siempre: `probar-12-casos` 204/204, `probar-aguinaldo` 96/96, `probar-prima` 92/92, `probar-retroactivo` 85/85, `probar-subsidios` 34/34, `probar-finiquito` 25/25 y `probar-pendientes` 19/19.
- **Marca en git:** `aviso-30`.

### Aviso 31 · 17/12/2026 · Faltas: cuántos días de sueldo descuenta cada una

- **Qué cambió:** en Parámetros › «Horas y faltas», la falta ya no se elige con «¿descuenta también el descanso de la semana? Sí / No». Ahora es un número, como el valor de la hora y del día: **«Falta: Valor día × N»**. **Viene en 1**, o sea un día de sueldo por falta, que es lo mismo que el prototipo hacía antes cuando la empresa no elegía nada. Con 2 se descuenta también el descanso de esa semana. El cambio queda en el historial de Parámetros: «Falta: × 1 → × 2».
- **Por qué:** Israel, 05/12/2026: «que lo parametrice el usuario», igual que el valor de la hora y del día. Descontar el descanso es política de cada empresa (D7: «no es decisión de Souly»). **Pendiente de confirmar con nuestra asesora** si hay un tope o una regla para el número.
- **¿Toca lo ya construido?** **Sí**, poco (avisos 04 y 09):
  1. **El dato:** en la configuración de novedades, `faltaDoble` (sí / no / sin elegir) pasa a ser `diasPorFalta` (número mayor que 0; vacío o 0 = 1). Una configuración vieja con `faltaDoble: true` se lee como `diasPorFalta: 2`; cualquier otra, como 1.
  2. **El cálculo:** faltas = cantidad de faltas × valor del día × `diasPorFalta`. Va a los descuentos («Otros descuentos» en la OVT) y no baja los días pagados, igual que antes. **No se aplica a la licencia sin goce**, que sigue en un día por día.
  3. **La fórmula que se ve** en la planilla y en la boleta: «2 faltas × 166,67 × 1».
  4. **La pantalla:** la fila «Falta · Valor día ×» con su casilla, en lugar de los dos botones y el aviso amarillo «Sin elegir».
- **Con los datos de fábrica no cambia ningún monto:** los 12 casos dan igual (204/204).
- **Entrega:** 1 (novedades del mes).
- **Dónde:** Parámetros › Horas y faltas (`/remuneracion/parametros`). Archivos:
  - `src/data/remuneracion/novedades.js`: `diasPorFalta` en la configuración de fábrica, la lectura de `faltaDoble` viejo y el cálculo;
  - `src/pages/remuneracion/ParametrosNovedades.jsx`: la fila nueva y el historial.
- **Nota:** este cambio ya iba en el envío de los avisos 23 a 28 (15/12) **sin su aviso**. Este es su aviso.
- **Marca en git:** `aviso-31`.

### Aviso 32 · 24/12/2026 · Las secciones, en carpetas (solo diseño)

- **Qué cambió:** las pestañas y las configuraciones con varias secciones se ven como carpetas, igual que en Asistencia Pro: Parámetros, Planillas, Novedades del mes, Anticipos, Reportes de indemnización, la vista previa de la boleta y las configuraciones de Vacaciones, Descuentos, Aguinaldo, Prima, Retroactivo y Subsidios. En Parámetros, nombres más cortos; en Horas y faltas, los números llevan − y +.
- **Por qué:** pedido de la usuaria, 24/12/2026. En Parámetros, Entidades y Aprobación quedaban escondidas a la derecha.
- **¿Toca lo ya construido?** Solo la presentación. No cambian cálculos, datos guardados ni direcciones.
- **Entrega:** 1 y 2.
- **Dónde:** `src/pages/remuneracion/PestanasPlanilla.jsx` (`CarpetaRutas`), `CabeceraParametros.jsx` y las pantallas de arriba; estilos en `remuneracion.css` (`.pm-carpeta`).
- **Documentación:** CU-REM-330.
- **Marca en git:** `aviso-32` (sin subir).

### Aviso 33 · 24/12/2026 · Datos de ejemplo completos (solo la demo)

- **Qué cambió:** «Cargar datos de ejemplo» también llena Planillas y salarios: doce meses aprobados, el de hoy en borrador y ejemplos en todas las secciones. Además, el prototipo guarda una sola vez lo que se repite de un mes a otro, para que el año entre en el navegador.
- **Por qué:** pedido de la usuaria, 24/12/2026.
- **¿Toca lo ya construido?** No. Los cálculos no cambian. El guardado en el navegador es propio del prototipo: no hay que copiarlo.
- **Dónde:** `src/data/remuneracion/ejemploCompleto.js`, `guardarPeriodos.js`, `usePeriodos` en `useRemuneracion.js`, `loadRemuneracionCompleta` en `OnboardingDataContext.jsx`.
- **Prueba:** `node herramientas/probar-ejemplo-completo.mjs`.
- **Documentación:** CU-REM-331.
- **Marca en git:** `aviso-33` (sin subir).

### Aviso 34 · 24/12/2026 · El menú de Remuneración, ordenado con subtítulos

- **Qué cambió:** el menú pasa a cinco subtítulos, en el orden en que se trabaja: Datos del mes (lo que se carga), Planilla del mes (lo que sale), Pagos anuales, Vacaciones y retiros (lo que depende de cada persona) y Ajustes al final, como en Asistencia Pro, con Parámetros y la configuración de cada tema. Anticipos, Préstamos, Bajas médicas, Aguinaldo, Prima, Retroactivo, Subsidios, Quinquenio y Retiros se ven sin abrir un grupo. Los reportes de Vacaciones y de Indemnización se abren desde Reportes. Los textos que nombraban el lugar anterior se corrigieron (Configuración › Descuentos; Datos del mes › Bajas médicas), los subtítulos usan todo el ancho y los de los catálogos de bonos y descuentos se acortaron y ya no llevan enlace a Parámetros.
- **Por qué:** pedido de la usuaria, 24/12/2026.
- **¿Toca lo ya construido?** Solo el orden del menú y esos textos. No se quitó ninguna opción ni cambió ninguna dirección, pantalla o cálculo.
- **Dónde:** `remuneracionNav` en `src/components/layout/ModuleNav.jsx`.
- **Documentación:** CU-REM-332.
- **Marca en git:** `aviso-34` (sin subir).

### Aviso 35 · 24/12/2026 · Los catálogos de bonos y de descuentos, en una sola tabla

- **Qué cambió:** el cuadro de números pasa a recuadros sueltos, con el monto del mes en verde. Los botones de filtro pasan a desplegables. Los grupos «Corren / No corren» pasan a un orden: los que no corren, al final y en gris. El aviso de montos por cargar pasa a la fila («4 montos pendientes») y abre la carga de ese bono. La tabla va de a 10 por página. La explicación del pie pasa a un «?».
- **Por qué:** pedido de la usuaria, 24/12/2026.
- **¿Toca lo ya construido?** Solo el diseño de esas dos pantallas. Los montos y las reglas no cambian.
- **Dónde:** `CatalogoBonos.jsx`, `CatalogoDescuentos.jsx`, `catalogoComun.jsx` y el final de `remuneracion.css`.
- **Documentación:** CU-REM-63 y CU-REM-68.
- **Marca en git:** `aviso-35` (sin subir).

### Aviso 36 · 24/12/2026 · Inicio del módulo y un solo dibujo de tabla

- **Qué cambió:** 1) `/remuneracion` abre **Inicio** (antes redirigía a Planillas, que sigue en `/remuneracion/planilla`). 2) Las tablas `as-table`, `bc-tb` y `vc-tw` comparten el dibujo de Asistencia Pro. 3) Varias listas van de a 10 por página. 4) La columna «Persona» se llama «Colaborador». 5) Los números de arriba van en recuadros en todo el módulo, y la franja «Por resolver» es una tarjeta blanca. 6) En celular, el botón de la cabecera va debajo del título (antes lo aplastaba).
- **Por qué:** pedidos de la usuaria, 24/12/2026.
- **¿Toca lo ya construido?** El diseño y la paginación. Los cálculos, los datos y las direcciones no cambian. Inicio solo lee.
- **Dónde:** `InicioRemuneracion.jsx`, el final de `remuneracion.css`, y la paginación en las listas.
- **Documentación:** CU-REM-333 y CU-REM-334.
- **Marca en git:** `aviso-36` (sin subir).

### Aviso 37 · 24/12/2026 · Nuevo bono y Nuevo descuento, por pasos

- **Qué cambió:** crear un bono o un descuento va por pasos, con la boleta de ejemplo y el costo al lado, y termina en «Revisar». Las opciones son tarjetas con nombres más simples («Según Organización» → «Un área o un cargo»; «Solo con nombre» → «Personas que yo elija»; «Variable» → «Cambia cada mes»). «Cancelar» y «‹ Catálogo» preguntan antes de perder lo escrito.
- **Por qué:** pedido de la usuaria, 24/12/2026.
- **¿Toca lo ya construido?** Solo el dibujo al crear. Usa los mismos bloques, los mismos datos y las mismas reglas de «qué falta». Editar no cambia. No se quitó ningún campo.
- **Dónde:** `src/pages/remuneracion/pasos.jsx`, `EditorBono.jsx`, `EditorDescuento.jsx` y el final de `remuneracion.css` (`.ps-`).
- **Documentación:** CU-REM-41, CU-REM-42 y CU-REM-69.
- **Marca en git:** `aviso-37` (sin subir).

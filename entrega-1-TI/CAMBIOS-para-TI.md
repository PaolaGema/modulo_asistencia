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

# Planillas · Guía para QA

Para Paola y Naihara, y para el Claude con el que armen los protocolos. **Si trabajan con Claude, pídanle que lea esta guía primero.**

## En un minuto

- **Qué se prueba: el sistema que desarrolló TI.** Israel les da el acceso y les dice qué partes ya están construidas. Prueben solo esas.
- **Este repositorio es la referencia.** La documentación dice qué tiene que hacer el sistema. El prototipo muestra cómo se comporta: si una regla no queda clara en el texto, se mira en el prototipo.
- **Es de solo lectura:** bajen el repositorio, pero no suban cambios. Sus protocolos y reportes van en su propia carpeta, fuera del repositorio.
- **El resultado esperado nunca se supone.** Sale de un caso de usuario, de los casos de prueba o del prototipo. Si no está en ninguno, es una duda para Israel, no un error del sistema.
- **Las reglas de ley las valida Fabiola**, la asesora en planillas. Lo que dice «pendiente de confirmar» todavía no está validado (sección 6).

---

## 1 · Qué hay en el repositorio

| Carpeta o archivo | Para qué les sirve |
|---|---|
| `documentacion-remuneracion/Casos-de-usuario-QA.md` | **La base de su trabajo.** Son 274 casos de usuario (`CU-REM-NN`), agrupados en 21 flujos (`FL-REM-N`), con escenarios «Dado que / Cuando / Entonces» y datos concretos. Arriba está el **mapa de flujos**. |
| `documentacion-remuneracion/Documentacion-Remuneracion.html` | Todo junto en un solo documento, con índice y buscador (tecla `/`): los PRD, los casos de usuario con filtros, el glosario y capturas animadas. Se abre en el navegador. |
| `documentacion-remuneracion/PRD Etapa 1/` y `PRD Etapa 2/` | Los requisitos, un documento por sección. Sirven cuando un caso de usuario no alcanza para saber qué esperar. |
| `documentacion-remuneracion/Parametros-de-Empresa-Remuneracion.md` | El detalle de la base del año y del salario mínimo, con su fuente legal. |
| `entrega-1-TI/NORMAS-para-TI.md` y `entrega-1-TI/normativa/` | **Qué norma respalda cada regla** (hora extra, aguinaldo, Gestora…), qué tan firme es ese respaldo y los textos oficiales. Sirve para saber qué resultado espera la ley en un protocolo. |
| `entrega-1-TI/LEEME-para-TI.md` | La guía que recibieron los devs: qué construyen en cada entrega y el contrato con la ficha (los campos que Planillas lee). |
| `entrega-1-TI/CAMBIOS-para-TI.md` | Lo que cambió después de la entrega 1, en avisos numerados. **Si el sistema hace algo distinto al caso de usuario, revisen primero si un aviso lo cambió.** |
| `entrega-1-TI/casos-de-prueba/` | **Los 12 casos de octubre de 2026**, con el resultado esperado al centavo: el JSON, el cálculo a mano por persona (HTML) y el Excel. |
| `QA/prueba-punta-a-punta/` | **La prueba de punta a punta** del 29/11: una empresa que llega con historia, 6 personas, de octubre a diciembre de 2026. Trae las altas, las 3 planillas, el biométrico, el aguinaldo, los retiros y el finiquito, el quinquenio, las vacaciones y los subsidios, con cada monto paso a paso. Se empieza por `0 · Empezar aquí.html`. |
| `src/` | El código del prototipo. El cálculo está en `src/data/remuneracion/` y `planilla.js` es el motor. |
| `herramientas/probar-*.mjs` | Las pruebas automáticas del motor (`node herramientas/probar-12-casos.mjs`). Sirven para sacar un resultado esperado que no esté escrito. |

---

## 2 · Cómo levantar el prototipo

```bash
npm install
npm run dev
```

Se abre en `http://localhost:5173/remuneracion`. Antes, en el menú lateral, carguen **Datos de la demo › Colaboradores para Remuneración**. Sin esto, la planilla sale vacía. La sección «Cómo preparar los datos de prueba», al principio de `Casos-de-usuario-QA.md`, explica qué cargar para cada flujo.

Todo vive en el navegador: los datos de la demo se borran si se limpia el navegador.

---

## 3 · Por dónde empezar

Este orden va de la base a lo que se apoya encima. Israel les confirma qué partes tiene hoy el sistema de TI.

| Orden | Flujos | Qué cubre |
|---|---|---|
| 1 | FL-REM-1 a 5 | Los parámetros, la ficha, generar y aprobar la planilla del mes, el cálculo y las salidas (planilla del Ministerio, Gestora, Caja). Es la entrega 1. |
| 2 | FL-REM-15 y 20 | Las novedades del mes (horas, faltas, licencia sin goce, atrasos) y el Excel del biométrico. |
| 3 | FL-REM-6, 7, 9 y 8 | Bonos, descuentos y préstamos, RC-IVA con el Formulario 110 y las boletas. |
| 4 | FL-REM-10, 11 y 12 | Los pagos anuales: aguinaldo, prima y retroactivo. |
| 5 | FL-REM-14, 16, 17, 18 y 19 | Aportes especiales (jubilados), vacaciones, retiros y finiquito, quinquenio y subsidios. |
| 6 | FL-REM-21 | La app del celular: Mis remuneraciones. |

FL-REM-13 quedó como historia, porque lo reemplazó FL-REM-19. Los casos «Pendiente» (CU-REM-23 a 27 y 168) todavía no tienen pantalla.

---

## 4 · De un caso de usuario a un protocolo

Cada **escenario** de un caso de usuario se vuelve uno o más **pasos de prueba** con datos concretos. Plantilla sugerida (cámbienla si quieren, pero que sea la misma para las dos):

> **PT-REM-NN · título corto**
> - **Caso de origen:** CU-REM-NN, escenario N (positivo, alternativo o excepción)
> - **Precondiciones:** qué tiene que estar cargado antes (parámetros, personas, meses aprobados)
> - **Datos:** los valores exactos que se cargan
> - **Pasos:** qué hace la persona que prueba, uno por línea
> - **Resultado esperado:** lo que tiene que mostrar el sistema, con **la fuente** (caso de usuario, caso de prueba o prototipo)
> - **Resultado obtenido:** lo que mostró el sistema de TI
> - **Estado:** Pasa · Falla · Bloqueado (no se pudo probar) · Observación
> - **Evidencia:** captura o video

### Un ejemplo hecho

> **PT-REM-01 · La hora extra se paga al doble**
> - **Caso de origen:** CU-REM-236 · Cargar las horas del mes, escenario 1 (positivo). Es la misma regla, con los datos de la prueba de punta a punta.
> - **Precondiciones:** Parámetros › Horas y faltas de fábrica (240 horas al mes, hora extra × 2). Alberto Quispe Mamani, carnet 9100102, haber básico Bs 3.800, en la planilla de noviembre de 2026 en borrador.
> - **Datos:** 6 horas extra.
> - **Pasos:** 1) Abrir la planilla de noviembre, paso Novedades. 2) Cargar 6 en «Hora extra» de Alberto. 3) Ir a Revisar y aprobar y abrir su fila.
> - **Resultado esperado:** Hora extra **Bs 190,00** (6 h × 3.800 ÷ 240 × 2). Suma al total ganado. Fuente: `QA/prueba-punta-a-punta/3 · Noviembre 2026.html`, Beto.
> - **Resultado obtenido:** …
> - **Estado:** …

---

## 5 · Los datos de prueba

- **Para el cálculo del mes:** los 12 casos de `entrega-1-TI/casos-de-prueba/`. Cubren el ingreso a mitad de mes, la antigüedad, los tramos del Solidario, el RC-IVA, el tope de 60 mínimos y la quincena.
- **Para el recorrido completo:** `QA/prueba-punta-a-punta/`. Cubre desde el alta hasta el finiquito, con lo que trae una empresa de antes de Souly.
- **Para la escala** (filtros, cientos de personas): la «Empresa grande de ejemplo» del prototipo.

**Los nombres y carnets son inventados.** No usen datos reales de clientes.

---

## 6 · Lo que no es un error

Repórtenlo como **observación**, no como falla:

- **Lo que dice «pendiente de confirmar».** Son supuestos que espera validar Fabiola. Los principales:
  - Aportes especiales: el patronal solidario y la provivienda vienen marcados, y el jubilado no paga riesgo profesional.
  - Subsidios: no se cubren los 3 primeros días también en maternidad; la lactancia empieza el mes del nacimiento, y ese mes no lleva prenatal; después del retiro hay hasta 2 entregas.
  - Vacaciones: 30 días desde la 10.ª gestión.
  - Finiquito: el RC-IVA de la vacación se calcula de fábrica con la planilla tributaria del mes.
- **El que tiene 65 o más y no está jubilado** sigue pagando el 12,71 % hasta que RRHH lo registre en Aportes especiales. Es una decisión de producto: a los 65 Souly solo avisa.
- **Lo que es solo del prototipo:** los botones violetas «Demo · …», «Datos de la demo», el aviso de falta de espacio del navegador y que no haya usuarios ni correos de verdad (sección 9 de `LEEME-para-TI.md`).
- **El aspecto visual.** El sistema de TI usa el diseño de producción. Se reporta si falta una función, un texto, un aviso o una regla, no si cambia un color o un margen. Si dudan, pregunten a Israel.
- **Un cambio que todavía no llegó a TI.** Si el caso de usuario dice una cosa y el sistema otra, revisen en `CAMBIOS-para-TI.md` si fue un aviso que TI todavía no construyó.

---

## 7 · Cómo reportar un hallazgo

> **Título:** qué falla, en una línea
> - **Caso y protocolo:** CU-REM-NN · PT-REM-NN
> - **Gravedad:** **Bloquea** (no se puede seguir) · **Cálculo** (un monto distinto al esperado) · **Regla** (permite o frena algo que no debería) · **Texto o diseño**
> - **Pasos para repetirlo**
> - **Esperado** (con la fuente) **y obtenido**
> - **Evidencia**

Un monto distinto **siempre es gravedad Cálculo**, aunque sea de un centavo. El motor redondea a 2 decimales en cada paso (`src/data/remuneracion/redondeo.js`), y el sistema tiene que dar lo mismo al centavo.

---

## 8 · Cómo trabajar con Claude

Pedidos que funcionan bien:

- «Lee `QA/LEEME-para-QA.md`. Después lee el flujo FL-REM-15 en `documentacion-remuneracion/Casos-de-usuario-QA.md` y arma los protocolos con la plantilla de la sección 4: uno por escenario, con datos concretos.»
- «Para el protocolo PT-REM-NN, saca el resultado esperado de los casos de prueba o del prototipo, y dime de dónde lo sacaste. Si no está escrito, corre la prueba del motor que corresponda en `herramientas/` o dime que hay que preguntarle a Israel.»
- «Con estos resultados (pego los del sistema), arma los reportes de la sección 7, solo de lo que falló.»

Que Claude **no invente montos esperados ni reglas.** Si un caso de usuario no dice qué esperar, eso es una pregunta para Israel.

---

## 9 · Siglas

| Sigla | Qué es |
|---|---|
| **CU-REM-NN** | Caso de usuario del módulo de Remuneración |
| **FL-REM-N** | Flujo: un grupo de casos de usuario |
| **PT-REM-NN** | Protocolo de prueba (propuesta para ustedes) |
| **PRD** | El documento de requisitos de cada parte |
| **OVT** | La Oficina Virtual del Ministerio de Trabajo: ahí se presenta la planilla de sueldos |
| **Gestora** | La Gestora Pública de la Seguridad Social: recibe los aportes de jubilación (12,71 % del trabajador) |
| **Aporte Solidario (ANS)** | El Aporte Nacional Solidario: 1,15 %, 5,74 % o 11,48 % sobre lo que pasa de Bs 13.000, 25.000 o 35.000 |
| **RC-IVA** | El impuesto que se retiene del sueldo (13 %) |
| **Formulario 110 (F-110)** | Las facturas que presenta el trabajador para bajar su RC-IVA. Se carga la casilla 693. |
| **UFV** | Unidad de Fomento a la Vivienda: actualiza el saldo a favor del RC-IVA |
| **SMN** | Salario mínimo nacional: Bs 3.300 en 2026 |
| **Caja** | La Caja de Salud (por ejemplo, la CNS): la empresa aporta el 10 % |
| **Quinquenio** | El pago de la indemnización cada 5 años, cuando la persona lo pide |
| **Finiquito** | Lo que se paga cuando la persona se va: indemnización, desahucio, aguinaldo, vacación |

Dudas: a Israel.

# Remuneración · Casos de usuario y escenarios para QA

**Para qué sirve.** Los flujos y escenarios que QA tiene que validar en el módulo de Remuneración. Se escribe a medida que cada caso aparece —en una decisión, una consulta a la especialista o una pantalla nueva— y no al final, para que ninguno se pierda.

**Formato.** El de la plantilla oficial de QA, el mismo de las reglas de Organización: **1 Información básica** y descripción · **2 Escenarios ágiles de ejecución** (Dado que / Cuando / Entonces / Y), rotulados como **camino feliz** o **excepción** · **3 Matriz de decisión**, solo cuando el resultado depende de varias variables · **4 Trazabilidad**.

**Estado de cada caso.** **Construido** quiere decir que ya se puede probar en el prototipo, en la versión que se indica. **Pendiente** quiere decir que el caso está definido pero la pantalla todavía no existe: queda escrito para no perderlo.

Autor de todos los casos: Israel (producto), redactados con Claude. Actualizado: 20/10/2026 (Etapa 2: bonos rediseñados, descuentos de la empresa —catálogo, tope del 20 %, préstamos, a una persona y anticipos— y la boleta de pago); 21/10/2026: a quién le toca un bono o descuento, con los niveles de Organización, tablas y la ventana para 1.000 personas; 22/10/2026: el RC-IVA con el Formulario 110, el saldo a favor y la UFV de cada planilla (FL-REM-9); 30/10/2026: el guardado de préstamos y descuentos (CU-REM-129 y 130); 03/11/2026: los anticipos —líquido pagable y a pagar, la quincena pagada y lo adelantado de más— (CU-REM-131 a 136); préstamos con interés y con aprobación (CU-REM-137 a 140); el espacio del navegador (CU-REM-141); 04/11/2026: la configuración de los descuentos de la empresa pasa de Parámetros a Descuentos › Configuración (CU-REM-142); 05/11/2026: la quincena, un dato en la ficha con dos puertas —«Sin quincena», «Aplicar a un grupo», «Subir Excel»— y el respaldo del préstamo después (CU-REM-143 a 146); 09/11/2026: el aguinaldo de Navidad —generar, los meses de antes de Souly, quién entra, el promedio, la configuración, aprobar y publicar, las salidas y Mis boletas— (CU-REM-157 a 166 y 168) y los filtros con varios valores en las salidas (CU-REM-167); 10/11/2026: la prima anual —generar, la bolsa y el mismo porcentaje, los retirados por motivo de retiro, quién entra, el promedio, el cálculo y su RC-IVA, la prima en el RC-IVA del mes de pago, aprobar, las salidas, reabrir, la segunda prima, la boleta, la configuración y la gestión sin utilidades— y la planilla interna con columnas a elegir, también en el aguinaldo (CU-REM-169 a 183); 11/11/2026: los pendientes de Descuentos —el número en el menú, la franja «Por resolver», adjuntar la autorización y «Resolver →» desde la planilla— (CU-REM-184 a 187) y el respaldo firmado protegido del error de dedo (CU-REM-189); desactivar o activar un bono o un descuento pide confirmar (CU-REM-190); salir del editor sin perder los cambios (CU-REM-191); solo mirando, «Sin cambios» (CU-REM-192); 13/11/2026: el retroactivo —los meses que se deben, quién recibe el incremento, cargar el decreto, los meses de antes de Souly, quién entra, el cálculo mes por mes, la Gestora y el Solidario, el RC-IVA, recalcular, aprobar, las salidas, la boleta, el haber nuevo a las fichas, presentado y reabrir, y el archivo de la OVT pendiente— (CU-REM-193 a 206 y 209), «Presentada en la OVT» de la prima con confirmación (CU-REM-207) y la planilla interna que dice si sale todo o lo filtrado (CU-REM-208); 15/11/2026: las correcciones de la revisión de los 35 casos con Fabiola (S14) —el mes en que no trabajaba, quien no figura en una planilla aprobada, el monto a repartir, el cierre en cualquier mes, los motivos 4 a 9, no retener el 13 % con el Formulario 110, el mes del retiro en el retroactivo, quien ya recibió un incremento mayor y el aviso del mes de pago— (CU-REM-210 a 218) y la licencia sin goce, pendiente (CU-REM-219); 16/11/2026: los subsidios —bajas médicas, planilla de incapacidad, saldo con la Caja, subsidios de maternidad y la marca en sueldos— (CU-REM-220 a 230). 24 y 25/11/2026: ajustes de la revisión antes del envío a TI (CU-REM-258 a 266: el desglose de Subsidios, confirmar lo que mueve plata con un clic, el aguinaldo «Ya se pagó», el mes futuro, la alerta del mínimo, la vacación programada y los retiros y bajas en todos los cálculos). 26/11/2026: el saldo a favor del RC-IVA en el encabezado de la boleta, a elección de la empresa (CU-REM-267); la app del celular, Zona HR › Mis remuneraciones (CU-REM-268 a 273), con Mis vacaciones y Mis préstamos y anticipos (CU-REM-274 y 275). 05/12/2026: Vacaciones reestructuradas (aviso 23) —el submenú de pantallas completas, solicitudes desde el celular con la papeleta y la cadena de aprobación, programación y por lote, todas las vacaciones, siete reportes con descarga, la configuración A a E, pedir, cancelar y confirmar desde la app y el vencimiento— (CU-REM-276 a 287). 08/12/2026: a quién le toca desde un Excel (aviso 24) —armar la plantilla con listas desplegables, subir un Excel propio y decir qué es cada columna, revisar y corregir contra Organización, el CI de otra persona, reemplazar o sumar con deshacer, la lista fija en el bono y en el descuento— (CU-REM-288 a 294). 08/12/2026: finiquito y quinquenio con flujos mejorados (aviso 25) —registrar en página entera con «Así quedaría», las revisiones nuevas, el finiquito ordenado como el formulario, el préstamo con autorización, la cadena de aprobación, el formulario del Ministerio en Excel y PDF, la carpeta, el pago, el visado, el plazo y las versiones, la OVT y la Gestora con el retiro, el quinquenio en página entera con el adelanto de menos de 5 años, Mi quinquenio en la app y los reportes de indemnización— (CU-REM-295 a 306). 11/12/2026: vacaciones, ajustes de la revisión (aviso 26) —la escala configurable, el calendario de feriados y quién los marca, los feriados al revisar una solicitud, «Mis días disponibles» y los feriados en el celular, el número de papeleta en todas las vacaciones y quiénes faltan en el plan— (CU-REM-307 a 312). 15/12/2026: finiquito y quinquenio, la revisión de Israel (aviso 28) —el último día cuenta y los 90 días como diga la empresa, el líquido «estimado» en la lista, el desahucio a elección de RRHH, las fechas al revés, la Configuración de retiros y quinquenios protegida, la vacación redondeada o exacta, el bono de antigüedad prorrateado de fábrica, la provisión y los quinquenios en camino, y el aviso de vacación acumulada desde 1 gestión— (CU-REM-319 a 327). 16/12/2026: el aporte a la Gestora con cada componente redondeado por separado, como lo construyó TI (aviso 29, CU-REM-328). 17/12/2026: los préstamos que vienen de antes de Souly, por lo que falta y numerados desde las cuotas ya pagadas (aviso 30, CU-REM-329).

---

## Cómo preparar los datos de prueba

1. En el menú de la izquierda, abajo: **Datos de la demo › «Colaboradores para Remuneración»**. Carga siete colaboradores con la ficha completa y, si falta, la estructura de ejemplo de Organización.
2. Ir a **Remuneración › Planilla de sueldos › Planillas** y generar la planilla del mes. **Para poder aprobarla** (desde el 22/10/2026), cargar antes en **Parámetros › RC-IVA** la UFV del último día del mes anterior y la del último día del mes; en la demo pueden ser inventadas (por ejemplo 3,32800 y 3,33450).
3. **Para probar a escala** (filtros de las tablas, criterios de Organización con cientos de personas, «Elegir las N que coinciden», páginas): **Datos de la demo › «Empresa grande de ejemplo»**. Carga los siete casos y 93 personas inventadas (100 en total; eran 333 hasta el 03/11/2026, cuando se redujo para que la demo entre en el espacio del navegador), con organigrama completo: un **Gerente de Ventas** con un **Supervisor de Ventas** por regional (Oriente, Occidente, Valles), visitadores médicos y ejecutivos institucionales; un **Jefe de Farmacia** con químicos, auxiliares, cajeros y vendedores en cada una de las 9 sucursales; un **Supervisor de Almacén** con operarios, choferes y repartidores en los depósitos Central y El Alto. Unidades nuevas: Atención en Farmacias y Logística (en Operaciones), Visita Médica y Ventas Institucionales (en Ventas). Fichas completas para la planilla; un 8 % sin correo personal. Ejemplo de la historia CU-REM-91 con estos datos: «Occidente» + «Sucursal Sopocachi» + «Ventas», excluyendo al Supervisor de Ventas de Occidente.

| Id | Persona | Qué prueba | Datos clave |
|---|---|---|---|
| 70 | **Ximena Gutiérrez Choque** | Ingreso a mitad de mes | Analista de Nóminas · haber Bs 7.600 · ingresó el **15/10/2026** · Occidente › Sucursal Sopocachi · Institucional · Finanzas · OVT 001 · Gestora 01 |
| 71 | **Hernán Salazar Vargas** | Sueldo alto y mucha antigüedad | Gerente de Operaciones · haber Bs 38.500 · ingresó el 01/03/2004 (22 años) · Oriente › Casa Matriz Equipetrol · Distribución · Operaciones · OVT 002 · Gestora 02 |
| 72 | **Mario Quiroga Arce** | Jubilado que sigue trabajando | Asesor Contable · haber Bs 6.500 · 16 años · **jubilado, no aporta a la Gestora** · Occidente › Sucursal Sopocachi · OVT 001 |
| 73 | **Lucía Fernández Romero** | Extranjera con pasaporte, contrato a plazo fijo | Gerente de Marca · haber Bs 14.500 · argentina · ingresó el 01/02/2026 · Oriente › Casa Matriz Equipetrol · Farmacias · OVT 002 |
| 74 | **Rubén Condori Mamani** | Obrero con discapacidad, cerca del mínimo | Operario de Almacén · haber Bs 3.500 · 7 años · Occidente › Sucursal 16 de Julio › Depósito El Alto · OVT 010 |
| 75 | **Daniela Rocha Claros** | Sucursal en Cochabamba | Visitadora Médica · haber Bs 5.800 · 4 años · Valles › Sucursal El Prado · Farmacias · Ventas · OVT 003 · Gestora 03 |
| 76 | **Andrés Montenegro Lagos** | Gana más que el tope de aportes | Gerente General · haber Bs 250.000 · chileno, con pasaporte · ingresó el 01/03/2025 (sin bono) · Oriente › Casa Matriz Equipetrol · Institucional · Dirección General · OVT 002 · Gestora 02 |

4. **Para probar la prima** (desde el 10/11/2026): con octubre y noviembre de 2026 aprobados, cargar la UFV del 31/12/2026, aprobar diciembre y generar enero de 2027 (el mes de pago). En Pagos anuales › Prima › Generar: «Demo · agregar tres retirados de 2026 (Pablo, Sofía y Tomás)» —Pablo, retirado el 30/06 por el motivo 1, Bs 6.000; Sofía, el 15/08 por el 7, Bs 5.000; Tomás, obrero, el 31/07 sin motivo, Bs 4.200— y «Demo · llenar con el haber de la ficha» para sus meses de antes de Souly. Con la empresa grande y 1.000.000 de utilidad sale el 31,54 %. Los números del HTML (76,58 %, Lucía 10.178,76) están en las pruebas automáticas: `node herramientas/probar-prima.mjs`.
5. **Para probar el retroactivo** (desde el 13/11/2026): con los datos del punto 4 —octubre y noviembre aprobados con los siete casos, diciembre con la empresa grande— y enero de 2027 generado como mes de pago. En Pagos anuales › Retroactivo › Configuración, quitar el incremento a Hernán, Lucía y Andrés (buscar «gerente», «Quitarles el incremento», volver a marcar a Óscar). Cargar el decreto de 2026: mínimo **3.500**, **5 %**, rige **septiembre de 2026**, se paga desde **enero de 2027**, límite 31/03/2027, todos los de la gestión, mes de pago enero de 2027; «Demo · llenar con el haber de la ficha» para septiembre. Para el retirado, dar de baja a Álvaro Apaza Gutiérrez con fecha 20/09/2026 (en la demo, a mano en sus datos) y recalcular. Los casos de Fabiola (Mario 2.116, Fernando 873, Valeria 506,67, Lucía 2.900) están en las pruebas automáticas: `node herramientas/probar-retroactivo.mjs`.
6. **Para probar los subsidios** (desde el 16/11/2026): con los «Colaboradores para Remuneración» cargados, en Subsidios › Bajas médicas, «Demo · cargar los ejemplos del HTML»: cinco bajas (Daniela 03/11 al 16/11; Rubén 10/11 al 12/11 y 25/11 al 10/12; Ximena, maternidad, 01/12 al 28/02; Hernán, accidente, 05/11 al 20/11) y el embarazo de Daniela (5.º mes desde el 01/12/2026, parto el 15/04/2027). Para la marca en sueldos, la planilla de febrero de 2027 en borrador (Ximena).

Parámetros con los que se calculan los resultados de este documento: salario mínimo **Bs 3.300** · año de 360 días · mes de 30 días · Gestora **12,71 %** · Aporte Nacional Solidario 1,15 / 5,74 / 11,48 % sobre lo que pasa de Bs 13.000 / 25.000 / 35.000 · tope de **60 salarios mínimos**, solo sobre la renta de vejez y la comisión de la Gestora · RC-IVA 13 %.

---

## Mapa de flujos

| Flujo | Qué cubre | Casos |
|---|---|---|
| **FL-REM-1** · Configurar los parámetros | Lo que la empresa configura una vez | CU-REM-01 a 05, 28, 31, 35, 58 a 62 y 330 a 334 |
| **FL-REM-2** · Mantener la ficha para la planilla | Los datos de cada persona que la planilla lee | CU-REM-06 a 08 |
| **FL-REM-3** · Generar y aprobar la planilla del mes | Los meses, sus pasos y sus estados; recalcular, anular, la bitácora y la aprobación por pasos; las presentaciones y reabrir una planilla aprobada | CU-REM-09 a 13, 29, 32 a 34, 36 y 150 a 153 · ajustes del 24-25/11: CU-REM-262 y 266 |
| **FL-REM-4** · El cálculo | Lo que la planilla calcula para cada persona | CU-REM-14 a 19 y 328 |
| **FL-REM-5** · Revisar y sacar la planilla | La planilla desglosada, los filtros y las salidas | CU-REM-20 a 22, 30, 37 a 40, 78, 79 y 167 · ajustes del 24-25/11: CU-REM-263 |
| **FL-REM-6** · Bonos de la empresa (Etapa 2) | El catálogo, crear y asignar bonos, la carga mensual de los variables, quién los carga y aprueba, y cómo llegan a la planilla | CU-REM-41 a 52, 63 a 67, 91 a 97 y 288 a 294 (desde un Excel) |
| **FL-REM-7** · Descuentos de la empresa y anticipos (Etapa 2) | El catálogo y sus categorías, el tope y su orden, la carga mensual de los variables, los préstamos, los descuentos a una persona, la quincena y los anticipos puntuales, y cómo llegan a la planilla y a las descargas | CU-REM-68 a 77, 91 a 97 (a quién le toca), 129 y 130 (el guardado), 131 a 140 y 142 (la configuración en su menú), 143 a 146 (la quincena en lote y el respaldo del préstamo), 184 a 187 (lo que falta resolver), 189 a 192 (el respaldo, desactivar, salir y «Sin cambios», protegidos del error de dedo), 288 a 294 (a quién le toca desde un Excel), 329 (los préstamos que vienen de antes de Souly) |
| **FL-REM-8** · Boletas de pago (Etapa 2) | Las boletas del mes, publicar y avisar, cuándo se publican, una boleta, por persona, la configuración, Mis boletas e imprimir; las boletas al reabrir la planilla; el QR para verificarlas | CU-REM-80 a 87, 153 a 156 · 26/11: CU-REM-267 |
| **FL-REM-9** · RC-IVA y Formulario 110 (Etapa 2) | El registro del formulario por mes (lo sube el trabajador o lo carga RRHH, se verifica), pedirlo, subir la casilla 693 desde Excel, el saldo a favor con la UFV inicial y final, los saldos iniciales, la configuración, Mi RC-IVA, la tributaria y la boleta | CU-REM-98 a 108, 147 y 148 |
| **FL-REM-10** · Aguinaldo de Navidad (Pagos anuales) | Generar con noviembre aprobada, los meses de antes de Souly, quién entra, el promedio y el mes en que no trabajaba, la configuración, recalcular, aprobar y cuándo se publican las boletas, las salidas y la boleta en Mis boletas | CU-REM-157 a 166, 210 y 211 · ajustes del 24-25/11: CU-REM-265 |
| **FL-REM-11** · Prima anual (Pagos anuales) | Generar con el cierre aprobado, la utilidad, el mes de pago y los retirados por motivo; quién entra, el promedio, el cálculo y el RC-IVA; la prima en el RC-IVA del mes de pago; aprobar, las salidas y la OVT fija, la planilla interna a elegir (también el aguinaldo), reabrir, la segunda prima, la boleta, la configuración y sin utilidades | CU-REM-169 a 183, 211 a 215 · ajustes del 24-25/11: CU-REM-265 |
| **FL-REM-12** · Retroactivo (Pagos anuales) | Los meses que se deben, la Configuración (quién recibe el incremento), cargar el decreto, los meses de antes de Souly, quién entra, el cálculo mes por mes, la Gestora y el Solidario, el RC-IVA, recalcular, aprobar, las salidas, la boleta, el haber nuevo a las fichas, presentado en la OVT y reabrir | CU-REM-193 a 206, 209, 211 y 215 a 218 · ajustes del 24-25/11: CU-REM-265 |
| **FL-REM-13** · Subsidios *(reemplazado por FL-REM-19 el 23/11; queda como historia)* | Las bajas médicas (registrar, el cálculo de lo que devuelve la Caja, el seguimiento, la planilla de incapacidad y el saldo con la Caja), los subsidios de maternidad (embarazo, nacimiento, natalidad, lactancia, entregas del mes y sepelio), la configuración, «Por resolver» y la marca en la planilla de sueldos | CU-REM-220 a 230 |
| **FL-REM-14** · Aportes especiales | Jubilados y mayores de 65: quién paga qué parte de la Gestora, los avisos, editar y quitar, y cómo llega a la planilla | CU-REM-231 a 235 · aviso 27: CU-REM-314 a 318 |
| **FL-REM-15** · Novedades del mes | Horas, faltas, licencia sin goce y atrasos: la carga, el cálculo, Parámetros › Horas y faltas, la OVT y la boleta | CU-REM-236 a 239 |
| **FL-REM-16** · Vacaciones | El saldo de cada persona, el kárdex por gestión, registrar y ajustar, el saldo inicial y la configuración; desde el 05/12 (aviso 23), un submenú de pantallas completas: solicitudes, papeleta, programación y por lote, todas las vacaciones, reportes y la configuración A a E | CU-REM-240 a 243 · ajustes del 24-25/11: CU-REM-264 · aviso 23: CU-REM-276 a 285 y 287 · aviso 26: CU-REM-307 a 309 y 311 a 313 · aviso 28: CU-REM-327 |
| **FL-REM-17** · Retiros y finiquito | El aviso y lo que Souly revisa, la planilla del mes del retiro, el finiquito cuenta por cuenta, aprobar y pagar, la configuración; desde el 08/12 (aviso 25), los nueve pasos: registrar en página entera, el finiquito como el formulario, la cadena, el formulario del Ministerio, la carpeta, el pago, el visado, el plazo y las versiones | CU-REM-244 a 248 · ajustes del 24-25/11: CU-REM-260, 261 y 265 · aviso 25: CU-REM-295 a 304 · aviso 28: CU-REM-319 a 325 |
| **FL-REM-18** · Quinquenio | Registrar la carta, adelantos y cobrados antes de Souly, quién ya puede pedirlo, aprobar y pagar; desde el 08/12 (aviso 25), página entera, la cadena, el formulario, el adelanto de menos de 5 años, Mi quinquenio en la app y los reportes | CU-REM-249 a 251 · aviso 25: CU-REM-305 y 306 · aviso 28: CU-REM-326 |
| **FL-REM-19** · Subsidios de maternidad (rehecho) y bajas médicas | Un caso por embarazo con su línea de tiempo, el control prenatal, los Bs 2.000, el retiro, la pérdida y el sepelio; las bajas como registro simple | CU-REM-252 a 255 (reemplazan a CU-REM-220 a 229) · ajustes del 24-25/11: CU-REM-258 y 259 |
| **FL-REM-20** · Archivo de novedades | Configurar el formato del Excel del biométrico y subirlo en Novedades | CU-REM-256 y 257 |
| **FL-REM-21** · La app del celular: Mis remuneraciones | Zona HR › Mis remuneraciones: la entrada con la última boleta, Mis boletas, la boleta con compartir y descargar, Mi RC-IVA y subir el Formulario 110 desde el teléfono, Mis vacaciones y Mis préstamos y anticipos; desde el 05/12, pedir, cancelar y confirmar vacaciones | CU-REM-268 a 275 y 286 · aviso 26: CU-REM-310 |
| **Pendientes** | Casos definidos que todavía no tienen pantalla | CU-REM-23 a 27 y 168 |

---

# FL-REM-1 · Configurar los parámetros

## CU-REM-01 · Los parámetros se agrupan en pestañas y conservan su historial

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-01 | FL-REM-1 | Remuneración › Parámetros (las nueve carpetas) | Construido · versión `f98d63d` | Propuesta D del menú, 05/10/2026 |

**Descripción general.** Parámetros es una sola entrada del menú, con nueve carpetas desde el 24/12/2026: Generales, Bonos, Descuentos, Aportes, Horas y faltas, Novedades, RC-IVA, Entidades y Aprobación (CU-REM-330). Cada valor de ley —salario mínimo, escala del bono, tasas de la Gestora, tramos del Solidario, tope, aportes patronales, alícuota del RC-IVA, UFV— se carga con su **fecha de vigencia**: un valor nuevo no pisa al anterior, que queda vigente hasta el día antes.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ir a un grupo de parámetros**
- **Dado que** el usuario está en Remuneración
- **Cuando** entra a Parámetros y toca la pestaña «Bonos»
- **Entonces** ve la base del bono y la escala de antigüedad
- **Y** la dirección de la página cambia a `/remuneracion/parametros/bonos`

**Escenario 2 · Camino feliz · Una dirección vieja sigue funcionando**
- **Dado que** alguien guardó el enlace `/remuneracion/bonos`
- **Cuando** lo abre
- **Entonces** el sistema lo lleva a Parámetros › Bonos

**Escenario 3 · Camino feliz · Un salario mínimo nuevo no pisa al anterior**
- **Dado que** el salario mínimo vigente es Bs 3.300 desde el 01/01/2026
- **Cuando** el usuario carga Bs 3.500 desde el 01/05/2027
- **Entonces** las planillas hasta abril de 2027 se calculan con Bs 3.300
- **Y** desde mayo de 2027, con Bs 3.500

**Escenario 4 · Camino feliz · El total de la Gestora se calcula**
- **Dado que** los componentes son 10 % + 1,71 % + 0,5 % + 0,5 %
- **Cuando** el usuario mira la tarjeta de la Gestora
- **Entonces** ve el total de 12,71 %, que no se puede editar: solo se editan los componentes

**4 · Trazabilidad**
Requisitos: parámetros de empresa de la Etapa 1 · Documento: `Parametros-de-Empresa-Remuneracion.md` · Ticket: pendiente.

---

## CU-REM-02 · El tope de 60 salarios mínimos alcanza solo a dos componentes de la Gestora

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-02 | FL-REM-1 y FL-REM-4 | Parámetros › Descuentos › Aporte a la Gestora y Tope de la base de aportes | Construido · versión `400e442` | Reunión con la especialista del 05/10/2026, confirmado por la Gestora en vivo |

**Descripción general.** Quien gana por encima de 60 salarios mínimos (Bs 198.000) aporta sobre el tope y no sobre lo que ganó, **pero solo en dos componentes de la Gestora**: la renta de vejez (10 %) y la comisión (0,5 %). El riesgo común (1,71 %), el aporte solidario del asegurado (0,5 %) y el Aporte Nacional Solidario se calculan sobre **todo** el total ganado. Qué componente lleva tope es una marca de cada uno, editable en Parámetros con su fecha de vigencia.

> Corrige la versión anterior de este caso, que aplicaba el tope a todo el 12,71 % y también al Aporte Nacional Solidario.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cada componente de la Gestora sobre su base**
- **Dado que** Andrés tiene un total ganado de Bs 250.000
- **Cuando** se calcula su planilla
- **Entonces** la renta de vejez es 198.000 × 10 % = **Bs 19.800,00** y la comisión 198.000 × 0,5 % = **Bs 990,00**
- **Y** el riesgo común es 250.000 × 1,71 % = **Bs 4.275,00** y el aporte solidario del asegurado 250.000 × 0,5 % = **Bs 1.250,00**
- **Y** el aporte a la Gestora es **Bs 26.315,00** (con el tope sobre todo el 12,71 % habría sido Bs 25.165,80)

**Escenario 2 · Camino feliz · El Aporte Nacional Solidario no tiene tope**
- **Dado que** Andrés gana Bs 250.000
- **Cuando** se calcula su Aporte Nacional Solidario
- **Entonces** los tramos se aplican sobre Bs 250.000: 237.000 × 1,15 % + 225.000 × 5,74 % + 215.000 × 11,48 % = **Bs 40.322,50**
- **Y** la boleta queda: RC-IVA **Bs 22.550,13** · líquido **Bs 160.812,37**

**Escenario 3 · Camino feliz · Debajo del tope no cambia nada**
- **Dado que** Hernán tiene un total ganado de Bs 42.658
- **Cuando** se calcula su planilla
- **Entonces** los cuatro componentes se calculan sobre Bs 42.658 y la Gestora es **Bs 5.421,83**, igual que antes
- **Y** la fórmula de la renta de vejez dice «lleva tope, no lo alcanza»

**Escenario 4 · Camino feliz · La planilla desglosada explica cada base**
- **Dado que** la planilla está en el paso Revisar, vista Desglose
- **Cuando** se toca una celda de un componente de la Gestora de Andrés
- **Entonces** la barra de fórmula muestra la base usada y si lleva tope (por ejemplo «198.000,00 × 10 % = 19.800,00 · con tope: 60 mínimos»)

**Escenario 5 · Camino feliz · Cambiar a qué componentes alcanza el tope**
- **Dado que** la norma cambia y otro componente pasa a llevar tope
- **Cuando** en Parámetros › Descuentos se actualizan los componentes, se marca «Con tope» y se pone la fecha desde la que rige
- **Entonces** las planillas desde esa fecha usan la marca nueva, y las anteriores siguen con la que regía
- **Y** la tarjeta del tope dice a qué componentes alcanza, leído de esas marcas

**Escenario 6 · Camino feliz · El tope sigue al salario mínimo**
- **Dado que** el tope es de 60 salarios mínimos
- **Cuando** el salario mínimo sube
- **Entonces** el monto del tope sube solo, sin que nadie lo edite

**Escenario 7 · Excepción · Planilla aprobada antes del cambio**
- **Dado que** una planilla se aprobó antes de esta corrección
- **Cuando** se abre
- **Entonces** se ve tal como se aprobó, con el tope sobre todo el 12,71 %, y la fórmula lo aclara

**4 · Trazabilidad**
Verificación del libro: V27, reabierta y cerrada de nuevo el 06/10/2026 · Fuente: reunión con la especialista del 05/10/2026 (transcripción en la BANDEJA), que corrige la respuesta anterior (F26) · Queda resuelto que en la columna «sin considerar tope» de la declaración del Solidario va lo que realmente ganó.

---

## CU-REM-31 · Los aportes patronales se configuran y se ven en la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-31 | FL-REM-1 y FL-REM-4 | Parámetros › Aportes patronales · Planilla del mes › Revisar | Construido · versión `0af547a` | Reunión con la especialista del 05/10/2026 y pedido de Israel del 06/10/2026 |

**Descripción general.** Lo que paga la empresa por cada trabajador, aparte de su sueldo: el aporte a la Caja de Salud (10 %) y el aporte patronal a la Gestora (7,21 %, en tres componentes: riesgo profesional 1,71 %, provivienda 2 % y aporte patronal solidario 3,5 %). Se editan como los descuentos, con fecha de vigencia, y la Gestora patronal por componentes con su marca de tope. **No tocan el líquido pagable.** Si el tope de 60 salarios mínimos alcanza a estos aportes está sin confirmar: hoy van sin tope.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La pestaña**
- **Dado que** el usuario está en Remuneración › Parámetros
- **Cuando** toca la pestaña «Aportes patronales»
- **Entonces** ve la tarjeta de la Caja de Salud con 10 % y la de la Gestora patronal con 7,21 %, la suma de 1,71 % + 2 % + 3,5 %
- **Y** los tres componentes dicen «Sin tope»
- **Y** la dirección es `/remuneracion/parametros/aportes-patronales`

**Escenario 2 · Camino feliz · En la planilla, sin tocar el líquido**
- **Dado que** la planilla de octubre de 2026 tiene los siete casos de prueba
- **Cuando** se mira el grupo «Aportes patronales» en la planilla desglosada
- **Entonces** Hernán (total ganado Bs 42.658) tiene Caja **Bs 4.265,80** y Gestora patronal 729,45 + 853,16 + 1.493,03 = **Bs 3.075,64**
- **Y** Andrés (Bs 250.000) tiene Caja **Bs 25.000,00** y Gestora patronal 4.275,00 + 5.000,00 + 8.750,00 = **Bs 18.025,00**
- **Y** los totales de la planilla son Caja **Bs 33.196,13** y Gestora patronal **Bs 23.223,08**
- **Y** el líquido de cada persona es el mismo que antes (total **Bs 227.739,89**)

**Escenario 3 · Camino feliz · Cambiar la tasa de la Caja**
- **Dado que** la Caja de Salud está en 10 %
- **Cuando** el usuario toca «Cambiar la tasa», pone 11 % desde el 01/01/2027 y guarda
- **Entonces** las planillas desde enero de 2027 usan el 11 %, y las anteriores el 10 %
- **Y** la columna «Aporte caja de salud» de la planilla del Ministerio de esos meses sale con el 11 %

**Escenario 4 · Camino feliz · Cambiar un componente de la Gestora patronal**
- **Dado que** el aporte patronal solidario está en 3,5 %
- **Cuando** el usuario toca «Actualizar los componentes», lo cambia, pone la fecha y guarda
- **Entonces** el total se recalcula solo y rige desde esa fecha

**Escenario 5 · Camino feliz · Marcar un componente con tope**
- **Dado que** la especialista confirma que un componente patronal lleva el tope de 60 salarios mínimos
- **Cuando** el usuario lo marca «Con tope» al actualizar los componentes, con su fecha
- **Entonces** para Andrés ese componente se calcula sobre Bs 198.000 en vez de Bs 250.000

**Escenario 6 · Excepción · Quien no aporta a la Gestora**
- **Dado que** Mario es jubilado y no aporta a la Gestora
- **Cuando** se calcula su planilla
- **Entonces** tiene aporte a la Caja (Bs 986,60) pero no aporte patronal a la Gestora
- **Y** la fórmula de la celda aclara que es un supuesto

**Escenario 7 · Excepción · Fecha anterior a la vigente**
- **Dado que** el usuario está cambiando una tasa
- **Cuando** pone una fecha igual o anterior a la de la tasa vigente
- **Entonces** no se puede guardar y la pantalla dice desde qué fecha tiene que ser

**4 · Trazabilidad**
Libro: RN-18 (Caja, comprobada contra F10) y RN-19 (Gestora patronal, 7,21 % por componentes, F17) · Pendientes: si el tope de 60 salarios mínimos alcanza a los aportes patronales (preguntado a la especialista el 06/10/2026); el solidario minero (2 % → 2,30 %), que se deja para después; el reporte de costo empleador.

---

## CU-REM-03 · Sucursales ante el Ministerio de Trabajo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-03 | FL-REM-1 | Parámetros › Entidades › Ministerio de Trabajo · sucursales | Construido · versión `e387dc8` (confirmación y «Deshacer» desde `fed25e7`, 13/11/2026) | Decisión de Israel, 05/10/2026 |

**Descripción general.** La tabla tiene **nombre, código y estado**, más una columna informativa con cuántas fichas usan cada sucursal. Es la lista de la que la ficha elige la «Sucursal OVT», y ese código es el que va a la columna «Sucursal» de la planilla del Ministerio. Se edita entera: «Editar sucursales», y después «Guardar» o «Descartar».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Agregar una sucursal**
- **Dado que** la tabla tiene La Paz 001, Santa Cruz 002, Cochabamba 003 y El Alto 010
- **Cuando** el usuario toca «Editar sucursales», «Añadir sucursal», escribe «Tarija» y «004» y guarda
- **Entonces** Tarija aparece en la tabla como activa, con «—» en fichas
- **Y** desde ese momento se ofrece en la «Sucursal OVT» de la ficha

**Escenario 2 · Excepción · Código repetido**
- **Dado que** ya existe la sucursal con código 002
- **Cuando** el usuario carga otra sucursal con código 002
- **Entonces** el sistema no deja guardar
- **Y** avisa: «El código 002 está repetido: cada sucursal lleva el suyo»

**Escenario 3 · Excepción · Código o nombre vacío**
- **Dado que** el usuario está editando la tabla
- **Cuando** deja una fila sin código o sin nombre
- **Entonces** el sistema no deja guardar y avisa qué falta, de a un aviso por vez

**Escenario 4 · Excepción · Una sucursal en uso no se quita**
- **Dado que** La Paz 001 está en la ficha de 2 personas
- **Cuando** el usuario edita la tabla
- **Entonces** La Paz no tiene el botón de quitar
- **Y** la forma de dejar de usarla es inactivarla

**Escenario 5 · Camino feliz · Una sucursal inactiva no se ofrece**
- **Dado que** el usuario inactivó El Alto 010
- **Cuando** abre la ficha de un colaborador
- **Entonces** «Sucursal OVT» no ofrece El Alto
- **Y** quien ya la tenía la sigue mostrando en la planilla, con la celda en ámbar y el aviso «Esa sucursal está inactiva»

**Escenario 6 · Camino feliz · Renombrar actualiza las fichas**
- **Dado que** Hernán y Lucía tienen «002 · Santa Cruz» en su ficha
- **Cuando** el usuario renombra la sucursal 002 a «Santa Cruz · Equipetrol» y guarda
- **Entonces** las fichas de Hernán y Lucía pasan a decir «002 · Santa Cruz · Equipetrol»

**Escenario 7 · Excepción · Cambiar algo que ya usan personas pide confirmar** *(desde el 13/11/2026, prueba por capas; vale igual para cajas y Gestora, CU-REM-04 y 05)*
- **Dado que** La Paz 001 está en la ficha de 2 personas
- **Cuando** el usuario le cambia el código a 011, el nombre o el estado, y toca «Guardar»
- **Entonces** se abre «Guardar los cambios de Ministerio de Trabajo» con lo que cambia y a cuántas personas toca: «La Paz: código 001 → 011 · 2 personas»
- **Y** dice que se actualiza su ficha, que las planillas que se generen o recalculen desde ahora lo llevan y que las aprobadas no cambian
- **Y** con «Seguir editando» vuelve a la tabla sin guardar; con «Guardar» guarda y aparece «Guardado: cambió La Paz» con **«Deshacer»**, que devuelve la tabla y las fichas como estaban
- **Y** un cambio en una fila que nadie usa se guarda sin preguntar

**4 · Trazabilidad**
Columna de la planilla del Ministerio: «Sucursal o ubicación adicional» (libro, D-01b: el código lo pone la empresa) · Campo de la ficha: Sucursal OVT (3.55) · Ticket: pendiente.

---

## CU-REM-04 · Cajas de salud

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-04 | FL-REM-1 | Parámetros › Entidades › Caja de Salud · cajas | Construido · versión `7bc7556` | Decisión de Israel, 05/10/2026 |

**Descripción general.** La tabla trae las **nueve cajas del instructivo del Ministerio**, con sus códigos del 1 al 9. La empresa **activa las que usa**, y solo esas se ofrecen en la «Caja de salud» de la ficha. Arranca con la Caja Nacional de Salud activa. Funciona igual que CU-REM-03: no deja códigos vacíos ni repetidos, una caja en uso se inactiva en vez de quitarse, y renombrarla actualiza las fichas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Activar una caja**
- **Dado que** solo la Caja Nacional está activa
- **Cuando** el usuario activa la Caja Petrolera (código 2) y guarda
- **Entonces** la ficha ofrece «1 · Caja Nacional de Salud (C.N.S.)» y «2 · Caja Petrolera de Salud (C.P.S.)»

**Escenario 2 · Camino feliz · El código llega a la planilla**
- **Dado que** Hernán tiene «1 · Caja Nacional de Salud (C.N.S.)» en su ficha
- **Cuando** se revisa la planilla en la vista «Formato Ministerio»
- **Entonces** la columna «Caja de salud» muestra «1 · Caja Nacional de Salud (C.N.S.)»

**Escenario 3 · Camino feliz · No aplica caja**
- **Dado que** en la ficha de una persona «¿Aplica caja de salud?» dice No
- **Cuando** se revisa la planilla
- **Entonces** su celda «Caja de salud» queda vacía, con la explicación «No aplica caja de salud»

**4 · Trazabilidad**
Columna de la planilla del Ministerio: «Caja de salud» · Catálogo: instructivo del Ministerio (F20) · Campo de la ficha: Caja de salud (3.50).

---

## CU-REM-05 · Sucursales de la Gestora

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-05 | FL-REM-1 | Parámetros › Entidades › Gestora · sucursales | Construido · versión `183fcc9` | Decisión de Israel, 05/10/2026 |

**Descripción general.** La misma tabla que CU-REM-03, para las oficinas de la Gestora. Alimenta la «Sucursal Gestora» de la ficha. No va a la planilla del Ministerio; es para la declaración de pensiones. **Los códigos de arranque (01, 02, 03) son de ejemplo.**

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un valor viejo, sin código, se sigue leyendo**
- **Dado que** una ficha guardada antes de esta tabla dice «La Paz», sin código
- **Cuando** se revisa la planilla
- **Entonces** la columna «Sucursal Gestora» la reconoce por el nombre y muestra «01 · La Paz»
- **Y** la primera vez que se guarda la tabla de la Gestora, la ficha pasa a decir «01 · La Paz»

**Escenario 2 · Camino feliz · Quien no aporta**
- **Dado que** Mario es jubilado y no aporta a la Gestora
- **Cuando** se revisa la planilla
- **Entonces** su celda «Sucursal Gestora» queda vacía, con la explicación «No aporta a la Gestora»

**4 · Trazabilidad**
Campo de la ficha: Sucursal Gestora (3.46) · Pendiente: la codificación real de la Gestora.

---

## CU-REM-28 · La clasificación laboral es de la empresa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-28 | FL-REM-1 | Parámetros › Generales › Clasificación laboral de la empresa | Construido · versión `69b4c0c` | Especialista (julio y 12/09/2026) · decisión de Israel, 05/10/2026 |

**Descripción general.** La planilla del Ministerio tiene una columna «Clasificación laboral» con un catálogo oficial de diez códigos. **Es de la empresa, no de cada persona**: todos comparten la misma, y por eso la ficha del colaborador no tiene ese campo. Se elige una vez en Parámetros, con fecha de vigencia. **Es opcional para el Ministerio**: sin configurar, la columna queda vacía y no es un error.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Configurarla**
- **Dado que** la empresa no tiene clasificación laboral
- **Cuando** el usuario toca «Configurar», elige «5 · Trabajadores de los servicios y vendedores del comercio», pone vigente desde el 01/01/2026, toca «Revisar el cambio» y confirma
- **Entonces** la fila muestra el código 5 desde el 01/01/2026
- **Y** en la planilla, la columna «Clasificación laboral» de las siete personas dice «5 · Trabajadores de los servicios y vendedores del comercio»

**Escenario 2 · Camino feliz · Sin configurar**
- **Dado que** la empresa no eligió su clasificación laboral
- **Cuando** se revisa la planilla
- **Entonces** la columna queda vacía para todos, sin marcarse en rojo
- **Y** el aviso de arriba dice que no está configurada y que es opcional para el Ministerio

**Escenario 3 · Excepción · Guardar sin elegir**
- **Dado que** el usuario abrió la elección
- **Cuando** no elige una clasificación o no pone la fecha
- **Entonces** «Revisar el cambio» queda inactivo y el sistema dice qué falta

**Escenario 4 · Camino feliz · Cambiar de rubro no toca los meses anteriores**
- **Dado que** la clasificación es 5 desde el 01/01/2026
- **Cuando** el usuario carga la 4 desde el 01/01/2027
- **Entonces** las planillas de 2026 siguen declarando 5 y las de 2027 declaran 4

**Escenario 5 · Excepción · Fecha anterior a la vigente**
- **Dado que** la clasificación vigente rige desde el 01/01/2026
- **Cuando** el usuario carga una nueva con fecha 01/06/2025
- **Entonces** el sistema no deja guardar: la fecha tiene que ser posterior al 01/01/2026

**4 · Trazabilidad**
Libro: RV-06 (clasificación laboral de la empresa) y D-01b (catálogo oficial, campo opcional) · Pendiente con la especialista: si una empresa puede tener más de una clasificación, por ejemplo por unidad de negocio.

---

## CU-REM-58 · Cambiar un parámetro sin error de dedo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-58 | FL-REM-1 | Parámetros › Generales (los cuatro parámetros) | Construido · versión `8a79c69` | Pedido de Israel sobre el ejemplo de mejora, 17/10/2026 |

**Descripción general.** Cada parámetro general es una fila con el valor que rige y desde cuándo. Se cambia con el botón «Cambiar», en un panel lateral, y **nada se guarda de un solo clic**: primero se revisa el cambio. Lo tipeado se lee de vuelta, un salto grande pide una confirmación aparte, la fecha no puede caer en un mes con la planilla aprobada, cerrar con algo cargado pregunta antes de tirarlo, y después de guardar se puede deshacer.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cargar el mínimo del año que viene**
- **Dado que** el mínimo vigente es Bs 3.300 desde el 01/01/2026
- **Cuando** el usuario toca «Cambiar» en Salario mínimo nacional, carga 3.600 con vigencia desde el 01/01/2027, toca «Revisar el cambio» y confirma
- **Entonces** la revisión mostró Bs 3.300,00 tachado, Bs 3.600,00 y «Rige desde el 01/01/2027 · queda programado»
- **Y** el aviso dice «Programado: rige desde el 01/01/2027»
- **Y** la fila sigue mostrando Bs 3.300,00, con la etiqueta «Desde el 01/01/2027: Bs 3.600,00»

**Escenario 2 · Excepción · Un cero de más**
- **Dado que** el mínimo vigente es Bs 3.300
- **Cuando** el usuario escribe 33000
- **Entonces** debajo del campo se lee «Se va a guardar Bs 33.000,00 · +900 % sobre el vigente», en ámbar
- **Y** en la revisión aparece «Es un salto grande» y «Confirmar el cambio» queda inactivo hasta marcar «Revisé el monto: es Bs 33.000,00»

**Escenario 3 · Camino feliz · Un decreto real no pide la confirmación aparte**
- **Dado que** el mínimo vigente es Bs 3.300
- **Cuando** el usuario carga 3.600 (+9,1 %)
- **Entonces** la revisión no pide marcar nada: el aviso aparece solo con más de un 25 % de variación

**Escenario 4 · Excepción · La fecha cae en un mes aprobado**
- **Dado que** la planilla de septiembre de 2026 está aprobada
- **Cuando** el usuario pone vigencia desde el 15/09/2026
- **Entonces** el sistema no deja revisar y dice «La planilla de septiembre de 2026 ya está aprobada: la fecha puede ser desde el 01/10/2026»

**Escenario 5 · Camino feliz · La revisión dice qué planillas se recalculan**
- **Dado que** la planilla de octubre de 2026 está en borrador y la de septiembre aprobada
- **Cuando** el usuario revisa un mínimo nuevo desde el 01/10/2026
- **Entonces** «Qué planillas» dice que la de octubre de 2026, que está abierta, se recalcula y avisa el cambio, y que las aprobadas no cambian

**Escenario 6 · Excepción · Cerrar con un cambio a medio cargar**
- **Dado que** el usuario abrió la base del año y marcó 365 días
- **Cuando** cierra el panel con la cruz, con Escape o tocando afuera
- **Entonces** el panel no se cierra: abajo aparece «Tienes un cambio sin guardar», con «Seguir editando» y «Descartar el cambio»

**Escenario 7 · Camino feliz · Deshacer**
- **Dado que** el usuario acaba de confirmar un cambio
- **Cuando** toca «Deshacer» en el aviso de abajo, dentro de los ocho segundos
- **Entonces** vuelve el valor de antes y el aviso dice «Cambio deshecho: vuelve el valor anterior»

**Escenario 8 · Camino feliz · Un clic en la fila no edita**
- **Dado que** el usuario está en Parámetros › Generales
- **Cuando** toca cualquier parte de una fila que no sea el botón
- **Entonces** no se abre nada

**Escenario 9 · Excepción · Elegir lo que ya rige**
- **Dado que** la base del año es 360 días
- **Cuando** el usuario abre el panel y deja marcada la de 360
- **Entonces** «Revisar el cambio» queda inactivo hasta que elija la otra

**4 · Trazabilidad**
PRD: «Parámetros generales · Cómo se cambia un parámetro» · Relacionado: CU-REM-01 y CU-REM-28 · Pendiente: quién puede cambiar parámetros (Roles y permisos) y si un cambio legal pasa por aprobación.

---

## CU-REM-59 · Cambiar el bono de antigüedad con revisión

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-59 | FL-REM-1 | Parámetros › Bonos (base y escala del bono de antigüedad) | Construido · versión `38287c1` | Pedido de Israel, 17/10/2026: «cambiemos otra sección, vamos de a poco» |

**Descripción general.** La base del bono (cuántos salarios mínimos) y la escala son dos filas con lo que rige; la escala se lee entera debajo de la suya. Se cambian en el panel lateral, con los mismos cuidados que los parámetros generales (CU-REM-58): revisión antes de guardar, confirmación aparte ante un salto grande, fecha fuera de los meses aprobados, aviso al cerrar con algo cargado y «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un decreto sube un tramo**
- **Dado que** la escala vigente da 18 % desde 8 años, con base Bs 9.900
- **Cuando** el usuario toca «Cambiar» en la escala, pone 20 % en el tramo de 8 años, vigencia desde el 01/01/2027, revisa y confirma
- **Entonces** la revisión dijo «Desde 8 años: 18 % → 20 % (Bs 1.782,00 → Bs 1.980,00)» y «queda programado»
- **Y** la fila muestra la etiqueta «Escala nueva desde el 01/01/2027», y la tabla sigue mostrando la vigente

**Escenario 2 · Camino feliz · Agregar un tramo**
- **Dado que** el último tramo es «25 años en adelante, 50 %»
- **Cuando** el usuario añade un tramo desde 30 años con 55 %
- **Entonces** el de 25 años pasa a decir «menos de 30 años» y la revisión dice «Tramo nuevo desde 30 años: 55 % (Bs 5.445,00)»

**Escenario 3 · Excepción · Quitar un tramo pide confirmación aparte**
- **Dado que** el usuario quitó el tramo de 11 años
- **Cuando** revisa el cambio
- **Entonces** dice «Se quita el tramo desde 11 años (26 %)» y «Confirmar el cambio» queda inactivo hasta marcar «Revisé los tramos»

**Escenario 4 · Excepción · El primer tramo no empieza en 0**
- **Dado que** el usuario está editando la escala
- **Cuando** cambia el «desde» del primer tramo a 1
- **Entonces** el sistema dice «El primer tramo tiene que empezar en 0, o quien tiene poca antigüedad se queda sin tramo» y no deja revisar

**Escenario 5 · Excepción · Un cero de más en la base**
- **Dado que** la base es 3 salarios mínimos
- **Cuando** el usuario escribe 30
- **Entonces** debajo se lee «Base nueva: Bs 99.000,00 · +900 % sobre la vigente», en ámbar
- **Y** en la revisión hay que marcar «Revisé el número: son 30 salarios mínimos» para confirmar

**Escenario 6 · Excepción · Sin cambios**
- **Dado que** el usuario abrió la escala
- **Cuando** no cambia ningún tramo
- **Entonces** «Revisar el cambio» queda inactivo

**Escenario 7 · Camino feliz · Un mínimo programado se ve en la base** *(desde el 13/11/2026, prueba por capas)*
- **Dado que** la base es 3 salarios mínimos y en Parámetros › Generales hay un mínimo nuevo de Bs 3.500 desde el 01/05/2027
- **Cuando** el usuario abre Parámetros › Bonos
- **Entonces** la fila de la base muestra el aviso «Desde el 01/05/2027: Bs 10.500,00, por el mínimo de Bs 3.500,00», aunque la base en salarios mínimos no cambie

**4 · Trazabilidad**
PRD: «Bono de antigüedad» y «Parámetros generales · Cómo se cambia un parámetro» · Relacionado: CU-REM-15 y CU-REM-58 · Libro: DS 21060 art. 60, verificación V32 (la base de tres mínimos).

---

## CU-REM-60 · Cambiar los descuentos de ley con revisión

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-60 | FL-REM-1 | Parámetros › Descuentos (Gestora, tope y Aporte Nacional Solidario) | Construido · versión `7a59571` | Pedido de Israel, 17/10/2026: pasar Descuentos, Aportes patronales y RC-IVA juntas al formato nuevo |

**Descripción general.** El aporte a la Gestora, el tope de la base de aportes y los tramos del Solidario son filas con lo que rige; las tablas se leen debajo. Se cambian en el panel lateral con los cuidados de CU-REM-58: revisión, confirmación aparte ante un salto, fecha fuera de los meses aprobados, aviso al cerrar y «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Sube un componente de la Gestora**
- **Dado que** la renta de vejez es 10 % y el total 12,71 %
- **Cuando** el usuario toca «Cambiar» en el aporte a la Gestora, pone 10,5 %, vigencia desde el 01/01/2027, revisa y confirma
- **Entonces** el panel mostró «El total pasa a 13,21 %» y la revisión «Renta de vejez: 10 % → 10,5 %»
- **Y** la fila muestra «Tasas nuevas desde el 01/01/2027»

**Escenario 2 · Excepción · Un componente que se dispara**
- **Dado que** la renta de vejez es 10 %
- **Cuando** el usuario pone 15 % y revisa
- **Entonces** aparece «Revise el cambio:» y «Confirmar el cambio» queda inactivo hasta marcar «Revisé el cambio: es lo que dice la norma»

**Escenario 3 · Excepción · La suma pasa de 100 %**
- **Dado que** el usuario está editando los componentes
- **Cuando** pone 100 % en la renta de vejez
- **Entonces** el sistema dice «La suma de los componentes no puede pasar de 100 %» y no deja revisar

**Escenario 4 · Excepción · Cambiar la marca de tope**
- **Dado que** la comisión de la Gestora va con tope
- **Cuando** el usuario le saca la marca y revisa
- **Entonces** la revisión dice «Comisión de la Gestora: con tope → sin tope» y pide marcar que se revisó

**Escenario 5 · Excepción · Un cero de menos en el tope**
- **Dado que** el tope es 60 salarios mínimos (Bs 198.000)
- **Cuando** el usuario escribe 6
- **Entonces** se lee «Tope nuevo: Bs 19.800,00 · -90 % sobre el vigente», en ámbar, y la revisión pide marcar «Revisé el número»

**Escenario 6 · Excepción · Pisos del Solidario fuera de orden**
- **Dado que** el usuario está editando los tramos del Solidario
- **Cuando** pone el segundo piso en Bs 10.000, por debajo del primero
- **Entonces** el sistema dice «Los pisos tienen que ir en aumento, fila por fila» y no deja revisar

**Escenario 7 · Camino feliz · Un cambio chico del Solidario no pide confirmación aparte**
- **Dado que** el segundo tramo es 5,74 %
- **Cuando** el usuario pone 6 % y revisa
- **Entonces** la revisión dice «Sobre Bs 25.000,00: 5,74 % → 6 %» y se puede confirmar sin marcar nada

**Escenario 8 · Excepción · Una tasa negativa** *(desde el 13/11/2026; vale también para los aportes patronales, CU-REM-62)*
- **Dado que** el usuario está cambiando los componentes de la Gestora
- **Cuando** escribe −1 en un componente
- **Entonces** no deja revisar y avisa «Ninguna tasa puede ser negativa.» (antes decía «Hay componentes sin completar.»)

**Escenario 9 · Camino feliz · Un mínimo programado se ve en el tope** *(desde el 13/11/2026)*
- **Dado que** el tope es 60 salarios mínimos y hay un mínimo nuevo de Bs 3.500 desde el 01/05/2027
- **Cuando** el usuario abre Parámetros › Descuentos
- **Entonces** la fila del tope muestra «Desde el 01/05/2027: Bs 210.000,00, por el mínimo de Bs 3.500,00»
- **Y** en la tabla de componentes, los que no llevan tope dicen «Sin tope» (antes la columna quedaba vacía)

**4 · Trazabilidad**
PRD: «Descuentos de ley» · Relacionado: CU-REM-02 y CU-REM-58.

---

## CU-REM-61 · Cambiar la alícuota y registrar la UFV con revisión

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-61 | FL-REM-1 | Parámetros › RC-IVA (alícuota y UFV) | Construido · versión `5540217` | Pedido de Israel, 17/10/2026: pasar Descuentos, Aportes patronales y RC-IVA juntas al formato nuevo |

**Descripción general.** La alícuota y la UFV son dos filas; el histórico de la UFV se lee debajo de la suya. La alícuota se cambia como cualquier parámetro con fecha. La UFV no «rige desde»: es el valor de un día, así que no tiene el piso de los meses aprobados, y su salto se mide contra la UFV del día más cercano, con un límite de 2 %.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Registrar la UFV del día**
- **Dado que** la última UFV es 3,32078 al 31/07/2026
- **Cuando** el usuario toca «Registrar», carga 3,32150 para hoy, revisa y confirma
- **Entonces** la revisión mostró «La última cargada: 3,32078 al 31/07/2026», sin tachar, y «Se suma: 3,32150»
- **Y** el histórico suma la fila nueva, sin usar

**Escenario 2 · Excepción · Un dígito corrido**
- **Dado que** la última UFV es 3,32078
- **Cuando** el usuario escribe 33,2
- **Entonces** se lee la diferencia con la del día más cercano en ámbar, y la revisión pide marcar «Revisé el valor: es 33,20000»

**Escenario 3 · Excepción · Fecha repetida**
- **Dado que** ya hay una UFV para el 31/07/2026
- **Cuando** el usuario registra otra para ese día
- **Entonces** el sistema dice «Ya hay un valor cargado para el 31/07/2026. Corrígelo desde el histórico» y no deja revisar

**Escenario 4 · Camino feliz · Corregir una UFV sin usar**
- **Dado que** la del 31/07/2026 está sin usar
- **Cuando** el usuario toca su lápiz, la corrige y confirma
- **Entonces** la revisión mostró el valor anterior tachado y el nuevo, y el aviso dice «Corregido»

**Escenario 5 · Excepción · Una UFV usada no se corrige**
- **Dado que** la del 30/06/2026 la usó la planilla de junio
- **Cuando** el usuario mira su fila
- **Entonces** no tiene lápiz

**Escenario 6 · Camino feliz · Alícuota programada**
- **Dado que** la alícuota es 13 %
- **Cuando** el usuario carga 14 % desde el 01/01/2027, revisa y confirma
- **Entonces** la fila sigue en 13 % con la etiqueta «Desde el 01/01/2027: 14 %»

**4 · Trazabilidad**
PRD: «RC-IVA y UFV» · Relacionado: CU-REM-17 y CU-REM-58. **22/10/2026:** el histórico de la UFV pasó a verse **por planilla** (inicial y final de cada mes), y las de otras fechas quedan en un desplegable: ver **CU-REM-105**. Los escenarios de corregir y de «usada no se corrige» siguen valiendo, desde la celda de cada planilla.

---

## CU-REM-62 · Cambiar los aportes patronales con revisión

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-62 | FL-REM-1 | Parámetros › Aportes patronales (Caja de Salud y Gestora patronal) | Construido · versión `9df5854` | Pedido de Israel, 17/10/2026: pasar Descuentos, Aportes patronales y RC-IVA juntas al formato nuevo |

**Descripción general.** El aporte a la Caja de Salud y el patronal a la Gestora son dos filas; los componentes de la Gestora se leen debajo. Se cambian en el panel lateral con los mismos cuidados que los descuentos (CU-REM-60).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Un cero de más en la Caja**
- **Dado que** el aporte a la Caja es 10 %
- **Cuando** el usuario escribe 100
- **Entonces** se lee «Se va a guardar 100 % · +900 % sobre la vigente», en ámbar, y la revisión pide marcar «Revisé la tasa: es 100 %»

**Escenario 2 · Camino feliz · El tope se confirma para un componente patronal**
- **Dado que** los tres componentes patronales van sin tope
- **Cuando** el usuario marca «con tope» en riesgo profesional, con vigencia desde el 01/11/2026, y revisa
- **Entonces** la revisión dice «Riesgo profesional: sin tope → con tope» y pide marcar que se revisó

**4 · Trazabilidad**
PRD: «Aportes patronales» · Relacionado: CU-REM-31 y CU-REM-60.

---

# FL-REM-2 · Mantener la ficha para la planilla

## CU-REM-06 · Editar la ficha de un colaborador desde el directorio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-06 | FL-REM-2 | Gestión de Personas › Colaboradores › ⋯ › Editar | Construido · versión `dbd2918` | Pedido de Israel, 04/10/2026 |

**Descripción general.** La acción «Editar» de cada fila abre la misma ficha del alta, con los datos que esa persona ya tiene. «Guardar cambios» los devuelve a la persona; el nombre, el documento y la fecha de ingreso del directorio se actualizan. La planilla en borrador lee la ficha, así que un cambio guardado se ve en la planilla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cambiar el haber básico**
- **Dado que** Hernán tiene un haber de Bs 38.500 y la planilla de octubre está en borrador
- **Cuando** el usuario edita la ficha de Hernán, cambia el haber a Bs 40.000 y guarda
- **Entonces** la planilla de octubre recalcula a Hernán con Bs 40.000

**Escenario 2 · Excepción · Salir sin guardar**
- **Dado que** el usuario cambió un dato en la ficha
- **Cuando** toca «Cancelar» o va a otra pantalla
- **Entonces** el sistema pregunta si quiere guardar los cambios, salir sin guardar o seguir editando

**Escenario 3 · Camino feliz · Un alta empezada no se pisa**
- **Dado que** el usuario tiene un alta nueva a medio llenar
- **Cuando** edita la ficha de otra persona y vuelve a «Nuevo colaborador»
- **Entonces** su alta a medio llenar sigue ahí, sin cambios

**4 · Trazabilidad**
Pantalla: alta y edición de colaborador (ficha de Paola, versión 1.99).

---

## CU-REM-07 · Los campos de la ficha que salen de Entidades

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-07 | FL-REM-2 | Ficha › Información laboral › Datos del Ministerio de Trabajo · Datos de Caja de Salud · Datos de Gestora Pública | Construido · versiones `e387dc8`, `183fcc9`, `7bc7556` | Decisión de Israel, 05/10/2026 |

**Descripción general.** Tres campos de la ficha dejan de tener una lista fija y ofrecen lo que la empresa cargó en Parámetros › Entidades: «Sucursal OVT», «Caja de salud» y «Sucursal Gestora». Solo se ofrecen las filas activas. La ficha guarda «código · nombre», y la planilla la lee por el código.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La ficha ofrece lo cargado**
- **Dado que** la empresa agregó Tarija 004 en Entidades
- **Cuando** el usuario abre la ficha de un colaborador
- **Entonces** «Sucursal OVT» ofrece «004 · Tarija»

**Escenario 2 · Excepción · La ficha dice algo que ya no está**
- **Dado que** una ficha dice «099 · Oruro» y ese código no existe en Entidades
- **Cuando** se revisa la planilla
- **Entonces** la celda «Sucursal (código)» sale en rojo con «Falta»
- **Y** la barra de fórmula explica: «La ficha dice "099 · Oruro", que ya no está en Parámetros › Entidades»

**4 · Trazabilidad**
Campos 3.55, 3.50 y 3.46 de la ficha · CU-REM-03, 04 y 05.

---

## CU-REM-08 · Cargar los casos de prueba de Remuneración

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-08 | FL-REM-2 | Menú lateral › Datos de la demo › Colaboradores para Remuneración | Construido · versión `d5ce296` | Pedidos de Israel, 04 y 05/10/2026 |

**Descripción general.** Para la demo y para QA: deja en el directorio solo los siete colaboradores de prueba, además de los que el usuario haya dado de alta a mano, y lleva a la planilla. **También carga Organización:** la estructura de ejemplo (3 regionales, 9 sucursales, 2 centros de trabajo, 3 unidades de negocio, 10 áreas) y el organigrama con **los siete casos sentados en sus puestos**, con jefe, sede y nivel de mando. Los demás cargos del ejemplo quedan vacantes. Reemplaza la estructura y el organigrama que hubiera cargados.

| Persona | Puesto | Área | Le reporta a | Sede |
|---|---|---|---|---|
| Hernán | Gerente de Operaciones (mando medio) | Operaciones | Gerente General | Casa Matriz Equipetrol |
| Ximena | Analista de Nóminas (mando bajo) | Finanzas | Tesorero | Sucursal Sopocachi |
| Mario | Asesor Contable (de apoyo) | Finanzas | Tesorero | Sucursal Sopocachi |
| Lucía | Gerente de Marca (mando medio) | Marketing | Líder de Marketing | Casa Matriz Equipetrol |
| Rubén | Operario de Almacén | Operaciones | Coordinador Logístico | Sucursal 16 de Julio |
| Daniela | Visitadora Médica | Ventas | Ejecutivo Senior | Sucursal El Prado |

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El directorio**
- **Dado que** el directorio está vacío
- **Cuando** el usuario elige «Colaboradores para Remuneración»
- **Entonces** el directorio tiene a Ximena, Hernán, Mario, Lucía, Rubén y Daniela
- **Y** el sistema lo lleva a Planillas

**Escenario 2 · Camino feliz · Organización con información**
- **Dado que** el usuario cargó los casos de Remuneración
- **Cuando** abre Organización › Organigrama
- **Entonces** ve el organigrama de ejemplo con los siete casos en sus puestos y 39 puestos vacantes
- **Y** el Coordinador Logístico aparece reportándole al Gerente de Operaciones, que es Hernán
- **Y** el Gerente General, arriba de todo, es Andrés

**Escenario 3 · Camino feliz · El puesto llega a la ficha**
- **Dado que** el usuario cargó los casos de Remuneración
- **Cuando** abre la ficha de Mario para editarla
- **Entonces** su puesto es «Asesor Contable», de tipo apoyo (staff), sin nivel de mando

---

# FL-REM-3 · Generar y aprobar la planilla del mes

## CU-REM-09 · Generar la planilla del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-09 | FL-REM-3 | Planilla de sueldos › Planillas | Construido · versión `9129261` | Propuesta D, 05/10/2026 (tomado del Salar) |

**Descripción general.** Hay **una planilla por mes, de toda la empresa**. El botón de generar **no pide el mes**: el sistema propone el que sigue al último. No se puede generar un mes nuevo mientras el anterior no esté aprobado, así que no se puede generar dos veces el mismo mes ni saltearse uno.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La primera planilla**
- **Dado que** la empresa no tiene ninguna planilla y hoy es octubre de 2026
- **Cuando** el usuario toca «Generar planilla de octubre de 2026»
- **Entonces** se crea la planilla de octubre en estado Borrador
- **Y** el sistema la abre en el paso 1, Personas

**Escenario 2 · Excepción · El mes anterior no está aprobado**
- **Dado que** la planilla de octubre está en borrador
- **Cuando** el usuario mira el botón de generar
- **Entonces** el botón propone noviembre pero está deshabilitado
- **Y** explica: «Primero hay que aprobar la planilla de octubre de 2026»

**Escenario 3 · Camino feliz · El mes siguiente**
- **Dado que** la planilla de octubre está aprobada
- **Cuando** el usuario toca «Generar planilla de noviembre de 2026»
- **Entonces** se crea noviembre en borrador, y octubre queda abajo en la lista

**Escenario 4 · Camino feliz · La lista muestra el avance**
- **Dado que** hay planillas de varios meses
- **Cuando** el usuario abre Planillas
- **Entonces** cada mes muestra su estado, en qué paso va, cuántas personas, el total ganado, los descuentos, el líquido y la variación contra el mes anterior
- **Y** el mes en curso aparece arriba y resaltado

**4 · Trazabilidad**
Pendiente con la especialista: confirmar «una planilla por mes y filtros solo en las salidas».

---

## CU-REM-10 · Quién entra a la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-10 | FL-REM-3 | Planilla del mes › paso 1 · Personas | Construido · versión `9129261` | Reglas de la planilla y de Organización |

**Descripción general.** Entran solos los colaboradores activos que ya habían ingresado al cierre del mes. Quedan fuera, con su motivo a la vista, los suspendidos, los que ingresan después del cierre, los quitados a mano y **los que ocupan un cargo externo** (tercerizado), que según Organización no se liquidan. Los desvinculados no aparecen. En borrador se puede quitar o agregar a alguien a mano.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Los activos entran solos**
- **Dado que** están cargados los siete casos de prueba
- **Cuando** se genera la planilla de octubre de 2026
- **Entonces** los siete están en la planilla
- **Y** Ximena aparece con «Ingresó el 15/10/2026»

**Escenario 2 · Excepción · Ingresa después del cierre**
- **Dado que** una persona tiene fecha de ingreso 03/11/2026
- **Cuando** se mira la planilla de octubre
- **Entonces** queda fuera, con el motivo «Ingresa después del cierre de este mes»

**Escenario 3 · Excepción · Suspendido**
- **Dado que** una persona está suspendida
- **Cuando** se genera la planilla
- **Entonces** queda fuera, con el motivo «Suspendido: revisa si la suspensión es con goce de haber»
- **Y** se la puede agregar a mano

**Escenario 4 · Excepción · Cargo externo**
- **Dado que** una persona ocupa en Organización un cargo de tipo «Externo»
- **Cuando** se genera la planilla
- **Entonces** queda fuera, con el motivo «Ocupa un cargo externo: no se liquida en planilla»
- **Y** no tiene el botón de agregar

**Escenario 5 · Camino feliz · Quitar y volver a agregar**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario quita a Daniela
- **Entonces** Daniela pasa a «Fuera de esta planilla» con el motivo «Quitado a mano»
- **Y** al tocar «Agregar» vuelve a la planilla

**3 · Matriz de decisión**

| Estado del vínculo | Ingresó antes del cierre | Cargo externo | Resultado |
|---|---|---|---|
| Activo | Sí | No | Entra solo |
| Activo | No | No | Fuera · se puede agregar |
| Suspendido | Sí | No | Fuera · se puede agregar |
| Activo o suspendido | — | Sí | Fuera · no se puede agregar |
| Desvinculado | — | — | No aparece |

**4 · Trazabilidad**
Organización: BR-ORG-014 y la sección 2.7 (los cargos externos no generan planilla).

---

## CU-REM-29 · Filtrar las personas de la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-29 | FL-REM-3 | Planilla del mes › pasos 1 Personas, 2 Novedades y 3 Revisar | Construido · versiones `107a31d` y `92adc14` (barra única) | Pedido de Israel, 05/10/2026 · HTML «Planilla de sueldos · Ejemplo de mejora», 20/10/2026 |

**Descripción general.** Las personas de la planilla se filtran por **nombre o cargo** (buscador) y por las variables de Organización: **regional, sucursal, centro de trabajo, unidad de negocio, unidad organizacional (el área) y cargo**. Las opciones son los lugares de la estructura de Organización y los cargos de la planilla, con cuántas personas hay en cada uno. **Desde el 20/10/2026 van en un botón «Filtros»** que abre un panel (antes eran siete desplegables en dos renglones); se aplican con «Aplicar» y cada filtro activo queda como un chip junto al botón, que se quita tocándolo. El panel suma el filtro **«Observaciones»** (CU-REM-78). **Es el mismo juego de filtros en los tres pasos**: lo que se filtra en Personas se sigue viendo filtrado en Novedades y en Revisar. El filtro solo cambia lo que se mira.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Buscar por nombre**
- **Dado que** la planilla de octubre tiene a los siete casos de prueba
- **Cuando** el usuario escribe «rub» en el buscador de Personas
- **Entonces** la tabla muestra solo a Rubén
- **Y** el pie de la tabla dice «1 persona»

**Escenario 2 · Camino feliz · Regional y área juntas**
- **Dado que** el usuario eligió la regional «Occidente»
- **Cuando** abre «Filtros», agrega el área «Finanzas» y toca «Aplicar»
- **Entonces** la tabla muestra a Ximena y Mario
- **Y** junto al botón quedan los chips «Regional: Occidente» y «Unidad organizacional: Finanzas»

**Escenario 3 · Camino feliz · Quitar un filtro desde su chip**
- **Dado que** están puestos «Occidente» y «Finanzas»
- **Cuando** el usuario toca el chip «Occidente»
- **Entonces** ese filtro se quita y queda solo «Finanzas»

**Escenario 4 · Camino feliz · Por cargo**
- **Dado que** la planilla tiene siete cargos distintos
- **Cuando** el usuario elige el cargo «Gerente de Marca»
- **Entonces** la tabla muestra solo a Lucía

**Escenario 5 · Camino feliz · El filtro sigue en los otros pasos**
- **Dado que** el usuario filtró por el cargo «Gerente de Marca» en Personas
- **Cuando** pasa al paso Revisar
- **Entonces** la planilla desglosada muestra solo a Lucía, con el mismo filtro a la vista

**Escenario 6 · Camino feliz · Los de afuera también se filtran**
- **Dado que** hay personas fuera de la planilla
- **Cuando** el usuario filtra por una sucursal
- **Entonces** la sección «Fuera de esta planilla» muestra solo a los de esa sucursal, con el conteo «X de Y»

**Escenario 7 · Excepción · Nadie coincide**
- **Dado que** el usuario combinó filtros que no dejan a nadie
- **Cuando** mira la tabla de Personas
- **Entonces** la tabla dice «Nadie de la planilla coincide con los filtros»
- **Y** el botón «Quitar todos» los limpia de una vez

**4 · Trazabilidad**
Organización: BR-ORG-033 (ningún filtro queda puesto sin leerse en pantalla) y RF-ORG-031 (los filtros recortan la vista, no el sistema) · Relacionado: CU-REM-21.

---

## CU-REM-11 · Las novedades del mes: los días pagados

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-11 | FL-REM-3 | Planilla del mes › paso 2 · Novedades | Construido (solo los días) · versión `9129261` (días imposibles, `fed25e7`) | Sesión con la especialista del 12/09/2026 |

**Descripción general.** Hoy se corrigen a mano los días pagados. Las horas extra, los recargos, los dominicales y los bonos del mes aparecen como columnas, pero llegan con el módulo de Asistencia. **Los días pagados son 30 salvo alta o baja: no se descuentan por faltas.**

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Corregir los días**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario cambia los días de Rubén de 30 a 28
- **Entonces** el haber ganado de Rubén pasa a Bs 3.500 ÷ 30 × 28 = Bs 3.266,67

**Escenario 2 · Excepción · Planilla en aprobación**
- **Dado que** la planilla está en aprobación
- **Cuando** el usuario entra a Novedades
- **Entonces** los días se ven pero no se pueden editar
- **Y** un aviso explica que hay que devolverla al borrador para cambiar algo

**Escenario 3 · Excepción · Un número imposible se acomoda y se avisa** *(desde el 13/11/2026, prueba por capas)*
- **Dado que** el mes tiene 30 días de base
- **Cuando** el usuario escribe 31, −2, 12,5 o deja la celda vacía
- **Entonces** la celda pasa a 30, 0, 13 o al valor de antes, respectivamente
- **Y** debajo se lee por qué: «Como mucho 30 días», «No puede ser negativo», «Van días enteros» o «Vacío: vuelve al valor de antes»
- **Y** el cálculo usa lo mismo que se ve (antes la celda podía mostrar 31 mientras el cálculo usaba 30)

---

## CU-REM-12 · Enviar, devolver y aprobar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-12 | FL-REM-3 | Planilla del mes › paso 3 · Revisar y aprobar, barra de estado | Construido · versiones `9129261`, `8d1f0b4` y `1d6ce38` | Propuesta D, 05/10/2026 · reunión con Fabiola del 19/10/2026 |

**Descripción general.** Los estados son Borrador → En aprobación → Aprobada («En aprobación» se llamaba «En revisión» hasta el 06/10/2026). La aprobación pasa por la **cadena de pasos** de Parámetros › Aprobación (CU-REM-35 y 36). Se manejan desde **la cabecera de la planilla, en cualquier paso** (desde el 20/10/2026; antes, una barra de estado en el paso 3): la línea bajo el título dice en qué está y a quién le toca, y a la derecha están solo las acciones que corresponden; Historial y Anular, en «⋯». Cada cambio queda en el historial, con quién y cuándo. (Hasta el 06/10/2026, «Aprobar» era un paso 4 aparte.)

| Estado | Lo que dice la barra | Acciones |
|---|---|---|
| Borrador | «Calculada el <fecha y hora> · al enviarla pasa por <los pasos de la cadena>» | Recalcular · Enviar a aprobación · «⋯» Anular |
| En aprobación | «Paso 1 de 2 · Jefe de RRHH · le toca a … · enviada por …» (con un solo paso, sin «Paso 1 de 1»), y la cadena debajo | Devolver al borrador · «Aprobar planilla» o «Aprobar paso n» (solo quien le toca; el último pide confirmar, CU-REM-109) · «⋯» Anular |
| Aprobada | «Aprobada el <fecha y hora> por <quién> · salario mínimo Bs …, Gestora … %» | Ir a las salidas |

**2 · Escenarios ágiles de ejecución**

**Escenario 0 · Camino feliz · Cuatro pasos**
- **Dado que** el usuario abre una planilla
- **Cuando** mira los pasos
- **Entonces** son cuatro: Personas · Novedades · Revisar y aprobar · Salidas
- **Y** la lista de planillas muestra «Paso n de 4»

**Escenario 1 · Camino feliz · Enviar a aprobación**
- **Dado que** la planilla de octubre está en borrador
- **Cuando** el usuario toca «Enviar a aprobación» en la barra
- **Entonces** pasa a «En aprobación» y la barra cambia a «Paso 1 de 2 · Jefe de RRHH», sin salir del paso 3
- **Y** la bitácora registra «Envió la planilla a aprobación» (todos los eventos, en CU-REM-34)

**Escenario 1b · Excepción · Enviar sin haber recalculado** (19/10/2026, versión `1d6ce38`)
- **Dado que** la planilla está en borrador y cambiaron datos después del último cálculo (por ejemplo, el bono «Responsabilidad» pasó de Bs 500 a Bs 650): arriba está el aviso «Cambiaron los datos de n personas»
- **Cuando** el usuario toca «Enviar a aprobación» sin recalcular
- **Entonces** no se envía: aparece «No recalculaste la planilla», con las primeras cinco personas que cambiaron y qué cambió, y tres botones: Cancelar · Enviar sin recalcular · Recalcular y enviar
- **Y** «Recalcular y enviar» toma los datos nuevos y la envía: el historial registra primero «Recalculó la planilla» y después «Envió la planilla a aprobación»
- **Y** «Enviar sin recalcular» la envía con los números anteriores, y el historial agrega «Enviada sin recalcular: n personas tenían datos nuevos»
- **Y** si no había cambios, «Enviar a aprobación» envía directo, como siempre

El Salar no avisa que hay que recalcular: lo descubre recién al procesar (Fabiola, 19/10/2026). Acá se avisa arriba y se vuelve a preguntar al enviar.

**Escenario 2 · Camino feliz · Devolver al borrador**
- **Dado que** la planilla está en aprobación
- **Cuando** el usuario toca «Devolver al borrador»
- **Entonces** vuelve a Borrador y se puede editar otra vez

**Escenario 3 · Camino feliz · Aprobar**
- **Dado que** la planilla está en aprobación
- **Cuando** el usuario toca «Aprobar planilla»
- **Entonces** pasa a «Aprobada» y lo lleva al paso 4, Salidas
- **Y** se habilitan las salidas

**Escenario 4 · Camino feliz · El historial desde cualquier paso**
- **Dado que** el usuario está en cualquier paso
- **Cuando** toca «⋯» en la cabecera y elige «Historial»
- **Entonces** se abre un panel lateral con la tabla de eventos (CU-REM-34), y se cierra con la «X» o tocando afuera

---

## CU-REM-13 · Una planilla aprobada queda congelada

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-13 | FL-REM-3 | Planilla del mes, aprobada | Construido · versión `9129261` | Idea de Israel, 03/10/2026 |

**Descripción general.** Mientras está en borrador, la planilla se calcula contra la foto que tomó al generarse o al recalcular (CU-REM-32): si cambia una ficha o un parámetro, avisa y se recalcula a pedido. **Al aprobarse se congela**: guarda sus filas, sus totales y los parámetros con los que se calculó. El mes pasado se lee de la planilla y no de la ficha, que es también lo correcto para calcular un retroactivo contra lo que se pagó.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un cambio en la ficha no mueve un mes aprobado**
- **Dado que** la planilla de octubre está aprobada, con Hernán a Bs 38.500
- **Cuando** el usuario cambia el haber de Hernán a Bs 40.000 en su ficha
- **Entonces** la planilla de octubre sigue mostrando Bs 38.500
- **Y** la de noviembre, al generarse, ya usa Bs 40.000

**Escenario 2 · Camino feliz · Un cambio de parámetro no mueve un mes aprobado**
- **Dado que** octubre está aprobada con el salario mínimo de Bs 3.300
- **Cuando** se carga un salario mínimo nuevo
- **Entonces** octubre conserva sus montos y su detalle dice con qué mínimo se calculó

**Escenario 3 · Camino feliz · Un borrador avisa y se recalcula a pedido**
- **Dado que** octubre está en borrador
- **Cuando** cambia el haber de una persona en su ficha
- **Entonces** la planilla avisa que cambiaron los datos, y toma el haber nuevo al tocar «Recalcular» (CU-REM-32)

---

## CU-REM-32 · Recalcular: la planilla no cambia sola

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-32 | FL-REM-3 | Planilla del mes, en borrador | Construido · versión `9cd66fe` | Reunión con la especialista del 05/10/2026 y decisión de Israel del 06/10/2026 |

**Descripción general.** Al generarse, la planilla toma una **foto** de los datos con que se calcula: la gente con su ficha, los parámetros y los catálogos de Entidades. Se calcula siempre contra esa foto, más lo que se corrige a mano en el mes. Si después cambia una ficha o un parámetro, la planilla **no cambia sola**: avisa cuántas personas cambiaron, deja ver qué cambió y se recalcula con «Recalcular», que anota en la bitácora el antes y el después de cada persona. Solo en borrador: en revisión hay que devolverla primero, para que el aprobador vea números quietos. Es lo que la especialista contó del Salar: se corrige el dato en la ficha y se vuelve a procesar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La planilla avisa que cambió una ficha**
- **Dado que** la planilla de octubre está en borrador y se calculó con el haber de Hernán en Bs 38.000
- **Cuando** se corrige su haber a Bs 38.500 en la ficha
- **Entonces** la planilla sigue mostrando los números anteriores (líquido total Bs 227.440,09)
- **Y** arriba aparece «Cambiaron los datos de una persona desde el último cálculo», con «Ver qué cambió» y «Recalcular»
- **Y** «Ver qué cambió» dice: «Hernán Salazar Vargas: haber básico 38.000,00 → 38.500,00 · total ganado 42.158,00 → 42.658,00 · líquido 31.439,29 → 31.739,09»

**Escenario 2 · Camino feliz · Recalcular**
- **Dado que** está el aviso del escenario 1
- **Cuando** el usuario toca «Recalcular»
- **Entonces** la planilla toma el haber nuevo (líquido total Bs 227.739,89) y el aviso desaparece
- **Y** la bitácora registra «Recalculó la planilla: cambió una persona», con la línea de Hernán como detalle

**Escenario 3 · Camino feliz · Un parámetro también se toma al recalcular**
- **Dado que** la planilla está en borrador
- **Cuando** se carga un salario mínimo nuevo que rige ese mes
- **Entonces** la planilla avisa que cambiaron los datos de todas las personas a las que afecta, y lo toma al recalcular

**Escenario 4 · Camino feliz · Recalcular sin cambios**
- **Dado que** no cambió nada desde el último cálculo
- **Cuando** el usuario toca «Recalcular» en la barra del paso 3
- **Entonces** la bitácora registra «Recalculó la planilla: sin cambios»

**Escenario 5 · Excepción · En aprobación no se recalcula**
- **Dado que** la planilla está en aprobación y cambió una ficha
- **Cuando** se abre la planilla
- **Entonces** el aviso dice que, para tomar los cambios, primero hay que devolverla al borrador, y no ofrece «Recalcular»

**Escenario 6 · Camino feliz · Lo corregido a mano se mantiene**
- **Dado que** se corrigieron a mano los días de alguien o se sacó a alguien de la planilla
- **Cuando** se recalcula
- **Entonces** esas correcciones del mes se mantienen

**4 · Trazabilidad**
Reunión con la especialista del 05/10/2026: corregir el dato en la ficha y volver a procesar mientras la planilla no esté aprobada · Decisión de Israel del 06/10/2026: la planilla no cambia sola.

---

## CU-REM-33 · Anular una planilla, no eliminarla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-33 | FL-REM-3 | Planilla del mes › paso 3, menú «⋯» de la barra · Planillas › Ver las anuladas | Construido · versión `9cd66fe` | Reunión con la especialista del 05/10/2026 y decisión de Israel del 06/10/2026 |

**Descripción general.** Una planilla que se generó mal no se borra: **se anula, con un motivo obligatorio**, y solo antes de aprobar. Sale de la lista de meses —así ese mes se puede generar de nuevo— y queda en «Ver las anuladas», en solo lectura, con su motivo y su bitácora entera. Nada se pierde para una auditoría.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Anular**
- **Dado que** la planilla de octubre está en borrador
- **Cuando** el usuario abre el menú «⋯» de la barra del paso 3, toca «Anular esta planilla», escribe el motivo y confirma con «Anular la planilla»
- **Entonces** vuelve a la lista de planillas, octubre ya no está entre los meses, y el botón propone «Generar planilla de octubre de 2026» otra vez
- **Y** aparece «Ver las anuladas · 1»

**Escenario 2 · Camino feliz · Ver una anulada**
- **Dado que** hay una planilla anulada
- **Cuando** el usuario toca «Ver las anuladas» y después la fila
- **Entonces** ve el mes, el estado «Anulada», cuándo y quién la anuló, el motivo, cuántas personas tenía y su líquido
- **Y** al tocar la fila se abre su bitácora, con «Anuló la planilla · Motivo: …» arriba

**Escenario 3 · Camino feliz · Generar de nuevo**
- **Dado que** octubre está anulada
- **Cuando** el usuario genera la planilla de octubre de nuevo
- **Entonces** la bitácora de la nueva empieza con «Generó la planilla de nuevo (hay una anulada de este mes)»

**Escenario 4 · Excepción · Sin motivo no se anula**
- **Dado que** el usuario abrió «Anular esta planilla»
- **Cuando** no escribe el motivo
- **Entonces** el botón «Anular la planilla» está apagado

**Escenario 5 · Excepción · Una aprobada no se anula**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario va al paso 3
- **Entonces** la barra no tiene el menú «⋯» ni «Anular esta planilla»
- **Y** qué hacer con un error encontrado después de aprobar queda para la cadena de aprobación, al final de la Etapa 1

**4 · Trazabilidad**
Reunión con la especialista del 05/10/2026: «me equivoqué, la voy a eliminar y volver a generar» · Decisión de Israel del 06/10/2026: anular (archivar) en vez de eliminar.

---

## CU-REM-34 · El historial de eventos de la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-34 | FL-REM-3 | Planilla del mes › botón «Historial» de la cabecera | Construido · versión `9cd66fe` (versión simple) | Reunión con la especialista del 05/10/2026 |

**Descripción general.** Cada cosa que se hace con la planilla queda en su bitácora, con **fecha y hora, usuario y evento**, y un detalle cuando hace falta. Se muestra como tabla, lo más nuevo arriba. Es el «histórico de eventos» que la especialista rescató del Salar, para las auditorías y para saber quién modificó qué. Hoy el usuario es el que está elegido en la demo; con los permisos será la persona real con su perfil.

| Evento | Detalle |
|---|---|
| Generó la planilla (o «de nuevo», si hay anuladas del mes) | — |
| Sacó a … de la planilla · Agregó a … a la planilla | — |
| Corrigió los días pagados de …: 30 → 25 | Un renglón por corrección, al salir de la celda |
| Recalculó la planilla | Una línea por persona que cambió |
| Envió a aprobación · Devolvió al borrador · Aprobó | — |
| Anuló la planilla | El motivo |
| Descargó la planilla de sueldos, la del Ministerio o una vista (Excel, PDF o separado por comas) | De qué parte de la empresa |

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Corregir días**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario cambia los días pagados de Hernán de 30 a 25 en el paso 2 y sale de la celda
- **Entonces** la bitácora registra «Corrigió los días pagados de Hernán Salazar Vargas: 30 → 25», con su nombre de usuario, la fecha y la hora

**Escenario 2 · Camino feliz · Sacar a alguien**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario saca a Rubén en el paso 1
- **Entonces** la bitácora registra «Sacó a Rubén Condori Mamani de la planilla»

**Escenario 3 · Camino feliz · Una descarga**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario elige «003 · Cochabamba» y descarga la planilla del Ministerio en Excel
- **Entonces** la bitácora registra «Descargó la planilla del Ministerio (Excel)» con el detalle «De: 003 · Cochabamba»

**Escenario 4 · Camino feliz · Quién lo hizo**
- **Dado que** en la demo se cambia de usuario
- **Cuando** el otro usuario hace algo con la planilla
- **Entonces** la bitácora lo registra con su nombre

**4 · Trazabilidad**
Reunión con la especialista del 05/10/2026: quién genera, quién elimina, quién aprueba, a qué hora · Pendiente: el usuario real con su perfil y los avisos al equipo de planillas, con los permisos.

---

## CU-REM-35 · Configurar la cadena de aprobación

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-35 | FL-REM-1 | Parámetros › Aprobación | Construido · versiones `3184f42`, `14c53f7` (formato nuevo) y la simple del 20/10/2026 | Reunión con la especialista del 05/10/2026 · maqueta aprobada por Israel el 06/10/2026 · HTML «Aprobación · Ejemplo simple v5», aprobado por Israel el 20/10/2026 |

**Descripción general.** Quién aprueba la planilla de sueldos antes de cerrarla, en orden. Cada paso tiene **quien aprueba** y, opcional, **un suplente**; cualquiera de los dos puede aprobar. **De fábrica, desde el 22/10/2026, un solo paso** (Juan Pérez Gómez, con Andrés Montenegro de suplente) **y «Quien envía la planilla no puede aprobarla» apagado**: pedido de Israel, porque en una demo los dos pasos con la regla encendida obligaban a cambiar de usuario tres veces y la planilla se trababa. Antes venían dos pasos (Juan → Andrés) con la regla encendida; los escenarios de varios pasos se prueban armando esa cadena acá. Una planilla toma la cadena al enviarse: cambiarla después no altera las que ya están en camino. **Desde el 20/10/2026, simple** (Israel: la versión anterior «marea al usuario»): una sola lista de pasos —prepara y envía «quien tenga acceso a Planillas» → 1, 2… con quien aprueba, su cargo y su suplente → planilla aprobada—; «Editar» la vuelve campos en la misma página («Aprueba», «Suplente (opcional)», ↑ ↓ para cambiar el orden, × para quitar un paso, «+ Agregar paso» al final, la casilla de la regla); «Guardar» pide una confirmación corta que solo avisa si un paso puede trabarse; después, «Deshacer». El nombre del paso ya no se escribe: se guarda el cargo de quien aprueba. **El paso que se traba** (una sola persona y la regla encendida) se avisa en una línea bajo la lista y en la confirmación.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La cadena de fábrica**
- **Dado que** el usuario entra a Parámetros › Aprobación sin haberla cambiado
- **Cuando** mira la lista
- **Entonces** ve: Prepara y envía «Quien tenga acceso a Planillas» → 1 · Juan Pérez Gómez (Gerente de Recursos Humanos), suplente Andrés Montenegro → Planilla aprobada
- **Y** debajo, «Quien envía la planilla también puede aprobarla»

**Escenario 1b · Preparación · La cadena de dos pasos (para los escenarios de abajo y de CU-REM-36)**
- **Dado que** el usuario toca «Editar»
- **Cuando** deja en el paso 1 solo a Juan Pérez, agrega un paso 2 con Andrés Montenegro, enciende «Quien envía la planilla no puede aprobarla» y guarda
- **Entonces** ve: 1 · Juan Pérez Gómez → 2 · Andrés Montenegro Lagos, y «Si Juan Pérez o Andrés Montenegro envía la planilla, nadie puede aprobar sus pasos. Un suplente lo resuelve»

**Escenario 2 · Camino feliz · Sumar un suplente**
- **Dado que** el usuario está en la pestaña
- **Cuando** toca «Editar», en el paso 2 abre «Elegir suplente», escribe «xim», elige a Ximena Gutiérrez Choque y toca «Guardar»
- **Entonces** la confirmación dice «La planilla la aprobarán primero Juan Pérez (Gerente de Recursos Humanos) y después Andrés Montenegro (Gerente General)» y avisa solo del paso 1, con «Guardar igual»
- **Y** al guardar, el paso 2 dice «Suplente: Ximena Gutiérrez», aparece «Deshacer» y abajo «Último cambio» con quién y cuándo

**Escenario 3 · Excepción · Un paso sin nadie**
- **Dado que** el usuario tocó «+ Agregar paso» y no eligió a nadie
- **Cuando** quiere guardar
- **Entonces** «Guardar» está apagado y dice «Cada paso necesita a alguien que lo apruebe»; el suplente de ese paso no se puede elegir hasta elegir quién aprueba

**Escenario 4 · Camino feliz · Un solo paso**
- **Dado que** la empresa es chica
- **Cuando** deja un solo paso (la × del último no se puede tocar) y desmarca «Quien envía la planilla no puede aprobarla»
- **Entonces** la misma persona puede preparar, enviar y aprobar, y la confirmación no avisa nada

**Escenario 5 · Camino feliz · Las planillas en camino no cambian**
- **Dado que** una planilla está en aprobación con la cadena de dos pasos
- **Cuando** se cambia la cadena en Parámetros
- **Entonces** esa planilla sigue con sus dos pasos; la confirmación lo dice («Octubre 2026, que ya está en aprobación, sigue como estaba»)

**Escenario 6 · Excepción · Cancelar sin guardar**
- **Dado que** el usuario cambió algo en «Editar»
- **Cuando** toca «Cancelar»
- **Entonces** la lista vuelve a la cadena guardada, sin cambios

**Escenario 7 · Camino feliz · Un paso nuevo al principio**
- **Dado que** la empresa quiere que Ximena revise antes que el Gerente de Recursos Humanos
- **Cuando** toca «Editar», «+ Agregar paso», elige a Ximena y toca ↑ dos veces en ese paso
- **Entonces** Ximena queda como paso 1, Juan como 2 y Andrés como 3; la ↑ del primer paso y la ↓ del último están apagadas
- **Y** la confirmación dice «primero Ximena Gutiérrez (Analista de Nóminas), luego Juan Pérez (…) y después Andrés Montenegro (…)»

**4 · Trazabilidad**
Reunión con la especialista del 05/10/2026: «tiene que pasar por otra cabeza… depende la estructura que tenga cada empresa» · Maqueta: `Propuestas de menu - Remuneracion/Propuesta - Cadena de aprobacion.html` · HTML `Aprobacion · Ejemplo simple v5.html` · Pendiente: aprobar por cargo (hoy se elige una persona), «prepara y envía» solo para algunos, el recordatorio, y los perfiles completos con «Roles y permisos».

---

## CU-REM-36 · Aprobar la planilla paso a paso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-36 | FL-REM-3 | Planilla del mes › paso 3 · Revisar y aprobar, barra de estado | Construido · versión `3184f42` | Reunión con la especialista del 05/10/2026 · maqueta aprobada por Israel el 06/10/2026 |

**Datos para probar.** Con la cadena de fábrica (un paso, quien envía puede aprobar) es «Enviar a aprobación» y «Aprobar planilla», con el mismo usuario. **Los escenarios de varios pasos piden armar antes la cadena de dos pasos** (CU-REM-35, escenario 1b).

**Descripción general.** Al enviar, la barra muestra en qué paso va la planilla, a quién le toca y quién la envió, y debajo la cadena: los pasos hechos (quién y cuándo), el actual y los pendientes. **Aprobar y devolver** solo se habilitan para quien le toca; a los demás se les apagan, con el motivo a la vista. Aprobar el último paso congela la planilla. Devolver pide un comentario, vuelve al borrador y la cadena empieza de cero. Para probarlo: en «Ver como» están Ximena Gutiérrez (prepara), Juan Pérez (Jefe de RRHH) y Andrés Montenegro (Gerencia General).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Enviar**
- **Dado que** Ximena preparó la planilla de octubre
- **Cuando** toca «Enviar a aprobación»
- **Entonces** la barra dice «Paso 1 de 2 · Jefe de RRHH · le toca a Juan Pérez Gómez · enviada por Ximena Gutiérrez Choque»
- **Y** el historial registra «Envió la planilla a aprobación» con el detalle «Cadena: Jefe de RRHH → Gerencia General»

**Escenario 2 · Excepción · No le toca**
- **Dado que** la planilla está en el paso 1
- **Cuando** Ximena o Andrés la miran
- **Entonces** «Aprobar paso 1» y «Devolver al borrador» están apagados, y la barra dice «Estás como Andrés Montenegro Lagos: este paso le toca a Juan Pérez Gómez.»

**Escenario 3 · Camino feliz · Aprobar un paso**
- **Dado que** la planilla está en el paso 1
- **Cuando** Juan toca «Aprobar paso 1»
- **Entonces** la barra pasa a «Paso 2 de 2 · Gerencia General · Le toca a Andrés Montenegro Lagos»
- **Y** en la cadena, el paso 1 dice «Aprobó Juan Pérez Gómez» con la fecha y la hora
- **Y** el historial registra «Aprobó el paso 1 · Jefe de RRHH»

**Escenario 4 · Camino feliz · El último paso congela**
- **Dado que** la planilla está en el paso 2
- **Cuando** Andrés toca «Aprobar paso 2»
- **Entonces** la planilla queda aprobada y congelada, y se abren las salidas
- **Y** el historial registra «Aprobó el paso 2 · Gerencia General: la planilla quedó aprobada y congelada»

**Escenario 5 · Excepción · Quien envía no aprueba**
- **Dado que** Juan envió la planilla y el paso 1 le toca a él
- **Cuando** mira la barra
- **Entonces** «Aprobar paso 1» está apagado y la barra dice «Tú enviaste la planilla: la tiene que aprobar otra persona.»
- **Y** si en Parámetros se apaga «Quien envía la planilla no puede aprobarla», puede aprobarla

**Escenario 6 · Camino feliz · Devolver con comentario**
- **Dado que** la planilla está en el paso 1 y le toca a Juan
- **Cuando** toca «Devolver al borrador», escribe «Revisar los días de Hernán» y confirma
- **Entonces** la planilla vuelve a borrador
- **Y** el historial registra «Devolvió la planilla al borrador en el paso 1 · Jefe de RRHH» con el comentario
- **Y** al reenviarla, la cadena empieza otra vez en el paso 1

**Escenario 7 · Excepción · Devolver sin comentario**
- **Dado que** Juan abrió «Devolver al borrador»
- **Cuando** no escribe el comentario
- **Entonces** el botón para confirmar está apagado

**Escenario 7b · Excepción · Nadie puede aprobar el paso**
- **Dado que** Juan envía la planilla y el paso 1 lo aprueba solo él, con «quien envía no puede aprobarla» activado
- **Cuando** mira la barra
- **Entonces** dice que nadie más puede aprobar ese paso: hay que agregar a otra persona en Parámetros › Aprobación o apagar el interruptor
- **Y** Juan puede devolverla al borrador, para que no quede trabada
- **Y** antes de enviarla, en borrador, la barra ya le avisa: «Si la envías tú, nadie va a poder aprobar el paso 1»

**Escenario 7c · Solo en el prototipo · Aprobar como otra cuenta en un clic**
- **Dado que** a la cuenta de la demo no le toca aprobar el paso (con la cadena de dos pasos, el paso 2 es de Andrés)
- **Cuando** toca «Demo · aprobar paso 2 como Andrés Montenegro» (botón punteado, junto al motivo)
- **Entonces** el paso queda aprobado por Andrés, **sin cambiar de usuario** (la demo sigue como Juan), y el historial dice «Andrés Montenegro Lagos: Aprobó el paso 2 · Gerencia General»
- **Y** en borrador, si quien va a enviar es el único del paso 1, ofrece «Demo · enviar como Ximena Gutiérrez», que la envía en un clic
- **Y** si falta la UFV del mes, el botón de aprobar está apagado, igual que el de verdad
- **Y** este botón no es parte del producto (desde el 22/10/2026 actúa en un clic; antes solo cambiaba de usuario)

**Escenario 7d · Solo en el prototipo · Destrabar una cadena trabada**
- **Dado que** la cadena es «Gerente de Recursos Humanos (solo Juan) → Líder de Marketing (Ana Martínez)», con «quien envía no aprueba» encendido, y Juan envió la planilla
- **Cuando** mira la barra: «Tú enviaste la planilla… Nadie más puede aprobar este paso»
- **Entonces** aparece «Demo · aprobar paso 1 igual, como Juan Pérez», que lo aprueba saltándose la regla, y el historial lo anota: «Solo en la demo: se saltó «quien envía la planilla no puede aprobarla»»
- **Y** el paso 2 ofrece «Demo · aprobar paso 2 como Ana Martínez», aunque Ana sea una cuenta del celular
- **Y** en el producto real la planilla seguiría trabada hasta devolverla al borrador o agregar un suplente

**Escenario 8 · Camino feliz · Una planilla enviada antes de la cadena**
- **Dado que** una planilla quedó en aprobación antes del 06/10/2026, sin cadena
- **Cuando** se abre
- **Entonces** se aprueba en un solo paso, que cualquiera puede aprobar, como antes

**4 · Trazabilidad**
Reunión con la especialista del 05/10/2026 · Pendientes: qué hacer con un error después de aprobar (reabrir o rectificar), los avisos a quien le toca aprobar y los perfiles completos, con «Roles y permisos».

---

# FL-REM-4 · El cálculo

## CU-REM-14 · Quien entra a mitad de mes cobra desde su día de ingreso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-14 | FL-REM-4 | Planilla del mes | Construido · versión `dbd2918` | Pedido de Israel, 04/10/2026 |

**Descripción general.** Con base de 30 días, quien entra a mitad de mes cobra desde su día de ingreso hasta el 30, contando ambos días. Nunca menos de un día. Los días se pueden corregir a mano.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ingresa el 15**
- **Dado que** Ximena ingresó el 15/10/2026 con un haber de Bs 7.600
- **Cuando** se calcula la planilla de octubre
- **Entonces** le tocan 16 días (del 15 al 30)
- **Y** su haber ganado es Bs 7.600 ÷ 30 × 16 = **Bs 4.053,33**
- **Y** ese es el «Haber básico» que va a la planilla del Ministerio (CU-REM-30)

**Escenario 2 · Camino feliz · Ingresa el 31**
- **Dado que** una persona ingresó el 31 de un mes de 31 días
- **Cuando** se calcula ese mes
- **Entonces** le toca 1 día

**4 · Trazabilidad**
Libro: ESC-02. Confirmado con la especialista el 05/10/2026: son 16 días, contando el día que entra. Pendiente: si en la práctica se paga con todos a fin de mes (ver CU-REM-27).

---

## CU-REM-15 · Bono de antigüedad

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-15 | FL-REM-4 | Planilla del mes | Construido | Decreto 21060, artículo 60 · sesión del 12/09/2026 |

**Descripción general.** El bono es 3 salarios mínimos por el porcentaje del tramo de antigüedad. Solo se paga si la ficha dice que la persona está sujeta a bono. **No se prorratea por faltas**; solo en el mes de retiro.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · 22 años**
- **Dado que** Hernán tiene 22 años de antigüedad
- **Cuando** se calcula su bono
- **Entonces** le toca el tramo del 42 %: 3 × 3.300 × 42 % = **Bs 4.158**

**Escenario 2 · Camino feliz · Menos de 2 años**
- **Dado que** Lucía ingresó el 01/02/2026
- **Cuando** se calcula su bono
- **Entonces** no le toca bono: la escala empieza a los 2 años

**Escenario 3 · Camino feliz · 7 años**
- **Dado que** Rubén tiene 7 años de antigüedad
- **Cuando** se calcula su bono
- **Entonces** le toca el 11 %: **Bs 1.089**

---

## CU-REM-16 · Aporte a la Gestora y Aporte Nacional Solidario

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-16 | FL-REM-4 | Planilla del mes | Construido | Sesiones con la especialista del 19/09 y del 05/10/2026 |

**Descripción general.** La Gestora es el 12,71 % del total ganado, para el asegurado dependiente; quien pasa el tope de 60 salarios mínimos lo tiene solo en dos de sus componentes (CU-REM-02). El Solidario se calcula por tramos sobre lo que pasa de Bs 13.000, sobre todo el total ganado, sin tope.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Sueldo alto**
- **Dado que** Hernán tiene un total ganado de Bs 42.658
- **Cuando** se calculan sus aportes
- **Entonces** la Gestora es **Bs 5.421,83** y el Solidario **Bs 2.233,77**

**Escenario 2 · Camino feliz · Solo el primer tramo del Solidario**
- **Dado que** Lucía tiene un total ganado de Bs 14.500
- **Cuando** se calculan sus aportes
- **Entonces** la Gestora es **Bs 1.842,95** y el Solidario **Bs 17,25** (1,15 % de Bs 1.500)

**Escenario 2b · Camino feliz · Los tres tramos del Solidario se suman**
- **Dado que** una persona tiene un total ganado de Bs 37.000, sin bono
- **Cuando** se calcula su Aporte Nacional Solidario
- **Entonces** cada tasa se aplica sobre todo lo que pasa de su piso: 24.000 × 1,15 % + 12.000 × 5,74 % + 2.000 × 11,48 % = 276,00 + 688,80 + 229,60 = **Bs 1.194,40**
- **Y** la boleta queda: Gestora Bs 4.702,70 · RC-IVA Bs 2.756,38 · líquido **Bs 28.346,52**
- **Y** se confirmó con la especialista el 05/10/2026 que los tramos se suman así (si cada tasa fuera solo sobre su franja daría Bs 941,60, y no es así)

**Escenario 2c · Camino feliz · Solo el primer tramo**
- **Dado que** una persona tiene un total ganado de Bs 16.874 (un caso real de la declaración del Solidario de julio)
- **Cuando** se calcula su Aporte Nacional Solidario
- **Entonces** es 3.874 × 1,15 % = **Bs 44,55**, con Gestora Bs 2.144,69, RC-IVA Bs 622,02 y líquido **Bs 14.062,74**
- **Y** la especialista lo comprobó el 05/10/2026 con su declaración real: dio Bs 44,55, así que las tasas vigentes son las incrementadas (con la anterior del 1 % habría sido Bs 38,74)

**Escenario 2d · Camino feliz · Cambiar las tasas no toca el cálculo**
- **Dado que** las tasas vigentes son 1,15 / 5,74 / 11,48 %
- **Cuando** se carga en Parámetros › Descuentos otro juego de tasas con su fecha (por ejemplo 1 / 5 / 10 %)
- **Entonces** las planillas desde esa fecha usan las nuevas: con Bs 37.000 el Solidario pasa a **Bs 1.040,00** y el líquido a Bs 28.480,85

**Escenario 2e · Camino feliz · Sueldo por encima del tope**
- **Dado que** Andrés tiene un total ganado de Bs 250.000
- **Cuando** se calculan sus aportes
- **Entonces** la Gestora es **Bs 26.315,00** y el Solidario **Bs 40.322,50** (detalle en CU-REM-02)

**Escenario 3 · Excepción · Jubilado que no aporta**
- **Dado que** Mario es jubilado y su ficha dice que no aporta a la Gestora
- **Cuando** se calcula su planilla
- **Entonces** no se le descuenta Gestora ni Solidario
- **Y** la celda se marca en ámbar: es un **supuesto**, falta confirmarlo con la especialista

**Escenario 4 · Excepción · Tipo de asegurado distinto del dependiente**
- **Dado que** una persona es minera, estacional o consultora en línea
- **Cuando** se calcula su planilla
- **Entonces** se usa la tasa del dependiente y se avisa que falta su catálogo

---

## CU-REM-17 · RC-IVA cuando la persona no presentó facturas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-17 | FL-REM-4 | Planilla del mes | Construido · versión `dbd2918` | Decisión de Israel, 04/10/2026 |

**Descripción general.** Por ahora se calcula como si nadie hubiera presentado el Formulario 110: neto = total ganado − Gestora − Solidario; sujeto a impuesto = neto − 2 salarios mínimos; impuesto = 13 %; menos el crédito de 13 % de 1 salario mínimo (Bs 429). Nunca da negativo. En la práctica, paga quien tiene un neto mayor a 3 salarios mínimos (Bs 9.900).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El ejemplo del Excel de la especialista**
- **Dado que** el total ganado es Bs 13.667
- **Cuando** se calcula el RC-IVA
- **Entonces** da **Bs 262,89**, igual al centavo que el Excel de la especialista

**Escenario 2 · Camino feliz · Sueldo alto**
- **Dado que** Hernán tiene un neto de Bs 35.002,40
- **Cuando** se calcula su RC-IVA
- **Entonces** sujeto Bs 28.402,40 · impuesto Bs 3.692,31 · menos Bs 429 = **Bs 3.263,31**

**Escenario 3 · Excepción · El impuesto no alcanza al crédito**
- **Dado que** Mario tiene un neto de Bs 9.866
- **Cuando** se calcula su RC-IVA
- **Entonces** el impuesto es Bs 424,58, menor que el crédito de Bs 429
- **Y** el RC-IVA es **Bs 0**, no un número negativo

**4 · Trazabilidad**
Libro: RN-20 · Pendiente: CU-REM-24 (con Formulario 110).

---

## CU-REM-18 · El líquido pagable

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-18 | FL-REM-4 | Planilla del mes | Construido · al día el 10/11/2026 | Estructura de la boleta dictada por Israel, 28/09/2026 · C2 del 03/11/2026 |

**Descripción general.** Líquido pagable = total ganado − Gestora − Solidario − RC-IVA − descuentos de la empresa. **El anticipo no lo resta** (desde el 03/11/2026): se resta después, en «A pagar», lo que falta depositar (CU-REM-131). Sin anticipos, los dos dan lo mismo. Si los descuentos superan lo ganado, la fila se marca con una observación.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Los siete casos**
- **Dado que** están cargados los siete casos de prueba
- **Cuando** se calcula la planilla de octubre de 2026
- **Entonces** los líquidos son: Ximena Bs 3.538,15 · Hernán Bs 31.739,09 · Mario Bs 9.866,00 · Lucía Bs 12.283,63 · Rubén Bs 4.005,73 · Daniela Bs 5.494,90 · Andrés Bs 160.812,37
- **Y** el total es: total ganado **Bs 331.961,33** · descuentos **Bs 104.221,46** · líquido **Bs 227.739,87**
- **Y** como ninguno de los siete tiene anticipo, «A pagar» es igual al líquido en cada fila (recalculado con el motor el 10/11/2026; el 16/12/2026, Rubén y Daniela un centavo menos por el redondeo de la Gestora por componente)

---

## CU-REM-19 · Lo que la ficha no tiene se marca, no se inventa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-19 | FL-REM-4 y FL-REM-5 | Planilla del mes › Revisar | Construido · versión `9129261` | Revisión de la planilla del Ministerio, 05/10/2026 |

**Descripción general.** Si a una persona le falta un dato que la planilla necesita, la celda sale en rojo («Falta») y la barra de fórmula dice qué falta y dónde se completa. Si el sistema asume un valor, la celda sale en ámbar y lo dice.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Falta la nacionalidad**
- **Dado que** la ficha de una persona extranjera no tiene la nacionalidad
- **Cuando** se revisa la planilla en la vista «Formato Ministerio»
- **Entonces** su celda «País de nacionalidad» sale en rojo con «Falta»
- **Y** la barra de fórmula dice «La ficha no tiene la nacionalidad»

**Escenario 2 · Excepción · Falta la jornada**
- **Dado que** la ficha no dice las horas de trabajo por día
- **Cuando** se revisa la columna «Horas pagadas»
- **Entonces** muestra 8, en ámbar, con la explicación «se asumen 8 horas»

**Escenario 3 · Excepción · Falta el haber básico**
- **Dado que** una persona no tiene haber básico en su ficha
- **Cuando** se genera la planilla
- **Entonces** su fila queda sin calcular, con el aviso «Falta en la ficha: haber básico»

---

# FL-REM-5 · Revisar y sacar la planilla

## CU-REM-20 · La planilla desglosada

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-20 | FL-REM-5 | Planilla del mes › paso 3 · Revisar y aprobar | Construido · versión `9129261` | Pedido de Israel sobre la propuesta D, 05/10/2026 |

**Descripción general.** Una hoja tipo Excel: una fila por persona y una columna por concepto. El nombre y los encabezados quedan fijos al desplazarse, y los totales quedan fijos abajo. Las columnas que van a la planilla del Ministerio llevan la marca «OVT». Se elige qué columnas ver en el menú **«Vista»** de la barra (desde el 20/10/2026): vistas rápidas, grupos de columnas y «Elegir columnas una por una»; la elección se recuerda. La hoja **pagina de a 50** y los totales de abajo son de toda la planilla o del filtro, no de la página. Antes se llamaba «hoja de revisión»: se cambió el 06/10/2026 porque a la gente de RR.HH. le sonaba raro (la especialista, reunión del 05/10). En el paso 5, la descarga de todas las columnas se llama «Planilla de sueldos» y baja como `planilla-de-sueldos-AAAA-MM`.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Las vistas rápidas**
- **Dado que** el usuario está en Revisar
- **Cuando** toca «Formato Ministerio»
- **Entonces** la planilla desglosada muestra las 44 columnas de la planilla del Ministerio

**Escenario 2 · Camino feliz · Ocultar un grupo**
- **Dado que** está a la vista el grupo «Identificación»
- **Cuando** el usuario abre «Vista» y desmarca ese grupo
- **Entonces** las 13 columnas de ese grupo se ocultan

**Escenario 3 · Camino feliz · La barra de fórmula**
- **Dado que** el usuario está en la vista «Desglose»
- **Cuando** toca la celda de RC-IVA de Hernán
- **Entonces** la barra de arriba dice: «3.692,31 − 429,00 = 3.263,31 (sin Form. 110; nunca negativo)»

**Escenario 4 · Camino feliz · Descargar lo que se ve**
- **Dado que** el usuario tiene una vista y un filtro elegidos
- **Cuando** abre «Descargar» y toca «Excel», «PDF» o «Separado por comas»
- **Entonces** baja ese formato con esas columnas, esas filas y una fila de totales
- **Y** en Excel los montos son números

---

## CU-REM-21 · Filtrar la planilla con los niveles de Organización

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-21 | FL-REM-5 | Planilla del mes › Revisar | Construido · versión `9129261` | Pedido de Israel, 05/10/2026 |

**Descripción general.** Se filtra con el mismo juego de filtros de CU-REM-29: buscador por nombre o cargo, **regional, sucursal, centro de trabajo, unidad de negocio, unidad organizacional y cargo**. Las opciones son los mismos lugares de la estructura de Organización, con cuántas personas de la planilla hay en cada uno. La regional se deduce de la sucursal. La unidad incluye a sus hijas. **El filtro solo cambia lo que se mira: la planilla sigue siendo una.**

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Por regional**
- **Dado que** están cargados los siete casos de prueba
- **Cuando** el usuario elige la regional «Occidente»
- **Entonces** la planilla desglosada muestra a Ximena, Mario y Rubén
- **Y** los totales son los de esas tres personas, con la leyenda «de 7»

**Escenario 2 · Camino feliz · Dos filtros juntos**
- **Dado que** está elegida «Occidente»
- **Cuando** el usuario agrega la unidad de negocio «Institucional»
- **Entonces** la planilla desglosada muestra a Ximena y Mario

**Escenario 3 · Camino feliz · Por sucursal**
- **Dado que** están cargados los siete casos
- **Cuando** el usuario elige «Sucursal El Prado» (Cochabamba)
- **Entonces** la planilla desglosada muestra solo a Daniela

**Escenario 4 · Camino feliz · Una unidad incluye a sus hijas**
- **Dado que** «Marketing Digital» cuelga de «Marketing»
- **Cuando** el usuario filtra por «Marketing»
- **Entonces** aparecen también las personas de «Marketing Digital»

**Escenario 5 · Excepción · Un lugar sin nadie**
- **Dado que** la «Sucursal Montero» no tiene a nadie en la planilla
- **Cuando** el usuario abre el filtro de sucursal
- **Entonces** Montero aparece con «0» y no se puede elegir

**4 · Trazabilidad**
Organización: el modelo de nodos y BR-ORG-006 (la sucursal de una rama se deduce subiendo el árbol).

---

## CU-REM-22 · Las salidas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-22 | FL-REM-5 | Planilla del mes › paso 4 · Salidas | Construido en parte · versiones `9129261`, `7744175` y `716d8a6` (filtros) · al día el 10/11/2026 | Propuesta D, 05/10/2026 · reunión con la especialista del 05/10/2026 · D7b del aguinaldo, 09/11/2026 |

**Descripción general.** Las salidas se habilitan al aprobar. Hoy funcionan la planilla de sueldos, la del Ministerio, las dos de la Gestora (SIP y Solidario) y la tributaria del RC-IVA (CU-REM-37 a 39). **Cada una sale de lo que muestra la barra de filtros** (desde el 09/11/2026; antes era el desplegable «Sacar de», un valor por vez): las variables de Organización con varios valores, y debajo la **sucursal ante el Ministerio** (las de Parámetros › Entidades, que es como audita el Ministerio), la **sucursal ante la Gestora** y el tipo de trabajador (CU-REM-167). El archivo y el título del PDF llevan el nombre de lo elegido. La Caja de Salud y el banco aparecen como «Pronto».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Antes de aprobar**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario entra a Salidas
- **Entonces** el botón «Descargar» está deshabilitado, con la explicación «Se habilita al aprobar la planilla»

**Escenario 2 · Camino feliz · De una sola regional**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario abre «Filtros», marca «Occidente» en «Regional», aplica y descarga la planilla de sueldos en cualquiera de los tres formatos
- **Entonces** el archivo trae solo a Ximena, Mario y Rubén

**Escenario 3 · Camino feliz · Las opciones de los filtros**
- **Dado que** la planilla de octubre tiene los siete casos de prueba
- **Cuando** el usuario abre «Filtros»
- **Entonces** ve los niveles de Organización y, debajo, «Sucursal ante el Ministerio», «Sucursal ante la Gestora» y «Tipo de trabajador»
- **Y** en «Sucursal ante el Ministerio»: 001 · La Paz · 2 · 002 · Santa Cruz · 3 · 003 · Cochabamba · 1 · 010 · El Alto · 1
- **Y** las opciones sin nadie aparecen apagadas

**Escenario 4 · Camino feliz · De una sucursal ante el Ministerio**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario marca «003 · Cochabamba» en «Sucursal ante el Ministerio», aplica y descarga la planilla del Ministerio para subir a la OVT
- **Entonces** baja `planilla-ovt-2026-10-ministerio-003-cochabamba.csv`, con una sola fila: Daniela, numerada como 1 y con sucursal 003
- **Y** en PDF, el título dice «Octubre 2026 · Ministerio 003 Cochabamba · 1 persona»

**Escenario 5 · Camino feliz · Dos sucursales de Organización bajo una del Ministerio**
- **Dado que** dos sucursales de Organización de La Paz tienen en sus fichas «Sucursal OVT» 001 · La Paz
- **Cuando** el usuario marca «001 · La Paz» en «Sucursal ante el Ministerio»
- **Entonces** el archivo trae a las personas de las dos sucursales juntas

---

## CU-REM-30 · Descargar la planilla del Ministerio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-30 | FL-REM-5 | Planilla del mes › paso 4 · Salidas › Planilla del Ministerio (OVT) | Construido · versiones `08116f6`, `666103d` y `4319661` | Meta de la Etapa 1 |

**Descripción general.** De una planilla aprobada sale el archivo que se sube a la Oficina Virtual de Trámites del Ministerio de Trabajo, tal como lo pide su instructivo: **46 columnas en el orden oficial**, CSV separado por comas en UTF-8, números sin separador de miles y con punto decimal, fechas dd/mm/aaaa, sí/no como 1/0, nombres y apellidos en mayúsculas **sin tildes** (la Ñ se conserva), y cada catálogo como código. Si a alguien le falta un dato obligatorio, el archivo no se descarga y la pantalla dice qué falta y a quién. En «Haber básico» va lo ganado por los días pagados, no el sueldo del contrato. Si el haber del contrato es menor al mínimo, se avisa sin bloquear; desde el 13/11/2026 también antes de aprobar, en las observaciones del mes (CU-REM-78). Se puede ver cómo sale antes de descargar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Descargar para subir a la OVT**
- **Dado que** la planilla de octubre está aprobada, con los siete casos de prueba y la clasificación laboral 5 configurada
- **Cuando** el usuario va a Salidas y toca «Para subir a la OVT»
- **Entonces** baja `planilla-ovt-2026-10.csv`, separado por comas, con la fila de títulos y una fila por persona
- **Y** al abrirlo, los títulos con acento («NÚMERO DE DOCUMENTO») se leen bien

**Escenario 1b · Camino feliz · En Excel**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario toca «Excel» en la tarjeta de la planilla del Ministerio
- **Entonces** baja `planilla-ovt-2026-10.xlsx` con las 46 columnas, una por celda, y la fila de títulos fija
- **Y** los montos son números que se pueden sumar, y los códigos con cero adelante («001», el NUA de Mario «0874157403») conservan el cero

**Escenario 1c · Camino feliz · En PDF**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario toca «PDF»
- **Entonces** se abre el cuadro de impresión con la planilla en hoja apaisada, y se puede guardar como PDF

**Escenario 2 · Camino feliz · Cómo sale una fila**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario toca «Ver cómo sale»
- **Entonces** la fila de Hernán dice: `2,CI,3318476,CB,05/11/1972,SALAZAR,VARGAS,HERNAN,BOLIVIA,M,0,1,0,0,01/03/2004,,,1,3,1998331847,002,5,GERENTE DE OPERACIONES,1,1,30,8,38500,4158,0,…,0,3263.31,4265.8,5421.83,0`

**Escenario 2b · Camino feliz · Haber básico de quien entró a mitad de mes**
- **Dado que** Ximena entró el 15/10/2026 con un haber de Bs 7.600
- **Cuando** se mira su fila
- **Entonces** «Días pagados» es 16 y «Haber básico» es **4053.33**, no 7600
- **Y** en la planilla de noviembre su «Haber básico» es 7600
- **Y** en la planilla desglosada, vista «Formato Ministerio», su columna «Haber ganado» dice 4.053,33 y la fórmula aclara que es el «Haber básico» de la planilla del Ministerio

**Escenario 3 · Camino feliz · Los códigos**
- **Dado que** Lucía tiene pasaporte argentino y contrato a plazo fijo
- **Cuando** se mira su fila
- **Entonces** el tipo de documento es «PASAPORTE», el lugar de expedición queda vacío, el país es «ARGENTINA» y la modalidad es «2»

**Escenario 4 · Camino feliz · El complemento del carnet**
- **Dado que** el carnet de Rubén tiene complemento «1E»
- **Cuando** se mira su fila
- **Entonces** el número de documento es «8812307-1E»

**Escenario 5 · Camino feliz · Sin tildes, con Ñ**
- **Dado que** una persona se llama «Gutiérrez» y otra «Muñoz»
- **Cuando** se arma el archivo
- **Entonces** salen «GUTIERREZ» y «MUÑOZ»

**Escenario 6 · Camino feliz · Jubilado**
- **Dado que** Mario es jubilado y no aporta a la Gestora
- **Cuando** se mira su fila
- **Entonces** «Jubilado» es 1, «¿Aporta a la AFP?» es 0 y «Aporte AFP» es 0

**Escenario 7 · Excepción · Antes de aprobar**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario va a Salidas
- **Entonces** los tres botones (Excel, PDF y para subir a la OVT) están deshabilitados, con la explicación «Se habilita al aprobar la planilla»

**Escenario 8 · Excepción · Faltan datos obligatorios**
- **Dado que** una persona tiene un carnet de extranjero, la Gestora «En proceso» y no tiene NUA, caja de salud ni sucursal OVT
- **Cuando** el usuario va a Salidas
- **Entonces** el botón está deshabilitado y la tarjeta dice cuántas personas están listas y a cuántas les faltan datos
- **Y** la sección «Antes de descargar» lista a esa persona con cada falta: que el Ministerio solo acepta CI o pasaporte, que su afiliación a la Gestora está en proceso y falta el NUA/CUA, que falta la caja de salud y la sucursal OVT
- **Y** el botón «Abrir su ficha» lleva a editarla

**Escenario 8b · Excepción · Afiliación a la Gestora en proceso**
- **Dado que** una persona recién entra y su ficha dice Gestora «En proceso», sin NUA/CUA
- **Cuando** el usuario va a Salidas
- **Entonces** la descarga de la planilla del Ministerio se bloquea
- **Y** la persona aparece con un solo aviso: «Su afiliación a la Gestora está en proceso: falta el NUA/CUA para declararlo» (no «la Gestora tiene que ser 1, 2 o 3» ni, aparte, «falta el NUA/CUA»)
- **Y** cuando en su ficha se elige «Gestora Pública» y se carga el NUA/CUA, el aviso desaparece

**Escenario 9 · Camino feliz · De una sola sucursal**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario abre «Filtros», marca «El Prado» en «Sucursal», aplica y descarga
- **Entonces** el archivo trae solo a Daniela, numerada como 1

**Escenario 10 · Excepción · Haber menor al mínimo: avisa sin bloquear**
- **Dado que** el haber del contrato de Rubén se cambia a Bs 3.000 en su ficha y la planilla está aprobada
- **Cuando** el usuario va a Salidas
- **Entonces** el botón de descarga sigue habilitado
- **Y** aparece «Para revisar antes de subirla · 1 persona», con Rubén y el texto «Su haber del contrato (Bs 3.000,00) es menor al salario mínimo (Bs 3.300,00): la OVT no acepta declarar menos del mínimo»
- **Y** la tarjeta de la planilla del Ministerio dice «Hay un aviso para revisar antes de subirla»

**Escenario 11 · Camino feliz · Quien entra a mitad de mes no dispara el aviso**
- **Dado que** Ximena declara 4.053,33 en octubre, pero su haber del contrato es 7.600
- **Cuando** el usuario va a Salidas
- **Entonces** no aparece ningún aviso por ella

**3 · Matriz de decisión**

| Planilla aprobada | Faltan datos obligatorios | Hay personas | Botón de descarga |
|---|---|---|---|
| No | — | — | Apagado: «Se habilita al aprobar la planilla» |
| Sí | Sí | — | Apagado: «Primero hay que completar los datos que faltan» |
| Sí | No | No | Apagado |
| Sí | No | Sí | **Habilitado** (si hay avisos, se muestran, pero no lo apagan) |

**4 · Trazabilidad**
Libro: D-01 y D-01b (instructivo del Ministerio, campos y catálogos) · Comprobado contra la planilla real de junio de Pío Rico: «Aporte AFP» = 12,71 % y «Aporte caja de salud» = 10 % del total ganado · **Haber básico de quien entra a mitad de mes:** va lo ganado por los días pagados (especialista, reunión del 05/10/2026; versión `666103d`) · **Aviso del mínimo sin bloquear:** decisión de Israel, 06/10/2026 · **Supuesto sin respuesta:** el Aporte Solidario no va en esta planilla y «Otros descuentos» lleva el anticipo (pregunta 8) · Pendiente: retiro a mitad de mes (CU-REM-23).

---

## CU-REM-37 · Declaración de la Gestora · SIP

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-37 | FL-REM-5 | Planilla del mes › paso 4 · Salidas › Gestora · SIP (aportes) | Construido · versión `b876c0e` | Archivo real de julio de 2026 `[F14 SIP]` · pedido de Israel del 06/10/2026 |

**Descripción general.** La declaración de aportes al Sistema Integral de Pensiones, con las 16 columnas del archivo real: tipo de documento (I nacional, E extranjero), número, complemento, CUA, nombre en cinco partes —primer y segundo apellido, apellido de casada, primer y segundo nombre—, novedad del mes con su fecha, días cotizados, tipo de asegurado, total ganado y cotización adicional. Entran quienes aportan a la Gestora. **Hoy:** la novedad es solo «I» (el ingreso del mes); el retiro llega con el finiquito; licencias y suspensiones, más adelante. Tipo de asegurado D. Cotización adicional 0.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Quién entra y cómo sale**
- **Dado que** la planilla de octubre está aprobada con los siete casos
- **Cuando** el usuario toca «Ver cómo sale» en «Gestora · SIP»
- **Entonces** salen 6 filas: todos menos Mario, que no aporta
- **Y** Ximena sale con la novedad «I», la fecha 2026-10-15 y 16 días cotizados: `1|I|7845120||4110228763|GUTIERREZ|CHOQUE||XIMENA||I|2026-10-15|16|D|4053.33|0`

**Escenario 2 · Camino feliz · Extranjera con pasaporte**
- **Dado que** Lucía tiene pasaporte argentino
- **Cuando** se mira su fila
- **Entonces** el tipo es «E» y el número sale completo, con letras: «AAG492118»

**Escenario 3 · Excepción · Sin CUA**
- **Dado que** una persona no tiene CUA en su ficha
- **Cuando** el usuario va a Salidas
- **Entonces** la descarga sigue habilitada y aparece en «Para revisar antes de subirlas», para la Gestora: la declaración real de julio trae una fila así

**Escenario 4 · Excepción · Faltan datos**
- **Dado que** a una persona le falta el número de documento o el nombre
- **Cuando** el usuario va a Salidas
- **Entonces** esa descarga se apaga y la persona aparece en «Antes de descargar», para la Gestora, con el botón «Abrir su ficha»

**4 · Trazabilidad**
Libro: D-03 · Pendientes: las novedades R, L y S; los tipos de asegurado M, E y CL; cómo se sube a la plataforma de la Gestora (Excel u otro formato, quizás TXT).

---

## CU-REM-38 · Declaración de la Gestora · Aporte Nacional Solidario

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-38 | FL-REM-5 | Planilla del mes › paso 4 · Salidas › Gestora · Aporte Nacional Solidario | Construido · versión `b876c0e` | Archivo real de julio de 2026 `[F14 ANS]` |

**Descripción general.** Las 11 columnas de la declaración del Solidario: la misma identificación que el SIP y el «total ganado solidario (sin considerar tope de 60 salarios mínimos)», que es el ganado real porque el Solidario no tiene tope. **Solo entran quienes lo pagan**; si en el mes nadie pasa de Bs 13.000, la tarjeta dice que no corresponde y no se descarga.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Solo quienes lo pagan**
- **Dado que** la planilla de octubre está aprobada con los siete casos
- **Cuando** el usuario toca «Ver cómo sale»
- **Entonces** salen 3 filas: Hernán (42.658), Lucía (14.500) y Andrés (250.000, sin tope)

**Escenario 2 · Excepción · Nadie lo paga**
- **Dado que** ese mes nadie pasa de Bs 13.000
- **Cuando** el usuario va a Salidas
- **Entonces** la tarjeta dice «la declaración del Solidario no corresponde» y la descarga está apagada con «No hay a nadie que declarar»

**4 · Trazabilidad**
Libro: D-03 · Reunión con la especialista del 05/10/2026: el Solidario no tiene tope.

---

## CU-REM-39 · Planilla tributaria del RC-IVA

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-39 | FL-REM-5 | Planilla del mes › paso 4 · Salidas › Impuestos · Planilla tributaria RC-IVA | Construido · versión `b876c0e` | Archivo real de julio de 2026 `[F15]` |

**Descripción general.** Las 18 columnas de la planilla tributaria que se presenta a Impuestos, una fila por persona de la planilla: código del dependiente (CUR), nombre en un solo campo con los apellidos primero, ingreso neto, 2 salarios mínimos, base imponible, impuesto, 13 % de un mínimo, impuesto neto, casilla 693 del Formulario 110, los saldos a favor del fisco y del dependiente, el saldo anterior con su mantenimiento de valor por UFV, el saldo utilizado, lo retenido y el saldo para el mes siguiente. El Excel trae también la hoja **«DATOS»** con el período y las UFV. **Hoy, sin Formulario 110:** la casilla 693 y los saldos van en 0, así que lo retenido es el RC-IVA de la planilla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cómo sale**
- **Dado que** la planilla de octubre está aprobada con los siete casos
- **Cuando** el usuario toca «Ver cómo sale»
- **Entonces** salen 7 filas; la de Hernán: `2|RC-3318-47|SALAZAR VARGAS HERNAN|35002.4|6600|28402.4|3692.31|429|3263.31|0|3263.31|0|0|0|0|0|3263.31|0`

**Escenario 2 · Camino feliz · El Excel con su hoja de datos**
- **Dado que** la planilla está aprobada
- **Cuando** el usuario descarga la planilla tributaria en Excel
- **Entonces** el archivo tiene dos hojas: «Tributaria» con las 18 columnas, y «DATOS» con el período, la UFV anterior y la UFV actual

**Escenario 3 · Excepción · Falta la UFV del cierre**
- **Dado que** en Parámetros › RC-IVA no está cargada la UFV del 31/10/2026
- **Cuando** el usuario va a Salidas
- **Entonces** un aviso dice que la hoja «DATOS» la lleva vacía; la descarga sigue habilitada (hoy no cambia ningún número)

**Escenario 4 · Excepción · Sin código de dependiente**
- **Dado que** una persona no tiene «Código dependiente RC-IVA» en su ficha
- **Cuando** el usuario va a Salidas
- **Entonces** aparece en «Para revisar antes de subirlas», para Impuestos, sin bloquear: la planilla real trae filas así

**4 · Trazabilidad**
Libro: D-04 y RN-20 · Pendiente: el Formulario 110 y el arrastre de saldos con su actualización por UFV. · **22/10/2026:** la casilla 693 y los saldos ya no van en 0: salen del Formulario 110 y de la planilla del mes anterior (**CU-REM-108**).

---

## CU-REM-40 · La planilla de sueldos en formato estándar, para revisar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-40 | FL-REM-5 | Planilla del mes › paso 4 · Salidas › Planilla de sueldos · formato estándar | Construido · versión `ed81faf` | Pedido de Israel del 10/10/2026, sobre el Excel «Planilla de sueldos» de la especialista (hoja «Sueldos») |

**Descripción general.** Una descarga en Excel con la forma de la planilla de sueldos que se arma a mano, para **revisar la planilla antes de aprobarla**. Es la única salida que se baja sin aprobar. Lleva el encabezado (razón social, número de empleador del Ministerio, «Correspondiente al mes de …», ciudad, fecha de cierre, «Expresado en Bolivianos»), las **34 columnas en el orden del Excel** y una fila de **TOTALES**. Van los **valores que calculó el sistema, no fórmulas**. Lo que el sistema todavía no calcula sale en 0: horas del feriado, faltas y atrasos, préstamos y seguro de salud. «Otros bonos» = bono de producción + subsidio de frontera + otros bonos; «Otros descuentos» = anticipo de quincena. Respeta los filtros del paso (toda la empresa, o lo que se marque en ellos; CU-REM-167) y queda en el historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Bajarla antes de aprobar**
- **Dado que** la planilla de octubre de 2026 está en borrador con los siete casos
- **Cuando** el usuario va al paso 4 · Salidas y toca «Excel» en «Planilla de sueldos · formato estándar»
- **Entonces** se descarga `planilla-de-sueldos-estandar-2026-10.xlsx`, con la hoja «Sueldos»; las demás salidas siguen apagadas hasta aprobar
- **Y** el historial anota «Descargó la planilla de sueldos en formato estándar (Excel)»

**Escenario 2 · Camino feliz · La fila de Hernán**
- **Dado que** el archivo bajado en el escenario 1
- **Cuando** el usuario busca a Hernán Salazar Vargas
- **Entonces** su fila dice: documento 3318476, extensión CB, ingreso 01/03/2004, haber básico 38.500, jornal diario 1.283,33, 30 días, haber ganado 38.500, «22 años, 7 meses y 30 días», 22 años, bono 4.158, horas 0, otros bonos 0, total ganado 42.658, AFP 5.421,83, Solidario 2.233,77, RC-IVA 3.263,31, faltas, préstamos y seguro 0, otros descuentos 0, total descuentos 10.918,91, líquido 31.739,09

**Escenario 3 · Camino feliz · Encabezado y totales**
- **Dado que** el mismo archivo
- **Cuando** el usuario mira las cuatro filas de arriba y la última
- **Entonces** arriba dice «FarmaVida S.R.L.», «Planilla de sueldos», «Correspondiente al mes de Octubre 2026», «Santa Cruz», «31/10/2026» y «Expresado en Bolivianos», con «Dato», «Cantidad» y «Asistencia / opcional» sobre sus columnas
- **Y** la fila TOTALES suma 331.961,33 de total ganado, 104.221,44 de descuentos y 227.739,89 de líquido

**Escenario 4 · Camino feliz · Solo una parte de la empresa**
- **Dado que** en «Filtros» está marcada una sucursal
- **Cuando** el usuario baja el formato estándar
- **Entonces** salen solo las personas de esa sucursal, numeradas desde 1, con sus totales; el nombre del archivo lleva la sucursal

**Escenario 5 · Excepción · Nadie en la planilla**
- **Dado que** la planilla del mes no tiene a nadie
- **Cuando** el usuario va a Salidas
- **Entonces** el botón «Excel» del formato estándar está apagado con «No hay a nadie en la planilla»

**Escenario 6 · Excepción · El número de empleador no existe todavía**
- **Dado que** el sistema no guarda el número de empleador del Ministerio
- **Cuando** el usuario abre el archivo
- **Entonces** la segunda fila dice «N° EMPLEADOR MINISTERIO DE TRABAJO: (falta cargarlo)», sin inventar un número

**4 · Trazabilidad**
Excel «Planilla de sueldos» de la especialista, hoja «Sueldos» (BANDEJA) · Diferencias de sus fórmulas con lo confirmado el 05/10: Solidario a 1 / 5 / 10 % por tramo único y RC-IVA que mira la fila de abajo; por eso el archivo lleva valores · Pendiente: el número de empleador del Ministerio en Datos de la empresa.

---

# FL-REM-6 · Bonos de la empresa

Los bonos que la empresa decide pagar, aparte de los de ley (Etapa 2). Desde el 20/10/2026 viven en el menú **Bonos › Catálogo de bonos** (antes «Bonos de la empresa») y **Bonos › Carga mensual** (antes «Montos del mes»); crear o editar un bono es una pantalla propia. El diseño sale del HTML «Bonos · Ejemplo de mejora», v1 a v10, aprobado por Israel, y está pensado para empresas de 100 a 2.500 personas.

Para probarlos: **Datos de la demo › «Bonos de la empresa de ejemplo»**, que carga los siete casos si faltan y cinco bonos: **Responsabilidad** (Bs 500 fijo, solo con nombre: Hernán, Lucía y Andrés), **Movilidad** (Bs 300 fijo a la Sucursal Sopocachi —Ximena y Mario—, de octubre a marzo), **Producción** (5 % del haber básico a la unidad Operaciones: Hernán y Rubén), **Comisión de ventas** (variable, a la unidad Ventas más Lucía con nombre; Daniela está asignada a mano a **Lucía**, que adjunta un PDF firmado y **Andrés** aprueba antes de RRHH) y **Proyecto ERP** (Bs 1.000 a Ximena y Mario, solo el mes siguiente). Los resultados de este flujo son de la planilla de **octubre de 2026**.

## CU-REM-41 · Crear un bono

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-41 | FL-REM-6 | Bonos › Catálogo de bonos › Nuevo bono (pantalla propia) | Construido · versiones `5254c91`, `1d6ce38` y `d8a5c70` | HTML «Bonos de la empresa · Análisis y propuesta» (16 y 17/10/2026) · HTML «Bonos · Ejemplo de mejora», v2 a v10 (19 y 20/10/2026) |

**Descripción general.** Un bono se crea una vez y sale solo en cada planilla. Desde el 24/12/2026 **se crea por pasos** (sin subir): **1 · El bono**, **2 · Cuándo se paga**, **3 · Quiénes lo reciben**, **Quién carga los montos** (solo si cambia cada mes) y **Revisar**, con la boleta de ejemplo y el costo siempre al lado. «Seguir» se activa cuando el paso está completo y, si no, dice qué falta. **Editar** sigue siendo una sola página con cuatro bloques numerados —**1 · Qué bono es** (nombre, descripción opcional y cómo se calcula), **2 · Cuándo corre**, **3 · A quién le toca** y **4 · Quién carga los montos** (solo en los variables)— y, a la derecha, **«Así queda»**: lo elegido en palabras, lo que cuesta, **Guardar** y lo que falta para poder guardar. Las formas de calcular son **Monto fijo**, **% del haber básico** y **Variable** (antes «Monto del mes»: repetía el nombre de la sección). Todo bono va al total ganado: cotiza a la Gestora y a la Caja y entra al RC-IVA (Ley 065). En la planilla del Ministerio todos van a «Otros bonos y pagos».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un monto fijo**
- **Dado que** el usuario está en el catálogo
- **Cuando** toca «Nuevo bono», escribe «Responsabilidad», elige «Monto fijo» Bs 500 y toca «Seguir»; deja «No tiene fin» y toca «Seguir»; elige «Personas que yo elija», suma a Hernán, Lucía y Andrés y toca «Seguir»
- **Entonces** al lado la boleta de ejemplo dice «Responsabilidad 500,00», el costo pasa de «por persona Bs 586,05» a «por 3 personas Bs 1.758,15», y «Revisar» muestra el bono, desde cuándo y las tres personas, cada uno con «Cambiar»
- **Y** al tocar «Crear bono» vuelve al catálogo, el bono aparece en «Corren en octubre 2026» y su historial anota «Creó el bono»

**Escenario 2 · Camino feliz · La descripción**
- **Dado que** el usuario escribe en «Descripción» «Para quien tiene gente a cargo»
- **Cuando** mira el contador y llega a «Revisar»
- **Entonces** el contador dice cuántos caracteres de 300 lleva, y la descripción aparece debajo del nombre en «Revisar» (al editar, en «Así queda»)
- **Y** en el catálogo el bono lleva el ícono ⓘ: al tocarlo, un globo muestra la descripción sin abrir el bono

**Escenario 3 · Excepción · Falta un dato**
- **Dado que** el formulario está a medio llenar
- **Cuando** falta el nombre, el monto o el porcentaje, el mes de inicio, la regla de «Según Organización» o la persona en «Solo con nombre»
- **Entonces** «Seguir» está apagado y al lado dice qué falta, por ejemplo «Agregue un nombre al bono» o «Escriba el monto del bono», y no se puede tocar un paso más adelante
- **Y** a un paso ya completo se puede volver tocando su círculo

**Escenario 4 · Excepción · Salir sin guardar**
- **Dado que** el usuario cambió algo
- **Cuando** intenta ir a otra pantalla del menú
- **Entonces** el sistema pregunta antes de descartar los cambios; «Descartar» y «‹ Catálogo de bonos» vuelven sin guardar

**4 · Trazabilidad**
HTML de análisis, versiones 4 a 7 · HTML «Bonos · Ejemplo de mejora», v2 (pantalla propia), v4 (descripción) y v7 (nombres) · Ley 065 (libro, F31).

---

## CU-REM-42 · A quién le toca un bono

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-42 | FL-REM-6 | Un bono › 3 · A quién le toca | Construido · versiones `5254c91`, `d8a5c70` y `4047f7f` (rediseño) | HTML «Bonos · Ejemplo de mejora», v3 y v9 (20/10/2026) · HTML «Bonos · Elegir personas», v1 a v5 (21/10/2026) |

**Descripción general.** Tres modos: **Toda la empresa**, **Según Organización** o **Solo con nombre** (al crear por pasos se llaman «Toda la empresa», «Un área o un cargo» y «Personas que yo elija»; el Excel, «Una lista en Excel»). En «Según Organización» la regla son **criterios**: los **niveles que la empresa encendió en Organización**, con su nombre y en su orden, agrupados como allá (**Estructura física** y **Estructura organizacional**), más **Del cargo** (cargo, nivel de mando, tipo de cargo). **Entre criterios es «y»; dentro de uno, «o».** La unidad organizacional se elige en un árbol e incluye lo de adentro. Arriba, una **oración** dice la regla en palabras. Las personas se ven en **tablas** (no en pastillas) con buscador, filtros y páginas: «Cumplen la regla» o «Les toca», «Agregadas con nombre» y «Excluidas». **Los cargos de tipo Externo nunca entran**: no generan planilla. Quien se cambia de lugar en Organización entra o sale del bono solo. Detalle de cada parte en **CU-REM-91 a 97** (21/10/2026).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un criterio**
- **Dado que** el usuario edita «Producción»
- **Cuando** mira el bloque 3
- **Entonces** la oración dice «Le toca a quien está en **Operaciones** (y lo de adentro)», el renglón «Unidad organizacional · es · Operaciones» muestra cuántas personas cumple, y la cuenta dice «2 personas»

**Escenario 2 · Camino feliz · Dos criterios se cruzan, dos valores se suman**
- **Dado que** el usuario edita «Comisión de ventas» (unidad Ventas, más Lucía con nombre)
- **Cuando** agrega el criterio «Sucursal» con «Casa Matriz Equipetrol»
- **Entonces** aparece un renglón nuevo con un separador «y», y la oración dice «Le toca a quien trabaja en Casa Matriz Equipetrol **y** está en Ventas (y lo de adentro), más 1 con nombre»
- **Y** si suma «Sucursal El Prado» al mismo criterio, aparece «Casa Matriz Equipetrol **o** Sucursal El Prado»

**Escenario 3 · Camino feliz · El árbol de unidades**
- **Dado que** la empresa tiene unidades anidadas
- **Cuando** el usuario abre el criterio «Unidad organizacional» y marca una unidad en el árbol
- **Entonces** sus unidades de adentro quedan marcadas en gris (incluidas) y cada unidad muestra cuánta gente tiene, contando las de adentro

**Escenario 4 · Camino feliz · Excepciones**
- **Dado que** el bono es por regla
- **Cuando** el usuario usa «Agregar personas» en «Agregadas con nombre» para sumar a alguien que no cumple la regla, y «Excluir» en una fila de «Cumplen la regla»
- **Entonces** las pestañas dicen «Agregadas con nombre · 1» y «Excluidas · 1», y la oración termina en «más 1 con nombre, menos 1 excluida»

**Escenario 5 · Camino feliz · Solo con nombre**
- **Dado que** el bono es para pocas personas, como «Responsabilidad»
- **Cuando** el usuario elige «Solo con nombre»
- **Entonces** desaparecen los criterios, las personas se eligen con «Agregar personas» (buscador, varias a la vez o «Pegar una lista») y se ven en la tabla «Personas con nombre»; la oración dice «Le toca solo a Hernán…, Lucía… y Andrés…»

**Escenario 6 · Excepción · Un Externo**
- **Dado que** una persona ocupa un cargo de tipo Externo
- **Cuando** el bono es de toda la empresa o la regla la alcanza
- **Entonces** no entra, y el bloque lo avisa: «Los cargos de tipo Externo no entran nunca: no generan planilla»

**3 · Matriz de decisión**

| Modo | Está excluida | Sumada con nombre | Cumple todos los criterios | ¿Le toca? |
|---|---|---|---|---|
| Cualquiera | Sí | — | — | No |
| Toda la empresa | No | — | — | Sí (salvo Externo) |
| Según Organización | No | Sí | — | Sí |
| Según Organización | No | No | Sí | Sí |
| Según Organización | No | No | No | No |
| Solo con nombre | No | Sí / No | — | Solo si está con nombre |

**4 · Trazabilidad**
HTML «Bonos · Ejemplo de mejora», v3 (escala) y v9 (Organización) · Filtros de la planilla (CU-REM-37) · BR-ORG-006 (lo que la ficha no dice se deduce subiendo por el árbol).

---

## CU-REM-91 · Dar un bono a una regional, una sucursal y un área, sin su gerente

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-91 | FL-REM-6 · FL-REM-7 | Un bono (o un descuento) › 3 · A quién le toca › Según Organización | Construido · versión `4047f7f` | Israel, 21/10/2026: «como usuario quiero poder dar un bono a la regional de La Paz, de la sucursal La Paz 2, a las áreas de ventas y excluir al gerente de ventas» · HTML «Bonos · Elegir personas», v3 a v5 |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** darle un bono a quienes trabajan en la **regional La Paz**, en la **sucursal La Paz 2** y en el **área de Ventas**, **excluyendo al Gerente de Ventas**, **para** premiar al equipo comercial de esa sucursal sin tener que elegir a cada persona y sin que el bono le llegue a quien lo dirige.

**Descripción general.** En «Según Organización» la regla es un renglón por criterio: el nombre del nivel, «es» (o «es una de», con varios valores), los valores elegidos, cuántas personas cumple ese criterio solo, y ✕ para quitarlo. **Entre renglones es «y»** (la persona tiene que cumplir todos); **dentro de un renglón es «o»** (cualquiera de los valores). Los valores se eligen en una lista con buscador, casillas y cuántas personas hay en cada uno; la unidad organizacional se elige en un árbol que incluye lo de adentro. Arriba, la oración dice la regla en palabras y la cuenta de personas. Debajo, la pestaña **«Cumplen la regla»** con la tabla de quienes entran, y en cada fila **«Excluir»**.

**Datos para probar.** En una empresa real: regional «La Paz», sucursal «La Paz 2», unidad «Ventas», cargo «Gerente de Ventas». **En la demo** («Datos de la demo › Colaboradores para Remuneración»): la regional se llama «Occidente», las sucursales «Sucursal Sopocachi» y «Sucursal 16 de Julio», y la unidad «Ventas» (con Daniela Rocha, 75, en Sucursal El Prado). La lógica es la misma.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La regional**
- **Dado que** el usuario crea un bono nuevo y elige «Según Organización»
- **Cuando** toca «+ Agregar criterio», elige «Región» (o como la llame la empresa) en «Estructura física» y marca «La Paz»
- **Entonces** aparece el renglón «Región · es · La Paz · N personas», la oración dice «Le toca a quien trabaja en **La Paz**» y la pestaña «Cumplen la regla» muestra a esas N personas

**Escenario 2 · Camino feliz · Se suma la sucursal («y»)**
- **Dado que** la regla tiene «Región: La Paz»
- **Cuando** agrega el criterio «Sucursal» y marca «La Paz 2»
- **Entonces** aparece un separador «y» entre los dos renglones, la oración dice «Le toca a quien trabaja en **La Paz** **y** en **La Paz 2**», y la cuenta baja a quienes cumplen las dos cosas

**Escenario 3 · Camino feliz · Se suma el área, con lo de adentro**
- **Dado que** la regla tiene región y sucursal
- **Cuando** agrega «Unidad organizacional», abre el árbol y marca «Ventas»
- **Entonces** las unidades que cuelgan de Ventas quedan marcadas en gris (incluidas), la oración termina en «y está en **Ventas** (y lo de adentro)» y la tabla muestra solo a la gente de Ventas de La Paz 2

**Escenario 4 · Camino feliz · Se excluye al gerente**
- **Dado que** el Gerente de Ventas de La Paz 2 aparece en «Cumplen la regla»
- **Cuando** el usuario toca «Excluir» en su fila (o «Excluir personas», busca «Gerente de Ventas» y lo tilda)
- **Entonces** sale de «Cumplen la regla», aparece en la pestaña «Excluidas · 1», la oración termina en «menos 1 excluida» y la cuenta de personas baja en 1
- **Y** al guardar, en la planilla el gerente no recibe el bono y el resto del equipo sí

**Escenario 5 · Camino feliz · Dos valores en un criterio («o»)**
- **Dado que** la regla tiene «Sucursal: La Paz 2»
- **Cuando** el usuario abre el renglón y marca también «La Paz 1»
- **Entonces** el renglón dice «es una de · La Paz 2, La Paz 1» y la oración «trabaja en La Paz 2 **o** La Paz 1»

**Escenario 6 · Camino feliz · Quien llega después entra solo**
- **Dado que** el bono es «La Paz · La Paz 2 · Ventas, menos el gerente»
- **Cuando** RRHH da de alta a una vendedora nueva en Ventas de La Paz 2
- **Entonces** la vendedora entra sola al bono, sin tocarlo, y el gerente sigue excluido

**Escenario 7 · Excepción · Nadie cumple**
- **Dado que** la regla cruza una sucursal y un área que no tienen gente en común
- **Cuando** el usuario mira la pestaña «Cumplen la regla»
- **Entonces** ve «Nadie cumple la regla · Agregue un criterio o revise los que hay: entre criterios es «y».», y «Así queda» dice 0 personas

**3 · Matriz de decisión**

| Región La Paz | Sucursal La Paz 2 | En Ventas (o adentro) | Excluido | ¿Le toca? |
|---|---|---|---|---|
| Sí | Sí | Sí | No | Sí |
| Sí | Sí | Sí | Sí | No |
| Sí | Sí | No | — | No |
| Sí | No | Sí | — | No |
| No | — | — | — | No |

**4 · Trazabilidad**
Israel, 21/10/2026 (la historia) · CU-REM-42 · HTML «Bonos · Elegir personas», v3 (criterios, ref. Intercom y Mailchimp).

---

## CU-REM-92 · Los criterios siguen a Organización

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-92 | FL-REM-6 · FL-REM-7 | Un bono o descuento › 3 · A quién le toca › «+ Agregar criterio» · Organización › Configuración de niveles | Construido · versión `4047f7f` | Pregunta de Israel (21/10): «¿agregar criterios está basado en cómo se maneja el módulo de Organización?» · HTML v4 |

**Historia de usuario.** **Como** responsable de RRHH de un banco, **quiero** que los criterios del bono usen los niveles que mi empresa configuró en Organización —«Agencia» y no «Sucursal», mi nivel propio «Distrito»—, **para** armar la regla con las palabras de mi empresa y poder usar todos mis niveles.

**Descripción general.** «+ Agregar criterio» ofrece los niveles **encendidos** de Organización, **con el nombre y en el orden** que les puso la empresa, agrupados igual que allá: **Estructura física** y **Estructura organizacional**; y debajo, **Del cargo**: Cargo, Nivel de mando y Tipo de cargo, que no dependen de la estructura. Un nivel propio dice «nivel propio de la empresa». Los niveles que se anidan (la unidad organizacional) dicen «incluye lo de adentro». La persona se ubica en cada nivel subiendo por el árbol desde lo que dice su ficha, así que un nivel propio entre la regional y la sucursal funciona sin cargar nada nuevo en la ficha. Las tablas usan el nombre de la empresa en su columna de lugar y en sus filtros.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un nivel renombrado**
- **Dado que** en Organización la empresa renombró «Sucursal» a «Agencia»
- **Cuando** el usuario abre «+ Agregar criterio»
- **Entonces** ve «Agencia» en «Estructura física», la columna de la tabla dice «Agencia» y el filtro de la ventana «Agencias: todas»

**Escenario 2 · Camino feliz · Un nivel propio**
- **Dado que** la empresa agregó el nivel propio «Distrito» entre la región y la agencia, y colgó sus agencias de los distritos
- **Cuando** el usuario agrega el criterio «Distrito» y marca «Cochabamba»
- **Entonces** entran todas las personas de las agencias que cuelgan de ese distrito, aunque su ficha no diga «distrito»

**Escenario 3 · Camino feliz · Un nivel apagado no se ofrece**
- **Dado que** la empresa apagó «Centro de trabajo»
- **Cuando** el usuario abre «+ Agregar criterio»
- **Entonces** «Centro de trabajo» no aparece

**Escenario 4 · Excepción · Se apaga un nivel que un bono ya usa**
- **Dado que** un bono tiene el criterio «Centro de trabajo: Depósito El Alto»
- **Cuando** la empresa apaga «Centro de trabajo» en Organización y el usuario abre el bono
- **Entonces** el renglón se ve con borde ámbar y el aviso «Centro de trabajo está apagado en Organización. El criterio sigue valiendo hasta que lo quites, para que nadie gane o pierda el bono sin que lo decidas»
- **Y** la planilla sigue aplicando ese criterio hasta que alguien lo quite con ✕

**Escenario 5 · Camino feliz · Bonos guardados antes**
- **Dado que** un bono se guardó antes del 21/10/2026 con «Regional: Oriente»
- **Cuando** se genera la planilla
- **Entonces** le toca a la misma gente que antes, y el bono abierto muestra el renglón con el nombre que la empresa le da a la región

**4 · Trazabilidad**
Organización: los niveles son un dato de la empresa (se renombran, se agregan propios, se ordenan, se apagan) · HTML «Bonos · Elegir personas», v4 · BR-ORG-006 (lo que la ficha no dice se deduce subiendo por el árbol).

---

## CU-REM-93 · Agregar con nombre y excluir, en tablas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-93 | FL-REM-6 · FL-REM-7 | 3 · A quién le toca › pestañas «Cumplen la regla / Les toca», «Agregadas con nombre», «Excluidas» | Construido · versión `4047f7f` | Israel (21/10): «las pastillas verdes las veo feas, se ve mejor directo la tabla de los involucrados; igual con los excluidos» · HTML v2 |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** ver en una tabla a quiénes les toca el bono, a quiénes sumé con nombre y a quiénes excluí, **para** revisarlo de un vistazo aunque sean cientos, y corregirlo sin buscar pastillas.

**Descripción general.** En «Según Organización» y en «Toda la empresa», tres pestañas con su número: **«Cumplen la regla»** (en «Toda la empresa», **«Les toca»**), **«Agregadas con nombre»** (solo en «Según Organización») y **«Excluidas»**. Cada una es una tabla con persona, cargo, el lugar con el nombre de la empresa y CI; buscador y filtros cuando hay más de 10; páginas de a 10. En «Cumplen la regla» cada fila tiene «Excluir»; en «Agregadas», «Quitar»; en «Excluidas», «Volver a incluir». «Agregar personas» solo ofrece a quienes **no** cumplen la regla; «Excluir personas», solo a quienes **sí**.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Excluir desde la fila**
- **Dado que** el bono es para «Occidente» (3 personas en la demo)
- **Cuando** el usuario toca «Excluir» en la fila de Mario Quiroga (72)
- **Entonces** las pestañas pasan a «Cumplen la regla · 2» y «Excluidas · 1», y la oración termina en «menos 1 excluida»

**Escenario 2 · Camino feliz · Volver a incluir**
- **Dado que** Mario está en «Excluidas»
- **Cuando** el usuario toca «Volver a incluir»
- **Entonces** vuelve a «Cumplen la regla» y «Excluidas» queda en 0

**Escenario 3 · Camino feliz · Sumar a alguien de afuera**
- **Dado que** el bono es para «Occidente»
- **Cuando** el usuario va a «Agregadas con nombre», toca «Agregar personas» y elige a Lucía Fernández (73), de Oriente
- **Entonces** la ventana solo le ofreció a quienes no son de Occidente, Lucía aparece en la tabla y la oración dice «más 1 con nombre»

**Escenario 4 · Excepción · Excluir a alguien sumado con nombre**
- **Dado que** Lucía está en «Agregadas con nombre»
- **Cuando** el usuario la excluye
- **Entonces** sale de «Agregadas» y queda en «Excluidas»: nunca está en las dos

**4 · Trazabilidad**
HTML «Bonos · Elegir personas», v2 · CU-REM-42 (matriz de decisión).

---

## CU-REM-94 · Agregar personas entre 1.000 con la ventana

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-94 | FL-REM-6 · FL-REM-7 | 3 · A quién le toca › Solo con nombre › «Agregar personas» · también «Agregar» y «Excluir personas» | Construido · versión `4047f7f` | Israel (21/10): «si la empresa maneja 1.000 personas, el select no es escalable ni tiene buen UX/UI» · HTML v1 (ref. Rox, Luma, Clay) |

**Historia de usuario.** **Como** responsable de RRHH de una empresa de 1.000 personas, **quiero** buscar y elegir a varias de una vez por nombre, CI, cargo o sucursal, **para** no recorrer una lista de 1.000 nombres ni elegir de a uno.

**Descripción general.** Reemplaza al desplegable con todas las personas. Una ventana con buscador (nombre, CI, código o cargo), filtro por el lugar (con el nombre de la empresa) y por cargo, y la lista con casilla, foto, nombre, cargo, lugar y CI —así se distinguen dos personas con el mismo nombre—. Con un filtro o una búsqueda puestos, **«Elegir las N que coinciden»**. Quien ya está figura en gris con «Ya está» (o «Ya excluida»). Se ven las primeras 60; si hay más, pide achicar la búsqueda. Abajo, «N elegidas · Cancelar · Agregar N». En «Solo con nombre», las elegidas se ven en la tabla «Personas con nombre», con «Quitar» y «Quitar a todas».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Elegir a todo un cargo**
- **Dado que** la empresa tiene 65 choferes
- **Cuando** el usuario abre «Agregar personas», filtra «Cargos: Chofer», tilda «Elegir las 65 que coinciden» y toca «Agregar 65»
- **Entonces** la tabla «Personas con nombre» tiene 65, y la oración dice «Le toca solo a 65 personas con nombre»

**Escenario 2 · Camino feliz · Dos personas con el mismo nombre**
- **Dado que** hay dos «Juan Mamani Quispe»
- **Cuando** el usuario busca «juan mamani»
- **Entonces** ve las dos filas con cargo, sucursal y CI distintos, y elige la correcta

**Escenario 3 · Camino feliz · La sugerencia**
- **Dado que** las 65 personas elegidas con nombre son todas Chofer
- **Cuando** el usuario mira debajo de la tabla
- **Entonces** ve, en gris: «Las 65 son chofer. Si el bono es por el cargo, con «Según Organización» entra solo quien tenga ese cargo después» y «Usar «Según Organización»»
- **Y** al tocarlo, el bono pasa a «Según Organización» con el criterio «Cargo: Chofer»

**Escenario 4 · Excepción · Más de 60 resultados**
- **Dado que** el usuario abre la ventana sin buscar
- **Cuando** mira el final de la lista
- **Entonces** ve «Se ven las primeras 60 de 1.000. Escriba un poco más o filtre.»

**4 · Trazabilidad**
HTML «Bonos · Elegir personas», v1 · Refero: Rox «Select your accounts», Clay «Search for a Person».

---

## CU-REM-95 · Pegar una lista de CI

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-95 | FL-REM-6 · FL-REM-7 | La ventana de personas › «Pegar una lista» | Construido · versión `4047f7f` | HTML v1 (ref. Luma «Invite Guests») · propuesta: solo CI o código, no nombres (homónimos) |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** pegar la columna de CI de mi Excel, **para** cargar de una vez a la lista que ya tengo armada.

**Descripción general.** Se pegan CI o códigos de colaborador, uno por línea o separados por coma, espacio o punto y coma. «Buscar en la lista» dice cuántas encontró (y las nombra), cuántas ya estaban, cuáles no encontró y cuántos repetidos había; las encontradas quedan elegidas y se agregan con el botón de abajo. Solo busca entre quienes ofrece la ventana (activos, sin cargos externos; en «Excluir», solo a quienes les toca).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Encontradas y no encontradas**
- **Dado que** el usuario pega «7845120», «1574032» y «9999999»
- **Cuando** toca «Buscar en la lista»
- **Entonces** ve «2 encontradas. Ximena Gutiérrez Choque, Mario Quiroga Arce.» y «1 no se encontró: 9999999. Revise que sean CI o códigos de personas activas.», y el botón dice «Agregar 2»

**Escenario 2 · Excepción · Ya estaban y repetidos**
- **Dado que** Ximena ya está en el bono y su CI aparece dos veces en lo pegado
- **Cuando** busca la lista
- **Entonces** ve «1 ya estaba: no se suma de nuevo» y «1 repetido en la lista: se cuenta una vez»

**Escenario 3 · Excepción · Nada pegado**
- **Dado que** el cuadro está vacío
- **Cuando** toca «Buscar en la lista»
- **Entonces** ve «Pegá al menos un CI o un código»

**4 · Trazabilidad**
HTML «Bonos · Elegir personas», v1.

---

## CU-REM-96 · Toda la empresa, con la lista y filtros

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-96 | FL-REM-6 · FL-REM-7 | 3 · A quién le toca › Toda la empresa · los filtros de todas las tablas | Construido · versión `4047f7f` | Israel (21/10): «en la opción de toda la empresa me gustaría tener la lista igual, y filtros» · HTML v5 |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** ver la lista de toda la empresa y filtrarla por sucursal, cargo u otro nivel, **para** revisar a quiénes les llega un bono general y excluir a quien no corresponde.

**Descripción general.** En «Toda la empresa», las pestañas «Les toca» y «Excluidas». En todas las tablas con más de 10 personas aparece una franja **«Filtrar»** con el lugar (con el nombre de la empresa) y el cargo a la vista, y **«+ Más filtros»** con los demás criterios de Organización; cada filtro dice cuántas personas hay en cada valor. Abajo a la derecha, «8 de 1.000», y «Limpiar». **Los filtros solo cambian lo que se ve: no cambian a quién le toca el bono.**

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Filtrar para revisar**
- **Dado que** el bono es para toda la empresa (1.000 personas)
- **Cuando** el usuario filtra «Sucursal: Sucre» y «Cargo: Cajero»
- **Entonces** la tabla muestra solo esas personas, dice «8 de 1.000», y el bono sigue en 1.000 personas

**Escenario 2 · Camino feliz · Excluir desde el filtro**
- **Dado que** la tabla está filtrada
- **Cuando** el usuario toca «Excluir» en una fila
- **Entonces** la persona pasa a «Excluidas», el bono baja a 999 y el filtro dice «7 de 999»

**Escenario 3 · Camino feliz · Más filtros**
- **Dado que** la franja muestra el lugar y el cargo
- **Cuando** el usuario toca «+ Más filtros»
- **Entonces** aparecen los demás niveles encendidos de Organización (región, centro de trabajo, unidad de negocio, unidad organizacional, nivel de mando, tipo de cargo)
- **Y** «Limpiar» saca todos los filtros y vuelve a esconder los de más

**4 · Trazabilidad**
HTML «Bonos · Elegir personas», v5.

---

## CU-REM-97 · Lo mismo en los descuentos de la empresa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-97 | FL-REM-7 | Un descuento › 3 · A quién le toca | Construido · versión `4047f7f` | Israel (21/10): «creo que puede ir parecido para descuento» |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** asignar un descuento de la empresa con las mismas herramientas que un bono, **para** por ejemplo descontar el seguro de salud a la regional La Paz menos a quien ya lo paga por fuera.

**Descripción general.** El bloque «A quién le toca» del descuento es el mismo de los bonos: los tres modos, los criterios de Organización, las tablas, la ventana y «Pegar una lista». Los textos dicen «descuento» en vez de «bono».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un descuento por regla con una excluida**
- **Dado que** el usuario crea el descuento «Seguro de salud privado»
- **Cuando** elige «Según Organización», agrega «Región: Occidente» y excluye a Mario Quiroga (72)
- **Entonces** la oración dice «Le toca a quien trabaja en Occidente, menos 1 excluida», y en la planilla el descuento se aplica a los demás de Occidente

**Escenario 2 · Camino feliz · El aviso habla de descuentos**
- **Dado que** el descuento usa un nivel apagado en Organización
- **Cuando** el usuario lo abre
- **Entonces** el aviso dice «…para que nadie gane o pierda el descuento sin que lo decidas»

**4 · Trazabilidad**
CU-REM-69 · CU-REM-91 a 96.

---

## CU-REM-43 · Prorrateo por días pagados

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-43 | FL-REM-6 | Planilla del mes › Novedades y Revisar y aprobar | Construido · versión `b988fce` | Decisión de Israel del 13/10/2026: solo por días pagados; lo de Asistencia, en pausa |

**Descripción general.** Los bonos de monto fijo y de porcentaje se prorratean a quien tiene **menos días pagados** que el mes (ingresó o salió en el mes, o se le corrigieron los días). Los **variables** no se prorratean: lo cargado ya es lo que corresponde. Las faltas y los atrasos no tocan los bonos hasta que exista el módulo de Asistencia; entonces llegan más formas de calcular.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ingreso a mitad de mes**
- **Dado que** Ximena ingresó el 15/10/2026 (16 días pagados) y tiene «Movilidad» de Bs 300
- **Cuando** se calcula la planilla de octubre
- **Entonces** su «Otros bonos y pagos» es 300 ÷ 30 × 16 = **Bs 160,00**, y la barra de fórmula lo explica así
- **Y** su total ganado pasa de 4.053,33 a **4.213,33**

**Escenario 2 · Camino feliz · Variable**
- **Dado que** a Daniela se le cargaron Bs 1.240 de comisión
- **Cuando** se le corrigen los días pagados a 20
- **Entonces** la comisión sigue en Bs 1.240

**4 · Trazabilidad**
HTML de análisis, sección «Lo que depende de Asistencia, en pausa» · CU-REM-14 (días del que ingresa).

---

## CU-REM-44 · Cuándo corre un bono

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-44 | FL-REM-6 | Un bono › 2 · Cuándo corre | Construido · versiones `5254c91`, `1d6ce38` y `d8a5c70` | Reunión con Fabiola del 19/10/2026 · HTML «Bonos · Ejemplo de mejora», v8 |

**Descripción general.** Primero el **«Desde el mes»**, después **«¿Termina?»**: **No, es indefinido** · **Sí, tiene fin** · **Solo ese mes**. Con «Sí, tiene fin» el fin se escribe como **«Hasta el mes»** o como **«Durante n meses»**: al escribir uno, el otro se completa solo; se guarda solo el último mes. Debajo, la vigencia en palabras («octubre de 2026 – diciembre de 2026 · 3 meses»). **Piso de fechas:** el «desde» no puede ser un mes cuya planilla ya está aprobada. En el catálogo, un bono con fin lleva una barrita de avance («mes 1 de 6» al pasar el mouse). Los bonos guardados antes como «por cantidad de meses» se leen como «hasta un mes».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Durante n meses**
- **Dado que** el usuario crea un bono desde octubre de 2026
- **Cuando** elige «Sí, tiene fin» y escribe 3 en «Durante»
- **Entonces** «Hasta el mes» pasa a diciembre de 2026 y la línea verde dice «octubre de 2026 – diciembre de 2026 · 3 meses»
- **Y** si después elige septiembre de 2027 en «Hasta el mes», «Durante» pasa a 12

**Escenario 2 · Camino feliz · En el catálogo**
- **Dado que** «Movilidad» corre de octubre de 2026 a marzo de 2027
- **Cuando** el usuario mira el catálogo en octubre
- **Entonces** la vigencia dice «oct 2026 – mar 2027» con su barrita, y en la planilla de abril de 2027 ya no corre

**Escenario 3 · Camino feliz · Solo ese mes**
- **Dado que** «Proyecto ERP» es solo de noviembre de 2026
- **Cuando** el usuario mira el catálogo con la planilla de octubre abierta
- **Entonces** el bono está en «No corren en octubre 2026» con «Solo nov 2026»; en la planilla de noviembre, Ximena y Mario tienen Bs 1.300 en «Otros bonos y pagos» (1.000 del proyecto + 300 de movilidad)

**Escenario 4 · Excepción · Un mes ya aprobado**
- **Dado que** la planilla de septiembre de 2026 está aprobada
- **Cuando** el usuario abre «Desde el mes»
- **Entonces** septiembre no se puede elegir, y debajo dice «septiembre de 2026 ya está aprobada: el bono puede correr desde octubre de 2026»

**4 · Trazabilidad**
HTML «Bonos · Ejemplo de mejora», v8 · El mismo piso de fechas que Parámetros (CU-REM-58).

---

## CU-REM-45 · Lo que le cuesta un bono a la empresa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-45 | FL-REM-6 | Catálogo de bonos y «Así queda» del bono | Construido · versiones `5254c91` y `d8a5c70` | Opcional elegido por Israel el 16/10/2026 |

**Descripción general.** Cada bono muestra lo que le cuesta a la empresa: el monto más la **Caja de Salud** (10 %) y el **aporte patronal a la Gestora** (7,21 %) que arrastra por ir al total ganado. Las tasas salen de Parámetros › Aportes patronales. Sin provisiones de aguinaldo ni indemnización (Etapa 3).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Un bono fijo**
- **Dado que** «Responsabilidad» paga Bs 500 a 3 personas
- **Cuando** el usuario lo abre
- **Entonces** «Así queda» dice «Le cuesta a la empresa al mes (3 personas, mes completo) **Bs 1.758,15**», y en el catálogo la columna «Costo» dice 1.758,15

**Escenario 2 · Camino feliz · Un variable**
- **Dado que** el bono es Variable
- **Cuando** el usuario lo abre
- **Entonces** «Así queda» dice que por cada Bs 100 la empresa paga **Bs 117,21**

**Escenario 3 · Camino feliz · El total del mes**
- **Dado que** están los bonos de ejemplo en octubre
- **Cuando** el usuario mira el catálogo
- **Entonces** arriba dice cuánto le cuestan a la empresa en octubre, la tabla tiene una fila de total al pie, y la tasa sigue a Parámetros: si la Caja cambia, cambia el costo

**4 · Trazabilidad**
Parámetros › Aportes patronales (CU-REM-31).

---

## CU-REM-46 · Desactivar un bono

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-46 | FL-REM-6 | Un bono › «Así queda» › «Desactivar el bono» · Catálogo › filtro «Desactivados» | Construido · versiones `5254c91` y `d8a5c70` | Misma regla que Anular planilla (no se borra nada que se pagó) |

**Descripción general.** Un bono no se borra: se **desactiva** desde el propio bono, y deja de correr desde la próxima vez que se genere o recalcule la planilla. Las planillas aprobadas lo siguen mostrando como se pagó, porque guardan el nombre y el monto en su fila congelada.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** «Movilidad» está activo y la planilla de octubre está en borrador
- **Cuando** el usuario lo abre y toca «Desactivar el bono»
- **Entonces** vuelve al catálogo, el bono pasa al filtro «Desactivados», y la planilla avisa que cambiaron los datos; al recalcular, Ximena y Mario ya no tienen movilidad

**Escenario 2 · Camino feliz · Volver a activarlo**
- **Dado que** el bono está desactivado
- **Cuando** el usuario lo abre desde «Desactivados» y toca «Activarlo de nuevo»
- **Entonces** vuelve a correr, y su historial anota «Activó el bono»

**4 · Trazabilidad**
CU-REM-29 (anular, no eliminar).

---

## CU-REM-47 · La carga mensual: RRHH carga y revisa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-47 | FL-REM-6 | Bonos › Carga mensual › un bono | Construido · versiones `5254c91` y `d8a5c70` | Opción B de la pregunta 3 (16/10/2026) · HTML «Bonos · Ejemplo de mejora», v3, v6 y v7 |

**Descripción general.** Los bonos **variables** se cargan acá, bono por bono, y no en Novedades: **un solo lugar donde se edita**. Arriba, una barra de avance (aceptados o cargados, enviados sin aceptar, faltan) y lo que ya cuenta para la planilla. Las personas van **de a 50**, con filtros (Todos, Faltan, En revisión, Aceptados), sucursal, quién carga y buscador. Lo que carga RRHH se escribe en la celda, o con la **plantilla Excel** (documento, nombre, monto): **«Subir Excel» es el botón principal**, porque con 400 montos nadie los escribe a mano. Cada cambio queda en el historial del bono en ese mes. Se puede cargar antes de generar la planilla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · A mano**
- **Dado que** «Comisión de ventas» de octubre tiene a Lucía (la carga RRHH: es su propio monto) y a Daniela (la carga Lucía)
- **Cuando** el usuario escribe 900 en Lucía y sale de la celda
- **Entonces** el estado pasa a «Cargado», la barra de avance se mueve, y el historial anota «Cargó el monto de Lucía Fernández Romero: — → 900,00»

**Escenario 2 · Camino feliz · Con Excel**
- **Dado que** el usuario baja la plantilla y la llena
- **Cuando** la sube con «Subir Excel»
- **Entonces** se cargan los montos de quienes están en el bono y carga RRHH, y un aviso dice cuántos

**Escenario 3 · Excepción · Personas que no corresponden**
- **Dado que** el Excel trae a alguien que no está en el bono, a alguien que carga un responsable y una fila que no se reconoce
- **Cuando** se sube
- **Entonces** ninguno de los tres se carga, y el aviso los nombra por separado

**Escenario 4 · Excepción · Planilla aprobada**
- **Dado que** la planilla de ese mes está aprobada
- **Cuando** el usuario elige ese mes
- **Entonces** los montos se ven pero no se editan: «estos montos ya se pagaron y no se cambian»

**4 · Trazabilidad**
HTML de análisis, pregunta 3 · HTML «Bonos · Ejemplo de mejora», v3 y v6.

---

## CU-REM-48 · Responsables sugeridos por el organigrama

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-48 | FL-REM-6 | Un bono › 4 · Quién carga los montos | Construido · versiones `5254c91` y `d8a5c70` | Reunión con Fabiola del 19/10/2026 · HTML «Bonos · Ejemplo de mejora», v10 |

**Descripción general.** Solo en los bonos **variables**: «Solo el área de planillas» (o «Solo <área>», con un área configurada) o **«Responsables»**. Con responsables, **el sistema los sugiere desde el organigrama** —el jefe inmediato, el jefe del jefe, o quien encabeza su unidad— y **se puede cambiar cualquiera** («Cambiar» pasa toda su gente a otra persona o a RRHH). La sugerencia no se guarda: si el organigrama cambia, la sugerencia lo sigue; lo cambiado a mano sí se guarda, y se puede volver a lo sugerido. Si una persona **no tiene jefe** (su jefe es una vacante), la carga RRHH y se avisa. **Nadie carga su propio monto**: el del responsable lo carga RRHH o su superior, según se elija. Hay una **fecha límite** (día del mes) con el aviso de cuántos días quedan antes del cierre de la planilla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La tabla de responsables**
- **Dado que** «Comisión de ventas» tiene a Daniela asignada a mano a Lucía
- **Cuando** el usuario abre el bloque 4
- **Entonces** la tabla dice «Lucía Fernández Romero · Gerente de Marca · carga a 1 · Cambiado a mano», y abajo «Volver a lo que sugiere el organigrama (1 cambio a mano)»

**Escenario 2 · Camino feliz · Sin jefe en el organigrama**
- **Dado que** el jefe de una persona es una vacante
- **Cuando** el bono sugiere «El jefe inmediato»
- **Entonces** el aviso dice «Una persona no tiene jefe en el organigrama (su jefe es una vacante o no está en un cuadro): la carga el área de planillas.», con «Ver quiénes»

**Escenario 3 · Camino feliz · El monto del propio responsable**
- **Dado que** Lucía también cobra la comisión
- **Cuando** «El monto del propio responsable lo carga» está en «Área de planillas» (o el área configurada)
- **Entonces** en la carga mensual su fila dice «Área de planillas · su propio monto»; con «Su superior», la carga su jefe inmediato (o el área, si no tiene)

**Escenario 4 · Excepción · Fecha límite tarde**
- **Dado que** el usuario escribe 31 en la fecha límite de un mes de 31 días
- **Cuando** mira al lado del campo
- **Entonces** dice «Cae el día del cierre o después: no daría tiempo a revisar»

**4 · Trazabilidad**
Reunión con Fabiola del 19/10/2026 (responsable por jerarquía, como en las vacaciones del Salar) · Organigrama: el cuadro de cada persona y a quién reporta.

---

## CU-REM-49 · RRHH acepta o devuelve lo que envió un responsable

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-49 | FL-REM-6 | Bonos › Carga mensual › un bono › «Responsables» | Construido · versiones `5254c91` y `d8a5c70` | Decisiones del 17/10/2026 · HTML «Bonos · Ejemplo de mejora», v3 |

**Descripción general.** Los responsables se ven en una tabla con su **avance** (cargados de los que le tocan), su **estado** y su **respaldo**, ordenados con **los que esperan revisión primero**. RRHH **acepta** (y el monto cuenta para la planilla) o **devuelve con un motivo** (vuelve al responsable para corregir). Con varios enviados, **«Aceptar los N enviados»** los acepta de una vez. A quien todavía no envió, se le puede **«Recordar»** la fecha límite (queda en el historial).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Aceptar**
- **Dado que** Lucía envió la comisión de Daniela, Bs 1.240, y Andrés la aprobó
- **Cuando** RRHH toca «Aceptar»
- **Entonces** el estado pasa a «Aceptado», la barra dice «Aceptados 1», y en la planilla Daniela tiene Bs 1.240 en «Otros bonos y pagos» (al recalcular): total ganado 7.535, líquido 6.577,30

**Escenario 2 · Excepción · Devolver**
- **Dado que** el monto no coincide con el reporte de ventas
- **Cuando** RRHH toca «Devolver» y escribe «no coincide con el reporte de ventas»
- **Entonces** el envío pasa a «Devuelto» con el motivo, y Lucía lo ve en Mi espacio para corregir y reenviar

**Escenario 3 · Camino feliz · Muchos responsables**
- **Dado que** cinco responsables enviaron
- **Cuando** RRHH toca «Aceptar los 5 enviados»
- **Entonces** se aceptan todos, y el historial anota un solo renglón con sus nombres

**Escenario 4 · Camino feliz · Recordar**
- **Dado que** un responsable todavía no envió
- **Cuando** RRHH toca «Recordar»
- **Entonces** aparece «Recordatorio enviado a …» y el historial anota «Le recordó la fecha límite (25/10)…»

**4 · Trazabilidad**
CU-REM-48 · CU-REM-64 (respaldo) · CU-REM-65 (aprobación del superior).

---

## CU-REM-50 · Proponer a alguien que falta en la lista

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-50 | FL-REM-6 | Mi espacio › Carga mensual de bonos › «Proponer a alguien» · Bonos › Carga mensual | Construido · versiones `5254c91` y `d8a5c70` · confirmado por Fabiola el 19/10/2026 | Pregunta 8 del HTML: opción b, «lo propone y RRHH acepta» (17/10/2026) |

**Descripción general.** Si al responsable le falta alguien, no lo agrega él: lo **propone** con monto y motivo, y **RRHH decide**. Si RRHH lo acepta, la persona queda en el bono con nombre (también los meses siguientes), asignada a mano a quien la propuso, y con el monto propuesto. Lo mismo con un Excel: quien viene en el archivo y no está en la lista no se carga, queda como propuesta.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Proponer a mano**
- **Dado que** Rubén empezó a vender y no está en la comisión
- **Cuando** Lucía toca «Proponer a alguien», elige a Rubén, Bs 220 y «Empezó a vender en octubre»
- **Entonces** RRHH ve en la carga mensual «Propuestas para sumar al bono: Rubén Condori Mamani · Bs 220,00 · Lo propone Lucía…»

**Escenario 2 · Camino feliz · Desde el Excel**
- **Dado que** el Excel de Lucía trae a Daniela (1.310,50), a Rubén (220) y a una persona que no existe
- **Cuando** lo sube
- **Entonces** se carga Daniela; Rubén queda como propuesta («Venía en «comisiones-ventas.xlsx»»); la fila desconocida se avisa

**Escenario 3 · Camino feliz · RRHH lo suma**
- **Dado que** está la propuesta de Rubén
- **Cuando** RRHH toca «Sumar al bono»
- **Entonces** Rubén queda en «Comisión de ventas» con Bs 220, cargado por Lucía, y Lucía pasa a ser su responsable (cambio a mano)

**Escenario 4 · Excepción · RRHH lo rechaza**
- **Dado que** está la propuesta
- **Cuando** RRHH toca «Rechazar» y escribe el motivo
- **Entonces** Lucía ve «El área de planillas no lo sumó: …» con el motivo, y Rubén no entra al bono

**4 · Trazabilidad**
HTML de análisis v6, «Si falta alguien en la lista: tres caminos» · Se confirma con la especialista en el prototipo.

---

## CU-REM-51 · Los bonos en la planilla del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-51 | FL-REM-6 | Planilla del mes › Novedades, Revisar y aprobar y Salidas | Construido · versiones `b988fce` y `5254c91` | HTML de análisis, «Cómo funcionaría la B, de punta a punta» |

**Descripción general.** Los bonos suman al **total ganado** y van todos a «Otros bonos y pagos» (desde el 19/10/2026; antes cada bono elegía entre esa columna y «Bono producción», que queda en 0). En **Novedades** hay una sola columna, «Otros bonos», y al pasar el mouse nombra cada bono con su cuenta; se ven pero **no se editan**; si falta un monto del mes, un aviso lo dice y lleva a la carga mensual. Como toda la planilla, **no cambia sola**: cargar un monto o cambiar un bono después de generarla se avisa y se toma al **Recalcular**. Llegan a la planilla del Ministerio (columnas 40 y 42), al formato estándar («Otros bonos») y a las declaraciones, porque estas leen el total ganado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El cálculo con los cinco bonos**
- **Dado que** están los bonos de ejemplo y la comisión de Daniela (1.240) aceptada, y la de Lucía (900) cargada por RRHH
- **Cuando** se calcula octubre de 2026
- **Entonces** Hernán tiene Otros bonos 2.425 (producción 1.925 + responsabilidad 500) y Bono producción 0: total ganado 45.083, líquido 33.193,12
- **Y** la planilla suma Bs 0 en «Bono producción», Bs 6.200 en «Otros bonos» y Bs 338.161,33 de total ganado

**Escenario 2 · Camino feliz · Novedades**
- **Dado que** la comisión de Daniela todavía no está aceptada
- **Cuando** el usuario va al paso 2 · Novedades
- **Entonces** Daniela tiene 0,00 en «Otros bonos» con un ícono de aviso, y arriba dice «Comisión de ventas: faltan 2 montos del mes (Lucía, Daniela, enviado sin aceptar). Hasta que estén, van en 0. Completarlos en la carga mensual →»

**Escenario 3 · Camino feliz · Recalcular**
- **Dado que** la planilla está en borrador y RRHH acepta la comisión de Daniela
- **Cuando** el usuario vuelve a la planilla
- **Entonces** el aviso dice «Cambiaron los datos de una persona», «Ver qué cambió» muestra «bonos de la empresa 0,00 → 1.240,00 · total ganado…», y «Recalcular» lo toma

**Escenario 4 · Camino feliz · Planilla del Ministerio**
- **Dado que** la planilla de octubre está aprobada
- **Cuando** se descarga la planilla del Ministerio
- **Entonces** en la fila de Daniela la columna «BONO PRODUCCIÓN» dice 0 y «OTROS BONOS Y PAGOS» 1240: la columna de producción sigue en el archivo, porque es fija en el formato del Ministerio

**Escenario 5 · Excepción · La celda «Bono producción» en la planilla desglosada**
- **Dado que** el usuario toca la celda «Bono producción» de cualquier persona
- **Cuando** mira la barra de fórmula
- **Entonces** dice «Columna fija de la planilla del Ministerio: va en 0. Los bonos de la empresa van a «Otros bonos y pagos»»
- **Y** una planilla aprobada antes del 19/10/2026 conserva lo que tenía en esa columna

**Escenario 6 · Excepción · Barra de fórmula**
- **Dado que** el usuario toca la celda «Otros bonos y pagos» de Ximena en la planilla desglosada
- **Cuando** mira la barra de fórmula
- **Entonces** dice «Movilidad: Bs 300,00 fijo ÷ 30 × 16 días pagados = 160,00»

**4 · Trazabilidad**
CU-REM-12 (la planilla no cambia sola) · CU-REM-20 (planilla desglosada) · CU-REM-30 (planilla del Ministerio) · CU-REM-40 (formato estándar).

---

## CU-REM-52 · Aprobar viendo lo distinto al mes anterior

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-52 | FL-REM-6 | Planilla del mes › paso 3 · Revisar y aprobar | Construido · versión `5254c91` | Pregunta 2 del HTML: opción A, decidida el 16 y 17/10/2026 |

**Descripción general.** Los bonos se aprueban **con la planilla**, por la misma cadena de aprobación; no tienen un circuito propio. Para que quien aprueba no tenga que mirar todas las filas, arriba de la planilla un recuadro dice **lo distinto al mes anterior**, bono por bono: **Nuevo**, **Ya no** y **Cambió** (con cuántas personas y cuánto, y lo de antes). Si falta algún monto del mes, también lo advierte.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El primer mes**
- **Dado que** octubre es la primera planilla
- **Cuando** el usuario va al paso 3
- **Entonces** el recuadro dice «No hay planilla del mes anterior para comparar: todo se ve como nuevo» y lista cada bono como «Nuevo» con sus personas y su total

**Escenario 2 · Camino feliz · El mes siguiente**
- **Dado que** octubre está aprobada y se genera noviembre
- **Cuando** el usuario va al paso 3 de noviembre
- **Entonces** «Proyecto ERP» aparece como «Nuevo · 2 personas · Bs 2.000,00», y «Comisión de ventas» como «Cambió» si los montos no son los de octubre

**Escenario 3 · Camino feliz · Nada cambió**
- **Dado que** los bonos, la gente y los montos son los mismos que el mes anterior
- **Cuando** el usuario va al paso 3
- **Entonces** el recuadro dice «Los mismos bonos, a la misma gente y por los mismos montos que el mes anterior»

**4 · Trazabilidad**
Cadena de aprobación (CU-REM-36) · La aprobación propia por bono (opción B) queda para ver con el prototipo andando: CU-REM-55.

---

## CU-REM-63 · El catálogo con muchos bonos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-63 | FL-REM-6 | Bonos › Catálogo de bonos | Construido · versión `d8a5c70` | HTML «Bonos · Ejemplo de mejora», v1 a v5 (19 y 20/10/2026): «todo grande», «todo junto» y empresas de hasta 2.500 personas |

**Descripción general.** *(rediseñado el 24/12/2026, sin subir)* Arriba, en recuadros: **cuánto le cuestan a la empresa** los bonos del mes, en verde, y cuántas personas tienen bono. Debajo, buscador (nombre o descripción) y tres filtros desplegables: estado (Activos, Con montos pendientes, Desactivados), tipo y sucursal. Una sola tabla: Bono (con ⓘ si tiene descripción), Cuánto se paga, Vigencia, Personas (la regla al pasar el mouse), el mes y Costo empresa (con «?»), y la fila «Total». Los que no corren van al final, en gris, con «No corre». Lo que falta cargar o aceptar se dice en la fila del bono. Se ordena por nombre o por monto y va de a 10 por página.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Lo que se ve**
- **Dado que** están los bonos de ejemplo en octubre
- **Cuando** el usuario abre el catálogo
- **Entonces** ve 5 bonos: los 4 que corren primero y «Proyecto ERP» al final con «No corre»; el total «4.200,00 · 4.922,82», y la comisión con «0,00»

**Escenario 2 · Camino feliz · Lo que falta**
- **Dado que** la comisión no tiene montos aceptados
- **Cuando** el usuario mira la fila de «Comisión de ventas»
- **Entonces** dice «2 montos pendientes», y al tocarlo se abre la carga del mes de ese bono

**Escenario 3 · Camino feliz · Filtrar y buscar**
- **Dado que** el usuario elige «Sucursal Sopocachi» en el filtro de sucursal
- **Cuando** mira la tabla
- **Entonces** quedan solo los bonos que le tocan a alguien de esa sucursal; con el tipo «Variable» quedan solo los variables

**Escenario 4 · Camino feliz · Abrir**
- **Dado que** el usuario toca una fila
- **Cuando** se abre el bono
- **Entonces** es la pantalla propia del bono (CU-REM-41); tocar la ⓘ no la abre: solo muestra la descripción

**4 · Trazabilidad**
HTML «Bonos · Ejemplo de mejora», v1 a v5 · Referencias de Refero: ShareWillow, Attio, Aboard HR, Linear.

---

## CU-REM-64 · El respaldo firmado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-64 | FL-REM-6 | Un bono › 4 · «Pide respaldo firmado» · Mi espacio › Carga mensual de bonos | Construido · versiones `d8a5c70` y `4449ffb` | Reunión con Fabiola del 19/10/2026 (control y auditorías ISO 9001) · HTML «Bonos · Ejemplo de mejora», v10 |

**Descripción general.** Un bono variable puede **pedir un respaldo firmado**: **PDF, imagen (foto o escaneo) o Word** (desde el 20/10/2026; antes solo PDF). Con el interruptor prendido, el responsable **no puede enviar sin adjuntarlo**; RRHH (y el superior que aprueba) lo ven al revisar, y queda guardado para auditorías. En el prototipo, el archivo se guarda en el navegador si pesa hasta 400 KB; si pesa más, solo su nombre.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Adjuntar y enviar**
- **Dado que** la comisión pide respaldo y Lucía cargó el monto de Daniela
- **Cuando** toca «Adjuntar respaldo» y elige el archivo —un PDF, una foto o un Word—
- **Entonces** el recuadro dice «Adjunto…» con el nombre del archivo, y recién ahí se habilita el botón de enviar

**Escenario 2 · Excepción · Sin PDF**
- **Dado que** el respaldo todavía no está
- **Cuando** Lucía cargó todos los montos
- **Entonces** el botón de enviar sigue apagado y abajo dice «Falta adjuntar el respaldo firmado»

**Escenario 3 · Camino feliz · RRHH lo ve**
- **Dado que** Lucía envió con su respaldo
- **Cuando** RRHH abre el bono en la carga mensual
- **Entonces** la columna «Respaldo» muestra el archivo, y se abre al tocarlo

**4 · Trazabilidad**
CU-REM-49 · CU-REM-65.

---

## CU-REM-65 · Lo aprueba un superior antes de RRHH

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-65 | FL-REM-6 | Un bono › 4 · «Lo aprueba un superior antes del área de planillas» (o «antes de <área>», con un área configurada) · Mi espacio › Carga mensual de bonos › «Para aprobar» | Construido · versión `d8a5c70` | Reunión con Fabiola del 19/10/2026 · configurable por bono (Israel, 19/10) · HTML «Bonos · Ejemplo de mejora», v10 |

**Descripción general.** Un bono variable puede pedir que **un superior apruebe** los montos **antes de que lleguen a RRHH** (por ejemplo, la Gerencia General). El recorrido de cada mes lo dice en el bloque 4: «El responsable carga → adjunta el respaldo firmado → Andrés Montenegro aprueba → RRHH acepta → cuenta para la planilla». Quien aprueba ve lo que le enviaron en **Mi espacio › Carga mensual de bonos**, con el respaldo: **Aprobar** lo pasa a RRHH; **Devolver** lo vuelve al responsable con un motivo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Aprobar**
- **Dado que** Lucía envió la comisión («Enviar a Andrés para aprobar»)
- **Cuando** Andrés entra a Mi espacio › Carga mensual de bonos (en el prototipo: «Demo · ver como Andrés») y toca «Aprobar»
- **Entonces** el envío pasa a RRHH: en la carga mensual dice «Enviado el …» y se puede aceptar

**Escenario 2 · Camino feliz · Mientras tanto**
- **Dado que** Andrés todavía no aprobó
- **Cuando** RRHH mira la carga mensual
- **Entonces** el responsable dice «Lo aprueba Andrés» y no se puede aceptar todavía; Lucía ve «Enviado el …. Lo está revisando Andrés Montenegro Lagos; después pasa al área de planillas.»

**Escenario 3 · Excepción · Devolver**
- **Dado que** Andrés no está de acuerdo
- **Cuando** toca «Devolver» y escribe el motivo
- **Entonces** Lucía ve «Devuelto por Andrés Montenegro Lagos: «motivo». Corríjalo y vuelva a enviarlo.» y puede corregir y reenviar

**4 · Trazabilidad**
CU-REM-49 · CU-REM-64.

---

## CU-REM-66 · El resumen de la carga mensual y el selector de bonos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-66 | FL-REM-6 | Bonos › Carga mensual · un bono › selector | Construido · versión `d8a5c70` | HTML «Bonos · Ejemplo de mejora», v6 (pregunta de Israel: ¿y con 30 bonos?) |

**Descripción general.** La carga mensual abre con **todos los bonos variables del mes**: quién los carga, una barra de avance, cuántos esperan revisión, lo que ya cuenta y el estado («Faltan n», «Por revisar», «Completo»), con filtros, buscador y paginado, primero los que tienen algo pendiente. Arriba, cuántos bonos, cuántos montos cargados del total, cuántos esperan revisión y la fecha límite. Dentro de un bono, **el nombre es un selector con buscador**, agrupado en «Con algo pendiente» y «Completos», y **«1 de 30 ‹ ›»** pasa al siguiente sin volver. Solo aparecen los variables: los fijos y los de porcentaje salen solos.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El resumen**
- **Dado que** la comisión es el único bono variable de octubre
- **Cuando** el usuario entra a Bonos › Carga mensual
- **Entonces** ve «1 bono variable · 0 de 2 montos cargados · 0 enviados esperan revisión · 25/10», y la fila de la comisión con «Faltan 2»

**Escenario 2 · Camino feliz · Entrar y cambiar de bono**
- **Dado que** hay varios bonos variables
- **Cuando** el usuario entra a uno, abre el selector y escribe parte del nombre de otro
- **Entonces** la lista se filtra, y al elegirlo se abre ese bono; las flechas ‹ › pasan al anterior y al siguiente

**Escenario 3 · Excepción · Sin variables**
- **Dado que** ningún bono variable corre en el mes
- **Cuando** el usuario entra a la carga mensual
- **Entonces** dice «No hay bonos variables en {mes}» con «Ir al catálogo de bonos»

**4 · Trazabilidad**
HTML «Bonos · Ejemplo de mejora», v6 · Referencia de Refero: el buscador de Memotron.

---

## CU-REM-67 · Elegir varias personas y actuar en lote

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-67 | FL-REM-6 | Bonos › Carga mensual › un bono › tabla de personas | Construido · versión `d8a5c70` | HTML «Bonos · Ejemplo de mejora», v3 (empresas de 2.500 personas) |

**Descripción general.** En la tabla de personas se eligen filas (una por una o todas las de la página) y aparece una **barra de acciones en lote**: **Poner el mismo monto** (solo a las que carga RRHH; las de un responsable no se tocan), **Recordar a su responsable** y **Exportar** (Excel con documento, nombre, sucursal, quién carga, monto y estado).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El mismo monto**
- **Dado que** el usuario eligió tres filas que carga RRHH
- **Cuando** toca «Poner el mismo monto», escribe 500 y «Poner»
- **Entonces** las tres quedan en Bs 500,00 y el historial anota «Puso Bs 500,00 a 3 personas de una vez»

**Escenario 2 · Excepción · Filas de un responsable**
- **Dado que** entre las elegidas hay filas que carga un responsable
- **Cuando** el usuario mira el botón
- **Entonces** dice cuántas carga el área («(2 de Área de planillas)», o el nombre del área configurada) y solo a esas les pone el monto; si ninguna es del área, el botón está apagado

**Escenario 3 · Camino feliz · Exportar**
- **Dado que** hay filas elegidas
- **Cuando** el usuario toca «Exportar»
- **Entonces** se baja un Excel con solo esas filas

**4 · Trazabilidad**
HTML «Bonos · Ejemplo de mejora», v3 · Referencia de Refero: la barra de acciones de Aboard HR.

---

## CU-REM-68 · El catálogo de descuentos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-68 | FL-REM-7 | Descuentos › Catálogo de descuentos | Construido · versión `abff376` | HTML «Descuentos · Ejemplo de diseño», v1 a v7 |

**Descripción general.** *(rediseñado el 24/12/2026, sin subir)* Los descuentos que hace la empresa, igual que el catálogo de bonos (CU-REM-63): arriba, en recuadros, lo que se descuenta en el mes, las personas con descuento y **cuántas pasan el tope**; un aviso cuando alguien pasa el tope; buscador y filtros desplegables (estado, tipo y **categoría**, con buscador y varias a la vez); y la tabla: descuento con su ⓘ, **categoría con un punto de color**, cuánto se descuenta, vigencia, personas y el monto del mes. **Los préstamos y los descuentos a una persona son una fila cada uno** que lleva a su pantalla. «Nuevo descuento» pregunta **«Para un grupo»** (el editor) o **«A una persona»** (la ventana corta). Sin «costo para la empresa»: un descuento no cuesta.

**Datos de prueba.** Datos de la demo › **«Descuentos de la empresa de ejemplo»** (carga los siete casos si faltan): Seguro de salud privado (Seguros, Bs 150 a 70, 71, 73 y 76, pide autorización y a Andrés le falta), Cooperativa de ahorro (categoría propia, Bs 100 a 72 y 74), Uniformes (Bs 120 por tres meses a Ventas), Pérdida de ítems y Atrasos (variables), un préstamo de Bs 6.000 en 12 cuotas a Rubén (74) y un descuento a una persona de Bs 900 en 3 cuotas a Mario (72). Pérdida de ítems ya trae Bs 600 a Rubén y Bs 140 a Daniela; Atrasos, Bs 35 a Daniela.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El resumen y el aviso del tope**
- **Dado que** se cargaron los descuentos de ejemplo
- **Cuando** el usuario entra al catálogo
- **Entonces** ve «Persona que pasa el tope del 20 %: 1» y el aviso «Una persona pasa el tope del 20 % en octubre: … quedan Bs 282,20 para el mes siguiente»
- **Y** la fila del seguro suma Bs 450,00 (a Andrés no se le descuenta: le falta la autorización)

**Escenario 2 · Camino feliz · Filtrar por categoría**
- **Dado que** el catálogo tiene descuentos de varias categorías
- **Cuando** el usuario abre «Categoría», marca «Seguros» y toca «Aplicar»
- **Entonces** el botón dice «Categoría · 1» y solo quedan los seguros

**Escenario 3 · Camino feliz · Nuevo descuento**
- **Dado que** el usuario toca «Nuevo descuento»
- **Cuando** elige «Para un grupo» o «A una persona»
- **Entonces** se abre el editor del descuento o la ventana «Descuento a una persona»

**4 · Trazabilidad**
HTML «Descuentos · Ejemplo de diseño», v1 (catálogo), v3 (el menú de «Nuevo») y v6 (punto de color y filtro con buscador).

---

## CU-REM-69 · Crear o editar un descuento

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-69 | FL-REM-7 | Descuentos › Catálogo › un descuento | Construido · versión `abff376` | HTML «Descuentos · Ejemplo de diseño», v1 a v5 |

**Descripción general.** Desde el 24/12/2026 (sin subir) **se crea por pasos**, como el bono (CU-REM-41): El descuento, Cuándo se descuenta, A quiénes, **Autorización** (si es fijo) o **Quién carga los montos** (si cambia cada mes) y Revisar. Al lado se ve cómo sale en la boleta, cuánto se descuenta y el lugar en el tope. Al **editar**, la pantalla del bono, con lo propio del descuento: **1 Qué descuento es** (nombre, descripción, **categoría** en un selector con buscador —«De base» y «De la empresa», en dos columnas, con cuántos descuentos usa cada una— y, si no existe, **«+ Crear la categoría»** ahí mismo; **Monto fijo** o **Variable**, sin prorrateo), **2 Cuándo corre** y **3 A quién le toca** (igual que los bonos, con Organización), **4 Quién carga** si es variable (igual que los bonos) o **Respaldo** si es fijo: la autorización firmada de cada persona (PDF, imagen o Word); mientras falte, a esa persona no se le descuenta. «Así queda» dice en qué lugar del orden del tope entra.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con una categoría nueva**
- **Dado que** el usuario crea «Sindicato», Bs 50, para toda la empresa
- **Cuando** abre la categoría, escribe «Sindicato» y toca «+ Crear la categoría «Sindicato»»
- **Entonces** la categoría queda elegida, entra antes de «Otros» en el orden y el descuento se guarda en el catálogo

**Escenario 2 · Excepción · Falta una autorización**
- **Dado que** el seguro pide respaldo firmado y Andrés no tiene el suyo
- **Cuando** el usuario abre el descuento
- **Entonces** el bloque 4 dice «Faltan 1 autorización» y lista a Andrés con «Adjuntar»
- **Y** al adjuntarla y guardar, en la próxima planilla se le descuenta

**Escenario 3 · Excepción · Sin datos**
- **Dado que** falta el nombre, el monto o a quién le toca
- **Cuando** el usuario mira «Seguir» (al crear) o «Guardar cambios» (al editar)
- **Entonces** el botón está apagado y dice qué falta

**4 · Trazabilidad**
HTML «Descuentos · Ejemplo de diseño», v2 (A quién le toca con Organización), v4 y v5 (categorías a escala) · Refero: el selector con buscador de Mercury.

---

## CU-REM-70 · El tope del 20 % y el orden por categoría

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-70 | FL-REM-7 | El cálculo de la planilla (hoja del paso 3) | Construido · versión `abff376` | Análisis de descuentos v1 a v5 · Fabiola S05 (verificación V28 del libro) |

**Descripción general.** Los descuentos de la empresa de un mes no pasan del **20 % del total ganado** (configurable en Parámetros; norma y base a confirmar con Fabiola). Se aplican **en el orden de las categorías** (predeterminado: Préstamos → Seguros → Faltas y atrasos → las propias → Otros) y, dentro de una, primero lo más antiguo. **Lo que no entra queda para el mes siguiente**: sale de la planilla aprobada, no se escribe aparte. No cuentan los descuentos de ley ni los anticipos.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Rubén topado**
- **Dado que** Rubén gana Bs 4.589,00 y tiene el préstamo (Bs 500), la cooperativa (Bs 100) y una pérdida de ítem de Bs 600
- **Cuando** se genera la planilla de octubre
- **Entonces** el tope es Bs 917,80: préstamo 500, cooperativa 100 y pérdida **317,80**; quedan **Bs 282,20** para noviembre
- **Y** su líquido es Bs 3.087,94

**Escenario 2 · Camino feliz · El saldo pasa al mes siguiente**
- **Dado que** la planilla de octubre se aprobó con lo de arriba
- **Cuando** se calcula noviembre
- **Entonces** a Rubén le aparece «Pérdida de ítems (saldo de octubre de 2026)» por Bs 282,20, además de la cuota 2 del préstamo

**Escenario 3 · Excepción · Sin tope**
- **Dado que** en Parámetros el tope está apagado
- **Cuando** se recalcula la planilla
- **Entonces** los descuentos de la empresa se aplican enteros

**3 · Matriz de decisión**

| Programado vs. tope | Qué se aplica | Qué queda |
|---|---|---|
| Menor o igual | Todo | Nada |
| Mayor | Hasta el tope, en el orden de las categorías | La diferencia, al mes siguiente |
| Cuota de un préstamo cortada | Hasta el tope | Se suma a la cuota del mes siguiente («Cuota incompleta») |

**4 · Trazabilidad**
Análisis de descuentos, decisiones 3 y 4 y versiones v3 a v5 · libro, verificación V28 (sin norma todavía).

---

## CU-REM-71 · La carga mensual de los descuentos variables

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-71 | FL-REM-7 | Descuentos › Carga mensual · un descuento · Mi espacio › Carga mensual de descuentos | Construido · versión `abff376` | HTML «Descuentos · Ejemplo de diseño», v1 («igual que la de bonos») |

**Descripción general.** La misma carga mensual de los bonos (CU-REM-48 a 50, 63 a 67): el resumen, un descuento con su selector, responsables sugeridos por el organigrama, respaldo, aprobación de un superior, Excel y acciones en lote; y Mi espacio para quien carga o aprueba. **La diferencia:** en un descuento, lo que RRHH deja vacío **no falta**: dice «Sin descuento» (a la mayoría no se le descuenta nada por pérdidas o atrasos).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cargar una pérdida**
- **Dado que** «Pérdida de ítems» es variable y la carga RRHH
- **Cuando** el usuario entra al descuento y le pone Bs 85 a Carlos
- **Entonces** cuenta para la planilla y el resto sigue «Sin descuento»

**Escenario 2 · Camino feliz · Con responsables**
- **Dado que** el descuento lo cargan los jefes y pide aprobación
- **Cuando** un jefe envía sus montos
- **Entonces** recorre lo mismo que un bono: aprueba el superior, RRHH acepta y recién cuenta

**4 · Trazabilidad**
HTML «Descuentos · Ejemplo de diseño», v1 y v6 · los casos de la carga de bonos.

---

## CU-REM-72 · Los préstamos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-72 | FL-REM-7 | Descuentos › Préstamos · un préstamo | Construido · versión `abff376` | Análisis de descuentos, decisión 3 (opción A) · HTML de diseño v1 a v7 |

**Descripción general.** Cada préstamo es de una persona: capital, cuotas, desde qué mes, motivo, quién aprobó y la autorización firmada. La lista tiene resumen (activos, prestado, saldo, cuotas del mes), filtros (Activos, Con cuota incompleta, Terminan este mes, Cancelados), buscador y páginas. El préstamo muestra su **cronograma** (lo programado y lo aplicado por cada planilla aprobada), el **pago adelantado** —por caja o transferencia— que **acorta el préstamo** (cuotas iguales, termina antes) o **baja la cuota** (misma fecha de fin), y **cancelar todo el saldo**. Lo pagado no se escribe: sale de las planillas aprobadas y de los pagos.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Acortar**
- **Dado que** Rubén tiene Bs 6.000 en 12 cuotas de Bs 500 desde octubre
- **Cuando** registra un pago adelantado de Bs 1.000 con «Acorta el préstamo»
- **Entonces** el saldo pasa a Bs 5.000 y la última cuota a julio de 2027 (10 cuotas)

**Escenario 2 · Camino feliz · Bajar la cuota**
- **Dado que** el mismo préstamo
- **Cuando** el pago de Bs 1.000 es «Baja la cuota»
- **Entonces** las 11 cuotas que quedan pasan a Bs 409,09 (la última, 409,10) y termina en septiembre de 2027

**Escenario 3 · Excepción · Cuota incompleta**
- **Dado que** la cuota de octubre llegó topada (aplicado menos que 500)
- **Cuando** se calcula noviembre
- **Entonces** la cuota de noviembre suma lo que faltó y el préstamo dice «Cuota incompleta»

**4 · Trazabilidad**
Análisis de descuentos, decisión 3 · HTML de diseño, «Un préstamo» · la baja con deuda espera a Fabiola y a la futura sección Movimientos.

---

## CU-REM-73 · Un descuento a una persona

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-73 | FL-REM-7 | Ventana «Descuento a una persona» · Descuentos › Descuentos a una persona | Construido · versión `abff376` | Consulta de Israel (v2 del HTML de diseño): registrar rápido un descuento a una sola persona |

**Descripción general.** Para lo único de alguien (una multa, un daño): **persona** (buscador por nombre, CI o cargo entre toda la empresa), **motivo**, **categoría**, **monto**, desde qué planilla, **en un mes o en cuotas** y respaldo. Se abre desde **tres lugares**: «Nuevo descuento › A una persona», la lista «Descuentos a una persona» y el **«+ Descuento»** que aparece al pasar por el nombre en la hoja del paso 3 (con la persona ya elegida). Si la persona ya llegó al tope ese mes, lo avisa. En el catálogo se juntan en una fila; la lista tiene filtros (En cuotas, Sin respaldo, Terminados) y «Anular».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Desde la hoja**
- **Dado que** la planilla de octubre está en borrador
- **Cuando** el usuario pasa por el nombre de Ximena en la hoja y toca «+ Descuento»
- **Entonces** se abre la ventana con Ximena elegida; con Bs 1.200 en 3 cuotas dice «Bs 400,00 al mes, de octubre a diciembre»

**Escenario 2 · Excepción · Ya está topada**
- **Dado que** Rubén ya llegó al tope en octubre
- **Cuando** el usuario lo elige en la ventana
- **Entonces** avisa «Rubén ya llegó al tope en octubre: lo de este mes pasa al siguiente»

**Escenario 3 · Camino feliz · Se repite con otros**
- **Dado que** el motivo es una pérdida que también tienen otros
- **Cuando** el usuario lee la ventana
- **Entonces** le indica que eso va como una línea en la Carga mensual de un descuento variable

**4 · Trazabilidad**
HTML «Descuentos · Ejemplo de diseño», v3 y v6.

---

## CU-REM-74 · La quincena, el mismo dato de la ficha

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-74 | FL-REM-7 | Descuentos › Anticipos › Quincena | Construido · versión `abff376` | HTML de diseño v1 a v7 · reemplaza el pendiente CU-REM-25 |

**Descripción general.** Quien recibe quincena, con cómo se calcula, el valor y lo del mes; filtros (% del básico, Monto fijo, sucursal), buscador, páginas y **cambios en lote**. **Es el mismo dato de la ficha** (3.69a/b/c): lo que se cambia acá se guarda en la ficha. **Al cambiar, se elige para cuándo, sin opción marcada:** «Solo {mes}» (no toca la ficha; el mes siguiente vuelve a su valor; la tabla lo marca «solo {mes}») o «De {mes} en adelante» (avisa «Se modifica la ficha de N personas» y queda anotado). Muestra antes y después de cada una, y después del cambio, **«Deshacer»**. No cuenta para el tope (a confirmar con Fabiola). **Desde el 03/11/2026** la quincena se paga desde el sistema y se resta lo que dice la lista pagada (CU-REM-134); con la quincena del mes pagada, «Solo {mes}» ya no se ofrece.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Solo este mes**
- **Dado que** Ximena y Daniela reciben el 30 %
- **Cuando** el usuario las elige, toca «Cambiar el %», escribe 35 y elige «Solo octubre de 2026»
- **Entonces** pasan a Bs 2.660,00 y Bs 2.030,00 con la marca «solo octubre», y sus fichas siguen en 30 %

**Escenario 2 · Excepción · Sin elegir para cuándo**
- **Dado que** la ventana está abierta con el nuevo porcentaje
- **Cuando** el usuario no eligió para cuándo
- **Entonces** el botón «Aplicar» está apagado

**Escenario 3 · Camino feliz · En adelante y deshacer**
- **Dado que** el usuario elige «De octubre en adelante»
- **Cuando** aplica
- **Entonces** cambia la ficha de las dos y aparece «Deshacer», que la vuelve a como estaba

**4 · Trazabilidad**
HTML «Descuentos · Ejemplo de diseño», v1, v6 (escala) y v7 (cambio en lote) · ficha, BR-GP-033.

---

## CU-REM-75 · Los anticipos puntuales

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-75 | FL-REM-7 | Descuentos › Anticipos › Puntuales | Construido · versión `abff376` | Análisis de descuentos, decisión 2 · HTML de diseño v1 |

**Descripción general.** Un adelanto fuera de la quincena: se registra el día que se da (persona, monto pedido, fecha, planilla en que se descuenta y motivo) y queda **esperando aprobación**. Se **aprueba** —también por menos de lo pedido— o se **rechaza**. Aprobado, se resta entero en la planilla de su mes, después del líquido pagable (desde el 03/11/2026 no es un descuento: CU-REM-131); si es grande, **pasa a préstamo** en cuotas. Una sola planilla y una sola declaración por mes.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Aprobar por menos**
- **Dado que** Carlos pidió Bs 1.500
- **Cuando** el usuario lo aprueba por Bs 1.000
- **Entonces** dice «Aprobado · se descuenta» y en la planilla del mes su anticipo suma Bs 1.000

**Escenario 2 · Camino feliz · Pasar a préstamo**
- **Dado que** un anticipo aprobado de Bs 3.000
- **Cuando** el usuario toca «Pasar a préstamo» con 3 cuotas
- **Entonces** se crea el préstamo y el anticipo deja de descontarse entero

**4 · Trazabilidad**
Análisis de descuentos, decisión 2 y comentarios de la v2 y v3 · a validar con Fabiola (cálculos y flujo).

---

## CU-REM-76 · Descuentos › Configuración (antes Parámetros › Descuentos de la empresa)

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-76 | FL-REM-1 · FL-REM-7 | Descuentos › Configuración (hasta el 04/11/2026, Parámetros › Descuentos, abajo) | Construido · versión `abff376` | Análisis de descuentos, v4 y v5 · HTML de diseño v4 y v6 |

**Descripción general.** Debajo de los de ley: **el tope** (encendido o no, y el %; un salto de más de 5 puntos pide marcar que se revisó) y **las categorías con su orden en una sola tabla**, con buscador y filtros (Propias, Sin uso, Desactivadas). El lugar se cambia **arrastrando la fila o escribiendo el número**. Las cuatro de base no se borran ni se renombran; una propia se renombra, se desactiva si algo la usa y se borra si no. Cada cambio se puede deshacer y corre desde la próxima planilla que se genere o recalcule. **Desde el 05/11/2026 (`f343020`)**, crear y renombrar van en una ventana: «+ Nueva categoría» pide el nombre y el lugar al aplicar el tope (de fábrica, antes de «Otros»), muestra el orden completo con la nueva marcada y dice que tiene su columna en la hoja de revisión y cae en «Otros descuentos» en la descarga estándar. «Renombrar» abre la misma ventana. Un nombre repetido se avisa debajo del campo y no deja guardar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cambiar el orden**
- **Dado que** «Sindicato» está en el lugar 5
- **Cuando** el usuario escribe 1 en su lugar
- **Entonces** queda primera, el resto baja un lugar y aparece «Deshacer»

**Escenario 2 · Excepción · Un salto en el tope**
- **Dado que** el tope es 20 %
- **Cuando** el usuario escribe 50
- **Entonces** «Guardar» no se habilita hasta marcar «Revisé el número»

**4 · Trazabilidad**
Análisis de descuentos, v4 (orden configurable) y v5 (categorías) · regla del error de dedo.

---

## CU-REM-77 · Los descuentos en la hoja del paso 3 y en las descargas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-77 | FL-REM-5 · FL-REM-7 | Planilla del mes › Revisar y aprobar · Salidas | Construido · versión `abff376` | Análisis de descuentos, v5 (opción A + «comprimir») y v4 (Ministerio) |

**Descripción general.** En la hoja de revisión, los descuentos de la empresa van en **una columna por categoría** (solo las que tienen montos en el mes) y el interruptor **«Comprimidos»** los junta en una, con el detalle en la barra de fórmula. Es solo cómo se ve. La vista rápida **«Descuentos»** los muestra con los de ley y el anticipo. La celda topada se pinta en ámbar. **A la planilla del Ministerio**, «Otros descuentos» lleva el anticipo **más todos los de la empresa** (a confirmar con Fabiola). **A la descarga en formato estándar**, cada categoría a su columna: Faltas y atrasos, Préstamos, Seguro de salud; y Otros y las propias, con el anticipo, a «Otros descuentos».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Por categoría**
- **Dado que** la planilla de octubre se generó con los descuentos de ejemplo
- **Cuando** el usuario abre la vista «Descuentos»
- **Entonces** ve las columnas Préstamos, Seguros, Faltas y atrasos, Cooperativa y Otros, y en la de Otros de Rubén la fórmula «Pérdida de ítems: 600,00 → tope → 317,80 (quedan 282,20 para el mes siguiente)»

**Escenario 2 · Camino feliz · Comprimidos**
- **Dado que** la misma hoja
- **Cuando** el usuario toca «Comprimidos»
- **Entonces** queda una sola columna «Descuentos de la empresa» con 917,80 para Rubén y el detalle en la fórmula

**Escenario 3 · Camino feliz · Ministerio**
- **Dado que** Rubén tiene Bs 917,80 de descuentos de la empresa y sin anticipo
- **Cuando** se descarga la planilla del Ministerio
- **Entonces** su «Otros descuentos» es 917,80

**4 · Trazabilidad**
Análisis de descuentos, v3 (las planillas columna por columna), v4 y v5.

---

## CU-REM-78 · Las observaciones del mes, agrupadas por tipo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-78 | FL-REM-5 | Planilla del mes › cabecera «Para revisar» · panel de observaciones | Construido · versión `92adc14` | HTML «Planilla de sueldos · Ejemplo de mejora», v1 y v2 (Israel: tiene que servir a empresas de 400 a 3.000 personas) |

**Descripción general.** La franja de números de la cabecera dice **cuántas observaciones hay y en cuántas personas**. Al tocarlo se abre un panel **agrupado por tipo** —falta un dato en la ficha (en rojo), pasan el tope de descuentos, ingresaron a mitad de mes, jubilados que no aportan, sin autorización de un descuento, bonos o descuentos variables pendientes, **ganan menos que el salario mínimo** (desde el 13/11/2026), otros avisos—, cada uno con cuántas personas, por qué importa, los primeros tres nombres («y N más») y **«Ver en la hoja»**, que filtra la hoja a ese tipo. Lo que vale para todos (la jornada que la ficha no dice, la clasificación laboral) va en una línea aparte. Las observaciones salen de lo mismo que la hoja pinta en ámbar o en rojo. También son un filtro: «Observaciones» en el panel de Filtros.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El panel**
- **Dado que** la planilla de octubre se generó con los descuentos de ejemplo
- **Cuando** el usuario toca «4 observaciones»
- **Entonces** ve cuatro tipos con 1 persona cada uno: pasan el tope (Rubén), ingresaron a mitad de mes (Ximena), jubilados que no aportan (Mario) y sin autorización de un descuento (Andrés)

**Escenario 2 · Camino feliz · Ver en la hoja**
- **Dado que** el panel está abierto
- **Cuando** el usuario toca «Ver en la hoja» en «Ingresaron a mitad de mes»
- **Entonces** el panel se cierra, la hoja muestra solo a Ximena y queda el chip «Observación: ingreso del mes»

**Escenario 3 · Camino feliz · Desde otro paso o desde la lista**
- **Dado que** el usuario está en Personas, o en la lista de Planillas
- **Cuando** toca las observaciones
- **Entonces** va a «Revisar y aprobar» con el panel abierto

**Escenario 4 · Excepción · Alguien gana menos que el mínimo** *(desde el 13/11/2026, prueba por capas)*
- **Dado que** el haber de Rubén en su ficha es Bs 3.000 y el mínimo es Bs 3.300
- **Cuando** el usuario revisa la planilla, antes de aprobarla
- **Entonces** las observaciones traen el tipo «Ganan menos que el salario mínimo», con Rubén y el porqué: «La planilla del Ministerio no lo acepta: corrija el haber en la ficha (o con el retroactivo del decreto)»
- **Y** su celda «Haber básico» se pinta en ámbar con «gana menos que el salario mínimo (Bs 3.000,00 y el mínimo es Bs 3.300,00): la OVT no lo acepta»
- **Y** no bloquea: la planilla se puede enviar y aprobar (decisión de Israel del 06/10/2026). Antes solo se avisaba al bajar la planilla del Ministerio (CU-REM-30, escenario 10)

**4 · Trazabilidad**
HTML «Planilla de sueldos · Ejemplo de mejora», v1 y v2 · `observaciones.js`.

---

## CU-REM-79 · La cabecera del mes, la lista de planillas y las salidas en lista

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-79 | FL-REM-3 · FL-REM-5 | Planillas · Planilla del mes (cabecera, pasos 1, 2 y 4) | Construido · versión `92adc14` | HTML «Planilla de sueldos · Ejemplo de mejora», v1 a v3, aprobado por Israel |

**Descripción general.** **Cabecera:** título, estado, la línea de en qué está y a quién le toca, y las acciones (Recalcular, Enviar a aprobación / Devolver, Aprobar / Ir a las salidas; «⋯» con Historial y Anular) en una franja; debajo, los números (total ganado, descuentos, líquido y «Para revisar») y los cuatro pasos como pestañas. **Paso 1:** las cuatro tarjetas pasaron a botones de la barra que recortan la lista (En planilla, Ingresos del mes, Fuera de la planilla, Cargos externos). **Paso 2:** el texto apunta a las dos cargas mensuales (bonos y descuentos), las columnas de Asistencia van plegadas detrás de un botón y se ve también la columna de descuentos de la empresa. Los pasos 1 y 2 paginan de a 50. **Paso 4:** las salidas son filas de una lista con su estado escrito («Lista», «Al aprobar», «Faltan datos», «No corresponde», «Pronto»); los botones apagados ya no se muestran. **Planillas:** el mes abierto va arriba, con su paso, sus números y lo que falta antes de enviarlo; abajo, los meses anteriores.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El mes abierto**
- **Dado que** octubre está en borrador
- **Cuando** el usuario entra a Planillas
- **Entonces** ve octubre arriba con «Seguir con «Revisar y aprobar»», sus números y «Antes de enviar a aprobación: 4 observaciones en 4 personas · 1 persona pasa el tope de descuentos»

**Escenario 2 · Camino feliz · Enviar desde cualquier paso**
- **Dado que** el usuario está en el paso 1
- **Cuando** toca «Enviar a aprobación»
- **Entonces** va a «Revisar y aprobar», donde se confirma si hace falta recalcular

**Escenario 3 · Camino feliz · Salidas antes de aprobar**
- **Dado que** la planilla está en borrador
- **Cuando** el usuario entra a Salidas
- **Entonces** el formato estándar dice «Lista» con su botón Excel, y las demás «Al aprobar», con «Ver cómo sale» en las declaraciones

**4 · Trazabilidad**
HTML «Planilla de sueldos · Ejemplo de mejora», v1 a v3 · Refero: ShareWillow, Mercury, Attio, Airtable.

---

# FL-REM-8 · Boletas de pago

## CU-REM-80 · Las boletas del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-80 | FL-REM-8 | Boletas de pago › Boletas del mes | Construido · versión `818bf18` | Análisis «Etapa 2 · Boleta de pago» v1 a v5 · HTML «Boleta · Ejemplo de diseño» v1 a v3, aprobado por Israel |

**Descripción general.** Una boleta por persona, tal como quedó la planilla aprobada. La boleta no se genera ni se guarda: es la fila congelada de la planilla, vista por una persona, así que no puede diferir de ella. Arriba, el mes (solo los que tienen planilla aprobada), «Descargar ▾», «Copiar aviso general» y «Publicar N» si quedan sin publicar. Un resumen en una línea (boletas, publicadas, ya la vieron, sin correo) y filtros que dicen cuántas hay en cada uno: Todas, Sin publicar, Sin ver, Sin correo, Correo no válido (los que tienen cero no se muestran). La tabla dice el estado (Sin publicar / Publicada, con «vista 01/12» o «sin ver» al lado), a qué correo fue el aviso, y la acción que hace falta en cada fila: publicar esa sola, copiar el aviso, reenviarlo o descargar. Páginas de a 50. Quien no tiene haber básico en la ficha al aprobar no tiene boleta, y se avisa abajo del resumen.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Entrar desde la planilla**
- **Dado que** la planilla de octubre 2026 se aprobó, con los 7 casos de prueba y los descuentos de ejemplo
- **Cuando** el usuario va a Salidas (paso 4) y toca «Ver las 7 boletas»
- **Entonces** llega a Boletas del mes parado en octubre 2026, con «7 boletas · planilla aprobada el 20/10 · 0 de 7 publicadas · 1 sin correo»

**Escenario 2 · Excepción · Todavía no hay planilla aprobada**
- **Dado que** ningún mes tiene la planilla aprobada
- **Cuando** el usuario entra a Boletas de pago › Boletas del mes
- **Entonces** ve «Todavía no hay boletas: las boletas existen cuando se aprueba una planilla» y el botón «Ir a Planillas»

**Escenario 3 · Camino feliz · Filtrar**
- **Dado que** octubre tiene 7 boletas publicadas y Rubén Condori (74) no tiene correo
- **Cuando** el usuario toca «Sin correo 1»
- **Entonces** la tabla muestra solo a Rubén, con «Sin correo» en la columna Aviso y el botón «Copiar aviso»

**Escenario 4 · Camino feliz · Buscar**
- **Dado que** el usuario está en Boletas del mes
- **Cuando** escribe «Lucía» o un número de CI en el buscador
- **Entonces** la tabla muestra solo esa boleta

**3 · Matriz de decisión · la acción de cada fila**

| Estado | Aviso | Acción en la fila |
|---|---|---|
| Sin publicar | — | Publicar solo esta |
| Publicada | Enviado | Reenviar aviso |
| Publicada | Sin correo o correo no válido | Copiar aviso |
| Publicada | Sin aviso (se publicó con el aviso apagado) | Descargar PDF |

**4 · Trazabilidad**
Análisis «Etapa 2 · Boleta de pago» (decisiones 1 y 3) · Fabiola, reunión del 05/10 («solo con la planilla cerrada y aprobada») · Refero: Mercury.

---

## CU-REM-81 · Publicar las boletas y el aviso por correo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-81 | FL-REM-8 | Boletas del mes › «Publicar N» · Una boleta › «Publicar esta boleta» | Construido · versión `818bf18` | Análisis v2 a v4 (decisiones 2, 3 y 7) |

**Descripción general.** Publicar es un acto distinto de aprobar: desde que se publica, el colaborador la ve en Mis boletas. La ventana dice cuántas se publican y trae el interruptor «Enviar el aviso por correo» (lo de fábrica sale de la configuración), con cuántas tienen correo. El aviso va al correo corporativo (3.22); si no tiene, al personal (1.39). No lleva montos: trae un enlace que pide entrar. Quien no tiene correo, o tiene uno mal escrito, queda para avisar a mano con «Copiar aviso». Se puede publicar una sola desde su fila o desde la boleta abierta. Publicar queda en el historial de la planilla. **En el prototipo no se envía ningún correo de verdad: se registra como se registraría.**

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Publicar todas**
- **Dado que** octubre tiene 7 boletas sin publicar, 6 con correo
- **Cuando** el usuario toca «Publicar 7» y en la ventana «Publicar 7 boletas» con el aviso prendido
- **Entonces** las 7 pasan a «Publicada», aparece «7 boletas publicadas. Se enviaron 6 avisos por correo.»
- **Y** en el historial de la planilla queda «Publicó 7 boletas · Avisos por correo: 6»

**Escenario 2 · Camino feliz · Publicar una sola**
- **Dado que** la boleta de Ximena (70) está sin publicar
- **Cuando** el usuario toca el ícono de publicar en su fila
- **Entonces** solo la de Ximena pasa a «Publicada», con su aviso enviado al correo que tenga

**Escenario 3 · Excepción · Sin correo**
- **Dado que** Rubén (74) no tiene correo corporativo ni personal
- **Cuando** se publica su boleta con el aviso prendido
- **Entonces** queda «Publicada» con «Sin correo» en Aviso, y la fila ofrece «Copiar aviso»

**Escenario 4 · Excepción · Correo mal escrito**
- **Dado que** el correo de una persona es «maria.gmail» (sin @)
- **Cuando** se publica su boleta con el aviso prendido
- **Entonces** queda «Publicada» con «Correo no válido» en Aviso, y entra en el filtro «Correo no válido»

**Escenario 5 · Camino feliz · Publicar sin aviso**
- **Dado que** la empresa avisa por un comunicado propio
- **Cuando** el usuario apaga «Enviar el aviso por correo» y publica
- **Entonces** las boletas quedan publicadas sin aviso, y la fila ofrece «Descargar PDF»

**4 · Trazabilidad**
Fabiola, S03 (el Salar manda la boleta antes que el comunicado) · análisis v4 (el correo primero; WhatsApp sin API) · F02: RQ-042.

---

## CU-REM-82 · Cuándo se publican: a mano, al aprobar o en una fecha

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-82 | FL-REM-8 · FL-REM-3 | Boletas de pago › Configuración › «Cuándo la ven» · la aprobación de la planilla | Construido · versión `818bf18` | Análisis v2 (decisión 2: «configurable por empresa», Israel) |

**Descripción general.** Cada empresa elige: **A mano, cuando se decida** (lo de fábrica), **Apenas se aprueba la planilla** o **En una fecha fija** (día del 1 al 28 del mes siguiente y hora). La elección se toma **al aprobar la planilla** y queda con ese mes: cambiar la configuración después no mueve las boletas de un mes ya aprobado. Con cualquiera de las tres, RRHH puede publicar antes, o publicar una sola. Con «En una fecha», Boletas del mes avisa «Se publican solas el 05/12 a las 08:00» y la boleta abierta lo muestra como paso por venir.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Lo de fábrica**
- **Dado que** la configuración dice «A mano, cuando se decida»
- **Cuando** se aprueba el último paso de la planilla de octubre
- **Entonces** las 7 boletas quedan «Sin publicar», y en Salidas la fila dice «0 de 7 publicadas · Sin publicar»

**Escenario 2 · Camino feliz · Apenas se aprueba**
- **Dado que** la configuración dice «Apenas se aprueba la planilla» con el aviso prendido
- **Cuando** se aprueba el último paso
- **Entonces** las 7 boletas quedan publicadas y avisadas en ese momento, y en Salidas la fila dice «7 de 7 publicadas · Publicadas»

**Escenario 3 · Camino feliz · En una fecha**
- **Dado que** la configuración dice «En una fecha fija», día 5 a las 08:00
- **Cuando** se aprueba la planilla de noviembre 2026
- **Entonces** las boletas quedan sin publicar hasta el 05/12/2026 08:00, y desde ese momento figuran publicadas y avisadas

**Escenario 4 · Excepción · Cambiar la configuración después de aprobar**
- **Dado que** octubre se aprobó con «A mano, cuando se decida»
- **Cuando** la empresa cambia a «Apenas se aprueba»
- **Entonces** las boletas de octubre siguen sin publicar; el cambio vale para las planillas que se aprueben desde ahora

**4 · Trazabilidad**
Análisis v2 (punto 2) · libro, parámetro `envio_automatico_boleta_al_aprobar` (dice «sí»: contradice la queja de Fabiola; pendiente de corregir en el libro).

---

## CU-REM-83 · Una boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-83 | FL-REM-8 | Boletas de pago › una boleta | Construido · versión `818bf18` | HTML de diseño v3 (ref. Mercury) |

**Descripción general.** La boleta sobre un panel, con su barra flotante (zoom, imprimir, descargar), y al costado «Lo que pasó con esta boleta»: planilla aprobada, publicada, aviso, vista, descargada (y «Se publica sola» si está programada). El interruptor «Mostrar de dónde sale cada monto» agrega debajo de cada línea la cuenta o el catálogo de donde viene; solo lo ve RRHH, no sale en el PDF ni en Mis boletas. Flechas para pasar a la persona anterior o siguiente.

**Lo que muestra la boleta:** empresa (razón social, NIT, dirección y logo de Datos de la empresa, congelados con la planilla); la persona (nombre, CI, código, cargo, sucursal, fecha de ingreso legal, antigüedad y días, NUA/CUA, forma de pago, banco y cuenta con los últimos 4 dígitos); ingresos uno por uno (haber básico, bono de antigüedad, cada bono de la empresa); descuentos uno por uno (Gestora en una línea o desglosada, Solidario si le toca, RC-IVA aunque sea 0, quincena, anticipos, cada descuento de la empresa con su cuota y saldo, y lo que quedó para el mes siguiente por el tope); total ganado, total descuentos, líquido pagable y el líquido en letras; las firmas. Las líneas en cero no se muestran (salvo el RC-IVA). **No van** la Caja de Salud ni la Gestora patronal: las paga la empresa.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La boleta de Rubén**
- **Dado que** la planilla de octubre se aprobó con los descuentos de ejemplo
- **Cuando** el usuario abre la boleta de Rubén Condori (74)
- **Entonces** ve Haber básico 3.500,00 · Bono de antigüedad 1.089,00 (7 años) · Total ganado 4.589,00
- **Y** en descuentos, Gestora 583,27 · RC-IVA 0,00 · «Préstamo de la empresa · cuota 1 de 12 · saldo Bs 5.500,00» 500,00 · los demás descuentos, y «quedan Bs … para noviembre» en el que llegó topado
- **Y** el total de descuentos y el líquido son los mismos de la planilla

**Escenario 2 · Camino feliz · De dónde sale cada monto**
- **Dado que** la boleta de Rubén está abierta
- **Cuando** el usuario prende «Mostrar de dónde sale cada monto»
- **Entonces** debajo del haber dice «Haber básico Bs 3.500,00 ÷ 30 × 30 días», debajo de la Gestora «10 % + 1,71 % + 0,5 % + 0,5 % sobre el total ganado», y debajo del préstamo la cuota y el saldo antes de descontar

**Escenario 3 · Camino feliz · Descargar**
- **Dado que** la boleta está abierta
- **Cuando** el usuario toca «Descargar PDF»
- **Entonces** se abre el cuadro de impresión con la boleta en una hoja A4, igual a la de la pantalla, para «Guardar como PDF»

**Escenario 4 · Excepción · La empresa cambió de datos después de aprobar**
- **Dado que** octubre se aprobó con la razón social «FarmaVida S.R.L.»
- **Cuando** en Datos de la empresa se cambia la razón social
- **Entonces** la boleta de octubre sigue diciendo «FarmaVida S.R.L.»; las planillas aprobadas antes del 20/10/2026, que no congelaron la empresa, muestran la de hoy

**4 · Trazabilidad**
Análisis v1 («qué ya tenemos»), decisiones 4, 6 y 9 · libro: ESC-15 (fecha de ingreso legal), RN-18 y RN-19 (los aportes patronales no son descuento) · PRD: RN-023 y RN-024.

---

## CU-REM-84 · Boletas por persona

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-84 | FL-REM-8 | Boletas de pago › Por persona | Construido · versión `818bf18` | Fabiola, reunión del 05/10: «se consulta por persona, ingresando el nombre» |

**Descripción general.** Un buscador por nombre o CI entre todas las personas que tienen al menos una boleta (también las ya retiradas: no se borra nada). Elegida una persona, sus boletas por año, con mes, tipo («Sueldo»; aguinaldo, prima y retroactivo llegan con sus planillas), total ganado, descuentos, líquido y estado. «Descargar las de 2026» las baja todas en un PDF.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Buscar y ver**
- **Dado que** hay planillas aprobadas
- **Cuando** el usuario escribe «Luc» y elige a Lucía Fernández (73)
- **Entonces** ve sus boletas de 2026, con octubre «Publicada · vista 20/10» si ya la abrió
- **Y** tocar una fila abre esa boleta

**Escenario 2 · Excepción · Nadie se llama así**
- **Dado que** el usuario está en Por persona
- **Cuando** escribe un nombre que no tiene boletas
- **Entonces** ve «Nadie con boletas se llama así»

**4 · Trazabilidad**
Análisis v1 (HU-BOL-024 de la propuesta) · Fabiola, 05/10.

---

## CU-REM-85 · La configuración de la boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-85 | FL-REM-8 · FL-REM-1 | Boletas de pago › Configuración | Construido · versión `818bf18` | Análisis v2 a v5 · HTML de diseño v3 (ref. Mercury, Acctual) |

**Descripción general.** Vive junto a las boletas y no en Parámetros: Parámetros es lo que mueve el cálculo, y esto no cambia ningún monto (Israel). Pantalla partida: a la izquierda **Cuándo la ven** (ver CU-REM-82), **Aviso** (correo al publicar), **Qué muestra** (banco y cuenta, NUA/CUA, antigüedad y días, líquido en letras; Gestora en una línea o desglosada; hoja completa o media hoja, que pone dos por hoja al imprimir) y **Firma** (imagen de la firma y del sello, PNG o JPG hasta 400 KB; quién firma y su cargo; poner la firma o dejar la línea en blanco para firmar a mano; línea «Recibí conforme» del colaborador). A la derecha, la vista previa con pestañas **Boleta · Correo · En el celular**, que cambia en vivo, resalta en verde lo que cambió, y una barra con de quién es la boleta de muestra, zoom y descargar una muestra. La barra «Cambios sin guardar» aparece solo cuando se tocó algo. Es una plantilla fija con interruptores, no un editor libre.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ocultar la cuenta**
- **Dado que** la vista previa muestra «Pago: Transferencia bancaria · Banco … · ****7195»
- **Cuando** el usuario apaga «Banco y cuenta»
- **Entonces** el dato desaparece de la vista previa y aparece la barra «Cambios sin guardar»
- **Y** al tocar «Guardar» vale para las boletas que se vean y descarguen desde ahora

**Escenario 2 · Camino feliz · Gestora desglosada**
- **Dado que** la Gestora sale en una línea
- **Cuando** el usuario elige «Desglosado»
- **Entonces** la vista previa muestra cada componente (renta de vejez 10 %, riesgo común 1,71 %, comisión 0,5 %, aporte solidario 0,5 %) y la columna de descuentos titila en verde
- **Y** la suma de los componentes es igual a la línea única (cada componente se redondea al centavo por separado y la línea única es su suma, 16/12/2026)

**Escenario 3 · Camino feliz · Subir la firma**
- **Dado que** no hay firma cargada
- **Cuando** el usuario sube «firma-ana-rojas.png» y escribe «Ana Rojas Suárez · Jefa de RRHH»
- **Entonces** la vista previa muestra la firma sobre la línea «Entregué conforme», con el nombre y el cargo debajo

**Escenario 4 · Excepción · Imagen muy pesada**
- **Dado que** el usuario elige una imagen de 1 MB
- **Cuando** la sube como firma
- **Entonces** ve «La imagen pesa más de 400 KB: achicala un poco» y la firma no cambia

**Escenario 5 · Camino feliz · Apagar el aviso**
- **Dado que** el aviso por correo está prendido
- **Cuando** el usuario lo apaga
- **Entonces** la vista previa pasa a la pestaña Correo y dice «No se envía ningún correo»

**Escenario 6 · Camino feliz · Descartar**
- **Dado que** hay cambios sin guardar
- **Cuando** el usuario toca «Descartar»
- **Entonces** todo vuelve a como estaba guardado y la barra desaparece

**4 · Trazabilidad**
Análisis v2 (decisiones 4, 5, 6 y 9) y v5 (la configuración en Boletas de pago) · Fabiola, GF02 (firma y sello; la Caja Nacional) · F02: RQ-043 y RS-034.

---

## CU-REM-86 · Mis boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-86 | FL-REM-8 | Mi espacio › Mis boletas · Zona HR › Mis remuneraciones | Construido · versión `818bf18` | Análisis v1 · F02: RQ-059 |

**Descripción general.** Lo que ve el colaborador: solo sus boletas y solo las publicadas, de la más nueva a la más vieja, por año. Pensado para el celular. La que todavía no abrió dice «Nueva». Al tocarla, la boleta (en el celular, en una columna) y «Descargar PDF». Abrirla la marca como vista y bajarla como descargada: es lo que RRHH ve en Boletas del mes. La cuenta tiene que estar unida a una ficha.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ver la boleta del mes**
- **Dado que** la boleta de octubre de Lucía (73) está publicada
- **Cuando** Lucía entra a Mi espacio › Mis boletas
- **Entonces** ve «Octubre 2026 · Sueldo · Bs 12.133,63 · Nueva»
- **Y** al tocarla ve su boleta, y en Boletas del mes la suya pasa a «vista» con la fecha y la hora

**Escenario 2 · Excepción · Sin publicar**
- **Dado que** la boleta de octubre de Lucía está sin publicar
- **Cuando** Lucía entra a Mis boletas
- **Entonces** ve «Todavía no tiene boletas publicadas · La de este mes aparecerá aquí cuando se publique.»

**Escenario 3 · Excepción · Cuenta sin ficha**
- **Dado que** la cuenta no está unida a una ficha (Juan Pérez, en la demo)
- **Cuando** entra a Mis boletas
- **Entonces** ve «Su cuenta no está unida a una ficha»

**Escenario 4 · Camino feliz · Desde Zona HR**
- **Dado que** el colaborador está en Zona HR
- **Cuando** toca «Mis remuneraciones»
- **Entonces** llega a Mis boletas

**4 · Trazabilidad**
Fabiola, GF02 y S08 («todos tendrán usuario, por lo menos para ver sus boletas») · Fabiana, GF01 («hasta su boleta agarran y me la piden a mí»).

---

## CU-REM-87 · Imprimir las boletas del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-87 | FL-REM-8 | Boletas del mes › «Descargar ▾» › «Para imprimir» | Construido · versión `818bf18` | Análisis v2 (punto 5: imprimir y firmar en persona) · el Salar (exportar en lote, duplicados) |

**Descripción general.** Un solo PDF con las boletas, una por hoja (dos con media hoja), para repartirlas y que se firmen en persona. Se elige cuáles (todas o las que se ven con el filtro), el orden (por sucursal y nombre, o alfabético) y **Con duplicado**: cada boleta sale dos veces, una para el colaborador y otra que firma y devuelve. Se abre el cuadro de impresión del navegador: «Guardar como PDF». «Un PDF por persona (ZIP)» queda «Pronto»: hace falta una herramienta de PDF que el prototipo no tiene.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con duplicado**
- **Dado que** octubre tiene 7 boletas
- **Cuando** el usuario elige «Las 7», «Por sucursal y nombre» y «Con duplicado», y toca «Descargar PDF»
- **Entonces** el cuadro de impresión trae 14 hojas, cada boleta dos veces, ordenadas por sucursal

**Escenario 2 · Camino feliz · Solo lo filtrado**
- **Dado que** el filtro «Sin ver» deja 3 boletas
- **Cuando** el usuario elige «Las que se ven (3)»
- **Entonces** el PDF trae solo esas 3

**4 · Trazabilidad**
Análisis v2 (punto 5) · maqueta del Salar, «Exportar en lote».

---

# FL-REM-9 · RC-IVA y Formulario 110

**Qué cubre.** El crédito fiscal de las facturas de cada persona (el Formulario 110), cómo llega a la planilla, el saldo a favor que pasa de un mes al siguiente actualizado por la UFV, y lo que ve el trabajador. Sale del HTML «RC-IVA y Formulario 110 · Análisis y propuesta», v1 a v4, aprobado por Israel el 22/10/2026. **A validar con Fabiola:** que se cargue la casilla 693 (y no el total de las facturas) y el flujo de verificación.

**Datos para probar (todos los casos de este flujo).** «Datos de la demo › Colaboradores para Remuneración». En octubre pagan RC-IVA tres personas: Andrés Montenegro (Bs 22.550,13), Hernán Salazar (Bs 3.263,31) y **Lucía Fernández (73), Bs 356,17**, que es el caso de los ejemplos. Las UFV del 31/10/2026 (3,33450) y del 30/11/2026 (3,34820) son **inventadas**: en producción se cargan las del Banco Central. Para ver la pantalla del trabajador: «Ver la demo como» › Lucía Fernández Romero › Mi espacio › Mi RC-IVA.

## CU-REM-98 · El Registro del Formulario 110 del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-98 | FL-REM-9 | RC-IVA › Registro del Form. 110 | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | HTML «RC-IVA y Formulario 110», v1 a v4 · revisión de UX del 28/10 (puntos 1, 7, 8, 9, 10 y 11) |

**Historia de usuario.** **Como** responsable de la planilla, **quiero** ver en una sola pantalla, mes por mes, quién paga RC-IVA, qué formularios llegaron y qué le pasa a cada persona, **para** saber a quién pedírselo y qué falta verificar antes de cerrar la planilla.

**Descripción general.** Arriba, el título con **el mes al lado** (los que tienen planilla y el que se está por trabajar, aunque no esté generado) y, en una fila a la derecha, «Subir Excel» (CU-REM-147; antes «Pegar desde Excel») y «Pedir el Formulario 110». **Las cifras:** con el mes abierto, cuántos pagan RC-IVA, cuántos presentaron, cuántos esperan verificación y el día límite con sus recordatorios; **con el mes aprobado**, se retuvo en total, cuántos presentaron y el saldo a favor generado (CU-REM-123). Filtros con cuántos hay en cada uno: **Pagan RC-IVA** (de entrada), Sin presentar, Por verificar, Verificados, Todos. «Pagan RC-IVA» cuenta a quien **se le retendría algo sin formulario, contando su saldo a favor**. La tabla, que entra en la pantalla sin desplazarla: persona, **RC-IVA del mes**, **Saldo que trae** (en verde), **Casilla 693** con un clip «foto» o «PDF», **Resultado** («Se retuvo …», «No pagó · Bs … a favor», «Se retendría …»), **Cargó · verificó** (una línea si fue la misma persona), **Estado** (con el pedido debajo, CU-REM-102) y la acción de la fila. Los cuatro primeros encabezados llevan un ⓘ con su explicación. Primero van los que esperan verificación. Páginas de a 50.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Solo quienes pagan**
- **Dado que** en octubre 3 de 7 personas tienen RC-IVA a retener y nadie trae saldo
- **Cuando** el usuario entra al Registro
- **Entonces** las cifras dicen «3 de 7 · pagan RC-IVA este mes» y la tabla muestra a esas 3, con su «RC-IVA del mes» (Lucía: 356,17) y «Se retendría 356,17 · Sin formulario.»

**Escenario 2 · Camino feliz · Mes sin generar**
- **Dado que** la planilla de octubre todavía no se generó
- **Cuando** el usuario elige octubre en el selector, al lado del título
- **Entonces** el selector dice «Octubre 2026» (sin agregados), debajo de las cifras dice «La planilla de octubre 2026 todavía no se generó: la lista es la gente que entraría hoy, con su RC-IVA calculado con las fichas de hoy.» y se pueden registrar formularios igual

**Escenario 3 · Camino feliz · Planilla ya generada**
- **Dado que** la planilla de noviembre ya está generada
- **Cuando** el usuario registra un formulario
- **Entonces** la nota dice «La planilla de noviembre 2026 ya está generada: lo que se registre aquí se toma al recalcularla (la planilla avisa que hay cambios).», y la planilla muestra «hay cambios» con el RC-IVA de esa persona

**Escenario 4 · Excepción · Mes aprobado**
- **Dado que** la planilla de octubre está aprobada
- **Cuando** el usuario elige octubre
- **Entonces** ve «La planilla de octubre 2026 está aprobada: los formularios quedaron aplicados y no se cambian.», las cifras del cierre, los estados dicen «Aplicado» y no hay «Subir Excel», «Pedir» ni «Registrar»; las filas con formulario tienen «Ver», que abre la ventana solo para mirar

**3 · Matriz de decisión**

| ¿Hay registro? | ¿Verificado? | ¿Rechazado? | ¿Planilla aprobada? | Estado | ¿Entra a la planilla? |
|---|---|---|---|---|---|
| No | — | — | No | Sin presentar | — |
| Sí | No | No | No | Por verificar | No |
| Sí | No | Sí | No | Rechazado (cuenta como sin presentar para pedirlo) | No |
| Sí | Sí | — | No | Verificado | Sí |
| Sí | Sí | — | Sí | Aplicado | Ya entró |

**4 · Trazabilidad**
HTML «RC-IVA y Formulario 110», v1, v3 y v4 · PRD «RC-IVA - Formulario 110, saldo a favor y UFV» y «RC-IVA - El resultado a la vista» · CU-REM-116, 122, 123 y 124.

---

## CU-REM-99 · RRHH carga el formulario de quien no usa la app

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-99 | FL-REM-9 | RC-IVA › Registro › «Registrar» | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | Israel, sobre la v3: «gerentes, gente mayor o que no sabe tecnología: RRHH lo registra manual» · revisión de UX del 28/10 (puntos 3 y 5) |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** cargar el Formulario 110 que un gerente me entrega en papel, **para** que se le descuente lo que corresponde aunque nunca entre a la app.

**Descripción general.** «Registrar» abre una ventana ancha: a la izquierda el documento (al elegir la foto o el PDF se ve ahí); a la derecha la persona con «RC-IVA del mes: Bs …» y, si trae, «trae Bs … a favor», el campo **casilla 693** con «Equivale a Bs … en facturas.», el **efecto en vivo** («Sin formulario: Se retiene …» → «Con Bs …: …», CU-REM-120) y la foto o el PDF (obligatorio u opcional según la configuración). Cada aviso va en su campo. Lo que carga RRHH queda **verificado** al instante: entra a la planilla. Si el monto es mucho mayor que el RC-IVA del mes, pide marcar «Revisé el monto» (un cero de más deja un saldo a favor falso por meses). Las fotos grandes se achican al subirlas para poder verlas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Lucía entregó su formulario en papel con la casilla 693 en Bs 656
- **Cuando** RRHH toca «Registrar», escribe 656 y adjunta la foto
- **Entonces** la ventana dice «Equivale a Bs 5.046,15 en facturas.» y «Sin formulario: Se retiene Bs 356,17 → Con Bs 656,00: No paga · le quedan Bs 299,83» (no pide «Revisé el monto»), y la fila queda «Verificado», con «Juan Pérez · 22/10» en una línea y «📎 foto» bajo la casilla

**Escenario 2 · Excepción · Falta el respaldo**
- **Dado que** la configuración pide foto o PDF
- **Cuando** RRHH escribe el monto sin adjuntar nada
- **Entonces** debajo de «Elegir archivo» aparece en rojo «Falta la foto o el PDF: la configuración lo pide.» y «Registrar» queda apagado

**Escenario 3 · Excepción · Monto muy grande**
- **Dado que** el RC-IVA del mes de Lucía es Bs 356,17
- **Cuando** RRHH escribe 6560 (un cero de más)
- **Entonces** aparece en ámbar «Es mucho más que su RC-IVA del mes (Bs 356,17): lo que sobre queda como saldo a favor para los meses siguientes. Revisé el monto: es Bs 6.560,00.», y no se puede registrar sin marcarla

**Escenario 4 · Camino feliz · Corregir o quitar**
- **Dado que** el formulario de Lucía está verificado y la planilla no está aprobada
- **Cuando** RRHH toca «Ver» en su fila
- **Entonces** la ventana muestra la foto, puede cambiar el monto («Guardar») o «Quitar» el registro

**4 · Trazabilidad**
HTML v3 (flujo A) y v4 (A y C juntos) · memoria «Proteger del error de dedo» · CU-REM-117 y 120.

---

## CU-REM-100 · El trabajador sube su formulario desde Mi RC-IVA

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-100 | FL-REM-9 | Mi espacio › Mi RC-IVA (también desde Zona HR) | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | Israel, sobre la v3: «que los colaboradores suban los datos directo en la app o web» · trato de usted (28/10) · revisión de UX (puntos 2, 4 y 5) |

**Historia de usuario.** **Como** colaborador que pide facturas, **quiero** subir mi Formulario 110 desde el celular, **para** no tener que llevar el papel a RRHH y saber si ya me lo tomaron.

**Descripción general.** Le habla de usted. Arriba, **«Su saldo a favor»** y en qué planilla se usa. Si se lo pidieron, un aviso con el día límite, firmado por el área que lleva las planillas. Debajo, «Formulario 110 de <mes>» con su estado: mientras no lo subió, la **estimación del mes** (CU-REM-118) y **«Subir Formulario 110»** (casilla 693, a cuánto equivale en facturas, el efecto en vivo y la foto o el PDF) con **«Enviar formulario»**. Queda **Por verificar**; mientras tanto lo puede cambiar. Verificado, dice quién lo verificó; rechazado, el motivo y «Subir de nuevo» (CU-REM-117). Abajo, **Mes a mes**: su RC-IVA, su formulario, lo que usó de su saldo, lo que se le retuvo y lo que le queda, con la cuenta del último mes (CU-REM-119). Pensada para el celular, en una columna.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Lucía tiene saldo a favor de Bs 299,83 de octubre
- **Cuando** entra a Mi RC-IVA, toca «Subir Formulario 110», escribe 50, adjunta la foto y toca «Enviar formulario»
- **Entonces** ve «Su saldo a favor · Bs 299,83 · Se usa en la planilla de noviembre 2026, actualizado con la UFV.», el aviso «Formulario enviado. Le avisaremos cuando lo verifiquen.», el formulario «Por verificar · Enviado el 22/10 …: casilla 693 Bs 50,00. El área de planillas lo está revisando.» y «Cambiarlo»

**Escenario 2 · Camino feliz · Se lo pidieron**
- **Dado que** el área pidió el formulario de noviembre hasta el 20/11 y no hay un área configurada en Parámetros › Generales
- **Cuando** Lucía entra sin haberlo subido
- **Entonces** ve «El área de planillas le pidió el Formulario 110 de noviembre 2026 hasta el 20/11.» (con un área configurada, su nombre en lugar de «El área de planillas»)

**Escenario 3 · Excepción · Cuenta sin ficha**
- **Dado que** la cuenta no está unida a una ficha de colaborador
- **Cuando** entra a Mi RC-IVA
- **Entonces** ve «Su cuenta no está unida a una ficha»

**4 · Trazabilidad**
HTML v3 (flujo C, decisión 7: el saldo en la boleta, la web y la app) y v4 · CU-REM-111 (el trato) · CU-REM-117 a 120.

---

## CU-REM-101 · RRHH verifica lo que subió el trabajador

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-101 | FL-REM-9 | RC-IVA › Registro › «Verificar» | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | HTML v3, decisión 9: el trabajador presenta, RRHH registra y verifica · revisión de UX del 28/10 (punto 3) |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** revisar el formulario que subió cada trabajador antes de que entre a la planilla, **para** no descontar de menos por un monto mal escrito.

**Descripción general.** Lo subido por el trabajador queda «Por verificar» y **no entra a la planilla**. El Registro lo avisa arriba («Un formulario subido por el trabajador espera su verificación. … Verlo →») y lo pone primero. La planilla del mes también lo avisa, en la franja de arriba y como observación «RC-IVA». «Verificar» abre la ventana ancha: **la foto o el PDF grande a la izquierda** y, debajo, quién lo subió y cuándo; a la derecha el monto (se puede corregir), el efecto en la planilla y la marca obligatoria **«El número coincide con la foto: es la casilla 693 del formulario.»**. Si RRHH corrige el monto, queda anotado lo que declaró el trabajador. **«Rechazar…»** pide el motivo (CU-REM-117).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Lucía subió su formulario de noviembre por Bs 50
- **Cuando** RRHH abre «Por verificar», toca «Verificar», compara la foto con el número, marca «El número coincide con la foto» y toca «Verificar»
- **Entonces** la fila pasa a «Verificado», con «Lucía, desde la app · 22/10» y debajo «verificó Juan · 22/10», y la planilla de noviembre toma los Bs 50 al recalcular

**Escenario 2 · Excepción · Sin marcar**
- **Dado que** RRHH abrió la ventana de verificación
- **Cuando** no marca «El número coincide con la foto»
- **Entonces** el botón «Verificar» queda apagado

**Escenario 3 · Camino feliz · El monto no coincide**
- **Dado que** el trabajador declaró Bs 500 y el documento dice Bs 50
- **Cuando** RRHH corrige a 50 y verifica
- **Entonces** queda Bs 50 y, al volver a abrirlo, debajo de la foto dice «Lo subió Lucía desde Mi RC-IVA el … (declaró Bs 500,00).»

**Escenario 4 · Camino feliz · Subido después de generar la planilla**
- **Dado que** la planilla de noviembre ya está generada y no hay un área configurada
- **Cuando** Lucía sube su formulario desde Mi RC-IVA
- **Entonces** la planilla de noviembre lo avisa arriba («Un Formulario 110 está por verificar: no entra a la planilla hasta que el área de planillas lo verifique.» · «Verificar →»), y al verificarlo pide recalcular

**Escenario 5 · Camino feliz · Rechazar**
- **Dado que** el adjunto no es un Formulario 110
- **Cuando** RRHH toca «Rechazar…», escribe el motivo y toca «Rechazar el formulario»
- **Entonces** queda «Rechazado», no entra a la planilla y Lucía ve el motivo en Mi RC-IVA con «Subir de nuevo» (el detalle, en CU-REM-117)

**4 · Trazabilidad**
HTML v3 (decisiones 8 y 9) y v4 · CU-REM-117.

---

## CU-REM-102 · Pedir el formulario

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-102 | FL-REM-9 | RC-IVA › Registro › «Pedir el Formulario 110» | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | Israel, sobre la v3: «RRHH puede pedir los datos» · memoria «Pensar en el personal operativo» · revisión de UX (punto 10) |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** pedirles el Formulario 110 a todos los que pagan RC-IVA de una vez, **para** no tener que escribirle a cada uno y que nadie se quede sin descargar sus facturas.

**Descripción general.** La ventana dice a cuántas personas (las que pagan y no lo presentaron, o se lo rechazaron), hasta qué día y cuándo salen los recordatorios. Interruptor «Enviar también por correo» (al corporativo; si no, al personal); todos ven el aviso en Mi RC-IVA. El mensaje, **sin montos**, con el enlace que pide entrar. «Copiar aviso general» para un grupo de WhatsApp. Después, **debajo del estado** de cada fila dice cuándo y por dónde («Pedido el 22/10 · correo y app» o «solo app») con el botón de copiar el aviso para WhatsApp; a quien todavía no se le pidió, «Todavía no se pidió». No hay columna «Pedido». En el prototipo no se envía ningún correo de verdad: se registra.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** 3 personas pagan RC-IVA y ninguna presentó el formulario
- **Cuando** RRHH toca «Pedir el Formulario 110» y «Pedir a 3»
- **Entonces** las tres filas dicen «Sin presentar» y debajo «Pedido el 22/10 · correo y app», y el aviso aparece en su Mi RC-IVA

**Escenario 2 · Camino feliz · Sin correo**
- **Dado que** una de las personas no tiene correo
- **Cuando** RRHH pide el formulario
- **Entonces** su fila dice «Pedido el 22/10 · solo app»; el botón de copiar, que está en todas las filas pedidas, copia el mensaje para pegar en su WhatsApp

**Escenario 3 · Excepción · Nadie a quien pedir**
- **Dado que** todos los que pagan ya presentaron el formulario
- **Cuando** el usuario mira la cabecera
- **Entonces** el botón «Pedir el Formulario 110» no aparece

**4 · Trazabilidad**
HTML v3 (decisión 6: recordatorios configurables) y v4 (mockup «Pedir el Formulario 110») · CU-REM-124.

---

## CU-REM-103 · Pegar desde Excel (reemplazado por CU-REM-147)

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-103 | FL-REM-9 | RC-IVA › Registro › «Pegar desde Excel» | **Reemplazado** el 05/11/2026 (`d2b3e56`) por «Subir Excel», CU-REM-147 · antes construido en `cd847a3` | HTML v3, decisión 3 (carga por Excel: sí) |

**Historia de usuario.** **Como** responsable de RRHH de una empresa grande, **quiero** pegar de mi Excel el CI y la casilla 693 de muchas personas a la vez, **para** no cargar los formularios uno por uno.

**Descripción general.** Un cuadro donde se pegan dos columnas, **CI y casilla 693**, una persona por fila (separadas por tabulación o punto y coma; montos con coma o punto). Antes de registrar dice cuántas se registran y por qué no las otras («No hay nadie con ese CI en la planilla», «El monto no se entiende», «Ya está aplicado»), y cuántas ya tenían formulario (se reemplaza el monto). Lo pegado lo carga RRHH: queda verificado, y en «Cargó · verificó» dice «Juan Pérez · Excel · <fecha>». Si la configuración pide respaldo, quedan marcadas «sin respaldo».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz con errores**
- **Dado que** el usuario pega tres filas: un CI de la planilla con «1.240,50», un CI que no existe y un CI con «abc»
- **Cuando** mira el resultado
- **Entonces** dice «1 de 3 se registran», con el motivo de cada una de las otras dos, y «Registrar 1» registra solo la buena

**4 · Trazabilidad**
HTML v3, decisión 3.

---

## CU-REM-104 · El saldo a favor pasa al mes siguiente, actualizado por la UFV

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-104 | FL-REM-9 · FL-REM-4 | Planilla del mes (columnas del RC-IVA) | Construido · versión `cd847a3` · revisado el 29/10 | Cascada de la planilla tributaria real de julio `[F15]` · HTML v1, ejemplo de Lucía |

**Historia de usuario.** **Como** colaborador, **quiero** que si mis facturas pasan lo que me retienen, lo que sobra me quede para los meses siguientes y no pierda valor, **para** recuperar todo el crédito de mis facturas.

**Descripción general.** La cascada, columna por columna:
impuesto neto = impuesto − 13 % de un mínimo · a favor del fisco = impuesto neto − casilla 693 · a favor del dependiente = casilla 693 − impuesto neto · saldo anterior = el «para el mes siguiente» de la planilla aprobada del mes anterior (o el saldo inicial) · mantenimiento = saldo anterior × (UFV final ÷ UFV inicial − 1) · utilizado = lo menor entre a favor del fisco y el saldo actualizado · **RC-IVA retenido** = a favor del fisco − utilizado · **para el mes siguiente** = a favor del dependiente + actualizado − utilizado. **El saldo no se guarda**: sale de la planilla aprobada. La hoja suma tres columnas: «RC-IVA · Form. 110 (casilla 693)», «RC-IVA · saldo anterior actualizado» y el saldo para el mes siguiente, cada una con su fórmula; la vista «Desglose» las muestra (CU-REM-113). Un formulario rechazado cuenta como no presentado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Octubre: sobra**
- **Dado que** Lucía tiene un RC-IVA del mes de Bs 356,17 y su formulario verificado dice Bs 656
- **Cuando** se calcula y se aprueba la planilla de octubre
- **Entonces** se le retienen **Bs 0** y le quedan **Bs 299,83** para noviembre (656 − 356,17)

**Escenario 2 · Camino feliz · Noviembre: usa el saldo, sin formulario**
- **Dado que** Lucía trae Bs 299,83 y las UFV son 3,33450 (31/10) y 3,34820 (30/11)
- **Cuando** se calcula noviembre sin formulario
- **Entonces** el mantenimiento es **Bs 1,23**, el saldo actualizado **Bs 301,06**, se usa entero y se le retienen **Bs 55,11** (356,17 − 301,06); para diciembre, Bs 0

**Escenario 3 · Camino feliz · Noviembre con formulario**
- **Dado que** además presentó un formulario por Bs 50, verificado
- **Cuando** se calcula noviembre
- **Entonces** a favor del fisco es Bs 306,17, usa Bs 301,06 del saldo y se le retienen **Bs 5,11**

**Escenario 4 · Excepción · Formulario por verificar**
- **Dado que** el formulario de noviembre está «por verificar»
- **Cuando** se calcula noviembre
- **Entonces** la casilla 693 cuenta 0, la celda «RC-IVA · Form. 110 (casilla 693)» se pinta en ámbar («Subió su Formulario 110 y está por verificar: no entra hasta que se verifique (RC-IVA › Registro)») y la persona aparece en la observación «RC-IVA»

**3 · Matriz de decisión**

| Casilla 693 vs. impuesto neto | Trae saldo | Se le retiene | Pasa al mes siguiente |
|---|---|---|---|
| Mayor | No | 0 | lo que sobra del formulario |
| Mayor | Sí | 0 | lo que sobra + el saldo actualizado |
| Menor | No | impuesto neto − casilla | 0 |
| Menor | Sí, alcanza | 0 | saldo actualizado − lo que faltaba |
| Menor | Sí, no alcanza | lo que falta después de usar todo el saldo | 0 |

**4 · Trazabilidad**
`[F15]` planilla tributaria real de julio 2026 · HTML v1 (ejemplo de Lucía) y v2 (F35, confirma la fórmula) · CU-REM-17 (sin formulario) · CU-REM-24 (pendiente, ahora construido) · CU-REM-113.

---

## CU-REM-105 · La UFV inicial y la final de cada planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-105 | FL-REM-9 · FL-REM-1 | Parámetros › RC-IVA › UFV · Planilla del mes | Construido · versión `cd847a3` · al día con `7519a17` (29/10) | Israel, sobre la v3: «se debería poder agregar la UFV y conocer la UFV final e inicial con la que se usa en la planilla mensual» · revisión de UX (punto 6) |

**Historia de usuario.** **Como** responsable de la planilla, **quiero** ver con qué UFV inicial y final se calcula cada planilla y cargar la que falta desde ahí, **para** no aprobar un mes con el saldo a favor sin actualizar.

**Descripción general.** Debajo de la fila de la UFV, una tabla **por planilla** (los meses con planilla y el que se está trabajando): UFV inicial (último día del mes anterior), UFV final (último día del mes), variación y estado: **Lista**, **Falta la inicial / la final / Faltan las dos**, **Usada · aprobada**, o **Aprobada sin UFV** (solo las aprobadas antes del 22/10/2026, cuando no era obligatoria). **Una variación negativa va en ámbar con ⚠** (la UFV casi nunca baja, CU-REM-121). Lo que falta se registra desde su celda («31/10/2026 · Registrar»); «Registrar» propone la primera que falte. La final de un mes es la inicial del siguiente: se carga una vez. Al registrar, avisa si se aparta mucho de la del día más cercano (un dígito corrido), **si es menor que la de la fecha anterior** («La UFV baja…») y si la fecha no es fin de mes («ninguna planilla la usa»); los dos primeros piden marcar «Revisé el valor». Al aprobar una planilla, sus dos UFV quedan **usadas**: ya no se corrigen. Las UFV de fechas que ninguna planilla usa quedan aparte, en un desplegable. **En la planilla:** si falta una de las dos, **haya saldos a favor o no**, la franja de arriba lo avisa con «Cargar la UFV →» (y cuántas personas traen saldo, si hay) y **«Aprobar planilla» queda apagado**. Decisión de Israel del 22/10/2026: la UFV es una parametrización previa (Fabiola, 21/08) y sin ella la hoja «DATOS» de la tributaria sale incompleta.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Falta la UFV y alguien trae saldo**
- **Dado que** Lucía trae saldo a favor y no están las UFV del 31/10 ni del 30/11
- **Cuando** se genera la planilla de noviembre y se envía a aprobación
- **Entonces** la planilla dice «Falta la UFV del 31/10/2026 y la del 30/11/2026. Sin las dos la planilla no se aprueba: una persona trae saldo a favor del RC-IVA que hay que actualizar. Cargue la UFV en Parámetros y recalcule.», con «Cargar la UFV →», y «Aprobar planilla» está apagado

**Escenario 2 · Camino feliz · Se cargan las dos**
- **Dado que** en Parámetros › RC-IVA la fila «Noviembre 2026» dice «Faltan las dos»
- **Cuando** el usuario registra 3,33450 al 31/10 y 3,34820 al 30/11
- **Entonces** la fila dice «31/10/2026 3,33450 · 30/11/2026 3,34820 · +0,4 % · Lista», y al recalcular noviembre el aviso desaparece y se puede aprobar

**Escenario 3 · Excepción · Nadie trae saldo, igual se pide**
- **Dado que** nadie tiene saldo a favor en octubre y faltan las UFV del 30/09 y del 31/10
- **Cuando** se genera octubre y se envía a aprobación
- **Entonces** la planilla dice «Falta la UFV del 30/09/2026 y la del 31/10/2026. Sin las dos la planilla no se aprueba. Cargue la UFV en Parámetros y recalcule.», y «Aprobar planilla» está apagado

**Escenario 4 · Camino feliz · UFV cargada después de generar**
- **Dado que** noviembre se generó sin UFV y Lucía trae saldo
- **Cuando** el usuario carga las dos UFV en Parámetros y vuelve a la planilla
- **Entonces** el aviso cambia a «La UFV ya está cargada: falta recalcular. La planilla todavía se calculó sin ella: no se aprueba hasta recalcularla.» con «Recalcular →»; al recalcular el aviso desaparece y se puede aprobar (si la planilla está en aprobación, dice «Hay que devolverla al borrador para recalcular.»)

**Escenario 5 · Camino feliz · En la lista de planillas**
- **Dado que** al mes abierto le falta la UFV
- **Cuando** el usuario mira Planillas
- **Entonces** «Antes de enviar a aprobación:» dice «Falta la UFV del mes (Parámetros › RC-IVA): sin ella no se aprueba»

**Escenario 6 · Excepción · Usada no se corrige**
- **Dado que** la planilla de noviembre se aprobó con sus dos UFV
- **Cuando** el usuario mira la fila de noviembre
- **Entonces** dice «Usada · aprobada» y no tiene el lápiz para corregir

**3 · Matriz de decisión**

| UFV inicial | UFV final | ¿Se aprueba? | El aviso |
|---|---|---|---|
| Sí | Sí | Sí | — |
| No | — | No | «Falta la UFV…» (y cuántos traen saldo, si hay) |
| — | No | No | «Falta la UFV…» (y cuántos traen saldo, si hay) |
| Cargada después de generar | | No, hasta recalcular | «La UFV ya está cargada: falta recalcular» |

**4 · Trazabilidad**
HTML v3 (decisión 5: sin la UFV del cierre no se aprueba; las dos UFV a la vista) y v4 (mockup «UFV de cada planilla») · CU-REM-61 · CU-REM-121.

---

## CU-REM-106 · Saldos a favor y el saldo inicial

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-106 | FL-REM-9 | RC-IVA › Saldos a favor | Construido · versión `cd847a3` · al día con `bba428f` (29/10) | HTML v2 y v3 (el saldo inicial con certificado va en el menú RC-IVA) · HTML «Saldos a favor · Propuestas del desglose», opción B |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** ver quién tiene saldo a favor y cargar el que trae alguien que entra de otra empresa, **para** que nadie pierda el crédito de sus facturas al cambiar de trabajo.

**Descripción general.** Un resumen (personas con saldo, total, saldos iniciales por entrar, última planilla aprobada como mes) y la lista **Con saldo** o **Con movimientos** (también quien ya usó todo), con el último movimiento y qué pasa con el saldo el mes que viene (CU-REM-127). Tocar una persona abre **el panel** con su saldo, el mes que viene y los movimientos por mes (CU-REM-128). **El saldo no se escribe a mano**: sale de las planillas aprobadas. Lo único que se carga es el **saldo inicial**: persona, monto, en qué planilla entra, el certificado (según la configuración) y una nota. Se registra con «Registrar saldo inicial» o, desde el panel de quien no tiene, con «Registrar». No se puede para un mes aprobado, para quien ya tiene uno, ni para quien estuvo en la planilla aprobada del mes anterior (su saldo sale de ahí). Mientras no entre a una planilla aprobada, se puede quitar desde el panel.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El saldo de octubre**
- **Dado que** se aprobó octubre con el formulario de Lucía por Bs 656
- **Cuando** el usuario entra a Saldos a favor y toca la fila de Lucía
- **Entonces** la fila dice «299,83 · +299,83 · octubre · sobró del formulario», y el panel «Saldo a favor al cierre de octubre · Bs 299,83» con octubre: «Sobró del Formulario 110 · 656,00 del formulario − 356,17 de impuesto · +299,83 · 299,83»

**Escenario 2 · Camino feliz · Saldo inicial**
- **Dado que** Hernán entra con un certificado de saldo a favor de Bs 150,25
- **Cuando** RRHH toca «Registrar saldo inicial», lo busca, escribe 150,25, elige «Octubre 2026» y adjunta el certificado
- **Entonces** aparece en la lista con «150,25 · con saldo inicial» y «Saldo inicial · entra en octubre»; la planilla de octubre lo usa (y pide las UFV del 30/09 y del 31/10); en su panel, al pie, «Saldo inicial: Bs 150,25, entra en octubre · Quitar»

**Escenario 3 · Excepción · Ya estuvo en la planilla anterior**
- **Dado que** Lucía estuvo en la planilla aprobada de octubre
- **Cuando** RRHH intenta registrarle un saldo inicial para noviembre
- **Entonces** dice «Estuvo en la planilla aprobada de octubre 2026: su saldo sale de ahí, no hace falta un saldo inicial.» y no se puede registrar

**Escenario 4 · Camino feliz · Cargado antes de aprobar el mes anterior**
- **Dado que** con octubre todavía abierto RRHH le registró a Hernán un saldo inicial de Bs 150 para noviembre, y Hernán está en la planilla de octubre
- **Cuando** se aprueba octubre (Hernán no deja saldo) y se calcula noviembre con las UFV 3,33450 → 3,34820
- **Entonces** el saldo inicial no se pierde: se suma a lo que dejó octubre (0), se actualiza a Bs 150,62 y se le retienen Bs 3.112,69 en lugar de Bs 3.263,31

**Escenario 5 · Camino feliz · Usó todo**
- **Dado que** Lucía usó todo su saldo en noviembre
- **Cuando** el usuario mira «Con saldo»
- **Entonces** Lucía no está; en «Con movimientos» sí, y su panel muestra octubre y noviembre

**4 · Trazabilidad**
HTML v2 y v3 · memoria «Un dato derivado no se guarda» · CU-REM-125, 127 y 128.

---

## CU-REM-107 · La configuración del RC-IVA

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-107 | FL-REM-9 | RC-IVA › Configuración | Construido · versión `cd847a3` · al día con `e92e35c` (29/10) | HTML v3, decisiones 5 y 6 (cada empresa decide; configuración en el menú RC-IVA, como la de la boleta) · revisión de UX (punto 13) |

**Historia de usuario.** **Como** responsable de RRHH, **quiero** decidir hasta qué día recibo los formularios, si exijo la foto y cuándo salen los recordatorios, **para** adaptar el RC-IVA a cómo trabaja mi empresa.

**Descripción general.** Una fila por dato, como en Parámetros, cada una con su valor y «Cambiar»: **Día límite** (1 a 28; de fábrica, «Día 20 · con <mes>: el 20/<mes>»), **Respaldo** («Opcional · solo el monto», de fábrica desde el 05/11 por la decisión C8, u «Obligatorio · foto o PDF»; CU-REM-148), **Recordatorios** (de fábrica, «5 y 1 días antes», con las fechas del mes) y **Pedir también por correo** («Sí» o «No»). «Cambiar» abre el editor debajo de la fila, de a uno, con «Cancelar» y «Guardar». Sin paso de revisión: no mueve ningún monto. Al guardar, el aviso ofrece «Deshacer» (CU-REM-126).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** el día límite es 20 y el mes que se trabaja es octubre
- **Cuando** el usuario toca «Cambiar» en Día límite, escribe 15 y toca «Guardar»
- **Entonces** la fila dice «Día 15 · con octubre: el 15/10», Recordatorios «con octubre: 10/10 y 14/10», aparece «Día límite guardado · Deshacer», y el Registro muestra el nuevo límite

**Escenario 2 · Camino feliz · Exigir el respaldo**
- **Dado que** el respaldo está en «Opcional» (de fábrica) y el usuario lo cambia a «Obligatorio» y guarda
- **Cuando** RRHH intenta registrar un formulario sin adjunto
- **Entonces** «Registrar» queda apagado hasta elegir la foto o el PDF

**4 · Trazabilidad**
HTML v3, decisiones 5 y 6 · CU-REM-126.

---

## CU-REM-108 · El RC-IVA en la tributaria y en la boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-108 | FL-REM-9 · FL-REM-5 · FL-REM-8 | Planilla › Salidas › Impuestos · Una boleta · Mis boletas | Construido · versión `cd847a3` | Israel, sobre la v2: el saldo para el mes siguiente en la boleta «hay que colocarlo» |

**Historia de usuario.** **Como** colaborador, **quiero** ver en mi boleta cuánto saldo a favor me queda, **para** saber si me conviene seguir pidiendo facturas.

**Descripción general.** **Tributaria:** las 18 columnas salen de la fila (casilla 693, a favor del fisco y del dependiente, saldo anterior, mantenimiento, actualizado, utilizado, retenido, para el mes siguiente), y la hoja «DATOS» lleva las dos UFV que usó la planilla. Una planilla aprobada antes del 22/10 no guardó esos datos: sale como entonces. **Boleta:** la línea RC-IVA dice, cuando corresponde, «Form. 110: Bs … · usó Bs … de su saldo · saldo a favor para <mes>: Bs …».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La boleta**
- **Dado que** se aprobó octubre con el formulario de Lucía
- **Cuando** se abre su boleta de octubre
- **Entonces** la línea RC-IVA dice «Form. 110: Bs 656,00 · saldo a favor para noviembre: Bs 299,83» con monto 0,00

**Escenario 2 · Camino feliz · La tributaria**
- **Dado que** se aprobó noviembre
- **Cuando** se descarga la planilla tributaria
- **Entonces** la fila de Lucía lleva saldo anterior 299,83, mantenimiento 1,23, actualizado 301,06, utilizado 301,06 y retenido 55,11 (o 5,11 con el formulario de Bs 50), y «DATOS» dice UFV anterior 3,33450 y actual 3,34820

**4 · Trazabilidad**
CU-REM-39 · CU-REM-83 · HTML v2 y v3 (decisión 7).

---

# Ajustes de la prueba del 28/10/2026

Salen de la prueba del prototipo en el navegador (28/10/2026) y del HTML «Prueba del 28-10 · Aprobar, textos y RC-IVA · Ejemplo», v1 y v2, aprobado por Israel.

## CU-REM-109 · Confirmar antes de aprobar el último paso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-109 | FL-REM-3 | Planilla del mes › Revisar y aprobar › «Aprobar planilla» | Construido · versión `ce6f20f` | Prueba del 28/10: aprobar era un clic y es lo único sin vuelta atrás · HTML de ejemplo, punto 6 (opción A) |

**Historia de usuario.** **Como** quien aprueba la planilla, **quiero** ver qué va a pasar antes de congelarla, **para** no aprobar por error una planilla que todavía tenía que revisar.

**Descripción general.** Al aprobar el **último paso** de la cadena se abre una ventana: personas, total ganado y líquido pagable, y la lista de lo que pasa al aprobar: los montos quedan congelados; la UFV del fin del mes anterior y la del fin del mes quedan usadas; y las boletas, según la configuración de la empresa («quedan listas para publicarlas», «se publican ahora» con cuántos avisos por correo, o «se publican solas el …»). Un aviso ámbar dice que después ya no se anula, y que solo se reabre con un pedido que apruebe la cadena y mientras no se haya presentado nada (CU-REM-151, desde el 06/11). «Cancelar», la ✕, Escape o tocar afuera cierran sin aprobar; «Aprobar y congelar» aprueba. Los **pasos intermedios** siguen en un clic: no congelan nada y el paso siguiente puede devolverla. Los atajos de la demo («Demo · aprobar como…») pasan por la misma ventana cuando es el último paso.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cadena de un paso**
- **Dado que** octubre está «En aprobación», con la UFV del 30/09 y del 31/10 cargadas, y la cadena tiene un solo paso
- **Cuando** quien puede aprobar toca «Aprobar planilla»
- **Entonces** se abre «Aprobar la planilla de octubre de 2026» con 7 personas, el total ganado y el líquido de la hoja
- **Y** al tocar «Aprobar y congelar» la planilla pasa a «Aprobada» y se abre el paso 4 · Salidas

**Escenario 2 · Excepción · Se arrepiente**
- **Dado que** la ventana está abierta
- **Cuando** toca «Cancelar» o aprieta Escape
- **Entonces** la ventana se cierra y la planilla sigue «En aprobación»; el historial no anota nada

**Escenario 3 · Camino feliz · Las boletas según la configuración**
- **Dado que** en Boletas de pago › Configuración se eligió «Al aprobar la planilla» con aviso por correo
- **Cuando** se abre la ventana
- **Entonces** dice «Las 7 boletas se publican ahora», con cuántas personas reciben el correo y cuántas quedan para «Copiar aviso»
- **Y** con «A mano» dice «quedan listas para publicarlas desde Boletas de pago»; con «En una fecha», el día y la hora

**Escenario 4 · Camino feliz · Cadena de dos pasos**
- **Dado que** la cadena tiene dos pasos
- **Cuando** el primero toca «Aprobar paso 1»
- **Entonces** se aprueba sin ventana
- **Y** el segundo, al tocar «Aprobar paso 2», ve la ventana

**4 · Trazabilidad**
CU-REM-35 · CU-REM-36 · CU-REM-82 · memoria «Proteger del error de dedo».

---

## CU-REM-110 · El área que lleva las planillas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-110 | FL-REM-1 | Parámetros › Generales › «Área que lleva las planillas» · todos los textos que la nombran | Construido · versiones `37e3d88` y `ce87625` | Israel (28/10): «en una empresa no es RRHH quien realiza esto sino contabilidad, ¿cómo podemos colocar algo más genérico?» · HTML de ejemplo, punto 7 |

**Historia de usuario.** **Como** empresa donde la planilla la lleva Contabilidad, **quiero** que el sistema nombre a Contabilidad y no a «RRHH», **para** que mi gente sepa a quién entregarle el formulario o a quién preguntarle por sus montos.

**Descripción general.** Un dato de la empresa, de texto libre (hasta 60 letras): Recursos Humanos, Contabilidad, Administración… Se carga con el panel de siempre (cargar → revisar → guardar, con «Deshacer»). No mueve ningún monto ni recalcula planillas. Los textos lo usan donde aporta: quién le pide el Formulario 110 a la persona, a quién se lo entrega, quién devuelve los montos de un bono, la firma del aviso de la boleta. **Mientras no se cargue**, dicen «el área de planillas». No hay un área de fábrica.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** el área no está configurada
- **Cuando** Lucía abre Mi RC-IVA con un pedido del Formulario 110
- **Entonces** lee «El área de planillas le pidió el Formulario 110 de noviembre hasta el 20/11»
- **Y** después de cargar «Contabilidad» en Parámetros › Generales, lee «Contabilidad le pidió…» y «Si no usa la app, entréguelo a Contabilidad»

**Escenario 2 · Excepción · Sin nombre**
- **Dado que** el panel está abierto
- **Cuando** el usuario deja el nombre vacío o escribe el mismo que ya rige
- **Entonces** no puede pasar a «Revisar el cambio» y el panel dice «Escriba el nombre del área» o «Es el nombre que ya se usa»

**Escenario 3 · Camino feliz · El aviso de la boleta**
- **Dado que** el área es «Contabilidad»
- **Cuando** se copia el aviso de una boleta
- **Entonces** el texto termina en «FarmaVida · Contabilidad»

**4 · Trazabilidad**
CU-REM-111 · memoria «No suponer el área de planillas».

---

## CU-REM-111 · El sistema trata de usted

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-111 | Todos | Todas las pantallas de Remuneración y de Mi espacio (Mis boletas, Mi RC-IVA, carga de montos) | Construido · versión `ce87625` | Prueba del 28/10: unos 35 textos en «vos» y 70 en «tú» · Israel: «formal sería lo ideal» · HTML de ejemplo, punto 7, v2 |

**Historia de usuario.** **Como** persona que usa el sistema, **quiero** que me hable siempre de la misma forma, **para** que se sienta un sistema serio de la empresa.

**Descripción general.** Un solo trato, **usted**, en lo que ve la persona y en lo que ve quien lleva las planillas. Cuatro reglas: (1) los botones dicen la acción y el objeto, sin trato: «Enviar montos», «Enviar formulario», «Agregar criterio»; a dónde va, se dice al lado; (2) las frases usan verbos simples: «Agregue un nombre al bono», «entréguelo a…», no «Póngale» ni «entrégueselo»; (3) el área se nombra solo donde aporta (CU-REM-110); (4) el aviso no promete un canal (CU-REM-112). Los títulos de las columnas oficiales (Ministerio, Gestora, Impuestos) no cambian.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** se recorre el módulo como administrador y como colaboradora (Lucía, con «Ver la demo como»)
- **Cuando** se leen los botones, los avisos, los textos de ayuda y los mensajes de error
- **Entonces** ninguno usa «tú» ni «vos» (tienes, puedes, elige, tenés, buscá, pegalo…)

**Escenario 2 · Camino feliz · Botones**
- **Dado que** un jefe tiene que mandar comisiones
- **Cuando** abre su carga de montos
- **Entonces** el botón dice «Enviar montos» y, al lado, a quién llegan

**4 · Trazabilidad**
CU-REM-110 · CU-REM-112 · memoria «Tono de los textos».

---

## CU-REM-112 · El aviso de la boleta es opcional

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-112 | FL-REM-8 | Boletas del mes · Una boleta · Mis boletas | Construido · versión `ce87625` | Israel (28/10): el aviso «es opcional… puede que lo envíen por correo o WhatsApp, pero igual pueden avisarles de forma manual por WhatsApp» |

**Historia de usuario.** **Como** quien publica las boletas, **quiero** avisar por WhatsApp a cualquiera, tenga correo o no, **para** llegar al personal operativo que no revisa el correo.

**Descripción general.** Al publicar, el correo es un interruptor opcional. **«Copiar aviso»** está en la fila de **cada persona** con la boleta publicada, no solo en la de quien no tiene correo, y sigue «Copiar aviso general» para un grupo. El aviso lleva el enlace y pide entrar con usuario; nunca montos. En Mis boletas, antes de la primera, dice «La de este mes aparecerá aquí cuando se publique», sin prometer un canal.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** octubre está aprobado y las boletas publicadas con aviso por correo
- **Cuando** el usuario toca «Copiar aviso» en la fila de Hernán, que tiene correo
- **Entonces** se copia «Hola, Hernán. Su boleta de pago de octubre de 2026 ya está disponible. Para verla, ingrese con su usuario: …» con la firma de la empresa y del área

**Escenario 2 · Camino feliz · Sin boletas**
- **Dado que** Lucía no tiene boletas publicadas
- **Cuando** abre Mis boletas
- **Entonces** lee «Todavía no tiene boletas publicadas» y «La de este mes aparecerá aquí cuando se publique»

**4 · Trazabilidad**
CU-REM-81 · CU-REM-84 · memoria «Pensar en el personal operativo».

---

## CU-REM-113 · El RC-IVA completo en la vista «Desglose»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-113 | FL-REM-5 · FL-REM-9 | Planilla del mes › Revisar y aprobar › Vista «Desglose» | Construido · versión `d8514a2` | Prueba del 28/10: el RC-IVA de Lucía en 0 no se entendía sin tocar la celda · HTML de ejemplo, punto 9 |

**Historia de usuario.** **Como** quien revisa la planilla, **quiero** ver en la hoja por qué a alguien no se le retiene RC-IVA, **para** no tener que abrir celda por celda.

**Descripción general.** La vista «Desglose» suma tres columnas al RC-IVA: «Form. 110 (casilla 693)», «saldo anterior actualizado» y «saldo para el mes siguiente». Con ellas la fila se lee de izquierda a derecha. La vista «Cálculo», la de todos los días, no cambia. Quien ya tenía guardada una vista propia la conserva: las columnas nuevas aparecen al elegir «Desglose».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** en noviembre Lucía presentó el Formulario 110 con Bs 500 en la casilla 693
- **Cuando** se elige la vista «Desglose»
- **Entonces** su fila muestra impuesto 785,17, crédito 429,00, Form. 110 500,00, RC-IVA a retener 0,00 y saldo para el mes siguiente 143,83
- **Y** en diciembre, saldo anterior actualizado 143,83 y RC-IVA a retener 245,94

**4 · Trazabilidad**
CU-REM-104 · CU-REM-108.

---

## CU-REM-114 · Fechas y horas del lugar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-114 | Todos | Historial de la boleta, Mi RC-IVA, Registro del Formulario 110, préstamos, anticipos, parámetros | Construido · versión `5d2e861` | Prueba del 28/10: la boleta decía «aprobada 17:01» para una aprobación de las 13:01 |

**Historia de usuario.** **Como** usuario en Bolivia, **quiero** ver la hora y el día en que hice algo, **para** que el historial sirva de respaldo.

**Descripción general.** Lo que se guarda con hora (aprobar, publicar, ver, descargar, subir un formulario) se muestra en la hora del lugar. «Hoy» (la fecha de un préstamo, de un anticipo, el piso de las fechas de un parámetro) es el día del lugar: después de las 20:00 ya no salta al día siguiente.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** se aprueba octubre a las 16:11, hora de Bolivia
- **Cuando** se abre una boleta de octubre
- **Entonces** su historial dice «Planilla aprobada 28/10 16:11»

**Escenario 2 · Excepción · De noche**
- **Dado que** son las 21:30 del 28/10
- **Cuando** se registra un préstamo
- **Entonces** la fecha que propone es 28/10, no 29/10

**4 · Trazabilidad**
CU-REM-87 · CU-REM-100.

---

## CU-REM-115 · El costo de un bono y la vista de cada salida

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-115 | FL-REM-6 · FL-REM-5 | Un bono › «Le cuesta a la empresa» · Catálogo de bonos · Salidas › «Ver cómo sale» | Construido · versión `5d2e861` | Prueba del 28/10 |

**Descripción general.** **Costo del bono:** el aporte patronal a la Gestora (7,21 %) se suma solo sobre lo que cobran quienes aportan; el jubilado que no aporta tampoco lo genera, igual que en la planilla. **«Ver cómo sale»:** abre las columnas de la declaración en una ventana grande, junto al botón, y no al pie de la página. Se cierra con la ✕, con Escape o tocando afuera.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Costo**
- **Dado que** se crea un bono fijo de Bs 300 para toda la empresa (7 personas, con Mario jubilado)
- **Cuando** se mira «Le cuesta a la empresa al mes»
- **Entonces** dice Bs 2.439,78 (no 2.461,41)

**Escenario 2 · Camino feliz · Ver cómo sale**
- **Dado que** se está en el paso 4 · Salidas
- **Cuando** se toca «Ver cómo sale» de la planilla del Ministerio
- **Entonces** se abre una ventana con las 46 columnas y las 7 personas

**4 · Trazabilidad**
CU-REM-41 · CU-REM-22.

---

# RC-IVA · el resultado a la vista (29/10/2026)

Salen de la revisión de UX del RC-IVA hecha en el navegador el 28/10 y del HTML «RC-IVA · Revisión de UX y propuestas», v1. Israel aprobó el 29/10 «lo importante», los puntos 1 a 4 (CU-REM-116 a 119), después las mejoras medianas, del 5 al 8 (CU-REM-120 a 123), y por último los detalles, del 9 al 13 (CU-REM-124 a 126).

## CU-REM-116 · El Registro dice qué pasó con cada persona

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-116 | FL-REM-9 | RC-IVA › Registro del Formulario 110 · columnas, contador «Pagan RC-IVA» | Construido · versión `33e60fb` | Revisión de UX del 28/10, punto 1 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver qué le pasa a cada persona con su RC-IVA (Régimen Complementario al Impuesto al Valor Agregado) sin hacer la resta de cabeza, **para** saber a quién se le retiene, a quién no y a quién de verdad tengo que pedirle el formulario.

**Descripción general.** La tabla lleva **«RC-IVA del mes»** (el impuesto antes de facturas y saldo), **«Saldo que trae»** (en verde si hay), la casilla 693 y una columna **«Resultado»**. Con la planilla aprobada dice lo que pasó: «Se retuvo 3.263,31» o «No pagó · Bs 343,83 a favor». Abierta, lo que pasaría: «Se retendría 22.550,13 · Sin formulario.» Con un formulario por verificar, el resultado ya lo cuenta y dice «Si se verifica.» Si falta una UFV (Unidad de Fomento de Vivienda) para actualizar el saldo, el monto va con «≈» y la nota dice cuál falta. **«Pagan RC-IVA»** cuenta solo a quien se le retendría algo **sin formulario, contando su saldo**: a quien el saldo le cubre todo no hay formulario que pedirle (sigue en «Todos»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Mes aprobado**
- **Dado que** noviembre está aprobado y Lucía presentó un formulario con casilla 693 de Bs 700,00 sobre un RC-IVA de 356,17
- **Cuando** se abre el Registro de noviembre
- **Entonces** su fila dice «No pagó · Bs 343,83 a favor»; la de Andrés, «Se retuvo 21.950,13»; la de Hernán, «Se retuvo 3.263,31»

**Escenario 2 · Camino feliz · El saldo que trae**
- **Dado que** diciembre está sin generar y Lucía trae Bs 343,83 a favor
- **Cuando** se abre el Registro de diciembre
- **Entonces** su fila dice 356,17 en «RC-IVA del mes», 343,83 en verde en «Saldo que trae» y «Se retendría ≈ 12,34 · Sin formulario. Falta la UFV del 31/12 para actualizar el saldo.»

**Escenario 3 · Borde · El saldo cubre todo**
- **Dado que** una persona trae más saldo que su RC-IVA del mes
- **Cuando** se abre el Registro
- **Entonces** no aparece en «Pagan RC-IVA» ni en «Sin presentar», y no se le pide el formulario
- **Y** en «Todos» su resultado dice «No paga · le quedan Bs …»

**Escenario 4 · Camino feliz · Por verificar**
- **Dado que** Lucía subió un formulario de Bs 500 en diciembre y nadie lo verificó
- **Cuando** se mira su fila
- **Entonces** el resultado dice «No paga · le quedan ≈ Bs 487,66 · Si se verifica.»

**4 · Trazabilidad**
CU-REM-98 a 108 · HTML «RC-IVA · Revisión de UX y propuestas», punto 1.

---

## CU-REM-117 · Verificar con la foto al lado del número, o rechazar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-117 | FL-REM-9 | RC-IVA › Registro › la ventana de un formulario · Mi RC-IVA | Construido · versión `33e60fb` | Revisión de UX del 28/10, punto 3 |

**Historia de usuario.** **Como** quien verifica los formularios, **quiero** ver la foto del formulario al lado del número cargado, **para** comparar la casilla 693 sin abrir el archivo aparte; y si no sirve, **devolverlo** con el motivo.

**Descripción general.** Al tocar una fila se abre una ventana ancha: **a la izquierda el documento**, grande (la foto entera, el PDF dentro de la ventana; tocar la foto la abre en otra pestaña); **a la derecha** la persona, su RC-IVA y su saldo, el campo de la casilla 693, el **efecto en la planilla** («No paga · le quedan ≈ Bs 487,66») y la marca **«El número coincide con la foto»**, que pide «Verificar». **«Rechazar…»** pide el motivo; el formulario queda «Rechazado», la persona lo ve en Mi RC-IVA con el motivo y lo sube de nuevo. Para pedirlo, un rechazado cuenta como sin presentar. Con la planilla aprobada la ventana **solo se mira**: casilla 693, resultado y el documento. Las fotos de más de 400 KB se achican al subirlas (1.600 px de ancho) para que se puedan ver; un PDF grande queda solo con su nombre en el prototipo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Verificar**
- **Dado que** Lucía subió desde Mi RC-IVA un formulario de Bs 500 con una foto
- **Cuando** se toca su fila en el Registro
- **Entonces** se abre «Verificar el Formulario 110 · Lucía Fernández Romero · diciembre 2026» con la foto a la izquierda y «Efecto en la planilla: No paga · le quedan ≈ Bs 487,66»
- **Y** «Verificar» está apagado hasta marcar «El número coincide con la foto»

**Escenario 2 · Camino feliz · Rechazar**
- **Dado que** la ventana de Lucía está abierta
- **Cuando** se toca «Rechazar…», se escribe «La foto no se lee bien; súbala de nuevo.» y se toca «Rechazar el formulario»
- **Entonces** su fila queda «Rechazado», con el monto tachado y «rechazó Juan · 29/10»
- **Y** vuelve a contar en «Sin presentar» y entra en «Pedir el Formulario 110»

**Escenario 3 · Camino feliz · Lo que ve la persona**
- **Dado que** el formulario de Lucía fue rechazado
- **Cuando** ella entra a Mi RC-IVA
- **Entonces** ve «El área de planillas no aceptó el formulario que envió (casilla 693 Bs 500,00): «La foto no se lee bien; súbala de nuevo». Súbalo de nuevo.» y el botón «Subir de nuevo»

**Escenario 4 · Borde · Mes aprobado**
- **Dado que** noviembre está aprobado
- **Cuando** se toca la fila de Lucía
- **Entonces** la ventana muestra el documento, la casilla 693 y «No pagó · Bs 343,83 a favor», con un solo botón: «Cerrar»

**Escenario 5 · Borde · Foto grande**
- **Dado que** la persona sube una foto de celular de 3 MB
- **Cuando** se abre su formulario
- **Entonces** la foto se ve entera (se guardó achicada)

**4 · Trazabilidad**
CU-REM-100 · CU-REM-101 · HTML de la revisión, punto 3.

---

## CU-REM-118 · Mi RC-IVA dice cuántas facturas le convienen

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-118 | FL-REM-9 | Mi espacio › Mi RC-IVA · el formulario del mes | Construido · versión `33e60fb` | Revisión de UX del 28/10, punto 2 |

**Historia de usuario.** **Como** colaboradora que paga RC-IVA, **quiero** saber cuánto pagaría este mes y con cuántas facturas no pagaría nada, **para** decidir si me conviene juntar facturas.

**Descripción general.** Mientras no subió su formulario (o se lo rechazaron), la tarjeta «Su RC-IVA de {mes}» con la marca **«Estimado»** dice cuánto sería su RC-IVA, cuánto le cubre su saldo (con una barra: verde lo que cubre el saldo, ámbar lo que falta) y **«Con unos Bs 95 en facturas no pagaría nada este mes»**. Las facturas se redondean para arriba (12,34 ÷ 13 % = 94,92 → 95). Si el saldo cubre todo: «Su saldo cubre todo: este mes no se le retiene nada». Se calcula con el sueldo de hoy, y lo dice. **A quien no paga RC-IVA no se le muestra la cuenta**, solo su saldo, si tiene. Con el formulario enviado: «Si se verifica, no paga RC-IVA este mes y le quedan ≈ Bs 487,66 a favor»; verificado: «Con su formulario, …».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Lucía trae Bs 343,83 y su RC-IVA de diciembre sería Bs 356,17
- **Cuando** entra a Mi RC-IVA
- **Entonces** ve «Sería Bs 356,17. Su saldo a favor cubre ≈ Bs 343,83», la barra casi toda verde, «Faltan Bs 12,34» y «Con unos Bs 95 en facturas no pagaría nada este mes»

**Escenario 2 · Borde · No paga RC-IVA**
- **Dado que** una persona gana menos de lo que paga RC-IVA
- **Cuando** entra a Mi RC-IVA
- **Entonces** no ve la tarjeta estimada: solo su saldo y dónde subir el formulario

**Escenario 3 · Camino feliz · Ya lo subió**
- **Dado que** Lucía subió un formulario de Bs 500
- **Cuando** mira Mi RC-IVA
- **Entonces** ve «Si se verifica, no paga RC-IVA este mes y le quedan ≈ Bs 487,66 a favor»

**4 · Trazabilidad**
CU-REM-104 · memoria «Pensar en el personal operativo» · HTML de la revisión, punto 2.

---

## CU-REM-119 · El impuesto del mes y la cuenta escrita

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-119 | FL-REM-9 | RC-IVA › Saldos a favor › el detalle de una persona · Mi RC-IVA › Mes a mes | Construido · versión `33e60fb` | Revisión de UX del 28/10, punto 4 |

**Historia de usuario.** **Como** quien revisa un saldo a favor, **quiero** ver el impuesto de cada mes y la cuenta hecha, **para** entender de dónde sale el saldo sin rearmarlo.

**Descripción general.** El detalle de Saldos a favor suma la columna **«Impuesto del mes»** (y «Usó» pasa a «Usó del saldo»). Debajo, la cuenta del último mes en palabras: «Noviembre 2026: 700,00 del formulario − 356,17 de impuesto = 343,83 para diciembre.» Cuando el impuesto es mayor: «356,17 de impuesto − 343,83 del saldo = 12,34 retenido.» En Mi RC-IVA, «Mes a mes» lleva las mismas columnas en palabras de la persona: «Su RC-IVA», «Su formulario», «Usó de su saldo», «Se le retuvo», «Le queda», con la misma cuenta debajo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Saldos a favor**
- **Dado que** noviembre está aprobado con el formulario de Lucía
- **Cuando** se abre su fila en Saldos a favor
- **Entonces** la fila de noviembre dice Traía 0,00 · Impuesto del mes 356,17 · Form. 110 700,00 · Usó del saldo 0,00 · Se le retuvo 0,00 · Pasa al siguiente 343,83
- **Y** debajo: «Noviembre 2026: 700,00 del formulario − 356,17 de impuesto = 343,83 para diciembre.»

**Escenario 2 · Camino feliz · Mi RC-IVA**
- **Dado que** Lucía tiene octubre y noviembre aprobados
- **Cuando** mira «Mes a mes»
- **Entonces** ve octubre (356,17 · — · — · 356,17 · 0,00) y noviembre (356,17 · 700,00 · — · 0,00 · 343,83), con la cuenta de noviembre debajo

**4 · Trazabilidad**
CU-REM-103 · HTML de la revisión, punto 4.

---

## CU-REM-120 · El efecto en vivo al registrar, y cada aviso en su campo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-120 | FL-REM-9 | RC-IVA › Registro › la ventana de un formulario · Mi RC-IVA › subir el formulario | Construido · versión `7519a17` | Revisión de UX del 28/10, punto 5 (aprobado el 29/10) |

**Historia de usuario.** **Como** quien carga un Formulario 110, **quiero** ver mientras escribo qué le pasa a la persona, **para** darme cuenta al momento si el monto no tiene sentido.

**Descripción general.** Debajo de la casilla 693 aparece un recuadro con dos lados: **«Sin formulario»** y **«Con Bs 500,00»**, cada uno con su resultado («Se retiene ≈ Bs 12,34» → «No paga · le quedan ≈ Bs 487,66»), que cambia con cada número. En Mi RC-IVA se le habla en condicional («No pagaría · le quedarían…»). La ayuda del campo queda en «Equivale a Bs 3.846,15 en facturas.» **Cada aviso va en su campo:** «Falta la foto o el PDF» aparece en rojo debajo de «Elegir archivo» apenas hay un monto; el del monto raro y el de verificar son sus propias marcas. Ya no hay un aviso gris suelto al pie; el botón sigue apagado hasta tener todo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con saldo**
- **Dado que** Lucía trae Bs 343,83 y su RC-IVA de diciembre es 356,17, sin la UFV del 31/12
- **Cuando** se abre su fila en el Registro y se escribe 500
- **Entonces** el recuadro dice «Sin formulario: Se retiene ≈ Bs 12,34» → «Con Bs 500,00: No paga · le quedan ≈ Bs 487,66»

**Escenario 2 · Camino feliz · Sin saldo**
- **Dado que** Hernán paga Bs 3.263,31
- **Cuando** se escribe 500
- **Entonces** dice «Se retiene Bs 3.263,31» → «Se retiene Bs 2.763,31», sin «≈»

**Escenario 3 · Excepción · Falta la foto**
- **Dado que** la configuración pide respaldo
- **Cuando** se escribe un monto sin elegir archivo
- **Entonces** debajo de «Elegir archivo» aparece en rojo «Falta la foto o el PDF: la configuración lo pide.» y «Registrar» queda apagado

**4 · Trazabilidad**
CU-REM-116 · CU-REM-117 · HTML «RC-IVA · Revisión de UX y propuestas», punto 5.

---

## CU-REM-121 · Una UFV que baja pide revisar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-121 | FL-REM-1 · FL-REM-9 | Parámetros › RC-IVA › Registrar o corregir una UFV · la tabla de UFV por planilla | Construido · versión `7519a17` | Revisión de UX del 28/10, punto 6: en la demo la UFV bajó 3,1 % y 7,3 % sin aviso |

**Historia de usuario.** **Como** quien carga la UFV (Unidad de Fomento de Vivienda), **quiero** que el sistema me frene si el valor es menor que el anterior, **para** no actualizar los saldos a favor con un dígito mal puesto.

**Descripción general.** La UFV sube con la inflación y casi nunca baja. Si el valor es **menor que el de la fecha anterior cargada más cercana**, aparece en rojo debajo del campo: «La UFV baja: es 0,3 % menos que la del 30/11/2026 (3,19867). Casi nunca baja: revise que sea el valor del Banco Central.» En la revisión, el recuadro «La UFV baja:» pide marcar **«Revisé el valor: es 3,19000»**, igual que un salto grande, aunque la baja sea chica. Se compara con la fecha **anterior**, no con la más cercana: al cargar un día viejo, la siguiente es mayor y está bien. En la tabla de UFV por planilla, **toda variación negativa** queda en ámbar con ⚠, aunque ya esté guardada.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Baja chica**
- **Dado que** la UFV del 30/11 es 3,19867
- **Cuando** se registra 3,19 para el 31/12
- **Entonces** sale «La UFV baja: es 0,3 % menos que la del 30/11/2026…» y para confirmar hay que marcar «Revisé el valor: es 3,19000»

**Escenario 2 · Camino feliz · Sube**
- **Dado que** la UFV del 30/11 es 3,19867
- **Cuando** se registra 3,20012 para el 31/12
- **Entonces** no hay aviso y se confirma sin marca

**Escenario 3 · Camino feliz · La tabla**
- **Dado que** en la demo octubre pasó de 3,56345 a 3,45123 y noviembre de 3,45123 a 3,19867
- **Cuando** se abre Parámetros › RC-IVA
- **Entonces** la variación de octubre (−3,1 %) y la de noviembre (−7,3 %) se ven en ámbar con ⚠

**4 · Trazabilidad**
CU-REM-98 · memoria «Proteger del error de dedo» · HTML de la revisión, punto 6.

---

## CU-REM-122 · La cabecera del Registro

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-122 | FL-REM-9 | RC-IVA › Registro del Formulario 110 · cabecera | Construido · versión `7519a17` | Revisión de UX del 28/10, punto 7 |

**Descripción general.** El selector del mes va **junto al título** («Registro del Formulario 110 [Diciembre 2026 ▾]»), y «Subir Excel» (antes «Pegar desde Excel») y «Pedir el Formulario 110» van **en una fila** a la derecha. El selector ya no dice «(sin generar)»: lo dice la línea de debajo de las cifras («La planilla de diciembre 2026 todavía no se generó…»). En pantallas angostas, las acciones bajan debajo del título.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** diciembre está sin generar
- **Cuando** se abre el Registro
- **Entonces** el mes está al lado del título, sin «(sin generar)», y los dos botones están en la misma fila

**4 · Trazabilidad**
HTML de la revisión, punto 7.

---

## CU-REM-123 · Las cifras de un mes aprobado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-123 | FL-REM-9 | RC-IVA › Registro del Formulario 110 · cifras de arriba | Construido · versión `7519a17` | Revisión de UX del 28/10, punto 8 |

**Descripción general.** Con el mes aprobado ya no se recibe nada: «Por verificar» y «Día límite» no sirven. Las cifras pasan a ser las del cierre: **«Se retuvo en total»** (la suma de lo retenido a todos), **«Presentaron el formulario»** («2 de 3», de quienes pagan RC-IVA) y **«Saldo a favor generado»** (lo que sobró de los formularios ese mes; no cuenta el saldo que ya traían). En un mes abierto quedan las cuatro de siempre.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** noviembre está aprobado (Andrés 21.950,13 retenido, Hernán 3.263,31, Lucía 0 con 343,83 a favor)
- **Cuando** se abre el Registro de noviembre
- **Entonces** las cifras dicen «Bs 25.213,44 · se retuvo en total», «2 de 3 · presentaron el formulario» y «Bs 343,83 · saldo a favor generado»

**Escenario 2 · Camino feliz · Mes abierto**
- **Dado que** diciembre está sin generar
- **Cuando** se abre el Registro de diciembre
- **Entonces** las cifras son «Pagan RC-IVA», «Presentaron», «Por verificar» y «Día límite»

**4 · Trazabilidad**
CU-REM-116 · HTML de la revisión, punto 8.

---

## CU-REM-124 · La tabla del Registro entra en la pantalla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-124 | FL-REM-9 | RC-IVA › Registro del Formulario 110 · encabezados, «Casilla 693», «Cargó · verificó», «Estado» | Construido · versión `e92e35c` | Revisión de UX del 28/10, puntos 9, 10 y 11 (aprobados el 29/10, HTML v2) |

**Historia de usuario.** **Como** quien revisa el Registro, **quiero** ver la tabla entera sin desplazarla de costado, **para** tener a la vista el estado y la acción de cada persona.

**Descripción general.**
- **Ayuda en los encabezados (9):** «RC-IVA del mes», «Saldo que trae», «Casilla 693», «Resultado» y la cifra «pagan RC-IVA este mes» llevan un ⓘ. Al pasar el mouse (o al tocarlo en el celular) se abre un globo con la explicación. Al pie queda una sola línea: «En el prototipo no se envía ningún correo de verdad: se registra.»
- **El pedido, debajo del estado (10):** la columna «Pedido» se quita. Mientras falta el formulario, debajo del estado dice «Pedido el 29/10 · correo y app» con el botón de copiar el aviso, o «Todavía no se pidió». Con el mes aprobado no se muestra.
- **El archivo, corto (10):** en «Casilla 693» va un clip con «foto», «PDF» o «archivo» en vez del nombre del archivo. El nombre completo aparece al pasar el mouse; la foto se ve al abrir la fila.
- **«Cargó · verificó» sin repetir (11):** «Juan Pérez · 28/10» si la misma persona cargó y verificó; «Juan Pérez · Excel · 28/10» si se pegó; «Lucía, desde la app · 14/12» con «verificó Juan · 15/12», «sin verificar» (ámbar) o «rechazó Juan · …» debajo.
- **Los encabezados largos y el cargo bajan de línea**, así la tabla entra: en una pantalla de 1.470 px pasó de 1.241 px de ancho a 1.132 (lo visible).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ayuda**
- **Dado que** se abre el Registro
- **Cuando** se pasa el mouse sobre el ⓘ de «Saldo que trae»
- **Entonces** aparece «El saldo a favor que dejó la planilla del mes anterior (o el saldo inicial), antes de actualizarlo con la UFV.»

**Escenario 2 · Camino feliz · El pedido**
- **Dado que** en diciembre nadie presentó y se toca «Pedir el Formulario 110» → «Pedir a 3»
- **Cuando** se mira la tabla
- **Entonces** las tres filas dicen «Sin presentar» y debajo «Pedido el 29/10 · correo y app» con el botón de copiar
- **Y** no hay columna «Pedido»

**Escenario 3 · Camino feliz · Cargó y verificó la misma persona**
- **Dado que** noviembre está aprobado y Juan cargó y verificó los formularios de Andrés y Lucía
- **Cuando** se abre el Registro de noviembre
- **Entonces** «Cargó · verificó» dice «Juan Pérez · 28/10», en una línea, y «Casilla 693» dice «600,00» con «📎 foto»

**Escenario 4 · Camino feliz · Sin desplazar**
- **Dado que** la ventana del navegador mide 1.470 px de ancho
- **Cuando** se abre el Registro
- **Entonces** se ven «Estado» y el botón de cada fila sin desplazar la tabla

**4 · Trazabilidad**
CU-REM-116 · CU-REM-117 · HTML «RC-IVA · Revisión de UX y propuestas», v2, puntos 9, 10 y 11.

---

## CU-REM-125 · La última planilla aprobada, como mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-125 | FL-REM-9 | RC-IVA › Saldos a favor · cifras de arriba | Construido · versión `e92e35c` | Revisión de UX del 28/10, punto 12 |

**Descripción general.** La cuarta cifra decía «28/10 · última planilla aprobada (noviembre 2026)»: se leía como si noviembre se hubiera aprobado en octubre. Ahora la cifra es el mes, «Noviembre 2026», y debajo «última planilla aprobada · el 28/10».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** noviembre se aprobó el 28/10
- **Cuando** se abre Saldos a favor
- **Entonces** la cifra dice «Noviembre 2026» y debajo «última planilla aprobada · el 28/10»

**4 · Trazabilidad**
HTML de la revisión, v2, punto 12.

---

## CU-REM-126 · Configuración del RC-IVA, una fila por dato

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-126 | FL-REM-9 | RC-IVA › Configuración | Construido · versión `e92e35c` | Revisión de UX del 28/10, punto 13 |

**Historia de usuario.** **Como** quien configura el RC-IVA de la empresa, **quiero** ver cada dato con su valor y cambiarlo de a uno, **para** no tener que leer un formulario largo para saber cómo está.

**Descripción general.** La misma forma de Parámetros: cuatro filas —**Día límite** («Día 20 · con diciembre: el 20/12»), **Respaldo** («Opcional · solo el monto» de fábrica desde el 05/11; CU-REM-148), **Recordatorios** («5 y 1 días antes · con diciembre: 15/12 y 19/12») y **Pedir también por correo** («Sí · al corporativo o al personal»)—, cada una con «Cambiar». «Cambiar» abre el editor **debajo de la fila**, de a uno, con «Cancelar» y «Guardar» (apagado si no cambió nada). **Sin paso de revisión**, porque no mueve ningún monto; al guardar, el aviso ofrece **«Deshacer»**. El día va del 1 al 28; los recordatorios se suman con «Sumar» o Enter y se quitan con la ✕. Las fechas se escriben como lista: «15/12, 17/12 y 19/12».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Sumar un recordatorio**
- **Dado que** los recordatorios son 5 y 1 día antes
- **Cuando** se toca «Cambiar» en Recordatorios, se escribe 3, se aprieta Enter y se toca «Guardar»
- **Entonces** la fila dice «5, 3 y 1 días antes · con diciembre: 15/12, 17/12 y 19/12» y el aviso «Recordatorios guardados · Deshacer»

**Escenario 2 · Camino feliz · Deshacer**
- **Dado que** se acaba de guardar un cambio
- **Cuando** se toca «Deshacer» en el aviso
- **Entonces** vuelve el valor anterior

**Escenario 3 · Excepción · Día fuera de rango**
- **Dado que** se cambia el día límite
- **Cuando** se escribe 31
- **Entonces** dice en rojo «Va del 1 al 28: así existe en todos los meses.» y «Guardar» queda apagado

**4 · Trazabilidad**
CU-REM-106 · HTML de la revisión, v2, punto 13.

---

# Saldos a favor · el panel de cada persona (29/10/2026)

Sale del HTML «Saldos a favor · Propuestas del desglose», v1, armado con referencias de Refero (Mercury, Manus). Israel eligió la opción B y la lista nueva el 29/10.

## CU-REM-127 · La lista de Saldos a favor

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-127 | FL-REM-9 | RC-IVA › Saldos a favor · la lista | Construido · versión `bba428f` | HTML «Saldos a favor · Propuestas del desglose», pestaña «La lista» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver en la lista qué pasó con cada saldo y qué le va a pasar, **para** saber a quién mirar sin abrir a cada uno.

**Descripción general.** Columnas: **Colaborador**, **Saldo a favor**, **Último movimiento** y **En {mes que se trabaja}**. «Para la planilla de» (siempre el mes siguiente) y «Saldo inicial» (casi siempre «—») dejan de ser columnas.
- **Último movimiento:** el último de los meses aprobados, con signo: «+343,83 · noviembre · sobró del formulario». Si solo tiene un saldo inicial por entrar: «Saldo inicial · entra en diciembre». Si nunca tuvo saldo: «Sin saldo · el formulario de noviembre no alcanzó».
- **En diciembre:** qué pasa con el saldo en el mes abierto, con las fichas de hoy: «Se usa todo · cubre ≈ 343,83 de 356,17», «Se usa una parte · cubre …; le quedan …», «No se usa · lo cubre su formulario» o «—» si no trae saldo.
- **El saldo suma el saldo inicial por entrar**, con «con saldo inicial» debajo.
- Tocar una fila abre el panel (CU-REM-128). Con el panel abierto, la lista queda en persona y saldo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** noviembre está aprobado con el formulario de Lucía (700,00) y diciembre está sin generar
- **Cuando** se abre Saldos a favor
- **Entonces** la fila de Lucía dice «343,83», «+343,83 · noviembre · sobró del formulario» y «Se usa todo · cubre ≈ 343,83 de 356,17»

**Escenario 2 · Camino feliz · Saldo inicial por entrar**
- **Dado que** Hernán tiene un saldo inicial de Bs 500 para diciembre
- **Cuando** se abre la lista
- **Entonces** su saldo dice «500,00 · con saldo inicial», el último movimiento «Saldo inicial · entra en diciembre» y en diciembre «Se usa todo · cubre ≈ 500,00 de 3.263,31»

**Escenario 3 · Borde · Sin saldo**
- **Dado que** el formulario de Andrés (600,00) no alcanzó en noviembre
- **Cuando** se mira «Con movimientos»
- **Entonces** Andrés aparece con «0,00», «Sin saldo · el formulario de noviembre no alcanzó» y «—»

**4 · Trazabilidad**
CU-REM-106 · CU-REM-125.

---

## CU-REM-128 · El panel del saldo de una persona

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-128 | FL-REM-9 | RC-IVA › Saldos a favor · panel al costado | Construido · versión `bba428f` | HTML «Saldos a favor · Propuestas del desglose», opción B |

**Historia de usuario.** **Como** quien revisa un saldo a favor, **quiero** ver cuánto tiene la persona, qué le va a pasar el mes que viene y de dónde salió, **para** responder una consulta sin rearmar la cuenta.

**Descripción general.** Al tocar una persona se abre un panel a la derecha; la lista no se mueve y se puede ir tocando persona por persona. Se cierra con la ✕ o con Escape.
- **Arriba:** la persona y el **saldo grande** («Saldo a favor al cierre de noviembre · Bs 343,83»; con saldo inicial por entrar, «Saldo a favor para diciembre, con el saldo inicial»).
- **El mes que viene, estimado** «con el sueldo de hoy»: «Su RC-IVA sería 356,17. El saldo cubre ≈ 343,83. Se le retendrían ≈ 12,34.», una barra (verde lo cubierto, ámbar lo que falta), cuántos Bs en facturas harían falta para no pagar y, si falta, qué UFV falta.
- **Movimientos del saldo, por mes**, del más nuevo al más viejo; el mes abierto primero, en ámbar, «estimado». Cada mes dice cuánto se le retuvo y cuánto cambió el saldo («+343,83», «−145,03», «sin movimiento»). **Al tocarlo se abre**: los movimientos con signo y el saldo que queda después de cada uno —«Saldo inicial», «Actualización con la UFV», «Sobró del Formulario 110 · 700,00 del formulario − 356,17 de impuesto», «Usado en el RC-IVA de …»— y **la cuenta del mes** (impuesto, formulario, saldo usado, retenido, lo que sobró). De entrada se abre el último mes aprobado.
- **Al pie:** el saldo inicial (con su certificado y «Quitar» mientras no entró) o «no tiene · Registrar», que abre la ventana con la persona elegida; y el enlace al Registro del mes.
- Los movimientos no se guardan: salen de la fila de cada planilla (`movimientosDelMes`, «dato derivado no se guarda»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Lucía**
- **Dado que** Lucía no presentó en octubre y en noviembre presentó 700,00
- **Cuando** se toca su fila
- **Entonces** el panel dice «Bs 343,83», el estimado de diciembre («se le retendrían ≈ 12,34») y los meses: diciembre (estimado, −343,83), noviembre (+343,83, abierto: «Sobró del Formulario 110 +343,83 · 343,83») y octubre («sin movimiento · se le retuvo 356,17»)

**Escenario 2 · Camino feliz · Saldo inicial**
- **Dado que** Hernán tiene un saldo inicial de Bs 500 para diciembre
- **Cuando** se abre su panel y se toca diciembre
- **Entonces** ve «Saldo inicial +500,00 · ≈ 500,00» y «Se usaría en el RC-IVA de diciembre −500,00 · ≈ 0,00», y al pie «Saldo inicial: Bs 500,00, entra en diciembre · Quitar»

**Escenario 3 · Camino feliz · Recorrer**
- **Dado que** el panel de Lucía está abierto
- **Cuando** se toca la fila de Andrés
- **Entonces** el panel pasa a Andrés sin cerrarse; con Escape se cierra

**4 · Trazabilidad**
CU-REM-106 · CU-REM-118 (la misma estimación que Mi RC-IVA) · CU-REM-119.

---

# Ajustes del 30/10/2026 · el guardado de préstamos y descuentos

## CU-REM-129 · Un préstamo nuevo se guarda

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-129 | FL-REM-7 | Descuentos › Préstamos · Nuevo préstamo | Construido · versión `37eafc5` | Comentario 12 de Israel sobre la reunión del 24/10 · decisión E1 del HTML «Propuestas tras tus comentarios» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que el préstamo que registro quede guardado, **para** que se descuente en sus cuotas sin tener que cargarlo de nuevo.

**Descripción general.** Antes, «Guardar préstamo» llevaba a una pantalla que decía «Ese préstamo no existe», y el préstamo no quedaba en la lista. Pasaba con la autorización adjunta o sin ella. Se arregló en la pieza común que guarda los datos del prototipo: ahora el dato se escribe en el momento del clic.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** están cargados los colaboradores de prueba
- **Cuando** se registra un préstamo de Bs 5.000 en 6 cuotas para Lucía y se toca «Guardar préstamo»
- **Entonces** se abre el detalle del préstamo de Lucía, con su cronograma
- **Y** al volver a Préstamos, aparece en la lista

**Escenario 2 · Camino feliz · Con la autorización adjunta**
- **Dado que** se registra un préstamo de Bs 1.200 para Rubén
- **Cuando** se adjunta una imagen de la autorización y se guarda
- **Entonces** se abre el detalle del préstamo, con la autorización

**Escenario 3 · Borde · Después de recargar**
- **Dado que** se guardó el préstamo de Lucía
- **Cuando** se recarga la página
- **Entonces** el préstamo sigue en la lista

**4 · Trazabilidad**
CU-REM-72 (los préstamos).

---

## CU-REM-130 · Un descuento a una persona se guarda y se ve sin recargar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-130 | FL-REM-7 | Descuentos › A una persona · y Catálogo › Nuevo descuento › A una persona | Construido · versión `37eafc5` | Prueba del 30/10/2026 en el navegador · decisión E1 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver el descuento que acabo de registrar, **para** saber que quedó cargado.

**Descripción general.** Antes, la ventana se cerraba como si se hubiera guardado, pero el descuento no quedaba en ninguna parte. Ahora se guarda en el momento del clic, y la lista que está detrás se entera sin recargar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Desde su página**
- **Dado que** se está en Descuentos › A una persona
- **Cuando** se registra «Daño al montacargas», Bs 300, para Mario, y se guarda
- **Entonces** «Daño al montacargas» aparece en la lista sin recargar

**Escenario 2 · Camino feliz · Desde el Catálogo**
- **Dado que** se está en el Catálogo de descuentos
- **Cuando** se elige «Nuevo descuento ▾ › A una persona» y se registra «Multa de tránsito», Bs 150, para Hernán
- **Entonces** se pasa a Descuentos › A una persona, con «Multa de tránsito» en la lista

**Escenario 3 · Borde · Después de recargar**
- **Dado que** se guardaron los dos descuentos
- **Cuando** se recarga la página
- **Entonces** los dos siguen en la lista

**4 · Trazabilidad**
CU-REM-73 (un descuento a una persona) · CU-REM-129.

---

# Ajustes del 03/11/2026 · los anticipos: líquido pagable, a pagar y la quincena pagada

Decisiones C1, C2, C3, P1a y P1b del HTML «Propuestas tras tus comentarios» (30/10/2026), con el comentario 1 de Israel del 03/11: que RRHH pueda decidir rápido, caso por caso, y que se respete el tope del 20 %. Datos de la prueba en el navegador: Rubén (74, haber Bs 3.500, quincena 50 %), Lucía (73, 10 %) y Mario (72, 10 %).

## CU-REM-131 · La planilla separa el líquido pagable de lo que falta pagar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-131 | FL-REM-3 · FL-REM-4 · FL-REM-7 | La planilla del mes (números de arriba, hoja del paso 3) · la boleta | Construido · versión `387f493` | Decisión C2 · Fabiola, 24/10: «tu planilla está sobre 30 días… solamente arrastra como que le está pagando lo restante» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver por separado el líquido pagable del mes y lo que falta depositar, **para** declarar el sueldo completo y pagar al banco solo lo que no se adelantó.

**Descripción general.** El anticipo ya no es un descuento. El **líquido pagable** es el total ganado menos los descuentos de ley y los de la empresa. Debajo van **los anticipos ya pagados** (la quincena de la lista pagada y los anticipos puntuales del mes) y lo que se recupera de otro mes. **A pagar** es el líquido menos todo eso: es lo único que va al banco. La planilla muestra cinco números arriba (total ganado, descuentos, líquido pagable, a pagar y para revisar) y la hoja tiene las columnas «Anticipos ya pagados», «Anticipo por recuperar» y «A pagar», después del líquido. La boleta suma el bloque «Ya pagado en el mes», cada anticipo con su fecha, y «A pagar». Una planilla aprobada antes del 03/11/2026 se sigue viendo como se aprobó.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** la quincena de diciembre de Lucía (Bs 1.450) está en la lista pagada el 15/12
- **Cuando** se calcula la planilla de diciembre
- **Entonces** su líquido pagable no cambia por la quincena
- **Y** «A pagar» es su líquido menos Bs 1.450

**Escenario 2 · Camino feliz · La boleta**
- **Dado que** la planilla de diciembre está aprobada
- **Cuando** se abre la boleta de Rubén
- **Entonces** dice «Líquido pagable Bs 3.405,73», debajo «Quincena · pagada el 15/12/2026 · 1.750,00» y «Anticipo · pagado el 22/12/2026 · 2.000,00», y al final «A pagar»

**Escenario 3 · Borde · Una planilla aprobada antes**
- **Dado que** la planilla de octubre se aprobó antes del 03/11/2026
- **Cuando** se abre su boleta
- **Entonces** el anticipo sigue entre los descuentos, como se aprobó, y no aparece «A pagar»

**4 · Trazabilidad**
CU-REM-74 · CU-REM-75 · CU-REM-80 (la boleta) · CU-REM-134.

---

## CU-REM-132 · La planilla del Ministerio no lleva el anticipo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-132 | FL-REM-5 | Salidas › Planilla del Ministerio (OVT, la Oficina Virtual de Trámites) | Construido · versión `387f493` | Decisión C1 · Fabiola, 24/10 (sesión 10, 04:14–04:32) · verificación V38 del libro |

**Historia de usuario.** **Como** quien declara la planilla, **quiero** que «Otros descuentos» lleve solo los descuentos de la empresa, **para** declarar al Ministerio lo que corresponde, como si no hubiera anticipo.

**Descripción general.** La columna 46, «Otros descuentos», suma los descuentos de la empresa (préstamos, multas, seguros, faltas y atrasos en bolivianos). El anticipo ya no entra.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Rubén tiene un préstamo con cuota de Bs 500, la cooperativa de Bs 100 y Bs 3.750 de anticipos en diciembre
- **Cuando** se descarga la planilla del Ministerio de diciembre
- **Entonces** su «Otros descuentos» dice 600,00

**4 · Trazabilidad**
CU-REM-30 (descargar la planilla del Ministerio) · a confirmar con Fabiola (V38).

---

## CU-REM-133 · El Excel de sueldos con el anticipo en su columna

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-133 | FL-REM-5 | Salidas › Planilla de sueldos en formato estándar | Construido · versión `387f493` | Decisión C3 |

**Historia de usuario.** **Como** quien revisa la planilla en Excel, **quiero** ver el anticipo en su propia columna, **para** no confundirlo con los otros descuentos.

**Descripción general.** Las 34 columnas del Excel quedan como estaban. Al final se agregan «Anticipos» (lo adelantado en el mes más lo que se recupera de otro mes) y «Líquido a pagar». «Otros descuentos» ya no lleva el anticipo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Lucía tiene Bs 1.450 de quincena pagada en diciembre
- **Cuando** se descarga la planilla de sueldos en formato estándar
- **Entonces** su fila dice «Anticipos 1.450,00», y «Líquido a pagar» es su líquido pagable menos 1.450,00
- **Y** la fila TOTALES suma las dos columnas nuevas

**4 · Trazabilidad**
CU-REM-40 (la planilla de sueldos en formato estándar).

---

## CU-REM-134 · La quincena se paga desde el sistema

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-134 | FL-REM-7 | Descuentos › Anticipos › Quincena · la planilla del mes | Construido · versión `387f493` | Decisión P1a · Fabiola, 24/10: no le paga la quincena a quien recién entró (05:17–05:33) |

**Historia de usuario.** **Como** quien paga la quincena, **quiero** sacar la lista y el archivo del banco desde el sistema y marcarla como pagada, **para** que el 30 se reste exactamente lo que se pagó.

**Descripción general.** Arriba de la tabla de la quincena hay una tarjeta del mes: cuántas personas, cuánto suma, cuántas ingresaron este mes, «Archivo del banco» (Excel con CI, nombre, forma de pago, banco, tipo y número de cuenta, y monto) y «Marcar como pagada», que pide la fecha del pago. Desde ahí **la lista queda fija**: es lo que se resta en la planilla del mes, aunque después cambie una ficha. Con la quincena pagada, un cambio «solo este mes» ya no se ofrece. Mientras la planilla del mes no esté aprobada, se puede «Deshacer el pago». **Un mes sin su quincena marcada como pagada no resta ninguna quincena**, y la planilla lo avisa con el monto que tocaría según las fichas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** Rubén (50 %), Lucía (10 %) y Mario (10 %) reciben quincena
- **Cuando** se abre Anticipos › Quincena en diciembre
- **Entonces** la tarjeta dice «Quincena de diciembre de 2026 · Sin pagar · 3 personas · Bs 3.850,00»

**Escenario 2 · Camino feliz · Marcar como pagada**
- **Dado que** la tarjeta dice «Sin pagar»
- **Cuando** se toca «Marcar como pagada» con la fecha 15/12/2026
- **Entonces** la tarjeta dice «Pagada el 15/12/2026 · Juan Pérez Gómez»
- **Y** si la planilla de diciembre ya estaba generada, pide recalcular, y al recalcular resta las tres quincenas

**Escenario 3 · Excepción · Sin marcar como pagada**
- **Dado que** la quincena de enero no está marcada como pagada
- **Cuando** se abre la planilla de enero
- **Entonces** avisa «La quincena de enero de 2027 no está marcada como pagada: la planilla no la resta. Según las fichas, serían Bs 3.850,00 a 3 personas»
- **Y** «A pagar» no resta ninguna quincena

**Escenario 4 · Borde · Quien ingresó este mes**
- **Dado que** una persona con quincena ingresó el 05/12
- **Cuando** se abre la ventana «Marcar como pagada»
- **Entonces** avisa que está en la lista y que, si la empresa no paga la primera quincena, se le quite «solo este mes» antes de marcar

**Escenario 5 · Borde · La ficha cambia después de pagar**
- **Dado que** la quincena de diciembre está pagada y Lucía pasa de 10 % a 15 % en su ficha
- **Cuando** se ve la tabla de la quincena
- **Entonces** el monto de diciembre sigue en 1.450,00, con la marca «hoy 2.175,00»

**4 · Trazabilidad**
CU-REM-74 · CU-REM-131.

---

## CU-REM-135 · Los anticipos mayores que el líquido

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-135 | FL-REM-3 · FL-REM-7 | La planilla del mes › observaciones › «Anticipos mayores que el líquido» · Descuentos › Configuración | Construido · versión `387f493` | Decisión P1b y comentario 1 de Israel (03/11): «que RRHH pueda decidir rápido… y pueda parametrizar como lo quiere» · consulta a Fabiola del 30/10 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** decidir rápido qué hago cuando a alguien se le adelantó más de lo que gana en el mes, **para** pagarle algo si lo acordamos y recuperar el resto de a poco.

**Descripción general.** Si los anticipos superan el líquido pagable, de fábrica **«A pagar» queda en 0** y lo que falta **se recupera desde el mes siguiente**, en las cuotas de Parámetros › Descuentos › «Anticipos mayores que el líquido» (de fábrica, una). La planilla lo marca como observación y, mientras está en borrador, el botón «Decidir» abre una ventana con cada persona: líquido, anticipos, lo que falta, **«Pagar igual este mes»** y **«Recuperar en N cuotas»**. Lo que se paga igual se suma a lo que falta recuperar. Queda en la bitácora de la planilla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · De fábrica**
- **Dado que** Rubén tiene un líquido de Bs 3.405,73 y cobró Bs 1.750 de quincena y Bs 2.000 de anticipo puntual
- **Cuando** se calcula la planilla de diciembre
- **Entonces** su «A pagar» es 0,00 y quedan Bs 344,27 por recuperar en una cuota desde enero
- **Y** aparece la observación «Anticipos mayores que el líquido»

**Escenario 2 · Camino feliz · Un acuerdo con la persona**
- **Dado que** la planilla está en borrador
- **Cuando** en «Decidir» se escribe «Pagar igual este mes» 500 y «Recuperar en» 3 cuotas, y se guarda
- **Entonces** su «A pagar» es 500,00 y quedan Bs 844,27 por recuperar, Bs 281,42 por mes
- **Y** la bitácora dice «Rubén Condori Mamani: se le paga Bs 500,00 este mes y el resto en 3 cuotas»

**Escenario 3 · Camino feliz · Cambiar lo de fábrica**
- **Dado que** en Descuentos › Configuración dice «En una cuota»
- **Cuando** se cambia a 2 cuotas
- **Entonces** desde la próxima planilla que se genere o recalcule, lo que falta se recupera en 2 cuotas

**Escenario 4 · Excepción · Planilla en aprobación**
- **Dado que** la planilla está en aprobación
- **Cuando** se abre la observación
- **Entonces** no aparece «Decidir»: hay que devolverla al borrador

**4 · Trazabilidad**
CU-REM-131 · CU-REM-136 · consulta a Fabiola «Anticipo mayor que el sueldo» (30/10).

---

## CU-REM-136 · Lo adelantado se recupera en los meses siguientes, dentro del tope

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-136 | FL-REM-4 · FL-REM-7 | La hoja del paso 3 › «Anticipo por recuperar» · la boleta | Construido · versión `387f493` | Comentario 1 de Israel (03/11): «no te olvides del 20 % tope que tenemos, creo que eso debemos respetarlo» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que lo adelantado de más se recupere solo en las planillas siguientes sin pasar el tope, **para** no dejar a nadie sin sueldo.

**Descripción general.** Cada cuota sale de las planillas aprobadas: se recupera después de los anticipos del mes y **dentro de lo que queda del tope** del 20 % después de los descuentos de la empresa. Lo que no entra se suma a la cuota del mes siguiente, como la cuota topada de un préstamo. Recuperar nunca deja otra deuda: si el líquido no alcanza, espera.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** diciembre se aprobó con Bs 844,27 de Rubén por recuperar en 3 cuotas
- **Cuando** se genera la planilla de enero
- **Entonces** su «Anticipo por recuperar» dice 281,42 («De 12/2026: cuota 1 de 3») y su «A pagar» es el líquido menos 281,42
- **Y** la boleta de enero lo muestra en «Ya pagado en el mes» como «Anticipo de diciembre por recuperar · cuota 1 de 3»

**Escenario 2 · Borde · No entra en el tope**
- **Dado que** el tope es del 5 % (Bs 175 sobre un total ganado de Bs 3.500) y la cuota es de Bs 398,28
- **Cuando** se calcula enero
- **Entonces** recupera Bs 175,00, quedan Bs 223,28 para febrero y la celda queda en ámbar
- **Y** en febrero la cuota es 621,56: la de febrero más lo que faltó

**Escenario 3 · Borde · Terminó de pagar**
- **Dado que** las tres cuotas ya se recuperaron
- **Cuando** se calcula el mes siguiente
- **Entonces** no aparece nada por recuperar

**4 · Trazabilidad**
CU-REM-70 (el tope) · CU-REM-135.

---

# Ajustes del 03/11/2026 · préstamos con interés y con aprobación

Decisiones P3 y P4 del HTML «Propuestas tras tus comentarios». Datos de la prueba en el navegador: Hernán (71), cuyo jefe en el organigrama es Andrés (76, cuenta 11); Juan (cuenta 1) aprueba por Recursos Humanos.

## CU-REM-137 · El interés de los préstamos, en Parámetros

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-137 | FL-REM-1 · FL-REM-7 | Descuentos › Configuración › «Interés de los préstamos» | Construido · versión `cfe899d` | Decisión P3 · Fabiola, 24/10: «si es parte de su política, sí; si no, no» (10:05–10:56) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** decir si mi empresa cobra interés por sus préstamos y cómo, **para** que cada préstamo nuevo calcule sus cuotas con la política de la empresa.

**Descripción general.** Tres formas: no cobra (de fábrica), una vez sobre el capital (el % se reparte en las cuotas) o mensual sobre el saldo (cuota fija, como un banco). La ventana muestra el ejemplo de Bs 5.000 en 6 cuotas y, con una tasa mensual de 2 % o más, avisa cuánto da al año. Corre para los préstamos nuevos: los que ya existen guardan su interés.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Mensual**
- **Dado que** la empresa no cobra interés
- **Cuando** se elige «Mensual» con 2,5 %
- **Entonces** el ejemplo dice «cuota de Bs 907,75 y Bs 446,49 de interés en total», avisa «cerca del 30 % al año» y al guardar la fila dice «2,5 % · mensual sobre el saldo»

**Escenario 2 · Camino feliz · Una vez**
- **Dado que** se elige «Una vez» con 2,5 %
- **Cuando** se mira el ejemplo
- **Entonces** dice «cuota de Bs 854,17 y Bs 125,00 de interés en total»

**Escenario 3 · Excepción · Tasa fuera de rango**
- **Dado que** se escribe 25 %
- **Cuando** se intenta guardar
- **Entonces** el botón está apagado y dice «La tasa va entre 0 y 20 %»

**4 · Trazabilidad**
CU-REM-76 (Descuentos › Configuración) · CU-REM-138.

---

## CU-REM-138 · Un préstamo con interés

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-138 | FL-REM-7 | Descuentos › Préstamos · Nuevo préstamo · un préstamo | Construido · versión `cfe899d` | Decisión P3 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver la cuota y el interés antes de guardar un préstamo, **para** decirle a la persona cuánto va a pagar.

**Descripción general.** Con interés en Parámetros, la ventana muestra la forma y la tasa (que se puede cambiar para este préstamo) y la leyenda con la cuota, el capital y el interés. El préstamo guarda su interés. El detalle dice «capital + interés» y el cronograma suma las columnas Capital e Interés. Con interés mensual, un pago adelantado baja el capital: con «Acorta el préstamo» termina antes y paga menos interés. Lo que se atrasa por el tope no genera más interés (supuesto, a confirmar con Fabiola).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** el interés es 2,5 % mensual
- **Cuando** se registra para Hernán un préstamo de Bs 5.000 en 6 cuotas desde diciembre
- **Entonces** la leyenda dice «6 cuotas de Bs 907,75, de diciembre de 2026 a mayo de 2027 · Bs 5.000,00 de capital + Bs 446,49 de interés»
- **Y** la primera cuota del cronograma es capital 782,75 e interés 125,00

**Escenario 2 · Borde · Pago adelantado**
- **Dado que** el mismo préstamo pagó la cuota de diciembre
- **Cuando** se registra un pago adelantado de Bs 2.000 el 10/01/2027 que acorta el préstamo
- **Entonces** el préstamo termina en marzo de 2027 y el interés total baja a Bs 279,36

**Escenario 3 · Borde · Sin interés**
- **Dado que** la empresa no cobra interés
- **Cuando** se registra un préstamo
- **Entonces** el cronograma no tiene las columnas Capital e Interés, como antes

**4 · Trazabilidad**
CU-REM-72 (los préstamos) · CU-REM-137.

---

## CU-REM-139 · Un préstamo pasa por su cadena de aprobación

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-139 | FL-REM-1 · FL-REM-7 | Descuentos › Configuración › «Aprobación de préstamos y anticipos» · un préstamo | Construido · versión `cfe899d` | Decisión P4 · Fabiola, 24/10: «primero el jefe inmediato, después RRHH, y que le llegue la notificación» (18:39–20:46) |

**Historia de usuario.** **Como** gerente de Recursos Humanos, **quiero** que un préstamo lo apruebe primero el jefe de la persona y después yo, **para** que no se desembolse sin las dos firmas.

**Descripción general.** La cadena tiene de 0 a N pasos. Sin pasos, lo que se registra queda aprobado. Cada paso es «Jefe inmediato» (sale del organigrama; si la persona no tiene jefe, el paso se salta) o una o más cuentas, de las que cualquiera alcanza. El préstamo se lleva la cadena resuelta al registrarse y queda **«Por aprobar»**: no se descuenta. El detalle muestra el camino (Registró, cada paso con quién y cuándo, «Listo para desembolsar») y, a quien le toca, «Aprobar» y «Rechazar» (con motivo). En la demo, un atajo violeta aprueba como quien le toca. El aviso al aprobador llega en el sistema real.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** la cadena es «Jefe inmediato → Recursos Humanos (Juan)»
- **Cuando** se registra el préstamo de Hernán
- **Entonces** la ventana dice «Queda por aprobar: Jefe inmediato (Andrés Montenegro Lagos) → Recursos Humanos» y el préstamo queda «Por aprobar»
- **Y** al aprobar Andrés y después Juan, el préstamo pasa a «Al día» y el historial dice quién aprobó cada paso

**Escenario 2 · Excepción · Rechazo**
- **Dado que** el préstamo espera a Recursos Humanos
- **Cuando** Juan toca «Rechazar» con el motivo «Supera la política»
- **Entonces** el préstamo queda «Rechazado», no se descuenta y aparece en «Cancelados o rechazados»

**Escenario 3 · Borde · Sin jefe en el organigrama**
- **Dado que** la persona ocupa un cargo cuyo jefe está vacante
- **Cuando** se registra su préstamo
- **Entonces** el paso «Jefe inmediato» no aparece y el préstamo espera solo a Recursos Humanos

**Escenario 4 · Borde · Sin aprobación**
- **Dado que** la cadena está en «Sin aprobación»
- **Cuando** se registra un préstamo
- **Entonces** queda «Al día» y se descuenta desde su primera cuota, como antes

**4 · Trazabilidad**
CU-REM-72 · CU-REM-140 · CU-REM-35 (la cadena de la planilla, la misma idea).

---

## CU-REM-140 · Un anticipo puntual pasa por la misma cadena

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-140 | FL-REM-7 | Descuentos › Anticipos › Puntuales | Construido · versión `cfe899d` | Decisión P4: «la misma cadena para los anticipos puntuales» |

**Historia de usuario.** **Como** jefe de un área, **quiero** aprobar los anticipos que pide mi gente antes de que llegue a Recursos Humanos, **para** saber quién está pidiendo adelantos.

**Descripción general.** Al registrar un anticipo puntual, se lleva la misma cadena. La fila dice «Esperando aprobación» y «Le toca a…». Quien le toca ve «Aprobar «paso»» y «Rechazar». Terminada la cadena, el área de planillas lo aprueba con su monto, como antes (también por menos de lo pedido).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** la cadena es «Jefe inmediato → Recursos Humanos (Juan)»
- **Cuando** se registra un anticipo de Bs 800 para Hernán
- **Entonces** la fila dice «Le toca a Andrés Montenegro Lagos (jefe inmediato)»
- **Y** después de los dos pasos aparece «Aprobar», que pide el monto aprobado

**4 · Trazabilidad**
CU-REM-75 (los anticipos puntuales) · CU-REM-139.

---

# Ajustes del 03/11/2026 · el espacio del navegador

## CU-REM-141 · Si no hay espacio para guardar, se avisa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-141 | Todos | Cualquier pantalla del prototipo | Construido · versión `dc809e8` | Prueba del 03/11/2026: una planilla «aprobada» volvía a «En aprobación» al recargar, sin aviso |

**Historia de usuario.** **Como** quien usa la demo, **quiero** que me avise si algo no se guardó, **para** no creer que hice un cambio que se perdió.

**Descripción general.** El prototipo guarda en el navegador, que da unos 5 millones de caracteres por sitio. Si un cambio no entra, no se aplica y aparece una franja roja arriba: «No se pudo guardar: el navegador se quedó sin espacio para la demo», con cuánto ocupa y cómo liberar espacio. La franja no se va sola. Para que pase menos: al aprobar, la planilla se guarda sin la foto de sus datos y sin la ficha repetida en cada fila, y la foto de una planilla abierta guarda solo lo de su mes. Las planillas guardadas antes se alivian solas al abrir el prototipo, sin cambiar ningún monto.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Sin espacio**
- **Dado que** el almacenamiento del navegador está lleno
- **Cuando** se elige otra vista rápida en la hoja de la planilla
- **Entonces** aparece la franja roja y la vista sigue como estaba

**Escenario 2 · Camino feliz · Aprobar ocupa menos**
- **Dado que** la planilla de diciembre tiene 333 personas
- **Cuando** se aprueba
- **Entonces** queda aprobada y ocupa unos 1,25 millones de caracteres (antes, unos 2,6)

**Escenario 3 · Borde · Las planillas de antes**
- **Dado que** octubre y noviembre se aprobaron antes de este cambio
- **Cuando** se abre el prototipo
- **Entonces** se guardan sin su foto y sus totales y filas son los mismos

**4 · Trazabilidad**
CU-REM-129 (el guardado en el momento del clic).

---

# Pendientes · casos definidos sin pantalla todavía

## CU-REM-23 · Retiro a mitad de mes

**Estado:** Pendiente. **Origen:** libro, ESC-03, y la lista de huecos de la planilla del Ministerio.
**Descripción.** Quien se retira en el mes debe entrar a esa planilla con sus días hasta el retiro, con la fecha y el motivo según la lista del Ministerio. Hoy la planilla deja afuera a todos los desvinculados, y la ficha no tiene fecha ni motivo de retiro con el catálogo oficial.
- **Dado que** una persona se retira el 25 de junio
- **Cuando** se genera la planilla de junio
- **Entonces** entra con 25 días pagados, con su fecha y su motivo de retiro
- **Y** el bono de antigüedad se prorratea en ese mes

## CU-REM-24 · RC-IVA con facturas del Formulario 110

**Estado:** Construido el 22/10/2026: ver **CU-REM-98 a 108** (FL-REM-9). Se carga la casilla 693 (el crédito ya calculado), no el total de las facturas. **Origen:** decisión del 04/10/2026 de empezar sin facturas.
**Descripción.** El 13 % de las facturas presentadas es crédito fiscal, y el saldo a favor pasa al mes siguiente actualizado por la UFV.
- **Dado que** una persona presenta facturas por Bs 5.000
- **Cuando** se calcula su RC-IVA
- **Entonces** se le descuentan Bs 650 más de crédito, y si sobra, queda como saldo a favor

## CU-REM-25 · Anticipo de quincena

**Estado:** Construido el 20/10/2026: ver **CU-REM-74** (la quincena) y **CU-REM-75** (los puntuales). Antes: calculado en la planilla, sin pantalla propia. **Origen:** ficha de Paola (BR-GP-033); Israel lo dejó para después el 04/10/2026.
- **Dado que** una persona recibe un anticipo del 30 % del haber básico
- **Cuando** se calcula la planilla del mes
- **Entonces** el anticipo se descuenta del líquido, en la misma boleta

## CU-REM-26 · Aumento de sueldo cargado por adelantado

**Estado:** Pendiente. **Origen:** revisión de la ficha de Paola, 03/10/2026.
- **Dado que** el 20 de octubre se carga un aumento que rige desde el 1 de noviembre
- **Cuando** se generan las planillas
- **Entonces** octubre usa el sueldo anterior y noviembre el nuevo

## CU-REM-27 · Fecha de pago de quien ingresa a mitad de mes

**Estado:** Pendiente de confirmar con la especialista. **Origen:** pregunta de Israel, 04/10/2026.
- **Dado que** una persona ingresa el 15
- **Cuando** llega el pago del mes
- **Entonces** (a confirmar) cobra sus días junto con todos, en la planilla de ese mes, y no el 15 del mes siguiente

## CU-REM-53 · Bonos que no pueden ir juntos

**Estado:** Pendiente, para después (Israel, 16/10/2026). **Origen:** opcional de la propuesta de ChatGPT.
- **Dado que** «Turno noche» y «Turno día» están marcados como incompatibles
- **Cuando** una persona queda asignada a los dos
- **Entonces** el sistema avisa al guardar el bono

## CU-REM-54 · Plantillas de bonos típicos

**Estado:** Pendiente, para después (Israel, 16/10/2026). **Origen:** opcional de la propuesta de ChatGPT.
- **Dado que** la empresa entra por primera vez a Bonos de la empresa
- **Cuando** la lista está vacía
- **Entonces** se le ofrecen bonos de ejemplo armados (transporte fijo, responsabilidad en %, comisión del mes) para copiar y ajustar

## CU-REM-55 · Aprobación propia de un bono (opción B)

**Estado:** Pendiente: se decide con el prototipo andando, viendo la A (Israel, 16 y 17/10/2026).
- **Dado que** un bono maneja montos sensibles y tiene «¿Pide aprobación propia?» en Sí
- **Cuando** se carga el monto del mes
- **Entonces** lo aprueba quien se elija, antes de entrar a la planilla; si no se aprueba antes de cerrar, ese bono queda afuera

## CU-REM-56 · Limitar responsables por permiso

**Estado:** Pendiente: llega con «Roles y permisos» (opción 3 de la pregunta 7).
- **Dado que** existe el permiso «Cargar montos de bonos»
- **Cuando** RRHH elige responsables en un bono
- **Entonces** solo se ofrecen las personas que tienen ese permiso

## CU-REM-57 · Bonos ligados a la asistencia

**Estado:** En pausa hasta que exista el módulo de Asistencia (Israel, 13/10/2026).
- **Dado que** un bono de puntualidad se paga solo con «faltas = 0»
- **Cuando** una persona tiene una falta en el mes
- **Entonces** no cobra ese bono. Mientras tanto, se crea como «monto del mes» y se carga a mano

## CU-REM-88 · Corregir una boleta ya publicada

**Estado:** Reemplazado el 06/11/2026 por CU-REM-150 a 154 (reabrir la planilla mientras no se haya presentado nada; decisiones de Israel P7, R1 a R3). Quedan para Fabiola: si se presentó solo una entidad, ¿se puede corregir lo demás?, y qué pasa si ya se pagó el sueldo. Texto original: **Origen:** Israel, análisis de la boleta v2 (punto 8).
**Descripción.** Hoy una planilla aprobada no se reabre, así que una boleta publicada no cambia. Israel propuso que se pueda reabrir mientras no se haya presentado nada a las instituciones. Hay que ver con Fabiola qué cuenta como «presentado» (Ministerio, Gestora, Impuestos, Caja), qué pasa si ya se pagó el sueldo y quién autoriza. Si se confirma, la boleta suma un tercer estado, «Reemplazada».
- **Dado que** la planilla de octubre está aprobada y todavía no se presentó a ninguna institución
- **Cuando** RRHH la reabre con un motivo, corrige las horas de una persona y la aprueba de nuevo
- **Entonces** la boleta anterior de esa persona queda «Reemplazada» (no se borra) y la nueva se publica con un aviso
- **Y** las boletas de quienes no cambiaron quedan como estaban

## CU-REM-89 · Firma digital con certificado

**Estado:** Pendiente. **Origen:** Fabiola, GF02 (firma y sello digital, no negociable) · análisis v2 (punto 5).
**Descripción.** Hoy la firma es una imagen. La firma digital con certificado espera a conocer la norma boliviana (sin verificar: Ley 164 y una entidad certificadora como la ADSIB).

## CU-REM-90 · Un PDF por persona en un ZIP

**Estado:** Pendiente. **Origen:** análisis v1 (descarga masiva de la propuesta).
**Descripción.** En «Descargar ▾» figura como «Pronto»: hace falta una herramienta que arme un PDF por boleta sin pasar por la impresión del navegador.
- **Dado que** octubre tiene 7 boletas
- **Cuando** el usuario elige «Un PDF por persona (ZIP)»
- **Entonces** baja «Boletas_2026-10.zip» con siete archivos, uno por persona: «Boleta_2026-10_Ruben_Condori.pdf»

---

# Ajustes del 04 al 06/11/2026 · la quincena, subir Excel, las presentaciones y el QR

## CU-REM-142 · La configuración de los descuentos de la empresa vive en el menú Descuentos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-142 | FL-REM-1 · FL-REM-7 | Descuentos › Configuración · Parámetros › Descuentos | Construido · versión `6fad05d` | Pedido de Israel, 04/11/2026: «eso lo podemos colocar en la sección de descuentos, ya que va relacionado» |

**Historia de usuario.** **Como** quien configura la planilla, **quiero** encontrar lo que mi empresa decide de sus descuentos, préstamos y anticipos dentro del menú Descuentos, **para** no tener que saber que está en Parámetros, debajo de los de ley.

**Descripción general.** El menú Descuentos suma una entrada, **Configuración**, como las de RC-IVA y Boletas de pago. Tiene dos grupos: **«El tope del mes»** (el tope de los descuentos de la empresa y las categorías con su orden) y **«Préstamos y anticipos»** (interés de los préstamos, aprobación de préstamos y anticipos, anticipos mayores que el líquido). En Parámetros queda solo lo que fija la ley: la pestaña se llama ahora **«Descuentos de ley»** (Gestora, tope de la base de aportes, Aporte Nacional Solidario y tipos de asegurado) y enlaza a la configuración nueva. Los datos, cómo se editan y cómo se deshacen no cambian; los textos que decían «Parámetros › Descuentos» (préstamos, editor de un descuento, catálogo, la ventana de anticipos de la planilla) ahora dicen «Descuentos › Configuración».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · La configuración en su menú**
- **Dado que** se abre Remuneración › Descuentos
- **Cuando** se elige «Configuración»
- **Entonces** se ve «Configuración de los descuentos» con los grupos «El tope del mes» y «Préstamos y anticipos», con los mismos valores que antes estaban en Parámetros

**Escenario 2 · Positivo · Parámetros queda con lo de ley**
- **Dado que** se abre Parámetros
- **Cuando** se elige la pestaña «Descuentos»
- **Entonces** se ven la Gestora, el tope de la base de aportes, el Aporte Nacional Solidario y los tipos de asegurado, y un enlace a Descuentos › Configuración; no aparecen el tope del 20 %, las categorías, el interés ni la aprobación

**Escenario 3 · Positivo · Los cambios siguen igual**
- **Dado que** en Descuentos › Configuración se cambia la aprobación de préstamos y anticipos
- **Cuando** se guarda
- **Entonces** aparece el aviso con «Deshacer» y el préstamo nuevo pide la aprobación configurada, igual que antes

**Escenario 4 · Positivo · Los textos apuntan al lugar nuevo**
- **Dado que** se registra un préstamo, se edita un descuento o se abre «Decidir» en la planilla
- **Cuando** se lee de dónde salen el interés, la aprobación, el orden o las cuotas
- **Entonces** dice «Configuración › Descuentos», como está en el menú desde el 24/12/2026

**Escenario agregado (05/11/2026) · Positivo · Nueva categoría en su lugar**
- **Dado que** se está en Descuentos › Configuración
- **Cuando** se pulsa «+ Nueva categoría», se escribe «Sindicato» y se elige «Antes de «Seguros» (lugar 2)»
- **Entonces** la vista previa la muestra en el lugar 2 y, al crearla, la tabla la tiene en el lugar 2 con «Renombrar» y «Borrar», y el aviso ofrece «Deshacer»

**Escenario agregado (05/11/2026) · Excepción · Nombre repetido**
- **Dado que** existe «Cooperativa»
- **Cuando** se renombra otra categoría como «cooperativa»
- **Entonces** debajo del nombre dice «Ya hay una categoría con ese nombre» y «Guardar el nombre» está apagado

**3 · Relación con otros casos**

CU-REM-76 (el tope y las categorías), CU-REM-135 (anticipos mayores que el líquido), CU-REM-137 (interés), CU-REM-139 (aprobación).

---

## CU-REM-143 · La quincena: los botones a la vista y quienes no la tienen

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-143 | FL-REM-7 | Descuentos › Anticipos › Quincena | Construido · versión `bf559ec` | HTML «Qué cambia fuera de Planillas» v2, decisión Q1 = D (Israel, 04/11/2026); comentarios 1 y 2 |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** ver a quienes no tienen quincena y encontrar rápido cómo sumarlos, **para** que nadie que entró a la empresa se quede sin configurar.

**Descripción general.** Arriba de la tabla, «Quién recibe quincena» con tres botones: «Subir Excel», «Aplicar a un grupo» y «Sumar a alguien» (antes un enlace al pie). Los filtros son «Con quincena», «% del básico», «Monto fijo» y, nuevo, **«Sin quincena»**: quienes tienen «No» en la ficha, con la marca «ingresó el…» si entraron este mes o el anterior y el botón «Configurar».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ver a quienes no tienen**
- **Dado que** hay personas con «¿Recibe anticipo de quincena?» en «No»
- **Cuando** se elige el filtro «Sin quincena»
- **Entonces** aparecen con «Sin quincena», valor «—», monto 0,00 y «Configurar»

**Escenario 2 · Positivo · La persona nueva se marca**
- **Dado que** alguien ingresó el mes de la quincena o el anterior y no tiene quincena
- **Cuando** se mira «Sin quincena»
- **Entonces** su fila dice «ingresó el dd/mm/aaaa»

**Escenario 3 · Positivo · Configurar desde la fila**
- **Dado que** se está en «Sin quincena»
- **Cuando** se pulsa «Configurar», se escribe 10 % y «en adelante»
- **Entonces** la ficha de la persona queda con 10 % y pasa a «Con quincena»

**Escenario 4 · Positivo · Sumar a alguien a la vista**
- **Dado que** se abre la pantalla Quincena
- **Cuando** se busca cómo sumar a alguien
- **Entonces** el botón «Sumar a alguien» está arriba a la derecha de la tabla, sin bajar al pie

**3 · Relación con otros casos**

CU-REM-74 (la quincena), CU-REM-134 (la quincena se paga desde el sistema), CU-REM-144, CU-REM-145.

---

## CU-REM-144 · Aplicar la quincena a un grupo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-144 | FL-REM-7 | Descuentos › Anticipos › Quincena › «Aplicar a un grupo» (pantalla entera, `/remuneracion/descuentos/anticipos/grupo`) | Construido · versión `bf559ec`; pantalla entera en `f6f6c7a` | HTML «Qué cambia fuera de Planillas» v2, decisión Q1 = D (Israel, 04/11/2026); comentarios 2 y 5 |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** darle la quincena a un grupo del organigrama de una vez, viendo la lista de quiénes cambian, **para** no marcar casilla por casilla entre cientos de personas.

**Descripción general.** Desde el 05/11/2026 es una pantalla entera, no una ventana (Israel: «para que los datos se vean de mejor manera»): arriba, en una fila, «A quién», «Cuánto» y «Para cuándo»; abajo, a lo ancho, la tabla de quiénes con CI y lugar. Arma el grupo «Según organización» (la pieza «A quién le toca» de los bonos) o «Toda la empresa». De fábrica excluye a quienes están en período de prueba (3 meses desde el ingreso, a confirmar). Pide cómo se calcula, el valor y para cuándo. Muestra «Quiénes»: la tabla con antes, después, qué les pasa y el monto del mes, con filtros (Cambian, Empiezan, Cambian de valor, Sin cambios, Todas) y buscador. **No queda una regla guardada**: cambia las fichas de hoy. Solo toca a quienes cambian; al aplicar vuelve a Anticipos, donde el aviso ofrece «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Por cargo**
- **Dado que** la empresa grande de ejemplo está cargada
- **Cuando** se elige Cargo = Auxiliar de Farmacia y Cajero, 10 %, «De … en adelante»
- **Entonces** la pantalla dice cuántos hay en el grupo y cuántos en período de prueba quedan fuera, lista a cada uno con «Empieza a recibir» y el botón dice «Cambiar la ficha de N personas»

**Escenario 2 · Positivo · Se aplica y se deshace**
- **Dado que** se aplicó a un grupo y se volvió a Anticipos
- **Cuando** se pulsa «Deshacer» en el aviso
- **Entonces** las fichas vuelven a su valor anterior

**Escenario 3 · Alternativo · Quien ya tiene el valor**
- **Dado que** en el grupo hay personas con 10 %
- **Cuando** se aplica 10 %
- **Entonces** esas personas figuran «Sin cambios» y su ficha no se toca

**Escenario 4 · Excepción · Sin datos completos**
- **Dado que** no se eligió a quién, el valor o para cuándo
- **Cuando** se mira el botón
- **Entonces** está apagado y al lado dice qué falta («Elija a quién», «Escriba el valor», «Elija para cuándo es el cambio»)

**3 · Relación con otros casos**

CU-REM-91 a 97 (a quién le toca), CU-REM-143, CU-REM-145.

---

## CU-REM-145 · Subir la quincena desde Excel

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-145 | FL-REM-7 | Descuentos › Anticipos › Quincena › «Subir Excel» (pantalla entera, `/remuneracion/descuentos/anticipos/excel`) | Construido · versión `bf559ec`; plantilla a elección en `f6f6c7a` | HTML «Qué cambia fuera de Planillas» v2, decisión Q1 = D (Israel, 04/11/2026); comentario 1: «qué pasa si quiero cargar un Excel con los colaboradores» |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** subir la quincena de muchas personas en un Excel, **para** cargar de una vez lo que ya tengo en mis planillas.

**Descripción general.** Pantalla entera con tres pasos. **1 · Arme la plantilla** (pedido de Israel, 05/11: «elegir los datos de las personas que deseo agregar, con filtros, y que se descargue el cargo y la ubicación, o que la empresa lo decida»): a quiénes (toda la empresa o según organización, con la pieza «A quién le toca»), su quincena hoy (todas, con o sin) y qué columnas lleva además de CI, nombre, cómo se calcula y valor (código, cargo, los niveles de Organización encendidos, fecha de ingreso, haber básico); las columnas se recuerdan. Al lado, la lista de quiénes van, con las mismas columnas que la plantilla y la quincena de hoy (ajuste del 05/11, `be178da`). «Bajar la plantilla (N personas)». **2 · Súbala** (.xlsx o .csv). **3 · Revise y aplique**. Las columnas que solo informan no se leen al subir. Se reconoce por CI (título «CI», «C.I.», «Carnet», «Documento»…; sin títulos, en el orden de la plantilla, con aviso). El pie con «Aplicar» aparece con un archivo subido. Antes de aplicar: cuántas cambian, cuántas quedan igual y cuántas filas tienen error, la tabla de quiénes y para cuándo. Las filas con error quedan fuera y se bajan en «Quincena - filas con error de ….xlsx», con su número de fila y el motivo. Quien no viene en el archivo queda como está.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Armar la plantilla**
- **Dado que** se abre «Subir Excel»
- **Cuando** se elige «Según organización» con Cargo = Cajero, se marcan las columnas Cargo, Sucursal y Haber básico, y se pulsa «Bajar la plantilla»
- **Entonces** baja «Quincena - plantilla (12 personas).xlsx» con CI, Nombre, Cargo, Sucursal, Haber básico, Cómo se calcula y Valor, solo con los cajeros; al volver a la pantalla, las columnas siguen marcadas

**Escenario 2 · Positivo · Subir y aplicar**
- **Dado que** se bajó la plantilla y se cambiaron tres personas
- **Cuando** se sube el archivo y se elige «en adelante»
- **Entonces** dice «3 cambian», la tabla muestra antes y después, y al aplicar cambian esas tres fichas

**Escenario 3 · Excepción · Filas con error**
- **Dado que** el archivo tiene un CI que no existe, «Mitad» en «Cómo se calcula», un monto mayor que el haber y una persona repetida
- **Cuando** se sube
- **Entonces** dice «4 con error», nombra las 3 primeras con su motivo y «Ver los 4» despliega todas ahí mismo («Ver menos» las vuelve a 3); «Bajar las filas con error» descarga un Excel con esas filas y la columna «Motivo»; el resto se puede aplicar

**Escenario 4 · Alternativo · Quitar la quincena**
- **Dado que** en el archivo una persona dice «Sin quincena»
- **Cuando** se aplica
- **Entonces** su ficha queda en «No» y figura «Deja de recibir»

**Escenario 5 · Excepción · Archivo que no es Excel**
- **Dado que** se sube un archivo dañado
- **Cuando** se lee
- **Entonces** aparece «No es un archivo de Excel válido» y no se aplica nada

**3 · Relación con otros casos**

CU-REM-143, CU-REM-144; el pedido de bajar las filas con error del RC-IVA (P6).

---

## CU-REM-146 · El respaldo firmado del préstamo se adjunta también después

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-146 | FL-REM-7 | Descuentos › Préstamos › un préstamo (columna derecha) | Construido · versión `bf559ec` | HTML «Qué cambia fuera de Planillas» v2, comentario 7: «talvez solo que suban su respaldo es suficiente por el momento» |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** adjuntar la solicitud firmada cuando ya está aprobado el préstamo, **para** guardar el respaldo con la plantilla de mi empresa.

**Descripción general.** En la página del préstamo, bajo «Respaldo»: si no tiene, «Adjuntar» (PDF, imagen o Word); si tiene, el archivo y «Cambiar». Queda en el historial («Adjuntó el respaldo: …» o «Cambió el respaldo: …»). En «Nuevo préstamo» el campo se llama «Solicitud o autorización firmada» y es opcional. La plantilla automática desde Documentación queda para otra etapa.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Adjuntar después**
- **Dado que** un préstamo sin respaldo
- **Cuando** se pulsa «Adjuntar» y se elige un PDF
- **Entonces** el archivo aparece bajo «Respaldo» y el historial dice «Adjuntó el respaldo: …»

**Escenario 2 · Positivo · Cambiar el respaldo**
- **Dado que** un préstamo con respaldo
- **Cuando** se pulsa «Cambiar» y se elige otro archivo
- **Entonces** queda el nuevo y el historial dice «Cambió el respaldo: …»

**3 · Relación con otros casos**

CU-REM-72 (préstamos), CU-REM-139 (aprobación).

---

## CU-REM-147 · Subir la casilla 693 desde Excel

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-147 | FL-REM-9 | RC-IVA › Registro › «Subir Excel» (pantalla entera, `/remuneracion/rc-iva/registro/excel?mes=`) | Construido · versión `d2b3e56` · probado en Brave el 05/11 · ajustes de la prueba de UX en `be178da` | HTML «Propuestas para decidir» (30/10), decisión P6 (Israel, 03/11): quien no viene en el archivo queda como está; comentario: bajar un Excel con las filas que dieron error. Forma de la plantilla: pedido del 05/11 para la quincena |

**Historia de usuario.** **Como** quien lleva la planilla en una empresa grande, **quiero** subir en un Excel la casilla 693 de muchas personas, eligiendo a quiénes y qué columnas trae la plantilla, **para** registrar los formularios de una vez sin perder lo que ya estaba cargado.

**Descripción general.** Reemplaza a «Pegar desde Excel» (CU-REM-103). En el Registro, el botón «Subir Excel» va junto a «Pedir el Formulario 110»; **no se muestra pasado el día límite ni con la planilla aprobada**. Lleva a una pantalla entera con tres pasos. **1 · Arme la plantilla:** a quiénes (toda la empresa o según organización), su RC-IVA este mes («Pagan RC-IVA», «Sin presentar», «Todos», con cuántos) y qué columnas lleva además de CI, nombre y casilla 693 (código, cargo, niveles de Organización encendidos, fecha de ingreso, haber básico, RC-IVA del mes); las columnas se recuerdan. Al lado (o debajo, si no hay espacio), la lista de quiénes van con **las mismas columnas que la plantilla**: CI, las elegidas y la casilla 693 que cada uno ya tiene. El pie con «Registrar» aparece recién con un archivo subido. **2 · Súbala** (.xlsx o .csv): se reconoce **solo por CI** (el título puede ser «CI», «C.I.», «N° CI», «Carnet», «Cédula de identidad», «Documento»…; sin fila de títulos se lee la primera columna como CI y la segunda como casilla 693, y lo avisa); un PDF o un Excel antiguo (.xls) se rechaza diciendo qué hacer; quien no viene en el archivo, o viene con la casilla vacía, queda como está. Tres cifras: se registran, quedan como están, con error. Las filas con error se nombran (las 3 primeras; «Ver los N» despliega el resto en un recuadro que se desplaza, decisión B del 06/11) y se bajan en «Formulario 110 - filas con error de ….xlsx» con «Fila» y «Motivo». **3 · Revise y aplique:** cuatro columnas —persona (con su CI), RC-IVA del mes, casilla 693 (el antes tachado → el después) y lo que pasa con ese monto—, y filtros Cambian / Nuevos / Cambian el monto / Quedan verificados / Sin cambios / Todas. «Registrar N formularios» los deja **verificados** («Juan Pérez · Excel · 05/11») y vuelve al Registro con el aviso y «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Armar y bajar la plantilla**
- **Dado que** diciembre está abierto y 4 de 100 pagan RC-IVA
- **Cuando** se abre «Subir Excel» con «Pagan RC-IVA» y las columnas Cargo y Sucursal, y se pulsa «Bajar la plantilla (4 personas)»
- **Entonces** baja «Formulario 110 de diciembre de 2026 - plantilla (4 personas).xlsx» con CI, Nombre, Cargo, Sucursal y Casilla 693; al volver, las columnas siguen marcadas

**Escenario 2 · Positivo · Subir con errores**
- **Dado que** el archivo trae: Andrés con «25.000,00», Hernán con «1.500,50», Lucía con la casilla vacía, Óscar con «mil doscientos», el CI 9988776 y Hernán repetido
- **Cuando** se sube
- **Entonces** dice «2 se registran», «1 queda como está» y «3 con error» (fila 5: «mil doscientos» no es un monto; fila 6: Nadie con el CI 9988776 en la planilla del mes; fila 7: Hernán Salazar Vargas aparece más de una vez); la revisión muestra a Andrés «No paga · le quedan Bs 2.449,87» y a Hernán «Se retendría 1.762,81»

**Escenario 3 · Positivo · Bajar las filas con error**
- **Dado que** el escenario 2
- **Cuando** se pulsa «Bajar las filas con error»
- **Entonces** baja «Formulario 110 - filas con error de prueba-693.xlsx» con las tres filas, sus columnas originales y el «Motivo»

**Escenario 4 · Positivo · Aplicar y deshacer**
- **Dado que** el escenario 2
- **Cuando** se pulsa «Registrar 2 formularios»
- **Entonces** vuelve al Registro con «2 formularios registrados desde «prueba-693.xlsx». 3 con error quedaron fuera. Deshacer»; las dos filas quedan «Verificado» con «Juan Pérez · Excel · 05/11»; «Deshacer» deja el registro exactamente como estaba

**Escenario 5 · Alternativo · Un segundo archivo no borra el primero**
- **Dado que** Andrés y Hernán ya tienen formulario
- **Cuando** se sube otro archivo con Andrés con el mismo monto, Hernán con «2.000,00» y Lucía con «100»
- **Entonces** la revisión dice Nuevos 1, Cambian el monto 1 (Hernán, «1.500,50» tachado → «2.000,00») y Sin cambios 1; quienes no vienen siguen como estaban

**Escenario 6 · Positivo · Un Excel propio, con otros títulos**
- **Dado que** el archivo tiene las columnas «Nro», «Nombre completo», «C.I.», «Sucursal» y «Casilla 693», y montos como «25000», «1500,5» y «Bs 600»
- **Cuando** se sube
- **Entonces** reconoce el CI por «C.I.» y los tres montos; las demás columnas se ignoran

**Escenario 7 · Excepción · No es un Excel**
- **Dado que** se elige «notas.pdf» o «formularios.xls»
- **Cuando** se sube
- **Entonces** dice «"notas.pdf" no es un Excel. Suba un archivo .xlsx o .csv.» o «Es un Excel antiguo (.xls). Ábralo en Excel y guárdelo como "Libro de Excel (.xlsx)".», y no muestra cifras

**Escenario 8 · Excepción · Mes aprobado o pasado el día límite**
- **Dado que** noviembre está aprobado
- **Cuando** se abre su Registro
- **Entonces** no está «Subir Excel»; y si se entra directo a la dirección, dice que la planilla está aprobada y no se suben más

**Escenario 9 · Alternativo · Muchas filas con error**
- **Dado que** el archivo trae 12 filas: una buena, una con «dos mil» y diez CI que no están en la planilla
- **Cuando** se sube
- **Entonces** dice «11 con error» y nombra las 3 primeras; «Ver los 11» despliega todas en un recuadro que se desplaza sin alargar la página, y «Ver menos» vuelve a 3; «Bajar las filas con error» sigue ahí

**3 · Relación con otros casos**

Reemplaza a CU-REM-103. CU-REM-145 (la misma forma para la quincena), CU-REM-148.

---

## CU-REM-148 · El respaldo del Formulario 110, opcional de fábrica

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-148 | FL-REM-9 | RC-IVA › Configuración · Registro · Mi RC-IVA | Construido · versión `d2b3e56` | HTML «Propuestas para decidir» (30/10), decisión C8 (Israel, 03/11). Fabiola: RRHH recibe el formulario firmado en papel y lo archiva |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** que de entrada no se exija la foto del formulario, **para** registrar el monto aunque el papel lo archive aparte.

**Descripción general.** La configuración de fábrica dice «Respaldo: Opcional · solo el monto». Se puede registrar el formulario, desde la ventana o desde Excel, solo con la casilla 693, y no aparece «sin respaldo». Quien quiera exigir la foto o el PDF lo cambia en Configuración (CU-REM-107). Una empresa que ya había guardado su configuración la conserva.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Empresa nueva**
- **Dado que** la empresa nunca cambió la configuración del RC-IVA
- **Cuando** abre RC-IVA › Configuración
- **Entonces** la fila Respaldo dice «Opcional · solo el monto», y al registrar un formulario sin foto se registra sin la marca «sin respaldo»

**Escenario 2 · Alternativo · Empresa que ya lo había configurado**
- **Dado que** la empresa guardó «Obligatorio» antes del 05/11
- **Cuando** abre la configuración
- **Entonces** sigue diciendo «Obligatorio»

**3 · Relación con otros casos**

CU-REM-107, CU-REM-126, CU-REM-147.

---

## CU-REM-149 · El selector de criterios no se mueve al elegir

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-149 | FL-REM-6 · FL-REM-7 · FL-REM-9 | «Según organización» en: un bono o descuento › 3 · A quién le toca · Quincena › «Aplicar a un grupo» y «Subir Excel» · RC-IVA › «Subir Excel» | Construido · versión `f75d067` · probado en Brave el 06/11 | Prueba de UX del 05/11 (al marcar sucursales, la lista saltaba y se marcaba otra); HTML «Lo que sigue en Planillas», decisión A (Israel, 06/11) |

**Historia de usuario.** **Como** quien arma a quién le toca algo, **quiero** que la lista de opciones quede quieta mientras marco varias, **para** no marcar sin querer una que no elegí.

**Descripción general.** El botón de cada criterio muestra lo elegido en **una sola línea**: dos nombres y «y N más», cortado con «…» si no entra. Toma el espacio que queda en la fila, y «es / es una de» y «N personas» tienen ancho fijo, así que **la fila no cambia de alto** al marcar o desmarcar. En las pantallas angostas (los dos «Subir Excel» y «Aplicar a un grupo») el botón va en su propia línea, a todo el ancho, y la lista se abre debajo, alineada a la izquierda. En un bono o descuento, la frase «Le toca a quien trabaja en…» va **debajo** del selector cuando se eligen criterios, porque arriba crecía y empujaba la lista.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Marcar varias sucursales**
- **Dado que** se agregó el criterio Sucursal y la lista está abierta
- **Cuando** se marcan, una tras otra, siete sucursales
- **Entonces** la lista no se mueve; el botón dice «Casa Matriz Equipetrol, Sucursal 16 de Julio y 5 más» y la cuenta de personas se actualiza

**Escenario 2 · Positivo · En un bono**
- **Dado que** un bono nuevo con «Según Organización»
- **Cuando** se marcan sucursales hasta que la frase «Le toca a quien trabaja en…» ocupa dos líneas
- **Entonces** la frase está debajo del selector y la lista abierta no se corre

**Escenario 3 · Alternativo · Pantalla angosta**
- **Dado que** «Subir Excel» del RC-IVA, con la columna de la izquierda angosta
- **Cuando** se agrega Sucursal
- **Entonces** arriba van «Sucursal · es · N personas · ✕» y debajo el botón a todo el ancho, con el nombre completo de lo elegido

**3 · Relación con otros casos**

CU-REM-92 (los criterios salen de Organización), CU-REM-144, CU-REM-145, CU-REM-147.

---

## CU-REM-150 · Las presentaciones de la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-150 | FL-REM-3 | Planilla del mes › 4 · Salidas › Presentaciones | Construido · versión `f0b7c93` · probado en Brave el 06/11 | HTML «Lo que sigue en Planillas» v1 y v2: P7 (decisión del 03/11), P7a, P7b, P7c, R1, R2, R3 y los comentarios del 06/11 (Israel). Fabiola: «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta atrás» |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** marcar el día en que presento cada declaración, **para** saber qué se presentó y que nadie reabra una planilla ya declarada.

**Descripción general.** Con la planilla aprobada, arriba del paso 4 está «Presentaciones», una fila por entidad: **Ministerio de Trabajo · OVT** (con «vence el 15» del mes siguiente), **Gestora · SIP**, **Gestora · Aporte Nacional Solidario** (si nadie lo paga: «No aplica: nadie gana más de Bs 13.000 este mes»), **Impuestos · RC-IVA** y **Caja de salud**. «Marcar presentada» abre, en la misma fila, la fecha (hoy de entrada, no se acepta una futura) y el comprobante, que es **opcional** (P7c). Una vez marcada, la fila dice «Presentada el …», quién la marcó y cuándo, con el comprobante si se subió, y ofrece «Desmarcar» (por si fue un error de dedo). «No la usamos» oculta una fila para toda la empresa; abajo, «Ocultas: … · Mostrar» la devuelve. Todo queda en el historial. **Con una sola presentación marcada, la planilla ya no se reabre**, y el panel lo dice.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Marcar la OVT**
- **Dado que** noviembre está aprobado y no se presentó nada
- **Cuando** se toca «Marcar presentada» en Ministerio de Trabajo · OVT, se deja la fecha de hoy y se toca «Marcar»
- **Entonces** la fila dice «Presentada el 06/11/2026 · Marcó Juan Pérez Gómez», aparece «Ya se presentó a Ministerio de Trabajo · OVT: lo que haya que corregir va en la planilla de diciembre de 2026» y «Pedir reabrir» se apaga con ese motivo

**Escenario 2 · Alternativo · Desmarcar**
- **Dado que** el escenario 1
- **Cuando** se toca «Desmarcar»
- **Entonces** la fila vuelve a «Sin presentar», «Pedir reabrir» se enciende y el historial dice «Desmarcó la presentación: Ministerio de Trabajo · OVT»

**Escenario 3 · Alternativo · Con comprobante**
- **Dado que** se marca la Gestora · SIP
- **Cuando** se adjunta «comprobante-sip.pdf»
- **Entonces** la fila muestra el archivo, que se abre al tocarlo

**Escenario 4 · Alternativo · Una entidad que no se usa**
- **Dado que** la empresa no presenta a la Caja de salud desde el sistema
- **Cuando** se toca «No la usamos»
- **Entonces** la fila desaparece en todos los meses y abajo queda «Ocultas: Caja de salud · Mostrar»

**3 · Relación con otros casos**

CU-REM-151 (reabrir); las salidas del paso 4, en FL-REM-5.

---

## CU-REM-151 · Pedir reabrir una planilla aprobada

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-151 | FL-REM-3 | Planilla del mes (aprobada) › «Pedir reabrir» · el pedido en camino | Construido · versión `f0b7c93` · probado en Brave el 06/11 | HTML «Lo que sigue en Planillas» v1 y v2: P7 (decisión del 03/11), P7a, P7b, P7c, R1, R2, R3 y los comentarios del 06/11 (Israel). Fabiola: «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta atrás» |

**Historia de usuario.** **Como** quien lleva la planilla, **quiero** pedir que se reabra una planilla aprobada con un motivo, **para** corregir un error antes de presentarla, con la aprobación de quien corresponde.

**Descripción general.** En la cabecera de una planilla aprobada está **«Pedir reabrir»**. Se apaga, con el motivo al pasar el mouse, si: ya se presentó algo (CU-REM-150); **no es el último mes aprobado** (P7b: «Solo se reabre el último mes aprobado, y noviembre de 2026 ya está aprobado»); el mes siguiente está en aprobación («primero hay que devolverla al borrador»); o ya hay un pedido en camino. La ventana dice qué va a pasar (cuántas boletas publicadas se retiran, que al aprobarla de nuevo se pregunta cuándo publicar, y si el mes siguiente está en borrador), pide el **motivo** y muestra quién lo aprueba: **la misma cadena de la planilla** (P7a, Parámetros › Aprobación), con la regla «quien envía no aprueba» si está encendida. Mientras el pedido va en camino la planilla **sigue aprobada**; arriba se ve el pedido (motivo, quién lo pidió, a quién le toca) con «Aprobar y reabrir» (o «Aprobar este paso»), «Rechazar» (pide un comentario) y, para quien lo pidió, «Retirar el pedido». **Si alguien marca una presentación mientras tanto, el pedido se cae** y queda anotado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Pedir y aprobar**
- **Dado que** noviembre está aprobado, sin presentaciones, con 3 boletas publicadas, y diciembre en borrador
- **Cuando** se toca «Pedir reabrir», se escribe «Faltó el bono de producción de Mario Quiroga» y se envía; y quien aprueba toca «Aprobar y reabrir»
- **Entonces** la ventana decía «Las 3 boletas publicadas se retiran» y lo de diciembre; después del pedido aparece arriba «Pedido de reabrir · «Faltó el bono…» · lo pidió Juan Pérez Gómez»; al aprobar, noviembre queda en «Borrador» (CU-REM-152)

**Escenario 2 · Excepción · El pedido se cae**
- **Dado que** hay un pedido de reabrir en camino
- **Cuando** alguien marca presentada la Gestora · SIP
- **Entonces** el pedido desaparece y el historial dice «Se cayó el pedido de reabrir de Juan Pérez Gómez: ya hay algo presentado»

**Escenario 3 · Excepción · No es el último mes**
- **Dado que** octubre y noviembre están aprobados
- **Cuando** se abre octubre
- **Entonces** «Pedir reabrir» está apagado: «Solo se reabre el último mes aprobado, y noviembre de 2026 ya está aprobado»

**Escenario 4 · Alternativo · Rechazar o retirar**
- **Dado que** hay un pedido en camino
- **Cuando** quien aprueba toca «Rechazar» y escribe por qué, o quien lo pidió toca «Retirar el pedido»
- **Entonces** el pedido desaparece, la planilla sigue aprobada y el historial lo anota con el comentario

**Escenario 5 · Alternativo · Cadena de dos pasos**
- **Dado que** la cadena es Jefe de RRHH → Gerencia general
- **Cuando** el jefe de RRHH aprueba el pedido
- **Entonces** el pedido pasa al paso 2 y la planilla sigue aprobada hasta que apruebe Gerencia

**3 · Relación con otros casos**

CU-REM-35 (la cadena), CU-REM-150, CU-REM-152. Reemplaza a CU-REM-88.

---

## CU-REM-152 · Lo que pasa al reabrir

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-152 | FL-REM-3 · FL-REM-8 | Planilla del mes reabierta · el mes siguiente · Boletas del mes · Mis boletas | Construido · versión `f0b7c93` · probado en Brave el 06/11 | HTML «Lo que sigue en Planillas» v1 y v2: P7 (decisión del 03/11), P7a, P7b, P7c, R1, R2, R3 y los comentarios del 06/11 (Israel). Fabiola: «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta atrás» |

**Historia de usuario.** **Como** quien corrige una planilla reabierta, **quiero** que el sistema retire lo que ya se veía y frene lo que depende de ella, **para** que nadie use números que van a cambiar.

**Descripción general.** Al aprobarse el pedido, la planilla vuelve al **Borrador**, se **recalcula con los datos de hoy** y se edita como cualquier borrador. Arriba dice «Reabierta el …, a pedido de …: «motivo». Estaba aprobada desde el …». **Se retiran solo las boletas que ya estaban publicadas** (comentario 1); las demás no se tocan. Cada boleta retirada guarda lo que tenía (cuándo se publicó, si la vio, el aviso). El colaborador ve en Mis boletas **«En corrección»**, sin montos. Si se publicaban solas, eso se apaga: al aprobar de nuevo se pregunta (CU-REM-153). **El mes siguiente**, si existe, no se puede enviar a aprobación y avisa: «La planilla de noviembre se reabrió… se calcula sin lo que aquella deja (el saldo del RC-IVA, los anticipos y los préstamos). Después, recalcúlela».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Con boletas publicadas**
- **Dado que** se aprobó reabrir noviembre, que tenía publicadas las boletas de Ximena (que la había visto), Hernán y Mario
- **Cuando** se mira el historial y Boletas
- **Entonces** el historial dice «Se retiraron 3 boletas publicadas»; las tres quedan «Retirada»; Ximena ve en Mis boletas «Noviembre 2026 · En corrección»

**Escenario 2 · Alternativo · Ninguna publicada**
- **Dado que** se publican a mano y no se había publicado ninguna
- **Cuando** se reabre
- **Entonces** el historial dice «No había boletas publicadas: no se retiró ninguna» y ningún colaborador ve nada

**Escenario 3 · Alternativo · Se iban a publicar en una fecha**
- **Dado que** la configuración publica el día 5 y se reabre el día 3
- **Cuando** llega el día 5 con la planilla en borrador
- **Entonces** no se publica nada: la fecha quedó sin efecto y al aprobar de nuevo se pregunta

**Escenario 4 · Excepción · El mes siguiente**
- **Dado que** diciembre está en borrador
- **Cuando** se abre diciembre con noviembre reabierto
- **Entonces** dice que noviembre se reabrió, con «Ir a noviembre», y «Enviar a aprobación» está apagado

**3 · Relación con otros casos**

CU-REM-151, CU-REM-153, CU-REM-86 (Mis boletas).

---

## CU-REM-153 · Aprobar de nuevo: cuándo publicar y las boletas corregidas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-153 | FL-REM-3 · FL-REM-8 | Planilla del mes › «Aprobar planilla» (ventana) · Boletas del mes · Una boleta | Construido · versión `f0b7c93` · probado en Brave el 06/11 | HTML «Lo que sigue en Planillas» v1 y v2: P7 (decisión del 03/11), P7a, P7b, P7c, R1, R2, R3 y los comentarios del 06/11 (Israel). Fabiola: «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta atrás» |

**Historia de usuario.** **Como** quien aprueba una planilla corregida, **quiero** decidir de nuevo cuándo se publican las boletas y que solo se marquen como corregidas las que cambiaron, **para** no confundir a quien no le cambió nada.

**Descripción general.** La planilla reabierta se envía y se aprueba como siempre (CU-REM-12, 36). En la ventana de aprobar del último paso aparece «Se aprueba de nuevo, tras reabrirla el …» y cuántas boletas **que ya se habían publicado** salen **«Corregida»**: las de quien tuvo **algún monto distinto** (total ganado, descuentos, líquido o a pagar; R1). Debajo, **«¿Cuándo se publican las boletas?»**, sin opción elegida: **Más tarde, a mano** · **Ahora, al aprobar** · **En una fecha** (día y hora, con la de la configuración si todavía no pasó, o mañana a las 8). «Aprobar y congelar» se enciende al elegir. **Las retiradas esperan «Publicar»** como las demás (R2), salvo que se elija «Ahora». En Boletas del mes, un aviso cuenta qué pasó; la corregida lleva «Corregida» al lado de su estado y **al publicarla se le avisa** con el aviso de siempre, sin montos: «Su boleta de pago de noviembre 2026 se corrigió: ya está disponible la nueva» (R3). A quien se le retiró y no le cambió nada **no se le manda otro aviso**: la columna dice «ya tenía el aviso». La boleta corregida dice **«Corregida el …»** debajo del número, y su historia muestra la primera versión, cuándo se retiró y con qué motivo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · A mano**
- **Dado que** noviembre se reabrió con 3 boletas retiradas y a Mario se le corrigieron los días
- **Cuando** se aprueba de nuevo eligiendo «Más tarde, a mano»
- **Entonces** la ventana decía «Una boleta que ya se había publicado sale como «Corregida»»; Boletas del mes dice «Una boleta sale como «Corregida»… Las 3 retiradas esperan «Publicar»»; la de Mario muestra «Retirada · Corregida»

**Escenario 2 · Positivo · Publicar la corregida y la que no cambió**
- **Dado que** el escenario 1
- **Cuando** se publica la boleta de Mario y después la de Ximena
- **Entonces** a Mario se le envía el aviso («Boleta publicada. Se envió un aviso por correo.»); a Ximena no («Boleta publicada.», aviso: «sin aviso»)

**Escenario 3 · Alternativo · En una fecha**
- **Dado que** la ventana de aprobar de una planilla reabierta
- **Cuando** se elige «En una fecha»
- **Entonces** aparece el día y la hora (por ejemplo 05/12/2026 08:00) y las boletas se publican solas entonces

**Escenario 4 · Excepción · Sin elegir**
- **Dado que** la ventana de aprobar de una planilla reabierta
- **Cuando** no se elige cuándo publicar
- **Entonces** «Aprobar y congelar» está apagado: «Elija cuándo se publican las boletas»

**3 · Relación con otros casos**

CU-REM-109 (la ventana de aprobar), CU-REM-81, 82 y 83 (publicar, cuándo, una boleta), CU-REM-112 (el aviso).

---

## CU-REM-154 · El colaborador: «En corrección» y «Corregida»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-154 | FL-REM-8 | Mi espacio › Mis boletas | Construido · versión `f0b7c93` · probado en Brave el 06/11 | HTML «Lo que sigue en Planillas» v1 y v2: P7 (decisión del 03/11), P7a, P7b, P7c, R1, R2, R3 y los comentarios del 06/11 (Israel). Fabiola: «Antes de declarar mi planilla, puedo corregir. Pero si ya fui a declarar… ya no hay vuelta atrás» |

**Historia de usuario.** **Como** colaborador, **quiero** saber que mi boleta se está corrigiendo y reconocer la nueva, **para** no usar una boleta que ya no vale.

**Descripción general.** Mientras su boleta está retirada y no se publicó de nuevo, Mis boletas muestra el mes con **«En corrección»**: «La empresa está corrigiendo esta boleta. Le avisarán cuando esté lista». No se puede abrir ni se ven montos. Cuando se publica de nuevo, el mes vuelve a la lista; si es corregida, dice «· corregida» y la boleta lleva «Corregida el …».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · En corrección**
- **Dado que** se reabrió noviembre y la boleta de Ximena estaba publicada
- **Cuando** Ximena entra a Mis boletas
- **Entonces** ve «Noviembre 2026 · En corrección», sin montos

**Escenario 2 · Positivo · La corregida**
- **Dado que** se aprobó de nuevo y se publicó la boleta corregida de Mario
- **Cuando** Mario la abre
- **Entonces** el mes dice «publicada el … · corregida» y la boleta, «Corregida el 06/11/2026»

**3 · Relación con otros casos**

CU-REM-86, CU-REM-152, CU-REM-153.

---

## CU-REM-155 · El QR en la boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-155 | FL-REM-8 | Boletas de pago › Configuración › Verificación · la boleta (pantalla, PDF y Mis boletas) | Construido · versión `9b1c144` · probado en Brave el 06/11 | HTML «Propuestas para decidir» (30/10), P8: el QR muestra solo que la boleta es auténtica (Israel, 03/11); HTML «Lo que sigue en Planillas», P8a: QR y código corto (06/11). Fabiola lo mencionó para comprobar que la boleta es auténtica |

**Historia de usuario.** **Como** empresa, **quiero** que la boleta lleve un QR para comprobar que es auténtica, **para** que un banco u otra empresa no tenga que llamarnos para confirmarla.

**Descripción general.** En Configuración, la sección **Verificación** tiene «QR para verificar la boleta», **apagado de fábrica**. Encendido, la boleta lleva abajo a la derecha el QR y, debajo, un **código corto** de seis caracteres («58R-ATL»), sin letras que se confundan (ni 0/O ni 1/I), para quien no puede escanear (P8a). Al lado: «Para comprobar que esta boleta es auténtica, escanee el código o escríbalo en …/verificar». Sale igual en pantalla, en el PDF y en Mis boletas. El código **no se guarda**: sale del mes, la persona y sus montos. Por eso, si la planilla se reabre y a esa persona no le cambió nada, su boleta impresa sigue valiendo con el mismo código; si le cambió, el código viejo pasa a «Reemplazada» (CU-REM-156). En el prototipo, tocar el QR abre la verificación.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Encender el QR**
- **Dado que** la configuración de fábrica
- **Cuando** se enciende «QR para verificar la boleta» y se guarda
- **Entonces** la vista previa muestra el QR con «3ES-4MH» debajo, resaltado en verde, y todas las boletas lo llevan

**Escenario 2 · Alternativo · Apagado**
- **Dado que** el QR está apagado
- **Cuando** se abre o se imprime una boleta
- **Entonces** no lleva QR ni código

**Escenario 3 · Alternativo · La boleta corregida**
- **Dado que** la boleta de Rubén tenía «3ES-4MH» y se corrigieron sus días al reabrir noviembre
- **Cuando** se abre su boleta nueva
- **Entonces** dice «Corregida el 06/11/2026» y su código es otro: «58R-ATL»

**3 · Relación con otros casos**

CU-REM-85 (la configuración), CU-REM-153, CU-REM-156.

---

## CU-REM-156 · Verificar una boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-156 | FL-REM-8 | Verificar una boleta (`/verificar/<código>`, fuera del menú) | Construido · versión `9b1c144` · probado en Brave el 06/11 | HTML «Propuestas para decidir» (30/10), P8: el QR muestra solo que la boleta es auténtica (Israel, 03/11); HTML «Lo que sigue en Planillas», P8a: QR y código corto (06/11). Fabiola lo mencionó para comprobar que la boleta es auténtica |

**Historia de usuario.** **Como** un banco u otra empresa que recibe una boleta, **quiero** escanear su QR o escribir su código, **para** saber si es auténtica y si sigue valiendo, sin ver los sueldos de nadie.

**Descripción general.** Una página sola, sin menú: «Souly HR · Verificar una boleta de pago». Según el código: **Boleta auténtica**, con la empresa, el mes, el nombre con la inicial del apellido («Rubén C.») y la fecha de emisión (la de la aprobación), y «Los montos no se muestran. Para comprobarlos, compárelos con la boleta que tiene en la mano» (P8); **Reemplazada** («se corrigió el … y ya no vale. Pida la nueva»); **En corrección**, mientras la planilla está reabierta; o **No la encontramos**. Debajo se puede escribir otro código, con o sin guion, en mayúsculas o minúsculas. En el sistema real tiene que abrir **sin iniciar sesión**: es trabajo de los desarrolladores.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Auténtica**
- **Dado que** el QR está encendido y la boleta de noviembre de Rubén dice «3ES-4MH»
- **Cuando** se abre `/verificar/3ES4MH`
- **Entonces** dice «Boleta auténtica · FarmaVida S.R.L. · Noviembre 2026 · Rubén C. · Emitida el 28/10/2026», sin montos

**Escenario 2 · Excepción · Código inventado**
- **Dado que** la página de verificación
- **Cuando** se abre `/verificar/ZZZ-999`
- **Entonces** dice «No la encontramos: el código ZZZ-999 no es de una boleta emitida con Souly HR»

**Escenario 3 · Alternativo · En corrección y reemplazada**
- **Dado que** la boleta de Rubén estaba publicada y se reabrió noviembre
- **Cuando** se verifica «3ES-4MH» con la planilla reabierta, y otra vez después de aprobarla con sus días corregidos
- **Entonces** primero dice «En corrección» y después «Reemplazada · se corrigió el 06/11/2026»; el código nuevo, «58r-atl» escrito a mano, dice «Boleta auténtica · Emitida el 06/11/2026»

**3 · Relación con otros casos**

CU-REM-155, CU-REM-151 a 153.

---

# FL-REM-10 · Aguinaldo de Navidad (Pagos anuales)

## CU-REM-157 · Generar el aguinaldo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-157 | FL-REM-10 | Pagos anuales › Aguinaldo | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** generar el aguinaldo del año cuando noviembre ya está aprobado, **para** pagarlo con los tres meses del promedio congelados.

**Descripción general.** Una planilla de aguinaldo por gestión, de toda la empresa. La pantalla muestra los tres meses del promedio: cada uno **aprobado** (con cuántas personas), **abierto** (enlace a su planilla), **de antes de Souly** con su Excel subido, o **falta**. «Generar el aguinaldo 2026» se habilita solo con noviembre aprobado y los otros dos meses aprobados o subidos (Fabiola, 31/10: «sin noviembre aprobada y congelada, no se puede generar»). La fecha de pago no se pide al generar (Fabiola pidió sacarla de ahí). Generado, la lista muestra la gestión con su estado, cuántos entran, cuántos no y el total. Datos: la demo «Colaboradores para Remuneración» con las planillas de octubre y noviembre de 2026 aprobadas (la demo empieza en octubre: septiembre es «de antes de Souly»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Con los tres meses**
- **Dado que** octubre y noviembre están aprobados y septiembre se subió en Excel
- **Cuando** se pulsa «Generar el aguinaldo 2026»
- **Entonces** se abre «Aguinaldo 2026» en Borrador, en el paso «Quién entra», y la bitácora dice «Generó la planilla de aguinaldo · con la planilla de noviembre aprobada y septiembre del Excel de antes de Souly»

**Escenario 2 · Excepción · Falta septiembre**
- **Dado que** septiembre no está en Souly ni se subió
- **Cuando** se abre Pagos anuales › Aguinaldo
- **Entonces** septiembre dice «Es de antes de Souly: súbalo en un Excel…», el botón está apagado y abajo dice «Falta septiembre: es de antes de Souly, súbalo en Excel»

**Escenario 3 · Excepción · Noviembre sin aprobar**
- **Dado que** la planilla de noviembre está en borrador o en aprobación
- **Cuando** se abre Pagos anuales › Aguinaldo
- **Entonces** noviembre dice «La planilla de sueldos no está aprobada» con «Ir a la planilla», y no se puede generar

**Escenario 4 · Excepción · Noviembre se reabrió**
- **Dado que** el aguinaldo 2026 está en borrador y se reabre la planilla de sueldos de noviembre
- **Cuando** se abre el aguinaldo
- **Entonces** dice «La planilla de sueldos de noviembre de 2026 se reabrió: el aguinaldo espera a que se apruebe de nuevo», no muestra a nadie y no se puede enviar; al aprobar noviembre de nuevo, se recalcula

**3 · Relación con otros casos**

CU-REM-158, CU-REM-159, CU-REM-164.

---

## CU-REM-158 · Los meses de antes de Souly

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-158 | FL-REM-10 | Pagos anuales › Aguinaldo · «Subir Excel» | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11). Escenario nuevo: lo pide la demo, que empieza en octubre |

**Historia de usuario.** **Como** empresa que empezó a usar Souly en octubre, **quiero** subir lo que ganó cada persona en septiembre, **para** que su aguinaldo se calcule con los tres meses.

**Descripción general.** «Subir Excel» abre tres pasos: bajar la plantilla (trae a la gente de noviembre con su carnet y una columna por mes que falta), llenar el total ganado como se pagó —vacío si la persona todavía no trabajaba— y subirla (.xlsx o .csv). Antes de guardar dice qué leyó: cuántos montos por mes, las celdas que no son un monto (con su línea), quién ya trabajaba y no tiene monto, y los carnets que no están en noviembre (no se usan). Se cruza por carnet. Mientras el aguinaldo está en borrador se puede cambiar; después hay que «Recalcular» (CU-REM-163). En la demo, el atajo violeta «Demo · llenar septiembre con el haber de la ficha» lo llena sin Excel. **A validar con Fabiola** (Israel, 09/11: «cada escenario lo debe ver Fabi»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Subir septiembre**
- **Dado que** septiembre falta
- **Cuando** se sube la plantilla llena con el total ganado de las seis personas que ya trabajaban
- **Entonces** dice «6 montos de septiembre», se guarda con «Guardar los montos» y septiembre pasa a «De antes de Souly: Excel subido el 09/11/2026 … · 6 personas»

**Escenario 2 · Excepción · Una celda que no es un monto**
- **Dado que** la fila de Hernán dice «abc» en septiembre
- **Cuando** se sube
- **Entonces** dice «1 celda no se pudo leer: línea 3 (septiembre: «abc» no es un monto)» y «1 persona que ya trabajaba no tiene monto: Hernán Salazar Vargas. Quedará con una observación»

**Escenario 3 · Alternativo · Quien todavía no trabajaba**
- **Dado que** Ximena entró el 15/10 y su celda de septiembre está vacía
- **Cuando** se sube
- **Entonces** no se la cuenta como faltante: su septiembre es un mes en que no trabajaba

**Escenario 4 · Excepción · Un Excel sin montos o que no es Excel**
- **Dado que** se sube la plantilla sin llenar, un .docx o un .xls
- **Cuando** se lee
- **Entonces** la plantilla vacía dice «0 montos de septiembre» y «Guardar los montos» queda apagado («El archivo no trae ningún monto»); el .docx, «no es un Excel. Suba un archivo .xlsx o .csv»; el .xls, «Es un Excel antiguo (.xls). Ábralo en Excel y guárdelo como «Libro de Excel (.xlsx)»»

**3 · Relación con otros casos**

CU-REM-157, CU-REM-160, CU-REM-163.

---

## CU-REM-159 · Quién entra al aguinaldo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-159 | FL-REM-10 | Aguinaldo 2026 › 1 · Quién entra | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11); D1 (A): una fecha tope por tipo de trabajador |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver quién entra al aguinaldo y quién no, con el motivo, **para** revisar antes de enviarlo.

**Descripción general.** Entra la gente de la **planilla de sueldos de noviembre**. No entra: quien tiene «¿Aplica aguinaldo de Navidad?» en No en su ficha; quien se retiró («el aguinaldo va en su finiquito»); y quien **ingresó después de la fecha tope de su tipo de trabajador** (D1: administrativos hasta el 01/10, obreros hasta el 30/11, de fábrica; se cambian en la Configuración, CU-REM-162). El tipo sale de la ficha, «Tipo de trabajador». Dos pestañas, «Entran · N» y «No entran · N», con la barra de filtros. Entran con «Tiempo en el año»; no entran con su motivo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El tope de los administrativos**
- **Dado que** el aguinaldo 2026 con la configuración de fábrica
- **Cuando** se abre «No entran»
- **Entonces** está Ximena Gutiérrez Choque: «Entró el 15/10/2026, después del tope de los administrativos (01/10/2026)»; y «Entran · 6»

**Escenario 2 · Alternativo · El obrero con un mes**
- **Dado que** un obrero entró el 30/11/2026
- **Cuando** se genera el aguinaldo
- **Entonces** entra, con 1 mes y 1 día

**Escenario 3 · Excepción · No aplica**
- **Dado que** una ficha tiene «¿Aplica aguinaldo de Navidad?» en No
- **Cuando** se abre «No entran»
- **Entonces** la persona está con «Su ficha dice que no aplica aguinaldo»

**3 · Relación con otros casos**

CU-REM-160, CU-REM-162.

---

## CU-REM-160 · El promedio y el mes en que no trabajaba

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-160 | FL-REM-10 | Aguinaldo 2026 › 2 · Revisar y aprobar | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11); D2 (A): un solo parámetro, el mes en que no trabajaba |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que el promedio use los meses que cuentan, **para** no bajarle el aguinaldo a quien entró en octubre o noviembre.

**Descripción general.** El promedio es la suma de los meses que cuentan ÷ cuántos cuentan. Cuenta todo mes con total ganado (de la planilla aprobada o del Excel). El mes en que la persona **todavía no trabajaba** sigue la Configuración: de fábrica **no cuenta** («se promedian los meses que trabajó», como lo hace Fabiola); o **cuenta como 0 y se divide entre 3**. En la hoja, un mes que no cuenta sale «—» o tachado; debajo del promedio, «÷ N». La baja médica va con el mes completo (Fabiola), pero el prototipo no sabe todavía qué días fueron de baja: llega con Subsidios. El mes de ingreso incompleto, la licencia sin goce y un bono de una sola vez cuentan como se pagaron, con una observación. **A validar con Fabiola** (Israel, 09/11: «cada escenario lo debe ver Fabi»). **Desde el 15/11 (revisión con Fabiola, S14):** ya no hay opción: el mes en que no trabajaba nunca cuenta (CU-REM-210); el mes de ingreso incompleto, validado; quien ya trabajaba y no figura frena el envío (CU-REM-211).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los meses que trabajó**
- **Dado que** el tope de los administrativos se cambió al 15/10 para que entre Ximena (ingresó el 15/10, sin septiembre, octubre Bs 4.053,33 y noviembre Bs 7.600)
- **Cuando** se mira su fila
- **Entonces** septiembre «—», promedio 5.826,67 ÷ 2, tiempo «2 meses y 16 días» y aguinaldo **1.230,07**; con una observación: «Octubre es su mes de ingreso, incompleto: cuenta tal cual (a validar con Fabiola)»

**Escenario 2 · Alternativo · Entre 3 con 0** · *ya no existe desde el 15/11 (CU-REM-210)*
- **Dado que** lo mismo, con «Se divide entre 3, con 0 en el mes que no trabajaba» y «Recalcular»
- **Cuando** se mira su fila
- **Entonces** septiembre «0,00», promedio 3.884,44 ÷ 3 y aguinaldo **820,05**

**Escenario 3 · Excepción · Falta un mes de antes de Souly**
- **Dado que** Hernán ya trabajaba en septiembre y no tiene monto en el Excel
- **Cuando** se abre la hoja
- **Entonces** su septiembre dice «Falta» en rojo, su promedio y su aguinaldo «—», arriba dice «A Hernán Salazar Vargas le falta el total ganado de un mes de antes de Souly» con «Corregir el Excel →», y «Enviar a aprobación» está apagado

**3 · Relación con otros casos**

CU-REM-161, CU-REM-162, CU-REM-158.

---

## CU-REM-161 · El cálculo de cada persona, paso a paso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-161 | FL-REM-10 | Aguinaldo 2026 › 2 · Revisar y aprobar · tocar una fila | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11); memoria «HTML de cálculo con los pasos del motor» |

**Historia de usuario.** **Como** quien revisa el aguinaldo, **quiero** ver cómo se calculó cada persona con sus números, **para** comprobarlo sin rehacerlo en Excel.

**Descripción general.** Al tocar una fila se abre su cálculo en siete pasos: ¿aplica?; ¿entró a tiempo? (su tipo, su ingreso y el tope); tiempo en el año (del ingreso, o del 01/01, al 31/12, con meses de 30 días y el día de ingreso contado: quien entra el 30/09 tiene 3 meses y 1 día); los tres meses (con su origen); el promedio con la suma; **promedio ÷ 12 × meses**; sin descuentos (el líquido pagable es el aguinaldo). Debajo, sus observaciones. La hoja tiene el total, de lo filtrado o de todos.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Lucía**
- **Dado que** septiembre se llenó con el haber de la ficha (atajo de la demo)
- **Cuando** se toca la fila de Lucía Fernández Romero
- **Entonces** dice: tiempo «del 01/02/2026 al 31/12 = 11 meses»; meses 14.500,00 (Excel de antes de Souly) · 14.500,00 · 14.500,00; promedio 43.500,00 ÷ 3 = 14.500,00; aguinaldo 14.500,00 ÷ 12 × 11 = **Bs 13.291,67**

**Escenario 2 · Alternativo · Todo el año**
- **Dado que** lo mismo
- **Cuando** se toca la fila de Hernán Salazar Vargas
- **Entonces** 38.500,00 + 42.658,00 + 42.658,00 = 123.816,00 ÷ 3 = 41.272,00 × 12 ÷ 12 = **Bs 41.272,00**

**3 · Relación con otros casos**

CU-REM-160.

---

## CU-REM-162 · La configuración del aguinaldo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-162 | FL-REM-10 | Pagos anuales › Aguinaldo › Configuración | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «D2 a D7» v2, comentario de Israel: «lo podríamos tener en la sección de aguinaldo como configuración de esa sección»; D1 y D2 |

**Historia de usuario.** **Como** empresa, **quiero** fijar las fechas tope y qué pasa con el mes en que alguien no trabajaba, **para** calcular el aguinaldo con mi criterio.

**Descripción general.** Se abre con «Configuración», arriba a la derecha del aguinaldo (no está en Parámetros). Tres filas: **Administrativos · hasta el 01/10**, **Obreros · hasta el 30/11** y **Mes en que no trabajaba · Se promedian los meses que trabajó**, cada una con «Cambiar». Como mueven el cálculo, el editor dice el efecto antes de guardar (por ejemplo, «quien entró el 01/10 con Bs 6.000 … pasa de un promedio de 6.000 a 4.000, y su aguinaldo de 1.500,00 a 1.000,00»), el botón dice «Guardar el cambio», el aviso ofrece «Deshacer» y abajo queda el **historial** con fecha, usuario y «antes → después». Lo demás no se configura (lo dice la pantalla). Un aguinaldo aprobado no cambia; uno en borrador lo toma al recalcular. **Desde el 15/11:** quedan dos filas; la del mes en que no trabajaba se quitó (CU-REM-210).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Cambiar el tope**
- **Dado que** la configuración de fábrica
- **Cuando** se cambia «Administrativos» al 15/10 y se guarda
- **Entonces** dice «Hasta el 15/10 · cambiado», el historial dice «Tope de los administrativos · 01/10 → 15/10» y el aguinaldo en borrador avisa que cambiaron datos

**Escenario 2 · Alternativo · Deshacer**
- **Dado que** se acaba de guardar un cambio
- **Cuando** se pulsa «Deshacer» en el aviso
- **Entonces** vuelve el valor anterior

**3 · Relación con otros casos**

CU-REM-159, CU-REM-160, CU-REM-163.

---

## CU-REM-163 · Recalcular el aguinaldo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-163 | FL-REM-10 | Aguinaldo 2026 · cabecera | Construido · versión `716d8a6` · probado en Brave el 09/11 | La foto de la planilla de sueldos (06/10/2026), aplicada al aguinaldo |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que los números del aguinaldo no se muevan solos, **para** que no cambien mientras alguien lo revisa o lo aprueba.

**Descripción general.** El aguinaldo en borrador se calcula contra lo que tomó al generarse: la configuración, el Excel de antes de Souly y, de cada persona, si sigue activa, si le aplica y su tipo de trabajador. Si algo de eso cambia, arriba dice «Cambiaron datos desde que se calculó:» con cada persona y su aguinaldo antes y después, y «Recalcular». Recalcular lo toma y anota en el historial quién cambió y cómo. Al enviar a aprobación se recalcula solo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Corregir el Excel**
- **Dado que** el aguinaldo está en borrador y se subió de nuevo el Excel de septiembre con el monto de Hernán
- **Cuando** se vuelve al aguinaldo
- **Entonces** aparece el aviso «Cambiaron datos desde que se calculó: Hernán Salazar Vargas (aguinaldo 0,00 → …)»; «Recalcular» lo toma y la bitácora dice «Recalculó el aguinaldo: cambió …» con una línea por persona que cambió

**3 · Relación con otros casos**

CU-REM-158, CU-REM-162.

---

## CU-REM-164 · Enviar, aprobar y cuándo se publican las boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-164 | FL-REM-10 | Aguinaldo 2026 · cabecera y ventana «Aprobar» | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11); D4 (B): el mismo control de publicar en todas las planillas |

**Historia de usuario.** **Como** quien aprueba, **quiero** aprobar el aguinaldo con la misma cadena que sueldos y decidir cuándo le llega la boleta a la gente, **para** no avisar antes de tiempo.

**Descripción general.** «Enviar a aprobación» usa la cadena de Parámetros › Aprobación (la misma que sueldos); se apaga si falta un mes o a alguien le falta un monto. En aprobación: «Devolver al borrador» (pide qué corregir) y «Aprobar» (o «Aprobar paso N»). Al aprobar el último paso se abre la ventana: entran, no entran, el total, «los montos quedan congelados» y **«¿Cuándo se publican las boletas?»**: más tarde, a mano (quedan en las salidas del aguinaldo); ahora, al aprobar; o en una fecha (propone el 18/12 a las 08:00). Viene marcado lo de Boletas de pago › Configuración. Aprobado, el aguinaldo queda congelado y va a «Salidas».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Aprobar con fecha**
- **Dado que** el aguinaldo 2026 se envió a aprobación
- **Cuando** se pulsa «Aprobar», se elige «En una fecha» (18/12/2026 08:00) y se aprueba
- **Entonces** queda «Aprobado», la cadena muestra quién aprobó y cuándo, la bitácora dice «Boletas: se publican el 18/12 08:00» y las boletas dicen «Programada · 18/12 08:00»

**Escenario 2 · Excepción · Devolver**
- **Dado que** está en aprobación
- **Cuando** se devuelve con «revisar el ingreso de Carla»
- **Entonces** vuelve a Borrador y la cadena empieza de cero al reenviarlo

**Escenario 3 · Excepción · La cadena trabada**
- **Dado que** Parámetros › Aprobación tiene dos pasos (Jefe de RRHH: Andrés; Gerencia General: Juan) y «quien envía no puede aprobarla», y Juan envía
- **Cuando** Andrés aprueba el paso 1
- **Entonces** el paso 2 le toca solo a Juan, que envió: dice «Usted lo envió: la tiene que aprobar otra persona. Nadie más puede aprobar este paso: agregue a otra persona en Parámetros › Aprobación…»; Juan puede devolverlo, y en la demo «Demo · aprobar como Juan Pérez (saltando la regla)» lo aprueba y lo anota en el historial

**Escenario 4 · Alternativo · Antes de enviar**
- **Dado que** la cadena es un paso que solo aprueba Juan, con «quien envía no puede aprobarla»
- **Cuando** Juan abre el aguinaldo en borrador
- **Entonces** dice «Si lo envía usted, nadie va a poder aprobar el paso «Gerencia»…» y ofrece «Demo · enviar como …»

**3 · Relación con otros casos**

CU-REM-165, CU-REM-166, CU-REM-109.

---

## CU-REM-165 · Las salidas del aguinaldo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-165 | FL-REM-10 | Aguinaldo 2026 › 3 · Salidas | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11); D7 (B) y D7b |

**Historia de usuario.** **Como** quien presenta el aguinaldo, **quiero** sacar la planilla, el archivo de la OVT y las boletas de toda la empresa o de una parte, **para** presentarlo y pagarlo.

**Descripción general.** Arriba, la barra de filtros (CU-REM-167) y «N de M personas». Tres salidas: **Planilla de aguinaldo** (Excel, PDF o separado por comas; una fila por persona con los tres meses, el promedio, meses y días, el aguinaldo y el líquido; se baja también antes de aprobar, para revisar); **Planilla del Ministerio (OVT)**, al aprobar: las **34 columnas** de «Planillas › Aguinaldo» en el orden de la planilla real de 2025 (libro, F11): las 24 primeras como en sueldos, desde la fila de noviembre, y después los promedios; el promedio por componente solo si los tres meses son de Souly (la OVT acepta vacíos, Fabiola), el promedio total, los meses trabajados con decimales (supuesto a validar con Fabiola) y el total después de duodécimas; si a alguien le faltan datos, no se descarga y abajo se listan; **Boletas de aguinaldo**: «PDF» y «Publicar todas» o «Publicar las filtradas», y debajo una por una con su estado y «Ver». Cada descarga queda en el historial, con lo filtrado. Sin la lista de pasos de la OVT ni «Presentaciones» (D4b, omitido por ahora).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El archivo de la OVT**
- **Dado que** el aguinaldo 2026 aprobado, con septiembre del Excel
- **Cuando** se descarga «Planilla del Ministerio (OVT)» separado por comas
- **Entonces** tiene 34 columnas; la de Lucía termina en «…, 14500, 11, 13291.67» con los promedios por componente vacíos

**Escenario 2 · Alternativo · Publicar una parte**
- **Dado que** está filtrado «Regional: Oriente y Valles» (4 de 6 personas)
- **Cuando** se pulsa «Publicar las filtradas»
- **Entonces** se publican las 4 boletas de esas personas y las otras siguen como estaban

**3 · Relación con otros casos**

CU-REM-164, CU-REM-166, CU-REM-167.

---

## CU-REM-166 · La boleta del aguinaldo y Mis boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-166 | FL-REM-10 | Aguinaldo 2026 › Salidas · «Ver» · Mi espacio › Mis boletas | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2 (09/11/2026) y la revisión con Fabiola del 31/10 (sesión 11): «boleta aprobada: totales de septiembre a noviembre, promedio y líquido pagable» |

**Historia de usuario.** **Como** colaborador, **quiero** ver mi boleta de aguinaldo junto a las de sueldo, **para** saber cuánto me pagan y cómo se calculó.

**Descripción general.** La misma boleta de sueldos (con la configuración de Boletas de pago): «BOLETA DE PAGO · Aguinaldo de Navidad 2026», código «AG-2026-…», «Tiempo en el año» en lugar de la antigüedad, una línea «Aguinaldo de Navidad» con los tres meses y el promedio como detalle, sin descuentos, líquido pagable en números y en letras. En Mis boletas aparece arriba como «Aguinaldo 2026 · Aguinaldo · publicada el …», con «Nueva» hasta abrirla; abrirla la marca como vista y RRHH lo ve en la lista de boletas del aguinaldo («La vio el …»). «Descargar PDF» igual que la de sueldo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Lucía ve su boleta**
- **Dado que** la boleta de aguinaldo de Lucía está publicada
- **Cuando** entra como Lucía a Mis boletas
- **Entonces** ve «Aguinaldo 2026 · Bs 13.291,67 · Nueva»; al abrirla, la boleta con «Tiempo en el año: 11 meses» y «Son: trece mil doscientos noventa y uno 67/100 bolivianos»

**Escenario 2 · Alternativo · Programada**
- **Dado que** las boletas se programaron para el 18/12
- **Cuando** entra como Lucía antes de esa fecha
- **Entonces** todavía no ve la del aguinaldo

**3 · Relación con otros casos**

CU-REM-164, CU-REM-165, CU-REM-84.

---

## CU-REM-167 · Los filtros con varios valores en las salidas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-167 | FL-REM-5 | Planilla de sueldos › 4 · Salidas · Aguinaldo › 3 · Salidas · la barra de filtros de todos los pasos | Construido · versión `716d8a6` · probado en Brave el 09/11 | HTML «D2 a D7» v2, D7b: comentario de Israel, «quiero descargar la planilla de la sucursal 2 del área Ventas, o de las sucursales 1 y 2 de Ventas, o todos los de Santa Cruz» |

**Historia de usuario.** **Como** quien saca los archivos, **quiero** combinar las variables de Organización y elegir varios valores, **para** descargar exactamente la parte de la empresa que necesito.

**Descripción general.** El desplegable de a uno de las salidas de sueldos se reemplazó por la misma barra de filtros de los otros pasos. En «Filtros», cada nivel (regional, sucursal, centro de trabajo, unidad de negocio, unidad organizacional, cargo) es una **lista para marcar**: los valores de un nivel se suman («Oriente y Valles») y los niveles se cruzan («y Ventas»). Debajo, «Para sacar los archivos»: **sucursal ante el Ministerio**, **sucursal ante la Gestora** y **tipo de trabajador** (obreros o administrativos). Lo elegido se ve como chip y se quita desde ahí. Lo que se ve es lo que se descarga: el nombre del archivo y el título del PDF dicen lo filtrado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Dos regionales**
- **Dado que** el aguinaldo 2026 aprobado, en Salidas
- **Cuando** se marcan Oriente y Valles en «Regional» y se aplica
- **Entonces** el chip dice «Regional: Oriente y Valles», a la derecha «4 de 6 personas» y la OVT «4 personas listas»

**Escenario 2 · Positivo · Sucursal ante el Ministerio en sueldos**
- **Dado que** la planilla de noviembre aprobada, en Salidas
- **Cuando** se marca «001 · La Paz» en «Sucursal ante el Ministerio»
- **Entonces** dice «2 de 7 personas» y la planilla del Ministerio «2 personas listas»

**Escenario 3 · Alternativo · Quitar**
- **Dado que** hay dos filtros puestos
- **Cuando** se pulsa «Quitar todos»
- **Entonces** vuelve a «Toda la empresa»

**3 · Relación con otros casos**

CU-REM-78, CU-REM-79, CU-REM-165.

---

## CU-REM-168 · Quien no se declara al Ministerio (planilla interna)

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-168 | Pendientes | Ficha › Configuración de beneficios y obligaciones · Aguinaldo | Pendiente · toca la ficha, que está en producción: primero se avisa a los desarrolladores | HTML «D2 a D7» v2, D5 (A): un dato en la ficha, «¿Se declara al Ministerio?»; comentarios de Israel del 09/11 |

**Historia de usuario.** **Como** empresa con gente que no está registrada ante ninguna institución, **quiero** marcarla en su ficha, **para** pagarle el aguinaldo aparte sin declararlo al Ministerio.

**Descripción general.** Un dato nuevo en la ficha, junto a los otros interruptores: «¿Se declara al Ministerio?», Sí de fábrica. En No, la persona va a un **aguinaldo interno**: el mismo cálculo y la misma aprobación, sin archivo de la OVT y marcado «No se presenta al Ministerio». Israel aclaró que esa gente está en Souly y se le paga por mes o por semana, **sin ningún descuento legal ni retención**, y que puede tener bonos de la empresa y vacaciones: el «colaborador no registrado» se analiza aparte, antes de tocar la planilla de sueldos. **A validar con Fabiola** (Israel, 09/11: «cada escenario lo debe ver Fabi»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El aguinaldo interno**
- **Dado que** una persona tiene «¿Se declara al Ministerio?» en No
- **Cuando** se genera el aguinaldo
- **Entonces** sale en «Aguinaldo 2026 · interno» y no en el archivo de la OVT

**3 · Relación con otros casos**

CU-REM-157, CU-REM-165.

---

# FL-REM-11 · Prima anual (Pagos anuales)

## CU-REM-169 · Generar la prima

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-169 | FL-REM-11 | Pagos anuales › Prima · y Prima 2026 › 1 · Generar | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** generar la prima de la gestión cuando hubo utilidades, **para** repartir el 25 % con el mismo porcentaje para todos.

**Descripción general.** Pagos anuales › Prima muestra la gestión que toca (la del último mes de cierre con planilla; con cierre en diciembre, del 01/01 al 31/12), los tres meses del promedio con su estado y las primas anteriores. «Generar la prima 2026» se apaga hasta que la planilla de sueldos del **mes de cierre** está aprobada. El paso 1 pide: la **utilidad líquida** según el balance; la **fecha en que se aprobó el balance**, opcional, con la que Souly dice hasta cuándo se paga (30 días); el **mes en que se paga** (D2), solo entre los meses con la planilla de sueldos abierta después del cierre; y qué retirados entran (CU-REM-171). Abajo, en el momento: la bolsa (25 %), la prima de todos al 100 % y el porcentaje. Las mismas pestañas Sueldos · Aguinaldo · Prima arriba. **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): elegir el mes de pago (D2). **Desde el 15/11:** la utilidad pasa a «Monto a repartir», el que entrega contabilidad (CU-REM-212).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Generar con un millón**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), con diciembre de 2026 aprobado y enero de 2027 abierto
- **Cuando** se escribe 1.000.000 de utilidad, se elige «Enero de 2027 · borrador» y «Generar la prima»
- **Entonces** la bolsa es 250.000,00, la prima de todos al 100 % 792.414,67 (102 personas) y el porcentaje **31,54 %**; la prima queda en Borrador y se pasa a «Quién entra»; el historial dice «Generó la prima» con la utilidad, la bolsa, el porcentaje y el mes de pago

**Escenario 2 · Excepción · Diciembre sin aprobar**
- **Dado que** diciembre de 2026 está en aprobación
- **Cuando** se abre Pagos anuales › Prima
- **Entonces** diciembre sale con ⚠ «La planilla de sueldos no está aprobada · Ir a la planilla», abajo «Primero hay que aprobar la planilla de sueldos de diciembre de 2026, el mes de cierre» y «Generar la prima 2026» está apagado

**Escenario 3 · Excepción · Sin mes de sueldos abierto**
- **Dado que** diciembre aprobado y ningún mes generado después
- **Cuando** se abre el paso 1
- **Entonces** en «Mes en que se paga» dice «No hay ninguna planilla de sueldos abierta después del cierre · Ir a Planillas» y «Generar la prima» está apagado

**Escenario 4 · Alternativo · Cambiar lo elegido en borrador**
- **Dado que** la prima en borrador
- **Cuando** se cambia la utilidad a 4.000.000 y «Guardar los cambios»
- **Entonces** el porcentaje pasa a 100 % en el acto; el historial dice «Cambió lo elegido al generar · Utilidad: 1.000.000,00 → 4.000.000,00»; «Deshacer» vuelve a lo guardado antes de guardar

**3 · Relación con otros casos**

CU-REM-170, CU-REM-171, CU-REM-182, CU-REM-183.

---

## CU-REM-170 · La bolsa y el mismo porcentaje para todos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-170 | FL-REM-11 | Prima 2026 › 1 · Generar y 3 · Revisar y aprobar | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D3 (A): el mismo porcentaje, sin excepciones por persona |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que la bolsa se reparta con un solo porcentaje, **para** que nadie cobre distinto de lo que manda la cuenta.

**Descripción general.** La **bolsa** es el 25 % de la utilidad. **La prima de todos al 100 %** es la suma de promedio × tiempo ÷ 12 de cada persona que entra. **El porcentaje** = bolsa ÷ esa suma, **cortado a dos decimales** (nunca redondeado hacia arriba, para no pasar la bolsa) y **nunca más de 100 %**: el tope es un sueldo. Si sobra, se ofrece la segunda prima (CU-REM-180). El tope también es un sueldo para el obrero: una guía dice 15 días. Sin excepciones por persona (D3). **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): el tope del obrero (pregunta 1). **Desde el 15/11:** la bolsa es el monto a repartir que se escribe, sin calcular el 25 % (CU-REM-212).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los números del HTML**
- **Dado que** una empresa cuya suma al 100 % es 326.438,53 (las pruebas automáticas `herramientas/probar-prima.mjs`)
- **Cuando** la utilidad es 1.000.000
- **Entonces** la bolsa es 250.000,00 y el porcentaje **76,58 %**: Lucía (14.500 × 11 ÷ 12 = 13.291,67) cobra **10.178,76**; Mario 8.040,90; Rubén, obrero, 3.633,05

**Escenario 2 · Alternativo · El tope**
- **Dado que** la misma empresa
- **Cuando** la utilidad es 2.000.000
- **Entonces** la bolsa es 500.000,00, el porcentaje **100 %** («El tope es un sueldo»), Lucía cobra 13.291,67 y sobran 173.561,47

**Escenario 3 · Excepción · Utilidad en cero** · *desde el 15/11: «Escriba el monto a repartir que le dio contabilidad» (CU-REM-212)*
- **Dado que** en el paso 1
- **Cuando** la utilidad queda vacía o en 0
- **Entonces** el porcentaje es 0 % y «Generar la prima» dice «Escriba la utilidad líquida de la gestión»; si no hubo utilidades, se registra aparte (CU-REM-183)

**3 · Relación con otros casos**

CU-REM-169, CU-REM-174, CU-REM-180.

---

## CU-REM-171 · Los retirados, por motivo de retiro, al generar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-171 | FL-REM-11 | Prima 2026 › 1 · Generar · «Quienes se retiraron en la gestión» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D4 (C) y D4b (A): se elige solo al generar, por motivo; Souly propone lo de la prima anterior |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** decidir al generar qué retirados entran según su motivo de retiro, **para** seguir la política de la empresa sin tocar a nadie a mano.

**Descripción general.** Por ley a los retirados de la gestión les corresponde; cada empresa decide si los paga en esta planilla (Fabiola). El paso 1 dice cuántos se retiraron y ofrece **Entran / No entran**. Con «Entran», la lista de los **10 motivos de retiro del catálogo del Ministerio**, con cuántas personas tiene cada uno, **todos marcados de fábrica**. La empresa que siga el DS 224, art. 51, desmarca del 4 al 9: Souly no les pone ningún nombre propio, solo el del Ministerio. Al desmarcar, el porcentaje se recalcula en el momento. Quien no tiene motivo entra y su motivo se elige en «Quién entra» (CU-REM-172). Desde la segunda gestión, Souly propone lo que se eligió en la prima anterior. Se puede cambiar mientras esté en borrador. Un retirado es un desvinculado con fecha de retiro dentro de la gestión. **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): que todos cobren de fábrica. **Desde el 15/11:** si entran retirados por los motivos 4 a 9, el paso 1 avisa que la empresa decide con su asesor legal (CU-REM-214).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Todos marcados**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4)
- **Cuando** se abre el paso 1
- **Entonces** dice «3 personas»; «1 · Retiro voluntario del trabajador» y «7 · Inasistencia injustificada de más de seis días continuos» con «1 persona» cada uno, el resto «—», y «1 persona todavía sin motivo: entra, y su motivo se elige en «Quién entra»»

**Escenario 2 · Alternativo · Desmarcar el motivo 7**
- **Dado que** lo mismo
- **Cuando** se desmarca el 7
- **Entonces** Sofía pasa a «No entran» con «No entra: motivo 7, desmarcado al generar» y el porcentaje sube (en las pruebas automáticas, de 76,58 % a 77,32 %)

**Escenario 3 · Alternativo · No entran**
- **Dado que** lo mismo
- **Cuando** se elige «No entran»
- **Entonces** la lista se esconde y los tres retirados salen con «No entra: al generar se eligió que no entran los retirados»

**Escenario 4 · Alternativo · La prima del año siguiente**
- **Dado que** la prima 2026 se generó con los motivos 1, 2, 3 y 10
- **Cuando** se abre el paso 1 de la prima 2027
- **Entonces** vienen marcados solo el 1, 2, 3 y 10, con «Como en la prima 2026»

**3 · Relación con otros casos**

CU-REM-172, CU-REM-173.

---

## CU-REM-172 · El motivo de retiro que Souly no sabe

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-172 | FL-REM-11 | Prima 2026 › 2 · Quién entra · columna «Retiro» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); la ficha ya no guarda el motivo de retiro (3.41 salió el 29/09/2026) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** elegir el motivo de retiro en la fila cuando Souly no lo sabe, **para** que entre y para que la OVT lo tenga.

**Descripción general.** Souly sabe el motivo si la desvinculación guardó su código o un texto igual al nombre del catálogo. Si no, la fila del retirado muestra «Elegir el motivo…» con los 10 del catálogo, resaltado. Mientras falte, la persona entra pero tiene una observación, el archivo de la OVT la marca con error (la OVT pide motivo siempre que hay fecha de retiro) y la prima **no se envía a aprobación** («Falta el motivo de retiro de Tomás: elíjalo en «Quién entra»»). Elegirlo queda en el historial. Si el motivo elegido está desmarcado al generar, la persona pasa a «No entran».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Elegir el motivo de Tomás**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4): Tomás se retiró el 31/07 sin motivo
- **Cuando** en «Quién entra» se busca «Tomás» y se elige «2 · Vencimiento de contrato»
- **Entonces** el aviso rojo de arriba desaparece, «Enviar a aprobación» se enciende, «1 · Generar» cuenta ahora 1 persona en el motivo 2 y el historial dice «Eligió el motivo de retiro de Tomás Villca Quispe · 2 · Vencimiento de contrato»

**Escenario 2 · Excepción · Sin elegir**
- **Dado que** Tomás sin motivo
- **Cuando** se intenta enviar
- **Entonces** «Enviar a aprobación» está apagado y arriba dice «Falta el motivo de retiro de Tomás: elíjalo en «Quién entra». Sin eso no se envía a aprobación.»

**Escenario 3 · Alternativo · Un motivo desmarcado**
- **Dado que** al generar se desmarcó el 9
- **Cuando** se le elige a Tomás «9 · Robo o hurto por el trabajador»
- **Entonces** pasa a «No entran» con «No entra: motivo 9, desmarcado al generar»

**3 · Relación con otros casos**

CU-REM-171, CU-REM-178.

---

## CU-REM-173 · Quién entra y el tiempo en la gestión

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-173 | FL-REM-11 | Prima 2026 › 2 · Quién entra | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver quién entra, con su tiempo, y por qué no entra el resto, **para** revisar antes de mirar montos.

**Descripción general.** Entra la gente de la **planilla de sueldos aprobada del mes de cierre** y los retirados de la gestión que pasan el filtro del paso 1. El **tiempo** va del ingreso (o del inicio de la gestión) al cierre, o al retiro, con meses de 30 días y el día de ingreso contado; el último día de un mes cuenta como el 30. **El mínimo**: el obrero necesita 1 mes (30 días) y el administrativo 3 (90 días). Quien se retiró **después** del cierre estaba en la planilla del cierre: cobra con el tiempo hasta el cierre y su RC-IVA va directo. La misma barra de filtros que sueldos y las pastillas «Entran / No entran». **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): el mínimo de 90 días (la sesión dijo «3 meses y 1 día»).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los tiempos**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4)
- **Cuando** se mira «Entran»
- **Entonces** Lucía (ingresó el 01/02/2026) «11 meses»; Hernán «12 meses»; Tomás, retirado el 31/07, «7 meses»; Sofía, el 15/08, «7 meses y 15 días»

**Escenario 2 · Excepción · No llega al mínimo**
- **Dado que** Ximena ingresó el 15/10/2026
- **Cuando** se mira «No entran»
- **Entonces** sale con «No entra: 2 meses y 16 días en la gestión; el administrativo necesita 3 meses»

**Escenario 3 · Alternativo · El obrero que entró en noviembre**
- **Dado que** un obrero que ingresó el 01/11 (pruebas automáticas)
- **Cuando** se calcula
- **Entonces** entra con «2 meses»: al obrero le basta 1 mes

**3 · Relación con otros casos**

CU-REM-171, CU-REM-174.

---

## CU-REM-174 · El promedio: los tres meses, el mes vacío y el retirado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-174 | FL-REM-11 | Prima 2026 › 3 · Revisar y aprobar | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); el mes en que no trabajaba: regla fija, sin parámetro (Israel, 10/11) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que el promedio use los meses correctos de cada persona, **para** que la prima no se infle ni se baje.

**Descripción general.** Para quien sigue, los **tres meses del cierre** (octubre, noviembre y diciembre con cierre en diciembre), de las planillas **aprobadas**. Para **quien se retiró, los tres meses hasta su retiro** (Pablo, retirado el 30/06: abril, mayo y junio), como en el finiquito. Los meses de antes de Souly se suben en el **mismo Excel del aguinaldo** (carnet y total ganado), desde el paso 1: «Los meses de antes de Souly» dice cuáles faltan y para cuántas personas; el Excel trae a la gente que entra, con «no aplica» en los meses que no le tocan, y lo subido se suma a lo que ya había. **El mes en que la persona todavía no trabajaba no cuenta: regla fija** (el aguinaldo lo tiene como opción). Quien ya trabajaba y no figura en una planilla aprobada tampoco cuenta ese mes, con una observación, como en el aguinaldo. Si falta un mes de antes de Souly, la fila dice «Falta» y no se envía. **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): el promedio del retirado (pregunta 4: ella dijo que sin octubre a diciembre «es el finiquito») y la regla fija. **Desde el 15/11:** el escenario 4 cambió: quien ya trabajaba y no figura no se calcula y frena el envío (CU-REM-211).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Sofía, retirada el 15/08**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4) y el atajo «Demo · llenar con el haber de la ficha»
- **Cuando** se toca su fila
- **Entonces** «Los tres meses hasta su retiro: Junio 5.000,00 (Excel de antes de Souly) · Julio 5.000,00 · Agosto 5.000,00»; promedio 5.000,00 ÷ 3; al 100 % 5.000 × 7,5 ÷ 12 = 3.125,00

**Escenario 2 · Alternativo · El mes en que no trabajaba**
- **Dado que** Jorge, obrero, entró el 01/11 con 670,08 en noviembre y diciembre (pruebas automáticas)
- **Cuando** se calcula
- **Entonces** octubre «— (no trabajaba: no cuenta)», promedio 670,08 ÷ 2 y al 100 % 111,68; Rosa, que entró el 01/12, promedio de diciembre solo y 55,84

**Escenario 3 · Excepción · Faltan los meses de los retirados**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), sin el atajo
- **Cuando** se abre el paso 1
- **Entonces** «Los meses de antes de Souly · abril, mayo, junio, julio, agosto: para 3 personas. A 3 les falta algún monto.» con «Subir Excel»; en la hoja sus promedios dicen «Falta»

**Escenario 4 · Alternativo · Ya trabajaba y no figura** · *cambió el 15/11: frena el envío (CU-REM-211)*
- **Dado que** Mario no está en la planilla aprobada de octubre
- **Cuando** se calcula
- **Entonces** octubre no cuenta, su promedio es el de noviembre y diciembre ÷ 2 y tiene la observación «No figura en la planilla de octubre aunque ya había entrado: ese mes no cuenta en su promedio»

**3 · Relación con otros casos**

CU-REM-158, CU-REM-173, CU-REM-175.

---

## CU-REM-175 · El cálculo de cada persona y su RC-IVA

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-175 | FL-REM-11 | Prima 2026 › 3 · Revisar y aprobar · tocar una fila | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); memoria «HTML de cálculo con los pasos del motor» |

**Historia de usuario.** **Como** quien revisa la prima, **quiero** ver la cuenta de cada persona paso a paso, **para** validarla sin Excel aparte.

**Descripción general.** Arriba: «Bolsa Bs X ÷ Bs Y al 100 % = Z % para todos · se paga en enero de 2027». La hoja: Colaborador (debajo «Sigue trabajando», «Obrero» o «Se retiró el 15/08 · motivo 7»), Promedio (con «÷ N»), Tiempo, Al 100 %, Prima, RC-IVA y Líquido, y la fila de totales. Al tocar una fila, nueve pasos: ¿entra?, el tiempo, los tres meses, el promedio, al 100 %, el porcentaje, la prima, el RC-IVA y el líquido. Sin aportes a la Gestora ni a la Caja. **El RC-IVA:** a quien sigue trabajando no se le retiene nada aquí, dice «En la tributaria de enero» (CU-REM-176); a quien se retiró, **el 13 % directo**, usando antes su saldo a favor si Souly lo tiene (el «para el mes siguiente» de su última planilla aprobada). **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): el RC-IVA en la tributaria del mes y el 13 % al retirado. **Desde el 15/11:** «crédito fiscal a su favor» en vez de «saldo a favor», y al retirado que presentó el Formulario 110 se le puede no retener (CU-REM-215).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Sofía, retirada**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), 31,54 %
- **Cuando** se toca su fila
- **Entonces** Prima 3.125,00 × 31,54 % = **985,63**; RC-IVA 985,63 × 13 % = **128,13** (no tiene saldo a favor en Souly); líquido **857,50**

**Escenario 2 · Positivo · Quien sigue trabajando**
- **Dado que** lo mismo
- **Cuando** se mira la fila de Lucía
- **Entonces** RC-IVA «En la tributaria de enero»; líquido = prima

**Escenario 3 · Alternativo · Con saldo a favor**
- **Dado que** Pablo tiene Bs 100 a favor en su última planilla aprobada (pruebas automáticas, 76,58 %)
- **Cuando** se calcula
- **Entonces** impuesto 298,66 − 100,00 de su saldo a favor = 198,66; líquido 2.098,74

**Escenario 4 · Alternativo · Se retiró después del cierre**
- **Dado que** Mario estaba en diciembre y se desvinculó en enero
- **Cuando** se calcula
- **Entonces** entra con el tiempo hasta el cierre, debajo «Se retiró después del cierre», y su RC-IVA va directo: 8.040,90 × 13 % = 1.045,32

**3 · Relación con otros casos**

CU-REM-174, CU-REM-176.

---

## CU-REM-176 · La prima en el RC-IVA del mes de pago

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-176 | FL-REM-11 | Planilla de sueldos de enero de 2027 › 3 · Revisar y aprobar | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D2 (A); Fabiola, 31/10: «agarro otros ingresos de prima, más el total neto» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que la prima de quien sigue trabajando entre al RC-IVA del mes en que se paga, **para** retener el impuesto una sola vez y con sus facturas.

**Descripción general.** Al **aprobar** la prima, la de cada persona que sigue trabajando llega a la planilla de sueldos del mes de pago como **«otros ingresos»**: se suma al neto del RC-IVA (no al total ganado ni a los aportes), y ahí cuentan los dos mínimos que no pagan, el Formulario 110 y el saldo a favor. Como cualquier dato nuevo, la planilla de sueldos en borrador avisa «Cambiaron los datos de N personas» y «Recalcular» lo toma; al enviarla se recalcula sola. La hoja suma la columna «RC-IVA · otros ingresos» (desde el 13/11 se llama así porque también trae el retroactivo, CU-REM-200) y la fórmula del neto dice «+ X (Prima 2026)». Si hay primera y segunda prima en el mismo mes, se suman. La planilla tributaria lleva el neto con la prima. Si el mes de pago se aprobó antes que la prima, la prima no se envía: hay que elegir otro mes. Al reabrir la prima, la prima sale del mes hasta que se apruebe de nuevo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Recalcular enero**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), la prima 2026 aprobada al 31,54 % con pago en enero de 2027
- **Cuando** se abre la planilla de enero y «Ver qué cambió»
- **Entonces** «Cambiaron los datos de 8 personas»: Hernán RC-IVA 3.263,31 → 5.012,37 (sube 1.749,06, el 13 % de su prima de 13.454,33); Lucía 356,17 → 901,16; Mario 0,00 → 400,11; las demás no cambian porque, aun con la prima, siguen bajo los dos mínimos. «Recalcular» lo anota en el historial

**Escenario 2 · Alternativo · La columna**
- **Dado que** enero recalculado
- **Cuando** se mira «RC-IVA · otros ingresos» de Lucía
- **Entonces** dice 4.192,19 y su fórmula «Prima 2026: 4.192,19. Se paga en su propia planilla; aquí solo suma al neto del RC-IVA»

**Escenario 3 · Excepción · El mes de pago ya se aprobó**
- **Dado que** la prima en borrador con pago en enero, y enero se aprueba antes
- **Cuando** se intenta enviar la prima
- **Entonces** está apagado: «La planilla de sueldos de enero de 2027 ya se aprobó: elija otro mes de pago en «Generar»»

**3 · Relación con otros casos**

CU-REM-17, CU-REM-175, CU-REM-177.

---

## CU-REM-177 · Enviar, aprobar y cuándo se publican las boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-177 | FL-REM-11 | Prima 2026 · «Enviar a aprobación» y «Aprobar» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); la misma cadena que sueldos (Parámetros › Aprobación) |

**Historia de usuario.** **Como** quien aprueba, **quiero** aprobar la prima con la misma cadena que sueldos, **para** que quede congelada.

**Descripción general.** Igual que el aguinaldo (CU-REM-164): «Enviar a aprobación» (apagado si falta un mes o un motivo, o si el mes de pago se aprobó), «Devolver al borrador» con comentario, los pasos de la cadena y los atajos violetas de la demo. Antes de enviar, si cambió algo de la foto, se recalcula sola. Al aprobar el último paso, una ventana con Entran, el porcentaje y el líquido; «la prima de N personas pasa al RC-IVA de la planilla de sueldos de enero de 2027» y **cuándo se publican las boletas**: a mano, ahora o en una fecha. Queda congelada y pasa a «Salidas».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Aprobar**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), la prima en aprobación
- **Cuando** se aprueba eligiendo «Ahora, al aprobar»
- **Entonces** queda «Aprobada», se abre «4 · Salidas», las 102 boletas «Publicadas» y el historial dice «Aprobó la prima: quedó aprobada y congelada · Boletas: se publican ahora · 99 personas pasan al RC-IVA de enero de 2027 como otros ingresos»

**3 · Relación con otros casos**

CU-REM-164, CU-REM-176, CU-REM-178.

---

## CU-REM-178 · Las salidas de la prima y «Presentada en la OVT»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-178 | FL-REM-11 | Prima 2026 › 4 · Salidas | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D5 (A): la OVT fija |

**Historia de usuario.** **Como** quien presenta la prima, **quiero** sacar el archivo de la OVT y las boletas, **para** presentarla y pagarla dentro de los plazos.

**Descripción general.** La barra de filtros arriba (como en sueldos y el aguinaldo). Cinco filas: **La planilla de la prima** (Excel interno, CU-REM-182); **Archivo para la OVT**, al aprobar, **fijo**: las 34 columnas oficiales de «Planillas › Prima», iguales a las del aguinaldo (libro: la F12 de Pío Rico es igual a la F11), con la **fecha y el motivo de retiro** de los retirados, el promedio, los meses trabajados con decimales y, al final, la prima que se paga; si a alguien le falta un dato, se lista abajo y no se descarga; **Boletas** (PDF y «Publicar»); **RC-IVA de enero**, cuántas personas tienen «otros ingresos» y «Ver enero»; y **Presentada en la OVT**, «Dentro de los 30 días del pago», con «Marcar». Sin utilidades no se presenta nada (CU-REM-183).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El archivo de la OVT**
- **Dado que** la prima aprobada (pruebas automáticas)
- **Cuando** se arma el archivo
- **Entonces** 34 columnas; Pablo lleva «30/06/2026» y «1» en fecha y motivo de retiro; Lucía termina en «…, 14500, 11, 10178.76»; Sofía «7.5» meses

**Escenario 2 · Excepción · Falta un motivo**
- **Dado que** un retirado sin motivo
- **Cuando** se mira el archivo de la OVT
- **Entonces** «Faltan datos · 1» y abajo «falta el motivo de retiro: se elige en «Quién entra»»

**Escenario 3 · Positivo · Marcar presentada**
- **Dado que** la prima aprobada
- **Cuando** se toca «Marcar» en «Presentada en la OVT» y se confirma (desde el 13/11 pide confirmar: CU-REM-207)
- **Entonces** queda «Presentada · Marcada el … por …. Ya no se puede reabrir.», el botón dice «Desmarcar» y lo anota el historial

**3 · Relación con otros casos**

CU-REM-165, CU-REM-179, CU-REM-182.

---

## CU-REM-179 · Reabrir la prima mientras no se haya presentado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-179 | FL-REM-11 | Prima 2026 › 4 · Salidas · «Reabrir la prima» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D6 (A) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** reabrir la prima si contabilidad corrige la utilidad, **para** recalcular el porcentaje sin hacer otra planilla.

**Descripción general.** «Reabrir la prima · solo mientras no se haya presentado» pide el motivo. Vuelve al borrador con la foto de hoy, en el paso 1, para cambiar la utilidad; las boletas se retiran hasta que se apruebe de nuevo; la prima sale del RC-IVA del mes de pago hasta entonces. **No se puede** si ya se marcó presentada en la OVT (va una planilla complementaria), si la planilla de sueldos del mes de pago ya se aprobó con esta prima en su RC-IVA, o si ya se generó la segunda prima. El enlace dice el porqué. **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»). **Desde el 15/11:** lo que se corrige es el monto a repartir (CU-REM-212).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Contabilidad corrigió la utilidad**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), la prima 2026 aprobada al 31,54 %
- **Cuando** se reabre con «Contabilidad corrigió la utilidad (prueba)», se cambia la utilidad a 4.000.000, se guarda, se envía y se aprueba
- **Entonces** queda al **100 %**, con 791.299,92 de líquido, y en las salidas aparece «Sobran Bs 207.585,33 de la bolsa» (CU-REM-180)

**Escenario 2 · Excepción · Ya presentada**
- **Dado que** la prima marcada como presentada
- **Cuando** se mira el enlace
- **Entonces** está apagado: «Reabrir la prima · Ya se presentó en la OVT: va una planilla complementaria»

**3 · Relación con otros casos**

CU-REM-151, CU-REM-169, CU-REM-180.

---

## CU-REM-180 · La segunda prima con lo que sobra

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-180 | FL-REM-11 | Prima 2026 › 4 · Salidas · y Segunda prima 2026 | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D1 (A): contradice el tope de un sueldo del art. 57 de la LGT |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** pagar lo que sobra de la bolsa en una segunda prima, **para** repartir todo el 25 %.

**Descripción general.** Si el porcentaje llega al 100 % y sobra bolsa, el paso 1 lo dice («Al aprobar esta prima se pueden pagar en una segunda prima, del X %») y, aprobada la primera, las salidas ofrecen «Generar la segunda prima». Es su propia planilla («Segunda prima 2026», en la lista después de la prima): la misma gente y los mismos retirados y motivos; la bolsa es lo que sobró; el porcentaje = lo que sobró ÷ la suma al 100 %, cortado a dos decimales; su propio mes de pago; los mismos cuatro pasos, la misma cadena, su OVT, sus boletas («Segunda prima 2026» en Mis boletas). Si se paga en el mismo mes que la primera, las dos se suman en «otros ingresos». **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): si lo que sobra se paga.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Generar la segunda**
- **Dado que** los datos de prueba de la prima (ver «Cómo preparar los datos de prueba», punto 4), la prima al 100 % con 4.000.000
- **Cuando** se toca «Generar la segunda prima», se elige enero y se genera
- **Entonces** «Reparte lo que sobró de la prima 2026: Bs 207.585,33. … ÷ Bs 792.414,67 al 100 % = **26,19 %** para todos»; el mes de pago empieza vacío

**Escenario 2 · Positivo · La boleta de Sofía**
- **Dado que** la segunda prima aprobada
- **Cuando** se abre su boleta
- **Entonces** «Segunda prima 2026 · 818,44», RC-IVA (13 %) 106,40, líquido **712,04**, «Tiempo en la gestión: 7 meses y 15 días»

**Escenario 3 · Alternativo · Los números del HTML**
- **Dado que** con 2.000.000 (pruebas automáticas)
- **Cuando** se calcula la segunda
- **Entonces** sobran 173.561,47 y el porcentaje es **53,16 %**; la de Lucía, 7.065,85

**3 · Relación con otros casos**

CU-REM-170, CU-REM-179.

---

## CU-REM-181 · La boleta de la prima y Mis boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-181 | FL-REM-11 | Prima 2026 › 4 · Salidas · «Ver» y Mi espacio › Mis boletas | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12) |

**Historia de usuario.** **Como** colaborador, **quiero** ver mi boleta de la prima, **para** saber cuánto cobro y cómo se calculó.

**Descripción general.** La misma boleta que sueldos: «Prima 2026» (o «Segunda prima 2026»), código PR-2026-…; el **tiempo en la gestión** en vez de la antigüedad; una línea de ingreso con su detalle («promedio 5.000,00 × 7,5 ÷ 12 = 3.125,00 al 100 % × 31,54 %»); el RC-IVA (13 %) si se retuvo, con el saldo a favor usado; y, para quien sigue trabajando, la nota «El RC-IVA de esta prima se calcula en la planilla de sueldos de enero.». En Mis boletas aparece junto a las de sueldo y aguinaldo, con «Prima · publicada el …»; al abrirla se marca vista.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ver una boleta**
- **Dado que** la prima aprobada
- **Cuando** en las salidas se toca «Ver» en la fila de Sofía
- **Entonces** la boleta con los montos de CU-REM-175 y el líquido en letras

**Escenario 2 · Positivo · La nota de quien sigue**
- **Dado que** lo mismo
- **Cuando** se ve la de Lucía
- **Entonces** no tiene descuentos y dice «El RC-IVA de esta prima se calcula en la planilla de sueldos de enero.»

**3 · Relación con otros casos**

CU-REM-166, CU-REM-177.

---

## CU-REM-182 · La planilla interna con columnas a elegir (prima y aguinaldo)

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-182 | FL-REM-11 | Prima 2026 › 4 · Salidas y Aguinaldo 2026 › 3 · Salidas · «Elegir columnas y descargar» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); D5 (A): la OVT fija, el Excel interno a elegir y recordado por la empresa; también en el aguinaldo. Fabiola, 31/10: carnet, nombre, cargo, fecha de ingreso y de retiro, «con opción de personalizar» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** sumar a la planilla interna las columnas que use mi empresa, **para** no armarla a mano cada año.

**Descripción general.** «Elegir columnas y descargar» abre una ventana: **«Siempre:»** las indispensables (en la prima: Carnet · Nombre · Cargo · Ingreso · Retiro · Promedio · Tiempo (meses) · Al 100 % · Prima · RC-IVA · Líquido pagable; en el aguinaldo, sus 15 de siempre) y casillas para sumar: código de colaborador, tipo de trabajador (no en el aguinaldo, que ya lo trae), regional, sucursal, centro de trabajo, unidad de negocio, unidad organizacional (área), sucursal ante el Ministerio y banco y número de cuenta. Solo datos que ya existen: el centro de costo no está en la ficha. Se baja en Excel, PDF o separado por comas, con lo que muestran los filtros. **Souly recuerda la elección** de la empresa por tipo de planilla: la próxima vez vienen marcadas. La hoja en pantalla no cambia. El archivo de la OVT no tiene opciones. **A validar con Fabiola** (Israel: «existe, Souly lo hace así, falta Fabi»): qué columnas son indispensables y si su empresa la presenta a alguien más.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Sumar sucursal y área**
- **Dado que** la prima aprobada
- **Cuando** se marcan «Sucursal» y «Unidad organizacional (área)» y se baja en Excel
- **Entonces** el archivo trae las 12 columnas de siempre y, al final, «Sucursal» y «Unidad organizacional (área)»; el historial dice «Descargó la planilla de la prima (Excel) · Con 2 columnas elegidas»

**Escenario 2 · Alternativo · La próxima vez**
- **Dado que** lo mismo
- **Cuando** se vuelve a abrir la ventana
- **Entonces** «Sucursal» y «Unidad organizacional (área)» ya vienen marcadas

**Escenario 3 · Alternativo · El aguinaldo**
- **Dado que** el aguinaldo 2026
- **Cuando** se abre «Elegir columnas y descargar»
- **Entonces** «Siempre:» con sus 15 columnas, sin la casilla «Tipo de trabajador»; su elección se guarda aparte de la de la prima

**3 · Relación con otros casos**

CU-REM-165, CU-REM-178.

---

## CU-REM-183 · La configuración de la prima y la gestión sin utilidades

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-183 | FL-REM-11 | Pagos anuales › Prima › Configuración · y Prima 2026 › 1 · Generar · «No hubo utilidades en la gestión» | Construido · versión `f0b0b1e` · probado en Brave el 10/11 | HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3 (10/11/2026) y la revisión con Fabiola del 31/10 (sesión 12); Configuración solo con el cierre de la gestión; Fabiola, 31/10: sin utilidades «no presentas nada» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** definir el cierre de la gestión una vez y registrar los años sin utilidades, **para** que Souly sepa qué meses promediar y quede constancia.

**Descripción general.** La Configuración vive en la sección de la prima y tiene **un solo dato: el cierre de la gestión** (Diciembre de fábrica; Marzo, Junio o Septiembre según el rubro), que define la gestión y los meses del promedio. El cambio pide confirmar con su efecto, queda en el historial y se puede deshacer. Lo demás se elige al generar (D4b) o es regla fija (el mes en que no trabajaba). En el paso 1, «No hubo utilidades en la gestión» registra la gestión como «Sin utilidades»: no hay prima ni nada que presentar a la OVT. **Desde el 15/11:** el cierre puede ser cualquier mes, con «Otro mes» (CU-REM-213).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Cambiar el cierre**
- **Dado que** la configuración de fábrica
- **Cuando** se cambia a «Junio» y se guarda
- **Entonces** el valor dice «Junio · de fábrica: diciembre», el aviso «Cierre de la gestión: guardado» con «Deshacer» y el historial «Cierre de la gestión · Diciembre → Junio»; la próxima prima se calcula del 01/07 al 30/06, con abril, mayo y junio

**Escenario 2 · Positivo · Sin utilidades**
- **Dado que** la prima 2026 sin generar
- **Cuando** en el paso 1 se toca «No hubo utilidades en la gestión»
- **Entonces** la lista muestra «Prima 2026 · Sin utilidades · No hubo prima: no se presenta nada a la OVT» con utilidad 0,00

**3 · Relación con otros casos**

CU-REM-162, CU-REM-169.

---

---

# Ajustes del 11/11/2026 · lo que falta resolver y el error de dedo

## CU-REM-184 · El número de pendientes en el menú

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-184 | FL-REM-7 | Menú de Remuneración › Descuentos | Construido · versión `ba8d03b` · probado en Brave el 11/11 | HTML «Descuentos · Los pendientes y cómo verlos · Para decidir» v1 (11/11/2026): P1 = A, P2 = solo lo que deja algo sin descontar |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver en el menú si en Descuentos falta resolver algo, **para** no enterarme recién en la planilla.

**Descripción general.** «Por resolver» es solo lo que hace que algo **no se descuente o salga en 0** en el mes de referencia (el de la planilla abierta): la autorización firmada que falta, los montos variables sin cargar o sin aceptar, los préstamos y los anticipos por aprobar y la quincena sin marcar como pagada. «Pasa el tope» no cuenta: es un aviso. El menú muestra un número **ámbar** en «Descuentos» (la suma) y en cada pantalla (Catálogo, Carga mensual, Préstamos, Anticipos); con el menú plegado, un punto ámbar. Cuenta pendientes, no personas repetidas: una autorización por persona y descuento; un descuento variable con N montos cuenta uno. Sale del mismo cálculo que la planilla. Fuera de Remuneración no aparece. Al resolver, el número baja en el acto, en todas las pantallas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · La demo**
- **Dado que** la demo con diciembre de 2026 en borrador y a Andrés Montenegro le falta la autorización del seguro
- **Cuando** se abre cualquier pantalla de Remuneración
- **Entonces** «Descuentos» muestra 1 y «Catálogo de descuentos» 1; las otras, nada

**Escenario 2 · Alternativo · Varios pendientes**
- **Dado que** además, un préstamo por aprobar (Rubén), un anticipo esperando (Daniela, Bs 800) y la quincena de diciembre sin marcar
- **Cuando** se mira el menú
- **Entonces** «Descuentos» 4: Catálogo 1, Préstamos 1, Anticipos 2

**Escenario 3 · Excepción · Fuera de Remuneración**
- **Dado que** lo mismo
- **Cuando** se abre Gestión de personas
- **Entonces** el menú no muestra ningún número

**3 · Relación con otros casos**

CU-REM-185, CU-REM-186.

---

## CU-REM-185 · La franja «Por resolver» de cada pantalla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-185 | FL-REM-7 | Descuentos › Catálogo, Carga mensual, Préstamos y Anticipos | Construido · versión `ba8d03b` · probado en Brave el 11/11 | HTML «Descuentos · Los pendientes y cómo verlos · Para decidir» v1 (11/11/2026): P1 = A, P2 = solo lo que deja algo sin descontar |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver arriba de cada pantalla lo que falta resolver ahí, con un botón, **para** arreglarlo sin buscar dónde.

**Descripción general.** Arriba de cada pantalla, si hay algo: «N Por resolver en diciembre de 2026 · Hasta resolverlo, algo no se descuenta o sale en 0», y una fila por pendiente con quién, qué falta, qué pasa si no se resuelve y su botón. **Catálogo:** las autorizaciones, con «Adjuntar» (CU-REM-186), y en la fila del descuento «N sin autorización» en ámbar. **Carga mensual** (solo la de descuentos y en el mes de referencia): «Atrasos tiene 2 montos sin cargar o sin aceptar» con «Cargar →», que abre la carga de ese descuento. **Préstamos:** «tiene un préstamo de Bs X por aprobar» con «Revisar →», al préstamo. **Anticipos:** el anticipo esperando con «Revisar →» (a Puntuales, filtrado en «Esperando aprobación») y la quincena con «Ver la quincena →» (lleva hasta «Marcar como pagada»). Las primeras 5 y «Ver los N». Sin pendientes, la franja no aparece.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Préstamos**
- **Dado que** Rubén tiene un préstamo de Bs 3.000 por aprobar
- **Cuando** se abre Préstamos
- **Entonces** «1 Por resolver en diciembre de 2026 · Rubén Condori Mamani tiene un préstamo de Bs 3.000,00 por aprobar · No se descuenta hasta que se apruebe · Revisar»

**Escenario 2 · Positivo · Anticipos**
- **Dado que** Daniela pidió Bs 800 el 10/12 y la quincena de diciembre no está marcada
- **Cuando** se abre Anticipos y se toca «Revisar» en la fila de Daniela
- **Entonces** la franja tiene 2 filas; «Revisar» abre Puntuales con «Esperando aprobación 1» y la fila de Daniela

**Escenario 3 · Alternativo · El editor del descuento**
- **Dado que** al seguro le falta 1 autorización
- **Cuando** se abre el descuento
- **Entonces** en «4 · Respaldo» dice «falta 1» en ámbar (antes verde), el aviso «Falta 1 autorización de las 4. Mientras falte, a esa persona no se le descuenta.» y el panel «Pide autorización firmada · falta 1»

**Escenario 4 · Excepción · Carga de bonos**
- **Dado que** lo mismo
- **Cuando** se abre Bonos › Carga mensual
- **Entonces** no aparece la franja de descuentos

**3 · Relación con otros casos**

CU-REM-184, CU-REM-186, CU-REM-69.

---

## CU-REM-186 · Adjuntar la autorización sin salir del catálogo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-186 | FL-REM-7 | Descuentos › Catálogo de descuentos · «Por resolver» · «Adjuntar» | Construido · versión `ba8d03b` · probado en Brave el 11/11 | HTML «Descuentos · Los pendientes y cómo verlos · Para decidir» v1 (11/11/2026): P1 = A, P2 = solo lo que deja algo sin descontar |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** subir la autorización que falta desde el aviso, **para** no tener que abrir el formulario del descuento.

**Descripción general.** «Adjuntar» abre una ventana: «Autorización de Andrés Montenegro Lagos · Para descontarle el «Seguro de salud privado (50 %)», Bs 150,00 al mes, hace falta su autorización firmada.», un recuadro para arrastrar el archivo o elegirlo (PDF, imagen o Word) y «Guardar», que se enciende con el archivo. Al guardar: queda en el descuento como si se hubiera adjuntado en su formulario, la fila sale de la franja, el número del menú baja y el aviso dice «Autorización de … guardada: desde ahora se le descuenta» con «Deshacer». La planilla en borrador avisa que cambió algo y se toma al recalcular, como cualquier dato.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Adjuntar**
- **Dado que** a Andrés le falta la autorización
- **Cuando** se toca «Adjuntar», se elige un PDF y «Guardar»
- **Entonces** la franja y los números del menú desaparecen; el seguro pasa de 450,00 a 600,00 y «se descuentan en diciembre» de Bs 3.490,00 a 3.640,00

**Escenario 2 · Alternativo · Deshacer**
- **Dado que** se acaba de guardar
- **Cuando** se toca «Deshacer» en el aviso
- **Entonces** vuelve la franja con Andrés, el número del menú y los 450,00; el aviso dice «Cambio deshecho»

**Escenario 3 · Excepción · Sin archivo**
- **Dado que** la ventana abierta
- **Cuando** no se elige archivo
- **Entonces** «Guardar» está apagado

**3 · Relación con otros casos**

CU-REM-185, CU-REM-187.

---

## CU-REM-187 · «Resolver →» desde las observaciones de la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-187 | FL-REM-7 | Planilla del mes › 3 · Revisar y aprobar · panel de observaciones | Construido · versión `ba8d03b` · probado en Brave el 11/11 | HTML «Descuentos · Los pendientes y cómo verlos · Para decidir» v1 (11/11/2026): P1 = A, P2 = solo lo que deja algo sin descontar |

**Historia de usuario.** **Como** quien revisa la planilla, **quiero** ir desde la observación al lugar donde se arregla, **para** no adivinar dónde está.

**Descripción general.** En el panel de observaciones, al lado de «Ver en la hoja», «Resolver →» (en borrador) en dos tipos: **Sin autorización de un descuento** → Catálogo de descuentos, donde está la franja con «Adjuntar»; **Bonos o descuentos variables pendientes** → la carga mensual de descuentos o, si solo faltan bonos, la de bonos. La observación de la autorización nombra el descuento: ««Seguro de salud privado (50 %)»: a esas personas no se les descuenta hasta adjuntarla». Los demás tipos siguen como estaban.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ir a resolver**
- **Dado que** la planilla de diciembre en borrador con la observación de Andrés
- **Cuando** se abre «2 observaciones» y se toca «Resolver →»
- **Entonces** se abre el catálogo con la franja «Por resolver» y Andrés

**Escenario 2 · Excepción · Planilla en aprobación o aprobada**
- **Dado que** la planilla ya enviada
- **Cuando** se abre el panel
- **Entonces** no aparece «Resolver →»: solo «Ver en la hoja»

**3 · Relación con otros casos**

CU-REM-186, CU-REM-21.

---

---

## CU-REM-189 · El respaldo firmado, protegido del error de dedo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-189 | FL-REM-7 | Descuentos › un descuento › 4 · Respaldo | Construido · versión `0bc9d83` · probado en Brave el 11/11 | Comentario de Israel del 11/11/2026: «no crees que es muy fácil de desactivar. Hay que tener cuidado con el error de dedo»; memoria «Proteger del error de dedo» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que apagar el respaldo o quitar una autorización me pida confirmar y se pueda deshacer, **para** no descontarle a alguien sin su firma por un clic de más.

**Descripción general.** Apagar «Pide respaldo firmado» abre «¿Dejar de pedir la autorización firmada?»: desde la próxima planilla se descuenta el monto a todas las personas del descuento, **también a quien no la firmó**, con sus nombres; las autorizaciones adjuntas se guardan. El botón marcado es «Seguir pidiéndola» (Enter o Escape no lo apagan); «Dejar de pedirla» en rojo. Encenderlo no pide confirmar: protege. «Quitar» una autorización adjunta abre «¿Quitar la autorización de …?»: desde la próxima planilla no se le descuenta. En los dos casos el cambio corre al tocar «Guardar cambios». El historial del descuento dice qué cambió y a quién afecta. Al guardar cualquier cambio de un descuento, el catálogo avisa qué se guardó y ofrece «Deshacer»; deshacer deja el descuento como estaba y anota las dos cosas en el historial. **A validar con Fabiola:** si la ley deja descontar un seguro privado sin la autorización firmada; si no, el interruptor no debería poder apagarse mientras falte alguna firma.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Apagar con confirmación**
- **Dado que** el «Seguro de salud privado (50 %)» pide autorización y a Andrés Montenegro le falta
- **Cuando** se apaga el interruptor, se confirma «Dejar de pedirla» y se guarda
- **Entonces** la ventana decía «se les descuentan Bs 150,00 a las 4 personas de este descuento, también a quien no la firmó: Andrés Montenegro Lagos»; el catálogo avisa «dejó de pedir la autorización firmada» con «Deshacer»; el número del menú desaparece; el historial: «Dejó de pedir la autorización firmada · Andrés Montenegro Lagos pasa a descontarse sin autorización»

**Escenario 2 · Excepción · Un Enter apurado**
- **Dado que** la ventana de confirmación abierta
- **Cuando** se toca Enter
- **Entonces** se cierra y el interruptor sigue encendido

**Escenario 3 · Alternativo · Deshacer**
- **Dado que** se acaba de guardar el cambio del escenario 1
- **Cuando** se toca «Deshacer» en el aviso
- **Entonces** vuelve a pedir la autorización, vuelven la franja «Por resolver» y el número del menú, y el historial guarda «Deshizo el cambio: …» junto con el cambio

**Escenario 4 · Positivo · Quitar una autorización**
- **Dado que** Hernán Salazar tiene su autorización adjunta
- **Cuando** se toca «Quitar», se confirma «Quitarla» y se guarda
- **Entonces** la ventana decía «Desde la próxima planilla no se le descuentan los Bs 150,00 hasta que se adjunte otra»; el menú pasa a 2; el historial: «Quitó una autorización · Quitó la autorización de Hernán Salazar Vargas»

**3 · Relación con otros casos**

CU-REM-185, CU-REM-186, CU-REM-58.

---

## CU-REM-190 · Desactivar o activar un bono o un descuento pide confirmar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-190 | FL-REM-7 | Un bono o un descuento › «Desactivar» / «Activarlo de nuevo» | Construido · versión `a650d9f` · probado en Brave el 11/11 | Israel, 11/11/2026: «desactivar cosas importantes como eso debe haber confirmación e histórico» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que desactivar un bono o un descuento me diga a quién afecta y se pueda deshacer, **para** no dejar de pagar o de descontar a todos por un clic.

**Descripción general.** «Desactivar el descuento» (o «el bono») abre «¿Desactivar «…»?»: desde la próxima planilla no se le descuenta a nadie (o deja de pagarse) a N personas, con el monto si es fijo; las planillas aprobadas no cambian y se puede activar de nuevo. Marcado «Dejarlo activo»; «Desactivar» en rojo. «Activarlo de nuevo» también pide confirmar, con «se les vuelve a descontar» (o «vuelve a pagarse»). Si había cambios sin guardar en la pantalla, lo avisa: se descartan. El historial anota el cambio con su detalle y, al volver al catálogo, el aviso ofrece «Deshacer»; deshacer queda en el historial junto con el cambio. Guardar un bono también ofrece «Deshacer», como un descuento (CU-REM-189).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Desactivar un descuento**
- **Dado que** el «Seguro de salud privado (50 %)» activo, para 4 personas
- **Cuando** se toca «Desactivar el descuento» y se confirma
- **Entonces** la ventana decía «Desde la próxima planilla no se le descuenta a nadie: 4 personas, Bs 150,00 a cada una»; queda desactivado; el historial: «Desactivó el descuento · Deja de descontarse a 4 personas desde la próxima planilla»; el catálogo avisa con «Deshacer» y el número de «Por resolver» desaparece

**Escenario 2 · Alternativo · Deshacer**
- **Dado que** se acaba de desactivar
- **Cuando** se toca «Deshacer»
- **Entonces** vuelve a estar activo y el historial guarda «Desactivó el descuento» y «Deshizo el cambio: desactivó el descuento»

**Escenario 3 · Positivo · Un bono**
- **Dado que** un bono fijo de Bs 200 para 2 personas
- **Cuando** se toca «Desactivar el bono» y se confirma
- **Entonces** la ventana decía «deja de pagarse a 2 personas, Bs 200,00 a cada una»; el historial «Desactivó el bono · Deja de pagarse a 2 personas desde la próxima planilla»; «Deshacer» lo vuelve a activar

**Escenario 4 · Excepción · Sin querer**
- **Dado que** la ventana abierta
- **Cuando** se toca Enter o Escape
- **Entonces** se cierra y no cambia nada

**3 · Relación con otros casos**

CU-REM-189, CU-REM-45.

---

## CU-REM-191 · Salir del editor sin perder los cambios

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-191 | FL-REM-7 | Un bono o un descuento › «Volver al catálogo» / «Descartar los cambios» | Construido · versión `acfd949` · probado en Brave el 11/11 | Pregunta de Israel del 11/11/2026 sobre «Descartar» y la regla «Proteger del error de dedo» |

**Historia de usuario.** **Como** quien edita un bono o un descuento, **quiero** que salir no me borre los cambios de un clic, **para** no perder trabajo por tocar el botón equivocado.

**Descripción general.** Debajo de «Guardar cambios»: sin cambios, **«Volver al catálogo»**; con cambios, **«Descartar los cambios»**, que abre el mismo aviso que al irse por el menú: «Cambios sin guardar · Cambió este descuento y todavía no lo guardó. ¿Qué quiere hacer?» con «Guardar y salir», «Salir sin guardar» y «Seguir editando» (marcado de entrada). «Guardar y salir» guarda como «Guardar cambios» (antes, en bonos y descuentos, salía sin guardar); si falta algo para guardar, se queda en la pantalla.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Sin cambios**
- **Dado que** se abre el «Seguro de salud privado (50 %)» sin tocar nada
- **Cuando** se mira el panel
- **Entonces** el botón dice «Volver al catálogo» y vuelve sin preguntar

**Escenario 2 · Excepción · Un Enter apurado**
- **Dado que** el monto cambiado de 150 a 160
- **Cuando** se toca «Descartar los cambios» y Enter
- **Entonces** el aviso se cierra y se sigue editando con 160

**Escenario 3 · Positivo · Guardar y salir**
- **Dado que** lo mismo
- **Cuando** se elige «Guardar y salir»
- **Entonces** el descuento queda en Bs 160, el historial dice «Editó el descuento» y se vuelve al catálogo

**Escenario 4 · Alternativo · Salir sin guardar**
- **Dado que** el monto cambiado a 170
- **Cuando** se elige «Salir sin guardar»
- **Entonces** se vuelve al catálogo y el descuento sigue en Bs 160

**3 · Relación con otros casos**

CU-REM-189, CU-REM-190.

---

## CU-REM-192 · Solo mirando, no hay nada que guardar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-192 | FL-REM-7 | Un bono o un descuento › el panel «Así está / Así queda» | Construido · versión `bb08cf7` · probado en Brave el 11/11 | Israel, 11/11/2026: «si entro y solo estoy viendo y no editando no debería decir guardar cambios» |

**Historia de usuario.** **Como** quien revisa un bono o un descuento, **quiero** que la pantalla diga si hay algo por guardar, **para** no guardar sin querer ni dejar un «Editó» vacío en el historial.

**Descripción general.** Hay cambios solo si se tocó algo y no quedó igual que lo guardado. **Sin cambios:** el panel se llama «Así está», el botón principal dice «Sin cambios» (apagado), el de abajo «Volver al catálogo» y la nota «Está como se guardó. Cuando cambie algo, se guarda desde aquí.» **Con cambios:** «Así queda», «Guardar cambios», «Descartar los cambios» y «Listo para guardar…». Guardar sin cambios no anota nada en el historial. Un bono o descuento nuevo sigue con «Guardar descuento» / «Guardar bono».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Solo mirando**
- **Dado que** se abre el «Seguro de salud privado (50 %)»
- **Cuando** no se toca nada
- **Entonces** «Así está», «Sin cambios» apagado y «Volver al catálogo»

**Escenario 2 · Alternativo · Cambiar y volver a dejarlo igual**
- **Dado que** se cambia el monto de 150 a 160
- **Cuando** se vuelve a escribir 150
- **Entonces** con 160 decía «Guardar cambios» y «Descartar los cambios»; con 150 vuelve a «Sin cambios» y «Volver al catálogo», sin aviso al salir

**Escenario 3 · Positivo · Uno nuevo**
- **Dado que** «Nuevo descuento»
- **Cuando** se abre
- **Entonces** el panel dice «Así queda» y el botón «Guardar descuento», apagado hasta que tenga nombre

**3 · Relación con otros casos**

CU-REM-191.

---

# FL-REM-12 · Retroactivo (Pagos anuales)

## CU-REM-193 · El retroactivo de una gestión y los meses que se deben

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-193 | FL-REM-12 | Pagos anuales › Retroactivo | Construido · versión `991657e` · probado en Brave el 13/11 | Revisión con Fabiola del 31/10 (sesión 13), análisis del 01/11 y decisiones de Israel del 12/11 y 13/11 (HTML «Retroactivo · Sus decisiones y lo que falta») |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver de un vistazo qué meses se deben del decreto y si ya puedo generar el retroactivo, **para** no calcularlo sobre meses que todavía no se cerraron.

**Descripción general.** Una planilla de retroactivo **por gestión**, de toda la empresa, cuando el decreto del incremento salarial sube el salario mínimo y el haber básico con efecto hacia atrás. En el inicio: las pestañas «Sueldos · Aguinaldo · Prima · Retroactivo», el año (propone el que corresponde según las planillas aprobadas) con su estado, «Cargar el decreto de 2026» o «Abrir el retroactivo 2026», y **los meses que se deben** con su estado: **aprobada** (planilla de sueldos aprobada, con cuántas personas), **abierta** («Ir a la planilla»), **falta** (después del primer mes en Souly sin planilla) o **de antes de Souly** (su haber se sube por Excel). Si un mes está abierto o falta, se avisa abajo y no se puede generar. De fábrica rige desde enero y se paga con el haber nuevo desde mayo; se cambia al cargar el decreto. Si hay personas sin el incremento (CU-REM-194), lo dice con «Ver». Abajo, la tabla de los retroactivos ya generados.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Todo de antes de Souly**
- **Dado que** la demo empieza en octubre de 2026
- **Cuando** se elige 2026
- **Entonces** enero a abril dicen «De antes de Souly: el haber de ese mes se sube en Excel al cargar el decreto» y se puede cargar el decreto

**Escenario 2 · Excepción · Faltan planillas**
- **Dado que** la misma demo
- **Cuando** se elige 2027
- **Entonces** los cuatro meses dicen «Falta la planilla de sueldos: se genera y se aprueba en Planillas» y abajo «Falta la planilla de sueldos de enero de 2027: el retroactivo se calcula sobre lo que se pagó»

**3 · Relación con otros casos**

CU-REM-195, CU-REM-196, CU-REM-157.

---

## CU-REM-194 · Quién recibe el incremento del haber (Configuración)

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-194 | FL-REM-12 | Pagos anuales › Retroactivo › Configuración | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | Decisión D3 de Israel (13/11/2026): «en la sección de retroactivo puede hacer una sección de configuración donde ahí puedo seleccionar quienes tendrán retroactivo» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** marcar una vez que los gerentes y directores no reciben el incremento del haber, **para** que Souly lo recuerde todos los años y no tener que acordarme en cada decreto.

**Descripción general.** El decreto no obliga a subir el haber de presidentes, directores, gerentes y subgerentes. **Qué sube con el decreto:** haber básico y bono de antigüedad (lo que obliga la ley; lo demás, más adelante). **Quién recibe el incremento:** todas las personas activas, **marcadas de fábrica**; se desmarcan de a una o por grupo (búsqueda y filtros de Organización y cargo → «Quitarles el incremento» / «Darles el incremento», apagados si no cambiarían a nadie). Los cambios quedan **sin guardar** (fila en naranja, «Sin guardar», barra «N cambios sin guardar» con «Descartar» y «Guardar»). Guardar pide confirmar con los nombres y el efecto («En el próximo retroactivo cobran solo la diferencia del bono de antigüedad»), queda en el historial y se puede deshacer. Quien no recibe el incremento **igual cobra la diferencia del bono de antigüedad**, porque sale del salario mínimo. Los retroactivos en borrador lo toman al recalcular; los aprobados no cambian. Es **un solo dato**: cuando la ficha tenga el campo «¿Recibe el incremento del decreto?», se verá en los dos lados (aviso a desarrollo pendiente).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los gerentes, por grupo**
- **Dado que** la empresa grande de ejemplo
- **Cuando** se busca «gerente», se toca «Quitarles el incremento», se vuelve a marcar a Óscar Ticona y se guarda
- **Entonces** la barra decía «3 cambios sin guardar»; la ventana nombra a Hernán Salazar, Lucía Fernández y Andrés Montenegro; queda «3 de 100 sin el incremento», el historial y el aviso «Guardado: 3 cambios · Deshacer»

**Escenario 2 · Alternativo · El filtro**
- **Dado que** la misma pantalla
- **Cuando** se abre «Filtros»
- **Entonces** muestra solo Organización y cargo (sin «Para sacar los archivos», que es de las salidas)

**Escenario 3 · Excepción · Salir sin guardar**
- **Dado que** una persona desmarcada sin guardar
- **Cuando** se va a otra pantalla
- **Entonces** el cambio se pierde sin aviso (igual que en el resto de la app: pendiente general)

**3 · Relación con otros casos**

CU-REM-197, CU-REM-198, CU-REM-190.

---

## CU-REM-195 · Cargar el decreto

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-195 | FL-REM-12 | Retroactivo 2026 › 1 · Cargar el decreto | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | D1 (A) de Israel, 12/11/2026: solo los montos y las fechas que mueven el cálculo |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** cargar del decreto solo lo que mueve el cálculo y ver enseguida cuánto cuesta, **para** generar el retroactivo sin errores de dedo.

**Descripción general.** Campos: **salario mínimo nuevo**, **incremento al haber básico (%)**, **rige desde** (mes), **se paga con el haber nuevo desde** (la primera planilla que ya sale con el haber nuevo; debajo, «Se deben N meses: …»), **fecha límite de pago** (opcional), **quién entra** (CU-REM-197) y **mes en que se paga** (solo planillas de sueldos abiertas; si no hay, «Ir a Planillas»). El número y la fecha del decreto no se piden. **Avisos al lado de cada campo:** mínimo en cero o negativo («Tiene que ser mayor a cero»); porcentaje negativo; porcentaje de más de 30 % («Revise el porcentaje…», no bloquea); «se paga desde» antes de «rige desde» («Tiene que ser después de «rige desde»»); si el mínimo no coincide con el de Parámetros desde ese mes, «Cárguelo en Parámetros». Debajo: quién no recibe el incremento (CU-REM-194), los meses de antes de Souly (CU-REM-196) y el resumen **Entran · El retroactivo de todos · Líquido pagable**. Lo cargado se guarda mientras se va a Planillas a abrir el mes de pago.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Errores de dedo**
- **Dado que** el decreto de 2026 sin generar
- **Cuando** se escribe −100 de mínimo, 150 %, rige noviembre y se paga desde septiembre
- **Entonces** «Tiene que ser mayor a cero» en rojo, «Revise el porcentaje: 150 % es mucho más de lo que suele subir un decreto» en naranja y «Tiene que ser después de «rige desde»» en rojo; «Generar» apagado

**Escenario 2 · Positivo · El decreto de prueba**
- **Dado que** enero de 2027 generado en Planillas
- **Cuando** se carga mínimo 3.500, 5 %, rige septiembre de 2026, se paga desde enero de 2027, límite 31/03/2027, todos los de la gestión, mes de pago enero de 2027
- **Entonces** «Se deben 4 meses: septiembre, octubre, noviembre, diciembre» y el aviso «En Parámetros, el mínimo desde enero de 2027 es 3.300,00. Cárguelo en Parámetros…»

**3 · Relación con otros casos**

CU-REM-193, CU-REM-196, CU-REM-197.

---

## CU-REM-196 · Los meses de antes de Souly y a quién le falta un mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-196 | FL-REM-12 | Retroactivo 2026 › 1 · «Los meses de antes de Souly» | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | Igual que en el aguinaldo y la prima (CU-REM-158) |

**Historia de usuario.** **Como** empresa que empezó a usar Souly a mitad de año, **quiero** subir en Excel el haber básico de los meses de antes, **para** que el retroactivo cubra todo el período del decreto.

**Descripción general.** Si un mes que se debe es de antes de Souly, se sube el **haber básico** de cada persona por carnet en un Excel («Subir Excel», luego «Cambiar»). Los días salen de la fecha de ingreso y de retiro; el bono de antigüedad, del tramo y de la ficha. Mientras a alguien le falte un mes, **su retroactivo cuenta 0** y el resumen lo dice: «A 99 les falta algún mes: cuentan 0 hasta completarlo» y «El retroactivo, hasta ahora». En la demo, «Demo · llenar con el haber de la ficha».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Falta septiembre**
- **Dado que** el decreto de prueba (CU-REM-195) sin el Excel
- **Cuando** se mira el resumen
- **Entonces** «septiembre: el haber básico de cada persona. A 99 les falta algún mes», el retroactivo hasta ahora es 962,67 (solo Ximena, que entró en octubre)

**Escenario 2 · Positivo · Completo**
- **Dado que** lo mismo
- **Cuando** se toca «Demo · llenar con el haber de la ficha»
- **Entonces** «Ya están todos»; entran 98, no entran 2; retroactivo 52.044,67 (haber 49.836,67 · bono de antigüedad 2.208,00); líquido 45.494,47

**3 · Relación con otros casos**

CU-REM-158, CU-REM-195.

---

## CU-REM-197 · Quién entra en el retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-197 | FL-REM-12 | Retroactivo 2026 › 2 · Quién entra | Construido · versión `991657e` · probado en Brave el 13/11 | D2 (A) de Israel, 12/11/2026: se elige al cargar el decreto. **A validar con Fabiola** |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** elegir en cada decreto si entran todos los que trabajaron o solo los de la planilla de diciembre anterior, **para** seguir lo que diga la reglamentación de ese año.

**Descripción general.** Dos opciones al cargar el decreto: **«Todos los que trabajaron en esos meses»** (de fábrica, la reglamentación de hoy: entra también quien entró en el año) y **«Solo los de la planilla de diciembre anterior»** (como de 2018 a 2023; la de diciembre de Souly si está aprobada, si no, por la ficha). Entra también **quien ya se retiró**, por los meses que trabajó. En el paso 2, «Entran / No entran» con el motivo de cada uno: no estaba en diciembre; no recibe el incremento y no tiene bono de antigüedad; no se le debe nada; no tiene ningún mes en Souly; falta la fecha de ingreso. **Desde el 15/11:** quien ya trabajaba y no figura frena el envío (CU-REM-211), y en «Incremento del haber» se marca quien ya recibió uno mayor desde un mes (CU-REM-217).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los que no entran**
- **Dado que** el retroactivo de prueba generado
- **Cuando** se toca «No entran 2»
- **Entonces** Lucía Fernández y Andrés Montenegro: «No recibe el incremento del haber y no tiene bono de antigüedad: no se le debe nada»

**Escenario 2 · Alternativo · Solo diciembre anterior**
- **Dado que** el mismo decreto
- **Cuando** se elige «Solo los de la planilla de diciembre anterior»
- **Entonces** entran 97 y no entran 3: sale Ximena (entró el 15/10/2026); el retroactivo baja a 50.568,67, justo sus 962,67

**3 · Relación con otros casos**

CU-REM-194, CU-REM-195.

---

## CU-REM-198 · El cálculo de cada persona, mes por mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-198 | FL-REM-12 | Retroactivo 2026 › 3 · Revisar y aprobar · tocar una fila | Construido · versión `991657e` · probado en Brave el 13/11 contra un cálculo independiente de las 98 personas | Análisis del 01/11 con los casos de Fabiola (Mario, Fernando, Valeria, Lucía, Natalia, Gabriel); D4: solo haber y bono de antigüedad |

**Historia de usuario.** **Como** quien revisa el retroactivo, **quiero** ver el cálculo de cada persona mes por mes, **para** explicarle a cualquiera de dónde sale su monto.

**Descripción general.** Cada mes se calcula sobre **lo que se pagó**: el haber, los días y el % de bono de la planilla de sueldos aprobada de ese mes (o del Excel, si es de antes de Souly). **Haber nuevo:** el mayor entre el haber + el porcentaje y el mínimo nuevo; sin incremento, el mayor entre su haber y el mínimo nuevo («nadie puede ganar menos del mínimo»). **Diferencia del haber:** (haber nuevo − haber) ÷ días del mes × días trabajados. **Diferencia del bono de antigüedad:** (mínimo nuevo − mínimo de ese mes) × multiplicador × % de su bono. Si alguien no figura en una planilla aprobada aunque ya trabajaba, ese mes no cuenta y queda una observación. La hoja: haber antes y nuevo, meses, diferencia del haber, del bono, retroactivo, Gestora y Solidario, RC-IVA y líquido; al tocar una fila, la tabla mes por mes con el origen («del Excel», «Ya se había retirado») y los pasos con números. Supuesto: el incremento se calcula sobre el haber de **cada mes** (falta que Fabiola lo confirme). **Desde el 15/11:** el mes del retiro cuenta por sus días con el haber de la ficha (CU-REM-216); desde el mes en que ya recibió un incremento mayor, solo la diferencia del bono (CU-REM-217).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Retirado a mitad de mes**
- **Dado que** Álvaro Apaza (haber 7.700) retirado el 20/09/2026
- **Cuando** se abre su fila
- **Entonces** septiembre «del Excel»: 7.700 → 8.085, 20 de 30 días, diferencia 256,67; octubre a diciembre «Ya se había retirado»

**Escenario 2 · Positivo · Sin incremento, con bono**
- **Dado que** Hernán Salazar (sin incremento, 42 % de bono)
- **Cuando** se abre su fila
- **Entonces** haber 38.500 → 38.500; bono 200 × 3 × 42 % = 252 por mes, 4 meses = 1.008

**Escenario 3 · Positivo · Meses salteados**
- **Dado que** Adriana Áñez (5.710), que no figura en las planillas de octubre y noviembre de la demo
- **Cuando** se abre su fila
- **Entonces** 2 meses (septiembre y diciembre), 285,50 cada uno = 571,00, y las dos observaciones «No figura en la planilla aprobada…»

**Escenario 4 · Positivo · Las pruebas automáticas**
- **Dado que** los casos de Fabiola
- **Cuando** se corre `node herramientas/probar-retroactivo.mjs`
- **Entonces** 74 bien: Mario 2.116, Fernando 873 (líquido 662,94), Valeria 506,67, Natalia 720, Gabriel 800, Lucía 2.900

**3 · Relación con otros casos**

CU-REM-199, CU-REM-200.

---

## CU-REM-199 · La Gestora y el Aporte Solidario, mes por mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-199 | FL-REM-12 | Retroactivo 2026 › 3 · Revisar y aprobar | Construido · versión `991657e` · probado en Brave el 13/11 | D6 (A) de Israel, 12/11/2026: mes por mes y por cada parte, como la planilla de 2025 de Fabiola. **A validar con Fabiola**; tope con el mínimo nuevo, supuesto |

**Historia de usuario.** **Como** quien declara a la Gestora, **quiero** que el aporte del retroactivo se calcule como lo pide la Gestora, **para** que el archivo de cada mes cuadre.

**Descripción general.** Por cada mes, sobre **lo que el retroactivo le suma** a ese mes: renta de vejez 10 % y comisión 0,5 % solo hasta el tope (60 salarios mínimos, con el mínimo nuevo: supuesto); riesgo común 1,71 % y aporte solidario del asegurado 0,5 % sobre todo; **cada parte redondeada**. El Aporte Nacional Solidario: lo que sube el solidario del mes al sumarle el retroactivo. Quien no aporta a la Gestora (jubilado) no lleva ninguno. Lo que paga la empresa: Caja de salud (10 %) y su aporte a la Gestora, cada parte redondeada.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Álvaro**
- **Dado que** su retroactivo de septiembre, 256,67
- **Cuando** se mira su cálculo
- **Entonces** Gestora 25,67 + 4,39 + 1,28 + 1,28 = 32,62; Solidario 0; la empresa: Caja 25,67 y Gestora 18,50

**Escenario 2 · Positivo · Hernán, sueldo alto**
- **Dado que** Hernán gana más de 35.000
- **Cuando** se mira su fila
- **Entonces** «−313,28 · Solidario 185,16»: el solidario sube 18,37 % de los 252 de cada mes

**Escenario 3 · Alternativo · Jubilado**
- **Dado que** Mario Quiroga no aporta a la Gestora
- **Cuando** se mira su fila
- **Entonces** Gestora 0 y su líquido es todo su retroactivo, 2.116,00

**3 · Relación con otros casos**

CU-REM-198, CU-REM-203.

---

## CU-REM-200 · El RC-IVA del retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-200 | FL-REM-12 | Retroactivo 2026 › 3 · columna RC-IVA · Planilla de sueldos del mes de pago | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | Revisión con Fabiola del 31/10; el 13 % sobre el neto del retirado es supuesto (falta que Fabiola lo confirme) |

**Historia de usuario.** **Como** quien lleva el RC-IVA, **quiero** que el retroactivo de quien sigue trabajando sume a su RC-IVA del mes en que se paga, **para** retener lo correcto sin hacer otra declaración.

**Descripción general.** **Quien sigue trabajando:** aquí no se le retiene; su neto (retroactivo − Gestora − Solidario) entra como **«otros ingresos»** en la planilla de sueldos del mes de pago, igual que la prima (si hay las dos, se suman). La planilla de sueldos en borrador avisa «Cambiaron los datos de N personas» y «Recalcular» lo toma; la hoja tiene la columna **«RC-IVA · otros ingresos»** y la fórmula del neto dice de qué es. **Quien se retiró:** se le retiene aquí el 13 % del neto, usando antes su saldo a favor. Si se retiró después del decreto, cobra aquí igual (supuesto D5, marcado en pantalla). **Desde el 15/11:** al retirado que presentó el Formulario 110 se le puede no retener (CU-REM-215); quien se retira en el mes de pago tiene aviso (CU-REM-218).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Hernán en enero**
- **Dado que** el retroactivo aprobado con enero de 2027 como mes de pago
- **Cuando** se recalcula enero
- **Entonces** Hernán: RC-IVA 3.263,31 → 3.353,63 (13 % de su neto, 694,72); quien sigue debajo de los dos mínimos no cambia

**Escenario 2 · Positivo · El retirado**
- **Dado que** Álvaro, retirado
- **Cuando** se mira su cálculo
- **Entonces** «224,05 de neto × 13 % = 29,13 (no tiene saldo a favor en Souly)» y líquido 194,92; no entra en enero

**Escenario 3 · Alternativo · Reabrir**
- **Dado que** el retroactivo reabierto (CU-REM-206)
- **Cuando** se mira enero
- **Entonces** avisa el cambio y Hernán vuelve a 3.263,31

**3 · Relación con otros casos**

CU-REM-176, CU-REM-206.

---

## CU-REM-201 · Recalcular cuando cambian los datos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-201 | FL-REM-12 | Retroactivo 2026 · aviso «Cambiaron datos desde que se calculó» | Construido · versión `991657e` · probado en Brave el 13/11 | El mismo patrón de la foto de sueldos, aguinaldo y prima (CU-REM-32) |

**Historia de usuario.** **Como** quien revisa el retroactivo, **quiero** que Souly me diga qué cambió desde que lo generé, **para** recalcular a sabiendas y no aprobar números viejos.

**Descripción general.** En borrador, el retroactivo se calcula contra la **foto** que tomó al generarse: la configuración, el Excel de antes de Souly y lo que mueve el cálculo de cada ficha. Si algo cambia (una baja, una ficha, quién recibe el incremento), avisa con cada persona y su monto antes → después; «Recalcular» lo toma y lo anota en el historial; al enviar se recalcula solo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Una baja**
- **Dado que** Álvaro Apaza queda retirado el 20/09/2026 después de generar
- **Cuando** se abre el retroactivo
- **Entonces** «Álvaro Apaza Gutiérrez (retroactivo 770,00 → 256,67)»; al recalcular, el total pasa de 52.044,67 a 51.531,34

**Escenario 2 · Positivo · La configuración**
- **Dado que** a Hernán se le devuelve el incremento en la Configuración
- **Cuando** se abre el retroactivo en borrador
- **Entonces** «Hernán Salazar Vargas (retroactivo 1.008,00 → 8.708,00)»

**3 · Relación con otros casos**

CU-REM-32, CU-REM-194.

---

## CU-REM-202 · Enviar, aprobar y publicar las boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-202 | FL-REM-12 | Retroactivo 2026 › 3 · Enviar a aprobación / Aprobar | Construido · versión `991657e` · probado en Brave el 13/11 | La misma cadena de aprobación de sueldos, aguinaldo y prima |

**Historia de usuario.** **Como** gerente que aprueba, **quiero** ver en la ventana de aprobar cuánto suma y qué pasa al aprobar, **para** aprobar sabiendo que los montos quedan congelados.

**Descripción general.** «Enviar a aprobación» sigue la cadena de Parámetros › Aprobación. La ventana de aprobar muestra entran, retroactivo y líquido, «Al aprobar, los montos quedan congelados. El neto de N personas pasa al RC-IVA de la planilla de sueldos de …» y cuándo se publican las boletas (más tarde a mano, ahora o en una fecha). Al aprobar se congelan las filas y los totales.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Aprobar y publicar**
- **Dado que** el retroactivo de prueba enviado
- **Cuando** se aprueba con «Ahora, al aprobar»
- **Entonces** «Aprobada»; congela 98 filas: retroactivo 51.531,34 = 49.323,34 + 2.208,00; líquido 45.017,27 = 51.531,34 − 6.281,38 − 203,56 − 29,13; «98 de 98 publicadas»; el texto dice «El neto de 97 personas» (Álvaro paga aquí)

**3 · Relación con otros casos**

CU-REM-177, CU-REM-204.

---

## CU-REM-203 · Las salidas del retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-203 | FL-REM-12 | Retroactivo 2026 › 4 · Salidas | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 leyendo cada Excel | Revisión con Fabiola del 31/10 (sesión 13) y análisis del 01/11 |

**Historia de usuario.** **Como** quien presenta el retroactivo, **quiero** sacar la planilla interna, la Gestora de cada mes, la Caja y la lista del convenio, **para** cumplir con cada institución.

**Descripción general.** Con la barra de filtros arriba (todo lo filtrado sale en cada archivo, con el filtro en el nombre). **La planilla del retroactivo:** Excel interno con las columnas de siempre y las que elija la empresa. **Gestora, una por mes:** un archivo por cada mes que se debe, con el retroactivo del mes y cada parte; solo quienes aportan. **Caja de salud:** el aporte de la empresa, todo junto o mes por mes. **Convenio salarial · quienes firman:** quienes recibieron el incremento, con el haber antes y después y una columna para la firma. **Pendiente:** el archivo del Ministerio para el retroactivo (falta su formato, CU-REM-209).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Todo cuadra**
- **Dado que** el retroactivo de prueba aprobado
- **Cuando** se descargan todas las salidas
- **Entonces** planilla interna: 98 filas, mismas sumas que lo aprobado; Gestora: septiembre 96 personas 2.992,48, octubre 4 · 129,10, noviembre 4 · 151,64, diciembre 96 · 3.008,16 (= 6.281,38; Solidario 203,56); Caja 5.153,14 en los dos formatos; convenio 96 personas, 472.840 → 496.482

**Escenario 2 · Alternativo · Filtrado**
- **Dado que** la búsqueda «Farmacia»
- **Cuando** se baja la Gestora de diciembre
- **Entonces** «retroactivo-2026-gestora-2026-12-busqueda-farmacia.xlsx» con exactamente las 32 personas de esa búsqueda que aportan en diciembre

**3 · Relación con otros casos**

CU-REM-182, CU-REM-199, CU-REM-209.

---

## CU-REM-204 · La boleta del retroactivo y Mis boletas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-204 | FL-REM-12 | Retroactivo 2026 › 4 · Boletas · Mi espacio › Mis boletas | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | Igual que las boletas del aguinaldo y la prima |

**Historia de usuario.** **Como** colaborador, **quiero** ver mi boleta del retroactivo con los meses que me pagan, **para** entender cuánto recibo y por qué.

**Descripción general.** «BOLETA DE PAGO · Retroactivo 2026», código «RE-2026-…», **«Meses del retroactivo»** con los meses que cuentan para esa persona (un mes: «septiembre»; seguidos: «octubre a diciembre»; salteados: «septiembre y diciembre»). Ingresos: retroactivo del haber básico (haber antes → nuevo) y del bono de antigüedad. Descuentos: Gestora, Aporte Solidario y, al retirado, el RC-IVA. Al pie, a quien sigue trabajando: «El RC-IVA de este retroactivo se calcula en la planilla de sueldos de enero de 2027». En Mis boletas, «Retroactivo 2026».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ximena en Mis boletas**
- **Dado que** las boletas publicadas
- **Cuando** se entra como Ximena (Ver la demo como)
- **Entonces** «Retroactivo 2026 · Bs 840,31 · Nueva»; adentro, «3 meses (octubre a diciembre)», 7.600 → 7.980, 962,67 − 122,36

**Escenario 2 · Positivo · El retirado**
- **Dado que** la boleta de Álvaro
- **Cuando** se abre
- **Entonces** «1 mes (septiembre)», Gestora 32,62, RC-IVA (13 %) 29,13, líquido 194,92

**3 · Relación con otros casos**

CU-REM-181, CU-REM-202.

---

## CU-REM-205 · El haber nuevo, a las fichas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-205 | FL-REM-12 | Retroactivo 2026 › 4 · «El haber nuevo, a las fichas» | Construido · versión `991657e`, ajustes `7a36b98` · probado en Brave el 13/11 | Revisión con Fabiola del 31/10. La ficha está en producción: **avisar a desarrollo** antes de llevarlo al sistema real |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** pasar el haber nuevo a las fichas con un botón, **para** que las planillas siguientes salgan con el haber del decreto sin cargarlo a mano.

**Descripción general.** Es el único pago anual que escribe en la ficha. «Escribir en las fichas» pide confirmar: «Cambia el haber básico de N personas, desde el …», con ejemplos, y nombra a quien **no se toca** y por qué (ya no está activo; su ficha ya tiene el haber nuevo; su ficha dice otro monto: alguien lo cambió). Escribe el haber con coma decimal y una línea en el historial del haber de cada persona. Las planillas de sueldos que se generen o recalculen después lo toman; las aprobadas no cambian. **Deshacer** vuelve al haber de antes solo las fichas que siguen con el haber que escribió el retroactivo, y nombra las que no toca. Mientras esté escrito, no se puede reabrir.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Escribir**
- **Dado que** el retroactivo aprobado
- **Cuando** se escribe en las fichas
- **Entonces** 96 fichas (no Álvaro, retirado, ni Hernán, sin cambio): Adriana Áñez «5995,50»; al recalcular enero, el total ganado pasa de 784.948 a 808.590 (sube 23.642)

**Escenario 2 · Excepción · Alguien cambió una ficha**
- **Dado que** la ficha de Ximena cambiada a mano a 8.000
- **Cuando** se vuelve a escribir
- **Entonces** «No se toca a una persona: Ximena (su ficha dice 8.000,00, no 7.600,00: alguien lo cambió)» y «Escribir en 95 fichas»

**Escenario 3 · Excepción · Deshacer con una ficha cambiada después**
- **Dado que** después de escribir, Adriana Limachi se cambió a mano a 4.000
- **Cuando** se toca «Deshacer»
- **Entonces** «94 fichas vuelven al haber de antes. No se toca una ficha, porque su haber cambió después: Adriana Limachi (hoy 4.000,00)»; el historial anota lo mismo

**3 · Relación con otros casos**

CU-REM-06, CU-REM-206.

---

## CU-REM-206 · Presentado en la OVT y reabrir el retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-206 | FL-REM-12 | Retroactivo 2026 › 4 · «Presentado en la OVT» · «Reabrir el retroactivo» | Construido · versión `991657e`, confirmación y «Desmarcar» en `7a36b98` · probado en Brave el 13/11 | Como la prima (CU-REM-179); proteger del error de dedo |

**Historia de usuario.** **Como** quien presenta el retroactivo, **quiero** que marcarlo como presentado pida confirmar y que reabrir diga por qué no se puede, **para** no cerrarlo por un clic equivocado.

**Descripción general.** **Presentado en la OVT:** «Marcar» pide confirmar («Desde ese momento el retroactivo ya no se puede reabrir»); si se marcó por error, «Desmarcar», también con confirmación; los dos quedan en el historial. **Reabrir** pide el motivo; vuelve al borrador en el paso 1, retira las boletas y saca el neto del RC-IVA del mes de pago hasta que se apruebe de nuevo. No se puede si ya se presentó, si el haber nuevo está escrito en las fichas («primero deshágalo») o si la planilla de sueldos del mes de pago ya se aprobó con este retroactivo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Marcar y desmarcar**
- **Dado que** el retroactivo aprobado
- **Cuando** se marca como presentado y después se desmarca
- **Entonces** cada vez una ventana de confirmación; marcado: «Reabrir el retroactivo · Ya se presentó en la OVT» apagado; desmarcado: el historial dice «Desmarcó «presentado en la OVT» · Estaba marcado desde el …»

**Escenario 2 · Excepción · Las fichas escritas**
- **Dado que** el haber nuevo escrito en las fichas
- **Cuando** se mira el enlace
- **Entonces** «Reabrir el retroactivo · Ya se escribió el haber nuevo en las fichas: primero deshágalo»

**Escenario 3 · Positivo · Reabrir**
- **Dado que** nada lo bloquea
- **Cuando** se reabre con el motivo «Prueba de QA: revisar el porcentaje»
- **Entonces** «Borrador», paso 1; las boletas se retiran; enero avisa el cambio (CU-REM-200)

**3 · Relación con otros casos**

CU-REM-179, CU-REM-205, CU-REM-207.

---

# Ajustes del 13/11/2026 · la revisión en Brave

## CU-REM-207 · Prima: «Presentada en la OVT» pide confirmar y se puede desmarcar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-207 | FL-REM-11 | Prima 2026 › 4 · Salidas · «Presentada en la OVT» | Construido · versión `7a36b98` · probado en Brave el 13/11 en el retroactivo, que usa lo mismo | Prueba del retroactivo del 13/11: «Marcar» cerraba la planilla de un clic; memoria «Proteger del error de dedo» |

**Historia de usuario.** **Como** quien presenta la prima, **quiero** confirmar antes de marcarla como presentada, **para** no dejarla sin poder reabrir por un clic equivocado.

**Descripción general.** Antes, «Marcar» la dejaba presentada al instante y ya no se podía reabrir. Ahora pide confirmar («Desde ese momento la prima ya no se puede reabrir: si hay que corregir algo, va una planilla complementaria»), y una vez marcada aparece **«Desmarcar»**, con su confirmación, para cuando se marcó por error. Los dos quedan en el historial. Reemplaza el escenario 3 de CU-REM-178.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Marcar**
- **Dado que** la prima aprobada
- **Cuando** se toca «Marcar» y se confirma
- **Entonces** «Presentada · Marcada el … por …. Ya no se puede reabrir.» y el botón dice «Desmarcar»

**Escenario 2 · Alternativo · Se arrepiente**
- **Dado que** la ventana de confirmar abierta
- **Cuando** se toca «Todavía no»
- **Entonces** sigue «Pendiente» y se puede reabrir

**3 · Relación con otros casos**

CU-REM-178, CU-REM-179, CU-REM-206.

---

## CU-REM-208 · La planilla interna dice si sale todo o lo filtrado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-208 | FL-REM-10, FL-REM-11 y FL-REM-12 | Aguinaldo, Prima y Retroactivo › 4 · Salidas › «Elegir columnas y descargar» | Construido · versión `5efdedd` (revisión de la prima en Brave, 13/11) | Israel, 13/11/2026: «veo errores de pantallas en generar prima» |

**Historia de usuario.** **Como** quien saca la planilla interna, **quiero** ver en la ventana si sale toda la empresa o solo lo filtrado, **para** no mandar un archivo incompleto sin darme cuenta.

**Descripción general.** Arriba de la ventana de la planilla interna, una línea: «Toda la empresa · N personas» o, con filtros o búsqueda, «Solo lo filtrado: … · x de y» resaltada. En el retroactivo la ventana no menciona el archivo de la OVT, que todavía no existe.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Toda la empresa**
- **Dado que** el retroactivo de prueba sin filtros
- **Cuando** se abre «Elegir columnas y descargar»
- **Entonces** «Toda la empresa · 98 personas»

**Escenario 2 · Alternativo · Filtrado**
- **Dado que** la prima con la búsqueda «Farmacia»
- **Cuando** se abre la ventana
- **Entonces** «Solo lo filtrado: Búsqueda «Farmacia» · x de y», resaltada

**3 · Relación con otros casos**

CU-REM-182, CU-REM-203.

---

## CU-REM-209 · El archivo del Ministerio para el retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-209 | FL-REM-12 | Retroactivo 2026 › 4 · Salidas | **Pendiente**: falta el formato | Revisión con Fabiola del 31/10; se le pide el formato junto con la reglamentación de 2025 |

**Historia de usuario.** **Como** quien presenta el retroactivo, **quiero** bajar el archivo que pide la OVT, **para** subirlo con el convenio firmado sin armarlo a mano.

**Descripción general.** Hoy las salidas dicen: «El archivo del Ministerio para el retroactivo todavía no está: falta su formato». Cuando Fabiola lo mande, se suma como fila fija (como la OVT del aguinaldo y la prima).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Pendiente**
- **Dado que** el formato de la OVT
- **Cuando** se construya
- **Entonces** una fila «Archivo para la OVT» con sus columnas oficiales y lo que falte, listado abajo

**3 · Relación con otros casos**

CU-REM-203, CU-REM-206.

---

# Revisión de los 35 casos con Fabiola (14/11/2026) · aguinaldo, prima y retroactivo

## CU-REM-210 · Aguinaldo: el mes en que no trabajaba nunca cuenta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-210 | FL-REM-10 | Pagos anuales › Aguinaldo › Configuración · y la hoja del aguinaldo | Construido · versión `0c398df` · pruebas automáticas del 15/11 | Revisión de los 35 casos con Fabiola (S14, 14/11/2026), caso A5: «le estás bajando su promediado cuando su tasa no es cero, sino que no ingresó en esos periodos» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que el promedio use solo los meses que la persona trabajó, **para** no bajarle el aguinaldo a quien entró en octubre o noviembre.

**Descripción general.** Se quitó el parámetro «Mes en que no trabajaba» y su opción «Se divide entre 3, con 0 en el mes que no trabajaba». La Configuración tiene solo los dos topes («Quién entra») y una nota: el promedio es el total ganado de septiembre, octubre y noviembre, y se promedian solo los meses que la persona trabajó. Una configuración guardada antes con «entre 3» se ignora. Reemplaza el escenario «entre 3» de CU-REM-160 y la tercera fila de CU-REM-162.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Obrero que entró en noviembre**
- **Dado que** Jorge, obrero, entró el 01/11/2026 con Bs 3.500 en noviembre
- **Cuando** se calcula el aguinaldo
- **Entonces** septiembre y octubre «—» (no trabajaba: no cuenta), promedio 3.500,00 ÷ 1 y aguinaldo **583,33** (antes, con «entre 3», 194,44)

**Escenario 2 · Alternativo · La configuración**
- **Dado que** Pagos anuales › Aguinaldo › Configuración
- **Cuando** se abre
- **Entonces** solo «Administrativos · hasta el 01/10» y «Obreros · hasta el 30/11»; en «El promedio», la nota sin nada que cambiar

**3 · Relación con otros casos**

CU-REM-160, CU-REM-162.

---

## CU-REM-211 · Quien ya trabajaba y no figura en una planilla aprobada frena el envío

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-211 | FL-REM-10, FL-REM-11 y FL-REM-12 | Aguinaldo, Prima y Retroactivo › 1 · Generar, 3 · Revisar y aprobar | Construido · versión `0c398df` · pruebas automáticas y Brave el 15/11 | S14, casos A7, P6 y R8: «Souly no debería estar calculando estas cosas, debería impedirte»; dejar a un trabajador activo fuera de la planilla no está permitido |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que Souly no calcule a quien falta en una planilla aprobada aunque ya trabajaba, **para** no presentar un pago anual sobre una planilla mal hecha.

**Descripción general.** Antes ese mes «no contaba» y se promediaban los otros. Ahora el mes dice **«No figura»** en rojo, a la persona no se le calcula el pago anual y **«Enviar a aprobación» queda apagado** con el porqué: «Adriana … no figura en la planilla aprobada de octubre aunque ya trabajaba». El aviso explica qué hacer: reabrir esa planilla de sueldos y agregarla, o corregir la fecha de ingreso de su ficha si se retiró y volvió a entrar. En el paso 1 de la prima, un aviso aparte de «Los meses de antes de Souly» (que es otra cosa: el Excel). Reemplaza el escenario 4 de CU-REM-174 y lo mismo en el aguinaldo y el retroactivo. La excepción es quien **se retiró en ese mes**: CU-REM-216.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Aguinaldo**
- **Dado que** Adriana trabaja desde el 01/03/2021 y no está en la planilla aprobada de octubre
- **Cuando** se calcula el aguinaldo
- **Entonces** octubre «No figura», su aguinaldo «—» y «Enviar a aprobación» apagado con el aviso de qué hacer

**Escenario 2 · Excepción · Prima con la empresa grande**
- **Dado que** la empresa grande de demo, con 93 personas que no están en las planillas aprobadas de octubre y noviembre de 2026
- **Cuando** se abre Prima 2026 › 1 · Generar
- **Entonces** «93 personas no figuran en una planilla de sueldos aprobada de los meses del promedio, aunque ya trabajaban…»; una prima ya aprobada no cambia

**Escenario 3 · Excepción · Retroactivo**
- **Dado que** Adriana no está en la planilla aprobada de febrero de 2027
- **Cuando** se calcula el retroactivo
- **Entonces** febrero «No figura en la planilla aprobada aunque ya trabajaba: no se puede calcular», en «Quién entra» «No figura en la planilla aprobada de febrero», y no se envía

**3 · Relación con otros casos**

CU-REM-160, CU-REM-174, CU-REM-197, CU-REM-216.

---

## CU-REM-212 · Prima: el monto a repartir que entrega contabilidad

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-212 | FL-REM-11 | Prima 2026 › 1 · Generar · y Pagos anuales › Prima | Construido · versión `0c398df` · pruebas automáticas y Brave el 15/11 | S14: «el sistema no debe calcular el 25 % de utilidades: contabilidad entrega el monto a repartir» |

**Historia de usuario.** **Como** quien genera la prima, **quiero** escribir el monto que me da contabilidad, **para** repartir exactamente eso sin que Souly saque el 25 % por su cuenta.

**Descripción general.** El campo «Utilidad líquida de la gestión» pasa a **«Monto a repartir»**: «El que entrega contabilidad: el 25 % de la utilidad líquida, según el balance. Souly no lo calcula». El resumen dice «El monto a repartir» en vez de «La bolsa: el 25 % de la utilidad». La lista de primas tiene la columna **«A repartir»**. Sin monto: «Escriba el monto a repartir que le dio contabilidad». El historial: «Monto a repartir: X → Y». Una prima guardada antes con la utilidad se lee como su 25 %. Reemplaza la utilidad de CU-REM-169, 170 y 179.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Generar con el monto**
- **Dado que** la prima de prueba (pruebas automáticas)
- **Cuando** el monto a repartir es 40.000
- **Entonces** el monto a repartir es 40.000,00 y el porcentaje para todos **78,90 %**

**Escenario 2 · Alternativo · Una prima de antes**
- **Dado que** la Prima 2026 aprobada con utilidad 1.000.000 (antes del 15/11)
- **Cuando** se abre Pagos anuales › Prima
- **Entonces** «A repartir 250.000,00» y el mismo porcentaje con que se aprobó (31,89 %)

**Escenario 3 · Excepción · Sin monto**
- **Dado que** el monto vacío o en 0
- **Cuando** se quiere generar
- **Entonces** «Generar la prima» apagado: «Escriba el monto a repartir que le dio contabilidad»

**3 · Relación con otros casos**

CU-REM-169, CU-REM-170, CU-REM-179, CU-REM-183.

---

## CU-REM-213 · Prima: el cierre de la gestión puede ser cualquier mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-213 | FL-REM-11 | Pagos anuales › Prima › Configuración | Construido · versión `0c398df` · pruebas automáticas y Brave el 15/11 | S14: «además de los meses sugeridos, las empresas deben poder elegir su propio mes de cierre de gestión» |

**Historia de usuario.** **Como** empresa con un cierre propio, **quiero** elegir cualquier mes de cierre, **para** que la gestión y los meses del promedio sean los míos.

**Descripción general.** «Cambiar» en «Cierre de la gestión» muestra los cuatro por rubro (Diciembre de fábrica, Marzo, Junio, Septiembre) y **«Otro mes»**, que abre la lista de los doce y dice los meses del promedio. Guardar pide lo de siempre (efecto, historial, deshacer). La gestión va del mes siguiente al cierre del año anterior hasta el cierre.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Cierre en agosto**
- **Dado que** la Configuración de la prima
- **Cuando** se elige «Otro mes» › Agosto y «Guardar el cambio»
- **Entonces** «Cierre de la gestión · Agosto»; la gestión 2026 va del 01/09/2025 al 31/08/2026 y el promedio es junio, julio y agosto

**Escenario 2 · Alternativo · Sin cambio**
- **Dado que** el cierre en diciembre
- **Cuando** se abre «Otro mes» y queda Diciembre
- **Entonces** «Guardar el cambio» apagado

**3 · Relación con otros casos**

CU-REM-183.

---

## CU-REM-214 · Prima: los motivos 4 a 9 entran, con aviso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-214 | FL-REM-11 | Prima 2026 › 1 · Generar · y la hoja | Construido · versión `0c398df` · pruebas automáticas del 15/11 | S14: no excluir los motivos 4 a 9; alertar y que la empresa decida con su asesor legal (lo que citábamos del DS 224 no es una norma clara) |

**Historia de usuario.** **Como** quien genera la prima, **quiero** que Souly me avise de los retirados por los motivos 4 a 9 sin dejarlos fuera, **para** decidir con el asesor legal de la empresa.

**Descripción general.** De fábrica siguen todos los motivos marcados. Si hay retirados por un motivo del 4 al 9 que entran, el paso 1 muestra un aviso: «Hay quien sostiene que esos motivos pierden la prima, pero no hay una norma clara: si la empresa decide dejarlos fuera, que lo consulte con su asesor legal y los desmarque aquí». En la fila de la persona, la misma observación. Desmarcar sigue como en CU-REM-171.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Retirado por el motivo 7**
- **Dado que** Tomás se retiró el 31/07/2026 por el motivo 7 y está marcado
- **Cuando** se mira el paso 1
- **Entonces** entra, el aviso amarillo dice «Una persona se retiró por un motivo del 4 al 9 y entra…» y su fila tiene la observación

**Escenario 2 · Alternativo · La empresa lo desmarca**
- **Dado que** el mismo caso
- **Cuando** se desmarca el 7
- **Entonces** el aviso desaparece y Tomás pasa a «No entra: motivo 7, desmarcado al generar»

**3 · Relación con otros casos**

CU-REM-171, CU-REM-172.

---

## CU-REM-215 · No retener el 13 % a quien presentó el Formulario 110

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-215 | FL-REM-11 y FL-REM-12 | Prima y Retroactivo › 3 · Revisar y aprobar › el cálculo de un retirado | Construido · versión `0c398df` · pruebas automáticas del 15/11 | S14: «el sistema debería tener la opción de que no le aplique a esta persona el 13 %… para que cuadre mi planilla»; contabilidad lo declara aparte |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** no retenerle el 13 % a un retirado que presentó su Formulario 110, **para** que su líquido y mi planilla cuadren mientras contabilidad lo declara aparte.

**Descripción general.** Al tocar la fila de alguien con el 13 % directo (se retiró, o se retira después del cierre), debajo del cálculo: **«Presentó el Formulario 110: no retenerle el 13 %»** («Para un caso puntual: contabilidad declara su crédito fiscal aparte…»). Solo en borrador; queda en el historial. El paso del RC-IVA dice entonces «presentó el Formulario 110: no se le retiene aquí». Los textos dicen **«crédito fiscal a su favor»** en vez de «saldo a favor» (Fabiola: lo que se registra es crédito fiscal, no bolivianos).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Prima**
- **Dado que** Pablo, retirado, prima 2.367,00 y RC-IVA 307,71 (monto a repartir 40.000)
- **Cuando** se marca la casilla
- **Entonces** RC-IVA 0,00 y líquido **2.367,00**; el historial: «No le retiene el 13 % a Pablo …»

**Escenario 2 · Positivo · Retroactivo**
- **Dado que** Ana se retira el 15/05/2027, RC-IVA 113,47 y líquido 759,41
- **Cuando** se marca la casilla
- **Entonces** RC-IVA 0,00, líquido **872,88** y desaparece el aviso de CU-REM-218

**Escenario 3 · Alternativo · Desmarcar**
- **Dado que** la casilla marcada
- **Cuando** se desmarca
- **Entonces** vuelve el 13 % directo y el historial dice «Vuelve a retenerle el 13 % a …»

**3 · Relación con otros casos**

CU-REM-175, CU-REM-200, CU-REM-218.

---

## CU-REM-216 · Retroactivo: el mes del retiro cuenta por sus días

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-216 | FL-REM-12 | Retroactivo › 3 · Revisar y aprobar › el cálculo mes por mes | Construido · versión `0c398df` · pruebas automáticas del 15/11 | S14, caso R10: «debería estar por los 20 días… solo la duodécima, y todo lo demás sería igual» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que el retroactivo cuente los días trabajados del mes del retiro, **para** pagarle a quien se fue a mitad de mes lo que le corresponde.

**Descripción general.** La planilla de sueldos todavía no trae a quien se retiró en el mes (hueco D1 de la prueba por capas). Si la planilla aprobada de ese mes no lo trae y **se retiró ese mes**, el retroactivo calcula ese mes con **el haber de su ficha por sus días**; la diferencia del bono de antigüedad va entera, como siempre. En la tabla, debajo del mes: «de la ficha: se retiró». Observación: «Se retiró el 20/02/2027 y la planilla de febrero no lo trae: ese mes se calcula con el haber de su ficha, por sus 20 días». Sin haber en la ficha, falta el dato y no se envía.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Álvaro**
- **Dado que** Álvaro gana 7.700, tiene 18 % de bono de antigüedad y se retiró el 20/02/2027
- **Cuando** se calcula el retroactivo (5 %, mínimo 3.500)
- **Entonces** enero 493,00; febrero (8.085,00 − 7.700,00) ÷ 30 × 20 = 256,67 + 108,00 = **364,67**; retroactivo **857,67** (antes 493,00)

**3 · Relación con otros casos**

CU-REM-198, CU-REM-211.

---

## CU-REM-217 · Retroactivo: quien ya recibió un incremento mayor desde un mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-217 | FL-REM-12 | Retroactivo › 2 · Quién entra · columna «Incremento del haber» | Construido · versión `0c398df` · pruebas automáticas del 15/11 | S14: «si le aumentaste más del 5 %, ya ni deberías darle, en ese corte de mes, dependiendo en qué mes haya sido» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** marcar desde qué mes alguien ya recibió un incremento mayor al del decreto, **para** no subirle el haber dos veces.

**Descripción general.** En borrador, la columna «Incremento del haber» de cada persona que recibe el incremento es una lista: «Sí, todos los meses» o «Ya recibió uno mayor desde [mes]», con los meses que se deben. Desde ese mes no se le sube el haber; sigue cobrando la diferencia del bono de antigüedad, que sale del mínimo. Es de cada planilla (cada gestión), no de la Configuración, que sigue siendo para quien nunca lo recibe (CU-REM-194). Queda en el historial. En la tabla mes por mes, debajo del mes: «ya recibió uno mayor».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Mario desde marzo**
- **Dado que** Mario: 529,00 por mes de enero a abril (2.116,00)
- **Cuando** se elige «Ya recibió uno mayor desde marzo»
- **Entonces** enero y febrero 529,00; marzo y abril **204,00** (solo el bono); retroactivo **1.466,00**

**Escenario 2 · Alternativo · Aprobada**
- **Dado que** el retroactivo aprobado
- **Cuando** se mira «Quién entra»
- **Entonces** sin lista: «Hasta febrero: desde marzo ya recibió uno mayor»

**3 · Relación con otros casos**

CU-REM-194, CU-REM-197, CU-REM-198.

---

## CU-REM-218 · Retroactivo: aviso a quien se retira en el mes de pago

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-218 | FL-REM-12 | Retroactivo › 3 · Revisar y aprobar | Construido · versión `0c398df` · pruebas automáticas del 15/11 | S14, caso R11: validado el 13 % directo; puede presentar su Formulario 110 por seguir en mayo y Souly debería alertarlo |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que Souly me avise de quien se retira en el mes de pago, **para** recibirle el Formulario 110 si lo presenta.

**Descripción general.** Observación en su fila: «Se retira en mayo, el mes de pago: todavía puede presentar su Formulario 110. Si lo presenta, contabilidad declara su crédito fiscal y aquí se le puede no retener el 13 % (toque su fila)». Desaparece si se marca la casilla de CU-REM-215. La observación de quien se retiró después del decreto ya no dice «supuesto».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ana**
- **Dado que** Ana se retira el 15/05/2027 y el retroactivo se paga en mayo
- **Cuando** se mira su fila
- **Entonces** ⚠ con las dos observaciones: cobra aquí con el 13 % directo, y el aviso del Formulario 110

**3 · Relación con otros casos**

CU-REM-200, CU-REM-215.

---

## CU-REM-219 · La licencia sin goce va en descuentos, no baja el total ganado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-219 | FL-REM-4 y FL-REM-10 | Planilla de sueldos › Novedades · «Licencia sin goce» | Construido · versión `2501673` (ver CU-REM-237) · decidido por Israel el 23/11 (D8: dos columnas) | S14, caso A8: «no conforma parte de tu total ganado, forma parte de la columna de descuento… hasta la Caja te fiscaliza» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que una licencia sin goce, faltas o atrasos vayan en descuentos, **para** que el total ganado, los aportes y el aguinaldo no bajen.

**Descripción general.** Hoy una licencia sin goce se registra bajando los «Días pagados», y eso baja el total ganado (Pedro: 2.400 en vez de 4.800) y con él la Gestora, la Caja y el aguinaldo. Lo correcto: los días pagados solo bajan por el ingreso o el retiro; la licencia va como descuento («Faltas y atrasos»). Falta decidir si ese descuento entra en el tope del 20 %.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Pendiente · Pedro**
- **Dado que** Pedro gana 4.800 y tuvo 15 días de licencia sin goce en octubre
- **Cuando** se construya
- **Entonces** total ganado 4.800,00, descuento de 2.400,00 en «Faltas y atrasos», y su aguinaldo 4.800,00

**3 · Relación con otros casos**

CU-REM-14, CU-REM-160.

---

# FL-REM-13 · Subsidios: bajas médicas y maternidad

Para probarlos: Subsidios › Bajas médicas › «Demo · cargar los ejemplos del HTML» (necesita los «Colaboradores para Remuneración»). Los montos usan el haber de la ficha de la demo (Daniela 5.900).

---

## CU-REM-220 · El menú «Subsidios» y sus pestañas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-220 | FL-REM-13 | Remuneración › Subsidios | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D1 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** encontrar las bajas y los subsidios en un solo lugar, **para** no buscarlos en la ficha ni en la planilla.

**Descripción general.** El grupo «Subsidios» del menú deja de ser de la demo: Bajas médicas, Maternidad, Planilla de incapacidad, Saldo con la Caja y Configuración. Arriba, una línea: «Todo se revisa con Fabiola, caso por caso». Las pestañas de Bajas y Maternidad llevan el número de lo que falta resolver.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Navegar**
- **Dado que** el menú de Remuneración
- **Cuando** se toca Subsidios › Maternidad
- **Entonces** se abre la pestaña «Subsidios de maternidad» marcada, y el menú marca «Maternidad»

**Escenario 2 · Alternativo · El número**
- **Dado que** una baja terminada sin presentar
- **Cuando** se mira el menú
- **Entonces** «Subsidios» y «Bajas médicas» muestran el número ámbar

**3 · Relación con otros casos**

CU-REM-184, CU-REM-228.

---

## CU-REM-221 · Registrar una baja médica

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-221 | FL-REM-13 | Remuneración › Subsidios › Bajas médicas › «Registrar una baja» | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D2; Fabiola, sesiones 04 y 05 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** registrar la baja con sus fechas y el certificado, **para** saber cuánto devuelve la Caja.

**Descripción general.** Ventana con la persona (buscador entre todos los activos), el tipo (enfermedad común 75 %, maternidad 90 %, accidente de trabajo sin %), desde, hasta y el certificado (opcional: «Sin el certificado, la Caja no devuelve nada. Se puede adjuntar después»). Mientras se escribe: días, cuántos cubre la Caja y desde cuándo, lo que devuelve y lo que pone la empresa. No deja guardar si «hasta» es antes que «desde» ni si se cruza con otra baja de la misma persona.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Lucía, 10 días**
- **Dado que** Lucía, haber 14.500
- **Cuando** se elige enfermedad común del 02/11 al 11/11
- **Entonces** «10 días · los primeros 3 no los cubre la Caja · cubre 7 (desde el 05/11) · Devuelve Bs 2.537,50 (483,33 × 7 × 75 %) · la empresa pone 2.295,83»

**Escenario 2 · Excepción · Se cruza**
- **Dado que** Daniela de baja del 03/11 al 16/11
- **Cuando** se registra otra del 16/11 al 20/11
- **Entonces** el botón queda apagado: «Se cruza con su baja del 03/11/2026 al 16/11/2026»

**Escenario 3 · Alternativo · Sin certificado**
- **Dado que** una baja sin adjunto
- **Cuando** se guarda
- **Entonces** se guarda, la fila dice «sin certificado» y aparece en «Por resolver»

**3 · Relación con otros casos**

CU-REM-222, CU-REM-228.

---

## CU-REM-222 · El cálculo de lo que devuelve la Caja, paso a paso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-222 | FL-REM-13 | Remuneración › Subsidios › Bajas médicas › tocar una fila | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), ejemplos B1 a B5; libro RN-26 |

**Historia de usuario.** **Como** quien revisa con Fabiola, **quiero** ver cada paso del cálculo con sus números, **para** validarlo.

**Descripción general.** Al tocar la fila: la baja y sus días; lo que no cubre la Caja (los primeros días); el haber por día (haber ÷ 30); lo que devuelve (× días × %); por mes, si cruza dos; lo que pone la empresa. Debajo: «A validar con Fabiola». Si falta el % o el haber, lo dice en rojo y no calcula.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Cruza dos meses**
- **Dado que** Rubén, haber 3.500, del 25/11 al 10/12
- **Cuando** se abre su fila
- **Entonces** 116,67 × 13 × 75 % = 1.137,50; por mes: noviembre 6 días, cubre 3 = 262,50 · diciembre 10 días, cubre 10 = 875,00

**Escenario 2 · Positivo · Maternidad**
- **Dado que** Ximena, haber 7.600, del 01/12 al 28/02
- **Cuando** se abre su fila
- **Entonces** 87 de 90 días, 19.836,00 (dic 6.384,00 · ene 7.068,00 · feb 6.384,00)

**Escenario 3 · Excepción · Accidente sin %**
- **Dado que** Hernán, accidente de trabajo
- **Cuando** se mira la lista
- **Entonces** «Falta el %» y en el detalle «Falta el porcentaje de este tipo de baja (Configuración)»

**Escenario 4 · Alternativo · Tres días**
- **Dado que** Rubén del 10/11 al 12/11
- **Cuando** se mira la lista
- **Entonces** 0 de 3, 0,00 y el estado «Nada que devolver»; no aparece en «Por resolver»

**3 · Relación con otros casos**

CU-REM-221, CU-REM-227.

---

## CU-REM-223 · El seguimiento de una baja: presentada, devuelta, anulada

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-223 | FL-REM-13 | Remuneración › Subsidios › Bajas médicas › la fila abierta | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D4 |

**Historia de usuario.** **Como** quien recupera la plata de la Caja, **quiero** marcar cuándo presenté la baja y cuánto reconoció la Caja, **para** no perder ninguna.

**Descripción general.** Estados: En curso (no terminó), Por presentar, Presentada (con fecha), Devuelta (con el monto que reconoció la Caja y la fecha), Nada que devolver y Anulada (con motivo). Cada cambio queda en el historial de la baja y el aviso trae «Deshacer». Volver atrás pide confirmar. Editar solo mientras no se presentó.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Presentar y devolver**
- **Dado que** la baja de Daniela terminada
- **Cuando** se toca «Marcar presentada a la Caja», fecha de hoy, y después «La Caja la reconoció» con 1.540,00
- **Entonces** queda «Devuelta» y el detalle dice «la Caja reconoció Bs 1.540,00… (menos de lo calculado: 82,50)»

**Escenario 2 · Alternativo · Volver**
- **Dado que** una baja devuelta
- **Cuando** se toca «Volver a «presentada»» y se confirma
- **Entonces** se borra lo reconocido y el saldo con la Caja baja

**Escenario 3 · Excepción · Anular sin motivo**
- **Dado que** la ventana de anular
- **Cuando** se toca «Sí, anular» sin motivo
- **Entonces** no hace nada hasta escribir el motivo

**3 · Relación con otros casos**

CU-REM-224, CU-REM-225.

---

## CU-REM-224 · La planilla de incapacidad del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-224 | FL-REM-13 | Remuneración › Subsidios › Planilla de incapacidad | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026); libro RN-26 (salida separada de la mensual) |

**Historia de usuario.** **Como** quien presenta a la Caja, **quiero** la lista del mes con lo que debe devolver, **para** presentarla.

**Descripción general.** Se elige el mes (de entrada, el de hoy si tiene bajas). Cada baja con sus días en el mes, los que cubre la Caja, el haber, el %, lo que devuelve y el estado; total abajo. Descarga en Excel, PDF o separado por comas, con 13 columnas. Las que no se pueden calcular se listan abajo. «Marcarlas presentadas hoy» para las terminadas por presentar, con confirmación y «Deshacer». Es el formato de Souly: el de la Caja se pide a Fabiola.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Noviembre de 2026**
- **Dado que** la demo cargada
- **Cuando** se abre noviembre
- **Entonces** Daniela 1.622,50, Hernán «Falta», Rubén 0,00 «Nada que devolver» y Rubén 262,50 (25/11 al 30/11, «baja del 25/11/2026 al 10/12/2026»); total 1.885,00

**Escenario 2 · Positivo · El archivo**
- **Dado que** diciembre
- **Cuando** se descarga en Excel
- **Entonces** Rubén: «1, C…, Rubén…, Enfermedad común, 01/12/2026, 10/12/2026, 10, 10, 3500, 75, 875, No, Por presentar»

**3 · Relación con otros casos**

CU-REM-223, CU-REM-225.

---

## CU-REM-225 · El saldo con la Caja

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-225 | FL-REM-13 | Remuneración › Subsidios › Saldo con la Caja | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D5 |

**Historia de usuario.** **Como** empresa, **quiero** ver cuánto me reconoció la Caja y cuánto espero, **para** controlarlo.

**Descripción general.** Tres cifras: lo que reconoció la Caja (a favor de la empresa), lo presentado esperando (lo calculado por Souly) y lo por presentar (incluye las bajas en curso); si hay diferencias con lo calculado, una cuarta. Aviso: «Solo se muestra… por ahora Souly no lo resta del aporte en Aportes patronales». Abajo, lo reconocido baja por baja contra lo calculado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Una devuelta**
- **Dado que** Daniela devuelta con 1.540,00
- **Cuando** se abre la pestaña
- **Entonces** «Reconoció la Caja 1.540,00» y la diferencia «−82,50»

**3 · Relación con otros casos**

CU-REM-223.

---

## CU-REM-226 · El embarazo: prenatal, nacimiento y natalidad, lactancia

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-226 | FL-REM-13 | Remuneración › Subsidios › Maternidad | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D6 y D7; Fabiola, 21/08 |

**Historia de usuario.** **Como** quien lleva los subsidios, **quiero** registrar el embarazo una vez y que Souly siga las etapas, **para** no olvidar ninguna entrega ni pago.

**Descripción general.** «Registrar un embarazo»: la persona (y, opcional, el nombre de la esposa si es el trabajador), el inicio del 5.º mes y la fecha probable de parto; Souly dice los meses de prenatal. En la fila: «Registrar el nacimiento», que pide la fecha, la natalidad (de entrada 1 salario mínimo vigente a esa fecha), cuándo y cómo se pagó (no antes del nacimiento); la lactancia son 12 entregas desde el mes del nacimiento. «Cerrar» con motivo. Historial por registro.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Daniela**
- **Dado que** 5.º mes desde el 01/12/2026 y parto el 15/04/2027
- **Cuando** se registra
- **Entonces** Prenatal, 5 meses (diciembre a abril)

**Escenario 2 · Positivo · Nace**
- **Dado que** el mismo registro
- **Cuando** se registra el nacimiento el 12/04/2027 con la natalidad de fábrica
- **Entonces** natalidad Bs 3.500,00 (el mínimo de 2027 en la demo), pagada el 12/04/2027; prenatal de diciembre a marzo; lactancia hasta el 11/04/2028; la etapa sigue «Prenatal» hasta esa fecha

**Escenario 3 · Excepción · Fechas**
- **Dado que** el parto antes del 5.º mes
- **Cuando** se quiere guardar
- **Entonces** «El parto tiene que ser después del 5.º mes»

**3 · Relación con otros casos**

CU-REM-227, CU-REM-228.

---

## CU-REM-227 · Lo que toca en el mes y «Entregado»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-227 | FL-REM-13 | Remuneración › Subsidios › Maternidad › «Lo que toca en» | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D7 |

**Historia de usuario.** **Como** quien entrega el prenatal y la lactancia, **quiero** ver a quién le toca cada mes y marcar la entrega, **para** no saltear a nadie.

**Descripción general.** Se elige el mes (seis atrás y doce adelante). Cada persona con lo que le toca (prenatal o lactancia), las fechas y «Marcar entregado»; marcada, dice quién y trae «Deshacer». El monto en especie, en salarios mínimos (Configuración).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Diciembre**
- **Dado que** Daniela en prenatal
- **Cuando** se marca entregado en diciembre de 2026
- **Entonces** «Entregado · Juan Pérez Gómez · Deshacer» y el historial lo anota

**Escenario 2 · Alternativo · Nadie**
- **Dado que** noviembre de 2026
- **Cuando** se elige el mes
- **Entonces** «En noviembre de 2026 no le toca a nadie»

**3 · Relación con otros casos**

CU-REM-226.

---

## CU-REM-228 · «Por resolver» de subsidios

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-228 | FL-REM-13 | Remuneración › Subsidios › Bajas médicas y Maternidad | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D8 |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que Souly me recuerde lo pendiente, **para** no perder lo que devuelve la Caja ni un subsidio.

**Descripción general.** Cuentan: la baja terminada sin presentar (salvo «Nada que devolver»), la baja sin certificado, el tipo sin %, el parto que se acerca sin nacimiento registrado (7 días antes), la natalidad sin pago, la lactancia que termina y la entrega del mes sin marcar. Cada una con «Ver», que lleva a su fila. Suman al número del menú.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · La demo**
- **Dado que** la demo cargada el 16/11/2026
- **Cuando** se abre Bajas médicas
- **Entonces** 2: «Rubén… baja sin certificado» y «Hernán… Accidente de trabajo: falta el porcentaje»

**Escenario 2 · Alternativo · Ya resuelto**
- **Dado que** se adjunta el certificado de Rubén
- **Cuando** se vuelve a mirar
- **Entonces** queda 1 y el menú baja

**3 · Relación con otros casos**

CU-REM-184, CU-REM-185.

---

## CU-REM-229 · La configuración de subsidios

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-229 | FL-REM-13 | Remuneración › Subsidios › Configuración | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D6 y D8; Fabiola, sesiones 04 y 05 |

**Historia de usuario.** **Como** empresa, **quiero** cargar los porcentajes y los montos que me confirme la norma, **para** que los cálculos sean los míos.

**Descripción general.** Por tipo de baja: el % (accidente sin valor de fábrica) y si los primeros días no los cubre la Caja; cuántos días son (3); los montos de los cuatro subsidios en salarios mínimos, con su equivalente en Bs de hoy; los días de aviso (7). Cada cambio dice su efecto, queda en el historial y se deshace.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El accidente**
- **Dado que** «Configurar» en Accidente de trabajo
- **Cuando** se escribe 90 y se guarda
- **Entonces** «90 % · desde el 4.º día»; la baja de Hernán pasa a 15.015,00 en las pruebas automáticas (haber 38.500, 13 días)

**Escenario 2 · Excepción · Vacío**
- **Dado que** enfermedad común
- **Cuando** se borra el %
- **Entonces** «Escriba el porcentaje»: solo el accidente puede quedar sin %

**Escenario 3 · Positivo · Natalidad de Bs 2.000**
- **Dado que** mínimo de 3.300
- **Cuando** se escribe 0,6061
- **Entonces** «Bs 2.000,13 con el mínimo de hoy»

**3 · Relación con otros casos**

CU-REM-222.

---

## CU-REM-230 · La baja en la planilla de sueldos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-230 | FL-REM-13 | Planilla de sueldos › 1 · Personas y 2 · Novedades | Construido · versión `aff4e04` · probado en Brave el 16/11 · **a validar con Fabiola** | HTML «Subsidios y bajas médicas · Para decidir» (v1, 16/11/2026), D3 |

**Historia de usuario.** **Como** quien arma la planilla del mes, **quiero** ver quién está de baja, **para** no bajarle los días por error.

**Descripción general.** En Personas, debajo de la situación, y en Novedades, debajo del nombre: «De baja del 01/12 al 28/02». Si se bajan los días pagados de alguien de baja: «De baja del …: el sueldo va completo. La Caja le devuelve una parte a la empresa (Subsidios)». No cambia ningún monto.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Ximena en febrero de 2027**
- **Dado que** Ximena de baja por maternidad
- **Cuando** se abre Novedades
- **Entonces** su fila dice «De baja del 01/12 al 28/02» y los días pagados son 30

**Escenario 2 · Excepción · Bajar los días**
- **Dado que** la misma fila
- **Cuando** se escriben 15 días
- **Entonces** aparece el aviso en rojo; el valor queda (se puede corregir)

**3 · Relación con otros casos**

CU-REM-219, CU-REM-221.

---

# FL-REM-14 · Aportes especiales: jubilados y mayores de 65

Para probarlos: Planilla de sueldos › Aportes especiales. En la demo, Mario Quiroga Arce (67 años, jubilado desde 09/2024, su ficha dice que no aporta) aparece en «Para revisar». **Desde el 14/12 (aviso 27)** Mario aparece en «Para revisar › Faltan datos»: su ficha está guardada a la antigua (no afiliado y jubilado). La pantalla cambió: ver CU-REM-314 a 318; los casos 231, 233 y 234 quedan reemplazados en lo que digan de la ventana y de «Otro caso». Para tener un caso de cada tipo: Datos de la demo › «Jubilados y mayores de 65 de ejemplo» (siete personas, 660–666). Los montos de las pruebas automáticas usan un total ganado de 8.000.

---

## CU-REM-231 · Agregar a una persona y marcar qué paga

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-231 | FL-REM-14 | Planilla de sueldos › Aportes especiales | Construido · versión `f023bd1` · probado en Brave el 23/11 · **a validar con Fabiola** | HTML «Las 12 decisiones del 21-11 · Explicadas para decidir» (23/11/2026), D2 = B y D3 = A; casos C1 a C7 del HTML «Jubilados y mayores de 65» (16/11) |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** marcar qué partes del aporte paga un jubilado o un mayor de 65, **para** que la planilla le cobre lo que corresponde sin tocar su ficha.

**Descripción general.** Ventana «Agregar persona»: la persona, desde qué mes y la situación (jubilado que sigue aportando, jubilado que no aporta, 65 o más sin jubilarse, otro caso). Souly marca las casillas según la situación y la edad (la fecha de nacimiento de la ficha, 1.21); se puede cambiar cualquiera. Abajo dice cuánto paga la persona y cuánto la empresa. Respaldo opcional. El Aporte Nacional Solidario no lleva casilla: se cobra siempre.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Jubilado que no aporta, 70 años**
- **Dado que** una persona de 70 años
- **Cuando** se elige «Jubilado, no aporta»
- **Entonces** quedan sin marcar renta de vejez, riesgo común y riesgo profesional; «Paga 1 % · la empresa 5,5 %»

**Escenario 2 · Positivo · 65 o más, sin jubilarse**
- **Dado que** una persona de 67 años
- **Cuando** se elige «65 o más, sin jubilarse»
- **Entonces** quedan sin marcar los dos riesgos; «Paga 11 %»

**Escenario 3 · Alternativo · Cambiar una casilla**
- **Dado que** la ventana con lo que marcó Souly
- **Cuando** se desmarca «Aporte patronal solidario»
- **Entonces** la empresa baja a 2 % y dice «Cambió lo que Souly marcó para esta situación»

**Escenario 4 · Excepción · Ya está en la lista**
- **Dado que** una persona que ya está
- **Cuando** se la vuelve a elegir
- **Entonces** «Ya está en la lista: edítela desde la tabla» y «Agregar» queda apagado

**3 · Relación con otros casos**

CU-REM-232, CU-REM-235.

---

## CU-REM-232 · Lo que llega a la planilla del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-232 | FL-REM-14 | Planilla de sueldos › un mes › Revisar y aprobar | Construido · versión `f023bd1` · probado en Brave el 23/11 · **a validar con Fabiola** | HTML «Las 12 decisiones del 21-11 · Explicadas para decidir» (23/11/2026), D2 = B y D3 = A; casos C1 a C7 del HTML «Jubilados y mayores de 65» (16/11) |

**Historia de usuario.** **Como** quien revisa la planilla, **quiero** que el aporte de cada persona salga de la lista, **para** no corregirlo a mano.

**Descripción general.** Quien está en la lista desde ese mes paga solo las partes marcadas; las que no, quedan en 0 en su columna con «No se cobra: … (Aportes especiales)». Manda la lista y no la ficha (aunque la ficha diga que no aporta). La lista va con los parámetros: una planilla abierta avisa «Cambiaron los datos» y toma el cambio al recalcular; una aprobada no cambia.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Los cuatro casos de jubilado**
- **Dado que** total ganado 8.000
- **Cuando** se calcula
- **Entonces** Gestora: 1.016,80 (jubilado que aporta, menos de 65) · 880 (aporta, 65 o más) · 216,80 (no aporta, menos de 65) · 80 (no aporta, 65 o más); patronal 576,80 o 440 sin riesgo profesional

**Escenario 2 · Positivo · Gana más de 13.000**
- **Dado que** jubilado que no aporta, 70 años, 16.000
- **Cuando** se calcula
- **Entonces** Gestora 160 y Aporte Nacional Solidario 34,50

**Escenario 3 · Alternativo · Planilla abierta**
- **Dado que** febrero de 2027 en borrador y Mario agregado
- **Cuando** se abre «Ver qué cambió»
- **Entonces** «Gestora 0,00 → 103,70 · aporte patronal a la Gestora 0,00 → 570,35»; no cambia hasta «Recalcular»

**3 · Relación con otros casos**

CU-REM-14 a 19 (el cálculo).

---

## CU-REM-233 · Para revisar: jubilados y 65 años

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-233 | FL-REM-14 | Planilla de sueldos › Aportes especiales | Construido · versión `f023bd1` · probado en Brave el 23/11 · **a validar con Fabiola** | HTML «Las 12 decisiones del 21-11 · Explicadas para decidir» (23/11/2026), D2 = B y D3 = A; casos C1 a C7 del HTML «Jubilados y mayores de 65» (16/11) |

**Historia de usuario.** **Como** RRHH, **quiero** saber quién figura como jubilado o cumplió 65 y no está en la lista, **para** decidir si lo agrego.

**Descripción general.** Franja «Para revisar» arriba: quien está activo, no está en la lista y su ficha dice que es jubilado (3.48), o cumplió 65 (1.21). Primero cuenta lo de la ficha: un jubilado de 67 es «jubilado». Souly no cambia nada solo (decisión D2 = B). «Agregar» abre la ventana con la persona y la situación ya puestas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Jubilado en la ficha**
- **Dado que** Mario, jubilado y no aporta
- **Cuando** se abre la pantalla
- **Entonces** «su ficha dice que es jubilado (67 años) y que no aporta: hoy no se le cobra nada»

**Escenario 2 · Positivo · Cumplió 65**
- **Dado que** una persona que cumplió 65 y no es jubilada
- **Cuando** se abre la pantalla
- **Entonces** «cumplió 65 el … Desde los 65 la ley (Ley 065, art. 83) no cobra los dos riesgos; hoy sigue pagando todo»

**Escenario 3 · Alternativo · Agregar desde el aviso**
- **Dado que** el aviso de Mario
- **Cuando** se toca «Agregar»
- **Entonces** la ventana trae a Mario y «Jubilado, no aporta»; al guardar sale de la franja

**3 · Relación con otros casos**

CU-REM-231.

---

## CU-REM-234 · Editar con historial y Deshacer

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-234 | FL-REM-14 | Planilla de sueldos › Aportes especiales | Construido · versión `f023bd1` · probado en Brave el 23/11 · **a validar con Fabiola** | HTML «Las 12 decisiones del 21-11 · Explicadas para decidir» (23/11/2026), D2 = B y D3 = A; casos C1 a C7 del HTML «Jubilados y mayores de 65» (16/11) |

**Historia de usuario.** **Como** RRHH, **quiero** corregir la situación o las casillas sin perder el rastro, **para** saber quién cambió qué.

**Descripción general.** «Editar» abre la misma ventana con el historial abajo. Al guardar, una línea por cambio (situación, desde, partes, respaldo) y «Deshacer» por unos segundos. Sin cambios no se guarda nada.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Cambiar la situación**
- **Dado que** Mario como «65 o más, sin jubilarse» (11 %)
- **Cuando** se cambia a «Jubilado, no aporta» y se guarda
- **Entonces** pasa a 1 % y el historial dice «Situación: 65 o más, sin jubilarse → Jubilado, no aporta» y «Partes: …»

**Escenario 2 · Alternativo · Deshacer**
- **Dado que** recién guardado
- **Cuando** se toca «Deshacer»
- **Entonces** vuelve a 11 %

**3 · Relación con otros casos**

CU-REM-231.

---

## CU-REM-235 · Quitar de la lista desde un mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-235 | FL-REM-14 | Planilla de sueldos › Aportes especiales | Construido · versión `f023bd1` · probado en Brave el 23/11 · **a validar con Fabiola** | HTML «Las 12 decisiones del 21-11 · Explicadas para decidir» (23/11/2026), D2 = B y D3 = A; casos C1 a C7 del HTML «Jubilados y mayores de 65» (16/11) |

**Historia de usuario.** **Como** RRHH, **quiero** sacar a alguien de la lista desde un mes, **para** que vuelva a aportar como dice su ficha sin tocar los meses ya pagados.

**Descripción general.** «Quitar» pide confirmar y desde qué mes; desde ese mes la planilla le cobra lo de la ficha. Si se quita desde el mismo mes en que entró, se borra la línea. Queda «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Desde el mes siguiente**
- **Dado que** en la lista desde noviembre
- **Cuando** se quita desde enero
- **Entonces** noviembre y diciembre siguen con lo de la lista; desde enero, lo de la ficha

**Escenario 2 · Alternativo · Desde el mismo mes**
- **Dado que** agregada por error en noviembre
- **Cuando** se quita desde noviembre
- **Entonces** la línea desaparece de la lista

**3 · Relación con otros casos**

CU-REM-232.

---


---

## CU-REM-314 · Las preguntas de jubilado y las tasas, en la ficha

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-314 | FL-REM-14 | Personas › Colaborador › Editar › 2.3 › Datos de Gestora Pública | Construido · probado en Chrome el 14/12 con Mario Quiroga Arce · **falta la revisión de Israel** | Israel, 14/12/2026: respuestas P1 a P7 del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»; «que sea un botón de alerta» (maqueta con el diseño del prototipo) |

**Historia de usuario.** **Como** RRHH, **quiero** registrar en la ficha si la persona está afiliada, si es jubilada y si sigue aportando, y ver ahí mismo las tasas que va a pagar, **para** no tener que ir a otra pantalla a terminar el trabajo.

**Descripción general.** La pregunta 3.43 ahora dice «¿Está afiliado a la Gestora?». Con Sí aparecen «¿Está jubilado?»; con Sí, «Fecha de jubilación», «Aporte al SIP como jubilado» (Sigue aportando / Decidió no aportar) y «Resolución de jubilación» (opcional); con «Decidió no aportar», «Desde (fecha del trámite)» y «Resolución de la Gestora» (opcional). Al pie de la tarjeta está el bloque «Tasas de la Gestora», el mismo de Aportes especiales: las siete casillas, desde qué mes, «Sugerido por Souly», «Ajustado por RRHH» o —desde el 15/12— «Por revisar» (lo guardado no es lo que sugiere Souly y nadie lo ha decidido), y lo guardado hoy → lo que queda al guardar. Se guarda con «Guardar cambios» de la ficha.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Registrar a un jubilado que decidió no aportar**
- **Dado que** Mario (67 años) está guardado como no afiliado
- **Cuando** en su ficha se marca afiliado Sí, jubilado Sí y «Decidió no aportar»
- **Entonces** las casillas siguen la sugerencia: persona 1 % (sin renta de vejez ni riesgo común), empresa 5,5 % (sin riesgo profesional), y debajo dice «Hoy guardado: Sin afiliación: no aporta · 0 %» → «Al guardar: Jubilado, decidió no aportar · 1 % · 5,5 %»

**Escenario 2 · Alternativo · Afiliado No**
- **Cuando** se marca afiliado No
- **Entonces** desaparecen las preguntas de jubilado y el bloque de tasas; si estaba en Aportes especiales, al guardar sale de la lista desde ese mes

**Escenario 3 · Alternativo · Editar otra cosa**
- **Cuando** se cambia solo el teléfono de la persona y se guarda
- **Entonces** la lista de Aportes especiales no cambia

**3 · Relación con otros casos**

CU-REM-315, CU-REM-316, CU-REM-232.

---

## CU-REM-315 · Distinto de lo sugerido: el motivo es obligatorio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-315 | FL-REM-14 | La ficha (2.3) y Aportes especiales › la persona | Construido · probado en Chrome el 14/12 con Mario Quiroga Arce · **falta la revisión de Israel** | Israel, 14/12/2026: respuestas P1 a P7 del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»; «que sea un botón de alerta» (maqueta con el diseño del prototipo) |

**Historia de usuario.** **Como** RRHH, **quiero** poder cambiar cualquier casilla, **para** cubrir casos que la regla no prevé, dejando escrito por qué.

**Descripción general.** Ya no hay «Otro caso». Si las casillas quedan distintas de lo que sugiere Souly, el chip dice «Ajustado por RRHH» y aparece «Motivo», obligatorio. Sin motivo no se guarda: el aviso en rojo dice «Escriba el motivo…» y, desde la ficha, lleva al paso de la Gestora. Con motivo, Souly no vuelve a avisar por esa persona.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Sin motivo**
- **Dado que** Mario está en «Decidió no aportar» con la sugerencia puesta
- **Cuando** se desmarca «Provivienda» y se elige «Guardar cambios»
- **Entonces** no se guarda, aparece «Motivo» y el aviso rojo

**Escenario 2 · Camino feliz · Con motivo**
- **Cuando** se escribe el motivo y se guarda
- **Entonces** en Aportes especiales sale Mario con persona 1 %, empresa 3,5 % y «motivo: «…»», y el historial dice «Tasas guardadas (desde la ficha)» con el nombre de quien guardó

**3 · Relación con otros casos**

CU-REM-314, CU-REM-317.

---

## CU-REM-316 · El botón de alerta y «Para revisar»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-316 | FL-REM-14 | Planilla de sueldos › Aportes especiales › Para revisar | Construido · probado en Chrome el 14/12 con Mario Quiroga Arce · **falta la revisión de Israel** | Israel, 14/12/2026: respuestas P1 a P7 del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»; «que sea un botón de alerta» (maqueta con el diseño del prototipo) |

**Historia de usuario.** **Como** RRHH de una empresa grande, **quiero** ver los avisos en una pantalla aparte, con filtros, **para** que 30 avisos no tapen la lista.

**Descripción general.** Arriba de la lista hay una sola línea: «N personas para revisar · 2 cumplieron 65 · 1 decidieron no aportar… · Ver y resolver ›». Lleva a «Para revisar», que tiene filtros (Todos, Cumplieron 65, Decidieron no aportar, Tasas distintas, Faltan datos) con su número, búsqueda por nombre y la tabla con qué pasa, lo de hoy y lo sugerido. Cada fila: «Ahora no» (lo esconde solo ese mes) y «Revisar y guardar» (la página de la persona, con lo sugerido ya puesto: basta tocar Guardar, y en la lista sale «Deshacer»; desde el 15/12); las de «Faltan datos»: «Completar en la ficha», que abre la ficha con «Datos de Gestora Pública» desplegada y el campo resaltado (desde el 15/12). El aviso de 65 sale todos los meses mientras no se resuelva, también para quien ya está en la lista.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Entrar desde la alerta**
- **Dado que** hay avisos en el mes
- **Cuando** se elige «Ver y resolver ›»
- **Entonces** se abre «Para revisar · Diciembre 2026» con los filtros y su número

**Escenario 2 · Alternativo · Ahora no**
- **Cuando** se elige «Ahora no» en una fila
- **Entonces** esa fila desaparece en este mes; al elegir el mes siguiente vuelve

**Escenario 3 · Alternativo · Sin avisos**
- **Cuando** no hay nada que revisar
- **Entonces** no se ve la alerta en la lista; «Para revisar» dice «Nada para revisar»

**Escenario 4 · Camino feliz · Revisar y guardar (QA 15/12)**
- **Dado que** Gloria (664, 68 años, decidió no aportar) sale en «Para revisar» y todavía aporta como todos
- **Cuando** se toca «Revisar y guardar» y en su página se toca Guardar, sin cambiar nada
- **Entonces** el chip dice «Sugerido por Souly», «Al guardar» dice Persona 1 % · Empresa 5,5 %, y al guardar entra a la lista y sale de «Para revisar»
- **Y** «Deshacer» en el aviso la saca de nuevo
- **Y** si en cambio se abre su página directamente (no desde «Para revisar»), el chip dice «Por revisar», la caja amarilla ofrece «Usar lo sugerido» y Guardar sin tocarla no cambia nada

**3 · Relación con otros casos**

CU-REM-317, CU-REM-318.

---

## CU-REM-317 · Aplicar lo sugerido a varias personas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-317 | FL-REM-14 | Planilla de sueldos › Aportes especiales › Para revisar | Construido · probado en Chrome el 14/12 con Mario Quiroga Arce · **falta la revisión de Israel** | Israel, 14/12/2026: respuestas P1 a P7 del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»; «que sea un botón de alerta» (maqueta con el diseño del prototipo) |

**Historia de usuario.** **Como** RRHH, **quiero** aplicar lo que sugiere Souly a varias personas de una vez, **para** no entrar a 30 páginas a tocar Guardar.

**Descripción general.** Las filas de tasas (no las de «Faltan datos») tienen casilla. «Seleccionar todas las de tasas (N)» marca las que se ven con el filtro. «Aplicar lo sugerido desde Diciembre 2026» guarda, para cada una, las tasas sugeridas desde ese mes, con el nombre de quien lo hizo y «(desde Para revisar)» en el historial. El aviso trae «Deshacer». Es lo mismo que entrar una por una y guardar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Dado que** hay dos personas que cumplieron 65
- **Cuando** se filtran, se seleccionan todas y se elige «Aplicar lo sugerido…»
- **Entonces** las dos pasan a la lista con 11 % / 5,5 % desde ese mes, salen de «Para revisar» y el aviso dice «2 personas actualizadas…» con «Deshacer»

**Escenario 2 · Alternativo · Nada marcado**
- **Cuando** no hay ninguna casilla marcada
- **Entonces** el botón queda apagado

**3 · Relación con otros casos**

CU-REM-316, CU-REM-232.

---

## CU-REM-318 · La página de la persona: Agregar y Ver · Cambiar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-318 | FL-REM-14 | Planilla de sueldos › Aportes especiales › Agregar persona · la persona | Construido · probado en Chrome el 14/12 con Mario Quiroga Arce · página rehecha en dos columnas el 14/12 (probada con Víctor y Rosa) · **falta la revisión de Israel** | Israel, 14/12/2026: respuestas P1 a P7 del HTML «Ficha y Aportes especiales conectados · Flujos y pantallas»; «que sea un botón de alerta» (maqueta con el diseño del prototipo) |

**Historia de usuario.** **Como** RRHH, **quiero** agregar o cambiar a alguien desde Remuneración con las mismas preguntas que la ficha, **para** que los dos lados digan siempre lo mismo.

**Descripción general.** Ya no hay ventana. «Agregar persona» es una página con buscador y los activos que no están en la lista, los de más edad arriba; quien no está afiliado dice «No afiliado: primero la ficha». Si en la ficha es jubilado pero falta «Aporte al SIP», la situación dice «Jubilado, falta si sigue aportando» (antes decía «sigue aportando»; corregido el 15/12). «Elegir» o «Ver · Cambiar» abre la página de la persona, en dos columnas: a la izquierda las preguntas de jubilado de su ficha, los respaldos (opcionales, en una línea cada uno), las tasas y el historial; a la derecha, fijo al bajar, «Al guardar»: desde qué mes, hoy → al guardar, «Guardar» y «Cancelar». Lo que se guarda ahí cambia también su ficha. «Quitar» sigue pidiendo confirmar y desde qué mes. El mes que se mira viaja en la dirección (`?mes=2027-04`).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ver · Cambiar**
- **Dado que** Mario está en la lista
- **Cuando** se elige «Ver · Cambiar», se cambia algo y se guarda
- **Entonces** vuelve a la lista con el aviso «guardado. Se ve igual en su ficha», y al abrir su ficha está igual

**Escenario 2 · Alternativo · No afiliado**
- **Cuando** se abre la página de alguien no afiliado
- **Entonces** dice que primero se corrija la afiliación en su ficha, y el botón es «Ir a la ficha»

**Escenario 3 · Diseño · La página proporcionada (rehecha el 14/12, Israel: «está todo desproporcional»)**
- **Dado que** Víctor (663, datos de ejemplo) está en la lista y tiene historial
- **Cuando** se abre «Ver · Cambiar» en una pantalla de computadora
- **Entonces** arriba se ven su foto, nombre, cargo, edad y la etiqueta «En Aportes especiales»; a la izquierda «Situación en la Gestora» (preguntas en dos columnas, cada respaldo en una sola línea), «Tasas de la Gestora» y el historial como línea de tiempo; a la derecha «Al guardar» con persona y empresa en números grandes y los botones Guardar y Cancelar, que siguen a la vista al bajar
- **Y** si se desmarca «Provivienda» y se guarda sin motivo, la etiqueta pasa a «Ajustado por RRHH», «Al guardar» muestra Empresa 3,5 % resaltado y el aviso «Escriba el motivo…» sale junto al botón Guardar
- **Y** en una pantalla angosta (menos de 1.100 px) las dos columnas se apilan

**3 · Relación con otros casos**

CU-REM-231, CU-REM-234, CU-REM-314.

# FL-REM-15 · Novedades del mes: horas, faltas, licencia sin goce y atrasos

Para probarlos: un mes en borrador › 2 · Novedades. Los montos de los escenarios salen de las pruebas automáticas del motor (casos del HTML «Novedades del mes», 06/11).

---

## CU-REM-236 · Cargar las horas del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-236 | FL-REM-15 | Planilla de sueldos › un mes › 2 · Novedades | Construido · versión `2501673` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Novedades del mes», 06/11, P1 a P12) y decisiones de Israel del 23/11 (D4, D5, D6, D7, D8) |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** cargar las horas de cada persona, **para** que Souly calcule cuánto se le paga.

**Descripción general.** Vista «Horas»: Hora extra (también feriado y descanso entre semana), Recargo nocturno (horas de noche dentro de la jornada), Hora extra con recargo nocturno y Domingo. Se escriben horas; la columna «Suma al total ganado» muestra el monto, con la cuenta al pasar el cursor. Cada cambio se anota en la bitácora al salir de la celda. Las horas suman al total ganado: llevan Gestora, Caja y RC-IVA.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Rosa, comercio**
- **Dado que** haber 3.300 (hora 13,75)
- **Cuando** se cargan 7 de hora extra y 4,5 con recargo nocturno
- **Entonces** 192,50 + 139,22 = 331,72; total ganado 3.631,72 y Gestora 461,59

**Escenario 2 · Positivo · Mario, guardia de noche**
- **Dado que** haber 3.600 (hora 15)
- **Cuando** se cargan 8 de hora extra (feriado), 70 de recargo nocturno, 3 con recargo nocturno y 8 de domingo
- **Entonces** 240 + 262,50 + 101,25 + 360 = 963,75; total ganado 4.563,75

**Escenario 3 · Alternativo · Más de 16 horas**
- **Dado que** 10 de hora extra y 7 con recargo nocturno
- **Cuando** se calcula
- **Entonces** aviso «17 horas extra en el mes: pasa las 16 de la ley. Se pagan todas»; se pagan las 17

**Escenario 4 · Excepción · Número negativo**
- **Dado que** una celda
- **Cuando** se escribe −3 y se sale
- **Entonces** la celda queda vacía (0)

**3 · Relación con otros casos**

CU-REM-237, CU-REM-239.

---

## CU-REM-237 · Faltas, licencia sin goce y atrasos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-237 | FL-REM-15 | Planilla de sueldos › un mes › 2 · Novedades | Construido · versión `2501673` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Novedades del mes», 06/11, P1 a P12) y decisiones de Israel del 23/11 (D4, D5, D6, D7, D8) |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** cargar las faltas, las licencias sin goce y los atrasos, **para** descontarlos sin tocar los días pagados.

**Descripción general.** Vista «Faltas y atrasos»: Faltas (días), Licencia sin goce (días) y Atrasos (minutos ya decididos: Souly no aplica tolerancia). Van a los descuentos por el valor del día (haber ÷ 30) o del minuto (valor hora ÷ 60). No bajan los días pagados ni el total ganado. Si la empresa eligió «dos días por falta», la falta se duplica; la licencia sin goce nunca. Con los descuentos de la empresa, si pasan el 20 % del total ganado, solo aviso.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Rosa**
- **Dado que** haber 3.300
- **Cuando** 1 falta y 82 minutos de atraso
- **Entonces** 110,00 + 18,79 = 128,79 de descuento; días pagados 30; total ganado sin cambio

**Escenario 2 · Positivo · Pedro, licencia sin goce**
- **Dado que** haber 4.800 y 15 días de licencia sin goce
- **Cuando** se calcula
- **Entonces** descuento 2.400; total ganado 4.800 (Gestora 610,08)

**Escenario 3 · Alternativo · Falta doble**
- **Dado que** la empresa eligió «dos días por falta»
- **Cuando** 1 falta
- **Entonces** descuento 220,00; una licencia sin goce de 1 día sigue en 110,00

**3 · Relación con otros casos**

CU-REM-219, CU-REM-238.

---

## CU-REM-238 · Parámetros › Horas y faltas

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-238 | FL-REM-15 | Parámetros › Horas y faltas | Construido · versión `2501673` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Novedades del mes», 06/11, P1 a P12) y decisiones de Israel del 23/11 (D4, D5, D6, D7, D8) |

**Historia de usuario.** **Como** empresa, **quiero** ajustar cómo se valoran las horas y las faltas, **para** que coincida con mi política.

**Descripción general.** Valor de la hora (÷ 240), del día (÷ 30), hora extra (× 2), hora extra con recargo nocturno (el doble más el recargo del rubro, o un número fijo), domingo (× 3), aviso de horas (16), el rubro con su recargo (comercio 25, industria 30, minería 50) y el de las mujeres (40 %, si es mayor), y si la falta descuenta también el descanso (sin elegir de fábrica). «Guardar» muestra lo que cambia y pide confirmar; queda el historial y «Deshacer». Las planillas abiertas piden recalcular.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Industria**
- **Dado que** rubro comercio
- **Cuando** se elige «Industria y fábricas» y se guarda
- **Entonces** la hora extra con recargo nocturno pasa a × 2,30 y el recargo nocturno al 30 %

**Escenario 2 · Positivo · Mujer, recargo nocturno**
- **Dado que** rubro comercio y «Mujeres 40 %» marcado
- **Cuando** una mujer con 10 horas de recargo nocturno y hora de 13,75
- **Entonces** 55,00 (40 %)

**Escenario 3 · Excepción · Número vacío**
- **Dado que** el valor de la hora
- **Cuando** se borra
- **Entonces** «Hay un número vacío, en cero o mal escrito» y «Guardar» queda apagado

**Escenario 4 · Alternativo · Deshacer**
- **Dado que** recién guardado
- **Cuando** se toca «Deshacer»
- **Entonces** vuelve lo anterior

**3 · Relación con otros casos**

CU-REM-236, CU-REM-237.

---

## CU-REM-239 · Lo que llega a la OVT y a la boleta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-239 | FL-REM-15 | Planilla de sueldos › Salidas · Boletas | Construido · versión `2501673` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Novedades del mes», 06/11, P1 a P12) y decisiones de Israel del 23/11 (D4, D5, D6, D7, D8) |

**Historia de usuario.** **Como** quien declara, **quiero** que cada hora vaya a su columna, **para** no corregir la planilla del Ministerio a mano.

**Descripción general.** OVT: «Horas extra» lleva todas (también las de noche) y su monto solo las de día; «Horas recargo nocturno» y su monto, las de noche; «Horas extra dominicales» y su monto, el domingo. El recargo de la jornada de noche va a «Otros bonos y pagos». Faltas, licencia sin goce y atrasos van a «Otros descuentos» con los de la empresa. En la boleta, cada concepto con su nombre y su cantidad.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Rosa en la OVT**
- **Dado que** Rosa del caso 236
- **Cuando** se baja la OVT
- **Entonces** Horas extra 11,5 · Monto 192,50 · Horas recargo nocturno 4,5 · Monto 139,22 · Otros descuentos 128,79

**Escenario 2 · Positivo · Boleta**
- **Dado que** Rosa
- **Cuando** se abre su boleta
- **Entonces** ingresos «Hora extra 7 h 192,50» y «Hora extra con recargo nocturno 4,5 h 139,22»; descuentos «Faltas 1 día 110,00» y «Atrasos 82 min 18,79»

**3 · Relación con otros casos**

CU-REM-236, CU-REM-237.

---

# FL-REM-16 · Vacaciones: el saldo y el kárdex

Para probarlos: Remuneración › Vacaciones. Los números de la escala salen de las pruebas automáticas del motor.

> **05/12/2026 (aviso 23):** las pantallas de CU-REM-240 a 243 cambiaron: Vacaciones es un submenú de pantallas completas y lo que se hacía en ventanas (registrar, ajustar, saldo inicial, configuración) tiene ahora su pantalla o un recuadro en la misma pantalla. Las reglas y los números de esos casos siguen valiendo. Los casos de las pantallas nuevas son CU-REM-276 a 287, al final del documento.

---

## CU-REM-240 · El saldo de cada persona

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-240 | FL-REM-16 | Remuneración › Vacaciones | Construido · versión `a0561b4` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11, P1 a P11; foto del Salar F48) y decisión D7 de Israel |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver cuántos días de vacación le quedan a cada persona y cuánto valen, **para** saber lo que se debe.

**Descripción general.** Una fila por persona activa: ingreso, ganados, usados, saldo y «vale hoy» (saldo × haber ÷ 30; el finiquito usa el promedio). Filtros por ubicación y páginas de 50. Aviso de cuántas personas no tienen su saldo al empezar en Souly y de que falta elegir el sábado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Quien entró en 2008**
- **Dado que** sin saldo inicial
- **Cuando** se abre la lista
- **Entonces** muestra 432,83 y «sin saldo inicial» debajo; arriba, el aviso de cuántas personas no lo tienen

**Escenario 2 · Alternativo · Antes del año**
- **Dado que** alguien que entró hace 9 meses
- **Cuando** se abre la lista
- **Entonces** debajo del saldo, «antes del año»

**3 · Relación con otros casos**

CU-REM-241.

---

## CU-REM-241 · El kárdex: gestiones y escala

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-241 | FL-REM-16 | Remuneración › Vacaciones | Construido · versión `a0561b4` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11, P1 a P11; foto del Salar F48) y decisión D7 de Israel |

**Historia de usuario.** **Como** RRHH, **quiero** ver lo ganado y lo usado por gestión, **para** respaldar el saldo.

**Descripción general.** Cada gestión de aniversario a aniversario: 15 días en la 1.ª a 4.ª, 20 desde la 5.ª, 30 desde la 10.ª (pendiente de confirmar). La en curso se gana por día sobre 360 y se muestra con 5 decimales. Lo usado se descuenta de la gestión más antigua. Con saldo inicial, las gestiones de antes se juntan en una línea.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · La foto del Salar**
- **Dado que** ingreso 01/01/2019, al 21/11/2026
- **Cuando** se abre el kárdex
- **Entonces** gestiones 1.ª a 4.ª con 15, 5.ª a 7.ª con 20 y la 8.ª en curso con 17,77778

**Escenario 2 · Positivo · Diego**
- **Dado que** ingreso 10/03/2021, al 03/11/2026
- **Cuando** se abre el kárdex
- **Entonces** la 5.ª gestión da 20 y la 6.ª en curso lleva 12,94444

**3 · Relación con otros casos**

CU-REM-240.

---

## CU-REM-242 · Registrar una vacación, ajustar y el saldo inicial

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-242 | FL-REM-16 | Remuneración › Vacaciones | Construido · versión `a0561b4` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11, P1 a P11; foto del Salar F48) y decisión D7 de Israel |

**Historia de usuario.** **Como** RRHH, **quiero** registrar las vacaciones y corregir el saldo, **para** que el saldo sea el real aunque la empresa no tenga Asistencia.

**Descripción general.** Registrar una vacación: desde, hasta y días; Souly sugiere los hábiles (lunes a viernes y el sábado según la empresa) y se corrige si hubo feriados. Ajustar el saldo: + o − días con motivo (p. ej. una baja médica en plena vacación). Saldo al empezar en Souly: reemplaza lo ganado y usado antes de su fecha. La ventana muestra cómo queda el saldo. Anular pide confirmar y se puede deshacer. La planilla del mes no cambia.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Una semana**
- **Dado que** sábado medio día
- **Cuando** del lunes 23/11 al domingo 29/11
- **Entonces** sugiere 5,5 días

**Escenario 2 · Positivo · Saldo inicial**
- **Dado que** Álvaro, 432,83 sin saldo inicial
- **Cuando** se cargan 12 días al 23/11
- **Entonces** el saldo queda en 12,00; las gestiones 1.ª a 18.ª «antes de Souly: van en el saldo inicial»

**Escenario 3 · Excepción · Ajuste sin motivo**
- **Dado que** un ajuste de +2
- **Cuando** sin motivo
- **Entonces** «Escriba el motivo del ajuste»; «Guardar» apagado

**Escenario 4 · Alternativo · Más de lo que tiene**
- **Dado que** saldo 3
- **Cuando** se registran 5 días
- **Entonces** «Queda en negativo… (solo aviso)»; se guarda

**3 · Relación con otros casos**

CU-REM-240, CU-REM-243.

---

## CU-REM-243 · Configuración: el sábado y antes del año

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-243 | FL-REM-16 | Remuneración › Vacaciones › Configuración | Construido · versión `a0561b4` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Vacaciones», 03/11, P1 a P11; foto del Salar F48) y decisión D7 de Israel |

**Historia de usuario.** **Como** empresa, **quiero** decir cómo cuenta el sábado y si se puede usar la vacación antes del año, **para** que Souly siga mi política.

**Descripción general.** El sábado: medio día, día completo o no se cuenta; sin opción de fábrica (D7) y con aviso mientras no se elija. Usar antes del año: de fábrica no (la ley la da al cumplir el año). Guardar con lo que cambia, historial y «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Elegir medio día**
- **Dado que** sin elegir
- **Cuando** se elige «Medio día» y se guarda
- **Entonces** desaparece el aviso; la sugerencia de una semana da 5,5

**Escenario 2 · Alternativo · Antes del año**
- **Dado que** marcado
- **Cuando** alguien de 9 meses
- **Entonces** su saldo se puede usar sin aviso

**3 · Relación con otros casos**

CU-REM-242.

---

# FL-REM-17 · Retiros y finiquito

Para probarlos: Indemnización y retiro › Retiros y finiquitos › «Registrar un retiro». Los casos F1 a F5 salen de las pruebas automáticas del motor (HTML «Finiquito y quinquenio», 17/11).

---

## CU-REM-244 · Registrar el aviso de retiro

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-244 | FL-REM-17 | Indemnización y retiro › Retiros y finiquitos | Construido · versión `0e5de00` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D9 de Israel (23/11) y sus comentarios; sesión con Fabiola del 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** registrar que alguien se va, **para** que Souly me diga qué le corresponde y lo saque de las planillas siguientes.

**Descripción general.** Ventana «Registrar un retiro»: persona, fecha del aviso, fecha de retiro (su último día) y motivo del catálogo del Ministerio. Antes de guardar, «Lo que Souly revisa»: tiempo trabajado y si corresponde finiquito (90 días), motivos del art. 16, inamovilidad (embarazo o lactancia en Subsidios), préstamos con saldo y la vacación del saldo. Son avisos: nada frena.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Retiro forzoso**
- **Dado que** Rubén, 7 años
- **Cuando** motivo 10 y fecha 20/02/2027
- **Entonces** «corresponde finiquito», «se pagan 3 promedios de desahucio», el préstamo de 6.000 «no se descuenta» y los días de vacación

**Escenario 2 · Alternativo · Menos de 90 días**
- **Dado que** alguien con 79 días
- **Cuando** se elige el motivo
- **Entonces** «con menos de 90 no corresponde finiquito… puede generarlo igual»; se registra

**Escenario 3 · Alternativo · Inamovilidad**
- **Dado que** una persona con embarazo registrado en Subsidios
- **Cuando** se elige la fecha
- **Entonces** aviso en rojo de las consecuencias legales; se puede registrar igual

**Escenario 4 · Excepción · Ya tiene un retiro**
- **Dado que** persona con un retiro no anulado
- **Cuando** se la elige
- **Entonces** «Ya tiene un retiro registrado»; «Registrar» apagado

**3 · Relación con otros casos**

CU-REM-245.

---

## CU-REM-245 · La planilla del mes del retiro y las siguientes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-245 | FL-REM-17 | Planilla de sueldos › un mes | Construido · versión `0e5de00` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D9 de Israel (23/11) y sus comentarios; sesión con Fabiola del 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5) |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** que quien se va cobre hasta su día y después ya no aparezca, **para** no pagar de más.

**Descripción general.** En el mes del retiro: días pagados hasta la fecha de retiro (si entró ese mes, del ingreso al retiro), con el aviso «Se retira el …: cobra N días (Retiros)». Los bonos por días se prorratean; el bono de antigüedad también, de fábrica desde el 15/12/2026 (aviso 28, CU-REM-325), salvo que la empresa elija «va entero». Desde el mes siguiente queda fuera: «Se retiró el … (Retiros): ya no entra a las planillas». Una planilla abierta pide recalcular.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Rubén en febrero**
- **Dado que** retiro el 20/02/2027
- **Cuando** se abre «Ver qué cambió»
- **Entonces** días 30 → 20 · bonos de la empresa 300 → 200 · total ganado 4.955 → 3.688,33

**Escenario 2 · Positivo · Marzo**
- **Dado que** el mismo retiro
- **Cuando** se genera marzo
- **Entonces** Rubén aparece entre los de afuera con su motivo

**3 · Relación con otros casos**

CU-REM-244.

---

## CU-REM-246 · El finiquito, cuenta por cuenta

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-246 | FL-REM-17 | Indemnización y retiro › Retiros y finiquitos › un retiro | Construido · versión `0e5de00` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D9 de Israel (23/11) y sus comentarios; sesión con Fabiola del 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5) |

**Historia de usuario.** **Como** quien liquida, **quiero** ver cada monto con su cuenta, **para** revisarlo antes de pagar.

**Descripción general.** Promedio de los 3 meses antes del mes de retiro (de las planillas aprobadas; los que falten, se escriben). Indemnización (tiempo × promedio; método A o B si ya cobró un quinquenio), desahucio (3 promedios en el forzoso), aguinaldo del año, vacación (días del saldo × promedio ÷ 30; se corrigen), otros ingresos pactados, RC-IVA de la vacación según la opción y deducciones. Casillas Sí / No de indemnización y desahucio en vencimiento de contrato y conclusión de obra, y del aguinaldo (para no pagarlo dos veces en diciembre).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · F1 renuncia**
- **Dado que** ingreso 05/11/2024, retiro 30/06/2026, 3.300, 9 días tomados, RC-IVA al 13 %
- **Cuando** se calcula
- **Entonces** 5.454,17 + 1.640,83 + 1.737,08 − 225,82 = 8.606,26

**Escenario 2 · Positivo · F2 forzoso**
- **Dado que** ingreso 13/01/2025, retiro 13/02/2026, promedio 3.160, sin RC-IVA
- **Cuando** se calcula
- **Entonces** 3.423,33 + 9.480 + 368,67 + 1.185 = 14.457,00

**Escenario 3 · Positivo · F3 motivo 7**
- **Dado que** promedio 5.000, 13,125 días
- **Cuando** se calcula
- **Entonces** sin indemnización ni desahucio; 3.541,67 + 2.187,50 − 284,38 = 5.444,79

**Escenario 4 · Positivo · F5 con quinquenio**
- **Dado que** Rosa, quinquenio de 20.000 hasta el 14/02/2023, promedio 6.000
- **Cuando** método A / método B
- **Entonces** 28.807,33 / 38.807,33

**Escenario 5 · Alternativo · RC-IVA tributario**
- **Dado que** F1 con la opción de fábrica
- **Cuando** se calcula
- **Entonces** sueldo neto + vacación no pasa los 2 mínimos: RC-IVA 0,00

**3 · Relación con otros casos**

CU-REM-247.

---

## CU-REM-247 · Aprobar, pagar, cerrar sin finiquito y anular

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-247 | FL-REM-17 | Indemnización y retiro › Retiros y finiquitos › un retiro | Construido · versión `0e5de00` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D9 de Israel (23/11) y sus comentarios; sesión con Fabiola del 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5) |

**Historia de usuario.** **Como** quien liquida, **quiero** cerrar el finiquito con su pago, **para** que quede el respaldo.

**Descripción general.** «Aprobar el finiquito» fija los números (pide confirmar). «Reabrir para corregir» vuelve a borrador. El pago: fecha, forma (transferencia, cheque, efectivo), banco y n.º de cheque opcionales, y la fecha del visado; «Marcar como pagado» pide fecha y forma. «Cerrar sin finiquito» (con menos de 90 días, o si la empresa decide). «Anular el retiro» devuelve a la persona a las planillas. Todo queda en el historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Pagar**
- **Dado que** finiquito aprobado
- **Cuando** se escriben fecha y forma y se marca pagado
- **Entonces** estado «Pagado»; los campos quedan en solo lectura

**Escenario 2 · Excepción · Sin forma de pago**
- **Dado que** finiquito aprobado sin forma
- **Cuando** se intenta marcar pagado
- **Entonces** botón apagado: «Falta la fecha y la forma de pago»

**Escenario 3 · Alternativo · Anular**
- **Dado que** un retiro en borrador
- **Cuando** se anula
- **Entonces** la persona vuelve a entrar a las planillas

**3 · Relación con otros casos**

CU-REM-246.

---

## CU-REM-248 · Configuración de retiros

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-248 | FL-REM-17 | Retiros y finiquitos › Configuración | Construido · versión `0e5de00` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D9 de Israel (23/11) y sus comentarios; sesión con Fabiola del 21/11 (HTML «Finiquito y quinquenio», 17/11, casos F1 a F5) |

**Historia de usuario.** **Como** empresa, **quiero** elegir cómo se calcula el finiquito, **para** que siga mi política.

**Descripción general.** Año de 360 (de fábrica) o 365; con quinquenio cobrado, método A (de fábrica) o B; el RC-IVA de la vacación entre las cuatro opciones (de fábrica, planilla tributaria con descuento en el finiquito, a validar con Fabiola); el bono de antigüedad en el mes del retiro: se prorratea o va entero (sin opción de fábrica). **Desde el 14-15/12/2026 (aviso 28)** es una pantalla protegida con dos reglas nuevas y el bono prorrateado de fábrica: ver CU-REM-323 a 325.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Método B**
- **Dado que** configuración en A
- **Cuando** se elige B y se guarda
- **Entonces** los finiquitos en borrador con quinquenio se calculan desde el ingreso, restando lo cobrado

**3 · Relación con otros casos**

CU-REM-246.

---

# FL-REM-18 · Quinquenio

Para probarlos: Indemnización y retiro › Quinquenio. Q1 sale de las pruebas automáticas.

---

## CU-REM-249 · Registrar un quinquenio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-249 | FL-REM-18 | Indemnización y retiro › Quinquenio | Construido · versión `fc2ada3` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (P7, D5, D8; HTML «Finiquito y quinquenio», 17/11, caso Q1) |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** registrar la carta de quinquenio, **para** que Souly calcule el período y el monto.

**Descripción general.** Persona y fecha de la carta. Souly pone el período (5 años desde el ingreso o desde el día siguiente al último cobrado), el promedio de los 3 meses completos antes de la carta (de las planillas aprobadas; los que falten, se escriben) y el monto: promedio redondeado × 5. Dice hasta cuándo se paga (un mes desde la carta). Respaldo opcional (carta, extracto). Si todavía no cumple 5 años, lo dice y no deja registrar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · El caso real Q1**
- **Dado que** ingreso 14/01/2016, un quinquenio cobrado hasta el 13/01/2021, carta en marzo de 2026, sueldos 4.235, 5.082 y 5.082
- **Cuando** se registra
- **Entonces** período 14/01/2021 al 13/01/2026; promedio 4.799,67 × 5 = 23.998,35

**Escenario 2 · Excepción · Antes de los 5 años**
- **Dado que** el próximo período cierra después de la carta
- **Cuando** se elige la persona
- **Entonces** «Todavía no cumple los 5 años: los cumple el …»; «Registrar» apagado

**Escenario 3 · Alternativo · Falta un mes**
- **Dado que** sin planilla aprobada en agosto
- **Cuando** se registra
- **Entonces** pide escribir el total ganado de ese mes

**3 · Relación con otros casos**

CU-REM-250.

---

## CU-REM-250 · Adelanto de indemnización y cobrados antes de Souly

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-250 | FL-REM-18 | Indemnización y retiro › Quinquenio | Construido · versión `fc2ada3` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (P7, D5, D8; HTML «Finiquito y quinquenio», 17/11, caso Q1) |

**Historia de usuario.** **Como** empresa, **quiero** registrar adelantos y quinquenios de antes de Souly, **para** que el finiquito los descuente bien.

**Descripción general.** Adelanto de indemnización: voluntario, con su propio período («cubre hasta»), calculado como la indemnización de ese tiempo. Cobrado antes de Souly: período y monto a mano; queda como pagado. Todos cuentan para el próximo período y para el finiquito (método A o B).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Adelanto**
- **Dado que** desde 15/02/2023, cubre hasta 14/09/2026, promedio 6.000
- **Cuando** se registra
- **Entonces** 3 años, 7 meses: 21.500,00

**Escenario 2 · Positivo · Cobrado antes**
- **Dado que** 2004 a 2009 por 20.000
- **Cuando** se registra como cobrado antes de Souly
- **Entonces** sale de «Ya cumplieron 5 años» ese período; el siguiente empieza en 2009

**3 · Relación con otros casos**

CU-REM-246, CU-REM-249.

---

## CU-REM-251 · Quién ya puede pedirlo, aprobar y pagar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-251 | FL-REM-18 | Indemnización y retiro › Quinquenio | Construido · versión `fc2ada3` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (P7, D5, D8; HTML «Finiquito y quinquenio», 17/11, caso Q1) |

**Historia de usuario.** **Como** RRHH, **quiero** ver quién ya cumplió 5 años y seguir cada quinquenio hasta pagarlo, **para** no pasarme del plazo.

**Descripción general.** Franja «Ya cumplieron 5 años» (solo informa; si lo cobró antes de Souly, se registra y sale). En la lista: Aprobar, Marcar pagado y Anular, con confirmación, historial y «Deshacer». El plazo de pago se pone en rojo si ya pasó.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Pagar**
- **Dado que** un quinquenio aprobado
- **Cuando** se marca pagado
- **Entonces** estado «Pagado»; el finiquito lo descuenta

**Escenario 2 · Alternativo · Plazo vencido**
- **Dado que** carta de hace más de un mes, sin pagar
- **Cuando** se abre la lista
- **Entonces** «pagar hasta el …» en rojo

**3 · Relación con otros casos**

CU-REM-249.

---

# FL-REM-19 · Subsidios de maternidad (rehecho) y bajas médicas

Reemplaza a FL-REM-13 (CU-REM-220 a 229): las bajas salieron de Subsidios y la Caja quedó para después. CU-REM-230 (la marca «De baja» en la planilla) sigue igual.

---

## CU-REM-252 · Registrar un embarazo, con pocos campos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-252 | FL-REM-19 | Subsidios › Maternidad | Construido · versión `6c7625d` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Subsidios · Revisión desde cero», 16/11, decisiones 1 a 8 y casos E1 a E9) y decisiones D10 y D11 de Israel (23/11) |

**Historia de usuario.** **Como** RRHH, **quiero** registrar el embarazo con lo justo, **para** que Souly me diga cada mes qué entregar.

**Descripción general.** Quién trabaja en la empresa; si es el papá, la beneficiaria (nombre y carnet); cuántos hijos; en qué control prenatal está (5.º a 9.º) y su fecha; la fecha probable de parto (se corrige si se adelanta). Desde el registro corre la inamovilidad (D10).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Desde el 5.º control**
- **Dado que** control el 01/12/2026, parto el 15/04/2027
- **Cuando** se registra
- **Entonces** prenatal de diciembre a marzo (4 meses; el mes del parto no lleva, a validar)

**Escenario 2 · Positivo · El papá**
- **Dado que** José, beneficiaria Ximena
- **Cuando** se registra
- **Entonces** la lista dice «Para Ximena»; la inamovilidad corre para él

**Escenario 3 · Alternativo · Mellizos**
- **Dado que** 2 hijos
- **Cuando** se registra
- **Entonces** cada entrega y la natalidad, por 2

**3 · Relación con otros casos**

CU-REM-253.

---

## CU-REM-253 · Lo que toca en el mes: el control y lo que se pierde

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-253 | FL-REM-19 | Subsidios › Maternidad | Construido · versión `6c7625d` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Subsidios · Revisión desde cero», 16/11, decisiones 1 a 8 y casos E1 a E9) y decisiones D10 y D11 de Israel (23/11) |

**Historia de usuario.** **Como** RRHH, **quiero** marcar las entregas del mes, **para** no entregar lo que no corresponde.

**Descripción general.** Prenatal y lactancia de Bs 2.000 por hijo. El prenatal se marca «Trajo el control: entregado»; un mes pasado sin entregar queda «Sin control ese mes: se pierde» (no hay atrasados). Si la persona se retiró, como mucho 2 entregas después del retiro (supuesto: mes a mes); después, «Se retiró: ya pasaron las 2 entregas».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Entregar**
- **Dado que** José, prenatal de noviembre
- **Cuando** se toca «Trajo el control: entregado» y se confirma (desde el 25/11 pide confirmar: ver CU-REM-259)
- **Entonces** «Entregado» con quién; «Quitar» también pide confirmar

**Escenario 2 · Alternativo · Mes pasado**
- **Dado que** un prenatal de octubre sin entregar
- **Cuando** se elige octubre
- **Entonces** «Sin control ese mes: se pierde»; no hay botón

**Escenario 3 · Alternativo · Retiro**
- **Dado que** retiro en enero
- **Cuando** se elige abril
- **Entonces** «Se retiró: ya pasaron las 2 entregas»

**3 · Relación con otros casos**

CU-REM-252.

---

## CU-REM-254 · Nacimiento, inamovilidad, pérdida y sepelio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-254 | FL-REM-19 | Subsidios › Maternidad › un embarazo | Construido · versión `6c7625d` · probado en Brave el 23/11 · **a validar con Fabiola** | Sesión con Fabiola del 21/11 (HTML «Subsidios · Revisión desde cero», 16/11, decisiones 1 a 8 y casos E1 a E9) y decisiones D10 y D11 de Israel (23/11) |

**Historia de usuario.** **Como** RRHH, **quiero** seguir el caso de punta a punta, **para** saber hasta cuándo hay inamovilidad y qué se pagó.

**Descripción general.** La línea de tiempo del caso (prenatal mes a mes, parto y natalidad, lactancia de 12 meses). «Registrar el nacimiento (pasa a lactancia)» con la natalidad de Bs 2.000 por hijo. La inamovilidad: activa desde el registro hasta el año del bebé, con el aviso de consecuencias legales. «Pérdida del embarazo» o «Falleció el bebé» registra el sepelio y cierra el caso sin inamovilidad.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Nacimiento**
- **Dado que** José, parto el 21/03/2027
- **Cuando** se registra el 18/03
- **Entonces** se corta el prenatal; lactancia de marzo a febrero; inamovilidad hasta el 17/03/2028

**Escenario 2 · Positivo · Pérdida**
- **Dado que** un embarazo en prenatal
- **Cuando** «Pérdida del embarazo» y se registra el sepelio
- **Entonces** el caso se cierra: «se pagó el sepelio y termina la inamovilidad»

**3 · Relación con otros casos**

CU-REM-244 (la alerta en Retiros).

---

## CU-REM-255 · Bajas médicas: el registro simple

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-255 | FL-REM-19 | Planilla de sueldos › Bajas médicas | Construido · versión `6c7625d` · probado en Brave el 23/11 · **a validar con Fabiola** | Decisión D11 de Israel (23/11) y decisión 1 de Fabiola (21/11) |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** anotar quién estuvo de baja, **para** tener el dato sin tocar el sueldo.

**Descripción general.** Quién, tipo (enfermedad común, maternidad, accidente de trabajo), desde, hasta y certificado opcional. Editar y anular con confirmación y «Deshacer». No cambia la planilla: la fila de la persona dice «De baja del … al …». Si cae en plena vacación, el saldo se ajusta en Vacaciones. Lo que devuelve la Caja y la planilla de incapacidad quedan para después.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Registrar**
- **Dado que** Rubén, enfermedad común del 10 al 12
- **Cuando** se guarda
- **Entonces** aparece en la lista con 3 días; su fila en la planilla dice «De baja»

**Escenario 2 · Excepción · Se cruza**
- **Dado que** otra baja suya en esas fechas
- **Cuando** se intenta guardar
- **Entonces** «Se cruza con su baja del …»

**3 · Relación con otros casos**

CU-REM-230.

---

# FL-REM-20 · Archivo de novedades (Planillas sin Asistencia)

Para probarlos: Parámetros › Novedades, y un mes en borrador › 2 · Novedades › «Subir Excel».

---

## CU-REM-256 · Configurar cómo viene el archivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-256 | FL-REM-20 | Parámetros › Novedades | Construido · versión `b1f672b` · probado en Brave el 23/11 | Decisión D4 de Israel (23/11): «debe haber una sección donde puedan parametrizar los datos que van a subir a planillas y de su biométricos» |

**Historia de usuario.** **Como** empresa sin Asistencia, **quiero** decirle a Souly cómo viene el Excel de mi reloj, **para** subirlo cada mes sin rehacerlo.

**Descripción general.** Con qué columna se reconoce a cada persona (carnet o código de empleado) y su título; para cada dato de Souly (hora extra, recargo nocturno, hora extra con recargo nocturno, domingo, faltas, licencia sin goce, atrasos), el título en el archivo y la unidad (horas con decimales, hh:mm o minutos; días). Lo que no se usa se deja vacío. Vista de cómo se vería y «Bajar la plantilla con su gente». Guardar con confirmación e historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Atrasos en hh:mm**
- **Dado que** Atrasos en «Minutos»
- **Cuando** se elige «Horas y minutos (02:10)» y se guarda
- **Entonces** el ejemplo muestra 02:10; un archivo con 02:10 carga 130 minutos

**Escenario 2 · Excepción · Sin columna de identificación**
- **Dado que** el título de la columna vacío
- **Cuando** se intenta guardar
- **Entonces** «Escriba la columna que identifica a cada persona»

**3 · Relación con otros casos**

CU-REM-257.

---

## CU-REM-257 · Subir el Excel de novedades

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-257 | FL-REM-20 | Planilla de sueldos › un mes › 2 · Novedades › Subir Excel | Construido · versión `b1f672b` · probado en Brave el 23/11 | Decisión D4 de Israel (23/11): «debe haber una sección donde puedan parametrizar los datos que van a subir a planillas y de su biométricos» |

**Historia de usuario.** **Como** quien arma la planilla, **quiero** subir el archivo del reloj, **para** no escribir las horas una por una.

**Descripción general.** Tres pasos: elegir el archivo (.xlsx o .csv), revisar y aplicar. Busca la fila de títulos aunque el archivo tenga un encabezado arriba. Muestra cuántas personas se cargan, qué columnas trae y cuáles no (esas no se tocan), las filas con error (no se aplican) y las que no son de esta planilla. Aplicar reemplaza, en esas personas, lo cargado en las columnas del archivo y deja una línea en la bitácora. Solo en borrador.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Rubén**
- **Dado que** archivo con «Reporte del reloj» arriba y Rubén (8812307) con 7, 1 y 82
- **Cuando** se sube
- **Entonces** 1 persona · columnas Hora extra, Faltas, Atrasos; no vienen Recargo nocturno, Hora extra con recargo nocturno, Domingo, Licencia sin goce

**Escenario 2 · Alternativo · Carnet de otro**
- **Dado que** una fila con 999999
- **Cuando** se sube
- **Entonces** «1 fila no corresponde a nadie de esta planilla (999999): no se aplican»

**Escenario 3 · Excepción · Texto en una cantidad**
- **Dado que** «x» en Faltas
- **Cuando** se sube
- **Entonces** la fila sale con error y no se aplica

**Escenario 4 · Excepción · Excel antiguo**
- **Dado que** un .xls
- **Cuando** se elige
- **Entonces** «Es un Excel antiguo (.xls). Ábralo en Excel y guárdelo como .xlsx»

**3 · Relación con otros casos**

CU-REM-236, CU-REM-237, CU-REM-256.

---

# Ajustes del 24 y 25/11/2026 · revisión antes del envío a TI (avisos 11 a 16)

Casos nuevos de lo que cambió al revisar las pantallas, al proteger del error de dedo y en la revisión general. Cada uno dice a qué flujo pertenece. Los datos son los de la demo limpia del 25/11 (empresa de 100 personas; respaldo en `maqueta completa /respaldos-demo/demo-limpia-2026-11-25.json`).

---

## CU-REM-258 · Subsidios: la plata del caso y la línea de tiempo por mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-258 | FL-REM-19 | Subsidios › Maternidad › Los embarazos registrados (fila abierta) | Construido · versiones `5870e0b` y `34f822b` · probado en Brave el 24 y 25/11 | Israel, 24/11: «no me gusta la forma del desglose de info de la parte de subsidios» · referencias de Refero: calendario de pagos (Square) y grilla mensual de pagos (ShareWillow) |

**Historia de usuario.** **Como** RRHH, **quiero** ver de un vistazo cuánto le toca a una persona por su embarazo, cuánto ya se entregó y qué falta, **para** no perder entregas ni pagar de más.

**Descripción general.** Al abrir un embarazo, arriba van cuatro montos: Previsto, Entregado, No se entregó (solo si hay) y Por entregar. Abajo, una línea de tiempo con un casillero por mes en tres tramos: prenatal, natalidad y lactancia. Estados de cada casillero: lleno = entregado; con borde = por entregar; gris con «–» = no se entregó (le tocaba y se perdió); tenue y punteado = ya no le toca (después de las 2 entregas tras el retiro, o después del cierre del caso); borde rayado = estimado (la lactancia antes del nacimiento se cuenta desde la fecha probable de parto). El mes de hoy lleva un anillo. La leyenda muestra solo los estados que aparecen. Lo previsto usa lo que de verdad se pagó (la natalidad pagada, el monto de cada entrega) y no cuenta lo que ya no le toca. En la tabla, la columna «Entregado» muestra «entregado de previsto» con una barra.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Un embarazo en curso**
- **Dado que** Gabriela Salazar, 5.º control el 10/11/2026, parto probable el 20/03/2027, con el prenatal de noviembre entregado
- **Cuando** se abre su fila
- **Entonces** Previsto Bs 34.000,00 (4 prenatal + natalidad + 12 lactancia estimada) · Entregado Bs 2.000,00 · Por entregar Bs 32.000,00
- **Y** noviembre lleno, diciembre a febrero con borde, la lactancia con borde rayado y «lactancia estimada» bajo el previsto

**Escenario 2 · Alternativo · Entregas que se perdieron y retiro**
- **Dado que** una persona con meses pasados sin entregar y un retiro el 24/11/2026
- **Cuando** se abre su fila
- **Entonces** los meses pasados sin entrega salen en gris con «–» y suman en «No se entregó»
- **Y** desde el tercer mes después del retiro salen tenues («ya no le toca») y no cuentan en lo previsto

**Escenario 3 · Alternativo · Pérdida del embarazo**
- **Dado que** un caso cerrado por pérdida del embarazo
- **Cuando** se abre su fila
- **Entonces** no aparece la lactancia; la natalidad y los meses después del cierre salen «ya no le toca»; la franja dice «Sin inamovilidad · Se perdió el embarazo o falleció el bebé.»

**Escenario 4 · Excepción · Entregas guardadas antes del 23/11**
- **Dado que** una entrega registrada sin monto (versión anterior)
- **Cuando** se abre el caso
- **Entonces** se cuenta con el monto del subsidio (Bs 2.000 por hijo), no como cero

**3 · Relación con otros casos**

CU-REM-252, CU-REM-253, CU-REM-254, CU-REM-259.

---

## CU-REM-259 · Subsidios: confirmar la entrega del mes o quitarla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-259 | FL-REM-19 | Subsidios › Maternidad › Lo que toca en el mes | Construido · versión `f650f1b` · probado en Brave el 25/11 | Israel, 25/11: «le doy clic y se activa, no hay una verificación para error de dedo» |

**Historia de usuario.** **Como** RRHH, **quiero** que marcar una entrega me pida confirmar, **para** no registrar por error un subsidio que no se entregó.

**Descripción general.** «Trajo el control: entregado» y «Marcar entregado» abren una ventana con la persona, el subsidio, el mes y el monto; en el prenatal recuerda que solo se entrega con el control del mes. El botón marcado es «Cancelar»: un Enter o un Escape apurados no guardan nada. Al guardar, el aviso de abajo trae «Deshacer». Junto a «Entregado», «Quitar» también pide confirmar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Entregar el prenatal**
- **Dado que** José Claros (para Ximena), prenatal de noviembre de 2026, Bs 2.000
- **Cuando** se toca «Trajo el control: entregado» y se elige «Sí, entregado»
- **Entonces** queda «Entregado» con quién lo marcó, y el desglose del caso suma Bs 2.000

**Escenario 2 · Alternativo · Enter apurado**
- **Dado que** la ventana de confirmar abierta
- **Cuando** se aprieta Enter
- **Entonces** se cierra sin guardar (el foco está en «Cancelar»)

**Escenario 3 · Alternativo · Quitar una entrega**
- **Dado que** el prenatal de noviembre entregado
- **Cuando** se toca «Quitar» y se elige «Sí, quitar»
- **Entonces** vuelve a «por entregar» y queda en el historial

**3 · Relación con otros casos**

CU-REM-253, CU-REM-258.

---

## CU-REM-260 · Finiquito: confirmar lo que cambia «A pagar»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-260 | FL-REM-17 | Retiros › un retiro › 4 · El finiquito (en borrador) | Construido · versión `f650f1b` · probado en Brave el 25/11 | Israel, 25/11, sobre el error de dedo · regla del 11/11 para bonos y descuentos |

**Historia de usuario.** **Como** quien arma el finiquito, **quiero** ver cuánto cambia el total antes de guardar un ajuste, **para** no quitar por error una indemnización de Bs 75.000 con un clic.

**Descripción general.** En el finiquito en borrador, seis acciones mueven la plata con un clic: las casillas «Se paga» de la indemnización y del desahucio, «Ya se pagó» del aguinaldo, el método de la indemnización (A/B), el RC-IVA de la vacación (que pasa a ir debajo de su renglón, «Cómo se descuenta») y «Quitar» un ingreso pactado o una deducción. Todas abren «Cambiar el finiquito» con qué cambia y «A pagar: ~~antes~~ → nuevo (diferencia)». Al cancelar, la casilla o el selector quedan como estaban. Lo que se escribe a mano (sueldos del promedio, días de vacación, datos del pago) se guarda al salir del campo, con «Deshacer», y se muestra con formato (4.500,00).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · No pagar la indemnización**
- **Dado que** un retiro por vencimiento de contrato con promedio de Bs 4.500 y A pagar Bs 131.359,87
- **Cuando** se desmarca «Se paga» en la indemnización
- **Entonces** sale «Indemnización: no se paga · A pagar: Bs 131.359,87 → Bs 55.997,37 (−Bs 75.362,50)»
- **Y** con «Sí, cambiar» se guarda y queda en el historial

**Escenario 2 · Alternativo · Cancelar**
- **Dado que** la ventana de un cambio del RC-IVA abierta
- **Cuando** se aprieta Escape
- **Entonces** nada cambia y el selector vuelve a su opción anterior

**Escenario 3 · Alternativo · Quitar una deducción**
- **Dado que** una deducción «Equipo no devuelto» de Bs 800
- **Cuando** se toca «Quitar»
- **Entonces** pide confirmar y muestra que A pagar sube Bs 800,00

**3 · Relación con otros casos**

CU-REM-246, CU-REM-261.

---

## CU-REM-261 · Finiquito: el aguinaldo «Ya se pagó», solo en diciembre

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-261 | FL-REM-17 | Retiros › un retiro › 4 · El finiquito | Construido · versión `27a7112` · probado en Brave el 24/11 | Israel, 24/11: «el check de "va aquí" está mal, ¿cómo funciona?» |

**Historia de usuario.** **Como** quien arma el finiquito de alguien que se va en diciembre, **quiero** marcar que el aguinaldo ya se pagó en su planilla, **para** no pagarlo dos veces.

**Descripción general.** La casilla aparece solo si la persona se retira en diciembre, el único mes en que el aguinaldo puede estar ya pagado. Marcada, el aguinaldo queda en 0 con «Ya se pagó en la planilla de aguinaldo: no va en el finiquito», y desaparece el aviso de diciembre. Desmarcada, vuelve a la regla de fábrica. En los otros meses no hay casilla: el aguinaldo va, proporcional del 1 de enero (o del ingreso) al retiro. Con menos de 90 días: «Menos de 90 días: no corresponde».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Se retira en noviembre**
- **Dado que** un retiro el 24/11/2026
- **Cuando** se mira el renglón del aguinaldo
- **Entonces** no hay casilla y el aguinaldo va por 10 meses y 23 días

**Escenario 2 · Alternativo · Se retira en diciembre y ya cobró**
- **Dado que** un retiro el 15/12/2026, promedio Bs 4.500
- **Cuando** se marca «Ya se pagó» y se confirma
- **Entonces** el aguinaldo pasa de Bs 4.300,00 a 0 y A pagar baja Bs 4.300,00

**3 · Relación con otros casos**

CU-REM-246, CU-REM-260 · prueba automática: `herramientas/probar-finiquito.mjs`.

---

## CU-REM-262 · Generar o aprobar la planilla de un mes que todavía no llegó

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-262 | FL-REM-3 | Planillas › «Generar planilla de …» · Planilla del mes › Aprobar | Construido · versión `5affe3d` · probado en Brave el 25/11 | Israel, 25/11: vio 14 personas «debajo del mínimo» en febrero de 2027 mientras Parámetros decía Bs 3.300 · regla «Souly avisa, no bloquea» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** que Souly me avise si genero o apruebo un mes que todavía no llegó, **para** no aprobar febrero en noviembre por error.

**Descripción general.** Si el mes de la planilla es posterior al mes de hoy: al generarla, una ventana dice «Hoy es 25/11/2026: febrero de 2027 todavía no llegó» y explica que usa los parámetros de ese mes (por ejemplo, un salario mínimo programado); el botón marcado es «No, esperar». Al aprobarla, la ventana suma una franja ámbar: «Febrero de 2027 todavía no llegó (hoy es 25/11/2026)…». El mes en curso y los anteriores se generan de un clic, como antes. No bloquea: se puede adelantar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Mes en curso**
- **Dado que** hoy es noviembre de 2026 y toca generar noviembre
- **Cuando** se toca «Generar planilla de noviembre de 2026»
- **Entonces** se genera sin ventana

**Escenario 2 · Alternativo · Mes futuro**
- **Dado que** hoy es 25/11/2026 y toca generar marzo de 2027
- **Cuando** se toca el botón
- **Entonces** sale la ventana; con Enter no se genera; con «Sí, generarla» se genera y abre el paso 1

**Escenario 3 · Alternativo · Aprobar un mes futuro**
- **Dado que** febrero de 2027 en el último paso de la cadena
- **Cuando** se abre «Aprobar la planilla»
- **Entonces** la ventana trae el aviso ámbar antes de «Al aprobar»

**3 · Relación con otros casos**

CU-REM-09, CU-REM-263.

---

## CU-REM-263 · La alerta del salario mínimo dice de qué mes es

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-263 | FL-REM-5 | Planilla del mes › Revisar y aprobar › observaciones | Construido · versión `a985d3c` · probado en Brave el 25/11 | Israel, 25/11 (pidió la versión corta: «lo veo más cargado de texto») |

**Historia de usuario.** **Como** quien revisa la planilla, **quiero** saber qué salario mínimo se usó en la alerta, **para** no confundirlo con el de hoy que muestra Parámetros.

**Descripción general.** El título del grupo pasa de «Ganan menos que el salario mínimo» a «Ganan menos que el mínimo de febrero de 2027: Bs 3.500». La explicación y los nombres quedan igual.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Mínimo programado**
- **Dado que** Parámetros tiene Bs 3.300 desde el 01/01/2026 y Bs 3.500 desde el 01/01/2027, y 14 personas con haber entre Bs 3.380 y 3.490
- **Cuando** se abren las observaciones de la planilla de febrero de 2027
- **Entonces** dice «Ganan menos que el mínimo de febrero de 2027: Bs 3.500» con 14 personas
- **Y** en una planilla de 2026 no aparece

**3 · Relación con otros casos**

CU-REM-58, CU-REM-262.

---

## CU-REM-264 · Vacaciones: la vacación registrada por adelantado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-264 | FL-REM-16 | Vacaciones › Registrar una vacación · kárdex | Construido · versión `cff6b81` · probado en Brave aislado el 25/11 | Revisión general antes del envío a TI (25/11): la vacación futura no bajaba el saldo ni aparecía |

**Historia de usuario.** **Como** RRHH, **quiero** registrar hoy una vacación que la persona va a tomar el mes que viene, **para** que su saldo ya muestre lo que le queda.

**Descripción general.** Una vacación con fecha posterior a hoy cuenta desde que se registra (son días comprometidos) y en los movimientos lleva la marca «programada». La ventana muestra el saldo antes y después. El finiquito no la cuenta si cae después del retiro.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Vacación programada**
- **Dado que** Adriana Áñez con saldo 130,56 días y hoy 25/11/2026
- **Cuando** se registra una vacación del 07 al 09/12/2026 (Souly sugiere 3 días hábiles)
- **Entonces** la ventana dice «Saldo 130,56 → 127,56 días»; al guardar, el saldo queda en 127,56 y el movimiento dice «programada»

**Escenario 2 · Alternativo · Anular**
- **Dado que** esa vacación registrada
- **Cuando** se anula y se confirma
- **Entonces** el saldo vuelve a 130,56

**3 · Relación con otros casos**

CU-REM-242.

---

## CU-REM-265 · El retiro cuenta para aguinaldo, prima y retroactivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-265 | FL-REM-17 · FL-REM-10 · FL-REM-11 · FL-REM-12 | Pagos anuales › Aguinaldo, Prima y Retroactivo | Construido · versión `50c932f` · probado en Brave aislado el 25/11 | Limpieza de la demo (25/11): el retroactivo frenaba por Jorge, con retiro registrado y la ficha todavía «activa» |

**Historia de usuario.** **Como** quien calcula los pagos anuales, **quiero** que Souly sepa quién se retiró aunque la ficha todavía no tenga la baja, **para** no pagar el aguinaldo dos veces ni dejar a alguien sin su prima.

**Descripción general.** Quien tiene un retiro registrado en Retiros (no anulado) cuenta como dado de baja en esa fecha para el aguinaldo, la prima y el retroactivo. Solo para calcular: no se escribe en la ficha (está en producción; la baja la llevan los desarrolladores).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Aguinaldo**
- **Dado que** Jorge Limachi con retiro el 20/11/2026 y su ficha «activo»
- **Cuando** se genera el aguinaldo
- **Entonces** queda fuera con «Se retiró: el aguinaldo va en su finiquito»

**Escenario 2 · Positivo · Retroactivo**
- **Dado que** el mismo retiro y un retroactivo con meses de septiembre de 2026 a enero de 2027
- **Cuando** se envía a aprobación
- **Entonces** no frena por «no figura en la planilla aprobada»: los meses después del retiro no cuentan

**Escenario 3 · Alternativo · Retiro anulado**
- **Dado que** un retiro anulado
- **Cuando** se calcula
- **Entonces** la persona sigue como activa

**3 · Relación con otros casos**

CU-REM-245, CU-REM-266 · prueba automática: `herramientas/probar-finiquito.mjs` (casos 10).

---

## CU-REM-266 · La baja con fecha de la ficha, en la planilla del mes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-266 | FL-REM-3 · FL-REM-4 | Planilla del mes · Recalcular | Construido · versión `50c932f` · probado en Brave aislado el 25/11 | Limpieza de la demo (25/11): al recalcular octubre salía Edwin, que se fue el 20/01/2027 |

**Historia de usuario.** **Como** quien recalcula una planilla, **quiero** que la persona dada de baja figure en los meses que trabajó, **para** que la planilla y los pagos anuales cuadren.

**Descripción general.** Quien la ficha dice «desvinculado» con fecha de retiro entra a la planilla hasta su último día (con sus días ese mes) y desde el mes siguiente ya no, igual que un retiro de Remuneración › Retiros. Sin fecha en la ficha, no entra.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Positivo · Meses que trabajó**
- **Dado que** Edwin Ticona, desvinculado en su ficha con fecha 20/01/2027
- **Cuando** se recalculan octubre, noviembre y diciembre de 2026
- **Entonces** figura en las tres

**Escenario 2 · Alternativo · Su mes de retiro y después**
- **Dado que** el mismo caso
- **Cuando** se recalculan enero y febrero de 2027
- **Entonces** en enero cobra hasta el 20; en febrero ya no figura

**Escenario 3 · Excepción · Sin fecha**
- **Dado que** una persona desvinculada sin fecha de retiro en la ficha
- **Cuando** se genera cualquier mes
- **Entonces** no entra

**3 · Relación con otros casos**

CU-REM-245, CU-REM-265 · prueba automática: `herramientas/probar-finiquito.mjs` (caso 11).

---

## CU-REM-267 · La boleta muestra el saldo a favor del RC-IVA en el encabezado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-267 | FL-REM-8 | Boletas de pago › Configuración › Qué muestra · la boleta | Construido · versión `ed11224` · probado el 26/11 | Israel, 26/11, al revisar las maquetas de la app |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** elegir que la boleta muestre arriba el saldo a favor del RC-IVA de cada persona, **para** que lo vea sin buscarlo entre los descuentos.

**Descripción general.** Un interruptor más en «Qué muestra», apagado de fábrica. Encendido, el saldo va en el encabezado con los datos de la persona («Bs 22,33 para febrero») y deja de repetirse en el renglón del RC-IVA. Vale para la boleta en pantalla, el PDF, Mis boletas y el celular, y solo en la boleta de sueldo.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con saldo**
- **Dado que** la planilla de enero de 2027 está aprobada y Lucía Fernández presentó un Formulario 110 de Bs 300,50 (le quedan Bs 22,33 a favor)
- **Cuando** en Boletas de pago › Configuración se enciende «Saldo a favor del RC-IVA» y se elige la boleta de Lucía
- **Entonces** el encabezado muestra «Saldo a favor RC-IVA · Bs 22,33 para febrero», resaltado en verde un momento
- **Y** el renglón del RC-IVA dice solo «Form. 110: Bs 300,50», sin repetir el saldo
- **Y** en la pestaña «En el celular» también aparece

**Escenario 2 · Camino feliz · Sin saldo**
- **Dado que** el interruptor está encendido y la persona no tiene saldo a favor
- **Cuando** se mira su boleta
- **Entonces** el encabezado muestra «Bs 0,00 para febrero»

**Escenario 3 · Excepción · Apagado (de fábrica)**
- **Dado que** el interruptor está apagado
- **Cuando** se mira la boleta de Lucía
- **Entonces** el encabezado no lo muestra
- **Y** el saldo sigue en el renglón del RC-IVA, como antes

**Escenario 4 · Excepción · Otras boletas**
- **Dado que** el interruptor está encendido
- **Cuando** se mira una boleta de aguinaldo, prima o retroactivo
- **Entonces** no aparece el saldo

**Escenario 5 · Camino feliz · Guardar**
- **Dado que** se encendió el interruptor
- **Cuando** se pulsa «Guardar» en la barra «Cambios sin guardar»
- **Entonces** las boletas que se publiquen desde ahora lo muestran, y las ya publicadas quedan como se vieron

**3 · Relación con otros casos**

CU-REM-85 (la configuración de la boleta), CU-REM-155 (el QR), FL-REM-9 (el saldo a favor del RC-IVA).

---

## CU-REM-268 · La entrada: Zona HR › Mis remuneraciones

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-268 | FL-REM-21 | App del celular › Zona HR › Mis remuneraciones | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** colaborador que usa la app del celular, **quiero** entrar a lo de mi sueldo desde la Zona HR y ver de una vez mi última boleta, **para** saber cuánto cobré sin buscar.

**Descripción general.** El ícono «Mis remuneraciones» de la Zona HR, que antes no abría nada, abre una pantalla con la última boleta publicada (la de cualquier tipo: sueldo, aguinaldo, prima o retroactivo) con su líquido pagable, y dos entradas: Mis boletas y Mi RC-IVA. Se abre a pantalla completa, sin la barra de pestañas, como el resto de los módulos de la Zona HR. Decisión D1 del 26/11.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con una boleta nueva**
- **Dado que** en «Ver la demo como» se elige «Lucía Fernández Romero · Colaboradora Mobile» y su boleta de la prima 2026 está publicada y sin abrir
- **Cuando** entra a la Zona HR
- **Entonces** el ícono «Mis remuneraciones» lleva un punto verde
- **Y** al tocarlo ve «Su última boleta · Prima 2026 · Bs 4.238,71 · Líquido pagable», con la marca «Nueva» y «Ver boleta»

**Escenario 2 · Camino feliz · Lo que dice Mi RC-IVA**
- **Dado que** la persona tiene saldo a favor y no le pidieron el formulario
- **Cuando** mira la entrada
- **Entonces** Mi RC-IVA dice «Saldo a favor: Bs 22,33»
- **Y** si el área le pidió el Formulario 110 dice «Formulario 110 hasta el 20/02» con un punto naranja; si lo rechazó, «Su formulario volvió: súbalo de nuevo»

**Escenario 3 · Excepción · Sin boletas publicadas**
- **Dado que** la persona todavía no tiene boletas publicadas
- **Cuando** abre Mis remuneraciones
- **Entonces** ve «Todavía no tiene boletas publicadas»

**3 · Relación con otros casos**

CU-REM-86 (Mis boletas en la web), CU-REM-273.

---

## CU-REM-269 · Mis boletas en la app

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-269 | FL-REM-21 | App del celular › Mis remuneraciones › Mis boletas | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** colaborador, **quiero** ver mis boletas por año desde el celular, **para** encontrar la de un mes o la de un pago anual.

**Descripción general.** El año se elige en un selector (con muchos años no entran como botones; Refero: PayPal). Debajo, «Sueldo» con los meses del año, de la más nueva a la más vieja, y «Pagos del año» con el aguinaldo, la prima y el retroactivo. Cada fila: el nombre, la fecha de publicación, el líquido y «Nueva» hasta que se abre. La que se está corrigiendo (planilla reabierta) aparece «En corrección», sin monto y sin abrirse.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Elegir el año**
- **Dado que** Lucía tiene boletas de 2026 y una de enero de 2027 en corrección
- **Cuando** abre Mis boletas
- **Entonces** el selector muestra 2027, con «Enero 2027 · En corrección»
- **Y** al elegir 2026 aparecen en «Pagos del año» la Prima 2026 (Bs 4.238,71) y el Aguinaldo 2026 (Bs 13.291,67), con «Nueva»

**Escenario 2 · Excepción · En corrección**
- **Dado que** la planilla de un mes se reabrió y su boleta todavía no se publicó de nuevo
- **Cuando** se toca esa fila
- **Entonces** no se abre: dice que la empresa la está corrigiendo y que le avisarán

**3 · Relación con otros casos**

CU-REM-86, CU-REM-150 a 153 (reabrir), CU-REM-270.

---

## CU-REM-270 · La boleta en la app: la boleta tal cual, compartir y descargar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-270 | FL-REM-21 | App del celular › Mis boletas › una boleta | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** colaborador, **quiero** ver mi boleta igual que la de papel y poder mandarla, **para** presentarla en un banco o un trámite.

**Descripción general.** Es la misma boleta de la web y del PDF, en su modo celular (los datos en dos columnas, los ingresos encima de los descuentos), sobre un fondo gris como una hoja (Refero: Revolut, Loowner). Arriba: volver, el nombre, «Compartir» y «Descargar». Abajo: el aviso de que el área ve que la abrió y «Descargar PDF», siempre a mano. Abrirla la marca «vista» y descargarla, «descargada»: es lo que el área ve en Boletas del mes. Decisión D2 del 26/11: se comparte y se descarga.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Abrirla**
- **Dado que** la boleta de la prima 2026 de Lucía está publicada y sin abrir
- **Cuando** la abre desde Mis boletas o desde «Ver boleta»
- **Entonces** ve la boleta con el encabezado de la empresa, «BOLETA DE PAGO · Prima 2026», sus datos, ingresos, descuentos, el líquido pagable y el monto en letras
- **Y** abajo, «El área de planillas ve que la abrió el 26/11»
- **Y** en Boletas de pago › Boletas del mes, para RRHH, figura como vista

**Escenario 2 · Camino feliz · Descargar**
- **Cuando** toca «Descargar PDF» (abajo) o el ícono de descarga (arriba)
- **Entonces** sale el PDF de la boleta, el mismo que imprime RRHH
- **Y** queda «descargada»

**Escenario 3 · Camino feliz · Compartir**
- **Cuando** toca «Compartir»
- **Entonces** en la app real se abre el menú del teléfono con el PDF (WhatsApp, correo, otra app)
- **Y** en el prototipo, que corre en una computadora, avisa «En el celular se elige WhatsApp, correo u otra app para mandar el PDF»

**Escenario 4 · Camino feliz · Lo configurado**
- **Dado que** la empresa encendió «Saldo a favor del RC-IVA» y el QR en Configuración de la boleta
- **Cuando** abre una boleta de sueldo
- **Entonces** el saldo aparece en el encabezado y el QR al final, igual que en la web

**3 · Relación con otros casos**

CU-REM-83, CU-REM-86, CU-REM-155, CU-REM-267.

---

## CU-REM-271 · Mi RC-IVA en la app: lo que tiene que hacer, arriba

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-271 | FL-REM-21 | App del celular › Mis remuneraciones › Mi RC-IVA | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** colaborador, **quiero** saber de un vistazo si tengo que entregar el Formulario 110 y cuánto me ahorra, **para** decidir si junto facturas.

**Descripción general.** Bajo el título explica la sigla («El impuesto que se descuenta de su sueldo»). Arriba, una sola tarjeta según el caso: si paga RC-IVA, la tarea (el pedido del área si lo hay, con «Faltan N días» en la última semana, la fecha límite, cuánto pagaría sin facturas, cuánto le cubre su saldo actualizado con la UFV y con cuántas facturas pagaría Bs 0, y el botón); si no paga, «Con su sueldo no paga RC-IVA», tranquila, con «Subir un formulario igual». El saldo a favor aparece solo si tiene. Abajo, mes a mes: si presentó formulario, lo que se le retuvo y lo que le quedó a favor.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Paga RC-IVA**
- **Dado que** Lucía tiene Bs 22,33 a favor y su sueldo de febrero de 2027 paga RC-IVA
- **Cuando** abre Mi RC-IVA
- **Entonces** ve «Formulario 110 de febrero · Entréguelo hasta el sábado 20/02», «Sin facturas paga Bs 1.212,55», «Su saldo a favor ya cubre Bs 22,58 (actualizado con la UFV)» y «Con unos Bs 9.328 en facturas paga Bs 0»
- **Y** el botón «Subir Formulario 110», y «Si no usa la app, entréguelo al área de planillas»
- **Y** debajo, «Saldo a favor · Bs 22,33 · Se usa en su planilla de febrero»

**Escenario 2 · Camino feliz · No paga**
- **Dado que** el sueldo de la persona no llega a pagar RC-IVA
- **Cuando** abre Mi RC-IVA
- **Entonces** ve «Con su sueldo no paga RC-IVA. No necesita juntar facturas ni entregar el Formulario 110», sin botón destacado

**Escenario 3 · Excepción · El área lo rechazó**
- **Dado que** el área rechazó su formulario con un motivo
- **Cuando** abre Mi RC-IVA
- **Entonces** ve el motivo arriba y el botón dice «Subir de nuevo»

**Escenario 4 · Camino feliz · Su saldo cubre todo**
- **Dado que** el saldo actualizado cubre todo el impuesto del mes
- **Entonces** ve «Su saldo cubre todo: este mes no se le retiene nada»

**3 · Relación con otros casos**

FL-REM-9, CU-REM-272.

---

## CU-REM-272 · Subir el Formulario 110 desde el celular

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-272 | FL-REM-21 | App del celular › Mi RC-IVA › Formulario 110 | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** colaborador, **quiero** subir mi Formulario 110 con una foto desde el celular, **para** no tener que llevar el papel.

**Descripción general.** Dos datos: la casilla 693 (el crédito de sus facturas; debajo dice a cuántas facturas equivale) y la foto o el PDF. «Agregar foto o PDF» abre una hoja desde abajo con «Tomar foto», «Elegir de la galería» y «Subir un PDF» (Refero: REKKI). La foto se achica sola antes de guardarla. «Enviar formulario» se activa cuando está todo. Al enviar vuelve a Mi RC-IVA con el aviso «Formulario enviado al área de planillas» y la tarjeta muestra los pasos: «Usted lo envió» (hecho), «El área lo revisa» (en curso) y «Entra en su planilla» (falta), con lo que pasaría si se verifica (Refero: Coinbase). Mientras no se verifica, «Cambiar el formulario». Llega al Registro del RC-IVA como «Por verificar», igual que el que se sube desde la web.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Enviar**
- **Dado que** la foto es obligatoria en Parámetros › RC-IVA
- **Cuando** Lucía escribe 120,50 en la casilla 693, toca «Agregar foto o PDF», elige «Elegir de la galería» y una foto
- **Entonces** dice «Equivale a Bs 926,92 en facturas» y la foto queda «Lista para enviar», con «Quitar»
- **Y** al tocar «Enviar formulario», en el Registro del RC-IVA de febrero figura Lucía con Bs 120,50, «Por verificar», subido por ella

**Escenario 2 · Excepción · Falta la foto**
- **Dado que** la foto es obligatoria
- **Cuando** escribe el monto sin foto
- **Entonces** dice «Falta la foto o el PDF de su formulario» y «Enviar formulario» no se activa

**Escenario 3 · Excepción · Un monto muy grande (error de dedo)**
- **Dado que** el monto es mucho más que su RC-IVA del mes
- **Cuando** lo escribe
- **Entonces** pide marcar «Revisé el monto: es Bs …» antes de poder enviarlo

**Escenario 4 · Camino feliz · Cambiarlo**
- **Dado que** lo envió y el área todavía no lo verificó
- **Cuando** toca «Cambiar el formulario»
- **Entonces** abre el formulario con el monto y la foto que había mandado

**3 · Relación con otros casos**

FL-REM-9 (el Registro y verificar), CU-REM-271.

---

## CU-REM-273 · Quien no tiene ficha en la planilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-273 | FL-REM-21 | App del celular › Zona HR › Mis remuneraciones | Construido · versión `8dd2a7d` · probado en Brave aislado el 26/11 | Maquetas «App de Souly · Remuneración» v2 (26/11) · decisiones de Israel del 26/11 (D1, D2) |

**Historia de usuario.** **Como** usuario de la app sin ficha en la planilla, **quiero** que se me diga por qué no veo nada, **para** no pensar que es un error.

**Descripción general.** Las boletas y el RC-IVA se leen de la ficha de cada persona. Si la cuenta no está unida a una ficha, Mis remuneraciones lo dice.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Excepción · Sin ficha**
- **Dado que** en «Ver la demo como» se elige «Carlos Mendoza Ríos · Colaborador Mobile»
- **Cuando** abre Zona HR › Mis remuneraciones
- **Entonces** ve «Su cuenta no está unida a una ficha» y cómo probarlo en la demo, sin el punto verde en el ícono

**3 · Relación con otros casos**

CU-REM-268.

---

## CU-REM-274 · Mis vacaciones en la app

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-274 | FL-REM-21 | App del celular › Mis remuneraciones › Mis vacaciones | Construido · versión `791e38d` · probado en Brave aislado el 26/11 | Israel, 26/11: «que tenga todo lo necesario en información para el colaborador en el tema de remuneración»; eligió estas dos |

**Historia de usuario.** **Como** colaborador, **quiero** saber cuántos días de vacación me quedan, **para** planificarlas sin preguntar al área.

**Descripción general.** Solo para leer. El mismo kárdex que ve RRHH en Remuneración › Vacaciones, con las vacaciones registradas por adelantado ya descontadas. Arriba, los días que le quedan; si todavía no cumple el año, lo que va ganando y desde qué fecha podrá usarlos. Debajo, la gestión en curso (cuántos días le corresponden y cuántos lleva ganados), cada gestión con lo que ganó, usó y le queda, y lo registrado (vacaciones, programadas, ajustes, saldo al empezar en Souly). Al pie, la escala (15, 20 y 30 días) y que para pedir una vacación hable con su jefe o el área. En la entrada, la fila dice «Le quedan N días» o «Podrá usar N días desde el …».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Antes de cumplir el año**
- **Dado que** Lucía entró el 01/02/2026 y hoy es 26/11/2026
- **Cuando** abre Mis vacaciones
- **Entonces** ve «Va ganando 12,29 días · Podrá usarlos desde el 01/02/2027, cuando cumpla un año»
- **Y** la 1.ª gestión «en curso», del 01/02/2026 al 31/01/2027, y «Todavía no tiene vacaciones registradas»

**Escenario 2 · Camino feliz · Con años y vacaciones registradas**
- **Dado que** la persona tiene varias gestiones, tomó 10 días en julio, tiene un ajuste de +2 por una baja médica y 5 días programados para enero
- **Cuando** abre Mis vacaciones
- **Entonces** ve «Le quedan N días», la gestión en curso con 20 días que le corresponden, cada gestión con lo que le queda (lo usado se descuenta de la más antigua)
- **Y** en lo registrado, la vacación de enero con la marca «programada»

**Escenario 3 · Excepción · Usó más de lo que tiene**
- **Dado que** registraron más días de los que tenía
- **Entonces** ve el aviso «Usó N días más de los que tiene»

**Escenario 4 · Excepción · Sin fecha de ingreso**
- **Entonces** ve «Falta su fecha de ingreso» y que lo consulte con el área

**3 · Relación con otros casos**

FL-REM-16 (Vacaciones), CU-REM-264 (la vacación programada).

---

## CU-REM-275 · Mis préstamos y anticipos en la app

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-275 | FL-REM-21 | App del celular › Mis remuneraciones › Mis préstamos y anticipos | Construido · versión `791e38d` · probado en Brave aislado el 26/11 | Israel, 26/11: «que tenga todo lo necesario en información para el colaborador en el tema de remuneración»; eligió estas dos |

**Historia de usuario.** **Como** colaborador, **quiero** ver cuánto debo a la empresa y cuánto me van a descontar, **para** que no me sorprenda la boleta.

**Descripción general.** Solo para leer. Lo pagado sale de las planillas aprobadas, como en Descuentos › Préstamos. Arriba, «Debe en total». Cada préstamo con su motivo, su estado (Al día, Cuota incompleta, Termina este mes, Por aprobar), lo que pagó y lo que le falta con una barra, la cuota del mes (número de cuota y total) y cuál es la última. Los descuentos «a una persona» en cuotas, lo adelantado de más que se devuelve en cuotas, la quincena (monto y cuándo se pagó la última) y los anticipos puntuales (pedido, aprobado, rechazado o pasado a préstamo). Los préstamos pagados, al final. Sin nada de eso: «No debe nada a la empresa».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Sin deudas**
- **Dado que** Lucía no tiene préstamos, anticipos ni quincena
- **Cuando** abre Mis préstamos y anticipos
- **Entonces** ve «No debe nada a la empresa», y en la entrada la fila dice lo mismo

**Escenario 2 · Camino feliz · Un préstamo y un descuento en cuotas**
- **Dado que** tiene un préstamo de Bs 6.000 en 12 cuotas y un descuento de Bs 900 en 3 cuotas por un celular dañado
- **Cuando** abre la pantalla
- **Entonces** ve «Debe en total Bs 6.900,00», el préstamo con «Pagó / Le falta», la cuota del mes «n de 12» y la última cuota, y el descuento con su cuota «n de 3»

**Escenario 3 · Camino feliz · Quincena y anticipos**
- **Dado que** cobra quincena del 40 % y pidió dos anticipos, uno aprobado por Bs 800 y otro pendiente
- **Entonces** ve «Quincena · Bs 5.800 cada mes», el aprobado «Se descuenta en la planilla de febrero 2027» y el pendiente «espera la aprobación»

**Escenario 4 · Camino feliz · Préstamo por aprobar o pagado**
- **Dado que** un préstamo espera aprobación
- **Entonces** dice «Todavía no se descuenta: espera la aprobación»
- **Y** un préstamo ya pagado aparece en «Préstamos pagados»

**3 · Relación con otros casos**

FL-REM-7 (descuentos, préstamos y anticipos), CU-REM-131 a 140.

---

# FL-REM-16 (aviso 23) · Vacaciones reestructuradas

Para probarlos: «Datos de la demo › Vacaciones de ejemplo» (abajo a la izquierda), que lleva a Remuneración › Vacaciones › Solicitudes. Las fechas de los ejemplos salen del día en que se cargan. La app: «Ver la demo como» Lucía en el celular › Zona HR › Mis remuneraciones › Mis vacaciones.

---

## CU-REM-276 · Saldos: la lista, «Ver en» y la descarga

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-276 | FL-REM-16 | Vacaciones › Saldos | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** quien lleva las planillas, **quiero** ver el saldo de todos con lo tomado, lo por tomar y lo pedido, **para** saber lo que se debe y lo que viene.

**Descripción general.** Una fila por persona: ganados, tomados, por tomar, saldo, pedidos y vale hoy. Filtros de ubicación, un filtro de avisos (antes del año, sin saldo inicial, acumula más de 2 gestiones, falta el ingreso), páginas de 50. «Ver en» duodécimas (5 decimales) o días enteros. Descargar Excel (números exactos) o PDF. La fila abre el kárdex; «Registrar una vacación» y «Programar» arriba.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Días enteros**
- **Dado que** una persona en su gestión en curso tiene un saldo con fracción
- **Cuando** elige «Ver en: Días enteros»
- **Entonces** el saldo pierde solo la fracción de la gestión en curso, cortando, y el valor en Bs no cambia

**Escenario 2 · Alternativo · Quien acumula**
- **Dado que** Rubén no tiene saldo al empezar en Souly e ingresó en 2019
- **Cuando** se filtra «Acumula más de 2 gestiones»
- **Entonces** aparece Rubén con su aviso

**Escenario 3 · Camino feliz · Excel**
- **Cuando** se elige Descargar › Excel
- **Entonces** baja un .xlsx con una fila por persona y los días como números exactos

**3 · Relación con otros casos**

CU-REM-240, CU-REM-277.

---

## CU-REM-277 · El kárdex de una persona y el kárdex descargado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-277 | FL-REM-16 | Vacaciones › Saldos › una persona · Kárdex descargado | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** el kárdex de cada persona en pantalla y para firmar, **para** respaldar el saldo.

**Descripción general.** Encabezado con foto, cargo, unidad, ingreso y Anterior/Siguiente. Resumen (saldo, tomados, por tomar, pedidos, vale hoy, próxima vacación), la tabla por gestión como el Salar (rango de fechas, días ganados, utilizados y disponibles, total; las gestiones viejas ya usadas se juntan en una fila con «Ver una por una»), sus vacaciones y los ajustes. «Ajustar el saldo» (motivo de 6 letras o más) y «Saldo al empezar en Souly» en un recuadro de la misma pantalla. Descargar kárdex: hoja A4 para imprimir y firmar, o Excel.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con saldo inicial**
- **Dado que** Mario tiene saldo al empezar en Souly al 01/01 del año pasado
- **Cuando** se abre su kárdex
- **Entonces** lo usado antes de Souly se reparte desde la gestión más antigua y se marca «antes de Souly»

**Escenario 2 · Camino feliz · La hoja para firmar**
- **Cuando** se elige Descargar kárdex › PDF
- **Entonces** se ve la hoja A4 con empresa, foto, antigüedad, resumen, tabla por gestión, sus vacaciones, ajustes y líneas de firma; «Imprimir o guardar como PDF»

**Escenario 3 · Excepción · Ajuste sin motivo**
- **Cuando** se escribe un ajuste con un motivo de menos de 6 letras
- **Entonces** no deja guardar

**3 · Relación con otros casos**

CU-REM-241, CU-REM-242, CU-REM-276.

---

## CU-REM-278 · Registrar una vacación en su pantalla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-278 | FL-REM-16 | Vacaciones › Registrar una vacación | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** cargar una vacación ya decidida viendo cómo se cuentan los días, **para** no equivocarme con feriados ni sábados.

**Descripción general.** Persona, días completos o medio día (mañana o tarde; no aparece si la Configuración no permite medio día), desde, hasta, retorno sugerido y días (se pueden corregir y volver a lo calculado), comentario. A la derecha, «Así se cuentan los días»: una fila por fecha, con «es feriado» en los hábiles; el total y el saldo antes → después. Nace «Cargada por RRHH», aprobada, con su evento en el historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Una semana**
- **Dado que** se elige de lunes a viernes
- **Entonces** cuenta 5 días y el retorno es el lunes siguiente

**Escenario 2 · Alternativo · Un feriado**
- **Cuando** se marca el miércoles como feriado
- **Entonces** cuenta 4 días

**Escenario 3 · Excepción · Se cruza**
- **Dado que** la persona ya tiene una vacación aprobada o pedida esos días
- **Entonces** avisa «Se cruza con otra vacación suya» con sus fechas y estado; RRHH decide si guarda

**3 · Relación con otros casos**

CU-REM-242, CU-REM-264.

---

## CU-REM-279 · Revisar, aprobar y rechazar una solicitud

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-279 | FL-REM-16 | Vacaciones › Solicitudes · una solicitud | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** revisar lo pedido desde el celular con todo lo que necesito para decidir, **para** responder sin ir de pantalla en pantalla.

**Descripción general.** La lista muestra «Por aprobar» de entrada, con lo que pide, el retorno y «A tener en cuenta» (antes del año, cómo queda el saldo, quién más de su unidad sale). La solicitud: papeleta, «Para decidir», quién aprueba y en qué paso va, nota para la persona, la línea de tiempo de su unidad y Anterior/Siguiente («Por aprobar: 1 de 3»). Aprobar y Rechazar se confirman en la franja de abajo. Aprobar el último paso la deja aprobada y pasa a la siguiente.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Aprobar**
- **Dado que** Mario pide 5 días y RRHH es el único paso
- **Cuando** se elige Aprobar… › Sí, aprobar
- **Entonces** dice «Su saldo baja de A a A − 5», queda aprobada y se abre la siguiente por aprobar

**Escenario 2 · Alternativo · Rechazar**
- **Cuando** se elige Rechazar… con una nota de 6 letras o más
- **Entonces** queda rechazada y la persona lee la nota en Mis solicitudes

**Escenario 3 · Alternativo · Cadena de dos pasos**
- **Dado que** la Configuración pide jefe inmediato y después RRHH
- **Cuando** se aprueba el primer paso
- **Entonces** sigue por aprobar y le toca a RRHH; un paso sin nadie en el cargo se salta

**Escenario 4 · Excepción · Pide más de lo que tiene**
- **Dado que** la Configuración no deja pedir más de lo que se tiene
- **Entonces** no deja aprobar; si lo deja, queda como excepción

**3 · Relación con otros casos**

CU-REM-280, CU-REM-285, CU-REM-286.

---

## CU-REM-280 · La papeleta de vacación

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-280 | FL-REM-16 | Solicitudes o Todas › una vacación › Papeleta | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** imprimir la papeleta para que la firmen, **para** tener el respaldo en papel.

**Descripción general.** El formulario «Solicitud de vacación» con los datos de Souly: empresa, N° y fecha, foto y datos de la persona, fechas, retorno, días, comentario, saldo antes − esta vacación = después (calculado sin esta vacación) y, si se elige, de qué gestión se descuenta (desde la más antigua). Sello según el estado (por aprobar, aprobada con fecha y quién, rechazada con motivo, anulada). Por duplicado con línea para cortar. Las casillas de arriba cambian lo que lleva para todas (Configuración › B, con deshacer).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Por duplicado**
- **Cuando** se abre la papeleta
- **Entonces** salen el original para RRHH y la copia para la persona en la misma hoja

**Escenario 2 · Alternativo · Sin duodécimas**
- **Cuando** se quita «Las duodécimas»
- **Entonces** los saldos de la papeleta salen en días enteros y el cambio queda en el historial de la Configuración

**3 · Relación con otros casos**

CU-REM-279, CU-REM-285.

---

## CU-REM-281 · Programación: el plan del año

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-281 | FL-REM-16 | Vacaciones › Programación · Programar | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** programar las vacaciones del año y ver quién falta, **para** planificar coberturas.

**Descripción general.** Franja del plan (el año que viene desde octubre): cuántos de los que ya cumplieron el año tienen algo programado y quién falta. Lista o Calendario (persona × mes). Programar: varias filas por persona con el saldo encadenado y errores por fila (fecha pasada, se cruza, fechas al revés); «Enviar a aprobación» o «Aprobar ahora». La programada aprobada lleva la fecha límite para confirmar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Dos filas**
- **Dado que** se programan dos semanas para una persona
- **Entonces** la segunda fila parte del saldo que dejó la primera

**Escenario 2 · Excepción · Fecha pasada**
- **Cuando** una fila empieza hoy o antes
- **Entonces** dice «Solo se programa a futuro» y esa fila no se guarda

**3 · Relación con otros casos**

CU-REM-282, CU-REM-287.

---

## CU-REM-282 · Programar por lote con Excel

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-282 | FL-REM-16 | Vacaciones › Programación › Programar por lote | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** cargar el plan de toda la empresa desde un Excel, **para** no programar uno por uno.

**Descripción general.** Cuatro pasos. (1) La plantilla trae a las personas con su código (C-001), nombre, unidad y saldo, y una hoja de instrucciones. (2) Subir el .xlsx o .csv, o usar el archivo de ejemplo. (3) Revisión fila por fila sin guardar nada: lista, con aviso (pide más que su saldo, antes del año) o con error (código sin persona, faltan fechas, al revés, fecha pasada, sin días hábiles, se cruza con otra vacación o con otra fila); descargar las filas con error con «Qué corregir». (4) Resumen. Cada vacación lleva «Por lote: archivo, fila N» en su historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El archivo de ejemplo**
- **Cuando** se elige «Usar el archivo de ejemplo»
- **Entonces** la revisión muestra las filas listas, con aviso y con error, y deja importar solo las válidas

**Escenario 2 · Excepción · Se cruza en el mismo archivo**
- **Dado que** dos filas de la misma persona se pisan
- **Entonces** la segunda queda con error «Se cruza con la fila N de este mismo archivo»

**3 · Relación con otros casos**

CU-REM-281.

---

## CU-REM-283 · Todas las vacaciones y anular

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-283 | FL-REM-16 | Vacaciones › Todas las vacaciones · una vacación | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** ver todas las vacaciones con su origen y su historia, **para** corregir y responder dudas.

**Descripción general.** Filtros por estado, origen y persona; Exportar a Excel. Se pueden marcar varias y «Anular seleccionadas» con un motivo. El detalle: datos, historial (fecha y hora, qué pasó, quién, comentario), papeleta, kárdex, Anular con motivo y «Revisar» si está por aprobar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Anular**
- **Cuando** se anula una vacación aprobada con un motivo
- **Entonces** los días vuelven al saldo y queda «Anulación» en el historial

**Escenario 2 · Alternativo · Filtrar por origen**
- **Cuando** se elige «Pedida desde el celular»
- **Entonces** solo quedan esas

**3 · Relación con otros casos**

CU-REM-279.

---

## CU-REM-284 · Los reportes de vacaciones

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-284 | FL-REM-16 | Reportes › Vacaciones | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH o contabilidad, **quiero** sacar los reportes de vacaciones en Excel o PDF, **para** presentarlos y provisionar.

**Descripción general.** Siete reportes, cada uno en su pantalla con filtros, vista previa y «El archivo trae»: saldos a una fecha (con o sin detalle por gestión), kárdex por persona (una o todas; el Excel con una hoja por persona), vacaciones en un período, cronograma, cumplimiento del plan con semáforo, valor de los saldos (siempre exacto) y papeletas. Los días respetan «Ver en» y los decimales de la Configuración; el dinero, siempre exacto.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Saldos a una fecha**
- **Cuando** se elige una fecha de corte anterior a hoy
- **Entonces** cuenta solo lo tomado hasta esa fecha y se descarga en Excel o PDF

**Escenario 2 · Camino feliz · Kárdex de todos**
- **Cuando** se elige «Todas las personas» y Descargar Excel
- **Entonces** baja un archivo con una hoja por persona

**Escenario 3 · Alternativo · Sin programación**
- **Dado que** nadie programó en el año elegido
- **Entonces** el cumplimiento del plan dice que no hay programadas y lleva a Programación

**3 · Relación con otros casos**

CU-REM-276, CU-REM-277.

---

## CU-REM-285 · La configuración de vacaciones: A a E

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-285 | FL-REM-16 | Vacaciones › Configuración | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** decidir cómo funcionan las vacaciones en mi empresa, **para** que el sistema siga nuestras reglas.

**Descripción general.** A · reglas de la empresa (escala de la ley, sábado, antes del año). B · cómo se ven los días (RRHH, celular, decimales de los reportes, qué lleva la papeleta). C · solicitudes desde el celular (sí/no, medio día: todos / solo RRHH / no, quién aprueba: RRHH / jefe y RRHH / cadena de 1 a 5 pasos con jefe, jefe del jefe, RRHH, un cargo o una persona; días para responder y qué pasa si no responde; pedir más de lo que tiene). D · programación (confirmar, recordar, se anula sola, semáforo). E · quién las maneja (Asistencia Pro, próximamente, apagado). Se edita un borrador; «Guardar (N)» deja en el historial lo que cambió y el aviso trae Deshacer.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cadena**
- **Cuando** se elige «Una cadena personalizada» y se agrega un paso «Un cargo»
- **Entonces** pide elegir el cargo antes de guardar y «Así queda» muestra la ruta

**Escenario 2 · Alternativo · Medio día solo RRHH**
- **Cuando** se elige «Solo RRHH, al registrar»
- **Entonces** el celular solo deja pedir días completos y Registrar sigue ofreciendo medio día

**Escenario 3 · Excepción · Días que no cierran**
- **Cuando** «se anula sola» es mayor que «recordarle»
- **Entonces** no deja guardar y dice por qué

**3 · Relación con otros casos**

CU-REM-243, CU-REM-279, CU-REM-286.

---

## CU-REM-286 · Pedir, cancelar y confirmar vacaciones desde la app

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-286 | FL-REM-21 | App del celular › Mis remuneraciones › Mis vacaciones | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** colaborador, **quiero** pedir mis vacaciones y responder lo que RRHH programó desde el celular, **para** no tener que ir al área.

**Descripción general.** Mis vacaciones muestra lo que le queda como diga la Configuración › B (de fábrica, días enteros; «y 0,56 de día que sigue sumando»), lo aprobado por tomar y lo pedido, y los días por gestión. «Por confirmar»: lo programado, con Confirmar o «No puedo» con motivo. «+ Solicitar vacaciones» (si la empresa lo permite): calendario de rango, medio día solo si se permite, días y retorno, cómo queda el saldo, comentario. «Mis solicitudes»: estado de cada una, cancelar mientras está por aprobar y el motivo del rechazo. Lo que pide llega a Vacaciones › Solicitudes con su N° de papeleta.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Pedir**
- **Dado que** Lucía toca el lunes 11 y el viernes 15 de enero
- **Entonces** ve «5 días · vuelve el lun 18/01» y «Enviar solicitud · 5 días»
- **Y** al enviar, aparece en Mis solicitudes «Por aprobar» y en Vacaciones › Solicitudes

**Escenario 2 · Alternativo · Antes del año**
- **Dado que** Lucía todavía no cumple el año
- **Entonces** «Le quedan 0» y avisa «Pide más de lo que tiene: RRHH decide»

**Escenario 3 · Alternativo · Cancelar**
- **Cuando** cancela una solicitud por aprobar y confirma
- **Entonces** queda «Cancelada · La canceló la persona»

**Escenario 4 · Camino feliz · Confirmar lo programado**
- **Dado que** RRHH le programó una vacación aprobada
- **Cuando** toca Confirmar
- **Entonces** queda confirmada; con «No puedo» y un motivo, queda anulada y los días vuelven

**Escenario 5 · Excepción · La empresa no deja**
- **Dado que** la Configuración no deja pedir más de lo que tiene
- **Entonces** con más días que su saldo el botón no deja enviar

**3 · Relación con otros casos**

CU-REM-274, CU-REM-279, CU-REM-285.

---

## CU-REM-287 · El vencimiento de una programada sin confirmar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-287 | FL-REM-16 | Vacaciones (todas las pantallas) | Construido · probado en Brave aislado el 05/12 con «Vacaciones de ejemplo» | Maqueta «Vacaciones reestructuradas» v2 aprobada por Israel el 05/12: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.» |

**Historia de usuario.** **Como** RRHH, **quiero** que lo programado que nadie confirmó se anule solo, **para** que el saldo no quede comprometido de más.

**Descripción general.** Una programada aprobada que la persona no confirmó se anula sola al pasar su fecha límite (N días antes del inicio, Configuración › D) y los días vuelven al saldo. Queda «Anulada · venció sin confirmar» con el evento «Vencimiento» (quien: Souly). En el sistema real, un proceso diario; en el prototipo, al abrir Vacaciones.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Vence**
- **Dado que** una programada aprobada tiene fecha límite ayer y no se confirmó
- **Cuando** se abre Vacaciones
- **Entonces** queda anulada y su historial dice «Vencimiento»

**Escenario 2 · Alternativo · Sin confirmar en la Configuración**
- **Dado que** la Configuración dice «No: aprobada ya vale»
- **Entonces** no vence nada

**3 · Relación con otros casos**

CU-REM-281, CU-REM-285.

---

# FL-REM-6 · FL-REM-7 (aviso 24) · A quién le toca desde un Excel

Para probarlos: «Datos de la demo › Empresa grande de ejemplo» (100 personas, FarmaVida), y después Bonos › Catálogo › «+ Nuevo bono» (o Descuentos › Catálogo › «+ Nuevo descuento») › 3 · A quién le toca › «Desde un Excel». Para un Excel propio con errores, escriba en uno cualquiera CI, nombre, «Agencia», «Depto» y «Cargo» con abreviaturas («Vtas», «Suc. 16 de Julio»), un CI que no existe y una persona repetida.

---

## CU-REM-288 · Armar la plantilla

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-288 | FL-REM-6 · FL-REM-7 | Un bono o descuento › 3 · A quién le toca › Desde un Excel › Armar la plantilla | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** bajar una plantilla con las columnas que necesito y los nombres de Organización en listas, **para** llenarla sin escribir mal la sucursal o el área.

**Descripción general.** Pantalla entera. Columnas: CI (fija), Código, Nombre completo, los niveles de Organización encendidos (con su nombre) y Cargo; se recuerdan para la próxima vez. «Quién entra»: todo el personal (agrega «¿Aplica?», con «Sí» a quien hoy le toca) o vacía. A la derecha, el Excel como va a salir. El archivo trae tres hojas: «Lista», «Cómo llenarla» y «Listas de Souly»; las columnas de Organización y Cargo con lista desplegable (avisa, pero deja escribir otra cosa) y «¿Aplica?» con «Sí, No». Después de bajarla: «Ya la llené: subirla».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Con todo el personal**
- **Cuando** se baja la plantilla con «Todo el personal»
- **Entonces** trae a las 100 personas menos los cargos externos, ordenadas por lugar y nombre, con la columna «¿Aplica?» y las tres hojas

**Escenario 2 · Vacía**
- **Cuando** se elige «Vacía»
- **Entonces** desaparece «¿Aplica?» y el archivo trae solo los títulos: todas las filas que se escriban entran

**Escenario 3 · Las columnas se recuerdan**
- **Dado que** se quitó «Cargo» y se bajó la plantilla
- **Cuando** se vuelve a armar otra
- **Entonces** «Cargo» sigue sin marcar; el CI no se puede quitar nunca

**3 · Relación con otros casos**

CU-REM-91 y 92 (los niveles de Organización), CU-REM-289.

---

## CU-REM-289 · Subir el archivo y decir qué es cada columna

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-289 | FL-REM-6 · FL-REM-7 | Desde un Excel › Subir · Columnas | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** subir el Excel que ya tengo, aunque no sea la plantilla de Souly, **para** no tener que copiar los datos a otro archivo.

**Descripción general.** Se arrastra o se elige un .xlsx o .csv. Si es la plantilla de Souly (todos los títulos son de Souly y está el CI), pasa directo a revisar. Si es un Excel propio, aparece «Columnas»: Souly adivina cada una por el título y por lo que trae (una columna con Sí/No es «¿Aplica?»), muestra ejemplos, marca en rojo los valores que no están en Organización y dice «Reconocida», «Elegida» o «No se usa». No deja seguir sin CI ni Código, ni con dos columnas para el mismo dato.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · La plantilla de Souly**
- **Cuando** se sube la plantilla llenada
- **Entonces** no aparece «Columnas»: la barra de pasos dice «El archivo · Revisar y corregir»

**Escenario 2 · Un Excel propio**
- **Dado que** el archivo tiene «Cód.», «Apellidos y nombres», «Agencia» y «Depto»
- **Cuando** se sube
- **Entonces** se reconocen como Código, Nombre completo, Sucursal y Unidad, y la barra de pasos suma «Columnas»

**Escenario 3 · Excepción · Sin CI ni Código**
- **Dado que** ninguna columna es CI ni Código
- **Entonces** no deja seguir y dice por qué

**3 · Relación con otros casos**

CU-REM-288, CU-REM-290.

---

## CU-REM-290 · Revisar y corregir lo que no coincide con Organización

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-290 | FL-REM-6 · FL-REM-7 | Desde un Excel › Revisar y corregir | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** ver lo que Souly leyó y corregir ahí mismo lo mal escrito, **para** no volver a Excel por cada error.

**Descripción general.** Arriba: con «Sí», listas, por corregir y no entran. Filtros por estado, 20 por página. El CI decide; sucursal, área y cargo solo controlan. Mayúsculas, tildes y espacios no son error. En rojo, lo que no está como en Organización: una lista con el más parecido primero (★), que reconoce abreviaturas, siglas y errores de dedo; lo corregido queda tachado con ✕ para deshacer. «Corregir de una vez» arregla todas las filas con el mismo valor. Corregir cambia lo leído, nunca Organización.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Corregir de una vez**
- **Dado que** «Vtas» está en varias filas
- **Cuando** se usa «Corregir de una vez» con la propuesta «Ventas»
- **Entonces** todas esas filas pasan a «Corregida» y el número de listas sube

**Escenario 2 · Sin tildes**
- **Dado que** una fila dice «logistica»
- **Entonces** se toma como «Logística» sin marcarla en rojo

**Escenario 3 · Abreviatura**
- **Dado que** una fila dice «Suc. 16 de Julio»
- **Entonces** la lista propone primero «★ Sucursal 16 de Julio»

**3 · Relación con otros casos**

CU-REM-291, CU-REM-292.

---

## CU-REM-291 · El CI de otra persona, el CI que no existe y las filas que no entran

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-291 | FL-REM-6 · FL-REM-7 | Desde un Excel › Revisar y corregir | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** que Souly me avise si un CI no es de quien creo, **para** no darle el bono a la persona equivocada.

**Descripción general.** En ámbar, si el valor existe en Organización pero la ficha de esa persona dice otro («En Souly: Casa Matriz Equipetrol»); en el área cuenta también la de arriba. Se pregunta «¿Es ella?»: «Sí, le aplica igual» o «No, sacarla de la lista». Un CI que no existe: «CI no encontrado», se corrige ahí («Buscar») o se saca. No entran: la misma persona en otra fila (entra la primera), los cargos Externos y las filas sacadas; «Volver a ponerla» las devuelve. Con «¿Aplica?», solo cuentan las que dicen Sí, S, X, 1 u OK.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · El CI es de otra sucursal**
- **Dado que** la fila dice «Sucursal El Prado» y la ficha dice Casa Matriz Equipetrol
- **Cuando** se elige «Sí, le aplica igual»
- **Entonces** la fila pasa a «Corregida» y entra

**Escenario 2 · Corregir el CI**
- **Dado que** el CI no existe
- **Cuando** se escribe el bueno y «Buscar»
- **Entonces** la fila encuentra a la persona; si ya estaba en otra fila, queda «No entra: Repetida»

**Escenario 3 · Repetida**
- **Dado que** la misma persona está en las filas 4 y 19
- **Entonces** la 19 dice «No entra: Repetida: ya está en la fila 4»

**3 · Relación con otros casos**

CU-REM-290, CU-REM-292.

---

## CU-REM-292 · Usar la lista: reemplazar, sumar y deshacer

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-292 | FL-REM-6 · FL-REM-7 | Desde un Excel › Revisar y corregir · el bloque 3 | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** seguir aunque queden filas por corregir y poder deshacer, **para** que una fila mala no frene a las otras 190.

**Descripción general.** El botón dice «Usar estas N personas»: las por corregir y las que no entran quedan afuera. «Descargar el archivo revisado» devuelve el archivo con «Estado en Souly». Si el bono ya tenía una lista: «Reemplazarla» (marcado) o «Sumar a la lista». Al volver al bono: «Se cargaron N personas desde {archivo}, con M celdas corregidas. Todavía falta guardar», con «Deshacer». Nada queda guardado hasta guardar el bono.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se usa la lista con 20 listas y 2 por corregir
- **Entonces** el bono vuelve con 20 personas, el aviso y «Así queda» con «Le toca a las 20 personas de la lista…»

**Escenario 2 · Sumar**
- **Dado que** el bono ya tiene 20 personas
- **Cuando** se sube otro archivo con «Sumar a la lista»
- **Entonces** quedan las 20 más las nuevas, sin repetir

**Escenario 3 · Deshacer**
- **Cuando** se usa «Deshacer» en el aviso
- **Entonces** el bloque vuelve a lo que había antes de subir

**3 · Relación con otros casos**

CU-REM-293.

---

## CU-REM-293 · La lista en el bono: fija, guardada y en el historial

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-293 | FL-REM-6 · FL-REM-7 | Un bono o descuento › 3 · A quién le toca › Desde un Excel | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** ver qué archivo se subió, quién y cuándo, **para** saber de dónde sale la lista.

**Descripción general.** La tarjeta del archivo (nombre, quién, cuándo, filas, personas, celdas corregidas) con «Subir otra vez» y «Descargar la lista». La tabla «En la lista», con «Quitar» y «Quitar a todas». La lista es fija: quien cambia de sucursal o de área sigue; quien se va de la empresa sale solo; los Externos nunca. No se mezcla con «Solo con nombre» al cambiar de modo. Sin lista no se puede guardar («Suba la lista desde un Excel»). Al guardar, el historial dice «Subió la lista {archivo}: N personas, M celdas corregidas». En Carga mensual, aceptar la propuesta de sumar a alguien lo agrega a esta lista.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Guardar**
- **Cuando** se guarda el bono con la lista
- **Entonces** vuelve al catálogo, la regla dice «N personas de una lista de Excel» y el historial anota la subida

**Escenario 2 · Cambiar de modo y volver**
- **Dado que** el bono tiene una lista de 20
- **Cuando** se pasa a «Solo con nombre» y se vuelve a «Desde un Excel»
- **Entonces** siguen las mismas 20, sin mezclarse con las de «Solo con nombre»

**Escenario 3 · Excepción · Sin lista**
- **Dado que** se eligió «Desde un Excel» y no se subió nada
- **Entonces** «Así queda» dice «Suba la lista desde un Excel» y no deja guardar

**3 · Relación con otros casos**

CU-REM-42, CU-REM-97, CU-REM-294.

---

## CU-REM-294 · Lo mismo en un descuento

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-294 | FL-REM-7 | Un descuento › 3 · A quién le toca › Desde un Excel | Construido · probado con Playwright el 08/12 con «Empresa grande de ejemplo» | Maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3 aprobada por Israel el 08/12: «listo lo puedo subir al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** subir la lista de un descuento igual que la de un bono, **para** no aprender dos formas.

**Descripción general.** Los pasos CU-REM-288 a 293, con «descuento» en vez de «bono» en todos los textos, también en «Cómo llenarla». El historial del descuento junta la subida de la lista con lo del respaldo firmado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se sube una lista en un descuento nuevo
- **Entonces** los textos dicen «descuento» y el resultado es el mismo que en un bono

**3 · Relación con otros casos**

CU-REM-97, CU-REM-288 a 293.

---

## CU-REM-295 · Registrar el retiro en página entera, con «Así quedaría»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-295 | FL-REM-17 | Retiros y finiquitos › Registrar un retiro (página entera) | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** registrar el retiro viendo cuánto le tocaría, **para** no tener que calcularlo aparte antes de decidir.

**Descripción general.** «Registrar un retiro» abre una página (`/remuneracion/retiros/nuevo`), no una ventana. A la derecha, el finiquito estimado se actualiza al elegir persona, último día y motivo; con un motivo no forzoso, dice cuánto más sería si fuera forzoso. Si no hay planillas aprobadas de los 3 meses del promedio, lo dice en vez de mostrar Bs 0.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se elige a Rodrigo Vargas, un último día y el motivo 1
- **Entonces** «Así quedaría» muestra el total y sus renglones, y «Registrar el retiro» se habilita; al registrar abre la página del retiro

**Escenario 2 · Sin planillas del promedio**
- **Cuando** se elige a alguien sin planillas aprobadas de esos 3 meses
- **Entonces** el panel dice que todavía no se puede estimar y que los sueldos se escriben en el paso «El finiquito»

**Escenario 3 · Ya tiene un retiro**
- **Cuando** se elige a alguien con un retiro no anulado
- **Entonces** el botón queda apagado con «Ya tiene un retiro registrado»

**3 · Relación con otros casos**

CU-REM-244, CU-REM-296.

---

## CU-REM-296 · Las revisiones nuevas: vacación programada, aguinaldo y quinquenio pedido

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-296 | FL-REM-17 | Retiros y finiquitos › Registrar · Lo que Souly revisó | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** que Souly me avise lo que el retiro cruza con otros módulos, **para** no pagar dos veces ni olvidar algo.

**Descripción general.** Además de las de antes (90 días, art. 16, inamovilidad, préstamo, vacación), Souly revisa: una vacación aprobada o pendiente que empieza después del último día (al registrar se anula, con evento, y los días se pagan en el finiquito); la planilla de aguinaldo del año (en camino o aprobada); un quinquenio pedido sin pagar; y muestra el plazo de pago. Todo solo avisa.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Vacación programada**
- **Cuando** la persona tiene una vacación aprobada que empieza después del último día
- **Entonces** aparece en ámbar; al registrar, la vacación queda «anulada» con el motivo del retiro y el historial del retiro lo anota

**Escenario 2 · Quinquenio pedido**
- **Cuando** la persona tiene un quinquenio «Pedido · por revisar» o aprobado sin pagar
- **Entonces** aparece el aviso; el finiquito no lo toma en cuenta hasta que esté pagado

**Escenario 3 · Nada frena**
- **Cuando** hay avisos en ámbar o rojo
- **Entonces** se puede registrar igual

**3 · Relación con otros casos**

CU-REM-244, CU-REM-295.

---

## CU-REM-297 · El finiquito ordenado como el formulario del Ministerio

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-297 | FL-REM-17 | Un retiro › El finiquito | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** ver el finiquito en el mismo orden que el papel, **para** revisarlo contra el formulario sin buscar.

**Descripción general.** El bloque trae las marcas del formulario: II el promedio por concepto (A haber básico, B cada bono o ingreso, de las planillas aprobadas; lo que falta se escribe), III el promedio, C desahucio, D indemnización con años, meses y días por separado, aguinaldo, vacación, IV total, E descuentos (RC-IVA con el saldo a favor de su última planilla como dato, préstamos con autorización, deducciones), los quinquenios cobrados como texto y V el líquido con su literal en mayúsculas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se abre el retiro de Carla Mendoza
- **Entonces** el orden es II, III, C, D, aguinaldo, vacación, IV, E, V; el literal coincide con el líquido

**Escenario 2 · Meses escritos**
- **Cuando** un mes del promedio no tiene planilla
- **Entonces** la fila «Total escrito a mano» deja escribirlo mientras el finiquito esté en borrador, y la fila «A · Haber básico» no aparece si ningún mes vino de planilla

**Escenario 3 · Cambio que mueve la plata**
- **Cuando** se cambia el RC-IVA de la vacación o se quita una deducción
- **Entonces** pide confirmar con el líquido antes y después

**3 · Relación con otros casos**

CU-REM-246.

---

## CU-REM-298 · El préstamo se descuenta solo con la autorización firmada

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-298 | FL-REM-17 | Un retiro › El finiquito › E | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** descontar un préstamo del finiquito solo si la persona lo autorizó, **para** no descontar algo que no se puede.

**Descripción general.** Cada préstamo con saldo aparece debajo de E con «Firmó la autorización: descontar». Al usarlo, pide confirmar y el saldo pasa a ser un renglón de E; se puede quitar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Con autorización**
- **Cuando** se pulsa «Firmó la autorización: descontar» y se confirma
- **Entonces** aparece «Saldo del préstamo» en E y el líquido baja en ese monto

**Escenario 2 · Sin autorización**
- **Cuando** no se pulsa
- **Entonces** no se descuenta; la revisión ya avisó que queda «Por resolver» en Descuentos

**3 · Relación con otros casos**

CU-REM-246, CU-REM-297.

---

## CU-REM-299 · Aprobar el finiquito con la cadena de Parámetros › Aprobación

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-299 | FL-REM-17 | Un retiro › Aprobar | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** Quien aprueba, **quiero** aprobar el finiquito como apruebo la planilla, **para** que no lo apruebe cualquiera.

**Descripción general.** «Enviar a aprobar» congela el finiquito y lo pone «Para aprobar» con la cadena vigente. Cada paso muestra quién lo aprueba; quien no está ve el motivo. En la demo hay «Aprobar como … (demo)». «Devolver al borrador» pide un comentario opcional. Al aprobar el último paso pasa a «Formulario y carpeta».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** Marco Flores está «Para aprobar» y aprueba quien está en el paso
- **Entonces** queda «Formulario y carpeta» con la aprobación y la fecha

**Escenario 2 · No le toca**
- **Cuando** entra una cuenta que no está en el paso
- **Entonces** no ve «Aprobar»: ve a quién le toca

**Escenario 3 · Devolver**
- **Cuando** se devuelve con un comentario
- **Entonces** vuelve a borrador, se puede corregir y el historial guarda el comentario

**3 · Relación con otros casos**

CU-REM-247.

---

## CU-REM-300 · El formulario del Ministerio en Excel y PDF

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-300 | FL-REM-17 | Un retiro › Formulario del Ministerio y carpeta | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** bajar el formulario del Ministerio ya lleno, **para** no copiarlo a mano.

**Descripción general.** Aprobado, «Descargar el Excel» baja la plantilla del Ministerio llena (hojas «FINIQUITO» y «Datos»), con el nombre `Finiquito_Apellido-Apellido-Nombre_fecha.xlsx`. «PDF · 3 copias» abre la impresión del mismo papel en Folio. La descarga queda en el historial.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se descarga el Excel de Carla Mendoza
- **Entonces** al abrirlo, la hoja «FINIQUITO» trae su nombre, el motivo, C, D, el total y el literal iguales a la pantalla

**Escenario 2 · PDF**
- **Cuando** se pulsa «PDF · 3 copias»
- **Entonces** se abre la impresión con tres copias del formulario

**Escenario 3 · Sin datos ajenos**
- **Cuando** se revisan las propiedades del archivo y sus nombres definidos
- **Entonces** no traen el nombre de ninguna empresa ni persona real

**3 · Relación con otros casos**

CU-REM-297, CU-REM-301.

---

## CU-REM-301 · La carpeta para visar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-301 | FL-REM-17 | Un retiro › Formulario del Ministerio y carpeta | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** saber qué falta llevar al Ministerio, **para** no volver dos veces.

**Descripción general.** La lista de requisitos de la Jefatura de Trabajo con su número (RM 840/21 y RM 1104/22) y «N de M». Souly marca lo que ya tiene (boletas, OVT, carnet, empresa, pago); lo demás se sube o se marca. La carta de renuncia solo aparece si el motivo es voluntario.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se marcan las copias firmadas y se suben el depósito y el extracto
- **Entonces** cada uno pasa a verde y la cuenta sube

**Escenario 2 · Motivo no voluntario**
- **Cuando** el motivo es retiro forzoso
- **Entonces** no aparece la carta de renuncia

**Escenario 3 · Pagado**
- **Cuando** el retiro ya está pagado
- **Entonces** la carpeta se ve pero no se cambia

**3 · Relación con otros casos**

CU-REM-300, CU-REM-302.

---

## CU-REM-302 · Preparar el pago, el visado y cerrar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-302 | FL-REM-17 | Un retiro › Pago · Visado · Cierre | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** preparar el pago antes y cerrar al volver del Ministerio, **para** que el pago quede con su respaldo.

**Descripción general.** En «Pago»: forma, banco, N.º y copia; «Pago preparado» necesita la forma. En «Visado»: fecha, Jefatura, N.º de trámite (opcional) y el finiquito visado; «Pagado y cerrado» necesita fecha y archivo. «Cierre» resume la planilla, la OVT, la Gestora y la vacación.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se prepara el pago y después se sube el visado con su fecha
- **Entonces** queda «Pagado y cerrado» y la lista lo muestra en «Pagados» con la fecha del visado

**Escenario 2 · Falta algo**
- **Cuando** se intenta cerrar sin el finiquito visado
- **Entonces** el botón está apagado y dice qué falta

**3 · Relación con otros casos**

CU-REM-247, CU-REM-301.

---

## CU-REM-303 · El plazo de pago y las versiones

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-303 | FL-REM-17 | Retiros y finiquitos (lista) · Un retiro | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** ver qué finiquitos se están venciendo y rehacer uno observado, **para** cumplir el plazo y no perder lo anterior.

**Descripción general.** El plazo cuenta 15 días desde el último día: en la lista, chip con la fecha, ámbar a 7 días o menos, rojo vencido; arriba, los indicadores «Pasó el plazo» y «Vencen en 7 días o menos». Aprobado o preparado, «Calcular otra versión» vuelve a borrador con los datos de hoy y guarda la anterior con su monto en «Versiones».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Plazo**
- **Cuando** un retiro en curso tiene el último día hace 10 días
- **Entonces** su chip está en ámbar y cuenta en «Vencen en 7 días o menos»

**Escenario 2 · Versión**
- **Cuando** se pulsa «Calcular otra versión» en un finiquito aprobado
- **Entonces** queda en borrador y «Versiones» muestra la v1 con su monto

**3 · Relación con otros casos**

CU-REM-247.

---

## CU-REM-304 · La fecha y el motivo de retiro en la OVT y la novedad «R»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-304 | FL-REM-17 | Planilla del Ministerio (OVT) · Gestora (SIP) | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** que las planillas del mes digan que la persona se retiró, **para** presentarlas bien.

**Descripción general.** En el mes del retiro, la OVT llena «FECHA DE RETIRO» y «MOTIVO RETIRO» (código del catálogo). El archivo de la Gestora lleva la novedad «R» con la fecha; si entró y se fue el mismo mes, va la «R».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se descarga la OVT del mes de un retiro
- **Entonces** su fila trae la fecha y el código del motivo

**Escenario 2 · Gestora**
- **Cuando** se descarga el archivo de la Gestora de ese mes
- **Entonces** su fila trae «R» y la fecha

**3 · Relación con otros casos**

CU-REM-245.

---

## CU-REM-305 · Registrar, revisar, corregir, rechazar y el adelanto de menos de 5 años

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-305 | FL-REM-18 | Quinquenio › Registrar quinquenio (página entera) · un quinquenio | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** RRHH, **quiero** registrar y revisar el quinquenio en una página con su historia, **para** decidir con todo a la vista.

**Descripción general.** Registrar es una página (`/remuneracion/quinquenio/nuevo`): tipo, carta, desde (fijo), hasta (5 años o, en el adelanto, la fecha que se elija, también menos de 5 años), la historia en una línea, el promedio por concepto y «Así quedaría». La página de un quinquenio tiene los pasos Pedido, Revisar y aprobar (cadena), Formulario y carpeta (Excel con el título «QUINQUENIO» o «ADELANTO DE INDEMNIZACIÓN»), Pago y Visado. «Corregir el período» y «Rechazar» (con motivo).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Adelanto corto**
- **Cuando** se registra un adelanto hasta una fecha a 3 años del ingreso
- **Entonces** se acepta y el monto sale de años, meses y días sobre el promedio

**Escenario 2 · Quinquenio antes de tiempo**
- **Cuando** se elige quinquenio con menos de 5 años a la fecha de la carta
- **Entonces** dice cuándo cumple y sugiere «Adelanto»

**Escenario 3 · Excel del adelanto**
- **Cuando** se descarga el Excel de Andrés Rojas
- **Entonces** el subtítulo dice «ADELANTO DE INDEMNIZACIÓN», el título grande «FINIQUITO» y dice «Sigue trabajando»

**Escenario 4 · Rechazar**
- **Cuando** se rechaza sin motivo
- **Entonces** no deja: el motivo es obligatorio

**3 · Relación con otros casos**

CU-REM-249 a 251, CU-REM-306.

---

## CU-REM-306 · Pedir el quinquenio desde el celular y los reportes

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-306 | FL-REM-18 | App › Mis remuneraciones › Mi quinquenio · Reportes de indemnización | Construido · probado con Playwright el 08/12 con «Casos de finiquito» | Maqueta «Finiquito y quinquenio · Flujos mejorados» aprobada por Israel el 08/12: «aplica finiquito y quinquenio al prototipo» |

**Historia de usuario.** **Como** Colaborador · Gerencia, **quiero** pedir mi quinquenio sin papel · ver cuánto hay que prever, **para** no depender de una carta · planificar la caja.

**Descripción general.** En la app, «Mi quinquenio» muestra el pedido en camino, «Pedir mi quinquenio» si ya cumplió 5 años, o cuándo cumple. Al pedir, revisa el período y los 3 meses y marca que el pedido vale como carta; llega a Quinquenio «Pedido · por revisar» desde el celular. Si faltan meses, RRHH los escribe; sin monto no se aprueba. En Indemnización y retiro › Reportes: la provisión de indemnización por sucursal y los quinquenios de los próximos 12 meses, con Excel y PDF.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Pedir**
- **Cuando** una persona con 5 años cumplidos marca la casilla y envía
- **Entonces** ve «Pedido · por revisar» y RRHH lo ve en Quinquenio con «desde el celular»

**Escenario 2 · Todavía no**
- **Cuando** la persona no cumple 5 años
- **Entonces** ve la fecha en que cumple y no puede pedir

**Escenario 3 · Provisión**
- **Cuando** se abre Reportes
- **Entonces** la tabla por sucursal suma el total y cada sucursal se abre con sus personas; quien no tiene las 3 planillas aprobadas sale con el haber del contrato marcado

**3 · Relación con otros casos**

CU-REM-305.

---

## CU-REM-307 · La escala de vacaciones se configura

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-307 | FL-REM-16 | Vacaciones › Configuración › A · Días por año (la escala) | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» | Revisión de Israel del 11/12: «en configuración debe estar la escala de vacaciones y que sea parametrizable»; la forma, de la tabla del D.S. 17288 que dejó en la bandeja («puede ser algo como eso») |

**Historia de usuario.** **Como** RRHH, **quiero** ver la escala de la ley y poner la de mi empresa al lado, **para** que el saldo, el kárdex y el finiquito usen nuestra regla sin depender de una consulta legal.

**Descripción general.** Se ve como el decreto (D.S. 17288 del 18/03/1980, art. 1.º), sin mostrar la norma en la pantalla. Una fila por año cumplido de trabajo, de «De 1 a 2 años cumplidos» a «De 10 años cumplidos adelante», con la columna «La ley» (15, 20 y 30, en negrita donde cambia) y la columna «Su empresa», editable. Cada fila es una gestión: la de «5 a 6 años cumplidos» es la 5.ª. La empresa puede dar más días (se marca «+N sobre la ley»), nunca menos (en rojo, y no deja guardar). «+ Agregar un año» extiende la tabla para dar más desde cierta antigüedad; también hay «Quitar el último año» y «Volver a la de la ley». Debajo dice «Así queda» en una frase y, antes de guardar, cuántas personas cambian de saldo y cuánto suman los saldos antes y después. Al guardar queda en el historial y se puede deshacer. La gestión en curso sigue ganándose por día sobre 360.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Dar más que la ley**
- **Dado que** la escala es la de la ley
- **Cuando** en «De 8 a 9 años cumplidos» se escribe 25
- **Entonces** la fila dice «+5 sobre la ley», «Así queda» dice «15 días hábiles con 1 a 4 años cumplidos, 20 con 5 a 7, 25 con 8, 20 con 9 y 30 con 10 o más» y el aviso dice cuántas personas cambian de saldo, con el total antes y después

**Escenario 2 · Alternativo · Guardar y ver el efecto**
- **Cuando** se guarda
- **Entonces** el historial dice «Escala: … → …»; el saldo, el kárdex (y su nota al pie), la app y el finiquito usan la escala nueva; lo usado no cambia

**Escenario 3 · Excepción · Menos que la ley**
- **Cuando** en «De 4 a 5 años cumplidos» se escribe 10
- **Entonces** la fila se pone en rojo («menos que la ley»), dice «No puede dar menos días que la ley: revise 4 años» y Guardar queda apagado; una fila vacía tampoco deja guardar

**Escenario 4 · Alternativo · Agregar un año y volver a la de la ley**
- **Cuando** se elige «+ Agregar un año»
- **Entonces** la última fila pasa a «De 10 a 11 años cumplidos» y aparece «De 11 años cumplidos adelante»; «Volver a la de la ley» repone 15, 20 y 30

**3 · Relación con otros casos**

CU-REM-240, CU-REM-285, CU-REM-308.

---

## CU-REM-308 · El calendario de feriados y quién los marca

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-308 | FL-REM-16 | Vacaciones › Configuración › A · Feriados · Registrar · Programar · Por lote | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» (agregar un feriado nuevo, sin probar en el navegador) | Revisión de Israel del 11/12 al probar el aviso 23 en Brave: feriados «que sea parametrizable para rrhh o el usuario» |

**Historia de usuario.** **Como** RRHH, **quiero** tener el calendario de feriados de la empresa, **para** que Souly no cuente un feriado como día de vacación y el retorno lo salte.

**Descripción general.** La Configuración trae los feriados nacionales de Bolivia de 2026 y 2027, por año, con fecha, nombre y alcance (Nacional, Departamental o De la empresa). Se agrega un feriado con fecha y nombre (una fecha repetida no se puede) y se quita cualquiera. Al elegir fechas en Registrar, Programar, Programar por lote, el celular y los ejemplos, Souly marca solos los feriados que caen («Feriado · Año Nuevo · no se cuenta»), no los cuenta y el retorno los salta. Cada vacación guarda sus feriados: cambiar el calendario después no toca lo ya cargado. «¿Quién puede marcar o desmarcar un feriado en una vacación?»: RRHH, al registrar, programar y revisar (de fábrica); RRHH y también el colaborador al pedir; o nadie (vale solo el calendario).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Registrar sobre un feriado**
- **Dado que** el 25/12/2026 está en el calendario
- **Cuando** se registra del lun 21/12 al vie 25/12
- **Entonces** el 25/12 dice «Feriado · Navidad · no se cuenta», descuenta 4 días y vuelve el lun 28/12

**Escenario 2 · Alternativo · Marcar otro día**
- **Dado que** la Configuración deja marcar a RRHH
- **Cuando** en «Así se cuentan los días» se elige «es feriado» en un día hábil
- **Entonces** ese día no se cuenta y el retorno se corre; «no es feriado» lo deshace, también para uno del calendario

**Escenario 3 · Alternativo · Nadie marca**
- **Dado que** la Configuración dice «Nadie: vale solo el calendario»
- **Entonces** no aparecen «es feriado» ni «no es feriado» en ninguna pantalla

**Escenario 4 · Alternativo · Agregar un feriado**
- **Cuando** se agrega el 16/07/2027 «Aniversario de La Paz», Departamental, y se guarda
- **Entonces** el historial dice «Feriados: agregó 16/07/2027 (Aniversario de La Paz)» y una vacación nueva sobre esa fecha no lo cuenta

**Escenario 5 · Excepción · Programar por lote**
- **Cuando** una fila del Excel cae sobre un feriado y «Días tomados» está vacío
- **Entonces** Souly cuenta los días sin el feriado

**3 · Relación con otros casos**

CU-REM-278, CU-REM-282, CU-REM-285, CU-REM-309, CU-REM-310.

---

## CU-REM-309 · Los feriados al revisar una solicitud

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-309 | FL-REM-16 | Vacaciones › Solicitudes · una solicitud | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» | Revisión de Israel del 11/12 al probar el aviso 23 en Brave: feriados «que sea parametrizable para rrhh o el usuario» |

**Historia de usuario.** **Como** RRHH, **quiero** ver cómo se cuentan los días de lo que pide la persona y corregir un feriado, **para** aprobar los días justos.

**Descripción general.** Debajo de la papeleta, «Así se cuentan los días», día por día, con los feriados del calendario ya marcados. Mientras está por aprobar, y si la Configuración deja marcar a RRHH, se marca o desmarca un día: los días, el retorno y «Para decidir» se corrigen solos, el aviso trae «Deshacer» y el historial guarda «Corrección de días: 4 → 3 días». Medio día no tiene desglose.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El feriado ya viene**
- **Dado que** Mario pide del lun 28/12 al vie 01/01
- **Entonces** el 01/01 dice «Feriado · Año Nuevo · no se cuenta», pide 4 días y vuelve el lun 04/01

**Escenario 2 · Alternativo · Marcar un día**
- **Cuando** se elige «es feriado» el jue 31/12
- **Entonces** pide 3 días, el aviso dice «jue 31/12 marcado como feriado: pide 3 días y vuelve el lun 04/01» y el historial lo guarda

**Escenario 3 · Alternativo · Ya respondida**
- **Dado que** la solicitud ya se aprobó o rechazó
- **Entonces** se ve el desglose pero no se puede cambiar

**3 · Relación con otros casos**

CU-REM-279, CU-REM-308.

---

## CU-REM-310 · Pedir desde el celular: días disponibles y feriados

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-310 | FL-REM-21 | App › Mis remuneraciones › Mis vacaciones · Solicitar vacaciones | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» (Lucía) | Revisión de Israel del 11/12 al probar el aviso 23 en Brave: feriados «que sea parametrizable para rrhh o el usuario»; «Mis días disponibles», recomendación de la misma revisión |

**Historia de usuario.** **Como** Colaborador, **quiero** ver claro cuántos días puedo usar y que el calendario me muestre los feriados, **para** pedir sin confundirme.

**Descripción general.** Arriba dice siempre «Mis días disponibles». Antes de cumplir el año: 0, y aparte «Va ganando N días: podrá usarlos desde el dd/mm/aaaa». Al pedir: «Días disponibles: 0 · va ganando N, desde el dd/mm/aaaa». En el calendario, los feriados tienen un punto y la leyenda del mes («25 Navidad»). Con las fechas elegidas: «4 días · vuelve el lun 28/12 … Tampoco el feriado vie 25/12 (Navidad)» y «Ver día por día». Si la Configuración deja marcar al colaborador, ahí marca o desmarca un feriado; si no, solo lo ve. La lista por gestión dice «disponibles» o, antes del año, «va ganando».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Antes del año**
- **Dado que** Lucía entró el 01/02/2026
- **Entonces** ve «Mis días disponibles 0» y «Va ganando 12 días: podrá usarlos desde el 01/02/2027»; al pedir, «Días disponibles: 0 · va ganando 12, desde el 01/02/2027»

**Escenario 2 · Alternativo · Pide sobre un feriado**
- **Cuando** elige del lun 21/12 al vie 25/12
- **Entonces** ve 4 días, vuelve el lun 28/12 y la nota del feriado de Navidad; RRHH recibe 4 días

**Escenario 3 · Alternativo · El colaborador marca**
- **Dado que** la Configuración dice «RRHH y también el colaborador al pedir»
- **Cuando** en «Ver día por día» marca un día como feriado
- **Entonces** los días y el retorno se corrigen antes de enviar

**3 · Relación con otros casos**

CU-REM-274, CU-REM-286, CU-REM-308.

---

## CU-REM-311 · El número de papeleta en todas las vacaciones

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-311 | FL-REM-16 | Vacaciones › Todas las vacaciones · Papeleta · Kárdex | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» | Revisión del 11/12: Israel pidió una recomendación; esta es la de Claude, pendiente de su visto bueno |

**Historia de usuario.** **Como** RRHH, **quiero** que toda papeleta tenga su número, **para** archivarla y encontrarla igual venga de donde venga.

**Descripción general.** Toda vacación lleva un número único por empresa y año («2026-0012»), se cree desde el celular, Registrar, Programar o Programar por lote. Se pone al crearla, con el año de ese día. Una anulada o rechazada conserva el suyo: no se reusa. Las guardadas antes sin número lo reciben una sola vez, por orden de creación. Todas las vacaciones tiene la columna N°; la papeleta, el kárdex y su Excel lo muestran. Ya no aparece «R-…».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Registrar**
- **Cuando** RRHH registra una vacación
- **Entonces** su papeleta dice «N° 2026-00NN», el siguiente al último del año

**Escenario 2 · Alternativo · Varias de una vez**
- **Cuando** se programan 3 filas o se importa un Excel
- **Entonces** reciben números seguidos

**Escenario 3 · Alternativo · Las de antes**
- **Dado que** hay vacaciones guardadas sin número
- **Cuando** se abre Vacaciones
- **Entonces** reciben número una vez y no cambia al volver a entrar

**3 · Relación con otros casos**

CU-REM-280, CU-REM-283.

---

## CU-REM-312 · Programación: quiénes faltan y el cumplimiento del año del plan

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-312 | FL-REM-16 | Vacaciones › Programación · Todas las vacaciones · Reportes › Cumplimiento del plan | Construido · probado en Brave el 11/12 con «Vacaciones de ejemplo» | Revisión del 11/12 (Israel pidió una recomendación; estas son las de Claude, pendientes de su visto bueno) y la columna «Ver ›» que se cortaba en Todas las vacaciones |

**Historia de usuario.** **Como** RRHH, **quiero** ver quiénes no tienen vacaciones programadas y el cumplimiento del año que estoy planificando, **para** completar el plan sin buscar.

**Descripción general.** La franja del plan dice «N personas sin programar · Ver quiénes ›» (antes listaba nombres sueltos, que se repetían: «Adriana, Adriana»), con plurales correctos («1 confirmada»). «Ver quiénes» abre el filtro «Sin programar (N)»: la lista con unidad, saldo hoy y «Programar ›». «Cumplimiento del plan» abre el reporte en el año del plan (desde octubre, el siguiente); si ese año no tiene nada, ofrece el año que sí tiene. En Todas las vacaciones, la columna Tipo pasa a Días («medio día» debajo) y nada se corta a la derecha.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Ver quiénes faltan**
- **Cuando** se elige «Ver quiénes ›»
- **Entonces** la lista muestra las 95 personas sin programar, cada una con «Programar ›», que abre Programar con la persona elegida

**Escenario 2 · Alternativo · El reporte en el año del plan**
- **Dado que** es diciembre de 2026 y el plan es 2027
- **Cuando** se abre Reportes › Cumplimiento del plan
- **Entonces** abre en 2027 con lo programado

**Escenario 3 · Alternativo · Un año sin nada**
- **Cuando** se elige un año sin programadas
- **Entonces** dice «No hay vacaciones programadas en 2026. Hay en 2027: ver 2027 ›»

**3 · Relación con otros casos**

CU-REM-281, CU-REM-283, CU-REM-284.

---

## CU-REM-313 · La configuración de vacaciones: solo para leer, cambiar con motivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-313 | FL-REM-16 | Vacaciones › Configuración (A a E) | Construido · probado en Brave el 11/12 | Israel, 11/12: «que las cosas no sean tan fáciles de cambiar, recuerda es configuración» |

**Historia de usuario.** **Como** RRHH, **quiero** que la configuración no se cambie por un clic, **para** que una regla que mueve saldos y finiquitos cambie solo a propósito y quede claro por qué.

**Descripción general.** La pantalla abre solo para leer: los valores se ven, pero no se pueden tocar, y no se ven los botones de editar (las pestañas de los años de feriados sí andan). Cada sección tiene «Cambiar». Mientras se cambia una, las demás quedan grises y sin «Cambiar». Abajo de la sección, fijo: «N cambios sin guardar», «Cancelar» y «Revisar y guardar». Revisar es un paso aparte: lo que cambia (antes → después), cuántas personas cambian de saldo si es la escala, el motivo obligatorio (al menos 10 letras) y, en A, la casilla «Entiendo que esto cambia cómo se cuentan las vacaciones de toda la empresa…». Al guardar, el historial muestra la sección, lo que cambió y el motivo, y el aviso trae «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cambiar la escala con motivo**
- **Dado que** la pantalla está solo para leer
- **Cuando** se elige «Cambiar» en A, se pone 25 en «De 8 a 9 años cumplidos», se elige «Revisar y guardar», se escribe el motivo, se marca «Entiendo…» y se elige «Guardar el cambio»
- **Entonces** vuelve a solo para leer con 25 días en esa fila, y el historial muestra «A · Escala: … → …» con el motivo en «Por qué»

**Escenario 2 · Excepción · Sin motivo**
- **Dado que** se está revisando un cambio
- **Cuando** el motivo tiene menos de 10 letras, o en A no se marcó «Entiendo…»
- **Entonces** «Guardar el cambio» queda apagado

**Escenario 3 · Alternativo · Una sección a la vez**
- **Cuando** se elige «Cambiar» en C
- **Entonces** A, B, D y E quedan grises, sin «Cambiar» y sin poder tocarse; en C no se pide «Entiendo…», solo el motivo

**Escenario 4 · Alternativo · Cancelar**
- **Cuando** se elige «Cancelar» (o «Cancelar todo» al revisar)
- **Entonces** se descarta lo cambiado y la pantalla vuelve a solo para leer

**3 · Relación con otros casos**

CU-REM-285, CU-REM-307, CU-REM-308.

---

# FL-REM-17 · FL-REM-18 · FL-REM-16 (aviso 28) · La revisión de Israel del finiquito y el quinquenio

Lo que cambió entre el 09 y el 15/12/2026, después de que Israel probó el aviso 25 en Brave (HTML «Prueba del prototipo», «Respuesta a su revisión» y las respuestas segunda a quinta). Para probarlos: Datos de la demo › «Casos de finiquito». Los montos de ejemplo son los de esos casos, con el salario mínimo de Bs 3.300.

## CU-REM-319 · El tiempo trabajado cuenta el último día, y los 90 días se cuentan como diga la empresa

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-319 | FL-REM-17 | Retiros y finiquitos › Registrar un retiro, el finiquito y Configuración › A | Construido · probado en Brave el 09/12 y el 14/12 | Israel, 09/12/2026: «sí se cuente el último día»; 14/12: aprobó la Configuración con la regla de los 90 días |

**Historia de usuario.** **Como** RRHH, **quiero** que el tiempo trabajado cuente el último día y que los 90 días se cuenten con la regla de mi empresa, **para** que el finiquito dé lo mismo que la cuenta a mano.

**Descripción general.** El tiempo va del ingreso al último día de trabajo, **contando ese día**, igual que el quinquenio: del 01/08/2019 al 30/11/2026 son 7 años y 4 meses justos. Los 90 días mínimos se cuentan, de fábrica, en **días de calendario** (corridos, con el primero y el último). En Configuración › A la empresa puede elegir **meses de 30 días**, como se resta a mano. La misma regla la usan «Lo que Souly revisa», el finiquito y el reporte de provisión.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Días de calendario (de fábrica)**
- **Dado que** alguien ingresó el 12/11/2026
- **Cuando** se registra su retiro con último día el 09/02/2027
- **Entonces** «Lo que Souly revisa» dice que trabajó 90 días en el calendario y que corresponde finiquito

**Escenario 2 · Alternativo · Meses de 30 días**
- **Dado que** en Configuración › A se eligió «Meses de 30 días»
- **Cuando** se registra el mismo retiro
- **Entonces** dice «Trabajó 88 días (en meses de 30): con menos de 90 no corresponde finiquito», y la indemnización y el desahucio quedan en 0 con «Menos de 90 días: no corresponde»

**Escenario 3 · El último día cuenta**
- **Cuando** el ingreso es el 15/11/2021 y el último día el 14/11/2026
- **Entonces** la indemnización dice «5 años, 0 días» (y no 4 años, 11 meses y 29 días)

**3 · Relación con otros casos**

CU-REM-244, CU-REM-295, CU-REM-323.

---

## CU-REM-320 · La lista de retiros muestra el líquido «estimado», o «faltan sueldos»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-320 | FL-REM-17 | Retiros y finiquitos (la lista) | Construido · probado en Brave el 11/12 | Israel, 11/12/2026: «creo que esto es más UX/UI… entonces podemos aplicarlo» |

**Historia de usuario.** **Como** RRHH, **quiero** ver en la lista cuánto va a costar cada retiro antes de calcular el borrador, **para** saber cuánto voy a necesitar.

**Descripción general.** Mientras el retiro está «Avisado» o «Finiquito en borrador», la columna «A pagar» muestra en gris el mismo líquido que el detalle, con la palabra **estimado**. No se guarda: se recalcula. Si faltan los sueldos de los meses del promedio, dice **«faltan sueldos»** en vez de «0,00 estimado». Desde «Para aprobar», el monto queda fijo y en negro.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz**
- **Cuando** se abre la lista con los casos de ejemplo
- **Entonces** Rodrigo y Silvia muestran su líquido con «estimado», igual al del detalle de cada uno

**Escenario 2 · Excepción · Sin sueldos del promedio**
- **Dado que** un retiro no tiene los sueldos de los 3 meses (ni planilla aprobada ni escritos)
- **Entonces** la lista dice «faltan sueldos»

**Escenario 3 · Menos de 90 días**
- **Cuando** el retiro es de Valeria (menos de 90 días)
- **Entonces** dice «0,00 estimado»: no le corresponde finiquito

**3 · Relación con otros casos**

CU-REM-303, CU-REM-319.

---

## CU-REM-321 · El desahucio lo decide RR.HH. con «Se paga»

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-321 | FL-REM-17 | Retiro › El finiquito › C · Desahucio | Construido · probado en Brave el 11/12 · **a validar con Fabiola** (preaviso) | Israel, 11/12/2026: «el usuario o RR.HH. debe saber qué pagar; ahí podrán seleccionar si pagarlo o no» |

**Historia de usuario.** **Como** RRHH, **quiero** elegir si se paga el desahucio, **para** pagarlo cuando la empresa lo decide o no pagarlo si avisó el despido con tiempo.

**Descripción general.** De fábrica, el desahucio (3 × promedio) se paga solo en el retiro forzoso (motivo 10). La casilla **«Se paga»** aparece en todos los retiros con 90 días o más, **salvo los motivos 4 a 9 (art. 16)**, donde la ley lo quita. Cambiarla abre «Cambiar el finiquito», con el líquido antes y después, y queda en el historial del retiro.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Pagarlo en una renuncia**
- **Dado que** el finiquito de Rodrigo (renuncia) está en borrador y el desahucio está en 0,00
- **Cuando** se marca «Se paga» y se confirma
- **Entonces** el desahucio pasa a 3 × su promedio, el renglón dice «(RR.HH. marcó que se paga)» y el líquido sube en ese monto

**Escenario 2 · Alternativo · No pagarlo en un retiro forzoso**
- **Cuando** en un retiro forzoso se desmarca «Se paga»
- **Entonces** el desahucio queda en 0,00 con «RR.HH. marcó que no se paga (por ejemplo, avisó el despido con 3 meses de anticipación)»

**Escenario 3 · Excepción · Art. 16 o menos de 90 días**
- **Cuando** el motivo es del 4 al 9, o trabajó menos de 90 días
- **Entonces** no aparece la casilla

**3 · Relación con otros casos**

CU-REM-246, CU-REM-297.

---

## CU-REM-322 · Aviso amarillo si el último día es antes de la fecha del aviso

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-322 | FL-REM-17 | Retiros y finiquitos › Registrar un retiro › El aviso | Construido · probado en Brave el 14/12 | Israel, 14/12/2026: «si no afecta los cálculos y es tema de mejora de UX, está bien» |

**Historia de usuario.** **Como** RRHH, **quiero** que Souly me avise si escribí las fechas al revés, **para** corregir un error de tipeo antes de registrar.

**Descripción general.** Si el último día de trabajo es anterior a la fecha del aviso, aparece debajo de las fechas un aviso amarillo. **No frena el registro** y no cambia ningún cálculo: la fecha del aviso no entra en ninguna cuenta. Puede ser correcto en un abandono o cuando el retiro se registra tarde.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Fechas al revés**
- **Cuando** la fecha del aviso es el 14/12/2026 y el último día el 10/12/2026
- **Entonces** dice «El último día (10/12/2026) es antes de la fecha del aviso (14/12/2026). ¿Es correcto? Puede pasar en un abandono o si el retiro se registra tarde. Si es un error de tipeo, corrija la fecha.»
- **Y** «Registrar el retiro» sigue habilitado si lo demás está completo

**Escenario 2 · Fechas en orden**
- **Cuando** el último día es igual o posterior a la fecha del aviso
- **Entonces** no hay aviso

**3 · Relación con otros casos**

CU-REM-295.

---

## CU-REM-323 · La Configuración de retiros y quinquenios: solo para leer, cambiar con motivo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-323 | FL-REM-17 | Indemnización y retiro › Configuración (`/remuneracion/retiros/configuracion`) | Construido · probado en Brave el 14/12 con «Casos de finiquito» | Israel aprobó la maqueta de la «Cuarta respuesta» el 14/12/2026 («va así»); el mismo patrón de Vacaciones › Configuración (CU-REM-313) |

**Historia de usuario.** **Como** RRHH, **quiero** que las reglas del finiquito no se cambien por un clic, **para** que un cambio que mueve finiquitos se haga a propósito y quede claro por qué.

**Descripción general.** Antes era una ventana que se guardaba en un clic. Ahora es una pantalla del menú (también desde el botón «Configuración» de la lista de retiros) que abre **solo para leer**. **A · El cálculo del finiquito:** año para los días (360 o 365; no es el de Parámetros), el quinquenio cobrado (método A o B), los 90 días (CU-REM-319) y los días de vacación (CU-REM-324). **B · Impuesto y bonos:** el RC-IVA de la vacación (las 4 opciones, pendiente de probar con Fabiola) y el bono de antigüedad (CU-REM-325). **C · Plazos**, fijos: finiquito 15 días desde el último día y quinquenio 30 días desde la carta, como ayuda memoria. Cada sección A y B tiene «Cambiar»; las demás quedan grises. «Revisar y guardar» es un paso aparte: lo que cambia (antes → después), en A **los retiros sin aprobar cuyo líquido cambia** (persona, último día, líquido hoy, con el cambio y diferencia), el motivo obligatorio (al menos 10 letras) y, en A, la casilla «Entiendo que esto cambia el cálculo de los finiquitos sin aprobar de toda la empresa». Los retiros enviados a aprobar o aprobados no cambian. El historial muestra la sección, lo que cambió y el motivo; el aviso trae «Deshacer».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Cambiar A con motivo**
- **Dado que** están cargados los «Casos de finiquito» y la pantalla está solo para leer
- **Cuando** se elige «Cambiar» en A, se pasa «Días de vacación» a «Exactos» y se elige «Revisar y guardar»
- **Entonces** la revisión dice «Cambia el líquido de 1 retiro sin aprobar»: Rodrigo Vargas Paz, de 45.448,02 a 45.448,34 (+0,32)
- **Y** al escribir el motivo, marcar «Entiendo…» y «Guardar el cambio», el historial muestra «A · Días de vacación en el finiquito: Redondeados a 2 decimales → Exactos…» con el motivo

**Escenario 2 · Excepción · Sin motivo**
- **Cuando** el motivo tiene menos de 10 letras, o en A no se marcó «Entiendo…»
- **Entonces** «Guardar el cambio» queda apagado

**Escenario 3 · Alternativo · Nada cambia**
- **Cuando** el cambio no mueve ningún retiro sin aprobar
- **Entonces** la revisión dice «No cambia el líquido de ningún retiro sin aprobar»

**Escenario 4 · Los plazos no se cambian**
- **Entonces** la sección C dice «Fijos» y no tiene «Cambiar»

**3 · Relación con otros casos**

CU-REM-248 (la reemplaza en lo que diga de la ventana), CU-REM-313, CU-REM-319, CU-REM-324, CU-REM-325.

---

## CU-REM-324 · Los días de vacación del finiquito: redondeados a 2 decimales o exactos

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-324 | FL-REM-17 | Retiro › El finiquito › Vacación, el formulario del Ministerio y Configuración › A | Construido · probado en Brave el 14/12 | Error 5 de la prueba del 09/12; Israel: «hagámoslo parametrizable para el usuario»; aprobó la Configuración el 14/12 |

**Historia de usuario.** **Como** RRHH, **quiero** que la cuenta de la vacación se pueda rehacer con una calculadora, **para** que el funcionario del Ministerio llegue al mismo número.

**Descripción general.** Antes la pantalla mostraba los días con 2 decimales, pero multiplicaba con todos (no cuadraba por centavos). Ahora, de fábrica, los días se **redondean a 2 decimales antes de multiplicar**. Con «Exactos», se multiplica con los 5 decimales y la pantalla los muestra. El formulario del Ministerio lleva los mismos días que la pantalla. El cierre dice cuántos días van en el finiquito, o «no tenía días por pagar» si son 0.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Redondeados (de fábrica)**
- **Cuando** se abre el finiquito de Rodrigo
- **Entonces** la vacación dice «17,61 días × 8.591,67 ÷ 30» y el monto se rehace con una calculadora

**Escenario 2 · Alternativo · Exactos**
- **Dado que** en Configuración › A se eligió «Exactos»
- **Entonces** dice «17,61111 días × 8.591,67 ÷ 30» y el líquido de Rodrigo sube 0,32
- **Y** «Lo que Souly revisó» y el cierre dicen también 17,61111 días

**Escenario 3 · El cierre**
- **Cuando** se cierra un retiro sin días de vacación
- **Entonces** dice «Vacaciones: no tenía días por pagar; el saldo queda en 0»; con días, «el saldo queda en 0; sus N días van en el finiquito»

**3 · Relación con otros casos**

CU-REM-297, CU-REM-300, CU-REM-323.

---

## CU-REM-325 · El bono de antigüedad en el mes del retiro se prorratea, de fábrica

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-325 | FL-REM-17 · FL-REM-4 | Planilla del mes del retiro y Configuración › B | Construido · 15/12/2026 · pruebas automáticas `probar-finiquito` | Israel, 15/12/2026: «pongámoslo en prorrateado por defecto»; Fabiola, 12/09: «solo el bono de antigüedad lo podés disminuir siempre y cuando sean retiros» |

**Historia de usuario.** **Como** empresa, **quiero** que el bono de antigüedad del último mes se pague por los días trabajados, **para** no pagar un mes entero a quien trabajó solo unos días.

**Descripción general.** Antes no tenía opción de fábrica y, sin elegir, iba entero. Ahora, de fábrica, **se prorratea**: bono ÷ días del mes × días trabajados. La empresa puede elegir «Va entero» en Configuración › B. Lo guardado antes sin elegir se lee como prorrateado. Solo en el mes del retiro: el bono no se prorratea por faltas.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Prorrateado (de fábrica)**
- **Dado que** una persona con bono de 495,00 (3 × 3.300 × 5 %) se retira el día 12 de un mes de 30 días
- **Cuando** se genera la planilla de ese mes
- **Entonces** su bono de antigüedad es 198,00 (495,00 ÷ 30 × 12)

**Escenario 2 · Alternativo · Va entero**
- **Dado que** en Configuración › B se eligió «Va entero»
- **Entonces** el bono es 495,00

**Escenario 3 · El paso «Último mes» del retiro**
- **Entonces** dice «El bono de antigüedad se prorratea por sus días» (o «va entero (Configuración)»)

**3 · Relación con otros casos**

CU-REM-15, CU-REM-246, CU-REM-323.

---

## CU-REM-326 · Reportes: la provisión con las últimas planillas aprobadas y los quinquenios en camino

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-326 | FL-REM-18 | Reportes › Indemnización | Construido · probado en Brave el 11/12 | Errores 3 y 4 de la prueba del 09/12; Israel aprobó las correcciones el 11/12 |

**Historia de usuario.** **Como** RRHH, **quiero** que la provisión use los sueldos reales y que el reporte de quinquenios cuente lo ya pedido, **para** saber cuánta plata necesito.

**Descripción general.** **La provisión** toma las **3 últimas planillas aprobadas**, sean del mes que sean (antes tomaba los 3 meses antes de hoy y, si no estaban aprobados, todos salían con el haber del contrato). Si hay menos de 3, usa las que hay y lo dice: «solo hay N planillas aprobadas»; cada persona dice «prom. de N meses» en ámbar. Quien no está en ninguna usa el haber del contrato. **Los quinquenios en 12 meses:** quien ya pidió su quinquenio o un adelanto (por revisar, aprobado o con el pago preparado) sale como **«Ya lo pidió»** o **«Pidió un adelanto»**, con el monto de su pedido, y no en «Ya pueden pedirlo». El indicador dice «Ya lo pidieron: N · Bs X en camino». En un adelanto, en vez de «cumple 5 años» dice «Adelanto hasta el dd/mm».

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Provisión con 2 planillas aprobadas**
- **Dado que** solo están aprobadas 2 planillas
- **Entonces** dice «Promedio de [los 2 meses] · solo hay 2 planillas aprobadas» y cada persona, «prom. de 2 meses»

**Escenario 2 · Quinquenios en camino**
- **Dado que** están cargados los «Casos de finiquito»
- **Entonces** «Ya lo pidieron: 2 · Bs 68.279,17 en camino»: Gabriela «Ya lo pidió» y Andrés «Pidió un adelanto»

**3 · Relación con otros casos**

CU-REM-306.

---

## CU-REM-327 · El aviso de vacación acumulada, desde 1 gestión sin tomar

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-327 | FL-REM-16 | Vacaciones › Configuración › D, Saldos y Programación | Construido · probado en Brave el 14/12 | Israel, 14/12/2026: «se busca no arrastrar vacaciones a otra gestión; se deben ocupar por gestión sus días ganados, por eso se debe alertar» |

**Historia de usuario.** **Como** RRHH, **quiero** enterarme apenas alguien termina una gestión sin tomar sus días, **para** programarle la vacación a tiempo.

**Descripción general.** Antes Souly avisaba recién con más de 2 gestiones acumuladas. Ahora el número se configura en Vacaciones › Configuración › D · «Avisar la vacación acumulada: cuando alguien acumula más de N gestiones sin tomar», con **1 de fábrica** (entero, desde 1), con la protección de siempre. El aviso sale cuando el saldo pasa de N veces los días de la gestión en curso. Se ve en Saldos (recuadro «Acumulan más de 1 gestión» con «Conviene programarles la vacación», etiqueta en la persona y filtro de avisos) y en Programación. En el finiquito se pagan todos los días, sin tope.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · 1 gestión (de fábrica)**
- **Dado que** una persona cumplió su gestión sin tomar sus 15 días
- **Entonces** en Saldos aparece «acumula más de 1 gestión» y cuenta en el recuadro

**Escenario 2 · Alternativo · La empresa elige 2**
- **Cuando** en Configuración › D se cambia a 2, con motivo
- **Entonces** el recuadro, el filtro y la etiqueta dicen «más de 2 gestiones» y cuentan solo a quienes pasan ese número

**Escenario 3 · Excepción · Número inválido**
- **Cuando** se escribe 0 o un número con decimales
- **Entonces** dice «Escriba un número entero, desde 1» y no deja revisar ni guardar

**3 · Relación con otros casos**

CU-REM-240, CU-REM-313.

---

## CU-REM-328 · El aporte a la Gestora: cada componente redondeado por separado

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-328 | FL-REM-4 | Planilla del mes › Revisar (columnas de la Gestora), la boleta y la planilla del Ministerio | Construido · 16/12/2026 · pruebas automáticas `probar-12-casos` | TI, 16/12/2026: su módulo redondea cada componente y el prototipo el total, un centavo de diferencia (Carla, 16.495). Israel, 16/12: «dejémoslo así, pero que sea algo pendiente a revisar con Fabiola» |

**Historia de usuario.** **Como** RRHH, **quiero** que cada componente del aporte a la Gestora se pueda comprobar con una calculadora, **para** explicarle a cada persona su boleta línea por línea.

**Descripción general.** Cada componente del aporte (renta de vejez 10 %, riesgo común 1,71 %, comisión 0,5 %, aporte solidario del asegurado 0,5 %) se calcula sobre su base y **se redondea al centavo por separado**; el aporte es **la suma** de los cuatro. Lo mismo el aporte patronal (riesgo profesional 1,71 %, provivienda 2 %, solidario patronal 3,5 %). Puede dar **1 o 2 centavos distintos** del total ganado × 12,71 %. Antes el total se redondeaba una sola vez y el último componente absorbía la diferencia. El retroactivo ya calculaba así. Las planillas aprobadas no cambian: guardan lo que se aprobó.

**⚠️ Pendiente:** confirmar con Fabiola cómo redondea la Gestora. **A futuro**, si una empresa pide otro método, puede ser una opción en Parámetros › Descuentos («Redondeo del aporte a la Gestora»): hoy no existe.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El medio centavo**
- **Dado que** una persona tiene un total ganado de 16.495,00, debajo del tope
- **Cuando** se calcula la planilla
- **Entonces** los componentes son 1.649,50 + 282,06 + 82,48 + 82,48 (la comisión y el aporte solidario, 82,475 cada uno, suben los dos)
- **Y** el aporte a la Gestora es **2.096,52** (no 2.096,51, que sería 16.495 × 12,71 % redondeado una vez)

**Escenario 2 · Los 12 casos de octubre**
- **Dado que** están cargados los 12 casos de prueba
- **Entonces** Rubén paga 583,27 (líquido 4.005,73), Daniela 800,10 (líquido 5.494,90), Jorge 1.737,09 (líquido 11.659,35 y patronal 985,40) y Mónica 825,52 (líquido 5.669,48, a pagar 3.869,48)

**Escenario 3 · Donde no cambia**
- **Dado que** el total ganado no deja medios centavos (por ejemplo 2.133,33 en el aporte laboral)
- **Entonces** la suma de los componentes da lo mismo que el total × 12,71 % (en la prueba de punta a punta, 8 de 14 cálculos)

**3 · Relación con otros casos**

CU-REM-02, CU-REM-31, CU-REM-199 (la Gestora del retroactivo).

---

## CU-REM-329 · Un préstamo que viene de antes de Souly

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-329 | FL-REM-7 | Descuentos › Préstamos › Nuevo préstamo (interruptor «Viene de antes de Souly»), el préstamo, la planilla, la boleta y Mis préstamos en el celular | Construido · 17/12/2026 · pruebas automáticas `probar-prestamos-de-antes` | TI, 16/12/2026: ¿se registra solo el saldo o el préstamo completo? Israel, 17/12: el flujo C («la opción más rápida»), con su idea de cargar el total y lo ya pagado |

**Historia de usuario.** **Como** RRHH de una empresa que empieza a usar Souly, **quiero** registrar el préstamo que una persona ya está pagando, **para** que Souly descuente solo lo que falta y la boleta siga la numeración de su autorización.

**Descripción general.** Con el interruptor «Viene de antes de Souly», RRHH escribe el total del préstamo (con el interés, si tiene) y lo ya pagado; Souly calcula lo que falta (o RRHH lo escribe directo). Elige cuántas cuotas faltan y el mes de la próxima, y si sabe cuántas se pagaron, las escribe para que la numeración siga («cuota 3 de 4»). Lo que falta se reparte en cuotas iguales; la última ajusta los centavos. No suma interés (ya va dentro de lo que falta) y no pasa por la cadena de aprobación. El cálculo de cada mes, el tope del 20 %, los pagos adelantados, la cancelación y el finiquito son los de siempre.

**Para más adelante:** cuotas distintas escritas a mano (que sumen lo que falta); la forma «El contrato» (capital original y tasa, Souly calcula el capital que falta y cada cuota se ve como capital + interés); el préstamo completo con cada cuota vieja (flujo B).

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El total y lo ya pagado**
- **Dado que** Rubén tiene un préstamo de Bs 845 (con su interés), pagó Bs 245 y 2 cuotas antes de Souly
- **Cuando** RRHH registra un nuevo préstamo con «Viene de antes de Souly», total 845, ya pagado 245, 2 cuotas que faltan desde octubre y 2 cuotas ya pagadas
- **Entonces** «Lo que falta» dice 600 y la leyenda «2 cuotas de Bs 300,00, de octubre a noviembre (cuotas 3 a 4 de 4)»
- **Y** al guardar queda «Al día», sin pasar por la aprobación, con el historial «Registró un préstamo que viene de antes de Souly (total Bs 845,00, ya pagado Bs 245,00): faltan Bs 600,00 en 2 cuotas (cuotas 3 a 4 de 4), sin interés nuevo y sin aprobación»

**Escenario 2 · La planilla, la boleta y el celular**
- **Dado que** el préstamo del escenario 1 está activo
- **Cuando** se calcula la planilla de octubre
- **Entonces** el descuento es «Préstamo (cuota 3 de 4)», Bs 300, saldo Bs 600
- **Y** la boleta dice «cuota 3 de 4 · saldo Bs 300,00» después de descontarla, y el celular «Bs 845,00 en 4 cuotas · viene de antes de Souly», «Pagó Bs 245,00», «Le falta Bs 600,00»

**Escenario 3 · Nunca cobra lo pagado antes**
- **Dado que** el préstamo original empezó en agosto
- **Cuando** se calcula octubre
- **Entonces** la cuota es Bs 300, no las cuotas de agosto y septiembre juntas

**Escenario 4 · Excepción · Solo sabe lo que falta**
- **Dado que** RRHH no tiene el total
- **Cuando** escribe 600 en «Lo que falta» y deja vacías las cuotas ya pagadas
- **Entonces** se guarda igual y numera «cuota 1 de 2»

**Escenario 5 · Excepción · Lo pagado no puede pasar el total**
- **Cuando** RRHH escribe total 845 y ya pagado 900
- **Entonces** no deja guardar: «Lo ya pagado tiene que ser menor que el total»

**Escenario 6 · Los centavos**
- **Dado que** faltan Bs 1.000 en 3 cuotas, con 2 ya pagadas
- **Entonces** las cuotas son 333,33 + 333,33 + 333,34 (cuotas 3 a 5 de 5)

**Escenario 7 · Topada y pago adelantado, como siempre**
- **Dado que** la cuota de octubre no entró por el tope del 20 %
- **Entonces** en noviembre se cobran Bs 600 («incluye lo que faltó de la anterior»), nunca más que el saldo
- **Y** un pago adelantado de Bs 100 que baja la cuota deja la de noviembre en Bs 200

**3 · Relación con otros casos**

CU-REM-72 (los préstamos), CU-REM-129 (un préstamo nuevo se guarda), CU-REM-138 y 139 (el interés y la cadena de aprobación, que acá no se usan), CU-REM-146 (el respaldo después), CU-REM-275 (Mis préstamos y anticipos).

---

## CU-REM-330 · Las secciones se ven como carpetas en todo Remuneración

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-330 | FL-REM-1 | Parámetros, Planillas, Novedades del mes, Anticipos, Reportes de indemnización, Boletas › Configuración y las configuraciones de Vacaciones, Descuentos, Aguinaldo, Prima, Retroactivo y Subsidios | Construido · 24/12/2026, sin subir | Pedido de la usuaria, 24/12/2026: «así tipo archivo todas las ventanas que correspondan» |

**Descripción general.** Las secciones de una pantalla son lengüetas de carpeta unidas a una hoja blanca, como en Asistencia Pro. Solo cambia la presentación: ningún cálculo, valor guardado ni dirección cambió. Los pasos numerados de una planilla y los filtros siguen igual.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Las nueve de Parámetros, a la vista**
- **Dado que** la ventana mide 1.440 px de ancho
- **Cuando** RRHH entra a Remuneración › Parámetros
- **Entonces** ve las nueve carpetas sin desplazar: Generales, Bonos, Descuentos, Aportes, Horas y faltas, Novedades, RC-IVA, Entidades y Aprobación
- **Y** al tocar una, la dirección cambia y esa queda blanca, unida a la hoja

**Escenario 2 · Camino feliz · En el celular**
- **Dado que** la ventana mide 390 px
- **Cuando** abre Parámetros › Aprobación
- **Entonces** la fila de carpetas se desplaza sola y «Aprobación» queda a la vista
- **Y** la página no se mueve de lado

**Escenario 3 · Camino feliz · Horas y faltas se cambia con − y +**
- **Dado que** el valor del día es 30
- **Cuando** toca «+» una vez
- **Entonces** dice 31 días y aparece «Tienes 1 cambio sin guardar»
- **Y** «Guardar cambios» muestra «haber ÷ 30 → ÷ 31» y pide confirmar; después queda en el Historial

**Escenario 4 · Excepción · Un número vacío**
- **Cuando** borra el valor de la hora
- **Entonces** el aviso dice «Hay un número vacío, en cero o mal escrito.» y «Guardar cambios» queda apagado

**Escenario 5 · El salario mínimo sigue pidiendo revisión**
- **Cuando** toca «Cambiar», escribe 3500 y pone la fecha 01/05/2027
- **Entonces** «Revisar el cambio» muestra Bs 3.300,00 → Bs 3.500,00, qué toca y qué planillas, antes de confirmar

**Escenario 6 · Vacaciones: una sección por vez**
- **Dado que** está en Vacaciones › Configuración › Solicitudes
- **Cuando** toca «Cambiar»
- **Entonces** las otras cinco carpetas quedan apagadas hasta que guarde o cancele
- **Y** el cambio guardado aparece en la carpeta Historial con su motivo

**Escenario 7 · Lo que no se guardó no se pierde al cambiar de carpeta**
- **Dado que** en Retroactivo › Configuración le quitó el incremento a una persona, sin guardar
- **Cuando** pasa a «Qué sube»
- **Entonces** sigue a la vista «1 cambio sin guardar», con Descartar y Guardar

**Escenario 8 · Novedades del mes**
- **Dado que** hay una planilla en borrador
- **Cuando** en el paso Novedades toca «Horas», «Faltas y atrasos» o «Bonos y descuentos»
- **Entonces** la tabla cambia sus columnas y conserva los filtros y lo ya cargado

**3 · Relación con otros casos**

CU-REM-01 (Parámetros), CU-REM-58 y 59 (Generales y Bonos), CU-REM-142 (Descuentos › Configuración), CU-REM-256 (el archivo de novedades).

---

## CU-REM-331 · «Cargar datos de ejemplo» llena Planillas y salarios

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-331 | FL-REM-1 | Datos de la demo › Cargar datos de ejemplo, y todas las de Remuneración | Construido · 24/12/2026, sin subir | Pedido de la usuaria, 24/12/2026: «al hacer clic ahí deberían estar llenas todas las vistas» |

**Descripción general.** Solo en la demo. Un clic deja un año de planillas calculadas con las mismas reglas del módulo, y ejemplos en varios estados en cada sección. Las personas y las UFV son inventadas: no sirven para declarar.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Todo lleno**
- **Dado que** hoy es 24/12/2026
- **Cuando** toca Datos de la demo › «Cargar datos de ejemplo» y confirma
- **Entonces** Planillas muestra diciembre en borrador y doce meses aprobados, de diciembre de 2025 a noviembre de 2026
- **Y** hay aguinaldo 2026, prima 2025 y retroactivo 2026 aprobados, y boletas publicadas de cada mes cerrado
- **Y** ninguna sección del menú que ya funciona abre vacía

**Escenario 2 · Camino feliz · El mes abierto se puede terminar**
- **Dado que** se cargaron los datos
- **Cuando** en diciembre toca «Enviar a aprobación», «Aprobar planilla» y «Aprobar y congelar»
- **Entonces** queda aprobada, y Boletas del mes muestra diciembre

**Escenario 3 · Cargar otra vez**
- **Cuando** vuelve a cargar los datos de ejemplo
- **Entonces** quedan como la primera vez, sin personas ni registros repetidos

**Escenario 4 · Borrar**
- **Cuando** toca «Resetear demo» y confirma
- **Entonces** no queda nada de Remuneración

**Escenario 5 · Excepción · El navegador no tiene espacio**
- **Dado que** ya no entran los datos
- **Entonces** avisa que no entró todo y lo de Remuneración queda como estaba antes

**3 · Relación con otros casos**

CU-REM-01 (Parámetros), CU-REM-330 (las carpetas).

---

## CU-REM-332 · El menú, en el orden del trabajo

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-332 | FL-REM-1 | El menú de Remuneración | Construido · 24/12/2026, sin subir | Pedido de la usuaria, 24/12/2026: «ordenarlo mejor», sin quitar nada |

**Descripción general.** Solo cambia el orden del menú. Están las mismas 38 opciones, con las mismas direcciones, y se suman las configuraciones de Aguinaldo, Prima y Retroactivo, que solo se abrían desde su pantalla. Ninguna pantalla cambió.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El orden**
- **Cuando** RRHH entra a Remuneración
- **Entonces** ve «Inicio» arriba (CU-REM-333) y cinco subtítulos: Datos del mes (Bonos, Descuentos, Anticipos, Préstamos, Bajas médicas, RC-IVA), Planilla del mes (Planilla de sueldos, Boletas de pago, Declaraciones, Reportes), Pagos anuales (Aguinaldo, Prima anual, Retroactivo), Vacaciones y retiros (Vacaciones, Subsidios, Quinquenio, Retiros y finiquitos) y Ajustes (Parámetros, Configuración)
- **Y** Anticipos y Subsidios muestran su número de pendientes, como antes

**Escenario 2 · Camino feliz · Los reportes, juntos**
- **Cuando** abre Reportes
- **Entonces** están «Vacaciones» e «Indemnización», que antes estaban dentro de cada tema, y siguen apagados «Totales por mes» y «Por sucursal y regional»

**Escenario 3 · Todo sigue estando**
- **Cuando** abre Ajustes › Configuración y recorre sus nueve temas
- **Entonces** cada uno abre su pantalla de siempre, y en el menú solo se marca ese

**3 · Relación con otros casos**

CU-REM-01 (Parámetros), CU-REM-284 (reportes de vacaciones), CU-REM-326 (reportes de indemnización).

---

## CU-REM-333 · El Inicio de Planillas y salarios

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-333 | FL-REM-1 | Remuneración › Inicio | Construido · 24/12/2026, sin subir | Pedido de la usuaria, 24/12/2026: un inicio como el de Asistencia Pro |

**Descripción general.** Al entrar a Remuneración se abre Inicio (antes, Planillas). El banner dice en qué punto va la planilla del mes, con cinco pasos: Datos del mes, Novedades, Aprobar, Declarar y Boletas. Debajo, la cuenta del mes en tres recuadros (total ganado − descuentos = líquido pagable) y las últimas seis planillas. A la derecha, «Por resolver», con cuántos hay de cada cosa, y «Plazos de pago», con los finiquitos y quinquenios en curso, el más cercano primero. Solo lee: no guarda nada.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · Qué toca hacer**
- **Dado** los datos de ejemplo, con diciembre en borrador
- **Cuando** RRHH entra a Remuneración
- **Entonces** el paso «Datos del mes» está resaltado con «7 por resolver», y «Completar los datos» abre la carga mensual de bonos

**Escenario 2 · La planilla en aprobación, y aprobada**
- **Cuando** se envía a aprobación
- **Entonces** el paso resaltado es «Aprobar»; al aprobarla pasa a «Declarar», y después a «Boletas»

**Escenario 3 · Cada fila lleva a su pantalla**
- **Cuando** toca una fila de «Por resolver», un plazo, un paso o una planilla
- **Entonces** se abre esa pantalla o esa persona

**Escenario 4 · Sin planillas**
- **Dado** una empresa sin planillas generadas
- **Entonces** dice cuál es la primera y ofrece «Ir a Planillas»

**3 · Relación con otros casos**

CU-REM-332 (el menú), CU-REM-09 (generar la planilla).

---

## CU-REM-334 · Las tablas de Remuneración, como las de Asistencia Pro

**1 · Información básica**

| Código | Flujo | Pantalla | Estado | Origen |
|---|---|---|---|---|
| CU-REM-334 | FL-REM-1 | Todas las que tienen una tabla | Construido · 24/12/2026, sin subir | Pedido de la usuaria, 24/12/2026 |

**Descripción general.** Todas las tablas tienen el mismo dibujo: tarjeta blanca redondeada, cabecera gris en mayúsculas, filas con línea fina y total en verde suave. Las listas van de a 10. Siguen con más filas las que se trabajan en bloque: Quincena (25), carga de montos, Formulario 110 y los pasos de la planilla (50). No cambian la hoja del Ministerio, los formularios para imprimir ni las vistas de Excel. La columna de la gente se llama «Colaborador». Los números de arriba van en recuadros en todo el módulo: verde, el resultado; ámbar, lo que espera a alguien; rojo, lo vencido. «Por resolver» es una tarjeta blanca. En Carga mensual, los botones de filtro pasan a un desplegable con la cantidad de cada estado.

**2 · Escenarios ágiles de ejecución**

**Escenario 1 · Camino feliz · El mismo dibujo**
- **Cuando** RRHH recorre Catálogo de bonos, Préstamos, Bajas médicas, Boletas del mes, Retiros y Vacaciones
- **Entonces** todas las tablas se ven iguales a las de Asistencia Pro

**Escenario 2 · De a 10**
- **Dado** más de 10 vacaciones registradas
- **Cuando** abre Vacaciones › Todas
- **Entonces** ve 10 y las páginas debajo; «Elegir todas» sigue marcando todas las del filtro, no solo las de la página

**3 · Relación con otros casos**

CU-REM-63 y CU-REM-68 (los catálogos).

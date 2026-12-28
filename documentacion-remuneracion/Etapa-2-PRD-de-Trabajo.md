# Etapa 2 · PRD de trabajo — Planillas y Salarios

Registro corrido de la Etapa 2, como el de la Etapa 1: decisiones fechadas, alcance y pendientes.
Israel escribe **su** PRD en Google Docs; esto es el registro paralelo.

**Alcance de la Etapa 2 (Israel, 09/10/2026):** bonos de la empresa · descuentos de la empresa ·
descargo del RC-IVA · boleta de pago. **Orden acordado el 13/10: se empieza por los bonos.**

---

## 1. Bonos de la empresa — análisis de la propuesta de ChatGPT (13/10/2026)

Israel trajo una propuesta de ChatGPT (`Fuentes/05 Otros/… [F30].md`). Se cruzó con lo que ya
teníamos: lo que pidió Fabiola (RN-06), las pantallas del Salar (`replica_software_hr-main/vistas/
sueldos--bonos-*`), la planilla del Ministerio y el prototipo de la Etapa 1. **Nada construido
todavía: esto es para acordar.**

### Lo legal, comprobado

| Afirmación | ¿Se sostiene? | Fuente |
|---|---|---|
| Todo bono suma al Total Ganado | ✅ **Sí, lo dice la ley**: *«bonos de cualquier clase o denominación, comisiones, compensaciones en dinero»* | `[Ley 065, glosario]` (F31) |
| Por eso arrastra aportes, Solidario, RC-IVA, Caja y patronal | ✅ Sí. Con el tope de 60 SMN donde corresponde | F31 + V27 |
| Refrigerios y viáticos no son bono | ⚠️ **No se pudo comprobar.** Lo único encontrado (DS 2029) habla de consultores, no de dependientes | Preguntar a Fabiola |
| Para el aguinaldo cuenta lo «permanente, regular y continuo» | 🟡 Sí, en los instructivos del Ministerio (2013, 2023). Importa en la Etapa 3 | Instructivo DGTHSO 056/2023 |

**Consecuencia de diseño:** como la ley mete *todo* bono en el Total Ganado, **no hace falta un
interruptor «¿es cotizable?» por bono** (la propuesta sugería un «perfil legal» editable). Un bono
siempre cotiza. Lo que no cotiza no es un bono y queda afuera de esta sección.

### Lo que la propuesta no ve y nosotros sí

1. **La planilla del Ministerio tiene tres columnas para bonos:** «Bono producción», «Subsidio
   frontera» y «Otros bonos y pagos». **Cada bono tiene que decir en cuál cae.** El Salar lo resuelve
   igual («Concepto para planillas»).
2. **Fabiola: un solo lugar para configurarlos.** El Salar los deja enganchar desde la ficha y desde
   sueldos, y ella lo marcó como duplicado innecesario.
3. **Ya tenemos aprobación, historial, «la planilla no cambia sola» y filtros de Organización.** Los
   bonos se apoyan en eso; no necesitan su propio circuito.

### Propuesta por propuesta

| Idea de la propuesta | Qué haría | Por qué |
|---|---|---|
| Separar bonos de ley y de empresa | ✅ Sí | Lo mismo que hace el Salar y que dijo Fabiola |
| Concepto con nombre, forma de cálculo, vigencia y estado | ✅ Sí, + **columna del Ministerio** y **naturaleza** (permanente / eventual) | Fabiola pidió vigencia; la columna la exige la OVT; la naturaleza la va a usar el aguinaldo |
| Tipos de cálculo: fijo, % de una base, manual por mes | ✅ Esos tres | Cubren transporte, responsabilidad y comisiones |
| Cantidad × tarifa, escalas por meta, fórmulas | ⏳ Después | Son los «bonos por calificación» del Salar: módulo aparte |
| Bases del %: haber básico, haber ganado, SMN | ✅ Esas | Las que ya calcula el motor |
| Guardar la regla, no el resultado | ✅ Sí | Nuestro criterio de «lo derivado no se guarda» |
| Alcance por estructura + personas + exclusiones | ✅ Sí, con los filtros de Organización que ya existen | Fabiola: carga por lote, 733 personas |
| Periodicidad semanal, quincenal, trimestral… | ❌ Solo mensual, único y «mes del año» | La planilla es mensual |
| Prorrateo con varios modos | 🟡 **Solo sí/no, por los días pagados** (alta o baja en el mes) | Sin módulo de Asistencia no hay faltas que medir; y Fabiola: días pagados = 30 salvo alta o baja |
| Condición por asistencia (puntualidad, faltas) | ⏳ Con Asistencia | Hoy no hay de dónde leerlas |
| Circuito propio de aprobación de bonos | ❌ No | Se aprueban con la planilla; al aprobar se congelan. El Salar hace lo mismo |
| Cambiar el monto de un mes con motivo obligatorio | ✅ Sí | Va al Historial que ya existe |
| Importar desde Excel | ✅ Sí | Pedido de Fabiola |
| Ajustes retroactivos | ⏳ Etapa 3 | Retroactivos son de la Etapa 3 |
| Topes mínimo/máximo, bonos que se excluyen entre sí, presupuesto | ⏳ Después | No los pidió nadie todavía |
| Plantillas de bonos típicos al empezar | 🟡 Opcional | Ayuda, no es necesario |
| Detalle por bono en la boleta | ✅ Sí, cuando se haga la boleta | Es la Etapa 2 |
| Historial de bonos en la ficha | 🟡 Solo para ver | La edición vive en un solo lugar |

### El flujo que propongo

```
1. Configurar el bono   → nombre · columna del Ministerio · naturaleza · cálculo · vigencia · prorrateo
2. Asignar personas     → por estructura (regional, sucursal, área, cargo…) + personas sueltas − exclusiones
3. Cada mes, en la planilla, paso «Novedades»
      · los fijos y los % aparecen solos
      · los de monto manual (comisiones) se cargan a mano o con Excel
      · cambiar un monto pide motivo → queda en el Historial
4. Revisar y aprobar    → los bonos se congelan con la planilla
5. Salidas              → cada bono cae en su columna del Ministerio; suma al Total Ganado de todas las declaraciones
```

### Para decidir (Israel)

1. ¿Los bonos van como **sección propia del menú** («Bonos de la empresa») o como **pestaña de
   Parámetros**? Propuesta: sección propia, porque además de configurar hay que asignar personas.
2. ¿Se confirma el recorte de arriba para esta etapa?
3. ¿Prorrateo solo por días pagados, hasta que exista Asistencia?
4. ¿Los bonos de monto manual se cargan en «Novedades» de cada planilla?

### Para Fabiola

- ¿Refrigerio, transporte o viáticos pagados en dinero van como bono (y cotizan) o no?
- ¿Qué bonos de su empresa van en «Bono producción» y cuáles en «Otros bonos y pagos»?

---

## Bitácora

- **13/10/2026** — **Israel corrige el enfoque:** le gusta **la funcionalidad de ChatGPT** y la quiere
  tomar, pero **solo para bonos de la empresa**. ChatGPT mezcló los bonos de ley (antigüedad,
  aguinaldo, prima, horas extra/recargos) que ya están contemplados en otro lado. La propuesta se
  rehízo sobre esa base: se toman sus historias BON-001…019 casi enteras (ajustadas por lo legal:
  todo bono cotiza, columna del Ministerio, tope 60 SMN, días pagados, permanente/eventual,
  congelado al aprobar) y lo de su «Fase 2» queda para después. Ajuste de bono mal pagado: solo
  como diferencia en el mes actual; la planilla de retroactivo sigue en la Etapa 3. Cinco
  decisiones abiertas (dónde va la sección, quién aprueba, prorrateo, dónde se carga el mes,
  opcionales). Documento para revisar: `Etapa 2 · Bonos de la empresa · Analisis y propuesta.html`
  (versión 2). La tabla «Propuesta por propuesta» de la sección 1 queda superada por ese HTML.
- **13/10/2026** — **Todo lo que depende de Asistencia queda en pausa** (decisión de Israel): bonos
  condicionados a faltas o atrasos, prorrateo por días efectivamente trabajados, condiciones tipo
  «faltas = 0». La idea de unir bonos y Asistencia le parece bien, pero el módulo no existe. Con
  esto el prorrateo queda decidido: **solo por días pagados** (ingreso o salida en el mes).
  Mientras tanto, un bono de puntualidad se puede crear como «monto que se carga cada mes». HTML
  pasado a versión 3, más visual: bocetos de las cuatro pantallas y el costo real de un bono de
  Bs 500 (al trabajador le llegan 436,45; a la empresa le cuesta 586,05 sin provisiones).
  Quedan cuatro decisiones abiertas.
- **13/10/2026** — Corrección de Israel: **Souly sí tiene Evaluación de desempeño desarrollada**
  (no está en este prototipo). BON-022 (bonos ligados a desempeño) sigue para después, pero no
  porque falte el módulo: se conecta más adelante.
- **14/10/2026** — Israel respondió las cuatro decisiones con preguntas, sin marcar opción. HTML
  pasado a **versión 4**, con una sección nueva, «Tus respuestas, desarrolladas»:
  1. **Lugar:** el prototipo ya tiene el menú «Bonos», con «Bonos de la empresa» y «Programar
     por lote» apagados. Se propone encenderlo, cambiar «Programar por lote» por «Montos del mes»
     y renombrar la pestaña Parámetros › Bonos a «Bonos de ley». Se agregan cuatro casos: fijo por
     cargo, comisión mensual, % por sucursal con ingreso a mitad de mes, y bono de una sola vez.
  2. **Aprobación:** A, con la planilla, mostrando lo distinto al mes anterior; o B, aprobación
     propia por concepto. Se recomienda A y dejar B anotada para después.
  3. **Montos del mes:** A, en Novedades; o B, en «Bonos › Montos del mes» bono por bono, con
     Excel, y Novedades solo los muestra. Se recomienda B: un solo lugar donde se edita.
  4. **Opcionales explicados:** bonos que no pueden ir juntos, plantillas de ejemplo y costo para
     la empresa. Se recomienda sumar solo el costo.
- **16/10/2026** — Israel comentó el HTML con el sistema de comentarios nuevo, y quedan cerradas
  las cuatro decisiones. HTML pasado a **versión 5**, con la sección nueva «Lo que decidiste el 16/10»:
  1. **Lugar:** como se propuso. Menú «Bonos» con «Bonos de la empresa» y «Montos del mes» (en
     lugar de «Programar por lote»). La pestaña de Parámetros pasa a «Bonos de ley».
  2. **Aprobación:** primero la A (con la cadena de la planilla, mostrando lo que cambió). Si la B
     (aprobación propia por bono) entra o no, se decide con el prototipo andando.
  3. **Montos del mes:** la B, en «Bonos › Montos del mes», bono por bono, con Excel. Novedades
     solo los muestra. La confirmación final, probando la experiencia en el prototipo.
  4. **Opcionales:** entra el costo para la empresa. Bonos incompatibles y plantillas de ejemplo,
     para después.
  **Idea nueva de Israel:** que Ventas cargue sus comisiones desde Souly. En el HTML va con
  pantallas: un responsable por bono con fecha límite, la jefa carga solo a su equipo y envía,
  RRHH acepta o devuelve con un motivo. Depende de «Roles y permisos». La recomendación es dejar
  el campo listo y mostrarlo con «Demo · ver como…». Quedan dos preguntas en el formulario (5:
  Ventas desde Souly · 6: ¿armar la B también para comparar?). Se suma una pregunta para Fabiola
  sobre quién maneja las comisiones. Nada construido todavía.
- **17/10/2026** — Israel respondió el formulario de la v5. **5:** sí, Ventas (o cualquier área)
  carga sus montos desde Souly, y pidió ver cómo se limita quién puede: por nivel de permiso o
  por colaboradores puntuales. **6:** se construye solo la A, y la B se ve con el prototipo andando
  (no se arma para comparar). HTML pasado a **versión 6**, con la pregunta 5 «¿Quién puede cargar
  los montos?»:
  - **Tres maneras de limitar quién carga:** 1) por permiso (necesita Roles y permisos);
    2) personas puntuales bono por bono, cada una con su grupo (recomendada); 3) las dos juntas
    (se pasa a esta cuando llegue Roles y permisos).
  - **Qué puede hacer quien carga:** cargar y guardar borradores. No puede cambiar lo ya enviado
    salvo que RRHH se lo devuelva, ni ver sueldos u otros bonos, ni cargar su propio monto, ni
    crear bonos.
  - **Si falta alguien en la lista:** a) no puede; b) lo propone y RRHH acepta (recomendada);
    c) lo agrega directo.
  Quedan abiertas las preguntas 7, 8 y 9 del formulario. Nada construido todavía.
- **17/10/2026** — Israel cerró las tres preguntas que quedaban. HTML pasado a **versión 7**, ya sin
  formulario:
  - **7. Quién carga:** personas puntuales bono por bono, y parametrizable. En cada bono se elige
    «Solo RRHH» o se nombra con nombre quién carga y a quién ve. RRHH ve lo que subieron y lo acepta
    o lo devuelve con un motivo.
  - **8. Si falta alguien:** le parece bien que lo proponga y RRHH acepte. Se arma así en el
    prototipo y se cierra con Fabiola.
  - **9. Su propio monto:** no le parece recomendable que alguien lo cargue. En el prototipo su fila
    sale bloqueada, y se confirma con Fabiola.
  Los bonos de la empresa quedan **listos para construir**. Se suman dos preguntas para Fabiola,
  a hacerle con el prototipo.
- **17/10/2026** — **Bonos de la empresa construidos en el prototipo** (rama `remuneracion`), con
  la orden de Israel: «sí, empecemos». Dos versiones:
  - `b988fce` · **El cálculo.** `bonosEmpresa.js` reúne las reglas: tres formas de cálculo (fijo,
    % del haber básico, monto del mes), tres vigencias y la asignación por Organización, con nombre
    y con excluidas. Los fijos y los de % se prorratean por días pagados. Todo bono suma al total
    ganado, en «Bono producción» u «Otros bonos y pagos», y llega a la planilla del Ministerio y al
    formato estándar. La foto de la planilla guarda los bonos y sus montos: un cambio se avisa y se
    toma al recalcular.
  - `5254c91` · **Las pantallas.**
    - El menú «Bonos» queda encendido, con «Bonos de la empresa» y «Montos del mes». La pestaña
      de Parámetros pasa a «Bonos de ley».
    - **Bonos de la empresa:** lista y formulario, con el costo para la empresa en vivo. Un bono
      no se borra: se desactiva.
    - **Montos del mes:** RRHH carga a mano o con Excel. Se lee el .xlsx real sin librerías y
      también el .csv.
    - **Responsables con nombre:** cada uno ve solo a su gente, desde Mi espacio › Montos de
      bonos. Envía a RRHH, que acepta o devuelve con un motivo. Lo que no está en su lista lo
      propone, y RRHH lo suma o lo rechaza. Su propia fila sale bloqueada.
    - **En la planilla:** Novedades muestra los bonos sin editarlos y avisa lo que falta. Revisar
      y aprobar muestra lo distinto al mes anterior (la aprobación A).
    - **Para la demo:** «Datos de la demo › Bonos de la empresa de ejemplo» carga cinco bonos.
      Se suma la cuenta 12, Lucía, como responsable de la comisión.
  Probado en el navegador (Playwright con Brave), sin errores: el recorrido completo con un Excel
  real, la propuesta y la devolución. Con los cinco bonos y la comisión de Daniela aceptada,
  octubre suma Bs 4.240 en Bono producción, Bs 1.960 en Otros bonos y Bs 338.161,33 de total
  ganado.
  **Documentación:** casos de QA CU-REM-41 a 52 (flujo FL-REM-6) y los pendientes 53 a 57, y tres
  secciones de PRD en `PRD Etapa 2/`: «Bonos de la empresa · Crear y asignar», «Bonos · Montos del
  mes y quién los carga» y «Bonos · En la planilla y en la aprobación».
- **17/10/2026** — **Parámetros › Generales rediseñado**, con referencias de Refero (Kitchen y
  Fingerprint para las filas, Lemon Squeezy para el panel, Fresha para «revisar y confirmar», Loom
  para el aviso de cambios sin guardar). Primero se vio en un HTML de ejemplo aparte
  (`Parametros · Ejemplo de mejora · Generales.html`), antes de tocar el prototipo. Israel: «lo veo
  mejor, pero ojo con la seguridad de editar datos muy fácil, el usuario puede tener error de
  dedos»; con esos cuidados agregados: «me gusta, apliquemos esto». Versión `8a79c69`:
  - Una fila por parámetro con el valor que rige y desde cuándo; los cuatro entran sin bajar.
    Lo programado a futuro se marca con una etiqueta ámbar.
  - Se cambia con «Cambiar», en un panel lateral con el historial.
  - **Contra el error de dedo:** un clic en la fila no edita; el monto se lee de vuelta con miles y
    variación; nada se guarda sin «Revisar el cambio» (antes tachado → nuevo, fecha, qué toca, qué
    planillas se recalculan); más de un 25 % de salto pide marcar «Revisé el monto»; la fecha no
    puede caer en un mes con la planilla aprobada; cerrar con algo cargado pregunta; «Deshacer»
    durante 8 s.
  - Las dos bases siguen rigiendo desde el día del cambio, sin fecha que elegir: darles vigencia
    toca el cálculo y queda para después. El cálculo de la planilla no cambió (mismos datos).
  Probado en Brave con Playwright, claro y oscuro, sin errores. Capturas regeneradas (49): la del
  mínimo pasó a ser el flujo del cambio con sus cuidados.
  **Documentación:** caso CU-REM-58, CU-REM-28 al día, sección de PRD nueva «Parámetros generales ·
  Cómo se cambia un parámetro» en `PRD Etapa 1/` y la de base del año y salario mínimo corregida.
  **Abierto:** el resto de las pestañas de Parámetros con el mismo patrón; quién puede cambiar
  parámetros (Roles y permisos); si un cambio legal pasa por aprobación.
- **17/10/2026** — **Parámetros › Bonos de ley en el formato nuevo**, por pedido de Israel («cambiemos
  otra sección, vamos de a poco»). Versión `38287c1`:
  - Dos filas: la base del bono (Bs 9.900 = 3 mínimos) y la escala, que se lee entera debajo de su
    fila. Las dos se cambian en el panel lateral, con revisión.
  - La revisión de la escala dice tramo por tramo qué cambia, con el monto de antes y el nuevo.
    Quitar un tramo o mover un porcentaje más de un 25 % pide marcar «Revisé los tramos».
  - Las piezas comunes (fila, panel, revisión, historial, aviso con «Deshacer», el piso de fechas
    por planillas aprobadas) salieron a `PanelParametro.jsx` y `parametrosComunes.jsx`; Generales
    ya las usa, sin cambios de comportamiento (vuelto a probar).
  **Documentación:** caso CU-REM-59, la sección de PRD «Bono de antigüedad» al día y capturas
  regeneradas. Siguen con el formato viejo: Descuentos, Aportes patronales, RC-IVA, Entidades y
  Aprobación.
- **17/10/2026** — **Descuentos, Aportes patronales y RC-IVA en el formato nuevo, juntas** (Israel:
  «si hacemos todo de golpe lo ves mejor?»; se acordó hacer juntas las tres parecidas y dejar
  Entidades y Aprobación para una propuesta aparte, porque son listas y no valores). Una versión
  por pestaña: `7a59571` Descuentos, `9df5854` Aportes patronales y `5540217` RC-IVA.
  - Cada aporte, tope y tabla es una fila con lo que rige; las tablas (componentes de la Gestora,
    tramos del Solidario, histórico de la UFV) se leen debajo. Los tipos de asegurado quedan como
    fila de solo lectura: no son un parámetro, son un hueco a la vista.
  - La revisión dice componente por componente o tramo por tramo qué cambia. Piden marcar que se
    revisó: una tasa que se mueve más de un 25 %, un cambio de la marca de tope, un tramo que se
    quita.
  - **La UFV es distinta:** es el valor de un día, no «rige desde». No tiene el piso de los meses
    aprobados (se carga un día viejo a propósito para reprocesar) y su salto se mide contra la UFV
    del día más cercano, con un límite de **2 %**: de un día al otro se mueve centésimas.
  - Piezas comunes nuevas en `PanelParametro.jsx`: la tabla de componentes y la lista de cambios.
  Probado en Brave con Playwright: las cinco pestañas en el formato nuevo, sin errores.
  **Documentación:** casos CU-REM-60 (Descuentos), 61 (RC-IVA) y 62 (Aportes patronales); las
  secciones de PRD de las tres, al día; capturas regeneradas. **Faltan:** Entidades y Aprobación
  (propuesta antes de construir).
- **19/10/2026** — **Reunión con Fabiola sobre el prototipo de bonos.** Transcripción pegada en el
  chat; análisis con comentarios de Israel en `Etapa 2 · Reunion de bonos con Fabiola · Analisis.html`
  (v2). Respondió las cinco preguntas del 17/10 (ese HTML ya no se manda):
  - Refrigerio, transporte y viáticos en dinero **no se registran**: se pagan por fuera.
  - **Todo bono va a «Otros bonos y pagos»**; «Bono producción» queda en 0 en la planilla del
    Ministerio (es columna fija del formato, no se borra).
  - Las comisiones las mide el jefe, las aprueba la gerencia y RRHH registra; varía por empresa.
  - Proponer a alguien que falta: sí. Cargar su propio monto: no (conflicto de interés).
  **Acordado con Israel y por diseñar (maqueta antes de construir):** responsable sugerido por el
  organigrama y modificable (reemplaza la decisión 7); interruptor «Pide respaldo firmado» (PDF) por
  bono; aprobación de gerencia antes de RRHH, opcional por bono; quién carga la fila del propio
  responsable, configurable; un resumen de cambios más liviano y por concepto. Falla a reproducir:
  un monto cargado por RRHH que quedó «no aceptado» en la demo. Con Asistencia llegan más formas de
  calcular (el prorrateo por días trabajados).
- **19/10/2026** — **Los cuatro ajustes chicos**, versión `1d6ce38`:
  - **Cuánto dura un bono, configurable** (Israel: «puede ser de todos los meses, por 5 meses, con
    fecha de fin o indefinido»): Indefinido · Por una cantidad de meses · Hasta un mes · Un solo mes.
    El bono nuevo no trae ninguna elegida. En «por meses» se guarda la cantidad y el último mes se
    calcula (`hastaDe`). La Movilidad de ejemplo pasó a 6 meses para mostrarlo.
  - **Sin selector de columna:** todo bono va a «Otros bonos y pagos», también los guardados antes
    con «Bono producción». Novedades tiene una sola columna «Otros bonos».
  - **Cargo junto al nombre** de quien carga, en Montos del mes (tarjeta de lo enviado, columna «Lo
    carga» y propuestas).
  - **Enviar sin recalcular pide confirmar:** Cancelar · Enviar sin recalcular · Recalcular y
    enviar; si se envía así, queda en el historial.
  Probado en Brave con Playwright: las cuatro cosas, sin errores en la consola.
  **Documentación:** casos CU-REM-12, 41, 44, 48, 49 y 51 al día; las tres secciones de
  `PRD Etapa 2/`, al día; capturas y documentación unificada regeneradas.
- **19 y 20/10/2026** — **Rediseño de la sección Bonos**, a pedido de Israel («no me gusta, lo veo
  todo grande»). Se trabajó sobre un HTML aparte, `Bonos · Ejemplo de mejora.html`, con referencias
  de Refero (ShareWillow, Polar, Attio, Aboard HR, Linear, TravelPerk, Fourthwall, Memotron) y la
  piel de Souly, en diez versiones comentadas por Israel:
  - v1–v2: más chico; crear o editar un bono pasa a **pantalla propia** con «Así queda» a la derecha;
    tabla con **un dato por columna**.
  - v3: **pensado para 100 a 2.500 personas** (regla y número en vez de avatares, reparto por
    sucursal, listas plegadas y paginadas, montos de a 50, acciones en lote).
  - v4–v5: **descripción** opcional del bono, en un ícono ⓘ en la tabla; tabla aligerada.
  - v6: la carga mensual abre con un **resumen de todos los bonos variables** y, dentro de un bono,
    un **selector con buscador** en vez de pestañas (para 30 bonos).
  - v7: **nombres**: «Catálogo de bonos» y «Carga mensual» (título «Carga mensual de bonos
    variables»); la forma de calcular «Monto del mes» pasa a **«Variable»**.
  - v8: **«Cuándo corre»**: el desde primero, «¿Termina?» (No · Sí, tiene fin · Solo ese mes), fin
    como mes o como cantidad, piso en el primer mes sin aprobar.
  - v9: **«A quién le toca» con Organización**: sus nombres y sus dos ejes, «o» dentro de un criterio
    e «y» entre criterios, árbol de unidades, «Solo con nombre», los Externos nunca entran.
  - v10: **«Quién carga los montos»**: responsables sugeridos por el organigrama (jefe inmediato,
    jefe del jefe o quien encabeza la unidad) y modificables, aviso de quien no tiene jefe, el monto
    del propio responsable lo carga RRHH o su superior, fecha límite contra el cierre, **respaldo
    firmado (PDF)** y **aprobación de un superior antes de RRHH**, con el recorrido de cada mes.
- **20/10/2026** — **Pasado al prototipo** («listo, agrégalo»), versión `d8a5c70`:
  - Pantallas nuevas: `CatalogoBonos.jsx`, `EditorBono.jsx` (rutas `bonos/catalogo` y
    `bonos/catalogo/:id`), `CargaMensual.jsx` (resumen `bonos/carga`, un bono `bonos/carga/:id`, y
    Mi espacio `carga-bonos`), piezas comunes en `bonosComunes.jsx`. Las rutas viejas redirigen.
  - El modelo del bono cambió (`bonosEmpresa.js`): criterios en listas por nivel, modo de
    asignación, y en la carga `sugerencia`, `cambios` a mano, `propio`, `pideRespaldo` y
    `aprobacion`. Los bonos guardados antes se leen con `normalizarBono`, sin migrar el dato.
  - El estado de un envío suma «por aprobar» (lo tiene el superior). Lo que cuenta para la planilla
    sigue igual: lo de RRHH, siempre; lo de un responsable, cuando RRHH lo acepta.
  - **Una diferencia con el ejemplo:** los interruptores de respaldo y aprobación aplican cuando
    cargan responsables. Con «Solo RRHH» nadie envía, así que el bloque no los muestra.
  Probado en Brave con Playwright, de punta a punta: Lucía carga, adjunta el PDF y envía a Andrés;
  Andrés aprueba; RRHH acepta; la planilla toma la comisión. Sin errores en la consola.
  **Documentación:** casos CU-REM-41 a 50 reescritos y nuevos CU-REM-63 a 67; las tres secciones de
  `PRD Etapa 2/`, al día; capturas y documentación unificada regeneradas.
- **20/10/2026** — **Descuentos de la empresa: arranca el análisis.** Israel trajo la propuesta de
  ChatGPT (`descuentos_empresariales_diseno_funcional.md`, 2.060 líneas, 40 historias, seis
  pantallas), archivada en el libro como **F32**. Se cruzó con el libro (tope del 20 % de Fabiola,
  V28; RN-14; la columna «Otros descuentos» de la planilla del Ministerio), con lo que dijo Fabiola
  el 19/10 (préstamos, seguro 50/50, quincena, atrasos, cuentas por cobrar, «muy parecido a
  bonos»), con lo que ya tiene el prototipo (anticipo de quincena en la ficha) y con lo de bonos.
  HTML de análisis: `Etapa 2 · Descuentos de la empresa · Analisis y propuesta.html` (v1), con 8
  decisiones para Israel y 8 preguntas para Fabiola. Recomendación: tres pantallas (Catálogo de
  descuentos, Carga mensual, Préstamos) y el tope del 20 % como regla del motor. Nada construido.
- **20/10/2026** — **Descuentos, HTML v2.** Israel respondió la v1: préstamos con la opción A
  (cuotas, saldo, pago adelantado, cancelación); tope del 20 % con la opción A, pidiendo ver cómo
  funciona; las pantallas, a decidir viendo el diseño; el resto pidió explicarlo. La v2 desarrolla
  cada punto: las dos clases de anticipo (quincena, que vive en la ficha, y puntual, que hoy no
  tiene dónde registrarse) con sus flujos, y la propuesta de una pantalla «Anticipos» que muestra y
  edita la quincena guardándola en la ficha; que los anticipos no cuenten para el 20 %; el tope paso
  a paso con Rubén; las formas de calcular; el respaldo parametrizable con PDF, imagen o Word (y
  sumarlo a bonos); cómo están armadas las tres planillas en descuentos —la planilla estándar real
  separa préstamos, seguro de salud y faltas y atrasos—, de ahí la propuesta de una **categoría** por
  descuento; y la baja con deuda, que espera a Fabiola y a la futura sección Movimientos. Quedan
  6 puntos por cerrar en el formulario.
- **20/10/2026** — **Descuentos, HTML v3.** Con los comentarios de Israel a la v2: decididas las
  formas de calcular (la A: fijo, variable, cuotas) y el respaldo con PDF, imagen o Word —ya
  aplicado en bonos, versiones `4449ffb` y `7771209`—. La pantalla de Anticipos (quincena guardada
  en la ficha + puntuales) le agradó: se decide viendo el diseño. Anticipos y el 20 %, y la
  validación de los cálculos y el flujo de anticipos, pasan a Fabiola. Aclarado: una sola planilla
  y una sola declaración por mes; el anticipo se paga a mitad de mes y se descuenta en esa planilla.
  El orden al aplicar el tope: predeterminado, configurable por categoría en Parámetros. Las tres
  planillas dibujadas columna por columna (sueldos, Ministerio, formato estándar) con Rubén y
  Ximena. Quedan 4 puntos: orden configurable, cómo se ven en la planilla de sueldos, categorías y
  qué hacer con «Otros descuentos» del Ministerio mientras Fabiola no responde.
- **20/10/2026** — **Descuentos, HTML v4.** Decidido: **todos los descuentos van a «Otros
  descuentos» de la planilla del Ministerio** (anticipo + los de la empresa); se confirma con Fabiola
  porque el libro decía lo contrario. Aclarados: el orden del tope con un ejemplo de dos empresas
  (lo aplicado es igual; cambia qué deuda queda pendiente); la diferencia entre la hoja de revisión
  del paso 3 (columnas a diseñar) y la descarga en formato estándar del paso 4 (columnas fijas del
  Excel real); y que los descuentos son libres —la categoría solo ubica cada uno en la descarga, el
  orden y la boleta—, con cuatro de base y categorías propias de la empresa. Quedan 3 puntos.
- **20/10/2026** — **Descuentos, HTML v5.** Decididos: el orden del tope (predeterminado
  Préstamos → Seguros → Faltas y atrasos → Otros, configurable en Parámetros) y las categorías
  (cuatro de base y propias de la empresa; flujos y orden a validar con Fabiola). Queda una sola
  pregunta antes del diseño: cómo se ven los descuentos de la empresa en la hoja de revisión del
  paso 3 —una columna por categoría (recomendada) o una columna total—, dibujada con la captura de
  la hoja actual y las dos opciones con su barra de fórmula.
- **20/10/2026** — **Descuentos: análisis cerrado y ejemplo de diseño v1.** Israel eligió la opción
  A para la hoja del paso 3 (una columna por categoría) con un interruptor «Comprimidos» que junta
  las de la empresa en una, con el detalle en la barra de fórmula; es solo cómo se ve, no cambia
  el cálculo ni las descargas. Con eso se armó `Descuentos · Ejemplo de diseno.html` (misma piel
  que el de bonos): catálogo con categoría y aviso del 20 %, un descuento, carga mensual con la
  columna «Topado», préstamos y un préstamo (cronograma, pago adelantado, cancelación), anticipos
  (quincena de la ficha + puntuales), la hoja del paso 3 y Parámetros › Descuentos (tope, orden,
  categorías). Dos cosas nuevas a decidir viéndolo: qué hace un pago adelantado (acorta el préstamo
  o baja la cuota) y que los fijos no se prorrateen. No se toca el prototipo hasta que Israel lo apruebe.
- **20/10/2026** — **Descuentos, ejemplo v2 y v3.** v2: «A quién le toca» del nuevo descuento pasa a
  ser el mismo bloque de bonos, basado en Organización (toda la empresa / según Organización con
  sus dos ejes / con nombre; excepciones; Externos fuera). v3, por la consulta de Israel de
  registrar rápido un descuento a una sola persona: «Nuevo descuento» pregunta «Para un grupo» o
  «A una persona»; esta abre una ventana corta (persona, motivo, categoría, monto, un mes o
  cuotas, respaldo, aviso si la persona ya llegó al tope), que también se abre con «+ Descuento»
  desde la hoja del paso 3. En el catálogo se juntan en una fila «Descuentos a una persona» con su
  lista. Lo que se repite con otros (pérdidas, faltantes) va como una línea en la Carga mensual.
  Propuesta para ver, no aprobada.
- **20/10/2026** — **Descuentos, ejemplo v4: categorías a escala.** Consulta de Israel: ¿qué pasa
  con 15 categorías? El campo Categoría (en el descuento y en «A una persona») deja de ser botones
  y pasa a un selector con buscador (patrón de Mercury en Refero): «De base» y «De la empresa», con
  la columna de la descarga y cuántos descuentos la usan; si no existe, «+ Crear la categoría» ahí
  mismo (entra antes de «Otros»). En Parámetros, orden y categorías se juntan en una tabla con
  buscador, filtros y el lugar editable (arrastrar o escribir el número); una propia con uso se
  desactiva, sin uso se borra. En la hoja del paso 3 solo aparecen las categorías con montos del mes.
  Pedido de Israel a futuro: toda UX/UI debe contemplar la escala.
- **20/10/2026** — **Descuentos, ejemplo v5: lista de categorías compacta.** Pedido de Israel:
  optimizar el espacio. Filas de 30 px con un punto de color en vez de la etiqueta, dos columnas
  en escritorio (una en celular), la columna de la descarga solo cuando difiere del nombre
  (Seguros → Seguro de salud) y una sola vez para las propias, en el título del grupo; la cantidad
  de descuentos como un número. En escritorio entran las 19 sin desplazarse.
- **20/10/2026** — **Descuentos, ejemplo v6: revisión de escala.** A pedido de Israel, en todo el
  ejemplo: categoría como punto + texto en las tablas; filtro «Categoría» del catálogo con buscador
  y selección múltiple; pie con paginación en el catálogo; filtros y buscador en la carga mensual,
  y buscador, páginas e Excel en la carga de un descuento; quincena (860 personas) con filtros,
  buscador, «Importar Excel», selección y cambios en lote (cambiar el %, pasar a monto fijo, quitar);
  puntuales con filtros; en «A una persona», buscador de persona por nombre, CI o cargo (abierto
  cuando se entra desde el catálogo) y la ventana compactada (cabe en una pantalla de escritorio).
  Parámetros con filas más bajas.
- **20/10/2026** — **Descuentos, ejemplo v7: cambio de quincena en lote.** Israel aprobó el resto de
  la v6. Al «Cambiar el %» a varias personas se abre una ventana que obliga a elegir para cuándo:
  «Solo octubre 2026» (no toca la ficha; en noviembre vuelven a su valor; la tabla lo marca «solo
  octubre») o «De octubre en adelante» (aviso: se modifica la ficha de N personas y queda en su
  historial). Muestra antes → después por persona; «Aplicar» está apagado hasta elegir; después del
  cambio, «Deshacer». **Aprobado por Israel.** Con esto el ejemplo de diseño de Descuentos (v7) queda aprobado entero; falta la orden de pasarlo al prototipo.
- **20/10/2026** — **Descuentos de la empresa PASADOS AL PROTOTIPO** (orden de Israel, sobre el
  diseño v7 aprobado). Versión `abff376`: menú Descuentos (Catálogo de descuentos, Carga mensual,
  Préstamos, Anticipos; los descuentos a una persona se entran desde el catálogo), un descuento en
  pantalla propia con el selector de categorías, el tope del 20 % en el cálculo (orden por
  categoría, lo pendiente pasa al mes siguiente desde la planilla aprobada), préstamos con
  cronograma, pago adelantado (acorta o baja la cuota) y cancelación, descuentos a una persona
  (también con «+ Descuento» en la hoja), quincena con cambio en lote «solo este mes» o «en
  adelante» y anticipos puntuales, Parámetros › Descuentos con el tope y la tabla de categorías,
  la hoja del paso 3 por categoría con «Comprimidos», «Otros descuentos» del Ministerio = anticipo
  + empresa y la descarga estándar por categoría. La carga mensual y los bloques del editor se
  comparten con bonos. Probado en Brave con los descuentos de ejemplo: Rubén da los números del
  diseño (tope 917,80; pérdida 317,80; líquido 3.087,94; saldo 282,20 en noviembre). Docs: casos
  CU-REM-68 a 77, dos secciones del PRD de la Etapa 2. Diferencias con el diseño, avisadas: sin la
  columna «Topado» en la carga mensual, sin «Importar Excel» en la quincena y sin «+ Descuento»
  desde la ficha.
- **20/10/2026** — **Planilla de sueldos, ejemplo de mejora v1** (`Planilla de sueldos · Ejemplo de
  mejora.html`), a pedido de Israel, con Refero (ShareWillow, Mercury, Attio, Airtable, Zapier) y
  los números reales de octubre. Propuesta: en «Revisar y aprobar» la hoja sube —cabecera, estado y
  acciones en una franja; observaciones plegadas en un número; una sola barra: buscar · Filtros
  (panel + chips) · Vista (vistas rápidas, grupos y columnas en un menú) · Por categoría/Comprimidos
  · Descargar—; los mismos filtros en Personas y Novedades; Novedades con los nombres nuevos y las
  columnas de Asistencia plegadas; Salidas como lista con estado; la lista de Planillas con el mes
  abierto arriba y lo que falta para enviarlo. Sin tocar el prototipo hasta que Israel lo apruebe.
- **20/10/2026** — **Planilla de sueldos, ejemplo v2: a escala.** Israel: el diseño tiene que servir a
  empresas de 400, 1.000 o 3.000 personas. Las observaciones pasan a un panel agrupado por tipo
  (falta un dato en la ficha, pasan el tope, ingresos a mitad de mes, jubilados que no aportan,
  sin autorización de un descuento) con cuántas, los primeros nombres y «Ver en la hoja», que
  filtra la hoja a ese tipo; también son un filtro. Desde cualquier paso llevan a «Revisar y
  aprobar» con el panel abierto. La hoja y Personas paginan de a 50 y los totales son de toda la
  planilla. Selector en el ejemplo: «7 casos» o «2.500 personas» (números ilustrativos).
- **20/10/2026** — **Planilla de sueldos mejorada, PASADA AL PROTOTIPO** (orden de Israel sobre la
  v3 del ejemplo). Versión `92adc14`: cabecera del mes con acciones en cualquier paso y franja de
  números con «Para revisar»; observaciones agrupadas por tipo (`observaciones.js`) con «Ver en la
  hoja» y como filtro; una sola barra (buscar · Filtros en panel con chips · Vista · Por categoría
  /Comprimidos · Descargar); páginas de a 50 en los pasos 1 a 3; paso 1 con botones que recortan
  la lista; paso 2 con los nombres nuevos de las cargas y Asistencia plegada; salidas en lista con
  su estado; Planillas con el mes abierto arriba y lo que falta para enviarlo. Arreglada también la
  foto encimada con las iniciales en las tablas. Docs: CU-REM-12, 20 y 29 al día; nuevos
  CU-REM-78 y 79; PRD de la Etapa 1 (planilla desglosada y planillas por mes) con su actualización.
- **20/10/2026** — **Salidas: un botón «Descargar ▾» por fila** (pedido de Israel: eran tres botones
  por salida y se veía una pared de botones). El menú lista Excel («para revisar o seguir
  calculando»), PDF («para archivar o firmar») y separado por comas o «Para subir a la OVT». En la
  hoja, el menú «Descargar» muestra los mismos tres como lista. Versión `b8d6f85`.
- **20/10/2026** — **Parámetros › Aprobación, ejemplo de mejora v1** (`Aprobacion · Ejemplo de
  mejora.html`), a pedido de Israel, con Refero (Kit, TravelPerk, Acctual). Propuesta: el formato
  de las otras pestañas (fila con lo que rige y «Cambiar» → panel con «Armar» y «Revisar»); la
  cadena dibujada como flujo vertical (prepara y envía → pasos con sus aprobadores → aprobada y
  congelada); aviso cuando un paso tiene una sola persona y «quien envía no aprueba» está
  encendido; «+ Persona» con buscador; «+ Paso aquí» entre pasos; revisión con lo que cambia y cómo
  queda. Sin tocar el prototipo hasta que Israel lo apruebe.
- **20/10/2026** — **Parámetros › Aprobación PASADO AL PROTOTIPO** (orden de Israel sobre el
  ejemplo v1). Versión `14c53f7`: fila + panel con Armar y Revisar, la cadena dibujada como flujo,
  aviso del paso con una sola persona, «+ Persona» con buscador, «+ Paso aquí», revisión de lo que
  cambia, «Deshacer» y último cambio (llave `remuneracion_cadena_historial`). Al probarlo, el aviso
  sale también para el paso 2 (Andrés solo): es correcto —Andrés tiene acceso y podría enviar—.
  Docs: CU-REM-35 al día y la actualización en el PRD «Planillas por mes». Queda Entidades por
  pasar al formato nuevo (con propuesta antes).
- **20/10/2026** — **Parámetros › Aprobación, ejemplo v2** (`Aprobacion · Ejemplo de mejora v2.html`),
  a pedido de Israel: más intuitivo y con buscadores más avanzados. Propuesta: la cadena dicha en
  una frase; «Probar la cadena» (¿qué pasa si la envía Ximena, Juan o Andrés?) que marca quién
  aprueba cada paso o dónde se traba; aprobadores por **cargo** del organigrama (la persona se
  calcula, no se guarda) o por persona; suplente por paso; modelos de una, dos o tres aprobaciones
  (avisa un cargo vacante); recordatorio a los N días; buscador en cargos y personas a la vez,
  agrupado, con pestañas, coincidencia resaltada, «ya en el paso N», «sin acceso», «solo con
  acceso» y teclado; revisión con la frase nueva y la prueba con cada persona. Refero: Microsoft
  Teams y Clay. Sin tocar el prototipo hasta que Israel lo apruebe.
- **20/10/2026** — **Aprobación, ejemplo v3:** sin suponer el área (Israel: la planilla puede
  llevarla RRHH, Contabilidad, Administración u otra). La frase sale de lo configurado («la prepara
  y envía quien tenga acceso a Planillas»); «Prepara y envía» se configura (todos con acceso o solo
  ciertos cargos o personas); los modelos dicen cuántas aprobaciones, sin cargos puestos; el
  recordatorio escala a quien envió, no a RRHH.
- **20/10/2026** — **Aprobación, ejemplo de diseño v4 con Refero** (`Aprobacion · Ejemplo de diseno v4.html`,
  pedido de Israel: «usa refero para mejorar el diseño»). Superficies planas con tintes, sin
  sombras, y radio de 14 px (Ease Health, Workable). Arriba van un resumen en frase y la ruta en
  fichas. Los pasos van en una línea numerada (Kit), con el cargo y su suplente en cada tarjeta.
  Se edita en la misma página con frases de piezas que se tocan (Acctual) y una barra fija de
  guardar (TravelPerk). El buscador va agrupado, con filtros que cuentan y atajos de teclado. Los
  modelos son opciones marcables con «Recomendada». Para decidir: si editar en la página reemplaza
  el panel lateral que usan las otras pestañas de Parámetros. No se tocó el prototipo.
- **20/10/2026** — **Aprobación, ejemplo simple v5** (`Aprobacion · Ejemplo simple v5.html`). Israel
  pidió simplificar la v4 porque «muchas cosas generan confusión y marean al usuario». Cada
  pantalla muestra una sola cosa:
  - «Ver» es la lista de pasos sola, con una línea fija de reglas debajo.
  - «Editar» usa campos normales («Aprueba» y «Suplente», este opcional) y un único
    «+ Agregar paso».
  - El buscador agrupa cargos y personas, sin pestañas ni filtros.
  - Guardar pide una confirmación corta, con aviso solo si un paso puede trabarse.

  Se quitaron la frase y la ruta repetidas, el simulador, las etiquetas, la actividad, las
  frases editables, los modelos y la pantalla de revisar.
- **20/10/2026** — **Aprobación simple PASADA AL PROTOTIPO.** Israel: «haber aplícalo ahora sí», sobre
  la v5. `Aprobacion.jsx` se reescribió y deja de usar el panel lateral:
  - una lista de pasos con quien aprueba, su cargo y su suplente;
  - «Editar» en la misma página, con campos «Aprueba» y «Suplente (opcional)», buscador,
    × para quitar un paso, «+ Agregar paso» y la casilla de la regla;
  - «Guardar» con una confirmación corta que avisa solo del paso que se traba; después, «Deshacer».

  El suplente es la segunda persona del paso: el modelo de datos no cambia.

  Diferencias con el ejemplo:
  - se elige a una persona y no un cargo;
  - «Prepara y envía» queda fijo;
  - no hay recordatorio (no existe todavía);
  - la regla sigue siendo una casilla.

  Se actualizaron CU-REM-35 (6 escenarios) y el PRD «Planillas por mes».
- **20/10/2026** — **Aprobación: ↑ ↓ para cambiar el orden de los pasos.** Israel preguntó cómo se
  cambia el orden. Lo común es poner un paso nuevo al principio, y sin flechas había que volver a
  elegir a todos. Las flechas van al lado de la × y solo aparecen al editar: la ↑ del primer paso y
  la ↓ del último quedan apagadas. Arrastrar se descartó (con 2 o 3 pasos no aporta y en celular
  falla). Se agregó CU-REM-35, escenario 7.
- **20/10/2026** — **Boleta de pago: análisis v1, sin tocar el prototipo.** Israel pasó la propuesta
  de ChatGPT (archivada como **F33** en `Fuentes/05 Otros`). Análisis en
  `Etapa 2 · Boleta de pago · Analisis y propuesta.html`: tabla de qué parte de la boleta sale de
  dónde (de 29, 17 ya están en la fila congelada, 6 a un paso, 4 faltan, 2 llegan con otra etapa),
  muestra con el ejemplo de Rubén, la propuesta punto por punto, 9 decisiones y 6 preguntas para
  Fabiola. Hallazgos: la boleta es una vista de la planilla congelada (no hay paso «Generar»); a la
  foto le faltan los datos de la empresa, el banco (3.88–3.91) y la cuota y el saldo del préstamo
  como datos; falta el n.º de empleador (Entidades); no hay ninguna norma sobre la boleta en el
  libro; el parámetro del libro `envio_automatico_boleta_al_aprobar = sí` contradice la queja de
  Fabiola (S03). Esperando decisiones.
- **20/10/2026** — **Boleta de pago: v2 del análisis, con las respuestas de Israel.** Decidido: el
  lugar es el menú «Boletas de pago» (Boletas del mes · Por persona) y el paso 4 es un atajo;
  cuándo se publica lo configura cada empresa (a mano, al aprobar o en una fecha); plantilla fija
  con interruptores; firma en dos escenarios sin certificado (impresa y firmada en persona, con
  duplicado; o imagen de firma y sello subida en Parámetros); Gestora en una línea o desglosada,
  parametrizable. Propuesto: aviso sin montos con enlace que pide entrar, por correo o WhatsApp,
  canal por persona en la ficha (requiere API de WhatsApp Business y que todos tengan usuario);
  apartado «Parámetros › Boleta» con vista previa, sin editor libre. Espera a Fabiola: reabrir una
  planilla aprobada mientras no se haya presentado nada a las instituciones (Israel). Firma con
  certificado: buscar la norma (Ley 164 y ADSIB, sin verificar). Abiertas: predeterminado de
  publicación, estados, canal por persona, el apartado.
- **20/10/2026** — **Boleta de pago v3: WhatsApp sin API** (Israel: es cara). Botón 🟢 por fila que
  abre `wa.me/591…` con el mensaje escrito y RRHH envía; modo «uno tras otro» para los pendientes;
  «Copiar aviso general» para grupos o difusión (el enlace pide entrar, así que no hace falta que
  sea personal). Se registra «WhatsApp abierto», no «enviado». Estados: Israel los entendió; falta
  que marque A o B.
- **20/10/2026** — **Boleta de pago v4: el correo primero.** Israel: «copiar mensaje puede ser
  igual» y «tal vez WhatsApp no sea conveniente; directo al correo, corporativo o personal».
  Queda: aviso por correo automático al publicar (corporativo, si no hay, personal; sin campo nuevo
  en la ficha), con registro enviado/error y reenviar; para quien no tiene correo, «Copiar aviso»
  en la fila y «Copiar aviso general» arriba, para pegar en WhatsApp o un grupo; filtro «Sin
  correo». Sale el botón que abría WhatsApp. Se cierra la pregunta del canal por persona.
- **20/10/2026** — **Boleta de pago: ejemplo de diseño v1** (`Boleta · Ejemplo de diseno.html`, piel
  del ejemplo de descuentos, FarmaVida con 2.500 personas). Ocho pantallas: Boletas del mes
  (resumen, filtros Sin publicar / Sin ver / Sin correo / Correo con error, publicar, descargar
  para imprimir con duplicado, ZIP, copiar aviso general), Una boleta (con «Mostrar de dónde sale
  cada monto» y lo que pasó con ella), Por persona, Parámetros › Boleta (con vista previa que
  cambia con los interruptores), El aviso (correo, copiado, entrar), Mis boletas (celular), Atajo
  en la planilla y Qué y por qué. Asumidos los tres pendientes: publicar a mano, dos estados,
  Parámetros › Boleta. Prototipo sin tocar; esperando comentarios.
- **20/10/2026** — **Boleta: la configuración va dentro del menú «Boletas de pago»** (Israel), como
  tercera entrada: Boletas del mes · Por persona · Configuración. Sale de Parámetros, que queda para
  lo que mueve el cálculo. Ejemplo de diseño v2 y análisis v5.
- **20/10/2026** — **Boleta: ejemplo de diseño v3, la Configuración rehecha con Refero.**
  Referencias: Mercury «Create invoice» (formulario a la izquierda, vista previa flotando a la
  derecha que cambia en vivo, pestañas documento/correo), Mercury «Review wire» (documento sobre
  panel con barra flotante de zoom y descarga), Mercury «elegir tipo de cobro» (opciones en
  tarjetas con título y una línea) y Acctual (subir el logo y verlo en la vista previa). Cambios:
  pantalla partida; «Cuándo la ven» en tarjetas (la fecha aparece solo si se elige); secciones
  sin numerar; firma y sello con miniatura; vista previa con pestañas Boleta · Correo · En el
  celular, zoom y «con la boleta de Rubén»; lo que cambia se resalta un momento; barra «Cambios
  sin guardar» que aparece solo al tocar algo. «Una boleta» suma el panel con barra de
  herramientas (zoom, imprimir, descargar). La piel sigue siendo la de Souly.
- **20/10/2026** — **Boleta de pago: PASADA AL PROTOTIPO** (orden de Israel: «lo veo bien, lo
  podemos prototipar»). `818bf18` código: `boletas.js` (la boleta es la fila congelada vista por
  una persona: `datosBoleta`, un solo `boletaHTML` para pantalla, PDF y Mis boletas, `estadoBoleta`
  con dos estados, `metaAlAprobar`, aviso al corporativo o al personal, líquido en letras);
  pantallas Boletas del mes, una boleta (con «de dónde sale cada monto»), Por persona,
  Configuración (pantalla partida con vista previa en vivo) y Mi espacio › Mis boletas (también
  desde Zona HR › Mis remuneraciones); la planilla aprobada congela la empresa; cada préstamo y
  descuento a una persona guarda su cuota y saldo; la fila del paso 4 lleva a las boletas.
  Probado de punta a punta en un navegador automático (generar, aprobar, publicar 7 con 6 avisos,
  abrir, configurar, Mis boletas como Lucía) y con la publicación «apenas se aprueba». Docs:
  CU-REM-80 a 87 (flujo nuevo FL-REM-8) y 88 a 90 pendientes (corregir una boleta publicada, firma
  con certificado, ZIP), PRD «Boleta de pago - Boletas del mes, configuracion y Mis boletas».
  Sin construir: el ZIP por persona, el número de empleador, corregir una boleta publicada.
- **21/10/2026** — **Bonos: elegir personas a escala, ejemplo v1** (`Bonos · Elegir personas · Ejemplo
  de mejora.html`). Israel: con 1.000 personas, el desplegable de «Solo con nombre» no escala. Con
  Refero (Rox «Select your accounts», Luma «Invite Guests», Clay «Search for a Person»): botón
  «Agregar personas» que abre una ventana con buscador (nombre, CI, cargo), filtros de sucursal y
  cargo, casillas, «Elegir las N que coinciden», primeras 60 y aviso de las demás, pestaña «Pegar
  una lista» de CI o códigos (cuántas encontró, cuáles no, cuáles ya estaban), contador y
  «Agregar N» al pie. En el bloque: las primeras 6 y «y N más», «Ver las N» con tabla, buscador,
  páginas y Quitar; sugerencia de «Según Organización» cuando todas comparten cargo o sucursal. La
  misma ventana para «+ Persona» y «− Excluir», y para descuentos. Prototipo sin tocar.
- **21/10/2026** — **Elegir personas, v2** (Israel: las pastillas verdes «se ven feas», mejor la tabla
  directo, igual en excluidos). Sin pastillas: «Personas con nombre» es una tabla (persona, cargo,
  sucursal, CI, Quitar) con buscador, páginas de a 10 y «Quitar a todas». En «Según Organización»
  y «Toda la empresa», las excepciones son dos pestañas —«Agregadas con nombre» y «Excluidas»
  («Volver a incluir»)—, cada una con la misma tabla y su botón. La sugerencia pasa a una línea
  gris y la ventana deja de pintar de verde las filas elegidas.
- **21/10/2026** — **Elegir personas, v3: los criterios de «Según Organización»** (Israel: «cómo se
  verían los criterios»). Refero: Intercom (reglas de la audiencia y, debajo, la tabla de quiénes
  cumplen) y Mailchimp (un renglón por filtro, «+ Agregar filtro»). Un renglón por criterio
  —Regional, Sucursal, Unidad organizacional (incluye las de adentro, lista en árbol), Cargo,
  Nivel de mando— unidos por «y», con cuántas personas cumple cada uno; los valores se eligen en
  una lista con buscador, casillas y cuántas personas hay, unidos por «o». «+ Agregar criterio»
  agrupa por «Dónde trabaja» y «En la estructura». Debajo, tres pestañas con tabla: «Cumplen la
  regla» (con «Excluir» en cada fila), «Agregadas con nombre» y «Excluidas».
- **21/10/2026** — **Elegir personas, v4: los criterios salen de Organización.** Israel preguntó si
  «Agregar criterio» se basa en cómo se maneja Organización: a medias. Organización deja a cada
  empresa renombrar sus niveles, agregar propios, reordenarlos y apagarlos (`TIPOS_BASE`,
  `estructuraData.js`), pero `CRITERIOS` de los bonos es una lista fija de 8 con nuestros nombres.
  El ejemplo suma un panel «Organización de esta empresa» (simulado) con tres empresas: la cadena
  de farmacias (como viene), un banco (Agencia en vez de Sucursal, nivel propio Distrito, sin
  Centro de trabajo ni Unidad de negocio) y un colegio (Sede, Pabellón, Departamento, sin
  Regional). «+ Agregar criterio» ofrece solo los niveles encendidos, con sus nombres, en su orden
  y agrupados como en Organización (Estructura física · Estructura organizacional), más Cargo,
  Nivel de mando y Tipo de cargo; la tabla y la ventana usan el nombre de la empresa («Agencia»).
  Si se apaga un nivel que el bono usa, el criterio se quita y se avisa. Pendiente de aprobar;
  al construirlo, el prototipo tiene que dejar de usar la lista fija.
- **21/10/2026** — **Elegir personas, v5: «Toda la empresa» con la lista y filtros** (Israel). En
  «Toda la empresa», las pestañas «Les toca» (las 1.000) y «Excluidas», con «Excluir» en cada fila.
  Todas las tablas con más de 10 personas suman una franja «Filtrar»: el nivel de sucursal de la
  empresa y el cargo a la vista, «+ Más filtros» con el resto de los criterios de Organización,
  «Limpiar» y «7 de 999». Los filtros solo cambian lo que se ve, no a quién le toca.
- **21/10/2026** — **A quién le toca: PASADO AL PROTOTIPO** (orden de Israel, «apliquemos eso, igual
  para descuento»). `4047f7f` código: `asignacion.jsx` (CriteriosOrg, TablaPersonas,
  VentanaPersonas con «Pegar una lista», sugerencia) y BloqueQuien reescrito en `EditorBono.jsx`,
  que también usa `EditorDescuento.jsx`; `criteriosDe(niveles)` en `bonosEmpresa.js` arma los
  criterios con los niveles encendidos de Organización (claves = las del nivel, la región sigue
  siendo 'regional'); `ubicacionDe` suma `tipos` (el nodo de cada nivel, subiendo por el árbol, así
  funcionan los niveles propios); la regla recorre las claves usadas, no una lista fija. Diferencia
  con el ejemplo, a propósito: si se apaga un nivel que un bono usa, el criterio NO se quita solo:
  queda en ámbar y sigue valiendo hasta quitarlo (no cambiar en silencio a quién se le paga). La
  ventana se dibuja fuera del bloque (heredaba el estilo del título). Probado en navegador
  automático: los tres modos, criterios, excluir, ventana, pegar lista, y los bonos y descuentos
  de ejemplo siguen dando lo mismo. Docs: CU-REM-42 actualizado y CU-REM-91 a 97 como historias de
  usuario (la de Israel: regional La Paz + sucursal La Paz 2 + Ventas, sin el Gerente de Ventas),
  PRD «Bonos y descuentos - A quien le toca» (el de bonos remite ahí).
- **21/10/2026** — **Datos de la demo › «Empresa grande de ejemplo»** (Israel: «un organigrama con
  personas más completo, te puedes inventar los datos»). `empresaGrande.js`: los siete casos y
  326 personas inventadas (333 en total), deterministas, ids desde 1001: Gerente de Ventas con un
  supervisor por regional, visitadores y ejecutivos institucionales; Jefe de Farmacia y su equipo
  en las 9 sucursales; Supervisor de Almacén y logística en los 2 depósitos; 4 unidades nuevas;
  fichas completas (lugar, unidad, ingreso, haber, Gestora, Caja, Ministerio, RC-IVA, banco,
  correos —8 % sin correo—). Arreglo de paso: el organigrama buscaba a las personas solo en la
  lista fija de la demo y dibujaba como vacantes a los colaboradores cargados; ahora el contexto
  los registra (`registrarPersonas`). Probado: 333 personas, la planilla se genera en ~1,6 s, el
  organigrama muestra a cada ocupante, «Occidente y Ventas» da 13 personas y aparecen los filtros.
- **21/10/2026** — **RC-IVA y Formulario 110: análisis v1** (Israel: bonos, descuentos y boleta se
  ven con Fabiola; ahora el RC-IVA y el descargo). `Etapa 2 · RC-IVA y Formulario 110 · Analisis
  y propuesta.html`. Hallazgos: el cálculo sin facturas está bien (resta Gestora y Solidario —el
  bug del motor viejo no está en este prototipo—); la tributaria tiene la cascada armada con la
  casilla 693, el saldo anterior y el mantenimiento de valor en 0; `actualizarSaldo` (ufv.js) está
  escrita y sin uso; 3.56 «¿Aplica planilla tributaria?» nadie lo lee; los textos de Parámetros ›
  RC-IVA prometen saldo y facturas que no existen. Propuesta: Registro del Formulario 110 por mes
  (importe de facturas → 13 %, Excel), el cálculo con la cascada de la tributaria real, el saldo
  derivado de la planilla aprobada (no se guarda aparte) + saldo inicial con certificado en
  «Saldos a favor», UFV obligatoria si hay saldos, saldo en la boleta. Ejemplo verificado: Lucía,
  facturas por 5.000 → octubre 0, noviembre 61,13. 7 decisiones y 9 preguntas para Fabiola.
- **21/10/2026** — **RC-IVA: análisis v2 con la propuesta de ChatGPT** (archivada como **F35**,
  movida de la bandeja). Confirma la fórmula (su ejemplo «del SIN»: neto 10.900 → impuesto neto
  130; con F-110 de 100 retiene 30 — idéntico al prototipo) y que la casilla 693 se resta directo.
  Suma, sin norma citada: el F-110 de dependientes se presenta en «RC-IVA — Mis Facturas» del SIAT
  (si es así, RRHH copia o importa la casilla 693, no revisa facturas), plazo día 20, facturas de
  hasta 120 días, compras ≥ Bs 50.000 con respaldo. Se saca: 9 estados (→ 3), observaciones por
  factura, clasificar conceptos que afectan (Etapa 3), parámetros de mínimos personalizados.
  Decisiones nuevas 8 (estados) y 9 (de dónde sale el dato); 3 preguntas nuevas a Fabiola.
- **21/10/2026** — **RC-IVA, v3 con las respuestas de Israel.** Decidido: el saldo inicial con
  certificado va en el menú RC-IVA (Saldos a favor); la boleta dice el saldo a favor para el mes
  siguiente; sin la UFV del cierre no se aprueba y se ven las dos UFV usadas; respaldo y
  recordatorios configurables por empresa (configuración en el menú RC-IVA, como la de la boleta);
  tres estados (Sin presentar · Registrado —con «Verifiqué el formulario»— · Aplicado); el
  trabajador ve su saldo en la boleta, la web y la app (Mi RC-IVA). Dibujados: tres flujos (A RRHH
  registra en el menú, B dentro de la planilla, C el trabajador sube y RRHH verifica), las dos
  formas de cargar (total de facturas o casilla 693), la carga por Excel, Saldos a favor y la
  configuración. Explicado: los textos de Parámetros › RC-IVA describen lo que el F-110 va a
  hacer; con la construcción pasan a ser ciertos. Abiertas: el flujo y la casilla 693 de fábrica.
- **22/10/2026** — **RC-IVA, v4 con los comentarios de Israel.** Decidido: el flujo combina A y C
  —RRHH pide el Formulario 110 (correo, app o «Copiar aviso»), el trabajador lo sube en Mi RC-IVA
  y queda por verificar, o RRHH lo carga para quien no usa la app (gerentes, gente mayor); todo se
  ve en un solo Registro con quién cargó y quién verificó—; se carga la casilla 693 de fábrica (a
  validar con Fabiola). La UFV se muestra por planilla: inicial (cierre del mes anterior) y final
  (cierre del mes), con «Registrar UFV», aviso de valor raro, y sin poder aprobar si falta la final
  y hay saldos. Sin decisiones abiertas de nuestro lado; queda validar con Fabiola.
- **22/10/2026** — **RC-IVA con el Formulario 110, CONSTRUIDO en el prototipo** (orden de Israel tras la
  v4; `cd847a3` código, `08e060c` texto del día límite). Menú RC-IVA: **Registro del Form. 110**
  (por mes, solo quienes pagan de entrada; lo sube el trabajador desde **Mi RC-IVA** y queda «por
  verificar», o lo carga RRHH y queda verificado; «Pedir el Formulario 110» con correo, app y
  «Copiar aviso»; «Pegar desde Excel» CI + casilla 693), **Saldos a favor** (derivado de las
  planillas aprobadas, mes a mes; solo se guarda el saldo inicial con certificado) y
  **Configuración** (día límite 20, respaldo obligatorio, recordatorios 5 y 1, correo).
  Parámetros › RC-IVA: la **UFV por planilla** (inicial y final; se registra desde la celda; al
  aprobar quedan usadas). Planilla: tres columnas nuevas del RC-IVA, franja y observación si falta
  la UFV o hay formularios por verificar; **sin las dos UFV no se aprueba si alguien trae saldo**.
  Tributaria con las 18 columnas reales y la boleta con el saldo para el mes siguiente. Probado de
  punta a punta con Lucía: octubre casilla 656 → retiene 0, saldo 299,83; noviembre con UFV
  inventadas 3,33450 → 3,34820 → actualizado 301,06, retiene 55,11 (5,11 con un formulario de
  Bs 50). Agregado al construir (avisado): «Revisé el monto» cuando la casilla es mucho mayor que
  el RC-IVA del mes, y el filtro «Con movimientos» en Saldos. QA: **CU-REM-98 a 108** (FL-REM-9),
  CU-REM-24 pasa a construido. PRD: «RC-IVA - Formulario 110, saldo a favor y UFV». A validar con
  Fabiola: casilla 693 vs. total de facturas, quién presenta y quién verifica, qué pasa con lo
  que llega tarde.
- **22/10/2026** — **RC-IVA, revisión de punta a punta** (pedido de Israel: «verificar que la sección
  RC-IVA está bien… y bien conectada con planillas»). Cuatro fallas corregidas (`71878bc`):
  (1) un saldo inicial cargado para noviembre mientras octubre estaba abierto, a alguien que
  estaba en octubre, se perdía en silencio al aprobar octubre → ahora se suma; (2) un formulario
  subido por el trabajador después de generar la planilla no se avisaba → la planilla lo mira
  contra los datos de hoy; (3) con la UFV cargada después de generar, el aviso seguía diciendo
  «falta la UFV» → dice «falta recalcular» con el botón; (4) si cambiaba solo el saldo (no lo
  retenido) no pedía recalcular → ahora cuenta. Y en Planillas, «Antes de enviar» avisa la UFV
  que falta. QA: CU-REM-99 (escenario 1 corregido), 101, 105 y 106 con escenarios nuevos. Portal
  (Pendientes, Recorrido) y LEEME al día. Observaciones sin tocar: la tributaria incluye a todos,
  aunque la ficha tenga «¿Aplica planilla tributaria?» en No (campo 3.56); el saldo inicial no pide
  «Revisé el monto».
- **22/10/2026** — **HTML «Etapa 2 · RC-IVA · Escenarios a mano y con el sistema»** (pedido de Israel):
  ocho escenarios con dos carriles —a mano con el Excel y con el prototipo—, los números de la
  demo (Andrés, Lucía en octubre y noviembre, Hernán con saldo inicial), la cascada columna por
  columna, un resumen y lo que el sistema todavía no hace. Con comentarios y «Copiar para Claude».
- **22/10/2026** — **La UFV se pide siempre** (Israel, comentario sobre el HTML de escenarios v1: «lo mejor
  será que siempre se pidan las UFV»). Construido (`2d6dd84`): ninguna planilla se aprueba sin su UFV
  inicial y su UFV final, haya saldos a favor o no; el aviso dice cuál falta y cuántos traen
  saldo; la lista de planillas lo pone en «Antes de enviar». «Aprobada sin UFV» queda solo para las
  aprobadas antes. Consecuencia: en la demo hay que cargar las dos UFV antes de aprobar (paso 2 de
  la preparación de datos de QA). Respuesta a la otra pregunta: «Revisé el monto» sí lo hace el
  prototipo (más de 3 veces el RC-IVA del mes o de Bs 2.000), probado con 6.560. QA: CU-REM-105
  (escenario 3 y matriz) y preparación de datos; PRD, portal y HTML de escenarios v2 al día.
- **22/10/2026** — **Aprobación más fácil para las demos** (Israel: «los pasos de aprobado me confunden… en una
  demo eso se atora y quedó mal»; eligió la opción recomendada). Construido (`8612263`): **de fábrica un
  solo paso** (Juan Pérez, con Andrés de suplente) **y quien envía puede aprobar** — enviar y aprobar
  es un usuario y dos clics. Los varios pasos siguen en Parámetros › Aprobación; ahí el botón violeta
  de la demo **actúa en un clic** («Demo · enviar como Ximena», «Demo · aprobar paso 2 como Andrés»)
  sin cambiar de usuario, y el historial anota a quien corresponde. Ojo: si en un navegador ya se
  había guardado la cadena de dos pasos, sigue esa hasta cambiarla o resetear los datos de la demo.
  QA: CU-REM-35 (escenarios 1 y 1b) y CU-REM-36 (datos para probar, escenario 7c); portal al día.
- **22/10/2026** — **Demo: destrabar la cadena de aprobación** (Israel, con captura: la cadena «Gerente de RRHH
  → Líder de Marketing» quedó trabada porque Juan la envió y era el único del paso 1). Solo para el
  prototipo (`056c38f`): con un paso trabado aparece «Demo · aprobar paso N igual, como …», que se salta
  «quien envía no aprueba» y lo anota en el historial. Y el atajo ahora encuentra también a las
  cuentas del celular (el paso 2 era de Ana Martínez, que no aparecía). QA: CU-REM-36, escenario 7d.
- **22/10/2026** — **Menú para la demo con una empresa** (Israel: «que vean el alcance… después lo vamos a
  borrar»). `bf7ed39`: tres grupos apagados («Llega en una etapa siguiente»), entre RC-IVA y Boletas:
  **Pagos anuales** (Aguinaldo · Prima anual · Retroactivo), **Subsidios** (Prenatal · Natalidad ·
  Lactancia · Sepelio) e **Indemnización y retiro** (Quinquenio · Finiquito). Sin pantallas ni QA:
  es solo para mostrar. **Borrar después de la demo** (bloque marcado en `ModuleNav.jsx`). La revisión
  del RC-IVA con Fabiola queda pendiente.
- **28/10/2026** — **Ajustes de la prueba en el navegador** (Israel: «testear todo… velo todo en remuneración»; y sobre el HTML «Prueba del 28-10 · Aprobar, textos y RC-IVA · Ejemplo», v1 y v2: «listo, aprobado»). Sección nueva del PRD: `PRD Etapa 2/Ajustes de la prueba del 28-10 - Aprobar, area, trato y RC-IVA.html`. Casos CU-REM-109 a 115. Confirmar antes de aprobar el último paso; «Área que lleva las planillas» en Parámetros › Generales; trato de usted con cuatro reglas de tono; aviso de la boleta opcional («Copiar aviso» en todas las filas); el RC-IVA completo en la vista «Desglose»; fechas y horas del lugar; costo del bono sin el patronal del jubilado; «Ver cómo sale» en ventana.
- **29/10/2026** — **RC-IVA: el resultado a la vista** (revisión de UX del 28/10 en el navegador, HTML «RC-IVA · Revisión de UX y propuestas», v1; Israel: «lo importante del 1 al 4 queda aprobado»). Construido (`33e60fb`). Sección nueva del PRD: `PRD Etapa 2/RC-IVA - El resultado a la vista.html`. Casos CU-REM-116 a 119. Registro con «Saldo que trae» y «Resultado»; «Pagan RC-IVA» cuenta a quien se le retendría algo sin formulario, contando su saldo; la ventana del formulario con la foto al lado del número y «Rechazar…» con motivo; Mi RC-IVA estima el mes («con unos Bs 95 en facturas no pagaría nada»); Saldos y Mes a mes con el impuesto del mes y la cuenta escrita. Los puntos 5 a 13 siguen sin decidir.
- **29/10/2026** — **RC-IVA, mejoras medianas** (Israel: «las mejoras medianas del 5 al 8 están aprobadas»). Construido (`7519a17`), en la misma sección del PRD («RC-IVA - El resultado a la vista»). Casos CU-REM-120 a 123. El efecto en vivo al escribir la casilla 693 (sin formulario → con el monto), también en Mi RC-IVA, y cada aviso en su campo; una UFV menor que la anterior pide «Revisé el valor» y la variación negativa va en ámbar; la cabecera del Registro con el mes junto al título; las cifras del mes aprobado (se retuvo en total, presentaron, saldo a favor generado). Quedan los puntos 9 a 13.
- **29/10/2026** — **RC-IVA, detalles** (Israel pidió verlos con ejemplos: HTML de la revisión v2, con captura y propuesta de cada uno; después, «se aprueban los puntos de detalles del 9 al 13»). Construido (`e92e35c`), en la misma sección del PRD. Casos CU-REM-124 a 126. Registro: ⓘ en los encabezados en vez de la nota al pie, el pedido debajo del estado (sin columna «Pedido»), el archivo como clip, «Cargó · verificó» sin repetir el nombre; la tabla entra en la pantalla. Saldos: el mes de la última planilla aprobada como cifra. Configuración: una fila por dato con «Cambiar», sin revisión y con «Deshacer». Con esto, los 13 puntos de la revisión quedan construidos.
- **29/10/2026** — **Saldos a favor: el panel de cada persona** (Israel: «la pantalla saldo a favor no lo veo bien… en especial el desglose de la fila de un colaborador»; HTML «Saldos a favor · Propuestas del desglose», v1, con referencias de Refero; eligió la opción B con la lista nueva). Construido (`bba428f`). Sección nueva del PRD: `PRD Etapa 2/Saldos a favor - El panel de cada persona.html`. Casos CU-REM-127 y 128. La lista con «Último movimiento» y «En {mes}»; el detalle en un panel al costado: saldo grande, el mes que viene estimado, movimientos por mes con signo y saldo que queda, y la cuenta de cada mes. El saldo suma el saldo inicial por entrar.
- **29/10/2026** — **Documentación al día con el prototipo** (Israel: «haz del 1 al 3 y verifica todo con el prototipo»). (1) Tres secciones del PRD que estaban escritas y no entraban a la documentación unificada: «Boleta de pago», «Bonos y descuentos: a quién le toca» y «RC-IVA: Formulario 110, saldo a favor y UFV» (nuevo grupo «Etapa 2 · RC-IVA», con las dos secciones del 29/10); quedan 37 secciones. (2) Casos de QA: CU-REM-98 a 107 reescritos con las pantallas de hoy (resultado, ⓘ, pedido debajo del estado, foto al lado, rechazar, panel de Saldos, Configuración en filas, «Aprobar planilla»), y unas 20 citas de pantalla pasadas a usted y al área configurada (CU-REM-12, 36, 48, 50, 58, 65, 66, 67, 82, 86, 93, 94, 95). (3) PRD: la sección base del RC-IVA, «Parámetros del RC-IVA y de la UFV» (decía que el Formulario 110 y el saldo a favor no estaban construidos) y «Boleta de pago» (opción «A mano, cuando se decida», aviso opcional). Portal: Inicio y título «Etapas 1 y 2», Recorrido (cabecera de la planilla, confirmar al aprobar, nombres del menú, boleta) y Pendientes (boleta construida; preguntas a la especialista). Verificado contra el código y en Brave. Al revisar aparecieron dos textos mal escritos del prototipo, corregidos en `244c8be`. Siguen sin actualizar las capturas animadas (del 19/10): tarea del cierre de la Etapa 2.
- **30/10/2026** — **El guardado de préstamos y descuentos** (comentario 12 de Israel sobre la reunión del 24/10: «revisa el error de que el préstamo no existe»; HTML «Propuestas tras tus comentarios», decisión E1: «En la pieza común»). Construido (`37eafc5`). Sección nueva del PRD: `PRD Etapa 2/Ajustes del 30-10 - El guardado de prestamos y descuentos.html`. Casos CU-REM-129 y 130. La pieza que guarda en el navegador escribe en el momento del clic, parte de lo guardado para no pisar otra pantalla y avisa a las pantallas abiertas con la misma llave. Un préstamo nuevo abre su detalle; un descuento a una persona aparece en la lista sin recargar.
- **03/11/2026** — **Anticipos: líquido pagable, a pagar y la quincena pagada** (HTML «Propuestas tras tus comentarios», decisiones C1, C2, C3, P0, P1a y P1b; comentario 1 de Israel: «que RRHH pueda decidir rápido… y pueda parametrizar como lo quiere… no te olvides del 20 % tope»). Construido (`387f493`). Sección nueva del PRD: `PRD Etapa 2/Anticipos - Liquido pagable, a pagar y la quincena pagada.html`. Casos CU-REM-131 a 136 (y notas en 74 y 75). El anticipo deja de ser un descuento: «Líquido pagable» y «A pagar»; fuera de «Otros descuentos» del Ministerio; columnas «Anticipos» y «Líquido a pagar» al final del Excel de sueldos; «Ya pagado en el mes» en la boleta. La quincena se marca como pagada desde Anticipos (con su archivo del banco) y solo lo pagado se resta. Anticipos mayores que el líquido: «A pagar» en 0 y recupero en cuotas desde el mes siguiente dentro del tope; «Decidir» caso por caso en la planilla; cuotas de fábrica en Parámetros › Descuentos. Pendiente: P2 (reglas de quincena) toca la ficha y espera el aviso a desarrollo; confirmar con Fabiola (V38 del libro).
- **03/11/2026** — **Préstamos: interés y aprobación** (HTML «Propuestas tras tus comentarios», decisiones P3 y P4). Construido (`cfe899d`). Sección nueva del PRD: `PRD Etapa 2/Prestamos - Interes y aprobacion.html`. Casos CU-REM-137 a 140. Interés de fábrica en Parámetros › Descuentos (no cobra, una vez, mensual con cuota fija), tasa cambiable por préstamo; cadena de 0 a N pasos (jefe inmediato del organigrama o cuentas) para préstamos y anticipos puntuales; «Por aprobar» no se descuenta. Pendiente: P5 (solicitud en Documentación) y P2 (reglas de quincena) esperan el HTML «Qué cambia fuera de Planillas» (03/11).
- **03/11/2026** — **El espacio del navegador** (Israel: «explícame qué pasó y cómo lo resolvemos»; aprobó los tres arreglos). Construido (`dc809e8`). Caso CU-REM-141. Solo del prototipo, que guarda en el navegador (~5 millones de caracteres): sin espacio ya no falla en silencio (franja roja); al aprobar se congela sin la foto y sin la ficha repetida; la foto de una planilla abierta guarda solo lo de su mes; las planillas de antes se alivian solas. Demo: de 2,47 a 1,50 millones. Con la empresa grande (333 personas), cada mes aprobado ocupa ~1,25 millones: entran unos 2 o 3 meses más. Si hiciera falta más, el paso siguiente es pasar a IndexedDB. El sistema real guarda en su base de datos y no tiene este límite.
- **03/11/2026** — **La empresa grande de ejemplo, de 333 a 100 personas** (Israel: «si el problema es del ejemplo de 333 personas, reduzcamos a solo 100»). Los siete casos y 93 inventadas, con la misma forma: 3 regionales, 9 farmacias, 2 depósitos, todos los cargos y jefes, con menos gente por equipo. Al cargarla se sacan todos los inventados de antes (ids 1001 a 9999), no solo los que se vuelven a generar. En la demo de Israel: de 1,50 a 1,15 millones de caracteres, sin contar diciembre, que sigue con su foto de 333 hasta recalcularlo.
- **04/11/2026** — **La configuración de los descuentos de la empresa, a su menú** (Israel: «tenemos la sección de descuentos y veo que en parámetros está… eso lo podemos colocar en la sección de descuentos, ya que va relacionado»). Construido (`6fad05d`). Caso CU-REM-142. El menú Descuentos suma «Configuración», como RC-IVA y Boletas: «El tope del mes» (tope y categorías con su orden) y «Préstamos y anticipos» (interés, aprobación y anticipos mayores que el líquido). En Parámetros la pestaña pasa a «Descuentos de ley» (Gestora, tope de aportes, Solidario, tipos de asegurado) y enlaza a la nueva. Los datos y su guardado no cambian; los textos de préstamos, el editor de un descuento, el catálogo y la planilla apuntan al lugar nuevo. PRD: notas en «Descuentos de la empresa», «Anticipos» y «Préstamos».
- **05/11/2026** — **Quincena: un dato en la ficha, dos puertas** (HTML «Qué cambia fuera de Planillas» v2: Q1 = D; S2 configurable, de fábrica solo RRHH; comentarios 1, 2, 5 y 7). Construido (`bf559ec`). Sección nueva del PRD: `PRD Etapa 2/Quincena - Un dato en la ficha, dos puertas.html`. Casos CU-REM-143 a 146. En Quincena: botones arriba («Subir Excel», «Aplicar a un grupo», «Sumar a alguien»), filtro «Sin quincena» con la marca de los recién ingresados, el grupo por organigrama con la tabla de quiénes cambian, y el Excel con plantilla, revisión y las filas con error en otro Excel. No queda regla guardada; la ficha no cambia. Préstamos: el respaldo firmado se adjunta también después. **Queda para otra etapa** (pedido de Israel: «es importante que me lo recuerdes»): la solicitud automática con plantilla de Documentación, el paquete para su encargada y que el colaborador la vea (configurable, de fábrica solo RRHH). A ver con Fabiola: cómo paga cada empresa (banco con su formato, otro medio o efectivo).
- **05/11/2026** — **Quincena: «Aplicar a un grupo» y «Subir Excel» en pantalla entera** (Israel: «puede ser una pantalla entera y no un modal, para que los datos se vean de mejor manera»; «en subir Excel me gustaría elegir los datos de las personas que deseo agregar, con filtros… y que se descargue el cargo y ubicación, o que la empresa lo decida»). Construido (`f6f6c7a`). Casos CU-REM-144 y 145 al día. Grupo: arriba a quién, cuánto y para cuándo; abajo la tabla a lo ancho. Excel en tres pasos: armar la plantilla (a quiénes, con o sin quincena, columnas a elección que se recuerdan, con la lista de quiénes van), subirla, revisar y aplicar. Al aplicar se vuelve a Anticipos con «Deshacer».
- **05/11/2026** — **Nueva categoría de descuentos, en una ventana** (Israel: «en configuraciones de descuentos el tema de agregar categoría no me gusta»). Construido (`f343020`). Caso CU-REM-76 al día. Antes: un campo suelto entre los filtros y la tabla, con un botón de lápiz. Ahora «+ Nueva categoría» abre una ventana con el nombre, el lugar al aplicar el tope y el orden completo con la nueva marcada; «Renombrar» usa la misma ventana.
- **05/11/2026** — **Paquete 4 · RC-IVA: «Subir Excel» de la casilla 693 y el respaldo opcional** (HTML «Propuestas para decidir» del 30/10, decisiones P6 y C8 del 03/11; Israel, 05/11: «procede con diciembre y el paquete 4»). Construido (`d2b3e56`). Sección nueva del PRD: `PRD Etapa 2/RC-IVA - Subir Excel y respaldo opcional.html`. Casos CU-REM-147 y 148; CU-REM-103 queda reemplazado; 107 y 126 al día. «Pegar desde Excel» se va: «Subir Excel» lleva a una pantalla entera con la misma forma que la quincena (plantilla a elección, reconoce solo por CI, quien no viene o viene vacío queda como está, filas con error en otro Excel, revisión con lo que se retendría, «Deshacer»). No se muestra pasado el día límite ni con el mes aprobado. La foto o el PDF del formulario pasa a ser opcional de fábrica. El mismo día, diciembre (que estaba «En aprobación» con 333 personas) volvió al borrador y se recalculó con las 100 de la demo: la demo bajó de 1,15 M a 0,87 M caracteres.
- **05/11/2026** — **Prueba de UX de «Subir Excel» en Brave** (Israel: «testea la ux/ui de subir excel en brave»). Arreglado (`be178da`); casos CU-REM-145 y 147 al día. Un error: el título «C.I.» no se reconocía y todas las filas salían con error; ahora acepta las formas comunes y avisa si no hay títulos. Un PDF o un .xls dicen qué hacer. La lista de la plantilla muestra las columnas elegidas (antes, Cargo y Sucursal aunque estuvieran desmarcadas). En el RC-IVA, «A quiénes» va primero, como en la quincena. El pie aparece con un archivo subido. Modo oscuro y pantallas chicas corregidos.
- **06/11/2026** — **El selector de criterios que no salta y «Ver los N» errores** (HTML «Lo que sigue en Planillas», decisiones A y B; Israel eligió todo lo recomendado). Construido (`f75d067`) y probado en Brave. Caso nuevo CU-REM-149; CU-REM-145 y 147 al día. El botón de cada criterio queda en una línea («X, Y y N más») y la fila no cambia de alto; en las pantallas angostas va a todo el ancho; en los bonos la frase «Le toca a quien…» pasó debajo del selector, porque también empujaba la lista. En los dos «Subir Excel», «Ver los N» despliega todas las filas con error. Sigue P7 (reabrir), con el análisis pedido de qué pasa si las boletas aún no estaban publicadas.
- **06/11/2026** — **P7 · Reabrir una planilla aprobada y las presentaciones** (HTML «Lo que sigue en Planillas» v1 y v2: P7a la misma cadena, P7b solo el último mes, P7c comprobante opcional; R1 «Corregida» solo a quien le cambió un monto, R2 las retiradas esperan «Publicar», R3 aviso de siempre; comentarios: retirar solo las publicadas y preguntar de nuevo cuándo publicar). Construido (`f0b7c93`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Planilla - Reabrir y presentaciones.html`. Casos CU-REM-150 a 154; CU-REM-88 queda reemplazado y 109 al día. Presentaciones en el paso 4 con fecha y comprobante; «Pedir reabrir» con motivo, que se cae si se presenta algo; al reabrir vuelve al borrador recalculada con los datos de hoy, se retiran solo las boletas publicadas («En corrección» para el colaborador) y el mes siguiente no se envía. Al aprobar de nuevo se pregunta cuándo publicar. Para Fabiola: si se presentó una sola entidad, ¿se corrige el resto?, y qué pasa si el sueldo ya se pagó.
- **06/11/2026** — **P8 · QR para verificar la boleta** (P8 del 03/11: solo que es auténtica; P8a del 06/11: QR y código corto). Construido (`9b1c144`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Boleta - QR para verificar.html`. Casos CU-REM-155 y 156. Interruptor en Boletas de pago › Configuración › Verificación, apagado de fábrica. El código sale del mes, la persona y sus montos: si se reabre y no cambió nada, la boleta impresa sigue valiendo; si cambió, el código viejo dice «Reemplazada». Página `/verificar/<código>` fuera del menú: auténtica (empresa, mes, nombre con inicial, fecha; sin montos), reemplazada, en corrección o no encontrada. En el sistema real debe abrir sin iniciar sesión: queda para los desarrolladores. Dependencia nueva del prototipo: qrcode-generator.
- **09/11/2026** — **Aguinaldo de Navidad y filtros combinables en las salidas** (HTML «Aguinaldo · D2 a D7 · Para decidir» v1 y v2; decisiones y comentarios de Israel del 09/11; revisión con Fabiola del 31/10, sesión 11). Construido (`716d8a6`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Aguinaldo - La planilla de aguinaldo.html`. Casos CU-REM-157 a 167, y 168 pendiente. Pagos anuales › Aguinaldo: una planilla por gestión con noviembre aprobada; los meses de antes de Souly en Excel (escenario nuevo); D1 tope por fecha y tipo (adm 01/10, obr 30/11); D2-A un solo parámetro, el mes en que no trabajaba (de fábrica «los meses que trabajó»; la opción B, las cuatro reglas, queda anotada); su configuración en la sección, con historial y Deshacer; tres pasos con el cálculo paso a paso, la cadena de sueldos y la foto con «Recalcular»; D4 al aprobar se elige cuándo se publican las boletas; la OVT de 34 columnas (F11) y la boleta en Mis boletas. D7b: los filtros aceptan varios valores y se cruzan, con sucursal ante el Ministerio, ante la Gestora y tipo de trabajador; las salidas de sueldos usan la misma barra. D6 fuera; D4b omitido; D5 (dato «¿Se declara al Ministerio?») espera el aviso a los desarrolladores. A validar con Fabiola: el mes vacío, el tope, los meses de antes de Souly, el mes de ingreso incompleto, la licencia sin goce, el bono único y «Meses trabajados» con decimales.
- **09/11/2026** — **Prueba completa del aguinaldo** (Israel: «testea lo que hiciste, crea datos sin problemas»). 95 pruebas automáticas del cálculo y los filtros (`herramientas/probar-aguinaldo.mjs`: topes en sus bordes, tiempo en el año, mes vacío en los dos modos, meses de antes de Souly, lectura del Excel, OVT de 34 columnas, congelar, recalcular, boleta, noviembre reabierto, filtros con varios valores y 2.500 personas en menos de 0,1 s) y ocho flujos en Brave con datos creados a propósito (fichas que dejan de aplicar o se retiran, cadena de dos pasos, devolver, cambiar la configuración antes y después de aprobar, Excel real, descargas leídas sin guardar archivos, Mis boletas como colaboradora). Arreglado: la aprobación que quedaba trabada con «quien envía no aprueba» (ahora como sueldos: aviso, destrabar en la demo y aviso antes de enviar); noviembre reabierto mostraba montos en 0 (ahora espera, con su aviso); un Excel sin montos se podía guardar; «de fábrica, 01/10» con el valor ya cambiado; «1 personas». Escenarios nuevos en CU-REM-157, 158 y 164. La demo quedó como estaba antes de la prueba.
- **09/11/2026** — **Revisión de UX/UI de las pantallas del aguinaldo** (Israel: «hay marcos desfasados»). Los pasos 1 y 2 estaban dentro de una tarjeta sin margen interior: el borde cortaba las pastillas y la tabla quedaba pegada. Ahora siguen la forma de sueldos: la barra de filtros con «Entran / No entran» al lado, la tabla con su propio marco, avatar y cargo en cada persona, el pie «N personas» y «Siguiente». En la hoja, filas centradas y el «÷ 3» al lado del promedio; el cálculo de cada persona, en siete pasos numerados y sin el tiempo repetido. En las salidas, toda fila lleva su botón (apagado si todavía no se puede) en una columna fija, así los estados quedan alineados; «Sin aprobar» en gris en vez de «Borrador» en verde; «Las boletas, una por una» y «Lo que falta» con los títulos y marcos de las otras pantallas. En el inicio: las pestañas «Sueldos · Aguinaldo · Prima · Retroactivo» como en Planillas, el título en negrita con su estado y sus números, la gestión abierta ya no se repite en la tabla, y el panel «Subir Excel» con pasos numerados y la X visible. La ventana de aprobar, con la frase en peso normal.
- **10/11/2026** — **Prima anual y planilla interna con columnas a elegir** (HTML «Prima · Lo que voy a construir · D4 y D5 · Para decidir» v1 a v3; decisiones de Israel del 10/11; revisión con Fabiola del 31/10, sesión 12). Construido (`f0b0b1e`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Prima - La planilla de la prima anual.html`. Casos CU-REM-169 a 183 (FL-REM-11). Pagos anuales › Prima: una planilla por gestión con el mes de cierre aprobado, en cuatro pasos (Generar, Quién entra, Revisar y aprobar, Salidas). D1-A la segunda prima con lo que sobra; D2-A el mes de pago entre los meses abiertos, y la prima de quien sigue entra como «otros ingresos» en el RC-IVA de ese mes (columna nueva en la hoja de sueldos); D3-A el mismo porcentaje, cortado a dos decimales, tope 100 %; D4-C y D4b-A los retirados por los 10 motivos del Ministerio, al generar, todos de fábrica y lo de la prima anterior propuesto, y el motivo que Souly no sabe se elige en la fila; D5-A la OVT fija (34 columnas con fecha y motivo de retiro) y la planilla interna con columnas a elegir, recordadas por la empresa, también en el aguinaldo; D6-A reabrir mientras no se presente; el mes en que no trabajaba, regla fija; la configuración solo con el cierre de la gestión; registrar una gestión sin utilidades. El retirado: los tres meses hasta su retiro y el 13 % directo con su saldo a favor. Pruebas: `node herramientas/probar-prima.mjs` (82). A validar con Fabiola: D1, D2, D4, el promedio del retirado, el tope del obrero, el mínimo de 90 días, el RC-IVA en la tributaria y el 13 %, D6, el mes de ingreso incompleto y las columnas indispensables.
- **11/11/2026** — **Descuentos: lo que falta resolver** (HTML «Descuentos · Los pendientes y cómo verlos · Para decidir» v1, analizado en Brave y con Refero; decisiones de Israel: P1 = A, P2 = solo lo que deja algo sin descontar). Construido (`ba8d03b`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Descuentos - Lo que falta resolver.html`. Casos CU-REM-184 a 187. Cinco pendientes del mes de referencia (autorización firmada, montos variables, préstamos y anticipos por aprobar, quincena sin marcar), del mismo cálculo que la planilla; «pasa el tope» no cuenta. Número ámbar en el menú (Descuentos y cada pantalla); franja «Por resolver» en Catálogo, Carga mensual, Préstamos y Anticipos con su botón; «Adjuntar» la autorización en una ventana, con «Deshacer»; «N sin autorización» en la fila del catálogo; «Resolver →» en las observaciones de la planilla, que además nombran el descuento; «falta 1» en ámbar y «Falta 1 autorización». Pruebas: `node herramientas/probar-pendientes.mjs` (19). Para Fabiola: el orden en que revisa los pendientes.
- **11/11/2026** — **El respaldo firmado, protegido del error de dedo** (comentario de Israel: «es muy fácil de desactivar»). Construido (`0bc9d83`) y probado en Brave, junto con el arreglo de la pantalla en blanco al tocar un interruptor (`a190ed2`: la casilla invisible quedaba ubicada respecto de la página entera). Caso CU-REM-189; apartado nuevo en `PRD Etapa 2/Descuentos - Lo que falta resolver.html`. Apagar «Pide respaldo firmado» pide confirmar con los nombres de quien pasa a descontarse sin firma (marcado «Seguir pidiéndola»); «Quitar» una autorización también; el historial dice qué cambió; al guardar, «Deshacer» en el catálogo. Para Fabiola: si se puede descontar un seguro privado sin la autorización firmada.
- **11/11/2026** — **Desactivar o activar un bono o un descuento pide confirmar** (Israel: «desactivar cosas importantes como eso debe haber confirmación e histórico»). Construido (`a650d9f`) y probado en Brave. Caso CU-REM-190; apartado en `PRD Etapa 2/Descuentos - Lo que falta resolver.html`. Ventana con el efecto (personas y monto), marcado el botón de no hacer nada, aviso si hay cambios sin guardar; historial con detalle; «Deshacer» en el catálogo, también al guardar un bono. `VentanaConfirmar` y `useDeshacerAlVolver` quedan compartidos en `confirmar.jsx`.
- **11/11/2026** — **Salir del editor sin perder los cambios** (pregunta de Israel sobre «Descartar»). Construido (`acfd949`) y probado en Brave. Caso CU-REM-191. En bonos y descuentos, «Volver al catálogo» sin cambios y «Descartar los cambios» con cambios, que abre el aviso de siempre (marcado «Seguir editando»), en usted. Arreglo: «Guardar y salir» del aviso salía sin guardar en estas pantallas.
- **11/11/2026** — **Solo mirando, «Sin cambios»** (Israel: «si solo estoy viendo no debería decir guardar cambios»). Construido (`bb08cf7`) y probado en Brave. Caso CU-REM-192. En bonos y descuentos, sin cambios reales: «Así está», «Sin cambios» apagado, «Volver al catálogo»; guardar sin cambios ya no anota un «Editó» vacío en el historial.
- **13/11/2026** — **Revisión de la prima en Brave** (Israel: «veo errores de pantallas en generar prima»). Construido (`5efdedd`). El resumen de «Generar» se veía tapado por la franja de «Por resolver», que usaba la misma clase; volver arriba al cambiar de paso (prima, aguinaldo y sueldos); «no figura en la planilla aprobada» distinto de «no trabajaba»; el signo del total del RC-IVA; Administrativo/Obrero en el paso 3; la ventana de la planilla interna dice si sale toda la empresa o solo lo filtrado (CU-REM-208, también aguinaldo y retroactivo).
- **13/11/2026** — **Retroactivo** (revisión con Fabiola del 31/10, sesión 13; análisis del 01/11; decisiones de Israel del 12/11 —D1 A, D2 A, D6 A, D5 A como supuesto— y del 13/11 —D3 Configuración con la lista de quién recibe el incremento, D4 simple con lugar para más componentes—). Construido (`991657e`). Sección nueva del PRD: `PRD Etapa 2/Retroactivo - La planilla del retroactivo.html`. Casos CU-REM-193 a 206 y 209 (FL-REM-12). Una planilla por gestión en cuatro pasos; el cálculo mes por mes sobre lo que se pagó (o el Excel de antes de Souly); la Gestora por parte y el Solidario por diferencia; el neto de quien sigue como «otros ingresos» en el RC-IVA del mes de pago (la columna de sueldos pasa a llamarse «RC-IVA · otros ingresos»), el 13 % al retirado; salidas internas, Gestora por mes, Caja, convenio y boletas; el haber nuevo a las fichas con historial y deshacer. Pruebas: `node herramientas/probar-retroactivo.mjs`. A validar con Fabiola: D2, D5, D6, el tope con el mínimo nuevo, el 13 % sobre el neto y el haber de cada mes. Falta: el archivo de la OVT (formato) y el aviso a desarrollo por la ficha.
- **13/11/2026** — **Retroactivo probado en Brave por capas** (Israel: «testea flujos completos, crea datos, por etapa o capa»). Arreglos (`7a36b98`). Decreto de prueba (3.500, 5 %, septiembre a diciembre de 2026, con un retirado) comparado contra un cálculo independiente de las 98 personas y contra cada Excel: todo cuadra. Arreglados: el filtro de la Configuración, los avisos de cada campo del decreto, el resumen que dice a cuántos les falta un mes, la boleta con los meses de cada persona, deshacer las fichas con el número real, y **«Presentado/Presentada en la OVT» con confirmación y «Desmarcar»** en el retroactivo y en la prima (CU-REM-207). Pruebas: 74 del retroactivo.
- **15/11/2026** — **Pagos anuales: las correcciones de la revisión de los 35 casos con Fabiola** (sesión 14, 14/11, sobre el HTML «Pagos anuales · Cómo calcula Souly cada caso»; Israel: «hagamos las correcciones en aguinaldo, prima, retroactivo, en base a lo que se revisó»). Construido (`0c398df`). Validados A1–A6, A9, A10, P1–P5, P7, P8, R1–R7, R11, R12 y R13; R8 y R9 no se vieron. Cambios: el mes en que no trabajaba nunca cuenta en el aguinaldo (sin la opción «entre 3»); quien ya trabajaba y no figura en una planilla aprobada no se calcula y frena el envío en los tres pagos; la prima usa el «Monto a repartir» de contabilidad (las guardadas con la utilidad se leen como su 25 %), el cierre puede ser cualquier mes y los motivos 4 a 9 entran con aviso; al retirado que presentó el Formulario 110 se le puede no retener el 13 % (prima y retroactivo); el retroactivo cuenta el mes del retiro por sus días con el haber de la ficha (Álvaro 857,67), marca por persona a quien ya recibió un incremento mayor desde un mes y avisa a quien se retira en el mes de pago; los textos dicen «crédito fiscal a su favor». Secciones del PRD al día: aguinaldo, prima y retroactivo, cada una con «Lo que cambió con la revisión de los 35 casos». Casos CU-REM-210 a 218, y CU-REM-219 pendiente (la licencia sin goce va en descuentos: toca la planilla de sueldos). Pruebas: aguinaldo 96, prima 92 y retroactivo 85, al día con las reglas nuevas. Prueba aparte, pedida por Fabiola: el orden ÷ 12 × meses o × meses ÷ 12 da lo mismo en 100.000 escenarios. Transcripciones en `Transcripciones-Fabiola/14 2026-11-14 · Planillas/`.
- **16/11/2026** — **Subsidios: bajas médicas y subsidios de maternidad** (HTML «Subsidios y bajas médicas · Para decidir» v1; Israel: «construyamos sabiendo que debe ser revisado cada proceso de subsidio y cálculo, cada caso con Fabiola»; lo recomendado en D1 a D8). Construido (`aff4e04`) y probado en Brave. Sección nueva del PRD: `PRD Etapa 2/Subsidios - Bajas medicas y subsidios de maternidad.html`. Casos CU-REM-220 a 230 (FL-REM-13). Menú «Subsidios» con pestañas (reemplaza el grupo apagado de la demo); bajas con el cálculo de lo que devuelve la Caja (haber ÷ 30 × días que cubre × %, sin los 3 primeros días, repartido por mes), tres estados, planilla de incapacidad en Excel/PDF/CSV y saldo con la Caja solo a la vista; maternidad por embarazo (prenatal → natalidad → lactancia de 12 entregas) con la lista del mes y «Entregado», y sepelios; configuración con % por tipo (accidente sin valor), días, montos en salarios mínimos y aviso; «Por resolver» y el número del menú; la marca «De baja del … al …» y el aviso de días pagados en la planilla de sueldos. Pruebas: `node herramientas/probar-subsidios.mjs` (34). A validar con Fabiola: todo, en especial el formato de la Caja, el % del accidente, los 3 días en maternidad, la base del % y el uso del saldo.
- **24–25/11/2026** — **Revisión antes del envío a TI (avisos 11 a 16).** Subsidios: el desglose de cada caso pasa a cuatro montos y una línea de tiempo por mes, con el estado «ya no le toca» para lo que sigue al retiro o al cierre (Refero: Square, ShareWillow). Error de dedo: marcar o quitar una entrega y lo que mueve la plata del finiquito con un clic piden confirmar con el efecto en Bs. Finiquito: el aguinaldo «Ya se pagó» solo en diciembre. Vacaciones: la vacación registrada por adelantado ya cuenta («programada»). Regla nueva: el retiro registrado cuenta como baja para aguinaldo, prima y retroactivo aunque la ficha siga activa. PRD actualizados: Subsidios rehecho, Retiros, Vacaciones, Aguinaldo, Prima y Retroactivo. Casos de QA: CU-REM-258 a 261, 264 y 265.
- **26/11/2026** — **Boleta: el saldo a favor del RC-IVA en el encabezado** (Israel, al revisar las maquetas de la app: «que el usuario de RRHH o compensaciones pueda configurar su boleta… que salga el saldo de su RC-IVA en el encabezado»). Construido (`ed11224`). Interruptor en Boletas de pago › Configuración › Qué muestra, apagado de fábrica; encendido, el saldo va con los datos de la persona y deja de repetirse en el renglón del RC-IVA; solo en la boleta de sueldo. Caso CU-REM-267. Sección nueva del PRD: `PRD Etapa 2/Boleta - Saldo a favor del RC-IVA en el encabezado.html`. Aviso 17 para TI, preparado y sin subir hasta que Israel avise.
- **26/11/2026** — **La app del celular: Zona HR › Mis remuneraciones** (Israel: «no quiero la versión web… quiero ver la parte app de Souly»; maquetas v2 repasadas con Refero; D1 la entrada con la última boleta, D2 compartir y descargar; demo con «Lucía en el celular»). Construido (`8dd2a7d`) y probado en Brave aislado (13 pasos de la app y 5 de la web, bien). La boleta es la boleta (modo «movil»), no un resumen. Mi RC-IVA con la tarea arriba o «no paga RC-IVA». La lógica de Mis boletas y Mi RC-IVA queda compartida en `delColaborador.js`. Flujo FL-REM-21, casos CU-REM-268 a 273. Sección nueva del PRD: `PRD Etapa 2/App celular - Mis remuneraciones.html`. Aviso 18 para TI, sin subir hasta que Israel avise.
- **26/11/2026** — **La app del celular: Mis vacaciones y Mis préstamos y anticipos** (Israel: «revisa todo lo de mobile y que tenga todo lo necesario en información para el colaborador en el tema de remuneración»). Revisión: la app probada en 5 casos que la demo no trae (sueldo publicado con el saldo del RC-IVA y el QR, formulario rechazado, verificado, pedido del área, quien no paga) y todos bien. De cuatro piezas propuestas eligió dos, construidas (`791e38d`), solo para leer: Mis vacaciones (el kárdex) y Mis préstamos y anticipos (lo que debe y la cuota del mes). Quedaron afuera «qué es cada renglón» y la carga de bonos en la app. Casos CU-REM-274 y 275; van en el aviso 18. También eligió publicar en la demo las boletas de sueldo de octubre a enero.
- **26/11/2026** — **Cómo se conecta la app con Remuneración, documentado** (Israel: «¿te aseguraste que esté documentado cómo se conecta el tema de mobile con remuneración, los datos?»). Sección nueva en el PRD de la app: quién es la persona (`colaboradorId`), qué lee y qué escribe cada pantalla con sus llaves, dónde lo ve RR.HH., los dos recorridos de ida y vuelta (la boleta y el Formulario 110) y la nota para los desarrolladores. El aviso 18 lo señala.
- **05/12/2026** — **Vacaciones reestructuradas (aviso 23)** (maqueta «Vacaciones reestructuradas» v2; Israel: «Queda aprobada la maqueta. Puedes implementarlo en el prototipo.»). Vacaciones pasa de una pantalla con ventanas a un submenú de pantallas completas: Saldos (con el kárdex de cada persona, el kárdex para firmar y Registrar), Solicitudes (con la papeleta y la cadena de aprobación), Programación (y por lote con Excel), Todas las vacaciones, Reportes (siete, con Excel y PDF) y Configuración (A a E). En todas, «Ver en» duodécimas o días enteros. Un solo libro de vacaciones por persona: cada vacación con origen, estado e historial; el saldo y el kárdex no cambian de cálculo y el finiquito lee lo mismo. La app: pedir, cancelar y confirmar lo programado. «Vacaciones de ejemplo» en los datos de la demo. Probado en Brave aislado (todas las pantallas, aprobar, pedir y cancelar desde la app). Sección nueva del PRD: `PRD Etapa 2/Vacaciones - Submenu, solicitudes, programacion y reportes.html`. Casos CU-REM-276 a 287.
- **08/12/2026** — **A quién le toca desde un Excel (aviso 24)** (maqueta «Bonos y descuentos · Subir la lista de a quién le toca» v3; Israel: «listo lo puedo subir al prototipo»; pidió que no se llame «lote»). Cuarta forma del bloque 3, en bonos y descuentos: armar la plantilla (columnas a elegir, con todo el personal y «¿Aplica?» o vacía, listas desplegables con los nombres de Organización), subir, decir qué es cada columna solo si es un Excel propio, y revisar y corregir (rojo: no está como en Organización, con el más parecido primero y «Corregir de una vez»; ámbar: la ficha dice otro). El CI decide; sucursal, área y cargo solo controlan. Las filas del Excel son a quienes les toca. Lista fija, guardada aparte en `asignacion.excel`, con reemplazar o sumar y «Deshacer». Sin montos. Probado con Playwright (Excel propio con errores, plantilla de Souly, sumar, deshacer, guardar; también en un descuento). Sección nueva del PRD: `PRD Etapa 2/Bonos y descuentos - A quien le toca desde un Excel.html`. Casos CU-REM-288 a 294.
- **08/12/2026** — **Finiquito y quinquenio: los nueve pasos y el formulario del Ministerio (aviso 25)** (maqueta «Finiquito y quinquenio · Flujos mejorados»; Israel: «aplica finiquito y quinquenio al prototipo», con lo recomendado en «Para decidir»; el título grande del formulario sigue «FINIQUITO»; el adelanto puede ser de menos de 5 años). El retiro en nueve pasos: registrar en página entera con «Así quedaría», revisiones nuevas (vacación programada, aguinaldo, quinquenio pedido, plazo), el finiquito ordenado como el formulario (II, III, C, D, IV, E, V), el préstamo solo con autorización, aprobar con la cadena, el formulario del Ministerio en Excel (la plantilla real, llena) y PDF de 3 copias, la carpeta para visar, el pago preparado y cerrado con el visado, el plazo de 15 días y las versiones. El quinquenio en página entera, con la historia, el promedio por concepto, la cadena, corregir y rechazar, el adelanto de menos de 5 años y el mismo formulario, carpeta, pago y visado. Mi quinquenio en la app. Reportes: provisión por sucursal y quinquenios en 12 meses. La OVT con fecha y motivo de retiro y la Gestora con la «R». El finiquito cuenta solo los quinquenios pagados. Probado con Playwright (lista, registrar, aprobar, Excel del finiquito y del adelanto, la app, reportes). Sección nueva del PRD: `PRD Etapa 2/Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio.html`. Casos CU-REM-295 a 306.
- **11/12/2026** — **Vacaciones: la escala y los feriados se configuran (aviso 26)** (Israel probó el aviso 23 en Brave; feriados: «que sea parametrizable para rrhh o el usuario»; escala: «en configuración debe estar la escala de vacaciones y que sea parametrizable», y con eso no hace falta preguntarle a Fabiola). En Configuración › A: la escala año por año como la tabla del D.S. 17288 que Israel dejó en la bandeja (la ley al lado de lo que da la empresa, que puede dar más y nunca menos; de fábrica, la de la ley, que coincide con el Salar y confirma la 10.ª gestión), con cuántas personas cambian de saldo antes de guardar; el calendario de feriados de la empresa (los nacionales de Bolivia de 2026 y 2027 de fábrica); y quién marca o desmarca un feriado en una vacación (RRHH, también el colaborador, o nadie). Souly no cuenta los feriados que caen y el retorno los salta; cada vacación guarda los suyos. Al revisar una solicitud, «Así se cuentan los días», con corrección. Recomendaciones de la misma revisión, pendientes del visto bueno de Israel: toda vacación con N° de papeleta, «Mis días disponibles» en la app, «N personas sin programar · Ver quiénes» en Programación, el cumplimiento del plan en el año del plan y la columna que se cortaba en Todas las vacaciones. Probado en Brave (Configuración, revisar y corregir un feriado, Programación, Todas, el reporte y la app como Lucía). PRD: sección «Aviso 26» en `PRD Etapa 2/Vacaciones - Submenu, solicitudes, programacion y reportes.html` y la fila de la escala en «Vacaciones - El saldo y el kardex»; las dos ya salen en el portal (grupo «Etapa 2 · Vacaciones»). Después, Israel: «que las cosas no sean tan fáciles de cambiar, recuerda es configuración»: la Configuración abre solo para leer, se cambia una sección a la vez con «Cambiar», y guardar pide revisar lo que cambia, el motivo (queda en el historial) y, en A, confirmar que cambia el cálculo de toda la empresa. Casos CU-REM-307 a 313.
- **15/12/2026** — **Finiquito y quinquenio: la revisión de Israel y la Configuración protegida (aviso 28)** (Israel probó el aviso 25 en Brave el 09/12 y lo revisó en cinco rondas: «sí se cuente el último día»; «el usuario o RR.HH. debe saber qué pagar»; la maqueta de la Configuración, «va así»; los plazos, «somos como un ayuda memoria»; el RC-IVA, «debemos testearlo el flujo con Fabiola»; el bono, «pongámoslo en prorrateado por defecto»). El tiempo cuenta el último día; los 90 días en calendario de fábrica o meses de 30; «estimado» en la lista; el desahucio con la casilla «Se paga» salvo art. 16; el aviso de fechas al revés; la Configuración de retiros y quinquenios como pantalla protegida (A el cálculo, B impuesto y bonos, C plazos fijos; revisar con los retiros que cambian y motivo); la vacación redondeada a 2 decimales antes de multiplicar (error 5); el bono de antigüedad prorrateado de fábrica; la provisión con las últimas planillas aprobadas y los quinquenios en camino; el aviso de vacación acumulada desde 1 gestión. Casos CU-REM-319 a 327; sección «Aviso 28» en «Finiquito y quinquenio - Los nueve pasos y el formulario del Ministerio». Para Fabiola (sábado 19/12): el RC-IVA de la vacación, los 90 días, el desahucio con preaviso y el plazo del finiquito.
- **17/12/2026** — **Préstamos que vienen de antes de Souly (aviso 30, sin subir)** (punto 2 de las preguntas de TI del 16/12; HTML «Respuesta a TI · Punto 2 · Tres flujos en maqueta» v3; Israel: «nos quedamos con la opción más rápida»). TI preguntó si se registra solo el saldo o el préstamo completo con las cuotas pagadas. Se compararon tres flujos (A, lo de hoy; B, el préstamo completo; C, el saldo con una marca) y se eligió **C**: no toca el cálculo de cada mes, así que no puede cobrar de nuevo lo pagado antes (la trampa del flujo B, comprobada con el motor). En «Nuevo préstamo», el interruptor «Viene de antes de Souly»: total y ya pagado (idea de Israel) o lo que falta directo, cuotas que faltan, próxima cuota y, opcional, cuántas se pagaron, que solo numeran («cuota 3 de 4»). Sin interés nuevo y sin cadena de aprobación. Para más adelante: cuotas distintas a mano, la forma «El contrato» con el desglose capital + interés en la boleta y el celular, y el flujo B. Caso de QA CU-REM-329; prueba `probar-prestamos-de-antes` (18/18).

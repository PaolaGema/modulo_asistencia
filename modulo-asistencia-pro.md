Souly HR · Módulo Asistencia Pro · Documentación de producto

# Módulo Asistencia Pro

> **Módulo Asistencia Pro — versión en Markdown.** Reúne completo el documento de producto `public/modulo-asistencia-pro.html` (versión 1.4, 31 de diciembre de 2026): glosario, contexto, integraciones, funcionalidades por rol, reglas de negocio con sus escenarios, modelo de datos, roadmap, flujos, pantallas, historias de usuario y los anexos. Los flujos y las reglas salen del relevamiento del módulo de asistencia de SALAR (informe del 12/12/2026), con el diseño y las palabras de SoulyHR. Asistencia Pro es un módulo aparte: no reemplaza ni toca el módulo Asistencia (`modulo-asistencia.md`).

## Índice

- [00 · Glosario](#00--glosario)
- [01 · Contexto](#01--contexto)
- [02 · Integraciones](#02--integraciones)
- [03 · Funcionalidades](#03--funcionalidades)
- [04 · Reglas de negocio](#04--reglas-de-negocio)
- [05 · Modelo de datos](#05--modelo-de-datos)
- [06 · Roadmap](#06--roadmap)
- [07 · Flujos de usuario](#07--flujos-de-usuario)
- [08 · Recursos visuales](#08--recursos-visuales)
- [09 · Historias de usuario](#09--historias-de-usuario)
- [10 · Pruebas para QA](#10--pruebas-para-qa)
- [Cómo se mantiene este documento](#cómo-se-mantiene-este-documento)
- [Historial de versiones](#historial-de-versiones)
- [Anexo · Por qué decidimos así](#anexo--por-qué-decidimos-así)
- [Anexo · El módulo en el prototipo, hoy](#anexo--el-módulo-en-el-prototipo-hoy)

Asistencia Pro lleva la asistencia *del horario a la planilla*: lo que cada colaborador tenía que trabajar, lo que pasó de verdad y lo que se paga, con un motor que calcula cada jornada al segundo y una revisión donde RR.HH. corrige sin borrar lo que el sistema calculó. Este documento define qué es el módulo, qué reglas cumple y cómo se opera.

- **Versión:** 1.4
- **Fecha:** 31 de diciembre de 2026
- **Autoría:** Paola Gema — Diseñadora UX
- **Revisa y aprueba:** Por definir
- **Estado:** Borrador

| En este documento | Cantidad |
| --- | --- |
| perfiles | 3 |
| pasos de la cadena | 5 |
| reglas de negocio | 44 |
| requisitos funcionales | 162 |
| historias de usuario | 20 |
| pruebas para QA (documento aparte) | 318 |
| casos para desarrollo (documento aparte) | 41 |
| pantallas | 29 |

> **El módulo, de un vistazo.** Asistencia Pro es una cadena de cinco pasos, con los nombres del menú. **Ajustes**: las reglas de la empresa, los períodos, los feriados, los equipos y dónde está cada sucursal. **Turnos**: los horarios —la jornada en uno o dos tramos, Mañana y Tarde—, quién trabaja con cuál, en qué sucursales marca y la programación de cada día. **Marcaciones**: llegan por el biométrico, la app (celular y web, con ubicación y rostro), el registro manual o un Excel, y nunca se borran: se anulan con motivo. **Solicitudes**: permisos, vacaciones, horas extra, trabajos por compensar y cambios de horario, con un mismo modelo y una bandeja «Por aprobar». **Cierre del mes**: se procesa por período y regional, RR.HH. revisa cada jornada con lo que calculó el motor (**CAL**) al lado de lo que va a planilla (**EFE**), cierra y baja el resumen. El colaborador marca y pide desde Mi espacio, en el teléfono y en la web.

## 00 · Glosario

*Las palabras del módulo, con lo que significan en Souly. Se leen antes que nada porque todo lo demás las usa.*

### 0.1 Horario, jornada y programación

| Palabra | Qué es |
| --- | --- |
| **Horario** | Una plantilla de semana: para cada día, la **jornada** de trabajo (o ninguna, si es libre), partida en uno o dos **tramos**, y en su cabecera las tolerancias, los tiempos muertos, si programa feriados y en qué regionales vale. Se desactiva, no se borra |
| **Jornada** | El día de trabajo completo, como lo dice la gente: «mi jornada es de 09:00 a 18:00». Desde la versión 1.1 ya no se llama así a cada parte del día |
| **Tramo (mañana / tarde)** | Cada parte de la jornada que se marca: su inicio y su fin, su **ventana de marcación** y cuánto vale faltar («Si falta, cuenta como», en días: 0,5 es medio día). Con dos tramos se llaman **Mañana** y **Tarde** (o Primer y Segundo tramo si los dos caen del mismo lado del mediodía); con uno no lleva nombre. Antes se llamaban H1 y H2 |
| **Ventana de marcación** | Cuántos minutos antes y después de la hora programada se acepta una marcación como entrada o salida de ese tramo (de fábrica, 180) |
| **Grupo** | Colaboradores que comparten horario (por ejemplo, «Administrativos Oriente»). Se le asigna un horario desde una fecha |
| **Horario individual** | Un horario solo para una persona; manda sobre el de su grupo |
| **Programación** | Lo que cada colaborador tiene que trabajar cada día. Sale del horario individual o del grupo; un **día reprogramado** por RR.HH. o un **cambio de horario aprobado** manda sobre los dos |

### 0.2 Marcación y marcador

| Palabra | Qué es |
| --- | --- |
| **Marcación** | Un momento registrado al segundo. No dice si es entrada o salida: eso lo decide el motor al emparejarla con la jornada |
| **Marcador** | De dónde llega: un **biométrico** por sucursal o un **marcador virtual** por regional (la app del colaborador) |
| **Origen** | Automático (biométrico), App (marcador virtual), Manual (RR.HH.) o Excel (carga masiva) |
| **Anular** | Dejar una marcación sin efecto, con motivo. Sigue en la lista, tachada, y se puede restaurar |
| **Terminal** | El equipo negro donde el colaborador marca en el celular y la web: busca su ubicación, lee su rostro y lo despide |
| **Punto de la sucursal** | Dónde está la sucursal en el mapa (latitud y longitud). Desde ahí se mide la distancia |
| **Distancia para marcar** | Hasta cuántos metros del punto se puede marcar. Una para toda la empresa; 100 m de fábrica |
| **Ubicación aproximada** | La que da un equipo que no sabe bien dónde está: su margen de error pasa de la distancia permitida (y de 100 m). Se puede marcar y queda «Por revisar» |
| **Por confirmar** | Marca hecha con un rostro que RR.HH. todavía no aprobó. Cuenta en el cálculo |
| **Por revisar** | Marca que RR.HH. tiene que validar o anular: su ubicación era aproximada, o se rechazó el rostro porque no era la persona. Cuenta en el cálculo |
| **Sucursal del colaborador** | La de su ficha. Ahí marca siempre |
| **Sucursales por persona** | Las excepciones: quién marca además en otras sucursales, y hasta cuándo |

### 0.3 Lo que calcula el motor

| Palabra | Qué es |
| --- | --- |
| **Falta** | Lo que vale un tramo cuando falta a él, en días y en número: 0,5 es medio día y 1, un día. Se puede poner otro valor (0,6 y 0,4); un día no pasa de 1. **Sin ninguna marca** en el tramo es falta siempre. **Con una sola marca** (marcó la entrada y no la salida, o al revés) el tramo queda «Falta una marca» para corregirlo antes del cierre; si nadie lo corrige, decide Parámetros (BR‑ASP‑013) |
| **Atraso** | Lo que la entrada pasó de la hora de inicio, al segundo (se muestra mm:ss) |
| **Abandono** | Lo que la salida se adelantó a la hora de fin, al segundo |
| **HE potencial** | Los minutos completos que llegó antes y que se quedó después, menos el tiempo muerto del horario. Es solo una posibilidad: para pagarse, la HE se pide y se aprueba |
| **HE aprobada** | Lo acordado entre la persona y su jefe (pedido y aprobado, o propuesto y aceptado). Se paga **lo menor** entre lo aprobado y lo que muestran las marcaciones |
| **Recargo nocturno** | Los minutos trabajados en el tramo nocturno (de fábrica, 20:00 a 06:00), en los horarios que lo llevan |
| **TP / TEF** | Tiempo programado y tiempo trabajado efectivo de la jornada |

### 0.4 La revisión y el período

| Palabra | Qué es |
| --- | --- |
| **Período** | Lleva el nombre del mes de la planilla y cubre el mes anterior: «Noviembre 2026» = 01/10 al 31/10 |
| **Regional** | Se procesa por regional (Oriente, Occidente, Valles), cada una a su ritmo |
| **CAL** | Lo que calculó el motor. No se toca |
| **EFE** | Lo que va a la planilla. Nace igual a CAL; RR.HH. lo ajusta con un motivo y el ajuste se ve en azul |
| **Estados del proceso** | Sin procesar → En revisión ↔ Cerrado. Cerrar congela el período; reabrir pide motivo |

### 0.5 Las solicitudes

| Palabra | Qué es |
| --- | --- |
| **Solicitud** | Un permiso, una vacación, horas extra, un trabajo por compensar o un cambio de horario. Todas con los mismos estados: Pendiente, Aprobado, Rechazado, Anulado (y Programada o Vencida en la vacación planificada; **Espera al colaborador** en las horas extra que propone el jefe) |
| **Quién aprueba** | Se elige **por tipo** en Parámetros › Solicitudes: «Su jefe inmediato», «RR.HH.» o «Su jefe y después RR.HH.» (las dos aprobaciones, en ese orden). RR.HH. puede aprobar siempre |
| **Permiso y licencia** | Como en SALAR, todo se pide como **permiso** y se elige el motivo. **Licencia** es el grupo de los motivos formales (baja CNS, maternidad, duelo, sin goce) |
| **Falta sin licencia** | Faltar sin ningún permiso aprobado: una falta injustificada. Es el nombre de SALAR |
| **Falta con licencia** | Tenía permiso, pero **sin goce de haber**: está justificado y ese día no se paga. Es el nombre de SALAR |
| **Motivo de permiso** | Decide si pide adjunto, si es con goce de haber y si gasta horas por compensar. Agrupados como en SALAR: Ajuste de asistencia, Beneficio, Licencia, Tolerancia y Compensación |
| **Saldo de vacaciones** | Por gestión: cada año cumplido da 15, 20 o 30 días según la antigüedad; se gasta primero lo más viejo |
| **Saldo por compensar** | Las horas de trabajos por compensar aprobados (× el coeficiente del día) menos las usadas con el permiso «Compensación de horas» |

## 01 · Contexto

*Por qué existe Asistencia Pro y qué resuelve.*

### 1.1 ¿Qué es Asistencia Pro?

Es la versión de asistencia para empresas que liquidan la planilla con la asistencia: muchas regionales, horarios partidos, turnos de noche, biométricos en cada sucursal y un cierre mensual que no puede moverse después. Toma los flujos del módulo de asistencia de SALAR, verificados con datos reales en el relevamiento del 12 de diciembre de 2026, y los lleva al diseño y las palabras de SoulyHR.

### 1.2 Asistencia o Asistencia Pro, nunca las dos

Cada empresa usa uno de los dos módulos. Se elige en **Configuración › Módulos**; de fábrica está **Asistencia Pro**. Con Pro elegida, el riel muestra «Asistencia Pro» y el colaborador marca y pide en Pro; con Asistencia, todo sigue como antes. Cambiar de uno a otro no borra nada: cada módulo guarda sus datos aparte.

### 1.3 El problema que resuelve

- **Lo programado y lo efectivo no se ven juntos.** Sin la jornada programada al lado de la marcación, no se sabe si alguien llegó tarde, salió antes o se quedó.
- **Las correcciones borran la prueba.** Si RR.HH. cambia una marca o un resultado, se pierde lo que pasó.
- **Las horas extra se pagan sin respaldo.** Se paga lo que se pide, no lo que muestran las marcaciones.
- **El cierre no cierra.** Un mes ya pagado se sigue tocando.

### 1.4 Principios de diseño

1. **Lo que calcula el sistema no se toca.** RR.HH. ajusta lo que va a planilla (EFE) y el cálculo (CAL) queda como respaldo.
2. **Nada se borra.** Las marcaciones se anulan con motivo; las solicitudes se anulan; los horarios se desactivan.
3. **Al segundo.** Atrasos y abandonos se guardan y se calculan en segundos.
4. **Un solo modelo de solicitud.** Los cinco tipos se piden, se aprueban y se anulan igual, en una sola bandeja.
5. **Lo cerrado no se mueve.** En un período cerrado no se registra, no se anula, no se reprograma y no se aprueba nada que caiga en esas fechas.
6. **Ante la duda, se revisa; no se bloquea.** Si el equipo no sabe bien dónde está, la marca entra y RR.HH. decide. Solo se bloquea lo que es seguro.
7. **Con el diseño de la casa.** Las mismas cabeceras, tarjetas, tablas, chips y ventanas de Documentación y Remuneración; nada del aspecto de SALAR.

### 1.5 A quién sirve

| Perfil | Qué hace |
| --- | --- |
| **Recursos Humanos** | Configura, planifica, revisa marcaciones, aprueba solicitudes, procesa, ajusta, cierra y baja el resumen para planilla |
| **Colaborador** | Marca desde la app con su ubicación y su rostro, ve su día, su semana y su mes, y pide permisos, trabajo remoto, vacaciones, horas extra, trabajos por compensar, cambios de horario y correcciones |
| **Jefe inmediato** | Un colaborador con gente a cargo: además aprueba lo de su equipo y le propone horas extra, desde su celular o la web |

### 1.6 Alcance y límites

- Entra: la cadena completa de configurar a liquidar, la marcación desde la app y las solicitudes del colaborador.
- Entra: comprobar dónde está quien marca con el celular o la web, y que RR.HH. apruebe cada rostro.
- No entra: comprobar la ubicación en los biométricos de pared; ya están en la sucursal.
- No entra todavía: la importación automática del resumen a Remuneración (hoy se baja como archivo).

## 02 · Integraciones

*De dónde toma Asistencia Pro lo que necesita y a quién le entrega.*

### 2.1 Gestión de personas

El directorio de colaboradores (nombre, código, cargo, sucursal, fecha de ingreso) sale de Gestión de personas. La antigüedad decide los días de vacación por gestión.

### 2.2 Organización

Las regionales y sus sucursales salen de Organización › Estructura física. Mientras la empresa no las cargue, se usan las tres de la demo (Oriente, Occidente y Valles) y cada sucursal cae en la suya por su ciudad.

### 2.3 Mi espacio y la app del colaborador

Con Pro elegida, el Inicio, Mi asistencia, «¿Qué necesita?» y Mis solicitudes del colaborador usan Pro. Las marcas de la app llegan con origen «App» y las solicitudes, a «Por aprobar». El **punto de cada sucursal** en el mapa es el mismo en Asistencia y en Asistencia Pro. El **rostro** es del colaborador, no del módulo: se registra una vez y vale en Asistencia y en Asistencia Pro.

### 2.4 Configuración › Módulos

Decide qué módulo de asistencia usa la empresa. Pide confirmación antes de cambiar y avisa que no se borra nada.

### 2.5 El equipo del colaborador

Del navegador o la app se piden dos permisos, y solo al marcar: la **ubicación** (latitud, longitud y margen de error) y la **cámara**. La ubicación se pide al abrir la terminal; la cámara, recién al tocar «Marcar…» o al registrar el rostro. El mapa usa OpenStreetMap.

### 2.6 Remuneración

Al cerrar un período, su **resumen para planilla** (faltas, dominical perdido, días a descontar, atraso y abandono marcados y a descontar, HE aprobadas y separadas en día normal, de noche, domingo y feriado, horas de su horario en domingo y en feriado, recargo nocturno, tiempo programado y trabajado por colaborador) se baja como archivo. Remuneración todavía no lo lee solo.

## 03 · Funcionalidades

*Cada pantalla, qué tiene y qué tiene que hacer, en el orden del menú.*

### Para Recursos Humanos

Las pantallas del menú de Asistencia Pro: Inicio; **Turnos** (Horarios, Grupos y asignación, Programación); **Marcaciones** (Registro de marcaciones, Rostros); **Solicitudes** (Por aprobar, Permisos, Vacaciones, Horas extra, Trabajos por compensar, Cambios de horario); **Cierre del mes** (Procesamiento, Reportes); y **Ajustes** (Parámetros, Períodos y feriados, Puntos de marcación).

### 3.1 Inicio

Dos pestañas: **El mes**, para trabajar el cierre, e **Indicadores**, para decidir.

**El mes.** En el banner, los cinco pasos del mes (Ajustes, Turnos, Marcaciones, Solicitudes y Cierre del mes), cada uno con su cifra y el enlace a su pantalla; el que toca va resaltado. Debajo, **Procesamiento por regional** del período elegido; a la derecha, los **rostros por aprobar** (hasta tres, primero lo más viejo; sin ninguno, la tarjeta no aparece), las solicitudes por aprobar y los próximos feriados.

**Indicadores.** Un tablero para decidir. Arriba va **a quién reconocer y a quién atender**; debajo, los seis temas en una fila, para ver **uno a la vez**, cada uno con su cifra (Ausentismo, Faltas sin permiso, Bajas médicas, Llegadas tarde, Horas de más y Vacaciones sin tomar): el que se toca pone su color en toda la pantalla. **Al abrir muestra solo el mes en curso, hasta ayer**; los demás meses se calculan recién cuando se eligen, para que abra rápido. **Los filtros** mandan en todo: período (el mes en curso, uno terminado, o los últimos 3, 6 o 12), regional, área, sexo, edad y antigüedad, y en «Más filtros», sucursal y cargo; cada opción dice a cuántos colaboradores llega. **Tocar** una barra, una celda, las fotos o el aviso muestra quiénes son, y desde ahí «Ver solo este grupo» filtra todo.

Arriba, **la noticia**: Vía cuenta qué mejoró y qué empeoró frente al período anterior, y el botón lleva a ese tema. Se compara en proporción a los días que debían trabajar, así que tener más colaboradores no es noticia; hace falta un cambio de 5 % o más. El mes en curso, que está a medias, se compara en porcentaje. Debajo de los temas, la cifra en grande con las fechas que cuenta y su curva: un mes se ve día por día (sin los domingos y feriados en que casi nadie trabaja); con varios meses, mes a mes, y tocar uno lo pone como período. «Ver 12 meses» está al pie. Las vacaciones sin tomar siempre se ven por mes y quiénes suman más. Debajo del gráfico, en una franja, **el aviso** con lo que conviene saber de ese tema.

El detalle va en cuatro vistas: **Dónde y quiénes** (compara grupos por el dato que se elija, con el promedio marcado, y muestra a los seis primeros); **Cómo se reparte** (por qué faltaron, cuántas horas están aprobadas o cuántos colaboradores hay en cada tramo; y qué día de la semana, o quiénes salen pronto si el tema es Vacaciones); **Cruzar dos datos** (por ejemplo, área por antigüedad); y **Todos los colaboradores**, que se ordena por cualquier columna, muestra grupos a seguir y se descarga con los filtros puestos. Tocar a alguien muestra sus 12 meses.

**Para reconocer y Para atender.** Debajo de la noticia van dos tarjetas para decidir con nombres; siguen el período y los filtros, no el tema elegido. **Para reconocer**: el podio de los **Más puntuales** o de **Mejor asistencia**, y los colaboradores con más días seguidos sin atrasos ni faltas. **Para atender**: quiénes tienen más **Faltas** sin permiso, más **Llegadas tarde** o están **Sin vacaciones**, con el promedio marcado. «Ver a todos» abre la lista completa, y tocar a alguien muestra sus 12 meses. Las bajas y los permisos no bajan el puntaje ni cortan la racha; faltar sin permiso sí. Entra al podio quien debía venir al menos la mitad de los días del que más debía venir; si empatan, va primero la racha más larga, y si siguen iguales comparten el puesto. **Sin vacaciones** es quien cumplió el año, tiene días sin tomar y no salió en los últimos 12 meses: dice cuándo salió por última vez o, si ya tiene fecha, cuándo sale. Es a hoy, sin importar el período.

**Qué se cuenta.** Ausentismo = faltas sin permiso + bajas médicas + permisos de día completo, sobre los días que debía trabajar. Las vacaciones y los feriados no entran. Las bajas salen de los permisos de Asistencia Pro y de Remuneración › Bajas médicas; un día que está en las dos se cuenta una vez. Las horas de más son las de las marcaciones, aprobadas o no. El saldo de vacaciones es el de hoy. Los rangos de 3, 6 y 12 meses usan solo meses terminados. «Faltaron tres meses seguidos» se avisa al elegir uno de esos rangos.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑001 | Cada paso del mes lleva a su pantalla y muestra su cifra | Oblig. | «10 por aprobar» lleva a Por aprobar |
| RF‑ASP‑002 | El estado de cada regional en el período elegido | Oblig. | Al cambiar de período, cambian los estados |
| RF‑ASP‑116 | Ver ausentismo, faltas, bajas médicas, llegadas tarde, horas de más y vacaciones, comparados con el período anterior | Oblig. | Tocar una cifra cambia el tema de todos los gráficos |
| RF‑ASP‑117 | Filtrar todo por período, regional, sucursal, área, cargo, sexo, edad y antigüedad | Oblig. | Cambian cifras, gráficos, hallazgos, tabla y archivo; sin el dato en la ficha, dice «Sin dato» |
| RF‑ASP‑118 | Comparar un tema por un dato, y cruzar dos | Oblig. | Cada grupo muestra su cifra y cuántos colaboradores tiene |
| RF‑ASP‑119 | De cualquier cifra, llegar a quiénes son y a los 12 meses de cada uno | Oblig. | Nunca se muestra el diagnóstico, solo los días |
| RF‑ASP‑120 | Señalar solo lo que conviene saber del grupo que se está viendo | Import. | No señala grupos de menos de 5, ni por sexo o edad |
| RF‑ASP‑121 | Un día de baja registrado en Asistencia Pro y en Remuneración se cuenta una vez | Oblig. | Con la baja en los dos lados, los días no se duplican |
| RF‑ASP‑122 | Contar en una frase qué mejoró y qué empeoró frente al período anterior, en proporción a los días que debían trabajar | Import. | Si nada cambió 5 % o más, dice que todo sigue parecido |
| RF‑ASP‑123 | Al abrir, calcular solo el mes en curso; lo demás, a pedido | Oblig. | Con 160 colaboradores abre en menos de 1 segundo |
| RF‑ASP‑137 | Mostrar a quién reconocer (puntualidad, asistencia y racha) y a quién atender (faltas, llegadas tarde y sin vacaciones), con el período y los filtros puestos | Import. | Una baja o un permiso no bajan el puntaje ni cortan la racha |
| RF‑ASP‑138 | Decir quién cumplió el año y no salió de vacaciones en los últimos 12 meses | Import. | Muestra los días sin tomar y la última salida o la próxima |
| RF‑ASP‑124 | Las solicitudes de quien ya no está en la empresa no cuentan ni se listan como pendientes | Oblig. | Inicio, Por aprobar y el menú muestran el mismo número |

### 3.2 Horarios

El catálogo de horarios en una tabla **como la de Programación**: un horario por fila y un cuadro por día con sus horas exactas (la mañana y la tarde), o «Libre». El código, las horas por semana y cuántos colaboradores lo usan tienen su columna. El color dice el turno: **verde el diurno, azul el nocturno** (es nocturno cuando la mayor parte de sus horas cae en el tramo nocturno de Parámetros). Va de a 10 por página, se busca por código o nombre, con o sin tildes, y se filtra por regional y por estado; si un horario no vale en todas, la línea dice en cuáles («Solo Oriente y Valles»). Tocar una fila abre una ventana **solo para leer**, con la semana y las reglas, y el botón «Editar horario»; en «···» están Editar, Duplicar y Desactivar. El editor tiene la **cabecera** —tolerancia de atraso y de adelanto, tiempos muertos de HE de entrada y de salida, si programa feriados, si lleva recargo nocturno, si es restringido, en qué regionales vale y a qué horarios se puede pedir cambio— y el **detalle** de lunes a domingo: cada día, su jornada en uno o dos **tramos** («Mañana» y «Tarde», según la hora en que empiezan), con su ventana de marcación y «Si falta, cuenta como: Medio día / Un día». El botón «Agregar tramo (después del almuerzo)» parte la jornada. Desde la versión 1.1 el editor ya no tiene «Cuándo hay falta»: qué pasa con una marca faltante se decide en Parámetros, para toda la empresa.

Crear o editar un horario es una página: arriba el nombre, el código y las regionales; abajo, carpetas como en Parámetros. **Semana**: un día por fila con su interruptor (apagado = libre), hasta dos tramos y sus horas; un horario nuevo ya viene de lunes a viernes y se elige el **turno** con que empieza (mañana y tarde, corrido o nocturno, que prende el recargo nocturno); el ícono de copiar pasa las horas del primer día a los demás días hábiles que se trabajan. **Reglas**: tolerancias, feriados, recargo nocturno, descripción y cambios permitidos. **Marcación y descanso**: las ventanas, el valor de la falta, obligatoria, flexible y descanso, con los días iguales juntos (o cada día por separado).

**¿Cuántas veces marca al día?** Arriba de la semana se elige: **4 marcaciones** (entra, sale al descanso, vuelve y sale) o **2 marcaciones** (solo entra y sale). Con 4, el celular y la web piden las cuatro y todas las pantallas y reportes nombran la salida y la vuelta del descanso; con 2, el descanso no se menciona y, si lo hay, se resta sin marcarlo. Al cambiar de una a otra se conservan las horas de la semana: el corte pasa a ser descanso y al revés. El sábado de medio día se queda con 2, y cada día dice cuántas lleva. Un turno que pasa la medianoche marca solo entrada y salida.

Cada tramo puede ser **flexible** (no cuenta atraso: se comparan las horas trabajadas con las programadas; lo que falta es abandono y lo que sobra, HE potencial) y tener un **descanso** intermedio (minutos y entre qué horas), que se resta del tiempo programado y del trabajado y no se marca. La carpeta **Historial** dice quién cambió el horario, cuándo y qué.

*Interpretación por confirmar con SALAR:* el relevamiento nombra el horario flexible y el descanso, pero no cómo los calcula. No están el descanso «obligatorio» con marcación, el perfil de redondeo, la HE por convenio ni el valor de vacación.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑003 | Un día puede tener una jornada continua o partida en dos tramos (mañana y tarde) | Oblig. | Administrativo 48 h: L–V Mañana 08:00–12:00 y Tarde 13:00–17:30 |
| RF‑ASP‑070 | Los tramos se nombran por la hora: Mañana y Tarde; con uno solo, sin nombre | Import. | Nunca «H1» ni «H2» en pantalla |
| RF‑ASP‑004 | Una jornada cuyo fin es menor que su inicio termina al día siguiente | Oblig. | Turno noche 22:00–06:00 |
| RF‑ASP‑005 | Un horario no se borra: se desactiva | Oblig. | Desactivado, no se ofrece pero los períodos pasados lo leen |
| RF‑ASP‑006 | Un horario restringido no se ofrece en los cambios de horario | Import. | El turno noche no aparece al pedir un cambio |
| RF‑ASP‑007 | Las horas por semana se calculan solas, sin el descanso | Import. | 48 h para el administrativo |
| RF‑ASP‑074 | Un horario vale en todas las regionales o solo en las elegidas | Oblig. | Solo se ofrece a grupos y colaboradores de esas regionales; no se le quita una donde alguien lo usa |
| RF‑ASP‑075 | Al guardar se revisa que las horas tengan sentido | Oblig. | No se guarda una tarde que entra antes de que salga la mañana, una noche que pisa el día siguiente, una ventana menor a 5 min ni un descanso fuera de la jornada |
| RF‑ASP‑076 | Cada horario dice a cuáles se puede pedir cambio | Import. | Cualquiera, o solo los elegidos; con la lista vacía no se puede pedir |
| RF‑ASP‑077 | Un tramo puede ser flexible | Import. | 09:00–13:00: entrar 10:00 y salir 14:00 no cuenta atraso ni abandono |
| RF‑ASP‑078 | Un tramo puede tener descanso intermedio | Import. | 08:00–16:30 con 30 min de descanso son 8 h |
| RF‑ASP‑079 | El horario guarda quién lo cambió, cuándo y qué | Import. | «Cambió: tolerancia de atraso» con nombre, fecha y hora |

### 3.3 Grupos y asignación

Quién trabaja con qué horario y **dónde marca**, en tres pestañas. Las dos primeras dicen a qué hora trabaja; la tercera, en qué lugares puede marcar. Se combinan: alguien puede tener el horario de su grupo y marcar en varias sucursales.

- **Horario por grupo**: muchos colaboradores con el mismo horario.
- **Horario por persona**: un horario distinto para una sola, que manda sobre el de su grupo.
- **Sucursales por persona**: solo quienes marcan en otra sucursal además de la suya. La tabla dice su sucursal, en cuáles más marca y hasta cuándo.

Los grupos con su regional, sus miembros y su historial de asignaciones (horario y desde cuándo). Cambiar el horario de un grupo agrega una asignación nueva desde una fecha: lo anterior queda para los períodos pasados. Cada colaborador puede tener además un **horario individual**, que manda sobre el del grupo, y volver al del grupo cuando haga falta.

**Dónde puede marcar** es la ventana para asignar sucursales. Se abre con «Agregar colaborador», al tocar una fila o desde Horario por persona › ⋯. Tiene dos preguntas: **También puede marcar en** (algunas sucursales, o todas, que incluye las que se abran después) y **¿Hasta cuándo?** (siempre, o solo unos días, desde y hasta). Guardar y quitar piden confirmación. Si una de las elegidas no tiene su punto en el mapa, lo avisa. Lo que ya terminó sale solo de la lista; lo que todavía no empieza dice «Todavía no empieza».

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑008 | Asignar un horario a un grupo desde una fecha | Oblig. | Desde el 01/12, el grupo pasa a Comercial 40 h; octubre sigue con el anterior |
| RF‑ASP‑009 | Un horario individual manda sobre el del grupo | Oblig. | Con individual, la programación muestra el individual |
| RF‑ASP‑010 | Agregar y quitar miembros de un grupo | Oblig. | — |
| RF‑ASP‑109 | Buscar grupos por nombre, horario o colaborador; la lista y los miembros van de a 10 por página | Oblig. | 60 grupos: 6 páginas |
| RF‑ASP‑110 | Tocar un grupo lo muestra sin poder cambiarlo; se edita con «Editar grupo» o desde el menú ⋯ | Oblig. | — |
| RF‑ASP‑156 | Una persona puede marcar en otras sucursales, algunas o todas, siempre o entre dos fechas | Oblig. | Grupos y asignación › Sucursales por persona; al vencer, vuelve sola a la suya |

### 3.4 Programación

Lo que cada colaborador tiene que trabajar, por semana: una fila por colaborador y una columna por día. Se ve como Horarios: el código del horario en su columna, las horas exactas en cada día y el color según el turno (verde el diurno, azul el nocturno; ámbar el feriado). Un día se **reprograma** (otro horario o día libre) con su motivo; se ve en violeta, con el código del otro horario, y se puede volver a su horario. Un cambio de horario aprobado también se ve en la celda.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑011 | Ver la programación por semana, con su origen (grupo, individual, reprogramado, cambio) | Oblig. | — |
| RF‑ASP‑012 | Reprogramar un día con motivo obligatorio | Oblig. | Sin motivo no se guarda |
| RF‑ASP‑013 | No se reprograma en un período cerrado | Oblig. | El día se puede ver, sin el botón y con «El período está cerrado» |
| RF‑ASP‑111 | Tocar un día muestra su horario, de dónde sale y el motivo o el feriado, sin poder cambiarlo; se cambia con «Reprogramar este día» | Oblig. | — |

### 3.5 Registro de marcaciones, puntos de marcación y rostros

Una sola lista con lo que llega por los cuatro caminos, con filtros de búsqueda, regional, origen, estado y fechas (de fábrica, la última semana hasta hoy). Cada marcación dice colaborador, sucursal, día, hora al segundo, tipo, origen, marcador y estado. Se puede **registrar a mano**, **importar un Excel** (revisa fila por fila antes de importar), **anular** con motivo y **restaurar**. Los equipos se llevan aparte, en **Ajustes › Puntos de marcación**: cada sucursal trae su biométrico y cada regional su marcador virtual. RR.HH. suma otros biométricos con «Nuevo biométrico» (nombre, código del equipo, regional, sucursal, cuántos días puede tardar en enviar y si se toman en cuenta sus marcaciones). Tocar uno solo lo muestra; no se borra ninguno, se **desactiva**. El virtual solo se activa o desactiva. En la pestaña **Ubicación de las sucursales** se pone el punto de cada una en el mapa: desde ahí se mide la distancia al marcar con el celular o la web. Una sucursal sin punto no se comprueba: su gente marca desde cualquier lugar, y la tabla lo dice («Sin ubicación», primero en la lista). Guardar un punto pide confirmación.

En cada marca de la app se ve a cuántos metros y de qué sucursal se hizo. **⋯ › Ver dónde marcó** abre el mapa con la sucursal (verde), la persona (azul) y el margen de error. Una marca **«Por revisar»** se resuelve ahí mismo: **«Sí estaba en su lugar»** o **«Sí era la persona»** la dejan vigente y guardan quién lo dijo; si no, se **anula**.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑014 | Registrar una marcación a mano con motivo | Oblig. | Queda con origen «Manual» |
| RF‑ASP‑015 | Importar marcaciones desde Excel, revisando cada fila antes | Oblig. | Una fila con colaborador desconocido se marca y no se importa |
| RF‑ASP‑016 | Anular con motivo y restaurar | Oblig. | La anulada sigue en la lista con su motivo |
| RF‑ASP‑017 | En un período cerrado no se registra ni se anula | Oblig. | Las acciones dicen «El período está cerrado» |
| RF‑ASP‑018 | Las marcas de la app llegan con origen «App» y del marcador virtual de su regional | Oblig. | — |
| RF‑ASP‑112 | Registrar y editar un biométrico, con un código de equipo que no se repite | Oblig. | Dos biométricos en una misma sucursal |
| RF‑ASP‑113 | Desactivar y activar un marcador, con confirmación; lo ya marcado se conserva | Oblig. | Sin el virtual, el colaborador ve «Hoy no puede marcar desde aquí» |
| RF‑ASP‑114 | Un marcador que no se toma en cuenta se ve en la lista, pero no entra en el cálculo; al procesar, avisar de eso y de los días en que todavía pueden llegar marcaciones | Import. | Los períodos cerrados no cambian |

**Rostros** (menú Marcaciones › Rostros) tiene tres pestañas. Si hay rostros esperando se abre en la primera; si no, en la segunda.

- **Por aprobar**: la foto de su ficha junto a la que registró, el parecido, si es la **primera vez** o **lo repite** (RR.HH. lo rechazó o se lo pidió de nuevo) y cuándo. Primero lo más viejo. En rojo va solo lo que no llega al parecido mínimo; sin foto en la ficha, dice «Sin foto para comparar». «Revisar» abre las tres tomas con cuándo, desde qué teléfono y dónde; al **aprobar** o **rechazar** (con motivo) pasa al siguiente, y «Después» lo deja pendiente. No hay «aprobar todos». Con la aprobación apagada, la pestaña no aparece.
- **Colaboradores**: el estado del rostro de cada uno, y pedir que lo registre de nuevo.
- **Reglas**: el parecido mínimo y qué pasa al registrar un rostro (queda activo, RR.HH. lo revisa y puede marcar, o RR.HH. lo revisa y espera).

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑140 | Ver, aprobar y rechazar el rostro de cada colaborador desde Asistencia Pro | Oblig. | El menú dice cuántos esperan |
| RF‑ASP‑141 | La marca hecha con un rostro en revisión dice «Por confirmar» y cuenta; si se rechaza porque no es la persona, «Por revisar» | Oblig. | RR.HH. la anula o dice «Sí era la persona» |
| RF‑ASP‑160 | Una marca con ubicación aproximada dice «Por revisar» y cuenta; RR.HH. la valida o la anula | Oblig. | «Sí estaba en su lugar» pide confirmar y queda «Vigente», con quién lo dijo |
| RF‑ASP‑154 | RR.HH. pone el punto de cada sucursal en el mapa | Oblig. | Puntos de marcación › Ubicación de las sucursales |
| RF‑ASP‑155 | Al revisar un rostro se ven las tres fotos que se tomó la persona, y se borran al decidir | Oblig. | Aprobar o rechazar las borra |
| RF‑ASP‑158 | Los rostros por aprobar se ven juntos, con la foto de la ficha al lado y si es la primera vez | Oblig. | Rostros › Por aprobar; se revisan uno detrás de otro |
| RF‑ASP‑159 | El Inicio avisa cuántos rostros esperan | Import. | Sin ninguno, la tarjeta no aparece |

### 3.6 Por aprobar

La bandeja única: todo lo pendiente de los cinco tipos, de lo más viejo a lo más nuevo, con el colaborador, el tipo, las fechas, el detalle y cuántos días lleva esperando. Lo que pasó el plazo de recordatorio (de fábrica, 3 días) se marca. Cada fila abre su detalle para **aprobar** o **rechazar** con motivo.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑019 | Una sola bandeja con los cinco tipos | Oblig. | — |
| RF‑ASP‑020 | Rechazar pide motivo | Oblig. | Sin motivo no se rechaza |
| RF‑ASP‑021 | Lo que pasó el plazo de recordatorio se marca | Import. | Pendiente hace 4 días con plazo 3: marcado |
| RF‑ASP‑022 | El menú muestra cuántas hay por aprobar | Import. | — |
| RF‑ASP‑064 | Con «Su jefe y después RR.HH.», la primera aprobación deja la solicitud pendiente con «Aprobó su jefe · falta RR.HH.» | Oblig. | La segunda aprobación la deja Aprobada |

### 3.7 Permisos

La lista de permisos y el catálogo de **motivos** (código, grupo, si pide adjunto, si es con goce, cuántas veces se usó). Un permiso es por fecha (uno o varios días) o por hora. Se registra para un colaborador enviándolo a aprobación o aprobándolo directamente.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑023 | Un motivo con adjunto obligatorio no se guarda sin adjunto | Oblig. | Baja médica sin certificado: no se guarda |
| RF‑ASP‑024 | No se pide un permiso que se cruce con otro permiso o una vacación | Oblig. | — |
| RF‑ASP‑025 | No se pide en un período cerrado | Oblig. | — |
| RF‑ASP‑026 | «Compensación de horas» gasta el saldo por compensar y no se pide sin saldo | Oblig. | Con 2 h de saldo, un permiso de 4 h no se guarda |

### 3.8 Vacaciones

Las solicitudes y la **programación** del año. Cada colaborador tiene su **kárdex**: las gestiones con lo ganado, lo tomado y el saldo, y lo pendiente aparte. Se cuentan días hábiles, sin domingos ni feriados. Una vacación programada se confirma para pedirse o vence a los 30 días.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑027 | Días por gestión según antigüedad: 15 (1 a 4 años), 20 (5 a 9) y 30 (10 o más) | Oblig. | — |
| RF‑ASP‑028 | Se gasta primero la gestión más vieja | Oblig. | — |
| RF‑ASP‑029 | No se pide más que el saldo | Oblig. | — |
| RF‑ASP‑030 | La vacación programada vence si no se confirma | Import. | — |

### 3.9 Horas extra

Una hora extra es **un acuerdo entre la persona y su jefe, respaldado por la marcación**: quedarse después de la hora, por sí solo, no es hora extra (queda como «HE potencial»). La lista muestra todas, con su estado. «Registrar horas extra» tiene dos caminos:

- **Ya las trabajó** (de ayer hacia atrás, con el mes abierto): la ventana muestra **lo que muestran las marcaciones** de ese día —el horario, a qué hora marcó y las HE sugeridas— y «Usar las sugeridas». Lo efectivo no puede pasar de lo sugerido más el margen (de fábrica, 10 minutos). Se envía a aprobación o se aprueba directamente.
- **Proponer al colaborador** (hoy o después): el jefe o RR.HH. elige el día, desde y hasta, y para qué. Queda «Espera al colaborador» hasta que la persona acepta o no desde su celular o la web. Sin su sí no hay hora extra. Una propuesta se puede retirar.

Hay un tercer camino, desde **Revisar asistencia**: un día con HE potencial y sin horas extra pedidas se **convierte en horas extra** desde «Ajustar jornada» (ver 3.13). Las pedidas por el colaborador después de trabajarlas llevan «Pedidas después de trabajarlas» en la lista, y las convertidas desde la revisión, «Desde la revisión». Al procesar se paga lo menor entre lo aprobado y lo marcado.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑031 | Sugerir las HE según las marcaciones del día | Oblig. | Marcó 07:42 · 12:02 · 12:51 · 17:34 → sugeridas 00:31 |
| RF‑ASP‑032 | Lo efectivo no pasa de lo sugerido más el margen | Oblig. | — |
| RF‑ASP‑033 | Con HE pendientes en el período, no se procesa | Oblig. | Ver BR‑ASP‑020 |
| RF‑ASP‑059 | El jefe o RR.HH. proponen horas extra para hoy o después; quedan «Espera al colaborador» | Oblig. | Propuesta del jueves 17, 18:00–20:00 |
| RF‑ASP‑060 | El colaborador acepta o no la propuesta; sin su sí no hay HE | Oblig. | «No puedo» → Rechazada · «No aceptó el colaborador» |
| RF‑ASP‑061 | El colaborador pide HE después de trabajarlas, mientras el mes no esté cerrado; las horas salen de su marca | Oblig. | Salida 17:30, marcó 18:45 → 1 h 15 min |
| RF‑ASP‑062 | Se paga lo menor entre lo aprobado y lo marcado | Oblig. | Aprobadas 2 h, marcó 1 h 30 min de más → 1 h 30 min |

### 3.10 Trabajos por compensar

Horas trabajadas fuera del horario que se devuelven libres en vez de pagarse. Valen × el coeficiente del día (regular, domingo o feriado; de fábrica, 1) y suman al **saldo por compensar** de cada colaborador.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑034 | Se registran después de trabajarlas | Oblig. | No se registra una fecha que viene |
| RF‑ASP‑035 | El saldo es lo aprobado menos lo usado | Oblig. | — |

### 3.11 Cambios de horario

Un colaborador trabaja una fecha con otro horario. Pasa por aprobación (a diferencia de la reprogramación de RR.HH.); aprobado, reemplaza la programación de ese día y el procesamiento calcula con el horario nuevo. Los horarios restringidos no se ofrecen.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑036 | Aprobado, reemplaza la programación del día | Oblig. | Programación muestra el horario nuevo |
| RF‑ASP‑037 | Desde el teléfono, no se pide dos veces para el mismo día | Oblig. | — |

### 3.12 Procesamiento

Se elige período y regional junto al buscador. El estado va al lado del título, y arriba a la derecha está siempre la **acción principal** en el mismo lugar: «Procesar», en revisión «**Cerrar período**» y, ya cerrado, «Resumen para planilla». A su izquierda, más suave, lo próximo que falta: «Revisar N marcaciones» y después «Responder N solicitudes»; sin pendientes, no aparece. Lo demás está en los tres puntos: **Historial**, **Volver a procesar** y **Reabrir**. Antes de procesar, la ventana revisa: que todos tengan horario, los marcadores de la regional, si hay HE pendientes (bloquea) y si hay otras solicitudes pendientes (avisa).

**En revisión** hay una sola tabla, un colaborador por fila, y las columnas agrupadas por tema bajo una banda oscura (días que se descuentan, atrasos en minutos, lo que no se descuenta) y los totales en la primera fila, cada uno debajo de su columna. Los atrasos van en minutos enteros y la cuenta cierra: tarde + salió antes − tolerancia = a descontar; el detalle al segundo está en la ventana del colaborador. Si le falta una marcación, lo dice en ámbar bajo su nombre. Los totales suman lo que se está viendo: con un filtro, solo a esos colaboradores. Donde no hay nada va un 0 en gris. En rojo, lo que se descuenta (Total y Descontar); en verde, lo que no (Tolerancia a favor, Falta con licencia con goce y Vacación). Al tocar una fila se abre la ventana del colaborador, sin pestañas: a la izquierda su mes (dice «Asistencia de noviembre 2026» y para qué planilla es, porque el período lleva el nombre de la planilla y cubre el mes anterior), y cada día dice qué pasó («18 min», «Sin salida», «Dominical», «Feriado»); a la derecha, los días a descontar y el atraso, cada uno con su fecha, su causa y cuánto suma. Al tocar un día se resaltan sus filas. Si le falta una marcación, un aviso va primero: cuál falta, cuántos días dejarían de descontarse y «Poner la hora»; con varias, un botón por cada una. Al corregirla, el aviso desaparece.

**¿Qué pasó este día?** Al tocar un día que figura como falta y no tiene ninguna marca (o le falta un tramo entero), la ventana ofrece dos salidas. «**Sí vino**» pone juntas sus entradas y salidas, que vienen con las horas de su horario, con un solo motivo; si vino solo una parte del día, se desmarca la otra. Quedan como marcaciones manuales. «**Tenía licencia**» abre «Registrar permiso» con el colaborador y la fecha ya puestos y «Aprobar directamente» elegido; el motivo decide si es con goce o sin goce. Al guardar se recalculan la falta y el dominical. Si ya tiene un permiso o una vacación en trámite para ese día, lo dice y se resuelve en Por aprobar. En un período cerrado no se ofrece.

 Las flechas pasan al siguiente colaborador sin cerrarla. La columna **Acciones** lleva a esta ventana y a «Revisar y ajustar». El nombre y las acciones quedan fijos al mover la tabla de lado.

**Marcaciones por revisar.** Días en que el colaborador vino, pero falta su entrada o su salida, y por eso se le descontaría. El botón «Revisar N marcaciones» abre la lista en el lugar de la tabla. «Completar» registra la hora que falta, con motivo, como marcación manual. «Dejar la falta» la da por revisada y se puede deshacer con «Volver a revisar».

**Cerrar período** abre una ventana con lo listo, lo que falta y los totales. No se puede cerrar mientras quede una solicitud sin responder que toque un día del período en esa regional: dice cuántas de cada tipo y «Responder ahora» abre Por aprobar solo con esas. Si quedan marcaciones por revisar, hay que marcar «Entiendo que esas marcaciones quedan como falta». Las propuestas de horas extra que el colaborador no contestó solo se avisan.

**Cerrado**, la tabla tiene dos vistas: «Lo que va a planilla» y «Descuentos y ausencias». Lo cerrado antes del 28 dic 2026 muestra «—» en las columnas que no se guardaban.

**Las columnas**

| Columna | Qué dice |
| --- | --- |
| Falta sin licencia | No vino y no tenía permiso, o vino y le falta una marcación |
| Falta con licencia · «sin goce» | Tenía permiso, pero sin goce de haber: esos días no se pagan |
| Dominical | El domingo que se pierde por faltar. Puede venir de una falta de fin del mes anterior, en esa misma semana: la ventana del colaborador lo dice |
| Total | Todo lo que se descuenta en días |
| Llegó tarde | Lo que llegó después de su hora, antes de aplicar la tolerancia |
| Salió antes | Lo que se fue antes de su hora, antes de aplicar la tolerancia |
| Tolerancia a favor | Minutos que se le perdonan, sin signo menos porque son a su favor: la de su horario, cada día, más la del mes |
| Descontar | Lo que queda, según Parámetros › Atrasos |
| Falta con licencia · «con goce» | Permiso con goce o baja médica: no se descuenta |
| Vacación | Días de vacación: no se descuentan |

En «Columnas» se prenden o apagan, y se suman Llegó antes, Se quedó después, Extra sin aprobar, Extra aprobadas, Recargo nocturno, Programadas, Trabajadas y Ajustes de RR.HH.

**Ejemplo de la tolerancia.** Entra a las 08:00 y su horario perdona 15 minutos:

| Llegó | Llegó tarde | Tolerancia | Cuenta como atraso |
| --- | --- | --- | --- |
| 07:30 | 0 | 0 | 0. Los 30 min van a «Llegó antes» y se pagan solo si se aprueban |
| 08:10 | 10 min | −10 min | 0 |
| 08:20 | 20 min | 0 | 20 min, o solo 5 si en Parámetros se eligió contar lo que pasa |

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑038 | Procesar por período y regional | Oblig. | — |
| RF‑ASP‑039 | Volver a procesar conserva los ajustes de RR.HH. | Oblig. | — |
| RF‑ASP‑040 | Cerrar congela el período | Oblig. | — |
| RF‑ASP‑041 | Reabrir pide motivo y queda en el historial | Oblig. | — |
| RF‑ASP‑042 | El resumen para planilla se baja del período cerrado | Oblig. | Una fila por colaborador con las columnas de BR‑ASP‑024 |
| RF‑ASP‑043 | Las HE pendientes bloquean procesar y llevan a Por aprobar | Oblig. | Diciembre 2026 · Oriente con 2 HE pendientes |
| RF‑ASP‑115 | No cerrar un período con solicitudes sin responder, de cualquier tipo | Oblig. | Aprobadas o rechazadas todas, el botón de la ventana de cierre se activa |
| RF‑ASP‑125 | «Cerrar período» siempre a la vista y, a su lado, lo próximo que falta | Oblig. | Sin nada pendiente, solo queda «Cerrar período» |
| RF‑ASP‑126 | Listar las marcaciones olvidadas que cuentan como falta y completarlas ahí mismo | Oblig. | Al completar, el día se vuelve a calcular y sale de la lista |
| RF‑ASP‑127 | «Dejar la falta» y «Volver a revisar», con nombre y fecha en el historial del colaborador | Oblig. | No cambia el cálculo ni cuenta como ajuste |
| RF‑ASP‑128 | Con marcaciones por revisar, cerrar pide marcar «Entiendo…» | Oblig. | Sin marcarlo, «Cerrar período» está apagado |
| RF‑ASP‑129 | Mostrar lo que llegó tarde, lo que salió antes, lo que perdonó la tolerancia y lo que queda a descontar | Oblig. | Con 15 min de tolerancia y llegada 08:10: 10 tarde, −10 y 0 |
| RF‑ASP‑130 | Explicar cada descuento al tocar al colaborador | Oblig. | Cada día de falta y cada domingo, con su causa |
| RF‑ASP‑131 | La licencia sin goce va aparte de las faltas, en la tabla y en el archivo para planilla | Oblig. | Faltas + licencia = lo que antes iba junto |

### 3.13 Revisar asistencia

La revisión de un colaborador en el período. Arriba, una sola tarjeta con la persona y lo que sirve para decidir: días a descontar, atraso y tiempo de más sin aprobar (y las horas extra aprobadas, si tiene). La tabla se abre en «**Con problemas**»: solo los días con falta, atraso, salida antes, una marca pendiente, un ajuste o el domingo que pierde; «**Todos los días**» muestra el mes completo. La elección se mantiene al pasar a otro colaborador. Una fila por jornada con **Entrada** y **Salida** (programada y efectiva), **Faltas**, **Atraso** y **Abandono** (CAL y EFE), **Horas extra** (potencial y aprobada), recargo nocturno, TP y TEF. Los días libres y los justificados se rotulan. Tocar una jornada abre **Ajustar jornada**: las marcaciones del día y, por concepto, CAL al lado de un campo EFE, con motivo obligatorio. Se pasa al colaborador anterior o siguiente sin volver.

**Horas extra del día.** Si las marcaciones del día muestran HE potencial, «Ajustar jornada» suma la sección **Horas extra**. Con horas extra ya pedidas, propuestas o aprobadas para ese día, dice cuántas y su estado. Sin nada pedido, dice «Las marcaciones muestran 00:12 h de más y no hay horas extra pedidas» con el botón **Convertir en horas extra**, que abre su ventana: el horario del día (los dos tramos), lo que marcó y la potencial; las horas vienen llenas con la potencial y no pueden pasarla (más el margen); «Para qué fueron» es obligatorio; se **envía a aprobación** o se **aprueba directamente**, con confirmación. Aprobadas, la columna «Apr.» las muestra al momento; pendientes, aparecen en Por aprobar y bloquean volver a procesar el período (BR‑ASP‑020). La potencial es del **día**: suma la mañana y la tarde.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑044 | CAL y EFE lado a lado en cada resultado | Oblig. | — |
| RF‑ASP‑045 | Ajustar EFE pide motivo y confirmación | Oblig. | — |
| RF‑ASP‑046 | El ajuste se pinta en azul y guarda quién, cuándo y por qué | Oblig. | — |
| RF‑ASP‑047 | Con el período cerrado, solo lectura | Oblig. | — |
| RF‑ASP‑048 | La HE aprobada no pasa de la potencial | Oblig. | — |
| RF‑ASP‑072 | Convertir en horas extra la HE potencial de un día sin horas extra pedidas, desde «Ajustar jornada» | Oblig. | Camila Herrera, jue. 1 de octubre: potencial 00:12 sin pedir → «Convertir en horas extra» |
| RF‑ASP‑073 | Con horas extra ya pedidas para el día, «Ajustar jornada» muestra cuántas y su estado y no deja convertir otra vez | Import. | «02:00 h pedidas para este día · Pendiente» |

### 3.14 Reportes

Ocho pestañas, todo en pantalla antes de bajarlo, con los mismos filtros en el archivo. «**Exportar**» ofrece **Excel**, para trabajar los datos, y **PDF**, para imprimir o enviar: A4 horizontal con el logo de Souly, la empresa y su NIT, el título, las fechas y filtros usados, los títulos de columna repetidos en cada hoja y «Página n de N». El PDF se ve primero en una **vista previa**, hoja por hoja, y desde ahí se imprime o se descarga; con más de 40 hojas, la vista previa muestra las primeras 40 y sugiere filtrar. Los dos traen todas las filas, no solo la página que se ve: **Control** (una fila por colaborador y día; quien trabaja mañana y tarde muestra sus cuatro marcaciones: entrada, sale al descanso, vuelve y salida; si faltó una que se esperaba dice «No marcó»), **Marcaciones faltantes** (dice cuál: entrada, salida al descanso, vuelta del descanso o salida), **Atrasos** (por tramos: hasta 5, 6 a 15, 16 a 30 y más de 30 minutos), **Ausencias**, **Horas extra**, **Por cliente** (cuántas horas extra asume cada cliente; al tocar uno, el detalle por colaborador y día) y **Resultados por período** (lo que va a planilla, con lo que se descuenta por atrasos). Los cinco primeros se filtran por regional y fechas (últimos 7 días, últimos 30, un período o un rango).

**Ranking** es la primera pestaña. A la izquierda se elige una de ocho preguntas: quiénes toman más vacaciones, tienen más vacaciones sin tomar (a hoy, con su última vacación), faltan más sin permiso, tienen más bajas médicas, piden más permisos, llegan tarde más veces, hacen más horas de más y son más puntuales. A la derecha sale el promedio por colaborador de cada grupo (área, regional, sucursal, cargo, sexo, edad o antigüedad) y la lista, de más a menos. Tocar un grupo deja solo a sus colaboradores. Se filtra por período (los últimos 12, 6 o 3 meses, o un mes) y por esos mismos datos. El archivo agrega el puesto, el cargo y el sexo, y el PDF dice el promedio de cada grupo. No cuenta los días anteriores al ingreso, igual que Indicadores y el reporte Ausencias.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑139 | El Ranking responde quiénes son más o menos en vacaciones, faltas, bajas, permisos, atrasos, horas de más y puntualidad, con filtros demográficos, y se exporta | Oblig. | Cuenta igual que Indicadores |
| RF‑ASP‑049 | Los reportes de seguimiento calculan con CAL sobre un rango | Oblig. | — |
| RF‑ASP‑050 | Resultados por período lee EFE y el estado de cada regional | Oblig. | — |
| RF‑ASP‑132 | Los reportes se exportan en Excel y en PDF con las mismas filas y filtros | Oblig. | Las ocho pestañas |
| RF‑ASP‑134 | Un horario con descanso marcado (dos tramos) sale en una fila por día con sus cuatro marcaciones, en pantalla, Excel y PDF | Oblig. | 08:00 · 13:00 · 14:00 · 18:00 en una fila |
| RF‑ASP‑135 | El horario dice si se marca 4 o 2 veces al día, y las demás pantallas lo siguen | Oblig. | Con 2, ninguna ventana nombra el descanso |
| RF‑ASP‑133 | Los buscadores no distinguen tildes ni mayúsculas ni el orden de las palabras | Oblig. | «hernan» y «salazar hernán» encuentran a Hernán Salazar |
| RF‑ASP‑051 | Marcaciones faltantes excluye lo cubierto por permiso y lleva a Marcaciones | Import. | — |

### 3.15 Parámetros

Nueve pestañas: **Generales**, **Faltas**, **Atrasos**, **Horas extra**, **Recargo nocturno**, **Domingos**, **Feriados**, **Solicitudes** y **Planilla**. Los valores de fábrica son los observados en SALAR, salvo donde se dice. Lo que se cambia aparece en un aviso «Tienes N cambios sin guardar» con «Descartar» y «Guardar cambios».

- **Cada ajuste tiene un «?»** junto al título: al pasar el mouse (o con el teclado) abre un globo con **qué hace**, un **ejemplo** con nombre y horas completas, y **una fila por opción** con lo que pasa. La línea gris bajo el título dice qué es en una frase y no se esconde.
- **¿Se descuenta si le falta una marcación?** (interruptor, de fábrica prendido). Prendido aparece debajo **¿Cuánto se descuenta?**: Toda la falta (0,5 → 0,5, de fábrica), La mitad (0,5 → 0,25) o Un cuarto (0,5 → 0,125), las tres de SALAR. El 0,5 es el valor de falta que esa parte del día tiene en su horario. Apagado, a la marcación que falta se le pone la hora de su horario y no se descuenta.
- **Falta sin licencia** (faltar sin permiso): **1 día** en día hábil y **1 día** en domingo o feriado que le tocaba trabajar. El dominical ya no va aquí: se descuenta aparte, uno por semana como máximo (pestaña Domingos, BR‑ASP‑036). A quien tenía guardado 2 días le queda 1 más el dominical; a quien tenía menos de 2, el dominical le queda apagado. Lo decide cada empresa: no encontramos una ley que fije estos números, y el texto de ayuda no cita la ley hasta que el área legal confirme el artículo del dominical.
- **Cuánto vale un día de falta**: haber básico ÷ 30. Solo se lee; se cambia en Remuneración › Parámetros › Horas y faltas. Reemplaza a «¿De qué sueldo sale el descuento?», que se podía cambiar y no movía ninguna cuenta.
- **Generales**, en cuatro grupos. **Marcaciones**: tiempo mínimo entre dos y distancia máxima al marcar con el celular o la web (100 m de fábrica, una para todas las sucursales; más lejos, no deja marcar). **Tiempo trabajado**: de las marcaciones (de fábrica) o del horario, y si suman las vacaciones y permisos con goce (prendido, como SALAR). **Tope de horas por semana**: 48 h hombres y 40 h mujeres; avisa al crear o asignar un horario, no lo impide. **Revisión**: los días para revisar; cerrar antes avisa.
- **Horas extra de más que se pueden pedir** (de fábrica, 10 min): el margen para redondear lo pedido sobre lo marcado.
- **Tiempo mínimo para contar horas extra**: si se queda menos que esto después de su salida, no cuenta como hora extra, aunque la pida o se la aprueben. «Ya las trabajé» no deja pedir menos.
- **Horas extra**: junta el tiempo mínimo, el margen de más y «No procesar con horas extra pendientes». Debajo, **Cuánto se paga cada hora extra** (día normal, de noche, domingo y feriado): solo se lee; se cambia en Remuneración › Parámetros › Horas y faltas, con «Cambiar en Remuneración».
- **Atrasos**: en tres grupos. **Cada día**: si pasa los minutos de gracia de su horario, cuentan todos o solo los que pasaron. **Al sumar el mes**: la tolerancia del mes (15 min), si al pasarla se descuenta todo, y si las salidas anticipadas suman como atraso. **Cómo se descuenta**: proporcional al haber básico (de fábrica), convertir minutos en faltas (cada cuántos minutos y cuántos días) o monto fijo por minuto; y el coeficiente (BR‑ASP‑038).
- **Recargo nocturno**: además del tramo y el tope por día, **Lo que pasa del tope** se cuenta como hora extra normal (de fábrica) o de noche.
- **Domingos**: cómo se paga el domingo que le tocaba trabajar por su horario (como domingo, de fábrica, o como día normal) y cuándo se pierde el **dominical**: por falta sin licencia (prendido), por licencia sin goce (apagado) o por atrasos de la semana (apagado; al prenderlo pide el límite, 60 min). Si Remuneración descuenta 2 días por falta, un aviso dice que el dominical saldría dos veces.
- **Feriados**: si el feriado que cae en día de trabajo suma las horas de ese día (prendido). La lista de fechas sigue en Períodos y feriados.
- **Plazo para pedir permisos** (Solicitudes, apagado como en SALAR: se pide hasta que se cierre el período). Prendido: días de **anticipación** (0 de fábrica: el mismo día; no aplica a licencias, tampoco a nacimiento ni matrimonio) y días para pedirlo **después** de la fecha (7 de fábrica; 0 = no se puede). Si se pide anticipación, después de la fecha solo se piden licencias. Corregir una marcación no tiene plazo: va hasta el cierre del mes. A RR.HH. solo le avisa.
- **Aviso por muchas horas extra** (Horas extra): el tope del mes, 16 h, se lee de Remuneración › Horas y faltas. Suma las aprobadas y las pendientes del período. Avisa, no lo impide.
- **Máximo de días que se descuentan** (Faltas): el tope por período de las faltas sin licencia; 99 de fábrica, como SALAR. Las licencias sin goce y los dominicales van aparte.
- **Solo dentro de su horario** (Solicitudes, prendido): un permiso por horas cae entre la primera entrada y la última salida de ese día, con 2 min de margen. Un horario flexible no se revisa.
- **Fecha límite del período** (Solicitudes, apagada): cuántos días después de que termina el período se puede pedir y aprobar. Vale para permisos, correcciones, horas extra y trabajos por compensar. Al colaborador lo bloquea; a RR.HH. le avisa.
- **Redondeo** (Horas extra y Recargo nocturno, apagado): cada 5, 10, 15 o 30 min, hacia abajo, al más cercano o hacia arriba, por cada tramo del día. SALAR lo elige por horario; aquí es uno para toda la empresa.
- **Clasificaciones** de horas extra: la lista para decir de qué tipo son; es opcional al registrarlas. De fábrica vacía: no se pregunta (en SALAR solo está «No especificado»).
- **Documento de la solicitud** (Solicitudes): el título de los permisos y quién firma en todas, además del colaborador y Recursos Humanos.
- **Planilla**: qué columnas lleva el archivo «Resumen para planilla» y en qué orden. No cambia nada en Remuneración.
- **Aprobación**, una lista por tipo: Permisos, Vacaciones, Horas extra, Trabajos por compensar y Cambios de horario, cada una con «Su jefe inmediato», «RR.HH.» o «Su jefe y después RR.HH.».

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑052 | Lo que cambia vale desde el próximo procesamiento; lo cerrado no se mueve | Oblig. | — |
| RF‑ASP‑063 | Quién aprueba se elige por tipo de solicitud, con la opción de las dos aprobaciones | Oblig. | Horas extra: «Su jefe y después RR.HH.»; permisos: su jefe |
| RF‑ASP‑065 | La marca faltante se decide con un interruptor y, si se descuenta, cuánto | Oblig. | Apagado: «¿Cuánto se descuenta?» no aparece |
| RF‑ASP‑066 | Cada ajuste tiene un «?» con qué hace, un ejemplo y una fila por opción | Import. | 44 globos de ayuda |
| RF‑ASP‑080 | Horas extra, Domingos y Feriados tienen su propia pestaña | Oblig. | Nueve pestañas |
| RF‑ASP‑081 | Cuánto se paga cada hora se define solo en Remuneración; en Parámetros se lee y se llega con un botón | Oblig. | Cambiar × 3 por × 2 en Remuneración se ve al volver |
| RF‑ASP‑082 | Las horas extra aprobadas se separan en día normal, de noche, domingo y feriado | Oblig. | Los cuatro tipos suman las HE aprobadas |
| RF‑ASP‑083 | El dominical perdido se calcula por semana y va en su columna | Oblig. | Procesamiento, Revisar, Resultados y el resumen para planilla |
| RF‑ASP‑084 | Las horas de noche que pasan del tope del día se cuentan como hora extra | Import. | Tope 7 h, 8 h de noche: 7 con recargo y 1 extra |
| RF‑ASP‑085 | En Parámetros › Horas extra se prende el reparto con clientes y se lleva la lista, cada uno con la parte que asume normalmente | Oblig. | No deja guardar un cliente sin nombre, repetido o fuera de 1 a 100 % |
| RF‑ASP‑086 | Al registrar, proponer o convertir horas extra se elige quién las asume: la empresa, un cliente o compartido entre uno o varios | Oblig. | Con el reparto apagado, la pregunta no aparece |
| RF‑ASP‑087 | Quién asume se puede cambiar desde la solicitud, con confirmación e historial | Oblig. | También en las que pidió el colaborador |
| RF‑ASP‑088 | Reportes › Por cliente suma las horas que asume cada uno y las de la empresa, y se exporta con el detalle | Oblig. | Clientes + empresa = horas extra |
| RF‑ASP‑089 | El descuento por atrasos aplica la tolerancia del mes, las salidas anticipadas, el coeficiente y la forma elegida en Parámetros › Atrasos | Oblig. | 20 min con tolerancia 15: 20, o 5 si se descuenta solo lo que pasa |
| RF‑ASP‑090 | Lo que se descuenta por atrasos se ve en Procesamiento, Revisar, Resultados y el resumen para planilla, al lado de lo marcado | Oblig. | La misma cifra en los cuatro |
| RF‑ASP‑091 | Cambiar Parámetros no mueve un período cerrado | Oblig. | — |
| RF‑ASP‑092 | El tiempo trabajado sale de las marcaciones o del horario, y suma o no las vacaciones y permisos con goce | Oblig. | Vacación de un día de 8 h: 8 h, o 0 apagado |
| RF‑ASP‑093 | Un horario que pasa el tope semanal avisa al crearlo y al asignarlo, según el sexo de la ficha | Import. | 48 h: avisa solo para mujeres. Sin sexo en la ficha, no avisa |
| RF‑ASP‑094 | Cerrar antes del plazo de revisión avisa y deja cerrar | Import. | Procesado hoy, plazo 1 día: avisa hasta mañana |
| RF‑ASP‑095 | El marcador del celular y la web no deja marcar más lejos que la distancia de Parámetros | Oblig. | 100 m de fábrica: a 640 m dice «Está fuera de su lugar» |
| RF‑ASP‑096 | El valor del día de falta se lee de Remuneración | Oblig. | — |
| RF‑ASP‑097 | Con «Limitar cuándo se piden» prendido, el colaborador pide permisos dentro del plazo | Oblig. | Anticipación 2: ni hoy ni mañana. Las licencias, sin anticipación y hasta 7 días después |
| RF‑ASP‑098 | RR.HH. puede registrar un permiso fuera de plazo, con un aviso | Import. | La confirmación dice «está fuera de plazo» |
| RF‑ASP‑099 | Al registrar, proponer, convertir o aprobar horas extra, avisa si el período pasa el tope de Remuneración | Import. | Tope 16 h: con 17 h avisa y deja seguir |
| RF‑ASP‑100 | Las faltas sin licencia de un período no descuentan más que el máximo | Oblig. | 12 faltas con tope 10: 10 días |
| RF‑ASP‑101 | Un permiso por horas cae dentro del horario de ese día, con el margen | Oblig. | Horario 08:00–16:00: 07:58 sí, 07:57 no |
| RF‑ASP‑102 | Con «Permisos por hora» apagado, el celular solo ofrece el día completo | Oblig. | — |
| RF‑ASP‑103 | Pasada la fecha límite del período, el colaborador no puede pedir; a RR.HH. le avisa | Oblig. | Fin 30/11, límite 3 días: el 4/12 ya no |
| RF‑ASP‑104 | Aprobar pasada la fecha límite avisa y deja aprobar | Import. | — |
| RF‑ASP‑105 | Las horas extra y el recargo nocturno se redondean según Parámetros | Oblig. | 1 h 50 min cada 15 hacia abajo: 1 h 45 min |
| RF‑ASP‑106 | Las horas extra se pueden clasificar al registrarlas | Import. | Se ve en el detalle |
| RF‑ASP‑136 | «Por aprobar» se filtra con botones por tipo y por lo que ya pasó el plazo, con cuántas hay de cada uno | Import. | «Más de 3 días esperando»: el plazo sale de Parámetros |
| RF‑ASP‑107 | Al abrir cualquier solicitud se ve su documento formal, que se imprime o descarga en PDF | Import. | A4 en blanco, con el logo de Souly, la empresa, el número, los datos del trabajador, lo que pide, su estado y tres firmas. Al lado, qué pasa si se aprueba, el historial y los botones para responder |
| RF‑ASP‑108 | El resumen para planilla lleva solo las columnas elegidas, en su orden | Oblig. | — |

### 3.16 Períodos y feriados

Dos pestañas.

- **Períodos**: a la izquierda, los años (el más nuevo arriba), separados por una línea fina; cada año se pliega y, plegado, dice «N por cerrar» o «Cerrado». Dentro, cada mes con una viñeta y, solo si le falta, «1 de 3» (regionales cerradas). Los meses cerrados más viejos se juntan en «+ N meses cerrados». El mes elegido va con fondo verde suave. A la derecha, sus regionales con buscador y el filtro «Todos los estados».
- **Feriados**: **una sola tabla** con la barra de siempre —buscador, «Todos los tipos» (Todos los años / Ocasionales), «Todos los alcances» (Nacional / Solo una regional), el año y «+ Nuevo feriado»—, 10 por página, ordenada por fecha. Abre en el año actual y en la página del próximo feriado; lo que ya pasó lleva la cajita de fecha en gris.
- **Eliminar un feriado de todos los años** pregunta: «Solo en 2026» (los demás años lo siguen teniendo) o «Desde 2026 en adelante» (los años anteriores lo conservan). Nunca se borra hacia atrás.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑053 | Un feriado departamental vale solo en su regional | Oblig. | Aniversario de Santa Cruz: solo Oriente |
| RF‑ASP‑067 | Los feriados se ven en una tabla con filtros y 10 por página, abierta en la página del próximo | Import. | 2026 abre en «11–14 de 14» (Navidad) |
| RF‑ASP‑068 | Eliminar un feriado de todos los años pregunta «Solo en este año» o «Desde este año en adelante» | Oblig. | Año Nuevo solo en 2026: 2025 y 2027 lo siguen teniendo |
| RF‑ASP‑069 | Los años de Períodos se separan con una línea y los meses solo dicen lo que falta | Deseable | Octubre cerrado: solo el nombre |

### Para El colaborador

Con Asistencia Pro elegida, lo que el colaborador ve en Mi espacio —teléfono y web— usa Pro. Las pantallas son las de siempre, copiadas y conectadas a Pro; lo nuevo es lo que Pro trae.

### 3.17 Marcar

En el Inicio, la franja «Hoy» con el turno (una o dos jornadas) y un botón con **la marca que sigue**: «Entrada», «Salida de la mañana», «Entrada de la tarde», «Salida». En Mi asistencia, la tarjeta de hoy con una etiqueta del momento («Mañana · 08:00 a 12:00», «Almuerzo · vuelve a las 13:00», «Día completo»), el reloj y el mismo botón. Un toque abre **la terminal**, que se ve como el biométrico de la pared, **en reposo**, con la cámara apagada, y primero busca su ubicación con un **radar** que late. Después muestra el círculo de su sucursal y, con un punto azul, dónde está la persona: «Está en su lugar · a 20 m», y si llega a tiempo o tarde. Lejos, sin permiso o sin ubicación no se puede marcar, y dice qué hacer. Si el equipo no da una ubicación exacta (pasa en muchas computadoras), puede marcar y RR.HH. la revisa. En un día remoto vale cualquier lugar. Recién al tocar «Marcar entrada» se enciende la cámara: el colaborador decide cuándo.

- **Lee** (luz azul): «Leyendo… Quédese quieto un segundo». Con la «×» cancela y no se marca nada.
- **Reconoce** (verde): qué se registró, la hora en grande, la despedida con su nombre y, abajo, su turno y cómo le fue («5 min antes», «12 min tarde», «Completa»); después «Listo». Todo en el mismo equipo: no hay otra pantalla después.
- **No reconoce** (rojo): «Busque más luz y pruebe otra vez», con «Intentar otra vez». No se marca nada.
- **La primera vez**, en el mismo equipo: dice «Primero registraremos su rostro. Es solo esta vez. Se toma tres fotos y después marca su entrada»; acepta el uso de su rostro, se acomoda con calma y toca «Tomar foto» en cada una (derecha, izquierda y frente). Al final ve las tres y elige «Usar estas fotos» o «Tomarlas de nuevo»; después vuelve al reposo para marcar. Nada se toma por tiempo.

En la web el equipo se ve acostado, con la cámara a la izquierda.

**Qué dice la terminal según la ubicación**

| Situación | Qué ve | ¿Marca? |
| --- | --- | --- |
| Buscando | Radar azul · «Buscando su ubicación…» | Todavía no |
| El navegador pregunta | «Necesitamos su ubicación · Toque «Permitir» en el aviso del navegador» | Todavía no |
| Dentro de la distancia | Círculo verde · «Está en su lugar · (sucursal) · a 20 m» | Sí |
| Más lejos | Rojo · «Está fuera de su lugar · A 640 m de (sucursal) · se puede hasta 100 m» | No; «Volver a intentar» |
| Ubicación aproximada | Ámbar · «Este equipo no da su ubicación exacta. Puede marcar y RR.HH. la revisará» | Sí, queda «Por revisar» |
| No dio permiso | Ámbar · «No podemos ver su ubicación · Actívela en los permisos del navegador» | No |
| El celular no la encuentra | Ámbar · «No encontramos su ubicación · Encienda la ubicación de su equipo» | No |
| La computadora no la encuentra | Igual que la aproximada | Sí, queda «Por revisar» |
| Trabajo remoto aprobado | «Hoy trabaja en remoto · Puede marcar desde cualquier lugar» | Sí |
| Su sucursal no tiene punto | La hora y «Va a marcar su entrada» | Sí |

**Avisos del rostro**: sin registrar, «Primero registraremos su rostro»; si RR.HH. lo rechazó, «RR.HH. no aprobó su rostro» con el motivo; si espera la revisión y la empresa eligió que no marque, «RR.HH. todavía revisa su rostro».

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑142 | La primera vez, antes de marcar: consentimiento y tres tomas del rostro, dentro de la misma terminal; después sigue con su marca | Oblig. | «Primero registraremos su rostro» |
| RF‑ASP‑143 | Un día de trabajo remoto aprobado se marca desde cualquier lugar, con el rostro | Oblig. | «Hoy trabaja en remoto» |
| RF‑ASP‑054 | El botón nombra la marca que sigue según las jornadas del día | Oblig. | Con dos jornadas y dos marcas: «Entrada de la tarde» |
| RF‑ASP‑148 | La cámara no se enciende hasta que el colaborador toca «Marcar…» | Oblig. | Abrir la terminal no pide permiso de cámara; cancelar no marca |
| RF‑ASP‑149 | Si no lo reconoce, no se marca y puede intentar otra vez | Oblig. | «No reconocido» en rojo, con «Intentar otra vez» |
| RF‑ASP‑150 | Las fotos del registro las toma el colaborador, una por una, y las revisa antes de enviarlas | Oblig. | Sin tocar «Tomar foto» no se toma ninguna |
| RF‑ASP‑151 | Antes de marcar con el celular o la web se busca la ubicación real y se dice el resultado | Oblig. | Radar; «Está en su lugar · Sucursal Sopocachi · a 33 m» |
| RF‑ASP‑152 | Si el equipo no da una ubicación exacta, se puede marcar y la marca queda «Por revisar» | Oblig. | Computadora con error de 3 km: marca, y RR.HH. dice «Sí estaba en su lugar» o la anula |
| RF‑ASP‑153 | Cada marca de la app guarda desde dónde se hizo | Oblig. | «Ver dónde marcó»: mapa, distancia y margen de error |
| RF‑ASP‑157 | Al marcar se reconoce en cuál de sus sucursales está, y la marca lo guarda | Oblig. | «A 45 m de Casa Matriz Equipetrol» en Registro de marcaciones |
| RF‑ASP‑161 | Con el trabajo remoto aprobado o sin el punto de su sucursal, no se exige la ubicación | Oblig. | Marca sin comprobar la distancia |
| RF‑ASP‑162 | La persona tiene que dar el permiso de ubicación para marcar cuando se le exige | Oblig. | Bloqueado: «No podemos ver su ubicación» y no marca |

### 3.18 Su semana y su mes

«Esta semana» con un punto por día y un resumen (trabajadas, días a tiempo, horas extra aprobadas). Tocar un día que pasó muestra sus marcas por jornada, con cuánto antes o después; uno que viene, el horario que le toca, el chip «Cambio de horario aprobado» si lo hay y «Pedir otro horario para ese día». «Ver el mes» pinta el calendario por cómo le fue cada día.

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑055 | Un día que viene dice qué le toca | Oblig. | Jueves: Mañana 08:00–12:00, Tarde 13:00–17:30 |

### 3.19 Pedir

Desde el «+» de Mi asistencia y desde «¿Qué necesita?»: horas extra, cambio de horario, trabajo por compensar (con su saldo) y corregir una marcación; vacación y permiso con las pantallas de siempre. Lo pedido aparece en Mis solicitudes con su estado y se puede cancelar mientras está pendiente.

**Horas extra** tiene dos opciones: **Me voy a quedar** (hoy o después, con desde y hasta) y **Ya las trabajé** (su jefe se lo pidió y no se cargó antes): elige el día, ve «Su salida era 17:30 · marcó 18:45» y «Serían 1 h 15 min»; las horas salen de su marca. Se puede mientras el mes no esté cerrado. Si el jefe le **propone** horas extra, se abre «Juan le propone horas extra» con el día y el horario, y «No puedo» o «Acepto».

**Trabajo remoto**: elige los días y el motivo es opcional. Es un permiso «Trabajo asignado fuera de la oficina» que no justifica el día: solo quita la revisión del lugar.

**Por aprobar** (solo quien tiene gente a cargo): en Zona HR y en Mis solicitudes, lo que pidió su equipo, primero lo que más espera. Cada una dice qué pasa si la aprueba.

**Una línea de horas extra en el Inicio** (como mucho una): primero «Juan le propone horas extra el 17 de diciembre · Ver»; si no hay, «Ayer marcó su salida a las 18:45. Si fueron horas extra, pídalas antes del cierre · Pedirlas» (15 minutos o más después de su salida, sin nada pedido para ese día).

| Código | Requisito | Prioridad | Criterio |
| --- | --- | --- | --- |
| RF‑ASP‑144 | Pedir trabajo remoto, por días sueltos o seguidos | Oblig. | Dos días sueltos: dos solicitudes |
| RF‑ASP‑145 | El jefe aprueba o rechaza lo de su equipo desde su celular o su web | Oblig. | Rechazar pide motivo; solo ve lo que le toca según Parámetros › Solicitudes |
| RF‑ASP‑146 | El jefe propone horas extra a varias personas de su equipo a la vez | Oblig. | Una propuesta por persona; cada una acepta o no |
| RF‑ASP‑147 | El saldo de vacaciones es el mismo en el Inicio, el formulario y Zona HR, y no se puede pedir un día ya pedido | Oblig. | El día sale marcado y no se deja elegir |
| RF‑ASP‑056 | Corregir una marcación es un permiso «Olvido de marcación» | Oblig. | — |
| RF‑ASP‑057 | El permiso suma «Compensación de horas» con el saldo | Oblig. | — |
| RF‑ASP‑058 | Mis solicitudes muestra lo pedido en Pro y deja cancelar lo pendiente | Oblig. | — |
| RF‑ASP‑071 | El Inicio avisa en una línea la propuesta del jefe o las horas de ayer sin pedir | Import. | Marcó 18:45 con salida 17:30 → «Pedirlas» |

## 04 · Reglas de negocio

*Las condiciones que el sistema cumple siempre, en el orden de la cadena: se planifica, se marca, se calcula, se justifica, se revisa y se cierra. Cada una dice de dónde viene: la sección del informe de SALAR o «Nueva».*

### Para Recursos Humanos

Las condiciones del módulo por tema.

### La programación

*Qué tiene que trabajar cada colaborador cada día*

#### 4.1 · BR-ASP-001 · Qué horario manda un día

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-001
- **Grupo:** La programación
- **Qué gobierna:** Programación
- **Antes:** SALAR · Programación
- **Estado:** Borrador

*Descripción general*

El horario de un día sale, en este orden: un **cambio de horario aprobado**, una **reprogramación** de RR.HH., el **horario individual** y el **horario del grupo** vigente en esa fecha.

**2. Escenarios ágiles de ejecución**

*Un cambio aprobado manda sobre el grupo*

- **Dado que** Carlos está en Administrativos Occidente (Administrativo 48 h)
- **Cuando** le aprueban un cambio a Comercial 40 h para el jueves 17
- **Entonces** ese jueves su programación y su cálculo usan Comercial 40 h

**3. Condiciones y excepciones**

- Un día reprogramado como libre no tiene jornadas: no hay falta.

#### 4.2 · BR-ASP-002 · La asignación de un grupo vale desde una fecha

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-002
- **Grupo:** La programación
- **Qué gobierna:** Grupos
- **Antes:** SALAR · Grupos
- **Estado:** Borrador

*Descripción general*

Cambiar el horario de un grupo agrega una asignación con su fecha de inicio; la anterior termina el día antes. Los períodos pasados siguen leyendo el horario de su momento.

**2. Escenarios ágiles de ejecución**

*Un cambio a mitad de año*

- **Dado que** un grupo tiene Administrativo 48 h desde el 01/01
- **Cuando** se le asigna Comercial 40 h desde el 01/12
- **Entonces** octubre se procesa con el administrativo y diciembre con el comercial

**3. Condiciones y excepciones**

- La asignación anterior no se borra: queda en el historial del grupo con su fecha de fin.

#### 4.3 · BR-ASP-003 · Un turno puede cruzar la medianoche

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-003
- **Grupo:** La programación
- **Qué gobierna:** Horarios
- **Antes:** SALAR · Horarios
- **Estado:** Borrador

*Descripción general*

Una jornada cuyo fin es menor o igual que su inicio termina al día siguiente. Sus marcaciones de la madrugada son de la víspera.

**2. Escenarios ágiles de ejecución**

*Turno noche*

- **Dado que** el turno noche va de 22:00 a 06:00
- **Cuando** alguien entra el lunes a las 21:55 y sale el martes a las 06:02
- **Entonces** la jornada es la del lunes, sin atraso ni abandono

**3. Condiciones y excepciones**

- El recargo nocturno se calcula sobre ese tramo (BR‑ASP‑012).

#### 4.4 · BR-ASP-004 · Un horario no se borra

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-004
- **Grupo:** La programación
- **Qué gobierna:** Horarios
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

Un horario se desactiva: deja de ofrecerse, pero los períodos que ya lo usaron lo siguen leyendo.

**2. Escenarios ágiles de ejecución**

*Desactivar un horario usado*

- **Dado que** un horario se usó en octubre
- **Cuando** RR.HH. lo desactiva
- **Entonces** no se ofrece para asignar y la revisión de octubre sigue mostrándolo

**3. Condiciones y excepciones**

- Un horario restringido existe y se asigna, pero no se ofrece en los cambios de horario.

### La marcación

*Cómo entra un momento y qué hace que cuente*

#### 4.5 · BR-ASP-005 · Cuatro caminos, una sola lista

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-005
- **Grupo:** La marcación
- **Qué gobierna:** Marcaciones
- **Antes:** SALAR · Marcaciones
- **Estado:** Borrador

*Descripción general*

Las marcaciones llegan por el biométrico (Automático), el marcador virtual (App), el registro manual (Manual) o un Excel (Excel). Todas quedan en la misma lista y valen igual para el motor.

**2. Escenarios ágiles de ejecución**

*Marca desde la app*

- **Dado que** Carlos marca su entrada desde el teléfono
- **Cuando** RR.HH. abre Marcaciones
- **Entonces** la ve con origen «App» y el marcador virtual de Occidente

**3. Condiciones y excepciones**

- La hora la pone el servidor, al segundo.
- Una marca de la app guarda además la latitud, la longitud, el margen de error, a cuántos metros estaba y de qué sucursal.

#### 4.6 · BR-ASP-006 · Una marcación no se borra: se anula

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-006
- **Grupo:** La marcación
- **Qué gobierna:** Marcaciones
- **Antes:** SALAR · Marcaciones
- **Estado:** Borrador

*Descripción general*

Anular pide motivo y confirmación. La anulada sigue en la lista con su motivo y quién la anuló, no cuenta para el motor y se puede restaurar.

**2. Escenarios ágiles de ejecución**

*Marcó dos veces por otra persona*

- **Dado que** alguien marcó por un compañero
- **Cuando** RR.HH. anula esa marcación con el motivo
- **Entonces** queda «Anulada», el motor la ignora al volver a procesar y el historial explica el cambio

**3. Condiciones y excepciones**

- En un período cerrado no se anula ni se restaura (BR‑ASP‑027).

#### 4.7 · BR-ASP-007 · Las marcaciones duplicadas no cuentan

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-007
- **Grupo:** La marcación
- **Qué gobierna:** Motor
- **Antes:** SALAR · Parámetros generales
- **Estado:** Borrador

*Descripción general*

Una marcación a menos de 3 minutos (parámetro «minutos entre marcaciones») de la anterior que quedó se ignora.

**2. Escenarios ágiles de ejecución**

*Dos toques seguidos*

- **Dado que** alguien marca a las 07:58:10 y otra vez a las 07:59:40
- **Cuando** se procesa el día
- **Entonces** solo cuenta la de las 07:58:10

**3. Condiciones y excepciones**

- El parámetro se cambia en Parámetros › Generales.

#### 4.8 · BR-ASP-008 · El Excel se revisa antes de importar

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-008
- **Grupo:** La marcación
- **Qué gobierna:** Marcaciones
- **Antes:** SALAR · Carga de marcaciones
- **Estado:** Borrador

*Descripción general*

La carga muestra cada fila con su resultado (se importa o por qué no) antes de confirmar. Solo entran las filas válidas.

**2. Escenarios ágiles de ejecución**

*Un código que no existe*

- **Dado que** el Excel trae una fila con un código de colaborador desconocido
- **Cuando** se revisa la carga
- **Entonces** esa fila se marca y no se importa; las demás sí

**3. Condiciones y excepciones**

- Tampoco se importan las fechas futuras ni las de un período cerrado.

### El cálculo de la jornada

*Lo que hace el motor con lo programado y lo efectivo*

#### 4.9 · BR-ASP-009 · La marcación más cercana a cada hora

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-009
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Informe §8, verificado con datos reales
- **Estado:** Borrador

*Descripción general*

Cada entrada y cada salida programada busca, dentro de su ventana, la marcación más cercana. Los pares se asignan del más cercano al más lejano y cada marcación se usa una sola vez; dentro de una jornada la entrada va antes que la salida.

**2. Escenarios ágiles de ejecución**

*Dos jornadas, cuatro marcas*

- **Dado que** el horario es 08:00–12:00 y 13:00–17:30
- **Cuando** marca 07:49:19, 12:01:21, 13:01:45 y 17:42:20
- **Entonces** la salida de la mañana es 12:01:21 (no se la queda la entrada de la tarde) y la tarde tiene atraso 01:45 y HE 00:12

**3. Condiciones y excepciones**

- La ventana es de 180 minutos antes y después; la última salida del día busca hasta 300 después.

#### 4.10 · BR-ASP-010 · Atraso y abandono al segundo, con tolerancia

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-010
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Parámetros de atrasos
- **Estado:** Borrador

*Descripción general*

El atraso es lo que la entrada pasó del inicio y el abandono, lo que la salida se adelantó al fin, en segundos. Dentro de la tolerancia del horario no cuenta; si se pasa, cuenta todo o solo el exceso, según el parámetro «la tolerancia cuenta».

**2. Escenarios ágiles de ejecución**

*Salió antes*

- **Dado que** la jornada termina a las 12:00
- **Cuando** marca su salida a las 11:53:26
- **Entonces** el abandono es 06:34

**3. Condiciones y excepciones**

- Comercial 40 h tiene 5 minutos de tolerancia de atraso.

#### 4.11 · BR-ASP-011 · La HE potencial

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-011
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Informe §8, verificado con datos reales
- **Estado:** Borrador

*Descripción general*

La HE potencial suma los minutos completos que llegó antes y que se quedó después, menos el tiempo muerto del horario: ⌊(inicio − entrada − tm)/60⌋ + ⌊(salida − fin − tm)/60⌋. No se paga sola: hace falta una solicitud aprobada.

**2. Escenarios ágiles de ejecución**

*Sábado largo*

- **Dado que** el sábado es de 08:00 a 13:30
- **Cuando** marca 06:49:56 y 17:29:08
- **Entonces** la HE potencial es 05:09

**3. Condiciones y excepciones**

- El tiempo muerto de entrada y de salida es de la cabecera del horario.

#### 4.12 · BR-ASP-012 · Recargo nocturno

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-012
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Parámetros de recargo nocturno
- **Estado:** Borrador

*Descripción general*

En los horarios que lo llevan, se suman los minutos de noche (de fábrica, 20:00 a 06:00) trabajados **dentro de su horario**, con un límite de horas por día. Los que pasan del límite se cuentan como hora extra, normal o de noche según Parámetros.

**2. Escenarios ágiles de ejecución**

*Turno noche completo*

- **Dado que** el turno noche lleva recargo
- **Cuando** trabaja de 22:00 a 06:00
- **Entonces** suma 8 horas de recargo nocturno

**3. Condiciones y excepciones**

- Las horas de noche fuera de su horario no suman aquí: son hora extra de noche, que ya se paga con el recargo incluido.
- Se apaga para toda la empresa en Parámetros › Recargo nocturno.

#### 4.13 · BR-ASP-013 · Sin marcas es falta; con una, se corrige

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-013
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Parámetros generales
- **Estado:** Borrador

*Descripción general*

Cada **tramo** se mira por separado. **Sin ninguna marca** en un tramo, suma siempre su valor de falta (0,5 = medio día; 1 = un día). **Con una sola marca** (la entrada sin la salida, o al revés) el tramo queda **«Falta una marca»** en la revisión, para corregirlo antes del cierre. Si nadie lo corrige, decide Parámetros › «¿Se descuenta si le falta una marcación?»: prendido, se descuenta **toda la falta** (de fábrica, como SALAR), **la mitad** o **un cuarto**; apagado, a la marca que falta se le pone la hora de su horario y no se descuenta.

**2. Escenarios ágiles de ejecución**

*No marcó al irse*

- **Dado que** la tarde de Ana es de 14:00 a 18:00 y vale medio día
- **Cuando** marca 09:00, 13:00 y 14:00, y nadie lo corrige antes del cierre
- **Entonces** con lo de fábrica se le descuenta medio día; con «La mitad», un cuarto de día; con el interruptor apagado, su salida se toma a las 18:00 y no se descuenta nada

*No marcó nada en la tarde*

- **Dado que** la tarde vale medio día
- **Cuando** no marca ni la entrada ni la salida de la tarde
- **Entonces** se descuenta medio día, sin importar el interruptor

**3. Condiciones y excepciones**

- Un permiso o una vacación aprobados la justifican (BR‑ASP‑016).
- Lo guardado antes de la versión 1.1 se respeta: «media falta» y «cuarto de falta» siguen; «solo atraso» pasa a interruptor apagado.

#### 4.14 · BR-ASP-014 · Feriados

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-014
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** SALAR · Feriados
- **Estado:** Borrador

*Descripción general*

Un feriado no tiene jornadas, salvo en los horarios que «programan feriados». Un feriado departamental vale solo en su regional.

**2. Escenarios ágiles de ejecución**

*Aniversario de Santa Cruz*

- **Dado que** el 24 de septiembre es feriado solo en Oriente
- **Cuando** se procesa septiembre
- **Entonces** en Oriente ese día no hay jornada y en Occidente sí

**3. Condiciones y excepciones**

- Los fijos se repiten cada año; los ocasionales tienen su fecha.
- Si cae en su día de trabajo, suma las horas de ese día como trabajadas (se apaga en Parámetros › Feriados). Nunca es falta.
- Un feriado fijo vale desde el año en que se creó. Se puede quitar **solo de un año** (queda como excepción de ese año) o **desde un año en adelante** (los anteriores lo conservan). Nunca se borra hacia atrás: los meses ya procesados no cambian.

#### 4.15 · BR-ASP-015 · El motor da siempre lo mismo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-015
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Motor
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

Mismas marcaciones, mismo horario y mismos parámetros dan el mismo resultado. Por eso se puede volver a procesar cuantas veces haga falta.

**2. Escenarios ágiles de ejecución**

*Volver a procesar*

- **Dado que** un período está en revisión
- **Cuando** se vuelve a procesar sin cambios
- **Entonces** los resultados CAL son los mismos

**3. Condiciones y excepciones**

- Los cinco casos reales del informe se prueban con `node herramientas/probar-motor-pro.mjs`.

### Las solicitudes

*Lo que justifica, se paga o cambia la programación*

#### 4.16 · BR-ASP-016 · Lo aprobado justifica al procesar

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-016
- **Grupo:** Las solicitudes
- **Qué gobierna:** Motor
- **Antes:** SALAR · Informe §6
- **Estado:** Borrador

*Descripción general*

Un permiso con goce o una vacación aprobados dejan en cero la falta, el atraso y el abandono de lo que cubren; la revisión rotula el día («Vacación», el motivo). Un permiso sin goce mantiene la falta (falta con licencia) y borra el atraso y el abandono.

**2. Escenarios ágiles de ejecución**

*Vacación aprobada*

- **Dado que** alguien tiene una vacación aprobada del 21 al 23
- **Cuando** se procesa el período
- **Entonces** esos días no suman falta y en la revisión dicen «Vacación»

**3. Condiciones y excepciones**

- Lo pendiente no justifica: el procesamiento avisa cuántas quedan.

#### 4.17 · BR-ASP-017 · Un solo modelo de solicitud

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-017
- **Grupo:** Las solicitudes
- **Qué gobierna:** Solicitudes
- **Antes:** SALAR · mejora propuesta en el informe (Fase 3)
- **Estado:** Borrador

*Descripción general*

Los cinco tipos usan los mismos estados (Pendiente, Aprobado, Rechazado, Anulado) y la misma forma de decidir, con motivo y con historial. Quien registra con permiso puede enviar a aprobación o aprobar directamente.

**2. Escenarios ágiles de ejecución**

*Rechazar*

- **Dado que** hay una solicitud pendiente
- **Cuando** RR.HH. la rechaza
- **Entonces** tiene que escribir el motivo y el colaborador lo ve en Mis solicitudes

**3. Condiciones y excepciones**

- Quién aprueba (su jefe o RR.HH.) se elige en Parámetros › Solicitudes.

#### 4.18 · BR-ASP-018 · Lo que no se puede pedir

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-018
- **Grupo:** Las solicitudes
- **Qué gobierna:** Solicitudes
- **Antes:** SALAR · Permisos y vacaciones
- **Estado:** Borrador

*Descripción general*

No se guarda una solicitud que se cruce con otra viva (permiso o vacación), que caiga en un período cerrado, a la que le falte un adjunto obligatorio o que no tenga saldo.

**2. Escenarios ágiles de ejecución**

*Baja médica sin certificado*

- **Dado que** el motivo «Baja médica (CNS)» pide adjunto
- **Cuando** RR.HH. registra el permiso sin adjunto
- **Entonces** la ventana lo avisa y no se guarda

**3. Condiciones y excepciones**

- Un motivo con días máximos (matrimonio, duelo, nacimiento: 3) no se pide por más.

#### 4.19 · BR-ASP-019 · Las HE se pagan con respaldo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-019
- **Grupo:** Las solicitudes
- **Qué gobierna:** Horas extra
- **Antes:** SALAR · Horas extra
- **Estado:** Borrador

*Descripción general*

Una hora extra es un acuerdo entre la persona y su jefe. Se pide y se aprueba (o se propone y se acepta) antes, o se pide después de trabajarla mientras el mes esté abierto. Al registrarla después, el sistema sugiere lo que muestran las marcaciones de ese día y lo efectivo no pasa de lo sugerido más el margen (10 minutos). Lo mismo vale al **convertir** la HE potencial desde la revisión. Al procesar se paga **lo menor** entre lo aprobado y lo que respaldan las marcaciones.

**2. Escenarios ágiles de ejecución**

*Pide más de lo que marcó*

- **Dado que** las marcaciones respaldan 00:31
- **Cuando** se piden 02:00
- **Entonces** no se puede guardar más de 00:41

*Acordaron más de lo que se quedó*

- **Dado que** se aprobaron 2 h
- **Cuando** marca su salida 1 h 30 min después de su hora
- **Entonces** se paga 1 h 30 min

**3. Condiciones y excepciones**

- Cuánto se paga cada tipo de hora extra es de Remuneración (BR‑ASP‑035).
- Desde la revisión, RR.HH. convierte la HE potencial de un día en una solicitud con las mismas reglas que «Ya las trabajó»: tope en la potencial más el margen, un solo pedido vivo por día.

#### 4.20 · BR-ASP-020 · Con HE pendientes no se procesa

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-020
- **Grupo:** Las solicitudes
- **Qué gobierna:** Procesamiento
- **Antes:** SALAR · Procesamiento
- **Estado:** Borrador

*Descripción general*

Si en el período y la regional hay solicitudes de horas extra pendientes, la ventana de procesar lo dice y el botón lleva a Por aprobar en vez de procesar.

**2. Escenarios ágiles de ejecución**

*Diciembre en Oriente*

- **Dado que** Diciembre 2026 · Oriente tiene 2 HE pendientes
- **Cuando** RR.HH. toca «Procesar»
- **Entonces** ve «2 solicitudes de horas extra sin aprobar» y «Ir a Por aprobar»

**3. Condiciones y excepciones**

- Se desactiva en Parámetros › Solicitudes («Bloquear con HE pendientes»).

#### 4.21 · BR-ASP-021 · Vacaciones por gestión

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-021
- **Grupo:** Las solicitudes
- **Qué gobierna:** Vacaciones
- **Antes:** Ley General del Trabajo, art. 44 · DS 17288
- **Estado:** Borrador

*Descripción general*

Cada año cumplido desde el ingreso da 15 días (1 a 4 años), 20 (5 a 9) o 30 (10 o más). Se cuentan días hábiles, sin domingos ni feriados, y se gasta primero la gestión más vieja.

**2. Escenarios ágiles de ejecución**

*Seis años de antigüedad*

- **Dado que** alguien cumplió 6 años
- **Cuando** se abre su kárdex
- **Entonces** sus gestiones suman 15 × 4 + 20 × 2 días, menos lo tomado

**3. Condiciones y excepciones**

- Lo pendiente se muestra aparte y no descuenta hasta aprobarse.

#### 4.22 · BR-ASP-022 · Compensar horas

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-022
- **Grupo:** Las solicitudes
- **Qué gobierna:** Trabajos por compensar
- **Antes:** SALAR · Trabajos por compensar
- **Estado:** Borrador

*Descripción general*

Un trabajo por compensar aprobado suma al saldo sus horas × el coeficiente del día (regular, domingo o feriado). El saldo se usa con un permiso de motivo «Compensación de horas»: por hora, las horas del permiso; por día, 8 horas por día.

**2. Escenarios ágiles de ejecución**

*Cuatro horas un domingo*

- **Dado que** el coeficiente de domingo es 1,5
- **Cuando** se aprueban 4 horas trabajadas un domingo
- **Entonces** el saldo sube 6 horas

**3. Condiciones y excepciones**

- Se registran después de trabajarse, no antes.

#### 4.23 · BR-ASP-023 · Cambio de horario

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-023
- **Grupo:** Las solicitudes
- **Qué gobierna:** Cambios de horario
- **Antes:** SALAR · Cambios de horario
- **Estado:** Borrador

*Descripción general*

Un cambio aprobado reemplaza la programación de esa fecha. Solo se ofrecen horarios activos y no restringidos. Desde el teléfono no se pide dos veces para el mismo día.

**2. Escenarios ágiles de ejecución**

*Pide trabajar el jueves con el comercial*

- **Dado que** Carlos pide Comercial 40 h para el jueves 17
- **Cuando** RR.HH. lo aprueba
- **Entonces** Programación muestra Comercial 40 h ese día y su teléfono, «Cambio de horario aprobado»

**3. Condiciones y excepciones**

- La reprogramación de RR.HH. no pasa por aprobación (Programación).

### La revisión y el cierre

*Lo que va a planilla*

#### 4.24 · BR-ASP-024 · CAL no se toca, EFE se ajusta con motivo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-024
- **Grupo:** La revisión y el cierre
- **Qué gobierna:** Revisión
- **Antes:** SALAR · Informe §8
- **Estado:** Borrador

*Descripción general*

Al procesar, EFE nace igual a CAL. RR.HH. ajusta EFE (faltas, atraso, abandono, HE aprobadas) con motivo y confirmación; el ajuste se pinta en azul y guarda quién, cuándo y por qué. CAL queda siempre como respaldo.

**2. Escenarios ágiles de ejecución**

*Presentó certificado médico*

- **Dado que** una jornada tiene falta 0,5 en CAL
- **Cuando** RR.HH. pone 0 en EFE con el motivo «Presentó certificado médico»
- **Entonces** la planilla lleva 0, la revisión muestra CAL 0,5 al lado y la cifra «Ajustes» sube

**3. Condiciones y excepciones**

- Sin motivo no se guarda el ajuste.

#### 4.25 · BR-ASP-025 · Volver a procesar conserva los ajustes

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-025
- **Grupo:** La revisión y el cierre
- **Qué gobierna:** Procesamiento
- **Antes:** SALAR · Procesamiento
- **Estado:** Borrador

*Descripción general*

Procesar de nuevo recalcula CAL con lo que haya cambiado (una marcación anulada, un permiso aprobado) y conserva los EFE que RR.HH. ajustó.

**2. Escenarios ágiles de ejecución**

*Llegó un permiso tarde*

- **Dado que** un período está en revisión con un ajuste hecho
- **Cuando** se aprueba un permiso y se vuelve a procesar
- **Entonces** el día del permiso queda justificado y el ajuste sigue

**3. Condiciones y excepciones**

- Todo procesamiento queda en el historial del período.

#### 4.26 · BR-ASP-026 · Período por regional

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-026
- **Grupo:** La revisión y el cierre
- **Qué gobierna:** Procesamiento
- **Antes:** SALAR · Períodos
- **Estado:** Borrador

*Descripción general*

Un período lleva el nombre del mes de la planilla y cubre el mes anterior. Cada regional lo procesa, lo revisa y lo cierra por su lado: Sin procesar → En revisión ↔ Cerrado.

**2. Escenarios ágiles de ejecución**

*Noviembre 2026*

- **Dado que** el período «Noviembre 2026» cubre del 01/10 al 31/10
- **Cuando** Occidente lo cierra
- **Entonces** Oriente y Valles siguen en su estado

**3. Condiciones y excepciones**

- Reabrir pide motivo (BR‑ASP‑028).

#### 4.27 · BR-ASP-027 · Lo cerrado no se mueve

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-027
- **Grupo:** La revisión y el cierre
- **Qué gobierna:** Todo el módulo
- **Antes:** SALAR · Cierre
- **Estado:** Borrador

*Descripción general*

En las fechas de un período cerrado no se registran, anulan ni restauran marcaciones, no se reprograma, no se piden solicitudes y la revisión es de solo lectura.

**2. Escenarios ágiles de ejecución**

*Anular en octubre cerrado*

- **Dado que** Noviembre 2026 · Occidente está cerrado
- **Cuando** RR.HH. intenta anular una marca del 15 de octubre
- **Entonces** la acción está apagada: «El período está cerrado»

**3. Condiciones y excepciones**

- Cambiar parámetros no mueve lo cerrado.

#### 4.28 · BR-ASP-028 · Reabrir con motivo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-028
- **Grupo:** La revisión y el cierre
- **Qué gobierna:** Procesamiento
- **Antes:** SALAR · Cierre
- **Estado:** Borrador

*Descripción general*

Un período cerrado vuelve a revisión con un motivo escrito y una confirmación. Queda en el historial quién, cuándo y por qué.

**2. Escenarios ágiles de ejecución**

*Una marcación mal cargada*

- **Dado que** se descubre una marcación mal cargada en un período cerrado
- **Cuando** RR.HH. lo reabre con el motivo
- **Entonces** el período vuelve a «En revisión» y el historial lo muestra

**3. Condiciones y excepciones**

- El resumen para planilla solo se baja con el período cerrado.

### Acuerdos y aprobación

*Cómo se acuerdan las horas extra y quién aprueba cada solicitud (versión 1.1)*

#### 4.31 · BR-ASP-031 · Una hora extra es un acuerdo de dos partes

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-031
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Horas extra
- **Antes:** SALAR · Horas extra (solo se registraban después)
- **Estado:** Borrador

*Descripción general*

Sin el sí de las dos partes no hay hora extra. Lo que pide el colaborador lo aprueba quien diga Parámetros; lo que **propone** el jefe (o RR.HH.) lo **acepta** el colaborador. Aceptar vale como el acuerdo; con «Su jefe y después RR.HH.» falta todavía RR.HH.

**2. Escenarios ágiles de ejecución**

*El colaborador no puede*

- **Dado que** el jefe le propone 2 h el viernes 19, de 18:00 a 20:00
- **Cuando** el colaborador toca «No puedo»
- **Entonces** queda Rechazada con «No aceptó el colaborador» y no hay hora extra

*Acepta con dos aprobaciones*

- **Dado que** horas extra se aprueban con «Su jefe y después RR.HH.»
- **Cuando** el colaborador acepta la propuesta
- **Entonces** queda Pendiente con «Aceptó el colaborador · falta RR.HH.» y aparece en Por aprobar

**3. Condiciones y excepciones**

- Se propone para hoy o después; lo de días pasados se registra con «Ya las trabajó».
- Una propuesta sin responder se puede retirar. No bloquea el procesamiento.

#### 4.32 · BR-ASP-032 · Pedir horas extra después, hasta el cierre

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-032
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Horas extra
- **Antes:** —
- **Estado:** Borrador

*Descripción general*

Si el jefe se lo pidió de palabra y no se cargó nada, el colaborador lo pide con «Ya las trabajé» **mientras el mes no esté cerrado**. Las horas no se escriben: salen de su marca (de su hora de salida a su última marca).

**2. Escenarios ágiles de ejecución**

*Se quedó 1 h 15 min*

- **Dado que** su salida era 17:30 y marcó 18:45 el martes 16
- **Cuando** el miércoles pide «Ya las trabajé» para el 16
- **Entonces** el sistema propone 1 h 15 min y se envía a aprobación con «Pedidas después de trabajarlas»

**3. Condiciones y excepciones**

- Sin marca después de su salida no hay respaldo: el formulario pide corregir primero la marcación.
- Con el mes cerrado no deja enviar: «Ese mes ya se cerró… Hable con RR.HH.».

#### 4.33 · BR-ASP-033 · Quién aprueba, por tipo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-033
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Solicitudes
- **Antes:** Una sola regla para todas
- **Estado:** Borrador

*Descripción general*

Cada tipo de solicitud tiene su regla: «Su jefe inmediato», «RR.HH.» o «Su jefe y después RR.HH.». Con la tercera, la primera aprobación deja la solicitud Pendiente con «Aprobó su jefe · falta RR.HH.» y la segunda la aprueba. RR.HH. puede aprobar siempre.

**2. Escenarios ágiles de ejecución**

*Dos aprobaciones*

- **Dado que** horas extra usa «Su jefe y después RR.HH.»
- **Cuando** el jefe aprueba
- **Entonces** sigue Pendiente hasta que aprueba RR.HH.

**3. Condiciones y excepciones**

- Lo guardado antes de la versión 1.1 (una regla para todas) pasa a ser la regla de cada tipo.

#### 4.34 · BR-ASP-034 · Avisar las horas sin pedir

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-034
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Mi espacio
- **Antes:** —
- **Estado:** Borrador

*Descripción general*

Si ayer marcó su salida **15 minutos o más** después de su hora (o más, si el mínimo de HE de Parámetros es mayor), no pidió nada para ese día y el mes sigue abierto, su Inicio dice «Ayer marcó su salida a las 18:45. Si fueron horas extra, pídalas antes del cierre» con «Pedirlas». Una propuesta del jefe sin responder va antes. Como mucho una línea.

**2. Escenarios ágiles de ejecución**

*Se quedó y no pidió*

- **Dado que** su salida era 17:30 y ayer marcó 18:45
- **Cuando** abre Mi asistencia
- **Entonces** ve la línea y «Pedirlas» abre «Ya las trabajé» con ayer

**3. Condiciones y excepciones**

- Los avisos por correo o notificación del teléfono son del sistema real; en el prototipo la campana todavía no tiene contenido.

#### 4.35 · BR-ASP-035 · Cada hora extra, a su tipo

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-035
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Horas extra
- **Antes:** SALAR · HE, HED, HEF y HEN
- **Estado:** Borrador

*Descripción general*

Las horas extra aprobadas se separan en cuatro tipos y cada minuto va a uno solo. **Domingo**: todas las de una jornada que empezó en domingo. En los demás días, las que caen en el tramo nocturno son **de noche**, aunque sea feriado. El resto es de **feriado** o de **día normal**. Asistencia Pro cuenta; la planilla paga con los valores de Remuneración (de fábrica, × 3 domingo, × 2,25 noche, × 2 feriado y día normal).

**2. Escenarios ágiles de ejecución**

*Se queda hasta la noche*

- **Dado que** su salida es 17:30 y se le aprobaron 4 h
- **Cuando** marca 21:30
- **Entonces** van 2 h 30 min de día normal y 1 h 30 min de noche

*Le aprobaron menos*

- **Dado que** marcó hasta las 21:30 y se le aprobaron 2 h
- **Cuando** se procesa
- **Entonces** van 2 h de día normal: se toman primero las que siguen a su salida

**3. Condiciones y excepciones**

- Con «Domingo que le tocaba trabajar» = como día normal, el domingo se trata como cualquier otro día.
- Quien viene un domingo o feriado sin horario ese día se registra en Trabajos por compensar: el motor no calcula horas extra sin horario.
- Lo cerrado antes de la versión 1.2 no trae la separación: esas columnas salen vacías.

#### 4.36 · BR-ASP-036 · El dominical se pierde una vez por semana

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-036
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Motor
- **Antes:** SALAR · Dominicales
- **Estado:** Borrador

*Descripción general*

El dominical es el pago del domingo de descanso. Se pierde por faltas sin licencia de esa semana y, si la empresa lo prende, por licencia sin goce o por atrasos. **Como máximo uno por semana**; una falta de medio día pierde medio. Cuenta en el período donde cae ese domingo.

**2. Escenarios ágiles de ejecución**

*Dos faltas en la misma semana*

- **Dado que** falta sin permiso martes y jueves
- **Cuando** se procesa
- **Entonces** se descuentan 3 días: los dos y un dominical

*Semana partida entre dos períodos*

- **Dado que** falta el último día de un período y el primero del siguiente, en la misma semana
- **Cuando** se procesan los dos
- **Entonces** el dominical se descuenta una sola vez, en el que tiene el domingo

*RR.HH. quita la falta*

- **Dado que** la revisión tiene una falta que no correspondía
- **Cuando** la ajusta a 0
- **Entonces** vuelve también el dominical

**3. Condiciones y excepciones**

- Las faltas de un domingo o feriado que le tocaba trabajar no quitan el dominical.
- Días a descontar = faltas × su valor de Parámetros + dominicales. En Remuneración, «días por falta» tiene que quedar en 1.
- Los valores los decide cada empresa; el área legal tiene que confirmarlos.

### Para El colaborador

Lo que el colaborador ve y pide, con Asistencia Pro elegida.

### Marcar y pedir

*Las reglas de la app*

#### 4.37 · BR-ASP-037 · Quién asume las horas extra

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-037
- **Grupo:** Acuerdos y aprobación
- **Qué gobierna:** Horas extra
- **Antes:** SALAR · «Cliente que asume» y «Horas que asume»
- **Estado:** Borrador

*Descripción general*

Las horas extra las asume la empresa, un cliente, o se comparten entre uno o varios clientes y la empresa. Con un cliente, él asume todas; compartidas, se escribe el porcentaje o las horas de cada cliente, lo otro se calcula y lo que falta es de la empresa. El reparto solo dice a quién se le cobran: **al colaborador se le pagan todas igual**. Se calcula sobre las horas que se pagan, no sobre las pedidas.

**2. Escenarios ágiles de ejecución**

*Compartidas*

- **Dado que** el cliente asume el 60 %
- **Cuando** se pagan 4 h extra
- **Entonces** el cliente asume 2 h 24 min y la empresa 1 h 36 min

*Dos clientes*

- **Dado que** un cliente asume el 50 % y otro el 30 %
- **Cuando** se pagan 2 h 30 min
- **Entonces** asumen 1 h 15 min y 45 min, y la empresa 30 min

*Marcó menos de lo aprobado*

- **Dado que** se aprobaron 4 h y el cliente asume el 60 %
- **Cuando** las marcaciones respaldan 3 h
- **Entonces** el cliente asume 1 h 48 min y la empresa 1 h 12 min

**3. Condiciones y excepciones**

- Lo elige quien registra, convierte o revisa las horas extra; el colaborador no ve la pregunta. Si las pidió desde su celular, se elige después, en su solicitud.
- Cada cliente va una sola vez y entre todos no pasan del 100 %. Se puede cambiar mientras el período siga abierto y queda en el historial.
- Quitar un cliente de Parámetros no borra las horas que ya asumió.
- Los minutos de cada cliente se redondean y la empresa asume el resto: las partes siempre suman el total.
- En el reporte, las horas que comparten varios clientes aparecen en cada uno y en el total se cuentan una sola vez.

#### 4.38 · BR-ASP-038 · Cuánto se descuenta por los atrasos del mes

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-038
- **Grupo:** El cálculo de la jornada
- **Qué gobierna:** Atrasos
- **Antes:** SALAR · Parámetros de atrasos
- **Estado:** Borrador

*Descripción general*

Al sumar el período: se juntan los atrasos y, si la empresa lo eligió, las salidas anticipadas; hasta la **tolerancia del mes** no se descuenta nada; pasada, se descuenta todo (de fábrica, como SALAR) o solo lo que pasa; se multiplica por el coeficiente y se toman los minutos completos. Sale en **una sola forma**: minutos (la planilla pone su valor), días de falta o bolivianos.

**2. Escenarios ágiles de ejecución**

*Se pasó de la tolerancia*

- **Dado que** la tolerancia del mes es 15 min
- **Cuando** Ana suma 20 min
- **Entonces** se descuentan 20 min; con «Si se pasa, se descuenta todo» apagado, 5

*En faltas*

- **Dado que** cada 60 min hacen una falta de 1 día
- **Cuando** Luis suma 130 min
- **Entonces** se descuentan 2 días y los 10 min que sobran no

**3. Condiciones y excepciones**

- Con «Las salidas anticipadas suman como atraso» apagado, van aparte, en minutos, sin tolerancia ni coeficiente.
- Las faltas por atrasos se suman a «Días a descontar» y no quitan el dominical; para eso está «Se pierde por atrasos» en Domingos.
- No confundir con los minutos de gracia del horario (BR‑ASP‑010): esos se perdonan cada día, antes de sumar.
- El monto por minuto no trae valor de fábrica: no se guarda sin ponerlo.

#### 4.29 · BR-ASP-029 · El botón es la marca que sigue

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-029
- **Grupo:** Marcar y pedir
- **Qué gobierna:** App del colaborador
- **Antes:** Nueva · propuesta A1
- **Estado:** Borrador

*Descripción general*

Con k marcas hoy y n jornadas, la marca que sigue es la número k + 1: par = entrada, impar = salida. La primera dice «Marcar entrada», la última «Marcar salida» y las del medio nombran la jornada («Marcar salida de la mañana», «Marcar entrada de la tarde»). Entre jornadas, la etiqueta dice «Almuerzo · vuelve a las 13:00». Con el día completo, el botón desaparece y la etiqueta dice «Día completo».

**2. Escenarios ágiles de ejecución**

*El día partido*

- **Dado que** Carlos trabaja de 08:00 a 12:00 y de 13:00 a 17:30
- **Cuando** ya marcó la entrada y la salida de la mañana
- **Entonces** el botón dice «Marcar entrada de la tarde» y la etiqueta, «Almuerzo · vuelve a las 13:00»

**3. Condiciones y excepciones**

- Con vacación o permiso de día entero aprobado, no marca: «Hoy: vacación · no marca».

#### 4.30 · BR-ASP-030 · Lo del colaborador sigue al módulo elegido

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-030
- **Grupo:** Marcar y pedir
- **Qué gobierna:** App del colaborador
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

Con Asistencia Pro elegida, marcar, Mi asistencia, «¿Qué necesita?» y Mis solicitudes usan Pro; con Asistencia, todo sigue como antes. Quien no está en el directorio ve «Su usuario no está en el directorio de colaboradores».

**2. Escenarios ágiles de ejecución**

*Cambiar de módulo*

- **Dado que** la empresa usa Asistencia
- **Cuando** RR.HH. elige Asistencia Pro en Configuración › Módulos
- **Entonces** el colaborador marca en Pro sin cambiar nada de su lado, y sus datos de Asistencia quedan guardados

**3. Condiciones y excepciones**

- «Horas extra para mi equipo» y «Por aprobar» solo los ve quien lidera un área.

#### 4.39 · BR-ASP-039 · El trabajo remoto se marca

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-039
- **Grupo:** Marcar y pedir
- **Qué gobierna:** App del colaborador y motor
- **Antes:** Nueva · en SALAR, el motivo «Trabajo asignado fuera de la oficina»
- **Estado:** Borrador

*Descripción general*

Un día remoto aprobado es un día de trabajo: el colaborador marca con su rostro desde donde esté y la jornada se calcula como cualquiera (atrasos, horas extra, faltas). Solo cambia que no se exige estar cerca de su sucursal; su ubicación, si el equipo la da, queda como registro.

**2. Escenarios ágiles de ejecución**

*No marcó*

- **Dado que** Carlos tiene aprobado trabajo remoto el miércoles
- **Cuando** ese día no marca
- **Entonces** cuenta como falta

**3. Condiciones y excepciones**

- El mismo motivo, pedido como permiso común, sí justifica el día y no se marca.

#### 4.40 · BR-ASP-040 · Un rostro por colaborador, y RR.HH. lo confirma

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-040
- **Grupo:** Marcar y pedir
- **Qué gobierna:** Registro del rostro
- **Antes:** Nueva · en SALAR el marcador virtual solo revisa la ubicación
- **Estado:** Borrador

*Descripción general*

Sin rostro registrado no se marca desde el celular ni la web. Si la empresa eligió que RR.HH. lo revise, las marcas quedan «Por confirmar» hasta que decida, o el colaborador espera sin marcar. RR.HH. compara la foto de su ficha con las tres que se tomó. Aprobar deja esas marcas normales. Rechazar borra el rostro; si fue porque no es la persona, sus marcas pasan a «Por revisar».

**2. Escenarios ágiles de ejecución**

*No era la persona*

- **Dado que** Carlos marcó con un rostro en revisión
- **Cuando** RR.HH. lo rechaza con «No es la persona de la ficha»
- **Entonces** su marca dice «Por revisar» y Carlos registra su rostro de nuevo antes de volver a marcar

**3. Condiciones y excepciones**

- «Por confirmar» y «Por revisar» cuentan en el cálculo hasta que RR.HH. las anule.
- Con el marcador virtual de su regional desactivado, el rostro no se pide.
- Rechazar pide un motivo («No es la persona», «Las fotos no se ven bien» u otro) y el colaborador lo ve en su Inicio y en la terminal.
- Solo «No es la persona» pasa sus marcas a «Por revisar»; con los otros motivos quedan normales.
- «Lo repite» sale cuando RR.HH. lo rechazó o le pidió registrarlo de nuevo; en los demás casos, «Primera vez».
- No se aprueban varios a la vez: cada rostro se mira.

#### 4.41 · BR-ASP-041 · Para marcar con la app hay que estar en la sucursal

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-041
- **Grupo:** Marcar y pedir
- **Qué gobierna:** Marcación desde el celular y la web
- **Antes:** SALAR · el marcador virtual revisa la ubicación
- **Estado:** Borrador

*Descripción general*

Al abrir la terminal se busca dónde está la persona y se mide la distancia, en línea recta, hasta el punto de su sucursal. Si es igual o menor que la **distancia para marcar** de Parámetros, puede marcar. Si es mayor, no. Vale igual en el celular y en la web.

**2. Escenarios ágiles de ejecución**

*Está en su lugar*

- **Dado que** la distancia es 100 m y Carlos está a 33 m de Sucursal Sopocachi
- **Cuando** toca «Entrada»
- **Entonces** ve «Está en su lugar · Sucursal Sopocachi · a 33 m» y puede marcar

*Está lejos*

- **Dado que** Carlos está a 640 m, con una ubicación precisa
- **Cuando** toca «Entrada»
- **Entonces** ve «Está fuera de su lugar» y solo puede volver a intentar; no queda ninguna marca

*No dio permiso*

- **Dado que** Carlos bloqueó la ubicación en su navegador
- **Cuando** toca «Entrada»
- **Entonces** ve cómo activarla y no puede marcar

**3. Condiciones y excepciones**

- La distancia es una sola para toda la empresa: 100 m de fábrica. Cambiarla vale desde la próxima marca; lo ya marcado no cambia.
- No se exige con trabajo remoto aprobado ese día (BR‑ASP‑039).
- No se exige si la sucursal del colaborador todavía no tiene su punto en el mapa.
- No vale para los biométricos de pared.
- La búsqueda se hace en cada marca. Si la primera lectura es gruesa, se espera hasta 3 segundos por una mejor; a los 12 segundos sin respuesta se da por no encontrada.

**4. Trazabilidad**

- **Requisitos:** RF‑ASP‑151, RF‑ASP‑095, RF‑ASP‑161, RF‑ASP‑162
- **Historia de usuario:** HU‑ASP‑17
- **Pantalla:** W‑ASP‑22 Marcar; W‑ASP‑25 Puntos de marcación
- **Diseño:** Prototipado

#### 4.42 · BR-ASP-042 · Una ubicación aproximada no bloquea: se revisa

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-042
- **Grupo:** Marcar y pedir
- **Qué gobierna:** Marcación desde el celular y la web
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

Muchas computadoras no tienen GPS y pueden fallar por cientos de metros. Si el **margen de error** que da el equipo es mayor que la distancia para marcar (o que 100 m, lo que sea más), no se puede saber si está en su lugar: la persona marca con su rostro y la marca queda **«Por revisar»**.

**2. Escenarios ágiles de ejecución**

*Desde una computadora*

- **Dado que** la computadora de María da su ubicación con 3 km de margen
- **Cuando** marca su entrada
- **Entonces** la marca entra, cuenta en el cálculo y dice «Por revisar»

*RR.HH. la valida*

- **Dado que** una marca dice «Por revisar» por su ubicación
- **Cuando** RR.HH. elige «Sí estaba en su lugar» y confirma
- **Entonces** queda «Vigente», con quién lo dijo y cuándo

**3. Condiciones y excepciones**

- El margen se revisa antes que la distancia: con una ubicación aproximada no se bloquea aunque parezca lejos.
- Una computadora que no encuentra ninguna ubicación se trata igual que una aproximada. Un celular, no: tiene que encender su ubicación.
- No haber dado el permiso no es una ubicación aproximada: bloquea.
- Si no estaba en su lugar, RR.HH. anula la marca con motivo.
- En un período cerrado no se valida ni se anula.

**4. Trazabilidad**

- **Requisitos:** RF‑ASP‑152, RF‑ASP‑160
- **Historia de usuario:** HU‑ASP‑17, HU‑ASP‑19
- **Pantalla:** W‑ASP‑22 Marcar; W‑ASP‑06 Registro de marcaciones
- **Diseño:** Prototipado

#### 4.43 · BR-ASP-043 · Cada uno marca en su sucursal, y en las que se le asignan

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-043
- **Grupo:** Marcar y pedir
- **Qué gobierna:** Marcación desde el celular y la web
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

La sucursal del colaborador es la de su ficha: ahí marca siempre. RR.HH. puede asignarle otras —algunas o todas—, siempre o entre dos fechas. Al marcar, el sistema reconoce solo en cuál está: cuenta la que tenga más cerca.

**2. Escenarios ágiles de ejecución**

*Un gerente que recorre varias*

- **Dado que** Ricardo tiene «Todas las sucursales · Siempre»
- **Cuando** entra en Equipetrol y sale en Montero
- **Entonces** las dos marcas valen, son del mismo día y cada una dice en qué sucursal se hizo

*Un día en otra sucursal*

- **Dado que** Juan tiene Equipetrol solo el 8 de enero
- **Cuando** ese día marca en Equipetrol
- **Entonces** puede; el 9 de enero, ahí mismo, ve «Está fuera de su lugar»

*Se abre una sucursal*

- **Dado que** Ricardo tiene «Todas»
- **Cuando** se crea una sucursal y se pone su punto en el mapa
- **Entonces** ya puede marcar ahí, sin tocar su asignación

**3. Condiciones y excepciones**

- Las fechas incluyen el primer y el último día.
- Un colaborador tiene una sola asignación de sucursales; editarla reemplaza la anterior.
- No cambia su horario, su regional ni su período de cierre.
- En una sucursal asignada que no tiene su punto en el mapa no podrá marcar; la ventana lo avisa.
- Solo RR.HH. la asigna. Quitarla no toca lo que ya se marcó.

**4. Trazabilidad**

- **Requisitos:** RF‑ASP‑156, RF‑ASP‑157
- **Historia de usuario:** HU‑ASP‑18
- **Pantalla:** W‑ASP‑04 Grupos y asignación; W‑ASP‑22 Marcar
- **Diseño:** Prototipado

#### 4.44 · BR-ASP-044 · Las fotos del rostro se ven una vez y se borran

*Estado: Borrador*

**1. Información básica**

- **Código:** BR-ASP-044
- **Grupo:** Marcar y pedir
- **Qué gobierna:** Registro del rostro
- **Antes:** Nueva
- **Estado:** Borrador

*Descripción general*

Antes de registrar su rostro, el colaborador acepta el consentimiento. Si la empresa revisa los rostros, las tres fotos se guardan **solo hasta que RR.HH. decide**; al aprobar o rechazar se borran y queda la huella en números. Al marcar no se comparan fotos: se compara esa huella.

**2. Escenarios ágiles de ejecución**

*RR.HH. decide*

- **Dado que** el rostro de Sofía espera aprobación con sus tres fotos
- **Cuando** RR.HH. lo aprueba o lo rechaza
- **Entonces** las tres fotos se borran

*No acepta*

- **Dado que** Carlos está por registrar su rostro
- **Cuando** toca «Ahora no» en el consentimiento
- **Entonces** vuelve al aviso, no se guarda nada y no puede marcar con la app

**3. Condiciones y excepciones**

- Si la empresa no revisa los rostros, las fotos no se guardan.
- Si se apaga la revisión con rostros esperando, quedan aprobados y sus fotos se borran.
- La selfie de cada marcación es evidencia y se borra a los días de Privacidad (90 de fábrica).
- El consentimiento guarda su versión y su fecha; si el texto cambia, se vuelve a pedir.
- El colaborador puede pedir a RR.HH. que borre su rostro.

**4. Trazabilidad**

- **Requisitos:** RF‑ASP‑155, RF‑ASP‑158
- **Historia de usuario:** HU‑ASP‑20
- **Pantalla:** W‑ASP‑26 Rostros; W‑ASP‑27 Registro del rostro
- **Diseño:** Prototipado

## 05 · Modelo de datos

*Qué se guarda y qué se deduce. Se guardan la configuración, las marcaciones, las solicitudes, los procesos y los ajustes; los resultados CAL se calculan siempre de nuevo.*

### 5.1 Las entidades

| Entidad | Qué es | Campos principales |
| --- | --- | --- |
| **Parámetros** | Las reglas de la empresa | generales, faltas, atrasos, horas extra, recargo nocturno, domingos, feriados, solicitudes |
| **Horario** | Una plantilla de semana | código, nombre, cabecera (tolerancias, tiempos muertos, programar feriados, recargo nocturno, restringido, detección de falta, regionales, estado), días 1–7 con sus jornadas (inicio, fin, ventanas, valor de falta) |
| **Grupo** | Colaboradores que comparten horario | nombre, regional, miembros, asignaciones (horario, desde, hasta) |
| **Horario individual** | El horario de una persona | colaborador, horario, desde |
| **Reprogramación** | Un día con otro horario o libre | colaborador, fecha, horario o libre, motivo, por |
| **Período** | El mes de la planilla | id, nombre, inicio, fin |
| **Feriado** | Un día sin trabajo | fijo (día-mes) u ocasional (fecha, naturaleza, regionales) |
| **Marcador** | De dónde llegan las marcas | nombre, código, tipo (biométrico o virtual), sucursal, regional, estado |
| **Marcación** | Un momento | colaborador, ts al segundo, tipo, origen, marcador, por, cuándo, remoto, **ubicación** (latitud, longitud, precisión en metros, distancia en metros, sucursal), **por revisar** (`ubicacion` o `rostro`), **por confirmar**, validada (por, cuándo), anulada (motivo, por, cuándo) |
| **Punto de la sucursal** | Dónde está en el mapa | sucursal, latitud, longitud |
| **Sucursales del colaborador** | Las otras donde también marca | colaborador, todas (sí o no), sucursales, desde, hasta (vacíos = siempre) |
| **Rostro** | El registro de cada colaborador | consentimiento (versión, fecha), registrado, por aprobar (fecha, hora, parecido, teléfono, en su lugar, lo repite, tres fotos hasta decidir), aprobado (por, fecha), rechazado (motivo, texto, por, fecha), pedido de nuevo (por, fecha) |
| **Solicitud** | Permiso, vacación, HE, compensación o cambio | tipo, colaborador, solicitante, desde, hasta, por hora (hora inicio y fin), motivo, minutos, días, horario, adjunto, observación, estado, historial |
| **Motivo** | El tipo de permiso | código, grupo, nombre, adjunto, goce, días máximos, compensa, estado |
| **Proceso** | Un período en una regional | estado, procesado, cerrado, resumen congelado, historial |
| **Ajuste** | El EFE de una jornada | período, colaborador, fecha, jornada, valores EFE, motivo, por, cuándo |

### 5.2 Lo que se deduce

- La **programación** de un día (BR‑ASP‑001).
- El **resultado CAL** de cada jornada (BR‑ASP‑009 a 013).
- Los **saldos** de vacaciones y por compensar.
- La **marca que sigue** del colaborador (BR‑ASP‑029).
- **Dónde puede marcar** hoy: su sucursal más las asignadas que estén vigentes (BR‑ASP‑043).

### 5.3 La cuenta de la ubicación

En este orden. `límite` es la distancia de Parámetros; `precisión`, el margen de error que da el equipo, en metros.

1. Si hoy tiene trabajo remoto aprobado, o su sucursal no tiene punto: **no se exige**.
2. Si negó el permiso: **no marca**.
3. Si no se encontró la ubicación: en una computadora, **marca y queda «Por revisar»**; en un celular, **no marca**.
4. Se mide la distancia a cada sucursal donde puede marcar hoy y se toma la más cercana.
5. Si `precisión > máx(límite, 100)`: **marca y queda «Por revisar»**.
6. Si `distancia ≤ límite`: **marca**. Si no: **no marca**.

### 5.4 Lo que tiene que hacer el servidor

El prototipo resuelve todo en el navegador. En el producto:

- **La hora y la distancia las calcula el servidor.** El equipo manda latitud, longitud y precisión; el servidor repite la cuenta de 5.3 y decide. Nunca se confía en un «está en su lugar» que mande el equipo.
- **El parecido del rostro se calcula en el servidor** contra la huella registrada, con el mínimo de Rostros › Reglas.
- **La huella y las fotos son datos sensibles**: cifradas, visibles solo para RR.HH., y las fotos con su borrado automático.
- **Queda registro** de quién cambió el punto de una sucursal, quién asignó sucursales, quién aprobó un rostro y quién validó una marca.
- **Una ubicación se puede falsear** con otras aplicaciones. El rostro prueba quién marcó; qué hacer si se detecta una ubicación falsa está por definir.

## 06 · Roadmap

*Cómo se llegó a esta versión y qué sigue.*

### 6.1 Cuatro partes

| Parte | Qué incluye | Estado |
| --- | --- | --- |
| **1 · Base** | Parámetros, horarios, grupos, programación, marcaciones, motor CAL/EFE, procesamiento y cierre | Hecha · 15 dic 2026 |
| **2 · Novedades** | Permisos, vacaciones, horas extra, compensaciones, cambios de horario y Por aprobar | Hecha · 15 dic 2026 |
| **3 · Reportes y colaborador** | Seis reportes; marcar y pedir desde la app | Hecha · 15 dic 2026 |
| **4 · Rostro, ubicación y jefe** | Registro y aprobación del rostro, trabajo remoto, el jefe desde su celular, ubicación al marcar y sucursales por persona | Hecha · 31 dic 2026 |

### 6.2 Lo que sigue

| Tema | Qué falta |
| --- | --- |
| Remuneración | Que la planilla lea sola el resumen del período cerrado |
| Avisos | El recordatorio al aprobador a los 3 días y el aviso al colaborador cuando se decide |
| Ubicación | Una distancia distinta por sucursal; un interruptor para no exigirla; y elegir que una ubicación aproximada no deje marcar. Hoy la distancia es una para todas, se exige si la sucursal tiene su punto y la aproximada se revisa |
| Sucursales por persona | Que lo pida el jefe. Hoy solo lo asigna RR.HH. |
| Ubicación falsa | Detectarla y decidir qué hacer |
| Motivos | Un motivo propio para «Trámite personal» y «Asunto familiar» del teléfono |

## 07 · Flujos de usuario

*Los recorridos principales, paso a paso.*

### Para Recursos Humanos

### 7.1 Cerrar el mes de una regional

1. Por aprobar: se decide lo pendiente, sobre todo las horas extra.
2. Procesamiento › período y regional › «Procesar»; la ventana revisa horarios, marcadores y pendientes.
3. Se completan las marcaciones olvidadas con «Revisar N marcaciones» y se mira en la tabla qué se descuenta y por qué. Donde haga falta, «Revisar y ajustar», con motivo. Si un día tiene HE potencial sin pedir y correspondía, «Convertir en horas extra».
4. Si cambió algo de fondo (una marcación anulada, un permiso aprobado), «Volver a procesar».
5. «Cerrar período», y después «Resumen para planilla».

### 7.2 Corregir una marcación

1. Registro de marcaciones › buscar al colaborador.
2. Anular la que sobra con motivo, o registrar la que falta.
3. Volver a procesar el período.

### 7.5 Aprobar los rostros nuevos

1. Inicio › «Rostros por aprobar» › «Revisar», o Marcaciones › Rostros › Por aprobar.
2. Comparar la foto de la ficha con las tres que se tomó.
3. «Sí, es Sofía · Aprobar» o «Rechazar» con su motivo, y confirmar. Pasa al siguiente.
4. El colaborador lo ve en su Inicio. Si se rechazó, lo registra de nuevo en su próxima marca.

### 7.6 Que alguien marque en otra sucursal

1. Grupos y asignación › Sucursales por persona › «Agregar colaborador».
2. Elegir al colaborador, las sucursales (algunas o todas) y hasta cuándo.
3. Guardar y confirmar. Vale desde la fecha de inicio y termina solo.

### 7.7 Poner una sucursal en el mapa

1. Puntos de marcación › Ubicación de las sucursales › la sucursal.
2. Tocar el mapa donde está, o arrastrar el punto. El círculo es la distancia para marcar.
3. Guardar y confirmar. Desde ahí se comprueba a su gente.

### 7.8 Revisar una marca con ubicación aproximada

1. Registro de marcaciones › Estado: «Por revisar».
2. ⋯ › «Ver dónde marcó».
3. «Sí estaba en su lugar», o «Anular» con motivo.

### Para El colaborador

### 7.3 Un día partido

1. Inicio › «Entrada» › la terminal busca su ubicación › «Está en su lugar» › Marcar entrada › Listo.
2. A mediodía, «Salida de la mañana»; la etiqueta dice «Almuerzo · vuelve a las 13:00».
3. «Entrada de la tarde» y, al final, «Salida»: «Día completo».

### 7.4 Pedir trabajar otro horario

1. Mi asistencia › tocar el jueves › «Pedir otro horario para ese día».
2. Elegir el horario y enviar.
3. RR.HH. lo aprueba en Por aprobar; el jueves dice «Cambio de horario aprobado».

## 08 · Recursos visuales

*Las pantallas del módulo con su dirección en la maqueta.*

### Para Recursos Humanos

### 8.1 Pantallas de Recursos Humanos

| Código | Pantalla | Dirección |
| --- | --- | --- |
| W‑ASP‑01 | Inicio | /asistencia-pro |
| W‑ASP‑02 | Horarios | /asistencia-pro/horarios |
| W‑ASP‑03 | Editar horario | /asistencia-pro/horarios/:id |
| W‑ASP‑04 | Grupos y asignación | /asistencia-pro/grupos · `?ver=individual` · `?ver=sucursales` |
| W‑ASP‑05 | Programación | /asistencia-pro/programacion |
| W‑ASP‑06 | Registro de marcaciones | /asistencia-pro/marcaciones |
| W‑ASP‑07 | Por aprobar | /asistencia-pro/bandeja |
| W‑ASP‑08 | Permisos | /asistencia-pro/permisos |
| W‑ASP‑09 | Vacaciones | /asistencia-pro/vacaciones |
| W‑ASP‑10 | Horas extra | /asistencia-pro/horas-extra |
| W‑ASP‑11 | Trabajos por compensar | /asistencia-pro/compensaciones |
| W‑ASP‑12 | Cambios de horario | /asistencia-pro/cambios |
| W‑ASP‑13 | Procesamiento | /asistencia-pro/procesamiento |
| W‑ASP‑14 | Revisar asistencia | /asistencia-pro/procesamiento/:periodo/:regional/:colaborador |
| W‑ASP‑15 | Reportes | /asistencia-pro/reportes |
| W‑ASP‑16 | Parámetros | /asistencia-pro/parametros |
| W‑ASP‑17 | Períodos y feriados | /asistencia-pro/calendario |
| W‑ASP‑25 | Puntos de marcación | /asistencia-pro/marcadores · `?ver=ubicacion` |
| W‑ASP‑26 | Rostros | /asistencia-pro/rostros · `?ver=aprobar` · `?ver=gente` · `?ver=reglas` |
| W‑ASP‑18 | Configuración › Módulos | /configuracion/modulos |

### Para El colaborador

### 8.2 Pantallas del colaborador

| Código | Pantalla | Dónde |
| --- | --- | --- |
| W‑ASP‑19 | Inicio · franja Hoy | Teléfono › Inicio |
| W‑ASP‑20 | Mi asistencia (hoy, semana) | Zona HR › Mi asistencia · web /mi-espacio/mi-asistencia |
| W‑ASP‑21 | Mi mes | Mi asistencia › Ver el mes |
| W‑ASP‑22 | Marcar: la terminal (ubicación, rostro, listo) | Desde Inicio o Mi asistencia |
| W‑ASP‑23 | Pedir: horas extra, cambio de horario, trabajo por compensar, corregir | El «+» de Mi asistencia y «¿Qué necesita?» |
| W‑ASP‑24 | Mis solicitudes | Zona HR › Mis solicitudes |
| W‑ASP‑27 | Registro del rostro | La primera vez que marca |
| W‑ASP‑28 | Por aprobar (jefe) | Zona HR › Por aprobar |
| W‑ASP‑29 | Horas extra para mi equipo (jefe) | ¿Qué necesita? y el «+» de Mi asistencia |

> Las capturas de todas estas pantallas, con datos de la demo, están en **[Casos de Asistencia Pro](casos-asistencia-pro.html)**.

## 09 · Historias de usuario

*Lo que necesita cada perfil, con sus criterios de aceptación.*

### Para Recursos Humanos

### 9.1 Historias de Recursos Humanos

| Código | Historia | Criterios de aceptación |
| --- | --- | --- |
| HU‑ASP‑01 | **Como** Recursos Humanos, **quiero** armar horarios con la jornada partida en mañana y tarde **para** calcular bien los días partidos | Mañana y Tarde · Ventana y valor de falta por tramo · Turno de noche |
| HU‑ASP‑02 | **Como** Recursos Humanos, **quiero** asignar horarios por grupo desde una fecha **para** no tocar los meses pasados | Historial de asignaciones · Individual manda |
| HU‑ASP‑03 | **Como** Recursos Humanos, **quiero** reprogramar un día **para** cubrir un cambio puntual | Otro horario o libre · Motivo · Violeta |
| HU‑ASP‑04 | **Como** Recursos Humanos, **quiero** ver todas las marcaciones en una lista **para** encontrar lo raro | Cuatro orígenes · Filtros · Al segundo |
| HU‑ASP‑05 | **Como** Recursos Humanos, **quiero** anular sin borrar **para** que quede el rastro | Motivo · Restaurar · No en cerrado |
| HU‑ASP‑06 | **Como** Recursos Humanos, **quiero** importar un Excel revisándolo antes **para** no cargar errores | Fila por fila · Solo las válidas |
| HU‑ASP‑07 | **Como** Recursos Humanos, **quiero** aprobar todo en una bandeja **para** no recorrer cinco pantallas | Cinco tipos · Vencidas marcadas · Rechazo con motivo |
| HU‑ASP‑08 | **Como** Recursos Humanos, **quiero** pagar solo las HE con respaldo **para** no pagar de más | Sugeridas · Margen · Bloqueo al procesar |
| HU‑ASP‑09 | **Como** Recursos Humanos, **quiero** procesar por regional **para** que cada una avance a su ritmo | Estados · Historial |
| HU‑ASP‑10 | **Como** Recursos Humanos, **quiero** ajustar lo que va a planilla sin perder lo calculado **para** poder explicarlo | CAL y EFE · Motivo · Azul |
| HU‑ASP‑11 | **Como** Recursos Humanos, **quiero** cerrar el período **para** que no se mueva después de pagar | Solo lectura · Reabrir con motivo · Resumen |
| HU‑ASP‑18 | **Como** Recursos Humanos, **quiero** que un gerente marque en varias sucursales, o alguien en otra por unos días, **para** no corregir sus marcas a mano | Algunas o todas · Siempre o con fechas · Termina solo |
| HU‑ASP‑19 | **Como** Recursos Humanos, **quiero** ver desde dónde marcó cada uno **para** resolver las marcas dudosas | Mapa · Distancia y margen · Validar o anular |
| HU‑ASP‑20 | **Como** Recursos Humanos, **quiero** revisar los rostros nuevos uno tras otro **para** que nadie registre uno que no es el suyo | Ficha al lado · Primera vez o lo repite · Aviso en el Inicio |

### Para El colaborador

### 9.2 Historias del colaborador

| Código | Historia | Criterios de aceptación |
| --- | --- | --- |
| HU‑ASP‑12 | **Como** colaborador, **quiero** que el botón me diga qué marca sigue **para** no equivocarme en un día partido | Entrada · Salida de la mañana · Entrada de la tarde · Salida |
| HU‑ASP‑13 | **Como** colaborador, **quiero** ver qué horario me toca un día que viene **para** organizarme | Tocar el día · Jornadas · Cambio aprobado |
| HU‑ASP‑14 | **Como** colaborador, **quiero** pedir un cambio de horario o registrar horas por compensar desde el teléfono **para** no ir a RR.HH. | Formularios del teléfono · Saldo · Mis solicitudes |
| HU‑ASP‑15 | **Como** jefe, **quiero** aprobar lo de mi equipo desde el celular **para** no hacerlo esperar | Por aprobar · Motivo al rechazar |
| HU‑ASP‑16 | **Como** colaborador, **quiero** marcar desde casa el día que trabajo remoto **para** que cuente mi jornada | Rostro · Sin revisar la oficina |
| HU‑ASP‑17 | **Como** colaborador, **quiero** saber si estoy en mi lugar antes de marcar **para** no fallar sin entender por qué | Radar · Metros · Qué hacer si no puede |

## 10 · Pruebas para QA

Las pruebas del módulo están en un documento aparte, para que QA las vaya marcando: **[Pruebas de Asistencia Pro](pruebas-asistencia-pro.html)** (fuente: `pruebas-asistencia-pro.md`). Son **318 casos**: RR.HH. en la web y el colaborador en el teléfono y la web.

Para desarrollo, cada situación del módulo está en fichas con capturas de la demo: **[Casos de Asistencia Pro](casos-asistencia-pro.html)** (fuente: `casos-asistencia-pro.md`). Son **41 casos**, con lo que calcula el motor y dónde está en el código del prototipo.

## Cómo se mantiene este documento

- Se actualiza junto con la maqueta: un cambio de comportamiento lleva su cambio aquí, en la misma entrega.
- Los códigos no cambian nunca. Una regla que deja de valer se marca «Retirada» con la versión.
- La fuente es `modulo-asistencia-pro.md`; la página se genera con `node herramientas/doc-modulo.cjs modulo-asistencia-pro.md public/modulo-asistencia-pro.html`.
- Las pruebas: `node herramientas/doc-pruebas.cjs pruebas-asistencia-pro.md public/pruebas-asistencia-pro.html`. Los casos: `node herramientas/doc-casos.cjs casos-asistencia-pro.md public/casos-asistencia-pro.html`, con las capturas de `node herramientas/capturas-casos-pro.cjs`.
- El motor se prueba con `node herramientas/probar-motor-pro.mjs`: los cinco casos reales del informe tienen que dar lo esperado.

## Historial de versiones

| Versión | Fecha | Qué cambió |
| --- | --- | --- |
| **1.0** | 15 dic 2026 | **Primera versión.** Asistencia Pro como módulo aparte, que se elige en Configuración › Módulos (nunca junto con Asistencia). **Parte 1**: parámetros, horarios con dos jornadas, grupos y asignación, programación, marcaciones por cuatro caminos, el motor verificado con los cinco casos reales del informe de SALAR, procesamiento por período y regional con CAL/EFE, cierre y reapertura. **Parte 2**: un solo modelo de solicitud para permisos, vacaciones, horas extra, trabajos por compensar y cambios de horario, la bandeja Por aprobar y el bloqueo por HE pendientes. **Parte 3**: seis reportes y el lado del colaborador (opciones A1, B1 y C1): el botón con la marca que sigue, el día que viene con lo que le toca y los pedidos nuevos desde el teléfono. 30 reglas BR‑ASP, 58 requisitos, 14 historias y 24 pantallas |
| **1.1** | 17 dic 2026 | **Revisión pantalla por pantalla.** **Jornada** pasa a ser el día y sus partes, **tramos** (Mañana y Tarde; nunca H1/H2); «Si falta, cuenta como: Medio día / Un día». **Marca faltante**: sin marcas es falta siempre; con una, «Falta una marca» para corregir, y en Parámetros «¿Se descuenta…?» con «¿Cuánto?» (se conservan las tres de SALAR); sale «Cuándo hay falta» del horario. **Parámetros**: un «?» con ejemplo en los 32 ajustes; quién aprueba por tipo, con «Su jefe y después RR.HH.». **Horas extra como acuerdo**: el jefe propone y el colaborador acepta, el colaborador pide después hasta el cierre, línea de aviso en su Inicio. **Períodos y feriados**: años separados con línea, meses con viñeta y solo lo que falta, feriados en una tabla con filtros y 10 por página, eliminar un feriado fijo solo un año o desde un año. **En todo el módulo**: filtros siempre en lista desplegable en la barra de siempre, fechas con el calendario del sistema, el «+» verde en los botones de crear y un selector para revisar el módulo por partes. **Revisar asistencia**: la HE potencial de un día sin horas extra pedidas se convierte en horas extra desde «Ajustar jornada». Reglas nuevas BR‑ASP‑031 a 034; requisitos RF‑ASP‑059 a 074. **Marcador virtual**: se quita «Días previos visibles» de SALAR; el colaborador ve todo su historial y nunca marca un día pasado. |
| **1.2** | 28 dic 2026 | **Parámetros por tema.** Pestañas nuevas **Horas extra**, **Domingos** y **Feriados**, y «Lo que pasa del tope» en Recargo nocturno. Cuánto se paga cada hora se define solo en Remuneración. **El cálculo**: horas extra separadas por tipo, dominical por semana, tope de noche aplicado y recargo solo dentro del horario. Sale el multiplicador único de horas extra. **Valor de falta en número**, como en SALAR: en el horario se escribe (0,5) y en Parámetros se ve el resultado de cada opción. Columnas nuevas en Procesamiento, Resultados y el resumen para planilla. Reglas BR‑ASP‑035 y 036; requisitos RF‑ASP‑080 a 084. **Quién asume las horas extra**: la empresa, un cliente o compartido entre varios, con su lista de clientes y el reporte «Por cliente» (BR‑ASP‑037; RF‑ASP‑085 a 088). **Atrasos**: sus ajustes ya calculan el descuento del mes; «Atraso a disminuir» sale de Resultados porque lo reemplaza la tolerancia del mes (BR‑ASP‑038; RF‑ASP‑089 a 091). **Generales y Faltas** ordenadas: la marcación que falta pasa a Faltas y todos los ajustes tienen efecto; salen «¿De qué sueldo sale el descuento?» y «Si hay permiso, no hay falta», que ya pasa siempre con goce (RF‑ASP‑092 a 096). **Plazo para pedir permisos** y **aviso por muchas horas extra** (RF‑ASP‑097 a 099). **Máximo de días que se descuentan** y **permiso por horas dentro del horario**, como SALAR (RF‑ASP‑100 a 102). **Fecha límite del período**, **redondeo**, **clasificaciones de horas extra**, **papeleta de permiso para firmar** y **columnas del resumen para planilla** (RF‑ASP‑103 a 108). **Grupos** con buscador, y sus colaboradores en una tabla con páginas (RF‑ASP‑109); tocar un grupo solo lo muestra (RF‑ASP‑110), y en Programación, tocar un día también (RF‑ASP‑111). **Ajustes › Puntos de marcación** (antes, una pestaña de Marcaciones): se registran, editan y desactivan (RF‑ASP‑112 a 114). **Cerrar** exige haber respondido las solicitudes del período (RF‑ASP‑115). **Inicio › Indicadores**: tablero para decidir, con filtros demográficos, comparaciones, cruces y quiénes son. **Procesamiento con las columnas completas**: aviso y lista de marcaciones por revisar, ventana de cierre con lo que falta, la tolerancia a la vista, el porqué de cada descuento y la licencia sin goce aparte en el archivo para planilla (RF‑ASP‑125 a 131). |
| **1.3** | 30 dic 2026 | **Lo que faltaba del colaborador y su jefe.** **Rostros**: registro con consentimiento y tres tomas, aprobación de RR.HH. y reglas, sin salir de Asistencia Pro (BR‑ASP‑040; RF‑ASP‑140 a 142). **Trabajo remoto** (BR‑ASP‑039; RF‑ASP‑143 y 144). **El jefe** aprueba desde su celular y propone horas extra a su equipo (RF‑ASP‑145 y 146). **Correcciones**: el saldo de vacaciones del Inicio es el de Pro, no se envía una vacación en días ya pedidos y un permiso de días sueltos ya no justifica los días del medio (RF‑ASP‑147). **La terminal**: el escaneo se ve como un biométrico de pared y la cámara se enciende solo al tocar «Marcar…» (RF‑ASP‑148 a 150). |
| **1.4** | 31 dic 2026 | **Dónde se marca.** La terminal busca la **ubicación** con un radar, en el celular y la web (BR‑ASP‑041; RF‑ASP‑151, 161 y 162). Ubicación aproximada: marca y queda «Por revisar» (BR‑ASP‑042; RF‑ASP‑152 y 160). RR.HH. ve **dónde se marcó** (RF‑ASP‑153) y ubica cada sucursal (RF‑ASP‑154). La distancia de fábrica pasa de 50 a **100 m**. **Sucursales por persona** (BR‑ASP‑043; RF‑ASP‑156 y 157); las otras pestañas de Grupos y asignación pasan a llamarse **Horario por grupo** y **Horario por persona**. **Rostros**: pestaña Por aprobar, revisión seguida, las tres fotos reales, aviso en el Inicio y el rechazo con su motivo (BR‑ASP‑044; RF‑ASP‑155, 158 y 159). Se suman la cuenta de la ubicación (5.3) y lo que hace el servidor (5.4). Los nombres del menú y los conteos de este documento quedan al día. Asistencia usa la misma terminal. |

## Anexo · Por qué decidimos así

#### Por qué un módulo aparte y no una mejora de Asistencia

Asistencia ya está en uso y documentado con su lógica (el descanso como franja, sin cierre de mes). Pro trae otra lógica —la jornada en tramos (mañana y tarde), períodos por regional, cierre que congela—. Mezclarlas rompía lo que funciona; tenerlas aparte deja elegir.

#### Por qué nunca los dos a la vez

El colaborador marca en un solo lugar. Con los dos prendidos, unas marcas quedarían en un módulo y otras en el otro, y ninguno tendría el mes completo para la planilla.

#### Por qué CAL y EFE

En SALAR, RR.HH. corrige lo que va a planilla sin perder lo que calculó el sistema. Es lo que deja explicar un número meses después: qué calculó el motor, qué se pagó y por qué.

#### Por qué un solo modelo de solicitud

En SALAR cada tipo tiene sus etiquetas y su forma de aprobar. El propio informe propone unificarlos (Fase 3): un solo aprendizaje para RR.HH. y una sola bandeja.

#### Por qué el colaborador ve las mismas pantallas

Al cambiar de módulo, el colaborador no tiene que aprender nada. Solo se agregó lo que Pro trae y Asistencia no: dos jornadas, el horario de un día que viene, compensar y cambiar el horario (propuestas A1, B1 y C1, elegidas el 15 de diciembre de 2026).

#### Por qué la jornada es el día y sus partes, tramos

Para cualquier persona la jornada es el día completo («de 9 a 6 con el almuerzo en medio»). SALAR llamaba jornada a cada mitad (H1, H2) y confundía. Cambiar los nombres no toca el cálculo, que ya miraba cada parte por separado.

#### Por qué la marca faltante es un sí o no, y después cuánto

En otros sistemas (Buk, Talana, ADP) una marca olvidada se corrige antes de cerrar, no se descuenta en partes. Por eso primero se pregunta si se descuenta; las tres cantidades de SALAR (toda, la mitad, un cuarto) se conservan debajo para las empresas que ya las usan. Con lo de fábrica el resultado es igual al de SALAR.

#### Por qué una hora extra es un acuerdo

Quedarse no es trabajar: la gente se queda conversando o esperando. Y el colaborador puede tener un compromiso: el jefe no le impone horas extra. Por eso hace falta el sí de las dos partes y se paga lo menor entre lo acordado y lo marcado. Si el jefe lo pidió de palabra, el colaborador lo regulariza después, mientras el mes esté abierto: el cierre es el límite natural porque después ya se pagó.

#### Por qué quién aprueba se elige por tipo

Con cinco tipos, ver las cinco listas a la vista es más claro que una regla con excepciones. Las horas extra se pagan y algunas empresas quieren que RR.HH. confirme después del jefe; un permiso de una hora no lo necesita.

#### Por qué los feriados van en una sola tabla

Dos tablas seguidas no escalan: cada año suma ocasionales y la segunda tabla se va hacia abajo. Una tabla con filtros (tipo, alcance, año) y páginas aguanta muchos años y muchas regionales, y abre donde está lo próximo.

#### Por qué el colaborador ve todo su historial y no marca días pasados

SALAR tiene «Días previos visibles» (2 días) en el marcador virtual. Lo quitamos. Ver sus marcas no hace daño: en Mi asistencia el colaborador ve la semana y, en «Ver el mes», todos los meses, sin límite. Lo que sí importa es que desde el celular o la web **solo se marca el momento**: una marca puesta días después no distingue a quien olvidó marcar de quien no vino. Lo que esté mal de un día pasado se pide con «Corregir una marca» y lo decide su jefe.

#### Por qué la ubicación aproximada no bloquea

Con un límite de 100 m y una computadora que falla por un kilómetro, bloquear dejaría sin marcar a quien sí está en su oficina. Dejar pasar sin decir nada abriría la puerta a marcar desde cualquier lado. Marcar y revisar cuida las dos cosas.

#### Por qué dónde marca va en Grupos y asignación

Se decide sobre una persona y por un tiempo, igual que su horario. Puntos de marcación queda para los lugares: los equipos y el mapa.

#### Por qué no hay «aprobar todos» en Rostros

La revisión existe para que nadie registre un rostro que no es el suyo. Aprobar sin mirar la deja sin sentido.

## Anexo · El módulo en el prototipo, hoy

*Cómo está construido Asistencia Pro en el prototipo al 31 de diciembre de 2026. Todo sale del código de este repositorio.*

### Las pantallas y sus archivos

| Dirección | Archivo | Qué hay |
| --- | --- | --- |
| `/asistencia-pro` | `pages/asistenciaPro/InicioPro.jsx` | Inicio |
| `/asistencia-pro?ver=indicadores` | `pages/asistenciaPro/Indicadores.jsx`, `data/asistenciaPro/indicadores.js` | Inicio › Indicadores |
| `/asistencia-pro/horarios` | `Horarios.jsx`, `HorarioEditor.jsx` | Horarios y su editor |
| `/asistencia-pro/grupos` | `Grupos.jsx`, `MasDeUnaSucursal.jsx` | Grupos y asignación |
| `/asistencia-pro/programacion` | `Programacion.jsx` | Programación |
| `/asistencia-pro/marcaciones` | `Marcaciones.jsx` | Marcaciones |
| `/asistencia-pro/rostros` | `Rostros.jsx` (usa `RevisarRostro` de Asistencia) | Rostros y sus reglas |
| `/asistencia-pro/bandeja` | `Bandeja.jsx`, `solicitudesComunes.jsx` | Por aprobar |
| `/asistencia-pro/permisos` … `/cambios` | `Permisos.jsx`, `Vacaciones.jsx`, `HorasExtra.jsx`, `Compensaciones.jsx`, `Cambios.jsx` | Las solicitudes |
| `/asistencia-pro/procesamiento` | `Procesamiento.jsx`, `TablaCierre.jsx`, `Revisar.jsx`, `procesamiento.css` | Procesar, revisar y cerrar |
| `/asistencia-pro/reportes` | `Reportes.jsx`, `Ranking.jsx`, `useHechos.js`, `ReporteClientes.jsx`, `BotonExportar.jsx`, `reportePdf.js` | Reportes |
| `/asistencia-pro/parametros`, `/calendario`, `/marcadores` | `Parametros.jsx`, `Calendario.jsx`, `Marcadores.jsx` | Configurar |
| Mi espacio | `components/asistenciaPro/MarcadorPro.jsx`, `PedidosPro.jsx` | Lo del colaborador (y desde 1.1: «Ya las trabajé», responder una propuesta y la línea de aviso) |
| Mi espacio | `components/asistenciaPro/Terminal.jsx`, `TerminalPro.jsx`, `EquipoPro.jsx`, `terminal.css` | La terminal: ubicación, lectura y despedida. La comparte Asistencia (`components/asistencia/FlujoMarca.jsx`) |
| Mi espacio | `components/asistenciaPro/RostroPro.jsx`, `PorAprobarPro.jsx` | Registro del rostro y lo que aprueba el jefe |
| Barra superior | `components/layout/EncabezadoPropuesta.jsx`, `components/asistenciaPro/partes.js` | Selector «Todo el módulo / Parte 1 / Parte 2 / Parte 3» para revisar el módulo por partes (solo filtra el menú; herramienta de revisión) |

### Los datos y la lógica

| Archivo | Qué hay |
| --- | --- |
| `context/AsistenciaProContext.jsx` | El estado del módulo, el procesamiento, las solicitudes y `marcarApp` |
| `data/asistenciaPro/motor.js` | El motor: funciones puras, el tiempo en segundos desde el 1/1/2026 |
| `data/asistenciaPro/cierre.js` | Qué marcación falta revisar, cómo se completa y el detalle de tolerancia y ausencias |
| `data/asistenciaPro/semilla.js` | Lo de fábrica: parámetros, horarios, períodos, feriados, marcadores y grupos de la demo |
| `data/asistenciaPro/solicitudes.js` | Tipos, estados, motivos, parámetros de solicitudes y saldos |
| `data/asistenciaPro/colaborador.js` | El día del colaborador, la marca que sigue y sus pedidos |
| `hooks/useUbicacion.js` | Pide la ubicación y aplica la cuenta de 5.3 (`comparar`) |
| `data/asistenciaPro/sucursalesExtra.js` | En qué sucursales puede marcar hoy (`dondeMarca`) |
| `hooks/useRostroPro.js`, `hooks/useEquipoPro.js` | Cómo está su rostro; el equipo del jefe y lo que le toca aprobar |
| `hooks/useProColaborador.js` | Decide si el colaborador usa Pro (Configuración › Módulos) |

### En qué se aparta de este documento

- Las marcaciones de la demo se generan solas (deterministas) para cada colaborador y día pasado; solo se guardan las manuales, las de la app y las del Excel.
- Todo se guarda en el navegador con llaves `ap_*`, aparte de Asistencia, salvo lo que sigue.
- Los puntos de las sucursales (`at_geocercas`) y los rostros (`at_biometria`) se comparten con Asistencia.
- El parecido con la foto de la ficha y «desde qué teléfono» son de ejemplo.
- Los usuarios de la demo empiezan sin rostro, para que la primera marca lo registre.
- La demo simula que está en su lugar, para no pedir la ubicación; «Demo: ubicación real» usa la del navegador. El reconocimiento del rostro sigue simulado.

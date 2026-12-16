Souly HR · Módulo Asistencia Pro · Pruebas para QA

# Pruebas de Asistencia Pro

- **Versión del módulo:** 1.0
- **Fecha:** 15 de diciembre de 2026
- **Documento del módulo:** modulo-asistencia-pro.html

El plan de pruebas de Asistencia Pro, para quien lo testea. Cada caso dice qué se prueba, qué requisito (RF) y qué regla de negocio (BR) prueba, los pasos y lo que tiene que pasar. Se mantiene junto con el documento del módulo: cuando cambia una regla o una pantalla, cambia su prueba.

## Antes de empezar

- **Dónde:** el prototipo publicado (Vercel) o `npm run dev` en `http://localhost:5173`. Navegador de escritorio, 1440 × 900 o más; el teléfono se prueba en el marco de la misma web.
- **Elegir el módulo:** Configuración › Módulos › **Asistencia Pro** y confirmar. Sin esto, el riel muestra Asistencia y nada de Pro aparece.
- **Datos:** los de la demo de Pro nacen solos la primera vez: 3 regionales (Oriente 30, Occidente 19 y Valles 21 colaboradores), 3 horarios, 7 grupos, 12 marcadores, marcaciones de cada día desde el 1 de septiembre de 2026 hasta ayer y unas 30 solicitudes. Los períodos son **Octubre 2026** (septiembre trabajado), **Noviembre 2026** (octubre), **Diciembre 2026** (noviembre) y **Enero 2027** (diciembre).
- **Quién:** las pantallas de RR.HH. se prueban como **Juan Pérez Gómez · Administrador HR**. El teléfono, como **Carlos Mendoza Ríos** (menú lateral › «Ver la demo como» › Colaborador Mobile — Tecnología): Occidente, Sucursal Sopocachi, Administrativo 48 h (L–V 08:00–12:00 y 13:00–17:30, sábado 08:00–13:30).
- **Volver a empezar:** borrar los datos del sitio en el navegador (o una ventana privada) y volver a elegir Asistencia Pro.
- **Cómo reportar:** el ID del caso (QA‑ASP‑NN), qué se hizo, qué pasó, qué se esperaba y una captura. En «Resultado» se marca **✓** (pasa), **✗** (falla) o **—** (no se pudo probar).
- **Siempre, en todas las pruebas:** toda acción con consecuencias pide confirmación en una ventana antes de aplicarse; las tablas dicen «Colaborador»; los tiempos de atraso y abandono se ven mm:ss; nada se ve cortado ni se sale del ancho de la pantalla.

## 1 · Elegir el módulo

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑01 | De fábrica, Asistencia | En un navegador limpio, abrir Configuración › Módulos | La tarjeta «Asistencia» está elegida; el riel muestra «Asistencia» y no «Asistencia Pro» | BR‑ASP‑030 |   |
| QA‑ASP‑02 | Pasar a Pro pide confirmación | Tocar la tarjeta «Asistencia Pro» | Ventana «¿Pasar a Asistencia Pro?» que avisa que no se borra nada; Cancelar no cambia nada | BR‑ASP‑030 |   |
| QA‑ASP‑03 | Con Pro, solo Pro en el riel | Confirmar el cambio | El riel muestra «Asistencia Pro» y no «Asistencia» | BR‑ASP‑030 |   |
| QA‑ASP‑04 | Una dirección de Asistencia lleva a Pro | Con Pro elegida, escribir `/asistencia` en la barra | Lleva a `/asistencia-pro` | BR‑ASP‑030 |   |
| QA‑ASP‑05 | Volver a Asistencia no borra nada | Elegir Asistencia y abrir Asistencia › Hoy | Todo está como antes del cambio; al volver a Pro, lo de Pro sigue | BR‑ASP‑030 |   |

## 2 · Inicio

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑06 | Las cinco tarjetas de la cadena | Abrir Asistencia Pro | Configurar, Planificar, Capturar, Justificar y Liquidar, cada una con su cifra (4 períodos · 14 feriados; 3 horarios · 7 grupos; 12 marcadores; N por aprobar; 0 de 3 regionales cerradas) | RF‑ASP‑001 |   |
| QA‑ASP‑07 | Cada tarjeta lleva a su pantalla | Tocar «Justificar» | Abre Por aprobar | RF‑ASP‑001 |   |
| QA‑ASP‑08 | Procesamiento por regional | Cambiar el período en la tabla de abajo | Cambian fechas y estados de Oriente, Occidente y Valles; tocar una fila abre Procesamiento en esa regional | RF‑ASP‑002 |   |

## 3 · Horarios

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑09 | El catálogo | Abrir Planificar › Horarios | Administrativo 48 h, Comercial 40 h y Turno noche almacén, con sus horas por semana | RF‑ASP‑007 |   |
| QA‑ASP‑10 | Dos jornadas por día | Abrir Administrativo 48 h | De lunes a viernes, H1 08:00–12:00 y H2 13:00–17:30; sábado una jornada 08:00–13:30; domingo libre | RF‑ASP‑003 |   |
| QA‑ASP‑11 | Agregar la segunda jornada | En un día con una jornada, agregar otra y guardar | El día queda con H1 y H2; las horas por semana se recalculan | RF‑ASP‑003, 007 |   |
| QA‑ASP‑12 | Turno que cruza la medianoche | Abrir Turno noche almacén | 22:00–06:00, con recargo nocturno y restringido | RF‑ASP‑004 · BR‑ASP‑003 |   |
| QA‑ASP‑13 | La cabecera | Mirar la cabecera de un horario | Tolerancia de atraso y de adelanto, tiempos muertos de HE, programar feriados, recargo nocturno, restringido, detección de falta y regionales | — |   |
| QA‑ASP‑14 | Ventana y valor de falta por jornada | Abrir una jornada | Minutos antes y después para la entrada y la salida (180) y valor de falta (0,5) | BR‑ASP‑009, 013 |   |
| QA‑ASP‑15 | Desactivar, no borrar | Desactivar un horario | Pide confirmación; queda «Inactivo» en la lista y no se ofrece para asignar | RF‑ASP‑005 · BR‑ASP‑004 |   |
| QA‑ASP‑16 | Crear un horario | «Nuevo horario», completar y guardar | Aparece en la lista con su código | — |   |

## 4 · Grupos y asignación

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑17 | Los grupos de la demo | Abrir Grupos y asignación | Administrativos, Comerciales y Almacén noche por regional, con su horario vigente y sus miembros | — |   |
| QA‑ASP‑18 | Asignar desde una fecha | Editar un grupo › nueva asignación desde el 1 del mes que viene | La anterior termina el día antes; la nueva aparece como próxima | RF‑ASP‑008 · BR‑ASP‑002 |   |
| QA‑ASP‑19 | Agregar un miembro | Editar un grupo › agregar colaborador | Queda en el grupo y su programación usa ese horario | RF‑ASP‑010 |   |
| QA‑ASP‑20 | Horario individual | «Asignar horario individual» a alguien | Su programación muestra el individual, no el del grupo | RF‑ASP‑009 · BR‑ASP‑001 |   |
| QA‑ASP‑21 | Volver al del grupo | «Volver al horario del grupo» | Pide confirmación; desde hoy usa el del grupo; lo pasado no cambia | RF‑ASP‑009 |   |

## 5 · Programación

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑22 | La semana | Abrir Programación | Una fila por colaborador y una columna por día, con el horario de cada día; «Esta semana» y flechas para moverse | RF‑ASP‑011 |   |
| QA‑ASP‑23 | Reprogramar con motivo | Tocar una celda › «Reprogramar» › otro horario, sin motivo y con motivo | Sin motivo no se guarda; con motivo pide confirmación y la celda queda en violeta | RF‑ASP‑012 · BR‑ASP‑001 |   |
| QA‑ASP‑24 | Dar el día libre | Reprogramar un día como libre | La celda dice «Libre»; al procesar, ese día no tiene falta | BR‑ASP‑001 |   |
| QA‑ASP‑25 | Volver a su horario | En un día reprogramado, «Volver a su horario» | Vuelve al del grupo o individual | RF‑ASP‑011 |   |
| QA‑ASP‑26 | No en período cerrado | Cerrar un período (ver QA‑ASP‑68) y reprogramar un día de esas fechas | La acción está apagada: «El período está cerrado» | RF‑ASP‑013 · BR‑ASP‑027 |   |

## 6 · Marcaciones

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑27 | La lista | Abrir Capturar › Marcaciones | De fábrica, la última semana hasta hoy; columnas Colaborador, Día, Hora (al segundo), Tipo, Origen, Marcador y Estado | BR‑ASP‑005 |   |
| QA‑ASP‑28 | Filtros | Filtrar por regional, origen, estado y fechas, y buscar un nombre | La lista y su número cambian | — |   |
| QA‑ASP‑29 | Registrar a mano | «Registrar» › colaborador, fecha, hora, sin motivo y con motivo | Sin motivo no se guarda; con motivo, confirmación y queda con origen «Manual» | RF‑ASP‑014 |   |
| QA‑ASP‑30 | No a futuro | Registrar con una fecha de mañana | No deja guardar | RF‑ASP‑014 |   |
| QA‑ASP‑31 | Anular con motivo | Menú de una fila › Anular, sin motivo y con motivo | Sin motivo no se anula; con motivo, confirmación y queda «Anulada» con su motivo al pasar el ratón | RF‑ASP‑016 · BR‑ASP‑006 |   |
| QA‑ASP‑32 | Restaurar | Menú de la anulada › Restaurar | Confirmación y vuelve a «Vigente» | RF‑ASP‑016 |   |
| QA‑ASP‑33 | Importar Excel: revisar | «Importar Excel» › «Cargar un ejemplo» | Cada fila con su resultado: las válidas listas y las malas con el motivo (código inexistente, fecha no válida, fecha futura, período cerrado) | RF‑ASP‑015 · BR‑ASP‑008 |   |
| QA‑ASP‑34 | Importar Excel: solo las válidas | Confirmar la importación | Entran solo las válidas, con origen «Excel» | RF‑ASP‑015 · BR‑ASP‑008 |   |
| QA‑ASP‑35 | No en período cerrado | Con un período cerrado, abrir el menú de una marca de esas fechas | Anular y Restaurar están apagados con «El período está cerrado» | RF‑ASP‑017 · BR‑ASP‑027 |   |
| QA‑ASP‑36 | Marcadores | Pestaña Marcadores | Un biométrico por sucursal y un marcador virtual por regional (12) | BR‑ASP‑005 |   |

## 7 · Por aprobar

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑37 | Una bandeja para todo | Abrir Justificar › Por aprobar | Lo pendiente de los cinco tipos, de lo más viejo a lo más nuevo, con colaborador, tipo, fechas, detalle y días esperando | RF‑ASP‑019 · BR‑ASP‑017 |   |
| QA‑ASP‑38 | La cuenta en el menú | Mirar «Por aprobar» en el menú | Muestra cuántas hay; baja al aprobar una | RF‑ASP‑022 |   |
| QA‑ASP‑39 | Aprobar | Abrir una › Aprobar | Confirmación; sale de la bandeja y su pantalla la muestra «Aprobado» | BR‑ASP‑017 |   |
| QA‑ASP‑40 | Rechazar con motivo | Abrir otra › Rechazar sin motivo y con motivo | Sin motivo no se rechaza; con motivo queda «Rechazado» | RF‑ASP‑020 · BR‑ASP‑017 |   |
| QA‑ASP‑41 | Las que pasaron el plazo | Mirar las que esperan más de 3 días | La cifra «Con recordatorio» las cuenta y se marca en ámbar | RF‑ASP‑021 |   |

## 8 · Permisos

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑42 | El catálogo de motivos | Abrir Permisos › Motivos | Código, grupo, motivo, si pide adjunto, si es con goce, cuántas veces se usó y estado | — |   |
| QA‑ASP‑43 | Adjunto obligatorio | «Registrar permiso» › Diego Morales › Baja médica (CNS), sin adjunto | Aviso «pide un adjunto» y no se guarda | RF‑ASP‑023 · BR‑ASP‑018 |   |
| QA‑ASP‑44 | Días máximos | Matrimonio (3 días) por 4 días | Aviso «es de hasta 3 días» y no se guarda | BR‑ASP‑018 |   |
| QA‑ASP‑45 | No se cruza | Pedir un permiso en días de otro permiso o vacación vivos del mismo colaborador | Aviso y no se guarda | RF‑ASP‑024 · BR‑ASP‑018 |   |
| QA‑ASP‑46 | Por hora | Permiso por hora de 09:00 a 11:00 | Se guarda con su horario | — |   |
| QA‑ASP‑47 | Compensación sin saldo | Permiso «Compensación de horas» de un día para alguien sin saldo | Aviso de saldo y no se guarda | RF‑ASP‑026 · BR‑ASP‑022 |   |
| QA‑ASP‑48 | Enviar o aprobar directamente | Registrar uno con «Aprobar directamente» | Queda «Aprobado» sin pasar por la bandeja | BR‑ASP‑017 |   |

## 9 · Vacaciones

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑49 | La lista | Abrir Vacaciones | Solicitudes y programadas, con días, estado y saldo | — |   |
| QA‑ASP‑50 | El kárdex | Tocar un colaborador | Sus gestiones con ganados, tomados y saldo; lo pendiente aparte | RF‑ASP‑027, 028 · BR‑ASP‑021 |   |
| QA‑ASP‑51 | Días por antigüedad | Comparar alguien con 3 años y alguien con 6 | 15 por gestión hasta los 4 años; 20 desde los 5 | RF‑ASP‑027 · BR‑ASP‑021 |   |
| QA‑ASP‑52 | Días hábiles | Pedir de viernes a lunes | Cuenta 3 días: viernes, sábado y lunes; el domingo no | BR‑ASP‑021 |   |
| QA‑ASP‑53 | No más que el saldo | Pedir más días que el saldo | Aviso y no se guarda | RF‑ASP‑029 |   |
| QA‑ASP‑54 | Justifica al procesar | Aprobar una vacación de octubre, procesar Noviembre 2026 y abrir la revisión de esa persona | Esos días dicen «Vacación» y no suman falta | BR‑ASP‑016 |   |

## 10 · Horas extra

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑55 | La lista | Abrir Horas extra | Potenciales, pedidas, aprobadas, con su estado | — |   |
| QA‑ASP‑56 | Lo que muestran las marcaciones | «Registrar horas extra» › Diego Morales › un día pasado | El horario, a qué hora marcó y las sugeridas | RF‑ASP‑031 · BR‑ASP‑019 |   |
| QA‑ASP‑57 | Usar las sugeridas | «Usar las sugeridas» | Llena las horas efectivas con lo sugerido | RF‑ASP‑031 |   |
| QA‑ASP‑58 | No más que lo sugerido más el margen | Escribir más que lo sugerido + 10 min | Aviso y no se guarda | RF‑ASP‑032 · BR‑ASP‑019 |   |
| QA‑ASP‑59 | Bloquea procesar | Procesamiento › Diciembre 2026 · Oriente › Procesar | «2 solicitudes de horas extra sin aprobar…» y el botón «Ir a Por aprobar» | RF‑ASP‑043 · BR‑ASP‑020 |   |
| QA‑ASP‑60 | La aprobada en la revisión | Aprobar HE de un día con respaldo, procesar y abrir la revisión | La columna «Apr.» muestra lo aprobado, hasta la potencial | RF‑ASP‑048 · BR‑ASP‑019 |   |

## 11 · Trabajos por compensar

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑61 | Registrar | «Registrar trabajo por compensar» › fecha pasada, horas, qué hizo | Calcula «por compensar» con el coeficiente del día | RF‑ASP‑034 · BR‑ASP‑022 |   |
| QA‑ASP‑62 | No a futuro | Elegir una fecha que viene | No se puede | RF‑ASP‑034 |   |
| QA‑ASP‑63 | El saldo | Aprobar una y mirar el saldo del colaborador | Sube lo aprobado | RF‑ASP‑035 · BR‑ASP‑022 |   |
| QA‑ASP‑64 | Coeficiente | Parámetros › Solicitudes › coeficiente de domingo 1,5; registrar 4 h un domingo | Por compensar: 6 h | BR‑ASP‑022 |   |

## 12 · Cambios de horario

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑65 | Solo horarios no restringidos | «Registrar» › elegir horario | No aparece el Turno noche almacén | RF‑ASP‑006 · BR‑ASP‑023 |   |
| QA‑ASP‑66 | Aprobado reemplaza la programación | Aprobar un cambio y abrir Programación en esa semana | La celda muestra el horario nuevo | RF‑ASP‑036 · BR‑ASP‑023 |   |
| QA‑ASP‑67 | Calcula con el horario nuevo | Con un cambio aprobado en un período, procesar y abrir la revisión | Ese día lo programado es el del horario nuevo | BR‑ASP‑001 |   |

## 13 · Procesamiento

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑68 | Procesar | Liquidar › Procesamiento › Noviembre 2026 · Occidente › Procesar | La ventana revisa horarios, marcadores y pendientes; «Sí, procesar» deja «En revisión» con un colaborador por fila | RF‑ASP‑038 · BR‑ASP‑026 |   |
| QA‑ASP‑69 | Las fechas del período | Mirar las fechas junto a los filtros | 01/10/2026 – 31/10/2026 | BR‑ASP‑026 |   |
| QA‑ASP‑70 | Cada regional por su lado | Procesar Occidente y mirar Oriente | Oriente sigue «Sin procesar» | BR‑ASP‑026 |   |
| QA‑ASP‑71 | Volver a procesar conserva ajustes | Ajustar una jornada (QA‑ASP‑78), «Volver a procesar» | El ajuste sigue en azul | RF‑ASP‑039 · BR‑ASP‑025 |   |
| QA‑ASP‑72 | Cerrar | «Cerrar período» | Confirmación; queda «Cerrado»; aparecen «Resumen para planilla» y «Reabrir» | RF‑ASP‑040 · BR‑ASP‑027 |   |
| QA‑ASP‑73 | Resumen para planilla | «Resumen para planilla» | Baja un CSV con una fila por colaborador: código, colaborador, regional, sucursal, período, faltas, atraso, abandono, HE aprobadas, recargo nocturno, tiempo programado y trabajado | RF‑ASP‑042 |   |
| QA‑ASP‑74 | Reabrir con motivo | «Reabrir» sin motivo y con motivo | Sin motivo no se reabre; con motivo, confirmación y «En revisión» | RF‑ASP‑041 · BR‑ASP‑028 |   |
| QA‑ASP‑75 | Historial | «Historial» | Procesó, cerró y reabrió, con quién, cuándo y el motivo | RF‑ASP‑041 |   |

## 14 · Revisar asistencia

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑76 | La revisión | Con Noviembre 2026 · Occidente en revisión, tocar un colaborador | Sus datos, seis cifras y una fila por jornada con Entrada y Salida (Prog. y Efe.), Faltas, Atraso y Abandono (CAL y EFE), Horas extra (Pot. y Apr.), Rec. noct., TP y TEF | RF‑ASP‑044 · BR‑ASP‑024 |   |
| QA‑ASP‑77 | Dos jornadas por día | Mirar un día de lunes a viernes de alguien con Administrativo 48 h | Dos filas: «Jue. 1» y «Jue. 1 · H2» | BR‑ASP‑009 |   |
| QA‑ASP‑78 | Ajustar EFE con motivo | Tocar una jornada, cambiar el EFE de faltas, sin motivo y con motivo | Sin motivo no se guarda; con motivo, confirmación; la celda EFE queda en azul y «Ajustes» sube a 1 | RF‑ASP‑045, 046 · BR‑ASP‑024 |   |
| QA‑ASP‑79 | CAL no cambia | Después del ajuste, mirar CAL | CAL sigue con el valor calculado | BR‑ASP‑024 |   |
| QA‑ASP‑80 | Pasar al siguiente | Flechas de arriba | Cambia de colaborador sin volver a Procesamiento; «N de M» | — |   |
| QA‑ASP‑81 | Días libres y feriados | Mirar un sábado de alguien de Comercial 40 h | «Libre» en la fila | BR‑ASP‑014 |   |
| QA‑ASP‑82 | Solo lectura en cerrado | Con el período cerrado, tocar una jornada | No abre «Ajustar jornada» | RF‑ASP‑047 · BR‑ASP‑027 |   |

## 15 · Reportes

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑83 | Seis pestañas | Abrir Liquidar › Reportes | Control de asistencia, Marcaciones faltantes, Atrasos, Ausencias, Horas extra y Resultados por período | — |   |
| QA‑ASP‑84 | Filtro de fechas | En Control, elegir últimos 7 días, últimos 30, un período y un rango | La tabla cambia; el rango se ve en las fechas | RF‑ASP‑049 |   |
| QA‑ASP‑85 | Marcaciones faltantes | Abrir la pestaña | Jornadas con una sola marca y sin permiso que las cubra; el enlace lleva a Marcaciones | RF‑ASP‑051 |   |
| QA‑ASP‑86 | Atrasos por tramos | Abrir Atrasos | Por colaborador: veces, total, promedio y los tramos hasta 5, 6 a 15, 16 a 30 y más de 30 min | RF‑ASP‑049 |   |
| QA‑ASP‑87 | Resultados por período | Abrir Resultados con un período procesado | Lo que va a planilla (EFE), el estado de cada regional y «Atraso a disminuir» | RF‑ASP‑050 |   |
| QA‑ASP‑88 | Exportar | «Exportar» en cualquier pestaña | Baja un CSV con lo que se ve y los mismos filtros | — |   |
| QA‑ASP‑89 | Sin procesar | Resultados con un período sin procesar | Mensaje con «Ir a Procesamiento» | RF‑ASP‑050 |   |

## 16 · Parámetros, períodos y feriados

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑90 | Cinco pestañas | Abrir Configurar › Parámetros | Generales, Faltas, Atrasos, Recargo nocturno y Solicitudes, con los valores de fábrica (3 min entre marcaciones, 10 min de validación de HE, 20:00–06:00, aprobación por su jefe, recordatorio 3 días) | RF‑ASP‑052 |   |
| QA‑ASP‑91 | Lo cerrado no se mueve | Cambiar «minutos entre marcaciones» con un período cerrado | El cerrado sigue igual; el cambio vale al procesar otro | RF‑ASP‑052 · BR‑ASP‑027 |   |
| QA‑ASP‑92 | Bloqueo por HE apagado | Parámetros › Solicitudes › apagar el bloqueo y procesar Diciembre 2026 · Oriente | Ya no bloquea | BR‑ASP‑020 |   |
| QA‑ASP‑93 | Períodos | Abrir Períodos y feriados | Cada período con el nombre del mes de la planilla y el mes anterior como fechas | BR‑ASP‑026 |   |
| QA‑ASP‑94 | Feriado departamental | Mirar el Aniversario de Santa Cruz (24/09) | Solo para Oriente | RF‑ASP‑053 · BR‑ASP‑014 |   |

## 17 · El colaborador en el teléfono

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑95 | La franja del Inicio | Como Carlos, teléfono › Inicio | Día, hora, «Turno 08:00–12:00 · 13:00–17:30» completo (sin cortarse), «Sin marcar» y el botón «Entrada» | RF‑ASP‑054 · BR‑ASP‑029 |   |
| QA‑ASP‑96 | Confirmar antes de escanear | Tocar «Entrada» | «Va a marcar su entrada», la hora, si llega a tiempo o tarde, «Sucursal Sopocachi · con su rostro» y «Escanear rostro» | BR‑ASP‑029 |   |
| QA‑ASP‑97 | Marcar | «Escanear rostro» › ubicación › rostro | «Entrada registrada» con la hora y «¡Que tenga un gran día!»; «Listo» vuelve | BR‑ASP‑005 |   |
| QA‑ASP‑98 | La marca que sigue | Marcar cuatro veces seguidas | El botón dice, en orden: Entrada, Salida de la mañana, Entrada de la tarde, Salida; después, «Listo por hoy» | RF‑ASP‑054 · BR‑ASP‑029 |   |
| QA‑ASP‑99 | El almuerzo | Después de la salida de la mañana | La franja dice «Almuerzo · vuelve a las 13:00» | BR‑ASP‑029 |   |
| QA‑ASP‑100 | La marca llega a RR.HH. | Como Juan, Marcaciones, buscar a Carlos | Sus marcas de hoy con origen «App» y el marcador virtual de Occidente | RF‑ASP‑018 · BR‑ASP‑005 |   |
| QA‑ASP‑101 | Mi asistencia | Zona HR › Mi asistencia | La tarjeta de hoy con la etiqueta del momento, el reloj y el botón de lo que sigue; Esta semana con su resumen | RF‑ASP‑054 |   |
| QA‑ASP‑102 | Un día que pasó | Tocar ayer en Esta semana | Sus marcas por jornada (Mañana y Tarde) con cuánto antes o después, y «¿Algo está mal? Corregir una marca» | — |   |
| QA‑ASP‑103 | Un día que viene | Tocar un día que viene | «le toca», Mañana 08:00 – 12:00 y Tarde 13:00 – 17:30, y «Pedir otro horario para ese día» | RF‑ASP‑055 |   |
| QA‑ASP‑104 | Pedir un cambio de horario | «Pedir otro horario para ese día» › elegir horario › Enviar | «Ese día le toca…»; solo horarios no restringidos; aviso verde «Pidió un cambio de horario» | BR‑ASP‑023 |   |
| QA‑ASP‑105 | Trabajo por compensar | «+» › Trabajo por compensar › horas y qué hizo › Enviar | Calcula «Por compensar · hábil × 1»; dice el saldo; aviso verde | BR‑ASP‑022 |   |
| QA‑ASP‑106 | Corregir una marcación | «+» › Corregir una marcación › día, qué marca, a qué hora, qué pasó | Se envía como permiso «Olvido de marcación» y aparece en Por aprobar | RF‑ASP‑056 |   |
| QA‑ASP‑107 | ¿Qué necesita? | Zona HR › Mis solicitudes › pedir algo nuevo | «Su tiempo» con Vacación (saldo de Pro), Permiso, Horas extra, Trabajo por compensar y Cambio de horario; sin Trabajo remoto | BR‑ASP‑030 |   |
| QA‑ASP‑108 | Mis solicitudes | Abrir Mis solicitudes | Lo pedido en Pro con «Por aprobar», «Aprobada», «No aprobada» o «Cancelada»; cancelar una pendiente pide confirmación | RF‑ASP‑058 |   |

## 18 · El colaborador en la web y con Asistencia

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑109 | Mi asistencia web | Con Pro, abrir Mi espacio › Zona HR › Mi asistencia en la web | Hoy y la semana a la izquierda, Mi mes a la derecha | — |   |
| QA‑ASP‑110 | Con Asistencia, todo como antes | Elegir Asistencia y abrir el Inicio del teléfono como Carlos | La franja de siempre (Turno 08:30–18:00, «Marcar entrada») y lo de Asistencia | BR‑ASP‑030 |   |
| QA‑ASP‑111 | Sin ficha | Con Pro, abrir Mi asistencia con un usuario que no está en el directorio | «Su usuario no está en el directorio de colaboradores…» | BR‑ASP‑030 |   |

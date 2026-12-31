Souly HR · Módulo Asistencia Pro · Pruebas para QA

# Pruebas de Asistencia Pro

- **Versión del módulo:** 1.4
- **Fecha:** 31 de diciembre de 2026
- **Documento del módulo:** modulo-asistencia-pro.html

El plan de pruebas de Asistencia Pro, para quien lo testea. Cada caso dice qué se prueba, qué requisito (RF) y qué regla de negocio (BR) prueba, los pasos y lo que tiene que pasar. Se mantiene junto con el documento del módulo: cuando cambia una regla o una pantalla, cambia su prueba.

## Antes de empezar

- **Dónde:** el prototipo publicado (Vercel) o `npm run dev` en `http://localhost:5173`. Navegador de escritorio, 1440 × 900 o más; el teléfono se prueba en el marco de la misma web.
- **Elegir el módulo:** **Asistencia Pro** viene elegida de fábrica. Si el riel muestra Asistencia, elegirla en Configuración › Módulos y confirmar.
- **Datos:** los de la demo de Pro nacen solos la primera vez: 3 regionales (Oriente 30, Occidente 19 y Valles 21 colaboradores), 24 horarios (22 activos y 2 inactivos; los grupos usan tres: Administrativo 48 h, Comercial 40 h y Turno noche almacén), 7 grupos, 12 marcadores, marcaciones de cada día desde el 1 de septiembre de 2026 hasta ayer y unas 30 solicitudes. Los períodos son **Octubre 2026** (septiembre trabajado), **Noviembre 2026** (octubre), **Diciembre 2026** (noviembre) y **Enero 2027** (diciembre).
- **Quién:** las pantallas de RR.HH. se prueban como **Juan Pérez Gómez · Administrador HR**. El teléfono, como **Carlos Mendoza Ríos** (menú lateral › «Ver la demo como» › Colaborador Mobile — Tecnología): Occidente, Sucursal Sopocachi, Administrativo 48 h (L–V 08:00–12:00 y 13:00–17:30, sábado 08:00–13:30).
- **Volver a empezar:** borrar los datos del sitio en el navegador (o una ventana privada) y volver a elegir Asistencia Pro.
- **Cómo reportar:** el ID del caso (QA‑ASP‑NN), qué se hizo, qué pasó, qué se esperaba y una captura. En «Resultado» se marca **✓** (pasa), **✗** (falla) o **—** (no se pudo probar).
- **Siempre, en todas las pruebas:** toda acción con consecuencias pide confirmación en una ventana antes de aplicarse; las tablas dicen «Colaborador»; los tiempos de atraso y abandono se ven mm:ss; nada se ve cortado ni se sale del ancho de la pantalla.

## 1 · Elegir el módulo

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑01 | De fábrica, Asistencia Pro | En un navegador limpio, abrir Configuración › Módulos | La tarjeta «Asistencia Pro» está elegida; el riel muestra «Asistencia Pro» y no «Asistencia» | BR‑ASP‑030 |   |
| QA‑ASP‑02 | Pasar a Pro pide confirmación | Con «Asistencia» elegida, tocar la tarjeta «Asistencia Pro» | Ventana «¿Pasar a Asistencia Pro?» que avisa que no se borra nada; Cancelar no cambia nada | BR‑ASP‑030 |   |
| QA‑ASP‑03 | Con Pro, solo Pro en el riel | Confirmar el cambio | El riel muestra «Asistencia Pro» y no «Asistencia» | BR‑ASP‑030 |   |
| QA‑ASP‑04 | Una dirección de Asistencia lleva a Pro | Con Pro elegida, escribir `/asistencia` en la barra | Lleva a `/asistencia-pro` | BR‑ASP‑030 |   |
| QA‑ASP‑05 | Volver a Asistencia no borra nada | Elegir Asistencia y abrir Asistencia › Hoy | Todo está como antes del cambio; al volver a Pro, lo de Pro sigue | BR‑ASP‑030 |   |

## 2 · Inicio

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑06 | Los cinco pasos del mes | Abrir Asistencia Pro | En «El mes», el banner muestra Ajustes, Turnos, Marcaciones, Solicitudes y Cierre del mes, cada uno con su cifra; el que toca va resaltado | RF‑ASP‑001 |   |
| QA‑ASP‑07 | Cada paso lleva a su pantalla | Tocar «Solicitudes» | Abre Por aprobar | RF‑ASP‑001 |   |
| QA‑ASP‑08 | Procesamiento por regional | Cambiar el período en la tabla de abajo | Cambian fechas y estados de Oriente, Occidente y Valles; tocar una fila abre Procesamiento en esa regional | RF‑ASP‑002 |   |
| QA‑ASP‑221 | Un tema a la vez | Inicio › Indicadores › tocar «Llegadas tarde» en la fila de temas | El tema se llena de ámbar; la cifra grande, la curva, el aviso y las vistas de abajo pasan a llegadas tarde | RF‑ASP‑116 |   |
| QA‑ASP‑222 | Filtros demográficos | Elegir un sexo y después una edad | Dice «Estás viendo a N de 70 colaboradores»; cambian cifras, gráficos, hallazgos y tabla. La × de cada filtro lo quita | RF‑ASP‑117 |   |
| QA‑ASP‑223 | Varios meses | Período › «Últimos 12 meses» | Las cifras suman 12 meses y se comparan con los 12 anteriores en porcentaje, en proporción a los días de trabajo | RF‑ASP‑116, 117 |   |
| QA‑ASP‑224 | Tocar un mes | «Ver 12 meses» › en la curva, tocar mayo o su nombre | El período pasa a ser mayo y la curva lo muestra día por día | RF‑ASP‑116 |   |
| QA‑ASP‑225 | Comparar y ver quiénes | Dónde y quiénes › «Dónde faltan más» por Área › tocar «Operaciones» › «Ver solo este grupo» | La ventana lista a sus colaboradores; después, toda la pantalla queda filtrada por Operaciones | RF‑ASP‑118, 119 |   |
| QA‑ASP‑226 | Cruzar dos datos | Vista «Cruzar dos datos» › elegir Sexo por Edad › tocar una celda | Cada celda dice la cifra y cuántos son; al tocarla, quiénes | RF‑ASP‑118 |   |
| QA‑ASP‑227 | Una persona | Tocar a alguien en «Quiénes faltan más» o en «Todos los colaboradores» | Sus datos, sus cifras del período y sus 12 meses; sin el diagnóstico | RF‑ASP‑119 |   |
| QA‑ASP‑228 | El aviso del tema | En Ausentismo, tocar «Ver solo este grupo» | Filtra por ese grupo; el aviso de ese dato ya no se repite | RF‑ASP‑120 |   |
| QA‑ASP‑229 | La baja no se cuenta dos veces | Anotar los días de «Bajas médicas» › registrar en Remuneración › Bajas médicas los mismos días de una baja que ya está en Permisos | La cifra no cambia. Si la baja es de otros días en que debía trabajar, suma esos días | RF‑ASP‑121 |   |
| QA‑ASP‑230 | Descargar | Filtrar por un área › «Todos los colaboradores» › «Descargar» | El archivo trae solo a esos colaboradores, con sus datos y sus cifras | RF‑ASP‑117 |   |
| QA‑ASP‑231 | La noticia de Vía | Período «Diciembre 2026», sin filtros › tocar el botón de la franja azul | Dice «Menos faltas, más bajas médicas» y cuántos días; el botón baja hasta los temas, con Bajas médicas elegido. Con otro filtro o período, la frase cambia | RF‑ASP‑122 |   |
| QA‑ASP‑232 | Abre con el mes en curso | Inicio › Indicadores | Sale el mes en curso, con «Del … al …» hasta ayer y la curva día por día; no espera a los otros meses | RF‑ASP‑123 |   |
| QA‑ASP‑257 | Para reconocer | Inicio › Indicadores › «Para reconocer», arriba › tocar «Mejor asistencia» › «Ver a todos» | Cambia el podio; la ventana lista a todos con su puesto y su racha. Los iguales comparten el puesto | RF‑ASP‑137 |   |
| QA‑ASP‑258 | Para atender | «Para atender» › «Llegadas tarde» › tocar a alguien | Las barras pasan a ámbar, con el promedio marcado; se abren sus 12 meses | RF‑ASP‑137 |   |
| QA‑ASP‑259 | Sin vacaciones | «Para atender» › «Sin vacaciones» › abrir la lista | Solo quienes cumplieron el año y no salieron en 12 meses, con sus días sin tomar; «Ir a Vacaciones» lleva a la pantalla. Al aprobar una vacación de este mes que ya empezó, la persona sale de la lista | RF‑ASP‑138 |   |
| QA‑ASP‑260 | Con filtros | Filtrar por un área | Las dos tarjetas muestran solo a los de esa área y el promedio cambia | RF‑ASP‑137 |   |
| QA‑ASP‑233 | Alguien que ya no está | Desvincular a un colaborador con una solicitud pendiente › abrir Inicio y Por aprobar | Las dos pantallas abren y su solicitud no se cuenta | RF‑ASP‑124 |   |

## 3 · Horarios

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑09 | El catálogo | Abrir Turnos › Horarios | Una fila por horario y un cuadro por día: Administrativo 48 h dice 08:00–12:00 y 13:00–17:30 de lunes a viernes, 08:00–13:30 el sábado y «Libre» el domingo; en sus columnas, código ADM48, 48 h y 54 en «Lo usan» | RF‑ASP‑007 |   |
| QA‑ASP‑10 | Jornada en dos tramos | Abrir Administrativo 48 h | De lunes a viernes, Mañana 08:00–12:00 y Tarde 13:00–17:30; sábado un solo tramo 08:00–13:30; domingo libre | RF‑ASP‑003 |   |
| QA‑ASP‑11 | Partir la jornada | En un día con un tramo, «Agregar tramo (después del almuerzo)» y guardar | El día queda con Mañana y Tarde; las horas por semana se recalculan | RF‑ASP‑003, 007 |   |
| QA‑ASP‑12 | Turno que cruza la medianoche | Abrir Turno noche almacén | 22:00–06:00, con recargo nocturno y restringido | RF‑ASP‑004 · BR‑ASP‑003 |   |
| QA‑ASP‑13 | La cabecera | Mirar la cabecera de un horario | Tolerancia de atraso y de adelanto, tiempos muertos de HE, programar feriados, recargo nocturno, restringido, regionales y cambios de horario permitidos | — |   |
| QA‑ASP‑14 | Ventana y valor de falta por tramo | Abrir un tramo | Minutos antes y después para la entrada y la salida (180) y «Si falta, cuenta como 0,5 días»; no hay «Cuándo hay falta» | BR‑ASP‑009, 013 |   |
| QA‑ASP‑15 | Desactivar, no borrar | Desactivar un horario | Pide confirmación; queda «Inactivo» en la lista y no se ofrece para asignar | RF‑ASP‑005 · BR‑ASP‑004 |   |
| QA‑ASP‑16 | Crear un horario | «Nuevo horario»: poner nombre y código, revisar la semana y «Crear horario» | Aparece en la lista con su código | — |   |
| QA‑ASP‑146 | Muchos horarios | Mirar el pie y pasar a la página 2 | «1–10 de 22 horarios» y tres páginas; al buscar o filtrar vuelve a la primera | — |   |
| QA‑ASP‑147 | Buscar sin tildes | Escribir «almacen» | Queda Turno noche almacén; con algo que no existe dice «No hay horarios con ese filtro» | — |   |
| QA‑ASP‑148 | Abrir y acciones | Tocar una fila; volver y abrir «···» | La fila abre una ventana solo para leer, con «Editar horario»; «···» no la abre y ofrece Editar, Duplicar y Desactivar (apagado si alguien lo usa hoy) | RF‑ASP‑005 |   |
| QA‑ASP‑149 | Filtrar por regional | Elegir Occidente y después Oriente | Occidente: 17 horarios activos; Oriente: 22. Los de producción dicen «Solo Oriente y Valles» | RF‑ASP‑074 |   |
| QA‑ASP‑150 | Quitar una regional en uso | En ADM48 agregar solo Valles y guardar | No guarda: avisa que hay colaboradores con ese horario en Oriente y Occidente | RF‑ASP‑074 |   |
| QA‑ASP‑151 | Horas que no tienen sentido | En ADM48, lunes, poner la entrada de la tarde a las 11:00 y guardar | No guarda y dice qué día y qué corregir; con 13:00 deja guardar | RF‑ASP‑075 |   |
| QA‑ASP‑152 | Cambios permitidos | En ADM48 › Reglas, elegir «Solo los que elija» › COM40 y guardar; pedir un cambio para Diego Morales | El cambio ofrece solo COM40 (además del suyo); con la lista vacía avisa que no permite pedir cambios | RF‑ASP‑076 |   |
| QA‑ASP‑153 | Descanso | Abrir ADMC | 40 horas por semana: 08:00–16:30 con 30 min de descanso entre las 12:00 y las 14:00 | RF‑ASP‑078 |   |
| QA‑ASP‑154 | Flexible | `node herramientas/probar-motor-pro.mjs` | Todas las líneas de «flexible» y «descanso» dicen OK | RF‑ASP‑077 · RF‑ASP‑078 |   |
| QA‑ASP‑155 | Historial | Cambiar algo de un horario, guardar y volver a abrirlo | La carpeta «Historial» dice qué cambió, quién y cuándo | RF‑ASP‑079 |   |
| QA‑ASP‑159 | Crear un turno nocturno | «Nuevo horario» › Turno › «Nocturno»; después volver a «Mañana y tarde» | De lunes a viernes 22:00 a 06:00, «sale al día siguiente», 8 h por día; la columna dice «Entra y sale» y no ofrece tarde; Recargo nocturno queda prendido en Reglas. Al volver, regresan mañana y tarde y se apaga el recargo | RF‑ASP‑004 |   |
| QA‑ASP‑158 | La semana en una tabla | «Nuevo horario»: cambiar la salida de la tarde del lunes a 17:30 y tocar copiar; apagar y volver a prender el miércoles; prender el sábado y quitarle la tarde | Viene de lunes a viernes; copiar cambia martes a viernes y no toca los días libres; el miércoles vuelve con sus horas; el total por semana se actualiza solo | RF‑ASP‑003 · RF‑ASP‑007 |   |
| QA‑ASP‑157 | Campos como Parámetros | Abrir un horario; en «Reglas», subir y bajar la tolerancia con − y +, y en «Marcación y descanso» tocar el texto «Ventana de entrada (min)» | Los números llevan − y + con la unidad adentro; al tocar el texto no cambia ningún número; las ventanas no bajan de 5 min | RF‑ASP‑075 |   |
| QA‑ASP‑156 | Color del turno | Mirar Administrativo 48 h, Turno noche almacén y Producción turno 2 | El primero y el tercero en verde (Diurno); el segundo, en azul (Nocturno); los días libres, sin color; la leyenda dice «Diurno» y «Nocturno» | — |   |

## 4 · Grupos y asignación

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑17 | Los grupos de la demo | Abrir Grupos y asignación | Administrativos, Comerciales y Almacén noche por regional, con su horario vigente y sus miembros | — |   |
| QA‑ASP‑18 | Asignar desde una fecha | Editar un grupo › nueva asignación desde el 1 del mes que viene | La anterior termina el día antes; la nueva aparece como próxima | RF‑ASP‑008 · BR‑ASP‑002 |   |
| QA‑ASP‑19 | Agregar un miembro | Editar un grupo › agregar colaborador | Queda en el grupo y su programación usa ese horario | RF‑ASP‑010 |   |
| QA‑ASP‑20 | Horario individual | «Asignar horario individual» a alguien | Su programación muestra el individual, no el del grupo | RF‑ASP‑009 · BR‑ASP‑001 |   |
| QA‑ASP‑21 | Volver al del grupo | «Volver al horario del grupo» | Pide confirmación; desde hoy usa el del grupo; lo pasado no cambia | RF‑ASP‑009 |   |
| QA‑ASP‑210 | Buscar un grupo | Escribir «almacén», «COM40» o el nombre de un colaborador | Salen los grupos con ese nombre, ese horario o esa persona; vuelve a la página 1 | RF‑ASP‑109 |   |
| QA‑ASP‑211 | Un grupo grande | Editar Administrativos Oriente | Sus colaboradores de a 10 por página, con buscador; el que se agrega sale primero | RF‑ASP‑109 |   |
| QA‑ASP‑212 | Ver sin editar | Tocar la fila de un grupo | Abre su horario y sus colaboradores, sin campos ni ×. «Editar grupo» abre la edición | RF‑ASP‑110 |   |

## 5 · Programación

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑22 | La semana | Abrir Programación | Una fila por colaborador: el código de su horario en su columna y, en cada día, las horas exactas; verde el diurno, azul el nocturno, ámbar el feriado; «Esta semana» y flechas para moverse | RF‑ASP‑011 |   |
| QA‑ASP‑160 | Mismo turno, mismo color | Filtrar el grupo Almacén noche en Programación y mirar NOC en Horarios; reprogramar a alguien con otro horario | El turno de noche va en azul en las dos pantallas; el día reprogramado queda en violeta con el código del otro horario y sus horas | RF‑ASP‑011 · RF‑ASP‑012 |   |
| QA‑ASP‑213 | Ver un día sin editar | Tocar un día en Programación; probar también un feriado y uno reprogramado | Muestra las horas, el horario y de dónde sale; en el feriado, cuál es; en el reprogramado, su motivo. Sin campos para cambiar | RF‑ASP‑111 |   |
| QA‑ASP‑23 | Reprogramar con motivo | Tocar un día › «Reprogramar este día» › otro horario, sin motivo y con motivo | Sin motivo no se guarda; con motivo pide confirmación y la celda queda en violeta | RF‑ASP‑012 · BR‑ASP‑001 |   |
| QA‑ASP‑24 | Dar el día libre | Reprogramar un día como libre | La celda dice «Libre»; al procesar, ese día no tiene falta | BR‑ASP‑001 |   |
| QA‑ASP‑25 | Volver a su horario | Tocar un día reprogramado › «Reprogramar este día» › «Volver a su horario» | Vuelve al del grupo o individual | RF‑ASP‑011 |   |
| QA‑ASP‑26 | No en período cerrado | Cerrar un período (ver QA‑ASP‑68) y tocar un día de esas fechas | Se ve el día, sin «Reprogramar este día» y con el aviso «El período está cerrado» | RF‑ASP‑013 · BR‑ASP‑027 |   |

## 6 · Marcaciones

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑27 | La lista | Abrir Marcaciones › Registro de marcaciones | De fábrica, la última semana hasta hoy; columnas Colaborador, Día, Hora (al segundo), Tipo, Origen, Marcador y Estado | BR‑ASP‑005 |   |
| QA‑ASP‑28 | Filtros | Filtrar por regional, origen, estado y fechas, y buscar un nombre | La lista y su número cambian | — |   |
| QA‑ASP‑29 | Registrar a mano | «Registrar» › colaborador, fecha, hora, sin motivo y con motivo | Sin motivo no se guarda; con motivo, confirmación y queda con origen «Manual» | RF‑ASP‑014 |   |
| QA‑ASP‑30 | No a futuro | Registrar con una fecha de mañana | No deja guardar | RF‑ASP‑014 |   |
| QA‑ASP‑31 | Anular con motivo | Menú de una fila › Anular, sin motivo y con motivo | Sin motivo no se anula; con motivo, confirmación y queda «Anulada» con su motivo al pasar el ratón | RF‑ASP‑016 · BR‑ASP‑006 |   |
| QA‑ASP‑32 | Restaurar | Menú de la anulada › Restaurar | Confirmación y vuelve a «Vigente» | RF‑ASP‑016 |   |
| QA‑ASP‑33 | Importar Excel: revisar | «Importar Excel» › «Cargar un ejemplo» | Cada fila con su resultado: las válidas listas y las malas con el motivo (código inexistente, fecha no válida, fecha futura, período cerrado) | RF‑ASP‑015 · BR‑ASP‑008 |   |
| QA‑ASP‑34 | Importar Excel: solo las válidas | Confirmar la importación | Entran solo las válidas, con origen «Excel» | RF‑ASP‑015 · BR‑ASP‑008 |   |
| QA‑ASP‑35 | No en período cerrado | Con un período cerrado, abrir el menú de una marca de esas fechas | Anular y Restaurar están apagados con «El período está cerrado» | RF‑ASP‑017 · BR‑ASP‑027 |   |
| QA‑ASP‑36 | Puntos de marcación | Ajustes › Puntos de marcación | Un biométrico por sucursal y uno de celular y web por regional (12) | BR‑ASP‑005 |   |
| QA‑ASP‑214 | Nuevo biométrico | Ajustes › Puntos de marcación › «Nuevo biométrico» › nombre, código, regional y sucursal › confirmar. Repetir con un código que ya existe | Aparece activo en su sucursal; con el código repetido avisa de quién es y no deja crear | RF‑ASP‑112 |   |
| QA‑ASP‑215 | Ver sin editar | Tocar la fila de un biométrico y la de un virtual | Muestra sus datos sin campos. El biométrico tiene «Editar biométrico»; el virtual, no | RF‑ASP‑112 |   |
| QA‑ASP‑216 | Desactivar un biométrico | ⋯ › Desactivar, en el único de una sucursal | Avisa que su gente tendrá que marcar desde el celular o la web; queda «Inactivo» y sus marcaciones siguen en Registro de marcaciones | RF‑ASP‑113 |   |
| QA‑ASP‑217 | Desactivar el virtual | Desactivar el de Occidente y entrar como Carlos › marcar | «Hoy no puede marcar desde aquí», con el nombre de su sucursal. No guarda nada | RF‑ASP‑113 |   |
| QA‑ASP‑218 | No tomar en cuenta | Editar un biométrico › apagar «Tomar en cuenta sus marcaciones» › Registro de marcaciones y Procesamiento | Sus marcaciones dicen «No cuenta»; al procesar, la ventana lo avisa y no entran en el cálculo; lo cerrado no cambia | RF‑ASP‑114 |   |

## 7 · Por aprobar

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑37 | Una bandeja para todo | Abrir Solicitudes › Por aprobar | Lo pendiente de los cinco tipos, de lo más viejo a lo más nuevo, con colaborador, tipo, fechas, detalle y días esperando | RF‑ASP‑019 · BR‑ASP‑017 |   |
| QA‑ASP‑38 | La cuenta en el menú | Mirar «Por aprobar» en el menú | Muestra cuántas hay; baja al aprobar una | RF‑ASP‑022 |   |
| QA‑ASP‑39 | Aprobar | Abrir una › Aprobar | Confirmación; sale de la bandeja y su pantalla la muestra «Aprobado» | BR‑ASP‑017 |   |
| QA‑ASP‑40 | Rechazar con motivo | Abrir otra › Rechazar sin motivo y con motivo | Sin motivo no se rechaza; con motivo queda «Rechazado» | RF‑ASP‑020 · BR‑ASP‑017 |   |
| QA‑ASP‑41 | Las que pasaron el plazo | Mirar las que esperan más de 3 días | La cifra «Con recordatorio» las cuenta y se marca en ámbar | RF‑ASP‑021 |   |

## 8 · Permisos

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑42 | El catálogo de motivos | Abrir Permisos › Motivos | Código, motivo, grupo, si pide adjunto, si es con goce y cuántas veces se usó. Si está inactivo, lo dice junto al nombre | — |   |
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
| QA‑ASP‑112 | Dos caminos al registrar | «Registrar horas extra» | Pestañas «Ya las trabajó» y «Proponer al colaborador» | RF‑ASP‑059 |   |
| QA‑ASP‑113 | Proponer horas extra | «Proponer al colaborador» › Juan Pérez Gómez › hoy › 18:00 a 20:00 › «Cierre de inventario» › Proponer › Sí, proponer | Pide confirmación; en la lista queda con 2 h y «Espera al colaborador» | RF‑ASP‑059 · BR‑ASP‑031 |   |
| QA‑ASP‑114 | No se propone hacia atrás | En «Proponer al colaborador», abrir el calendario | Los días antes de hoy están en gris y no se eligen | RF‑ASP‑059 |   |
| QA‑ASP‑115 | Retirar una propuesta | En la fila «Espera al colaborador», menú «···» › «Retirar la propuesta» | Pide confirmación y queda Anulada | BR‑ASP‑031 |   |
| QA‑ASP‑116 | Pedidas después | Con una HE pedida por el colaborador con «Ya las trabajé», abrir la lista | La fila dice «Pedidas después de trabajarlas» | RF‑ASP‑061 · BR‑ASP‑032 |   |
| QA‑ASP‑117 | Se paga lo menor | Aprobar 2 h para un día en que marcó 1 h 30 min después de su salida, procesar y revisar | «Apr.» muestra 01:30 | RF‑ASP‑062 · BR‑ASP‑019 |   |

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
| QA‑ASP‑68 | Procesar | Cierre del mes › Procesamiento › Noviembre 2026 · Occidente › Procesar | La ventana revisa horarios, marcadores y pendientes; «Sí, procesar» deja «En revisión» con un colaborador por fila | RF‑ASP‑038 · BR‑ASP‑026 |   |
| QA‑ASP‑69 | Las fechas del período | Mirar las fechas junto a los filtros | 01/10/2026 – 31/10/2026 | BR‑ASP‑026 |   |
| QA‑ASP‑70 | Cada regional por su lado | Procesar Occidente y mirar Oriente | Oriente sigue «Sin procesar» | BR‑ASP‑026 |   |
| QA‑ASP‑71 | Volver a procesar conserva ajustes | Ajustar una jornada (QA‑ASP‑78), «Volver a procesar» | El ajuste sigue en azul | RF‑ASP‑039 · BR‑ASP‑025 |   |
| QA‑ASP‑72 | Cerrar | «Cerrar período» › botón de la ventana | La ventana muestra lo listo, lo que falta y los totales; queda «Cerrado»; aparecen «Resumen para planilla» y «Reabrir» | RF‑ASP‑040 · BR‑ASP‑027 |   |
| QA‑ASP‑219 | No cerrar con pendientes | Con una solicitud pendiente de ese período y regional, «Cerrar período» | El botón de la ventana está apagado y «N solicitudes sin responder», con cuántas hay de cada tipo. «Responder ahora» abre Por aprobar solo con ese período y regional | RF‑ASP‑115 |   |
| QA‑ASP‑220 | Cerrar después de responder | Aprobar o rechazar todas › «Volver al cierre» › «Cerrar período» | Ahora sí pide la confirmación y cierra | RF‑ASP‑115 |   |
| QA‑ASP‑234 | Lo que falta, junto a cerrar | Procesamiento › un período en revisión con marcaciones por revisar | «Cerrar período» está siempre. A su lado, «Revisar N marcaciones» abre la lista; sin marcaciones dice «Responder N solicitudes», y sin nada pendiente desaparece | RF‑ASP‑125 |   |
| QA‑ASP‑235 | Completar una marcación | «Revisar N marcaciones» › «Completar» › hora y motivo › confirmar | Sale de la lista, bajan los días a descontar y en Registro de marcaciones aparece como Manual con el motivo | RF‑ASP‑126 |   |
| QA‑ASP‑236 | Hora que no sirve | «Revisar N marcaciones» › «Completar» › una hora fuera de su horario | Dice entre qué horas se reconoce y «Completar» queda apagado | RF‑ASP‑126 |   |
| QA‑ASP‑237 | Dejar la falta | «Revisar N marcaciones» › «Dejar la falta» › confirmar › «Quedan como falta» › «Volver a revisar» | Pasa a la otra lista y vuelve; los días a descontar no cambian | RF‑ASP‑127 |   |
| QA‑ASP‑238 | Cerrar con marcaciones por revisar | «Cerrar período» sin solicitudes pendientes | El botón de la ventana está apagado hasta marcar «Entiendo que esas N marcaciones quedan como falta» | RF‑ASP‑128 |   |
| QA‑ASP‑239 | La tolerancia a la vista | Horario con 15 min de tolerancia y llegada 08:10 (entra 08:00) › procesar | Ese día suma 10 en «Llegó tarde» y 10 en «Tolerancia a favor», y 0 en «Descontar». En cada fila, tarde + salió antes − tolerancia = descontar. Con 07:30: sin atraso y 00:30 en «Llegó antes» (se prende en «Columnas») | RF‑ASP‑129 |   |
| QA‑ASP‑240 | Por qué se descuenta | Tocar a un colaborador › tocar un día con color › flecha siguiente | El calendario dice qué pasó cada día; al lado, cada descuento con su causa. Los minutos de la lista suman lo de la tabla. El día tocado resalta sus filas. La flecha pasa al siguiente sin cerrar | RF‑ASP‑130 |   |
| QA‑ASP‑243 | Aviso de lo que falta | Tocar a un colaborador con «Falta 1 marca» › «Poner la hora» › hora y motivo › confirmar | El aviso dice cuál falta y cuántos días dejan de descontarse; al confirmar desaparece y bajan los días a descontar en la ventana y en la tabla | RF‑ASP‑130 |   |
| QA‑ASP‑244 | Aviso con varias | Lo mismo con «Faltan 2 marcas» | «Faltan 2 marcaciones» y un botón por cada una; al corregir una queda la otra | RF‑ASP‑130 |   |
| QA‑ASP‑245 | Sí vino | Tocar a un colaborador con un día entero de falta › tocar ese día › «Sí vino» › motivo › guardar | Salen sus tramos con las horas de su horario; al confirmar quedan 4 marcaciones manuales y ya no se descuentan la falta ni el dominical | RF‑ASP‑130 |   |
| QA‑ASP‑246 | Vino medio día | Lo mismo, desmarcando «Tarde» | Queda 0,5 de falta por la tarde y 0,5 de dominical | RF‑ASP‑130 |   |
| QA‑ASP‑247 | Tenía licencia | Tocar el día › «Tenía licencia» › motivo sin goce › registrar y aprobar | Pasa a «Falta con licencia» «sin goce», 1 día, y ya no pierde el domingo. Con un motivo con goce, nada que descontar | RF‑ASP‑130 |   |
| QA‑ASP‑241 | Licencia sin goce aparte | Aprobar un permiso sin goce de un día › procesar › Exportar | 1 en «Falta con licencia» «sin goce» y 0 en «Falta sin licencia»; en el archivo, 1 en «Licencia sin goce». Con un permiso con goce: 1 en «Falta con licencia» «con goce» y nada que descontar | RF‑ASP‑131 |   |
| QA‑ASP‑242 | Columnas | «Columnas» › prender «Trabajadas» y recargar | La columna aparece en el grupo «Horas» y sigue ahí al volver. Al apagar todas las de un grupo, el grupo desaparece y el encabezado sigue alineado | RF‑ASP‑125 |   |
| QA‑ASP‑73 | Resumen para planilla | «Resumen para planilla» | Baja un CSV con una fila por colaborador: código, colaborador, regional, sucursal, período, faltas, atraso, abandono, HE aprobadas, recargo nocturno, tiempo programado y trabajado | RF‑ASP‑042 |   |
| QA‑ASP‑74 | Reabrir con motivo | «Reabrir» sin motivo y con motivo | Sin motivo no se reabre; con motivo, confirmación y «En revisión» | RF‑ASP‑041 · BR‑ASP‑028 |   |
| QA‑ASP‑75 | Historial | «Historial» | Procesó, cerró y reabrió, con quién, cuándo y el motivo | RF‑ASP‑041 |   |

## 14 · Revisar asistencia

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑76 | La revisión | Con Noviembre 2026 · Occidente en revisión, tocar un colaborador | Una tarjeta con sus días a descontar, atraso y tiempo de más, y una fila por jornada con Entrada y Salida (Prog. y Efe.), Faltas, Atraso y Abandono (CAL y EFE), Horas extra (Pot. y Apr.), Rec. noct., TP y TEF | RF‑ASP‑044 · BR‑ASP‑024 |   |
| QA‑ASP‑77 | Dos tramos por día | Mirar un día de lunes a viernes de alguien con Administrativo 48 h | Dos filas: «Jue. 1 · mañana» y «Jue. 1 · tarde» | BR‑ASP‑009 |   |
| QA‑ASP‑78 | Ajustar EFE con motivo | Tocar una jornada, cambiar el EFE de faltas, sin motivo y con motivo | Sin motivo no se guarda; con motivo, confirmación; la celda EFE queda en azul y ese día queda en «Con problemas» | RF‑ASP‑045, 046 · BR‑ASP‑024 |   |
| QA‑ASP‑79 | CAL no cambia | Después del ajuste, mirar CAL | CAL sigue con el valor calculado | BR‑ASP‑024 |   |
| QA‑ASP‑80 | Pasar al siguiente | Flechas de arriba | Cambia de colaborador sin volver a Procesamiento; «N de M» | — |   |
| QA‑ASP‑248 | Con problemas y todos los días | Abrir a alguien con faltas; cambiar entre «Con problemas» y «Todos los días»; pasar al siguiente | Se abre en «Con problemas» con solo esos días y el domingo que pierde; «Todos los días» trae el mes completo; la elección se mantiene. Sin problemas, lo dice | — |   |
| QA‑ASP‑81 | Días libres y feriados | Mirar un sábado de alguien de Comercial 40 h | «Libre» en la fila | BR‑ASP‑014 |   |
| QA‑ASP‑82 | Solo lectura en cerrado | Con el período cerrado, tocar una jornada | No abre «Ajustar jornada» | RF‑ASP‑047 · BR‑ASP‑027 |   |
| QA‑ASP‑141 | Horas extra sin pedir en Ajustar jornada | Noviembre 2026 · Occidente en revisión › Camila Herrera › tocar «Jue. 1 · mañana» | Sección «Horas extra»: «Las marcaciones muestran 00:12 h de más y no hay horas extra pedidas» con «Convertir en horas extra». Un día sin HE potencial no muestra la sección | RF‑ASP‑072 · BR‑ASP‑019 |   |
| QA‑ASP‑142 | La ventana de convertir | Tocar «Convertir en horas extra» | Se cierra Ajustar jornada y abre «Convertir en horas extra»: Horario con los dos tramos (09:00–13:00 · 14:30–18:30), Marcó y Potencial 00:12 h; Horas extra llena con 00:12; el botón no se activa sin «Para qué fueron» | RF‑ASP‑072 |   |
| QA‑ASP‑143 | No pasa de la potencial | Escribir 01:00 en Horas extra | Aviso «No pueden pasar de las 00:12 que muestran las marcaciones más 10 min de margen» y el botón apagado; con 00:20 se puede | RF‑ASP‑072 · BR‑ASP‑019 |   |
| QA‑ASP‑144 | Enviar a aprobación | Con «Enviar a aprobación», confirmar | Ventana «¿Enviar las horas extra a aprobación?» que dice quién aprueba; queda en Horas extra y en Por aprobar como Pendiente con «Desde la revisión»; el historial dice «Envió desde la revisión»; volver a procesar el período queda bloqueado | RF‑ASP‑072 · BR‑ASP‑020 |   |
| QA‑ASP‑145 | Aprobar directamente y una sola vez | En otro día con potencial, «Aprobar directamente» › confirmar, y volver a tocar esa jornada | La columna «Apr.» del día y la cifra «Horas extra» suben al momento; Ajustar jornada ahora dice «00:12 h pedidas para este día · Aprobado» y ya no ofrece convertir | RF‑ASP‑073 · BR‑ASP‑019 |   |

## 15 · Reportes

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑83 | Ocho pestañas | Abrir Cierre del mes › Reportes | Abre en Ranking; siguen Control, Marcaciones faltantes, Atrasos, Ausencias, Horas extra, Por cliente y Resultados | — |   |
| QA‑ASP‑261 | Ranking: las preguntas | Tocar las ocho preguntas | Cambian el título, el color, las barras y la lista, de más a menos. «Vacaciones sin tomar» es a hoy y muestra la última vacación | RF‑ASP‑139 |   |
| QA‑ASP‑262 | Ranking: por grupo | «Por área» › elegir Sexo, Edad y Cargo; tocar una barra | Promedio por colaborador de cada grupo; al tocarla queda solo ese grupo y arriba se puede quitar | RF‑ASP‑139 |   |
| QA‑ASP‑263 | Ranking: igual que Indicadores | El mismo mes en «Quiénes faltan más» y en Indicadores › Faltas sin permiso › Todos los colaboradores | Los mismos días por colaborador | RF‑ASP‑139 |   |
| QA‑ASP‑264 | Ranking: exportar | Con un filtro, «Exportar» › Excel y PDF | Todos los colaboradores de la lista con su puesto, el período y los filtros; el PDF dice el promedio de cada grupo | RF‑ASP‑132, 139 |   |
| QA‑ASP‑265 | Ausencias desde el ingreso | Ausencias con un período en que alguien todavía no había ingresado | No le cuenta faltas, permisos ni marcas de antes de su ingreso | RF‑ASP‑049 |   |
| QA‑ASP‑266 | Al abrir el link | Entrar a la dirección principal, sin nada más, como RR.HH. | Abre en Asistencia Pro › Inicio | — |   |
| QA‑ASP‑84 | Filtro de fechas | En Control, elegir últimos 7 días, últimos 30, un período y un rango | La tabla cambia; el rango se ve en las fechas | RF‑ASP‑049 |   |
| QA‑ASP‑85 | Marcaciones faltantes | Abrir la pestaña | Jornadas con una sola marca y sin permiso que las cubra; el enlace lleva a Marcaciones | RF‑ASP‑051 |   |
| QA‑ASP‑86 | Atrasos por tramos | Abrir Atrasos | Por colaborador: veces, total, promedio y los tramos hasta 5, 6 a 15, 16 a 30 y más de 30 min | RF‑ASP‑049 |   |
| QA‑ASP‑87 | Resultados por período | Abrir Resultados con un período procesado | Lo que va a planilla (EFE), el estado de cada regional y «A descontar» por atrasos | RF‑ASP‑050 |   |
| QA‑ASP‑88 | Exportar a Excel | «Exportar» › «Excel» en cualquier pestaña | Baja un CSV con todas las filas y los mismos filtros | RF‑ASP‑132 |   |
| QA‑ASP‑249 | Exportar a PDF | «Exportar» › «PDF» en cada pestaña, con y sin filtros | Se abre la vista previa con cuántas hojas son; «Imprimir» y «Descargar PDF» sacan lo mismo que se ve: horizontal, con el logo de Souly, la empresa, el título, las fechas y los filtros; todas las filas, los títulos repetidos en cada hoja y «Página n de N». Se ve blanco aunque la app esté en modo oscuro | RF‑ASP‑132 |   |
| QA‑ASP‑250 | Buscar sin tildes | En cualquier buscador: «hernan», «HERNÁN», «salazar hernan» | Encuentra a Hernán Salazar en los tres casos | RF‑ASP‑133 |   |
| QA‑ASP‑251 | Las cuatro marcaciones | Reportes › Control de asistencia, un día de lunes a viernes de alguien con mañana y tarde; exportar a PDF y Excel | Una sola fila: Entrada, Sale al descanso, Vuelve y Salida; atraso, abandono y falta suman los dos tramos. Quien tiene horario corrido muestra «—» en las dos del medio; si nadie marca descanso, esas columnas no salen | RF‑ASP‑134 |   |
| QA‑ASP‑252 | 4 o 2 marcaciones | Horarios › Administrativo 48 h › «2 marcaciones» y volver a «4 marcaciones» | 48 h en los dos casos; con 2 queda 08:00–17:30 con 60 min de descanso; al volver, las horas de antes. El sábado sigue con 2 | RF‑ASP‑135 |   |
| QA‑ASP‑253 | De noche | Horarios › Nuevo › Turno «De noche» | «4 marcaciones» apagado y dice por qué | RF‑ASP‑135 |   |
| QA‑ASP‑254 | El descanso por su nombre | Con un horario de 4: Registro de marcaciones, la ventana de un colaborador, «Poner la hora» y Revisar asistencia. Repetir con uno de 2 | Con 4: «Salida al descanso» y «Vuelta del descanso». Con 2: solo «Entrada» y «Salida» | RF‑ASP‑135 |   |
| QA‑ASP‑89 | Sin procesar | Resultados con un período sin procesar | Mensaje con «Ir a Procesamiento» | RF‑ASP‑050 |   |

## 16 · Parámetros, períodos y feriados

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑90 | Ocho pestañas | Abrir Parámetros | Generales, Faltas, Atrasos, Horas extra, Recargo nocturno, Domingos, Feriados y Solicitudes, con los valores de fábrica (3 min entre marcaciones, 10 min de horas extra de más, 20:00–06:00, cada tipo aprobado por su jefe, recordatorio 3 días) | RF‑ASP‑052 · RF‑ASP‑080 |   |
| QA‑ASP‑91 | Lo cerrado no se mueve | Cambiar «minutos entre marcaciones» con un período cerrado | El cerrado sigue igual; el cambio vale al procesar otro | RF‑ASP‑052 · BR‑ASP‑027 |   |
| QA‑ASP‑92 | Bloqueo por HE apagado | Parámetros › Horas extra › apagar «No procesar con horas extra pendientes» y procesar Diciembre 2026 · Oriente | Ya no bloquea | BR‑ASP‑020 |   |
| QA‑ASP‑93 | Períodos | Abrir Períodos y feriados | Cada período con el nombre del mes de la planilla y el mes anterior como fechas | BR‑ASP‑026 |   |
| QA‑ASP‑94 | Feriado departamental | Mirar el Aniversario de Santa Cruz (24/09) | Solo para Oriente | RF‑ASP‑053 · BR‑ASP‑014 |   |
| QA‑ASP‑118 | «?» en cada ajuste | En cada pestaña de Parámetros, pasar el mouse por el «?» de un ajuste (o llegar con Tab) | Globo con qué hace, «Ejemplo» y una fila por opción; las horas se escriben 09:00, nunca «9»; la línea gris sigue visible | RF‑ASP‑066 |   |
| QA‑ASP‑119 | La marca faltante | Faltas › «¿Se descuenta si le falta una marcación?» | Prendido de fábrica; debajo «¿Cuánto se descuenta?» con Toda la falta (0,5 → 0,5), La mitad (0,5 → 0,25) y Un cuarto (0,5 → 0,125) | RF‑ASP‑065 · BR‑ASP‑013 |   |
| QA‑ASP‑120 | Apagar el interruptor | Apagar «¿Se descuenta…?» | «¿Cuánto se descuenta?» desaparece; aparece «Tienes 1 cambio sin guardar» | RF‑ASP‑065 |   |
| QA‑ASP‑121 | El cálculo con cada opción | Un día con la tarde sin salida, sin corregir: procesar con «Toda la falta», «La mitad» e interruptor apagado | Falta de la tarde: 0,5 / 0,25 / 0 (con apagado, «Completada con el horario» en la revisión) | BR‑ASP‑013 |   |
| QA‑ASP‑161 | Cuánto se paga | Horas extra › mirar «Cuánto se paga cada hora extra» y tocar «Cambiar en Remuneración» | Día normal × 2, de noche × 2,25, domingo × 3, feriado × 2; no se editan ahí y el botón lleva a Horas y faltas | RF‑ASP‑081 |   |
| QA‑ASP‑162 | Con cambios sin guardar | Cambiar un ajuste y mirar «Cambiar en Remuneración» | Apagado, con «Primero guarda o descarta tus cambios» | RF‑ASP‑081 |   |
| QA‑ASP‑163 | El valor viene de Remuneración | En Remuneración, poner Domingo en × 2 y guardar; volver a Domingos | Dice × 2 | RF‑ASP‑081 |   |
| QA‑ASP‑164 | Límite de atrasos | Domingos › prender «Se pierde por atrasos» | Aparece «Límite de atraso por semana», 60 min | BR‑ASP‑036 |   |
| QA‑ASP‑165 | Dominical dos veces | En Remuneración, poner 2 días por falta; abrir Domingos | Aviso: el dominical se descontaría dos veces | BR‑ASP‑036 |   |
| QA‑ASP‑166 | Dos faltas, un dominical | `node herramientas/probar-motor-pro.mjs`, líneas «dominical» | Martes = 2 días; martes y jueves = 3; dos semanas = 4 | BR‑ASP‑036 |   |
| QA‑ASP‑167 | Dominical apagado | Apagar «Se pierde por falta sin licencia», guardar y mirar una regional en revisión | La columna Dominical queda en 0 | BR‑ASP‑036 |   |
| QA‑ASP‑168 | Resumen por tipo | Procesamiento › período cerrado › «Resumen para planilla» | HE de día normal + noche + domingo + feriado = HE aprobadas, en cada fila | RF‑ASP‑082 · BR‑ASP‑035 |   |
| QA‑ASP‑169 | Tope de noche | Recargo nocturno › tope 7 h; Procesamiento › Noviembre 2026 › regional con turno noche en revisión › Exportar | Cada noche de 8 h: 7 con recargo y 1 como HE; con «Hora extra de noche», esa hora va a su columna | RF‑ASP‑084 · BR‑ASP‑012 |   |
| QA‑ASP‑170 | Feriado apagado | Feriados › apagar «cuenta como día trabajado», guardar y abrir a alguien con un feriado en su día | Ese día, TP y TEF en 0; sigue sin falta | BR‑ASP‑014 |   |
| QA‑ASP‑171 | Valor de falta libre | Horario de dos tramos › Marcación y descanso: Mañana 0,6 y Tarde 0,4; guardar. Después, 0,6 y 0,5 | Lo primero se guarda; lo segundo avisa que en un día no puede pasar de 1 | BR‑ASP‑013 |   |
| QA‑ASP‑172 | Lista de clientes | Parámetros › Horas extra › Agregar cliente; dejarlo sin nombre, repetir uno y después ponerle uno nuevo | Los dos primeros avisan y no dejan guardar; el último se guarda y sigue al recargar | RF‑ASP‑085 |   |
| QA‑ASP‑173 | Reparto apagado | Apagar «Repartir horas extra con clientes», guardar y abrir Registrar horas extra | No aparece «¿Quién asume estas horas?» | RF‑ASP‑086 |   |
| QA‑ASP‑174 | Compartido | Proponer 2 h, Compartido, Clínica Los Álamos; después escribir 00:30 en sus horas | Primero 60 %: 01:12 y 00:48. Con 00:30 pasa a 25 % y la empresa a 01:30 | BR‑ASP‑037 |   |
| QA‑ASP‑175 | Cambiar quién asume | Horas extra › ⋯ › Quién asume las horas › La empresa | Pide confirmar, cambia y queda en el historial; en un período cerrado no se ofrece | RF‑ASP‑087 |   |
| QA‑ASP‑176 | Reporte por cliente | Reportes › Por cliente, período Diciembre 2026; tocar un cliente | Asume el cliente + otros clientes + asume la empresa = horas extra; el detalle por colaborador y día suma lo mismo | RF‑ASP‑088 |   |
| QA‑ASP‑177 | Se le paga igual | Procesar con unas horas extra repartidas y mirar el resumen para planilla | Las HE del colaborador son las mismas que sin reparto | BR‑ASP‑037 |   |
| QA‑ASP‑178 | Varios clientes | Proponer 2 h, Compartido: Clínica Los Álamos 60 % › Agregar otro cliente › Constructora Norte; subir su parte con + | El segundo entra con el 40 % que queda y no deja pasar de 100 %; el primero ya no sale en su lista. En Reportes › Por cliente, el total cuenta esas horas una sola vez | BR‑ASP‑037 |   |
| QA‑ASP‑179 | Tolerancia del mes | Parámetros › Atrasos: subirla a 40 y guardar; Reportes › Resultados, un período en revisión | Quien suma hasta 40 min (atraso y abandono) tiene «A descontar» en 0; quien pasa, todo | BR‑ASP‑038 |   |
| QA‑ASP‑180 | Solo lo que pasa | Apagar «Si se pasa, se descuenta todo» | «A descontar» baja en los minutos de la tolerancia | BR‑ASP‑038 |   |
| QA‑ASP‑181 | Salidas anticipadas aparte | Apagar «Las salidas anticipadas suman como atraso» | Los minutos de abandono se descuentan aunque el atraso quede perdonado | BR‑ASP‑038 |   |
| QA‑ASP‑182 | En faltas | Forma: Convertir minutos en faltas, 30 min y 1 día | «A descontar» sale en días, solo grupos completos, y suma en «Días a descontar» del resumen | RF‑ASP‑089 |   |
| QA‑ASP‑183 | Monto por minuto | Forma: Monto fijo por minuto, sin poner el monto; después 0,50 | Primero avisa y no deja guardar; después sale en Bs | RF‑ASP‑089 |   |
| QA‑ASP‑184 | Lo cerrado no se mueve | Cambiar cualquier ajuste de Atrasos y mirar una regional cerrada | Sus cifras son las mismas | RF‑ASP‑091 |   |
| QA‑ASP‑185 | Tiempo trabajado del horario | Generales › «De dónde salen las horas»: Del horario programado; mirar un período en revisión | T. trabajado nunca pasa de T. programado; faltas y atrasos no cambian | RF‑ASP‑092 |   |
| QA‑ASP‑186 | Vacaciones y permisos | Apagar «Sumar vacaciones y permisos con goce» y revisar a alguien con vacación en el período | Su T. trabajado baja en las horas de esos días; sigue sin falta | RF‑ASP‑092 |   |
| QA‑ASP‑187 | Tope al crear un horario | Abrir Administrativo 48 h | Bajo el nombre: «48 horas por semana · pasa el tope de 40 h para mujeres» | RF‑ASP‑093 |   |
| QA‑ASP‑188 | Tope al asignar | Asignar un horario de 48 h a una colaboradora con sexo en su ficha | La confirmación dice que pasa su tope y deja asignar | RF‑ASP‑093 |   |
| QA‑ASP‑189 | Plazo de revisión | Procesar una regional y cerrarla el mismo día | Dice hasta cuándo hay para revisar; la confirmación avisa y deja cerrar | RF‑ASP‑094 |   |
| QA‑ASP‑190 | Marcar desde lejos | En el celular, marcar › «Demo: desde lejos» | «Está fuera de su lugar», con la distancia y el límite de Parámetros; solo «Volver a intentar» y la «×». No queda marca | RF‑ASP‑095 |   |
| QA‑ASP‑191 | Valor del día | Parámetros › Faltas | «Haber básico ÷ 30» solo se lee; «Cambiar en Remuneración» lleva a donde se cambia | RF‑ASP‑096 |   |
| QA‑ASP‑192 | Anticipación | Solicitudes › prender «Limitar cuándo se piden», Anticipación: 2. En el celular, pedir un permiso personal | Hoy y mañana no se pueden tocar; dice «Se pide con al menos 2 días de anticipación» | RF‑ASP‑097 |   |
| QA‑ASP‑193 | Licencia sin anticipación | Con lo anterior, pedir una licencia médica | Se puede desde 7 días atrás | RF‑ASP‑097 |   |
| QA‑ASP‑194 | Después de la fecha en 0 | Con el límite prendido, anticipación 0 y «Días para pedirlo después» en 0; pedir un permiso en el celular | Solo desde hoy | RF‑ASP‑097 |   |
| QA‑ASP‑195 | Mes cerrado | Pedir un permiso para un día de un período cerrado | El día no se puede tocar | RF‑ASP‑097 |   |
| QA‑ASP‑196 | RR.HH. fuera de plazo | Con el límite prendido, Permisos › Registrar permiso con fecha de hace 10 días, en un período abierto | La confirmación avisa que está fuera de plazo y deja registrar | RF‑ASP‑098 |   |
| QA‑ASP‑197 | Muchas horas extra | Proponer 17 h a una persona, o aprobar horas que pasen de 16 en el período | La confirmación dice cuánto suma y que pasa el aviso de 16 h; deja seguir | RF‑ASP‑099 |   |
| QA‑ASP‑198 | Máximo de faltas | Parámetros › Faltas › Máximo: 1; mirar en Reportes a alguien con más faltas sin licencia en un período en revisión | Se descuenta 1 día por faltas, más sus dominicales | RF‑ASP‑100 |   |
| QA‑ASP‑199 | Permiso fuera del horario, RR.HH. | Registrar permiso por hora de 22:00 a 23:00 a alguien del Administrativo | Dice cuál es su horario y no deja enviar | RF‑ASP‑101 |   |
| QA‑ASP‑200 | Permiso fuera del horario, celular | Pedir unas horas de 22:00 a 23:00 | «Elija horas dentro de su jornada», y Continuar apagado | RF‑ASP‑101 |   |
| QA‑ASP‑201 | Sin permisos por hora | Apagar «Permisos por hora» y pedir un permiso en el celular | No aparece «Unas horas» | RF‑ASP‑102 |   |
| QA‑ASP‑202 | Fecha límite, colaborador | Solicitudes › Poner fecha límite para pedir: 3 días. En el celular, pedir para un día de un período que terminó hace más | No se puede; dice hasta cuándo se podía | RF‑ASP‑103 |   |
| QA‑ASP‑203 | Fecha límite, RR.HH. | Con lo anterior, registrar un trabajo por compensar de ese período | La confirmación avisa y deja registrar | RF‑ASP‑103 |   |
| QA‑ASP‑204 | Fecha límite para aprobar | Prenderla y aprobar una solicitud de un período ya pasado | La confirmación avisa y deja aprobar | RF‑ASP‑104 |   |
| QA‑ASP‑205 | Redondeo | Horas extra › Redondear: cada 30 min, hacia abajo; mirar un período en revisión | «HE potencial» sale en múltiplos de 30 min por cada tramo del día | RF‑ASP‑105 |   |
| QA‑ASP‑206 | Clasificación | Horas extra › Agregar clasificación «Emergencia»; registrar horas extra con ella y abrir el detalle | Aparece «Clasificación». Si se vacía la lista en Parámetros, no se pregunta | RF‑ASP‑106 |   |
| QA‑ASP‑207 | El documento de la solicitud | Abrir un permiso, una vacación, unas horas extra, un trabajo por compensar y un cambio de horario | A la izquierda, la hoja formal con su número, datos del trabajador, lo que pide y tres firmas; a la derecha, qué pasa al aprobarla y el historial. «Imprimir» y «Descargar PDF» sacan esa misma hoja | RF‑ASP‑107 |   |
| QA‑ASP‑255 | Cambia con la respuesta | Aprobar una y rechazar otra con motivo; volver a abrirlas | El sello dice «Aprobado» o «Rechazado», bajo la firma de RR.HH. sale quién respondió y cuándo, y el motivo va en «Respuesta». El número no cambia | RF‑ASP‑107 |   |
| QA‑ASP‑256 | Botones de Por aprobar | Por aprobar › tocar «Más de 3 días esperando», «Permisos» y «Todas»; elegir una regional | La lista muestra solo eso, y los números de los botones siguen a la regional y a la búsqueda. Lo que pasó el plazo va en rojo | RF‑ASP‑136 |   |
| QA‑ASP‑208 | Columnas | Planilla › apagar «Faltas (días)» y subir «Tiempo trabajado (h)»; bajar el resumen de una regional cerrada | El archivo no trae la primera y la otra aparece en su nuevo lugar | RF‑ASP‑108 |   |
| QA‑ASP‑209 | Sin tocar nada | Con Parámetros de fábrica, bajar el resumen | Las mismas columnas y valores de antes | RF‑ASP‑108 |   |
| QA‑ASP‑122 | Sin marcas siempre es falta | Un día sin ninguna marca en la tarde, con el interruptor apagado | Igual suma 0,5 de falta | BR‑ASP‑013 |   |
| QA‑ASP‑123 | Quién aprueba, por tipo | Solicitudes › grupo «Aprobación» | Cinco listas (Permisos, Vacaciones, Horas extra, Trabajos por compensar, Cambios de horario), cada una con Su jefe inmediato, RR.HH. y Su jefe y después RR.HH. | RF‑ASP‑063 · BR‑ASP‑033 |   |
| QA‑ASP‑124 | Dos aprobaciones | Horas extra en «Su jefe y después RR.HH.», guardar; aprobar una HE pendiente | Sigue Pendiente con «Aprobó su jefe · falta RR.HH.»; la segunda aprobación la deja Aprobada | RF‑ASP‑064 · BR‑ASP‑033 |   |
| QA‑ASP‑125 | Las pantallas dicen quién aprueba | Con Permisos en «RR.HH.», abrir Permisos | El texto de la cabecera dice que aprueba RR.HH. | BR‑ASP‑033 |   |
| QA‑ASP‑126 | Años de Períodos | Abrir Períodos | Los años separados por una línea; plegados dicen «N por cerrar» o «Cerrado»; los meses con viñeta, solo los pendientes con «1 de 3»; el mes elegido en verde suave | RF‑ASP‑069 |   |
| QA‑ASP‑127 | Feriados en una tabla | Abrir Feriados | Una tabla con buscador, «Todos los tipos», «Todos los alcances», el año y «+ Nuevo feriado» en la misma fila; 2026 abre en «11–14 de 14» con Navidad | RF‑ASP‑067 |   |
| QA‑ASP‑128 | Filtros de feriados | Elegir «Ocasionales», luego «Solo Valles», luego otro año | La tabla y la cuenta de abajo cambian; vuelve a la página 1 | RF‑ASP‑067 |   |
| QA‑ASP‑129 | Lo pasado en gris | Mirar 2026 | La cajita de fecha de lo pasado en gris; la de lo que viene en verde; las filas se leen normal | RF‑ASP‑067 |   |
| QA‑ASP‑130 | Eliminar un fijo solo un año | En 2026, «···» › Eliminar en Año Nuevo › «Solo en 2026» › Sí | 2026 ya no lo tiene; 2025 y 2027 sí | RF‑ASP‑068 · BR‑ASP‑014 |   |
| QA‑ASP‑131 | Eliminar desde un año | En 2027, Eliminar Navidad › «Desde 2027 en adelante» | 2025 y 2026 la tienen; 2027 no | RF‑ASP‑068 · BR‑ASP‑014 |   |
| QA‑ASP‑132 | Fechas con el calendario del sistema | Abrir «Nuevo feriado» › Fecha | El calendario de Souly (semana desde lunes, hoy marcado, botón «Hoy»), no el de Windows, y no se corta dentro de la ventana | — |   |

## 17 · El colaborador en el teléfono

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑95 | La franja del Inicio | Como Carlos, teléfono › Inicio | Día, hora, «Turno 08:00–12:00 · 13:00–17:30» completo (sin cortarse), «Sin marcar» y el botón «Entrada» | RF‑ASP‑054 · BR‑ASP‑029 |   |
| QA‑ASP‑96 | La terminal en reposo | Tocar «Entrada» | El radar late con «Buscando su ubicación…»; después «Está en su lugar», «Sucursal Sopocachi · a … m», si llega a tiempo o tarde y «Marcar entrada». La cámara sigue apagada. La demo simula la ubicación: el navegador no la pide | BR‑ASP‑029 · RF‑ASP‑151 |   |
| QA‑ASP‑97 | Marcar | «Marcar entrada» y esperar | «Leyendo…» y, en verde, «Entrada registrada», la hora en grande, «¡Que tenga un gran día, Carlos!», su turno y su llegada, todo en la terminal; «Listo» vuelve | BR‑ASP‑005 |   |
| QA‑ASP‑98 | La marca que sigue | Marcar cuatro veces seguidas | El botón dice, en orden: Entrada, Salida de la mañana, Entrada de la tarde, Salida; después, «Listo por hoy» | RF‑ASP‑054 · BR‑ASP‑029 |   |
| QA‑ASP‑99 | El almuerzo | Después de la salida de la mañana | La franja dice «Almuerzo · vuelve a las 13:00» | BR‑ASP‑029 |   |
| QA‑ASP‑100 | La marca llega a RR.HH. | Como Juan, Marcaciones, buscar a Carlos | Sus marcas de hoy con origen «App» y el marcador virtual de Occidente | RF‑ASP‑018 · BR‑ASP‑005 |   |
| QA‑ASP‑101 | Mi asistencia | Zona HR › Mi asistencia | La tarjeta de hoy con la etiqueta del momento, el reloj y el botón de lo que sigue; Esta semana con su resumen | RF‑ASP‑054 |   |
| QA‑ASP‑102 | Un día que pasó | Tocar ayer en Esta semana | Sus marcas por jornada (Mañana y Tarde) con cuánto antes o después, y «¿Algo está mal? Corregir una marca» | — |   |
| QA‑ASP‑103 | Un día que viene | Tocar un día que viene | «le toca», Mañana 08:00 – 12:00 y Tarde 13:00 – 17:30, y «Pedir otro horario para ese día» | RF‑ASP‑055 |   |
| QA‑ASP‑104 | Pedir un cambio de horario | «Pedir otro horario para ese día» › elegir horario › Enviar | «Ese día le toca…»; solo horarios no restringidos; aviso verde «Pidió un cambio de horario» | BR‑ASP‑023 |   |
| QA‑ASP‑105 | Trabajo por compensar | «+» › Trabajo por compensar › horas y qué hizo › Enviar | Calcula «Por compensar · hábil × 1»; dice el saldo; aviso verde | BR‑ASP‑022 |   |
| QA‑ASP‑106 | Corregir una marcación | «+» › Corregir una marcación › día, qué marca, a qué hora, qué pasó | Se envía como permiso «Olvido de marcación» y aparece en Por aprobar | RF‑ASP‑056 |   |
| QA‑ASP‑107 | ¿Qué necesita? | Zona HR › Mis solicitudes › pedir algo nuevo | «Su tiempo» con Vacación (saldo de Pro), Permiso, Horas extra, Trabajo remoto, Horas extra, Trabajo por compensar y Cambio de horario | BR‑ASP‑030 |   |
| QA‑ASP‑108 | Mis solicitudes | Abrir Mis solicitudes | Lo pedido en Pro con «Por aprobar», «Aprobada», «No aprobada» o «Cancelada»; cancelar una pendiente pide confirmación | RF‑ASP‑058 |   |
| QA‑ASP‑133 | Dos opciones al pedir HE | «+» › Pedir horas extra | «Me voy a quedar» y «Ya las trabajé» | RF‑ASP‑061 |   |
| QA‑ASP‑134 | Ya las trabajé | «Ya las trabajé» › ayer | «Su salida era 17:30 · marcó …» y «Serían … de horas extra», calculadas con su marca; no se escriben | RF‑ASP‑061 · BR‑ASP‑032 |   |
| QA‑ASP‑135 | Sin marca después de su salida | «Ya las trabajé» con un día en que salió a su hora | Aviso «…Si se quedó y no marcó, primero corrija la marcación.» y no se envía | BR‑ASP‑032 |   |
| QA‑ASP‑136 | Mes cerrado | «Ya las trabajé» con un día de un período cerrado | «Ese mes ya se cerró… Hable con RR.HH.» y no se envía | BR‑ASP‑032 |   |
| QA‑ASP‑137 | Responder una propuesta | Con una propuesta del jefe para el colaborador, abrir Mi asistencia | Una línea violeta «… le propone horas extra el …» con «Ver»; abre el día, el horario, para qué y «No puedo» / «Acepto» | RF‑ASP‑060 · BR‑ASP‑031 |   |
| QA‑ASP‑138 | No puedo | Tocar «No puedo» | Queda «No aprobada» con «No aceptó el colaborador» | RF‑ASP‑060 |   |
| QA‑ASP‑139 | Acepto con dos aprobaciones | Con HE en «Su jefe y después RR.HH.», tocar «Acepto» | Queda «Por aprobar»; en Por aprobar dice «Aceptó el colaborador · falta RR.HH.» | RF‑ASP‑064 · BR‑ASP‑031 |   |
| QA‑ASP‑140 | Aviso de horas sin pedir | Ayer marcó su salida 15 min o más después de su hora y no pidió nada | «Ayer marcó su salida a las … Si fueron horas extra, pídalas antes del cierre» con «Pedirlas», que abre «Ya las trabajé» con ayer | RF‑ASP‑071 · BR‑ASP‑034 |   |

## 17.1 · Rostro, trabajo remoto y el jefe

El jefe se prueba como **Ana Martínez Ruiz** (Líder de Área Mobile — Marketing) y su gente como **Lucía Fernández Romero** (Colaboradora Mobile — Marketing).

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑267 | Pedir el rostro de nuevo | Como Juan, Rostros › Carlos › ⋯ › Pedir que lo registre de nuevo › escribir BORRAR | Queda «Debe registrarlo de nuevo» | RF‑ASP‑140 |   |
| QA‑ASP‑268 | Avisar que falta el rostro | Después, como Carlos › Inicio › Entrada | Una línea dice que registre su rostro; la ventana dice «Primero registraremos su rostro de nuevo» | RF‑ASP‑142 |   |
| QA‑ASP‑269 | Registrar el rostro | «Registrar mi rostro» y mirar a la derecha, izquierda y frente | «Su rostro está en revisión» y «Seguir con mi entrada», que marca | RF‑ASP‑142 · BR‑ASP‑040 |   |
| QA‑ASP‑270 | Marca por confirmar | Como Juan, Registro de marcaciones › Carlos | Su marca de hoy dice «Por confirmar» | RF‑ASP‑141 |   |
| QA‑ASP‑271 | Aprobar el rostro | Rostros › Carlos › Aprobar | «Registrado»; su marca pasa a «Vigente» | RF‑ASP‑140 |   |
| QA‑ASP‑272 | Rechazar: no es la persona | Rostros › revisar › Rechazar › «No es la persona de la ficha» | Su marca dice «Por revisar»; Carlos lo registra de nuevo | RF‑ASP‑141 · BR‑ASP‑040 |   |
| QA‑ASP‑273 | Sí era la persona | En una marca «Por revisar» › ⋯ › Sí era la persona | Pide confirmar y queda «Vigente» | RF‑ASP‑141 |   |
| QA‑ASP‑274 | RR.HH. revisa y espera | Rostros › Reglas › «RR.HH. lo revisa y espera» › confirmar; registrar un rostro | «Todavía no puede marcar» y sin botón hasta que se apruebe | BR‑ASP‑040 |   |
| QA‑ASP‑275 | Pedir trabajo remoto | Como Carlos, ¿Qué necesita? › Trabajo remoto › dos días sueltos | Dos solicitudes «Trabajo remoto»; no justifica los días del medio | RF‑ASP‑144 |   |
| QA‑ASP‑276 | Marcar en remoto | Con un remoto aprobado hoy, marcar | «Hoy trabaja desde casa»; en la terminal, «Hoy trabaja en remoto · Puede marcar desde cualquier lugar»; en RR.HH., Marcador «Trabajo remoto» | RF‑ASP‑143 · BR‑ASP‑039 |   |
| QA‑ASP‑277 | Remoto sin marcar | Un día pasado con remoto aprobado y sin marcaciones, en Revisar asistencia | Falta | BR‑ASP‑039 |   |
| QA‑ASP‑278 | El jefe ve lo de su equipo | Como Ana, Zona HR | «Por aprobar» con su número. Carlos no lo ve | RF‑ASP‑145 |   |
| QA‑ASP‑279 | El jefe aprueba | Por aprobar › una › Aprobar › Sí, aprobar | Sale de la lista; en RR.HH. dice que aprobó Ana. Con «Su jefe y después RR.HH.», «Ahora la revisa RR.HH.» | RF‑ASP‑145 |   |
| QA‑ASP‑280 | El jefe rechaza | Rechazar sin motivo y con motivo | Sin motivo no deja; con motivo, el colaborador lo ve en Mis solicitudes | RF‑ASP‑145 |   |
| QA‑ASP‑281 | Horas extra para el equipo | Como Ana, ¿Qué necesita? › Horas extra para mi equipo › dos personas › Proponer | Una propuesta por persona; Lucía ve «Ana le propone horas extra…» | RF‑ASP‑146 |   |
| QA‑ASP‑282 | Un solo saldo | Comparar los días de vacación del Inicio y del formulario | El mismo número; al pedir, bajan los dos | RF‑ASP‑147 |   |
| QA‑ASP‑283 | Vacación en días ya pedidos | Pedir vacación y volver a abrir el formulario | Esos días salen marcados con «Ya tiene pedido» y no se dejan elegir | RF‑ASP‑147 |   |
| QA‑ASP‑284 | La cámara espera | Tocar «Entrada» y no hacer nada | El navegador no pide la cámara ni se enciende su luz hasta tocar «Marcar entrada» | RF‑ASP‑148 |   |
| QA‑ASP‑285 | Cancelar mientras lee | «Marcar entrada» y la «×» antes de que reconozca | Se cierra y no hay marca nueva en Mi asistencia | RF‑ASP‑148 |   |
| QA‑ASP‑286 | No lo reconoce | «Demo: no lo reconoce» › Marcar entrada | «No reconocido» en rojo, sin marca; «Intentar otra vez» lo reconoce | RF‑ASP‑149 |   |
| QA‑ASP‑287 | Fuera de su lugar | «Demo: desde lejos» | «Está fuera de su lugar» con los metros, sin botón de marcar; «Volver a intentar» | RF‑ASP‑148 |   |
| QA‑ASP‑288 | La terminal en la web | Mi espacio › Inicio › Entrada, con la ventana ancha y angosta | Ancha: cámara a la izquierda y datos a la derecha. Angosta: como en el celular | RF‑ASP‑148 |   |
| QA‑ASP‑289 | Registrar el rostro en la terminal | Entrada › «Demo: primera vez» › Registrar mi rostro › Acepto y continúo | «Primero registraremos su rostro. Es solo esta vez…»; en el mismo equipo, con la flecha del lado y el avance; al tocar «Usar estas fotos», «Su rostro está en revisión» y «Seguir con mi entrada», que vuelve al reposo | RF‑ASP‑142 |   |
| QA‑ASP‑290 | Las fotos no salen solas | En la primera foto, esperar 10 segundos sin tocar nada; después «Tomar foto» tres veces › «Tomarlas de nuevo» | No se toma ninguna hasta tocar el botón; se ven las tres para revisarlas y, al repetir, empieza de cero | RF‑ASP‑150 |   |
| QA‑ASP‑291 | La demo empieza por el registro | Datos de la demo › Resetear demo; después Entrada, como Carlos y como Juan | Los dos ven «Primero registraremos su rostro»; tras registrarlo, la siguiente marca ya no lo pide | RF‑ASP‑142 |   |
| QA‑ASP‑292 | «Ahora no» vuelve un paso | Registrar mi rostro › «Ahora no» | Vuelve a «Primero registraremos su rostro», sin salir del equipo. La «×» sí lo cierra | RF‑ASP‑142 |   |
| QA‑ASP‑293 | Permiso de ubicación | En una ventana nueva, con el rostro ya registrado, abrir la terminal › «Demo: ubicación real» | El navegador pregunta y la terminal dice «Necesitamos su ubicación». Al permitir, sigue sola | RF‑ASP‑162 · BR‑ASP‑041 |   |
| QA‑ASP‑294 | Sin permiso | «Demo: sin permiso» (o «ubicación real» con la ubicación bloqueada en el navegador) | «No podemos ver su ubicación», cómo activarla y solo «Volver a intentar» | RF‑ASP‑151 |   |
| QA‑ASP‑295 | Ubicación aproximada | «Demo: aproximada» › Marcar entrada | Deja marcar; en Registro de marcaciones queda «Por revisar» en ámbar y cuenta | RF‑ASP‑152 |   |
| QA‑ASP‑296 | Sí estaba en su lugar | En esa marca › ⋯ › Sí estaba en su lugar | Pide confirmar y queda «Vigente» | RF‑ASP‑152 |   |
| QA‑ASP‑297 | Ver dónde marcó | En una marca de la app › ⋯ › Ver dónde marcó | Mapa con la sucursal en verde y la persona en azul, la distancia y cuánto puede fallar | RF‑ASP‑153 |   |
| QA‑ASP‑298 | Ubicar una sucursal | Puntos de marcación › Ubicación de las sucursales › Sucursal 16 de Julio › tocar el mapa › Guardar ubicación | Pide confirmar; pasa a «En el mapa» y su gente ya no marca de más lejos | RF‑ASP‑154 |   |
| QA‑ASP‑299 | Sucursal sin punto | Marcar como alguien de una sucursal «Sin ubicación» | La terminal muestra la hora y deja marcar, sin comprobar la distancia | RF‑ASP‑154 |   |
| QA‑ASP‑300 | Las tres fotos reales | Registrar un rostro con la cámara › como Juan, Rostros › revisar | Se ven las tres fotos que se tomó; al aprobar o rechazar se borran | RF‑ASP‑155 |   |
| QA‑ASP‑301 | Aviso del rechazo | Rechazar un rostro › como el colaborador, tocar la marca que sigue | «RR.HH. no aprobó su rostro», con el motivo, y «Registrar mi rostro» | RF‑ASP‑142 |   |
| QA‑ASP‑302 | Asistencia usa la misma terminal | Configuración › Módulos › Asistencia; como Carlos, marcar entrada, salida antes de hora y descanso | Se abre la misma terminal; al salir antes ofrece «Mejor, iniciar su descanso» | RF‑ASP‑151 |   |
| QA‑ASP‑303 | Asignar otra sucursal por un día | Grupos y asignación › Sucursales por persona › Agregar colaborador › Carlos › Casa Matriz Equipetrol › Solo unos días, hoy › Guardar | Pide confirmar; queda en la lista con «Solo el …» | RF‑ASP‑156 |   |
| QA‑ASP‑304 | Marcar en la otra sucursal | Como Carlos, Entrada › «Demo: en otra sucursal» › Marcar entrada | «Está en su lugar · Casa Matriz Equipetrol»; en Registro de marcaciones dice a cuántos metros de cuál | RF‑ASP‑157 |   |
| QA‑ASP‑305 | Al vencer se quita sola | Asignar con fechas que ya pasaron mañana, o cambiar el día del equipo | Sale de la lista y vuelve a marcar solo en la suya | RF‑ASP‑156 |   |
| QA‑ASP‑306 | Todas las sucursales | Horario por persona › ⋯ › Dónde puede marcar › Todas | Avisa qué sucursales no tienen su punto en el mapa | RF‑ASP‑156 |   |
| QA‑ASP‑307 | Rostros por aprobar | Rostros › Por aprobar | Foto de la ficha junto a la registrada, «Primera vez» o «Lo repite»; en rojo solo lo que se parece poco | RF‑ASP‑158 |   |
| QA‑ASP‑308 | Uno detrás de otro | Revisar › Después; y aprobar los demás | Pasa solo al siguiente («2 de 3»); el dejado para después sigue en la lista | RF‑ASP‑158 |   |
| QA‑ASP‑309 | Aviso en el Inicio | Inicio, con y sin rostros por aprobar | Con alguno, la tarjeta «Rostros por aprobar»; sin ninguno, no aparece | RF‑ASP‑159 |   |
| QA‑ASP‑310 | Justo en el límite | Parámetros › Generales: distancia 50 m; marcar con «Demo: ubicación real» a 50 m y a 51 m del punto | A 50 m marca; a 51 m, «Está fuera de su lugar» | RF‑ASP‑095 · BR‑ASP‑041 |   |
| QA‑ASP‑311 | Celular sin ubicación | Con «Demo: ubicación real», apagar la ubicación del celular | «No encontramos su ubicación» y no deja marcar | RF‑ASP‑151 · BR‑ASP‑042 |   |
| QA‑ASP‑312 | Computadora sin ubicación | Lo mismo en una computadora que no da ninguna ubicación | Dice «Ubicación aproximada», deja marcar y queda «Por revisar» | RF‑ASP‑152 · BR‑ASP‑042 |   |
| QA‑ASP‑313 | Remoto sin exigir ubicación | Con remoto aprobado hoy, abrir la terminal | «Hoy trabaja en remoto»; marca sin comprobar la distancia | RF‑ASP‑161 · BR‑ASP‑039 |   |
| QA‑ASP‑314 | Asignación que todavía no empieza | Sucursales por persona › Carlos › desde mañana | La lista dice «Todavía no empieza»; hoy no marca en la otra | RF‑ASP‑156 · BR‑ASP‑043 |   |
| QA‑ASP‑315 | Quitar las otras sucursales | ⋯ › Que marque solo en la suya | Pide confirmar; sale de la lista y sus marcas anteriores se conservan | RF‑ASP‑156 · BR‑ASP‑043 |   |
| QA‑ASP‑316 | Fecha de fin antes del inicio | En la ventana, intentar «Hasta» antes de «Desde» | No se deja elegir o guardar | RF‑ASP‑156 |   |
| QA‑ASP‑317 | Revisión apagada | Rostros › Reglas › «Queda activo enseguida» con rostros esperando | Pide confirmar; quedan aprobados, la pestaña Por aprobar y la tarjeta del Inicio desaparecen | RF‑ASP‑158 · BR‑ASP‑044 |   |
| QA‑ASP‑318 | Los nombres de las pestañas | Abrir Grupos y asignación | Horario por grupo, Horario por persona y Sucursales por persona | RF‑ASP‑156 |   |

## 18 · El colaborador en la web y con Asistencia

| ID | Qué se prueba | Pasos | Resultado esperado | Requisito y regla | Resultado |
| --- | --- | --- | --- | --- | --- |
| QA‑ASP‑109 | Mi asistencia web | Con Pro, abrir Mi espacio › Zona HR › Mi asistencia en la web | Hoy y la semana a la izquierda, Mi mes a la derecha | — |   |
| QA‑ASP‑110 | Con Asistencia, todo como antes | Elegir Asistencia y abrir el Inicio del teléfono como Carlos | La franja de siempre (Turno 08:30–18:00, «Marcar entrada») y lo de Asistencia | BR‑ASP‑030 |   |
| QA‑ASP‑111 | Sin ficha | Con Pro, abrir Mi asistencia con un usuario que no está en el directorio | «Su usuario no está en el directorio de colaboradores…» | BR‑ASP‑030 |   |

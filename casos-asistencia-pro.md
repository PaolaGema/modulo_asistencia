Souly HR · Módulo Asistencia Pro · Casos para desarrollo

# Casos de Asistencia Pro

- **Versión del módulo:** 1.4
- **Fecha:** 31 de diciembre de 2026
- **Documento del módulo:** modulo-asistencia-pro.html

Cada situación real de Asistencia Pro en una ficha, para construirla igual que en el prototipo. La ficha dice la situación («Dado que · Cuando · Entonces»), los datos, lo que calcula el sistema, cómo verlo en la maqueta, dónde está en el código del prototipo y las capturas de la web de RR.HH. y del teléfono. Las reglas no se repiten aquí: cada ficha nombra las suyas (BR‑ASP) y su pantalla (W‑ASP) del documento del módulo.

## Antes de empezar

- **Dónde:** el prototipo publicado (Vercel) o `npm run dev`, con **Asistencia Pro** elegida en Configuración › Módulos. Las pantallas de RR.HH. se ven como **Juan Pérez Gómez · Administrador HR**; las del teléfono, como **Carlos Mendoza Ríos** (menú lateral › «Ver la demo como» › Colaborador Mobile — Tecnología).
- **Datos:** los de la demo de Pro, que nacen solos: 70 colaboradores en Oriente, Occidente y Valles; marcaciones de cada día desde el 1 de septiembre de 2026 hasta ayer, generadas siempre iguales para la misma persona y fecha; unas 30 solicitudes. Las capturas son de diciembre de 2026.
- **Cómo se leen los tiempos:** todo se calcula **al segundo**. Atraso y abandono se muestran mm:ss; horas extra y tiempos, hh:mm.
- **Los casos del motor** (sección 4) son los cinco casos reales del relevamiento de SALAR, con el horario administrativo de 48 h. Se prueban con `node herramientas/probar-motor-pro.mjs`.
- **Las capturas:** salen de la maqueta con `node herramientas/capturas-casos-pro.cjs` (necesita `npm run dev`; otro puerto con `URL=`). Cuando cambia una pantalla, se corre de nuevo y se regenera esta página con `node herramientas/doc-casos.cjs casos-asistencia-pro.md public/casos-asistencia-pro.html`.
- **«En el código»** apunta al prototipo (React). No es el backend: sirve para ver la regla escrita y comparar resultados.

## 1 · El módulo

### CASO-ASP-01 · La empresa elige Asistencia Pro

- **Reglas:** BR‑ASP‑030 · W‑ASP‑18, W‑ASP‑01
- **Situación:** **Dado que** la empresa usa Asistencia · **Cuando** RR.HH. elige Asistencia Pro en Configuración › Módulos y confirma · **Entonces** el riel muestra solo «Asistencia Pro», las direcciones de Asistencia llevan a Pro y el colaborador marca en Pro.
- **Datos:** de fábrica, `moduloAsistencia = 'pro'`; para este caso, primero elegir Asistencia (`'normal'`).
- **Calcula:** `moduloAsistencia === 'pro' → riel con Asistencia Pro; /asistencia → /asistencia-pro`
  `nada se borra: cada módulo guarda con sus llaves (Pro: ap_*)`
- **Para probarlo:** Configuración › Módulos › elegir Asistencia y confirmar; después, tarjeta Asistencia Pro › confirmar.
- **En el código:** `context/ConfigContext.jsx`, `pages/configuracion/Modulos.jsx`, `components/layout/Layout.jsx` (redirige), `hooks/useProColaborador.js` (el colaborador).
- **Qué mirar:** la ventana de confirmar avisa que no se borra nada; Inicio de Pro muestra la cadena de cinco pasos.
- ![Web · Configuración › Módulos](public/assets/casos-pro/01-modulos.png)
- ![Web · Asistencia Pro › Inicio](public/assets/casos-pro/02-inicio.png)

## 2 · Turnos

### CASO-ASP-02 · Una jornada partida en mañana y tarde

- **Reglas:** BR‑ASP‑003, BR‑ASP‑009 · W‑ASP‑03
- **Situación:** **Dado que** el administrativo trabaja mañana y tarde · **Cuando** se arma su horario · **Entonces** cada día de lunes a viernes tiene la jornada en dos tramos, **Mañana** 08:00–12:00 y **Tarde** 13:00–17:30, cada uno con su ventana y «Si falta, cuenta como 0,5 días», y el sábado un solo tramo 08:00–13:30 que vale 1.
- **Datos:** Administrativo 48 h (`h-adm48`) · ventana 180 min antes y después · la última salida del día busca hasta 300 min después · cada tramo vale medio día; el sábado, un día.
- **Calcula:** `horas por semana = (4 + 4,5) × 5 + 5,5 = 48 h`
  `nombres: 2 tramos → Mañana / Tarde (según la hora); 1 tramo → sin nombre`
- **Para probarlo:** Turnos › Horarios › Administrativo 48 h.
- **En el código:** `pages/asistenciaPro/HorarioEditor.jsx`, `data/asistenciaPro/util.js › nombresTramos()`, `data/asistenciaPro/semilla.js › HORARIOS_FABRICA`, `data/asistenciaPro/motor.js › jornadasDelDia()`.
- **Qué mirar:** nunca «H1» ni «H2» en pantalla; el botón «Agregar tramo (después del almuerzo)»; el editor ya no tiene «Cuándo hay falta».
- ![Web · Editar horario Administrativo 48 h](public/assets/casos-pro/03-horario.png)

### CASO-ASP-03 · Qué horario manda un día

- **Reglas:** BR‑ASP‑001, BR‑ASP‑002 · W‑ASP‑05
- **Situación:** **Dado que** un colaborador está en un grupo · **Cuando** RR.HH. le reprograma un día o se le aprueba un cambio de horario · **Entonces** ese día manda lo reprogramado o el cambio, sobre su horario individual y el del grupo.
- **Datos:** orden: cambio aprobado › reprogramación › individual › grupo vigente en la fecha.
- **Calcula:** `programacionDe(colab, fecha) → { horario, origen: cambio | reprogramado | individual | grupo, libre }`
- **Para probarlo:** Turnos › Programación; tocar un día › Reprogramar este día.
- **En el código:** `context/AsistenciaProContext.jsx › programacionDe()`, `pages/asistenciaPro/Programacion.jsx`.
- **Qué mirar:** lo reprogramado en violeta; el día libre dice «Libre».
- ![Web · Programación de la semana](public/assets/casos-pro/04-programacion.png)

## 3 · Marcaciones

### CASO-ASP-04 · Anular una marcación sin borrarla

- **Reglas:** BR‑ASP‑006, BR‑ASP‑027 · W‑ASP‑06
- **Situación:** **Dado que** alguien marcó por un compañero · **Cuando** RR.HH. anula esa marcación con su motivo · **Entonces** queda en la lista como «Anulada», el motor la ignora al volver a procesar y se puede restaurar.
- **Datos:** cualquier marcación vigente de la última semana.
- **Calcula:** `anulada = { motivo, por, cuando } → no entra en marcacionesDe()`
  `fecha en período cerrado → Anular y Restaurar apagados`
- **Para probarlo:** Marcaciones › Registro de marcaciones › menú de una fila › Anular.
- **En el código:** `pages/asistenciaPro/Marcaciones.jsx › Anular`, `context/AsistenciaProContext.jsx › anularMarcacion()`.
- **Qué mirar:** sin motivo el botón no se activa; después, la ventana de confirmar.
- ![Web · Marcaciones](public/assets/casos-pro/10-marcaciones.png)
- ![Web · Anular marcación](public/assets/casos-pro/11-anular.png)

### CASO-ASP-05 · Importar un Excel revisándolo antes

- **Reglas:** BR‑ASP‑008 · W‑ASP‑06
- **Situación:** **Dado que** un biométrico sin conexión dejó sus marcas en un Excel · **Cuando** RR.HH. lo carga · **Entonces** ve cada fila con su resultado y solo importa las válidas.
- **Datos:** tres columnas: código del colaborador, fecha (dd/mm/aaaa) y hora (hh:mm o hh:mm:ss). El ejemplo trae 6 filas listas y 1 con error.
- **Calcula:** `error = código inexistente | fecha no válida | hora no válida | fecha futura | período cerrado`
  `importa solo las filas sin error, con origen Excel`
- **Para probarlo:** Marcaciones › Importar Excel › Cargar un ejemplo.
- **En el código:** `pages/asistenciaPro/Marcaciones.jsx › Importar`.
- **Qué mirar:** «6 listas · 1 con error» y el botón «Importar 6».
- ![Web · Importar marcaciones desde Excel](public/assets/casos-pro/12-excel.png)

### CASO-ASP-06 · La marca de la app llega a RR.HH.

- **Reglas:** BR‑ASP‑005 · W‑ASP‑06, W‑ASP‑22
- **Situación:** **Dado que** Carlos marca su entrada desde el teléfono · **Cuando** RR.HH. abre Marcaciones · **Entonces** la ve con la hora al segundo, origen «App» y el marcador virtual de Occidente.
- **Datos:** Carlos Mendoza Ríos · Occidente · Sucursal Sopocachi.
- **Calcula:** `marcarApp(colab) → { ts = ahora al segundo, origen: 'app', marcadorId: 'mv-' + regional }`
- **Para probarlo:** como Carlos, Inicio › Entrada; como Juan, Marcaciones › buscar «Carlos».
- **En el código:** `context/AsistenciaProContext.jsx › marcarApp()`, `components/asistenciaPro/MarcadorPro.jsx`.
- **Qué mirar:** la búsqueda llega hasta hoy, así se ve la marca del día.
- ![Web · Marcaciones de Carlos, origen App](public/assets/casos-pro/34-marcaciones-app.png)

## 4 · El motor

### CASO-ASP-07 · La salida de la mañana no se la queda la tarde

- **Reglas:** BR‑ASP‑009, BR‑ASP‑010, BR‑ASP‑011
- **Situación:** **Dado que** el horario es 08:00–12:00 y 13:00–17:30 · **Cuando** marca 07:49:19, 12:01:21, 13:01:45 y 17:42:20 · **Entonces** 12:01:21 es la salida de la mañana (a 1 min de las 12:00) y no la entrada de la tarde (a 59 min de las 13:00), aunque cae en las dos ventanas.
- **Datos:** viernes 2 oct 2026 · relevamiento de SALAR.
- **Calcula:** `pares por cercanía: (sal. mañana, 12:01:21) d = 81 s · (ent. tarde, 13:01:45) d = 105 s · …`
  `Tarde: atraso = 13:01:45 − 13:00:00 = 01:45`
  `Tarde: HE = ⌊(17:42:20 − 17:30:00)/60⌋ = 12 min → 00:12`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea del 2026‑10‑02).
- **En el código:** `data/asistenciaPro/motor.js › emparejar()` y `calcularJornada()`.
- **Qué mirar:** «esperado: Atraso 01:45 · HE 00:12».

### CASO-ASP-08 · HE potencial de un sábado largo

- **Reglas:** BR‑ASP‑011
- **Situación:** **Dado que** el sábado es de 08:00 a 13:30 · **Cuando** marca 06:49:56 y 17:29:08 · **Entonces** la HE potencial es 05:09, que se pagará solo si se pide y se aprueba.
- **Datos:** sábado 3 oct 2026 · relevamiento de SALAR · tiempos muertos 0.
- **Calcula:** `antes = ⌊(08:00:00 − 06:49:56)/60⌋ = 70 min`
  `después = ⌊(17:29:08 − 13:30:00)/60⌋ = 239 min`
  `HE potencial = 309 min = 05:09`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea del 2026‑10‑03).
- **En el código:** `data/asistenciaPro/motor.js › calcularJornada()`.
- **Qué mirar:** la última salida del día busca hasta 300 min después de las 13:30; por eso entra la de las 17:29.

### CASO-ASP-09 · Salió antes: abandono

- **Reglas:** BR‑ASP‑010, BR‑ASP‑011
- **Situación:** **Dado que** la mañana termina a las 12:00 · **Cuando** marca 07:46:59 y 11:53:26 · **Entonces** el abandono es 06:34 y la HE potencial por la llegada anticipada, 00:13.
- **Datos:** miércoles 7 oct 2026 · relevamiento de SALAR · tolerancia de adelanto 0.
- **Calcula:** `abandono = 12:00:00 − 11:53:26 = 394 s = 06:34`
  `HE = ⌊(08:00:00 − 07:46:59)/60⌋ = 13 min = 00:13`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea del 2026‑10‑07).
- **En el código:** `data/asistenciaPro/motor.js › calcularJornada()`.
- **Qué mirar:** al segundo; la tolerancia del horario lo dejaría en 0 si no se pasa.

### CASO-ASP-10 · Una tarde larga

- **Reglas:** BR‑ASP‑011
- **Situación:** **Dado que** la tarde termina a las 17:30 · **Cuando** marca 07:50:00, 12:01:00, 12:47:50 y 21:17:24 · **Entonces** la HE potencial de la tarde es 03:59.
- **Datos:** martes 13 oct 2026 · relevamiento de SALAR.
- **Calcula:** `Tarde: antes = ⌊(13:00:00 − 12:47:50)/60⌋ = 12 min`
  `Tarde: después = ⌊(21:17:24 − 17:30:00)/60⌋ = 227 min`
  `HE potencial de la tarde = 239 min = 03:59`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea del 2026‑10‑13).
- **En el código:** `data/asistenciaPro/motor.js`.
- **Qué mirar:** llegar antes de la tarde también suma.

### CASO-ASP-11 · Le falta una marcación

- **Reglas:** BR‑ASP‑013 · RF‑ASP‑065
- **Situación:** **Dado que** la tarde de Ana es de 14:00 a 18:00 y vale medio día · **Cuando** marca la entrada de la tarde pero no la salida, y nadie lo corrige antes del cierre · **Entonces** la revisión muestra «Falta una marca» y lo que se descuenta lo decide Parámetros › «¿Se descuenta si le falta una marcación?».
- **Datos:** de fábrica, interruptor prendido y «¿Cuánto se descuenta?» = Toda la falta (`marcaIncompleta = 'falta'`). Sin ninguna marca en el tramo, es falta siempre.
- **Calcula:** `una sola marca → modo = marcaIncompleta`
  `'falta' → 0,5 · 'media' → 0,25 · 'cuarto' → 0,125 · 'horario' (apagado) → la marca que falta toma la hora del horario (18:00, o 14:00 si faltaba la entrada) y falta 0`
  `sin marcas → 0,5 siempre`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea «solo entrada») y Parámetros › Faltas; en la revisión, la fila «· tarde».
- **En el código:** `data/asistenciaPro/motor.js › calcularJornada()`, `pages/asistenciaPro/Parametros.jsx`, `pages/asistenciaPro/Revisar.jsx` (etiquetas «Falta una marca» y «Completada con el horario»), `context/AsistenciaProContext.jsx` (convierte lo guardado antes: «solo atraso» → apagado).
- **Qué mirar:** con el interruptor apagado, «¿Cuánto se descuenta?» desaparece; el «?» explica los dos casos (sin salida y sin entrada).
- ![Web · Parámetros › Faltas](public/assets/casos-pro/35-param-marca.png)
- ![Web · El «?» de la marca faltante](public/assets/casos-pro/35-param-ayuda.png)

## 5 · Solicitudes

### CASO-ASP-12 · Una bandeja para los cinco tipos

- **Reglas:** BR‑ASP‑017 · W‑ASP‑07
- **Situación:** **Dado que** hay permisos, vacaciones, HE, compensaciones y cambios pendientes · **Cuando** RR.HH. abre Por aprobar · **Entonces** ve todo junto, de lo más viejo a lo más nuevo, y lo que pasó el plazo de recordatorio contado aparte.
- **Datos:** recordatorio = 3 días (Parámetros › Solicitudes).
- **Calcula:** `con recordatorio = pendientes con días esperando ≥ 3`
- **Para probarlo:** Solicitudes › Por aprobar.
- **En el código:** `pages/asistenciaPro/Bandeja.jsx`, `solicitudesComunes.jsx`, `data/asistenciaPro/textos.js › diasEsperando()`.
- **Qué mirar:** la cifra «Con recordatorio» en ámbar; cada fila abre el detalle para aprobar o rechazar con motivo.
- ![Web · Por aprobar](public/assets/casos-pro/13-bandeja.png)

### CASO-ASP-13 · Una baja médica sin certificado

- **Reglas:** BR‑ASP‑018 · W‑ASP‑08
- **Situación:** **Dado que** el motivo «Baja médica (CNS)» pide adjunto · **Cuando** RR.HH. lo registra para Diego sin adjunto · **Entonces** la ventana lo avisa y no deja enviar.
- **Datos:** Diego Morales · 1007919 · Casa Matriz Equipetrol · Licencia · Baja médica (CNS) · con goce, pide adjunto.
- **Calcula:** `motivo.adjunto && !adjunto → «pide un adjunto (certificado, boleta…)»`
  `también: se cruza con otro · período cerrado · más que maxDias · sin saldo por compensar`
- **Para probarlo:** Permisos › Registrar permiso › Diego › Baja médica.
- **En el código:** `pages/asistenciaPro/Permisos.jsx` (validaciones), `data/asistenciaPro/solicitudes.js › MOTIVOS_FABRICA`.
- **Qué mirar:** debajo del motivo, «Con goce de haber · pide adjunto».
- ![Web · Registrar permiso sin adjunto](public/assets/casos-pro/14-permiso-adjunto.png)

### CASO-ASP-14 · La vacación programada

- **Reglas:** BR‑ASP‑021 · W‑ASP‑09
- **Situación:** **Dado que** Martín planificó su vacación del 1 al 5 de marzo de 2027 · **Cuando** RR.HH. abre la vacación programada · **Entonces** la confirma para pedirla («Confirmar y pedir») o la anula; si nadie la confirma, vence.
- **Datos:** Martín Solano · Casa Matriz Equipetrol · 5 días · «Plan anual.» · vencimiento de la programación: 30 días.
- **Calcula:** `programada → confirmar → pendiente → aprobado (descuenta del saldo por gestión)`
  `días por gestión: 15 (1–4 años) · 20 (5–9) · 30 (10 o más)`
- **Para probarlo:** Solicitudes › Vacaciones › la fila programada.
- **En el código:** `pages/asistenciaPro/Vacaciones.jsx`, `context/AsistenciaProContext.jsx › saldoVacaciones()`, `data/asistenciaPro/solicitudes.js › diasPorAntiguedad()`.
- **Qué mirar:** el historial «Pidió · Martín Solano» y los dos botones.
- ![Web · Vacaciones](public/assets/casos-pro/15-vacaciones.png)
- ![Web · Vacación programada](public/assets/casos-pro/15-kardex.png)

### CASO-ASP-15 · Horas extra con respaldo

- **Reglas:** BR‑ASP‑019 · W‑ASP‑10
- **Situación:** **Dado que** Diego marcó 07:42 · 12:02 · 12:51 · 17:34 el 14 de diciembre · **Cuando** RR.HH. registra sus horas extra con «Ya las trabajó» · **Entonces** el sistema sugiere 00:31 y no deja guardar más de 00:41.
- **Datos:** Diego Morales · Administrativo 48 h · «Horas extra de más que se pueden pedir» 10 min.
- **Calcula:** `sugeridas = HE potencial del día según el motor, con los segundos de cada marca = 00:31`
  `máximo = 00:31 + 10 min = 00:41`
  `al procesar: se paga min(aprobado, potencial)`
- **Para probarlo:** Horas extra › Registrar horas extra › Ya las trabajó › Diego.
- **En el código:** `pages/asistenciaPro/HorasExtra.jsx` (sugeridas y margen), `context/AsistenciaProContext.jsx` (`heApr = min(heDia, heMin, potDia)`).
- **Qué mirar:** «Lo que muestran las marcaciones» y «Usar las sugeridas».
- ![Web · Horas extra](public/assets/casos-pro/16-horas-extra.png)
- ![Web · Registrar horas extra con las sugeridas](public/assets/casos-pro/16-he-sugeridas.png)

### CASO-ASP-16 · Trabajos por compensar

- **Reglas:** BR‑ASP‑022 · W‑ASP‑11
- **Situación:** **Dado que** alguien trabajó fuera de su horario y prefiere horas libres · **Cuando** se aprueba su trabajo por compensar · **Entonces** sus horas × el coeficiente del día suman a su saldo, que usa con un permiso «Compensación de horas».
- **Datos:** coeficientes de fábrica: regular 1 · domingo 1 · feriado 1.
- **Calcula:** `saldo = Σ compensaciones aprobadas (min × coef) − Σ permisos «Compensación de horas»`
  `permiso por día = 8 h por día`
- **Para probarlo:** Solicitudes › Trabajos por compensar.
- **En el código:** `pages/asistenciaPro/Compensaciones.jsx`, `context/AsistenciaProContext.jsx › saldoCompensacion()`.
- **Qué mirar:** el saldo de cada colaborador.
- ![Web · Trabajos por compensar](public/assets/casos-pro/17-compensaciones.png)

### CASO-ASP-17 · Un cambio de horario aprobado

- **Reglas:** BR‑ASP‑023, BR‑ASP‑001 · W‑ASP‑12
- **Situación:** **Dado que** alguien pide trabajar una fecha con otro horario · **Cuando** se aprueba · **Entonces** ese día su programación y su cálculo usan el horario nuevo.
- **Datos:** horarios ofrecidos: activos y no restringidos (el turno noche no).
- **Calcula:** `aprobado → programacionDe(colab, fecha).origen = 'cambio'`
- **Para probarlo:** Solicitudes › Cambios de horario.
- **En el código:** `pages/asistenciaPro/Cambios.jsx`, `context/AsistenciaProContext.jsx › programacionDe()`.
- **Qué mirar:** el horario de antes y el nuevo en cada fila.
- ![Web · Cambios de horario](public/assets/casos-pro/18-cambios.png)

## 6 · Cierre del mes

### CASO-ASP-18 · Procesar un período en una regional

- **Reglas:** BR‑ASP‑026, BR‑ASP‑015 · W‑ASP‑13
- **Situación:** **Dado que** Noviembre 2026 · Occidente está sin procesar · **Cuando** RR.HH. toca «Procesar» · **Entonces** la ventana revisa horarios, marcadores y pendientes, y al confirmar el período queda «En revisión» con un colaborador por fila.
- **Datos:** Noviembre 2026 = 01/10/2026 – 31/10/2026 · Occidente · 19 colaboradores.
- **Calcula:** `por colaborador y jornada: CAL = motor(horario del día, marcaciones vigentes, feriado, justificaciones)`
  `EFE = CAL (o el ajuste de RR.HH., si lo hay)`
- **Para probarlo:** Cierre del mes › Procesamiento › Noviembre 2026 › Occidente › Procesar.
- **En el código:** `pages/asistenciaPro/Procesamiento.jsx`, `context/AsistenciaProContext.jsx › procesar()` y `resultadoDe()`.
- **Qué mirar:** «Antes de procesar» con sus marcas verdes; después, «Cerrar período» con lo que falta a su lado, y la tabla, con los totales en la primera fila.
- ![Web · Procesar asistencia](public/assets/casos-pro/05-procesar-confirmar.png)
- ![Web · El período en revisión](public/assets/casos-pro/05-procesar.png)
- ![Web · Parámetros](public/assets/casos-pro/20-parametros.png)

### CASO-ASP-19 · Las HE pendientes no dejan procesar

- **Reglas:** BR‑ASP‑020 · W‑ASP‑13
- **Situación:** **Dado que** Enero 2027 · Occidente (diciembre trabajado) tiene 1 solicitud de HE pendiente · **Cuando** RR.HH. toca «Procesar» · **Entonces** la ventana dice que hay que aprobarlas o rechazarlas antes y el botón es «Ir a Por aprobar».
- **Datos:** Enero 2027 = 01/12/2026 – 31/12/2026 · Occidente · 19 colaboradores · la HE de Andrea Pinto del 14/12.
- **Calcula:** `HE pendientes en el período y la regional > 0 && bloquearConHePendientes → no procesa`
- **Para probarlo:** Procesamiento › Enero 2027 › Occidente › Procesar.
- **En el código:** `pages/asistenciaPro/Procesamiento.jsx` (la lista «Antes de procesar», ítem `bloquea`).
- **Qué mirar:** el ícono rojo en la línea de las HE; las otras dos líneas en verde.
- ![Web · Procesar bloqueado por HE pendientes](public/assets/casos-pro/09-bloqueo-he.png)

### CASO-ASP-20 · Revisar con CAL y EFE

- **Reglas:** BR‑ASP‑024, BR‑ASP‑025 · W‑ASP‑14
- **Situación:** **Dado que** el período está en revisión · **Cuando** RR.HH. abre a Camila y toca la mañana del viernes 2 · **Entonces** ve sus marcaciones del día y, por concepto, CAL al lado de un campo EFE; guardar un ajuste pide motivo y confirmación, y el ajuste se pinta en azul.
- **Datos:** Camila Herrera · 1015838 · Ejecutiva Comercial · Comercial 40 h (09:00–13:00 y 14:30–18:30) · octubre: atraso 47:39, abandono 61:04, HE potencial 14:36, trabajado 188:53 de 176:00.
- **Calcula:** `viernes 2 · mañana: entrada 08:30:50, salida 13:01:19 → atraso 0 · abandono 0 · HE pot. 00:30`
  `EFE nuevo ≠ CAL → ajuste { valores, motivo, por, cuándo }; «Ajustes» +1`
- **Para probarlo:** Procesamiento › Noviembre 2026 › Occidente › Camila Herrera › tocar «Vie. 2».
- **En el código:** `pages/asistenciaPro/Revisar.jsx › AjustarJornada`, `context/AsistenciaProContext.jsx › editarEfe()`.
- **Qué mirar:** «Jue. 1 · mañana» y «Jue. 1 · tarde» en dos filas; sábado y domingo «Libre»; «1 de 19» y las flechas para pasar al siguiente.
- ![Web · Revisar asistencia de Camila](public/assets/casos-pro/06-revisar.png)
- ![Web · Ajustar jornada](public/assets/casos-pro/07-ajustar.png)

### CASO-ASP-21 · Cerrar el período

- **Reglas:** BR‑ASP‑027, BR‑ASP‑028 · W‑ASP‑13
- **Situación:** **Dado que** RR.HH. terminó de revisar Noviembre 2026 · Occidente · **Cuando** lo cierra · **Entonces** las fechas del período ya no admiten cambios y el resumen queda listo para la planilla; reabrir pide motivo.
- **Datos:** 19 colaboradores · faltas 9,5 días · atraso 823:26 · 0 ajustes.
- **Calcula:** `cerrar → resumen congelado { EFE, CAL, HE aprobada, ajustes } por colaborador`
  `fechaCerrada(fecha, regional) → registrar, anular, reprogramar, pedir y ajustar: apagados`
- **Para probarlo:** Procesamiento › Cerrar período; después, Resumen para planilla y Reabrir.
- **En el código:** `pages/asistenciaPro/TablaCierre.jsx`, `Procesamiento.jsx › confirmarCierre`, `context/AsistenciaProContext.jsx › cerrar()` y `fechaCerrada()`.
- **Qué mirar:** «Cerrado por Juan Pérez Gómez el…» y los botones Historial, Resumen para planilla y Reabrir.
- ![Web · Completar una marcación](public/assets/casos-pro/49-cierre-completar.png)
- ![Web · Por qué se le descuenta](public/assets/casos-pro/49-cierre-descuentos.png)
- ![Web · Un día elegido en su mes](public/assets/casos-pro/49-cierre-dias.png)
- ![Web · Marcaciones por revisar](public/assets/casos-pro/49-cierre-marcaciones.png)
- ![Web · Cerrar período](public/assets/casos-pro/08-cerrar-confirmar.png)
- ![Web · Período cerrado](public/assets/casos-pro/08-cerrado.png)

### CASO-ASP-22 · Reportes

- **Reglas:** BR‑ASP‑010, BR‑ASP‑024 · W‑ASP‑15
- **Situación:** **Dado que** RR.HH. quiere ver los atrasos del mes antes de cerrar · **Cuando** abre Reportes › Atrasos · **Entonces** ve por colaborador las veces, el total, el promedio y los tramos; Marcaciones faltantes lista lo que hay que corregir; Resultados por período muestra lo que va a planilla.
- **Datos:** tramos: hasta 5 · 6 a 15 · 16 a 30 · más de 30 min.
- **Calcula:** `seguimiento (control, faltantes, atrasos, ausencias, HE) = CAL sobre el rango`
  `Resultados por período = EFE del período, con el estado de cada regional`
- **Para probarlo:** Cierre del mes › Reportes.
- **En el código:** `pages/asistenciaPro/Reportes.jsx`.
- **Qué mirar:** el filtro de fechas (últimos 7, últimos 30, un período o un rango) y «Exportar».
- **Ranking:** **Dado que** gerencia pide los colaboradores que más faltaron en el año · **Cuando** RR.HH. abre Reportes y toca «Quiénes faltan más sin permiso» · **Entonces** ve el promedio de cada área y la lista de más a menos, la filtra por sexo o edad y la baja en PDF. En el código: `pages/asistenciaPro/Ranking.jsx`.
- ![Web · Reportes › Ranking · Quiénes faltan más](public/assets/casos-pro/19-reportes-ranking.png)
- ![Web · Reportes › Ranking · Quiénes son más puntuales](public/assets/casos-pro/19-reportes-ranking-puntuales.png)
- ![Web · Reportes › Atrasos](public/assets/casos-pro/19-reportes-atrasos.png)
- ![Web · Reportes › Marcaciones faltantes](public/assets/casos-pro/19-reportes-faltantes.png)
- ![Web · Reportes › Resultados por período](public/assets/casos-pro/19-reportes-resultados.png)

## 7 · El colaborador

### CASO-ASP-23 · Un día partido en el teléfono

- **Reglas:** BR‑ASP‑029, BR‑ASP‑005 · W‑ASP‑19, W‑ASP‑22
- **Situación:** **Dado que** Carlos trabaja de 08:00 a 12:00 y de 13:00 a 17:30 · **Cuando** marca desde el Inicio · **Entonces** el botón dice, en orden, Entrada, Salida de la mañana, Entrada de la tarde y Salida; entre las dos jornadas la franja dice «Almuerzo · vuelve a las 13:00».
- **Datos:** Carlos Mendoza Ríos · Occidente · Sucursal Sopocachi · Administrativo 48 h.
- **Calcula:** `k = marcas de hoy; i = k (0 a 2n − 1); jornada = ⌊i/2⌋; tipo = i par ? entrada : salida`
  `i = 0 → «Entrada» · i = 2n − 1 → «Salida» · otras → «Salida de la mañana», «Entrada de la tarde»`
- **Para probarlo:** como Carlos, teléfono › Inicio › Entrada (cuatro veces).
- **En el código:** `data/asistenciaPro/colaborador.js › diaDe()` y `siguienteDe()`, `components/asistenciaPro/MarcadorPro.jsx › HoyCompactoPro` y `FlujoPro`, `components/asistenciaPro/TerminalPro.jsx` y `EquipoPro.jsx`.
- **Qué mirar:** la terminal abre en reposo, con si llega a tiempo o tarde, y la cámara se enciende solo al tocar el botón; el flujo recuerda la marca con la que empezó, aunque al guardarla cambie la que sigue.
- ![Teléfono · Inicio con dos jornadas](public/assets/casos-pro/21-cel-inicio.png)
- ![Teléfono · Está en su lugar](public/assets/casos-pro/22-cel-confirmar.png)
- ![Teléfono · Lee](public/assets/casos-pro/22-cel-leyendo.png)
- ![Teléfono · Lo reconoce](public/assets/casos-pro/22-cel-reconocido.png)
- ![Teléfono · No lo reconoce](public/assets/casos-pro/22-cel-no-reconocido.png)
- ![Web · Está en su lugar](public/assets/casos-pro/22-web-terminal.png)
- ![Teléfono · Salida registrada](public/assets/casos-pro/23-cel-listo.png)
- ![Teléfono · Almuerzo: Entrada de la tarde](public/assets/casos-pro/24-cel-almuerzo.png)

### CASO-ASP-24 · Su semana, su mes y lo que pide

- **Reglas:** BR‑ASP‑023, BR‑ASP‑022, BR‑ASP‑030 · W‑ASP‑20, W‑ASP‑21, W‑ASP‑23, W‑ASP‑24
- **Situación:** **Dado que** Carlos abre Mi asistencia · **Cuando** toca un día que pasó, uno que viene y el «+» · **Entonces** ve sus marcas por jornada, el horario que le toca con «Pedir otro horario para ese día», y pide un cambio de horario y un trabajo por compensar que llegan a Por aprobar y a sus solicitudes.
- **Datos:** el «+»: Pedir horas extra, Cambiar el horario de un día, Trabajo por compensar (con su saldo) y Corregir una marcación.
- **Calcula:** `día que pasó: por jornada, marca − hora programada → «N min antes / después»`
  `día que viene: programacionDe() → jornadas «le toca» (y «Cambio de horario aprobado» si origen = cambio)`
  `compensar: minutos × coeficiente del día (hábil, domingo o feriado)`
- **Para probarlo:** como Carlos, Zona HR › Mi asistencia; como Juan, Por aprobar.
- **En el código:** `components/asistenciaPro/MarcadorPro.jsx › SemanaPro`, `DiaPro`, `MesPro`; `components/asistenciaPro/PedidosPro.jsx`; `data/asistenciaPro/colaborador.js › pedidosPro()`.
- **Qué mirar:** en Mis solicitudes, «Trabajo por compensar» y «Cambio de horario» con «Por aprobar»; en la bandeja de RR.HH., las mismas con «Hoy».
- ![Teléfono · Mi asistencia](public/assets/casos-pro/25-cel-mi-asistencia.png)
- ![Teléfono · Un día que pasó, por jornada](public/assets/casos-pro/26-cel-dia-pasado.png)
- ![Teléfono · Un día que viene: le toca](public/assets/casos-pro/27-cel-dia-futuro.png)
- ![Teléfono · El «+»](public/assets/casos-pro/28-cel-menu.png)
- ![Teléfono · Cambio de horario](public/assets/casos-pro/29-cel-cambio.png)
- ![Teléfono · Trabajo por compensar](public/assets/casos-pro/30-cel-compensar.png)
- ![Teléfono · Mi mes](public/assets/casos-pro/31-cel-mes.png)
- ![Teléfono · Mis solicitudes](public/assets/casos-pro/32-cel-solicitudes.png)
- ![Web · Por aprobar con lo de Carlos](public/assets/casos-pro/33-bandeja-carlos.png)

## 8 · Desde la versión 1.1

### CASO-ASP-25 · El jefe propone horas extra y el colaborador acepta

- **Reglas:** BR‑ASP‑031, BR‑ASP‑033 · RF‑ASP‑059, 060, 064
- **Situación:** **Dado que** horas extra se aprueban con «Su jefe y después RR.HH.» · **Cuando** RR.HH. propone a Juan 2 h hoy (18:00–20:00, «Cierre de inventario») y Juan toca «Acepto» · **Entonces** la solicitud pasa de «Espera al colaborador» a Pendiente con «Aceptó el colaborador · falta RR.HH.», y la aprobación de RR.HH. la deja Aprobada. Con «No puedo» queda Rechazada con «No aceptó el colaborador».
- **Datos:** propuesta = `{ tipo: 'he', estado: 'propuesta', propuesta: { por }, horaIni, horaFin, minutos }`.
- **Calcula:** `responderPropuesta(id, acepta)`
  `no acepta → 'rechazado' · acepta y regla 'ambos' → 'pendiente' + aprobJefe · acepta → 'aprobado'`
- **Para probarlo:** Parámetros › Solicitudes › Horas extra = «Su jefe y después RR.HH.» › Guardar; Horas extra › Registrar › «Proponer al colaborador»; Mi espacio › Mi asistencia › «Ver» › «Acepto»; Por aprobar.
- **En el código:** `pages/asistenciaPro/HorasExtra.jsx (RegistrarHE)`, `components/asistenciaPro/PedidosPro.jsx (ResponderPropuestaPro)`, `components/asistenciaPro/MarcadorPro.jsx (AvisoHorasExtra)`, `context/AsistenciaProContext.jsx (responderPropuesta, aprobar)`.
- **Qué mirar:** sin el sí del colaborador no hay hora extra; la propuesta se puede retirar desde el «···»; en la web y el teléfono es una sola línea arriba del reloj.
- ![Web · Proponer al colaborador](public/assets/casos-pro/39-he-proponer.png)
- ![Web · La lista con «Espera al colaborador»](public/assets/casos-pro/39-he-lista.png)
- ![Web · La línea en Mi asistencia](public/assets/casos-pro/40-web-aviso-propuesta.png)
- ![Web · Responder la propuesta](public/assets/casos-pro/40-web-propuesta.png)

### CASO-ASP-26 · Pedir horas extra después de trabajarlas

- **Reglas:** BR‑ASP‑032, BR‑ASP‑034 · RF‑ASP‑061, 071
- **Situación:** **Dado que** su salida era 17:30 y ayer marcó 18:45, porque su jefe se lo pidió de palabra · **Cuando** abre Mi asistencia · **Entonces** ve «Ayer marcó su salida a las 18:45. Si fueron horas extra, pídalas antes del cierre» y «Pedirlas» abre «Ya las trabajé» con «Serían 1 h 15 min de horas extra».
- **Datos:** la línea sale con 15 min o más (o el «Tiempo mínimo para contar horas extra», si es mayor), sin nada pedido para ese día y con el mes abierto.
- **Calcula:** `deMas = última marca − hora de salida del último tramo`
  `mes cerrado → no se envía · deMas ≤ 0 → «primero corrija la marcación» · deMas < tiempo mínimo → no cuenta`
- **Para probarlo:** Mi espacio › Mi asistencia › «+» › Pedir horas extra › Ya las trabajé.
- **En el código:** `components/asistenciaPro/PedidosPro.jsx (PedirExtraPro, cuando='despues')`, `components/asistenciaPro/MarcadorPro.jsx (AvisoHorasExtra)`.
- **Qué mirar:** las horas no se escriben, salen de la marca; en la lista de RR.HH. llevan «Pedidas después de trabajarlas».
- ![Web · Ya las trabajé](public/assets/casos-pro/41-web-ya-trabaje.png)

### CASO-ASP-27 · Quién aprueba, por tipo

- **Reglas:** BR‑ASP‑033 · RF‑ASP‑063, 064
- **Situación:** **Dado que** cada tipo tiene su regla · **Cuando** se elige «Su jefe y después RR.HH.» para horas extra y «Su jefe inmediato» para lo demás · **Entonces** una HE necesita dos aprobaciones (la primera deja «Aprobó su jefe · falta RR.HH.») y un permiso, una.
- **Datos:** `parametros.solicitudes.aprobacionPor = { permiso, vacacion, he, compensacion, cambio }` con `'superior' | 'administrador' | 'ambos'`; lo guardado antes en `aprobacion` pasa a cada tipo.
- **Calcula:** `aprobar: regla 'ambos' && !aprobJefe → pendiente + aprobJefe; si no → aprobado`
- **Para probarlo:** Parámetros › Solicitudes › grupo Aprobación.
- **En el código:** `pages/asistenciaPro/Parametros.jsx`, `data/asistenciaPro/textos.js (reglaAprobacion, quienAprueba)`, `context/AsistenciaProContext.jsx (aprobar)`.
- **Qué mirar:** cada pantalla de solicitudes dice en su cabecera quién aprueba ese tipo.
- ![Web · Aprobación por tipo](public/assets/casos-pro/36-param-aprobacion.png)

### CASO-ASP-28 · Períodos y feriados

- **Reglas:** BR‑ASP‑014, BR‑ASP‑026 · RF‑ASP‑067, 068, 069
- **Situación:** **Dado que** Año Nuevo y Navidad son de todos los años · **Cuando** se elimina Año Nuevo «Solo en 2026» · **Entonces** 2025 y 2027 lo siguen teniendo y 2026 no; con «Desde 2027 en adelante», 2025 y 2026 lo conservan.
- **Datos:** un feriado fijo guarda desde qué año vale, hasta cuál y los años quitados; `fijoVale(f, año)`.
- **Calcula:** `vale = año ≥ desde && (!hasta || año ≤ hasta) && !quitados.includes(año)`
- **Para probarlo:** Ajustes › Períodos y feriados › Feriados › «···» › Eliminar.
- **En el código:** `pages/asistenciaPro/Calendario.jsx`, `data/asistenciaPro/util.js (fijoVale, claveFijo)`, `context/AsistenciaProContext.jsx (feriadoDe)`, `components/layout/ConfirmarAccionModal.jsx` (opciones dentro de la confirmación).
- **Qué mirar:** Períodos con los años separados por una línea y solo lo pendiente con «1 de 3»; Feriados en una tabla con filtros, abierta en la página del próximo y lo pasado con la cajita gris.
- ![Web · Períodos](public/assets/casos-pro/37-periodos.png)
- ![Web · Feriados](public/assets/casos-pro/38-feriados.png)
- ![Web · Eliminar un feriado de todos los años](public/assets/casos-pro/38-feriado-eliminar.png)

### CASO-ASP-29 · Convertir la HE potencial desde la revisión

- **Reglas:** BR‑ASP‑019, BR‑ASP‑020 · RF‑ASP‑072, 073 · W‑ASP‑14
- **Situación:** **Dado que** Camila Herrera el jueves 1 de octubre marcó 08:50 · 13:03 · 14:34 · 18:30, con horario 09:00–13:00 · 14:30–18:30, el motor le da 00:12 de HE potencial y no tiene horas extra pedidas · **Cuando** RR.HH. revisa Noviembre 2026 · Occidente, toca esa jornada y elige «Convertir en horas extra» · **Entonces** la ventana trae los dos tramos del día, lo que marcó y la potencial (00:12) ya puesta en las horas; con «Para qué fueron» se envía a aprobación o se aprueba directamente. Aprobada, «Apr.» la muestra al momento; pendiente, va a Por aprobar y bloquea volver a procesar.
- **Datos:** la solicitud nace como las de «Ya las trabajó», con `origen: 'revision'`: `{ tipo: 'he', colabId, desde, hasta, minutos, sugeridos: potencial del día, obs, origen: 'revision' }`.
- **Calcula:** `potencial del día = Σ cal.heMin de sus tramos`
  `minutos > potencial + toleranciaValidacionHE → no se envía · ya hay HE pendiente, propuesta o aprobada ese día → no se ofrece`
  `historial: 'Envió desde la revisión' · 'Registró y aprobó desde la revisión'`
- **Para probarlo:** Procesamiento › Noviembre 2026 · Occidente › Procesar › un colaborador › tocar una jornada con «Pot.» › Convertir en horas extra.
- **En el código:** `pages/asistenciaPro/Revisar.jsx (heDelDia, heViva, AjustarJornada, ConvertirHE)`, `context/AsistenciaProContext.jsx (crearSolicitud)`, `pages/asistenciaPro/solicitudesComunes.jsx` («Desde la revisión» en la lista).
- **Qué mirar:** la potencial sola nunca se paga: hace falta convertirla y que se apruebe; el ajuste directo del EFE «HE aprobadas» sigue existiendo para corregir, con motivo.
- ![Web · Ajustar jornada con horas extra sin pedir](public/assets/casos-pro/42-ajustar-he.png)
- ![Web · Convertir en horas extra](public/assets/casos-pro/42-convertir-he.png)
- ![Web · Confirmar el envío](public/assets/casos-pro/42-convertir-confirmar.png)

### CASO-ASP-30 · Horas extra por tipo y dominical

- **Reglas:** BR‑ASP‑012, BR‑ASP‑035, BR‑ASP‑036 · RF‑ASP‑080 a 084 · W‑ASP‑16
- **Situación:** **Dado que** Juan falta sin permiso martes y jueves de la misma semana, y otro día se queda hasta las 21:30 con salida 17:30 y 4 h aprobadas · **Cuando** RR.HH. procesa el período · **Entonces** se le descuentan 3 días (dos faltas y un dominical) y sus horas extra van separadas: 02:30 de día normal y 01:30 de noche.
- **Datos:** `domingos: { trabajado: 'domingo', pierdeSinLicencia: true, pierdeConLicencia: false, pierdePorAtrasos: false, minutosAtraso: 60 }` · `feriados: { cuentaTrabajado: true }` · `rn: { limiteHorasDia: 10, pasaTope: 'extra' }`. Los factores de pago son de `remuneracion_config_novedades`.
- **Calcula:** `dominical de la semana = mín(1, Σ faltas que lo quitan + (atraso > límite ? 1 : 0))`
  `días a descontar = Σ falta × su valor + Σ dominicales`
  `HE aprobadas = día normal + noche + domingo + feriado`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (líneas «HE» y «dominical»); Parámetros › Horas extra, Recargo nocturno, Domingos y Feriados.
- **En el código:** `data/asistenciaPro/motor.js (separarHE, dominicalesPerdidos, diasDescuento)`, `data/asistenciaPro/semilla.js (separarDominical)`, `context/AsistenciaProContext.jsx (resultadoDe)`, `pages/asistenciaPro/Parametros.jsx`.
- **Qué mirar:** el dominical es del período donde cae su domingo: puede venir de una falta de los últimos días del período anterior.
- ![Web · Parámetros › Horas extra](public/assets/casos-pro/43-param-horas-extra.png)
- ![Web · Parámetros › Recargo nocturno](public/assets/casos-pro/43-param-nocturno.png)
- ![Web · Parámetros › Domingos](public/assets/casos-pro/43-param-domingos.png)
- ![Web · Parámetros › Feriados](public/assets/casos-pro/43-param-feriados.png)

### CASO-ASP-31 · Quién asume las horas extra

- **Reglas:** BR‑ASP‑037, BR‑ASP‑012 · RF‑ASP‑085 a 088
- **Situación:** **Dado que** un cliente asume el 60 % · **Cuando** se aprueban 4 h extra y las marcaciones respaldan 3 · **Entonces** el cliente asume 1 h 48 min, la empresa 1 h 12 min y al colaborador se le pagan sus 3 h.
- **Datos:** en Parámetros, `clientes: { activo: true, lista: [{ id, nombre, pct }] }`; en la solicitud, `asume: { partes: [{ clienteId, cliente, pct }] }`, una por cliente. Sin `asume`, las asume la empresa; una sola parte con `pct: 100`, el cliente asume todas.
- **Calcula:** `minutos = Σ efe.heApr del día`
  `hasta cada cliente = redondear(minutos × Σ pct hasta él / 100) · su parte = hasta él − hasta el anterior`
  `empresa = minutos − Σ partes`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (líneas «reparto»); Horas extra › Registrar horas extra › Compartido; Reportes › Por cliente.
- **En el código:** `data/asistenciaPro/clientes.js`, `pages/asistenciaPro/QuienAsume.jsx`, `pages/asistenciaPro/ReporteClientes.jsx`, `context/AsistenciaProContext.jsx (asignarAsume)`.
- **Qué mirar:** el reparto no entra en el motor ni en el resumen para la planilla. La solicitud guarda el nombre del cliente por si después sale de la lista.
- ![Web · Parámetros · Clientes](public/assets/casos-pro/44-clientes.png)
- ![Web · Registrar horas extra compartidas](public/assets/casos-pro/44-asume.png)
- ![Web · Reportes · Por cliente](public/assets/casos-pro/44-reporte-clientes.png)

### CASO-ASP-32 · El descuento por atrasos del mes

- **Reglas:** BR‑ASP‑038, BR‑ASP‑010 · RF‑ASP‑089 a 091
- **Situación:** **Dado que** la tolerancia del mes es 15 min y las salidas anticipadas suman · **Cuando** alguien suma 10 min de atraso y 10 de salida anticipada · **Entonces** se pasó: se descuentan 20 min.
- **Datos:** `atrasos: { modo, tolerancia: 15, toleranciaMesCuenta: true, toleranciaCuenta: true, coeficiente: 1, juntarAbandonos: true, minutosFalta: 480, diasFalta: 1, montoMinuto: '' }`; `modo`: haber_basico · minutos_a_faltas · monto_por_minuto.
- **Calcula:** `base = atraso + (juntarAbandonos ? abandono : 0)` (segundos del período)
  `cuenta = base ≤ tolerancia ? 0 : toleranciaMesCuenta ? base : base − tolerancia`
  `min = ⌊cuenta × coeficiente ÷ 60⌋ → minutos, ⌊min ÷ minutosFalta⌋ × diasFalta, o min × montoMinuto`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (líneas «atraso»); Parámetros › Atrasos y Reportes › Resultados por período.
- **En el código:** `data/asistenciaPro/motor.js (descuentoAtrasos, textoDescuentoAtrasos, errorAtrasos)`, `context/AsistenciaProContext.jsx (resultadoDe → efe.dtoAtraso)`.
- **Qué mirar:** la planilla recibe los minutos ya decididos y no vuelve a aplicar tolerancia. Solo una de las tres formas trae valor.
- ![Web · Parámetros › Atrasos](public/assets/casos-pro/45-param-atrasos.png)
- ![Web · Reportes › Resultados por período](public/assets/casos-pro/19-reportes-resultados.png)

### CASO-ASP-33 · El plazo para pedir un permiso y el aviso de horas extra

- **Reglas:** RF‑ASP‑097 a 099
- **Situación:** **Dado que** el límite está prendido y la anticipación es de 2 días · **Cuando** alguien pide un permiso hoy, 1 de marzo · **Entonces** lo puede pedir desde el 3; una licencia, desde el 22 de febrero (7 días atrás).
- **Datos:** `solicitudes: { restringirPlazo: false (apagado: sin plazo), permisoAntes: 0, permisoDespues: 7 }`; el tope de horas extra es `topeHoras: 16`, de Remuneración.
- **Calcula:** `primer día = anticipación > 0 y no es licencia ? hoy + anticipación : hoy − permisoDespues`
  `total = horas extra aprobadas y pendientes del período + las nuevas → avisa si total > tope`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (líneas «plazo» y «horas extra del período»).
- **En el código:** `data/asistenciaPro/solicitudes.js (primerDiaPermiso, fueraDePlazo, minutosExtra)`, `hooks/useAvisoHE.js`, `components/layout/PermisoPhone.jsx`.
- **Qué mirar:** el plazo bloquea al colaborador y a RR.HH. solo le avisa. Corregir una marcación no tiene plazo.
- ![Web · Parámetros › Solicitudes](public/assets/casos-pro/46-param-plazo.png)
- ![Web · El aviso al proponer horas extra](public/assets/casos-pro/46-aviso-he.png)

### CASO-ASP-34 · El resumen para planilla con las columnas elegidas

- **Reglas:** RF‑ASP‑105, 108
- **Situación:** **Dado que** la empresa apagó una columna y subió otra · **Cuando** baja el resumen de una regional cerrada · **Entonces** el archivo trae solo las prendidas, en ese orden, después de los datos del colaborador.
- **Datos:** `planilla: { columnas: [{ id, on }] }`; vacía = las 19 de fábrica. Una columna nueva se agrega al final, prendida.
- **Para probarlo:** Parámetros › Planilla y Procesamiento › «Resumen para planilla».
- **En el código:** `data/asistenciaPro/planilla.js (COLUMNAS_PLANILLA, columnasDe, filasPlanilla)`.
- **Qué mirar:** solo cambia el archivo; Remuneración no se toca.
- ![Web · Parámetros › Planilla](public/assets/casos-pro/47-param-planilla.png)

### CASO-ASP-35 · El tablero de Indicadores

- **Reglas:** RF‑ASP‑116 a 124, 137 y 138
- **Situación:** **Dado que** alguien faltó un día sin permiso, estuvo un día de baja y un día con permiso sin goce, en una semana con una vacación y un feriado · **Cuando** RR.HH. abre Indicadores · **Entonces** su ausentismo es 3 días de 4 (75 %): la vacación y el feriado no son días que debía trabajar.
- **Datos:** sale de `resultadoDe` (EFE), de las solicitudes aprobadas y de `remuneracion_bajas_medicas` (solo se lee). La demo trae bajas y permisos de ejemplo de enero de 2025 a diciembre de 2026; el sexo y la edad de los colaboradores de muestra que no los tienen en la ficha también son de ejemplo. A los 93 inventados de la empresa grande se les pone una foto de muestra (`fotosEjemplo.js`); a alguien real sin foto se le ven las iniciales.
- **Calcula:** `ausentismo % = (faltas sin permiso + bajas + permisos) ÷ días que debía trabajar × 100`
  `llegadas tarde = por cada 100 días que debía trabajar · horas de más = por colaborador al mes`
  `un día de baja en Pro y en Remuneración = 1 día`
  `puntualidad % = días que vino y llegó a tiempo ÷ (días que debía trabajar − bajas − permisos) × 100`
  `racha = días seguidos sin atraso ni falta, desde el último del período hacia atrás; bajas y permisos no la cortan ni suman`
  `sin vacaciones = año cumplido, saldo mayor que 0 y ninguna vacación en los últimos 12 meses`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (líneas «indicadores», «reconocer» y «atender»); en pantalla, Inicio › Indicadores.
- **En el código:** `data/asistenciaPro/indicadores.js (hechosDe, sumar, tasa, hallazgos, losMejores, noSalio)`, `pages/asistenciaPro/Indicadores.jsx`, `ReconocerAtender.jsx`.
- **Qué mirar:** al abrir solo se calcula el mes en curso y, después, el anterior para comparar; cada mes se calcula una vez y se guarda mientras no cambien los datos; los filtros no recalculan. Los hallazgos no señalan sexo, edad ni grupos de menos de 5.
- ![Web · Inicio › Indicadores](public/assets/casos-pro/48-indicadores.png)
- ![Web · Indicadores por llegadas tarde](public/assets/casos-pro/48-indicadores-tarde.png)
- ![Web · Quiénes son](public/assets/casos-pro/48-indicadores-quienes.png)
- ![Web · Para reconocer y Para atender](public/assets/casos-pro/48-indicadores-reconocer.png)
- ![Web · Sin vacaciones](public/assets/casos-pro/48-indicadores-vacaciones.png)

### CASO-ASP-36 · El rostro, del registro a la aprobación

- **Reglas:** BR‑ASP‑040 · RF‑ASP‑140 a 142
- **Situación:** **Dado que** Carlos no tiene rostro y RR.HH. revisa los nuevos · **Cuando** lo registra y marca su entrada · **Entonces** la marca queda «Por confirmar»; al aprobar pasa a «Vigente» y, si no es la persona, a «Por revisar».
- **Datos:** `biometría: { consentimiento, enrolado, porAprobar, rechazado, pedidoRegistro }`, la misma de Asistencia; la marca lleva `porConfirmar` o `porRevisar`.
- **Para probarlo:** Asistencia Pro › Rostros y el teléfono como Carlos.
- **En el código:** `hooks/useRostroPro.js`, `components/asistenciaPro/RostroPro.jsx`, `pages/asistenciaPro/Rostros.jsx`, `context/AsistenciaProContext.jsx (validarMarcacion)`.
- **Qué mirar:** «Por confirmar» y «Por revisar» cuentan en el cálculo hasta que se anulen.
- ![Web · Rostros](public/assets/casos-pro/50-rostros.png)
- ![Web · Rostros › Reglas](public/assets/casos-pro/50-rostros-reglas.png)
- ![Teléfono · Antes de marcar](public/assets/casos-pro/51-cel-rostro-antes.png)
- ![Teléfono · Las tres fotos](public/assets/casos-pro/51-cel-rostro-tomas.png)
- ![Teléfono · Revisar las tres](public/assets/casos-pro/51-cel-rostro-trio.png)
- ![Teléfono · En revisión](public/assets/casos-pro/51-cel-rostro-revision.png)

### CASO-ASP-37 · Un día de trabajo remoto

- **Reglas:** BR‑ASP‑039 · RF‑ASP‑143 y 144
- **Situación:** **Dado que** Carlos tiene aprobado trabajo remoto hoy · **Cuando** marca desde su casa · **Entonces** no se le exige estar en su sucursal y su jornada se calcula como cualquiera; si no marca, es falta.
- **Datos:** `solicitud: { tipo: 'permiso', motivoId: 'm-fuera', remoto: true }`; la marca lleva `remoto: true`.
- **En el código:** `components/layout/PermisoPhone.jsx (SolicitarRemotoPhone)`, `context/AsistenciaProContext.jsx (resultadoDe)`, `components/asistenciaPro/MarcadorPro.jsx`.
- **Qué mirar:** el mismo motivo sin `remoto` sí justifica el día.
- ![Teléfono · Elegir los días](public/assets/casos-pro/52-cel-remoto.png)
- ![Teléfono · Marcar en remoto](public/assets/casos-pro/52-cel-remoto-marcar.png)

### CASO-ASP-38 · El jefe, desde su celular

- **Reglas:** BR‑ASP‑031 y 033 · RF‑ASP‑145 y 146
- **Situación:** **Dado que** Ana lidera Marketing · **Cuando** Lucía pide algo que aprueba su jefe · **Entonces** Ana lo aprueba o lo rechaza con motivo desde Zona HR › Por aprobar, y puede proponer horas extra a varias personas a la vez.
- **Datos:** le toca lo pendiente de su unidad cuya regla no sea «RR.HH.»; con «Su jefe y después RR.HH.», solo hasta que apruebe.
- **En el código:** `hooks/useEquipoPro.js`, `components/asistenciaPro/PorAprobarPro.jsx`, `PedidosPro.jsx (PedirExtraEquipoPro)`.
- ![Teléfono · Por aprobar](public/assets/casos-pro/53-cel-jefe-lista.png)
- ![Teléfono · El detalle](public/assets/casos-pro/53-cel-jefe-detalle.png)
- ![Teléfono · Rechazar](public/assets/casos-pro/53-cel-jefe-rechazar.png)
- ![Teléfono · Horas extra para mi equipo](public/assets/casos-pro/53-cel-jefe-equipo.png)

### CASO-ASP-39 · Está o no está en su sucursal

- **Reglas:** BR‑ASP‑041, BR‑ASP‑042 · RF‑ASP‑151 a 154, 160 a 162
- **Situación:** **Dado que** la distancia para marcar es 100 m · **Cuando** Carlos abre la terminal · **Entonces** a 33 m puede marcar, a 640 m no, y con una ubicación aproximada marca y queda «Por revisar».
- **Datos:** `ubicacion: { lat, lng, precision, distancia, lugarId }`; `porRevisar: 'ubicacion'`; punto de la sucursal `{ lat, lng }`.
- **Calcula:** `distancia = metros en línea recta hasta el punto más cercano donde puede marcar`
  `precision > máx(límite, 100) → marca, «Por revisar»`
  `si no: distancia ≤ límite → marca · distancia > límite → no marca`
  `33 m, precisión 15 → marca · 640 m, precisión 12 → no · 1 785 m, precisión 3 000 → marca, «Por revisar»`
- **Para probarlo:** teléfono como Carlos › Entrada, con «Demo: desde lejos», «aproximada» y «sin permiso». «Ubicación real» usa la del navegador.
- **En el código:** `hooks/useUbicacion.js › comparar`, `components/asistenciaPro/Terminal.jsx`, `pages/asistenciaPro/Marcaciones.jsx › DondeMarco`, `Marcadores.jsx › Ubicaciones`.
- **Qué mirar:** la precisión se revisa antes que la distancia. En el producto, esta cuenta la repite el servidor.
- ![Teléfono · Busca su ubicación](public/assets/casos-pro/22-cel-buscando.png)
- ![Teléfono · Está lejos](public/assets/casos-pro/22-cel-lejos.png)
- ![Web · Ubicación aproximada](public/assets/casos-pro/22-web-aproximada.png)
- ![Web · Dónde marcó](public/assets/casos-pro/52-donde-marco.png)
- ![Web · Ubicación de las sucursales](public/assets/casos-pro/52-ubicaciones.png)

### CASO-ASP-40 · Marca en otra sucursal

- **Reglas:** BR‑ASP‑043 · RF‑ASP‑156 y 157
- **Situación:** **Dado que** Carlos es de Sucursal Sopocachi y le asignaron Casa Matriz Equipetrol solo por hoy · **Cuando** marca en Equipetrol · **Entonces** ve «Está en su lugar · Casa Matriz Equipetrol» y RR.HH. lo ve en el registro; mañana, ahí mismo, ya no puede.
- **Datos:** `{ [colaborador]: { todas, sucursales: [id], desde, hasta } }`; `desde` y `hasta` vacíos = siempre.
- **Calcula:** `vigente = (sin desde o desde ≤ hoy) y (sin hasta o hasta ≥ hoy)`
  `puede marcar en = la suya + (vigente ? todas o las elegidas : ninguna)`
- **Para probarlo:** Grupos y asignación › Sucursales por persona › Agregar colaborador; después, como Carlos, «Demo: en otra sucursal».
- **En el código:** `data/asistenciaPro/sucursalesExtra.js › dondeMarca`, `pages/asistenciaPro/MasDeUnaSucursal.jsx`, `components/asistenciaPro/MarcadorPro.jsx`.
- **Qué mirar:** con «Todas» entran también las sucursales nuevas. Si una asignada no tiene punto en el mapa, ahí no se puede marcar.
- ![Web · Sucursales por persona](public/assets/casos-pro/52-mas-sucursales.png)
- ![Web · Dónde puede marcar](public/assets/casos-pro/52-mas-sucursales-ventana.png)

### CASO-ASP-41 · RR.HH. revisa los rostros nuevos

- **Reglas:** BR‑ASP‑040, BR‑ASP‑044 · RF‑ASP‑155, 158 y 159
- **Situación:** **Dado que** hay tres rostros por aprobar · **Cuando** RR.HH. abre Rostros · **Entonces** ve la foto de cada ficha junto a la registrada, los revisa uno tras otro y, al decidir, las fotos se borran.
- **Datos:** `porAprobar: { fecha, hora, parecido, telefono, dentro, repite, fotos: [3] }`.
- **Calcula:** `repite = lo rechazaron o le pidieron registrarlo de nuevo`
  `parecido < mínimo de Reglas (78 % de fábrica) → en rojo, «Se parece poco»`
- **Para probarlo:** Inicio › Rostros por aprobar › Revisar; «Después» y luego aprobar los demás.
- **En el código:** `pages/asistenciaPro/Rostros.jsx › PorAprobar`, `components/asistencia/RevisarRostro.jsx`, `InicioPro.jsx › RostrosPorAprobar`.
- **Qué mirar:** el dejado para después sigue en la lista; sin rostros esperando, la tarjeta del Inicio no aparece.
- ![Web · Rostros › Por aprobar](public/assets/casos-pro/50-rostros-aprobar.png)
- ![Web · Revisar un rostro](public/assets/casos-pro/50-rostros-revisar.png)
- ![Web · Inicio con rostros por aprobar](public/assets/casos-pro/50-rostros-inicio.png)

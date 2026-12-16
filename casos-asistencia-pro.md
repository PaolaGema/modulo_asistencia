Souly HR · Módulo Asistencia Pro · Casos para desarrollo

# Casos de Asistencia Pro

- **Versión del módulo:** 1.0
- **Fecha:** 15 de diciembre de 2026
- **Documento del módulo:** modulo-asistencia-pro.html

Cada situación real de Asistencia Pro en una ficha, para construirla igual que en el prototipo. La ficha dice la situación («Dado que · Cuando · Entonces»), los datos, lo que calcula el sistema, cómo verlo en la maqueta, dónde está en el código del prototipo y las capturas de la web de RR.HH. y del teléfono. Las reglas no se repiten aquí: cada ficha nombra las suyas (BR‑ASP) y su pantalla (W‑ASP) del documento del módulo.

## Antes de empezar

- **Dónde:** el prototipo publicado (Vercel) o `npm run dev`, con **Asistencia Pro** elegida en Configuración › Módulos. Las pantallas de RR.HH. se ven como **Juan Pérez Gómez · Administrador HR**; las del teléfono, como **Carlos Mendoza Ríos** (menú lateral › «Ver la demo como» › Colaborador Mobile — Tecnología).
- **Datos:** los de la demo de Pro, que nacen solos: 70 colaboradores en Oriente, Occidente y Valles; marcaciones de cada día desde el 1 de septiembre de 2026 hasta ayer, generadas siempre iguales para la misma persona y fecha; unas 30 solicitudes. Las capturas son del 15 de diciembre de 2026.
- **Cómo se leen los tiempos:** todo se calcula **al segundo**. Atraso y abandono se muestran mm:ss; horas extra y tiempos, hh:mm.
- **Los casos del motor** (sección 4) son los cinco casos reales del relevamiento de SALAR, con el horario administrativo de 48 h. Se prueban con `node herramientas/probar-motor-pro.mjs`.
- **Las capturas:** salen de la maqueta con `node herramientas/capturas-casos-pro.cjs` (necesita `npm run dev`; otro puerto con `URL=`). Cuando cambia una pantalla, se corre de nuevo y se regenera esta página con `node herramientas/doc-casos.cjs casos-asistencia-pro.md public/casos-asistencia-pro.html`.
- **«En el código»** apunta al prototipo (React). No es el backend: sirve para ver la regla escrita y comparar resultados.

## 1 · El módulo

### CASO-ASP-01 · La empresa elige Asistencia Pro

- **Reglas:** BR‑ASP‑030 · W‑ASP‑18, W‑ASP‑01
- **Situación:** **Dado que** la empresa usa Asistencia · **Cuando** RR.HH. elige Asistencia Pro en Configuración › Módulos y confirma · **Entonces** el riel muestra solo «Asistencia Pro», las direcciones de Asistencia llevan a Pro y el colaborador marca en Pro.
- **Datos:** de fábrica, `moduloAsistencia = 'normal'`.
- **Calcula:** `moduloAsistencia === 'pro' → riel con Asistencia Pro; /asistencia → /asistencia-pro`
  `nada se borra: cada módulo guarda con sus llaves (Pro: ap_*)`
- **Para probarlo:** Configuración › Módulos › tarjeta Asistencia Pro › confirmar.
- **En el código:** `context/ConfigContext.jsx`, `pages/configuracion/Modulos.jsx`, `components/layout/Layout.jsx` (redirige), `hooks/useProColaborador.js` (el colaborador).
- **Qué mirar:** la ventana de confirmar avisa que no se borra nada; Inicio de Pro muestra la cadena de cinco pasos.
- ![Web · Configuración › Módulos](public/assets/casos-pro/01-modulos.png)
- ![Web · Asistencia Pro › Inicio](public/assets/casos-pro/02-inicio.png)

## 2 · Planificar

### CASO-ASP-02 · Un día con dos jornadas

- **Reglas:** BR‑ASP‑003, BR‑ASP‑009 · W‑ASP‑03
- **Situación:** **Dado que** el administrativo trabaja mañana y tarde · **Cuando** se arma su horario · **Entonces** cada día de lunes a viernes tiene H1 08:00–12:00 y H2 13:00–17:30, cada una con su ventana y su valor de falta, y el sábado una sola jornada 08:00–13:30.
- **Datos:** Administrativo 48 h (`h-adm48`) · ventana 180 min antes y después · la última salida del día busca hasta 300 min después · falta 0,5 por jornada; el sábado, 1.
- **Calcula:** `horas por semana = (4 + 4,5) × 5 + 5,5 = 48 h`
- **Para probarlo:** Planificar › Horarios › Administrativo 48 h.
- **En el código:** `pages/asistenciaPro/HorarioEditor.jsx`, `data/asistenciaPro/semilla.js › HORARIOS_FABRICA`, `data/asistenciaPro/motor.js › jornadasDelDia()`.
- **Qué mirar:** la cabecera arriba (tolerancias, tiempos muertos, detección de falta) y el detalle de lunes a domingo abajo.
- ![Web · Editar horario Administrativo 48 h](public/assets/casos-pro/03-horario.png)

### CASO-ASP-03 · Qué horario manda un día

- **Reglas:** BR‑ASP‑001, BR‑ASP‑002 · W‑ASP‑05
- **Situación:** **Dado que** un colaborador está en un grupo · **Cuando** RR.HH. le reprograma un día o se le aprueba un cambio de horario · **Entonces** ese día manda lo reprogramado o el cambio, sobre su horario individual y el del grupo.
- **Datos:** orden: cambio aprobado › reprogramación › individual › grupo vigente en la fecha.
- **Calcula:** `programacionDe(colab, fecha) → { horario, origen: cambio | reprogramado | individual | grupo, libre }`
- **Para probarlo:** Planificar › Programación; tocar una celda › Reprogramar.
- **En el código:** `context/AsistenciaProContext.jsx › programacionDe()`, `pages/asistenciaPro/Programacion.jsx`.
- **Qué mirar:** lo reprogramado en violeta; el día libre dice «Libre».
- ![Web · Programación de la semana](public/assets/casos-pro/04-programacion.png)

## 3 · Capturar

### CASO-ASP-04 · Anular una marcación sin borrarla

- **Reglas:** BR‑ASP‑006, BR‑ASP‑027 · W‑ASP‑06
- **Situación:** **Dado que** alguien marcó por un compañero · **Cuando** RR.HH. anula esa marcación con su motivo · **Entonces** queda en la lista como «Anulada», el motor la ignora al volver a procesar y se puede restaurar.
- **Datos:** cualquier marcación vigente de la última semana.
- **Calcula:** `anulada = { motivo, por, cuando } → no entra en marcacionesDe()`
  `fecha en período cerrado → Anular y Restaurar apagados`
- **Para probarlo:** Capturar › Marcaciones › menú de una fila › Anular.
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
- **Calcula:** `pares por cercanía: (sal H1, 12:01:21) d = 81 s · (ent H2, 13:01:45) d = 105 s · …`
  `H2: atraso = 13:01:45 − 13:00:00 = 01:45`
  `H2: HE = ⌊(17:42:20 − 17:30:00)/60⌋ = 12 min → 00:12`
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
- **Calcula:** `H2: antes = ⌊(13:00:00 − 12:47:50)/60⌋ = 12 min`
  `H2: después = ⌊(21:17:24 − 17:30:00)/60⌋ = 227 min`
  `HE potencial H2 = 239 min = 03:59`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (línea del 2026‑10‑13).
- **En el código:** `data/asistenciaPro/motor.js`.
- **Qué mirar:** llegar antes de la tarde también suma.

### CASO-ASP-11 · Solo marcó la entrada de la mañana

- **Reglas:** BR‑ASP‑013
- **Situación:** **Dado que** el día tiene dos jornadas y la falta se detecta con una marcación faltante · **Cuando** solo marca 07:55 · **Entonces** la mañana y la tarde suman 0,5 de falta cada una.
- **Datos:** lunes 5 oct 2026 · valor de falta 0,5 por jornada · parámetro «sin marcación» = falta.
- **Calcula:** `H1: falta la salida → falta 0,5`
  `H2: sin marcas → falta 0,5`
- **Para probarlo:** `node herramientas/probar-motor-pro.mjs` (última línea).
- **En el código:** `data/asistenciaPro/motor.js › calcularJornada()` (modo de falta).
- **Qué mirar:** con «media» o «cuarto» en Parámetros, el valor baja a la mitad o a un cuarto.

## 5 · Justificar

### CASO-ASP-12 · Una bandeja para los cinco tipos

- **Reglas:** BR‑ASP‑017 · W‑ASP‑07
- **Situación:** **Dado que** hay permisos, vacaciones, HE, compensaciones y cambios pendientes · **Cuando** RR.HH. abre Por aprobar · **Entonces** ve todo junto, de lo más viejo a lo más nuevo, y lo que pasó el plazo de recordatorio contado aparte.
- **Datos:** recordatorio = 3 días (Parámetros › Solicitudes).
- **Calcula:** `con recordatorio = pendientes con días esperando ≥ 3`
- **Para probarlo:** Justificar › Por aprobar.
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
- **Para probarlo:** Justificar › Vacaciones › la fila programada.
- **En el código:** `pages/asistenciaPro/Vacaciones.jsx`, `context/AsistenciaProContext.jsx › saldoVacaciones()`, `data/asistenciaPro/solicitudes.js › diasPorAntiguedad()`.
- **Qué mirar:** el historial «Pidió · Martín Solano» y los dos botones.
- ![Web · Vacaciones](public/assets/casos-pro/15-vacaciones.png)
- ![Web · Vacación programada](public/assets/casos-pro/15-kardex.png)

### CASO-ASP-15 · Horas extra con respaldo

- **Reglas:** BR‑ASP‑019 · W‑ASP‑10
- **Situación:** **Dado que** Diego marcó 07:42 · 12:02 · 12:51 · 17:34 el 14 de diciembre · **Cuando** RR.HH. registra sus horas extra · **Entonces** el sistema sugiere 00:31 y no deja guardar más de 00:41.
- **Datos:** Diego Morales · Administrativo 48 h · margen de validación 10 min.
- **Calcula:** `sugeridas = HE potencial del día según el motor, con los segundos de cada marca = 00:31`
  `máximo = 00:31 + 10 min = 00:41`
- **Para probarlo:** Horas extra › Registrar horas extra › Diego.
- **En el código:** `pages/asistenciaPro/HorasExtra.jsx` (sugeridas y margen).
- **Qué mirar:** «Lo que muestran las marcaciones» y «Usar las sugeridas».
- ![Web · Horas extra](public/assets/casos-pro/16-horas-extra.png)
- ![Web · Registrar horas extra con las sugeridas](public/assets/casos-pro/16-he-sugeridas.png)

### CASO-ASP-16 · Trabajos por compensar

- **Reglas:** BR‑ASP‑022 · W‑ASP‑11
- **Situación:** **Dado que** alguien trabajó fuera de su horario y prefiere horas libres · **Cuando** se aprueba su trabajo por compensar · **Entonces** sus horas × el coeficiente del día suman a su saldo, que usa con un permiso «Compensación de horas».
- **Datos:** coeficientes de fábrica: regular 1 · domingo 1 · feriado 1.
- **Calcula:** `saldo = Σ compensaciones aprobadas (min × coef) − Σ permisos «Compensación de horas»`
  `permiso por día = 8 h por día`
- **Para probarlo:** Justificar › Trabajos por compensar.
- **En el código:** `pages/asistenciaPro/Compensaciones.jsx`, `context/AsistenciaProContext.jsx › saldoCompensacion()`.
- **Qué mirar:** el saldo de cada colaborador.
- ![Web · Trabajos por compensar](public/assets/casos-pro/17-compensaciones.png)

### CASO-ASP-17 · Un cambio de horario aprobado

- **Reglas:** BR‑ASP‑023, BR‑ASP‑001 · W‑ASP‑12
- **Situación:** **Dado que** alguien pide trabajar una fecha con otro horario · **Cuando** se aprueba · **Entonces** ese día su programación y su cálculo usan el horario nuevo.
- **Datos:** horarios ofrecidos: activos y no restringidos (el turno noche no).
- **Calcula:** `aprobado → programacionDe(colab, fecha).origen = 'cambio'`
- **Para probarlo:** Justificar › Cambios de horario.
- **En el código:** `pages/asistenciaPro/Cambios.jsx`, `context/AsistenciaProContext.jsx › programacionDe()`.
- **Qué mirar:** el horario de antes y el nuevo en cada fila.
- ![Web · Cambios de horario](public/assets/casos-pro/18-cambios.png)

## 6 · Liquidar

### CASO-ASP-18 · Procesar un período en una regional

- **Reglas:** BR‑ASP‑026, BR‑ASP‑015 · W‑ASP‑13
- **Situación:** **Dado que** Noviembre 2026 · Occidente está sin procesar · **Cuando** RR.HH. toca «Procesar» · **Entonces** la ventana revisa horarios, marcadores y pendientes, y al confirmar el período queda «En revisión» con un colaborador por fila.
- **Datos:** Noviembre 2026 = 01/10/2026 – 31/10/2026 · Occidente · 19 colaboradores.
- **Calcula:** `por colaborador y jornada: CAL = motor(horario del día, marcaciones vigentes, feriado, justificaciones)`
  `EFE = CAL (o el ajuste de RR.HH., si lo hay)`
- **Para probarlo:** Liquidar › Procesamiento › Noviembre 2026 › Occidente › Procesar.
- **En el código:** `pages/asistenciaPro/Procesamiento.jsx`, `context/AsistenciaProContext.jsx › procesar()` y `resultadoDe()`.
- **Qué mirar:** «Antes de procesar» con sus marcas verdes; después, las cifras del período.
- ![Web · Procesar asistencia](public/assets/casos-pro/05-procesar-confirmar.png)
- ![Web · El período en revisión](public/assets/casos-pro/05-procesar.png)
- ![Web · Parámetros](public/assets/casos-pro/20-parametros.png)

### CASO-ASP-19 · Las HE pendientes no dejan procesar

- **Reglas:** BR‑ASP‑020 · W‑ASP‑13
- **Situación:** **Dado que** Diciembre 2026 · Oriente tiene 2 solicitudes de HE pendientes · **Cuando** RR.HH. toca «Procesar» · **Entonces** la ventana dice que hay que aprobarlas o rechazarlas antes y el botón es «Ir a Por aprobar».
- **Datos:** Diciembre 2026 = 01/11/2026 – 30/11/2026 · Oriente · 30 colaboradores · 3 marcadores.
- **Calcula:** `HE pendientes en el período y la regional > 0 && bloquearConHePendientes → no procesa`
- **Para probarlo:** Procesamiento › Diciembre 2026 › Oriente › Procesar.
- **En el código:** `pages/asistenciaPro/Procesamiento.jsx` (la lista «Antes de procesar», ítem `bloquea`).
- **Qué mirar:** el ícono rojo en la línea de las HE; las otras dos líneas en verde.
- ![Web · Procesar bloqueado por HE pendientes](public/assets/casos-pro/09-bloqueo-he.png)

### CASO-ASP-20 · Revisar con CAL y EFE

- **Reglas:** BR‑ASP‑024, BR‑ASP‑025 · W‑ASP‑14
- **Situación:** **Dado que** el período está en revisión · **Cuando** RR.HH. abre a Camila y toca la mañana del viernes 2 · **Entonces** ve sus marcaciones del día y, por concepto, CAL al lado de un campo EFE; guardar un ajuste pide motivo y confirmación, y el ajuste se pinta en azul.
- **Datos:** Camila Herrera · 1015838 · Ejecutiva Comercial · Comercial 40 h (09:00–13:00 y 14:30–18:30) · octubre: atraso 47:39, abandono 61:04, HE potencial 14:36, trabajado 188:53 de 176:00.
- **Calcula:** `viernes 2 · H1: entrada 08:30:50, salida 13:01:19 → atraso 0 · abandono 0 · HE pot. 00:30`
  `EFE nuevo ≠ CAL → ajuste { valores, motivo, por, cuándo }; «Ajustes» +1`
- **Para probarlo:** Procesamiento › Noviembre 2026 › Occidente › Camila Herrera › tocar «Vie. 2».
- **En el código:** `pages/asistenciaPro/Revisar.jsx › AjustarJornada`, `context/AsistenciaProContext.jsx › editarEfe()`.
- **Qué mirar:** «Jue. 1» y «Jue. 1 · H2» en dos filas; sábado y domingo «Libre»; «1 de 19» y las flechas para pasar al siguiente.
- ![Web · Revisar asistencia de Camila](public/assets/casos-pro/06-revisar.png)
- ![Web · Ajustar jornada](public/assets/casos-pro/07-ajustar.png)

### CASO-ASP-21 · Cerrar el período

- **Reglas:** BR‑ASP‑027, BR‑ASP‑028 · W‑ASP‑13
- **Situación:** **Dado que** RR.HH. terminó de revisar Noviembre 2026 · Occidente · **Cuando** lo cierra · **Entonces** las fechas del período ya no admiten cambios y el resumen queda listo para la planilla; reabrir pide motivo.
- **Datos:** 19 colaboradores · faltas 9,5 días · atraso 823:26 · 0 ajustes.
- **Calcula:** `cerrar → resumen congelado { EFE, CAL, HE aprobada, ajustes } por colaborador`
  `fechaCerrada(fecha, regional) → registrar, anular, reprogramar, pedir y ajustar: apagados`
- **Para probarlo:** Procesamiento › Cerrar período; después, Resumen para planilla y Reabrir.
- **En el código:** `pages/asistenciaPro/Procesamiento.jsx › confirmarCierre`, `context/AsistenciaProContext.jsx › cerrar()` y `fechaCerrada()`.
- **Qué mirar:** «Cerrado por Juan Pérez Gómez el…» y los botones Historial, Resumen para planilla y Reabrir.
- ![Web · Cerrar período](public/assets/casos-pro/08-cerrar-confirmar.png)
- ![Web · Período cerrado](public/assets/casos-pro/08-cerrado.png)

### CASO-ASP-22 · Reportes

- **Reglas:** BR‑ASP‑010, BR‑ASP‑024 · W‑ASP‑15
- **Situación:** **Dado que** RR.HH. quiere ver los atrasos del mes antes de cerrar · **Cuando** abre Reportes › Atrasos · **Entonces** ve por colaborador las veces, el total, el promedio y los tramos; Marcaciones faltantes lista lo que hay que corregir; Resultados por período muestra lo que va a planilla.
- **Datos:** tramos: hasta 5 · 6 a 15 · 16 a 30 · más de 30 min.
- **Calcula:** `seguimiento (control, faltantes, atrasos, ausencias, HE) = CAL sobre el rango`
  `Resultados por período = EFE del período, con el estado de cada regional`
- **Para probarlo:** Liquidar › Reportes.
- **En el código:** `pages/asistenciaPro/Reportes.jsx`.
- **Qué mirar:** el filtro de fechas (últimos 7, últimos 30, un período o un rango) y «Exportar».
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
- **En el código:** `data/asistenciaPro/colaborador.js › diaDe()` y `siguienteDe()`, `components/asistenciaPro/MarcadorPro.jsx › HoyCompactoPro` y `FlujoPro`.
- **Qué mirar:** la ventana «Va a marcar…» con si llega a tiempo o tarde; el flujo recuerda la marca con la que empezó, aunque al guardarla cambie la que sigue.
- ![Teléfono · Inicio con dos jornadas](public/assets/casos-pro/21-cel-inicio.png)
- ![Teléfono · Va a marcar su entrada](public/assets/casos-pro/22-cel-confirmar.png)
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

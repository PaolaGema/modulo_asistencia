---
version: 1.0
name: Souly HR
description: >
  Sistema de diseño de Souly HR, la plataforma de recursos humanos (web para RR.HH. y app del
  colaborador). Navy y menta sobre fondos claros, Poppins en todo, tarjetas blancas con radio
  generoso, un solo color por pantalla para el estado de las cosas y textos en usted. Los valores
  salen del código del prototipo (src/index.css, documentacion.css, asistencia.css).
colors:
  # Marca
  navy: "#0C2D40"            # texto principal, botón oscuro, cabeceras de ventana, filtros activos
  navy-alt: "#1A4A63"        # segundo tono del degradado de las cabeceras
  navy-dark: "#051B26"
  mint: "#00E091"            # botón principal, acentos, «+»; siempre con texto navy encima
  mint-ink: "#0A7F55"        # texto menta sobre blanco (el menta puro no se lee como texto)
  mint-strong: "#00875A"     # íconos y bordes menta sobre blanco
  mint-tint: "#F3FFF9"       # hover suave
  mint-soft: "#E6F7EF"       # fondo de lo elegido
  # Superficies
  bg-app: "#F2F5FB"          # fondo de la web
  bg-phone: "#F2F5FC"        # fondo de las pantallas del teléfono
  surface: "#FFFFFF"         # tarjetas, ventanas, campos llenos
  surface-hover: "#F1F5F9"
  table-head: "#DFE6EE"
  sidebar: "#EAFBF3"
  field-empty: "#E3EAEF"     # campo sin llenar: se ve distinto del lleno
  # Texto
  text-heading: "#0C2D40"
  text: "#334155"
  text-muted: "#64748B"
  icon-muted: "#7C93A6"
  table-head-text: "#475569"
  # Bordes
  border: "#E8ECF0"
  border-soft: "#DDE3EA"
  border-strong: "#CBD5E1"
  field-border: "#7E92A4"
  # Estados (texto / fondo): el único color de una tarjeta o fila
  ok: "#0F7A4F"
  ok-bg: "#E6F7EF"
  warn: "#9A5B06"
  warn-bg: "#FFF4DE"
  danger: "#B42318"
  danger-bg: "#FDECEA"
  danger-solid: "#E5484D"    # botón de acción destructiva
  info: "#1D5FBF"
  info-bg: "#E8F0FC"
  violet: "#6A3FC0"
  violet-bg: "#F1ECFC"
  neutral: "#4B5B6B"
  neutral-bg: "#EDF1F5"
typography:
  family: "Poppins, system-ui, -apple-system, sans-serif"
  page-title:   { fontSize: 26px, fontWeight: 700, letterSpacing: -0.2px, color: "{colors.text-heading}" }
  section-title:{ fontSize: 17px, fontWeight: 700, lineHeight: 1.3 }
  card-title:   { fontSize: 15px, fontWeight: 600 }
  modal-title:  { fontSize: 15px, fontWeight: 700, color: "#FFFFFF" }
  body:         { fontSize: 14px, fontWeight: 400, lineHeight: 1.55 }
  body-sm:      { fontSize: 13px, fontWeight: 400, lineHeight: 1.55, color: "{colors.text-muted}" }
  input:        { fontSize: 14px, fontWeight: 500 }
  button:       { fontSize: 13px, fontWeight: 600 }
  chip:         { fontSize: 11px, fontWeight: 600 }
  eyebrow:      { fontSize: 11px, fontWeight: 600, letterSpacing: .06em, textTransform: uppercase }
  table-head:   { fontSize: 11px, fontWeight: 700, letterSpacing: .05em, textTransform: uppercase }
  big-number:   { fontSize: 32px, fontWeight: 700 }   # nunca 800
rounded:
  xs: 6px
  sm: 10px      # botones
  md: 12px      # campos, opciones
  lg: 16px      # tarjetas, ventanas
  xl: 20px      # ventana de confirmar, tarjeta destacada
  pill: 999px   # chips, botones del teléfono
spacing:
  base: 4px
  scale: [4, 8, 12, 16, 20, 24, 32, 40]
  card-padding: 18px 20px
  modal-padding: 20px 24px
shadows:
  card: "none (borde de 1px)"
  sm: "0 1px 3px rgba(12,45,64,.06)"
  md: "0 4px 16px rgba(12,45,64,.08)"
  floating: "0 2px 6px -2px rgba(12,45,64,.16), 0 14px 30px -6px rgba(12,45,64,.28)"
  modal: "0 24px 60px -20px rgba(12,45,64,.42)"
  overlay: "rgba(12,45,64,.35) + blur(4px)"
components:
  button-primary:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.navy}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: 9px 22px
  button-dark:
    backgroundColor: "{colors.navy}"
    textColor: "#FFFFFF"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: 9px 22px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    border: "1px solid {colors.border-soft}"
    rounded: "{rounded.sm}"
  button-danger:
    backgroundColor: "{colors.danger-solid}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.surface}"
    border: "1px solid {colors.field-border}"
    rounded: "{rounded.md}"
    padding: 11px 15px
    typography: "{typography.input}"
  card:
    backgroundColor: "{colors.surface}"
    border: "1px solid {colors.border-soft}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card-padding}"
  chip:
    rounded: "{rounded.pill}"
    padding: 3px 9px 3px 7px
    typography: "{typography.chip}"
    tones: [ok, warn, danger, info, violet, neutral]
  modal:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    width: 460px
    header: "degradado {colors.navy} → {colors.navy-alt}, título blanco, X a la derecha"
    shadow: "{shadows.modal}"
  confirm-dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    width: 420px
    layout: "centrado: ícono o dibujo de 64px arriba, pregunta, pasos numerados, botón a lo ancho y «Cancelar» debajo"
  table:
    headBackground: "{colors.table-head}"
    headText: "{colors.table-head-text}"
    typography: "{typography.table-head}"
---

# Souly HR · Sistema de diseño

## Overview

Souly HR es una plataforma de recursos humanos para empresas de Bolivia y la región. Tiene dos
caras: **la web**, donde RR.HH. administra (organización, personas, asistencia, documentación,
onboarding), y **la app del colaborador**, en el teléfono y en «Mi espacio» de la web.

El tono visual es **sereno y confiable**: fondos claros casi blancos, un navy profundo que da
seriedad y un menta vivo que marca lo que se puede hacer. Nada grita: el color se reserva para
**el estado** de las cosas (aprobado, pendiente, rechazado) y para **la acción principal**.

**Rasgos clave**

- Navy `#0C2D40` + menta `#00E091`. El menta lleva siempre texto navy, nunca blanco.
- Poppins en todo, con pesos 400 · 500 · 600 · 700. Nunca 800.
- Tarjetas blancas de radio 16 sobre un fondo `#F2F5FB`, con borde fino y sin sombra.
- Un solo color por tarjeta o fila: el de su estado.
- Textos en **usted**, cortos, que dicen qué pasa («Le faltan 2 h de jornada»).
- Toda acción con consecuencias se confirma antes en una ventana.
- Claro y oscuro: cada color tiene su valor en los dos temas (variables CSS, nunca colores fijos).

## Colors

### Marca

| Token | Valor | Uso |
| --- | --- | --- |
| `navy` | `#0C2D40` | Texto de títulos, botón oscuro, cabeceras de ventana, filtros activos |
| `navy-alt` | `#1A4A63` | Segundo tono del degradado de las cabeceras |
| `mint` | `#00E091` | Botón principal, «+», acentos, aro de los íconos del teléfono |
| `mint-ink` | `#0A7F55` | Texto menta sobre blanco («Ver más →», rótulos) |
| `mint-strong` | `#00875A` | Íconos y bordes menta sobre blanco |
| `mint-soft` | `#E6F7EF` | Fondo de una opción elegida |

### Superficies

| Token | Valor | Uso |
| --- | --- | --- |
| `bg-app` | `#F2F5FB` | Fondo de la web |
| `bg-phone` | `#F2F5FC` | Fondo de las pantallas del teléfono |
| `surface` | `#FFFFFF` | Tarjetas, ventanas, campos llenos |
| `surface-hover` | `#F1F5F9` | Hover de filas y botones claros |
| `table-head` | `#DFE6EE` | Cabecera de las tablas |
| `field-empty` | `#E3EAEF` | Campo sin llenar (se distingue del lleno sin leer) |

### Texto y bordes

| Token | Valor | Uso |
| --- | --- | --- |
| `text-heading` | `#0C2D40` | Títulos y datos |
| `text-muted` | `#64748B` | Explicaciones, subtítulos |
| `icon-muted` | `#7C93A6` | Íconos secundarios |
| `border` / `border-soft` | `#E8ECF0` / `#DDE3EA` | Bordes de tarjetas y separadores |
| `field-border` | `#7E92A4` | Borde de un campo lleno |

### Estados

El único color de una tarjeta, una fila o una etiqueta es **su estado**. Cada tono tiene texto y fondo.

| Tono | Texto | Fondo | Cuándo |
| --- | --- | --- | --- |
| Verde | `#0F7A4F` | `#E6F7EF` | Aprobado, a tiempo, listo, registrado |
| Ámbar | `#9A5B06` | `#FFF4DE` | Por aprobar, llegó tarde, atención, vence pronto |
| Rojo | `#B42318` | `#FDECEA` | Rechazado, falta, fuera de su lugar, error |
| Azul | `#1D5FBF` | `#E8F0FC` | En revisión, información, «Por confirmar» |
| Violeta | `#6A3FC0` | `#F1ECFC` | Pendientes del colaborador (registrar su rostro) |
| Gris | `#4B5B6B` | `#EDF1F5` | Cancelado, sin datos, «Pronto» |

**Sin color por tipo.** Un tipo (vacación, permiso, corrección) se reconoce por **la forma de su
ícono**, no por un color: si no, choca con los colores de estado.

## Typography

**Poppins** en todo (`system-ui` de respaldo). Pesos: 400 texto, 500 lo escrito en un campo, 600
botones y títulos chicos, 700 títulos y cifras.

| Nivel | Tamaño | Peso | Notas |
| --- | --- | --- | --- |
| Título de página | 26 | 700 | letter-spacing −0.2px |
| Título de sección / pregunta de confirmar | 17 | 700 | |
| Título de tarjeta | 15 | 600 | |
| Texto | 14 | 400 | interlineado 1.55 |
| Texto secundario | 13 | 400 | `text-muted` |
| Botón | 13 | 600 | |
| Rótulo (eyebrow) | 11 | 600 | MAYÚSCULAS, letter-spacing .06em |
| Cabecera de tabla | 11 | 700 | MAYÚSCULAS, letter-spacing .05em |
| Chip de estado | 11 | 600 | |
| Cifra grande (reloj, totales) | 32 | 700 | nunca 800 |

En el teléfono los tamaños del código son chicos porque el marco se agranda con `zoom`
(1 px ≈ 1,6 px). Ver `DISENO_MOBILE.md`.

## Layout

- **Escala de 4 px:** 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40.
- **Tarjeta:** relleno 18 × 20; entre tarjetas, 16 a 18.
- **Ventana:** cabecera y cuerpo con 20 × 24.
- **Web:** menú lateral fijo, el módulo en el centro con su submenú, contenido en columnas que pasan a
  una sola por debajo de 900 px.
- **Párrafos:** a lo sumo ~72 caracteres de ancho.
- **Tabla primero:** cuando algo tiene tabla y vista gráfica, se abre en la tabla y su ícono va primero.

## Elevation & Depth

| Nivel | Valor | Uso |
| --- | --- | --- |
| Plano | sin sombra, borde 1 px | Tarjetas |
| sm | `0 1px 3px rgba(12,45,64,.06)` | Campos, botones claros |
| md | `0 4px 16px rgba(12,45,64,.08)` | Tarjeta destacada |
| Flotante | `0 2px 6px -2px rgba(12,45,64,.16), 0 14px 30px -6px rgba(12,45,64,.28)` | Menús, desplegables |
| Ventana | `0 24px 60px -20px rgba(12,45,64,.42)` | Ventanas y confirmaciones |
| Velo | `rgba(12,45,64,.35)` + desenfoque 4 px | Detrás de una ventana |

## Shapes

| Token | Valor | Uso |
| --- | --- | --- |
| `xs` | 6 | Etiquetas mínimas |
| `sm` | 10 | Botones |
| `md` | 12 | Campos, opciones elegibles |
| `lg` | 16 | Tarjetas y ventanas |
| `xl` | 20 | Ventana de confirmar, tarjeta destacada |
| `pill` | 999 | Chips de estado, botones del teléfono, píldoras |

Fotos de personas: **siempre en círculo**; sin foto, las iniciales en blanco sobre un color.

## Components

### Botones

- **Principal:** menta con texto navy, 13/600, radio 10, 9 × 22. Uno por pantalla o ventana.
- **Oscuro:** navy con texto blanco. Para «Guardar» en formularios.
- **Secundario:** blanco con borde `border-soft` y texto gris («Cancelar»).
- **Destructivo:** rojo `#E5484D` con texto blanco, solo para borrar o rechazar.
- Deshabilitado: opacidad .45. En el teléfono los botones son píldoras (radio 999).

### Tarjetas

Blancas, radio 16, borde de 1 px `border-soft`, sin sombra. Cabecera con un ícono en un cuadro de
38 × 38 (radio 11, fondo `mint-soft`, ícono `mint-strong`), título 15/600 y una línea que explica.
Excepción: los **grupos de ajustes** van sin ícono, con la cabecera azul grisácea (ver «Pantallas de ajustes»).

### Campos

Radio 12, relleno 11 × 15, 14/500. **Vacío** se ve gris (`field-empty`); **lleno**, blanco con borde
`field-border`: se distingue qué falta sin leer. Foco con aro navy (menta en oscuro).

### Opciones para elegir

Cuadros grandes (alto 60), uno por fila o dos por fila: ícono en un cuadro de 36, título 13.5/600 y
una línea que dice qué pasa. El elegido: borde menta y fondo `mint-soft`, con su círculo lleno.
Si una elección cambia lo que ve otra persona, al lado se muestra **cómo lo verá** (un teléfono en vivo).

### Chips de estado

Píldora 11/600, relleno 3 × 9, con un punto de color opcional. Texto y fondo del tono del estado.

### Banner de bienvenida

Fondo `navy`, radio 20, mascota, saludo 22/700 y una línea. A la derecha, **el símbolo de Souly grande, entero y sin
estirar** (28 dic 2026, opción A): recortado arriba y abajo por el banner, a 28 px del borde y al 150 % de su alto. El color es
`--banner-isotipo`: en claro, un azul apenas más claro que el fondo; en oscuro, más oscuro que el fondo, para que el texto
conserve su contraste. Nunca en verde: en el banner el verde dice «hecho» o es el botón. Es el mismo en Inicio, Asistencia,
Asistencia Pro, Remuneración y Onboarding: se usa la clase `welcome-banner` y no se dibuja otro fondo. El dibujo está en
`src/assets/imagenes/isotipo_souly.svg`.

### Tablas

Cabecera `table-head` con texto 11/700 en mayúsculas. La primera columna es la persona —siempre
**«Colaborador»**, nunca «Persona»— con su foto, nombre y cargo. Los filtros van arriba en una fila:
buscador, desplegables con su cantidad y la flecha a la derecha. Solo la casilla selecciona una fila.

**Todas las tablas de una página se ven como la del Inicio** (17 dic 2026, Asistencia Pro: «esta tabla es hermosa, todas deben verse así»): la caja de la tabla es la tarjeta del Inicio —blanca, radio 26, sombra suave `--at-q-sombra`, **sin borde**— con aire a los lados (18 × 24) para que la cabecera gris no toque el canto; la cabecera gris queda con esquinas rectas. Dentro de una ventana (`.pl-modal`) la tabla sigue liviana, sin tarjeta.

**Vale también para Planillas y salarios** (24 dic 2026): ahí las tres clases que había (`as-table`, `bc-tb`,
`vc-tw`) toman este dibujo desde `remuneracion.css`, y cada módulo abre en un **Inicio** con el camino de
pasos en el banner (`ap-camino-banner`): modelo, `InicioPro.jsx` e `InicioRemuneracion.jsx`.

**Toda tabla lleva paginación y va como Feriados** (24 dic 2026: «todas las tablas deberían tener paginación y el mismo diseño»): una tarjeta `section.at-q-card.ap-lista` con la barra de filtros, la tabla y el pie, todo adentro. La tabla se dibuja con `TablaPaginada` (`comunes.jsx`), nunca suelta: 10 filas por página en todo el módulo, la cuenta a la izquierda («1–10 de 70 colaboradores») y las páginas a la derecha; con una sola página queda solo la cuenta. Al cambiar un filtro vuelve a la página 1. La cuenta no se repite arriba. Dentro de una carpeta la tarjeta va sin borde ni sombra: la hoja ya la encierra.

### Ventanas

Ancho 460, radio 16. Cabecera con degradado navy, ícono, título blanco 15/700 y la X. Pie con
«Cancelar» a la izquierda y la acción a la derecha. Son para **llenar o revisar datos**.

### Ventana de confirmar

Para **preguntar antes de una acción con consecuencias**. Centrada, ancho 420, radio 20. Arriba un
ícono de 64 en círculo con halo (o un dibujo: la cara y el rostro tachado, el teléfono de lo que
verá la persona); la pregunta en 17/700 («¿Aprobar el rostro de Sofía?»); qué va a pasar en pasos
numerados o una frase; el botón a lo ancho y «Cancelar» debajo. Si **no se puede deshacer**, se
confirma escribiendo una palabra (BORRAR) y el botón es rojo.

### Pantallas de ajustes

Las piezas de abajo nacieron en Asistencia Pro (16 dic 2026) y viven en
`src/pages/asistenciaPro/comunes.jsx` con sus estilos en `asistenciaPro.css`. **Toda pantalla de
ajustes, de cualquier módulo, las reutiliza**: importarlas (o moverlas a `components/` si otro
módulo las necesita), nunca dibujar otras parecidas.

- **Carpetas** (`Carpeta`): las secciones de una pantalla son lengüetas de carpeta **separadas**
  (6 px entre ellas, nunca montadas una sobre otra), radio 12 arriba, 13/600. Las de atrás, fondo
  `bg-canal` y texto gris; la elegida, blanca, 700, unida a la hoja blanca de abajo (radio
  `0 16 16 16`, relleno 18). Se usan en vez del segmento gris cuando la pestaña cambia todo el
  contenido de la página. **Es la forma de todas las pantallas de Asistencia Pro con secciones** (24 dic
  2026): Parámetros, Períodos y feriados, Grupos, Marcaciones, Permisos, Vacaciones, Trabajos por compensar y
  Reportes. El segmento gris queda solo para elegir una opción dentro de una ventana.
  **También en Remuneración** (24 dic 2026, la usuaria: «así tipo archivo todas las ventanas que
  correspondan»): Parámetros (nueve), Planillas (Sueldos, Aguinaldo, Prima, Retroactivo), Novedades del mes,
  Anticipos, Reportes de indemnización, la vista previa de la boleta y las configuraciones de Vacaciones,
  Descuentos, Aguinaldo, Prima, Retroactivo y Subsidios. Si cada sección tiene su dirección se usa
  `CarpetaRutas` (`remuneracion/PestanasPlanilla.jsx`); si no, `Carpeta` con `className="pm-carpeta"`.
  **No son carpetas:** los pasos numerados de un proceso (Personas › Novedades › Revisar), los filtros con
  cantidad ni Lista/Calendario. Nombres de una o dos palabras, sin contador salvo que haya algo pendiente;
  el Historial es la última. Mientras se edita una sección que bloquea el resto, las demás se apagan (`bloqueada`).
- **Fila con valor y «Cambiar»** (`FilaParametro`): para lo que mueve la planilla (salario mínimo, tasas,
  topes). Dentro de un `GrupoAjustes`: nombre y una línea a la izquierda, la explicación larga en el «?»,
  el valor con su fecha y el botón, siempre de 96 px como mínimo. «Cambiar» abre el panel con revisión. Lo que
  se ajusta sin ese riesgo usa `Numero` e `Interruptor` y el aviso flotante de cambios sin guardar.
- **Grupo de ajustes** (`GrupoAjustes`): tarjeta con borde `border-soft`. La cabecera va de borde a
  borde con un fondo azul grisáceo suave (`bg-canal` al 45 % sobre la tarjeta), **sin ícono y sin
  línea**: título 15/700 en `text-heading`, una línea gris que explica y, a la derecha, «N ajustes» en
  texto simple. Los ajustes van debajo a todo el ancho, separados por una línea fina. Si el grupo
  mezcla campos que no son ajustes (código, nombre), sin el número (`contar={false}`).
- **Ajuste** (`Ajuste`): a la izquierda el nombre 13/600 y debajo qué hace (11.5, gris); a la
  derecha el control.
- **La semana en una tabla** (24 dic 2026, editor de horarios): un día por fila (`.ap-sem-fila`): interruptor + día, las
  horas de cada tramo en su columna, el total a la derecha y copiar en el primer día. Libre = interruptor apagado, sin
  campos. Lo demás va en carpetas (`Carpeta`), no debajo. En el teléfono cada día se apila.
- **Formularios de configuración = Parámetros** (24 dic 2026): el editor de horarios y cualquier pantalla de ajustes usan las
  mismas piezas: `Numero`, `.ap-desp` (listas), `Hora` e `Interruptor`; nunca `<input type="number">` suelto ni casillas.
  Varios controles bajo un nombre van en un grupo, no en un `<label>` (al tocar el texto se apretaría el «−»).
- **Número con − y +** (`Numero`): un solo campo de 38 de alto, radio 10, borde `border-soft`, con −
  a la izquierda, el valor 600 con su unidad adentro en gris («3 min», «48 h») y + a la derecha. Sube
  de a 1 (o de a 0,5 en días y coeficientes); el − se apaga en el mínimo; se puede escribir.
- **Selector** (`Desplegable` dentro de `.ap-desp`): la lista desplegable de siempre —nunca botones
  en fila— con borde `border-soft` y sin sombra; al pasar, borde `border-dark`; abierto, borde menta
  con aro suave. La opción elegida, en menta suave con ✓.
- **Hora** (`Hora`): el campo de hora del navegador (se escriben hora y minutos exactos) con borde
  suave y un relojito a la izquierda que abre una lista propia: dos columnas, horas 00–23 y **todos**
  los minutos 00–59, lo elegido en menta. La lista flota sobre la página (no la corta ninguna
  tarjeta), sube si abajo no entra y se cierra al elegir los minutos, al tocar afuera o con Esc.
- El foco de estos campos es **borde menta con aro menta suave**.
- **Aviso de cambios sin guardar**: no hay barra fija de «Guardar». Solo cuando se cambia algo
  aparece abajo al centro una píldora navy: punto ámbar, «Tienes N cambios sin guardar»,
  «Descartar» y «Guardar cambios» (menta). Guardar pide confirmación. **Sin botón de «Valores de
  fábrica»**.

### Cifras sobre una tabla

Cuando una tabla tiene un número importante (cuánto cuesta, cuánto se descuenta), va **arriba, en
recuadros redondeados**: el texto gris de 12.5 encima y el número en 20/700. Solo el principal lleva fondo
verde suave. Ámbar, si espera a alguien; rojo, si ya venció.
Si los números son una cuenta, van con sus signos (total ganado − descuentos = líquido).
Dos o tres como mucho; lo que ya dice la tabla no se repite. Lo pendiente va en su fila, como enlace
ámbar, y no en una franja aparte. Modelo: Catálogo de bonos y Catálogo de descuentos (`CifrasCatalogo`), e Inicio de Planillas (`ri-cuenta`).

### Crear por pasos

Para crear algo con varias decisiones y todas necesarias (un bono, un descuento). Modelo: `pasos.jsx`
(`CrearPorPasos`, `Opciones`, `FilaRevisar`), en «Nuevo bono» y «Nuevo descuento».
- **Camino** arriba, en su tarjeta: círculo verde con ✓ lo completo, navy el actual, gris lo que falta.
- **Cada paso** hace una o dos preguntas («¿Cómo se paga?»). Las opciones son tarjetas con ícono, nombre y una línea.
- **«Seguir»** apagado hasta completar el paso, con lo que falta escrito al lado. Se puede volver a un paso hecho.
- **«Revisar»** es siempre el último: lo elegido y «Cambiar» en cada fila. Recién ahí va «Crear…».
- **Al lado**, el resultado: cómo se verá y cuánto cuesta.
- **Editar no va por pasos**: ahí se entra a cambiar un dato.

### Tablas en tarjeta

La forma de «Procesamiento por regional» del Inicio de Asistencia Pro. Se usa para toda tabla corta
que vive en una página (períodos, feriados, cierres): `section.at-q-card` > cabecera
`at-q-card-cab` con el título (h2) a la izquierda y **su** acción o selector a la derecha
(`at-q-btn-fuerte chico`, «+ Nuevo feriado») > `table.as-table.ap-tabla`.

- **El dato secundario va debajo del principal**, no en otra columna: el nombre en 600 y debajo, en
  11.5 gris, las fechas («Del 01/12/2026 al 31/12/2026»), el día («Lun. 16/02/2026») o el último
  movimiento. Así no hay columnas «Desde» y «Hasta» sueltas.
- **No repetir lo mismo en dos columnas**: si «Tipo: Nacional» siempre va con «Todo el país», es una
  sola etiqueta.
- **Cajita de fecha** (`.ap-inicio-fecha`): cuadro de 44, radio 14, fondo menta suave, el día grande
  (17/700) y el mes corto en mayúsculas (10.5). Para meses de período, el mes arriba y el año abajo
  (`.ap-mes-caja`). **Todas en verde**: lo que ya pasó no se apaga, se dice con texto («Ya pasó»).
- **Cuándo es**: «Hoy» (chip verde), «Mañana» (chip ámbar), «En 12 días» o «Ya pasó» (texto gris).
- **Alcance**: columna «Alcance» con chip azul «Nacional» o violeta «Solo Oriente».
- **Avance de un cierre** (`AvanceProceso`): Procesar → Revisar → Cerrar → Planilla con puntos y
  líneas; lo hecho en verde, el paso que toca en ámbar con halo, lo que falta con aro gris.
- El menú «···» va en la última columna, angosta (`width: 1`).
- **Lista y panel (diseño escalable)**: cuando algo crece en dos direcciones —muchos meses y muchas
  regionales— no se agregan columnas. Dentro de la hoja de una pestaña (carpeta) va sin borde propio:
  la hoja ya lo encierra; solo la línea vertical separa la lista del detalle. A la izquierda, la lista (320 px, agrupada por año, se desplaza)
  agrupada por **años que se pliegan**, separados por una línea fina (`--border-soft`, la misma del submenú entre grupos; solo entre años, nunca entre meses) (el chip ámbar «N por cerrar» o verde «Cerrado», sin ícono, solo con el año plegado): cada mes es una
  fila (con sangría bajo el texto del año, no bajo la flecha, para que se lea dentro de él) con una viñeta chica de 5 px pegada al nombre (gris `--border-dark`; la del elegido `--green`), el nombre y, si falta algo, «1 de 3» en gris; un mes cerrado no lleva nada (sin anillos, íconos ni «Cerrado»: una sola señal, y lo que está bien se calla); el mes elegido va
  con fondo verde suave y nombre en negrita (seleccionado = verde, como el submenú; hover = gris; nunca
  seleccionado en gris, porque se confunde con el hover); un año con
  pendientes muestra lo pendiente y los últimos 4 cerrados, el resto en «+ N meses cerrados»; un año
  todo cerrado empieza plegado. El botón «+ Nuevo período» (nunca «Abrir», que parece abrir el mes elegido) es el de
  «crear» de la plataforma (`pl-btn-new`: azul oscuro con el + verde), como «Nuevo colaborador». Así solo resalta lo pendiente; a la derecha, el detalle del elegido con
  la barra de filtros de siempre: buscador y «Estado» en lista desplegable. Ejemplo: Períodos.
- **Semana en tabla** (Programación `.ap-programa` y Horarios `.ap-horarios`, iguales: horas exactas, código en su columna y color del turno; en Programación, además, violeta lo reprogramado —con el código del otro horario— y ámbar el feriado; 24 dic 2026): una fila por colaborador o por horario y un cuadro por
  día (`.ap-turno`: `bg-canal`, radio 8). En Horarios (`.ap-horarios`) cada cuadro dice las horas exactas, la mañana y
  la tarde una debajo de la otra, y todos miden lo mismo; «Libre» va en gris y sin fondo. El color dice el turno:
  `.dia` verde (`dc-verde-bg`) y `.noche` azul (`dc-azul-bg`), con su leyenda arriba («Diurno» y «Nocturno»). Código, Horas y Lo usan tienen
  su propia columna. Tocar la fila abre una ventana **solo para leer** (`Modal` + `.ap-ficha`) con el botón «Editar…»:
  un clic nunca lleva directo a editar (en Programación, tocar un día lo muestra, con «Reprogramar este día»); el resto va en «···». Pagina de a 10 y en pantallas angostas se desplaza de lado.
- **Una tabla, no tablas seguidas**: cuando una lista crece con el tiempo (ej. Feriados), va una sola
  tabla con una sola barra como Marcaciones (`ap-barra`): buscador, filtros desplegables (tipo, sin
  número: la cuenta ya está abajo, en la paginación; y el año, que abre en el actual) y el botón de crear a la derecha
  (`ap-barra-der`), sin título arriba si la pestaña ya lo dice. 10 por página con la paginación del
  sistema; si la lista va por fecha, abre en la página de lo próximo. Lo que ya pasó no se atenúa (la fila se ve
  deshabilitada): solo su cajita de fecha va en gris y la de lo que viene en verde. Nunca dos tablas
  apiladas: la de abajo queda enterrada cuando la de arriba crece.
- **Barra de filtros, una sola receta en todo el sistema** (Marcaciones, Feriados, Períodos…):
  - Una fila `ap-barra`: buscador a la izquierda, después los filtros, y el botón de crear a la
    derecha en `ap-barra-der`. Nunca el botón suelto arriba junto a un título.
  - Los filtros son **listas desplegables** (`Filtro`), nunca pestañas o chips, aunque sean 3 opciones: si
    en una pantalla son desplegables, en la de al lado también.
  - Sin números dentro del filtro («Ocasionales (7)»): la cuenta ya está abajo, en la paginación.
  - La primera opción dice «Todos los …» (Todos los tipos, Todos los alcances, Todos los estados);
    elegida otra, el campo se marca con el borde oscuro de «filtro en uso». Lo que la pantalla trae de entrada (ej. «Activos», «Vigentes») no se marca: se pasa como `base`.
  - Ancho justo para la opción más larga (unos 160 px; el año 96 px): sin espacio vacío de sobra
    dentro del campo. El buscador es el que se estira.
  - Si una columna tiene pocos valores repetidos (Alcance: Nacional / Solo X), lleva su filtro con los
    mismos nombres que la columna.
- **Fechas: siempre `SelectorFecha`**, nunca `<input type="date">` (abre el calendario de Windows). Admite
  `min`/`max` (días fuera de rango apagados) y `obligatorio` (sin cruz ni «Quitar fecha»). Se dibuja
  sobre la pantalla, así que en un modal no se corta. En una barra de filtros va dentro de `dc-filtro`
  para tener la misma altura que los desplegables.
- **Botón de crear (`pl-btn-new`)**: azul oscuro, texto blanco y el ícono siempre verde `#00E091`
  (lo pone la clase, no se pinta a mano).
- **Filtro que siempre tiene un valor** (el período): se ve como campo normal, sin el borde oscuro de
  «filtro en uso» ni hueco a la derecha.

### El teléfono (app del colaborador)

Ver `DISENO_MOBILE.md`. Fondo `#F2F5FC`, tarjetas blancas radio 15, la franja navy de «hoy» solo en
el Inicio, ícono de cada tipo dentro de un círculo con aro menta, una sola línea de aviso en Inicio.

## Do's and Don'ts

**Sí**

- Usar las variables (`var(--navy)`, `var(--dc-verde)`…): así funcionan claro y oscuro.
- Copiar el componente equivalente de otro módulo antes de inventar uno.
- Un solo botón principal por vista; el resto, secundario.
- Confirmar en una ventana toda acción con consecuencias, diciendo qué va a pasar.
- Escribir en usted, corto, con el resultado: «Llega 12 min tarde», no «Estado: tardanza».
- Llamar las cosas por su nombre en la empresa: sucursal, unidad, centro de trabajo; colaborador;
  **rostro** (nunca «cara»).

**No**

- Colores fijos en pantallas que tienen tema oscuro.
- Un color por tipo de cosa: el color es del estado.
- Texto blanco sobre menta, o menta puro como color de texto.
- Peso 800, mayúsculas en títulos, más de una tipografía.
- Botones distintos según el rol: lo propio va en «Mi espacio», lo de RR.HH. en su módulo.
- Aplicar un cambio visual sin haberlo propuesto antes.

## Responsive Behavior

| Ancho | Qué pasa |
| --- | --- |
| ≥ 1200 | Contenido con columna lateral (calendario, resumen) |
| 900 – 1200 | La columna lateral baja debajo del contenido |
| < 900 | Una sola columna; el teléfono en vivo baja debajo de las opciones |
| < 560 | Opciones de a una por fila, tablas con desplazamiento horizontal |

- Objetivos táctiles de al menos 44 px (36 en web densa).
- Nada se corta ni se sale del ancho de la pantalla.
- La web del colaborador muestra lo mismo que el teléfono.

## Iteration Guide

1. Antes de diseñar una pantalla, leer **Components** (sobre todo «Pantallas de ajustes» y «Tablas
   en tarjeta»), buscar en el código una equivalente y copiar sus clases o importar su componente.
2. Todo cambio visual se propone primero (página con 2 a 4 opciones y una recomendada) y se aplica
   solo la elegida.
3. Usar los tokens de este archivo; si hace falta uno nuevo, agregarlo aquí y en `src/index.css`.
4. Probar en claro y en oscuro, en 1440 y en 390 de ancho.
5. Revisar los textos: usted, «Colaborador», «rostro», sucursal/unidad.
6. Toda acción que cambia datos de otra persona pide confirmación.

### Asistencia Pro: pantallas de referencia

Revisadas y aprobadas por la usuaria (28 dic 2026): **Inicio**, **Horarios**, **Parámetros** y **Períodos y feriados**. No se
rediseñan. El resto del módulo las respeta: antes de tocar otra pantalla se busca ahí la pieza equivalente y se copia.

| Para… | Se copia de |
| --- | --- |
| Banner, tarjetas, avance y listas de la derecha | Inicio (`InicioPro.jsx`) |
| Lista con filtros, tabla y paginación en una tarjeta | Horarios (`Horarios.jsx`) y Feriados (`Calendario.jsx`) |
| Carpetas y tablas con cajita de fecha | Períodos y feriados (`Calendario.jsx`) |
| Ajustes: grupos, números, horas, interruptores y el «?» | Parámetros (`Parametros.jsx`) |

Si algo no existe en esas cuatro, se propone antes de inventarlo.

**Un valor que se define en otro módulo** (Parámetros › Horas extra, «Cuánto se paga»): mismo grupo de ajustes, el valor en negrita sin caja (`.ap-valor-fijo`) y, en la cabecera, `chip-link` «Cambiar en Remuneración» en lugar de la cuenta de ajustes. Con cambios sin guardar, el botón se apaga y dice por qué. Nunca se edita el mismo valor en dos lugares.

### Ajuste que depende de otro (Parámetros)

- Si una decisión es de sí o no, va con **pregunta + interruptor** («¿Se descuenta si le falta una marcación?»), no con una lista de dos opciones.
- Lo que solo importa cuando la respuesta es sí («¿Cuánto se descuenta?») va **debajo, como ajuste hijo** (`<Ajuste hijo>`: sangría y línea gris a la izquierda) y **desaparece** si el interruptor está apagado.
- Títulos y opciones en palabras de la gente: nada de «tramo», «H1/H2», «0,5» ni «motor».
- **El «?» de un ajuste (AyudaCampo):** cada ajuste lleva junto al título el «?» (`<Ajuste ayuda={{ que, caso, si }}>`). El globo va en este orden:
  1. **Qué hace**, en una o dos frases de la gente (sin siglas).
  2. **EJEMPLO** (rótulo chico): el caso con nombre, horas completas (09:00, no «9») y el valor del ajuste que se usa («Mínimo: 30 min»).
  3. **Una fila por opción o resultado**: nombre a la izquierda en negrita, qué pasa a la derecha, separadas por una línea fina.
  La línea gris bajo el título sigue visible (lo esencial nunca se esconde). Se abre con el mouse o el teclado. No se inventa otro globo.

### Tabla que explica (Procesamiento)

- **Una sola tabla**, como en todo Asistencia Pro. Se probó dividirla en pasos (28 dic 2026) y se descartó: la tabla quedaba muy
  abajo y separaba lo que se mira junto.
- **Nada entre el título y la tabla.** El estado va junto al título; los filtros, en la barra del buscador; los totales, en la primera fila de
  la tabla, cada uno bajo su columna. Se probaron tarjetas de cifras, franja de aviso y tarjeta de resumen: eran ruido.
- **La acción principal no cambia de nombre ni de lugar** («Cerrar período»). A su izquierda, en botón suave, lo próximo que falta
  («Revisar 48 marcaciones»); si no falta nada, no aparece. Lo demás, en los tres puntos.
- **Los ceros van en gris** (se probó un punto suave y parecía un campo vacío; «—» es solo «ese dato no se guardaba») y **rojo es «se descuenta», verde es «no se descuenta»**.
  El rojo va solo en los resultados (Total y Descontar), no en cada parte de la cuenta: si todo es rojo, nada resalta. El ámbar queda para lo pendiente.
  Lo que es a favor del colaborador no lleva signo menos: parecía un castigo; se dice en el título («Tolerancia a favor»).
- **Títulos de columna en dos niveles**: el nombre arriba, todos en la misma línea, y su detalle debajo, más chico («Falta con licencia» / «sin goce»).
  Color solo en el texto del detalle: rojo si se descuenta, verde si no. Se probó un chip y estiraba el encabezado.
- **Como reporte** (`.ap-reporte`, 28 dic 2026): banda oscura (#0C2D40) con el período y los grupos de columnas, títulos claros debajo en
  minúsculas, totales en verde suave y filas alternadas. La llevan todas las tablas con columnas agrupadas: Procesamiento, Resumen para
  planilla y Revisar asistencia. Las tablas simples siguen con el encabezado de siempre.
- **El grupo se calcula con las columnas prendidas**: si se apagan todas las suyas, desaparece; con una o dos usa su nombre corto. La unidad va en
  el grupo («Atrasos, en minutos») y las celdas llevan solo el número. Las cifras de una fila tienen que sumar exacto.
- **Lo pendiente va bajo el nombre** («1562249 · Falta 1 marca», en ámbar), no en una columna casi vacía.
- **El porqué va en una ventana**, no abriendo la fila: no empuja la tabla y se pasa de un colaborador a otro con las flechas.
  La persona es el título de la ventana (`cabecera` de `Modal`), sin pestañas: calendario con el dato en cada día y lista con su suma (`.pc-mes`).
- **Lo que falta, en un aviso arriba** (`.pc-aviso`): qué falta, qué se gana al corregirlo y un botón que dice qué hace («Poner la hora»).
  Nunca un botón entre la frase y el número de una fila.
- **Tabla ancha: dos columnas quietas** (nombre a la izquierda, Acciones a la derecha), cada una con su línea; líneas finas solo donde
  cambia el tema.
- **Ventana de cierre**: lo listo en verde, lo que falta en ámbar, lo que bloquea en rojo, cada uno con su botón. Es la
  confirmación; no se pregunta dos veces. En el código: `TablaCierre.jsx`, `.pc-rev`, `.pc-mes`.

### Tablero de indicadores (Inicio › Indicadores)

- **Un color por tema**, el mismo en la cifra, los gráficos y las listas: faltas sin permiso rojo (`--red`), permiso azul
  (`--blue`), baja médica rosado `#ec4899`, llegadas tarde ámbar (`--yellow`), horas de más morado (`--purple`), vacaciones
  verde `#00C27E`, ausentismo navy. **Son los del dashboard general** (Inicio › Dashboard): todo tablero nuevo usa esos, no
  parecidos. Azul y morado no van juntos en una misma barra: se confunden. Viven en `indicadores.css` (`--c-*`). Los textos van en tinta, nunca en el color del gráfico.
- **Colaboradores primero.** Orden: noticia, Reconocer y atender, fila de seis temas, gráfico a todo el ancho, aviso en franja y detalle.
  Nada de columnas de distinto alto: dejan un hueco.
- **Un tema a la vez.** Seis temas en una fila (ícono en círculo, nombre y cifra); el elegido se llena de su color. Debajo,
  la escena de ese tema: tarjeta con fondo suave de su color, la cifra en 54 px, la comparación, las tres fotos de quienes más
  suman y la curva de 12 meses. En pantallas angostas los temas van en dos o tres columnas.
- **La noticia va en franja delgada**: el banner navy con Vía, una frase y un botón. Una sola pieza navy grande por pantalla. No lleva
  gráficos ni repite cifras que ya están abajo.
- **El detalle va en vistas**, con botones en pastilla (la elegida, en tinta), para no tener que bajar.
- **Todo redondeado**: tarjetas de 24 a 28, filtros en pastilla, barras con puntas redondas, celdas de 14. En las barras de un solo
  tema, la más alta va llena y las demás al 50 %. El fondo suave de Ausentismo usa celeste acero: el navy aclarado se ve gris.
- **Los filtros van en una sola fila arriba** y mandan en todo; cada gráfico tiene a la derecha su propio «por qué dato». Debajo
  de los filtros, solo si hay alguno, «Estás viendo a N de M» con cada filtro para quitar.
- **Todo grupo dice cuántos colaboradores tiene**, y tocarlo abre quiénes son. El promedio es una línea punteada.
- En la curva solo se rotulan dos puntos: el período elegido (pastilla navy) y el mes más alto. Un solo mes se ve día por día y se
  rotula el día más alto.
- **Cada título se entiende solo**, sin mirar el tema elegido: «Quiénes tienen más vacaciones sin tomar», nunca «Quiénes más».
- **Primero lo de ahora**: abre con el mes en curso; lo pesado (12 meses) se calcula cuando se pide.
- El aviso del tema va en una franja de su color suave. No señala sexo, edad ni grupos de menos de 5.
- **Reconocer y atender** (`ReconocerAtender.jsx`, `.ra`): dos tarjetas arriba, con sus propios botones en pastilla gris (el elegido, en tinta).
  A la izquierda, podio verde (`#00E091` el primero, `#D3F5E8` los demás; la altura dice el puesto) y rachas. A la derecha, barras del color
  del tema con la foto en la punta y el promedio en línea punteada. Los iguales comparten puesto y altura.

### Acuerdo entre dos personas (horas extra) y aprobación por tipo

- Lo que necesita el sí de otra persona tiene su estado propio y violeta: «Espera al colaborador». Se responde con dos botones iguales de peso: «No puedo» (texto) y «Acepto» (verde).
- Al colaborador se le avisa con **una sola línea** arriba de su reloj (como «Inicio muestra máx. una línea»): primero lo que le proponen, después lo que tiene sin pedir. La línea dice qué pasó y lleva una acción corta («Ver», «Pedirlas»).
- Un formulario con dos momentos («Me voy a quedar» / «Ya las trabajé») usa píldoras arriba; lo que el sistema ya sabe (la marca) se muestra en franja menta y no se pide escribir.
- Una regla por tipo de solicitud va en listas una debajo de otra, con el nombre del tipo como título; las opciones son siempre las mismas tres: «Su jefe inmediato», «RR.HH.», «Su jefe y después RR.HH.». Con dos aprobaciones, la fila dice lo que falta: «Aprobó su jefe · falta RR.HH.».
- Fechas guardadas en hora local: nunca `toISOString()` para «cuándo pasó» (de noche daba el día siguiente).

### Ranking: elegir una pregunta y ver la respuesta (Asistencia Pro)

- **Preguntas a la izquierda** (`.rk-preg`), escritas como se piden («Quiénes faltan más sin permiso»), con el ícono y el color de su tema; la elegida lleva ese color suave de fondo.
- **Respuesta a la derecha**: título, a cuántos y de qué fechas, «Exportar»; el promedio por grupo en barras (`.rk-grupos`, seis y «Ver los N») y la tabla de siempre. Un solo color por pregunta.
- **Angosta**: las preguntas pasan arriba en dos filas de cuatro; en el celular se deslizan.

### Exportar un reporte (Asistencia Pro)

- **Un solo botón «Exportar»** con Excel y PDF y una línea que dice para qué sirve cada uno (`BotonExportar.jsx`). El PDF **se ve antes** de imprimirlo o descargarlo. Es texto, en hoja blanca, con
  el logo de Souly arriba a la izquierda, banda #0C2D40 en los títulos y filas alternadas (`reportePdf.js`).
- **Buscadores**: siempre con `coincide()` de `util.js`; sin tildes, sin mayúsculas y en cualquier orden.
- **Las marcas se nombran con `nombreMarca()`** (`reporteDias.js`): «Salida al descanso» y «Vuelta del descanso» solo si ese día se marca cuatro veces.
- **Una elección que cambia todo lo demás** va con dos tarjetas de opción y una línea que dice qué pasa con cada una (`.ap-veces`).

### Una solicitud se ve como documento (Asistencia Pro)

- Como en Asistencia: **la hoja formal a la izquierda y lo que hace falta para decidir a la derecha** (`DetalleSolicitud`, `.ap-sol`). La hoja es el
  mismo PDF que se imprime (`solicitudPdf.js`): secciones numeradas, la fila clave en verde suave, sello de estado y firmas. Nunca una lista de datos suelta.

### La terminal del escaneo (Asistencia Pro)

- **El escaneo del rostro se ve como un biométrico de pared** (30 dic 2026, `Terminal.jsx`, `terminal.css`; desde el 31 dic, también en Asistencia): una lámina de vidrio negro, una sola cámara chica, imagen a color y una luz fina abajo que tiñe el vidrio. **Moderno**: sin lentes de colores, puntos rojos, relieves, barras de título ni blanco y negro.
- **Nada se enciende solo**: abre en reposo, con la cámara apagada, y un botón que nombra la marca («Marcar entrada»). Esa pantalla es la confirmación.
- **La persona marca el ritmo**: ninguna foto sale por tiempo. Cada una con «Tomar foto» y, al final, se revisan antes de enviarlas.
- **La ubicación es un radar** (31 dic 2026): late en azul mientras busca; después, el círculo es el lugar de trabajo y el punto azul, la persona. Lo que se ve es lo que se dice en el texto: sin mapa ni calles.
- **Un color, un significado**: azul busca o lee, verde está bien, ámbar RR.HH. lo revisa o falta un permiso, rojo no se puede. El texto siempre dice lo mismo que la luz.
- **Todo pasa en el equipo** (`EquipoPro.jsx`): el consentimiento, las tres fotos del registro, los avisos, la despedida y «Listo». No hay otra pantalla después. Al terminar de leer, la cámara se apaga.
- En el celular va parado; en la web, acostado, con la cámara a la izquierda.

### Tabla simple (Solicitudes de Asistencia Pro)

- **El encabezado es el de Horarios** (29 dic 2026): el claro de la casa (`.as-table`), en mayúsculas chicas y sin filas alternadas. La banda #0C2D40 queda
  solo para las tablas con columnas agrupadas (`.ap-reporte`). `.ap-simple` ya no toca el encabezado, solo las celdas.
- **Las mismas columnas miden lo mismo en todas las pantallas** de solicitudes (`.ap-pedidos`: `c-col`, `c-cuando`, `c-pedida`, `c-estado`).
- **Los tres puntos van sin título** (solo `aria-label`), en 46 px. **Lo normal se calla**: en Motivos no hay columna Estado; solo «Inactivo» junto al nombre.
- **Un dato por celda y su detalle debajo, más chico.** Fechas cortas («3 al 5 ene 2027»). El adjunto, con su palabra, en la línea del detalle.
- **Una sola etiqueta de color por fila** (el estado). Si todas tendrían la misma, esa columna no va. Lo que pasó el plazo, en rojo, sin etiqueta.
- Las tarjetas de conteo sobre una tabla se cambian por **botones que filtran**, cada uno con su número.

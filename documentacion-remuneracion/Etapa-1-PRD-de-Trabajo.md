# Etapa 1 · PRD de trabajo — Planillas y Salarios

**Qué es este documento.** Israel está armando el PRD oficial de la Etapa 1 en un Google Doc, a
partir de lo que vamos conversando. Este `.md` es **mi registro paralelo**, no el oficial: lo voy
actualizando a medida que avanzamos para no perder decisiones, alcance y pendientes en el chat.
Cuando la Etapa 1 esté cerrada, se compara este documento contra el suyo.

No reemplaza nada de lo que ya existe — `F03 - PRD - Planillas y Salarios.md` sigue siendo el PRD
formal de la Fase 1 · núcleo de cálculo (01/09), y `Flujo-2-Generar-Planilla-OVT-Carriles.html`
tiene el desglose de 22 secciones / 8 módulos del 17/09. Este documento es donde anoto **cómo esos
dos se actualizan** con lo que se decide en el día a día, hasta que Israel los concilie con su Doc.

---

## 1. Objetivo general (28/09/2026)

Generar la planilla mensual con **lo mínimo legal obligatorio, desglosado**, y de ahí producir el
formato de la OVT (Ministerio de Trabajo).

## 2. Objetivos específicos — cinco secciones de configuración

1. **Planillas y Salarios** — los parámetros generales de la empresa. Ya arrancado: ver §5.
2. **Bonos (legales)** — sin construir todavía.
3. **Descuentos (legales)** — sin construir todavía.
4. **RC-IVA (legal)** — **sección propia, separada de Descuentos** aunque en la boleta el RC-IVA
   es uno de los tres descuentos. **Su parametrización ya está construida** (alícuota + UFV, §7
   y §8); falta el cálculo — ver el bug conocido en §6.
5. **Generar la Boleta de Pago** — sin construir todavía.

## 3. Estructura de la Boleta de Pago (dictada por Israel, 28/09/2026)

```
Datos del colaborador
Ingresos          ← Haber Básico + Bonos (bono de antigüedad), de la Ficha / Organigrama
Total Ganado      ← suma de los ingresos
Descuentos        ← Gestora Pública (12,71 %) + Aporte Nacional Solidario + RC-IVA
Líquido Pagable   ← Total Ganado − Descuentos
```

## 4. Lo que esto deja en condiciones de generar

- Planilla general desglosada por columnas
- Planilla en el formato de la OVT (Ministerio de Trabajo)
- Planilla en el formato de la Gestora Pública SIP (Pensiones)
- Planilla para declarar el Aporte Nacional Solidario (Gestora Pública)
- Planilla tributaria RC-IVA
- Planillas de aporte a la Caja de Salud, en sus distintos formatos (patronal)

> ⚠️ **Nota de alcance, para que quede escrita.** El 17/09 se había acotado la Etapa 1 a generar
> **solo** la planilla OVT (ver `Flujo-2-Generar-Planilla-OVT-Carriles.html`, pestaña «Qué
> construir»), dejando explícitamente afuera —para etapas posteriores— las otras declaraciones
> (SIP, ANS, RC-IVA tributaria, Caja de Salud) y la boleta de pago. El objetivo del 28/09 las trae
> de vuelta a la Etapa 1. Registrado como la decisión vigente; pendiente que Israel confirme si
> reemplaza del todo a la del 17/09 o si conviven (por ejemplo: la Etapa 1 define y parametriza
> todo esto, pero la generación de cada formato de declaración se sigue escalonando).

## 5. Estado de construcción, al 28/09/2026

`Prototipo Nuevo diseno/organigrama propuesta/` — ruta `/remuneracion/parametros`.

| Parámetro | Estado | Dónde |
|---|---|---|
| P-01 · Base de cálculo del año (360/365) | ✅ Construido | Ficha completa en `Parametros-de-Empresa-Remuneracion.md` |
| P-02 · Salario mínimo nacional | ✅ Construido | Ídem |
| P-03 · Rubro de la empresa (recargo nocturno) | 🔁 Construido y luego **revertido** a pedido de Israel (28/09) — no se implementa nada sin su orden explícita primero | Sigue en la lista de candidatos, sin ficha |
| UFV · valores por fecha + histórico | ✅ Construido (28/09) — **adentro de RC-IVA**, ya no es pantalla propia | Ver §7 |
| Alícuota del RC-IVA (13 %) | ✅ Construido (28/09) — `/remuneracion/rc-iva` | Ver §8 |
| P-03 · Base de cálculo del mes (30 o días calendario) | ✅ Construido (30/09) — Parámetros generales | Ver §9 |
| Base y escala del bono de antigüedad | ✅ Construido (01/10) — sección Bonos | Ver §10 |
| Aporte a la Gestora y tramos del Solidario | ✅ Construido (01/10) — sección Descuentos | Ver §10 |

El submenú del módulo quedó así:

```
Remuneración
├── Administración
│   └── Dashboard
└── Parámetros
    ├── Parámetros generales     (base del año · salario mínimo)
    ├── Bonos                     (base del bono · escala)
    ├── Descuentos                (aporte Gestora · Aporte Nacional Solidario)
    └── RC-IVA                    (alícuota del 13 % · UFV con su histórico)
```

**El orden del riel sigue el recorrido del cálculo**, no el alfabeto: lo general → lo que suma
(Bonos) → lo que resta (Descuentos) → el impuesto (RC-IVA) → el índice que el impuesto necesita
(UFV). Es el mismo orden en que Israel dictó los objetivos específicos, y el mismo de la boleta.

**La UFV dejó de ser renglón propio el 28/09.** Estuvo suelta en el menú unas horas y Israel
pidió meterla adentro del RC-IVA: *«¿no es mejor tener una sección de RC-IVA, y dentro de eso los
parámetros de esa sección?»*. Tiene razón — suelta no se veía de quién era. Quedó como **tarjetas
dentro de la pantalla de RC-IVA**, igual que Parámetros generales tiene sus dos parámetros en dos
tarjetas; no como submenú, porque el menú del módulo soporta un solo nivel y un grupo no es
clickeable. **La regla para las secciones que faltan: una pantalla por sección, sus parámetros
como tarjetas adentro.** La ruta vieja `/remuneracion/ufv` redirige al RC-IVA.

**Lo que se pierde y cómo se compensa:** la UFV queda un clic más adentro y es lo único que se
toca todos los meses. Lo resuelve el gate de la corrida, que se la va a pedir al abrir la
planilla: el camino frecuente no es el menú.

**Bonos y Descuentos se abrieron vacías el 28/09**, por pedido suyo: primero la estructura del
módulo en el riel, el contenido de cada una se define después mirando el conjunto. Cada una es una
pantalla con su título y un estado vacío que dice que todavía no tiene contenido.

## 6. Pendiente conocido relevante a la sección de RC-IVA

**El bug del RC-IVA sigue vivo**, en el motor del prototipo **viejo**
(`Onboarding_design/src/pages/planillas/motorCalculo.js:104-108`, función `rcIva()`): calcula la
base como `total_ganado − 2 SMN`, cuando el libro (RN-20) pide restar antes el aporte a la Gestora
(SIP, 12,71 %) y el Aporte Nacional Solidario — `(total_ganado − SIP − ANS) − 2 SMN`. Con el
ejemplo del Excel da Bs 489,71 en vez de Bs 262,89. `descuentosColaborador()` ya calcula `sip` y
`ans` un par de líneas antes de llamar a `rcIva(total)`; simplemente no se los pasa.

Ese archivo es del prototipo viejo, que quedó como historial. Cuando se construya la sección de
RC-IVA en el prototipo nuevo, la fórmula correcta hay que implementarla ahí desde el inicio — no
es un fix a aplicar en el archivo viejo, salvo que Israel pida lo contrario.

Ver también `Motor-Calculo-RC-IVA-Interactivo.html` (diagrama con carriles que destapó el bug) y
RN-20 del libro.

## 7. La UFV — decisiones tomadas el 28/09/2026

**Dos caminos para el mismo dato.** (a) Las tarjetas de UFV **dentro de la sección de RC-IVA**,
donde se carga por adelantado, se corrige y se consulta el histórico. (b) Un **gate en la
corrida**: al abrir una planilla nueva, pedir la UFV de la fecha de corte y no dejar avanzar sin
ella. Los dos escriben en el mismo lugar. **El camino (b) no está construido** porque la corrida
todavía no existe.

**Por qué no es una tarjeta más en Parámetros generales:** el ritmo de mantenimiento es otro. La
base del año se define al abrir la empresa; el salario mínimo cambia una vez al año; la UFV cambia
**todos los días** y hace falta una por planilla. Y va con el RC-IVA, no suelta, porque es el
único cálculo al que sirve — ver la nota del §5 sobre esa decisión.

**Las reglas acordadas:**

1. **Es el valor de un día puntual, no «vigente desde».** No se hereda hacia adelante: si falta la
   del día de corte, el sistema la pide, no usa la de ayer en silencio. Es lo que la separa del
   salario mínimo.
2. **Se puede cargar una fecha anterior a la última** — al revés que el salario mínimo, donde está
   prohibido. Hace falta al reprocesar un mes viejo.
3. **Un valor ya usado por una planilla cerrada no se edita.** Los que no se usaron, sí. Corregir
   uno usado obliga a reprocesar esa planilla.
4. **Cinco decimales** (3,29380 · 3,32078, como los declara `[F15]`).
5. **Carga manual por ahora**, por decisión de Israel. La pantalla se diseñó para que «traerlo del
   Banco Central» sea después un botón más, no un rediseño.

**Corrección de Fabiola que conviene no perder (C1 y C2 de la revisión del Flujo 1, 21/08):** la
UFV **no es solo del RC-IVA**. Entra únicamente en esa fórmula, pero su efecto llega a toda la
planilla — actualiza el saldo a favor → cambia el crédito fiscal → cambia el descuento de RC-IVA →
cambia el líquido pagable. Y no es un paso del cálculo sino una parametrización previa: *«si no
está cargada antes de correr la planilla, todo el cálculo sale mal y hay que reprocesar»*.

**Pendiente V1 (de esa misma revisión):** falta la **ruta exacta del Banco Central**. Define si
esto se automatiza o queda como carga manual para siempre.

**Pendiente de decidir:** qué pasa si la fecha de corte cae en día no hábil. Hoy la pantalla solo
avisa si la fecha cae en fin de semana, y no conoce feriados — el calendario oficial de feriados
no existe todavía en el sistema (está marcado como faltante en los parámetros del libro).

**Archivos:** `src/data/remuneracion/ufv.js` (definición del parámetro y la fórmula de
mantenimiento de valor) · `src/pages/remuneracion/UFV.jsx` (la pantalla) · tocados `App.jsx`,
`ModuleNav.jsx` y `Header.jsx`. Sin CSS nuevo: reusa `.cfg-*`, `.pg-*` y la tabla `.as-table`.
Verificado en Brave con Playwright, claro y oscuro, sin errores de consola.

## 8. La alícuota del RC-IVA — decisiones tomadas el 28/09/2026

**La sección `/remuneracion/rc-iva` tiene dos parámetros adentro:** la alícuota y la UFV con su
histórico (§7). Es una de las cinco secciones de configuración de la Etapa 1, y lo que venga
después del RC-IVA —el tratamiento de los saldos a favor, el Formulario 110— aterriza ahí y no en
otro lado.

**Se carga, no se elige** — mismo tratamiento que el salario mínimo, porque es de la misma
naturaleza: la fija la ley, es igual para todo el país, y la empresa solo la mantiene al día.
Versiona con fecha de vigencia en lugar de pisarse: el 13 % lleva décadas sin moverse, pero el día
que cambie, el historial es la diferencia entre poder reconstruir un mes cerrado y no poder.

**Un parámetro, tres usos en la misma cadena** — conviene tenerlo claro porque parecen tres
parámetros distintos que casualmente valen lo mismo:

```
1) impuesto bruto = importe sujeto a impuesto × 13 %
2) crédito mínimo = un salario mínimo × 13 %        ← lo recibe todo trabajador, sin facturas
3) crédito fiscal = facturas del Formulario 110 × 13 %
```

**Lo que NO es parámetro, aunque lo parezca:** la deducción de **dos** salarios mínimos de la base
imponible — la cierra el formato oficial, que rotula la columna «Dos (2) SMN Imponibles», y la
discusión de si eran dos o tres quedó resuelta en dos. Tampoco el saldo a favor de cada
colaborador ni su código de dependiente: son datos de la persona, viven en su ficha.

**Valor inicial sin fecha de vigencia, a propósito.** El 13 % arranca como «el valor con el que se
abrió la empresa» en vez de inventarle una fecha: tenemos el valor comprobado en la declaración
real de Pío Rico (`[F15]`, columna «13 % de Un (1) SMN») pero **no el texto de la norma que lo
fija** — en el libro figura como 🟡.

**Hueco encontrado y corregido durante la construcción:** al registrar una alícuota con fecha
futura, la pantalla no mostraba rastro de ella (el número grande sigue siendo la vigente), así que
guardar se veía como si no hubiera pasado nada. Se resolvió con la misma línea que ya usaba el
salario mínimo: «Cargada y todavía sin regir: X % desde el …».

**Archivos:** `src/data/remuneracion/rcIva.js` · `src/pages/remuneracion/RcIva.jsx` · tocados
`App.jsx`, `ModuleNav.jsx` y `Header.jsx`. Sin CSS nuevo. Verificado en Brave con Playwright,
claro y oscuro, sin errores de consola.

## 9. La base de cálculo del mes — decisiones del 30/09/2026

**Dos opciones: mes comercial de 30 días (por defecto) o días calendario.** Decide en cuántos días
se divide el sueldo para saber cuánto vale un día — de ahí salen la falta, el atraso, el día de
vacación y el sueldo de quien entra o sale a mitad de mes.

**El disparador:** Israel pasó una captura de la pantalla de parámetros del sistema que usan hoy,
que ofrece **nueve** modos de cálculo para esto. Pidió acotarlo a las opciones comunes.

**El principio que las deja en dos, y que conviene reusar:** *el numerador y el denominador tienen
que usar la misma regla*. Las siete opciones extra del competidor existen porque las mezclan —
cuentan los días trabajados con una regla y dividen con otra.

**Las tres descartadas y por qué** (está desarrollado en el HTML del PRD):

1. **Año comercial (360)** — es una **falsa opción**: `(3.300 × 12) ÷ 360 = 110`, exactamente lo
   mismo que `3.300 ÷ 30`. Y su justificación habitual (alinear con el finiquito) ya se cumple
   sola, porque 30 × 12 = 360.
2. **Año calendario (365)** — sí da otro número (Bs 108,49) pero **sin respaldo normativo
   boliviano**; se desvía 1,4 % del estándar. Anotada como caso multinacional futuro.
3. **Días hábiles** — **no es un divisor, es otro modo de pagar**: el jornalero cobra jornal ×
   días, no sueldo ÷ hábiles. Va por *tipo de remuneración* en la ficha. Y aplicado a un
   asalariado le cobra de más cada falta, porque el domingo ya va pagado dentro del sueldo.

**El número que hace visible la decisión:** con sueldo de Bs 3.300, el día vale **Bs 110 todo el
año** con mes comercial, contra **Bs 117,86 en febrero y Bs 106,45 en enero** con días calendario.
El mes completo paga lo mismo en las dos; la diferencia aparece solo cuando el mes no se trabaja
entero. Y el costo de elegir calendario es que **una falta en febrero cuesta 11 % más que en
enero**.

**Corrección de documentación:** la ficha de P-01 afirmaba que el mes a 30 días **no era
configurable** (*«no lo discute nadie»*). La captura del competidor lo desmiente. Ya está
corregido en `Parametros-de-Empresa-Remuneracion.md`, §2 y §6 de P-01.

**Pendiente de decidir:** los dos parámetros se llaman parecido —«base de cálculo del año» y «base
de cálculo del mes»— y se confunden; de hecho Israel los confundió en esta misma sesión. La
alternativa propuesta es nombrarlos por lo que deciden: *«Antigüedad · cómo se cuentan los años»* y
*«Sueldo diario · cómo se divide el mes»*. Sin resolver.

**Archivos:** `src/data/remuneracion/parametrosGenerales.js` (`BASES_MES` y `diasDelMes`, que
resuelve los bisiestos solo) · `src/pages/remuneracion/ParametrosGenerales.jsx` (tercera tarjeta,
pegada a la del año a propósito) · documentación en `PRD Etapa 1/Parametro Base de calculo del
mes.html`. Sin CSS nuevo. Verificado en Brave, claro y oscuro, sin errores de consola.

## 10. Bonos y Descuentos — construidos el 01/10/2026

Las dos secciones que estaban vacías ya tienen sus parámetros. Con esto, **la parametrización que
necesita la boleta dictada el 28/09 queda completa**.

### Bonos · dos parámetros, tratados distinto a propósito

| Parámetro | Trato | Por qué |
|---|---|---|
| **Base del bono** (3 salarios mínimos = Bs 9.900) | Editable, con fecha de vigencia | Los tres mínimos están comprobados en planilla real **pero no tenemos el decreto**; el original aplicaba sobre UN mínimo y la base de tres viene de modificaciones posteriores que podrían regir solo para cierto sector |
| **Escala** (8 tramos, 0 a 50 %) | **Editable, con aviso legal y versionado** *(rehecha el 01/10)* | El decreto la fija, pero un decreto nuevo puede cambiarla y tiene que poder actualizarse sin tocar código |

**La escala se rehízo el 01/10**, después de que Israel trajera tres referencias: la pantalla real
del competidor, su submenú de bonos y una maqueta de «configuración maestra». De ahí salió la
forma actual:

- **Cada tramo guarda solo `desde` y `%`.** El «hasta» **no es un campo**: es el `desde` de la fila
  siguiente, y se muestra con palabras —*«menos de 5 años»*— porque un «5» pelado no dice de qué
  lado del corte caen los cinco años. Caen en el tramo de arriba, y así está implementado.
- **Lo que esto descarta:** el competidor parametriza con *operador + valor* (`< 5`, `>= 25`) y un
  botón de «agregar regla». **Su propia demo tiene el error que eso habilita**: convive
  `>= 25 → 50 %` con `> 25 → 22 %`, así que alguien con 26 años cobra una cosa u otra según el
  orden de evaluación. Israel dijo que ese error es responsabilidad del usuario y no hay que
  diseñar para evitarlo — de acuerdo; pero el `hasta` derivado se mantiene por otra razón: **no es
  información nueva**, y pedir que se tipee dos veces es trabajo de más.
- **Aviso legal encima de la tabla**, tomado de la maqueta: *«modificála solo si hay una nueva
  disposición del Ministerio»*.
- **Versionado con fecha**, que es lo que les falta a las tres referencias. Si editás la escala en
  el lugar, todas las planillas viejas se recalculan solas y se pierde la trazabilidad.
- **Validación mínima y un solo aviso por vez**: el primer tramo arranca en 0 y los años suben.

**Lo que NO se tomó de la maqueta:** proponía *«Sector Servicios / Comercio (1 Salario Mínimo)»*
como multiplicador. **Contradice nuestra planilla verificada**, que es de una empresa comercial y
paga sobre 3 mínimos. El concepto de catálogo por sector es bueno; el valor no tiene fuente.

**La tabla muestra el monto, no solo el porcentaje** — un 18 % no dice nada, Bs 1.782 sí. Y hace
visible que el bono cuelga del mínimo: **cuando sube el mínimo suben los ocho renglones**, o sea el
bono de toda la planilla.

**Verificado contra la planilla real:** 18 % → Bs 1.782 · 34 % → Bs 3.366 · 42 % → Bs 4.158. Son
exactamente los montos declarados en la corrida de junio 2026.

**Anotado en pantalla, porque es honestidad documental:** la fila de «menos de 2 años» con 0 %
**no está en el decreto** — la escala empieza en 2 años y por debajo no hay tramo. Es inferencia
nuestra, y quien lea la tabla mañana tiene derecho a saber cuál es norma y cuál no.

### Descuentos · dos, y uno que deliberadamente no está

| Parámetro | Valor |
|---|---|
| **Aporte del colaborador a la Gestora** | 12,71 %, con su desagregación en cuatro componentes |
| **Tramos del Aporte Nacional Solidario** | 13.000 / 25.000 / 35.000 → 1,15 / 5,74 / 11,48 %, acumulativos |

**La trampa del nombre, que quedó escrita en la propia pantalla:** dentro del 12,71 % hay un
componente llamado *«aporte solidario del asegurado»* (0,5 %, lo paga todo el mundo) que **no es**
el Aporte Nacional Solidario escalonado. Son dos conceptos distintos con nombre casi idéntico, y el
modelo de datos tiene que separarlos.

**Los tramos del Solidario son editables con fecha de vigencia**, y hay una razón concreta: **esas
tasas se incrementaron hace poco** —antes eran 1, 5 y 10 %—. De hecho el Excel de la especialista
tenía los dos juegos conviviendo en hojas distintas, lo que parecía un error de fórmula hasta que
se entendió que eran la vieja y la nueva. La validación exige además que los tres pisos vayan en
orden creciente: si el segundo quedara por debajo del primero, la suma acumulativa cobraría de más
sin que nadie lo note.

**Lo que NO se puso acá, a propósito: el aporte patronal a la Caja de Salud (10 %).** No es un
descuento del colaborador —no le toca el líquido—, es costo de la empresa. Ponerlo en esta sección
haría parecer que al trabajador le descuentan más de lo que le descuentan. **Necesita una sección
propia de aportes patronales, que todavía no existe** — el sistema del competidor también la tiene
separada.

## 11. Fuera de alcance · Imputación contable (29/09/2026)

**Israel la sacó del alcance actual: va para otra versión.** Se anota acá con lo averiguado, para
que al retomarla no haya que investigarlo de nuevo.

**Qué es y dónde vive hoy.** Es un sub-bloque de la ficha, dentro del bloque de Puesto, descrito
como *«dónde impacta el gasto del sueldo»*, con tres campos: **centro de costo** (obligatorio,
alimenta al sistema contable y a Planillas), **proyecto asignado** y **cliente asignado** (los dos
opcionales, «si aplica», el último para servicios in-house).

**El requisito duro:** el centro de costo **admite reparto porcentual entre varios** (50/50, por
ejemplo), con validación de que sume 100. No es un selector simple.

**Por qué es razonable postergarla:**

1. El PRD formal ya la tenía en **Fase 4 · Integración**, no en el núcleo de cálculo.
2. **La experiencia de Fabiola con esto fue un fracaso**, y es el dato más valioso que tenemos:
   en su empresa anterior la promesa era que al cerrar la planilla los valores se arrastraran
   solos al sistema contable, y *«al final nunca se pudo… más me servía solamente para
   identificar dónde iban mis centros de costo, más nada. Tenía que subir toda esta información
   como un doble trabajo»*. Remató con *«a mí honestamente no me sirve»*. Además, no todas las
   empresas usan el mismo sistema contable.

> **La lectura de diseño, para cuando se retome:** el centro de costo **sí** da valor para
> desglosar el gasto **dentro de nuestro sistema** (un reporte de costo por centro es barato y
> seguro). Lo que falla históricamente es **la integración automática con el sistema contable**.
> Prometer «se sube solo» es repetir el fracaso que ella ya vivió.

**Los cuatro huecos detectados, que siguen abiertos:**

1. **No existe el campo de código contable del colaborador** — el que une a la persona con su
   cuenta en el sistema contable. El sistema actual sí lo tiene y ella lo usaba.
2. **No existe «tipo de mano de obra»** (administrativo / operativo). Existe *tipo de cargo
   (obrero / administrativo)*, pero vive en el cargo y sirve para otra cosa: la elegibilidad de
   aguinaldo y prima. Falta decidir si son el mismo dato con dos usos.
3. **No hay catálogo de centros de costo** de nuestro lado; se asume que llega del Organigrama —
   cuyo PRD, además, quedó descartado.
4. **No hay plan de cuentas**: falta el mapeo concepto → cuenta contable. Sin eso no hay asiento
   posible, solo un reporte agrupado.

**Tensión sin resolver:** el levantamiento dice que el centro de costo es **atributo del cargo**
(viene del Organigrama), pero el campo está en la ficha **de la persona** y admite reparto 50/50.
Si viene del cargo, falta definir si el reparto es del cargo o de la persona.

## 12. Lo que trajeron las reuniones del 12/09 y 19/09 (procesadas el 02/10)

**Reunión del 12/09 — validación de planillas, horas y bono de antigüedad**

1. 🔴 **El bono de antigüedad no se toca por asistencia.** *«Solo el bono de antigüedad lo podés
   disminuir siempre y cuando sean retiros… en tema de una persona que haya trabajado menos días
   por tema de asistencia, no podés tocarla.»* **Corrige la fórmula del libro**, que trae un
   `× días_trabajados/30` sin condición. Y el prorrateo en el retiro **es política de empresa**:
   *«hay otras compañías que hacen la práctica de directamente no tocar el bono»*.
2. **Días pagados: 30 siempre, salvo alta o baja.** *«No debe alterarse por faltas o atrasos para
   evitar descontrol en las planillas.»* Confirma el diseño de la base del mes (§9) y acota su
   alcance: el divisor no cambia por asistencia.
3. **La clasificación laboral es de la empresa, no del colaborador.** Todos los colaboradores
   comparten la misma. **Valida el enfoque del parámetro de rubro** que se construyó y revirtió el
   28/09.

**Reunión del 19/09 — Gestora, RC-IVA y declaraciones**

4. 🔴 **El 12,71 % es la tasa del dependiente, no de todos.** *«Según lo que yo seleccioné va a
   llegar a modificar la tasa de aportes… cuando es dependencia directa, indiferentemente del
   rubro, es el 12,71 %, pero en los otros tratos es distinto.»* Minero, estacional y consultor en
   línea tienen trato propio. **Pendiente: Fabiola trae los catálogos.**
5. 🔴 **Tope de 60 salarios mínimos — decisión acordada, con caso real de incumplimiento.** Una
   empresa le aplicaba los porcentajes enteros al sueldo de un gerente extranjero porque su sistema
   no lo tenía parametrizado, y eso generó diferencias con la Gestora. **Corrige al libro**, que
   decía que la empresa declara sin topar y que el tope lo aplica la Gestora.
   ✅ **Alcance cerrado por Fabiola el 05/10** `[F26]`: el 12,71 % se descuenta sobre los
   Bs 198.000, **se declaran 198.000** —*«si colocaras el 250.000, el sistema de la Gestora le
   notificará»*— y el tope **alcanza también al Solidario**. Descontar y declarar son el mismo
   número: no cambia el modelo de datos, y el motor ya lo hacía así. Queda solo, de formato, qué
   va en la columna del ANS titulada «sin considerar tope».
   ⚠️ **Corregido en la reunión del 05/10** (transcripción en la BANDEJA): consultada en vivo una
   familiar de Fabiola que trabaja en la Gestora, el tope va **solo** sobre la renta de vejez
   (10 %) y la comisión (0,5 %). Riesgo común (1,71 %), aporte solidario del asegurado (0,5 %) y
   Aporte Nacional Solidario van sobre **todo** el total ganado. Aplicado el 06/10 (ver bitácora).
   Queda por reconfirmar qué total ganado se **declara** a la Gestora cuando se pasa el tope.
6. **La declaración de pensiones no pide el desglose** de los componentes: declara total ganado,
   días cotizados, tipo de asegurado y cotización adicional. El desglose es para la boleta y la
   contabilidad.
7. **Codificación de la Gestora = 3.** Las AFP privadas (Previsión = 1, Futuro = 2) cerraron. El
   estado «en proceso» es solo para quien nunca aportó.
8. **Plazo de declaración: un mes vencido** — los sueldos de agosto se declaran hasta el 30 de
   septiembre, tanto en la Gestora como en la Caja.
9. **Saldo a favor del RC-IVA: dos vías**, y Fabiola propone simplificar. Una es el registro
   inicial con certificado de traspaso desde otra empresa; la otra, el registro mensual del
   Formulario 110. Para ella el campo de la ficha debería guardar **solo el saldo inicial**, no
   «inicial + período». **Toca directamente el bloque de Afiliaciones de la ficha.**

**Lo que todavía no se aplicó de estas reuniones:** los puntos 7, 8 y 9 son de la ficha y de la
corrida, no de parámetros. Quedan anotados para cuando toque esas partes.

## 13. Fuentes y documentos relacionados

- `F03 - PRD - Planillas y Salarios.md` — PRD formal de la Fase 1 · núcleo de cálculo (01/09).
- `Flujo-2-Generar-Planilla-OVT-Carriles.html` — el desglose de 22 secciones / 8 módulos (17/09).
- `Parametros-de-Empresa-Remuneracion.md` — ficha por parámetro de configuración de empresa.
- `Motor-Calculo-RC-IVA-Interactivo.html`, `Motor-Calculo-Bono-Antiguedad-Interactivo.html`,
  `Motor-Calculo-Horas-Interactivo.html` — diagramas interactivos del motor de cálculo.
- `Base de Conocimiento - Planillas Bolivia/` — el libro (RN-01…RN-33, V1…V32).
- `maqueta completa /modulo_renumeracion/documentacion-remuneracion/Casos-de-usuario-QA.md` —
  **los casos de usuario y escenarios para QA** (CU-REM-01…), con la plantilla oficial de QA. Todo
  escenario que se mencione se agrega ahí en el momento (pedido de Israel, 05/10/2026).

---

## Bitácora

- **28/09/2026** — Israel dicta el objetivo general y los 5 objetivos específicos de la Etapa 1,
  con la estructura de la boleta de pago. Se abre este documento. Queda pendiente que confirme la
  nota de alcance del §4 (si el 28/09 reemplaza del todo a la acotación del 17/09).
- **28/09/2026** — Se define y construye la sección de **UFV** (§7), con carga manual. Israel pide
  además que, de acá en adelante, cada cosa que se diseñe venga con su PRD en el chat —campo por
  campo, qué representa y con qué se conecta— para pasarlo a su Google Doc y comparar al final.
- **28/09/2026** — Se construye la **alícuota del RC-IVA** (§8), completando la parametrización de
  esa sección. Con esto quedan hechos los dos parámetros que el RC-IVA necesita; lo que sigue del
  RC-IVA ya no es parametrización sino cálculo y datos de la persona (saldos a favor,
  Formulario 110).
- **28/09/2026** — Se abre `PRD Etapa 1/` con el primer HTML para pegar al Google Doc:
  `Parametros RC-IVA y UFV.html`. Sigue las convenciones del `PRD Ficha del Colaborador` de
  Gestión de Personas —solo estilos que Docs sabe traducir, sin variables CSS ni flex ni grid, y
  **las siglas dichas en palabras, sin códigos internos**—. De acá en adelante, cada sección que
  se diseñe deja su HTML en esta carpeta.
- **29/09/2026** — Israel saca la **imputación contable** del alcance: va para otra versión (§11).
- **29/09/2026** — Se probaron **subpestañas** dentro de RC-IVA (una pestaña «Configuración») y
  **Israel las descartó**: *«no me gustó, dejalo como estaba antes»*. La sección se queda con las
  tarjetas una debajo de otra. Anotado para no volver a proponerlo sin que él lo pida.
- **30/09/2026** — Se agrega el parámetro de **base de cálculo del mes** (§9), con su HTML para el
  Doc. Se corrige la ficha de P-01, que decía que el mes no era configurable.
- **01/10/2026** — Se construyen **Bonos y Descuentos** (§10). Con eso la parametrización de la
  boleta queda completa. Queda pendiente una sección de **aportes patronales** para el 10 % de la
  Caja de Salud, que no es descuento del colaborador.
- **01/10/2026** — Se rehace la **escala del bono** como tabla editable con `hasta` derivado, aviso
  legal y versionado, a partir de las tres referencias que trajo Israel (§10). Se agrega estilo
  compartido para los campos dentro de tablas editables: sin él parecían texto plano y las tablas
  de Descuentos y del histórico de UFV tenían el mismo defecto.
- **01/10/2026** — Se escribe el HTML del PRD de la sección Bonos
  (`PRD Etapa 1/Seccion Bonos - Bono de antiguedad.html`), centrado en **por qué la escala es una
  tabla en el prototipo y no ocho números en el código**.
- **02/10/2026** — **Se procesó la bandeja** (§12): dos actas de reunión (12/09 y 19/09) y cinco
  capturas. Archivadas en `grupo focal /07` y `/08`, y en una carpeta nueva
  `Fuentes/06 Capturas de sistemas/`; registradas como F22–F25 en el índice de fuentes. La bandeja
  quedó vacía.
- **02/10/2026** — **Corrección por la reunión del 12/09:** el bono de antigüedad **no se prorratea
  por faltas**, solo en el mes de retiro. Yo lo había documentado mal el 01/10, en la pantalla y en
  el HTML del PRD. Corregidos los dos.
- **02/10/2026** — **Descuentos rehecho con la reunión del 19/09:** los componentes pasan a ser lo
  editable y el 12,71 % se calcula; se agrega el **tope de 60 salarios mínimos** (Bs 198.000) y una
  tarjeta de **tipos de asegurado** que deja a la vista que solo sabemos la tasa del dependiente.
- **02/10/2026** — Se escribe el HTML del PRD de **Descuentos**
  (`PRD Etapa 1/Seccion Descuentos de ley.html`). Con eso quedan documentadas para el Doc las
  secciones de RC-IVA, Bonos, Descuentos y la base del mes. **Siguen faltando** los HTML de base
  del año y salario mínimo, las fichas internas P-03 a P-07, y **la corrección al libro** sobre el
  prorrateo del bono y el tope de 60 mínimos.
- **02/10/2026** — **Libro corregido** en los dos puntos que habían quedado falsos tras las
  reuniones: el prorrateo del bono de antigüedad (era «proporcional a la asistencia»; es **por días
  pagados**, o sea altas y bajas) y la verificación del tope de 60 mínimos, que pasa a **cerrada en
  lo esencial** — se parametriza, no lo aplica la Gestora. Tocados los cuatro archivos donde la
  afirmación vivía: la ficha del bono, las verificaciones pendientes, el HTML del libro y el mapa
  de cobertura. ⚠️ **El HTML del libro no se genera con ningún conversor**, se corrigió a mano.
- **02/10/2026** — **Tabla del Aporte Nacional Solidario rehecha.** Se le agrega la columna de
  **tasa real acumulada** (1,15 / 6,89 / **18,37 %**), que es el número que la tabla escondía: leer
  «11,48 %» en la última fila y creer que esa es la tasa de los sueldos altos es la lectura
  natural, y es falsa. Se saca la columna de numeración, que no informaba, y se habilita **añadir y
  quitar tramos**, igual que en la escala del bono. Actualizado también el HTML del PRD.
- **02/10/2026** — Se arma la **consulta a Fabiola sobre el tope de 60 mínimos**
  (`Tareas y pedidos/2026-10-02 · Consulta a Fabiola — Tope de 60 salarios minimos.html`), pensada
  para abrirse en el celular. Tres preguntas: sobre qué base se descuenta, qué monto se declara, y
  si el tope alcanza al Solidario. **La duda nace de que el título de la columna del Solidario dice
  «sin considerar tope»**, lo que sugiere que declarar y descontar son dos números distintos — y si
  es así, cambia el modelo de datos.
- **04/10/2026** — Paola devuelve el prototipo con la ficha integrada y una planilla que ya calcula
  (`maqueta completa /modulo_renumeracion/`); **se sigue desde ese**. Se le agregan el **RC-IVA
  calculado sin Form. 110** (`(TG − Gestora − Solidario − 2 SMN) × 13 % − 13 % de 1 SMN`, comprobado
  al centavo con el Excel de Fabiola), los **días por fecha de ingreso** y cinco colaboradores de
  prueba con la ficha completa para la planilla del Ministerio.
- **05/10/2026** — Se elige y se aplica al prototipo la **propuesta D** del menú
  (`Propuestas de menu - Remuneracion/`): Parámetros como una entrada con pestañas, las planillas
  por mes con cinco pasos (personas, novedades, revisar, aprobar, salidas), la **revisión como hoja
  tipo Excel** y los **filtros leídos de Organización** (regional, sucursal, centro, unidad de
  negocio, unidad). Al aprobar, la planilla se congela. **Una planilla por mes y filtros solo en
  las salidas** — falta confirmarlo con Fabiola. El prototipo queda versionado en git, rama
  `remuneracion`.
- **05/10/2026** — **Fabiola responde la consulta del tope** `[F26]`: se descuenta y se declara
  sobre los Bs 198.000, y el tope alcanza también al Solidario (§12, punto 5). **Era el supuesto
  de Israel y queda confirmado.** Corregidos los cuatro lugares del libro que todavía decían que
  el tope lo aplicaba la Gestora (la ficha de aportes, las verificaciones, las declaraciones y el
  HTML del libro, más el mapa de cobertura) y registrada la fuente F26. Siguen esperando respuesta:
  el catálogo del minero y el formato de la Caja de Salud.
- **05/10/2026** — **Parámetros › Entidades: el Ministerio de Trabajo.** Israel define la tabla
  con **nombre, código y estado, nada más**. Es la lista de la que la ficha elige la «Sucursal OVT»
  (campo 3.55), y ese código va a la columna «Sucursal» de la planilla del Ministerio. **Es un
  catálogo propio de Remuneración, no la sucursal de Organización** — el libro (D-01b) sugería
  pedir el código al crear la sucursal en la estructura; la decisión es tenerlo aparte. Se edita
  como la escala del bono; no admite códigos vacíos ni repetidos; una sucursal en uso se inactiva
  en vez de borrarse, y renombrarla actualiza las fichas. Caja de Salud y Gestora quedan por
  definir.
- **05/10/2026** — **Entidades completa, con tres tablas iguales** (nombre, código, estado, y
  cuántas fichas usan cada fila): **sucursales ante el Ministerio** → «Sucursal OVT» (3.55) →
  columna «Sucursal» de la planilla del Ministerio; **cajas de salud** (los nueve códigos oficiales;
  la empresa activa las que usa) → «Caja de salud» (3.50) → columna «Caja de salud»; **sucursales
  de la Gestora** → «Sucursal Gestora» (3.46), para la declaración de pensiones. La ficha guarda
  «código · nombre» y se lee por el código. Los códigos de la Gestora son de ejemplo. La «Sucursal
  Caja» (3.52) se queda por ahora con su lista fija.
- **05/10/2026** — Israel pide que **todo escenario o caso que se mencione se documente como caso
  de usuario para QA**. Se arma `Casos-de-usuario-QA.md` con los 27 casos discutidos hasta hoy
  (22 construidos, 5 pendientes), en el formato de la plantilla oficial de QA.
- **05/10/2026** — **Clasificación laboral de la empresa**, en Parámetros › Generales: los diez
  códigos oficiales, con fecha de vigencia, igual para todos. Es el «parámetro de rubro» que se
  construyó y revirtió el 28/09, ahora con permiso, y con el respaldo de Fabiola (12/09: es de la
  empresa, no del colaborador). **Corrección:** había dicho que el Ministerio la exige; el
  instructivo la tiene como opcional, así que sin configurar la columna queda vacía. Abierto: si
  una empresa puede tener más de una (el ejemplo de Hansa), por unidad de negocio. Caso de QA
  CU-REM-28.
- **05/10/2026** — Israel pide que **cada punto agregado lleve su sección de PRD**, para UX/UI,
  desarrollo y ventas. Se escriben **siete secciones** en `PRD Etapa 1/` (formato para Google Docs,
  sin códigos internos): estructura del módulo · planillas por mes · el cálculo · la hoja de
  revisión · Entidades · clasificación laboral · y la deuda de septiembre, **base del año y salario
  mínimo**. Corregido en `Parametros-de-Empresa-Remuneracion.md` el tope de 60 mínimos, que todavía
  decía que lo aplicaba la Gestora.
- **05/10/2026** — **Filtros en el paso Personas** (pedido de Israel): buscador por nombre o cargo y
  las variables de Organización —regional, sucursal, centro, unidad de negocio, área— más el cargo.
  Un solo juego de filtros para Personas, Novedades y Revisar, con una línea que dice qué se está
  mirando y deja quitar cada filtro (la regla de Organización de que ningún recorte quede
  invisible). Filtra también a los que están fuera. Caso de QA CU-REM-29; PRD actualizado en
  planillas por mes y hoja de revisión.
- **05/10/2026** — **Consulta consolidada a Fabiola** (nueve preguntas, `Tareas y pedidos/`): planilla
  única o por sucursal, quién aprueba, ingreso a mitad de mes (días y qué «haber básico» va al
  Ministerio), jubilado que trabaja, más de una clasificación laboral, la columna «sin considerar
  tope», dónde va el Solidario en la planilla del Ministerio, y los dos documentos pendientes.
- **05/10/2026** — **La planilla del Ministerio se descarga.** Paso 5 de una planilla aprobada: las
  46 columnas en el orden oficial, CSV en UTF-8, números con punto, fechas dd/mm/aaaa, 1/0, nombres
  sin tildes (con Ñ) y cada catálogo como código. Validación de obligatorios con la lista de faltas
  por persona y acceso a su ficha; el botón no se habilita hasta que no falte nada. Vista «ver cómo
  sale». Comprobado contra la planilla real: «aporte AFP» = 12,71 % y «aporte caja» = 10 %.
  Supuestos preguntados a Fabiola: haber del contrato para ingresos parciales, y el Solidario fuera
  de esta planilla. Caso de QA CU-REM-30 y sección de PRD «Salida Planilla del Ministerio».
- **05/10/2026** — Israel: la descarga de la planilla del Ministerio «no sale bien», y pide PDF,
  Excel y separado por comas. Arreglado: el archivo para la OVT lleva la marca de UTF-8 (los
  acentos se leían mal) y la descarga ya no se corta en algunos navegadores. Se agregan **Excel**
  (un .xlsx real, sin librerías: montos como números, códigos con cero adelante como texto, títulos
  fijos) y **PDF** (impresión del navegador en A4 apaisado), en la planilla del Ministerio, la hoja
  completa y «descargar esta vista». Lo más probable es que el problema fuera abrir el separado por
  comas en Excel en español, que espera punto y coma: para mirarla está el Excel.
- **06/10/2026** — Ejemplos del **Aporte Nacional Solidario** calculados con el motor del prototipo,
  para validar con Fabiola. TG Bs 37.000: tramos sumados 276,00 + 688,80 + 229,60 = **1.194,40**
  (por franjas sería 941,60; con las tasas anteriores 1/5/10 %, 1.040,00). TG Bs 16.874 (caso real
  de la declaración de julio): **44,55** con 1,15 % o 38,74 con 1 % — sirve para saber qué tasa se
  aplicó en julio si se consigue su boleta. Las tasas 1,15/5,74/11,48 salen de la infografía de la
  Gestora (F17, cita la Ley 035), sin fecha ni artículo. Agregados a los casos de QA (CU-REM-16),
  al PRD («El cálculo») y al libro. **Pendiente de decidir:** sumarlo como pregunta 10 a la
  consulta del 05/10, que todavía no se mandó.
- **06/10/2026** — **Se analizó la reunión del 05/10 con Fabiola** (transcripción en la BANDEJA,
  `Plan-de-Desarrollo-Modulo.md`). Respondió en vivo casi toda la consulta de nueve preguntas, que
  ya no se manda. Los puntos quedaron como lista de pendientes en `Tareas y pedidos/2026-10-06 ·
  Pendientes de la reunión del 05-10 con Fabiola.html`. Dos confirmaciones que no cambian nada: los
  tramos del Solidario **se suman** y las tasas vigentes son **1,15 / 5,74 / 11,48 %** (lo comprobó
  con su caso real de 16.874 → 44,55). Ojo: las notas automáticas de Gemini dicen 1/5/10 % y se
  equivocan.
- **06/10/2026** — **Tope de 60 mínimos solo en dos componentes, y Solidario sin tope**
  (versión `400e442`). Corrige lo programado el 05/10 con la respuesta escrita (F26), que topaba
  todo el 12,71 % y el Solidario. Cada componente de la Gestora lleva la marca **«con tope»**,
  editable en Parámetros › Descuentos con su fecha de vigencia (arrancan marcados renta de vejez y
  comisión; lo guardado antes en el navegador la toma del nombre). La tarjeta del tope dice a qué
  componentes alcanza, leído de esas marcas. La hoja muestra la base de cada componente. Las
  planillas aprobadas antes se siguen viendo como se aprobaron. **Séptimo caso de prueba:** Andrés
  Montenegro (76), gerente general chileno que gana Bs 250.000, sentado como Gerente General en el
  organigrama de los casos: Gestora **26.315,00** (antes 25.165,80), Solidario **40.322,50**
  (antes 30.770,10), RC-IVA 22.550,13, líquido **160.812,37**. Los otros seis no cambian. Casos de
  QA CU-REM-02 (reescrito) y CU-REM-16; PRD «El cálculo» y «Descuentos de ley»; libro.
  **Queda por reconfirmar** qué total ganado se declara a la Gestora cuando se pasa el tope
  (afecta la declaración, todavía no construida, no la boleta).
- **06/10/2026** — **Haber básico de la planilla del Ministerio por días pagados** (versión
  `666103d`). Cierra la pregunta 4 de la consulta del 05/10 con lo que dijo Fabiola en la reunión:
  en «Haber básico» va lo ganado por los días pagados, no el sueldo del contrato. Ximena (entra el
  15/10 con Bs 7.600) declara **4.053,33** con 16 días; en noviembre, 7.600. La regla no tiene
  excepción: en un mes completo el ganado es el del contrato, y el retiro saldrá igual. La vista
  «Formato Ministerio» de la hoja ahora muestra el haber ganado en esa columna. **Aviso sin
  bloquear** (decisión de Israel: «se ve mejor sin bloquear la descarga») cuando el haber del
  contrato es menor al salario mínimo, porque la OVT no lo acepta salvo en el mes de ingreso; se
  compara el del contrato, así que el mes de ingreso no lo dispara. Hoy ningún caso lo tiene. QA
  CU-REM-14 y CU-REM-30 (escenarios 2b, 10 y 11); PRD «Salida Planilla del Ministerio»; libro
  (D-01, bloque 3).
- **06/10/2026** — **Tasas del Solidario confirmadas, sin cambios en el prototipo.** Quedan 1,15 /
  5,74 / 11,48 % con los tramos sumados, como estaban: Fabiola lo comprobó en la reunión del 05/10
  con su declaración real (16.874 → 44,55) y con su cálculo de 37.000 (con 1/5/10 % le dio 1.040,
  la misma suma). Con eso **se cierra lo que la entrada de esta mañana dejaba pendiente** (los
  tramos sumados y la pregunta 10, que ya no se hace). Las notas automáticas de la reunión dicen
  1/5/10 %: es un error, anotado en el libro. **Sigue sin saberse desde qué fecha rigen** las tasas
  nuevas; Israel decidió no preguntarlo por ahora. En el prototipo siguen como el valor de siempre,
  sin fecha. Corregido en el libro (RN-17, V3 y el espejo HTML) y en el mapa de cobertura.
- **06/10/2026** — **Pestaña nueva en Parámetros: Aportes patronales** (versión `0af547a`). Pedido
  de Israel: los porcentajes patronales tienen que ser parámetros, editables igual que los
  descuentos. Dos tarjetas: **Caja de Salud 10 %** (deja de estar escrito en el código) y **aporte
  patronal a la Gestora 7,21 %** por componentes —riesgo profesional 1,71 %, provivienda 2 % y
  **aporte patronal solidario 3,5 %** (el que subió de 3 %)—, cada uno con fecha de vigencia y la
  marca de tope. En la planilla, el grupo «Aportes patronales» muestra la Caja, los tres
  componentes y el total, con fórmula; el líquido no cambia. La columna «Aporte caja de salud» de
  la OVT sale del parámetro. Totales de los siete casos: Caja 33.196,13 · Gestora patronal
  23.223,08. **Pendientes:** (1) si el tope de 60 mínimos alcanza a los patronales — Israel se lo
  preguntó a Fabiola; mientras tanto van sin tope; (2) el **solidario minero 2,30 %**, que se deja
  para después con los tipos de asegurado, y falta aclarar si es patronal (la infografía F17 dice
  «del empleador») o laboral (Fabiola en la reunión); (3) supuesto: a quien no aporta a la Gestora
  (el jubilado) no se le calcula patronal. QA CU-REM-31 y CU-REM-01; PRD «Sección Aportes
  patronales» (nueva) y «Estructura del módulo».
- **06/10/2026** — **«Hoja de la planilla» pasa a «Planilla de sueldos»** (versión `ed163e6`).
  Pedido de Fabiola en la reunión del 05/10: a RR.HH. «hoja de planilla» le suena raro. La tarjeta
  de Salidas se llama «Planilla de sueldos» (como el grupo del menú y el título del archivo, que ya
  lo decían) y baja como `planilla-de-sueldos-AAAA-MM`; el paso 3 dice «La planilla desglosada».
  En la documentación, la pantalla deja de llamarse «hoja de revisión»: CU-REM-20 y su sección del
  PRD, ahora `Planilla de sueldos - Planilla desglosada.html`. Donde «hoja» es la de Excel, quedó.
  De paso se corrigió en el PRD «El cálculo» un pendiente viejo que decía que el 10 % de la Caja
  todavía no era parámetro.
- **06/10/2026** — **Sacar las salidas por sucursal ante el Ministerio** (versión `7744175`). El
  filtro al descargar ya existía (regional y sucursal de Organización, 05/10); faltaba lo que
  mostró Fabiola en el Salar: elegir entre **las sucursales registradas ante el Ministerio**, que
  es como audita («te auditan la agencia de Cochabamba») y el código de la columna «Sucursal» de la
  OVT. El selector «Sacar de» suma el grupo «Sucursal ante el Ministerio» (las de Entidades, con
  cuántas personas tiene cada una). No siempre coinciden con Organización: dos sucursales de La Paz
  pueden ir juntas bajo 001. El archivo y el título del PDF llevan el nombre legible de lo elegido
  (`planilla-ovt-2026-10-003-cochabamba`). QA CU-REM-22 (escenarios 3 a 5); PRD «Salida Planilla
  del Ministerio» y «Planillas por mes».
- **06/10/2026** — **La descarga en TXT queda pendiente**, por decisión de Israel. Fabiola dijo en
  la reunión que «en algunas plataformas solo te lee el TXT», sin decir cuáles ni el formato. La
  planilla del Ministerio no lo necesita (el instructivo F20 pide CSV, que ya está), y un TXT sin
  especificación (separador, títulos, codificación) sería adivinar. Se construye con la salida
  que lo pida —probablemente la Gestora— y se le pide a Fabiola un ejemplo real y la plataforma.
  Anotado en la lista de pendientes, en el PRD «Salida Planilla del Ministerio» y en el libro.
- **06/10/2026** — **El indicador «Retiros del mes» queda pendiente, junto con el finiquito**, por
  decisión de Israel: «las salidas o registros aún no tenemos, que será el finiquito; eso aún es una
  sección pendiente». Hoy no hay dónde registrar un retiro (Gestión de Personas no tiene cómo
  desvincular con fecha y motivo) y la planilla deja afuera a los desvinculados, así que el
  indicador diría siempre 0. Cuando se construya el finiquito: fecha y motivo de retiro con el
  catálogo oficial, la persona entra a la planilla por los días trabajados (bono prorrateado solo
  en el mes de retiro), la OVT llena fecha y motivo de retiro, y el indicador se suma al de
  ingresos. Reemplaza el «retiro a mitad de mes» que figuraba como siguiente paso.
- **06/10/2026** — **Roles y permisos, para después** (decisión de Israel). Los perfiles dependen
  de las acciones de todas las secciones (boleta, bonos y descuentos de empresa, Formulario 110,
  finiquito), así que se definen cuando estén construidas. Queda escrita la propuesta en borrador,
  con lo que pidió Fabiola el 05/10: perfiles fijos (Administrador de planillas · Prepara · Aprueba
  · Consulta), cadena de aprobación con pasos en orden, «quien prepara no aprueba» activado por
  defecto, y los sueldos visibles solo para el equipo de planillas (cubre también los avisos
  confidenciales). **La cadena de aprobación va como último punto de la Etapa 1, antes de pasarla
  a la diseñadora**, porque cambia los estados de la planilla. PRD «Planillas por mes»,
  pendientes.
- **06/10/2026** — **La planilla ya no cambia sola: foto del cálculo, Recalcular, Anular e
  historial** (versión `9cd66fe`). Decisión de Israel sobre lo que pidió Fabiola el 05/10:
  (1) el borrador se calcula contra la **foto** que tomó al generarse (fichas, parámetros,
  Entidades); si algo cambia, **avisa** qué cambió y **«Recalcular»** lo toma, anotando el antes y
  el después de cada persona; solo en borrador. (2) **Anular en vez de eliminar**, con motivo y
  antes de aprobar: sale de la lista de meses (el mes se puede generar de nuevo) y queda en «Ver
  las anuladas» con su bitácora. Israel lo planteó como archivar; las dos (recalcular y anular)
  quedaron, cada una para su caso. (3) La **bitácora** suma sacar o agregar personas, corregir
  días, recalcular, anular y cada descarga, y se muestra como tabla. Las planillas en borrador de
  antes toman su foto al abrirse. Error después de aprobar: queda para la cadena de aprobación.
  QA CU-REM-32, 33 y 34 (nuevos), CU-REM-12 y 13; PRD «Planillas por mes».
- **06/10/2026** — **La planilla pasa a cuatro pasos** (versión `8d1f0b4`). Israel vio que el paso
  4 «Aprobar» sobraba; se le mostró la maqueta `Propuestas de menu - Remuneracion/Propuesta -
  Revisar y aprobar en un paso.html` y la aprobó: «se ve más limpio». Pasos: Personas · Novedades
  · **Revisar y aprobar** · Salidas. Arriba de la planilla desglosada, una **barra de estado** con
  las acciones de cada estado (Recalcular, Enviar; Devolver, Aprobar; Ir a las salidas) y
  «Anular» en el menú «⋯». La bitácora pasa a un botón **«Historial»** en la cabecera, con panel
  lateral. Los montos del viejo paso 4 ya estaban en la cabecera. La cadena de aprobación, al
  final de la Etapa 1, se mostrará en esa misma barra. QA CU-REM-12 (reescrito) y los demás casos
  que nombraban los pasos 4 y 5; PRD «Planillas por mes», «Planilla desglosada» y «Salida Planilla
  del Ministerio».
- **06/10/2026** — **Catálogo de la Gestora: ya cumplía** (versión `4319661`). Fabiola (05/10): en
  Parámetros va solo «Gestora»; «En proceso» es un estado de la ficha para las altas sin NUA/CUA.
  Parámetros › Entidades tiene solo las sucursales de la Gestora, así que no había nada que sacar.
  Lo único que cambió: la OVT, ante una ficha «En proceso», decía «su Gestora es «En proceso»: el
  Ministerio pide 1, 2 o 3» más «falta el NUA/CUA»; ahora da un solo aviso, «su afiliación a la
  Gestora está en proceso: falta el NUA/CUA para declararlo», y sigue bloqueando. QA CU-REM-30
  (escenarios 8 y 8b); PRD «Parámetros Entidades».
- **06/10/2026** — **Planilla de prueba para que Fabiola valide el cálculo**:
  `Tareas y pedidos/2026-10-06 · Planilla de prueba para validar con Fabiola.xlsx`. Cinco hojas:
  cómo usarla, parámetros (editables), 12 escenarios, la planilla paso a paso con fórmulas (haber
  ganado, bono, Gestora por componente con el tope, Solidario por tramo, RC-IVA paso a paso,
  anticipo, aportes patronales) y la validación (96 filas: escenario × concepto, con lo que dio el
  sistema y una columna amarilla para lo que le da a ella). Escenarios 1–7: los casos del
  prototipo; 8–12, armados para la prueba (no están en la demo): su caso real de julio (16.874 →
  Solidario 44,55), el ejemplo de su Excel (13.667 → RC-IVA 262,89), su ejemplo de la reunión
  (37.000 → 1.194,40), un anticipo del 30 % y justo 13.000 (Solidario 0). Verificado: las fórmulas
  del Excel y el motor del prototipo coinciden en las 96 filas. **Hallazgo:** el redondeo del
  motor (`Math.round(n × 100) / 100`) redondea para abajo algunos medios centavos por cómo la
  computadora guarda los decimales: 13.667 × 0,5 % = 68,335 da 68,33 en el sistema y 68,34 en
  Excel. No cambia ningún total (el último componente absorbe la diferencia), pero conviene
  corregirlo.
- **06/10/2026** — **Cadena de aprobación** (versión `3184f42`), el último punto de la Etapa 1
  antes del pase a diseño. Israel aprobó la maqueta `Propuestas de menu - Remuneracion/Propuesta -
  Cadena de aprobacion.html`. **Parámetros › Aprobación** (séptima pestaña): pasos en orden, cada
  uno con nombre y las cuentas que pueden aprobarlo, y «quien envía no puede aprobarla» activado
  por defecto. **En la planilla:** al enviar se copia la cadena; la barra dice «Paso n de m ·
  nombre · le toca a…», quién la envió, y muestra la cadena (hecho con quién y cuándo, actual,
  pendiente). Aprobar y devolver solo para quien le toca, con el motivo a la vista para los demás;
  devolver pide comentario y la cadena vuelve a empezar; el último paso congela. El estado «En
  revisión» pasa a llamarse **«En aprobación»**. Para la demo, dos cuentas nuevas en «Ver como»:
  Ximena Gutiérrez (prepara) y Andrés Montenegro (Gerencia General), con rol de administrador
  porque hoy es el único que entra a Remuneración. Las planillas enviadas antes se aprueban en un
  solo paso. **Pendientes:** error después de aprobar (reabrir/rectificar), avisos y perfiles
  completos. QA CU-REM-35 y 36 (nuevos), CU-REM-01 y 12; PRD «Planillas por mes» y «Estructura del
  módulo».
- **06/10/2026** — **Corregido el redondeo del medio centavo** (versión de este día, «Redondeo: el
  medio centavo para arriba»). Un solo redondeo para todo el cálculo (`redondeo.js`), que ahora
  sube el medio centavo como Excel. Ningún total de los 12 escenarios de la planilla de prueba
  cambia; solo el reparto de centavos entre la comisión y el aporte solidario del caso de 13.667,
  que ahora coincide con el Excel que se le manda a Fabiola.
- **06/10/2026** — **Aprobación: atajo de la demo y planilla trabada.** Israel no podía aprobar
  rápido porque no era el usuario al que le tocaba. Solo para el prototipo: la barra ofrece «Demo ·
  ver como …» con la cuenta que puede aprobar (y antes de enviar, con alguien que no sea el único
  del paso 1). De paso apareció un caso real: si el único que aprueba un paso es quien envió,
  nadie podía aprobarla ni devolverla. Ahora la barra lo explica y quien envió puede devolverla.
  QA CU-REM-36 (escenarios 7b y 7c); PRD «Planillas por mes».
- **06/10/2026** — **Salidas de la Gestora y de Impuestos** (versión `b876c0e`). Israel pidió
  generar los formatos que se pudieran. Se pueden tres, porque tenemos el archivo real y la ficha
  tiene los datos: **Gestora · SIP** (16 columnas, `[F14 SIP]`), **Gestora · Aporte Nacional
  Solidario** (11, `[F14 ANS]`; solo quienes lo pagan, ganado real) y **planilla tributaria del
  RC-IVA** (18 + hoja «DATOS», `[F15]`). Cada una con revisión de datos, «Ver cómo sale», Excel,
  PDF y CSV, y la descarga en el historial; el Excel ahora admite varias hojas. «Sacar de» suma
  «Sucursal ante la Gestora». **Incompleto a propósito:** novedades solo «I»; tipo de asegurado
  D; cotización adicional 0; RC-IVA sin Formulario 110 (casilla 693 y saldos en 0). Corregido al
  probar: el pasaporte perdía las letras. **No se pueden todavía:** Caja de Salud y banco (faltan
  formatos), aguinaldo, prima, retroactivo y finiquito (otras planillas). Boleta: pendiente de
  decidir si va ahora o en la Etapa 2. QA CU-REM-37 a 39 y CU-REM-22; PRD «Salidas Gestora e
  Impuestos» (nuevo).
- **07/10/2026** — **Entrega a Paola**: `Tareas y pedidos/2026-10-07 · Prototipo Remuneracion Etapa 1
  para Paola.zip` (26 MB). El prototipo en la rama `remuneracion` (con `.git`, sin `node_modules`
  ni `dist`; comprobado que compila), las maquetas aprobadas en `propuestas-aprobadas/` y la nota
  «LEEME PRIMERO - Entrega a Paola» (copia en `Tareas y pedidos/`): cómo levantarlo, los datos de
  prueba, un recorrido de diez minutos, qué es firme y qué provisorio, y dónde está cada
  documento. Quedan fuera: la boleta (¿Etapa 2?) y la validación de Fabiola, que puede corregir
  números pero no pantallas.
- **07/10/2026** — **Documentación unificada**: `documentacion-remuneracion/Documentacion-Remuneracion.html`
  (y en la app, `/documentacion-remuneracion/`). Israel pidió no tener que ir de archivo en
  archivo; aprobó la maqueta `maquetas/Propuesta - Documentacion unificada.html`. Un solo
  documento con índice en seis grupos, buscador (tecla `/`), relaciones de cada sección con sus
  maquetas y casos de QA, los 39 casos con filtros por flujo y estado, la bitácora con filtro, y
  pendientes y glosario nuevos (`portal/`). **Se genera** con
  `node herramientas/generar-documentacion-remuneracion.mjs` desde las fuentes de siempre, que
  siguen siendo las que se pegan en el Google Doc; las maquetas pasan a vivir en
  `documentacion-remuneracion/maquetas/`. Sin dependencias nuevas (conversor de Markdown propio).
- **07/10/2026** — **La documentación muestra el prototipo**: cada sección que habla de una
  pantalla tiene «Abrir en el prototipo →» (16), y **38 capturas animadas** —la imagen se acerca
  a un recuadro que late sobre la parte de la que se habla— puestas antes del título de cada
  explicación. Pedido de Israel («mini animaciones que indiquen de qué parte del prototipo se
  está hablando»); aprobó el ejemplo antes de hacer el resto. Las capturas no se hacen a mano:
  `herramientas/capturar-prototipo.mjs` recorre el prototipo con Playwright (con Brave, sin
  abrir ventanas) —datos de prueba, parámetros, generar, recalcular, enviar, aprobar los dos
  pasos, salidas— y anota dónde está cada cosa; cuando cambie el diseño, se vuelve a correr. El
  atajo violeta de la demo se oculta en las capturas. Unos 11 MB.
- **07/10/2026** — **Animaciones paso a paso y flujos en los casos de QA.** Israel pidió saber qué
  animación es de qué explicación, que no se corten y que sean más explicativas, y lo mismo para
  los casos de usuario. Ahora cada explicación es un **bloque** con su animación adentro; la
  captura se ve **entera**, con el resto oscurecido, un recuadro **por fuera** de lo que señala
  (para no taparlo) y un **globo con el texto** de cada paso; si hay varias partes, el recuadro
  pasa de una a otra, con controles para pausar y avanzar. **21 casos de QA tienen su flujo**
  con pantallas reales (CU-REM-01, 02, 08 a 14, 21, 28, 30 a 39): 62 animaciones, 103 pasos en
  total, todas tomadas por el script recorriendo el prototipo. Los casos que son solo reglas de
  cálculo siguen con su tabla de números. Unos 24 MB de capturas.

- **10/10/2026** — **Planilla de sueldos en formato estándar, para revisar** (CU-REM-40, versión
  `ed81faf`). Israel pidió una descarga con la forma del Excel «Planilla de sueldos» de Fabiola
  (`Fuentes/03 Excel y formulas/… [F34].xlsx`, antes en la bandeja, hoja «Sueldos») como opción extra en
  Salidas, y que se pueda bajar **antes de aprobar**. Lleva el encabezado, las 34 columnas en el
  mismo orden y la fila de TOTALES, con **valores y no fórmulas**: las del Excel tienen el
  Solidario a 1 / 5 / 10 % por tramo único y un RC-IVA que mira la fila de abajo. Solo la hoja
  «Sueldos»; las otras cinco son tablas de apoyo. Lo que no se calcula todavía (feriado, faltas,
  préstamos, seguro) va en 0; el número de empleador del Ministerio dice «(falta cargarlo)».
  Sección de PRD: `PRD Etapa 1/Salida Planilla de sueldos formato estandar.html`. Aparte, para
  validar la lógica con Fabiola: `Tareas y pedidos/2026-10-10 · Calculo manual de Hernan Salazar.html`, y
  después los 12 casos de la planilla de prueba en uno, con selector de persona:
  `Tareas y pedidos/2026-10-10 · Calculo manual por persona.html` (números del motor del prototipo,
  paso a paso y comparados con lo que daría su Excel).
- **13/10/2026** — **Tres folletos oficiales de la Gestora (08/08/2023), procesados de la bandeja**
  y archivados en el libro como **F27** (sector minero), **F28** (cooperativas mineras) y **F29**
  (consultores). **Solo se anotó: el prototipo no se tocó.** Lo que cierran: los tramos del
  Solidario **se suman**, ahora con un ejemplo oficial (27.000 → 161,00 + 114,80 = 275,80), y las
  tasas 1,15 / 5,74 / 11,48 **ya regían en agosto de 2023**. Lo que abren: **V34**, el solidario
  minero 2,30 % —el folleto dice que lo paga la empresa (solo área productiva) y Fabiola dijo el
  05/10 que es laboral— y **V35**, mayores de 65 (sin riesgo común ni profesional) y el jubilado
  que elige si aporta. **V35 queda en pausa por decisión de Israel**: primero casos y flujos en el
  prototipo, después revisar con Fabiola. Con esto el catálogo de tipos de asegurado tiene datos
  del minero y del consultor; del estacional, nada. La copia de este registro dentro del prototipo
  no se actualizó: se sincroniza la próxima vez que se trabaje ahí.
- **10/11/2026** — **Documentación de la Etapa 1 puesta al día con el prototipo, para entregarla a
  TI.** Israel preguntó si la documentación estaba completa para el envío; la revisión encontró
  secciones que decían lo contrario del prototipo y, con su orden, se corrigieron. **El prototipo
  no se tocó: solo textos.** PRD «El cálculo»: el líquido ya no resta el anticipo (C2 del
  03/11), entran los bonos y los descuentos de la empresa, y «A pagar». PRD «Planilla del
  Ministerio»: «otros descuentos» = los descuentos de la empresa, sin el anticipo (C1), y la
  descarga sale de la barra de filtros con varios valores (D7b del 09/11), con el nombre de archivo
  nuevo. PRD «Estructura del módulo»: el menú de hoy. PRD «Planillas por mes»: salidas que ya
  existen, la aprobación de fábrica de un paso con suplente, la confirmación al aprobar y reabrir.
  PRD «Formato estándar» y «Gestora e impuestos»: filtros en vez de «Sacar de». **Sección nueva**
  `PRD Etapa 1/Parametros Aprobacion - La cadena de aprobacion.html`, registrada en el generador.
  Casos: CU-REM-18 (fórmula del líquido; los siete líquidos recalculados con el motor y siguen
  iguales), CU-REM-22 (escenarios con la barra de filtros), CU-REM-30 escenario 9 y CU-REM-40.
  HTML de los 12 casos regenerado con el motor de hoy: solo cambió Mónica Choque (líquido
  3.869,49 → 5.669,49, y «A pagar» 3.869,49, por su anticipo); los otros 11 cuadran al centavo.
- **17/11/2026** — **Documentados los arreglos de la prueba por capas que tocan la entrega 1**
  (versión `fed25e7`, 13/11; aviso 1 a TI). Casos: CU-REM-03 escenario 7 (cambiar en Entidades
  algo que ya usan personas pide confirmar y se puede deshacer; vale para cajas y Gestora),
  CU-REM-11 escenario 3 (días imposibles se acomodan y se avisan), CU-REM-78 escenario 4 y
  CU-REM-30 (quien gana menos que el mínimo se avisa antes de aprobar), CU-REM-59 escenario 7 y
  CU-REM-60 escenarios 8 y 9 (mínimo programado a la vista, tasa negativa, «Sin tope»). PRD:
  Entidades, Planilla desglosada, Planilla del Ministerio y Cómo se cambia un parámetro. El
  `LEEME.md` del 02/10 se reemplazó por un enlace a la guía `entrega-1-TI/LEEME-para-TI.md`.
- **25/11/2026** — **Revisión antes del envío a TI (avisos 13, 14 y 16).** La planilla de un mes que todavía no llegó se puede generar y aprobar, con aviso (Souly avisa, no bloquea). La alerta del salario mínimo nombra el mes y el monto que usa. Quien la ficha da de baja con fecha entra a la planilla hasta su último día (antes quedaba fuera también de los meses que trabajó). PRD actualizados: Planillas por mes, Base del año y salario mínimo, El cálculo. Casos de QA: CU-REM-262, 263 y 266.
- **26/11/2026** — **Boleta: el saldo a favor del RC-IVA en el encabezado** (aviso 17, `ed11224`). Interruptor nuevo en Boletas de pago › Configuración › Qué muestra, apagado de fábrica; encendido, el saldo va con los datos de la persona y deja de repetirse en el renglón del RC-IVA. Caso CU-REM-267. Detalle en la bitácora de la Etapa 2.
- **26/11/2026** — **La app del celular: Zona HR › Mis remuneraciones** (aviso 18, `8dd2a7d`). Las boletas y el RC-IVA del colaborador en la app del teléfono, desde las maquetas v2 con D1 (la entrada con la última boleta) y D2 (compartir y descargar). Flujo FL-REM-21, casos CU-REM-268 a 273. Los avisos 17 y 18 esperan a que Israel diga «subir». Detalle en la bitácora de la Etapa 2.
- **26/11/2026** — **La app del celular suma Mis vacaciones y Mis préstamos y anticipos** (aviso 18, `791e38d`), solo para leer. Casos CU-REM-274 y 275. Detalle en la bitácora de la Etapa 2.
- **16/12/2026** — **La Gestora: cada componente redondeado por separado** (aviso 29, sin subir). TI preguntó por un centavo de diferencia (Carla, 16.495: 2.096,52 en su módulo, 2.096,51 en el prototipo). Israel se quedó con el criterio de TI: cada componente se redondea al centavo y el aporte es la suma, también en el patronal. Cambia `aporteGestora` en `descuentos.js` y la fórmula de `columnasPlanilla.js`. Se actualizaron los 12 casos de octubre (Rubén, Daniela, Jorge y Mónica, un centavo), la prueba de punta a punta (v2 · 17/12: 6 cálculos laborales y 4 patronales) y los ejemplos del PRD. Pendiente con Fabiola; a futuro puede ser una opción en Parámetros. Caso CU-REM-328.

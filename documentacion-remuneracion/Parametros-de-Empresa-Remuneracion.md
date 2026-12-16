# Parámetros de empresa · Módulo de Remuneración

**Qué es este documento.** La ficha de cada parámetro configurable del módulo: qué decide, qué
**no** decide, a qué secciones afecta, qué no toca, qué queda pendiente y con qué fuente se
respalda. Se llena **de a un parámetro por vez**, a medida que se construye. La plantilla está al
final, para que el próximo salga con la misma forma.

**Por qué una ficha por parámetro y no una lista de casillas.** Un parámetro sin su alcance
escrito al lado es una casilla que alguien mueve sin saber qué rompe. Estos mueven dinero todos
los meses.

**Criterio para aceptar un parámetro nuevo** *(de `06-Parametros-configurables.md` del libro)*:

1. ¿La ley admite más de una lectura? → parámetro, con valor por defecto y advertencia.
2. ¿Es política interna que varía entre clientes reales? → parámetro.
3. ¿Es el pedido de un solo cliente? → **no** es parámetro global; se evalúa aparte.

Y la advertencia de Fabiola sobre el sistema que usan hoy: *«eviten una configuración
excesivamente compleja; céntrense en lo básico»*. Se parametriza **donde la ley admite
interpretación, no donde simplemente hay gustos**.

---

## Índice

| # | Parámetro | Categoría | Estado | Dónde vive |
|---|---|---|---|---|
| **P-01** | **Base de cálculo del año — 360 o 365 días** | 🟠 Interpretación legal | ✅ Construido en el prototipo | Remuneración › Parámetros generales |
| **P-02** | **Salario mínimo nacional (SMN)** | ⚫ Constante legal | ✅ Construido en el prototipo | Remuneración › Parámetros generales |
| **P-03** | **Base de cálculo del mes — 30 días o días calendario** | 🔵 Política interna | ✅ Construido en el prototipo | Remuneración › Parámetros generales |
| **P-04** | **Base del bono de antigüedad — cuántos salarios mínimos** | 🟠 Interpretación legal | ✅ Construido en el prototipo | Remuneración › Bonos |
| **P-05** | **Escala del bono de antigüedad** | ⚫ Constante legal *(solo lectura)* | ✅ Construido en el prototipo | Remuneración › Bonos |
| **P-06** | **Aporte del colaborador a la Gestora** | ⚫ Constante legal | ✅ Construido en el prototipo | Remuneración › Descuentos |
| **P-07** | **Tramos del Aporte Nacional Solidario** | ⚫ Constante legal | ✅ Construido en el prototipo | Remuneración › Descuentos |
| P-08 | *(por definir)* | | | |

**Categorías** — ⚫ constante legal *(no se toca, cambia por decreto)* · 🟠 interpretación legal
*(la ley admite lecturas distintas: parámetro con default y advertencia)* · 🔵 política interna
*(la empresa decide libremente)*.

---

# P-01 · Base de cálculo del año — 360 o 365 días

**Categoría** 🟠 Interpretación legal · **Nivel** Empresa *(no por colaborador, no por planilla)*
· **Valor por defecto** 360 · **Estado del respaldo** 🔴 sin norma que lo fije — ver V18.

## 1. Qué decide

Con cuántos días cuenta un año **al calcular la antigüedad de una persona**. Ese número decide en
qué tramo de la escala del bono de antigüedad cae, y el tramo decide cuánto se le paga.

## 2. Qué **no** decide — las tres bases de una planilla boliviana

Esta es la parte que más confusión genera, y por eso va antes que nada. En una planilla hay **tres
bases distintas** y este parámetro solo toca una:

| Base | Valor | ¿Configurable? | De dónde sale |
|---|---|---|---|
| **El mes** | 30 días **o** días calendario | ✅ **Sí — es P-03** | De él salen el sueldo del día, la falta, el atraso y el día de vacación. **Corregido el 30/09/2026:** esta ficha decía que no era configurable; la pantalla de parámetros del sistema que usan hoy ofrece nueve variantes, así que sí se parametriza — acotado a dos opciones reales |
| **El año en el finiquito** | 360 días, siempre | ❌ No | Lo fija el **formato oficial del Ministerio**: *«Componente de "años" del período de indemnización, tomando en cuenta un año de 360 días»* `[F16 hoja Datos]`. Reproduce dos liquidaciones reales al centavo |
| **El año para la antigüedad** | 360 **o** 365 | ✅ **Sí — este parámetro** | La ley no lo fija. *«La mayoría de las comerciales se basan en las 360 y las industriales en los 365. Cada empresa tiene distinta metodología ahí… igual ustedes pueden dejar campo abierto en esa parte»* `[S05 T2 02:17:17]` |

> ⚠️ **Consecuencia que hay que asumir y decir en voz alta:** si una empresa elige 365, **la misma
> persona queda con dos antigüedades** — aniversarios cumplidos para su bono mensual, años de 360
> días para su finiquito. No es un descuido del sistema: es lo que pasa cuando una fuente está
> cerrada (el formato del Ministerio) y la otra no (la norma del bono).

## 3. Las dos opciones y cómo cuenta cada una

| Opción | Cómo cuenta | Fórmula | Quién la usa |
|---|---|---|---|
| **360 · Año comercial** | Divide los días corridos entre 360 y trunca | `INT((corte − ingreso) ÷ 360)` | Casi todas las comerciales. Es lo que hace hoy la columna del Excel que alimenta el cálculo real |
| **365 · Año calendario** | Aniversarios cumplidos | `DATEDIF(ingreso, corte, "y")` | Suelen usarlo las industriales |

> **El 365 no es «dividir entre 365».** Eso sería una tercera forma de contar, y se desviaría del
> calendario un día cada cuatro años por los bisiestos. «Año calendario» quiere decir aniversarios
> cumplidos: se cumple un año el día que se cumple.

**Las dos conviven hoy en el mismo Excel y no siempre dicen lo mismo** — columna L informativa con
`DATEDIF`, columna M con `÷360` alimentando el cálculo. Este parámetro obliga a elegir una.

## 4. Valor por defecto: 360, y por qué

No porque sea «el correcto» —eso es justamente lo que no está resuelto—, sino porque:

- es lo que calcula hoy el Excel con el que se arma la planilla a mano, así que no cambia ningún
  número al migrar;
- **coincide con la base del finiquito**, así que deja a la persona con **una sola antigüedad** en
  todo el sistema. Elegir 365 la parte en dos.

## 5. A qué afecta

Todo sale del mismo sitio: los años deciden el tramo de la escala, el tramo decide el bono, y el
bono es parte del total ganado.

| Sección / funcionalidad | Qué cambia | Etapa |
|---|---|---|
| **Bono de antigüedad** *(planilla mensual)* | El tramo de la escala del `[DS 21060 Art. 60]` — 0 / 5 / 11 / 18 / 26 / 34 / 42 / 50 %. **Solo cambia para quien esté en un borde**; para el resto los dos conteos caen en el mismo escalón | Etapa 1 |
| **Total ganado** *(planilla mensual)* | El bono suma al total ganado, y sobre el total ganado se calculan los aportes del colaborador, los aportes patronales, el RC-IVA *(el impuesto que se le retiene)*, las provisiones y el costo empresa. Un tramo de diferencia mueve las seis cifras | Etapa 1 |
| **Planilla mensual del Ministerio (OVT)** | La **columna 29** es el bono de antigüedad, y el instructivo oficial remite al mismo decreto `[F20 campo 29]`. Lo que se declara es el número que salga de acá | Etapa 1 |
| **Retroactivo del bono** | Cuando sube el mínimo nacional se recalcula el bono y se paga la diferencia hacia atrás, con el mismo tramo: hereda la elección | Etapa posterior |
| **Declaración a la Gestora (SIP/ANS) y planilla tributaria RC-IVA** | No usan el conteo de años, pero se arman sobre el total ganado: arrastran su resultado | Etapa posterior |
| **Boleta de pago** | Es la corrida impresa: si el bono cambia, la boleta cambia | Etapa posterior |

## 6. Qué **no** cambia, elija lo que elija la empresa

No es que no lo hayamos parametrizado: es que la fuente ya lo cerró, y abrirlo sería dejar
declarar mal.

| Sección / funcionalidad | Por qué no cambia |
|---|---|
| **Finiquito, indemnización y desahucio** | Van a **360 siempre**, por el formato oficial del Ministerio `[F16]` |
| **Aguinaldo y vacación proporcionales del finiquito** | Misma descomposición del mismo formato: `meses ÷ 12` y `días ÷ 360` |
| **Quinquenio** | Mismo formato oficial, misma base de 360 |
| **Sueldo del día, falta, atraso, hora extra y día de vacación** | Salen de la base del **mes** (P-03), no del conteo de años. Son dos parámetros distintos: uno cuenta años, el otro parte un sueldo |
| **Provisiones de aguinaldo y vacaciones** | 8,33 %, 4,17 % y 5,56 % son 30, 15 y 20 días sobre 360: porcentajes fijos, no un conteo por persona |
| **Aguinaldo de fin de año y prima** | Se calculan sobre **meses trabajados en la gestión**, no sobre años de antigüedad |

## 7. Qué queda pendiente de decidir

Tres preguntas que aparecen en cuanto se elige. Ninguna bloquea la planilla mensual.

| Pendiente | De qué se trata | Dónde |
|---|---|---|
| **Escala de vacaciones** | 15, 20 o 30 días hábiles según se lleve de 1 a 5 años, de 5 a 10, o más de 10 `[LGT Art. 44]`. **También es un conteo de años** y nadie definió si usa esta base o los aniversarios | Módulo de vacaciones, sin construir |
| **La antigüedad que muestra la ficha** | Puede diferir en un año del número con el que se paga el bono. Falta decidir si la ficha muestra el conteo del bono, el de calendario, o los dos | Gestión de personas |
| **El respaldo normativo (V18)** | No encontramos norma que fije el método para el bono. Mientras no aparezca, esto es **política de empresa**, y por eso se elige. El formato del Ministerio cierra la desvinculación; no cierra el bono | Libro · verificación pendiente |

## 8. Ejemplos verificados

Calculados con la escala del `[DS 21060 Art. 60]` sobre **3 mínimos nacionales** (Bs 3.300 × 3 =
Bs 9.900, mínimo de 2026).

**Caso 1 — el que está en la planilla real.** Ingreso 01/09/2009, corte 30/06/2026 → 6.146 días
corridos = 16 años, 9 meses y 29 días.

| Base | Años | Tramo | Bono del mes |
|---|---|---|---|
| 360 | **17** | 34 % | Bs 3.366,00 |
| 365 | **16** | 34 % | Bs 3.366,00 |

→ Los dos conteos **discrepan en un año** pero caen en el mismo tramo: no cambia un centavo. Es el
caso donde el Excel se contradice consigo mismo (columna L dice 16, columna M dice 17).

**Caso 2 — alguien justo en el borde.** Ingreso 16/07/2021, corte 30/06/2026 → 1.810 días
corridos = 4 años, 11 meses y 14 días. A once días del quinto aniversario.

| Base | Años | Tramo | Bono del mes |
|---|---|---|---|
| 360 | **5** | 11 % | Bs 1.089,00 |
| 365 | **4** | 5 % | Bs 495,00 |

→ **Bs 594 de diferencia por mes, en una sola persona.** Ese es todo el peso de la decisión.

## 9. Comportamiento del parámetro

- **Se elige y se confirma**, no se guarda solo. Lo que se edita poco y vale dinero pide
  confirmación explícita; un error de dedo acá cambia el bono de toda la planilla.
- **Versiona, no pisa.** Cada cambio abre una fila nueva con su fecha de vigencia y empuja la
  anterior al historial. Sin eso, mirar una planilla vieja y no poder decir con qué base se
  calculó es un problema de auditoría. En pantalla se muestra solo el valor anterior; el resto
  queda guardado.
- **No recalcula lo cerrado.** Vale para las planillas que se generen desde la fecha del cambio;
  las ya cerradas quedan con la base que tenían.

## 10. Dónde está construido

`Prototipo Nuevo diseno/organigrama propuesta/` — ruta **`/remuneracion/parametros`**, en el
submenú del módulo, grupo **Parámetros**. Comparte pantalla con P-02.

| Archivo | Qué tiene |
|---|---|
| `src/data/remuneracion/parametrosGenerales.js` | Las dos opciones y las dos formas de contar (`aniosPorBase`) — la definición del parámetro, que el motor va a llamar cuando exista el bono |
| `src/pages/remuneracion/ParametrosGenerales.jsx` | La pantalla: las dos tarjetas, guardar/descartar, vigencia e historial |
| `src/index.css` | Bloque `.pg-*` al final |

**La pantalla muestra solo el parámetro.** Todo el análisis de este documento estuvo una versión
dentro de la pantalla y se sacó: es documentación, no producto.

## 11. Fuentes

| Cita | Qué aporta |
|---|---|
| `[DS 21060 Art. 60]` vía `[F21]` | Los siete tramos de la escala del bono — *«escala única aplicable a todos los sectores laborales»* |
| `[F16 hoja Datos]` | Cierra el finiquito en 360: *«tomando en cuenta un año de 360 días»* |
| `[F10]` | Planilla real de junio 2026: comprueba dos tramos y la base de 3 SMN con datos de personas reales |
| `[F20 campo 29]` | La columna del bono en el instructivo oficial de la OVT |
| `[F01]` | El Excel de Fabiola, con las dos columnas que se contradicen (L con `DATEDIF`, M con `÷360`) |
| `[S05 T2 02:17:17]` | Fabiola pide que sea configurable: comerciales 360, industriales 365 |
| **V18** *(08-Verificaciones-pendientes.md)* | El estado de la verificación: cerrada para desvinculación, abierta para el bono |
| **V32** | Advertencia aparte: la base de `SMN × 3` está comprobada en planilla real pero **su norma no la tenemos** y podría no ser universal |

---

# P-02 · Salario mínimo nacional (SMN)

**Categoría** ⚫ Constante legal · **Nivel** Nacional — la empresa lo **carga**, no lo elige ·
**Valor vigente** Bs 3.300 desde enero de 2026 (antes Bs 2.750) · **Estado del respaldo** 🟡 el
valor está comprobado en planilla real; **el texto del decreto no lo tenemos archivado**.

## 1. Qué decide

El piso salarial del país y, con él, **la base de varios cálculos que no tienen nada que ver con
el sueldo de cada persona**. Es el número que más cosas mueve del módulo: aparece en el bono de
antigüedad, en el RC-IVA, en el retroactivo, en los subsidios y en el tope de la Gestora.

## 2. Qué **no** decide

| No decide | Por qué |
|---|---|
| **Cuánto gana cada persona** | El haber básico es de la ficha. El mínimo solo es el piso: nadie puede estar por debajo |
| **El incremento salarial del año** | Un decreto suele traer **dos cosas**: el nuevo mínimo **y** un porcentaje de incremento al haber básico. **Son dos mecánicas distintas y el sistema tiene que soportar las dos** — quien ganaba Bs 6.047 también sube por el porcentaje, aunque esté muy por encima del mínimo. Ese porcentaje es **otro parámetro**, no este |
| **El promedio indemnizable** | Sale de los tres últimos sueldos, no del mínimo *(aunque sube indirectamente cuando sube el bono)* |
| **Los porcentajes de la escala del bono** | La escala del `[DS 21060 Art. 60]` es fija: 0 / 5 / 11 / 18 / 26 / 34 / 42 / 50 % |

> **Y no es la empresa la que elige el número.** Lo fija el decreto y es el mismo para todo el
> país. Lo que la empresa hace es **tenerlo al día y conservar los anteriores**. Por eso en la
> pantalla no hay dos opciones que comparar como en P-01: hay un valor y un botón para registrar
> el siguiente.
>
> 🔵 **Decisión pendiente de producto:** hoy cada empresa carga su propia lista. En un sistema
> multiempresa lo lógico sería que el valor se cargue una vez y todas lo hereden, con la
> posibilidad de corregirlo en una si hace falta. No está resuelto.

## 3. Cómo se carga: una lista con fechas, no un número

Es la decisión de diseño que hace que esto sirva. **Un número suelto obliga a pisarlo cada enero y
deja sin forma de recalcular diciembre.**

```
Bs 3.300  desde el 01/01/2026     ← vigente
Bs 2.750  desde el 01/01/2025
```

La planilla de un mes se calcula con **el mínimo que regía ese mes**. Está comprobado: el mismo
trabajador, con el mismo tramo del 18 %, cobra **Bs 1.485** de bono en diciembre de 2025
(`2.750 × 3 × 18 %`) y **Bs 1.782** en enero de 2026 (`3.300 × 3 × 18 %`) `[F16]`.

**Un valor puede tener fecha futura** —el decreto que sale antes de entrar en vigencia— y entonces
queda cargado sin regir todavía. Y puede tener fecha pasada, que es el caso normal: los decretos
salen a mitad de año con vigencia retroactiva a enero, y eso es justamente lo que dispara el
retroactivo.

## 4. A qué afecta

| Sección / funcionalidad | Qué cambia | Etapa |
|---|---|---|
| **Bono de antigüedad** *(planilla mensual)* | `SMN × 3 × %escala`. **Si cambia el mínimo, cambia el bono de TODA la planilla** — no de quien gana el mínimo, de todos. Es la cascada crítica del módulo | Etapa 1 |
| **Total ganado y todo lo que cuelga** | Al moverse el bono se mueven los aportes del colaborador, los patronales, las provisiones y el costo empresa | Etapa 1 |
| **RC-IVA** *(el impuesto que se retiene al colaborador)* | Dos veces en la misma fórmula: `base = neto − 2 SMN` y el crédito automático de `13 % de 1 SMN`. Con Bs 3.300 eso es una deducción de **Bs 6.600** y un crédito de **Bs 429** | Etapa 1 |
| **Piso del haber básico** | Ningún sueldo puede quedar por debajo del mínimo: es una validación de la ficha y de la corrida | Etapa 1 |
| **Retroactivo** | Cuando sube el mínimo se paga la diferencia hacia atrás, y **el arrastre del bono de antigüedad es obligatorio** — *«también lo consolida el bono de antigüedad, porque el bono está en base al mínimo nacional»*. Quien ganaba el mínimo además se nivela al nuevo | Etapa posterior |
| **Finiquito** | El promedio indemnizable de quien se retira sube, porque el bono que entra en el promedio subió | Etapa aparte |
| **Subsidios** *(nacido vivo, lactancia, sepelio)* | El monto está fijado por ley en **un SMN por prestación**: el sistema no calcula, registra | Etapa posterior |
| **Declaración a la Gestora** | El **tope de 60 SMN = Bs 198.000** lo aplica **la empresa**: va **solo en la renta de vejez (10 %) y la comisión (0,5 %)**; riesgo común, aporte solidario del asegurado y Aporte Nacional Solidario van sobre todo el total ganado (reunión del 05/10/2026 `[S09]`, corrige `[F26]`) — V27 cerrada | Etapa 1 (cálculo) · declaración: etapa posterior |

## 5. Qué no cambia

| No cambia | Por qué |
|---|---|
| **El haber básico de quien gana por encima del mínimo** | Solo se mueve si el decreto trae además un porcentaje de incremento, que es otro parámetro |
| **Los porcentajes de la escala del bono** | Cambia la base (`SMN × 3`), no la escala |
| **La base de 360 del finiquito** | Es de P-01, y allí está cerrada |
| **Aguinaldo y prima** | Se calculan sobre el sueldo del trabajador, no sobre el mínimo |

## 6. Qué queda pendiente de decidir

| Pendiente | De qué se trata |
|---|---|
| **V32 · ¿la base del bono es `SMN × 3` para todos?** | El `[DS 21060]` original aplicaba el porcentaje sobre **un** mínimo; la base de tres viene de modificaciones posteriores (`DS 21137`, `DS 23113`) y, según la fuente, rige para *«empresas del sector privado y productivo»*. Nuestros datos respaldan el ×3, pero **no tenemos el texto de esos decretos**. Si la base depende del rubro, el multiplicador es otro parámetro |
| ~~**V27 · el tope de 60 SMN**~~ | ✅ Cerrada el 05/10/2026, alcance corregido en la reunión `[S09]`: solo renta de vejez y comisión; el Solidario no tiene tope. Queda reconfirmar qué total ganado se declara a la Gestora |
| **El porcentaje de incremento del decreto** | Es la otra mitad del decreto anual y todavía no tiene parámetro ni pantalla |
| **El monto de los subsidios** | Hoy, en el sistema que usan, el monto viene precargado y **alguien lo pisa a mano en cada registro nuevo** cuando cambia el mínimo. Debería salir de acá |
| **El texto del decreto** | Tenemos el valor, no la norma. Conviene archivarla igual que las demás |

## 7. Ejemplos verificados

**Bono de antigüedad, mismo trabajador, mismo tramo del 18 %** `[F16]`:

| Mes | SMN vigente | Cálculo | Bono |
|---|---|---|---|
| Diciembre 2025 | Bs 2.750 | `2.750 × 3 × 18 %` | **Bs 1.485,00** |
| Enero 2026 | Bs 3.300 | `3.300 × 3 × 18 %` | **Bs 1.782,00** |

→ El salto es inmediato, y es la razón por la que el valor no se puede pisar.

**RC-IVA con el mínimo de 2026** `[F15]`: la deducción de 2 SMN es **Bs 6.600**, y en esa planilla
real **las 90 filas dan cero** porque ningún trabajador llega a un neto de 6.600. Sirve para
calibrar la expectativa: en una planilla de sueldos operativos el RC-IVA es casi siempre cero, y
el trabajo del módulo está en el arrastre de saldos, no en la retención.

**Retroactivo con las dos mecánicas juntas** (ESC-07): el decreto fija SMN = 3.300 **y** +10 % al
haber básico, vigente desde enero, y se calcula en mayo.

| Persona | Ganaba | Queda en | Retroactivo |
|---|---|---|---|
| Gana el mínimo | 2.750 | **3.300** *(nivelación al nuevo mínimo)* | (3.300 − 2.750) × 4 meses |
| Gana por encima | 3.500 | **3.850** *(+10 % del decreto)* | (3.850 − 3.500) × 4 meses |

→ **Dos mecánicas distintas en el mismo decreto.** Este parámetro solo cubre la primera.

## 8. Comportamiento del parámetro

- **Se carga con fecha de vigencia y nunca se pisa.** Cada valor nuevo entra como fila; los
  anteriores quedan.
- **No se puede registrar un valor con fecha anterior o igual a la del vigente.** Si se pudiera,
  se cambiaría en silencio con qué número se calculó un mes ya cerrado.
- **El vigente es el más reciente cuya fecha ya pasó.** Un valor con fecha futura queda cargado y
  a la vista, pero no rige.
- **No recalcula lo cerrado.**

## 9. Dónde está construido

Misma pantalla que P-01: **`/remuneracion/parametros`**.

| Archivo | Qué tiene |
|---|---|
| `src/data/remuneracion/parametrosGenerales.js` | La lista inicial (`SMN_INICIAL`, los dos valores del libro) y `smnVigenteEn(lista, fecha)` |
| `src/pages/remuneracion/ParametrosGenerales.jsx` | La tarjeta: valor vigente, alta con monto y fecha, validación y línea del anterior |

## 10. Fuentes

| Cita | Qué aporta |
|---|---|
| `[S03 T2 00:14:02]` | El valor: Bs 3.300 en 2026, antes Bs 2.750 |
| `[F16]` | El bono sigue al mínimo vigente **del mes**: Bs 1.485 en diciembre, Bs 1.782 en enero |
| `[F15]` | La planilla tributaria real: las columnas *«Dos (2) SMN Imponibles»* y *«13 % de Un (1) SMN»* |
| `[S03 T2 00:15:18]` `[00:16:29]` | El decreto con dos componentes: nuevo mínimo + porcentaje de incremento |
| `[S03 T2 00:20:58]` `[00:22:02]` | El arrastre obligatorio del bono en el retroactivo |
| **V27** | El tope de 60 SMN — ✅ cerrada el 05/10/2026, alcance corregido en la reunión `[S09]` |
| **V32** | La base de `SMN × 3` sin norma archivada |

---

# Cómo se agrega el próximo parámetro

Copiar esta estructura y llenarla. Si un apartado queda vacío, casi siempre es señal de que el
parámetro todavía no está listo para construirse.

```
# P-0X · <nombre>
Categoría · Nivel (empresa / colaborador) · Valor por defecto · Estado del respaldo

1.  Qué decide
2.  Qué NO decide        ← el apartado que evita la mitad de los malentendidos
3.  Las opciones, con la fórmula de cada una
4.  Valor por defecto y por qué
5.  A qué afecta         (sección · qué cambia · etapa)
6.  Qué no cambia        (sección · por qué)
7.  Qué queda pendiente de decidir
8.  Ejemplos verificados con números
9.  Comportamiento (vigencia, versionado, qué pasa con lo ya cerrado)
10. Dónde está construido
11. Fuentes
```

## Candidatos, en el orden en que los va a pedir la Etapa 1

Salen de `06-Parametros-configurables.md` del libro. **No** son una lista de tareas: cada uno pasa
primero por el criterio de las tres preguntas del principio.

| Candidato | Categoría | Por qué importa |
|---|---|---|
| **Rubro de la empresa** | 🟠 | Determina el recargo nocturno (25 / 30 / 40 / 50 %) |
| **Multiplicador de hora extra** | 🟠 | ×2 por defecto; hay empresas en ×1 — *«venga o no venga, ya le pago por 30 días»* |
| **Multiplicador de hora extra nocturna** | 🟠 | ×2,25 por defecto; la abogada de una empresa lo bajó a ×1,25 |
| **Multiplicador de dominical y de feriado** | 🟠 | La ley dice triple y doble. **En feriado la ley es estricta: advertir si se baja** |
| **Fecha de cierre de gestión** | 🔵 | Diciembre por defecto, **junio** en industriales. Determina cuándo se calcula la prima |
| **Tope de horas extra al mes** | 🔵 | Sin tope por defecto; hay empresas con 16 h |

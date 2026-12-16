El módulo genera la **planilla de sueldos del mes** y las declaraciones que salen de ella. Este documento junta toda su documentación en un solo lugar: el índice de la izquierda lleva a cada parte, y el buscador de arriba encuentra cualquier palabra, regla o caso de QA.

## Qué hace

**Etapa 1.** 
Configura los parámetros de ley de la empresa, calcula la planilla de cada mes leyendo la ficha de cada persona, la hace pasar por una **cadena de aprobación** y, aprobada, genera la **planilla del Ministerio de Trabajo**, las dos declaraciones de la **Gestora Pública** (SIP y Aporte Nacional Solidario) y la **planilla tributaria del RC-IVA**.

**Etapa 2.** Suma lo que cada empresa agrega: **bonos y descuentos de la empresa** (catálogo, a quién le toca, carga mensual con responsables, préstamos y anticipos), la **boleta de pago** (boletas del mes, configuración y Mis boletas) y el **RC-IVA con el Formulario 110** (registro, verificación, saldo a favor actualizado por la UFV y Mi RC-IVA). Está construida en el prototipo y se valida con la especialista.

## Según quién eres, empieza por acá

| Si eres… | Lee, en este orden |
|---|---|
| **Diseño (UX/UI)** | [Cómo recorrer el prototipo](#recorrido) → [Estructura del módulo](#estructura) → [Planillas por mes](#planillas) → [Planilla desglosada](#desglosada) → [Salidas](#salida-ministerio) → [Maquetas](#maquetas) → [Pendientes](#pendientes) |
| **Desarrollo** | [Planillas por mes](#planillas) (estados y aprobación) → [El cálculo](#calculo) → las secciones de **Reglas y parámetros** → [Salidas](#salida-ministerio), columna por columna → las secciones de la **Etapa 2** ([bonos](#bonos-empresa), [descuentos](#descuentos-empresa), [boleta](#boleta), [RC-IVA](#rciva-f110)) |
| **QA** | [Cómo recorrer el prototipo](#recorrido) (los casos de prueba) → [Casos de QA](#qa), con filtros → [Pendientes](#pendientes) |

## Qué es firme y qué no

| Estado | Qué |
|---|---|
| **Firme** | El flujo de la planilla en cuatro pasos, la cadena de aprobación, recalcular y anular, el historial, las reglas de cálculo y el contenido de cada salida. Definido con la especialista y aprobado por Israel. |
| **A validar con la especialista** | La Etapa 2: bonos, descuentos, boleta y RC-IVA con el Formulario 110 (construidos y aprobados por Israel; las preguntas están en «Pendientes»). |
| **Provisorio** | El aspecto de todas las pantallas: el prototipo resuelve el flujo y las reglas, no el diseño. La especialista pidió que Parámetros se vea menos grande. |
| **Todavía no existe** | Finiquito, aguinaldo, prima, retroactivo, subsidios, Caja de Salud, pago por banco, roles y permisos, y el módulo de Asistencia (en el menú, «Pagos anuales», «Subsidios» e «Indemnización y retiro» aparecen apagados solo para la demo). Ver [Pendientes](#pendientes). |

## Dentro de la app de SoulyHR (desde el 15/12/2026)

El módulo se trajo del prototipo «Planillas y salarios» a la app de SoulyHR, junto a Asistencia, Documentación, Organización y Gestión de personas. Las pantallas y las reglas son las mismas; cambia esto:

| Qué | En el prototipo | En la app |
|---|---|---|
| **Colaboradores de ejemplo** | El directorio arranca vacío y «Colaboradores para Remuneración» deja solo a los siete casos. | Los 59 de ejemplo se quedan, ahora con haber básico (por cargo), Gestora y anticipo; la planilla los calcula a todos. «Colaboradores para Remuneración» asegura los siete casos (70–76) y los sienta en sus puestos junto a los demás. «Empresa grande» suma 93 personas inventadas. |
| **Mis remuneraciones** | Mis boletas y Mi RC-IVA en el menú de Mi espacio. | En **Zona HR › Mis remuneraciones**, con el número de boletas nuevas. En el celular abre su pantalla; en la web, la misma pantalla en el panel de la derecha, como Mis beneficios. Mi espacio sigue con las cinco puertas del teléfono. |
| **Carga mensual de bonos y de descuentos** | Entre las entradas de Mi espacio. | Después de las cinco puertas, solo para quien carga o aprueba montos. |
| **Abrir ficha** (desde la planilla) | Editar colaborador. | Igual: se trajo **Editar colaborador** (`/personas/colaboradores/:id/editar`). Al editar no aparece la tarjeta de asistencia: la asignación se cambia en Asistencia › Configuración › Asignaciones. |
| **Quién entra** | Administrador y líder de área. | Igual. Un colaborador o un buddy que escriba la dirección vuelve a Mi espacio. |

Para preparar los datos de prueba vale lo que dice [Cómo recorrer el prototipo](#recorrido), con una diferencia: la planilla trae también a los 59 de ejemplo.

## De dónde sale este documento

Se **genera** a partir de los archivos de `documentacion-remuneracion/`: las secciones del PRD, los casos de QA, el documento de trabajo, las fichas de parámetros y los textos de `portal/`. No se edita a mano: se corrige el archivo de origen y se vuelve a generar con `node herramientas/generar-documentacion-remuneracion.mjs`. Al pie de cada sección dice de qué archivo sale.

## Levantarlo

Hace falta **Node 22 o más nuevo**. En la carpeta del proyecto:

```
npm install
npx vite
```

Se abre en la dirección que muestra la terminal (normalmente `http://localhost:5173`).

## Cargar los datos de prueba

**Para ver todo funcionando:** **Datos de la demo › «Cargar datos de ejemplo»**. Deja un año de planillas y boletas, el mes de hoy en borrador, y aguinaldo, prima, retroactivo, bonos, descuentos, préstamos, anticipos, RC-IVA, vacaciones, subsidios, retiros y quinquenios. Reemplaza lo que haya (CU-REM-331).

**Para probar caso por caso**, con pocas personas:

En el menú de la izquierda, abajo: **Datos de la demo › «Colaboradores para Remuneración»**. Carga **7 personas** con la ficha completa, cada una pensada para probar un caso distinto, y la estructura de Organización con su organigrama.

| Persona | Qué prueba |
|---|---|
| Ximena Gutiérrez | Entra a mitad de mes (15/10): 16 días |
| Hernán Salazar | Sueldo alto, 22 años de antigüedad, los tres tramos del Solidario |
| Mario Quiroga | Jubilado que no aporta a la Gestora |
| Lucía Fernández | Extranjera con pasaporte, primer tramo del Solidario |
| Rubén Condori | Obrero cerca del mínimo, con discapacidad |
| Daniela Rocha | Sucursal de Cochabamba (para los filtros) |
| Andrés Montenegro | Gerente general que gana más que el tope de aportes |

## El recorrido, en diez minutos

1. **Remuneración › Parámetros**: nueve carpetas (Generales, Bonos, Descuentos, Aportes, Horas y faltas, Novedades, RC-IVA, Entidades, Aprobación). Cada valor de ley se carga con fecha de vigencia y guarda su historial.
2. **Remuneración › Planillas › Generar planilla de octubre**. Para poder aprobarla, carga antes en **Parámetros › RC-IVA** la UFV del 30/09 y la del 31/10 (en la demo pueden ser inventadas).
3. La planilla tiene **cuatro pasos**: Personas · Novedades · **Revisar y aprobar** · Salidas.
4. En **Revisar y aprobar**: la planilla desglosada (toca una celda y arriba se ve de dónde sale el número; la vista «Desglose» suma el RC-IVA completo). Las acciones del momento están siempre en **la cabecera de la planilla**, en cualquier paso.
5. **Enviar a aprobación** y **Aprobar planilla**: de fábrica hay un solo paso y quien envía puede aprobar, así que es el mismo usuario. El último paso abre una ventana para confirmar (personas, total ganado, líquido y qué pasa al aprobar): **«Aprobar y congelar»**. Para mostrar una aprobación en varios pasos, armala en **Parámetros › Aprobación** (por ejemplo Jefe de RRHH → Gerencia General); la barra ofrece entonces un botón punteado violeta **«Demo · aprobar paso 2 como …»** que aprueba en un clic sin cambiar de usuario. *Ese botón es solo del prototipo, no es parte del producto.*
6. Aprobada, en **Salidas**: planilla de sueldos, planilla del Ministerio (OVT), Gestora · SIP, Gestora · Solidario y planilla tributaria del RC-IVA, en Excel, PDF y CSV, de toda la empresa o de una sucursal.
7. El botón **«Historial»**, junto al título de la planilla, muestra quién hizo qué y cuándo.

**Los bonos de la empresa (Etapa 2):** en **Datos de la demo › «Bonos de la empresa de ejemplo»** se cargan cinco bonos. Míralos en **Bonos › Catálogo de bonos** (cada uno con lo que le cuesta a la empresa), carga la comisión en **Bonos › Carga mensual** o entra como Lucía con **«Demo · ver como Lucía»**, cárgala, envíala, y vuelve al área de planillas para aceptarla. Los descuentos de la empresa funcionan igual, en **Descuentos** (catálogo, carga mensual, préstamos y anticipos). En la planilla, Novedades muestra los bonos y **Revisar y aprobar** dice qué cambió respecto del mes anterior.

**El RC-IVA con el Formulario 110 (Etapa 2):** en **RC-IVA › Registro del Form. 110** registra el formulario de Lucía (casilla 693: 656) y aprueba octubre: le queda un **saldo a favor** de Bs 299,83 (**RC-IVA › Saldos a favor** y su boleta). Genera noviembre: Lucía trae saldo y la planilla lo actualiza con la UFV del 31/10 y la del 30/11 (**Parámetros › RC-IVA**); sin ellas, como cualquier planilla, no se aprueba. Para ver lo del trabajador, entra como Lucía (**«Ver la demo como»**, abajo a la izquierda) a **Mi espacio › Mi RC-IVA**: ve cuánto sería su RC-IVA y con cuántas facturas no pagaría; sube el formulario con una foto y el área lo verifica en el Registro, con la foto al lado del número, o lo rechaza con un motivo. En **Saldos a favor**, tocar a Lucía abre el panel con sus movimientos.

**La boleta de pago (Etapa 2):** con octubre aprobado, **Boletas de pago › Boletas del mes** las lista; publícalas (o «Copiar aviso» para WhatsApp) y entra como Lucía a **Mi espacio › Mis boletas**. En **Configuración** se elige cuándo se publican y qué muestra la boleta, con la vista previa en vivo.

**Otras cosas para mirar:** si cambias el sueldo de alguien en su ficha, la planilla en borrador **avisa** y se toma con **«Recalcular»**; una planilla mal generada **se anula** (menú «⋯»), no se borra.

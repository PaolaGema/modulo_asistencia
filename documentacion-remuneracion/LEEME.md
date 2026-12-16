# Documentación del módulo de Remuneración

**Para TI: empiecen por [`entrega-1-TI/LEEME-para-TI.md`](../entrega-1-TI/LEEME-para-TI.md).** Ahí está qué construir, en qué orden leer y cómo levantar el prototipo.

Esta carpeta tiene la documentación del módulo:

| Archivo o carpeta | Qué es |
|---|---|
| `Documentacion-Remuneracion.html` | **Todo en un solo documento**, con índice y buscador (tecla `/`). Se genera, no se edita a mano: `node herramientas/generar-documentacion-remuneracion.mjs` desde la raíz. |
| `PRD Etapa 1/` y `PRD Etapa 2/` | Los requisitos, un documento por sección. |
| `Casos-de-usuario-QA.md` | Los casos de usuario y escenarios para QA. |
| `Etapa-1-PRD-de-Trabajo.md` y `Etapa-2-PRD-de-Trabajo.md` | La bitácora: el porqué de cada decisión, con fecha. |
| `Parametros-de-Empresa-Remuneracion.md` | Cada parámetro con su fuente legal. |
| `portal/` y `maquetas/` | Las páginas de inicio, recorrido, pendientes y glosario, y las maquetas aprobadas. |
| `capturas/` | Las capturas animadas de las pantallas de la entrega 1 (parámetros, la planilla del mes, la aprobación y las salidas). **Rehechas el 17/11/2026.** Se toman con `node herramientas/capturar-prototipo.mjs http://localhost:5173` con el prototipo levantado, y después se regenera la documentación. |

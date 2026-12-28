# Prueba de punta a punta · 29/11/2026

Una empresa que llega a Souly en **octubre de 2026** con años de historia: **septiembre es «de antes de Souly»**. Son seis personas inventadas, de octubre a diciembre: las altas, las 3 planillas, el biométrico, el aguinaldo, el quinquenio, las vacaciones, los retiros con finiquito, los subsidios y la baja de maternidad.

Se empieza por **`0 · Empezar aquí.html`**: ahí está el guion, en orden. Cada HTML trae:

- Lo que hay que cargar.
- El monto que Souly debe dar, con su cuenta.
- El campo «Dio el sistema», que compara solo con lo esperado.
- Las marcas ✓ ✗ ✎ para validar.
- «📋 Copiar resultados» y los comentarios.

Todo se guarda en el navegador de quien lo abre. Los Excel (biométrico y septiembre) y las altas en CSV y JSON van dentro de los HTML, para descargar.

Los montos los calculó el motor de este prototipo (`src/data/remuneracion/`), con las tres planillas encadenadas. Los HTML se generan en la carpeta de trabajo de Israel: si hay que cambiar un dato, se le pide a él.

## v2 · 17/12/2026 · La Gestora, cada componente redondeado

Aviso 29: el aporte a la Gestora redondea cada componente al centavo y suma (antes, el total una vez). Cambian 6 de 14 cálculos del aporte laboral (Carla y Elena) y 4 de 14 del patronal, en un centavo, con sus líquidos y totales; el RC-IVA no cambia. Se regeneró con el motor tal como estaba al hacer la prueba (30/11) más ese cambio: no trae los otros cambios de los avisos 23 a 28 (finiquito, bono prorrateado). Correr `calcular.mjs` hoy con el motor actual sí los traería: revisar antes de regenerar.

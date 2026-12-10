# Avance: edición de metas desde administración móvil

- Se añadió una acción **Metas** en cada punto de venta del listado administrativo.
- Al abrirla, consulta el documento `settings/{goalsDocumentId(pdvId)}` de Firestore y muestra las cuatro metas del mes seleccionado.
- La meta general se recalcula en pantalla como suma de las cuatro categorías.
- El guardado actualiza las cuatro claves mensuales dentro del documento del PDV mediante transacción, preservando otros campos y meses.
- La acción queda limitada en interfaz al administrador principal; la autorización definitiva depende de las reglas Firestore desplegadas.
- Si el PDV seleccionado en la operación coincide con el PDV activo, también actualiza el estado local y vuelve a renderizar el tablero.

## Validación

`node scripts/validate.mjs` pasó: HTML con 209 IDs únicos, sintaxis del módulo, worker, reglas y validaciones existentes.

## Pendiente antes de producción

- Ejecutar las pruebas de reglas con Firebase Emulator.
- Verificar que las reglas desplegadas permitan únicamente al administrador principal escribir en los documentos de metas de cada PDV.
- Probar carga, edición y recarga en un dispositivo Android real.
- No se publicó Hosting ni se generó una APK en este avance.

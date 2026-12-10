# Avance — Comparativo de inventario por PDV y categoría

- Se añadió al panel de existencias una tabla comparativa agrupada por PDV y categoría.
- Cada fila muestra referencias registradas, unidades actuales, referencias agotadas y referencias con pocas unidades.
- El selector de categoría existente limita las categorías mostradas; el umbral configurable de pocas unidades se comparte con el panel visual.
- La comparación usa exclusivamente `inventoryItems`, que ya proviene de la consulta Firestore limitada por el PDV activo y los permisos del usuario. No agrega consultas ni amplía acceso entre PDV.
- Para administradores con vista consolidada, las filas se separan por PDV; para los demás perfiles, solo aparece el alcance que ya tienen autorizado.
- Las cifras son saldos actuales, no saldos históricos de una fecha pasada.

## Validación

- Validación estática del HTML, JavaScript, reglas e índices: pendiente de ejecutar en esta entrega.
- No se han ejecutado pruebas Firebase Emulator, pruebas con datos reales, despliegue Hosting ni prueba APK/Android.

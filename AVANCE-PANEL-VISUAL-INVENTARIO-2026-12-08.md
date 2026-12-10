# Panel visual de inventario — 8 de diciembre de 2026

## Implementado
- Tarjetas con cantidad de referencias, unidades actuales, referencias agotadas y referencias con pocas unidades.
- Umbral ajustable por pantalla; valor inicial: 3 unidades. La clasificación no altera el stock ni define por sí sola cuánto comprar.
- Filtros rápidos por todos, agotados, pocas unidades y disponibles.
- Se mantienen categoría, búsqueda y paginación de 10 filas.
- El tablero trabaja sobre `inventoryItems`, que se carga con `scopedCollection("inventory")`; no agrega consultas que amplíen permisos o PDV.

## Validación y pendientes
La validación estática se ejecuta con `npm run validate`. No se ejecutaron pruebas Firebase Emulator, pruebas con datos reales, Android ni despliegue de Hosting/reglas.

# Avance: detalle individual del embajador

Fecha: 2026-12-08

## Implementado en `public/index.html`
- Al tocar una fila de embajador en la agrupación **Por embajador**, se abre su detalle dentro de Ventas del Equipo.
- El detalle conserva los filtros activos de PDV y rango de fechas.
- Muestra total vendido, unidades, resumen por categoría e historial de ventas ordenado por fecha.
- Cada venta muestra categoría, referencia, fecha, PDV, cantidad y valor.
- Editar/eliminar se muestran únicamente cuando el usuario es administrador o propietario de la venta; se excluyen las cargas administrativas protegidas.
- Botón para volver al consolidado del equipo.
- Las agrupaciones Por categoría y Por PDV siguen disponibles; al cambiar agrupación se cierra el detalle.

## Validación
- `node scripts/validate.mjs`: correcto.
- 189 IDs HTML únicos.
- Sintaxis del módulo HTML, Worker y pruebas: correcta.
- 24 pruebas de reglas preparadas, pero no ejecutadas contra Firebase Emulator.

## Pendiente
- Ejecutar pruebas con Firebase Emulator y probar con usuarios/PDV reales antes de publicar.
- No se publicó a Firebase Hosting ni a producción.

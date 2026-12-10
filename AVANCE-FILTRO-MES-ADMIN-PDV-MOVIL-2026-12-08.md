# Avance: filtro de mes para administración móvil de PDV

- Se reutiliza el selector global `Mes de trabajo` como única fuente del periodo.
- Al cambiar el mes, se refrescan el resumen consolidado, ranking general, comparativos por categoría y detalle de PDV.
- La edición de metas abierta se cierra al cambiar de periodo para evitar guardar accidentalmente valores cargados para otro mes.
- Se muestra el periodo activo en el resumen consolidado.
- El filtrado de ventas sigue aplicando el mes sobre la fecha de venta y las metas usan claves mensuales por categoría.

## Validación

Cambio de interfaz y sincronización de eventos aplicado en `public/index.html`. Pendiente probar con Firebase Emulator, datos reales y APK Android. No se ha publicado Hosting.

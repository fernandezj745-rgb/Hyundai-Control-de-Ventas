# Avance: comparativo de categorías entre PDV

- Se agregó al resumen consolidado una sección de comparación para cada una de las cuatro categorías.
- Cada categoría ordena los PDV activos por porcentaje de cumplimiento; en empate, usa el valor vendido como criterio secundario.
- Cada tienda muestra vendido, meta, porcentaje y faltante.
- Cuando una tienda no tiene meta configurada, se muestra 0% y el texto “Meta no configurada”.
- El cálculo utiliza ventas del mes seleccionado y metas del documento de configuración de cada PDV.
- No se modifica la carga manual, las reglas de permisos ni los datos de ventas.

Validación ejecutada: `node scripts/validate.mjs`.

Pendiente: prueba de lectura con Firebase Emulator y contraste con datos reales antes de publicar o generar APK.

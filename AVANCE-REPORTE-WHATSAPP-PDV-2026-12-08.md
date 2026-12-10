# Avance: reporte diario y WhatsApp coherentes por PDV

Fecha: 8 de diciembre de 2026

## Corrección aplicada
- El acumulado mensual del reporte ahora se calcula con ventas del mes del reporte y del PDV activo, en lugar de sumar ventas de todos los PDV.
- La meta mensual del reporte se calcula para el mes del reporte a partir de las cuatro metas por categoría.
- La carga directa manual continúa incluida en `db.sales` y se cuenta una sola vez en el acumulado, porque no se crea un segundo importe adicional.
- El total diario continúa agrupado por las cuatro categorías y el total de competencia permanece separado.
- El reporte visual y el texto que se comparte usan los mismos valores calculados para meta, acumulado, faltante, venta diaria requerida y cumplimiento.

## Validación
- `npm run validate`: aprobado, incluyendo una comprobación específica del filtro por PDV y mes en el reporte.
- No se ejecutaron pruebas con Firebase Emulator.
- No se desplegó Firebase Hosting ni se compiló/probó una APK real.

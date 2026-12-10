# Avance: cierre diario unificado por PDV

Fecha: 8 de diciembre de 2026

## Ajustes realizados
- El cierre diario exige seleccionar un PDV concreto; no permite generar ni guardar un cierre mezclando la vista global de “Todos los PDV”.
- Las ventas del cierre se filtran por fecha y por el `pdvId` activo.
- El nombre del PDV del reporte se toma del selector activo, no de un texto libre.
- La carga directa manual queda asociada a su PDV. Éxito Las Flores conserva el identificador histórico para no romper sus registros; los demás PDV usan identificadores propios.
- Al cargar los datos manuales, la búsqueda y eliminación se limitan al PDV activo.
- Las cuatro cantidades manuales se incluyen en el total monetario y en la categoría correspondiente una sola vez; no se cuentan como unidades ni como ventas de un embajador.
- Las ventas de competencia continúan en una sección separada y no se suman a ventas Hyundai, unidades, metas ni cumplimiento.

## Validación
- `npm run validate`: aprobado.
- Se añadieron comprobaciones estáticas para el aislamiento por PDV y la consolidación del cierre.
- Las 34 pruebas de reglas están preparadas, pero no se ejecutaron en Firebase Emulator.
- No se desplegó Firebase Hosting ni se compiló/probó una APK real.

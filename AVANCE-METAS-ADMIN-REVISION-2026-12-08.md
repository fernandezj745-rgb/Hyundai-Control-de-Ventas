# Revisión de metas y conexión con administración

Fecha: 8 de diciembre de 2026

## Verificado en el código
- Cada categoría mantiene su meta mensual individual.
- La meta general se calcula sumando las cuatro metas de categoría.
- Las metas se guardan en `settings` usando un documento distinto por PDV (con compatibilidad para `Éxito Las Flores`).
- El listener de Firestore actualiza las metas y vuelve a renderizar el tablero cuando hay cambios.
- La edición de metas requiere rol administrador y un PDV seleccionado.
- El presupuesto del reporte mensual se calcula con la misma suma de las cuatro metas.
- La carga directa manual permanece separada de las metas y alimenta las ventas de la categoría según la lógica existente.

## Validación
- `npm run validate`: aprobado, incluyendo nuevas comprobaciones de conexión de metas, permisos y PDV.
- No se ejecutaron pruebas con Firebase Emulator.
- No se desplegó Firebase Hosting ni se compiló/probó un APK Android.

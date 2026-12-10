# Avance: tablero visual de metas por categoría

Fecha: 8 de diciembre de 2026

## Implementado
- Rediseño de las cuatro categorías (TV Hyundai, Audio Hyundai, Aires acondicionados Hyundai y TV Finlandek) en tarjetas responsive.
- Por categoría: meta mensual editable solo según permisos actuales, ventas acumuladas, porcentaje, barra de avance, proyección al cierre y venta diaria necesaria para llegar al 100%.
- Semáforo de ritmo: meta alcanzada, vas al ritmo, necesitas acelerar o define la meta. Se calcula comparando la proyección lineal con la meta mensual.
- Se conservan los hitos de 80%, 90%, 100% y 111%, con faltante y venta diaria estimada.
- No se modificaron registros de ventas, metas, permisos ni reglas de Firestore.

## Validación y límites
- `npm run validate`: aprobado.
- No se ejecutaron pruebas con Firebase Emulator ni con datos reales.
- No se publicó Firebase Hosting ni se compiló/probó APK en Android.
- Las cifras de la maqueta visual son ilustrativas; la aplicación muestra los datos reales disponibles para el mes y PDV activo.

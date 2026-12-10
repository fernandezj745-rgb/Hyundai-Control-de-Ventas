# Avance: exportación Excel del historial de inventario

Fecha: 8 de diciembre de 2026

## Implementado
- Botón para exportar el historial de inventario a `.xlsx`.
- Consulta paginada de Firestore en lotes de 500 hasta recorrer todos los movimientos accesibles según el PDV activo y las reglas de seguridad.
- Respeta los filtros globales de categoría, tipo de movimiento y rango de fechas.
- Aplica el texto de búsqueda sobre el conjunto completo recuperado, no solo sobre la página visible.
- Incluye hoja de resumen con filtros utilizados, cantidad consultada/exportada y fecha de generación.
- Incluye hoja de historial con fecha, PDV, categoría, referencia, PLU/EAN, tipo, existencias anterior/cambio/final, responsable, correo, ID de venta, motivo e ID del movimiento.
- Muestra progreso durante la consulta y mensajes de error, y limita la hoja a la capacidad máxima de Excel.

## Alcance y límites
- El archivo exporta únicamente los movimientos que el usuario puede leer mediante las reglas de Firestore y el PDV activo. Si el administrador principal selecciona “Todos los PDV”, exporta el alcance global permitido.
- El filtro de texto se aplica después de recuperar el conjunto filtrado por Firestore; por ello, para rangos enormes puede tardar más y consumir memoria del navegador.
- Requiere que la librería XLSX ya cargada por la aplicación esté disponible y conexión a Firestore.
- La validación estática comprueba sintaxis y presencia de la función; no equivale a ejecutar una exportación real con datos en Firebase.
- No se ha desplegado Hosting ni índices en producción.

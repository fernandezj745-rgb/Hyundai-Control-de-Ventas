# Avance: historial de inventario detallado

Fecha: 8 de diciembre de 2026

## Cambios realizados

Se mejoró la consulta del historial de movimientos de inventario en `public/index.html`.

- Ahora muestra el nombre del PDV cuando está disponible en las asignaciones cargadas.
- Identifica los cuatro tipos de movimiento: venta, ingreso, ajuste y anulación de venta.
- Muestra categoría y referencia, existencia anterior, cambio con signo, existencia final y responsable.
- Muestra el identificador de venta y el motivo cuando existen en el documento.
- La búsqueda también considera PDV, identificador de venta y motivo.
- Los filtros de fecha usan la fecha local del dispositivo, evitando comparar el día con UTC y desplazar movimientos de fecha.
- Mantiene la paginación de 10 movimientos por página.
- Aclara que la pantalla trabaja sobre los últimos 100 movimientos cargados por el listener actual; no representa un histórico ilimitado.

## Validación

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 identificadores únicos.
- Sintaxis del módulo JavaScript, Worker y pruebas: correcta.
- Pruebas de reglas declaradas: 34; todavía no ejecutadas en Firebase Emulator.

## Pendiente

- Ejecutar las pruebas con Firebase Emulator.
- Verificar visualmente en Android los nuevos campos y la tabla desplazable.
- Considerar paginación por cursor en Firestore para consultar más de los 100 movimientos recientes sin cargar todo en memoria.
- No se desplegaron cambios a producción.

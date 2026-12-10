# Avance: prueba de concurrencia de inventario

Fecha: 8 de diciembre de 2026

## Qué se agregó

Se incorporó una prueba de integración con Firebase Rules Unit Testing para simular a dos embajadores distintos que intentan vender simultáneamente la última unidad de una misma referencia en el mismo PDV.

La prueba reproduce el patrón transaccional de la aplicación:
- Lee el inventario y los documentos de venta/movimiento.
- Rechaza la venta si no hay unidades suficientes.
- Registra venta, descuenta inventario y crea el movimiento en una única transacción.
- Ejecuta ambas transacciones en paralelo.
- Comprueba que solo una se confirme, que el inventario termine en cero y que exista una sola venta y un solo movimiento de esa competencia.

## Validación ejecutada

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 identificadores únicos.
- Sintaxis del módulo HTML, Worker y pruebas: correcta.
- Total de pruebas declaradas: 34.

## Pendiente

La prueba de concurrencia quedó agregada, pero no se ejecutó porque este entorno no tiene instalados Firebase CLI ni `@firebase/rules-unit-testing`, y no se pudo iniciar Firebase Emulator. No se debe interpretar la validación estática como ejecución de la prueba.

No se desplegaron reglas ni código a producción.

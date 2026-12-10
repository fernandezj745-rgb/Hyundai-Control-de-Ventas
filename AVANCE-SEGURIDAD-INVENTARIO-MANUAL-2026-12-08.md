# Avance: permisos de movimientos manuales de inventario

Fecha: 8 de diciembre de 2026

## Hallazgo

Las reglas de Firestore permitían crear movimientos `in` (ingreso manual) y `adjust` (ajuste manual) a cualquier usuario activo del PDV, siempre que la operación se enlazara con una actualización válida de existencias. La interfaz restringía esas acciones, pero las reglas de servidor no aplicaban la misma restricción.

## Corrección

- Los movimientos `in` y `adjust` ahora requieren `isPdvAdmin(pdvId)`.
- Los movimientos `sale` y `sale-cancelled` conservan el flujo operativo para ventas y reversos.
- Se añadieron dos pruebas de reglas: el embajador no puede registrar ingresos manuales y el administrador del PDV sí puede.
- Total de pruebas preparadas: 31.

## Validación

`node scripts/validate.mjs` pasó correctamente, incluyendo sintaxis, IDs HTML, reglas y estructura de pruebas.

## Pendiente

Las pruebas aún no se ejecutaron en Firebase Emulator porque el entorno no tiene instaladas las dependencias del proyecto y no se encontró Firebase CLI disponible globalmente. No se desplegaron reglas ni código en producción.

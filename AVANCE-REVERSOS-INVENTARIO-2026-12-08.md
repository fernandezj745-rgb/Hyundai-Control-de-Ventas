# Avance: protección de reversos de inventario

Fecha: 8 de diciembre de 2026

## Cambio realizado

Las reglas de Firestore ahora condicionan un movimiento `sale-cancelled` a una venta real: la venta debe existir antes de la transacción, coincidir en PDV, referencia, categoría y cantidad, y quedar eliminada dentro de la misma operación atómica. Además, el actor debe ser el propietario de la venta o el administrador principal.

Se añadieron dos pruebas de reglas: rechazo de reverso inventado y aceptación del reverso válido vinculado a la eliminación atómica de la venta.

## Estado de verificación

La validación estática y la sintaxis de los archivos se ejecutaron. Las pruebas requieren Firebase Emulator y deben ejecutarse en ese entorno; no se afirma que hayan pasado. No se desplegaron reglas en producción.

# Avance: protección contra doble envío

Fecha: 8 de diciembre de 2026

## Cambios

- Se agregó un bloqueo en memoria para impedir que dos pulsaciones simultáneas del botón **Añadir al inventario** creen dos ingresos distintos mientras el primer envío está en curso.
- Se agregó el mismo bloqueo al botón **Registrar venta**, evitando que una doble pulsación genere dos ventas y dos descuentos de inventario.
- Los bloqueos se liberan en `finally`, tanto si la transacción termina correctamente como si falla.
- Se mantiene el uso de referencias de documentos generadas antes de entrar a `runTransaction`; los reintentos internos de Firestore reutilizan los mismos IDs de venta y movimiento.

## Alcance y límites

Esto protege contra doble toque y envíos concurrentes desde la misma pantalla/sesión. No constituye una clave de idempotencia persistente entre recargas, pestañas o dispositivos diferentes. Para cubrir esos escenarios se requiere una clave de operación generada y persistida por solicitud, validada en backend o mediante un documento de idempotencia con reglas y transacción.

## Verificación

- `node scripts/validate.mjs`: aprobado.
- Sintaxis de módulo HTML/JavaScript: aprobada por el validador del proyecto.
- Pruebas de Firebase Emulator: siguen pendientes; no se afirma que hayan sido ejecutadas.
- No se desplegó a Firebase Hosting ni se publicaron reglas.

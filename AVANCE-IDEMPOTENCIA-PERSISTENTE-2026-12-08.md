# Avance: protección persistente contra operaciones duplicadas

Fecha: 8 de diciembre de 2026

## Cambios implementados

- Las altas de venta y los ingresos manuales de inventario reutilizan una clave de operación persistida en `localStorage` mientras el formulario conserve el mismo contenido y el intento no haya terminado correctamente.
- La clave de la venta se usa como ID del documento de venta y del movimiento de inventario asociado.
- Las transacciones consultan primero los documentos asociados. Si la venta o el movimiento de ingreso ya existe, no vuelven a descontar ni sumar existencias.
- La venta, el cambio de inventario y el movimiento quedan escritos en una sola transacción de Firestore.
- Si hay error, la clave pendiente se conserva para que el usuario pueda reintentar con los mismos datos. Al completar correctamente, se limpia la clave pendiente.
- La protección anterior de doble toque en la interfaz se mantiene.

## Alcance y límites

Esta protección mejora los reintentos después de recargar la página o perder la respuesta en el mismo navegador y perfil de usuario. No constituye una clave idempotente global entre dispositivos distintos: cada dispositivo tiene su propio almacenamiento local. Tampoco sustituye la ejecución de pruebas con Firebase Emulator.

Si se detecta un movimiento asociado sin su documento de venta, la transacción se detiene y muestra un mensaje para evitar alterar inventario ante un estado inconsistente.

## Validación realizada

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 IDs únicos.
- Módulo JavaScript del HTML: sintaxis correcta.
- Worker y pruebas: sintaxis correcta.
- Pruebas de reglas preparadas: 33; todavía no ejecutadas en Firebase Emulator.
- No se desplegó a Firebase ni a Cloudflare.

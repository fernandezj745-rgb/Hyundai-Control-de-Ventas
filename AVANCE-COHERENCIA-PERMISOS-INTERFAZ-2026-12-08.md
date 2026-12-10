# Avance: coherencia entre permisos de interfaz y Firestore

Fecha: 8 de diciembre de 2026

## Hallazgo

La función de interfaz `canManageSale()` utilizaba `isAdmin`, que incluye tanto al administrador principal como al administrador de PDV. Sin embargo, las reglas Firestore solo autorizan editar/eliminar ventas al administrador principal o al propietario de la venta. Esto podía mostrar botones de edición/eliminación al administrador de PDV que luego Firestore rechazaría.

## Corrección

La interfaz ahora utiliza `isPrincipalAdmin || sale.ownerUid === currentUser.uid`, manteniendo bloqueadas las ventas `direct-category`. Esto alinea los controles visibles con las reglas vigentes:

- Administrador principal: puede gestionar ventas de todos los PDV.
- Administrador de PDV: no puede gestionar ventas de otros embajadores.
- Embajador: puede gestionar únicamente sus propias ventas.
- Cargas directas protegidas: no muestran acciones de edición/eliminación.

## Validación

Se ejecutó `node scripts/validate.mjs`: pasó la validación estática. No se ejecutaron pruebas en Firebase Emulator ni se desplegó a producción.

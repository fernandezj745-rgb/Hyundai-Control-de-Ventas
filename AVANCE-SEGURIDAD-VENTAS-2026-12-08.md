# Avance — permisos de edición y eliminación de ventas

Fecha: 8 de diciembre de 2026

## Cambio aplicado

- El embajador puede corregir o eliminar únicamente las ventas cuyo `ownerUid` coincide con su usuario autenticado.
- El administrador principal puede corregir o eliminar ventas de cualquier embajador.
- Un administrador de PDV ya no puede editar ni eliminar ventas de otros embajadores por el solo hecho de administrar ese PDV.
- Se agregaron tres pruebas de reglas para validar estos límites: actualización propia/ajena, eliminación propia/ajena y restricción del administrador de PDV.

## Validación

- `node scripts/validate.mjs`: aprobado.
- 27 pruebas de reglas preparadas.
- Las pruebas con Firebase Emulator no se ejecutaron en este entorno porque las dependencias (`node_modules`) no están instaladas.
- No se publicó en Firebase ni se probó con cuentas reales.

## Nota

La interfaz ya ejecuta la corrección/eliminación con transacción, registra auditoría y revierte inventario cuando se elimina una venta. La aplicación de las reglas nuevas requiere desplegar `firestore/firestore.rules` al proyecto correcto después de revisar el ID del proyecto.


## Endurecimiento adicional

- Se limitó la edición del embajador a cantidad, valores de venta y campos de actualización.
- No puede cambiar fecha, categoría, referencia, PDV, embajador ni propietario de la venta.
- Se añadieron pruebas negativas para esos campos protegidos.
- La prueba de reglas ahora contiene 28 casos; sigue pendiente ejecutarla con Firebase Emulator.

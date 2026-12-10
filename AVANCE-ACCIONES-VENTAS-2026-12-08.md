# Avance: acciones de Mis Ventas y Ventas del Equipo

Fecha: 8 de diciembre de 2026

## Cambios realizados
- Se mejoró la presentación de los botones Editar y Eliminar para que sean más visibles y cómodos en pantallas pequeñas.
- Se aplicó el mismo estilo de acciones en Mis Ventas y en el listado general de ventas (Ventas del Equipo / administración, según los permisos existentes).
- Se eliminó un segundo listener de eliminación que invocaba una función alternativa inexistente y podía duplicar la acción. Ahora cada botón utiliza una sola ruta: `deleteSaleWithAudit`.
- La eliminación sigue usando confirmación, auditoría y reversión de inventario dentro de una transacción de Firestore.
- La edición sigue registrando auditoría y ajustando inventario cuando cambia la cantidad.
- Se mantienen las restricciones de permisos existentes: el usuario gestiona sus propias ventas y el administrador puede gestionar las ventas de otros usuarios; las cargas directas de categoría quedan protegidas.

## Validación
Se ejecutó `node scripts/validate.mjs` correctamente:
- 183 IDs HTML únicos.
- Sintaxis del módulo HTML correcta.
- Worker y pruebas con sintaxis correcta.
- Reglas de Firestore y controles de rol detectados.
- 24 pruebas de reglas preparadas.

## Pendiente
- Ejecutar pruebas con Firebase Emulator y cuentas de distintos roles.
- Probar en un teléfono real.
- No se publicó nada en Firebase Hosting ni se modificó la base de datos de producción.

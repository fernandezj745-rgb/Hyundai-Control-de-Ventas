# Ventas del equipo — mes en curso y corrección administrativa

- El consolidado de Ventas del Equipo ahora limita su fuente al mes calendario actual (`YYYY-MM`), por lo que no acumula ventas de meses anteriores.
- Los filtros Desde/Hasta se inicializan al primer día del mes y a la fecha actual, y quedan acotados al periodo del mes actual.
- El selector de PDV muestra los puntos de venta autorizados del perfil, incluso si alguno aún no registra ventas en el mes.
- En el detalle de cada embajador se conservan las acciones de editar/eliminar para el administrador principal y para el propio propietario de la venta.
- Se corrige la visibilidad de acciones para que un administrador de PDV no vea controles que las reglas de Firestore no le permiten ejecutar sobre ventas ajenas.
- La edición/eliminación existente registra auditoría y ajusta inventario cuando cambia la cantidad o se elimina una venta.

Validación ejecutada: `node scripts/validate.mjs` (correcta). No se ejecutó `npm run test:rules` porque el entorno no tiene `node_modules` instalados. No se publicaron reglas ni Hosting.

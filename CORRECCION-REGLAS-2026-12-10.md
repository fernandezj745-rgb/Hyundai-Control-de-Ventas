# Corrección de reglas Firestore — 10/12/2026

## Causa encontrada
Las reglas de `sales` consultaban `source` como campo obligatorio (`resource.data.source` y `request.resource.data.source`). Las ventas históricas y las ventas normales creadas por el flujo de inventario/pruebas pueden no tener ese campo. Firestore denegaba operaciones válidas al evaluar la regla y mostraba `Property source is undefined on object`.

## Corrección aplicada
Se cambió la lectura del campo por `map.get('source', '')` tanto en creación, actualización y eliminación de ventas. Así, un documento antiguo sin `source` se trata como venta normal; el control de `direct-category` sigue reservado al administrador principal o al administrador del PDV asignado.

También se actualizó `scripts/validate.mjs` para validar la nueva expresión segura.

## Validación
`npm run validate` se ejecutó correctamente y pasó todos los chequeos incluidos en ese script.

La prueba completa `npm run test:rules` no se pudo ejecutar en este entorno porque las dependencias del proyecto no estaban instaladas y la instalación de npm agotó el tiempo disponible. Ejecutarla localmente después de `npm install`.

## Publicación
No se publicó nada en Firebase ni se modificó la base de datos. Antes de publicar, revisar el resultado de `npm run test:rules` en el equipo local.

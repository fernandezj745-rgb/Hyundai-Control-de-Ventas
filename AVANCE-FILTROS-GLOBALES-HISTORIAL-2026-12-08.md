# Avance: filtros globales del historial de inventario

Fecha: 8 de diciembre de 2026

## Implementado

- Los filtros de categoría y tipo se aplican como condiciones `where` en la consulta de Firestore.
- Los filtros Desde/Hasta se aplican al campo `createdAt` en Firestore. La fecha final usa un límite exclusivo al inicio del día siguiente para incluir todo el día seleccionado en hora local del dispositivo.
- La paginación continúa usando cursores `startAfter` y bloques de 10 documentos, pero ahora recorre el conjunto filtrado en el servidor.
- Se agregó el tipo `Anulación de venta` al selector.
- Se valida que la fecha Desde no sea posterior a Hasta.
- La búsqueda de texto (referencia, PLU, EAN, usuario, PDV, venta y motivo) sigue aplicándose solo a los 10 documentos cargados en la página actual; Firestore no ofrece búsqueda de texto completo nativa con esta implementación.
- Se agregaron siete índices compuestos para las combinaciones de PDV, categoría, tipo y fecha, y se vinculó `firestore.indexes.json` desde `firebase.json`.

## Validación

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 IDs únicos.
- Sintaxis del módulo HTML: correcta.
- Índices Firestore declarados: 7.
- Pruebas de reglas existentes: 34 preparadas, no ejecutadas en Firebase Emulator.

## Pendiente

- Desplegar índices con Firebase CLI y esperar a que estén construidos.
- Probar consultas con datos reales/emulador y roles de administrador principal, administrador PDV y embajador.
- Ejecutar las 34 pruebas de reglas en Firebase Emulator.
- No se ha desplegado Hosting ni reglas a producción.

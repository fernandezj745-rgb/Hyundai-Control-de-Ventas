# Avance: resumen consolidado de PDV móvil

- Se añadió una sección de resumen consolidado dentro de Administración de tiendas.
- Solo el administrador principal puede consultar el resumen global.
- Para cada PDV activo consulta sus metas mensuales y sus ventas filtradas por `pdvId`.
- El total consolidado suma metas y ventas de los PDV activos; cada tienda conserva su tarjeta independiente.
- Cada tarjeta desglosa las ventas y metas de las cuatro categorías.
- Incluye actualización manual del resumen y mensajes de error si Firestore deniega alguna lectura.

## Validación

`node scripts/validate.mjs` pasó: HTML con 211 IDs únicos, sintaxis del módulo, worker, reglas y validaciones existentes.

## Pendiente antes de producción

- Probar consultas globales con Firebase Emulator y reglas desplegadas.
- Confirmar que los documentos de ventas históricos tengan `pdvId` y `date` con formato `YYYY-MM-DD`.
- Verificar resultados contra un cierre mensual real y probar en Android.
- No se publicó Hosting ni se generó APK en este avance.

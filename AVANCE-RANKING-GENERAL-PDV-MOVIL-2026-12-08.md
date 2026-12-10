# Avance — Ranking general de PDV móvil

- Se agregó un ranking general dentro del resumen consolidado de Administración.
- El orden se calcula por cumplimiento de la meta general de cada PDV (ventas totales / suma de las cuatro metas).
- Los empates se resuelven por mayor venta total y luego por nombre.
- Los PDV sin meta configurada se muestran al final con la leyenda “Sin meta configurada”; no se presentan como si tuvieran 0% de avance válido.
- Cada tarjeta muestra puesto, tienda, ciudad, vendido, meta, barra de progreso y faltante.
- Se conservan el detalle individual de cada PDV y el comparativo de las cuatro categorías.

## Validación

`npm run validate` pasó: 211 IDs HTML únicos, sintaxis del módulo correcta y comprobaciones estáticas existentes.

No se ejecutó Firebase Emulator, no se verificaron datos reales de Firestore, no se publicó Hosting y no se generó una APK.

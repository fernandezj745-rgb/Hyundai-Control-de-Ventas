# Avance — Informe de inventario por PDV (8 dic 2026)

## Implementado en `public/index.html`
- Se agregó un panel en Inventario > Consultar existencias para generar un informe por el PDV activo o, para el administrador principal, todos los PDV autorizados.
- Permite acotar las entradas y salidas a un rango de fechas. El rango se aplica a `inventory_movements` con inicio inclusivo y fin exclusivo al día siguiente, en hora local.
- Consulta los movimientos autorizados por bloques de 500 usando cursores de Firestore; no se limita a la página de 10 movimientos del historial.
- Cruza los movimientos del periodo con las existencias actuales del listener `inventory`.
- Presenta un resumen por PDV: referencias, unidades actuales, entradas, salidas y referencias agotadas.
- Presenta detalle por referencia con categoría, existencias actuales, entradas/salidas del periodo y estado.
- Exporta un libro Excel con tres hojas: Filtros, Resumen por PDV y Detalle referencias.
- Al cambiar el PDV activo, invalida el informe previo y exige generarlo nuevamente.

## Criterios de cálculo
- Entradas: suma de cambios positivos registrados en movimientos dentro del periodo.
- Salidas: suma absoluta de cambios negativos registrados en movimientos dentro del periodo.
- Las anulaciones de venta aparecen como entradas porque reponen existencias; los ajustes positivos/negativos también se reflejan según su signo.
- Existencias actuales: saldo vigente de la colección `inventory`, no el saldo histórico al final del rango.
- Referencia agotada: saldo actual igual a cero.

## Límites y validación
- La consulta respeta `scopedCollection` y las reglas Firestore existentes; no amplía los PDV accesibles al usuario.
- El resumen depende de que `inventory` y `inventory_movements` tengan `pdvId`, `catalogId`/`inventoryId` y los campos de movimiento ya usados por la aplicación.
- Se ejecutó `node scripts/validate.mjs`: validación estática aprobada, 197 IDs HTML únicos y sintaxis de módulo correcta.
- No se ejecutó Firebase Emulator, no se probó con datos reales y no se desplegó Hosting ni reglas.

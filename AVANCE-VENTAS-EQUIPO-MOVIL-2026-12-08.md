# Avance: Ventas del Equipo móvil — 8 dic 2026

## Integrado en `public/index.html`
- Nueva entrada de navegación **Ventas equipo** y panel independiente `teamSalesPanel`.
- Indicadores consolidados: total vendido, unidades, número de embajadores y número de registros.
- Filtro por PDV dentro de los datos que ya están disponibles en la sesión, y rango de fechas desde/hasta.
- Agrupación conmutables por embajador, categoría y PDV.
- Tarjetas adaptables al teléfono, con importe, número de ventas y unidades.
- Excluye registros `direct-category` del detalle operativo de ventas para no duplicar registros de ventas.
- Los filtros son de consulta; no modifican documentos ni permisos.

## Validación
`npm run validate` pasó: 189 IDs HTML únicos, sintaxis del módulo, Worker y pruebas correcta; comprobaciones estáticas de reglas y funcionalidades aprobadas.

## Pendiente antes de producción
- Verificar en Firebase Emulator que la consulta de ventas respeta exactamente los PDV asignados en todos los roles.
- Probar con cuentas de administrador principal, administrador de PDV y embajador.
- Confirmar que el filtro de PDV solo muestra los PDV autorizados por las consultas Firestore activas.
- Prueba visual en Android y despliegue explícito.

No se publicó Hosting, reglas ni Worker.

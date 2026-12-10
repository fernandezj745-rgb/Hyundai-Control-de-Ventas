# Mejora — carga directa para administradores de PDV

Fecha: 10 de diciembre de 2026

- El administrador principal conserva la carga directa en cualquier PDV.
- Los usuarios con `role: "pdv_admin"` pueden registrar, modificar y eliminar la carga directa únicamente en un PDV activo asignado a su perfil (`pdvIds`).
- Embajadores y usuarios normales no ven el panel y Firestore también les bloquea crear, modificar o eliminar documentos `direct-category`.
- La carga directa sigue separada de ventas por embajador y mantiene el mismo cálculo mensual y reporte.
- Se actualizó `scripts/validate.mjs` para comprobar el control de interfaz y reglas.

Validación estática: pendiente de ejecutar en este entorno. No se modificó el Worker ni se desplegó Hosting o reglas.

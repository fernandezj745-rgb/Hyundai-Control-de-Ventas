# Administración de usuarios: tarjetas móviles y formulario integrado

- Se reemplazó la tabla ancha de usuarios por tarjetas adaptables a móvil y escritorio.
- Cada tarjeta resume nombre, correo, rol, estado, PDV asignados y PDV principal.
- La edición abre un formulario modal integrado al diseño de Hyundai Control de Ventas.
- El formulario permite modificar nombre visible, rol, PDV asignados y PDV principal.
- El correo queda de solo lectura y el administrador principal no puede editarse desde esta lista.
- Se conserva el flujo administrativo existente `updateManagedUser`, así como activar/desactivar y eliminar cuentas.
- Se ejecutó `node scripts/validate.mjs`: validación estática aprobada, 246 IDs únicos.
- No se ejecutaron pruebas de navegador para esta nueva pantalla ni se desplegó Firebase Hosting, Worker o reglas.

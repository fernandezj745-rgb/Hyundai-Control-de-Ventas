# Mejora: formulario integrado para corregir ventas

- Se reemplazaron los cuadros emergentes `prompt()` usados al editar ventas por un formulario integrado al diseño Hyundai.
- El formulario identifica embajador, fecha, categoría y referencia.
- Permite corregir cantidad y valor unitario sin IVA, y registrar el motivo.
- Conserva la transacción Firestore, auditoría de cambios y ajuste de inventario existentes.
- La referencia y categoría se muestran como datos de identificación y no se pueden cambiar en esta edición para evitar desajustes de inventario entre referencias.
- Cancelar cierra el formulario sin guardar.
- Validación estática ejecutada: `node scripts/validate.mjs` — aprobada (236 IDs únicos).
- No se ejecutaron pruebas del emulador después de este cambio ni se desplegó a Firebase Hosting.

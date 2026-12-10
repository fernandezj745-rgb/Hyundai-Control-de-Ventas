# Cambio: ocultar carga directa a usuarios no administradores

Fecha: 2026-12-10

- El panel `directLoadPanel` inicia oculto en el HTML.
- `renderDirectLoadInputs()` muestra el panel únicamente cuando `isPrincipalAdmin` es verdadero.
- Para cualquier otro rol, el panel completo permanece oculto; ya no basta con deshabilitar los campos.
- Para el administrador principal se mantienen el selector de categoría, el valor vendido y el guardado existente.
- No se modificaron Firestore Rules, Cloudflare Worker, estructura de ventas, metas, inventario ni reportes.
- Se conserva el inicio del administrador principal en Éxito Las Flores y el selector para cambiar entre PDV.

Validación ejecutada: `npm run validate` — todas las comprobaciones finalizaron correctamente.

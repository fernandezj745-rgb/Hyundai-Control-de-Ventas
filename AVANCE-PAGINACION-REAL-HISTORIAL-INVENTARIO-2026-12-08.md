# Avance: paginación real del historial de inventario

Fecha: 8 de diciembre de 2026

## Cambio implementado

- Se sustituyó la carga fija de los últimos 100 movimientos por consultas paginadas a Firestore con `orderBy(createdAt, desc)`, `startAfter(snapshot)` y `limit(10)`.
- Se añadieron cursores por página para avanzar y retroceder sin descargar todo el historial.
- Se reinicia el cursor al cambiar de PDV o al cambiar filtros de categoría/tipo.
- Se evita que una respuesta antigua sobrescriba la página activa cuando se cancela/cambia el listener del PDV.
- La pantalla informa cuántos movimientos contiene la página y aclara el alcance de los filtros.

## Alcance y limitaciones actuales

- La paginación recorre el historial completo autorizado por las reglas y el alcance de PDV, no solo los primeros 100 registros.
- La búsqueda de texto y los filtros visuales de categoría, tipo y fechas se aplican a los 10 documentos cargados en la página actual. No se afirma que filtren globalmente todo Firestore.
- No se muestra un total global de páginas porque la consulta usa cursores y no realiza un `count()` costoso.
- La consulta requiere que los documentos de movimientos tengan `createdAt`, como ocurre en las escrituras actuales. Los documentos históricos sin ese campo no aparecerán en esta consulta ordenada.

## Verificación

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 IDs únicos; sintaxis del módulo correcta.
- Worker y pruebas: sintaxis correcta.
- 34 pruebas de reglas siguen preparadas; no ejecutadas en Firebase Emulator en este entorno.
- No se desplegó a Firebase Hosting ni se modificaron datos de producción.

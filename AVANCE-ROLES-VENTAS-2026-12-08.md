# Avance — permisos de edición y eliminación de ventas

Fecha: 8 de diciembre de 2026

## Hallazgo

La interfaz considera administrador tanto al administrador principal como al administrador de PDV (`pdv_admin`), por lo que mostraba acciones de edición y eliminación a ambos. Las reglas de Firestore, en cambio, solo autorizaban al administrador principal o al propietario de la venta. Además, el archivo de pruebas contenía expectativas contradictorias para el administrador de PDV.

## Ajuste aplicado

- Administrador principal: puede editar y eliminar ventas de todos los PDV.
- Administrador de PDV: puede editar y eliminar ventas dentro de los PDV que tiene asignados.
- Embajador: puede editar y eliminar únicamente sus propias ventas.
- La edición conserva la restricción de campos permitidos y no permite cambiar propietario, fecha, categoría, referencia o PDV.
- Se corrigieron las pruebas contradictorias y la prueba de edición propia para enviar el conjunto de campos que las reglas realmente exigen.

## Validación

- `node scripts/validate.mjs`: aprobado.
- HTML: 189 IDs únicos; sintaxis de módulo correcta.
- Reglas y pruebas: comprobación estática aprobada; 28 pruebas preparadas.
- Firebase Emulator: pendiente. No se pudo instalar el conjunto de dependencias en este entorno (no hay `package-lock.json` y `npm install` agotó el tiempo disponible).
- No se ha desplegado a Firebase Hosting ni a producción.

## Próximo paso

Instalar dependencias en un entorno con acceso a npm y ejecutar:

```bash
npm install
npm run test:rules
```

Revisar cualquier fallo del emulador antes de publicar reglas.

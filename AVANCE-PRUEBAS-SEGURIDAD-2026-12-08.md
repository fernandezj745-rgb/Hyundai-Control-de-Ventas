# Avance — pruebas de seguridad

Fecha: 8 de diciembre de 2026

## Cambios realizados

- Se revisaron las pruebas de reglas frente a las reglas reales de Firestore.
- Se corrigió el fixture de venta para incluir `quantity`, `amountNet` y `unitPriceNet`, campos exigidos para la edición por el propietario.
- Se corrigieron expectativas contradictorias: el administrador de PDV no puede editar ni eliminar ventas de otro embajador, incluso si pertenecen a un PDV asignado. El administrador principal conserva la capacidad de gestionar ventas de cualquier PDV.
- Se añadió una prueba explícita del administrador principal para editar ventas de PDV distintos y eliminar una venta de otro PDV.
- Se actualizaron las pruebas de edición del embajador para enviar únicamente campos permitidos y el `updatedBy` correspondiente.

## Validación

`node scripts/validate.mjs` pasó correctamente:
- 189 IDs HTML únicos.
- Sintaxis del módulo JavaScript de la interfaz correcta.
- Sintaxis del Worker y del archivo de pruebas correcta.
- 29 casos de prueba de reglas detectados y configurados.

## Pendiente

Las pruebas de reglas todavía no se ejecutaron en Firebase Emulator. Se intentó instalar las dependencias con `npm install --ignore-scripts --no-audit --no-fund`, pero la instalación excedió el tiempo disponible. No se desplegaron reglas ni código a producción.

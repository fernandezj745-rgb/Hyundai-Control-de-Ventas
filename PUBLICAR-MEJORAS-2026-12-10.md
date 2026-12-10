# Publicación — Hyundai Control de Ventas

## Qué incluye esta entrega

- Proyecto completo Multi-PDV basado en `Hyundai-Control-de-Ventas-ACTUALIZADO-2026-12-10.zip`.
- Carga directa visible para el administrador principal y para administradores `pdv_admin` únicamente en sus PDV activos asignados.
- Los usuarios normales/embajadores no ven el módulo y Firestore también bloquea las operaciones `direct-category` para ellos.
- Se conserva Éxito Las Flores como PDV inicial del administrador principal y el selector para cambiar manualmente a otros PDV.
- Se incluye una copia intacta del `public/index.html` anterior a este cambio.

## Archivos que cambiaron

- `public/index.html`
- `firestore/firestore.rules`
- `scripts/validate.mjs`
- `README.md` y nota de avance

No se modificó `cloudflare/worker.js`, ni se cambió el esquema de datos de ventas, metas, inventario o reportes.

## Validación realizada

`node scripts/validate.mjs` terminó correctamente y comprobó sintaxis del HTML/Worker/pruebas, IDs únicos y presencia de los controles de carga directa por rol. Las pruebas del emulador de Firestore no se ejecutaron en este entorno. Antes de publicar reglas, se recomienda ejecutar `npm install` y `npm run test:rules` en el proyecto.

## Publicación

Desde la carpeta `Proyecto`, después de instalar dependencias y comprobar que las pruebas del emulador pasan:

```bash
firebase deploy --only hosting,firestore:rules
```

Este comando publica la aplicación y las reglas necesarias para que el administrador de PDV pueda usar la carga directa dentro de sus tiendas asignadas. No despliega el Worker.

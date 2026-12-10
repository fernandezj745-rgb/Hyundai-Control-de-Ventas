# Publicar corrección de cierre diario y WhatsApp

## Qué se corrigió

- El cierre diario se guarda primero en Firestore. Si Firebase no confirma el guardado, no se intenta abrir WhatsApp.
- En Android/iPhone se usa el menú nativo `navigator.share` para que el usuario elija WhatsApp, evitando navegar directamente al esquema `whatsapp://` dentro del WebView.
- Si el menú nativo no está disponible, se usa un enlace HTTPS como alternativa.
- En computador se abre WhatsApp Web mediante HTTPS.
- El historial conserva la vigencia de 7 días y el reporte guardado no depende de que WhatsApp termine de abrirse.

## Validación realizada

Se ejecutó `node scripts/validate.mjs` y terminó correctamente. La validación confirma sintaxis, IDs únicos, estructura de cierre, guardado previo en Firebase y presencia de la estrategia de compartir nativa/HTTPS.

Las pruebas automatizadas del emulador de Firestore no se ejecutaron en este entorno porque el paquete no tiene `node_modules` instalado. No se afirma que el flujo haya sido probado en un teléfono físico; después de publicar, se debe hacer una prueba real desde Android.

## Publicación

1. Extrae el ZIP.
2. Abre CMD dentro de la carpeta `Hyundai-Control-de-Ventas` (la que contiene `firebase.json`).
3. Ejecuta:

```bash
npm install
firebase use seguimiento-de-ventas-1f818
firebase deploy --only hosting
```

Este despliegue publica la interfaz web. No cambia las reglas de Firestore ni despliega el Worker de Cloudflare.

## Prueba después de publicar

1. Abre la aplicación en Android y espera a que termine la sincronización.
2. Genera el cierre diario y pulsa **Compartir por WhatsApp**.
3. Android debe mostrar el menú de compartir; selecciona WhatsApp.
4. En otra pestaña de la aplicación, consulta el historial y confirma que el reporte quedó guardado.

Si Android no muestra WhatsApp en el menú, comprueba que WhatsApp esté instalado y habilitado. El cierre debe permanecer guardado aunque se cancele el menú de compartir.

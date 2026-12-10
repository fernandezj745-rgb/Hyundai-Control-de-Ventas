# Integración Android y WhatsApp nativo

- El proyecto Android está en `android/` y empaqueta una copia idéntica de `public/index.html` en `android/app/src/main/assets/index.html`.
- La APK abre el sitio Firebase Hosting `https://seguimiento-de-ventas-1f818.web.app/` para mantener autenticación y sincronización web en un origen HTTPS.
- El puente `AndroidShare.shareText(text)` abre `Intent.ACTION_SEND` de Android. La interfaz primero guarda el cierre en Firestore y después invoca el puente; no navega a `whatsapp://`.
- Si el puente no existe (navegador normal), se conserva `navigator.share` y el respaldo HTTPS de WhatsApp.
- La APK de prueba usa `applicationId` `com.hyundai.controlventas.prueba`, por lo que instala separada de la aplicación original.

## Compilar

El workflow raíz `.github/workflows/build-apk.yml` compila con GitHub Actions al hacer push de los archivos indicados o manualmente desde Actions. El artefacto se llama `Hyundai-Control-de-Ventas-APK`.

## Antes de instalar

La APK abre la versión que esté publicada en Firebase Hosting. Primero debe publicarse el contenido de `public/` de este proyecto en el hosting correcto. Esta entrega no publica Hosting, no cambia Firestore, no modifica datos ni despliega el Worker.

## Validación pendiente

La validación estática del proyecto y la integridad SHA-256 se ejecutan localmente. La compilación Android debe confirmarse en GitHub Actions y el selector de compartir debe probarse en un teléfono Android real con WhatsApp instalado.

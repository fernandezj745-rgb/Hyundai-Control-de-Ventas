# Hyundai Control de Ventas – APK Android con compartir nativo

Este proyecto contiene la versión web actual dentro de `app/src/main/assets/index.html` y un contenedor Android WebView con un puente nativo para compartir texto.

## Corrección de WhatsApp

1. El botón de cierre diario guarda primero el reporte en Firestore mediante el flujo existente.
2. En el APK, la página llama `AndroidShare.shareText(...)`.
3. Android abre el selector del sistema mediante `Intent.ACTION_SEND`.
4. El usuario selecciona WhatsApp. No se navega a `whatsapp://` ni se fuerza WhatsApp Web.
5. Si el usuario cancela, el reporte sigue guardado en el historial.

## Compilar APK desde GitHub

1. Sube el contenido de esta carpeta al repositorio Android que usarás para el APK (mantén la carpeta `.github`).
2. En GitHub abre **Actions**.
3. Ejecuta **Construir APK Hyundai Control de Ventas** con **Run workflow**, o haz un push de cambios.
4. Abre la ejecución terminada y descarga el artefacto `Hyundai-Control-de-Ventas-APK`.
5. Dentro del ZIP descargado está `app-debug.apk` para instalar y probar.

Este APK se identifica como una instalación de prueba independiente (`com.hyundai.controlventas.prueba`) para que puedas probarlo sin borrar ni reemplazar la aplicación que ya tienes. Cuando confirmemos que WhatsApp funciona, integramos el mismo puente en el APK de producción y lo firmamos con la clave original; no desinstales tu aplicación actual durante esta prueba.

## Importante

- Este paquete compila la versión Android local que contiene el HTML incluido. Si luego actualizas la interfaz alojada en Firebase Hosting, también debes copiar el nuevo `public/index.html` a `app/src/main/assets/index.html` y volver a compilar el APK.
- No modifica Firestore Rules, índices, Cloudflare Worker ni datos.

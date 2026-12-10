# Despliegue del Worker administrativo

Este paquete contiene el Worker preparado para generar contraseñas temporales aleatorias de exactamente 12 caracteres. El cambio obligatorio al primer inicio de sesión se conserva mediante el custom claim `mustChangePassword`.

## Antes de desplegar

1. Entra a la carpeta `Proyecto/cloudflare`.
2. Inicia sesión con tu cuenta de Cloudflare si aún no lo has hecho:

   ```bash
   npx wrangler login
   ```

3. Comprueba que en el Worker `hyundai-admin-users` siguen configurados los secretos requeridos en el panel de Cloudflare:
   - `GOOGLE_SERVICE_ACCOUNT_JSON`
   - `FIREBASE_API_KEY`
   - `FIREBASE_PROJECT_ID`
   - `ADMIN_EMAIL`

   No pegues esos secretos en el chat ni los incluyas en archivos compartidos.

## Publicar únicamente el Worker

Desde `Proyecto/cloudflare` ejecuta:

```bash
npx wrangler deploy
```

El archivo `wrangler.toml` conserva el nombre `hyundai-admin-users` y el cron `17 4 * * *`. No despliega Firebase Hosting ni modifica reglas de Firestore.

## Comprobación

1. Abre la aplicación y crea una cuenta de prueba con un correo que controles.
2. Confirma que la ventana muestre una contraseña de exactamente 12 caracteres.
3. Comprueba que incluya mayúscula, minúscula, número y símbolo.
4. Inicia sesión con esa contraseña y confirma que la aplicación obligue a cambiarla.

No vuelvas a crear el usuario que ya quedó registrado. Para ese usuario, usa el restablecimiento por correo.

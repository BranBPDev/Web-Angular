[Volver al índice](../README.md)

---

# Despliegue

Cómo se publica la web y la API.

---

## Componentes

| Elemento | Detalle |
|---|---|
| Dominio | `branbp.com` en Cloudflare. Los registros A y CNAME de GitHub Pages están en modo "DNS only" |
| Web | GitHub Pages con origen "GitHub Actions" (`.github/workflows/deploy.yml`). `public/CNAME` contiene `branbp.com` |
| API | Worker de Cloudflare en `api.branbp.com` (`.github/workflows/deploy-api.yml`). Ver [Autenticación](autenticacion.md) |
| Correo entrante | `admin@branbp.com`, reenviado con Cloudflare Email Routing |
| Correo saliente | Resend |

---

## Proceso de compilación

- Cada `push` a `main` lanza el workflow correspondiente según los archivos modificados.
- El workflow de la API pone la base de datos al día (migraciones y datos iniciales) antes de publicar el Worker.
- El CSS se minifica en la compilación de producción.
- El workflow copia `index.html` como `404.html` para que las rutas de Angular no fallen al recargar.
- Los cambios solo en `docs/`, `api/`, `testing/` o archivos `.md` no vuelven a desplegar la web.

---

## Workflows

| Workflow | Cuándo se ejecuta | Qué hace |
|---|---|---|
| `deploy.yml` | Cambios en la web | Compila Angular y publica en GitHub Pages |
| `deploy-api.yml` | Cambios en `api/` | Migra la base de datos y publica el Worker |
| `set-role.yml` | A mano (Run workflow) | Cambia el rol de un usuario (`admin` o `user`) |

Secretos de la API: `NEON_DATABASE_URL`, `JWT_SECRET`, `RESEND_API_KEY` y `GOOGLE_CLIENT_ID`. No hay claves de servicios de IA: el análisis
de documentos es propio y se hace en el navegador.

La API usa además un almacén de archivos (Cloudflare R2, bucket `branbp-files`), que es opcional en el despliegue. Ver [Documentos y datos](documentos-ia.md).

La publicación en GitHub Pages se reintenta una vez si la cola de GitHub se atasca. Mientras se despliega, la web sigue sirviendo la versión anterior.

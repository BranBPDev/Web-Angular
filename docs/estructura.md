[Volver al índice](../README.md)

---

# Estructura del proyecto

Organización de carpetas, capas y reglas de código.

**Contenido:** [Vista general](#vista-general) · [Capas](#capas) · [Reglas de código](#reglas-de-código)

---

## Vista general

```text
.github/workflows/         deploy.yml (web) · deploy-api.yml (API) · set-role.yml (cambiar rol)
api/                       API (Cloudflare Worker, TypeScript)
  src/config/                variables de entorno, parámetros de seguridad y propietario de la web
  src/core/                  router (con parámetros), CORS, errores HTTP, autenticación y autorización
  src/controllers/           capa HTTP
  src/managers/              lógica de negocio
  src/daos/                  acceso a datos
  src/models/                entidades
  src/db/                    conexión a Neon, migraciones (migrations/) y datos iniciales (seeds/)
  src/cli/                   comandos: migrate y set-role
  src/utils/                 utilidades genéricas
ai/                        entrenamiento y pruebas del analizador de documentos (ver docs/ia-propia.md)
docs/                      documentación (el índice está en README.md)
public/                    favicon.ico, logo.png, projects/, experience/ y documents/
src/
  index.html                 único HTML con <html>, <head> y <body>
  styles.css                 único archivo de estilos
  app/
    ai/                      analizador propio de documentos (lector de PDF, modelo y montaje de datos)
    config/                  constantes, URL de la API y menú del perfil
    models/                  tipos de datos
    utils/                   utilidades genéricas
    validators/              validadores de formularios
    http/                    cliente HTTP e interceptor del token
    daos/                    acceso a la API
    managers/                estado y lógica de la aplicación
    guards/                  protección de rutas
    layouts/                 estructura común de páginas (cabecera, migas, contenido, pie)
    components/              piezas reutilizables, cada una con su .ts y su .html
      layout/                  header, user-menu, breadcrumbs, footer
      ui/                      icon, badge, panel, hero, info-item, info-card, section-header, remote-state, piece, puzzle
      form/                    form-field
      auth/                    auth-card
      landing/                 landing-hero, landing-cards, landing-banner
      assistant/               assistant (botón circular y chat)
      profile/                 projects-carousel, project-card, experience-section, education-section, languages-section, profile-sidebar
      projects/                project-list
      experience/              experience-list, experience-item
      education/               education-list, education-item
      languages/               language-list, language-card
      documents/               document-list, document-card
      account/                 account-profile, account-files, account-outreach, account-password
    pages/                   home, profile (shell, overview, projects, experience, education, languages, documents), account, admin, login, register, verify
    app.routes.ts            todas las rutas
testing/                   panel de automatización local (no se sube a GitHub)
```

---

## Capas

| Capa | Frontend (`src/app`) | API (`api/src`) |
|---|---|---|
| Presentación | `pages/`, `components/`, `layouts/` | `controllers/` |
| Lógica | `managers/` | `managers/` |
| Acceso a datos | `daos/` + `http/` | `daos/` + `db/` |
| Transversal | `utils/`, `validators/`, `guards/`, `config/`, `models/` | `utils/`, `core/`, `config/`, `models/` |

Flujo en el frontend: página, manager, dao, cliente HTTP.
Flujo en la API: controller, manager, dao.
Cada capa solo conoce a la inmediatamente inferior.

---

## Reglas de código

| Regla | Detalle |
|---|---|
| Separación | HTML en `.html`, lógica en `.ts` y estilos solo en `styles.css`. Sin `<style>`, `style=""` ni `<script>` en las plantillas |
| Etiquetas | Todo son `div`. Solo se usan otras cuando es imprescindible: `a`, `button`, `form`, `label`, `input`, `img`, `svg`, `iframe`, `router-outlet` y los componentes propios |
| Componentes | Cada pieza (cabecera, pie, sección, campo, tarjeta) es un componente. Las páginas solo los montan |
| Layout | Cabecera, migas de pan y pie se definen una sola vez en `layouts/main-layout` y se aplican por ruta |
| Datos | El contenido vive en la base de datos y se maneja con modelos y DAOs. No hay archivos SQL: la estructura y los datos iniciales son código |
| Registros | Lo que se elige por tipo (secciones de inicio, secciones de perfil, iconos) se resuelve con un registro (`Record<Tipo, Componente>`), no con condicionales |
| Constantes | Parámetros de seguridad en `api/src/config/security.ts`; constantes del frontend en `app/config/` |
| Reutilización | Lo repetido se extrae a `utils/` o a un componente (`AsyncAction`, `Countdown`, `RemoteList`, `RepeatingTimer`, `FormField`, `RemoteState`, `InfoCard`, `CodeManager`) |

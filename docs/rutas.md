[Volver al índice](../README.md)

---

# Rutas de la web

Mapa de URL y convención para añadir páginas nuevas. Todas se declaran en `src/app/app.routes.ts`.

**Contenido:** [Mapa de rutas](#mapa-de-rutas) · [Convención](#convención) · [Añadir una página](#añadir-una-página)

---

## Mapa de rutas

| URL | Página | Acceso | Cabecera y pie | Migas de pan |
|---|---|---|---|---|
| `/` | Inicio de la plataforma | Público | Sí | No (es la página padre) |
| `/profile?u=<usuario>` | Perfil de un usuario | Público | Sí | Inicio > usuario |
| `/profile/projects?u=<usuario>` | Sus proyectos | Público | Sí | Inicio > usuario > Proyectos |
| `/profile/experience?u=<usuario>` | Su experiencia | Público | Sí | Inicio > usuario > Experiencia |
| `/profile/education?u=<usuario>` | Su formación | Público | Sí | Inicio > usuario > Formación |
| `/profile/languages?u=<usuario>` | Sus idiomas | Público | Sí | Inicio > usuario > Idiomas |
| `/profile/documents?u=<usuario>` | Sus documentos | Público | Sí | Inicio > usuario > Documentos |
| `/account` | Mi cuenta | Con sesión | Sí | Inicio > Mi cuenta |
| `/admin` | Administración | Administrador | Sí | Inicio > Administración |
| `/login` | Iniciar sesión | Sin sesión | No | No |
| `/register` | Crear cuenta | Sin sesión | No | No |
| `/verify` | Verificar correo (`?email=`) | Sin sesión | No | No |

El usuario de un perfil se indica con el parámetro `u`: es la misma página para todos, adaptada a cada usuario. Las direcciones antiguas
(`/u/usuario`) redirigen a la nueva. Las rutas que no existen redirigen a `/`.

---

## Convención

La URL refleja la jerarquía de la página.

| Caso | URL |
|---|---|
| Página nueva `x` | `/x` |
| Subpágina de `x` | `/x/loQueSea` |
| Sub-subpágina | `/x/loQueSea/otra` |

Las subpáginas se declaran como `children` de la ruta `x`.

---

## Añadir una página

1. Crear la página en `src/app/pages/<nombre>/`.
2. Añadir su ruta como hija de la ruta con `MainLayout`, con `data: { breadcrumb: 'Etiqueta' }`.
3. Si debe aparecer en la cabecera, añadir su línea en `src/app/config/nav.config.ts`.

La cabecera, el pie y las migas de pan se aplican solos. Ver [Navegación](navegacion.md).

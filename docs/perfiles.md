[Volver al índice](../README.md)

---

# Perfiles

Cada usuario tiene un perfil público con dirección propia y con su propio contenido.

**Contenido:** [Dirección propia](#dirección-propia) · [Qué contiene un perfil](#qué-contiene-un-perfil) · [Páginas de un perfil](#páginas-de-un-perfil) · [Secciones de la página principal](#secciones-de-la-página-principal) · [Propietario de la web](#propietario-de-la-web) · [Imágenes](#imágenes) · [Cambiar el contenido](#cambiar-el-contenido)

---

## Dirección propia

Cada usuario tiene un `slug` único, que se genera al registrarse a partir de su nombre o de su correo, y su perfil está en
`/u/<slug>`. Se muestra en `/account` y en el menú de usuario (Mi perfil).

Solo son visibles los perfiles de usuarios con el correo verificado. Si la dirección no existe, se muestra un aviso.

---

## Qué contiene un perfil

| Contenido | Tabla | Modelo |
|---|---|---|
| Proyectos | `projects` | `Project` |
| Experiencia laboral | `experiences` | `Experience` |
| Idiomas | `languages` | `Language` |
| Documentos (currículum…) | `document_blocks` | `DocumentBlock` |
| Secciones de la página principal | `profile_sections` | `ProfileSectionType` |

Todo se pide con una sola llamada: `GET /api/profiles/<slug>`.

---

## Páginas de un perfil

| Página | Contenido |
|---|---|
| `/u/<slug>` | Las secciones activas de `profile_sections`, como piezas del puzle y en su orden |
| `/u/<slug>/projects` | Proyectos, una tarjeta por fila |
| `/u/<slug>/experience` | Experiencia laboral |
| `/u/<slug>/languages` | Idiomas |
| `/u/<slug>/documents` | Documentos: ver, descargar e imprimir |

La cabecera solo enlaza a las páginas para las que el perfil tiene datos.

---

## Secciones de la página principal

Cada tipo de sección es un componente registrado en `src/app/pages/profile/profile-sections.ts`:

| Tipo | Componente |
|---|---|
| `projects` | `app-projects-carousel` (carrusel circular de tres tarjetas, con avance automático) |
| `experience` | `app-experience-section` (descripción a un lado e imagen al otro, alternando) |
| `languages` | `app-languages-section` (tarjetas con el idioma y su nivel) |

Activar, desactivar o reordenar una sección es cambiar su fila en `profile_sections`. Un usuario sin secciones muestra el
aviso "Este perfil todavía no tiene contenido".

---

## Propietario de la web

Los datos iniciales (proyectos, experiencia, idiomas, documentos y secciones) se asignan al propietario: el usuario con el
correo de `api/src/config/owner.ts` o, si no existe, el primer administrador. Su dirección es la de esa misma
configuración (`bran`). Los demás usuarios empiezan sin contenido.

El contenido que existía antes de que hubiera perfiles pasa a ser del propietario de forma automática.

---

## Imágenes

Las imágenes se guardan en `public/` y se enlazan desde la base de datos con una ruta que empieza por `/`.
Se preparan al tamaño exacto de su contenedor, para que no haga falta recortarlas con CSS.

| Carpeta | Uso | Tamaño |
|---|---|---|
| `public/projects/` | Capturas de los proyectos | 1280 x 720 px (16:9), JPG |
| `public/experience/` | Imagen de cada experiencia | 960 x 720 px (4:3), JPG |
| `public/documents/` | Archivos (PDF) | — |

---

## Cambiar el contenido

Hasta que exista el CMS o la IA que lo monta, el contenido se cambia en código:

| Quiero | Cómo |
|---|---|
| Datos iniciales | `api/src/db/seeds/content.data.ts` (solo se insertan donde no hay nada) |
| Modificar datos ya existentes | Una migración de datos nueva en `api/src/db/migrations/` que use los DAOs (ejemplo: `M007ExperienceOrder`) |
| Un tipo de sección nuevo | Ver [Visión](vision.md), puntos de extensión |

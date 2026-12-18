[Volver al índice](../README.md)

---

# Perfiles

Cada usuario tiene un perfil público con dirección propia y con su propio contenido.

**Contenido:** [Dirección propia](#dirección-propia) · [Qué contiene un perfil](#qué-contiene-un-perfil) · [De dónde salen los datos](#de-dónde-salen-los-datos) · [Páginas de un perfil](#páginas-de-un-perfil) · [Secciones de la página principal](#secciones-de-la-página-principal) · [Idiomas](#idiomas) · [Imágenes de las experiencias](#imágenes-de-las-experiencias) · [Propietario de la web](#propietario-de-la-web) · [Imágenes propias](#imágenes-propias)

---

## Dirección propia

Cada usuario tiene un `slug` único, que se genera al registrarse a partir de su nombre o de su correo, y su perfil está en
`/profile?u=<slug>`. Se muestra en `/account` y en el menú de usuario (Mi perfil).

Solo son visibles los perfiles de usuarios con el correo verificado. Si la dirección no existe, se muestra un aviso.

---

## Qué contiene un perfil

| Contenido | Tabla | Modelo |
|---|---|---|
| Proyectos | `projects` | `Project` |
| Experiencia laboral | `experiences` | `Experience` |
| Formación | `education` | `Education` |
| Idiomas | `languages` | `Language` |
| Documentos (currículum, títulos…) | `document_blocks` + `user_files` | `DocumentBlock` |
| Secciones de la página principal | `profile_sections` | `ProfileSectionType` |

Todo se pide con una sola llamada: `GET /api/profiles/<slug>`.

---

## De dónde salen los datos

| Origen | Cómo |
|---|---|
| Documentos del usuario | El usuario sube su currículum o sus títulos en `/account` y el analizador propio rellena experiencia, formación e idiomas. Ver [Documentos y datos](documentos-ia.md) |
| Propietario de la web | Datos iniciales del código (`db/seeds`) |
| A mano | Mediante migraciones de datos, hasta que exista el CMS |

Los datos que genera un documento se guardan con la referencia a ese documento. Si se vuelve a analizar o se elimina, se
sustituyen o se borran solo esos datos; lo que el usuario tenía de otra forma no se toca.

---

## Páginas de un perfil

| Página | Contenido |
|---|---|
| `/profile?u=<slug>` | Las secciones activas de `profile_sections`, como piezas del puzle y en su orden |
| `/profile/projects?u=<slug>` | Proyectos, una tarjeta por fila |
| `/profile/experience?u=<slug>` | Experiencia laboral |
| `/profile/education?u=<slug>` | Formación |
| `/profile/languages?u=<slug>` | Idiomas |
| `/profile/documents?u=<slug>` | Documentos: ver, descargar e imprimir |

El menú lateral del perfil solo enlaza a las páginas para las que tiene datos. La cabecera de la web no cambia.

---

## Secciones de la página principal

Cada tipo de sección es un componente registrado en `src/app/pages/profile/profile-sections.ts`. El orden por defecto es
proyectos, experiencia, formación e idiomas.

| Tipo | Componente | Presentación |
|---|---|---|
| `projects` | `app-projects-carousel` | Carrusel circular de tres tarjetas, con avance automático |
| `experience` | `app-experience-section` | Descripción a un lado e imagen al otro, alternando, en orden cronológico |
| `education` | `app-education-section` | Tarjetas con el título, el centro y el periodo |
| `languages` | `app-languages-section` | Gráfico circular por idioma |

Activar, desactivar o reordenar una sección es cambiar su fila en `profile_sections`. Un usuario sin secciones muestra el
aviso "Este perfil todavía no tiene contenido".

---

## Idiomas

Cada idioma se dibuja con un círculo de progreso. El relleno es el nivel (de 0 a 100) y el color depende de la franja:

| Nivel | Franja | Color |
|---|---|---|
| Menos de 34 | Bajo | Rojo |
| 34 a 66 | Medio | Ámbar |
| 67 a 99 | Alto | Verde azulado (color principal) |
| 100 | Máximo | Verde |

El círculo se rellena con una animación cuando la tarjeta entra en pantalla. El nivel numérico se calcula a partir del texto
del nivel (`Nativo`, `B1`, `CELGA C4`…) con `levelToProficiency`, en `api/src/utils/languageLevel.ts`:

| Texto | Valor |
|---|---|
| Nativo, C2, CELGA 4 (el nivel más alto del CELGA) | 100 |
| C1 | 95 |
| B2, CELGA 3 | 85 |
| B1, CELGA 2 | 70 |
| A2, CELGA 1 | 45 |
| A1 | 20 |

La escala está en una tabla en `api/src/utils/languageLevel.ts`: se ajusta en un solo sitio.

---

## Imágenes de las experiencias

Cada experiencia puede llevar una imagen. Cuando los datos salen de un documento, el sistema busca una imagen de la empresa:

1. La búsqueda se hace solo en Wikimedia Commons, que únicamente aloja contenido con licencia libre.
2. Se aceptan solo licencias libres (dominio público, CC0 y Creative Commons con atribución) y se descartan las imágenes
   marcadas como marca registrada.
3. Se comprueba que el nombre del archivo corresponde a la empresa.
4. Se guardan la autoría y la licencia, y se muestran bajo la imagen.
5. Si no hay ninguna imagen adecuada, se muestra un gráfico propio con las iniciales de la empresa, que no es de nadie.

---

## Propietario de la web

Los datos iniciales se asignan al propietario: el usuario con el correo de `api/src/config/owner.ts` o, si no existe, el primer
administrador. Su dirección es la de esa misma configuración (`bran`). Los demás usuarios empiezan sin contenido.

El contenido que existía antes de que hubiera perfiles pasa a ser del propietario de forma automática.

---

## Imágenes propias

Las imágenes del propietario se guardan en `public/` y se enlazan desde la base de datos con una ruta que empieza por `/`. Se
preparan al tamaño exacto de su contenedor, para que no haga falta recortarlas con CSS.

| Carpeta | Uso | Tamaño |
|---|---|---|
| `public/projects/` | Capturas de los proyectos | 1280 x 720 px (16:9), JPG |
| `public/experience/` | Imagen de cada experiencia | 960 x 720 px (4:3), JPG |
| `public/documents/` | Archivos del propietario (PDF) | — |

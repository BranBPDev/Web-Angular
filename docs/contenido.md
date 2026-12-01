[Volver al índice](../README.md)

---

# Contenido

Proyectos, experiencia laboral y documentos: datos en la base de datos, imágenes y componentes que los muestran.

**Contenido:** [Origen de los datos](#origen-de-los-datos) · [Proyectos](#proyectos) · [Experiencia laboral](#experiencia-laboral) · [Documentos](#documentos) · [Cambiar el contenido](#cambiar-el-contenido) · [Imágenes](#imágenes)

---

## Origen de los datos

El contenido vive en Neon y se sirve por la API. Se carga una sola vez y se comparte entre la portada y las páginas.

| Contenido | Tabla | Endpoint | Páginas |
|---|---|---|---|
| Proyectos | `projects` | `GET /api/projects` | Carrusel de la portada y `/projects` |
| Experiencia laboral | `experiences` | `GET /api/experience` | Sección de la portada y `/experience` |
| Documentos | `document_blocks` | `GET /api/documents` | `/documents` |

Solo se devuelven las filas visibles, ordenadas por `position`.

---

## Proyectos

Cada proyecto tiene nombre, enlace, imagen y tipo (`web` o `repo`). El tipo decide el texto del botón:
"Visitar web" o "Ver repositorio".

- En el carrusel la tarjeta es vertical: imagen arriba, título y botón.
- En `/projects` cada tarjeta ocupa todo el ancho: imagen a un lado y datos al otro.

---

## Experiencia laboral

Se muestra en orden cronológico, de la más antigua a la más reciente. Cada experiencia alterna el lado de la imagen.

| Parte | Presentación |
|---|---|
| Título (sitio o empresa) | Centrado, encima de la descripción |
| Puesto y localidad | Centrado, bajo el título |
| Fechas de inicio y fin | Alineadas a la derecha. Sin fecha de fin se muestra "Actualidad" |
| Descripción | Justificada |

La precisión de las fechas (`year` o `month`) decide si se muestra solo el año o también el mes.

---

## Documentos

Componente `app-document-list`: una lista de bloques en orden. Cada bloque es un título (`heading`) o un archivo (`file`).

Un archivo se muestra con `app-document-card`:

| Elemento | Función |
|---|---|
| Ver | Abre el archivo en otra pestaña, con el visor del navegador |
| Descargar | Descarga el archivo con su nombre |
| Imprimir | Imprime sin salir de la página |
| Vista previa | PDF incrustado en la propia página (se oculta en pantallas pequeñas; allí se usa Ver) |

Los archivos se guardan en `public/documents/`. De momento solo está el currículum.

---

## Cambiar el contenido

Hasta que exista el CMS, el contenido se cambia en código:

| Quiero | Cómo |
|---|---|
| Datos iniciales de una web nueva | `api/src/db/seeds/content.data.ts` (solo se insertan en tablas vacías) |
| Modificar datos ya existentes | Una migración de datos nueva en `api/src/db/migrations/` que use los DAOs (ejemplo: `M007ExperienceOrder`) |
| Un tipo de dato nuevo | Un modelo en `models/`, su DAO en `daos/` y una migración que cree la tabla |

---

## Imágenes

Las imágenes se guardan en `public/` y se enlazan desde la base de datos con una ruta que empieza por `/`.
Se preparan al tamaño exacto del contenedor, para que no haga falta recortarlas con CSS.

| Carpeta | Uso | Tamaño |
|---|---|---|
| `public/projects/` | Capturas de los proyectos | 1280 x 720 px (16:9), JPG |
| `public/experience/` | Imagen de cada experiencia | 960 x 720 px (4:3), JPG |

Para sustituir una imagen, se guarda una nueva con el mismo nombre y las proporciones del contenedor.

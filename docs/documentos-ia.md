[Volver al índice](../README.md)

---

# Documentos y datos

El usuario sube su currículum o sus títulos, el analizador propio rellena su perfil y los datos quedan guardados en la base de datos.

**Contenido:** [Flujo](#flujo) · [Dónde se guarda cada cosa](#dónde-se-guarda-cada-cosa) · [Privacidad](#privacidad) · [Endpoints](#endpoints) · [Almacén de archivos (Cloudflare R2)](#almacén-de-archivos-cloudflare-r2) · [Dónde está el código](#dónde-está-el-código)

---

## Flujo

1. En `/account`, el usuario sube un PDF (hasta 5 MB). El archivo se guarda en el almacén de archivos.
2. El navegador lo lee con el [analizador propio](ia-propia.md) y obtiene experiencia, formación e idiomas.
3. Esos datos se envían al servidor, que los valida y los guarda en el perfil del usuario sin duplicar lo que ya tenía.
4. Las secciones con datos aparecen en su perfil y en su menú lateral.

La lectura y la subida del archivo se hacen a la vez, y el servidor guarda todos los datos en cuatro fases en paralelo. La búsqueda de
imágenes de las empresas (`POST /api/account/profile/images`) se pide aparte y no hace esperar al usuario: las imágenes aparecen al terminar.

Si se vuelve a analizar el mismo documento, se sustituyen solo los datos que generó antes. Si se elimina, se borra con sus datos.

---

## Dónde se guarda cada cosa

| Qué | Dónde |
|---|---|
| Datos (nombre del archivo, tamaño, estado, experiencia, formación, idiomas…) | Base de datos (Neon) |
| Contenido de los archivos | Almacén de archivos (Cloudflare R2, bucket `branbp-files`) |
| Imágenes y archivos propios de la web (logo, capturas) | Carpeta `public/`, publicada con la web |

La base de datos no guarda ningún archivo. El almacén se maneja desde `api/src/managers/FileStorage.ts`: si algún día se cambia de
proveedor, solo hay que escribir otra clase que cumpla ese contrato.

---

## Privacidad

| Aspecto | Comportamiento |
|---|---|
| Documentos nuevos | Privados. El usuario decide si se muestran en su perfil con "Mostrar en mi perfil" |
| Descarga pública | Solo se sirve un archivo si su dueño lo muestra en su página de documentos |
| Análisis | Se hace en el dispositivo del usuario; el documento no se envía a terceros |
| Datos extraídos | Se publican en el perfil (experiencia, formación, idiomas); al eliminar el documento se borran con él |

---

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/account/files` | Sesión | Lista de documentos del usuario |
| POST | `/api/account/files` | Sesión | Subir un PDF (el archivo va en el cuerpo y su nombre en `X-File-Name`) |
| GET | `/api/account/files/<id>/content` | Sesión | Descargar un documento propio (para volver a analizarlo) |
| POST | `/api/account/files/<id>/analysis` | Sesión | Guardar los datos extraídos (o el motivo del fallo) |
| POST | `/api/account/files/<id>/visibility` | Sesión | Mostrar u ocultar en el perfil |
| POST | `/api/account/files/<id>/delete` | Sesión | Eliminar el documento y los datos que generó |
| GET | `/api/files/<id>` | Público | Descargar un documento que su dueño muestra (`?download=1` para forzar la descarga) |

---

## Almacén de archivos (Cloudflare R2)

La API usa un bucket de R2 llamado `branbp-files` (binding `FILES`). El binding se añade solo en el despliegue, y solo si el bucket existe:

- El workflow de la API intenta crear el bucket y, si existe, lo enlaza con la API.
- Si no existe (porque R2 no está activado en la cuenta de Cloudflare o el token no tiene permiso), la API se despliega igualmente,
  el workflow muestra un aviso y la subida de documentos responde que el almacén todavía no está disponible. El resto de la web funciona.
- Para activarlo: en Cloudflare, R2, activar el servicio (puede pedir un método de pago; los primeros 10 GB son gratuitos) y volver a
  lanzar el workflow de la API. No hay que tocar el código.

---

## Dónde está el código

| Pieza | Archivo |
|---|---|
| Subida, visibilidad y borrado | `api/src/managers/FileManager.ts` |
| Almacén de archivos | `api/src/managers/FileStorage.ts` |
| Validación de los datos extraídos | `api/src/managers/ExtractionValidator.ts` |
| Guardado en el perfil | `api/src/managers/ProfileBuilder.ts` |
| Búsqueda de imágenes libres | `api/src/managers/ImageSearchManager.ts` |
| Análisis en el navegador | `src/app/managers/files.manager.ts` y `src/app/ai/` |

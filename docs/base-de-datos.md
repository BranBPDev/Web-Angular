[Volver al índice](../README.md)

---

# Base de datos

PostgreSQL en Neon, gestionado desde el código: modelos, DAOs, migraciones y datos iniciales. No hay archivos SQL en el proyecto.

**Contenido:** [Cómo está organizado](#cómo-está-organizado) · [Migraciones](#migraciones) · [Datos iniciales](#datos-iniciales) · [Cuándo se aplica](#cuándo-se-aplica) · [Administradores](#administradores) · [Tablas](#tablas)

---

## Cómo está organizado

| Pieza | Carpeta (`api/src`) | Responsabilidad |
|---|---|---|
| Modelos | `models/` | Un objeto por entidad y sus tipos de alta (`NewProject`…) |
| DAOs | `daos/` | Leen y escriben los modelos |
| Conexión | `db/Database.ts` | Cliente de Neon |
| Migraciones | `db/migrations/` | Una clase por cambio de estructura o de datos |
| Datos iniciales | `db/seeds/` | Objetos tipados que se insertan con los DAOs |
| Comandos | `cli/` | `migrate` y `set-role` |

---

## Migraciones

Cada migración es una clase que implementa `Migration` (`id`, `description` y `up(db)`) y está registrada, en orden, en
`db/migrations/index.ts`. `Migrator` aplica las pendientes y las anota en la tabla `schema_migrations`.

| Migración | Contenido |
|---|---|
| `M001InitialSchema` | Usuarios y códigos de verificación |
| `M002UserRoles` | Roles `user` y `admin` |
| `M003Account` | Nombre de usuario y códigos por finalidad |
| `M004Content` | Proyectos y experiencia laboral |
| `M005GoogleAuth` | Cuentas de Google (sin contraseña) |
| `M006Documents` | Bloques de documentos |
| `M007ExperienceOrder` | Datos: experiencia en orden cronológico |
| `M008UserSlug` | Dirección propia de cada usuario |
| `M009ContentOwnership` | Proyectos, experiencia y documentos pasan a pertenecer a un usuario |
| `M010Languages` | Idiomas |
| `M011ProfileSections` | Secciones de la página principal de cada perfil |
| `M012Landing` | Contenido de la página de inicio |
| `M013BackfillSlugs` | Datos: direcciones para los usuarios que ya existían |
| `M014UserFiles` | Documentos subidos por los usuarios |
| `M015Education` | Formación académica |
| `M016DerivedContent` | Origen de los datos (manual o IA), nivel de idiomas, créditos de imagen y documentos en base de datos |
| `M017BackfillLanguageLevels` | Datos: nivel numérico de los idiomas y orden de las secciones |
| `M018Outreach` | Registro de los correos del bot (se eliminó en la M019: no se guardan) |
| `M019FilesInStorage` | Los archivos pasan al almacén; la base de datos solo guarda sus datos |
| `M020RecalculateLanguageLevels` | Datos: escala corregida del nivel de idiomas |

Son idempotentes, así que funcionan igual en una base nueva y en una ya existente.
Para un cambio nuevo se crea una clase `M021…` y se añade al final de la lista.

---

## Datos iniciales

`db/seeds/content.data.ts` define los datos como objetos tipados y `ContentSeed` los inserta con los DAOs, solo donde no hay
nada. El contenido de perfil se asigna al propietario (ver [Perfiles](perfiles.md)).

---

## Cuándo se aplica

`npm run db:migrate` ejecuta las migraciones y los datos iniciales. El workflow de la API lo lanza solo en cada
despliegue, antes de publicar el Worker, con el secreto `NEON_DATABASE_URL`.

---

## Administradores

El workflow **Cambiar rol de usuario** (GitHub, pestaña Actions, Run workflow) pide el correo y el rol (`admin` o `user`) y
ejecuta `npm run user:role`, que usa `UserDao.updateRole`.

---

## Tablas

| Tabla | Modelo | Contenido |
|---|---|---|
| `users` | `User` | Correo, `slug`, nombre, hash de contraseña (nulo en cuentas de Google), `google_sub`, rol y verificación |
| `verification_codes` | `VerificationCode` | Códigos enviados por correo, por finalidad |
| `projects` | `Project` | Proyectos de un usuario (`user_id`) |
| `experiences` | `Experience` | Experiencia de un usuario (`user_id`) |
| `languages` | `Language` | Idiomas de un usuario (`user_id`), con nivel de 0 a 100 |
| `education` | `Education` | Formación de un usuario (`user_id`) |
| `user_files` | `UserFile`, `StoredFile` | Datos de los documentos subidos (nombre, tamaño, estado, dónde están guardados). El contenido está en el almacén de archivos |
| `document_blocks` | `DocumentBlock` | Títulos y archivos de un usuario (`user_id`) |
| `profile_sections` | `ProfileSectionType` | Secciones de la página principal de un usuario, con orden y visibilidad |
| `landing_sections` y `landing_items` | `LandingSection`, `LandingItem` | Contenido de la página de inicio |
| `schema_migrations` | — | Migraciones aplicadas |

Todas las tablas de contenido tienen `position` (orden) y `visible`.

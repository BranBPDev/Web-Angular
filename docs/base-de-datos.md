[Volver al índice](../README.md)

---

# Base de datos

PostgreSQL en Neon, gestionado desde el código: modelos, DAOs, migraciones y datos iniciales. No hay archivos SQL en el proyecto.

**Contenido:** [Cómo está organizado](#cómo-está-organizado) · [Migraciones](#migraciones) · [Datos iniciales](#datos-iniciales) · [Cuándo se aplica](#cuándo-se-aplica) · [Administradores](#administradores) · [Tablas](#tablas)

---

## Cómo está organizado

| Pieza | Carpeta (`api/src`) | Responsabilidad |
|---|---|---|
| Modelos | `models/` | Un objeto por entidad (`User`, `Project`, `Experience`, `DocumentBlock`, `VerificationCode`) y sus tipos de alta (`NewProject`…) |
| DAOs | `daos/` | Leen y escriben los modelos: `UserDao`, `ProjectDao`, `ExperienceDao`, `DocumentDao`, `VerificationCodeDao` |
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
| `M007ExperienceOrder` | Datos: experiencia en orden cronológico (usa `ExperienceDao`) |

Son idempotentes, así que funcionan igual en una base nueva y en una ya existente.
Para un cambio nuevo se crea una clase `M008…` y se añade al final de la lista.

---

## Datos iniciales

`db/seeds/content.data.ts` define los proyectos, la experiencia y los documentos como objetos tipados.
`ContentSeed` los inserta con los DAOs, solo si la tabla está vacía: nunca pisa datos ya existentes.

---

## Cuándo se aplica

`npm run db:migrate` ejecuta las migraciones y los datos iniciales. El workflow de la API lo lanza solo en cada
despliegue, antes de publicar el Worker, con el secreto `NEON_DATABASE_URL`. No hay que entrar en Neon a ejecutar nada.

---

## Administradores

Los administradores solo se crean fuera de la web. El workflow **Cambiar rol de usuario** (GitHub, pestaña Actions,
Run workflow) pide el correo y el rol (`admin` o `user`) y ejecuta `npm run user:role`, que usa `UserDao.updateRole`.

---

## Tablas

| Tabla | Modelo | Contenido |
|---|---|---|
| `users` | `User` | Correo, nombre, hash de contraseña (nulo en cuentas de Google), `google_sub`, rol y verificación |
| `verification_codes` | `VerificationCode` | Códigos enviados por correo, por finalidad (`email_verification`, `password_change`) |
| `projects` | `Project` | Nombre, enlace, imagen, tipo (`web` o `repo`), posición y visibilidad |
| `experiences` | `Experience` | Título, puesto, localidad, descripción, fechas, precisión de fechas, imagen, posición y visibilidad |
| `document_blocks` | `DocumentBlock` | Títulos y archivos de la página de documentos |
| `schema_migrations` | — | Migraciones aplicadas |

[Volver al índice](../README.md)

---

# Inicio

Página de inicio de la plataforma, igual para todo el mundo.

**Contenido:** [Contenido](#contenido) · [Datos](#datos) · [Añadir un tipo de sección](#añadir-un-tipo-de-sección)

---

## Contenido

La página `/` no tiene contenido propio: dibuja, como piezas del puzle, las secciones guardadas en la base de datos.

| Tipo | Componente | Qué muestra |
|---|---|---|
| `hero` | `app-landing-hero` | Mensaje principal y accesos: crear cuenta e iniciar sesión, o ver mi perfil si hay sesión |
| `steps` | `app-landing-cards` | Una fila de tarjetas (cómo funciona) |
| `features` | `app-landing-cards` | Una fila de tarjetas (ventajas) |
| `banner` | `app-landing-banner` | Título y texto destacados (empresas) |

El registro de tipos y componentes está en `src/app/pages/home/landing.sections.ts`.

---

## Datos

Las secciones están en `landing_sections` y sus tarjetas en `landing_items` (icono, título, texto y etiqueta opcional, como
"Próximamente"). Los datos iniciales están en `api/src/db/seeds/content.data.ts`.

---

## Añadir un tipo de sección

1. Añadir el tipo en `LANDING_SECTION_TYPES` (API) y en `LandingSectionType` (frontend).
2. Crear su componente en `components/landing/`, con `app-piece` como raíz.
3. Registrarlo en `landing.sections.ts`.

[Volver al índice](../README.md)

---

# Navegación

Cabecera, menú de usuario y migas de pan.

**Contenido:** [Cabecera](#cabecera) · [Qué lista se muestra](#qué-lista-se-muestra) · [Menú de usuario](#menú-de-usuario) · [Migas de pan](#migas-de-pan)

---

## Cabecera

La cabecera (`components/layout/header`) es fija y tiene tres zonas: logo a la izquierda, lista de páginas en el centro y
menú de usuario a la derecha. Las zonas laterales ocupan el mismo ancho, así que la lista queda siempre centrada.

| Estado de un enlace | Aspecto |
|---|---|
| Normal | Texto en color secundario |
| Hover | Texto en color principal y barra inferior del ancho del texto |
| Página actual | Igual que el hover, de forma permanente (incluye sus subpáginas) |

La barra es un `::after` del enlace; los colores y la transición salen de las variables de `styles.css`.

---

## Qué lista se muestra

`NavManager` decide la lista según la URL:

| Dónde estás | Lista |
|---|---|
| Fuera de un perfil | `PLATFORM_NAV` (de momento, vacía) |
| En `/u/<usuario>` | `PROFILE_NAV`, solo con las páginas para las que ese perfil tiene datos |

Ambas listas están en `src/app/config/nav.config.ts`.

---

## Menú de usuario

El icono de usuario despliega un menú según el estado de la sesión:

| Sesión | Opciones |
|---|---|
| Sin iniciar | Iniciar sesión · Registrarse |
| Iniciada | Mi perfil · Mi cuenta · Administración (solo administradores) · Cerrar sesión |

Se cierra al pulsar fuera, con Escape o al elegir una opción.

---

## Migas de pan

El componente `app-breadcrumbs` va en `MainLayout`, justo debajo de la cabecera y antes del contenido.
Se generan solas a partir de las rutas activas, sin escribirlas una a una.

| Situación | Resultado |
|---|---|
| `/` | No se muestran (solo hay un nivel) |
| `/u/bran` | Inicio > bran |
| `/u/bran/projects` | Inicio > bran > Proyectos |
| `/login`, `/register`, `/verify` | No se muestran (no usan `MainLayout`) |

Cada ruta decide su etiqueta con `data.breadcrumb`, que puede ser un texto o una función (la ruta `u/:slug` usa la función
`(route) => route.params['slug']`). Una ruta sin ese dato no aparece en las migas.

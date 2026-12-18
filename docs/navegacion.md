[Volver al índice](../README.md)

---

# Navegación

Cabecera, menú de usuario y migas de pan.

**Contenido:** [Cabecera](#cabecera) · [Qué lista se muestra](#qué-lista-se-muestra) · [Menú de usuario](#menú-de-usuario) · [Migas de pan](#migas-de-pan)

---

## Cabecera

La cabecera (`components/layout/header`) es fija y **siempre igual** en toda la web: logo a la izquierda y menú de usuario a la derecha.
No cambia al entrar en un perfil.

El acceso a las secciones de un perfil está en su menú lateral, no en la cabecera.

---|---|
| Normal | Texto en color secundario |
| Hover | Texto en color principal y barra inferior del ancho del texto |
| Página actual | Igual que el hover, de forma permanente (incluye sus subpáginas) |

La barra es un `::after` del enlace; los colores y la transición salen de las variables de `styles.css`.

---

## Menú lateral del perfil

Dentro de `/profile?u=<usuario>`, un menú a la izquierda (`app-profile-sidebar`) lleva a cada sección del perfil. Solo muestra las páginas para
las que ese perfil tiene datos y marca la actual con una barra y el color principal; en pantallas pequeñas pasa a ser un menú horizontal
sobre el contenido. Las páginas posibles están en `PROFILE_NAV`, en `src/app/config/nav.config.ts`.

---|---|
| Fuera de un perfil | `PLATFORM_NAV` (de momento, vacía) |
| En `/profile?u=<usuario>` | `PROFILE_NAV` (proyectos, experiencia, formación, idiomas y documentos), solo con las páginas para las que ese perfil tiene datos |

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
| `/profile?u=bran` | Inicio > bran |
| `/profile/projects?u=bran` | Inicio > bran > Proyectos |
| `/login`, `/register`, `/verify` | No se muestran (no usan `MainLayout`) |

Cada ruta decide su etiqueta con `data.breadcrumb`, que puede ser un texto o una función (la ruta `profile` usa la función
`(route) => route.queryParams['u']`). Una ruta sin ese dato no aparece en las migas.

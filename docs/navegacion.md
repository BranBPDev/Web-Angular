[Volver al índice](../README.md)

---

# Navegación

Cabecera con la lista de páginas centrada y migas de pan automáticas.

**Contenido:** [Cabecera](#cabecera) · [Migas de pan](#migas-de-pan) · [Etiquetas dinámicas](#etiquetas-dinámicas) · [Dónde está el código](#dónde-está-el-código)

---

## Cabecera

La cabecera (`components/layout/header`) es fija y tiene tres zonas: logo a la izquierda, lista de páginas en el centro
e icono de usuario a la derecha. Las zonas laterales ocupan el mismo ancho, así que la lista queda siempre centrada.

La lista sale de `src/app/config/nav.config.ts`:

```ts
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Proyectos', path: APP_ROUTES.projects },
  { label: 'Experiencia', path: APP_ROUTES.experience },
  { label: 'Documentos', path: APP_ROUTES.documents },
];
```

| Estado | Aspecto |
|---|---|
| Normal | Texto en color secundario |
| Hover | Texto en color principal y barra inferior del ancho del texto |
| Página actual | Igual que el hover, de forma permanente (incluye sus subpáginas) |

La barra es un `::after` del enlace; los colores y la transición salen de las variables de `styles.css`.

---

## Migas de pan

El componente `app-breadcrumbs` va en `MainLayout`, justo debajo de la cabecera y antes del contenido.
Se generan solas a partir de las rutas activas, sin escribirlas una a una.

| Situación | Resultado |
|---|---|
| `/` | No se muestran (solo hay un nivel) |
| `/projects` | Inicio > Proyectos |
| `/projects/x` | Inicio > Proyectos > x |
| `/login`, `/register`, `/verify` | No se muestran (no usan `MainLayout`) |

Cada ruta decide su etiqueta con `data.breadcrumb`. Una ruta sin ese dato no aparece en las migas.

---

## Etiquetas dinámicas

Para rutas con parámetros (por ejemplo, el detalle de un proyecto) la etiqueta puede ser una función:

```ts
{
  path: ':slug',
  data: { breadcrumb: (route: ActivatedRouteSnapshot) => route.params['slug'] },
  loadComponent: () => import('./pages/project-detail/project-detail').then((m) => m.ProjectDetail),
}
```

---

## Dónde está el código

| Pieza | Archivo |
|---|---|
| Construcción de las migas | `src/app/managers/breadcrumb.manager.ts` |
| Componente de migas | `src/app/components/layout/breadcrumbs/` |
| Cabecera | `src/app/components/layout/header/` |
| Rutas y etiquetas | `src/app/app.routes.ts` |

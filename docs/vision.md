[Volver al índice](../README.md)

---

# Visión

Hacia dónde va la plataforma. Describe la dirección del producto y deja claro qué está construido y qué no.

**Contenido:** [Qué es](#qué-es) · [Estado actual](#estado-actual) · [Puntos de extensión](#puntos-de-extensión) · [Principios](#principios)

---

## Qué es

Una plataforma de búsqueda de empleo con dos caras: cada candidato tiene un perfil público con dirección propia
(`/profile?u=<usuario>`) y, más adelante, un asistente automático que busca trabajo por él.

---

## Estado actual

| Pieza | Estado |
|---|---|
| Cuentas, verificación por correo y acceso con Google | Hecho |
| Página de inicio genérica | Hecho |
| Perfil público por usuario (proyectos, experiencia, idiomas, documentos) | Hecho |
| Datos de cada perfil en la base de datos | Hecho |
| Analizador propio que monta las secciones del perfil a partir de los documentos (currículum, títulos) | Hecho (ver [IA propia](ia-propia.md)) |
| Que el analizador lea también enlaces (LinkedIn, InfoJobs) y más tipos de documento | Previsto |
| Bot que envía correos como demandante de empleo | En pruebas (solo a una dirección de pruebas) |
| Asistente que elige a qué empresas escribir | Previsto |
| Perfil de empresa, con ofertas de pago por anuncio | Previsto |
| CMS propio (colores, fuentes, archivos y componentes) | Previsto |

---

## Puntos de extensión

Lo previsto se apoya en piezas que ya existen, para que no haga falta rehacer nada:

| Futuro | Dónde encaja |
|---|---|
| La IA monta el perfil | Escribe en `profile_sections` y en las tablas de contenido (`projects`, `experiences`, `languages`, `document_blocks`) a través de los DAOs. El perfil se dibuja solo a partir de esos datos |
| Nuevos tipos de sección | Se añade el tipo en `profile-sections.ts` (frontend) y en `PROFILE_SECTION_TYPES` (API), con su componente |
| Perfil de empresa | Un rol nuevo en `user_role`, tablas propias (`companies`, `job_offers`) y rutas propias bajo su dirección |
| Búsqueda y envío de correos | Un servicio nuevo en `api/src/managers`, con el mismo esquema controller, manager y DAO |
| CMS | Edita las mismas tablas que hoy se rellenan con datos iniciales |
| La página de inicio cambia de contenido | Se edita `landing_sections` y `landing_items`, sin tocar el código |

---

## Principios

- Todo lo que sea contenido vive en la base de datos y se maneja con modelos y DAOs.
- Cada tipo de sección es un componente que se registra en un único sitio.
- La estructura de la web (cabecera, migas, piezas, pie) se aplica sola: una página nueva solo aporta su contenido.

[Volver al índice](../README.md)

---

# Correos del bot

Bot que escribe a las empresas como demandante de empleo. De momento solo envía correos de prueba.

**Contenido:** [Estado](#estado) · [Cómo probarlo](#cómo-probarlo) · [Contenido del correo](#contenido-del-correo) · [Hacia envíos reales](#hacia-envíos-reales) · [Dónde está el código](#dónde-está-el-código)

---

## Estado

| Modo | Comportamiento |
|---|---|
| `test` (actual) | Todos los correos se envían a `bouzaspradobran@gmail.com`, sea cual sea la empresa de destino. Llevan un aviso de prueba y el asunto empieza por `[PRUEBA]` |
| `live` (previsto) | Se enviarán a las empresas reales |

El modo y la dirección de pruebas están en `api/src/config/outreach.ts`.

---

## Cómo probarlo

Puede pedírselo al [asistente](asistente.md) ("manda el correo de presentación") o usar el botón del panel de `/account`.


En `/account`, un administrador ve el panel **Asistente de búsqueda de empleo** con el botón "Enviar correo de prueba". No hay límite de envíos en este modo.

---

## Contenido del correo

El correo lo redacta `OutreachComposer` con los datos del perfil del usuario:

| Parte | Contenido |
|---|---|
| Presentación | "Les escribe el asistente automático de branbp.com, en nombre de <nombre>, que busca empleo como <puesto>" |
| Datos | Experiencia reciente (hasta tres), formación (hasta dos) e idiomas |
| Enlace | Botón al perfil completo (`/profile?u=<slug>`) |
| Respuesta | Las respuestas llegan al correo del usuario (`Reply-To`) |
| Baja | Indica que se responda "BAJA" para no recibir más mensajes |

El remitente es "Asistente de empleo de branbp.com". Los correos no se guardan: el texto es automático y sale siempre de la misma plantilla.

---

## Hacia envíos reales

Antes de activar el modo `live` conviene resolver:

- De dónde salen las empresas y sus direcciones (primero las de la plataforma).
- Una lista de bajas que el bot respete antes de escribir.
- Límites de envío por usuario y por día (en modo `live`).
- Revisar las obligaciones legales de comunicaciones y de protección de datos.

---

## Dónde está el código

| Pieza | Archivo (`api/src`) |
|---|---|
| Redacción | `managers/OutreachComposer.ts` |
| Envío | `managers/OutreachManager.ts` |
| Plantilla HTML y texto | `managers/EmailTemplates.ts` (`outreach`) |

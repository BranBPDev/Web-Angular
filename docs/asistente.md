[Volver al índice](../README.md)

---

# Asistente

Botón circular fijo en la esquina inferior derecha de toda la web, que abre un chat.

---

## Comportamiento

| Elemento | Detalle |
|---|---|
| Botón | Círculo de color principal, siempre visible, pero solo con la sesión iniciada. Al cerrar la sesión desaparece y se borra la conversación |
| Chat | Panel sobre el botón con los mensajes y un cuadro para escribir. Se envía con Enter o con el botón |
| Conversación | Se conserva al navegar por la web (vive en un servicio de la raíz) |

---

## Acciones

Además de contestar, el asistente hace cosas por el usuario. Si se le pide enviar el correo de presentación ("manda el correo de
presentación"), lo redacta con los datos del perfil y lo envía él mismo, sin pasos manuales, y confirma el resultado en el chat. De
momento solo está disponible para administradores y en modo de pruebas (ver [Correos del bot](correos.md)).

---

## Respuestas

De momento responde con una lista de respuestas por palabras clave (`src/app/ai/assistant-intents.ts`) sobre cómo funciona la
plataforma. Es el punto donde se conectará el modelo propio cuando exista.

---

## Dónde está el código

| Pieza | Archivo |
|---|---|
| Componente | `src/app/components/assistant/` |
| Conversación | `src/app/managers/assistant.manager.ts` |
| Respuestas | `src/app/ai/assistant-intents.ts` |

[Volver al índice](../README.md)

---

# Asistente

Botón circular fijo en la esquina inferior derecha de toda la web, que abre un chat.

---

## Comportamiento

| Elemento | Detalle |
|---|---|
| Botón | Círculo de color principal, siempre visible, también en las páginas de acceso |
| Chat | Panel sobre el botón con los mensajes y un cuadro para escribir. Se envía con Enter o con el botón |
| Conversación | Se conserva al navegar por la web (vive en un servicio de la raíz) |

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

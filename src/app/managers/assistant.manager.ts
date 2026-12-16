import { Injectable, signal } from '@angular/core';
import { ASSISTANT_GREETING, answerFor } from '../ai/assistant-intents';

export interface AssistantMessage {
  id: number;
  author: 'user' | 'assistant';
  text: string;
}

/** Conversación del asistente. Vive en un servicio de la raíz: se conserva al navegar por la web. */
@Injectable({ providedIn: 'root' })
export class AssistantManager {
  readonly messages = signal<readonly AssistantMessage[]>([{ id: 1, author: 'assistant', text: ASSISTANT_GREETING }]);
  private nextId = 2;

  ask(question: string): void {
    const text = question.trim();
    if (!text) return;
    this.push('user', text);
    this.push('assistant', answerFor(text));
  }

  private push(author: AssistantMessage['author'], text: string): void {
    this.messages.update((list) => [...list, { id: this.nextId++, author, text }]);
  }
}

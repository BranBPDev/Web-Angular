import { Injectable, inject, signal } from '@angular/core';
import { ASSISTANT_GREETING, AssistantAction, interpret } from '../ai/assistant-intents';
import { ApiError } from '../http/api-client';
import { OutreachManager } from './outreach.manager';
import { SessionManager } from './session.manager';

export interface AssistantMessage {
  id: number;
  author: 'user' | 'assistant';
  text: string;
}

const GREETING: AssistantMessage = { id: 1, author: 'assistant', text: ASSISTANT_GREETING };

/**
 * Conversación del asistente. Vive en un servicio de la raíz: se conserva al navegar por la web.
 * Solo se usa con la sesión iniciada. Además de contestar, ejecuta acciones por el usuario (enviar su correo de presentación).
 */
@Injectable({ providedIn: 'root' })
export class AssistantManager {
  private readonly session = inject(SessionManager);
  private readonly outreach = inject(OutreachManager);
  private nextId = 2;

  readonly messages = signal<readonly AssistantMessage[]>([GREETING]);
  readonly thinking = signal(false);

  async ask(question: string): Promise<void> {
    const text = question.trim();
    if (!text || this.thinking()) return;

    this.push('user', text);
    const reply = interpret(text);
    if (reply.kind === 'answer') this.push('assistant', reply.text);
    else await this.perform(reply.action);
  }

  /** Borra la conversación (al cerrar la sesión). */
  reset(): void {
    this.messages.set([GREETING]);
    this.nextId = 2;
    this.thinking.set(false);
  }

  private async perform(action: AssistantAction): Promise<void> {
    if (action !== 'send-intro-email') return;
    if (!this.session.isAdmin()) {
      this.push('assistant', 'El envío automático de correos está en pruebas y de momento solo está disponible para administradores.');
      return;
    }

    this.thinking.set(true);
    this.push('assistant', 'Redactando el correo de presentación con los datos de tu perfil y enviándolo…');
    try {
      const result = await this.outreach.sendTest();
      this.push('assistant', `Hecho. He enviado el correo de presentación a ${result.recipient} (modo de pruebas). Asunto: «${result.subject}».`);
    } catch (error) {
      this.push('assistant', error instanceof ApiError ? `No he podido enviarlo: ${error.message}` : 'No he podido enviarlo. Inténtalo de nuevo.');
    } finally {
      this.thinking.set(false);
    }
  }

  private push(author: AssistantMessage['author'], text: string): void {
    this.messages.update((list) => [...list, { id: this.nextId++, author, text }]);
  }
}

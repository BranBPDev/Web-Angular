import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { AssistantManager } from '../../managers/assistant.manager';
import { Icon } from '../ui/icon/icon';

/** Botón circular fijo en la esquina inferior derecha que abre el chat del asistente. Está en toda la web. */
@Component({
  selector: 'app-assistant',
  imports: [Icon],
  templateUrl: './assistant.html',
})
export class Assistant {
  protected readonly manager = inject(AssistantManager);
  protected readonly open = signal(false);
  protected readonly draft = signal('');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  constructor() {
    // Al llegar un mensaje (o abrir el chat) se baja hasta el último.
    effect(() => {
      this.manager.messages();
      this.open();
      setTimeout(() => {
        const element = this.list()?.nativeElement;
        if (element) element.scrollTop = element.scrollHeight;
      });
    });
  }

  protected toggle(): void {
    this.open.update((value) => !value);
  }

  protected onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected send(): void {
    this.manager.ask(this.draft());
    this.draft.set('');
  }
}

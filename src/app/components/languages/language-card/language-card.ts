import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import { Language } from '../../../models/profile.model';
import { levelBand } from '../../../utils/level-band';
import { Badge } from '../../ui/badge/badge';

/** Longitud de la circunferencia del gráfico (radio 42 en un lienzo de 100). */
const RING_LENGTH = 264;

/** Un idioma con un gráfico circular cuyo relleno y color dependen del nivel. Se rellena al aparecer en pantalla. */
@Component({
  selector: 'app-language-card',
  imports: [Badge],
  templateUrl: './language-card.html',
})
export class LanguageCard {
  readonly language = input.required<Language>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly visible = signal(false);
  protected readonly band = computed(() => levelBand(this.language().proficiency));

  constructor() {
    effect(() => {
      const offset = RING_LENGTH * (1 - Math.min(100, Math.max(0, this.language().proficiency)) / 100);
      this.host.nativeElement.style.setProperty('--ring-offset', String(offset));
    });

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.visible.set(true);
          observer.disconnect();
        },
        { threshold: 0.5 },
      );
      observer.observe(this.host.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

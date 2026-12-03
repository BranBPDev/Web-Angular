import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { PUZZLE } from '../../../config/app.constants';
import { prefersReducedMotion } from '../../../utils/media';

/**
 * Conjunto de piezas de puzle. Las piezas (<app-piece>) se separan unas de otras y están unidas por una cuerda;
 * al hacer scroll la cuerda se recoge y las piezas encajan. Una vez juntas, el scroll es el normal.
 *
 * Cada pieza recibe la variable CSS --gap (separación actual con la anterior); el aspecto se define en styles.css.
 */
@Component({
  selector: 'app-puzzle',
  template: '<ng-content />',
})
export class Puzzle {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly reducedMotion = prefersReducedMotion();
  private frame = 0;
  private mutations?: MutationObserver;
  private sizes?: ResizeObserver;

  private readonly schedule = (): void => {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.update();
    });
  };

  constructor() {
    afterNextRender(() => {
      window.addEventListener('scroll', this.schedule, { passive: true });
      window.addEventListener('resize', this.schedule, { passive: true });
      this.mutations = new MutationObserver(this.schedule);
      this.mutations.observe(this.host.nativeElement, { childList: true, subtree: true });
      this.sizes = new ResizeObserver(this.schedule);
      this.sizes.observe(this.host.nativeElement);
      this.schedule();
    });

    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', this.schedule);
      window.removeEventListener('resize', this.schedule);
      this.mutations?.disconnect();
      this.sizes?.disconnect();
      cancelAnimationFrame(this.frame);
    });
  }

  private update(): void {
    const viewport = window.innerHeight;
    const maxGap = this.reducedMotion ? 0 : Math.min(PUZZLE.maxGap, viewport * PUZZLE.maxGapViewport);
    const start = viewport * PUZZLE.startAt;
    const end = viewport * PUZZLE.joinedAt;

    this.host.nativeElement.querySelectorAll<HTMLElement>('.piece').forEach((piece, index) => {
      const applied = Number(piece.dataset['gap'] ?? 0);
      let gap = 0;
      if (index > 0) {
        // Posición natural de la pieza (sin el desplazamiento que ya se le aplicó).
        const top = piece.getBoundingClientRect().top - applied;
        const progress = Math.min(1, Math.max(0, (start - top) / (start - end)));
        gap = (1 - progress) * maxGap;
      }
      if (Math.abs(gap - applied) < 0.25) return;

      piece.dataset['gap'] = String(gap);
      piece.style.setProperty('--gap', `${gap.toFixed(1)}px`);
      piece.classList.toggle('piece--joined', gap < 1);
    });
  }
}

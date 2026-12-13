import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { PUZZLE } from '../../../config/app.constants';
import { prefersReducedMotion } from '../../../utils/media';

const smoothstep = (value: number): number => value * value * (3 - 2 * value);
const clamp = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Conjunto de piezas de puzle (<app-piece>). Al cargar están separadas, unidas por dos cuerdas laterales; al hacer
 * scroll las cuerdas se recogen y las piezas encajan. Una vez juntas, el scroll es el normal.
 *
 * El movimiento tiene inercia: la separación de cada pieza se acerca poco a poco a la que le corresponde por el scroll,
 * así que se ve fluido aunque la rueda del ratón avance a saltos. La separación se escribe en la variable CSS --gap y
 * la inclinación en --tilt; el aspecto se define en styles.css.
 */
@Component({
  selector: 'app-puzzle',
  templateUrl: './puzzle.html',
})
export class Puzzle {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly reducedMotion = prefersReducedMotion();
  private readonly gaps = new WeakMap<HTMLElement, number>();
  private ropes: HTMLElement[] = [];
  private frame = 0;
  private lastTime = 0;
  private mutations?: MutationObserver;
  private sizes?: ResizeObserver;

  private readonly wake = (): void => {
    if (this.frame) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly tick = (now: number): void => {
    this.frame = 0;
    const elapsed = Math.min(64, now - this.lastTime);
    this.lastTime = now;
    if (this.update(elapsed)) this.wake(); // sigue animando hasta que todo se asienta
  };

  constructor() {
    afterNextRender(() => {
      window.addEventListener('scroll', this.wake, { passive: true });
      window.addEventListener('resize', this.wake, { passive: true });
      this.mutations = new MutationObserver(this.wake);
      this.mutations.observe(this.host.nativeElement, { childList: true, subtree: true });
      this.sizes = new ResizeObserver(this.wake);
      this.sizes.observe(this.host.nativeElement);
      this.wake();
    });

    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', this.wake);
      window.removeEventListener('resize', this.wake);
      this.mutations?.disconnect();
      this.sizes?.disconnect();
      cancelAnimationFrame(this.frame);
    });
  }

  /** Devuelve true mientras alguna pieza siga moviéndose. */
  private update(elapsed: number): boolean {
    const root = this.host.nativeElement;
    const pieces = Array.from(root.querySelectorAll<HTMLElement>('.piece'));
    this.syncRopes(root, Math.max(0, pieces.length - 1) * 2);

    const viewport = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - viewport;
    const maxGap = this.reducedMotion ? 0 : Math.min(PUZZLE.maxGap, viewport * PUZZLE.maxGapViewport);
    const smoothing = 1 - Math.exp(-elapsed / PUZZLE.smoothingMs);
    let moving = false;

    pieces.forEach((piece, index) => {
      piece.style.zIndex = String(pieces.length - index); // las anteriores quedan por encima: su saliente cubre el hueco
      const target = index === 0 ? 0 : this.targetGap(piece, window.scrollY, viewport, maxScroll, maxGap);
      const current = this.gaps.get(piece) ?? target;
      const next = Math.abs(target - current) < 0.3 ? target : current + (target - current) * smoothing;
      if (next !== current) moving = true;

      this.gaps.set(piece, next);
      this.apply(pieces, index, next, current, maxGap);
    });

    this.placeRopes(root, pieces);
    return moving;
  }

  /** Separación que le corresponde a una pieza según el scroll: máxima al cargar y cero cuando encaja. */
  private targetGap(piece: HTMLElement, scroll: number, viewport: number, maxScroll: number, maxGap: number): number {
    if (maxGap === 0 || maxScroll < 40) return 0;

    // Se mide el contenedor de la pieza, que no se mueve, para conocer su posición real en la página.
    const top = (piece.parentElement ?? piece).getBoundingClientRect().top + scroll;
    const start = Math.max(0, top - viewport * PUZZLE.startAt);
    const end = Math.min(Math.max(start + viewport * PUZZLE.minScroll, top - viewport * PUZZLE.joinedAt), maxScroll);
    if (end <= start) return 0;
    return (1 - smoothstep(clamp((scroll - start) / (end - start)))) * maxGap;
  }

  private apply(pieces: HTMLElement[], index: number, gap: number, previous: number, maxGap: number): void {
    const piece = pieces[index];
    if (!piece) return;

    piece.style.setProperty('--gap', `${gap.toFixed(1)}px`);
    const tilt = maxGap > 0 ? (gap / maxGap) * PUZZLE.tilt * (index % 2 === 0 ? -1 : 1) : 0;
    piece.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);

    const joined = gap < 1;
    const wasJoined = piece.classList.contains('piece--joined');
    piece.classList.toggle('piece--joined', joined);
    pieces[index - 1]?.classList.toggle('piece--next-joined', joined);

    if (index > 0 && joined && !wasJoined && previous >= 1) {
      piece.classList.add('piece--snap'); // pequeño rebote al encajar
      piece.addEventListener('animationend', () => piece.classList.remove('piece--snap'), { once: true });
    }
  }

  /** Mantiene dos cuerdas (izquierda y derecha) por cada unión entre piezas. */
  private syncRopes(root: HTMLElement, wanted: number): void {
    const layer = root.querySelector<HTMLElement>('.puzzle__ropes');
    if (!layer) return;
    while (this.ropes.length < wanted) {
      const rope = document.createElement('div');
      rope.className = 'rope';
      const line = document.createElement('div');
      line.className = 'rope__line';
      rope.appendChild(line);
      layer.appendChild(rope);
      this.ropes.push(rope);
    }
    while (this.ropes.length > wanted) this.ropes.pop()?.remove();
  }

  /** Estira cada cuerda entre el anclaje inferior de una pieza y el superior de la siguiente, sea cual sea su inclinación. */
  private placeRopes(root: HTMLElement, pieces: HTMLElement[]): void {
    const layer = root.querySelector<HTMLElement>('.puzzle__ropes');
    if (!layer) return;
    const origin = layer.getBoundingClientRect();

    for (let index = 0; index < pieces.length - 1; index++) {
      (['left', 'right'] as const).forEach((side, offset) => {
        const rope = this.ropes[index * 2 + offset];
        const from = pieces[index]?.querySelector<HTMLElement>(`.piece__anchor--bottom.piece__anchor--${side}`);
        const to = pieces[index + 1]?.querySelector<HTMLElement>(`.piece__anchor--top.piece__anchor--${side}`);
        if (!rope || !from || !to) return;

        const a = from.getBoundingClientRect();
        const b = to.getBoundingClientRect();
        const ax = a.left + a.width / 2 - origin.left;
        const ay = a.top + a.height / 2 - origin.top;
        const dx = b.left + b.width / 2 - origin.left - ax;
        const dy = b.top + b.height / 2 - origin.top - ay;
        const length = Math.hypot(dx, dy);

        rope.style.height = `${length.toFixed(1)}px`;
        rope.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) rotate(${Math.atan2(-dx, dy).toFixed(4)}rad)`;
        rope.classList.toggle('rope--hidden', length < 2);
      });
    }
  }
}

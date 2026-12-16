import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { PUZZLE } from '../../../config/app.constants';
import { prefersReducedMotion } from '../../../utils/media';

const smoothstep = (value: number): number => value * value * (3 - 2 * value);
const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));

/**
 * Conjunto de piezas de puzle (<app-piece>). Al cargar, cada pieza está separada de la anterior y unida a ella por dos cuerdas
 * laterales; al hacer scroll las cuerdas se recogen y las piezas encajan. Una vez juntas, el scroll es el normal.
 *
 * Cada pieza tiene su separación con la anterior. Lo que baja una pieza es la suma de las separaciones hasta ella, así que
 * dos piezas ya juntas se mueven siempre a la vez y nunca queda una cuerda suelta entre ellas.
 *
 * El movimiento tiene inercia: cada separación se acerca poco a poco a la que le corresponde por el scroll. El código escribe
 * en cada pieza --lift (lo que baja) y --tilt (su inclinación), y --ring / --ring-next (visibilidad de las anillas).
 */
@Component({
  selector: 'app-puzzle',
  templateUrl: './puzzle.html',
})
export class Puzzle {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly reducedMotion = prefersReducedMotion();
  private readonly distances = new WeakMap<HTMLElement, number>();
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
    const maxDistance = this.reducedMotion ? 0 : Math.min(PUZZLE.maxDistance, viewport * PUZZLE.maxDistanceViewport);
    const smoothing = 1 - Math.exp(-elapsed / PUZZLE.smoothingMs);
    let lift = 0;
    let moving = false;

    pieces.forEach((piece, index) => {
      piece.style.zIndex = String(pieces.length - index); // las anteriores quedan por encima: su saliente cubre el hueco
      const target = index === 0 ? 0 : this.targetDistance(piece, window.scrollY, viewport, maxScroll, maxDistance);
      const current = this.distances.get(piece) ?? target;
      const next = Math.abs(target - current) < 0.3 ? target : current + (target - current) * smoothing;
      if (next !== current) moving = true;

      this.distances.set(piece, next);
      lift += next; // la pieza baja lo que suman las separaciones hasta ella
      this.apply(pieces, index, next, current, lift, maxDistance);
    });

    this.placeRopes(root, pieces);
    return moving;
  }

  /** Separación que le corresponde a una pieza con la anterior: máxima al cargar y cero cuando encaja. */
  private targetDistance(piece: HTMLElement, scroll: number, viewport: number, maxScroll: number, maxDistance: number): number {
    if (maxDistance === 0 || maxScroll < 40) return 0;

    // Se mide el contenedor de la pieza, que no se mueve, para conocer su posición real en la página.
    const top = (piece.parentElement ?? piece).getBoundingClientRect().top + scroll;
    const start = Math.max(0, top - viewport * PUZZLE.startAt);
    const end = Math.min(Math.max(start + viewport * PUZZLE.minScroll, top - viewport * PUZZLE.joinedAt), maxScroll);
    if (end <= start) return 0;
    return (1 - smoothstep(clamp((scroll - start) / (end - start)))) * maxDistance;
  }

  private apply(pieces: HTMLElement[], index: number, distance: number, previous: number, lift: number, maxDistance: number): void {
    const piece = pieces[index];
    if (!piece) return;

    // Inclinación: proporcional a la separación, pero limitada para que una pieza alta no se salga por los lados.
    const side = index % 2 === 0 ? -1 : 1;
    const reach = (Math.atan(PUZZLE.tiltReach / Math.max(1, piece.offsetHeight / 2)) * 180) / Math.PI;
    const tilt = maxDistance > 0 ? Math.min((distance / maxDistance) * PUZZLE.tilt, reach) * side : 0;
    const fade = clamp(distance / PUZZLE.fadeDistance);

    piece.style.setProperty('--lift', `${lift.toFixed(1)}px`);
    piece.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
    piece.style.setProperty('--ring', fade.toFixed(2)); // anillas superiores de esta pieza
    pieces[index - 1]?.style.setProperty('--ring-next', fade.toFixed(2)); // anillas inferiores de la anterior

    const joined = distance < 1;
    const wasJoined = piece.classList.contains('piece--joined');
    piece.classList.toggle('piece--joined', joined);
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
      const next = pieces[index + 1]!;
      const fade = clamp((this.distances.get(next) ?? 0) / PUZZLE.fadeDistance);

      (['left', 'right'] as const).forEach((side, offset) => {
        const rope = this.ropes[index * 2 + offset];
        if (!rope) return;
        rope.classList.toggle('rope--hidden', fade <= 0.02); // sin separación no queda ni rastro de la cuerda
        if (fade <= 0.02) return;

        const from = pieces[index]?.querySelector<HTMLElement>(`.piece__anchor--bottom.piece__anchor--${side}`);
        const to = next.querySelector<HTMLElement>(`.piece__anchor--top.piece__anchor--${side}`);
        if (!from || !to) return;

        const a = from.getBoundingClientRect();
        const b = to.getBoundingClientRect();
        const ax = a.left + a.width / 2 - origin.left;
        const ay = a.top + a.height / 2 - origin.top;
        const dx = b.left + b.width / 2 - origin.left - ax;
        const dy = b.top + b.height / 2 - origin.top - ay;

        rope.style.height = `${Math.hypot(dx, dy).toFixed(1)}px`;
        rope.style.opacity = fade.toFixed(2);
        rope.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) rotate(${Math.atan2(-dx, dy).toFixed(4)}rad)`;
      });
    }
  }
}

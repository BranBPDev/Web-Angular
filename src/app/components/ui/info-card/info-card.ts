import { Component, computed, input } from '@angular/core';
import { Badge } from '../badge/badge';
import { Icon, toIconName } from '../icon/icon';

/** Tarjeta con icono, título, texto y una etiqueta opcional. */
@Component({
  selector: 'app-info-card',
  imports: [Icon, Badge],
  templateUrl: './info-card.html',
})
export class InfoCard {
  readonly icon = input.required<string>();
  readonly heading = input.required<string>();
  readonly text = input.required<string>();
  readonly tag = input<string | null>(null);

  protected readonly iconName = computed(() => toIconName(this.icon()));
}

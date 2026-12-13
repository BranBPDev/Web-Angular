import { Component, computed, input } from '@angular/core';
import { Experience } from '../../../models/experience.model';
import { formatPeriod } from '../../../utils/date-format';

/**
 * Una experiencia: descripción a un lado e imagen al otro (se invierten con `reversed`).
 * Título centrado sobre la descripción, fechas alineadas a la derecha y texto justificado.
 * Si no hay imagen libre, se muestra un gráfico propio con las iniciales del sitio.
 */
@Component({
  selector: 'app-experience-item',
  templateUrl: './experience-item.html',
})
export class ExperienceItem {
  readonly item = input.required<Experience>();
  readonly reversed = input<boolean>(false);

  protected readonly period = computed(() => formatPeriod(this.item().startDate, this.item().endDate, this.item().datePrecision));
  protected readonly subtitle = computed(() => [this.item().role, this.item().location].filter(Boolean).join(' · '));
  protected readonly initials = computed(() =>
    this.item()
      .title.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase(),
  );
}

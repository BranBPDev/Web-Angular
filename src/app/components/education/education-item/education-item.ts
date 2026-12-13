import { Component, computed, input } from '@angular/core';
import { Education } from '../../../models/profile.model';
import { formatPeriod } from '../../../utils/date-format';

/** Un estudio o título con su centro y su periodo. */
@Component({
  selector: 'app-education-item',
  templateUrl: './education-item.html',
})
export class EducationItem {
  readonly item = input.required<Education>();

  protected readonly period = computed(() => formatPeriod(this.item().startDate, this.item().endDate, this.item().datePrecision));
}

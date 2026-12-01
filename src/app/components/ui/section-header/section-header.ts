import { Component, input } from '@angular/core';

/** Cabecera de una sección: etiqueta pequeña y título. */
@Component({
  selector: 'app-section-header',
  templateUrl: './section-header.html',
})
export class SectionHeader {
  readonly eyebrow = input<string>('');
  readonly heading = input.required<string>();
}

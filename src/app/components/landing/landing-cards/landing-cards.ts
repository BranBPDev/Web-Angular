import { Component, input } from '@angular/core';
import { LandingSection } from '../../../models/landing.model';
import { InfoCard } from '../../ui/info-card/info-card';
import { Piece } from '../../ui/piece/piece';
import { SectionHeader } from '../../ui/section-header/section-header';

/** Sección de la página de inicio con una fila de tarjetas (pasos, ventajas…). */
@Component({
  selector: 'app-landing-cards',
  imports: [Piece, SectionHeader, InfoCard],
  templateUrl: './landing-cards.html',
})
export class LandingCards {
  readonly section = input.required<LandingSection>();
}

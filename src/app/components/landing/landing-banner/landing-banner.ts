import { Component, input } from '@angular/core';
import { LandingSection } from '../../../models/landing.model';
import { Piece } from '../../ui/piece/piece';

/** Sección destacada de la página de inicio (título y texto). */
@Component({
  selector: 'app-landing-banner',
  imports: [Piece],
  templateUrl: './landing-banner.html',
})
export class LandingBanner {
  readonly section = input.required<LandingSection>();
}

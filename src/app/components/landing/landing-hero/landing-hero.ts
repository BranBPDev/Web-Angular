import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LandingSection } from '../../../models/landing.model';
import { SessionManager } from '../../../managers/session.manager';
import { profilePath } from '../../../utils/profile-path';
import { Piece } from '../../ui/piece/piece';

/** Portada de la plataforma: mensaje principal y accesos a la cuenta o al perfil propio. */
@Component({
  selector: 'app-landing-hero',
  imports: [RouterLink, Piece],
  templateUrl: './landing-hero.html',
})
export class LandingHero {
  readonly section = input.required<LandingSection>();

  protected readonly session = inject(SessionManager);
  protected readonly profileLink = computed(() => profilePath(this.session.user()?.slug ?? ''));
}

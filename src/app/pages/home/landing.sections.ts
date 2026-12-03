import { Type } from '@angular/core';
import { LandingBanner } from '../../components/landing/landing-banner/landing-banner';
import { LandingCards } from '../../components/landing/landing-cards/landing-cards';
import { LandingHero } from '../../components/landing/landing-hero/landing-hero';
import { LandingSectionType } from '../../models/landing.model';

/** Componente que dibuja cada tipo de sección de la página de inicio. Un tipo nuevo se añade aquí. */
export const LANDING_COMPONENTS: Record<LandingSectionType, Type<unknown>> = {
  hero: LandingHero,
  steps: LandingCards,
  features: LandingCards,
  banner: LandingBanner,
};

import type { LandingDao } from '../daos/LandingDao';
import type { LandingSection } from '../models/Landing';

/** Contenido de la página de inicio. */
export class LandingManager {
  constructor(private readonly landing: LandingDao) {}

  listSections(): Promise<LandingSection[]> {
    return this.landing.listVisible();
  }
}

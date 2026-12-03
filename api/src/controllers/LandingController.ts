import { jsonResponse } from '../core/http';
import type { LandingManager } from '../managers/LandingManager';

/** Contenido público de la página de inicio. */
export class LandingController {
  constructor(private readonly landing: LandingManager) {}

  sections = async (): Promise<Response> => jsonResponse({ sections: await this.landing.listSections() });
}

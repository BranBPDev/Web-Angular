import { jsonResponse } from '../core/http';
import type { RouteParams } from '../core/Router';
import type { ProfileManager } from '../managers/ProfileManager';

/** Perfiles públicos de usuario. */
export class ProfileController {
  constructor(private readonly profiles: ProfileManager) {}

  show = async (_request: Request, params: RouteParams): Promise<Response> =>
    jsonResponse({ profile: await this.profiles.getBySlug(params['slug'] ?? '') });
}

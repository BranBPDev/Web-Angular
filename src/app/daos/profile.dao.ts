import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../http/api-client';
import { Profile } from '../models/profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileDao {
  private readonly api = inject(ApiClient);

  async get(slug: string): Promise<Profile> {
    return (await this.api.get<{ profile: Profile }>(`/profiles/${encodeURIComponent(slug)}`)).profile;
  }
}

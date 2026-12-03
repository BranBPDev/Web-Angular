import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../http/api-client';
import { LandingSection } from '../models/landing.model';

@Injectable({ providedIn: 'root' })
export class LandingDao {
  private readonly api = inject(ApiClient);

  async list(): Promise<LandingSection[]> {
    return (await this.api.get<{ sections: LandingSection[] }>('/landing')).sections;
  }
}

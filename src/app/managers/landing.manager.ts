import { Injectable, inject } from '@angular/core';
import { LandingDao } from '../daos/landing.dao';
import { LandingSection } from '../models/landing.model';
import { RemoteList } from '../utils/remote-list';

/** Contenido de la página de inicio (se carga una sola vez). */
@Injectable({ providedIn: 'root' })
export class LandingManager {
  private readonly dao = inject(LandingDao);
  readonly list = new RemoteList<LandingSection>(() => this.dao.list());
}

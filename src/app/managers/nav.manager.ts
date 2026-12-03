import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { NavItem, PLATFORM_NAV, PROFILE_NAV } from '../config/nav.config';
import { profilePath } from '../utils/profile-path';
import { ProfileManager } from './profile.manager';

const PROFILE_URL = /^\/u\/([^/?#]+)/;

/** Lista de páginas de la cabecera: la de la plataforma o, dentro de un perfil, la de ese perfil. */
@Injectable({ providedIn: 'root' })
export class NavManager {
  private readonly router = inject(Router);
  private readonly profiles = inject(ProfileManager);

  private readonly slug = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => PROFILE_URL.exec(this.router.url)?.[1] ?? null),
    ),
    { initialValue: null as string | null },
  );

  readonly items = computed<readonly NavItem[]>(() => {
    const slug = this.slug();
    if (!slug) return PLATFORM_NAV;

    const profile = this.profiles.profile();
    if (!profile || profile.slug !== slug) return [];
    return PROFILE_NAV.filter((item) => profile.available.includes(item.type)).map((item) => ({
      label: item.label,
      path: profilePath(slug, item.path),
    }));
  });
}

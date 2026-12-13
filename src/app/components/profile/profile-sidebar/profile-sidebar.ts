import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PROFILE_NAV } from '../../../config/nav.config';
import { ProfileManager } from '../../../managers/profile.manager';
import { profilePath } from '../../../utils/profile-path';

/** Menú lateral de un perfil: lleva a cada una de sus secciones. La cabecera de la web no cambia. */
@Component({
  selector: 'app-profile-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './profile-sidebar.html',
})
export class ProfileSidebar {
  protected readonly profile = inject(ProfileManager).profile;
  protected readonly base = computed(() => profilePath(this.profile()?.slug ?? ''));
  protected readonly items = computed(() => {
    const profile = this.profile();
    if (!profile) return [];
    return PROFILE_NAV.filter((item) => profile.available.includes(item.type)).map((item) => ({ label: item.label, path: profilePath(profile.slug, item.path) }));
  });
}

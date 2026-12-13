import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { ProfileSidebar } from '../../../components/profile/profile-sidebar/profile-sidebar';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { ProfileManager } from '../../../managers/profile.manager';

/** Carga el perfil de la dirección (/u/<slug>) y muestra sus páginas cuando está listo. */
@Component({
  selector: 'app-profile-shell',
  imports: [RouterOutlet, RouterLink, Puzzle, Piece, ProfileSidebar],
  templateUrl: './profile-shell.html',
})
export class ProfileShell {
  protected readonly profiles = inject(ProfileManager);

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const slug = params.get('slug');
        if (slug) void this.profiles.load(slug);
      });
  }
}

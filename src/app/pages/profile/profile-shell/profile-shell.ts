import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { ProfileSidebar } from '../../../components/profile/profile-sidebar/profile-sidebar';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { ProfileManager } from '../../../managers/profile.manager';

/**
 * Es la misma página para todos los usuarios: carga el perfil que indica el parámetro u (/profile?u=usuario)
 * y muestra sus páginas cuando está listo.
 */
@Component({
  selector: 'app-profile-shell',
  imports: [RouterOutlet, RouterLink, Puzzle, Piece, ProfileSidebar],
  templateUrl: './profile-shell.html',
})
export class ProfileShell {
  protected readonly profiles = inject(ProfileManager);

  constructor() {
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const slug = params.get('u');
        if (slug) void this.profiles.load(slug);
        else this.profiles.notFound();
      });
  }
}

import { NgComponentOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { ProfileManager } from '../../../managers/profile.manager';
import { PROFILE_SECTION_COMPONENTS } from '../profile-sections';

/** Página principal de un perfil: sus secciones, en el orden que indica la base de datos. */
@Component({
  selector: 'app-profile-overview',
  imports: [NgComponentOutlet, Puzzle, Piece],
  templateUrl: './profile-overview.html',
})
export class ProfileOverview {
  protected readonly sections = inject(ProfileManager).sections;
  protected readonly components = PROFILE_SECTION_COMPONENTS;
}

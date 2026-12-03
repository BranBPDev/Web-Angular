import { Component, inject } from '@angular/core';
import { ProfileManager } from '../../../managers/profile.manager';
import { RemoteState } from '../../ui/remote-state/remote-state';
import { LanguageCard } from '../language-card/language-card';

/** Idiomas del perfil. */
@Component({
  selector: 'app-language-list',
  imports: [LanguageCard, RemoteState],
  templateUrl: './language-list.html',
})
export class LanguageList {
  private readonly profiles = inject(ProfileManager);
  protected readonly source = this.profiles.languagesState;
  protected readonly languages = this.profiles.languages;
}

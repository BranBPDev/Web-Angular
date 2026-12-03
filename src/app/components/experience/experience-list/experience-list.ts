import { Component, inject } from '@angular/core';
import { ProfileManager } from '../../../managers/profile.manager';
import { RemoteState } from '../../ui/remote-state/remote-state';
import { ExperienceItem } from '../experience-item/experience-item';

/** Experiencia laboral: elementos que alternan el lado de la imagen. */
@Component({
  selector: 'app-experience-list',
  imports: [ExperienceItem, RemoteState],
  templateUrl: './experience-list.html',
})
export class ExperienceList {
  private readonly profiles = inject(ProfileManager);
  protected readonly source = this.profiles.experienceState;
  protected readonly items = this.profiles.experience;
}

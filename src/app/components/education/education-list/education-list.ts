import { Component, inject } from '@angular/core';
import { ProfileManager } from '../../../managers/profile.manager';
import { RemoteState } from '../../ui/remote-state/remote-state';
import { EducationItem } from '../education-item/education-item';

/** Formación académica del perfil, de la más antigua a la más reciente. */
@Component({
  selector: 'app-education-list',
  imports: [EducationItem, RemoteState],
  templateUrl: './education-list.html',
})
export class EducationList {
  private readonly profiles = inject(ProfileManager);
  protected readonly source = this.profiles.educationState;
  protected readonly items = this.profiles.education;
}

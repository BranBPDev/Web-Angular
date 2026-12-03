import { Component, inject } from '@angular/core';
import { ProfileManager } from '../../../managers/profile.manager';
import { ProjectCard } from '../../profile/project-card/project-card';
import { RemoteState } from '../../ui/remote-state/remote-state';

/** Listado de proyectos con una tarjeta por fila a todo el ancho. */
@Component({
  selector: 'app-project-list',
  imports: [ProjectCard, RemoteState],
  templateUrl: './project-list.html',
})
export class ProjectList {
  private readonly profiles = inject(ProfileManager);
  protected readonly source = this.profiles.projectsState;
  protected readonly projects = this.profiles.projects;
}

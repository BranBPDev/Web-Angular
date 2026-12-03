import { NgComponentOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Puzzle } from '../../components/ui/puzzle/puzzle';
import { RemoteState } from '../../components/ui/remote-state/remote-state';
import { LandingManager } from '../../managers/landing.manager';
import { LANDING_COMPONENTS } from './landing.sections';

/** Página de inicio de la plataforma, igual para todo el mundo. Sus secciones salen de la base de datos. */
@Component({
  selector: 'app-home',
  imports: [NgComponentOutlet, Puzzle, RemoteState],
  templateUrl: './home.html',
})
export class Home {
  private readonly landing = inject(LandingManager);
  protected readonly source = this.landing.list;
  protected readonly sections = this.landing.list.items;
  protected readonly components = LANDING_COMPONENTS;

  constructor() {
    void this.landing.list.load();
  }
}

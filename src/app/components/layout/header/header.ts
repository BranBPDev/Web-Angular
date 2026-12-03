import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavManager } from '../../../managers/nav.manager';
import { UserMenu } from '../user-menu/user-menu';

/** Cabecera fija. Incluye un separador del mismo alto para que el contenido empiece justo debajo. */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, UserMenu],
  templateUrl: './header.html',
})
export class AppHeader {
  protected readonly nav = inject(NavManager);
}

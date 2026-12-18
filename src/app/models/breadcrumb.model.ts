import { Params } from '@angular/router';

export interface Breadcrumb {
  label: string;
  url: string;
  /** Parámetros de la dirección que hay que conservar (p. ej. el usuario de un perfil). */
  query: Params | null;
}

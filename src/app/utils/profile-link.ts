/** Enlace a un perfil o a una de sus páginas. Es la misma página para todos: el usuario se indica con el parámetro u. */
export interface ProfileLink {
  commands: string[];
  queryParams: { u: string };
}

export const profileLink = (slug: string, section = ''): ProfileLink => ({
  commands: section ? ['/profile', section] : ['/profile'],
  queryParams: { u: slug },
});

/** Dirección visible de un perfil, para mostrarla en pantalla. */
export const profileAddress = (slug: string): string => `branbp.com/profile?u=${slug}`;

/** Dirección de un perfil de usuario o de una de sus páginas: /u/<slug>[/<sección>]. */
export const profilePath = (slug: string, section = ''): string => (section ? `/u/${slug}/${section}` : `/u/${slug}`);

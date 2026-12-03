import { ProfileContentType } from '../models/profile.model';

export interface NavItem {
  label: string;
  path: string;
}

/** Páginas que aparecen en la cabecera de la plataforma (fuera de un perfil). De momento, ninguna. */
export const PLATFORM_NAV: readonly NavItem[] = [];

/** Páginas de un perfil. Solo se muestran las que el usuario tiene con datos. */
export const PROFILE_NAV: readonly { type: ProfileContentType; label: string; path: string }[] = [
  { type: 'projects', label: 'Proyectos', path: 'projects' },
  { type: 'experience', label: 'Experiencia', path: 'experience' },
  { type: 'languages', label: 'Idiomas', path: 'languages' },
  { type: 'documents', label: 'Documentos', path: 'documents' },
];

import { ProfileContentType } from '../models/profile.model';

/** Páginas de un perfil, en el menú lateral. Solo se muestran las que el usuario tiene con datos. */
export const PROFILE_NAV: readonly { type: ProfileContentType; label: string; path: string }[] = [
  { type: 'projects', label: 'Proyectos', path: 'projects' },
  { type: 'experience', label: 'Experiencia', path: 'experience' },
  { type: 'education', label: 'Formación', path: 'education' },
  { type: 'languages', label: 'Idiomas', path: 'languages' },
  { type: 'documents', label: 'Documentos', path: 'documents' },
];

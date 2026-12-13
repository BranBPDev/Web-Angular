import type { DocumentBlock } from './DocumentBlock';
import type { Education } from './Education';
import type { Experience } from './Experience';
import type { Language } from './Language';
import type { ProfileSectionType } from './ProfileSection';
import type { Project } from './Project';

/** Tipos de contenido que puede tener un perfil. */
export type ProfileContentType = ProfileSectionType | 'documents';

/** Perfil público de un usuario con todo su contenido. */
export interface Profile {
  slug: string;
  name: string;
  /** Secciones de la página principal, en orden. */
  sections: ProfileSectionType[];
  /** Tipos de contenido que tienen datos (la cabecera solo enlaza a esos). */
  available: ProfileContentType[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  languages: Language[];
  documents: DocumentBlock[];
}

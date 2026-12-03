import { DocumentBlock } from './document.model';
import { Experience } from './experience.model';
import { Project } from './project.model';

export interface Language {
  id: string;
  name: string;
  /** Nivel tal y como se muestra (Nativo, B1, CELGA C4…). */
  level: string;
}

export type ProfileSectionType = 'projects' | 'experience' | 'languages';
export type ProfileContentType = ProfileSectionType | 'documents';

/** Perfil público de un usuario con todo su contenido. */
export interface Profile {
  slug: string;
  name: string;
  /** Secciones de la página principal, en orden. */
  sections: ProfileSectionType[];
  /** Tipos de contenido que tienen datos. */
  available: ProfileContentType[];
  projects: Project[];
  experience: Experience[];
  languages: Language[];
  documents: DocumentBlock[];
}

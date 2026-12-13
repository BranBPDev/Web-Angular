import { DocumentBlock } from './document.model';
import { DatePrecision, Experience } from './experience.model';
import { Project } from './project.model';

export interface Language {
  id: string;
  name: string;
  /** Nivel tal y como se muestra (Nativo, B1, CELGA C4…). */
  level: string;
  /** Nivel de 0 a 100, para el gráfico circular. */
  proficiency: number;
}

export interface Education {
  id: string;
  title: string;
  institution: string;
  startDate: string;
  endDate: string | null;
  datePrecision: DatePrecision;
}

export type ProfileSectionType = 'projects' | 'experience' | 'education' | 'languages';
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
  education: Education[];
  languages: Language[];
  documents: DocumentBlock[];
}

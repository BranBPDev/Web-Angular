import type { DocumentDao } from '../daos/DocumentDao';
import type { ExperienceDao } from '../daos/ExperienceDao';
import type { ProjectDao } from '../daos/ProjectDao';
import type { DocumentBlock } from '../models/DocumentBlock';
import type { Experience } from '../models/Experience';
import type { Project } from '../models/Project';

/** Contenido público de la web (proyectos, experiencia laboral y documentos). */
export class ContentManager {
  constructor(
    private readonly projects: ProjectDao,
    private readonly experiences: ExperienceDao,
    private readonly documents: DocumentDao,
  ) {}

  listProjects(): Promise<Project[]> {
    return this.projects.listVisible();
  }

  listDocuments(): Promise<DocumentBlock[]> {
    return this.documents.listVisible();
  }

  listExperience(): Promise<Experience[]> {
    return this.experiences.listVisible();
  }
}

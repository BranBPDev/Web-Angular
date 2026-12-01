import type { DocumentDao } from '../../daos/DocumentDao';
import type { ExperienceDao } from '../../daos/ExperienceDao';
import type { ProjectDao } from '../../daos/ProjectDao';
import { DOCUMENTS_SEED, EXPERIENCE_SEED, PROJECTS_SEED } from './content.data';

/** Datos iniciales de la web. Solo se insertan en las tablas vacías: nunca pisan lo ya existente. */
export class ContentSeed {
  constructor(
    private readonly projects: ProjectDao,
    private readonly experiences: ExperienceDao,
    private readonly documents: DocumentDao,
  ) {}

  async run(log: (message: string) => void = () => undefined): Promise<void> {
    if ((await this.projects.count()) === 0) {
      for (const project of PROJECTS_SEED) await this.projects.create(project);
      log(`Proyectos iniciales: ${PROJECTS_SEED.length}`);
    }
    if ((await this.experiences.count()) === 0) {
      for (const experience of EXPERIENCE_SEED) await this.experiences.create(experience);
      log(`Experiencias iniciales: ${EXPERIENCE_SEED.length}`);
    }
    if ((await this.documents.count()) === 0) {
      for (const block of DOCUMENTS_SEED) await this.documents.create(block);
      log(`Documentos iniciales: ${DOCUMENTS_SEED.length}`);
    }
  }
}

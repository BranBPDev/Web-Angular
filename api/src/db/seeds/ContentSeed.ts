import type { DocumentDao } from '../../daos/DocumentDao';
import type { EducationDao } from '../../daos/EducationDao';
import type { ExperienceDao } from '../../daos/ExperienceDao';
import type { LandingDao } from '../../daos/LandingDao';
import type { LanguageDao } from '../../daos/LanguageDao';
import type { ProfileSectionDao } from '../../daos/ProfileSectionDao';
import type { ProjectDao } from '../../daos/ProjectDao';
import type { UserDao } from '../../daos/UserDao';
import {
  DOCUMENTS_SEED,
  EDUCATION_SEED,
  EXPERIENCE_SEED,
  LANDING_SEED,
  LANGUAGES_SEED,
  PROFILE_SECTIONS_SEED,
  PROJECTS_SEED,
} from './content.data';
import { findOwner } from './owner';

/**
 * Datos iniciales. Solo se insertan donde no hay nada: nunca pisan lo ya existente.
 * El contenido de perfil se asigna al propietario de la web; el resto de usuarios empiezan sin contenido
 * (sus datos saldrán de los documentos que suban).
 */
export class ContentSeed {
  constructor(
    private readonly users: UserDao,
    private readonly projects: ProjectDao,
    private readonly experiences: ExperienceDao,
    private readonly education: EducationDao,
    private readonly documents: DocumentDao,
    private readonly languages: LanguageDao,
    private readonly sections: ProfileSectionDao,
    private readonly landing: LandingDao,
  ) {}

  async run(log: (message: string) => void = () => undefined): Promise<void> {
    if ((await this.landing.count()) === 0) {
      for (const section of LANDING_SEED) await this.landing.create(section);
      log(`Secciones de la página de inicio: ${LANDING_SEED.length}`);
    }

    const owner = await findOwner(this.users);
    if (!owner) {
      log('Todavía no hay usuario propietario: se omiten los datos de su perfil.');
      return;
    }

    // El contenido que existía antes de que hubiera perfiles pasa a ser del propietario.
    await this.projects.claimOrphans(owner.id);
    await this.experiences.claimOrphans(owner.id);
    await this.documents.claimOrphans(owner.id);

    if ((await this.projects.countByUser(owner.id)) === 0) for (const item of PROJECTS_SEED) await this.projects.create(owner.id, item);
    if ((await this.experiences.countByUser(owner.id)) === 0) for (const item of EXPERIENCE_SEED) await this.experiences.create(owner.id, item);
    if ((await this.education.countByUser(owner.id)) === 0) for (const item of EDUCATION_SEED) await this.education.create(owner.id, item);
    if ((await this.documents.countByUser(owner.id)) === 0) for (const item of DOCUMENTS_SEED) await this.documents.create(owner.id, item);
    if ((await this.languages.countByUser(owner.id)) === 0) for (const item of LANGUAGES_SEED) await this.languages.create(owner.id, item);
    for (const section of PROFILE_SECTIONS_SEED) await this.sections.ensure(owner.id, section.type);
    log(`Perfil del propietario al día: ${owner.email}`);
  }
}

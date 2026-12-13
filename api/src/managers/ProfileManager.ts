import { HttpError } from '../core/errors';
import type { DocumentDao } from '../daos/DocumentDao';
import type { EducationDao } from '../daos/EducationDao';
import type { ExperienceDao } from '../daos/ExperienceDao';
import type { LanguageDao } from '../daos/LanguageDao';
import type { ProfileSectionDao } from '../daos/ProfileSectionDao';
import type { ProjectDao } from '../daos/ProjectDao';
import type { UserDao } from '../daos/UserDao';
import type { Profile, ProfileContentType } from '../models/Profile';

/** Perfil público de un usuario: sus datos y las secciones que lo componen. */
export class ProfileManager {
  constructor(
    private readonly users: UserDao,
    private readonly projects: ProjectDao,
    private readonly experiences: ExperienceDao,
    private readonly education: EducationDao,
    private readonly languages: LanguageDao,
    private readonly documents: DocumentDao,
    private readonly sections: ProfileSectionDao,
  ) {}

  async getBySlug(slug: string): Promise<Profile> {
    const user = await this.users.findBySlug(slug.trim().toLowerCase());
    if (!user || !user.verifiedAt) throw HttpError.notFound('PROFILE_NOT_FOUND', 'Este perfil no existe.');

    const [projects, experience, education, languages, documents, sections] = await Promise.all([
      this.projects.listVisibleByUser(user.id),
      this.experiences.listVisibleByUser(user.id),
      this.education.listVisibleByUser(user.id),
      this.languages.listVisibleByUser(user.id),
      this.documents.listVisibleByUser(user.id),
      this.sections.listVisibleByUser(user.id),
    ]);

    const available: ProfileContentType[] = [];
    if (projects.length) available.push('projects');
    if (experience.length) available.push('experience');
    if (education.length) available.push('education');
    if (languages.length) available.push('languages');
    if (documents.length) available.push('documents');

    return {
      slug: user.slug,
      name: user.name ?? user.slug,
      sections: sections.filter((type) => available.includes(type)),
      available,
      projects,
      experience,
      education,
      languages,
      documents,
    };
  }
}

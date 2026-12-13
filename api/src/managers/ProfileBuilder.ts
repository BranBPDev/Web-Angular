import type { EducationDao } from '../daos/EducationDao';
import type { ExperienceDao } from '../daos/ExperienceDao';
import type { LanguageDao } from '../daos/LanguageDao';
import type { ProfileSectionDao } from '../daos/ProfileSectionDao';
import type { ExtractedProfile } from '../models/Extraction';
import type { AnalysisSummary } from '../models/UserFile';
import { levelToProficiency } from '../utils/languageLevel';
import type { ImageSearchManager } from './ImageSearchManager';

/** Guarda en la base de datos, para un usuario, los datos extraídos de un documento. */
export class ProfileBuilder {
  constructor(
    private readonly experiences: ExperienceDao,
    private readonly education: EducationDao,
    private readonly languages: LanguageDao,
    private readonly sections: ProfileSectionDao,
    private readonly images: ImageSearchManager,
  ) {}

  /**
   * Sustituye lo que ese mismo documento había generado antes y añade lo nuevo, sin duplicar lo que el usuario
   * ya tenía (de otros documentos o escrito a mano). Devuelve cuántos datos se han añadido.
   */
  async apply(userId: string, fileId: string, data: ExtractedProfile): Promise<AnalysisSummary> {
    await Promise.all([
      this.experiences.deleteBySourceFile(fileId),
      this.education.deleteBySourceFile(fileId),
      this.languages.deleteBySourceFile(fileId),
    ]);
    const summary: AnalysisSummary = { experience: 0, education: 0, languages: 0 };

    for (const item of data.experience) {
      if (await this.experiences.existsSimilar(userId, item.company, Number(item.startDate.slice(0, 4)))) continue;
      const id = await this.experiences.create(
        userId,
        {
          title: item.company,
          role: item.role,
          location: item.location,
          description: item.description,
          startDate: item.startDate,
          endDate: item.endDate,
          datePrecision: item.datePrecision,
          image: null,
          imageCredit: null,
          imageSourceUrl: null,
          position: 0,
        },
        fileId,
      );
      summary.experience++;

      const image = await this.images.findLogo(item.company);
      if (id && image) await this.experiences.setImage(id, image.url, image.credit, image.sourceUrl);
    }
    if (summary.experience > 0) await this.experiences.reorderChronologically(userId);

    for (const item of data.education) {
      if (await this.education.existsSimilar(userId, item.title, item.institution)) continue;
      await this.education.create(userId, item, fileId);
      summary.education++;
    }

    let position = await this.languages.countByUser(userId);
    for (const item of data.languages) {
      if (await this.languages.existsByName(userId, item.name)) continue;
      await this.languages.create(userId, { name: item.name, level: item.level, proficiency: levelToProficiency(item.level), position: ++position }, fileId);
      summary.languages++;
    }

    // Las secciones con datos aparecen en el perfil.
    if ((await this.experiences.countByUser(userId)) > 0) await this.sections.ensure(userId, 'experience');
    if ((await this.education.countByUser(userId)) > 0) await this.sections.ensure(userId, 'education');
    if ((await this.languages.countByUser(userId)) > 0) await this.sections.ensure(userId, 'languages');
    return summary;
  }
}

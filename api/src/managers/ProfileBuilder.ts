import type { EducationDao } from '../daos/EducationDao';
import type { ExperienceDao } from '../daos/ExperienceDao';
import type { LanguageDao } from '../daos/LanguageDao';
import type { ProfileSectionDao } from '../daos/ProfileSectionDao';
import type { ExtractedProfile } from '../models/Extraction';
import type { AnalysisSummary } from '../models/UserFile';
import { levelToProficiency } from '../utils/languageLevel';
import type { ImageSearchManager } from './ImageSearchManager';

const IMAGE_SEARCH_TIMEOUT_MS = 2500;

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
   *
   * Es rápido a propósito: cada fase hace todas sus consultas a la vez, así que son cuatro viajes a la base de datos y no
   * una consulta detrás de otra. La búsqueda de imágenes (lenta, depende de un servicio externo) se hace aparte.
   */
  async apply(userId: string, fileId: string, data: ExtractedProfile): Promise<AnalysisSummary> {
    await Promise.all([
      this.experiences.deleteBySourceFile(fileId),
      this.education.deleteBySourceFile(fileId),
      this.languages.deleteBySourceFile(fileId),
    ]);
    const [knownExperience, knownEducation, knownLanguages] = await Promise.all([
      this.experiences.existingKeys(userId),
      this.education.existingKeys(userId),
      this.languages.existingNames(userId),
    ]);

    const summary: AnalysisSummary = { experience: 0, education: 0, languages: 0 };
    const tasks: Promise<unknown>[] = [];

    for (const item of data.experience) {
      const key = `${item.company.toLowerCase()}|${item.startDate.slice(0, 4)}`;
      if (knownExperience.has(key)) continue;
      knownExperience.add(key);
      summary.experience++;
      tasks.push(
        this.experiences.create(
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
        ),
      );
    }
    for (const item of data.education) {
      const key = `${item.title.toLowerCase()}|${item.institution.toLowerCase()}`;
      if (knownEducation.has(key)) continue;
      knownEducation.add(key);
      summary.education++;
      tasks.push(this.education.create(userId, item, fileId));
    }
    let position = knownLanguages.size;
    for (const item of data.languages) {
      const key = item.name.toLowerCase();
      if (knownLanguages.has(key)) continue;
      knownLanguages.add(key);
      summary.languages++;
      tasks.push(this.languages.create(userId, { name: item.name, level: item.level, proficiency: levelToProficiency(item.level), position: ++position }, fileId));
    }
    await Promise.all(tasks);

    // Las secciones con datos aparecen en el perfil, y la experiencia queda en orden cronológico.
    const none = Promise.resolve();
    await Promise.all([
      summary.experience > 0 ? this.experiences.reorderChronologically(userId) : none,
      knownExperience.size > 0 ? this.sections.ensure(userId, 'experience') : none,
      knownEducation.size > 0 ? this.sections.ensure(userId, 'education') : none,
      knownLanguages.size > 0 ? this.sections.ensure(userId, 'languages') : none,
    ]);
    return summary;
  }

  /** Busca a la vez la imagen de cada empresa que aún no la tiene, con un tiempo máximo por búsqueda. Devuelve cuántas encontró. */
  async completeImages(userId: string): Promise<number> {
    const pending = await this.experiences.listWithoutImage(userId);
    let found = 0;
    await Promise.all(
      pending.map(async (item) => {
        const image = await Promise.race([this.images.findLogo(item.title), new Promise<null>((resolve) => setTimeout(() => resolve(null), IMAGE_SEARCH_TIMEOUT_MS))]);
        if (!image) return;
        await this.experiences.setImage(item.id, image.url, image.credit, image.sourceUrl);
        found++;
      }),
    );
    return found;
  }
}

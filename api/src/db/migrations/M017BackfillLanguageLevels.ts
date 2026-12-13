import { LanguageDao } from '../../daos/LanguageDao';
import { ProfileSectionDao } from '../../daos/ProfileSectionDao';
import { levelToProficiency } from '../../utils/languageLevel';
import type { Database } from '../Database';
import type { Migration } from '../Migration';

/** Migración de datos: calcula el nivel numérico de los idiomas existentes y ordena las secciones. */
export class M017BackfillLanguageLevels implements Migration {
  readonly id = '017_backfill_language_levels';
  readonly description = 'Nivel numérico de los idiomas y orden de las secciones';

  async up(db: Database): Promise<void> {
    const languages = new LanguageDao(db);
    for (const language of await languages.listLevels()) {
      await languages.setProficiency(language.id, levelToProficiency(language.level));
    }
    await new ProfileSectionDao(db).applyDefaultOrder();
  }
}

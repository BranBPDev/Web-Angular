import { LanguageDao } from '../../daos/LanguageDao';
import { levelToProficiency } from '../../utils/languageLevel';
import type { Database } from '../Database';
import type { Migration } from '../Migration';

/** Migración de datos: recalcula el nivel numérico de los idiomas con la escala corregida. */
export class M020RecalculateLanguageLevels implements Migration {
  readonly id = '020_recalculate_language_levels';
  readonly description = 'Escala corregida del nivel de idiomas';

  async up(db: Database): Promise<void> {
    const languages = new LanguageDao(db);
    for (const language of await languages.listLevels()) {
      await languages.setProficiency(language.id, levelToProficiency(language.level));
    }
  }
}

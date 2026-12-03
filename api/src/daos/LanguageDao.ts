import { BaseDao } from './BaseDao';
import type { Language, NewLanguage } from '../models/Language';

export class LanguageDao extends BaseDao {
  listVisibleByUser(userId: string): Promise<Language[]> {
    return this.db.query<Language>(
      'select id, name, level from languages where visible and user_id = $1 order by position, created_at',
      [userId],
    );
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('languages', userId);
  }

  async create(userId: string, language: NewLanguage): Promise<void> {
    await this.db.query('insert into languages (user_id, name, level, position) values ($1, $2, $3, $4)', [
      userId,
      language.name,
      language.level,
      language.position,
    ]);
  }
}

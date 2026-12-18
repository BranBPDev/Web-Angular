import { BaseDao } from './BaseDao';
import type { Language, NewLanguage } from '../models/Language';

interface LanguageRow {
  id: string;
  name: string;
  level: string;
  proficiency: number;
}

export class LanguageDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<Language[]> {
    const rows = await this.db.query<LanguageRow>(
      'select id, name, level, proficiency from languages where visible and user_id = $1 order by position, created_at',
      [userId],
    );
    return rows.map((row) => ({ id: row.id, name: row.name, level: row.level, proficiency: Number(row.proficiency) }));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('languages', userId);
  }

  async create(userId: string, language: NewLanguage, sourceFileId: string | null = null): Promise<void> {
    await this.db.query(
      `insert into languages (user_id, name, level, proficiency, position, source, source_file_id)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, language.name, language.level, language.proficiency, language.position, sourceFileId ? 'ai' : 'manual', sourceFileId],
    );
  }

  async existsByName(userId: string, name: string): Promise<boolean> {
    return (await this.one<{ id: string }>('select id from languages where user_id = $1 and lower(name) = lower($2)', [userId, name])) !== null;
  }

  async existingNames(userId: string): Promise<Set<string>> {
    const rows = await this.db.query<{ name: string }>('select lower(name) as name from languages where user_id = $1', [userId]);
    return new Set(rows.map((row) => row.name));
  }

  async deleteBySourceFile(fileId: string): Promise<void> {
    await this.db.query('delete from languages where source_file_id = $1', [fileId]);
  }

  listLevels(): Promise<{ id: string; level: string }[]> {
    return this.db.query<{ id: string; level: string }>('select id, level from languages');
  }

  async setProficiency(id: string, proficiency: number): Promise<void> {
    await this.db.query('update languages set proficiency = $2, updated_at = now() where id = $1', [id, proficiency]);
  }
}

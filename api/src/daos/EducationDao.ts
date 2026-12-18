import { BaseDao } from './BaseDao';
import type { Education, NewEducation } from '../models/Education';

interface EducationRow {
  id: string;
  title: string;
  institution: string;
  start_date: string;
  end_date: string | null;
  date_precision: string;
}

export class EducationDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<Education[]> {
    const rows = await this.db.query<EducationRow>(
      `select id, title, institution,
              to_char(start_date, 'YYYY-MM-DD') as start_date,
              to_char(end_date, 'YYYY-MM-DD') as end_date,
              date_precision
         from education
        where visible and user_id = $1
        order by start_date, created_at`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      institution: row.institution,
      startDate: row.start_date,
      endDate: row.end_date,
      datePrecision: row.date_precision === 'month' ? 'month' : 'year',
    }));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('education', userId);
  }

  async create(userId: string, education: NewEducation, sourceFileId: string | null = null): Promise<void> {
    await this.db.query(
      `insert into education (user_id, title, institution, start_date, end_date, date_precision, source, source_file_id)
       values ($1, $2, $3, $4::date, $5::date, $6, $7, $8)`,
      [
        userId,
        education.title,
        education.institution,
        education.startDate,
        education.endDate,
        education.datePrecision,
        sourceFileId ? 'ai' : 'manual',
        sourceFileId,
      ],
    );
  }

  async existsSimilar(userId: string, title: string, institution: string): Promise<boolean> {
    const row = await this.one<{ id: string }>(
      'select id from education where user_id = $1 and lower(title) = lower($2) and lower(institution) = lower($3)',
      [userId, title, institution],
    );
    return row !== null;
  }

  async existingKeys(userId: string): Promise<Set<string>> {
    const rows = await this.db.query<{ title: string; institution: string }>('select lower(title) as title, lower(institution) as institution from education where user_id = $1', [userId]);
    return new Set(rows.map((row) => `${row.title}|${row.institution}`));
  }

  async deleteBySourceFile(fileId: string): Promise<void> {
    await this.db.query('delete from education where source_file_id = $1', [fileId]);
  }
}

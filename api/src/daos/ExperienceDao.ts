import { BaseDao } from './BaseDao';
import type { Experience, NewExperience } from '../models/Experience';

interface ExperienceRow {
  id: string;
  title: string;
  role: string;
  location: string | null;
  description: string;
  start_date: string;
  end_date: string | null;
  date_precision: string;
  image: string | null;
  image_credit: string | null;
  image_source_url: string | null;
}

export class ExperienceDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<Experience[]> {
    const rows = await this.db.query<ExperienceRow>(
      `select id, title, role, location, description,
              to_char(start_date, 'YYYY-MM-DD') as start_date,
              to_char(end_date, 'YYYY-MM-DD') as end_date,
              date_precision, image, image_credit, image_source_url
         from experiences
        where visible and user_id = $1
        order by position, start_date`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      role: row.role,
      location: row.location,
      description: row.description,
      startDate: row.start_date,
      endDate: row.end_date,
      datePrecision: row.date_precision === 'month' ? 'month' : 'year',
      image: row.image,
      imageCredit: row.image_credit,
      imageSourceUrl: row.image_source_url,
    }));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('experiences', userId);
  }

  claimOrphans(userId: string): Promise<void> {
    return this.claimRows('experiences', userId);
  }

  /** Crea una experiencia y devuelve su identificador. */
  async create(userId: string, experience: NewExperience, sourceFileId: string | null = null): Promise<string> {
    const row = await this.one<{ id: string }>(
      `insert into experiences (user_id, title, role, location, description, start_date, end_date, date_precision,
                                image, image_credit, image_source_url, position, source, source_file_id)
       values ($1, $2, $3, $4, $5, $6::date, $7::date, $8, $9, $10, $11, $12, $13, $14)
       returning id`,
      [
        userId,
        experience.title,
        experience.role,
        experience.location,
        experience.description,
        experience.startDate,
        experience.endDate,
        experience.datePrecision,
        experience.image,
        experience.imageCredit,
        experience.imageSourceUrl,
        experience.position,
        sourceFileId ? 'ai' : 'manual',
        sourceFileId,
      ],
    );
    return row?.id ?? '';
  }

  /** Claves (empresa en minúsculas y año de inicio) de las experiencias que ya tiene el usuario. */
  async existingKeys(userId: string): Promise<Set<string>> {
    const rows = await this.db.query<{ title: string; year: number }>(
      'select lower(title) as title, extract(year from start_date)::int as year from experiences where user_id = $1',
      [userId],
    );
    return new Set(rows.map((row) => `${row.title}|${row.year}`));
  }

  /** Experiencias generadas desde un documento que todavía no tienen imagen. */
  listWithoutImage(userId: string): Promise<{ id: string; title: string }[]> {
    return this.db.query<{ id: string; title: string }>("select id, title from experiences where user_id = $1 and source = 'ai' and image is null", [userId]);
  }

  async setImage(id: string, image: string, credit: string, sourceUrl: string): Promise<void> {
    await this.db.query('update experiences set image = $2, image_credit = $3, image_source_url = $4, updated_at = now() where id = $1', [
      id,
      image,
      credit,
      sourceUrl,
    ]);
  }

  async existsSimilar(userId: string, title: string, startYear: number): Promise<boolean> {
    const row = await this.one<{ id: string }>(
      'select id from experiences where user_id = $1 and lower(title) = lower($2) and extract(year from start_date) = $3',
      [userId, title, startYear],
    );
    return row !== null;
  }

  async deleteBySourceFile(fileId: string): Promise<void> {
    await this.db.query('delete from experiences where source_file_id = $1', [fileId]);
  }

  /** Numera las experiencias de un usuario de la más antigua a la más reciente. */
  async reorderChronologically(userId: string): Promise<void> {
    await this.db.query(
      `update experiences e set position = o.rank
         from (select id, row_number() over (order by start_date, created_at) as rank from experiences where user_id = $1) o
        where e.id = o.id`,
      [userId],
    );
  }

  /** Cambia el título y la posición de una experiencia identificada por su título actual. */
  async retitle(currentTitle: string, newTitle: string, position: number): Promise<void> {
    await this.db.query('update experiences set title = $2, position = $3, updated_at = now() where title = $1', [
      currentTitle,
      newTitle,
      position,
    ]);
  }
}

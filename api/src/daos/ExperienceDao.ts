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
}

export class ExperienceDao extends BaseDao {
  async listVisible(): Promise<Experience[]> {
    const rows = await this.db.query<ExperienceRow>(
      `select id, title, role, location, description,
              to_char(start_date, 'YYYY-MM-DD') as start_date,
              to_char(end_date, 'YYYY-MM-DD') as end_date,
              date_precision, image
         from experiences
        where visible
        order by position, start_date desc`,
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
    }));
  }

  count(): Promise<number> {
    return this.countRows('experiences');
  }

  async create(experience: NewExperience): Promise<void> {
    await this.db.query(
      `insert into experiences (title, role, location, description, start_date, end_date, date_precision, image, position)
       values ($1, $2, $3, $4, $5::date, $6::date, $7, $8, $9)`,
      [
        experience.title,
        experience.role,
        experience.location,
        experience.description,
        experience.startDate,
        experience.endDate,
        experience.datePrecision,
        experience.image,
        experience.position,
      ],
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

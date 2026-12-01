import { ExperienceDao } from '../../daos/ExperienceDao';
import type { Database } from '../Database';
import type { Migration } from '../Migration';

/** Migración de datos: experiencia laboral en orden cronológico (la más antigua primero). */
export class M007ExperienceOrder implements Migration {
  readonly id = '007_experience_order';
  readonly description = 'Experiencia laboral en orden cronológico';

  async up(db: Database): Promise<void> {
    const experiences = new ExperienceDao(db);
    await experiences.retitle('Hotusa', 'Grupo Hotusa', 1);
    await experiences.retitle('Grupo Hotusa', 'Grupo Hotusa', 1);
    await experiences.retitle('Bar Parada', 'Bar Parada', 2);
    await experiences.retitle('Hotel Vilaseco', 'Hotel Vilaseco', 3);
    await experiences.retitle('BIG Formación', 'BIG Formación', 4);
  }
}

import { DocumentDao } from '../daos/DocumentDao';
import { EducationDao } from '../daos/EducationDao';
import { ExperienceDao } from '../daos/ExperienceDao';
import { LandingDao } from '../daos/LandingDao';
import { LanguageDao } from '../daos/LanguageDao';
import { ProfileSectionDao } from '../daos/ProfileSectionDao';
import { ProjectDao } from '../daos/ProjectDao';
import { UserDao } from '../daos/UserDao';
import { Database } from '../db/Database';
import { MIGRATIONS } from '../db/migrations';
import { Migrator } from '../db/Migrator';
import { ContentSeed } from '../db/seeds/ContentSeed';

/** Pone la base de datos al día: migraciones pendientes y datos iniciales. Se ejecuta en cada despliegue de la API. */
async function main(): Promise<void> {
  const url = process.env['NEON_DATABASE_URL'];
  if (!url) throw new Error('Falta la variable NEON_DATABASE_URL.');

  const db = new Database(url);
  await new Migrator(db, MIGRATIONS).run(console.log);
  await new ContentSeed(
    new UserDao(db),
    new ProjectDao(db),
    new ExperienceDao(db),
    new EducationDao(db),
    new DocumentDao(db),
    new LanguageDao(db),
    new ProfileSectionDao(db),
    new LandingDao(db),
  ).run(console.log);
  console.log('Base de datos al día.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

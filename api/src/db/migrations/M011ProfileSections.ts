import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M011ProfileSections implements Migration {
  readonly id = '011_profile_sections';
  readonly description = 'Secciones de la página principal de cada perfil';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists profile_sections (
         id uuid primary key default gen_random_uuid(),
         user_id uuid not null references users(id) on delete cascade,
         type text not null check (type in ('projects', 'experience', 'languages')),
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         unique (user_id, type)
       )`,
    ]);
  }
}

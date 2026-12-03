import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M010Languages implements Migration {
  readonly id = '010_languages';
  readonly description = 'Idiomas de cada usuario';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists languages (
         id uuid primary key default gen_random_uuid(),
         user_id uuid not null references users(id) on delete cascade,
         name text not null,
         level text not null,
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
      'create index if not exists languages_user_id_idx on languages (user_id)',
    ]);
  }
}

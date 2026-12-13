import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M015Education implements Migration {
  readonly id = '015_education';
  readonly description = 'Formación académica';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists education (
         id uuid primary key default gen_random_uuid(),
         user_id uuid not null references users(id) on delete cascade,
         title text not null,
         institution text not null,
         start_date date not null,
         end_date date,
         date_precision text not null default 'year' check (date_precision in ('year', 'month')),
         visible boolean not null default true,
         source text not null default 'manual',
         source_file_id uuid references user_files(id) on delete cascade,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
      'create index if not exists education_user_id_idx on education (user_id)',
      'alter table profile_sections drop constraint if exists profile_sections_type_check',
      "alter table profile_sections add constraint profile_sections_type_check check (type in ('projects', 'experience', 'education', 'languages'))",
    ]);
  }
}

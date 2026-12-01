import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M004Content implements Migration {
  readonly id = '004_content';
  readonly description = 'Proyectos y experiencia laboral';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists projects (
         id uuid primary key default gen_random_uuid(),
         name text not null,
         url text not null,
         image text not null,
         kind text not null check (kind in ('web', 'repo')),
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
      `create table if not exists experiences (
         id uuid primary key default gen_random_uuid(),
         title text not null,
         role text not null,
         location text,
         description text not null,
         start_date date not null,
         end_date date,
         date_precision text not null default 'month' check (date_precision in ('year', 'month')),
         image text,
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
    ]);
  }
}

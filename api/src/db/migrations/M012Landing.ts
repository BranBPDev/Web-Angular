import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M012Landing implements Migration {
  readonly id = '012_landing';
  readonly description = 'Contenido de la página de inicio';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists landing_sections (
         id uuid primary key default gen_random_uuid(),
         type text not null check (type in ('hero', 'steps', 'features', 'banner')),
         eyebrow text,
         title text not null,
         subtitle text,
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
      `create table if not exists landing_items (
         id uuid primary key default gen_random_uuid(),
         section_id uuid not null references landing_sections(id) on delete cascade,
         icon text not null,
         title text not null,
         text text not null,
         tag text,
         position integer not null default 0
       )`,
    ]);
  }
}

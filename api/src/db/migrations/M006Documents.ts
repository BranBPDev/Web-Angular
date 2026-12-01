import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M006Documents implements Migration {
  readonly id = '006_documents';
  readonly description = 'Bloques de la página de documentos';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists document_blocks (
         id uuid primary key default gen_random_uuid(),
         type text not null check (type in ('heading', 'file')),
         title text not null,
         file_url text,
         position integer not null default 0,
         visible boolean not null default true,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         constraint document_blocks_file_has_url check (type <> 'file' or file_url is not null)
       )`,
    ]);
  }
}

import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M014UserFiles implements Migration {
  readonly id = '014_user_files';
  readonly description = 'Documentos subidos por los usuarios';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists user_files (
         id uuid primary key default gen_random_uuid(),
         user_id uuid not null references users(id) on delete cascade,
         file_name text not null,
         mime_type text not null,
         size_bytes integer not null,
         content_base64 text not null,
         analysis_status text not null default 'pending' check (analysis_status in ('pending', 'done', 'failed')),
         analysis_summary jsonb,
         analysis_error text,
         analyzed_at timestamptz,
         created_at timestamptz not null default now()
       )`,
      'create index if not exists user_files_user_id_idx on user_files (user_id)',
    ]);
  }
}

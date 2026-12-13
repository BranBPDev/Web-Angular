import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M016DerivedContent implements Migration {
  readonly id = '016_derived_content';
  readonly description = 'Datos extraídos de documentos, nivel de idiomas y créditos de imagen';

  async up(db: Database): Promise<void> {
    await db.exec([
      "alter table experiences add column if not exists source text not null default 'manual'",
      'alter table experiences add column if not exists source_file_id uuid references user_files(id) on delete cascade',
      'alter table experiences add column if not exists image_credit text',
      'alter table experiences add column if not exists image_source_url text',
      'alter table languages add column if not exists proficiency smallint not null default 50',
      "alter table languages add column if not exists source text not null default 'manual'",
      'alter table languages add column if not exists source_file_id uuid references user_files(id) on delete cascade',
      'alter table document_blocks add column if not exists file_id uuid references user_files(id) on delete cascade',
      'alter table document_blocks drop constraint if exists document_blocks_file_has_url',
      "alter table document_blocks add constraint document_blocks_file_has_url check (type <> 'file' or file_url is not null or file_id is not null)",
    ]);
  }
}

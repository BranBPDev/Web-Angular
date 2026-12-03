import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M009ContentOwnership implements Migration {
  readonly id = '009_content_ownership';
  readonly description = 'El contenido pasa a pertenecer a cada usuario';

  async up(db: Database): Promise<void> {
    await db.exec(
      ['projects', 'experiences', 'document_blocks'].flatMap((table) => [
        `alter table ${table} add column if not exists user_id uuid references users(id) on delete cascade`,
        `create index if not exists ${table}_user_id_idx on ${table} (user_id)`,
      ]),
    );
  }
}

import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M008UserSlug implements Migration {
  readonly id = '008_user_slug';
  readonly description = 'Dirección propia de cada usuario (slug)';

  async up(db: Database): Promise<void> {
    await db.exec([
      'alter table users add column if not exists slug text',
      'create unique index if not exists users_slug_key on users (slug) where slug is not null',
    ]);
  }
}

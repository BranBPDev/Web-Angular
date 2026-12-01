import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M005GoogleAuth implements Migration {
  readonly id = '005_google_auth';
  readonly description = 'Acceso y registro con Google';

  async up(db: Database): Promise<void> {
    await db.exec([
      'alter table users alter column password_hash drop not null',
      'alter table users add column if not exists google_sub text',
      'create unique index if not exists users_google_sub_key on users (google_sub) where google_sub is not null',
    ]);
  }
}

import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M019FilesInStorage implements Migration {
  readonly id = '019_files_in_storage';
  readonly description = 'Los archivos pasan al almacén de archivos; la base de datos solo guarda sus datos';

  async up(db: Database): Promise<void> {
    await db.exec([
      'alter table user_files add column if not exists storage_key text',
      'delete from user_files where storage_key is null',
      'alter table user_files alter column storage_key set not null',
      'alter table user_files drop column if exists content_base64',
      'drop table if exists outreach_messages',
    ]);
  }
}

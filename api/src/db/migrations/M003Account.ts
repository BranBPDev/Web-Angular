import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M003Account implements Migration {
  readonly id = '003_account';
  readonly description = 'Nombre de usuario y códigos de verificación por finalidad';

  async up(db: Database): Promise<void> {
    await db.exec([
      'alter table users add column if not exists name text',
      `do $$
       begin
         if to_regclass('public.verification_codes') is null and to_regclass('public.email_verification_codes') is not null then
           alter table email_verification_codes add column if not exists purpose text not null default 'email_verification';
           alter table email_verification_codes add column if not exists payload text;
           alter table email_verification_codes drop constraint if exists email_verification_codes_pkey;
           alter table email_verification_codes add primary key (user_id, purpose);
           alter table email_verification_codes rename to verification_codes;
         end if;
       end $$`,
    ]);
  }
}

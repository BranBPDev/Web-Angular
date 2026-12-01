import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M001InitialSchema implements Migration {
  readonly id = '001_initial_schema';
  readonly description = 'Usuarios y códigos de verificación';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists users (
         id uuid primary key default gen_random_uuid(),
         email text not null,
         password_hash text not null,
         verified_at timestamptz,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now(),
         constraint users_email_lowercase check (email = lower(email))
       )`,
      'create unique index if not exists users_email_key on users (email)',
      // En bases ya migradas esta tabla se llama verification_codes (ver M003): no se vuelve a crear la antigua.
      `do $$
       begin
         if to_regclass('public.verification_codes') is null then
           create table if not exists email_verification_codes (
             user_id uuid primary key references users(id) on delete cascade,
             code_hash text not null,
             attempts smallint not null default 0,
             expires_at timestamptz not null,
             created_at timestamptz not null default now()
           );
         end if;
       end $$`,
    ]);
  }
}

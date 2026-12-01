import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M002UserRoles implements Migration {
  readonly id = '002_user_roles';
  readonly description = 'Roles de usuario (user y admin)';

  async up(db: Database): Promise<void> {
    await db.exec([
      `do $$
       begin
         if not exists (select 1 from pg_type where typname = 'user_role') then
           create type user_role as enum ('user', 'admin');
         end if;
       end $$`,
      "alter table users add column if not exists role user_role not null default 'user'",
    ]);
  }
}

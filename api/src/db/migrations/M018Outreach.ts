import type { Database } from '../Database';
import type { Migration } from '../Migration';

export class M018Outreach implements Migration {
  readonly id = '018_outreach';
  readonly description = 'Registro de los correos del bot de búsqueda de empleo';

  async up(db: Database): Promise<void> {
    await db.exec([
      `create table if not exists outreach_messages (
         id uuid primary key default gen_random_uuid(),
         user_id uuid not null references users(id) on delete cascade,
         mode text not null check (mode in ('test', 'live')),
         target_name text not null,
         recipient text not null,
         subject text not null,
         status text not null check (status in ('sent', 'failed')),
         error text,
         created_at timestamptz not null default now()
       )`,
      'create index if not exists outreach_messages_user_id_idx on outreach_messages (user_id, created_at desc)',
    ]);
  }
}

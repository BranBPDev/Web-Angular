import type { Database } from './Database';
import type { Migration } from './Migration';

/** Aplica, por orden, las migraciones pendientes y deja constancia de las ya aplicadas. */
export class Migrator {
  constructor(private readonly db: Database, private readonly migrations: readonly Migration[]) {}

  async run(log: (message: string) => void = () => undefined): Promise<void> {
    await this.db.query(
      `create table if not exists schema_migrations (
         id text primary key,
         description text not null,
         applied_at timestamptz not null default now()
       )`,
    );
    const applied = new Set((await this.db.query<{ id: string }>('select id from schema_migrations')).map((row) => row.id));

    for (const migration of this.migrations) {
      if (applied.has(migration.id)) continue;
      log(`Aplicando ${migration.id}: ${migration.description}`);
      await migration.up(this.db);
      await this.db.query('insert into schema_migrations (id, description) values ($1, $2)', [migration.id, migration.description]);
    }
  }
}

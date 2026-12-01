import type { Database } from '../db/Database';

export abstract class BaseDao {
  constructor(protected readonly db: Database) {}

  protected async one<T>(text: string, params: unknown[] = []): Promise<T | null> {
    const rows = await this.db.query<T>(text, params);
    return rows[0] ?? null;
  }

  /** Número de filas de una tabla (el nombre lo fija el código, nunca el usuario). */
  protected async countRows(table: string): Promise<number> {
    const row = await this.one<{ total: string }>(`select count(*) as total from ${table}`);
    return Number(row?.total ?? 0);
  }
}

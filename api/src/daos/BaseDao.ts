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

  /** Número de filas de una tabla que pertenecen a un usuario. */
  protected async countRowsOf(table: string, userId: string): Promise<number> {
    const row = await this.one<{ total: string }>(`select count(*) as total from ${table} where user_id = $1`, [userId]);
    return Number(row?.total ?? 0);
  }

  /** Asigna a un usuario las filas que todavía no tienen propietario. */
  protected async claimRows(table: string, userId: string): Promise<void> {
    await this.db.query(`update ${table} set user_id = $1 where user_id is null`, [userId]);
  }
}

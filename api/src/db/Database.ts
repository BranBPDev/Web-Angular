import { neon } from '@neondatabase/serverless';

/** Acceso a Neon por HTTP (apto para Workers). */
export class Database {
  private readonly sql: ReturnType<typeof neon>;

  constructor(connectionString: string) {
    this.sql = neon(connectionString);
  }

  async query<T>(text: string, params: unknown[] = []): Promise<T[]> {
    return (await this.sql.query(text, params)) as T[];
  }

  /** Ejecuta varias sentencias, una tras otra (el driver HTTP no admite varias en una sola consulta). */
  async exec(statements: readonly string[]): Promise<void> {
    for (const statement of statements) await this.query(statement);
  }
}

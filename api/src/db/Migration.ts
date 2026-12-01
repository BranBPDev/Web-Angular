import type { Database } from './Database';

/** Un cambio versionado de la base de datos. Debe ser idempotente: aplicarlo dos veces no rompe nada. */
export interface Migration {
  readonly id: string;
  readonly description: string;
  up(db: Database): Promise<void>;
}

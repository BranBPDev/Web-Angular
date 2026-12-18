import { LandingDao } from '../../daos/LandingDao';
import type { Database } from '../Database';
import type { Migration } from '../Migration';

/** Migración de datos: la dirección de los perfiles es /profile?u=usuario (antes /u/usuario). */
export class M021ProfileAddress implements Migration {
  readonly id = '021_profile_address';
  readonly description = 'Dirección de los perfiles con parámetro u';

  async up(db: Database): Promise<void> {
    await new LandingDao(db).replaceText('branbp.com/u/tu-nombre', 'branbp.com/profile?u=tu-nombre');
  }
}

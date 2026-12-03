import { UserDao } from '../../daos/UserDao';
import { SlugManager } from '../../managers/SlugManager';
import { OWNER } from '../../config/owner';
import type { Database } from '../Database';
import type { Migration } from '../Migration';
import { findOwner } from '../seeds/owner';

/** Migración de datos: da su dirección propia a los usuarios que ya existían. */
export class M013BackfillSlugs implements Migration {
  readonly id = '013_backfill_slugs';
  readonly description = 'Direcciones propias para los usuarios existentes';

  async up(db: Database): Promise<void> {
    const users = new UserDao(db);
    const slugs = new SlugManager(users);
    const owner = await findOwner(users);

    for (const user of await users.listWithoutSlug()) {
      const base = owner && user.id === owner.id ? OWNER.slug : (user.email.split('@')[0] ?? 'usuario');
      await users.setSlug(user.id, await slugs.generate(base));
    }
  }
}

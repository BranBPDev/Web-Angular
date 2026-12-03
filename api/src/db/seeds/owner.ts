import { OWNER } from '../../config/owner';
import type { UserDao } from '../../daos/UserDao';
import type { User } from '../../models/User';

/** Propietario de la web: el usuario con el correo configurado o, si no existe, el primer administrador. */
export async function findOwner(users: UserDao): Promise<User | null> {
  return (await users.findByEmail(OWNER.email)) ?? (await users.findFirstAdmin());
}

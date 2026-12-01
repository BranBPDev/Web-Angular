import { UserDao } from '../daos/UserDao';
import { Database } from '../db/Database';
import { USER_ROLES, type UserRole } from '../models/Role';

/** Cambia el rol de un usuario. Uso: set-role <correo> <user|admin> */
async function main(): Promise<void> {
  const url = process.env['NEON_DATABASE_URL'];
  const email = process.argv[2]?.trim().toLowerCase();
  const role = process.argv[3]?.trim() as UserRole | undefined;

  if (!url) throw new Error('Falta la variable NEON_DATABASE_URL.');
  if (!email || !role || !USER_ROLES.includes(role)) throw new Error(`Uso: set-role <correo> <${USER_ROLES.join('|')}>`);

  const user = await new UserDao(new Database(url)).updateRole(email, role);
  if (!user) throw new Error(`No existe ningún usuario con el correo ${email}.`);
  console.log(`${user.email} ahora tiene el rol "${user.role}".`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

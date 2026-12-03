import type { UserDao } from '../daos/UserDao';
import { toSlug } from '../utils/slug';

/** Genera direcciones propias únicas para los usuarios. */
export class SlugManager {
  constructor(private readonly users: UserDao) {}

  async generate(base: string): Promise<string> {
    const root = toSlug(base);
    let candidate = root;
    for (let attempt = 2; await this.users.slugExists(candidate); attempt++) candidate = `${root}-${attempt}`;
    return candidate;
  }
}

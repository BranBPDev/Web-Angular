import { BaseDao } from './BaseDao';
import { parseRole } from '../models/Role';
import type { UserRole } from '../models/Role';
import type { User } from '../models/User';

interface UserRow {
  id: string;
  email: string;
  slug: string | null;
  name: string | null;
  password_hash: string | null;
  google_sub: string | null;
  role: string;
  verified_at: string | Date | null;
  created_at: string | Date;
}

export class UserDao extends BaseDao {
  async findByEmail(email: string): Promise<User | null> {
    return this.map(await this.one<UserRow>('select * from users where email = $1', [email]));
  }

  async findById(id: string): Promise<User | null> {
    return this.map(await this.one<UserRow>('select * from users where id = $1', [id]));
  }

  async create(email: string, passwordHash: string, slug: string): Promise<User> {
    const row = await this.one<UserRow>(
      'insert into users (email, password_hash, slug) values ($1, $2, $3) returning *',
      [email, passwordHash, slug],
    );
    return this.map(row)!;
  }

  /** Alta con Google: sin contraseña y con el correo ya verificado por Google. */
  async createWithGoogle(email: string, name: string | null, googleSub: string, slug: string): Promise<User> {
    const row = await this.one<UserRow>(
      'insert into users (email, name, google_sub, slug, verified_at) values ($1, $2, $3, $4, now()) returning *',
      [email, name, googleSub, slug],
    );
    return this.map(row)!;
  }

  async linkGoogle(id: string, googleSub: string): Promise<User | null> {
    return this.map(
      await this.one<UserRow>('update users set google_sub = $2, updated_at = now() where id = $1 returning *', [id, googleSub]),
    );
  }

  async findBySlug(slug: string): Promise<User | null> {
    return this.map(await this.one<UserRow>('select * from users where slug = $1', [slug]));
  }

  async slugExists(slug: string): Promise<boolean> {
    return (await this.one<{ id: string }>('select id from users where slug = $1', [slug])) !== null;
  }

  async listWithoutSlug(): Promise<User[]> {
    const rows = await this.db.query<UserRow>('select * from users where slug is null order by created_at');
    return rows.map((row) => this.map(row)!);
  }

  async setSlug(id: string, slug: string): Promise<void> {
    await this.db.query('update users set slug = $2, updated_at = now() where id = $1', [id, slug]);
  }

  async findFirstAdmin(): Promise<User | null> {
    return this.map(await this.one<UserRow>("select * from users where role = 'admin' order by created_at limit 1"));
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.db.query('update users set password_hash = $2, updated_at = now() where id = $1', [id, passwordHash]);
  }

  async updateName(id: string, name: string | null): Promise<User | null> {
    return this.map(
      await this.one<UserRow>('update users set name = $2, updated_at = now() where id = $1 returning *', [id, name]),
    );
  }

  async updateRole(email: string, role: UserRole): Promise<User | null> {
    return this.map(
      await this.one<UserRow>('update users set role = $2::user_role, updated_at = now() where email = $1 returning *', [email, role]),
    );
  }

  async markVerified(id: string): Promise<User | null> {
    return this.map(
      await this.one<UserRow>(
        'update users set verified_at = coalesce(verified_at, now()), updated_at = now() where id = $1 returning *',
        [id],
      ),
    );
  }

  private map(row: UserRow | null): User | null {
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      slug: row.slug ?? '',
      name: row.name,
      passwordHash: row.password_hash,
      googleSub: row.google_sub,
      role: parseRole(row.role),
      verifiedAt: row.verified_at ? new Date(row.verified_at) : null,
      createdAt: new Date(row.created_at),
    };
  }
}

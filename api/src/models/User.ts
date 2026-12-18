import type { UserRole } from './Role';

export interface User {
  id: string;
  email: string;
  /** Dirección propia del usuario: /profile?u=<slug>. */
  slug: string;
  name: string | null;
  /** Nulo en las cuentas creadas con Google (no tienen contraseña). */
  passwordHash: string | null;
  googleSub: string | null;
  role: UserRole;
  verifiedAt: Date | null;
  createdAt: Date;
}

/** Datos del usuario que sí se devuelven al cliente. */
export interface PublicUser {
  id: string;
  email: string;
  slug: string;
  name: string | null;
  role: UserRole;
  hasPassword: boolean;
  verified: boolean;
  createdAt: string;
}

export const toPublicUser = (user: User): PublicUser => ({
  id: user.id,
  email: user.email,
  slug: user.slug,
  name: user.name,
  role: user.role,
  hasPassword: user.passwordHash !== null,
  verified: user.verifiedAt !== null,
  createdAt: user.createdAt.toISOString(),
});

import { SECURITY } from '../config/security';
import { HttpError } from '../core/errors';

export interface GoogleIdentity {
  email: string;
  name: string | null;
  /** Identificador estable de la cuenta de Google. */
  sub: string;
}

interface TokenInfo {
  aud?: string;
  iss?: string;
  sub?: string;
  name?: string;
  email?: string;
  email_verified?: string | boolean;
}

/** Valida un ID token de Google y devuelve la identidad verificada por Google. */
export class GoogleIdentityVerifier {
  constructor(private readonly clientId: string) {}

  get enabled(): boolean {
    return this.clientId.length > 0;
  }

  async verify(idToken: string): Promise<GoogleIdentity> {
    if (!this.enabled) throw new HttpError(503, 'GOOGLE_DISABLED', 'El acceso con Google no está disponible.');

    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!response.ok) throw HttpError.unauthorized('INVALID_GOOGLE_TOKEN', 'No se pudo validar la cuenta de Google.');

    const info = (await response.json()) as TokenInfo;
    const trustedIssuer = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
    const emailVerified = info.email_verified === true || info.email_verified === 'true';
    if (info.aud !== this.clientId || !trustedIssuer || !emailVerified || !info.email || !info.sub) {
      throw HttpError.unauthorized('INVALID_GOOGLE_TOKEN', 'No se pudo validar la cuenta de Google.');
    }
    return {
      email: info.email.toLowerCase(),
      name: info.name?.trim().slice(0, SECURITY.NAME_MAX_LENGTH) || null,
      sub: info.sub,
    };
  }
}

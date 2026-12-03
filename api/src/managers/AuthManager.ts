import { SECURITY } from '../config/security';
import { HttpError } from '../core/errors';
import type { UserDao } from '../daos/UserDao';
import { toPublicUser, type PublicUser, type User } from '../models/User';
import type { JwtService } from '../utils/JwtService';
import { PasswordHasher } from '../utils/PasswordHasher';
import type { CodeManager } from './CodeManager';
import type { EmailSender } from './EmailSender';
import type { EmailTemplates } from './EmailTemplates';
import type { GoogleIdentityVerifier } from './GoogleIdentityVerifier';
import type { SlugManager } from './SlugManager';

export interface Session {
  token: string;
  user: PublicUser;
}

export class AuthManager {
  constructor(
    private readonly users: UserDao,
    private readonly passwords: PasswordHasher,
    private readonly codes: CodeManager,
    private readonly jwt: JwtService,
    private readonly mailer: EmailSender,
    private readonly templates: EmailTemplates,
    private readonly google: GoogleIdentityVerifier,
    private readonly slugs: SlugManager,
  ) {}

  async register(email: string, password: string): Promise<void> {
    const passwordHash = await this.passwords.hash(password);
    let user = await this.users.findByEmail(email);

    if (user?.verifiedAt) throw HttpError.conflict('EMAIL_TAKEN', 'Este correo ya está registrado.');
    if (user) {
      await this.users.updatePasswordHash(user.id, passwordHash); // registro previo sin verificar
    } else {
      user = await this.users.create(email, passwordHash, await this.slugs.generate(email.split('@')[0] ?? 'usuario'));
    }
    await this.sendVerificationCode(user);
  }

  async resendCode(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user || user.verifiedAt) return; // misma respuesta exista o no: no se revelan cuentas
    await this.sendVerificationCode(user);
  }

  async verifyCode(email: string, code: string): Promise<Session> {
    const user = await this.users.findByEmail(email);
    if (!user) throw HttpError.badRequest('INVALID_CODE', 'El código no es correcto.');

    await this.codes.consume(user, 'email_verification', code);
    const verified = (await this.users.markVerified(user.id)) ?? user;
    return this.createSession(verified);
  }

  async login(email: string, password: string): Promise<Session> {
    const user = await this.users.findByEmail(email);
    // Se calcula siempre un hash para que el tiempo no delate si el correo existe.
    const valid = await this.passwords.verify(password, user?.passwordHash ?? PasswordHasher.DUMMY_HASH);
    if (!user || !valid) throw HttpError.unauthorized('INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.');
    if (!user.verifiedAt) throw HttpError.forbidden('EMAIL_NOT_VERIFIED', 'Debes verificar tu correo antes de entrar.');
    return this.createSession(user);
  }

  /** Verificación automática: Google certifica que el usuario controla ese correo. */
  async verifyWithGoogle(email: string, idToken: string): Promise<Session> {
    const identity = await this.google.verify(idToken);
    if (identity.email !== email) {
      throw HttpError.badRequest('EMAIL_MISMATCH', `La cuenta de Google (${identity.email}) no coincide con el correo del registro.`);
    }
    const user = await this.users.findByEmail(email);
    if (!user) throw HttpError.notFound('USER_NOT_FOUND', 'No hay ningún registro con ese correo.');

    const verified = user.verifiedAt ? user : ((await this.users.markVerified(user.id)) ?? user);
    await this.codes.discard(user, 'email_verification');
    return this.createSession(verified);
  }

  /** Alta con Google: crea la cuenta (sin contraseña, ya verificada) y abre sesión. */
  async registerWithGoogle(idToken: string): Promise<Session> {
    const identity = await this.google.verify(idToken);
    if (await this.users.findByEmail(identity.email)) {
      throw HttpError.conflict('EMAIL_TAKEN', 'Esta cuenta ya está registrada. Inicia sesión.');
    }
    const slug = await this.slugs.generate(identity.name ?? identity.email.split('@')[0] ?? 'usuario');
    return this.createSession(await this.users.createWithGoogle(identity.email, identity.name, identity.sub, slug));
  }

  /** Acceso con Google: solo si ya existe una cuenta con ese correo. */
  async loginWithGoogle(idToken: string): Promise<Session> {
    const identity = await this.google.verify(idToken);
    let user = await this.users.findByEmail(identity.email);
    if (!user) {
      throw HttpError.notFound('GOOGLE_NOT_REGISTERED', 'No hay ninguna cuenta registrada con esa cuenta de Google. Regístrate primero.');
    }
    if (user.googleSub && user.googleSub !== identity.sub) {
      throw HttpError.unauthorized('INVALID_GOOGLE_TOKEN', 'No se pudo validar la cuenta de Google.');
    }
    if (!user.googleSub) user = (await this.users.linkGoogle(user.id, identity.sub)) ?? user;
    if (!user.verifiedAt) {
      user = (await this.users.markVerified(user.id)) ?? user;
      await this.codes.discard(user, 'email_verification');
    }
    return this.createSession(user);
  }

  async currentUser(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw HttpError.unauthorized('UNAUTHORIZED', 'Sesión no válida o caducada.');
    return toPublicUser(user);
  }

  private async sendVerificationCode(user: User): Promise<void> {
    const code = await this.codes.issue(user, 'email_verification');
    await this.mailer.send(this.templates.verification(user.email, code, SECURITY.CODE_TTL_MINUTES));
  }

  private async createSession(user: User): Promise<Session> {
    return { token: await this.jwt.sign(user.id), user: toPublicUser(user) };
  }
}

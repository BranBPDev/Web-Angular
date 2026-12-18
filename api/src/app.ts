import type { Env } from './config/env';
import { SECURITY } from './config/security';
import { AccountController } from './controllers/AccountController';
import { AdminController } from './controllers/AdminController';
import { AuthController } from './controllers/AuthController';
import { FileController } from './controllers/FileController';
import { LandingController } from './controllers/LandingController';
import { OutreachController } from './controllers/OutreachController';
import { ProfileController } from './controllers/ProfileController';
import { SystemController } from './controllers/SystemController';
import { Authorizer } from './core/Authorizer';
import { BearerAuth } from './core/BearerAuth';
import { Cors } from './core/Cors';
import { HttpError } from './core/errors';
import { jsonResponse, withHeaders } from './core/http';
import { Router } from './core/Router';
import { DocumentDao } from './daos/DocumentDao';
import { EducationDao } from './daos/EducationDao';
import { ExperienceDao } from './daos/ExperienceDao';
import { LandingDao } from './daos/LandingDao';
import { LanguageDao } from './daos/LanguageDao';
import { ProfileSectionDao } from './daos/ProfileSectionDao';
import { ProjectDao } from './daos/ProjectDao';
import { UserDao } from './daos/UserDao';
import { UserFileDao } from './daos/UserFileDao';
import { VerificationCodeDao } from './daos/VerificationCodeDao';
import { Database } from './db/Database';
import { AccountManager } from './managers/AccountManager';
import { AuthManager } from './managers/AuthManager';
import { CodeManager } from './managers/CodeManager';
import { ResendEmailSender } from './managers/EmailSender';
import { EmailTemplates } from './managers/EmailTemplates';
import { ExtractionValidator } from './managers/ExtractionValidator';
import { FileManager } from './managers/FileManager';
import { R2FileStorage, UnavailableFileStorage } from './managers/FileStorage';
import { GoogleIdentityVerifier } from './managers/GoogleIdentityVerifier';
import { ImageSearchManager } from './managers/ImageSearchManager';
import { LandingManager } from './managers/LandingManager';
import { OutreachComposer } from './managers/OutreachComposer';
import { OutreachManager } from './managers/OutreachManager';
import { ProfileBuilder } from './managers/ProfileBuilder';
import { ProfileManager } from './managers/ProfileManager';
import { SlugManager } from './managers/SlugManager';
import { CodeHasher } from './utils/CodeHasher';
import { Hmac } from './utils/Hmac';
import { JwtService } from './utils/JwtService';
import { PasswordHasher } from './utils/PasswordHasher';

/** Raíz de composición: crea las dependencias y registra las rutas. */
export class App {
  private readonly router = new Router();
  private readonly cors: Cors;

  constructor(env: Env) {
    const db = new Database(env.NEON_DATABASE_URL);
    const googleClientId = env.GOOGLE_CLIENT_ID ?? '';
    const hmac = new Hmac(env.JWT_SECRET);
    const jwt = new JwtService(hmac, SECURITY.SESSION_TTL_SECONDS);
    const bearer = new BearerAuth(jwt);

    // Acceso a datos
    const users = new UserDao(db);
    const projects = new ProjectDao(db);
    const experiences = new ExperienceDao(db);
    const education = new EducationDao(db);
    const languages = new LanguageDao(db);
    const documents = new DocumentDao(db);
    const sections = new ProfileSectionDao(db);

    // Lógica
    const passwords = new PasswordHasher();
    const codes = new CodeManager(new VerificationCodeDao(db), new CodeHasher(hmac));
    const mailer = new ResendEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM);
    const templates = new EmailTemplates(env.SITE_URL);
    const authorizer = new Authorizer(bearer, users);
    const authManager = new AuthManager(users, passwords, codes, jwt, mailer, templates, new GoogleIdentityVerifier(googleClientId), new SlugManager(users));
    const accountManager = new AccountManager(users, passwords, codes, mailer, templates);
    const profileManager = new ProfileManager(users, projects, experiences, education, languages, documents, sections);
    const builder = new ProfileBuilder(experiences, education, languages, sections, new ImageSearchManager());
    const fileManager = new FileManager(new UserFileDao(db), documents, env.FILES ? new R2FileStorage(env.FILES) : new UnavailableFileStorage(), new ExtractionValidator(), builder);
    const outreachManager = new OutreachManager(profileManager, mailer, templates, new OutreachComposer(), env.SITE_URL);
    const landingManager = new LandingManager(new LandingDao(db));

    // HTTP
    const auth = new AuthController(authManager, bearer);
    const account = new AccountController(authorizer, accountManager);
    const admin = new AdminController(authorizer);
    const profile = new ProfileController(profileManager);
    const landing = new LandingController(landingManager);
    const files = new FileController(authorizer, fileManager);
    const outreach = new OutreachController(authorizer, outreachManager);
    const system = new SystemController(googleClientId);

    this.cors = new Cors(env.ALLOWED_ORIGINS);
    this.router
      .get('/api/health', system.health)
      .get('/api/config', system.config)
      .get('/api/landing', landing.sections)
      .get('/api/profiles/:slug', profile.show)
      .get('/api/files/:id', files.download)
      .post('/api/auth/register', auth.register)
      .post('/api/auth/resend', auth.resend)
      .post('/api/auth/verify', auth.verify)
      .post('/api/auth/verify/google', auth.verifyWithGoogle)
      .post('/api/auth/google/login', auth.googleLogin)
      .post('/api/auth/google/register', auth.googleRegister)
      .post('/api/auth/login', auth.login)
      .get('/api/auth/me', auth.me)
      .post('/api/account/name', account.updateName)
      .post('/api/account/password/request', account.requestPasswordChange)
      .post('/api/account/password/resend', account.resendPasswordChange)
      .post('/api/account/password/confirm', account.confirmPasswordChange)
      .get('/api/account/files', files.list)
      .post('/api/account/files', files.upload)
      .get('/api/account/files/:id/content', files.content)
      .post('/api/account/files/:id/analysis', files.saveAnalysis)
      .post('/api/account/files/:id/visibility', files.setVisibility)
      .post('/api/account/profile/images', files.images)
      .post('/api/account/files/:id/delete', files.remove)
      .post('/api/account/outreach/test', outreach.sendTest)
      .get('/api/admin/check', admin.check);
  }

  async handle(request: Request): Promise<Response> {
    const corsHeaders = this.cors.headersFor(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
      return withHeaders(await this.router.dispatch(request), corsHeaders);
    } catch (error) {
      if (error instanceof HttpError) {
        return withHeaders(jsonResponse({ code: error.code, message: error.message }, error.status), corsHeaders);
      }
      console.error('Error no controlado', error);
      return withHeaders(jsonResponse({ code: 'INTERNAL_ERROR', message: 'Error interno del servidor.' }, 500), corsHeaders);
    }
  }
}

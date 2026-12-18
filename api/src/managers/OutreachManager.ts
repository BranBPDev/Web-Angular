import { OUTREACH } from '../config/outreach';
import type { User } from '../models/User';
import type { EmailSender } from './EmailSender';
import type { EmailTemplates } from './EmailTemplates';
import type { OutreachComposer, OutreachTarget } from './OutreachComposer';
import type { ProfileManager } from './ProfileManager';

export interface OutreachResult {
  recipient: string;
  subject: string;
  mode: 'test' | 'live';
}

/** Bot que escribe a las empresas como demandante de empleo. De momento solo envía correos de prueba. */
export class OutreachManager {
  constructor(
    private readonly profiles: ProfileManager,
    private readonly mailer: EmailSender,
    private readonly templates: EmailTemplates,
    private readonly composer: OutreachComposer,
    private readonly siteUrl: string,
  ) {}

  /** Envía a la dirección de pruebas el correo que recibiría una empresa, redactado con el perfil del usuario. */
  async sendTest(user: User): Promise<OutreachResult> {
    const profile = await this.profiles.getBySlug(user.slug);
    const target: OutreachTarget = { name: 'Empresa de prueba', email: OUTREACH.testRecipient };
    const testMode = OUTREACH.mode === 'test';
    const recipient = testMode ? OUTREACH.testRecipient : target.email;

    const content = this.composer.compose(profile, target, `${this.siteUrl}/profile?u=${profile.slug}`, testMode);
    await this.mailer.send({ ...this.templates.outreach(recipient, content), from: OUTREACH.from, replyTo: user.email });
    return { recipient, subject: content.subject, mode: OUTREACH.mode };
  }
}

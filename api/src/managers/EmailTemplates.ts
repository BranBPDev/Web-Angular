import { escapeHtml } from '../utils/html';
import type { EmailMessage } from './EmailSender';
import type { OutreachContent } from './OutreachComposer';

/**
 * Plantillas de correo de la web. Todas comparten la misma estructura (logo, tarjeta y pie),
 * así que cualquier correo nuevo (p. ej. avisos de administración) solo define su contenido.
 * El logo se sirve desde la propia web: {SITE_URL}/logo.png
 */
export class EmailTemplates {
  private readonly siteUrl: string;

  constructor(siteUrl: string) {
    this.siteUrl = siteUrl.replace(/\/+$/, '');
  }

  verification(to: string, code: string, minutes: number): EmailMessage {
    const content = `
      <h2 style="margin:0 0 12px;font-size:22px;color:#1b1f27">Verifica tu correo</h2>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5">Introduce este código en branbp.com para terminar tu registro:</p>
      <p style="margin:18px 0;font-size:36px;letter-spacing:8px;font-weight:700;color:#1b1f27">${code}</p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#5b6472">Caduca en ${minutes} minutos. Si no has sido tú, puedes ignorar este mensaje.</p>`;
    return {
      to,
      subject: `${code} es tu código de verificación`,
      text: `Tu código de verificación de branbp.com es ${code}. Caduca en ${minutes} minutos.`,
      html: this.layout('Verifica tu correo', content),
    };
  }

  passwordChange(to: string, code: string, minutes: number): EmailMessage {
    const content = `
      <h2 style="margin:0 0 12px;font-size:22px;color:#1b1f27">Confirma el cambio de contraseña</h2>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5">Introduce este código en branbp.com para confirmar el cambio:</p>
      <p style="margin:18px 0;font-size:36px;letter-spacing:8px;font-weight:700;color:#1b1f27">${code}</p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#5b6472">Caduca en ${minutes} minutos. Si no has sido tú, ignora este mensaje: tu contraseña no cambiará.</p>`;
    return {
      to,
      subject: `${code} es tu código para cambiar la contraseña`,
      text: `Tu código para cambiar la contraseña de branbp.com es ${code}. Caduca en ${minutes} minutos.`,
      html: this.layout('Confirma el cambio de contraseña', content),
    };
  }

  /** Estructura común de todos los correos. Basada en tablas y estilos en línea para máxima compatibilidad. */
  /** Correo del bot de búsqueda de empleo dirigido a una empresa. */
  outreach(to: string, content: OutreachContent): EmailMessage {
    const banner = content.testBanner
      ? `<p style="margin:0 0 16px;padding:10px 12px;font-size:13px;line-height:1.5;color:#7a4b00;background:#fff4dc;border-radius:8px">${escapeHtml(content.testBanner)}</p>`
      : '';
    const paragraphs = content.paragraphs.map((text) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55">${escapeHtml(text)}</p>`).join('');
    const highlights = content.highlights
      .filter((group) => group.items.length > 0)
      .map(
        (group) =>
          `<p style="margin:0 0 4px;font-size:14px;font-weight:600">${escapeHtml(group.label)}</p>` +
          `<ul style="margin:0 0 14px;padding-left:20px;font-size:14px;line-height:1.5">${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`,
      )
      .join('');
    const link = `<p style="margin:6px 0 18px"><a href="${escapeHtml(content.profileUrl)}" style="display:inline-block;padding:10px 18px;font-size:14px;font-weight:600;color:#ffffff;background:#0a828e;border-radius:8px;text-decoration:none">Ver el perfil completo</a></p>`;
    const footer = `<p style="margin:0;font-size:12px;line-height:1.5;color:#5b6472">${escapeHtml(content.footer)}</p>`;

    const text = [
      content.testBanner,
      ...content.paragraphs,
      ...content.highlights.filter((group) => group.items.length > 0).map((group) => `${group.label}:\n${group.items.map((item) => `- ${item}`).join('\n')}`),
      `Perfil completo: ${content.profileUrl}`,
      content.footer,
    ]
      .filter((part): part is string => Boolean(part))
      .join('\n\n');

    return { to, subject: content.subject, text, html: this.layout('Candidatura', banner + paragraphs + highlights + link + footer) };
  }

  private layout(title: string, content: string): string {
    return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f4f6fb">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6fb;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="440" cellspacing="0" cellpadding="0" style="width:100%;max-width:440px;background:#ffffff;border:1px solid #e3e7ef;border-radius:14px">
        <tr><td style="padding:28px 28px 4px">
          <img src="${this.siteUrl}/logo.png" width="52" alt="branbp.com" style="display:block;border:0;outline:none;height:auto">
        </td></tr>
        <tr><td style="padding:12px 28px 30px;font-family:Arial,Helvetica,sans-serif;color:#1b1f27">${content}</td></tr>
      </table>
      <p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8a93a3">© branbp.com</p>
    </td></tr>
  </table>
</body>
</html>`;
  }
}

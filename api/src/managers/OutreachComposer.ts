import type { Profile } from '../models/Profile';
import { formatPeriod } from '../utils/period';

export interface OutreachTarget {
  name: string;
  email: string;
}

export interface OutreachContent {
  subject: string;
  paragraphs: string[];
  highlights: { label: string; items: string[] }[];
  profileUrl: string;
  footer: string;
  /** Aviso que se muestra solo en modo de pruebas. */
  testBanner: string | null;
}

/** Redacta el correo de un demandante de empleo a una empresa, adaptado a los datos de su perfil. */
export class OutreachComposer {
  compose(profile: Profile, target: OutreachTarget, profileUrl: string, testMode: boolean): OutreachContent {
    const role = profile.experience.at(-1)?.role ?? null;

    const experience = [...profile.experience]
      .reverse()
      .slice(0, 3)
      .map((item) => `${item.role} en ${item.title} (${formatPeriod(item.startDate, item.endDate, item.datePrecision)})`);
    const education = [...profile.education].reverse().slice(0, 2).map((item) => `${item.title} · ${item.institution}`);
    const languages = profile.languages.map((item) => `${item.name} (${item.level})`);

    return {
      subject: `${testMode ? '[PRUEBA] ' : ''}Candidatura de ${profile.name}${role ? ` · ${role}` : ''}`,
      paragraphs: [
        `Les escribe el asistente automático de branbp.com, en nombre de ${profile.name}, que busca empleo${role ? ` como ${role}` : ''}.`,
        `Nos ponemos en contacto con ${target.name} porque creemos que el perfil de ${profile.name} puede encajar con su actividad. Estos son algunos datos:`,
      ],
      highlights: [
        { label: 'Experiencia reciente', items: experience },
        { label: 'Formación', items: education },
        { label: 'Idiomas', items: languages },
      ],
      profileUrl,
      footer:
        `Si les interesa la candidatura, respondan directamente a este correo: la respuesta llegará a ${profile.name}. ` +
        'Este mensaje lo ha generado y enviado un bot de branbp.com en nombre de un demandante de empleo. ' +
        'Si no desean recibir más mensajes de este tipo, respondan con la palabra BAJA y no volveremos a escribirles.',
      testBanner: testMode ? `MODO PRUEBA: este correo iba dirigido a «${target.name}» y se ha enviado solo a la dirección de pruebas.` : null,
    };
  }
}

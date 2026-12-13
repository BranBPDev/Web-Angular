import { findDateRange } from './dates';
import { parseLanguageLine } from './languages';
import { Label } from './model';
import { ExtractedEducation, ExtractedExperience, ExtractedLanguage, ExtractedProfile, Line } from './types';

const MAX_DESCRIPTION = 400;

interface Draft {
  title: string;
  org: string;
  date: ReturnType<typeof findDateRange>;
  description: string[];
}

const emptyDraft = (): Draft => ({ title: '', org: '', date: null, description: [] });

/** Resume una descripción: une las líneas y la corta, sin partir palabras, en un máximo de caracteres. */
function summarize(lines: string[]): string {
  const text = lines.join(' ').replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
  if (text.length <= MAX_DESCRIPTION) return text;
  const cut = text.slice(0, MAX_DESCRIPTION);
  const sentence = cut.lastIndexOf('. ');
  return sentence > MAX_DESCRIPTION * 0.5 ? cut.slice(0, sentence + 1) : cut.slice(0, cut.lastIndexOf(' ')).trim();
}

/** Agrupa las líneas de una sección en entradas (puesto + organización + fechas + descripción). */
function entries(lines: Line[], labels: Label[], from: string): Draft[] {
  const drafts: Draft[] = [];
  let draft = emptyDraft();
  let previous: Label | null = null;

  const close = (): void => {
    if (draft.title || draft.org || draft.date) drafts.push(draft);
    draft = emptyDraft();
  };

  lines.forEach((line, index) => {
    const label = labels[index];
    if (!label) return;

    if (label === 'TITLE') {
      if (previous === 'TITLE' && !draft.org && !draft.date && draft.title) draft.title += ` ${line.text}`; // título partido en dos líneas
      else {
        if (draft.title || draft.description.length > 0) close();
        draft.title = line.text;
      }
    } else if (label === 'ORG') {
      if (previous === 'ORG' && draft.org && !draft.date) draft.org += ` ${line.text}`;
      else {
        if (draft.org || draft.description.length > 0) close();
        draft.org = line.text;
      }
    } else if (label === 'DATE') {
      if (draft.date || draft.description.length > 0) close();
      draft.date = findDateRange(line.text);
    } else if (label === 'DESC') {
      draft.description.push(line.text);
    }
    previous = label;
  });
  close();
  return drafts.filter(() => from.length > 0);
}

/** Convierte las líneas etiquetadas en los datos del perfil. */
export function assemble(lines: Line[], labels: Label[]): ExtractedProfile {
  const sections: { type: 'EXP' | 'EDU' | 'LANG' | 'OTHER'; lines: Line[]; labels: Label[] }[] = [];
  lines.forEach((line, index) => {
    const label = labels[index] ?? 'OTHER';
    const type = label === 'H_EXP' ? 'EXP' : label === 'H_EDU' ? 'EDU' : label === 'H_LANG' ? 'LANG' : label === 'H_OTHER' ? 'OTHER' : null;
    if (type) sections.push({ type, lines: [], labels: [] });
    else sections.at(-1)?.lines.push(line);
    if (!type) sections.at(-1)?.labels.push(label);
  });

  const experience: ExtractedExperience[] = [];
  const education: ExtractedEducation[] = [];
  const languages: ExtractedLanguage[] = [];

  for (const section of sections) {
    if (section.type === 'EXP') {
      for (const draft of entries(section.lines, section.labels, 'exp')) {
        if (!draft.title || !draft.org || !draft.date) continue;
        const [company, ...place] = draft.org.split(',').map((part) => part.trim());
        if (!company) continue;
        experience.push({
          company,
          role: draft.title,
          location: place.join(', ') || null,
          description: summarize(draft.description),
          startDate: draft.date.startDate,
          endDate: draft.date.endDate,
          datePrecision: draft.date.datePrecision,
        });
      }
    } else if (section.type === 'EDU') {
      for (const draft of entries(section.lines, section.labels, 'edu')) {
        if (!draft.title || !draft.org || !draft.date) continue;
        education.push({
          title: draft.title,
          institution: draft.org,
          startDate: draft.date.startDate,
          endDate: draft.date.endDate,
          datePrecision: draft.date.datePrecision,
        });
      }
    } else if (section.type === 'LANG') {
      section.lines.forEach((line, index) => {
        if (section.labels[index] !== 'LANG') return;
        const language = parseLanguageLine(line.text);
        if (language && !languages.some((known) => known.name === language.name)) languages.push(language);
      });
    }
  }
  return { experience, education, languages };
}

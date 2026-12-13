import type { DatePrecision } from './Experience';

export interface ExtractedExperience {
  company: string;
  role: string;
  location: string | null;
  description: string;
  startDate: string;
  endDate: string | null;
  datePrecision: DatePrecision;
}

export interface ExtractedEducation {
  title: string;
  institution: string;
  startDate: string;
  endDate: string | null;
  datePrecision: DatePrecision;
}

export interface ExtractedLanguage {
  name: string;
  level: string;
}

/** Datos que la IA extrae de un documento. */
export interface ExtractedProfile {
  experience: ExtractedExperience[];
  education: ExtractedEducation[];
  languages: ExtractedLanguage[];
}

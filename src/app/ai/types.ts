/** Texto suelto de una página, con su posición (en puntos PDF, origen abajo a la izquierda). */
export interface TextItem {
  page: number;
  x: number;
  y: number;
  width: number;
  size: number;
  bold: boolean;
  text: string;
}

/** Una línea de texto ya reconstruida. */
export interface Line {
  page: number;
  column: number;
  /** Posición horizontal del inicio y tamaño de letra relativo al del cuerpo del documento. */
  x: number;
  y: number;
  size: number;
  bold: boolean;
  text: string;
}

export type DatePrecision = 'year' | 'month';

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

/** Datos que el analizador extrae de un documento. */
export interface ExtractedProfile {
  experience: ExtractedExperience[];
  education: ExtractedEducation[];
  languages: ExtractedLanguage[];
}

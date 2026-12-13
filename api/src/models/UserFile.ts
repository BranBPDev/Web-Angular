export type AnalysisStatus = 'pending' | 'done' | 'failed';

/** Cuántos datos se extrajeron de un documento. */
export interface AnalysisSummary {
  experience: number;
  education: number;
  languages: number;
}

/** Documento subido por un usuario (sin su contenido). */
export interface UserFile {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  /** Si aparece en la página de documentos del perfil. */
  visible: boolean;
  analysisStatus: AnalysisStatus;
  analysisSummary: AnalysisSummary | null;
  analysisError: string | null;
  createdAt: string;
}

/** Datos de un documento y dónde está guardado su contenido. */
export interface StoredFile {
  id: string;
  fileName: string;
  mimeType: string;
  storageKey: string;
}

export type AnalysisStatus = 'pending' | 'done' | 'failed';

export interface AnalysisSummary {
  experience: number;
  education: number;
  languages: number;
}

/** Documento subido por el usuario. */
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

export interface OutreachResult {
  recipient: string;
  subject: string;
  mode: 'test' | 'live';
}

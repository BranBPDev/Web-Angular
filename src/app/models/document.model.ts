/** 'heading' es un título; 'file' es un archivo que se puede ver, descargar e imprimir. */
export type DocumentBlockType = 'heading' | 'file';

export interface DocumentBlock {
  id: string;
  type: DocumentBlockType;
  title: string;
  /** Ruta pública del archivo (solo en los bloques de tipo 'file'). */
  fileUrl: string | null;
}

/** Límites de los documentos que suben los usuarios. */
export const UPLOADS = {
  maxBytes: 5 * 1024 * 1024,
  mimeType: 'application/pdf',
} as const;

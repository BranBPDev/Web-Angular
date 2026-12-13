/** Lee un archivo y devuelve su contenido en base64 (sin el prefijo data:). */
export const readAsBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });

export const formatSize = (bytes: number): string =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Las rutas que empiezan por /api/ son de la API (otro origen): se completan con su dirección. */
export const resolveFileUrl = (apiBase: string, url: string): string =>
  url.startsWith('/api/') ? apiBase.replace(/\/api\/?$/, '') + url : url;

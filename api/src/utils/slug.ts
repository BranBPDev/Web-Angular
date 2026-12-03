const MAX_LENGTH = 30;

/** Convierte un texto en una dirección válida para una URL: minúsculas, sin tildes y con guiones. */
export function toSlug(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_LENGTH)
    .replace(/-+$/g, '');
  return slug || 'usuario';
}

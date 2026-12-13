export interface FoundImage {
  url: string;
  /** Autoría y licencia, para mostrarla junto a la imagen. */
  credit: string;
  /** Página de la imagen en Wikimedia Commons. */
  sourceUrl: string;
}

interface Meta {
  value?: string;
}

interface CommonsPage {
  title?: string;
  index?: number;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    mime?: string;
    extmetadata?: { LicenseShortName?: Meta; Artist?: Meta; Restrictions?: Meta };
  }[];
}

const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/svg+xml'];
/** Solo licencias libres: dominio público, CC0 y Creative Commons con atribución. */
const FREE_LICENSE = /^(cc0|cc[ -]by|public domain|pd\b)/i;
const GENERIC_WORDS = new Set(['grupo', 'hotel', 'hoteles', 'bar', 'empresa', 'the', 'de', 'la', 'el', 'los', 'las', 'sl', 'sa', 'slu']);

/**
 * Busca la imagen de una empresa solo en Wikimedia Commons, que únicamente aloja contenido con licencia libre.
 * Descarta las imágenes marcadas como marca registrada. Si no hay ninguna adecuada, devuelve null y la web
 * muestra un gráfico propio con las iniciales.
 */
export class ImageSearchManager {
  async findLogo(company: string): Promise<FoundImage | null> {
    const keyword = this.keyword(company);
    if (!keyword) return null;

    try {
      const params = new URLSearchParams({
        action: 'query',
        format: 'json',
        generator: 'search',
        gsrsearch: `${company} logo`,
        gsrnamespace: '6',
        gsrlimit: '10',
        prop: 'imageinfo',
        iiprop: 'url|mime|extmetadata',
        iiurlwidth: '960',
        iiextmetadatafilter: 'LicenseShortName|Artist|Restrictions',
      });
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
        headers: { 'User-Agent': 'branbp.com-bot/1.0 (https://branbp.com; admin@branbp.com)' },
      });
      if (!response.ok) return null;

      const data = (await response.json()) as { query?: { pages?: Record<string, CommonsPage> } };
      const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

      for (const page of pages) {
        const info = page.imageinfo?.[0];
        const title = this.normalize(page.title ?? '');
        const license = info?.extmetadata?.LicenseShortName?.value ?? '';
        const restrictions = info?.extmetadata?.Restrictions?.value ?? '';
        const url = info?.thumburl ?? info?.url;

        if (!info || !url || !title.includes(keyword)) continue;
        if (!ALLOWED_MIME.includes(info.mime ?? '') || !FREE_LICENSE.test(license) || /trademark/i.test(restrictions)) continue;

        const author = this.stripTags(info.extmetadata?.Artist?.value ?? '') || 'Autor desconocido';
        return { url, credit: `${author} · ${license} · Wikimedia Commons`, sourceUrl: info.descriptionurl ?? url };
      }
    } catch (error) {
      console.error('Búsqueda de imagen fallida', error);
    }
    return null;
  }

  /** Primera palabra significativa del nombre, para comprobar que la imagen habla de esa empresa. */
  private keyword(company: string): string {
    return this.normalize(company).split(/[^a-z0-9]+/).find((word) => word.length >= 3 && !GENERIC_WORDS.has(word)) ?? '';
  }

  private normalize(text: string): string {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  private stripTags(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  }
}

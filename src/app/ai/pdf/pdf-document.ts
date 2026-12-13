import { FontInfo, parseToUnicode } from './pdf-fonts';
import { PdfDict, PdfLexer, PdfName, PdfRef, PdfValue } from './pdf-lexer';

export interface PageInfo {
  dict: PdfDict;
  resources: PdfDict | null;
}

const latin1 = (bytes: Uint8Array): string => {
  let out = '';
  for (let i = 0; i < bytes.length; i += 32768) out += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return out;
};

const toBytes = (text: string): Uint8Array => Uint8Array.from(text, (char) => char.charCodeAt(0) & 255);

/** ASCII85: muchos generadores de PDF lo usan antes de comprimir. */
function ascii85Decode(text: string): string {
  const body = text.replace(/\s+/g, '').replace(/^<~/, '');
  const end = body.indexOf('~>');
  const data = end >= 0 ? body.slice(0, end) : body;
  let out = '';
  let group: number[] = [];

  const flush = (size: number): void => {
    const padded = [...group, ...Array(5 - group.length).fill(84)];
    let value = 0;
    for (const digit of padded) value = value * 85 + digit;
    const bytes = [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
    out += String.fromCharCode(...bytes.slice(0, size));
    group = [];
  };

  for (const char of data) {
    if (char === 'z' && group.length === 0) out += '\0\0\0\0';
    else {
      group.push(char.charCodeAt(0) - 33);
      if (group.length === 5) flush(4);
    }
  }
  if (group.length > 1) flush(group.length - 1);
  return out;
}

const asciiHexDecode = (text: string): string => {
  const hex = text.replace(/[^0-9a-fA-F]/g, '');
  let out = '';
  for (let i = 0; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2).padEnd(2, '0'), 16));
  return out;
};

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Estructura de un PDF: objetos, flujos descomprimidos, páginas y tipografías. Solo lee, no modifica. */
export class PdfDocument {
  private readonly objects = new Map<number, PdfValue>();
  private readonly rawStreams = new Map<number, string>();
  private readonly decoded = new Map<number, string | null>();
  private readonly fonts = new Map<number, FontInfo>();

  static async parse(bytes: Uint8Array): Promise<PdfDocument> {
    const doc = new PdfDocument();
    doc.scan(latin1(bytes));
    await doc.expandObjectStreams();
    return doc;
  }

  resolve(value: PdfValue | undefined): PdfValue {
    let current: PdfValue | undefined = value;
    for (let depth = 0; current instanceof PdfRef && depth < 20; depth++) current = this.objects.get(current.num);
    return current instanceof PdfRef || current === undefined ? null : current;
  }

  dict(value: PdfValue | undefined): PdfDict | null {
    const resolved = this.resolve(value);
    return resolved instanceof Map ? resolved : null;
  }

  array(value: PdfValue | undefined): PdfValue[] {
    const resolved = this.resolve(value);
    return Array.isArray(resolved) ? resolved : [];
  }

  name(value: PdfValue | undefined): string {
    const resolved = this.resolve(value);
    return resolved instanceof PdfName ? resolved.name : '';
  }

  number(value: PdfValue | undefined, fallback: number): number {
    const resolved = this.resolve(value);
    return typeof resolved === 'number' ? resolved : fallback;
  }

  /** Contenido descomprimido de un flujo (como texto de bytes), o null si no se sabe leer. */
  async streamText(value: PdfValue | undefined): Promise<string | null> {
    if (!(value instanceof PdfRef)) return null;
    const cached = this.decoded.get(value.num);
    if (cached !== undefined) return cached;

    const raw = this.rawStreams.get(value.num);
    const dict = this.dict(value);
    let result: string | null = null;
    if (raw !== undefined && dict) {
      const filters = this.resolve(dict.get('Filter'));
      const names = (Array.isArray(filters) ? filters : filters ? [filters] : []).map((filter) => this.name(filter));
      result = raw;
      try {
        for (const filter of names) {
          if (filter === 'FlateDecode' || filter === 'Fl') result = latin1(await inflate(toBytes(result)));
          else if (filter === 'ASCII85Decode' || filter === 'A85') result = ascii85Decode(result);
          else if (filter === 'ASCIIHexDecode' || filter === 'AHx') result = asciiHexDecode(result);
          else {
            result = null;
            break;
          }
        }
      } catch {
        result = null;
      }
    }
    this.decoded.set(value.num, result);
    return result;
  }

  /** Páginas en orden, con sus recursos (heredados si hace falta). */
  pages(): PageInfo[] {
    const catalog = [...this.objects.values()].find((value) => value instanceof Map && this.name(value.get('Type')) === 'Catalog') as PdfDict | undefined;
    const root = catalog ? this.dict(catalog.get('Pages')) : null;
    const found: PageInfo[] = [];

    const walk = (node: PdfDict, inherited: PdfDict | null, depth: number): void => {
      if (depth > 30) return;
      const resources = this.dict(node.get('Resources')) ?? inherited;
      const kids = this.array(node.get('Kids'));
      if (this.name(node.get('Type')) === 'Page' || kids.length === 0) found.push({ dict: node, resources });
      else for (const kid of kids) {
        const child = this.dict(kid);
        if (child) walk(child, resources, depth + 1);
      }
    };

    if (root) walk(root, null, 0);
    if (found.length === 0) {
      for (const value of this.objects.values()) {
        if (value instanceof Map && this.name(value.get('Type')) === 'Page') found.push({ dict: value, resources: this.dict(value.get('Resources')) });
      }
    }
    return found;
  }

  /** Texto del contenido de una página (uno o varios flujos unidos). */
  async pageContent(page: PageInfo): Promise<string> {
    const contents = page.dict.get('Contents');
    const resolved = this.resolve(contents);
    const refs = Array.isArray(resolved) ? resolved : [contents];
    const parts: string[] = [];
    for (const ref of refs) parts.push((await this.streamText(ref as PdfValue)) ?? '');
    return parts.join('\n');
  }

  async font(value: PdfValue | undefined): Promise<FontInfo | null> {
    const dict = this.dict(value);
    if (!dict) return null;
    if (value instanceof PdfRef && this.fonts.has(value.num)) return this.fonts.get(value.num)!;

    const subtype = this.name(dict.get('Subtype'));
    const baseName = this.name(dict.get('BaseFont')).replace(/^[A-Z]{6}\+/, '');
    const toUnicodeText = await this.streamText(dict.get('ToUnicode'));
    const map = toUnicodeText ? parseToUnicode(toUnicodeText) : null;
    const bold = /bold|black|heavy|semibold|demi/i.test(baseName);

    let info: FontInfo;
    if (subtype === 'Type0') {
      const descendant = this.dict(this.array(dict.get('DescendantFonts'))[0]);
      const defaultWidth = descendant ? this.number(descendant.get('DW'), 1000) : 1000;
      const widths = new Map<number, number>();
      const list = descendant ? this.array(descendant.get('W')) : [];
      for (let i = 0; i < list.length; ) {
        const first = this.number(list[i], 0);
        const second = this.resolve(list[i + 1]);
        if (Array.isArray(second)) {
          second.forEach((width, offset) => widths.set(first + offset, this.number(width, defaultWidth)));
          i += 2;
        } else {
          const width = this.number(list[i + 2], defaultWidth);
          for (let code = first; code <= this.number(second, first) && code - first < 65536; code++) widths.set(code, width);
          i += 3;
        }
      }
      info = { bold, twoByte: true, map, width: (code) => widths.get(code) ?? defaultWidth };
    } else {
      const first = this.number(dict.get('FirstChar'), 0);
      const widths = this.array(dict.get('Widths')).map((width) => this.number(width, 500));
      info = { bold, twoByte: false, map, width: (code) => widths[code - first] ?? 500 };
    }
    if (value instanceof PdfRef) this.fonts.set(value.num, info);
    return info;
  }

  private scan(src: string): void {
    const header = /(\d+)\s+(\d+)\s+obj\b/g;
    for (let match = header.exec(src); match !== null; match = header.exec(src)) {
      const lexer = new PdfLexer(src, header.lastIndex);
      this.objects.set(Number(match[1]), lexer.readValue(true));
      lexer.skipSpace();

      if (src.startsWith('stream', lexer.pos)) {
        let start = lexer.pos + 6;
        if (src[start] === '\r') start++;
        if (src[start] === '\n') start++;
        const end = src.indexOf('endstream', start);
        const stop = end < 0 ? src.length : end;
        this.rawStreams.set(Number(match[1]), src.slice(start, stop).replace(/\r?\n$|\r$/, '')); // el salto de línea antes de endstream no es parte de los datos
        header.lastIndex = stop;
      } else header.lastIndex = lexer.pos;
    }
  }

  /** Los PDF modernos guardan muchos objetos dentro de flujos comprimidos: se sacan a la luz. */
  private async expandObjectStreams(): Promise<void> {
    for (const [num, value] of [...this.objects.entries()]) {
      if (!(value instanceof Map) || this.name(value.get('Type')) !== 'ObjStm') continue;
      const text = await this.streamText(new PdfRef(num));
      if (!text) continue;

      const count = this.number(value.get('N'), 0);
      const first = this.number(value.get('First'), 0);
      const header = text.slice(0, first).trim().split(/\s+/).map(Number);
      for (let i = 0; i < count; i++) {
        const objectNumber = header[i * 2];
        const offset = header[i * 2 + 1];
        if (objectNumber === undefined || offset === undefined || this.objects.has(objectNumber)) continue;
        this.objects.set(objectNumber, new PdfLexer(text, first + offset).readValue(true));
      }
    }
  }
}

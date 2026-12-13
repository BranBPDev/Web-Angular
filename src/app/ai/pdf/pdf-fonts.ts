/** Cómo se convierten los códigos de un texto PDF en letras, y cuánto mide cada una. */
export interface FontInfo {
  bold: boolean;
  twoByte: boolean;
  map: Map<number, string> | null;
  width(code: number): number;
}

const WIN_ANSI = Array.from({ length: 256 }, (_, code) => new TextDecoder('windows-1252').decode(Uint8Array.of(code)));

const fromUtf16Hex = (hex: string): string => {
  if (hex.length <= 2) return String.fromCharCode(parseInt(hex, 16));
  let out = '';
  for (let i = 0; i + 4 <= hex.length; i += 4) out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
  return out;
};

/** Lee una tabla ToUnicode: bfchar (códigos sueltos) y bfrange (rangos). */
export function parseToUnicode(text: string): Map<number, string> {
  const map = new Map<number, string>();

  for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const pair of (block[1] ?? '').matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) {
      map.set(parseInt(pair[1] ?? '0', 16), fromUtf16Hex(pair[2] ?? ''));
    }
  }
  for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const entry of (block[1] ?? '').matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(\[[^\]]*\]|<[0-9a-fA-F]+>)/g)) {
      const low = parseInt(entry[1] ?? '0', 16);
      const high = parseInt(entry[2] ?? '0', 16);
      const target = entry[3] ?? '';
      if (target.startsWith('[')) {
        [...target.matchAll(/<([0-9a-fA-F]+)>/g)].forEach((item, index) => map.set(low + index, fromUtf16Hex(item[1] ?? '')));
      } else {
        const start = fromUtf16Hex(target.slice(1, -1));
        for (let code = low; code <= high && code - low < 65536; code++) {
          map.set(code, start.slice(0, -1) + String.fromCharCode(start.charCodeAt(start.length - 1) + (code - low)));
        }
      }
    }
  }
  return map;
}

/** Convierte los bytes de un texto en letras y calcula su anchura (en milésimas de la medida de la letra). */
export function decodeText(font: FontInfo, bytes: string): { text: string; width: number } {
  let text = '';
  let width = 0;
  const step = font.twoByte ? 2 : 1;
  for (let i = 0; i + step <= bytes.length; i += step) {
    const code = font.twoByte ? (bytes.charCodeAt(i) << 8) | bytes.charCodeAt(i + 1) : bytes.charCodeAt(i);
    text += font.map?.get(code) ?? (font.twoByte ? '' : WIN_ANSI[code] ?? '');
    width += font.width(code);
  }
  return { text, width };
}

/** Valores de un PDF: números, textos, nombres, referencias, listas y diccionarios. */
export class PdfName {
  constructor(readonly name: string) {}
}
export class PdfRef {
  constructor(readonly num: number) {}
}
export type PdfDict = Map<string, PdfValue>;
export type PdfValue = number | string | boolean | null | PdfName | PdfRef | PdfValue[] | PdfDict;

export type Token = { kind: 'value'; value: PdfValue } | { kind: 'word'; word: string } | { kind: 'close'; char: string } | { kind: 'end' };

const WHITESPACE = ' \t\r\n\f\0';
const DELIMITERS = '()<>[]{}/%';
const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)$/;

/** Lector de la sintaxis de PDF. Sirve tanto para los objetos del archivo como para el contenido de las páginas. */
export class PdfLexer {
  constructor(readonly src: string, public pos = 0) {}

  skipSpace(): void {
    while (this.pos < this.src.length) {
      const char = this.src[this.pos]!;
      if (WHITESPACE.includes(char)) this.pos++;
      else if (char === '%') while (this.pos < this.src.length && this.src[this.pos] !== '\n' && this.src[this.pos] !== '\r') this.pos++;
      else break;
    }
  }

  next(): Token {
    this.skipSpace();
    if (this.pos >= this.src.length) return { kind: 'end' };
    const char = this.src[this.pos]!;

    if (char === '/') return { kind: 'value', value: this.readName() };
    if (char === '(') return { kind: 'value', value: this.readLiteral() };
    if (char === '[') {
      this.pos++;
      return { kind: 'value', value: this.readArray() };
    }
    if (char === '<') {
      if (this.src[this.pos + 1] === '<') {
        this.pos += 2;
        return { kind: 'value', value: this.readDict() };
      }
      return { kind: 'value', value: this.readHex() };
    }
    if (char === ']') {
      this.pos++;
      return { kind: 'close', char: ']' };
    }
    if (char === '>') {
      this.pos += this.src[this.pos + 1] === '>' ? 2 : 1;
      return { kind: 'close', char: '>>' };
    }
    if (char === ')' || char === '{' || char === '}') {
      this.pos++;
      return this.next();
    }

    const start = this.pos;
    while (this.pos < this.src.length && !WHITESPACE.includes(this.src[this.pos]!) && !DELIMITERS.includes(this.src[this.pos]!)) this.pos++;
    const word = this.src.slice(start, this.pos);
    if (NUMBER.test(word)) return { kind: 'value', value: Number(word) };
    if (word === 'true') return { kind: 'value', value: true };
    if (word === 'false') return { kind: 'value', value: false };
    if (word === 'null') return { kind: 'value', value: null };
    return { kind: 'word', word };
  }

  /** Lee el siguiente valor completo; con `allowRef`, reconoce las referencias "12 0 R". */
  readValue(allowRef: boolean): PdfValue {
    const token = this.next();
    if (token.kind !== 'value') return null;
    if (allowRef && typeof token.value === 'number' && Number.isInteger(token.value) && token.value >= 0) {
      const saved = this.pos;
      const generation = this.next();
      if (generation.kind === 'value' && typeof generation.value === 'number') {
        const marker = this.next();
        if (marker.kind === 'word' && marker.word === 'R') return new PdfRef(token.value);
      }
      this.pos = saved;
    }
    return token.value;
  }

  private readName(): PdfName {
    this.pos++;
    const start = this.pos;
    while (this.pos < this.src.length && !WHITESPACE.includes(this.src[this.pos]!) && !DELIMITERS.includes(this.src[this.pos]!)) this.pos++;
    const raw = this.src.slice(start, this.pos);
    return new PdfName(raw.replace(/#([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))));
  }

  private readLiteral(): string {
    this.pos++;
    let depth = 1;
    let out = '';
    while (this.pos < this.src.length && depth > 0) {
      const char = this.src[this.pos++]!;
      if (char === '\\') {
        const escaped = this.src[this.pos++] ?? '';
        const simple: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' };
        if (escaped in simple) out += simple[escaped];
        else if (/[0-7]/.test(escaped)) {
          let octal = escaped;
          while (octal.length < 3 && /[0-7]/.test(this.src[this.pos] ?? '')) octal += this.src[this.pos++];
          out += String.fromCharCode(parseInt(octal, 8) & 255);
        } else if (escaped === '\r' && this.src[this.pos] === '\n') this.pos++;
        else if (escaped !== '\n' && escaped !== '\r') out += escaped;
      } else if (char === '(') {
        depth++;
        out += char;
      } else if (char === ')') {
        depth--;
        if (depth > 0) out += char;
      } else out += char;
    }
    return out;
  }

  private readHex(): string {
    this.pos++;
    const end = this.src.indexOf('>', this.pos);
    const hex = this.src.slice(this.pos, end < 0 ? this.src.length : end).replace(/[^0-9a-fA-F]/g, '');
    this.pos = end < 0 ? this.src.length : end + 1;
    let out = '';
    for (let i = 0; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2).padEnd(2, '0'), 16));
    return out;
  }

  private readArray(): PdfValue[] {
    const items: PdfValue[] = [];
    for (;;) {
      this.skipSpace();
      if (this.pos >= this.src.length) break;
      if (this.src[this.pos] === ']') {
        this.pos++;
        break;
      }
      const saved = this.pos;
      const value = this.readValue(true);
      if (this.pos === saved) this.pos++;
      else items.push(value);
    }
    return items;
  }

  private readDict(): PdfDict {
    const dict: PdfDict = new Map();
    for (;;) {
      this.skipSpace();
      if (this.pos >= this.src.length) break;
      if (this.src.startsWith('>>', this.pos)) {
        this.pos += 2;
        break;
      }
      const key = this.next();
      if (key.kind !== 'value' || !(key.value instanceof PdfName)) continue;
      dict.set(key.value.name, this.readValue(true));
    }
    return dict;
  }
}

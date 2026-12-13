import { TextItem } from '../types';
import { decodeText } from './pdf-fonts';
import { PageInfo, PdfDocument } from './pdf-document';
import { PdfLexer, PdfName, PdfValue } from './pdf-lexer';

type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/** Producto de matrices de PDF: primero `a` y después `b`. */
const multiply = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4],
  a[4] * b[1] + a[5] * b[3] + b[5],
];
const translate = (x: number, y: number): Matrix => [1, 0, 0, 1, x, y];
const numbers = (values: PdfValue[], count: number): number[] => values.slice(-count).map((value) => (typeof value === 'number' ? value : 0));

/** Recorre el contenido de una página y devuelve cada texto con su posición. */
export async function readPageText(doc: PdfDocument, page: PageInfo, pageIndex: number): Promise<TextItem[]> {
  const content = await doc.pageContent(page);
  const fontDict = page.resources ? doc.dict(page.resources.get('Font')) : null;
  const items: TextItem[] = [];

  const lexer = new PdfLexer(content);
  let operands: PdfValue[] = [];
  let ctm: Matrix = IDENTITY;
  const stack: Matrix[] = [];
  let tm: Matrix = IDENTITY;
  let lineMatrix: Matrix = IDENTITY;
  let leading = 0;
  let fontSize = 0;
  let font: Awaited<ReturnType<PdfDocument['font']>> = null;

  const show = (bytes: string): void => {
    if (!font) return;
    const { text, width } = decodeText(font, bytes);
    const trm = multiply(tm, ctm);
    const scaleX = Math.hypot(trm[0], trm[1]);
    const advance = (width / 1000) * fontSize;
    if (text) items.push({ page: pageIndex, x: trm[4], y: trm[5], width: advance * scaleX, size: fontSize * Math.hypot(trm[2], trm[3]), bold: font.bold, text });
    tm = multiply(translate(advance, 0), tm);
  };
  const moveLine = (tx: number, ty: number): void => {
    lineMatrix = multiply(translate(tx, ty), lineMatrix);
    tm = lineMatrix;
  };

  for (;;) {
    const token = lexer.next();
    if (token.kind === 'end') break;
    if (token.kind === 'value') {
      operands.push(token.value);
      continue;
    }
    if (token.kind !== 'word') continue;

    switch (token.word) {
      case 'q': stack.push(ctm); break;
      case 'Q': ctm = stack.pop() ?? ctm; break;
      case 'cm': ctm = multiply(numbers(operands, 6) as Matrix, ctm); break;
      case 'BT': tm = lineMatrix = IDENTITY; break;
      case 'Tf': {
        const name = operands.at(-2);
        fontSize = typeof operands.at(-1) === 'number' ? (operands.at(-1) as number) : fontSize;
        font = name instanceof PdfName && fontDict ? await doc.font(fontDict.get(name.name)) : null;
        break;
      }
      case 'TL': leading = numbers(operands, 1)[0] ?? 0; break;
      case 'Td': { const [tx = 0, ty = 0] = numbers(operands, 2); moveLine(tx, ty); break; }
      case 'TD': { const [tx = 0, ty = 0] = numbers(operands, 2); leading = -ty; moveLine(tx, ty); break; }
      case 'Tm': tm = lineMatrix = numbers(operands, 6) as Matrix; break;
      case 'T*': moveLine(0, -leading); break;
      case 'Tj': if (typeof operands.at(-1) === 'string') show(operands.at(-1) as string); break;
      case "'": moveLine(0, -leading); if (typeof operands.at(-1) === 'string') show(operands.at(-1) as string); break;
      case '"': moveLine(0, -leading); if (typeof operands.at(-1) === 'string') show(operands.at(-1) as string); break;
      case 'TJ': {
        const parts = operands.at(-1);
        if (Array.isArray(parts)) {
          for (const part of parts) {
            if (typeof part === 'string') show(part);
            else if (typeof part === 'number') tm = multiply(translate((-part / 1000) * fontSize, 0), tm);
          }
        }
        break;
      }
      case 'ID': {
        const end = content.slice(lexer.pos).search(/\sEI(\s|$)/);
        lexer.pos = end < 0 ? content.length : lexer.pos + end + 3;
        break;
      }
      default: break;
    }
    operands = [];
  }
  return items;
}

/** Texto con posición de todas las páginas de un PDF. */
export async function readPdfText(bytes: Uint8Array): Promise<TextItem[]> {
  const doc = await PdfDocument.parse(bytes);
  const items: TextItem[] = [];
  const pages = doc.pages();
  for (let index = 0; index < pages.length && index < 20; index++) {
    items.push(...(await readPageText(doc, pages[index]!, index)));
  }
  return items;
}

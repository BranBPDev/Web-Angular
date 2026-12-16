import { Line, TextItem } from './types';

/** Parte de una columna a otra si hay una franja vertical vacía entre dos grupos de texto. */
function columnSplit(items: TextItem[], pageWidth: number): number | null {
  const starts = items.map((item) => item.x).sort((a, b) => a - b);
  if (starts.length < 12) return null;

  // Mayor hueco entre los puntos donde empieza el texto: separa columnas, no palabras (que están a pocos puntos).
  let best: { width: number; at: number; left: number } | null = null;
  for (let i = 1; i < starts.length; i++) {
    const width = starts[i]! - starts[i - 1]!;
    if (width > pageWidth * 0.05 && (!best || width > best.width)) best = { width, at: starts[i]! - 3, left: i };
  }
  if (!best) return null;

  // Las dos columnas deben tener texto de verdad (no solo unas fechas alineadas a la derecha) y nada las cruza.
  const share = best.left / starts.length;
  const crossing = items.filter((item) => item.x < best.at && item.x + item.width > best.at).length;
  return share >= 0.12 && share <= 0.88 && crossing / items.length < 0.05 ? best.at : null;
}

/** Une los textos de una misma línea, añadiendo un espacio cuando hay hueco entre ellos. */
function joinItems(items: TextItem[]): string {
  let text = '';
  let previous: TextItem | null = null;
  for (const item of [...items].sort((a, b) => a.x - b.x)) {
    const distance = previous ? item.x - (previous.x + previous.width) : 0;
    const needsSpace = previous !== null && distance > item.size * 0.12 && !text.endsWith(' ') && !item.text.startsWith(' ');
    text += (needsSpace ? ' ' : '') + item.text;
    previous = item;
  }
  return text.replace(/\s+/g, ' ').trim();
}

/** Reconstruye las líneas de texto de un documento, respetando las columnas, de arriba abajo. */
export function buildLines(items: TextItem[]): Line[] {
  const lines: Line[] = [];
  const pages = [...new Set(items.map((item) => item.page))].sort((a, b) => a - b);

  for (const page of pages) {
    const onPage = items.filter((item) => item.page === page && item.text.trim() !== '');
    if (onPage.length === 0) continue;
    const pageWidth = Math.max(...onPage.map((item) => item.x + item.width), 400);
    const split = columnSplit(onPage, pageWidth);

    const columns = split === null ? [onPage] : [onPage.filter((item) => item.x < split), onPage.filter((item) => item.x >= split)];
    columns.forEach((columnItems, column) => {
      const rows: TextItem[][] = [];
      for (const item of [...columnItems].sort((a, b) => b.y - a.y)) {
        const row = rows.find((candidate) => Math.abs(candidate[0]!.y - item.y) <= Math.max(1.5, item.size * 0.35));
        if (row) row.push(item);
        else rows.push([item]);
      }
      for (const row of rows) {
        const chars = row.reduce((sum, item) => sum + item.text.length, 0);
        const boldChars = row.filter((item) => item.bold).reduce((sum, item) => sum + item.text.length, 0);
        lines.push({
          page,
          column,
          x: Math.min(...row.map((item) => item.x)),
          y: row[0]!.y,
          size: Math.max(...row.map((item) => item.size)),
          bold: chars > 0 && boldChars / chars >= 0.5,
          text: joinItems(row),
        });
      }
    });
  }
  return lines.filter((line) => line.text !== '');
}

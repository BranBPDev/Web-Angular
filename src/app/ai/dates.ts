import { DatePrecision } from './types';

const MONTHS: Record<string, number> = {
  enero: 1, ene: 1, january: 1, jan: 1, xaneiro: 1,
  febrero: 2, feb: 2, february: 2, febreiro: 2,
  marzo: 3, mar: 3, march: 3,
  abril: 4, abr: 4, april: 4, apr: 4,
  mayo: 5, may: 5, maio: 5,
  junio: 6, jun: 6, june: 6, xuno: 6,
  julio: 7, jul: 7, july: 7, xullo: 7,
  agosto: 8, ago: 8, august: 8, aug: 8,
  septiembre: 9, setiembre: 9, sep: 9, sept: 9, set: 9, september: 9, setembro: 9,
  octubre: 10, oct: 10, october: 10, outubro: 10,
  noviembre: 11, nov: 11, november: 11, novembro: 11,
  diciembre: 12, dic: 12, december: 12, dec: 12, decembro: 12, decembre: 12,
};

const PRESENT = /^\s*(?:-|a|al|hasta|to|until)?\s*(actualidad|presente|actual|present|now|hoy|ahora|currently|current|atualidade)\b/;
const SEPARATOR = /^\s*(?:-|a|al|hasta|to|until|y)?\s*$/;

export interface DateRange {
  startDate: string;
  endDate: string | null;
  datePrecision: DatePrecision;
}

/** Un intervalo de fechas y el trozo de texto (posiciones en el original) donde se ha encontrado. */
export interface DateMatch extends DateRange {
  from: number;
  to: number;
}

interface DateToken {
  year: number;
  month: number | null;
  from: number;
  to: number;
}

/** Quita tildes y pasa a minúsculas conservando la longitud del texto, para poder señalar posiciones del original. */
export const normalize = (text: string): string =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[–—−]/g, '-');

export const isMonthWord = (word: string): boolean => word in MONTHS;

const pad = (value: number): string => String(value).padStart(2, '0');
const lastDay = (year: number, month: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate();

function findTokens(text: string): DateToken[] {
  const tokens: DateToken[] = [];
  const pattern = /(?:\b([a-z]{3,10})\.?\s*(?:de\s+|del\s+)?)?\b(\d{4})\b|\b(\d{1,2})\s*[/.]\s*(\d{4})\b/g;

  for (let match = pattern.exec(text); match !== null; match = pattern.exec(text)) {
    const numericMonth = match[3] !== undefined;
    const year = Number(numericMonth ? match[4] : match[2]);
    if (year < 1950 || year > 2100) continue;

    const word = match[1] ? MONTHS[match[1]] : undefined;
    const month = numericMonth ? Number(match[3]) : (word ?? null);
    if (month !== null && (month < 1 || month > 12)) continue;

    const yearLength = 4;
    const from = numericMonth || word !== undefined ? match.index : match.index + match[0].length - yearLength;
    tokens.push({ year, month, from, to: match.index + match[0].length });
  }
  return tokens;
}

/** Busca un intervalo de fechas en un texto: "2020 – 2021", "Septiembre de 2017 - Junio de 2019", "2022 - Actualidad"… */
export function findDateRange(text: string): DateMatch | null {
  const lower = normalize(text);
  const tokens = findTokens(lower);
  const first = tokens[0];
  if (!first) return null;
  const second = tokens[1];

  let end: DateToken | null = null;
  let current = false;
  let to = first.to;

  if (second && SEPARATOR.test(lower.slice(first.to, second.from))) {
    end = second;
    to = second.to;
  } else {
    const present = PRESENT.exec(lower.slice(first.to));
    if (present) {
      current = true;
      to = first.to + present[0].length;
    }
  }

  const last = end ?? first;
  const datePrecision: DatePrecision = first.month !== null || (end?.month ?? null) !== null ? 'month' : 'year';
  const startDate = `${first.year}-${pad(first.month ?? 1)}-01`;
  const endDate = current ? null : `${last.year}-${pad(last.month ?? 12)}-${pad(lastDay(last.year, last.month ?? 12))}`;
  if (endDate !== null && endDate < startDate) return null;

  return { startDate, endDate, datePrecision, from: first.from, to };
}

/** Qué parte de la línea es la fecha (de 0 a 1). Una línea solo de fecha vale 1. */
export function dateCoverage(text: string): number {
  const match = findDateRange(text);
  const length = text.replace(/[\s·|,;:]+/g, '').length;
  if (!match || length === 0) return 0;
  return Math.min(1, text.slice(match.from, match.to).replace(/[\s·|,;:]+/g, '').length / length);
}

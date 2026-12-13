import { dateCoverage, findDateRange, isMonthWord, normalize } from './dates';
import { languageName } from './languages';
import { hashFeature, Label } from './model';
import { Line } from './types';

export const BUCKETS = 8192;

export type Section = 'NONE' | 'EXP' | 'EDU' | 'LANG' | 'OTHER';

/** Lo que el modelo sabe de una línea: ella misma, sus vecinas y lo que lleva leído del documento. */
export interface LineContext {
  line: Line;
  prev: Line | null;
  next: Line | null;
  bodySize: number;
  prevLabel: Label | 'START';
  section: Section;
  /** Qué partes de la entrada actual se han visto ya: T (título), O (organización), D (fecha). */
  filled: string;
  descSeen: boolean;
}

const tokens = (text: string): string[] =>
  (normalize(text).match(/[a-z0-9]+/g) ?? []).map((token) =>
    /^(19|20)\d{2}$/.test(token) ? '<year>' : /^\d+$/.test(token) ? '<num>' : isMonthWord(token) ? '<month>' : token,
  );

/** Rasgos de forma de una línea: negrita, tamaño, mayúsculas, signos, fechas… */
function shape(line: Line, bodySize: number): string[] {
  const text = line.text;
  const letters = text.replace(/[^\p{L}]/gu, '');
  const upper = letters.replace(/[^\p{Lu}]/gu, '');
  const words = text.split(/\s+/).filter(Boolean);
  const capitalized = words.filter((word) => /^\p{Lu}/u.test(word)).length;
  const flags: string[] = [];

  if (line.bold) flags.push('bold');
  const ratio = line.size / (bodySize || 1);
  flags.push(ratio > 1.15 ? 'big' : ratio < 0.9 ? 'small' : 'body');
  if (letters.length >= 3 && upper.length / letters.length > 0.8) flags.push('caps');
  if (words.length > 0 && capitalized / words.length > 0.6) flags.push('titlecase');
  if (text.includes(',')) flags.push('comma');
  if (text.includes(':')) flags.push('colon');
  if (/[.!?]$/.test(text.trim())) flags.push('period');
  if (text.includes('(')) flags.push('paren');
  if (/^[•·▪\-*]/.test(text.trim())) flags.push('bullet');
  if (/@|https?:|www\.|\.com|\.es|linkedin|github/i.test(text) || (text.match(/\d/g) ?? []).length >= 9) flags.push('contact');

  const length = text.length;
  flags.push(length <= 15 ? 'len15' : length <= 35 ? 'len35' : length <= 60 ? 'len60' : 'long');
  flags.push(`words${Math.min(words.length, 8)}`);

  const coverage = dateCoverage(text);
  if (coverage >= 0.6) flags.push('datelike');
  else if (findDateRange(text)) flags.push('hasdate');
  const first = /^\s*(\p{L}+)/u.exec(text);
  if (first && languageName(first[1] ?? '')) flags.push('langname');
  return flags;
}

const NEIGHBOUR_FLAGS = new Set(['bold', 'datelike', 'comma', 'caps', 'big', 'langname', 'long']);

/** Convierte el contexto de una línea en la lista de características que usa el modelo. */
export function lineFeatures(context: LineContext): number[] {
  const { line, prev, next, bodySize, section, filled } = context;
  const words = tokens(line.text);
  const own = shape(line, bodySize);
  const features: string[] = ['bias'];

  words.slice(0, 14).forEach((word) => features.push(`w:${word}`));
  words.slice(0, 4).forEach((word) => features.push(`sw:${section}:${word}`));
  if (words[0]) features.push(`first:${words[0]}`);
  if (words.length > 0) features.push(`last:${words[words.length - 1]}`);
  if (words.length > 1) features.push(`bi:${words[0]}_${words[1]}`);

  own.forEach((flag) => {
    features.push(`s:${flag}`, `${section}+${flag}`, `f${filled}+${flag}`, `p${context.prevLabel}+${flag}`);
  });
  if (prev) shape(prev, bodySize).filter((flag) => NEIGHBOUR_FLAGS.has(flag)).forEach((flag) => features.push(`prev:${flag}`));
  if (next) shape(next, bodySize).filter((flag) => NEIGHBOUR_FLAGS.has(flag)).forEach((flag) => features.push(`next:${flag}`, `${section}+next:${flag}`));

  features.push(`prev=${context.prevLabel}`, `sec=${section}`, `prev=${context.prevLabel}+sec=${section}`, `filled=${filled}`, `desc=${context.descSeen}`);
  features.push(`sec=${section}+filled=${filled}+desc=${context.descSeen}`);

  return [...new Set(features.map((feature) => hashFeature(feature, BUCKETS)))];
}

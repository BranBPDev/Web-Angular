import { normalize } from './dates';
import { ExtractedLanguage } from './types';

const NAMES: Record<string, string> = {
  castellano: 'Castellano', espanol: 'Español', gallego: 'Gallego', galego: 'Gallego', catalan: 'Catalán', euskera: 'Euskera', vasco: 'Euskera',
  ingles: 'Inglés', english: 'Inglés', frances: 'Francés', french: 'Francés', francais: 'Francés', aleman: 'Alemán', german: 'Alemán',
  deutsch: 'Alemán', italiano: 'Italiano', italian: 'Italiano', portugues: 'Portugués', portuguese: 'Portugués', chino: 'Chino',
  mandarin: 'Chino', japones: 'Japonés', ruso: 'Ruso', arabe: 'Árabe', rumano: 'Rumano', polaco: 'Polaco', neerlandes: 'Neerlandés',
  holandes: 'Neerlandés', latin: 'Latín', spanish: 'Español',
};

/** Nombre del idioma (en español) si la palabra es un idioma conocido. */
export const languageName = (word: string): string | null => NAMES[normalize(word)] ?? null;

/** Lee una línea como "Inglés: B1", "Gallego - CELGA C4" o "Francés (A2)". Devuelve null si no lo es. */
export function parseLanguageLine(text: string): ExtractedLanguage | null {
  const first = /^\s*(\p{L}+)/u.exec(text);
  const name = first ? languageName(first[1] ?? '') : null;
  if (!first || !name) return null;

  const level = text.slice(first[0].length).replace(/^[\s:\-–—(·|]+/, '').replace(/[\s)]+$/, '');
  return level.length > 0 && level.length <= 40 && /[\p{L}\d]/u.test(level) ? { name, level } : null;
}

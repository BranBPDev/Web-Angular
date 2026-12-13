import { findDateRange } from './dates';
import { Line } from './types';

/** Separadores habituales entre el puesto y la empresa en una misma línea: "Puesto - Empresa", "Puesto en Empresa"… */
const ROLE_SEPARATOR = /\s+(?:-|–|—|\||@|·|at|en)\s+/i;

/**
 * Si una línea mezcla texto y fecha ("Camarero - Hotel Sol, Vigo   2022 - 2024"), la separa en líneas para que cada una
 * tenga una sola función (puesto, empresa, fecha). Así el modelo no necesita aprender todas las combinaciones.
 */
export function splitDateLines(lines: Line[]): Line[] {
  return lines.flatMap((line) => {
    const match = findDateRange(line.text);
    if (!match) return [line];

    const before = line.text.slice(0, match.from).replace(/[\s·|,;:–—-]+$/, '').trim();
    const date = line.text.slice(match.from, match.to).trim();
    const after = line.text.slice(match.to).replace(/^[\s·|,;:–—-]+/, '').trim();

    // Una frase que solo menciona un año ("fundada en 2010 por...") no es una fecha: se queda como está.
    const dateOnly = before.length < 3 && after.length < 3;
    const edge = before.length >= 3 && after.length < 3 ? 'end' : after.length >= 3 && before.length < 3 ? 'start' : 'none';
    if (!dateOnly && edge === 'none') return [line];
    if (!dateOnly && (before + after).length > 90) return [line];

    const separator = ROLE_SEPARATOR.exec(before);
    const head = separator ? [before.slice(0, separator.index), before.slice(separator.index + separator[0].length)] : [before];
    return [...head, date, after].filter((part) => part.length > 0).map((text) => ({ ...line, text }));
  });
}

import { BUCKETS, LineContext, lineFeatures, Section } from './features';
import { Label, ModelData, predict } from './model';
import { Line } from './types';

const SECTION_OF: Partial<Record<Label, Section>> = { H_EXP: 'EXP', H_EDU: 'EDU', H_LANG: 'LANG', H_OTHER: 'OTHER' };
const FIELD_OF: Partial<Record<Label, string>> = { TITLE: 'T', ORG: 'O', DATE: 'D' };

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 10;
};

/**
 * Recorre las líneas en orden llevando la cuenta de en qué sección y en qué entrada se está, y pide una etiqueta
 * para cada una. Sirve igual para entrenar (con las etiquetas correctas) que para etiquetar (con el modelo).
 */
export function walkLines(lines: Line[], choose: (context: LineContext, index: number) => Label): { labels: Label[]; contexts: LineContext[] } {
  const bodySize = median(lines.map((line) => line.size));
  const labels: Label[] = [];
  const contexts: LineContext[] = [];

  let section: Section = 'NONE';
  let filled = new Set<string>();
  let descSeen = false;
  let prevLabel: Label | 'START' = 'START';

  lines.forEach((line, index) => {
    const context: LineContext = {
      line,
      prev: lines[index - 1] ?? null,
      next: lines[index + 1] ?? null,
      bodySize,
      prevLabel,
      section,
      filled: [...filled].sort().join(''),
      descSeen,
    };
    const label = choose(context, index);
    contexts.push(context);
    labels.push(label);

    const newSection = SECTION_OF[label];
    const field = FIELD_OF[label];
    if (newSection) {
      section = newSection;
      filled = new Set();
      descSeen = false;
    } else if (field) {
      if (descSeen || filled.has(field)) {
        filled = new Set();
        descSeen = false;
      }
      filled.add(field);
    } else if (label === 'DESC') descSeen = true;
    prevLabel = label;
  });
  return { labels, contexts };
}

export function tagLines(lines: Line[], model: ModelData): Label[] {
  return walkLines(lines, (context) => predict(model, lineFeatures(context))).labels;
}

export { BUCKETS };

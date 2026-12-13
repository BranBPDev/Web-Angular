import * as fs from 'node:fs';
import * as path from 'node:path';
import { Label } from '../src/app/ai/model';
import { ExtractedProfile, Line } from '../src/app/ai/types';
import { LabeledDocument } from './synthetic';

interface StoredLine {
  text: string;
  bold: boolean;
  size: number;
  label: Label;
}

interface StoredDocument {
  name: string;
  lines: StoredLine[];
  expected: ExtractedProfile | null;
}

export interface RealDocument extends LabeledDocument {
  name: string;
  hasExpected: boolean;
}

/** Documentos reales ya etiquetados a mano (carpeta ai/data). Cada archivo es un currículum. */
export function loadRealDocuments(directory: string): RealDocument[] {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const stored = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf-8')) as StoredDocument;
      const lines: Line[] = stored.lines.map((line, index) => ({ page: 0, column: 0, x: 0, y: -index, size: line.size, bold: line.bold, text: line.text }));
      return {
        name: stored.name,
        lines,
        labels: stored.lines.map((line) => line.label),
        expected: stored.expected ?? { experience: [], education: [], languages: [] },
        hasExpected: stored.expected !== null,
      };
    });
}

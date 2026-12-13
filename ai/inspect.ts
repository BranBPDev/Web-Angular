import * as fs from 'node:fs';
import * as path from 'node:path';
import { assemble } from '../src/app/ai/assembler';
import { buildLines } from '../src/app/ai/layout';
import { MODEL } from '../src/app/ai/model.generated';
import { readPdfText } from '../src/app/ai/pdf/pdf-text';
import { splitDateLines } from '../src/app/ai/preprocess';
import { tagLines } from '../src/app/ai/tagger';

/**
 * Muestra cómo lee el analizador un PDF: cada línea con su etiqueta y los datos que extrae.
 * Con --save <nombre> guarda las líneas en ai/data/<nombre>.json para corregir las etiquetas a mano y volver a entrenar.
 * Uso:  npm run inspect -- ruta/al/documento.pdf [--save nombre]
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const file = args.find((arg) => !arg.startsWith('--') && arg !== args[args.indexOf('--save') + 1]);
  if (!file) throw new Error('Indica la ruta de un PDF.');

  const lines = splitDateLines(buildLines(await readPdfText(new Uint8Array(fs.readFileSync(file)))));
  const labels = tagLines(lines, MODEL);
  lines.forEach((line, index) => console.log(`${labels[index]!.padEnd(8)} ${line.bold ? 'B' : ' '} ${line.size.toFixed(1).padStart(5)}  ${line.text}`));
  console.log(JSON.stringify(assemble(lines, labels), null, 2));

  const save = args.indexOf('--save');
  if (save >= 0 && args[save + 1]) {
    const target = path.join(__dirname, 'data', `${args[save + 1]}.json`);
    const stored = { name: args[save + 1], lines: lines.map((line, index) => ({ text: line.text, bold: line.bold, size: Math.round(line.size * 10) / 10, label: labels[index] })), expected: null };
    fs.writeFileSync(target, JSON.stringify(stored, null, 1));
    console.log(`Guardado en ${target}. Corrige las etiquetas, añade "expected" si quieres medir los datos y ejecuta npm run train.`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

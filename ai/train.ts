import * as fs from 'node:fs';
import * as path from 'node:path';
import { assemble } from '../src/app/ai/assembler';
import { BUCKETS, lineFeatures } from '../src/app/ai/features';
import { LABELS, ModelData, scores } from '../src/app/ai/model';
import { tagLines, walkLines } from '../src/app/ai/tagger';
import { ExtractedProfile } from '../src/app/ai/types';
import { loadRealDocuments } from './data-loader';
import { generateDocuments, LabeledDocument, seeded } from './synthetic';

/**
 * Entrena el modelo de etiquetado de líneas (regresión logística) con documentos sintéticos y con los currículums reales
 * etiquetados a mano en ai/data. Uso:  npm run train   (o con --out <archivo> --data <carpeta> --docs <número>)
 */
const args = process.argv.slice(2);
const option = (name: string, fallback: string): string => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? (args[index + 1] as string) : fallback;
};
const OUT = option('out', path.join(__dirname, '..', 'src', 'app', 'ai', 'model.generated.ts'));
const DATA = option('data', path.join(__dirname, 'data'));
const DOCS = Number(option('docs', '2000'));
const REAL_WEIGHT = 15;
const EPOCHS = 8;
const K = LABELS.length;

interface Sample {
  ids: number[];
  y: number;
}

const samplesOf = (docs: LabeledDocument[]): Sample[] =>
  docs.flatMap((doc) => walkLines(doc.lines, (_, index) => doc.labels[index]!).contexts.map((context, index) => ({ ids: lineFeatures(context), y: LABELS.indexOf(doc.labels[index]!) })));

function fit(samples: Sample[]): ModelData {
  const weights = new Float64Array(BUCKETS * K);
  const bias = new Float64Array(K);
  const random = seeded(7);
  const order = samples.map((_, index) => index);
  const logits = new Float64Array(K);

  for (let epoch = 0; epoch < EPOCHS; epoch++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    const rate = 0.25 / (1 + epoch * 0.7);
    for (const index of order) {
      const sample = samples[index]!;
      for (let k = 0; k < K; k++) {
        let value = bias[k]!;
        for (const id of sample.ids) value += weights[id * K + k]!;
        logits[k] = value;
      }
      const top = Math.max(...logits);
      let total = 0;
      for (let k = 0; k < K; k++) {
        logits[k] = Math.exp(logits[k]! - top);
        total += logits[k]!;
      }
      for (let k = 0; k < K; k++) {
        const gradient = logits[k]! / total - (k === sample.y ? 1 : 0);
        bias[k] = bias[k]! - rate * gradient;
        for (const id of sample.ids) {
          const at = id * K + k;
          weights[at] = weights[at]! - rate * (gradient + 3e-5 * weights[at]!);
        }
      }
    }
  }

  // Se guardan pesos enteros (x16) y solo los de las características que importan: el modelo queda pequeño.
  const scale = 16;
  const rows: Record<string, number[]> = {};
  for (let id = 0; id < BUCKETS; id++) {
    const row = Array.from({ length: K }, (_, k) => {
      const value = Math.round(weights[id * K + k]! * scale);
      return Math.abs(value) < 2 ? 0 : value;
    });
    if (row.some((value) => value !== 0)) rows[id] = row;
  }
  return { buckets: BUCKETS, scale, bias: Array.from(bias, (value) => Math.round(value * scale)), rows };
}

function lineAccuracy(model: ModelData, docs: LabeledDocument[]): number {
  let right = 0;
  let total = 0;
  for (const doc of docs) {
    const tags = tagLines(doc.lines, model);
    tags.forEach((tag, index) => {
      total++;
      if (tag === doc.labels[index]) right++;
    });
  }
  return right / Math.max(1, total);
}

const keys = (profile: ExtractedProfile): { name: string; keys: string[] }[] => [
  { name: 'experiencia', keys: profile.experience.map((e) => `${e.company}|${e.role}|${e.startDate}|${e.endDate}`) },
  { name: 'formación', keys: profile.education.map((e) => `${e.institution}|${e.title}|${e.startDate}|${e.endDate}`) },
  { name: 'idiomas', keys: profile.languages.map((l) => `${l.name}|${l.level}`) },
];

/** Precisión y exhaustividad de los datos extraídos, por tipo. */
function entityScores(model: ModelData, docs: LabeledDocument[]): { name: string; precision: number; recall: number }[] {
  const totals = [0, 1, 2].map(() => ({ found: 0, expected: 0, right: 0 }));
  for (const doc of docs) {
    const got = keys(assemble(doc.lines, tagLines(doc.lines, model)));
    const want = keys(doc.expected);
    got.forEach((group, index) => {
      const target = new Set(want[index]!.keys);
      totals[index]!.found += group.keys.length;
      totals[index]!.expected += want[index]!.keys.length;
      totals[index]!.right += group.keys.filter((key) => target.has(key)).length;
    });
  }
  return totals.map((total, index) => ({ name: ['experiencia', 'formación', 'idiomas'][index]!, precision: total.right / Math.max(1, total.found), recall: total.right / Math.max(1, total.expected) }));
}

const percent = (value: number): string => `${(value * 100).toFixed(1)} %`;
const report = (title: string, model: ModelData, docs: LabeledDocument[]): void => {
  console.log(`${title}: líneas bien etiquetadas ${percent(lineAccuracy(model, docs))}`);
  entityScores(model, docs).forEach((item) => console.log(`   ${item.name}: precisión ${percent(item.precision)}, exhaustividad ${percent(item.recall)}`));
};

function main(): void {
  const train = generateDocuments(DOCS, 1);
  const test = generateDocuments(400, 999);
  const real = loadRealDocuments(DATA);
  console.log(`Documentos sintéticos: ${train.length} (+${test.length} de prueba). Documentos reales etiquetados: ${real.length}.`);

  // 1. Solo con documentos sintéticos: los reales sirven de examen, porque el modelo no los ha visto.
  const synthetic = fit(samplesOf(train));
  report('Prueba sintética', synthetic, test);
  for (const doc of real) {
    report(`Examen con "${doc.name}" (sin haberlo visto)`, synthetic, [doc]);
    tagLines(doc.lines, synthetic).forEach((tag, index) => {
      if (tag !== doc.labels[index]) console.log(`   fallo: "${doc.lines[index]!.text.slice(0, 50)}" esperado ${doc.labels[index]}, obtenido ${tag}`);
    });
  }

  // 2. Modelo final: sintéticos + reales (con más peso, porque son pocos y son lo que importa).
  const samples = samplesOf(train);
  for (let copy = 0; copy < REAL_WEIGHT; copy++) samples.push(...samplesOf(real));
  const model = fit(samples);
  report('Modelo final, prueba sintética', model, test);
  if (real.length > 0) report('Modelo final, documentos reales (ya vistos)', model, real);

  const source =
    "import { ModelData } from './model';\n\n/** Generado por ai/train.ts. No editar a mano: se vuelve a crear al entrenar. */\n" +
    `export const MODEL: ModelData = ${JSON.stringify(model)};\n`;
  fs.writeFileSync(OUT, source);
  console.log(`Modelo guardado en ${OUT} (${Object.keys(model.rows).length} características, ${(source.length / 1024).toFixed(0)} KB).`);
}

main();
void scores;

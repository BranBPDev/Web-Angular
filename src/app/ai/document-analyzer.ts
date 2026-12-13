import { assemble } from './assembler';
import { buildLines } from './layout';
import { MODEL } from './model.generated';
import { splitDateLines } from './preprocess';
import { readPdfText } from './pdf/pdf-text';
import { tagLines } from './tagger';
import { ExtractedProfile } from './types';

/**
 * Lee un currículum o un título en PDF y extrae su experiencia, su formación y sus idiomas.
 * Todo ocurre en el propio dispositivo: no se envía el documento a ningún servicio de análisis.
 *
 * Pasos: texto con posición, líneas y columnas, etiqueta de cada línea (modelo propio) y montaje de las entradas.
 */
export async function analyzePdf(bytes: Uint8Array): Promise<ExtractedProfile> {
  const items = await readPdfText(bytes);
  if (items.reduce((sum, item) => sum + item.text.length, 0) < 80) {
    throw new Error('No se ha podido leer texto en el PDF. Si es un documento escaneado, no se puede analizar.');
  }

  const lines = splitDateLines(buildLines(items));
  return assemble(lines, tagLines(lines, MODEL));
}

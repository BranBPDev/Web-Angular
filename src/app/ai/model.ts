/** Etiquetas de línea que reconoce el modelo. */
export const LABELS = ['H_EXP', 'H_EDU', 'H_LANG', 'H_OTHER', 'TITLE', 'ORG', 'DATE', 'DESC', 'LANG', 'OTHER'] as const;
export type Label = (typeof LABELS)[number];

/**
 * Regresión logística multinomial con características "hasheadas". Es el modelo completo: unos cuantos miles de
 * números enteros, sin librerías y sin red. Se entrena con `ai/train.ts`.
 */
export interface ModelData {
  buckets: number;
  scale: number;
  bias: number[];
  /** Pesos de cada característica que importa, en enteros (se dividen por `scale`). */
  rows: Record<string, number[]>;
}

/** Hash FNV-1a de 32 bits, para convertir una característica de texto en un hueco de la tabla. */
export function hashFeature(feature: string, buckets: number): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < feature.length; i++) {
    hash ^= feature.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % buckets;
}

export function scores(model: ModelData, ids: readonly number[]): number[] {
  const result = model.bias.map((value) => value / model.scale);
  for (const id of ids) {
    const row = model.rows[id];
    if (row) row.forEach((weight, index) => (result[index] = (result[index] ?? 0) + weight / model.scale));
  }
  return result;
}

export function predict(model: ModelData, ids: readonly number[]): Label {
  const values = scores(model, ids);
  let best = 0;
  values.forEach((value, index) => {
    if (value > (values[best] ?? -Infinity)) best = index;
  });
  return LABELS[best] ?? 'OTHER';
}

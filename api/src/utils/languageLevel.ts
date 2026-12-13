const CEFR: Record<string, number> = { A1: 20, A2: 45, B1: 70, B2: 85, C1: 95, C2: 100 };
/** El CELGA tiene cuatro niveles y el 4 es el más alto: vale el 100 %. */
const CELGA: Record<string, number> = { '1': 45, '2': 70, '3': 85, '4': 100 };

/** Traduce el nivel de un idioma, tal y como se escribe en un currículum, a un porcentaje de 0 a 100. */
export function levelToProficiency(level: string): number {
  const text = level.trim().toLowerCase();
  if (/nativ|materna|native/.test(text)) return 100;

  const celga = /celga\s*c?\s*([1-4])/i.exec(level);
  if (celga) return CELGA[celga[1] ?? ''] ?? 70;

  const cefr = /\b([abc][12])\b/i.exec(level);
  if (cefr) return CEFR[(cefr[1] ?? '').toUpperCase()] ?? 70;

  if (/biling|fluido|avanzado|advanced|fluent|alto/.test(text)) return 90;
  if (/intermedio|intermediate|medio/.test(text)) return 65;
  if (/b[aá]sico|basic|elemental|bajo/.test(text)) return 30;
  return 60;
}

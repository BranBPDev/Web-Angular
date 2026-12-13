export type LevelBand = 'low' | 'mid' | 'high' | 'max';

/** Franja de un nivel (0 a 100), que decide el color del gráfico. */
export const levelBand = (proficiency: number): LevelBand => {
  if (proficiency >= 100) return 'max';
  if (proficiency >= 67) return 'high';
  if (proficiency >= 34) return 'mid';
  return 'low';
};

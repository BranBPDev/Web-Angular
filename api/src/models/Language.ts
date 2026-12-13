export interface Language {
  id: string;
  name: string;
  /** Nivel tal y como se quiere mostrar (Nativo, B1, CELGA C4…). */
  level: string;
  /** Nivel de 0 a 100, para el gráfico circular. */
  proficiency: number;
}

export interface NewLanguage extends Omit<Language, 'id'> {
  position: number;
}

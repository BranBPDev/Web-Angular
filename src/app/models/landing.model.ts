export type LandingSectionType = 'hero' | 'steps' | 'features' | 'banner';

export interface LandingItem {
  id: string;
  icon: string;
  title: string;
  text: string;
  /** Etiqueta opcional (p. ej. "Próximamente"). */
  tag: string | null;
}

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  items: LandingItem[];
}

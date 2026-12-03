export const LANDING_SECTION_TYPES = ['hero', 'steps', 'features', 'banner'] as const;
export type LandingSectionType = (typeof LANDING_SECTION_TYPES)[number];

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

export interface NewLandingItem extends Omit<LandingItem, 'id'> {
  position: number;
}

export interface NewLandingSection extends Omit<LandingSection, 'id' | 'items'> {
  position: number;
  items: NewLandingItem[];
}

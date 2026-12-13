/** Secciones que pueden formar la página principal de un perfil. */
export const PROFILE_SECTION_TYPES = ['projects', 'experience', 'education', 'languages'] as const;
export type ProfileSectionType = (typeof PROFILE_SECTION_TYPES)[number];

/** Orden por defecto de las secciones. */
export const PROFILE_SECTION_ORDER: Record<ProfileSectionType, number> = { projects: 1, experience: 2, education: 3, languages: 4 };

export interface NewProfileSection {
  type: ProfileSectionType;
  position: number;
}

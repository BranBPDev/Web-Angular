/** Secciones que pueden formar la página principal de un perfil. */
export const PROFILE_SECTION_TYPES = ['projects', 'experience', 'languages'] as const;
export type ProfileSectionType = (typeof PROFILE_SECTION_TYPES)[number];

export interface NewProfileSection {
  type: ProfileSectionType;
  position: number;
}

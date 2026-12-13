import { Type } from '@angular/core';
import { ExperienceSection } from '../../components/profile/experience-section/experience-section';
import { EducationSection } from '../../components/profile/education-section/education-section';
import { LanguagesSection } from '../../components/profile/languages-section/languages-section';
import { ProjectsCarousel } from '../../components/profile/projects-carousel/projects-carousel';
import { ProfileSectionType } from '../../models/profile.model';

/** Componente que dibuja cada tipo de sección de un perfil. Un tipo nuevo se añade aquí. */
export const PROFILE_SECTION_COMPONENTS: Record<ProfileSectionType, Type<unknown>> = {
  projects: ProjectsCarousel,
  experience: ExperienceSection,
  education: EducationSection,
  languages: LanguagesSection,
};

import type { Migration } from '../Migration';
import { M001InitialSchema } from './M001InitialSchema';
import { M002UserRoles } from './M002UserRoles';
import { M003Account } from './M003Account';
import { M004Content } from './M004Content';
import { M005GoogleAuth } from './M005GoogleAuth';
import { M006Documents } from './M006Documents';
import { M007ExperienceOrder } from './M007ExperienceOrder';
import { M008UserSlug } from './M008UserSlug';
import { M009ContentOwnership } from './M009ContentOwnership';
import { M010Languages } from './M010Languages';
import { M011ProfileSections } from './M011ProfileSections';
import { M012Landing } from './M012Landing';
import { M013BackfillSlugs } from './M013BackfillSlugs';

/** Todas las migraciones, en orden. Para un cambio nuevo, se añade una clase y se registra aquí al final. */
export const MIGRATIONS: readonly Migration[] = [
  new M001InitialSchema(),
  new M002UserRoles(),
  new M003Account(),
  new M004Content(),
  new M005GoogleAuth(),
  new M006Documents(),
  new M007ExperienceOrder(),
  new M008UserSlug(),
  new M009ContentOwnership(),
  new M010Languages(),
  new M011ProfileSections(),
  new M012Landing(),
  new M013BackfillSlugs(),
];

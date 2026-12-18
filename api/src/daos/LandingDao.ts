import { BaseDao } from './BaseDao';
import { LANDING_SECTION_TYPES, type LandingSection, type LandingSectionType, type NewLandingSection } from '../models/Landing';

interface SectionRow {
  id: string;
  type: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
}

interface ItemRow {
  id: string;
  section_id: string;
  icon: string;
  title: string;
  text: string;
  tag: string | null;
}

export class LandingDao extends BaseDao {
  async listVisible(): Promise<LandingSection[]> {
    const sections = await this.db.query<SectionRow>(
      'select id, type, eyebrow, title, subtitle from landing_sections where visible order by position',
    );
    const items = await this.db.query<ItemRow>('select id, section_id, icon, title, text, tag from landing_items order by position');

    return sections
      .filter((section): section is SectionRow & { type: LandingSectionType } => (LANDING_SECTION_TYPES as readonly string[]).includes(section.type))
      .map((section) => ({
        id: section.id,
        type: section.type,
        eyebrow: section.eyebrow,
        title: section.title,
        subtitle: section.subtitle,
        items: items
          .filter((item) => item.section_id === section.id)
          .map((item) => ({ id: item.id, icon: item.icon, title: item.title, text: item.text, tag: item.tag })),
      }));
  }

  /** Sustituye un texto en las tarjetas de la página de inicio (para actualizar direcciones, por ejemplo). */
  async replaceText(from: string, to: string): Promise<void> {
    await this.db.query("update landing_items set text = replace(text, $1, $2) where text like '%' || $1 || '%'", [from, to]);
  }

  count(): Promise<number> {
    return this.countRows('landing_sections');
  }

  async create(section: NewLandingSection): Promise<void> {
    const row = await this.one<{ id: string }>(
      'insert into landing_sections (type, eyebrow, title, subtitle, position) values ($1, $2, $3, $4, $5) returning id',
      [section.type, section.eyebrow, section.title, section.subtitle, section.position],
    );
    if (!row) return;
    for (const item of section.items) {
      await this.db.query('insert into landing_items (section_id, icon, title, text, tag, position) values ($1, $2, $3, $4, $5, $6)', [
        row.id,
        item.icon,
        item.title,
        item.text,
        item.tag,
        item.position,
      ]);
    }
  }
}

import { BaseDao } from './BaseDao';
import { PROFILE_SECTION_TYPES, type NewProfileSection, type ProfileSectionType } from '../models/ProfileSection';

export class ProfileSectionDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<ProfileSectionType[]> {
    const rows = await this.db.query<{ type: string }>(
      'select type from profile_sections where visible and user_id = $1 order by position',
      [userId],
    );
    return rows.map((row) => row.type).filter((type): type is ProfileSectionType => (PROFILE_SECTION_TYPES as readonly string[]).includes(type));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('profile_sections', userId);
  }

  async create(userId: string, section: NewProfileSection): Promise<void> {
    await this.db.query('insert into profile_sections (user_id, type, position) values ($1, $2, $3)', [userId, section.type, section.position]);
  }
}

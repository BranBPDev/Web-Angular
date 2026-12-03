import { BaseDao } from './BaseDao';
import type { NewProject, Project } from '../models/Project';

interface ProjectRow {
  id: string;
  name: string;
  url: string;
  image: string;
  kind: string;
}

export class ProjectDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<Project[]> {
    const rows = await this.db.query<ProjectRow>(
      'select id, name, url, image, kind from projects where visible and user_id = $1 order by position, created_at',
      [userId],
    );
    return rows.map((row) => ({ id: row.id, name: row.name, url: row.url, image: row.image, kind: row.kind === 'repo' ? 'repo' : 'web' }));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('projects', userId);
  }

  claimOrphans(userId: string): Promise<void> {
    return this.claimRows('projects', userId);
  }

  async create(userId: string, project: NewProject): Promise<void> {
    await this.db.query('insert into projects (user_id, name, url, image, kind, position) values ($1, $2, $3, $4, $5, $6)', [
      userId,
      project.name,
      project.url,
      project.image,
      project.kind,
      project.position,
    ]);
  }
}

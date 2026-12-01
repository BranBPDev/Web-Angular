import { BaseDao } from './BaseDao';
import type { NewProject, Project, ProjectKind } from '../models/Project';

interface ProjectRow {
  id: string;
  name: string;
  url: string;
  image: string;
  kind: string;
}

export class ProjectDao extends BaseDao {
  async listVisible(): Promise<Project[]> {
    const rows = await this.db.query<ProjectRow>(
      'select id, name, url, image, kind from projects where visible order by position, created_at',
    );
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      url: row.url,
      image: row.image,
      kind: (row.kind === 'repo' ? 'repo' : 'web') satisfies ProjectKind,
    }));
  }

  count(): Promise<number> {
    return this.countRows('projects');
  }

  async create(project: NewProject): Promise<void> {
    await this.db.query('insert into projects (name, url, image, kind, position) values ($1, $2, $3, $4, $5)', [
      project.name,
      project.url,
      project.image,
      project.kind,
      project.position,
    ]);
  }
}

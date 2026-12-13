import { BaseDao } from './BaseDao';
import type { DocumentBlock, NewDocumentBlock } from '../models/DocumentBlock';

interface DocumentRow {
  id: string;
  type: string;
  title: string;
  file_url: string | null;
}

export class DocumentDao extends BaseDao {
  async listVisibleByUser(userId: string): Promise<DocumentBlock[]> {
    const rows = await this.db.query<DocumentRow>(
      `select id, type, title, coalesce(file_url, '/api/files/' || file_id::text) as file_url
         from document_blocks
        where visible and user_id = $1
        order by position, created_at`,
      [userId],
    );
    return rows.map((row) => ({ id: row.id, type: row.type === 'file' ? 'file' : 'heading', title: row.title, fileUrl: row.file_url }));
  }

  countByUser(userId: string): Promise<number> {
    return this.countRowsOf('document_blocks', userId);
  }

  claimOrphans(userId: string): Promise<void> {
    return this.claimRows('document_blocks', userId);
  }

  async create(userId: string, block: NewDocumentBlock): Promise<void> {
    await this.db.query('insert into document_blocks (user_id, type, title, file_url, position) values ($1, $2, $3, $4, $5)', [
      userId,
      block.type,
      block.title,
      block.fileUrl,
      block.position,
    ]);
  }

  /** Bloque de un archivo subido. Empieza oculto: el usuario decide si lo muestra. */
  async createForFile(userId: string, title: string, fileId: string): Promise<void> {
    await this.db.query(
      `insert into document_blocks (user_id, type, title, file_id, position, visible)
       values ($1, 'file', $2, $3, (select coalesce(max(position), 0) + 1 from document_blocks where user_id = $1), false)`,
      [userId, title, fileId],
    );
  }

  async setVisibleByFile(userId: string, fileId: string, visible: boolean): Promise<void> {
    await this.db.query('update document_blocks set visible = $3, updated_at = now() where user_id = $1 and file_id = $2', [userId, fileId, visible]);
  }
}

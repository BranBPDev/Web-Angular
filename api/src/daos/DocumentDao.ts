import { BaseDao } from './BaseDao';
import type { DocumentBlock, NewDocumentBlock } from '../models/DocumentBlock';

interface DocumentRow {
  id: string;
  type: string;
  title: string;
  file_url: string | null;
}

export class DocumentDao extends BaseDao {
  async listVisible(): Promise<DocumentBlock[]> {
    const rows = await this.db.query<DocumentRow>(
      'select id, type, title, file_url from document_blocks where visible order by position, created_at',
    );
    return rows.map((row) => ({
      id: row.id,
      type: row.type === 'file' ? 'file' : 'heading',
      title: row.title,
      fileUrl: row.file_url,
    }));
  }

  count(): Promise<number> {
    return this.countRows('document_blocks');
  }

  async create(block: NewDocumentBlock): Promise<void> {
    await this.db.query('insert into document_blocks (type, title, file_url, position) values ($1, $2, $3, $4)', [
      block.type,
      block.title,
      block.fileUrl,
      block.position,
    ]);
  }
}

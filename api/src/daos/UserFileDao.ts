import { BaseDao } from './BaseDao';
import type { AnalysisStatus, AnalysisSummary, StoredFile, UserFile } from '../models/UserFile';

interface FileRow {
  id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  analysis_status: AnalysisStatus;
  analysis_summary: AnalysisSummary | null;
  analysis_error: string | null;
  created_at: string | Date;
  visible: boolean;
}

interface StoredRow {
  id: string;
  file_name: string;
  mime_type: string;
  storage_key: string;
}

const toStored = (row: StoredRow | null): StoredFile | null =>
  row ? { id: row.id, fileName: row.file_name, mimeType: row.mime_type, storageKey: row.storage_key } : null;

/** Datos de los documentos de los usuarios. El contenido está en el almacén de archivos, no aquí. */
export class UserFileDao extends BaseDao {
  async create(id: string, userId: string, fileName: string, mimeType: string, sizeBytes: number, storageKey: string): Promise<void> {
    await this.db.query(
      'insert into user_files (id, user_id, file_name, mime_type, size_bytes, storage_key) values ($1, $2, $3, $4, $5, $6)',
      [id, userId, fileName, mimeType, sizeBytes, storageKey],
    );
  }

  async listByUser(userId: string): Promise<UserFile[]> {
    const rows = await this.db.query<FileRow>(
      `select f.id, f.file_name, f.mime_type, f.size_bytes, f.analysis_status, f.analysis_summary, f.analysis_error,
              f.created_at, coalesce(d.visible, false) as visible
         from user_files f
         left join document_blocks d on d.file_id = f.id
        where f.user_id = $1
        order by f.created_at desc`,
      [userId],
    );
    return rows.map((row) => this.toUserFile(row));
  }

  async find(userId: string, id: string): Promise<UserFile | null> {
    return (await this.listByUser(userId)).find((file) => file.id === id) ?? null;
  }

  async findOwned(userId: string, id: string): Promise<StoredFile | null> {
    return toStored(await this.one<StoredRow>('select id, file_name, mime_type, storage_key from user_files where id = $1 and user_id = $2', [id, userId]));
  }

  /** Solo se sirve públicamente un archivo que aparece (visible) en la página de documentos de su dueño. */
  async findPublic(id: string): Promise<StoredFile | null> {
    return toStored(
      await this.one<StoredRow>(
        `select f.id, f.file_name, f.mime_type, f.storage_key
           from user_files f
          where f.id = $1 and exists (select 1 from document_blocks d where d.file_id = f.id and d.visible)`,
        [id],
      ),
    );
  }

  async setAnalysis(id: string, status: AnalysisStatus, summary: AnalysisSummary | null, error: string | null): Promise<void> {
    await this.db.query('update user_files set analysis_status = $2, analysis_summary = $3::jsonb, analysis_error = $4, analyzed_at = now() where id = $1', [
      id,
      status,
      summary ? JSON.stringify(summary) : null,
      error,
    ]);
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.db.query('delete from user_files where id = $1 and user_id = $2', [id, userId]);
  }

  private toUserFile(row: FileRow): UserFile {
    return {
      id: row.id,
      fileName: row.file_name,
      mimeType: row.mime_type,
      sizeBytes: Number(row.size_bytes),
      visible: row.visible,
      analysisStatus: row.analysis_status,
      analysisSummary: row.analysis_summary,
      analysisError: row.analysis_error,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }
}

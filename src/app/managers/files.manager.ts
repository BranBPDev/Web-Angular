import { Injectable, inject, signal } from '@angular/core';
import { FilesDao } from '../daos/files.dao';
import { ApiError } from '../http/api-client';
import { UserFile } from '../models/user-file.model';
import { ProfileManager } from './profile.manager';

const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Documentos del usuario. El análisis se hace en el propio navegador con el analizador propio (carpeta ai/): el documento
 * no se envía a ningún servicio de terceros. Al servidor solo llegan el archivo y los datos ya extraídos.
 */
@Injectable({ providedIn: 'root' })
export class FilesManager {
  private readonly dao = inject(FilesDao);
  private readonly profiles = inject(ProfileManager);

  readonly files = signal<readonly UserFile[]>([]);

  async load(): Promise<void> {
    this.files.set(await this.dao.list());
  }

  /** Sube el documento y rellena el perfil con lo que contiene. */
  async upload(file: File): Promise<UserFile> {
    if (file.type !== 'application/pdf') throw new ApiError(400, 'INVALID_FILE_TYPE', 'De momento solo se admiten archivos PDF.');
    if (file.size > MAX_BYTES) throw new ApiError(400, 'FILE_TOO_LARGE', 'El archivo supera el tamaño máximo (5 MB).');

    const uploaded = await this.dao.upload(file);
    await this.load();
    return this.analyze(uploaded.id, file);
  }

  /** Vuelve a leer un documento ya subido. */
  async reanalyze(id: string): Promise<UserFile> {
    return this.analyze(id, await this.dao.content(id));
  }

  async setVisible(id: string, visible: boolean): Promise<void> {
    await this.dao.setVisible(id, visible);
    this.profiles.invalidate();
    await this.load();
  }

  async remove(id: string): Promise<void> {
    await this.dao.remove(id);
    this.profiles.invalidate();
    await this.load();
  }

  private async analyze(id: string, document: Blob): Promise<UserFile> {
    try {
      const { analyzePdf } = await import('../ai/document-analyzer'); // el analizador solo se descarga cuando hace falta
      const data = await analyzePdf(new Uint8Array(await document.arrayBuffer()));
      const saved = await this.dao.saveAnalysis(id, { data });
      this.profiles.invalidate();
      return saved;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo analizar el documento.';
      await this.dao.saveAnalysis(id, { error: message }).catch(() => undefined);
      throw error instanceof ApiError ? error : new ApiError(0, 'ANALYSIS_FAILED', message);
    } finally {
      await this.load();
    }
  }
}

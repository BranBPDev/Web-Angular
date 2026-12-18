import { Injectable, inject, signal } from '@angular/core';
import { ExtractedProfile } from '../ai/types';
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

  /** Sube el documento y rellena el perfil con lo que contiene. La lectura y la subida ocurren a la vez. */
  async upload(file: File, step: (text: string) => void = () => undefined): Promise<UserFile> {
    if (file.type !== 'application/pdf') throw new ApiError(400, 'INVALID_FILE_TYPE', 'De momento solo se admiten archivos PDF.');
    if (file.size > MAX_BYTES) throw new ApiError(400, 'FILE_TOO_LARGE', 'El archivo supera el tamaño máximo (5 MB).');

    step('Leyendo y subiendo el documento…');
    const [uploaded, analysis] = await Promise.allSettled([this.dao.upload(file), this.read(file)]);
    if (uploaded.status === 'rejected') throw uploaded.reason;

    if (analysis.status === 'rejected') {
      const message = analysis.reason instanceof Error ? analysis.reason.message : 'No se pudo analizar el documento.';
      await this.dao.saveAnalysis(uploaded.value.id, { error: message }).catch(() => undefined);
      await this.load();
      throw analysis.reason instanceof ApiError ? analysis.reason : new ApiError(0, 'ANALYSIS_FAILED', message);
    }

    step('Guardando los datos…');
    return this.save(uploaded.value.id, analysis.value);
  }

  /** Vuelve a leer un documento ya subido. */
  async reanalyze(id: string): Promise<UserFile> {
    try {
      return await this.save(id, await this.read(await this.dao.content(id)));
    } catch (error) {
      if (error instanceof ApiError) throw error;
      const message = error instanceof Error ? error.message : 'No se pudo analizar el documento.';
      await this.dao.saveAnalysis(id, { error: message }).catch(() => undefined);
      await this.load();
      throw new ApiError(0, 'ANALYSIS_FAILED', message);
    }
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

  private async read(document: Blob): Promise<ExtractedProfile> {
    const { analyzePdf } = await import('../ai/document-analyzer'); // el analizador solo se descarga cuando hace falta
    return analyzePdf(new Uint8Array(await document.arrayBuffer()));
  }

  private async save(id: string, data: ExtractedProfile): Promise<UserFile> {
    const saved = await this.dao.saveAnalysis(id, { data });
    this.profiles.invalidate();
    await this.load();
    // Las imágenes de las empresas se buscan aparte, sin hacer esperar al usuario.
    void this.dao.completeImages().then(() => this.profiles.invalidate()).catch(() => undefined);
    return saved;
  }
}

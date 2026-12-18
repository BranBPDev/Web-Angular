import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../http/api-client';
import { ExtractedProfile } from '../ai/types';
import { UserFile } from '../models/user-file.model';

/** Documentos del usuario: subida, datos extraídos, visibilidad y borrado. */
@Injectable({ providedIn: 'root' })
export class FilesDao {
  private readonly api = inject(ApiClient);

  async list(): Promise<UserFile[]> {
    return (await this.api.get<{ files: UserFile[] }>('/account/files')).files;
  }

  async upload(file: File): Promise<UserFile> {
    return (await this.api.postFile<{ file: UserFile }>('/account/files', file)).file;
  }

  content(id: string): Promise<Blob> {
    return this.api.getBlob(`/account/files/${id}/content`);
  }

  /** Envía los datos que el navegador ha extraído del documento (o el motivo por el que no se pudo). */
  async saveAnalysis(id: string, result: { data: ExtractedProfile } | { error: string }): Promise<UserFile> {
    return (await this.api.post<{ file: UserFile }>(`/account/files/${id}/analysis`, result)).file;
  }

  /** Busca las imágenes de las empresas de la experiencia. Tarda, por eso no se espera: se pide aparte. */
  async completeImages(): Promise<void> {
    await this.api.post<unknown>('/account/profile/images', {});
  }

  async setVisible(id: string, visible: boolean): Promise<UserFile> {
    return (await this.api.post<{ file: UserFile }>(`/account/files/${id}/visibility`, { visible })).file;
  }

  async remove(id: string): Promise<void> {
    await this.api.post<unknown>(`/account/files/${id}/delete`, {});
  }
}

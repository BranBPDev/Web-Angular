import { UPLOADS } from '../config/uploads';
import { HttpError } from '../core/errors';
import type { DocumentDao } from '../daos/DocumentDao';
import type { UserFileDao } from '../daos/UserFileDao';
import type { User } from '../models/User';
import type { StoredFile, UserFile } from '../models/UserFile';
import type { ExtractionValidator } from './ExtractionValidator';
import type { FileStorage, StoredObject } from './FileStorage';
import type { ProfileBuilder } from './ProfileBuilder';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Documentos de un usuario: subida al almacén, datos extraídos, visibilidad y descarga. */
export class FileManager {
  constructor(
    private readonly files: UserFileDao,
    private readonly documents: DocumentDao,
    private readonly storage: FileStorage,
    private readonly validator: ExtractionValidator,
    private readonly builder: ProfileBuilder,
  ) {}

  list(user: User): Promise<UserFile[]> {
    return this.files.listByUser(user.id);
  }

  async upload(user: User, fileNameRaw: string, mimeType: string, data: ArrayBuffer): Promise<UserFile> {
    const fileName = fileNameRaw.trim().slice(0, 150);
    if (!fileName) throw HttpError.badRequest('INVALID_FILE', 'Falta el nombre del archivo.');
    if (mimeType !== UPLOADS.mimeType) throw HttpError.badRequest('INVALID_FILE_TYPE', 'De momento solo se admiten archivos PDF.');
    if (data.byteLength === 0 || data.byteLength > UPLOADS.maxBytes) throw HttpError.badRequest('FILE_TOO_LARGE', 'El archivo está vacío o supera el tamaño máximo (5 MB).');
    if (new TextDecoder().decode(data.slice(0, 5)) !== '%PDF-') throw HttpError.badRequest('INVALID_FILE', 'El archivo no es un PDF válido.');

    const id = crypto.randomUUID();
    const key = `users/${user.id}/${id}`;
    await this.storage.put(key, data, mimeType);
    try {
      await this.files.create(id, user.id, fileName, mimeType, data.byteLength, key);
      await this.documents.createForFile(user.id, fileName.replace(/\.[^.]+$/, ''), id);
    } catch (error) {
      await this.storage.delete(key);
      throw error;
    }
    return this.require(user.id, id);
  }

  /** Contenido de un documento del propio usuario (para volver a analizarlo). */
  async content(user: User, id: string): Promise<{ file: StoredFile; object: StoredObject }> {
    const file = await this.files.findOwned(user.id, this.validId(id));
    const object = file ? await this.storage.get(file.storageKey) : null;
    if (!file || !object) throw HttpError.notFound('FILE_NOT_FOUND', 'No se encuentra el documento.');
    return { file, object };
  }

  /**
   * Guarda los datos que el navegador ha extraído del documento (o el motivo por el que no se pudo).
   * El análisis se hace en el dispositivo del usuario; aquí solo se valida y se guarda.
   */
  async saveAnalysis(user: User, id: string, input: { data?: unknown; error?: unknown }): Promise<UserFile> {
    await this.require(user.id, this.validId(id));
    if (typeof input.error === 'string' && input.data === undefined) {
      await this.files.setAnalysis(id, 'failed', null, input.error.slice(0, 200));
    } else {
      const summary = await this.builder.apply(user.id, id, this.validator.sanitize(input.data));
      await this.files.setAnalysis(id, 'done', summary, null);
    }
    return this.require(user.id, id);
  }

  /** Busca las imágenes de las empresas de la experiencia del usuario. */
  completeImages(user: User): Promise<number> {
    return this.builder.completeImages(user.id);
  }

  async setVisible(user: User, id: string, visible: boolean): Promise<UserFile> {
    await this.require(user.id, this.validId(id));
    await this.documents.setVisibleByFile(user.id, id, visible);
    return this.require(user.id, id);
  }

  async remove(user: User, id: string): Promise<void> {
    const file = await this.files.findOwned(user.id, this.validId(id));
    if (!file) return;
    await this.storage.delete(file.storageKey);
    await this.files.delete(user.id, id);
  }

  /** Archivo que se puede ver públicamente: solo si su dueño lo muestra en su página de documentos. */
  async getPublic(id: string): Promise<{ file: StoredFile; object: StoredObject }> {
    const file = await this.files.findPublic(this.validId(id));
    const object = file ? await this.storage.get(file.storageKey) : null;
    if (!file || !object) throw HttpError.notFound('FILE_NOT_FOUND', 'No se encuentra el documento.');
    return { file, object };
  }

  private async require(userId: string, id: string): Promise<UserFile> {
    const file = await this.files.find(userId, id);
    if (!file) throw HttpError.notFound('FILE_NOT_FOUND', 'No se encuentra el documento.');
    return file;
  }

  private validId(id: string): string {
    if (!UUID.test(id)) throw HttpError.notFound('FILE_NOT_FOUND', 'No se encuentra el documento.');
    return id;
  }
}

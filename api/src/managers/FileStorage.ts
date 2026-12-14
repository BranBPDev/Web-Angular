import { HttpError } from '../core/errors';

export interface StoredObject {
  body: ReadableStream<Uint8Array>;
  size: number;
}

/** Dónde se guardan los archivos que suben los usuarios. La base de datos solo guarda sus datos, no su contenido. */
export interface FileStorage {
  put(key: string, data: ArrayBuffer, contentType: string): Promise<void>;
  get(key: string): Promise<StoredObject | null>;
  delete(key: string): Promise<void>;
}

/** Almacén de objetos de Cloudflare R2. */
export class R2FileStorage implements FileStorage {
  constructor(private readonly bucket: R2Bucket) {}

  async put(key: string, data: ArrayBuffer, contentType: string): Promise<void> {
    await this.bucket.put(key, data, { httpMetadata: { contentType } });
  }

  async get(key: string): Promise<StoredObject | null> {
    const object = await this.bucket.get(key);
    return object ? { body: object.body, size: object.size } : null;
  }

  async delete(key: string): Promise<void> {
    await this.bucket.delete(key);
  }
}

/** Se usa mientras no exista el almacén: la API funciona y la subida de documentos avisa de que aún no está disponible. */
export class UnavailableFileStorage implements FileStorage {
  private fail(): never {
    throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'El almacén de archivos todavía no está disponible.');
  }

  put(): Promise<void> {
    return this.fail();
  }

  get(): Promise<StoredObject | null> {
    return this.fail();
  }

  delete(): Promise<void> {
    return this.fail();
  }
}

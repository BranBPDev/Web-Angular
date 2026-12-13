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

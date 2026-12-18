import { UPLOADS } from '../config/uploads';
import type { Authorizer } from '../core/Authorizer';
import { HttpError } from '../core/errors';
import { jsonResponse, readJson } from '../core/http';
import type { RouteParams } from '../core/Router';
import type { FileManager } from '../managers/FileManager';
import type { StoredFile } from '../models/UserFile';
import type { StoredObject } from '../managers/FileStorage';

const fileResponse = (file: StoredFile, object: StoredObject, attachment: boolean, cache: string): Response => {
  const name = file.fileName.replace(/[^\w.\- ]+/g, '_');
  return new Response(object.body, {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(object.size),
      'Content-Disposition': `${attachment ? 'attachment' : 'inline'}; filename="${name}"`,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
    },
  });
};

/** Documentos de los usuarios: gestión (con sesión) y descarga pública de los que se muestran en un perfil. */
export class FileController {
  constructor(private readonly authorizer: Authorizer, private readonly files: FileManager) {}

  list = async (request: Request): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    return jsonResponse({ files: await this.files.list(user) });
  };

  /** El archivo llega tal cual en el cuerpo de la petición; su nombre, en la cabecera X-File-Name. */
  upload = async (request: Request): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    if (Number(request.headers.get('Content-Length') ?? 0) > UPLOADS.maxBytes) {
      throw HttpError.badRequest('FILE_TOO_LARGE', 'El archivo supera el tamaño máximo (5 MB).');
    }
    const name = decodeURIComponent(request.headers.get('X-File-Name') ?? '');
    const file = await this.files.upload(user, name, request.headers.get('Content-Type') ?? '', await request.arrayBuffer());
    return jsonResponse({ file }, 201);
  };

  content = async (request: Request, params: RouteParams): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    const { file, object } = await this.files.content(user, params['id'] ?? '');
    return fileResponse(file, object, false, 'private, no-store');
  };

  saveAnalysis = async (request: Request, params: RouteParams): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    const body = await readJson(request);
    return jsonResponse({ file: await this.files.saveAnalysis(user, params['id'] ?? '', { data: body['data'], error: body['error'] }) });
  };

  images = async (request: Request): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    return jsonResponse({ found: await this.files.completeImages(user) });
  };

  setVisibility = async (request: Request, params: RouteParams): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    const body = await readJson(request);
    return jsonResponse({ file: await this.files.setVisible(user, params['id'] ?? '', body['visible'] === true) });
  };

  remove = async (request: Request, params: RouteParams): Promise<Response> => {
    const user = await this.authorizer.requireUser(request);
    await this.files.remove(user, params['id'] ?? '');
    return jsonResponse({ ok: true });
  };

  download = async (request: Request, params: RouteParams): Promise<Response> => {
    const { file, object } = await this.files.getPublic(params['id'] ?? '');
    return fileResponse(file, object, new URL(request.url).searchParams.get('download') === '1', 'private, max-age=60');
  };
}

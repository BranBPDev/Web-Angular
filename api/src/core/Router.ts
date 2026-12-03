import { HttpError } from './errors';

export type RouteParams = Record<string, string>;
export type Handler = (request: Request, params: RouteParams) => Promise<Response>;

interface Route {
  method: string;
  segments: string[];
  handler: Handler;
}

export class Router {
  private readonly routes: Route[] = [];

  get(path: string, handler: Handler): this { return this.add('GET', path, handler); }
  post(path: string, handler: Handler): this { return this.add('POST', path, handler); }

  private add(method: string, path: string, handler: Handler): this {
    this.routes.push({ method, segments: this.split(path), handler });
    return this;
  }

  dispatch(request: Request): Promise<Response> {
    const parts = this.split(new URL(request.url).pathname);

    const samePath = this.routes
      .map((route) => ({ route, params: this.match(route.segments, parts) }))
      .filter((candidate): candidate is { route: Route; params: RouteParams } => candidate.params !== null);
    if (samePath.length === 0) throw HttpError.notFound('NOT_FOUND', 'Recurso no encontrado.');

    const found = samePath.find((candidate) => candidate.route.method === request.method);
    if (!found) throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Método no permitido.');
    return found.route.handler(request, found.params);
  }

  private split(path: string): string[] {
    return path.split('/').filter(Boolean);
  }

  /** Compara una ruta con una URL. Los segmentos que empiezan por ':' son parámetros. */
  private match(pattern: string[], parts: string[]): RouteParams | null {
    if (pattern.length !== parts.length) return null;
    const params: RouteParams = {};
    for (let i = 0; i < pattern.length; i++) {
      const expected = pattern[i]!;
      const actual = parts[i]!;
      if (expected.startsWith(':')) params[expected.slice(1)] = decodeURIComponent(actual);
      else if (expected !== actual) return null;
    }
    return params;
  }
}

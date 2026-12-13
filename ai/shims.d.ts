/** Lo mínimo de Node que usan estos scripts (se ejecutan con tsx, que no comprueba tipos). */
declare module 'node:fs' {
  export function readFileSync(path: string, encoding?: string): any;
  export function writeFileSync(path: string, data: string): void;
  export function readdirSync(path: string): string[];
  export function existsSync(path: string): boolean;
}
declare module 'node:path' {
  export function join(...parts: string[]): string;
  export function dirname(path: string): string;
  export function resolve(...parts: string[]): string;
}
declare const process: { argv: string[]; exit(code?: number): never };
declare const __dirname: string;

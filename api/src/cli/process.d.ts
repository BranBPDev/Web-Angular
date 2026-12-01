/** Lo mínimo de Node que usan los comandos de src/cli (el Worker no lo necesita). */
declare const process: {
  env: Record<string, string | undefined>;
  argv: string[];
  exit(code?: number): never;
};

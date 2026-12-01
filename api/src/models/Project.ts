export type ProjectKind = 'web' | 'repo';

export interface Project {
  id: string;
  name: string;
  url: string;
  /** Ruta pública de la captura (p. ej. /projects/creiss.jpg). */
  image: string;
  kind: ProjectKind;
}

/** Datos para crear un registro nuevo (el identificador lo genera la base de datos). */
export interface NewProject extends Omit<Project, 'id'> {
  position: number;
}

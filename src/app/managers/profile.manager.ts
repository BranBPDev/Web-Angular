import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { ProfileDao } from '../daos/profile.dao';
import { ApiError } from '../http/api-client';
import { Profile } from '../models/profile.model';
import { RemoteState } from '../utils/remote-list';

export type ProfileStatus = 'idle' | 'loading' | 'ready' | 'not-found' | 'error';

/** Perfil que se está viendo: sus datos y el estado de la carga. Lo comparten todas las páginas de un perfil. */
@Injectable({ providedIn: 'root' })
export class ProfileManager {
  private readonly dao = inject(ProfileDao);
  private readonly data = signal<Profile | null>(null);

  readonly status = signal<ProfileStatus>('idle');
  readonly profile = this.data.asReadonly();

  readonly sections = computed(() => this.data()?.sections ?? []);
  readonly available = computed(() => this.data()?.available ?? []);
  readonly projects = computed(() => this.data()?.projects ?? []);
  readonly experience = computed(() => this.data()?.experience ?? []);
  readonly education = computed(() => this.data()?.education ?? []);
  readonly languages = computed(() => this.data()?.languages ?? []);
  readonly documents = computed(() => this.data()?.documents ?? []);

  /** Vistas de cada lista con su estado, para los componentes que muestran "cargando", error o "sin contenido". */
  readonly projectsState = this.stateOf(this.projects);
  readonly experienceState = this.stateOf(this.experience);
  readonly educationState = this.stateOf(this.education);
  readonly languagesState = this.stateOf(this.languages);
  readonly documentsState = this.stateOf(this.documents);

  /** No hay perfil que mostrar (falta el usuario en la dirección). */
  notFound(): void {
    this.data.set(null);
    this.status.set('not-found');
  }

  /** Olvida el perfil cargado: la próxima vez que se pida se vuelve a descargar (p. ej. tras analizar un documento). */
  invalidate(): void {
    this.data.set(null);
  }

  async load(slug: string): Promise<void> {
    if (this.data()?.slug === slug) {
      this.status.set('ready');
      return;
    }
    this.status.set('loading');
    try {
      this.data.set(await this.dao.get(slug));
      this.status.set('ready');
    } catch (error) {
      this.data.set(null);
      this.status.set(error instanceof ApiError && error.status === 404 ? 'not-found' : 'error');
    }
  }

  private stateOf(items: Signal<readonly unknown[]>): RemoteState {
    return {
      items,
      loading: computed(() => this.status() === 'loading'),
      error: computed(() => (this.status() === 'error' ? 'No se pudo cargar el perfil.' : null)),
    };
  }
}

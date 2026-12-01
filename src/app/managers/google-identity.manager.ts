import { Injectable, inject, signal } from '@angular/core';
import { SystemDao } from '../daos/system.dao';

interface CredentialResponse {
  credential: string;
}

type ButtonText = 'signin_with' | 'signup_with' | 'continue_with';

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: CredentialResponse) => void;
    login_hint?: string;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
  prompt(): void;
  cancel(): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleAccountsId } };
  }
}

const BUTTON_MAX_WIDTH = 320;
const BUTTON_MIN_WIDTH = 200;

/** Carga Google Identity Services: botón de acceso/registro y comprobación automática de la sesión de Google. */
@Injectable({ providedIn: 'root' })
export class GoogleIdentityManager {
  private readonly system = inject(SystemDao);
  private loading?: Promise<GoogleAccountsId>;
  private clientId?: Promise<string>;

  /** Verdadero cuando el servidor tiene Google configurado. */
  readonly available = signal(false);

  /** Dibuja el botón de Google (acceso o registro). No hace nada si Google no está configurado. */
  async renderButton(host: HTMLElement, onCredential: (idToken: string) => void, text: ButtonText): Promise<void> {
    const google = await this.ready();
    if (!google) return;

    google.gsi.initialize({ client_id: google.clientId, callback: (response) => onCredential(response.credential) });
    const width = Math.min(BUTTON_MAX_WIDTH, Math.max(BUTTON_MIN_WIDTH, Math.floor(host.clientWidth)));
    google.gsi.renderButton(host, { type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular', text, locale: 'es', width });
  }

  /**
   * Comprueba si el navegador tiene abierta la cuenta de Google de ese correo y, si es así, entrega su credencial
   * sin mostrar ningún botón. Se usa para automatizar la verificación del código.
   */
  async autoVerify(email: string, onCredential: (idToken: string) => void): Promise<void> {
    const google = await this.ready();
    if (!google) return;

    google.gsi.initialize({
      client_id: google.clientId,
      callback: (response) => onCredential(response.credential),
      login_hint: email,
      auto_select: true,
      cancel_on_tap_outside: false,
    });
    google.gsi.prompt();
  }

  cancel(): void {
    window.google?.accounts.id.cancel();
  }

  private async ready(): Promise<{ gsi: GoogleAccountsId; clientId: string } | null> {
    this.clientId ??= this.system.config().then(
      (config) => config.googleClientId,
      (error: unknown) => {
        this.clientId = undefined;
        throw error;
      },
    );
    const clientId = await this.clientId;
    if (!clientId) return null;

    const gsi = await this.load();
    this.available.set(true);
    return { gsi, clientId };
  }

  private load(): Promise<GoogleAccountsId> {
    this.loading ??= new Promise<GoogleAccountsId>((resolve, reject) => {
      if (window.google) {
        resolve(window.google.accounts.id);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('Google no disponible')));
      script.onerror = () => reject(new Error('No se pudo cargar Google'));
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      this.loading = undefined;
      throw error;
    });
    return this.loading;
  }
}

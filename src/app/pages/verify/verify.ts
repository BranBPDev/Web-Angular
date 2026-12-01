import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthCard } from '../../components/auth/auth-card/auth-card';
import { FormField } from '../../components/form/form-field/form-field';
import { APP_ROUTES, RESEND_COOLDOWN_SECONDS } from '../../config/app.constants';
import { GoogleIdentityManager } from '../../managers/google-identity.manager';
import { SessionManager } from '../../managers/session.manager';
import { AsyncAction } from '../../utils/async-action';
import { Countdown } from '../../utils/countdown';

@Component({
  selector: 'app-verify',
  imports: [ReactiveFormsModule, RouterLink, AuthCard, FormField],
  templateUrl: './verify.html',
})
export class Verify {
  private readonly session = inject(SessionManager);
  private readonly google = inject(GoogleIdentityManager);
  private readonly router = inject(Router);

  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly email = this.query.get('email') ?? '';

  protected readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });
  protected readonly verifyAction = new AsyncAction();
  protected readonly resendAction = new AsyncAction();
  protected readonly cooldown = new Countdown();
  protected readonly info = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.cooldown.stop();
      this.google.cancel();
    });
    if (!this.email) void this.router.navigate([APP_ROUTES.register]);

    afterNextRender(() => {
      if (!this.email) return;
      if (this.query.get('sent')) this.cooldown.start(RESEND_COOLDOWN_SECONDS);
      // Si el navegador tiene abierta la cuenta de ese correo, Google la confirma y se verifica sin escribir el código.
      void this.google.autoVerify(this.email, (idToken) => void this.verifyWithGoogle(idToken)).catch(() => undefined);
    });
  }

  protected async submit(): Promise<void> {
    const code = this.form.controls.code.value;
    const ok = await this.verifyAction.submit(this.form, () => this.session.verify(this.email, code));
    if (ok) await this.enter();
  }

  protected async resend(): Promise<void> {
    this.info.set(null);
    const ok = await this.resendAction.run(() => this.session.resendCode(this.email));
    if (ok) {
      this.info.set('Te hemos enviado un código nuevo.');
      this.cooldown.start(RESEND_COOLDOWN_SECONDS);
    }
  }

  private async verifyWithGoogle(idToken: string): Promise<void> {
    const ok = await this.verifyAction.run(() => this.session.verifyWithGoogle(this.email, idToken));
    if (ok) await this.enter();
  }

  private enter(): Promise<boolean> {
    return this.router.navigateByUrl(APP_ROUTES.home);
  }
}

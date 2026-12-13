import { Component, inject, signal } from '@angular/core';
import { OutreachManager } from '../../../managers/outreach.manager';
import { OutreachResult } from '../../../models/user-file.model';
import { AsyncAction } from '../../../utils/async-action';
import { Panel } from '../../ui/panel/panel';

/** Prueba del bot de búsqueda de empleo: envía a la dirección de pruebas el correo que recibiría una empresa. */
@Component({
  selector: 'app-account-outreach',
  imports: [Panel],
  templateUrl: './account-outreach.html',
})
export class AccountOutreach {
  private readonly outreach = inject(OutreachManager);

  protected readonly action = new AsyncAction();
  protected readonly result = signal<OutreachResult | null>(null);

  protected async send(): Promise<void> {
    this.result.set(null);
    await this.action.run(async () => this.result.set(await this.outreach.sendTest()));
  }
}

import { Injectable, inject } from '@angular/core';
import { OutreachDao } from '../daos/outreach.dao';
import { OutreachResult } from '../models/user-file.model';

/** Bot que escribe a las empresas como demandante de empleo (de momento, solo correos de prueba). */
@Injectable({ providedIn: 'root' })
export class OutreachManager {
  private readonly dao = inject(OutreachDao);

  sendTest(): Promise<OutreachResult> {
    return this.dao.sendTest();
  }
}

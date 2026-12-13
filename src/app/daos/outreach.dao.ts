import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../http/api-client';
import { OutreachResult } from '../models/user-file.model';

@Injectable({ providedIn: 'root' })
export class OutreachDao {
  private readonly api = inject(ApiClient);

  sendTest(): Promise<OutreachResult> {
    return this.api.post<OutreachResult>('/account/outreach/test', {});
  }
}

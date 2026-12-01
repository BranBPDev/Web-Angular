import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../http/api-client';
import { DocumentBlock } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentDao {
  private readonly api = inject(ApiClient);

  async list(): Promise<DocumentBlock[]> {
    return (await this.api.get<{ documents: DocumentBlock[] }>('/documents')).documents;
  }
}

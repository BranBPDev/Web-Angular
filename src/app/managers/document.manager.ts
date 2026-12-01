import { Injectable, inject } from '@angular/core';
import { DocumentDao } from '../daos/document.dao';
import { DocumentBlock } from '../models/document.model';
import { RemoteList } from '../utils/remote-list';

/** Bloques de la página de documentos (títulos y archivos). Se cargan una sola vez. */
@Injectable({ providedIn: 'root' })
export class DocumentManager {
  private readonly dao = inject(DocumentDao);
  readonly list = new RemoteList<DocumentBlock>(() => this.dao.list());
}

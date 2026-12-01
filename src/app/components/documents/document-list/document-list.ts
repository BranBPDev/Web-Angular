import { Component, inject } from '@angular/core';
import { DocumentManager } from '../../../managers/document.manager';
import { RemoteState } from '../../ui/remote-state/remote-state';
import { DocumentCard } from '../document-card/document-card';

/** Documentación: bloques en orden (títulos y archivos). */
@Component({
  selector: 'app-document-list',
  imports: [DocumentCard, RemoteState],
  templateUrl: './document-list.html',
})
export class DocumentList {
  private readonly manager = inject(DocumentManager);
  protected readonly source = this.manager.list;
  protected readonly blocks = this.manager.list.items;

  constructor() {
    void this.manager.list.load();
  }
}

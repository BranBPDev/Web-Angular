import { Component, inject } from '@angular/core';
import { ProfileManager } from '../../../managers/profile.manager';
import { RemoteState } from '../../ui/remote-state/remote-state';
import { DocumentCard } from '../document-card/document-card';

/** Documentación: bloques en orden (títulos y archivos). */
@Component({
  selector: 'app-document-list',
  imports: [DocumentCard, RemoteState],
  templateUrl: './document-list.html',
})
export class DocumentList {
  private readonly profiles = inject(ProfileManager);
  protected readonly source = this.profiles.documentsState;
  protected readonly blocks = this.profiles.documents;
}

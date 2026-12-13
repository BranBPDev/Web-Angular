import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { API_BASE_URL } from '../../../config/api.config';
import { DocumentBlock } from '../../../models/document.model';
import { downloadFile } from '../../../utils/download';
import { resolveFileUrl } from '../../../utils/file';
import { printDocument } from '../../../utils/print-document';
import { Icon } from '../../ui/icon/icon';

/** Archivo con título, vista previa en el navegador y acciones para verlo, descargarlo e imprimirlo. */
@Component({
  selector: 'app-document-card',
  imports: [Icon],
  templateUrl: './document-card.html',
})
export class DocumentCard {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly apiBase = inject(API_BASE_URL);

  readonly block = input.required<DocumentBlock>();

  protected readonly url = computed(() => resolveFileUrl(this.apiBase, this.block().fileUrl ?? ''));
  protected readonly previewUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(`${this.url()}#view=FitH`));
  protected readonly downloadName = computed(() => {
    const extension = (this.block().fileUrl ?? '').split('.').pop() ?? 'pdf';
    return `${this.block().title.replace(/[\\/:*?"<>|]/g, '')}.${extension.length <= 4 ? extension : 'pdf'}`;
  });

  protected download(): void {
    void downloadFile(this.url(), this.downloadName());
  }

  protected print(): void {
    void printDocument(this.url());
  }
}

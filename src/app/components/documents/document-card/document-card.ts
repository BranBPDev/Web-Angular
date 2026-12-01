import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { DocumentBlock } from '../../../models/document.model';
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

  readonly block = input.required<DocumentBlock>();

  protected readonly url = computed(() => this.block().fileUrl ?? '');
  protected readonly previewUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(`${this.url()}#view=FitH`));
  protected readonly downloadName = computed(() => {
    const extension = this.url().split('.').pop() ?? 'pdf';
    return `${this.block().title.replace(/[\\/:*?"<>|]/g, '')}.${extension}`;
  });

  protected print(): void {
    printDocument(this.url());
  }
}

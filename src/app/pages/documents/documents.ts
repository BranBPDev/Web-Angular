import { Component } from '@angular/core';
import { DocumentList } from '../../components/documents/document-list/document-list';
import { Hero } from '../../components/ui/hero/hero';

@Component({
  selector: 'app-documents',
  imports: [Hero, DocumentList],
  templateUrl: './documents.html',
})
export class DocumentsPage {}

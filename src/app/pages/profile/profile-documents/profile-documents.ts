import { Component } from '@angular/core';
import { DocumentList } from '../../../components/documents/document-list/document-list';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { SectionHeader } from '../../../components/ui/section-header/section-header';

@Component({
  selector: 'app-profile-documents',
  imports: [Puzzle, Piece, SectionHeader, DocumentList],
  templateUrl: './profile-documents.html',
})
export class ProfileDocumentsPage {}

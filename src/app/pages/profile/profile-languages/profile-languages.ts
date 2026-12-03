import { Component } from '@angular/core';
import { LanguageList } from '../../../components/languages/language-list/language-list';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { SectionHeader } from '../../../components/ui/section-header/section-header';

@Component({
  selector: 'app-profile-languages',
  imports: [Puzzle, Piece, SectionHeader, LanguageList],
  templateUrl: './profile-languages.html',
})
export class ProfileLanguagesPage {}

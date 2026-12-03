import { Component } from '@angular/core';
import { LanguageList } from '../../languages/language-list/language-list';
import { Piece } from '../../ui/piece/piece';
import { SectionHeader } from '../../ui/section-header/section-header';

/** Sección del perfil con los idiomas. */
@Component({
  selector: 'app-languages-section',
  imports: [Piece, SectionHeader, LanguageList],
  templateUrl: './languages-section.html',
})
export class LanguagesSection {}

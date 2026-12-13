import { Component } from '@angular/core';
import { EducationList } from '../../education/education-list/education-list';
import { Piece } from '../../ui/piece/piece';
import { SectionHeader } from '../../ui/section-header/section-header';

/** Sección del perfil con la formación académica. */
@Component({
  selector: 'app-education-section',
  imports: [Piece, SectionHeader, EducationList],
  templateUrl: './education-section.html',
})
export class EducationSection {}

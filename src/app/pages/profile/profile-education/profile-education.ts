import { Component } from '@angular/core';
import { EducationList } from '../../../components/education/education-list/education-list';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { SectionHeader } from '../../../components/ui/section-header/section-header';

@Component({
  selector: 'app-profile-education',
  imports: [Puzzle, Piece, SectionHeader, EducationList],
  templateUrl: './profile-education.html',
})
export class ProfileEducationPage {}

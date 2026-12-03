import { Component } from '@angular/core';
import { ExperienceList } from '../../../components/experience/experience-list/experience-list';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { SectionHeader } from '../../../components/ui/section-header/section-header';

@Component({
  selector: 'app-profile-experience',
  imports: [Puzzle, Piece, SectionHeader, ExperienceList],
  templateUrl: './profile-experience.html',
})
export class ProfileExperiencePage {}

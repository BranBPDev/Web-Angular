import { Component } from '@angular/core';
import { ProjectList } from '../../../components/projects/project-list/project-list';
import { Piece } from '../../../components/ui/piece/piece';
import { Puzzle } from '../../../components/ui/puzzle/puzzle';
import { SectionHeader } from '../../../components/ui/section-header/section-header';

@Component({
  selector: 'app-profile-projects',
  imports: [Puzzle, Piece, SectionHeader, ProjectList],
  templateUrl: './profile-projects.html',
})
export class ProfileProjectsPage {}

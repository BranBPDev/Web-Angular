import { Component } from '@angular/core';
import { ExperienceList } from '../../experience/experience-list/experience-list';
import { Piece } from '../../ui/piece/piece';
import { SectionHeader } from '../../ui/section-header/section-header';

/** Sección del perfil con la experiencia laboral. */
@Component({
  selector: 'app-experience-section',
  imports: [Piece, SectionHeader, ExperienceList],
  templateUrl: './experience-section.html',
})
export class ExperienceSection {}

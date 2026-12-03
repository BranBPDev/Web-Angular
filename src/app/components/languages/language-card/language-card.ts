import { Component, input } from '@angular/core';
import { Language } from '../../../models/profile.model';
import { Badge } from '../../ui/badge/badge';

/** Un idioma con su nivel. */
@Component({
  selector: 'app-language-card',
  imports: [Badge],
  templateUrl: './language-card.html',
})
export class LanguageCard {
  readonly language = input.required<Language>();
}

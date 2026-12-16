import { Component, input } from '@angular/core';

export const ICON_NAMES = [
  'send',
  'x',
  'message-circle',
  'eye',
  'eye-off',
  'user',
  'log-out',
  'shield-check',
  'mail',
  'zap',
  'globe',
  'chevron-left',
  'chevron-right',
  'external-link',
  'download',
  'printer',
  'file-text',
  'search',
  'briefcase',
  'building',
  'log-in',
  'user-plus',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

/** Convierte un texto (p. ej. el de la base de datos) en un icono válido; si no existe, usa uno por defecto. */
export const toIconName = (value: string): IconName => ((ICON_NAMES as readonly string[]).includes(value) ? (value as IconName) : 'zap');

/** Icono SVG en línea (sin dependencias). Hereda el color del texto con currentColor. */
@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  host: { 'aria-hidden': 'true', class: 'icon' },
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<number>(20);
}

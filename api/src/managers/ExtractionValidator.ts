import type { DatePrecision } from '../models/Experience';
import type { ExtractedEducation, ExtractedExperience, ExtractedLanguage, ExtractedProfile } from '../models/Extraction';

const MAX_ITEMS = 30;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Valida los datos que el analizador del navegador extrae de un documento, antes de guardarlos. */
export class ExtractionValidator {
  /** Comprueba tipos, longitudes y fechas. Lo que no cumple se descarta. */
  sanitize(raw: unknown): ExtractedProfile {
    const root = this.object(raw);
    return {
      experience: this.list(root['experience']).flatMap((item) => this.experience(item)),
      education: this.list(root['education']).flatMap((item) => this.education(item)),
      languages: this.list(root['languages']).flatMap((item) => this.language(item)),
    };
  }

  private experience(raw: unknown): ExtractedExperience[] {
    const item = this.object(raw);
    const company = this.text(item['company'], 120);
    const role = this.text(item['role'], 160);
    const startDate = this.isoDate(item['startDate']);
    if (!company || !role || !startDate) return [];
    return [
      {
        company,
        role,
        location: this.text(item['location'], 120) || null,
        description: this.text(item['description'], 400),
        startDate,
        endDate: this.isoDate(item['endDate']),
        datePrecision: this.precision(item['datePrecision']),
      },
    ];
  }

  private education(raw: unknown): ExtractedEducation[] {
    const item = this.object(raw);
    const title = this.text(item['title'], 200);
    const institution = this.text(item['institution'], 160);
    const startDate = this.isoDate(item['startDate']);
    if (!title || !institution || !startDate) return [];
    return [{ title, institution, startDate, endDate: this.isoDate(item['endDate']), datePrecision: this.precision(item['datePrecision']) }];
  }

  private language(raw: unknown): ExtractedLanguage[] {
    const item = this.object(raw);
    const name = this.text(item['name'], 60);
    const level = this.text(item['level'], 60);
    return name && level ? [{ name, level }] : [];
  }

  private object(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  }

  private list(value: unknown): unknown[] {
    return Array.isArray(value) ? (value as unknown[]).slice(0, MAX_ITEMS) : [];
  }

  private text(value: unknown, max: number): string {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
  }

  private precision(value: unknown): DatePrecision {
    return value === 'year' ? 'year' : 'month';
  }

  private isoDate(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const match = ISO_DATE.exec(value.trim());
    if (!match) return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    if (year < 1950 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
}

import type { DatePrecision } from './Experience';

export interface Education {
  id: string;
  title: string;
  institution: string;
  startDate: string;
  endDate: string | null;
  datePrecision: DatePrecision;
}

export type NewEducation = Omit<Education, 'id'>;

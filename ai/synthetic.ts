import { Label } from '../src/app/ai/model';
import { ExtractedProfile, Line } from '../src/app/ai/types';

export interface LabeledDocument {
  lines: Line[];
  labels: Label[];
  expected: ExtractedProfile;
}

/** Generador de números aleatorios con semilla, para que el entrenamiento sea repetible. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_GL = ['Xaneiro', 'Febreiro', 'Marzo', 'Abril', 'Maio', 'Xuño', 'Xullo', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Decembro'];

const HEADERS = {
  H_EXP: ['Experiencia laboral', 'Experiencia profesional', 'Experiencia', 'Historial laboral', 'Trayectoria profesional', 'Work experience', 'Professional experience', 'Employment history', 'Experiencia de trabajo'],
  H_EDU: ['Formación académica', 'Formación', 'Estudios', 'Educación', 'Formación y estudios', 'Education', 'Academic background', 'Titulación', 'Estudos', 'Formación reglada'],
  H_LANG: ['Idiomas', 'Lenguas', 'Competencias lingüísticas', 'Languages', 'Idiomas y niveles', 'Linguas'],
  H_OTHER: ['Perfil', 'Perfil profesional', 'Sobre mí', 'Resumen', 'Contacto', 'Datos personales', 'Habilidades', 'Competencias', 'Aptitudes', 'Intereses', 'Aficiones', 'Referencias', 'Cursos', 'Certificaciones', 'Proyectos', 'Skills', 'Profile', 'Contact', 'About me', 'Hobbies', 'Otros datos de interés', 'Software', 'Cursos y certificaciones'],
};

const ROLES = ['Desarrollador web', 'Desarrollador de software', 'Ingeniero de software', 'Técnico de soporte informático', 'Administrativo', 'Auxiliar administrativo', 'Dependiente', 'Camarero', 'Cocinero', 'Recepcionista', 'Mozo de almacén', 'Analista de datos', 'Diseñador gráfico', 'Profesor de inglés', 'Responsable de tienda', 'Comercial', 'Becario de marketing', 'Técnico de mantenimiento', 'Conductor repartidor', 'Contable', 'Enfermero', 'Electricista', 'Jefe de proyecto', 'Community manager', 'Back-end Developer', 'Data Analyst', 'Project Manager', 'Sales Assistant', 'Customer Service Agent', 'Mobile Developer', 'DevOps Engineer'];
const ROLE_PREFIX = ['', '', '', 'Senior ', 'Junior ', 'Responsable de '];
const ROLE_SUFFIX = ['', '', '', '', ' (Prácticas)', ' (Becario)', ' (Contrato temporal)', ' (Media jornada)', ' (Prácticas de FP Dual)', ' - Freelance'];
const COMPANY_PREFIX = ['Grupo', 'Hotel', 'Bar', 'Taller', 'Clínica', 'Estudio', 'Consultora', 'Tecnologías', 'Servicios', 'Instituto', 'Supermercados', 'Café', 'Restaurante', 'Farmacia', 'Ferretería', 'Agencia', 'Transportes', 'Constructora', ''];
const COMPANY_NAME = ['Atlántico', 'Rías Baixas', 'Norte', 'del Sur', 'Mirador', 'Horizonte', 'Cantábrico', 'Ribeira', 'Luna', 'Aurora', 'Nova', 'Delta', 'Sigma', 'Ponte Vella', 'Sol', 'Orbe', 'Alameda', 'Marina', 'Cumbre', 'Vega', 'Iberia', 'Galaico', 'Faro', 'Terra', 'Inditex', 'Telefónica', 'Mercadona', 'Zara', 'Acme', 'Globex'];
const COMPANY_SUFFIX = ['', '', '', '', ' S.L.', ' S.A.', ' Group', ' Solutions', ' & Asociados'];
const PLACES = ['Lugo', 'Ourense', 'Vigo', 'A Coruña', 'Pontevedra', 'Santiago de Compostela', 'Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Ferrol', 'Monforte de Lemos', 'Ribadeo', 'Verín', 'Polígono Industrial A Grela', 'Parque Empresarial Norte', 'London', 'Berlin', 'Lisboa', 'Oporto'];
const DEGREES = ['Bachillerato', 'Bachillerato de Ciencias', 'Educación Secundaria Obligatoria', 'Grado en Ingeniería Informática', 'Grado en Administración y Dirección de Empresas', 'Grado en Psicología', 'Grado en Turismo', 'Licenciatura en Derecho', 'Máster en Marketing Digital', 'Máster en Ciberseguridad', 'FP Superior de Administración de Sistemas Informáticos en Red (ASIR)', 'FP Superior de Administración y Finanzas', 'FP Medio de Cocina y Gastronomía', 'FP Básica de Informática', 'Ciclo Formativo de Grado Medio en Electricidad', 'Certificado de profesionalidad en Atención Sociosanitaria', 'Curso de Prevención de Riesgos Laborales', 'Diplomatura en Magisterio', 'Technical degree in Computer Science', 'Bachelor of Arts in Business'];
const INSTITUTIONS = ['Universidad de Vigo', 'Universidade da Coruña', 'Universidade de Santiago de Compostela', 'Universidad Complutense de Madrid', 'IES Os Rosais, Vigo', 'IES A Sardiñeira, A Coruña', 'IES Politécnico de Lugo', 'CIFP Valentín Paz Andrade', 'Escuela Oficial de Idiomas de Ourense', 'Colegio Salesianos de Pontevedra', 'Centro de Estudios Atlántico', 'Instituto Rías Altas', 'University of Manchester', 'Universidad Politécnica de Valencia', 'Academia Digital Norte, Madrid'];
const LANGUAGE_ALIASES: Record<string, string[]> = { Castellano: ['Castellano', 'Español', 'Spanish'], Gallego: ['Gallego', 'Galego'], Inglés: ['Inglés', 'English', 'Ingles'], Francés: ['Francés', 'French', 'Français'], Alemán: ['Alemán', 'German', 'Deutsch'], Italiano: ['Italiano', 'Italian'], Portugués: ['Portugués', 'Portuguese'], Catalán: ['Catalán', 'Catalan'] };
const LEVELS = ['Nativo', 'Nativo', 'Materno', 'A1', 'A2', 'B1', 'B1', 'B2', 'B2', 'C1', 'C2', 'CELGA C4', 'CELGA 3', 'CELGA 2', 'Básico', 'Intermedio', 'Avanzado', 'Bilingüe', 'Fluido', 'Native', 'Fluent', 'Intermediate', 'Nivel alto', 'Nivel medio'];
const VERBS = ['Desarrollo', 'Mantenimiento', 'Gestión', 'Atención', 'Colaboración', 'Participación', 'Coordinación', 'Elaboración', 'Supervisión', 'Apoyo', 'Implementación', 'Control', 'Organización', 'Preparación', 'Seguimiento'];
const OBJECTS = ['de aplicaciones web', 'de pedidos y reservas', 'al cliente', 'de sistemas informáticos', 'de proyectos en equipo', 'de inventario y almacén', 'de la documentación', 'de incidencias diarias', 'de campañas en redes sociales', 'de informes y facturas', 'del servicio de sala', 'de bases de datos', 'de nuevas funcionalidades', 'del personal en prácticas', 'de la caja y los cobros'];
const EXTRAS = ['en un entorno dinámico', 'junto al equipo técnico', 'con metodologías ágiles', 'trabajando bajo presión', 'con un trato cercano', 'cumpliendo los plazos', 'en colaboración con otros departamentos', 'y resolución rápida de problemas', 'en un entorno profesional real', 'mejorando la experiencia de las personas usuarias'];

type Random = () => number;
const pick = <T>(random: Random, list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
const chance = (random: Random, probability: number): boolean => random() < probability;
const shuffle = <T>(random: Random, list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
};

interface Style {
  months: string[];
  layoutExp: string;
  layoutEdu: string;
  boldTitle: boolean;
  boldOrg: boolean;
  bold: boolean;
  headerCaps: boolean;
  body: number;
  wrap: number;
  dateFormat: number;
  withPlace: boolean;
}

const pad = (value: number): string => String(value).padStart(2, '0');
const lastDay = (year: number, month: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate();

interface DateSpec {
  startYear: number;
  startMonth: number | null;
  endYear: number;
  endMonth: number | null;
  current: boolean;
  single: boolean;
}

function dateText(random: Random, style: Style, spec: DateSpec): string {
  const month = (value: number | null): string => (value === null ? '' : style.months[value - 1]!);
  const format = style.dateFormat;
  const present = pick(random, ['Actualidad', 'Presente', 'Present', 'Actualidad']);
  const separator = pick(random, [' - ', ' – ', '–', ' - ']);
  if (spec.single) return String(spec.startYear);

  const part = (year: number, m: number | null): string => {
    if (m === null) return String(year);
    if (format === 0) return `${month(m)} de ${year}`;
    if (format === 1) return `${month(m).slice(0, 3)} ${year}`;
    if (format === 2) return `${pad(m)}/${year}`;
    return `${month(m)} ${year}`;
  };
  const start = part(spec.startYear, spec.startMonth);
  return `${start}${separator}${spec.current ? present : part(spec.endYear, spec.endMonth)}`;
}

function randomSpec(random: Random, withMonths: boolean, allowCurrent: boolean): DateSpec {
  const startYear = 1998 + Math.floor(random() * 27);
  const length = Math.floor(random() * 5);
  const endYear = Math.min(2026, startYear + length);
  const startMonth = withMonths ? 1 + Math.floor(random() * 12) : null;
  let endMonth = withMonths ? 1 + Math.floor(random() * 12) : null;
  if (withMonths && endYear === startYear && endMonth !== null && startMonth !== null && endMonth < startMonth) endMonth = startMonth;
  return { startYear, startMonth, endYear, endMonth, current: allowCurrent && chance(random, 0.22), single: !withMonths && chance(random, 0.06) };
}

function expectedDates(spec: DateSpec): { startDate: string; endDate: string | null; datePrecision: 'year' | 'month' } {
  const month = spec.startMonth !== null || spec.endMonth !== null ? 'month' : 'year';
  const startDate = `${spec.startYear}-${pad(spec.startMonth ?? 1)}-01`;
  if (spec.current) return { startDate, endDate: null, datePrecision: month };
  const endYear = spec.single ? spec.startYear : spec.endYear;
  const endMonth = spec.single ? (spec.startMonth ?? 12) : (spec.endMonth ?? 12);
  return { startDate, endDate: `${endYear}-${pad(endMonth)}-${pad(lastDay(endYear, endMonth))}`, datePrecision: month };
}

function description(random: Random, width: number): string[] {
  const sentences = Array.from({ length: 1 + Math.floor(random() * 3) }, () => `${pick(random, VERBS)} ${pick(random, OBJECTS)}${chance(random, 0.6) ? ' ' + pick(random, EXTRAS) : ''}.`);
  const words = sentences.join(' ').split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > width) {
      lines.push(current.trim());
      current = word;
    } else current += ' ' + word;
  }
  if (current.trim()) lines.push(current.trim());
  return lines.slice(0, 5);
}

const companyName = (random: Random): string => `${pick(random, COMPANY_PREFIX)} ${pick(random, COMPANY_NAME)}${pick(random, COMPANY_SUFFIX)}`.trim();

type Row = { text: string; label: Label; bold: boolean; size: number };

export function generateDocument(random: Random): LabeledDocument {
  const monthsByLanguage = pick(random, [MONTHS_ES, MONTHS_ES, MONTHS_ES, MONTHS_EN, MONTHS_GL]);
  const style: Style = {
    months: monthsByLanguage,
    layoutExp: pick(random, ['TOD', 'TOD', 'OTD', 'DTO', 'TDO', 'ODT']),
    layoutEdu: pick(random, ['OTD', 'OTD', 'TOD', 'DTO', 'TDO', 'ODT']),
    boldTitle: chance(random, 0.75),
    boldOrg: chance(random, 0.6),
    bold: chance(random, 0.85),
    headerCaps: chance(random, 0.5),
    body: 9 + Math.floor(random() * 3),
    wrap: 50 + Math.floor(random() * 30),
    dateFormat: Math.floor(random() * 4),
    withPlace: chance(random, 0.75),
  };
  const withMonths = chance(random, 0.6);
  const rows: Row[] = [];
  const expected: ExtractedProfile = { experience: [], education: [], languages: [] };

  const header = (kind: keyof typeof HEADERS): Row => {
    const text = pick(random, HEADERS[kind]);
    return { text: style.headerCaps ? text.toUpperCase() : text, label: kind, bold: style.bold, size: style.body + 2 };
  };

  const entry = (kind: 'exp' | 'edu'): Row[] => {
    const spec = randomSpec(random, withMonths, kind === 'exp');
    const title = kind === 'exp' ? `${pick(random, ROLE_PREFIX)}${pick(random, ROLES)}${pick(random, ROLE_SUFFIX)}` : pick(random, DEGREES);
    const company = kind === 'exp' ? companyName(random) : pick(random, INSTITUTIONS);
    const place = kind === 'exp' && style.withPlace ? pick(random, PLACES) : '';
    const org = place ? `${company}, ${place}` : company;
    const dates = dateText(random, style, spec);
    const parts: Record<string, Row> = {
      T: { text: title, label: 'TITLE', bold: style.boldTitle, size: style.body },
      O: { text: org, label: 'ORG', bold: style.boldOrg, size: style.body },
      D: { text: dates, label: 'DATE', bold: false, size: style.body },
    };
    const layout = chance(random, 0.12) ? pick(random, ['TOD', 'OTD', 'DTO']) : kind === 'exp' ? style.layoutExp : style.layoutEdu;
    const out = [...layout].map((letter) => parts[letter]!);
    if (kind === 'exp') {
      const lines = description(random, style.wrap);
      lines.forEach((text) => out.push({ text, label: 'DESC', bold: false, size: style.body }));
      expected.experience.push({ company, role: title, location: place || null, description: '', ...expectedDates(spec) });
    } else expected.education.push({ title, institution: org, ...expectedDates(spec) });
    return out;
  };

  const sections: Row[][] = [];
  if (chance(random, 0.95)) sections.push([header('H_EXP'), ...Array.from({ length: 1 + Math.floor(random() * 4) }, () => entry('exp')).flat()]);
  if (chance(random, 0.9)) sections.push([header('H_EDU'), ...Array.from({ length: 1 + Math.floor(random() * 3) }, () => entry('edu')).flat()]);
  if (chance(random, 0.8)) {
    const languages = shuffle(random, Object.keys(LANGUAGE_ALIASES)).slice(0, 1 + Math.floor(random() * 3));
    const rowsOfLanguages: Row[] = [header('H_LANG')];
    languages.forEach((name) => {
      const alias = pick(random, LANGUAGE_ALIASES[name]!);
      const level = pick(random, LEVELS);
      const text = pick(random, [`${alias}: ${level}`, `${alias} - ${level}`, `${alias} (${level})`, `${alias} ${level}`, `${alias}: ${level}`]);
      rowsOfLanguages.push({ text, label: 'LANG', bold: chance(random, 0.4), size: style.body });
      expected.languages.push({ name, level });
    });
    sections.push(rowsOfLanguages);
  }
  const profile: Row[] = [{ text: pick(random, HEADERS.H_OTHER), label: 'H_OTHER', bold: style.bold, size: style.body + 2 }];
  description(random, style.wrap).forEach((text) => profile.push({ text, label: 'OTHER', bold: false, size: style.body }));
  sections.push(profile);
  if (chance(random, 0.7)) {
    sections.push([
      { text: style.headerCaps ? 'CONTACTO' : 'Contacto', label: 'H_OTHER', bold: style.bold, size: style.body + 2 },
      { text: 'Teléfono:', label: 'OTHER', bold: false, size: style.body },
      { text: `6${Math.floor(random() * 90 + 10)} ${Math.floor(random() * 900 + 100)} ${Math.floor(random() * 900 + 100)}`, label: 'OTHER', bold: false, size: style.body },
      { text: `persona${Math.floor(random() * 99)}@correo.com`, label: 'OTHER', bold: false, size: style.body },
      { text: `linkedin.com/in/persona-${Math.floor(random() * 9999)}`, label: 'OTHER', bold: false, size: style.body },
    ]);
  }
  if (chance(random, 0.5)) {
    const skills = ['Excel', 'Word', 'Atención al cliente', 'Trabajo en equipo', 'Python', 'TypeScript', 'SQL', 'Photoshop', 'Gestión del tiempo', 'Carné de conducir B'];
    sections.push([
      { text: pick(random, ['Habilidades', 'Competencias', 'Skills', 'Aptitudes']), label: 'H_OTHER', bold: style.bold, size: style.body + 2 },
      ...shuffle(random, skills).slice(0, 2 + Math.floor(random() * 4)).map((text): Row => ({ text: chance(random, 0.5) ? `• ${text}` : text, label: 'OTHER', bold: false, size: style.body })),
    ]);
  }
  if (chance(random, 0.35)) {
    // Una sección de cursos con el mismo aspecto que la formación: no debe contarse como tal.
    const courses: Row[] = [{ text: pick(random, ['Cursos y certificaciones', 'Cursos', 'Certificaciones']), label: 'H_OTHER', bold: style.bold, size: style.body + 2 }];
    for (let i = 0; i < 1 + Math.floor(random() * 2); i++) {
      courses.push({ text: pick(random, DEGREES), label: 'OTHER', bold: style.boldTitle, size: style.body });
      courses.push({ text: dateText(random, style, randomSpec(random, withMonths, false)), label: 'OTHER', bold: false, size: style.body });
    }
    sections.push(courses);
  }

  const ordered = shuffle(random, sections);
  if (chance(random, 0.7)) {
    const nameSize = 20 + Math.floor(random() * 28);
    ['NOMBRE', 'APELLIDO PRIMERO', 'APELLIDO SEGUNDO'].slice(0, 1 + Math.floor(random() * 3)).forEach((text) => {
      rows.push({ text: chance(random, 0.5) ? text : text.toLowerCase().replace(/^./, (c) => c.toUpperCase()), label: 'OTHER', bold: false, size: nameSize });
    });
  }
  ordered.forEach((section) => rows.push(...section));

  return {
    lines: rows.map((row, index) => ({ page: 0, column: 0, x: 0, y: -index, size: row.size, bold: row.bold, text: row.text })),
    labels: rows.map((row) => row.label),
    expected,
  };
}

export function generateDocuments(count: number, seed: number): LabeledDocument[] {
  const random = seeded(seed);
  return Array.from({ length: count }, () => generateDocument(random));
}

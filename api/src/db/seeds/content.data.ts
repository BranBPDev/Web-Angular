import type { NewDocumentBlock } from '../../models/DocumentBlock';
import type { NewExperience } from '../../models/Experience';
import type { NewProject } from '../../models/Project';

export const PROJECTS_SEED: readonly NewProject[] = [
  { name: 'eurostarshotels.com', url: 'https://eurostarshotels.com', image: '/projects/eurostarshotels.jpg', kind: 'web', position: 1 },
  { name: 'creiss.es', url: 'https://creiss.es', image: '/projects/creiss.jpg', kind: 'web', position: 2 },
  { name: 'HermesApp', url: 'https://github.com/BranBPDev/HermesApp', image: '/projects/hermesapp.jpg', kind: 'repo', position: 3 },
  { name: 'Web-Angular', url: 'https://github.com/BranBPDev/Web-Angular', image: '/projects/web-angular.jpg', kind: 'repo', position: 4 },
];

/** Experiencia en orden cronológico: la más antigua primero. */
export const EXPERIENCE_SEED: readonly NewExperience[] = [
  {
    title: 'Grupo Hotusa',
    role: 'Front-end Web Developer (Prácticas de Ciclo Dual)',
    location: 'Chantada, Lugo',
    description:
      'Desarrollo y maquetación de interfaces web en el proyecto de la plataforma principal de Eurostars Hotels (eurostarshotels.com), junto al equipo de desarrollo. Optimización de la experiencia de usuario, resolución de incidencias de código y metodologías de trabajo en equipo en un entorno profesional real.',
    startDate: '2020-01-01',
    endDate: '2021-12-31',
    datePrecision: 'year',
    image: '/experience/hotusa.jpg',
    position: 1,
  },
  {
    title: 'Bar Parada',
    role: 'Camarero',
    location: 'Chantada, Lugo',
    description:
      'Atención al cliente en un entorno dinámico y de cara al público. Gestión de pedidos, resolución rápida de incidencias, trabajo bajo presión y un trato cordial y cercano.',
    startDate: '2021-01-01',
    endDate: '2022-12-31',
    datePrecision: 'year',
    image: '/experience/bar-parada.jpg',
    position: 2,
  },
  {
    title: 'Hotel Vilaseco',
    role: 'Camarero',
    location: 'Chantada, Lugo',
    description:
      'Servicio de sala y atención a huéspedes en un entorno hostelero dinámico. Gestión eficaz de pedidos, resolución de incidencias diarias, trabajo bajo presión y excelente trato al cliente, potenciando la comunicación y la adaptabilidad.',
    startDate: '2022-01-01',
    endDate: '2024-12-31',
    datePrecision: 'year',
    image: '/experience/hotel-vilaseco.jpg',
    position: 3,
  },
  {
    title: 'BIG Formación',
    role: 'Full Stack Web Developer (Prácticas)',
    location: 'Parque Tecnológico de Ourense',
    description:
      'Desarrollo y mantenimiento de aplicaciones web, tanto del front-end como del back-end. Participación activa en el diseño y la programación del sitio web de Creiss (creiss.es) en colaboración con el equipo técnico, con nuevas funcionalidades, pruebas de código y control de versiones.',
    startDate: '2026-02-01',
    endDate: '2026-06-01',
    datePrecision: 'month',
    image: '/experience/big-formacion.jpg',
    position: 4,
  },
];

export const DOCUMENTS_SEED: readonly NewDocumentBlock[] = [
  { type: 'file', title: 'Currículum', fileUrl: '/documents/curriculum.pdf', position: 1 },
];

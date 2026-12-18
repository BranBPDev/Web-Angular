import type { NewDocumentBlock } from '../../models/DocumentBlock';
import type { NewEducation } from '../../models/Education';
import type { NewExperience } from '../../models/Experience';
import type { NewLandingSection } from '../../models/Landing';
import type { NewLanguage } from '../../models/Language';
import type { NewProfileSection } from '../../models/ProfileSection';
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
    imageCredit: null,
    imageSourceUrl: null,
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
    imageCredit: null,
    imageSourceUrl: null,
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
    imageCredit: null,
    imageSourceUrl: null,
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
    imageCredit: null,
    imageSourceUrl: null,
    position: 4,
  },
];

export const DOCUMENTS_SEED: readonly NewDocumentBlock[] = [
  { type: 'file', title: 'Currículum', fileUrl: '/documents/curriculum.pdf', position: 1 },
];

export const LANGUAGES_SEED: readonly NewLanguage[] = [
  { name: 'Castellano', level: 'Nativo', proficiency: 100, position: 1 },
  { name: 'Gallego', level: 'CELGA C4', proficiency: 100, position: 2 },
  { name: 'Inglés', level: 'B1', proficiency: 70, position: 3 },
];

/** Secciones de la página principal del perfil del propietario, en orden. */
export const PROFILE_SECTIONS_SEED: readonly NewProfileSection[] = [
  { type: 'projects', position: 1 },
  { type: 'experience', position: 2 },
  { type: 'education', position: 3 },
  { type: 'languages', position: 4 },
];

/** Formación del propietario, en orden cronológico. */
export const EDUCATION_SEED: readonly NewEducation[] = [
  { title: 'Bachillerato', institution: 'Seminario Diocesano de Lugo', startDate: '2017-09-01', endDate: '2019-06-30', datePrecision: 'month' },
  {
    title: 'FP Dual Superior de Desarrollo de Aplicaciones Web (DAW)',
    institution: 'IES Val do Asma, Chantada',
    startDate: '2019-09-01',
    endDate: '2021-06-30',
    datePrecision: 'month',
  },
  {
    title: 'FP Superior de Desarrollo de Aplicaciones Multiplataforma (DAM)',
    institution: 'IES San Mamede, Maceda',
    startDate: '2024-09-01',
    endDate: '2026-01-31',
    datePrecision: 'month',
  },
];

/** Contenido de la página de inicio. */
export const LANDING_SEED: readonly NewLandingSection[] = [
  {
    type: 'hero',
    eyebrow: 'Tu búsqueda de empleo, en un solo sitio',
    title: 'Tu portfolio profesional con dirección propia',
    subtitle:
      'Reúne tu currículum, tus proyectos, tu experiencia y tus idiomas en una página que puedes compartir con cualquier empresa. Y muy pronto, una inteligencia artificial la montará por ti.',
    position: 1,
    items: [],
  },
  {
    type: 'steps',
    eyebrow: 'Cómo funciona',
    title: 'De tu currículum a tu perfil, sin esfuerzo',
    subtitle: null,
    position: 2,
    items: [
      { icon: 'user', title: 'Crea tu cuenta', text: 'Regístrate con tu correo o con Google y recibe tu dirección propia: branbp.com/profile?u=tu-nombre.', tag: null, position: 1 },
      { icon: 'file-text', title: 'Cuéntanos quién eres', text: 'Aporta tu currículum y enlaza tu LinkedIn o InfoJobs. La IA preparará las secciones de tu perfil.', tag: 'Próximamente', position: 2 },
      { icon: 'search', title: 'Deja que busque por ti', text: 'Un asistente contactará con las empresas que encajan con el tipo de trabajo que buscas.', tag: 'Próximamente', position: 3 },
    ],
  },
  {
    type: 'features',
    eyebrow: 'Para candidatos',
    title: 'Pensado para quien busca trabajo',
    subtitle: null,
    position: 3,
    items: [
      { icon: 'globe', title: 'Una dirección propia', text: 'Tu perfil público, listo para compartir en tu currículum, en tu firma o en tus mensajes.', tag: null, position: 1 },
      { icon: 'shield-check', title: 'Tus datos, protegidos', text: 'Contraseñas cifradas, verificación por correo y acceso seguro con Google.', tag: null, position: 2 },
      { icon: 'briefcase', title: 'Ofertas que encajan', text: 'Las empresas de la plataforma serán las primeras en las que buscaremos por ti.', tag: 'Próximamente', position: 3 },
    ],
  },
  {
    type: 'banner',
    eyebrow: 'Para empresas · Próximamente',
    title: 'Publica tus ofertas y llega a candidatos que ya encajan',
    subtitle: 'Las empresas podrán publicar sus ofertas directamente aquí, para que los candidatos y nuestro asistente las encuentren primero.',
    position: 4,
    items: [],
  },
];

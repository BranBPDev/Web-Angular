/** Respuestas del asistente: palabras clave y texto. Es el punto donde se conectará el modelo propio cuando exista. */
interface Intent {
  keywords: string[];
  answer: string;
}

const INTENTS: Intent[] = [
  { keywords: ['hola', 'buenas', 'buenos dias', 'hey'], answer: '¡Hola! Soy el asistente de branbp.com. Puedo explicarte cómo crear tu perfil, subir tu currículum o compartir tu dirección.' },
  { keywords: ['curriculum', 'cv', 'subir', 'documento', 'pdf'], answer: 'Entra en Mi cuenta y sube tu currículum en PDF en «Documentos y datos». Se lee en tu dispositivo y completa tu experiencia, tu formación y tus idiomas.' },
  { keywords: ['perfil', 'direccion', 'url', 'enlace', 'compartir'], answer: 'Tu perfil público está en branbp.com/profile?u=tu-nombre. Lo encuentras en el menú de usuario, en «Mi perfil».' },
  { keywords: ['registr', 'cuenta', 'crear'], answer: 'Puedes crear tu cuenta con tu correo o con Google desde el icono de usuario, arriba a la derecha.' },
  { keywords: ['contrasena', 'clave', 'password'], answer: 'Puedes cambiar tu contraseña en Mi cuenta. Te enviaremos un código por correo para confirmarlo.' },
  { keywords: ['idioma', 'nivel', 'ingles'], answer: 'Los idiomas se muestran con un gráfico circular según tu nivel. Se rellenan solos al analizar tu currículum.' },
  { keywords: ['empresa', 'oferta', 'empleo', 'trabajo', 'buscar'], answer: 'Estamos preparando la búsqueda automática de empleo y las ofertas de empresas. Ya puedo enviar por ti el correo de presentación: pídemelo.' },
  { keywords: ['privacidad', 'privado', 'datos', 'seguridad'], answer: 'Tus documentos son privados hasta que decidas mostrarlos en tu perfil, y el análisis se hace en tu dispositivo.' },
];

export const ASSISTANT_GREETING = '¡Hola! Soy el asistente de branbp.com. Pregúntame cómo funciona la plataforma o pídeme que envíe tu correo de presentación.';
const FALLBACK = 'Todavía estoy aprendiendo. Prueba a preguntarme por tu perfil, tu currículum o tu cuenta.';

const normalize = (text: string): string => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export type AssistantAction = 'send-intro-email';

/** Lo que el asistente hace con una pregunta: contestar con un texto o ejecutar una acción por el usuario. */
export type AssistantReply = { kind: 'answer'; text: string } | { kind: 'action'; action: AssistantAction };

const WANTS_TO_SEND = /\b(mand|envi|escrib)\w*/;
const ABOUT_EMAIL = /(correo|email|mail|mensaje|presentacion|candidatura)/;

/** Decide qué hacer con lo que escribe el usuario: si pide enviar el correo de presentación, lo hace; si no, contesta. */
export function interpret(question: string): AssistantReply {
  const text = normalize(question);
  if (WANTS_TO_SEND.test(text) && ABOUT_EMAIL.test(text)) return { kind: 'action', action: 'send-intro-email' };
  return { kind: 'answer', text: answerFor(question) };
}

export function answerFor(question: string): string {
  const text = normalize(question);
  return INTENTS.find((intent) => intent.keywords.some((keyword) => text.includes(keyword)))?.answer ?? FALLBACK;
}

/** Constantes de la aplicación en un único sitio. */

export const APP_ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  verify: '/verify',
  account: '/account',
  admin: '/admin',
} as const;

/** Códigos de error que devuelve la API y que la interfaz sabe interpretar. */
export const API_ERRORS = {
  emailNotVerified: 'EMAIL_NOT_VERIFIED',
} as const;

/** Debe coincidir con las reglas del servidor (api/src/config/security.ts). */
export const PASSWORD_RULES = { minLength: 8, maxLength: 128 } as const;
export const NAME_MAX_LENGTH = 60;
export const RESEND_COOLDOWN_SECONDS = 60;

export const TOKEN_STORAGE_KEY = 'branbp.token';

/** Carrusel de proyectos. */
export const CAROUSEL = {
  autoplayMs: 5000, // cada cuánto avanza solo
  swipePx: 40, // desplazamiento mínimo para considerar un deslizamiento
  fallbackMs: 900, // por si el navegador no avisa del fin de la animación
} as const;

/** Efecto de las piezas del puzle: separación inicial, tramo de scroll en el que se juntan y suavizado del movimiento. */
export const PUZZLE = {
  maxDistance: 160, // separación máxima entre dos piezas seguidas (px)
  maxDistanceViewport: 0.22, // y como mucho este porcentaje del alto de la pantalla
  startAt: 0.95, // la pieza empieza a acercarse cuando su borde superior está al 95 % del alto de pantalla
  joinedAt: 0.6, // y queda encajada cuando llega al 60 %
  minScroll: 0.35, // scroll mínimo (en alturas de pantalla) para juntar una pieza, aunque ya esté a la vista
  smoothingMs: 150, // inercia del movimiento: cuanto mayor, más suave y lento
  tilt: 1.8, // inclinación máxima (grados) de una pieza separada
  tiltReach: 14, // pero una pieza alta nunca se desplaza hacia los lados más de estos píxeles al inclinarse
  fadeDistance: 14, // por debajo de esta separación (px) la cuerda y sus anillas se desvanecen del todo
} as const;

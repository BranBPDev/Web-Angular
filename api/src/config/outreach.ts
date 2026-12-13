/**
 * Bot de correos. En modo 'test' todos los mensajes se envían a la dirección de pruebas, sea cual sea la empresa.
 * Para pasar a envíos reales se cambia el modo a 'live' (y se conectan las empresas de destino).
 */
export const OUTREACH = {
  mode: 'test' as 'test' | 'live',
  testRecipient: 'bouzaspradobran@gmail.com',
  from: 'Asistente de empleo de branbp.com <empleo@branbp.com>',
} as const;

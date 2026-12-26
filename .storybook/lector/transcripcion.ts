// Lo que el lector (en el lienzo) envía a la pestaña «Lector de pantalla» (en la interfaz).
// Va aparte para que la interfaz no cargue el lector virtual.

/** Evento del canal de Storybook que lleva la transcripción de la historia abierta. */
export const EVENTO_LECTOR = 'autiblog/lector/transcripcion';

export type Paso = {
  /** Qué hizo la persona: «Tab», «Leer siguiente», «Lectura completa». */
  accion: string;
  /** Lo que se anunció, en orden y en español. */
  frases: string[];
  /** Lo que la historia esperaba oír. Sin valor si el paso no se comprueba. */
  esperado?: string[];
  /** Si lo anunciado coincide con lo esperado. */
  cumple?: boolean;
};

export type Transcripcion = {
  storyId: string;
  /** `prueba`: la escribe el `play`. `lectura`: lectura completa automática, sin aprobado ni suspenso. */
  modo: 'prueba' | 'lectura' | 'vacia';
  pasos: Paso[];
};

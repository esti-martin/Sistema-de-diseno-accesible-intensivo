import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de PricingCards: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Título sobre la tarjeta', fg: 'Color/text/title/black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Precio y periodicidad', fg: 'Color/text/body/outstanding', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Descripción y puntos clave', fg: 'Color/text/body/light black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de la etiqueta', fg: 'Color/text/body/white', bg: 'Color/surface/background/secondary dark', min: 4.5 },
  { label: 'Icono de los puntos', fg: 'Color/icons/default/primary', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde de Default', fg: 'Color/borders/default/primary', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde de Popular', fg: 'Color/borders/default/secondary', bg: 'Color/surface/background/neutral', min: 3 },
];

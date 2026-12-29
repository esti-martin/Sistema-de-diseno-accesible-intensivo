import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de NavItem: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Texto de Text', fg: 'Color/text/button/on-button-default-dark', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de Text en Hover', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de Text en Active', fg: 'Color/text/button/on-button-active-colored', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de CTA', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button', min: 4.5 },
  { label: 'Texto de CTA en Hover', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button-hover', min: 4.5 },
  { label: 'Texto de CTA en Active', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button-active', min: 4.5 },
  { label: 'Icono', fg: 'Color/icons/button/on-button-primary-dark', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Icono en Hover', fg: 'Color/icons/button/on-button-secondary-default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Icono en Active', fg: 'Color/icons/button/on-button-active', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Barra en Hover', fg: 'Color/borders/button/on-button-secondary-default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Barra en Active', fg: 'Color/borders/button/on-button-primary-active', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Barra de CTA en Active', fg: 'Color/borders/button/on-button-primary-light', bg: 'Color/surface/button/on-button-active', min: 3 },
  { label: 'Anillo de foco sobre la página', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/neutral', min: 3 },
];

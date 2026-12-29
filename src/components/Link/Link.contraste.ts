import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de Link: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Texto de Primary', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button', min: 4.5 },
  { label: 'Texto de Primary en Hover', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button-hover', min: 4.5 },
  { label: 'Texto de Secondary', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/button/on-button-secondary', min: 4.5 },
  { label: 'Texto de Secondary en Hover', fg: 'Color/text/button/on-button-hover-colored', bg: 'Color/surface/button/on-button-secondary', min: 4.5 },
  { label: 'Texto de Ghost y En línea sobre la página', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de Ghost y En línea en Hover sobre la página', fg: 'Color/text/button/on-button-hover-colored', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de Ghost y En línea sobre background/primary light', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/background/primary light', min: 4.5 },
  { label: 'Texto de Ghost y En línea sobre background/secondary light', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/background/secondary light', min: 4.5 },
  { label: 'Texto de Ghost y En línea sobre states/success/light', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/states/success/light', min: 4.5 },
  { label: 'Texto de Ghost y En línea sobre states/warning/light', fg: 'Color/text/button/on-button-default-colored', bg: 'Color/surface/states/warning/light', min: 4.5 },
  { label: 'Borde de Secondary sobre la página', fg: 'Color/borders/button/on-button-secondary-default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde de Secondary en Hover sobre la página', fg: 'Color/borders/button/on-button-secondary-hover', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Línea de Ghost, Icon y En línea en Hover sobre la página', fg: 'Color/borders/button/on-button-secondary-hover', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Línea de En línea sobre la página', fg: 'Color/borders/button/on-button-secondary-default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Texto de En línea en Visited sobre la página', fg: 'Color/text/link/visited', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Línea de En línea en Visited sobre la página', fg: 'Color/borders/default/secondary', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Icono de En línea en Visited sobre la página', fg: 'Color/icons/default/secondary', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Icono de Primary', fg: 'Color/icons/button/on-button-primary-light', bg: 'Color/surface/button/on-button', min: 3 },
  { label: 'Icono de Primary en Hover', fg: 'Color/icons/button/on-button-primary-light', bg: 'Color/surface/button/on-button-hover', min: 3 },
  { label: 'Icono de Secondary', fg: 'Color/icons/button/on-button-secondary-default', bg: 'Color/surface/button/on-button-secondary', min: 3 },
  { label: 'Icono de Secondary en Hover', fg: 'Color/icons/button/on-button-secondary-hover', bg: 'Color/surface/button/on-button-secondary', min: 3 },
  { label: 'Icono sobre la página', fg: 'Color/icons/button/on-button-secondary-default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Icono en Hover sobre la página', fg: 'Color/icons/button/on-button-secondary-hover', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Anillo de foco sobre la página', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/neutral', min: 3 },
];

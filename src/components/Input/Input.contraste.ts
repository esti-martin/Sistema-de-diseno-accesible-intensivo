import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de Input: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Etiqueta sobre la página', fg: 'Color/text/title/black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Texto de ayuda sobre la página', fg: 'Color/text/body/light black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: '«(obligatorio)» y «(solo lectura)» sobre la página', fg: 'Color/text/body/light black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Valor sobre el campo (ReadOnly)', fg: 'Color/text/body/black', bg: 'Color/surface/background/neutral', min: 4.5 },
  { label: 'Valor sobre el campo', fg: 'Color/text/body/black', bg: 'Color/surface/background/primary light', min: 4.5 },
  { label: 'Marcador de texto sobre el campo', fg: 'Color/text/body/black', bg: 'Color/surface/background/primary light', min: 3 },
  { label: 'Borde Default sobre la página', fg: 'Color/borders/default/light black', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde Hover sobre la página', fg: 'Color/borders/input/hover', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde Focus sobre la página', fg: 'Color/borders/button/on-button-primary-active', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde Active sobre la página', fg: 'Color/borders/input/active', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Anillo de foco sobre la página', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Borde de error sobre la página', fg: 'Color/borders/states/error/default', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Texto de error sobre la página', fg: 'Color/text/states/error/default', bg: 'Color/surface/background/neutral', min: 4.5 },
];

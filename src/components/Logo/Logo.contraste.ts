import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de Logo: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Anillo de foco sobre la página', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Anillo de foco sobre primary light', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/primary light', min: 3 },
  { label: 'Anillo de foco sobre secondary light', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/secondary light', min: 3 },
];

/** Fondos sobre los que Logo no se usa. La ficha los enseña para explicar por qué; no se comprueban. */
export const fondosNoPermitidos: Combinacion[] = [
  { label: 'Anillo de foco sobre primary dark', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/primary dark', min: 3 },
];

import type { Combinacion } from '../../docs/contraste';

/** Combinaciones de color de SkipToContent: las enseña la ficha y las comprueba la historia `Contraste`. */
export const contraste: Combinacion[] = [
  { label: 'Texto frente al fondo', fg: 'Color/text/button/on-button-default-light', bg: 'Color/surface/button/on-button-active', min: 4.5 },
  { label: 'Anillo de foco frente a la página (neutral)', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/neutral', min: 3 },
  { label: 'Anillo de foco frente a primary light', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/primary light', min: 3 },
  { label: 'Anillo de foco frente a secondary light', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/secondary light', min: 3 },
];

/** Fondos sobre los que SkipToContent no se usa. La ficha los enseña para explicar por qué; no se comprueban. */
export const fondosNoPermitidos: Combinacion[] = [
  { label: 'Anillo de foco frente a primary dark', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/primary dark', min: 3 },
  { label: 'Anillo de foco frente a secondary dark', fg: 'Color/borders/button/on-button-focus', bg: 'Color/surface/background/secondary dark', min: 3 },
];

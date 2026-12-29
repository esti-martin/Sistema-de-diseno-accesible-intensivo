import { expect } from 'storybook/test';
import { contrast, resolve } from '../tokens/tokens';

/** Una combinación de color de una componente, con los nombres de Figma. Mínimo: 4,5 en texto y 3 en bordes, iconos y foco. */
export type Combinacion = { label: string; fg: string; bg: string; min: 3 | 4.5 };

/**
 * Comprueba que cada combinación llega a su mínimo (WCAG 1.4.3 y 1.4.11), calculado a partir de los tokens.
 * Si alguna baja, el error empieza por la primera que falla y lo que da.
 */
export const comprobarContraste = async (combinaciones: Combinacion[]) => {
  const noCumplen = combinaciones
    .map((par) => ({ ...par, proporcion: contrast(String(resolve(par.fg)), String(resolve(par.bg))) }))
    .filter(({ proporcion, min }) => !(proporcion >= min))
    .map(({ label, proporcion, min }) => `${label}: ${proporcion.toFixed(2)}:1 (mínimo ${min}:1)`);
  // Como texto, para que el error diga cuál falla.
  await expect(noCumplen.join('; ')).toBe('');
};

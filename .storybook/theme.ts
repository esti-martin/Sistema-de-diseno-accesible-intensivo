// Tema de Storybook con la marca de Autiblog. Lo usan la interfaz (manager.ts) y las páginas de
// documentación (preview.tsx).
// Storybook hace cálculos con los colores (aclarar, oscurecer…), así que necesita el valor final y no
// `var(--…)`: se lee de tokens.json por el nombre de Figma, nunca se escribe a mano.
import { create } from 'storybook/theming/create';
import { resolve } from '../src/tokens/tokens';
import logoAutiblog from '../src/assets/logo-autiblog.png';

const text = (name: string) => String(resolve(name));
const number = (name: string) => Number(resolve(name));

export const autiblogTheme = create({
  base: 'light',

  // Marca
  brandTitle: 'Autiblog',
  brandImage: logoAutiblog,
  brandUrl: './',
  brandTarget: '_self',

  // Color principal y de selección: el mismo que el del Botón.
  colorPrimary: text('Color/surface/button/on-button'),
  colorSecondary: text('Color/surface/button/on-button'),

  // Interfaz
  appBg: text('Color/surface/background/primary light'),
  appContentBg: text('Color/surface/background/neutral'),
  appPreviewBg: text('Color/surface/background/neutral'),
  appHoverBg: text('Color/Brown Rust/50'),
  appBorderColor: text('Color/Brown Rust/100'),
  appBorderRadius: number('sizes/radius/8'),

  // Texto
  fontBase: text('Type/font-family/body'),
  textColor: text('Color/text/body/black'),
  textInverseColor: text('Color/text/body/white'),
  textMutedColor: text('Color/text/body/light black'),

  // Barra de herramientas
  barBg: text('Color/surface/background/neutral'),
  barTextColor: text('Color/text/body/light black'),
  barHoverColor: text('Color/text/button/on-button-hover-colored'),
  barSelectedColor: text('Color/text/button/on-button-default-colored'),

  // Botones y campos
  buttonBg: text('Color/surface/button/on-button-secondary'),
  buttonBorder: text('Color/borders/button/on-button-secondary-default'),
  booleanBg: text('Color/surface/button/on-button-secondary'),
  booleanSelectedBg: text('Color/surface/background/neutral'),
  inputBg: text('Color/surface/background/neutral'),
  inputBorder: text('Color/borders/default/light black'),
  inputTextColor: text('Color/text/body/black'),
  inputBorderRadius: number('sizes/radius/4'),
});

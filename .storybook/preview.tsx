import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
// Tokens de Figma (fuentes, variables CSS y estilos de texto) + estilos base.
import '../src/index.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: [
          'Fundamentos',
          ['Introducción', 'Color: paleta', 'Color: roles', 'Tipografía', 'Medidas'],
          '*',
        ],
      },
    },
  },
});

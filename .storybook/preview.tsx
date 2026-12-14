import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
// Tokens de Figma (fuentes, variables CSS y estilos de texto) + estilos base.
import '../src/index.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    // Accesibilidad: cualquier violación de axe hace fallar el test de la historia.
    a11y: { test: 'error' },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});

import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
// Tokens de Figma (fuentes, variables CSS y estilos de texto) + estilos base.
import '../src/index.css';
import './controls.css';
import './docs.css';
import addonLector from './lector/preview';
import { autiblogTheme } from './theme';

// La página que envuelve la historia también va en español: Storybook la crea en inglés.
document.documentElement.lang = 'es';

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonLector()],
  parameters: {
    // Idioma de las componentes y de su documentación. Storybook las marca en inglés si no se le dice, y un
    // lector de pantalla leería los textos en español con voz inglesa (WCAG 3.1.1).
    htmlLang: 'es',
    docs: { theme: autiblogTheme, lang: 'es' },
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

import { defineMain } from '@storybook/react-vite/node';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';

export default defineMain({
  "stories": [
    "../src/foundations/**/*.mdx",
    // Componentes: el grupo del menú se llama "Componentes" y cada una toma el nombre de su carpeta.
    {
      directory: "../src/components",
      titlePrefix: "Componentes",
      files: "**/*.@(mdx|stories.@(js|jsx|mjs|ts|tsx))",
    },
  ],
  // Icono de la pestaña del navegador: el logo de Autiblog.
  "staticDirs": ["./static"],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    // Pestaña «Lector de pantalla», detrás de Accessibility.
    fileURLToPath(new URL('./lector/preset.ts', import.meta.url)),
    {
      // remark-gfm: tablas y otras extensiones de Markdown en las páginas .mdx
      name: "@storybook/addon-docs",
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    }
  ],
  "framework": "@storybook/react-vite",
  // Lector de pantalla (.storybook/lector/): el lector virtual trae su propio user-event, que choca con
  // el de Storybook. Se cambia por uno vacío; ver user-event-vacio.ts.
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        alias: {
          '@testing-library/user-event': fileURLToPath(new URL('./lector/user-event-vacio.ts', import.meta.url)),
        },
      },
      optimizeDeps: { include: ['@guidepup/virtual-screen-reader', 'dom-accessibility-api'] },
    }),
  // Orden del menú lateral: primero los Fundamentos, en el mismo orden que en Figma.
  storySorts: [
    {
      order: [
        "Fundamentos",
        ["Introducción", "Color: paleta", "Color: roles", "Tipografía", "Medidas"],
        "Componentes",
        "*",
      ],
    },
  ],
});

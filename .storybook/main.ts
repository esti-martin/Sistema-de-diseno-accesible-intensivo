import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';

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

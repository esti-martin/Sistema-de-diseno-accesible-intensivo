// Build de la librería que se publica en GitHub Packages (npm run build:lib).
// El build de Storybook y de la app sigue en vite.config.ts.
//
// Se ejecuta dos veces:
//   vite build -c vite.lib.config.ts               → JS de las componentes + styles.css
//   vite build -c vite.lib.config.ts --mode tokens → tokens.css (fuentes, variables y estilos de texto)
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const isCss = (names: string[]) => names.some((n) => n.endsWith('.css'));

export default defineConfig(({ mode }) =>
  mode === 'tokens'
    ? {
        // Rutas relativas (./fonts/…): las fuentes viajan junto a tokens.css dentro del paquete.
        base: './',
        publicDir: false,
        build: {
          outDir: 'dist',
          emptyOutDir: false,
          rolldownOptions: {
            input: { tokens: 'src/tokens/index.css' },
            output: {
              assetFileNames: (asset) => (isCss(asset.names) ? 'tokens.css' : 'fonts/[name][extname]'),
            },
          },
        },
      }
    : {
        plugins: [react()],
        publicDir: false,
        build: {
          outDir: 'dist',
          emptyOutDir: true,
          // Un único styles.css con los estilos de todas las componentes.
          cssCodeSplit: false,
          lib: { entry: { index: 'src/index.ts' }, formats: ['es'] },
          rolldownOptions: {
            external: ['react', 'react-dom', /^react\//],
            output: {
              // Un módulo por componente: quien instala el paquete solo carga lo que importa.
              preserveModules: true,
              preserveModulesRoot: 'src',
              entryFileNames: '[name].js',
              assetFileNames: (asset) => (isCss(asset.names) ? 'styles.css' : 'assets/[name]-[hash][extname]'),
            },
          },
        },
      },
);

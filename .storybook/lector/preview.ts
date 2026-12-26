// La parte del addon «Lector de pantalla» que corre en el lienzo, alrededor de cada historia.
import { definePreviewAddon } from 'storybook/internal/csf';
import { leerSiNoHayPrueba, pararLector, prepararHistoria } from './lector';

/** En los tests (Vitest en modo navegador) no hay pestaña: la lectura automática solo estorbaría. */
const enTests = '__vitest_browser__' in globalThis;

export default () =>
  definePreviewAddon({
    beforeEach: ({ id, canvasElement }) => prepararHistoria(id, canvasElement),
    afterEach: async ({ viewMode }) => {
      if (!enTests && viewMode === 'story') await leerSiNoHayPrueba();
      await pararLector();
    },
  });

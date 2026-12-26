import type { ComponentProps } from 'react';
import { expect } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo } from '../../docs/anillo';
import { SkipToContent } from './SkipToContent';

const meta = preview.meta({
  component: SkipToContent,
});

const NOMBRE = 'Saltar a contenido principal';

/**
 * Una página mínima para probar el comportamiento: el enlace de salto primero, una cabecera
 * con un enlace y el contenido principal. El <main> no lleva tabindex: SkipToContent se lo pone.
 */
const Pagina = (args: ComponentProps<typeof SkipToContent>) => (
  <>
    <SkipToContent {...args} />
    <header className="body-s">
      <a href="#inicio">Inicio</a>
    </header>
    <main id="contenido-principal" className="body-s">
      Contenido principal de la página.
    </main>
  </>
);

// ── El componente tal como está en Figma (`Skip to content`, 24:8698): visible y con su anillo ──

export const Default = meta.story({
  args: { visible: true },
  play: async ({ canvas }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await expect(salto).toHaveAttribute('href', '#contenido-principal');
    await expect(salto).toBeVisible();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
  },
});

// ── En una página: oculto hasta recibir el foco ──

export const Oculto = meta.story({
  render: Pagina,
  play: async ({ canvas }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    // En el DOM y primero en el orden, pero recortado (clip-path), sin display: none.
    await expect(getComputedStyle(salto).clipPath).not.toBe('none');
  },
});

// ── Foco: se llega con el teclado y aparece encima de la cabecera, que baja ──

export const Focus = meta.story({
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
    await expect(salto).toBeVisible();
    await comprobarAnillo(salto, 'outline');
    const cabecera = canvas.getByRole('banner');
    await expect(cabecera.getBoundingClientRect().top).toBeGreaterThanOrEqual(salto.getBoundingClientRect().bottom);
  },
});

// ── Teclado: una historia por fila de la tabla de la ficha ──

/** Un segundo Tab deja el enlace, que vuelve a ocultarse, y el foco sigue por la cabecera. */
export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).not.toBe('none');
  },
});

/** Shift+Tab desde la cabecera vuelve al enlace de salto, que aparece de nuevo. */
export const TecladoShiftTab = meta.story({
  name: 'Teclado: Shift+Tab',
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(salto).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
  },
});

/** Enter lleva el foco al <main> (con tabindex="-1" añadido), sin pasar por la cabecera. */
export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: NOMBRE })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const principal = canvas.getByRole('main');
    await expect(principal).toHaveFocus();
    await expect(principal).toHaveAttribute('tabindex', '-1');
  },
});

// ── Área táctil (WCAG 2.5.8): mide contra el token, no contra una cifra escrita a mano ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  args: { visible: true },
  play: async ({ canvas }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'));
    const caja = salto.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: salta de línea, no se corta ──

const LARGO = 'Saltar al contenido principal de la página, después de la cabecera y del menú de navegación';

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: { visible: true, children: LARGO },
  play: async ({ canvas }) => {
    const salto = canvas.getByRole('link', { name: LARGO });
    await expect(salto.scrollWidth).toBeLessThanOrEqual(salto.clientWidth);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorSalto = meta.story({
  name: 'Lector: saltar al contenido',
  render: Pagina,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Saltar a contenido principal, enlace');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('principal');
    // La lectura sigue desde el contenido: no vuelve a la cabecera.
    await lector.leerSiguiente();
    await lector.esperarAnuncio('Contenido principal de la página.');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  render: Pagina,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Inicio, enlace');
    // Al volver aparece otra vez y se anuncia igual.
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio(`${NOMBRE}, enlace`);
  },
});

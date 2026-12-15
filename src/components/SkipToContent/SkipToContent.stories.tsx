import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { SkipToContent } from './SkipToContent';

const meta = preview.meta({
  component: SkipToContent,
  // Una página mínima: el enlace de salto primero, una cabecera con un enlace y el contenido principal.
  // El <main> no lleva tabindex: SkipToContent se lo pone al saltar.
  render: (args) => (
    <>
      <SkipToContent {...args} />
      <header className="body-s">
        <a href="#inicio">Inicio</a>
      </header>
      <main id="contenido-principal" className="body-s">
        Contenido principal de la página.
      </main>
    </>
  ),
});

const NOMBRE = 'Saltar a contenido principal';

// ── Por defecto: en el DOM y primero en el orden, pero recortado hasta recibir el foco ──

export const Default = meta.story({
  play: async ({ canvas }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await expect(salto).toHaveAttribute('href', '#contenido-principal');
    await expect(getComputedStyle(salto).clipPath).not.toBe('none');
  },
});

// ── Foco: se llega con el teclado y aparece con el anillo :focus-visible ──

export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
    await expect(salto).toBeVisible();
    // En el flujo, como en Figma: empuja la cabecera hacia abajo.
    const cabecera = canvas.getByRole('banner');
    await expect(cabecera.getBoundingClientRect().top).toBeGreaterThanOrEqual(salto.getBoundingClientRect().bottom);
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

/** Un segundo Tab deja el enlace, que vuelve a ocultarse, y el foco sigue por la cabecera. */
export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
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
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'));
    // Solo tiene tamaño cuando está visible.
    await userEvent.tab();
    const caja = salto.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: salta de línea, no se corta ──

const LARGO = 'Saltar al contenido principal de la página, después de la cabecera y del menú de navegación';

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: { children: LARGO },
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: LARGO });
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await expect(salto.scrollWidth).toBeLessThanOrEqual(salto.clientWidth);
  },
});

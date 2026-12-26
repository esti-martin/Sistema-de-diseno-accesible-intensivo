// Plantilla. Una historia por `Type`, una por estado alcanzable con props, `Focus`,
// una por cada fila de teclado del contrato, una por cada anuncio (`Lector: …`), `Area tactil` y `Texto largo`.
// Ver references/historias.md. Axe se ejecuta en todas (a11y.test: 'error').
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo } from '../../docs/anillo';
import { Nombre } from './Nombre';

const meta = preview.meta({
  component: Nombre,
  args: {
    children: 'Suscríbete',
    onClick: fn(),
  },
});

// ── Variantes (una por valor de `Type` en Figma) ──

export const Primary = meta.story({
  args: { type: 'Primary' },
});

export const Secondary = meta.story({
  args: { type: 'Secondary' },
});

// ── Estados alcanzables con props ──

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toBeDisabled();
    // Un botón deshabilitado no entra en el orden de tabulación.
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// ── Foco: se llega con el teclado y se comprueba que el anillo se pinta ──
// 'outline' si el anillo es el contorno del elemento; '::after' si es una capa alrededor.

export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toHaveFocus();
    await comprobarAnillo(boton, 'outline');
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Suscríbete' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Suscríbete' })).toHaveFocus();
    await userEvent.keyboard('{ }');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

// ── Lector de pantalla: cada fila automática del plan de lector del contrato ──

export const LectorNombreYRol = meta.story({
  name: 'Lector: nombre y rol',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Suscríbete, botón');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Suscríbete, botón');
  },
});

// ── Área táctil (WCAG 2.5.8): mide contra el token, no contra una cifra escrita a mano ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    const minimo = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'),
    );
    const caja = boton.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: salta de línea, no se corta ──

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: { children: 'Suscríbete al boletín mensual de Autiblog sobre diseño accesible' },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', {
      name: 'Suscríbete al boletín mensual de Autiblog sobre diseño accesible',
    });
    await expect(boton.scrollWidth).toBeLessThanOrEqual(boton.clientWidth);
  },
});

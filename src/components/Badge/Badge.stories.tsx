import { useState } from 'react';
import { expect } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { Button } from '../Button';
import { Badge, type BadgeType } from './Badge';

const TIPOS: BadgeType[] = ['Default', 'Success', 'Warning', 'Error', 'Information'];

const meta = preview.meta({
  component: Badge,
  args: { children: 'Nuevo' },
});

/** El Badge no es un control: sin rol, sin tabindex y con su texto como contenido. */
const noEsUnControl = async (badge: HTMLElement) => {
  await expect(badge.tagName).toBe('SPAN');
  await expect(badge).not.toHaveAttribute('role');
  await expect(badge).not.toHaveAttribute('tabindex');
};

// ── Variantes (propiedad `Type` de Figma) ──

export const Default = meta.story({
  args: { type: 'Default', children: 'El más popular' },
  play: async ({ canvas }) => {
    await noEsUnControl(canvas.getByText('El más popular'));
  },
});

export const Success = meta.story({
  args: { type: 'Success', children: 'Disponible' },
  play: async ({ canvas }) => {
    await noEsUnControl(canvas.getByText('Disponible'));
  },
});

export const Warning = meta.story({
  args: { type: 'Warning', children: 'Últimas plazas' },
  play: async ({ canvas }) => {
    await noEsUnControl(canvas.getByText('Últimas plazas'));
  },
});

export const ErrorState = meta.story({
  name: 'Error',
  args: { type: 'Error', children: 'Agotado' },
  play: async ({ canvas }) => {
    await noEsUnControl(canvas.getByText('Agotado'));
  },
});

export const Information = meta.story({
  args: { type: 'Information', children: 'Próximamente' },
  play: async ({ canvas }) => {
    await noEsUnControl(canvas.getByText('Próximamente'));
  },
});

// ── Todas miden lo mismo: en Default el borde es del color del fondo (decidido el 15-12-2026) ──

export const MismaAltura = meta.story({
  name: 'Misma altura',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sizes-spacing-16)' }}>
      {TIPOS.map((tipo) => (
        <Badge key={tipo} type={tipo}>
          {tipo}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const altos = TIPOS.map((tipo) => canvas.getByText(tipo).getBoundingClientRect().height);
    await expect(new Set(altos).size).toBe(1);
  },
});

// ── Teclado: Tab y Shift+Tab no se detienen en el Badge ──

export const NoRecibeElFoco = meta.story({
  name: 'Teclado: no recibe el foco',
  args: { type: 'Success', children: 'Disponible' },
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sizes-spacing-16)' }}>
        <Button type="Secondary">Ver el plan</Button>
        <Story />
        <Button>Suscríbete</Button>
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const antes = canvas.getByRole('button', { name: 'Ver el plan' });
    const despues = canvas.getByRole('button', { name: 'Suscríbete' });
    await userEvent.tab();
    await expect(antes).toHaveFocus();
    // Tab salta del botón anterior al siguiente sin pararse en el Badge.
    await userEvent.tab();
    await expect(despues).toHaveFocus();
    // Shift+Tab tampoco se detiene en él.
    await userEvent.tab({ shift: true });
    await expect(antes).toHaveFocus();
    await noEsUnControl(canvas.getByText('Disponible'));
  },
});

// ── Estado que cambia sin recargar: la región viva es el contenedor, no el Badge ──

export const RegionViva = meta.story({
  name: 'En una región viva',
  args: { type: 'Warning', children: 'Pendiente' },
  decorators: [
    (Story) => (
      <p className="body-xs" aria-live="polite">
        Estado del pedido: <Story />
      </p>
    ),
  ],
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Pendiente');
    // El contenedor anuncia el cambio; el Badge sigue sin rol.
    await expect(badge.parentElement).toHaveAttribute('aria-live', 'polite');
    await noEsUnControl(badge);
  },
});

// ── Texto largo: salta de línea, no se corta ──

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: { type: 'Information', children: 'Plazas abiertas para la edición de primavera' },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'var(--size-200)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Plazas abiertas para la edición de primavera');
    await expect(badge.scrollWidth).toBeLessThanOrEqual(badge.clientWidth);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorSinRol = meta.story({
  name: 'Lector: sin rol',
  args: { type: 'Default', children: 'El más popular' },
  decorators: [
    (Story) => (
      <div className="body-xs">
        Newsletter <Story />
      </div>
    ),
  ],
  play: async () => {
    const lector = await iniciarLector();
    // Se lee dentro del texto, sin decir ningún rol.
    await lector.leerTodo();
    await lector.esperarAnuncio('Newsletter', 'El más popular');
  },
});

/** El estado de un pedido que cambia sin recargar la página. */
function EstadoDelPedido() {
  const [enviado, setEnviado] = useState(false);
  return (
    <>
      <p className="body-xs" aria-live="polite">
        Estado del pedido: <Badge type={enviado ? 'Success' : 'Warning'}>{enviado ? 'Enviado' : 'Pendiente'}</Badge>
      </p>
      <Button onClick={() => setEnviado(true)}>Enviar el pedido</Button>
    </>
  );
}

export const LectorRegionViva = meta.story({
  name: 'Lector: cambio en una región viva',
  render: () => <EstadoDelPedido />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Enviar el pedido, botón');
    // El cambio se anuncia una sola vez, sin mover el foco.
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Enviado');
  },
});

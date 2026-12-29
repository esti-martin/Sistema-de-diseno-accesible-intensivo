import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { Button } from './Button';
import { contraste } from './Button.contraste';

/** Icono "Carrito" exportado de la componente `Icons` de Figma. Hereda el color del botón. */
const Carrito = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false">
    <path
      d="M2.05005 2.05L3.14905 2.022C3.38648 2.01601 3.61829 2.09473 3.80298 2.24406C3.98767 2.39339 4.11319 2.60358 4.15705 2.837L6.84705 17.184C6.88998 17.4133 7.01174 17.6204 7.19125 17.7694C7.37077 17.9185 7.59674 18 7.83005 18H18M18 18C16.8955 18 16 18.8954 16 20C16 21.1046 16.8955 22 18 22C19.1046 22 20 21.1046 20 20C20 18.8954 19.1046 18 18 18ZM4.56305 5H20.998C21.1469 4.9997 21.2938 5.03261 21.4283 5.09633C21.5628 5.16005 21.6813 5.25298 21.7753 5.36834C21.8693 5.4837 21.9364 5.61858 21.9716 5.76315C22.0069 5.90772 22.0094 6.05833 21.979 6.204L20.953 12.43C20.8537 12.8815 20.6011 13.2846 20.2381 13.5708C19.8752 13.8571 19.4242 14.0087 18.962 14H6.25005M10 20C10 21.1046 9.10462 22 8.00005 22C6.89548 22 6.00005 21.1046 6.00005 20C6.00005 18.8954 6.89548 18 8.00005 18C9.10462 18 10 18.8954 10 20Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const meta = preview.meta({
  component: Button,
  args: {
    onClick: fn(),
  },
  argTypes: {
    icon: { control: false },
  },
});

// ── Variantes (propiedad `Type` de Figma) ──

export const Primary = meta.story({
  args: { type: 'Primary', children: 'Suscríbete' },
});

export const Secondary = meta.story({
  args: { type: 'Secondary', children: 'Suscríbete' },
});

export const Ghost = meta.story({
  args: { type: 'Ghost', children: 'Cancelar' },
});

export const Icon = meta.story({
  args: { type: 'Icon', icon: <Carrito />, 'aria-label': 'Ver el carrito' },
  play: async ({ canvas }) => {
    // El nombre accesible sale de aria-label: el icono está oculto.
    await expect(canvas.getByRole('button', { name: 'Ver el carrito' })).toBeVisible();
  },
});

/** Propiedad `Show icon` de Figma: icono decorativo delante del texto. */
export const ConIcono = meta.story({
  name: 'Con icono',
  args: { type: 'Primary', icon: <Carrito />, children: 'Añadir al carrito' },
  play: async ({ canvas }) => {
    // El icono no cambia el nombre accesible.
    await expect(canvas.getByRole('button', { name: 'Añadir al carrito' })).toBeVisible();
  },
});

// ── Estados alcanzables con props ──

export const Disabled = meta.story({
  args: { children: 'Suscríbete', disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toBeDisabled();
    // Sale del orden de tabulación y no responde.
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

export const Focus = meta.story({
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toHaveFocus();
    await comprobarAnillo(boton, '::after');
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
    // La acción no cambia de contexto: el foco se queda en el botón.
    await expect(boton).toHaveFocus();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toHaveFocus();
    await userEvent.keyboard('{ }');
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(boton).toHaveFocus();
  },
});

// ── Contraste (WCAG 1.4.3 y 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  args: { type: 'Primary', children: 'Suscríbete' },
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Área táctil (WCAG 2.5.8): la variante más pequeña, medida contra el token ──

export const AreaTactil = meta.story({
  name: 'Área táctil',
  args: { type: 'Icon', icon: <Carrito />, 'aria-label': 'Ver el carrito' },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: 'Ver el carrito' });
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
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'var(--size-200)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', {
      name: 'Suscríbete al boletín mensual de Autiblog sobre diseño accesible',
    });
    await expect(boton.scrollWidth).toBeLessThanOrEqual(boton.clientWidth);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorNombreYRol = meta.story({
  name: 'Lector: nombre y rol',
  args: { type: 'Primary', icon: <Carrito />, children: 'Añadir al carrito' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    // El icono es decorativo: no se lee.
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Añadir al carrito, botón');
  },
});

export const LectorIcono = meta.story({
  name: 'Lector: solo icono',
  args: { type: 'Icon', icon: <Carrito />, 'aria-label': 'Ver el carrito' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Ver el carrito, botón');
  },
});

export const LectorAtenuado = meta.story({
  name: 'Lector: atenuado',
  args: { type: 'Primary', disabled: true, children: 'Suscríbete' },
  play: async () => {
    const lector = await iniciarLector();
    // No recibe el foco, pero se encuentra al leer la página.
    await lector.leerTodo();
    await lector.esperarAnuncio('Suscríbete, botón, atenuado');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  args: { type: 'Primary', children: 'Suscríbete' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Suscríbete, botón');
  },
});

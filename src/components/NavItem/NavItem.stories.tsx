import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { v } from '../../tokens/tokens';
import { NavItem } from './NavItem';
import { contraste } from './NavItem.contraste';

/** Icono "Carrito" exportado de la componente `Icons` de Figma. Hereda el color del enlace. */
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

/** Icono "Buscar" exportado de la componente `Icons` de Figma. */
const Buscar = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false">
    <path
      d="M21 21L16.66 16.66M19 11C19 15.418 15.418 19 11 19C6.582 19 3 15.418 3 11C3 6.582 6.582 3 11 3C15.418 3 19 6.582 19 11Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Un NavItem sin `href`: es un botón que abre y cierra un panel en la misma página. */
function BotonBuscar() {
  const [abierto, setAbierto] = useState(false);
  return (
    <NavItem
      type="Icon"
      icon={<Buscar />}
      aria-label="Buscador"
      aria-expanded={abierto}
      aria-controls="panel-buscador"
      onClick={() => setAbierto((valor) => !valor)}
      panel={
        <div id="panel-buscador" hidden={!abierto} className="body-xs">
          Panel de búsqueda
        </div>
      }
    />
  );
}

/** Estilos de la lista para las historias: los pondrá la componente `Nav`. */
const lista = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: v('sizes/spacing/8'),
  margin: 0,
  padding: v('sizes/spacing/8'),
} as const;

const meta = preview.meta({
  component: NavItem,
  args: {
    // Espía del clic. Evita la navegación real para que la historia no salga de la página.
    onClick: fn((event: { preventDefault: () => void }) => event.preventDefault()),
  },
  argTypes: {
    icon: { control: false },
  },
  // Un NavItem es un <li>: siempre dentro de un <ul> en un <nav>.
  decorators: [
    (Story) => (
      <nav aria-label="Principal">
        <ul style={lista}>
          <Story />
        </ul>
      </nav>
    ),
  ],
});

// ── Variantes (propiedad `Type` de Figma) ──

export const Text = meta.story({
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
});

export const Icon = meta.story({
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  play: async ({ canvas }) => {
    // El nombre accesible sale de aria-label: el icono está oculto.
    await expect(canvas.getByRole('link', { name: 'Carrito' })).toBeVisible();
  },
});

export const CTA = meta.story({
  args: { type: 'CTA', href: '#suscripcion', children: 'Suscríbete' },
});

// ── Sin `href`: un botón con el mismo aspecto que el enlace ──

export const ComoBoton = meta.story({
  name: 'Como botón',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  render: (args) => (
    <>
      <NavItem {...args} />
      <BotonBuscar />
    </>
  ),
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Carrito' });
    const boton = canvas.getByRole('button', { name: 'Buscador' });
    // No envía formularios y no es la página actual.
    await expect(boton).toHaveAttribute('type', 'button');
    await expect(boton).not.toHaveAttribute('aria-current');
    // Mismo tamaño, borde y fondo que el enlace, y mismo color de icono.
    const [a, b] = [getComputedStyle(enlace), getComputedStyle(boton)];
    for (const propiedad of ['width', 'height', 'padding', 'borderWidth', 'backgroundColor', 'color'] as const) {
      await expect(b[propiedad]).toBe(a[propiedad]);
    }
    const color = (elemento: Element) => getComputedStyle(elemento.querySelector('svg')!).color;
    await expect(color(boton)).toBe(color(enlace));
  },
});

// ── Página actual (`Status=Active` de Figma): prop `current` ──

export const TextActive = meta.story({
  name: 'Text Active',
  args: { type: 'Text', href: '#tienda', children: 'Tienda', current: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Tienda' })).toHaveAttribute('aria-current', 'page');
  },
});

export const IconActive = meta.story({
  name: 'Icon Active',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito', current: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Carrito' })).toHaveAttribute('aria-current', 'page');
  },
});

export const CTAActive = meta.story({
  name: 'CTA Active',
  args: { type: 'CTA', href: '#suscripcion', children: 'Suscríbete', current: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Suscríbete' })).toHaveAttribute('aria-current', 'page');
  },
});

/** Sin `current`, el enlace no lleva `aria-current` (ni siquiera `"false"`). */
export const SinCurrent = meta.story({
  name: 'Sin current',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

export const Focus = meta.story({
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Inicio' });
    await expect(enlace).toHaveFocus();
    await comprobarAnillo(enlace, '::after');
  },
});

/** `Status=ActiveFocus` de Figma: página actual con el foco de teclado. */
export const ActiveFocus = meta.story({
  args: { type: 'CTA', href: '#suscripcion', children: 'Suscríbete', current: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Suscríbete' });
    await expect(enlace).toHaveFocus();
    await comprobarAnillo(enlace, '::after');
    await expect(enlace).toHaveAttribute('aria-current', 'page');
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    // Un enlace nativo no se activa con Espacio: la página se desplaza.
    await userEvent.keyboard('{ }');
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const TecladoBoton = meta.story({
  name: 'Teclado: Enter y Espacio como botón',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  render: () => <BotonBuscar />,
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: 'Buscador' });
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await comprobarAnillo(boton, '::after');
    await userEvent.keyboard('{Enter}');
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('Panel de búsqueda')).toBeVisible();
    await userEvent.keyboard('{ }');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(boton).toHaveFocus();
  },
});

/** Varios NavItem en una navegación: Tab y Shift+Tab siguen el orden del DOM. */
export const TecladoShiftTab = meta.story({
  name: 'Teclado: Tab y Shift+Tab',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => (
    <>
      <NavItem href="#inicio">Inicio</NavItem>
      <NavItem href="#tienda" current>
        Tienda
      </NavItem>
      <NavItem href="#dudas">Dudas</NavItem>
      <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito" />
      <NavItem type="CTA" href="#suscripcion">
        Suscríbete
      </NavItem>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Tienda' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Dudas' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('link', { name: 'Tienda' })).toHaveFocus();
    // Solo la página actual lleva aria-current, y la lista expone su tamaño.
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5);
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Tienda');
  },
});

// ── Contraste (WCAG 1.4.3 y 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Área táctil (WCAG 2.5.8): la variante más pequeña, medida contra el token ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Carrito' });
    const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'));
    const caja = enlace.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
  },
});

// ── Texto largo: salta de línea, no se corta ──

export const TextoLargo = meta.story({
  name: 'Texto largo',
  args: {
    type: 'CTA',
    href: '#suscripcion',
    children: 'Suscríbete al boletín mensual de Autiblog',
    // Ancho estrecho en el propio enlace: un <div> dentro del <ul> rompería la lista.
    style: { inlineSize: 'var(--size-200)' },
  },
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Suscríbete al boletín mensual de Autiblog' });
    await expect(enlace.scrollWidth).toBeLessThanOrEqual(enlace.clientWidth);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorTexto = meta.story({
  name: 'Lector: texto',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Inicio, enlace');
  },
});

export const LectorIcono = meta.story({
  name: 'Lector: solo icono',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Carrito, enlace');
  },
});

export const LectorPaginaActual = meta.story({
  name: 'Lector: página actual',
  args: { type: 'Text', href: '#tienda', current: true, children: 'Tienda' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Tienda, enlace, página actual');
  },
});

export const LectorCTA = meta.story({
  name: 'Lector: CTA',
  args: { type: 'CTA', href: '#suscripcion', children: 'Suscríbete' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Suscríbete, enlace');
  },
});

export const LectorBoton = meta.story({
  name: 'Lector: como botón',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  render: () => <BotonBuscar />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Buscador, botón, contraído');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Buscador, botón, expandido');
    // El panel se lee justo después del botón que lo abre.
    await lector.leerSiguiente();
    await lector.esperarAnuncio('Panel de búsqueda');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Inicio, enlace');
  },
});

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { expect } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import logoAutiblog from '../../assets/logo-autiblog.png';
import { comprobarContraste } from '../../docs/contraste';
import { NavItem } from '../NavItem';
import { Nav } from './Nav';
import { contraste } from './Nav.contraste';

/** Icono "Carrito" exportado de la componente `Icons` de Figma. Hereda el color del enlace. */
const Carrito = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false">
    <path
      d="M2.05 2.05L3.149 2.022C3.386 2.016 3.618 2.095 3.803 2.244C3.988 2.393 4.113 2.604 4.157 2.837L6.847 17.184C6.89 17.413 7.012 17.62 7.191 17.769C7.371 17.918 7.597 18 7.83 18H18M18 18C16.895 18 16 18.895 16 20C16 21.105 16.895 22 18 22C19.105 22 20 21.105 20 20C20 18.895 19.105 18 18 18ZM4.563 5H20.998C21.147 5 21.294 5.033 21.428 5.096C21.563 5.16 21.681 5.253 21.775 5.368C21.869 5.484 21.936 5.619 21.972 5.763C22.007 5.908 22.009 6.058 21.979 6.204L20.953 12.43C20.854 12.882 20.601 13.285 20.238 13.571C19.875 13.857 19.424 14.009 18.962 14H6.25M10 20C10 21.105 9.105 22 8 22C6.895 22 6 21.105 6 20C6 18.895 6.895 18 8 18C9.105 18 10 18.895 10 20Z"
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

/**
 * Buscar no cambia de URL: abre un panel en la misma página, así que es un `NavItem` sin `href`, que es un
 * botón. `aria-expanded` dice si el panel está abierto y `aria-controls` lo señala.
 */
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

const principal = (
  <>
    <NavItem href="#inicio">Inicio</NavItem>
    <NavItem href="#tienda">Tienda</NavItem>
    <NavItem href="#dudas">Dudas</NavItem>
  </>
);

const secundaria = (
  <>
    <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito de compras (0 productos)" />
    <BotonBuscar />
  </>
);

const cta = (
  <NavItem type="CTA" href="#suscripcion">
    Suscríbete
  </NavItem>
);

/**
 * Solo para la ficha: da un `id` propio al `<main>` de cada ejemplo y lleva allí su enlace de salto. Con el
 * mismo `id` repetido, el salto iría siempre al primer ejemplo. Se hace aquí para no complicar el código que se copia.
 */
function DestinoPropio({ id, children }: { id: string; children: ReactNode }) {
  const ejemplo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ejemplo.current?.querySelector('main')?.setAttribute('id', id);
    ejemplo.current?.querySelector('.ab-skip-to-content')?.setAttribute('href', `#${id}`);
  });
  return <div ref={ejemplo}>{children}</div>;
}

const meta = preview.meta({
  component: Nav,
  args: {
    logo: <img src={logoAutiblog} alt="" />,
    logoHref: '#inicio',
    logoLabel: 'Autiblog - Ir a la página de inicio',
    principal,
    secundaria,
    cta,
  },
  argTypes: {
    logo: { control: false },
    principal: { control: false },
    secundaria: { control: false },
    cta: { control: false },
  },
  // En la ficha hay varios ejemplos en la misma página: cada uno salta a su propio contenido.
  decorators: [
    (Story, { id, viewMode }) => (viewMode === 'docs' ? <DestinoPropio id={`contenido-${id}`}>{Story()}</DestinoPropio> : Story()),
  ],
  // La página de debajo: el destino del enlace de salto.
  render: (args) => (
    <>
      <Nav {...args} />
      <main id="contenido-principal" tabIndex={-1} className="body-s">
        Contenido principal de la página.
      </main>
    </>
  ),
});

// ── Por defecto: el enlace de salto está, pero oculto hasta el primer Tab ──

export const Default = meta.story({
  play: async ({ canvas }) => {
    // Un banner con un logo enlazado y un landmark de navegación con nombre.
    await expect(canvas.getByRole('banner')).toBeVisible();
    await expect(canvas.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Autiblog - Ir a la página de inicio' })).toBeVisible();
    // Navegación principal y secundaria: dos listas.
    await expect(canvas.getAllByRole('list')).toHaveLength(2);
    // El enlace de salto está siempre, recortado (clip-path) hasta recibir el foco.
    const salto = canvas.getByRole('link', { name: 'Saltar a contenido principal' });
    await expect(getComputedStyle(salto).clipPath).not.toBe('none');
  },
});

// ── Enlace de salto: siempre presente. `Show Skip to content` de Figma solo lo enseña en el diseño ──

/**
 * El enlace de salto es el componente `SkipToContent`: está oculto y aparece al pulsar Tab.
 * Haz clic en el lienzo y pulsa Tab para verlo.
 */
export const EnlaceDeSalto = meta.story({
  name: 'Enlace de salto',
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: 'Saltar a contenido principal' });
    // Es el componente SkipToContent, no un enlace escrito a mano: lleva su clase y su destino.
    await expect(salto).toHaveClass('ab-skip-to-content');
    await expect(salto).toHaveAttribute('href', '#contenido-principal');
    // Primero en el orden del DOM del <header>.
    await expect(canvas.getByRole('banner').querySelector('a')).toBe(salto);
    // Recortado (clip-path) hasta recibir el foco, pero en el DOM y primero en el orden.
    await expect(getComputedStyle(salto).clipPath).not.toBe('none');
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
    await expect(salto).toBeVisible();
  },
});

/** Si el `<main>` tiene otro `id`, `skipToContentHref` lo indica y el salto llega hasta él. */
export const OtroDestino = meta.story({
  name: 'Enlace de salto: otro destino',
  args: { skipToContentHref: '#articulo' },
  render: (args) => (
    <>
      <Nav {...args} />
      <main id="articulo" className="body-s">
        Contenido principal de la página.
      </main>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const salto = canvas.getByRole('link', { name: 'Saltar a contenido principal' });
    await expect(salto).toHaveFocus();
    await expect(salto).toHaveAttribute('href', '#articulo');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('main')).toHaveFocus();
  },
});

/** `label` cambia el nombre de la navegación, para distinguirla si hay otra en la página. */
export const NombreDeLaNavegacion = meta.story({
  name: 'Nombre de la navegación',
  args: { label: 'Tienda' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation')).toHaveAccessibleName('Tienda');
  },
});

/** La página actual del menú: `aria-current="page"`, que pone la prop `current` de NavItem. */
export const PaginaActual = meta.story({
  name: 'Página actual',
  args: {
    principal: (
      <>
        <NavItem href="#inicio">Inicio</NavItem>
        <NavItem href="#tienda" current>
          Tienda
        </NavItem>
        <NavItem href="#dudas">Dudas</NavItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Tienda');
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    // El primer Tab es el enlace de salto; el segundo, el logo.
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Autiblog - Ir a la página de inicio' })).toHaveFocus();
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

const ORDEN = [
  ['link', 'Saltar a contenido principal'],
  ['link', 'Autiblog - Ir a la página de inicio'],
  ['link', 'Inicio'],
  ['link', 'Tienda'],
  ['link', 'Dudas'],
  ['link', 'Carrito de compras (0 productos)'],
  ['button', 'Buscador'],
  ['link', 'Suscríbete'],
] as const;

/** Tab recorre la cabecera en el orden del DOM, que es el visual. */
export const TecladoTab = meta.story({
  name: 'Teclado: Tab',
  play: async ({ canvas, userEvent }) => {
    for (const [role, name] of ORDEN) {
      await userEvent.tab();
      await expect(canvas.getByRole(role, { name })).toHaveFocus();
    }
  },
});

/**
 * El orden que se ve es el que recorre el teclado: cada elemento está a la derecha del anterior o en
 * una línea más abajo. El enlace de salto no cuenta: flota por encima de la barra.
 */
export const OrdenVisual = meta.story({
  name: 'Orden visual',
  play: async ({ canvas }) => {
    const cajas = ORDEN.slice(1).map(([role, name]) => canvas.getByRole(role, { name }).getBoundingClientRect());
    for (const [i, caja] of cajas.entries()) {
      if (i === 0) continue;
      const anterior = cajas[i - 1];
      const aLaDerecha = Math.round(caja.left) >= Math.round(anterior.right);
      const masAbajo = Math.round(caja.top) >= Math.round(anterior.bottom);
      await expect(aLaDerecha || masAbajo, `«${ORDEN[i + 1][1]}» va después de «${ORDEN[i][1]}»`).toBe(true);
    }
  },
});

export const TecladoShiftTab = meta.story({
  name: 'Teclado: Shift+Tab',
  play: async ({ canvas, userEvent }) => {
    // Hasta el final de la cabecera y vuelta atrás, elemento a elemento, hasta el salto.
    for (let i = 0; i < ORDEN.length; i++) await userEvent.tab();
    for (const [role, name] of [...ORDEN].reverse().slice(1)) {
      await userEvent.tab({ shift: true });
      await expect(canvas.getByRole(role, { name })).toHaveFocus();
    }
  },
});

/** Enter en el enlace de salto lleva el foco al `<main>`, sin pasar por la cabecera. */
export const TecladoSalto = meta.story({
  name: 'Teclado: Enter en el salto',
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Saltar a contenido principal' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('main')).toHaveFocus();
  },
});

/** Buscar es un botón: Enter y Espacio abren y cierran el panel, Escape lo cierra, y aria-expanded lo dice. */
export const TecladoBuscar = meta.story({
  name: 'Teclado: Enter, Espacio y Escape en Buscar',
  play: async ({ canvas, userEvent }) => {
    const buscar = canvas.getByRole('button', { name: 'Buscador' });
    await expect(buscar).toHaveAttribute('aria-expanded', 'false');
    // Salto, logo, Inicio, Tienda, Dudas, Carrito y Buscar.
    for (let i = 0; i < 7; i++) await userEvent.tab();
    await expect(buscar).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(buscar).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('Panel de búsqueda')).toBeVisible();
    await userEvent.keyboard('{ }');
    await expect(buscar).toHaveAttribute('aria-expanded', 'false');
    await expect(buscar).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(buscar).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(buscar).toHaveAttribute('aria-expanded', 'false');
    await expect(buscar).toHaveFocus();
  },
});

// ── Contraste (WCAG 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Área táctil (WCAG 2.5.8): cada elemento pulsable mide al menos sizes/target/min ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  play: async ({ canvas, userEvent }) => {
    const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sizes-target-min'));
    // El salto solo tiene tamaño cuando está visible.
    await userEvent.tab();
    const pulsables = [...canvas.getAllByRole('link'), ...canvas.getAllByRole('button')];
    for (const elemento of pulsables) {
      const caja = elemento.getBoundingClientRect();
      await expect(caja.height).toBeGreaterThanOrEqual(minimo);
      await expect(caja.width).toBeGreaterThanOrEqual(minimo);
    }
  },
});

// ── Reflujo: en un ancho estrecho los grupos saltan de línea y nada se corta ──

export const Reflujo = meta.story({
  args: { style: { inlineSize: 'var(--size-200)' } },
  play: async ({ canvas }) => {
    const cabecera = canvas.getByRole('banner');
    await expect(cabecera.scrollWidth).toBeLessThanOrEqual(cabecera.clientWidth);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorLectura = meta.story({
  name: 'Lector: orden de lectura',
  play: async () => {
    const lector = await iniciarLector();
    // El nombre de la navegación y la posición de cada opción en su lista.
    await lector.leerTodo();
    await lector.esperarAnuncio(
      'cabecera',
      'Saltar a contenido principal, enlace',
      'Autiblog - Ir a la página de inicio, enlace',
      'Principal, navegación',
      'lista',
      'elemento de lista, 1 de 3',
      'Inicio, enlace',
      'elemento de lista, 2 de 3',
      'Tienda, enlace',
      'elemento de lista, 3 de 3',
      'Dudas, enlace',
      'fin de lista',
      'lista',
      'elemento de lista, 1 de 3',
      'Carrito de compras (0 productos), enlace',
      'elemento de lista, 2 de 3',
      'Buscador, botón, contraído',
      'elemento de lista, 3 de 3',
      'Suscríbete, enlace',
      'fin de lista',
      'Principal, fin de navegación',
      'fin de cabecera',
      'principal',
      'Contenido principal de la página.',
      'fin de principal',
    );
  },
});

export const LectorSalto = meta.story({
  name: 'Lector: enlace de salto',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Saltar a contenido principal, enlace');
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Autiblog - Ir a la página de inicio, enlace');
  },
});

export const LectorBuscar = meta.story({
  name: 'Lector: abrir y cerrar el buscador',
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    const buscar = canvas.getByRole('button', { name: 'Buscador' });
    while (document.activeElement !== buscar) await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Buscador, botón, contraído');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Buscador, botón, expandido');
    // El panel se lee justo después del botón que lo abre.
    await lector.leerSiguiente();
    await lector.esperarAnuncio('Panel de búsqueda');
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Buscador, botón, contraído');
  },
});

export const LectorPaginaActual = PaginaActual.extend({
  name: 'Lector: página actual',
  play: async ({ canvas, userEvent }) => {
    const lector = await iniciarLector();
    const actual = canvas.getByRole('link', { name: 'Tienda' });
    while (document.activeElement !== actual) await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Tienda, enlace, página actual');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    for (const anuncio of [
      'Suscríbete, enlace',
      'Buscador, botón, contraído',
      'Carrito de compras (0 productos), enlace',
      'Dudas, enlace',
      'Tienda, enlace',
      'Inicio, enlace',
      'Autiblog - Ir a la página de inicio, enlace',
      'Saltar a contenido principal, enlace',
    ]) {
      await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
      await lector.esperarAnuncio(anuncio);
    }
  },
});

import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo, medida } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { cajas, simularHover } from '../../docs/hover';
import { AVISO_PESTANA_NUEVA, Link } from './Link';
import { contraste } from './Link.contraste';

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

/** Icono de enlace externo: una flecha que sale de una caja. Hereda el color del enlace. */
const Externo = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false">
    <path
      d="M14 4H20V10M20 4L11 13M18 14V19C18 19.5523 17.5523 20 17 20H5C4.44772 20 4 19.5523 4 19V7C4 6.44772 4.44772 6 5 6H10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Las cuatro variantes con aspecto de botón, para comprobar lo que todas tienen que cumplir. */
const Variantes = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sizes-spacing-24)' }}>
    <Link href="#suscripcion" type="Primary" icon={<Externo />}>
      Suscríbete
    </Link>
    <Link href="#planes" type="Secondary" icon={<Externo />}>
      Compara los planes
    </Link>
    <Link href="#articulos" type="Ghost" icon={<Externo />}>
      Todos los artículos
    </Link>
    <Link href="#carrito" type="Icon" icon={<Carrito />} aria-label="Ver el carrito" />
  </div>
);

const meta = preview.meta({
  component: Link,
  args: {
    href: '#suscripcion',
    // Las historias no navegan: así el lienzo no cambia de página al pulsar.
    onClick: fn((evento: MouseEvent<HTMLAnchorElement>) => evento.preventDefault()),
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
  args: { type: 'Ghost', children: 'Suscríbete' },
});

export const Icon = meta.story({
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Ver el carrito' },
  play: async ({ canvas }) => {
    // El nombre accesible sale de aria-label: el icono está oculto.
    await expect(canvas.getByRole('link', { name: 'Ver el carrito' })).toHaveAttribute('href', '#carrito');
  },
});

/** Dentro de un párrafo. Va en negrita (estilo de texto `Link button`) con una línea inferior de 2, y está exento del área táctil mínima. */
export const EnLinea = meta.story({
  name: 'En línea',
  args: { type: 'En línea', href: '#guia', children: 'la guía de diseño accesible' },
  decorators: [
    (Story) => (
      <p className="body-xs">
        Antes de empezar, lee <Story /> para conocer los principios del curso.
      </p>
    ),
  ],
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'la guía de diseño accesible' });
    // No depende solo del color (WCAG 1.4.1): negrita y línea inferior de sizes/borders/2.
    const estilo = getComputedStyle(enlace);
    const raiz = getComputedStyle(document.documentElement);
    await expect(estilo.fontWeight).toBe(raiz.getPropertyValue('--type-font-weight-bold').trim());
    await expect(parseFloat(estilo.borderBottomWidth)).toBe(
      parseFloat(raiz.getPropertyValue('--sizes-borders-2')),
    );
  },
});

/** Propiedad `Show icon` de Figma, en un enlace que abre otra pestaña. */
export const PestanaNueva = meta.story({
  name: 'Pestaña nueva',
  args: {
    type: 'Secondary',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    icon: <Externo />,
    children: 'Guía APG de la W3C',
  },
  play: async ({ canvas }) => {
    // El aviso forma parte del nombre accesible, que empieza por el texto visible (WCAG 2.5.3).
    const enlace = canvas.getByRole('link', { name: `Guía APG de la W3C ${AVISO_PESTANA_NUEVA}` });
    await expect(enlace).toHaveAttribute('rel', 'noopener noreferrer');
  },
});

/** La página actual en un menú: `aria-current="page"`. */
export const PaginaActual = meta.story({
  name: 'Página actual',
  args: { type: 'Ghost', href: '#tienda', 'aria-current': 'page', children: 'Tienda' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Tienda', current: 'page' })).toBeVisible();
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

export const Focus = meta.story({
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Suscríbete' });
    await expect(enlace).toHaveFocus();
    await comprobarAnillo(enlace, '::after');
  },
});

export const FocusEnLinea = meta.story({
  name: 'Focus en línea',
  args: { type: 'En línea', href: '#guia', children: 'la guía de diseño accesible' },
  decorators: EnLinea.input.decorators,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'la guía de diseño accesible' });
    await expect(enlace).toHaveFocus();
    await comprobarAnillo(enlace, 'outline');
  },
});

// ── Hover: ni el tamaño ni las separaciones cambian, tampoco con el foco a la vez ──

export const HoverSinSaltos = meta.story({
  name: 'Hover: sin cambios de tamaño',
  render: () => <Variantes />,
  play: async ({ canvas, userEvent }) => {
    for (const enlace of canvas.getAllByRole('link')) {
      await userEvent.tab();
      await expect(enlace).toHaveFocus();
      await comprobarAnillo(enlace, '::after');
      const antes = cajas(enlace);
      const { backgroundColor: fondo, boxShadow: sombra } = getComputedStyle(enlace);

      const quitarHover = simularHover(enlace);
      const linea = getComputedStyle(enlace, '::before');
      // El Hover se ve de verdad: sin esto, la prueba pasaría aunque no se aplicara.
      if (enlace.dataset.type === 'Primary') {
        await expect(getComputedStyle(enlace).backgroundColor).not.toBe(fondo);
        await expect(getComputedStyle(enlace).boxShadow).not.toBe(sombra);
      } else {
        await expect(linea.display).toBe('block');
        await expect(parseFloat(linea.borderBottomWidth)).toBe(
          medida(enlace.dataset.type === 'Secondary' ? '--sizes-borders-2' : '--sizes-borders-4'),
        );
      }
      await expect(cajas(enlace)).toEqual(antes);
      await comprobarAnillo(enlace, '::after');
      quitarHover();
    }
  },
});

/** En un párrafo, la línea engorda hacia abajo, pero ni el texto ni el párrafo se mueven. */
export const HoverEnLinea = meta.story({
  name: 'Hover en línea: el texto no se mueve',
  args: { type: 'En línea', href: '#guia', children: 'la guía de diseño accesible' },
  decorators: EnLinea.input.decorators,
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'la guía de diseño accesible' });
    const parrafo = enlace.closest('p')!;
    const sitio = () => [parrafo, enlace.querySelector('span')!].map((parte) => parte.getBoundingClientRect().toJSON());
    const antes = sitio();
    const quitarHover = simularHover(enlace);
    await expect(parseFloat(getComputedStyle(enlace).borderBottomWidth)).toBe(medida('--sizes-borders-4'));
    await expect(sitio()).toEqual(antes);
    quitarHover();
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Suscríbete' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    // Enter sigue el enlace (aquí la navegación se cancela en onClick).
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Suscríbete' });
    await expect(enlace).toHaveFocus();
    await userEvent.keyboard('{ }');
    // Espacio no sigue el enlace: es nativo y desplaza la página.
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// ── Contraste (WCAG 1.4.3 y 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  args: { type: 'Primary', children: 'Suscríbete' },
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Área táctil (WCAG 2.5.8): las variantes con aspecto de botón, medidas contra el token ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  render: () => <Variantes />,
  play: async ({ canvas }) => {
    const minimo = medida('--sizes-target-min');
    for (const enlace of canvas.getAllByRole('link')) {
      const caja = enlace.getBoundingClientRect();
      await expect(caja.height).toBeGreaterThanOrEqual(minimo);
      await expect(caja.width).toBeGreaterThanOrEqual(minimo);
    }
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
    const enlace = canvas.getByRole('link', {
      name: 'Suscríbete al boletín mensual de Autiblog sobre diseño accesible',
    });
    // Cabe en su hueco y ocupa varias líneas.
    await expect(enlace.offsetWidth).toBeLessThanOrEqual(enlace.parentElement!.clientWidth);
    await expect(enlace.scrollWidth).toBeLessThanOrEqual(enlace.clientWidth);
    const texto = enlace.querySelector('.ab-link__text')!;
    await expect(texto.getBoundingClientRect().height).toBeGreaterThan(
      parseFloat(getComputedStyle(texto).lineHeight),
    );
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorNombreYRol = meta.story({
  name: 'Lector: nombre y rol',
  args: { type: 'Primary', children: 'Suscríbete' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Suscríbete, enlace');
  },
});

export const LectorPestanaNueva = meta.story({
  name: 'Lector: pestaña nueva',
  args: {
    type: 'Secondary',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    icon: <Externo />,
    children: 'Guía APG de la W3C',
  },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Guía APG de la W3C (se abre en una pestaña nueva), enlace');
  },
});

export const LectorPaginaActual = meta.story({
  name: 'Lector: página actual',
  args: { type: 'Ghost', href: '#tienda', 'aria-current': 'page', children: 'Tienda' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Tienda, enlace, página actual');
  },
});

export const LectorIcono = meta.story({
  name: 'Lector: solo icono',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Ver el carrito' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Ver el carrito, enlace');
  },
});

export const LectorEnLinea = meta.story({
  name: 'Lector: dentro de un párrafo',
  args: { type: 'En línea', href: '#guia', children: 'la guía de diseño accesible' },
  decorators: [
    (Story) => (
      <p className="body-xs">
        Antes de empezar, lee <Story /> para conocer los principios del curso.
      </p>
    ),
  ],
  play: async () => {
    const lector = await iniciarLector();
    // El enlace se lee en su sitio, sin cortar el sentido de la frase.
    await lector.leerTodo();
    await lector.esperarAnuncio(
      'Antes de empezar, lee',
      'la guía de diseño accesible, enlace',
      'para conocer los principios del curso.',
    );
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  args: { type: 'Primary', children: 'Suscríbete' },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio('Suscríbete, enlace');
  },
});

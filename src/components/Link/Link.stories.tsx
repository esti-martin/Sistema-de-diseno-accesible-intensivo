import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { color, comprobarAnillo, medida } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { cajas, simularHover, simularVisited } from '../../docs/hover';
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

/** Las cuatro variantes con aspecto de botón, para comprobar lo que todas tienen que cumplir. */
const Variantes = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sizes-spacing-24)' }}>
    <Link href="https://www.w3.org/WAI/ARIA/apg/" target="_blank" type="Primary">
      Guía APG de la W3C
    </Link>
    <Link href="https://www.w3.org/TR/WCAG22/" target="_blank" type="Secondary">
      Criterios WCAG 2.2
    </Link>
    <Link href="https://www.w3.org/WAI/" target="_blank" type="Ghost">
      Iniciativa WAI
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

/** Dentro de un párrafo. Toma el tamaño del texto que lo rodea. Va en negrita con una línea inferior de 2, y está exento del área táctil mínima. */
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

/** Un enlace externo lleva siempre texto, el icono `External-link` y el aviso oculto: los pone la componente. */
export const PestanaNueva = meta.story({
  name: 'Pestaña nueva',
  args: {
    type: 'Secondary',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    children: 'Guía APG de la W3C',
  },
  play: async ({ canvas }) => {
    // El aviso forma parte del nombre accesible, que empieza por el texto visible (WCAG 2.5.3).
    const enlace = canvas.getByRole('link', { name: `Guía APG de la W3C ${AVISO_PESTANA_NUEVA}` });
    await expect(enlace).toHaveAttribute('target', '_blank');
    await expect(enlace).toHaveAttribute('rel', 'noopener noreferrer');
    // El icono de enlace externo se ve y no se anuncia.
    const icono = enlace.querySelector('.ab-link__icon')!;
    await expect(icono).toBeVisible();
    await expect(icono).toHaveAttribute('aria-hidden', 'true');
  },
});

export const PestanaNuevaEnLinea = meta.story({
  name: 'Pestaña nueva en línea',
  args: {
    type: 'En línea',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    children: 'la guía APG de la W3C',
  },
  decorators: EnLinea.input.decorators,
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: `la guía APG de la W3C ${AVISO_PESTANA_NUEVA}` });
    const icono = enlace.querySelector('.ab-link__icon')!;
    await expect(icono).toBeVisible();
    // El icono se apoya encima de la línea inferior: no la pisa.
    const linea = enlace.getBoundingClientRect().bottom - medida('--sizes-borders-2');
    await expect(Math.floor(icono.getBoundingClientRect().bottom)).toBeLessThanOrEqual(Math.ceil(linea));
  },
});

/** Propiedad `Show icon` de Figma: un icono decorativo en un enlace que no es externo. */
export const ConIcono = meta.story({
  name: 'Con icono',
  args: { type: 'Secondary', href: '#carrito', icon: <Carrito />, children: 'Ver el carrito' },
});

/** Solo En línea. Se ve como visitado sin tener que visitarlo: repite las reglas `:visited` reales de la componente. */
export const Visited = meta.story({
  args: {
    type: 'En línea',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    children: 'la guía APG de la W3C',
  },
  decorators: [
    (Story) => (
      <p className="body-xs" ref={(parrafo) => simularVisited(parrafo!.querySelector('a')!)}>
        Antes de empezar, lee <Story /> para conocer los principios del curso.
      </p>
    ),
  ],
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: `la guía APG de la W3C ${AVISO_PESTANA_NUEVA}` });
    const estilo = getComputedStyle(enlace);
    await expect(estilo.color).toBe(color('--color-text-link-visited'));
    await expect(estilo.borderBottomColor).toBe(color('--color-borders-default-secondary'));
    await expect(getComputedStyle(enlace.querySelector('.ab-link__icon')!).color).toBe(color('--color-icons-default-secondary'));
    // No depende solo del color (WCAG 1.4.1): la línea sigue ahí, con el mismo grosor.
    await expect(parseFloat(estilo.borderBottomWidth)).toBe(medida('--sizes-borders-2'));
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

export const Focus = meta.story({
  args: { children: 'Suscríbete' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Suscríbete' });
    await expect(enlace).toHaveFocus();
    await comprobarAnillo(enlace, '::after');
    await expect(parseFloat(getComputedStyle(enlace, '::after').borderTopLeftRadius)).toBe(medida('--sizes-radius-8'));
    // Recibir el foco no sigue el enlace (WCAG 3.2.1).
    await expect(args.onClick).not.toHaveBeenCalled();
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

/** El anillo de En línea no cambia con el puntero encima y rodea el texto aunque ocupe varias líneas. */
export const FocusEnLineaVariasLineas = meta.story({
  name: 'Focus en línea: varias líneas y Hover',
  args: { type: 'En línea', href: '#guia', children: 'la guía de diseño accesible de Autiblog' },
  decorators: [
    (Story) => (
      <p className="body-xs" style={{ inlineSize: 'var(--size-200)' }}>
        Antes de empezar, lee <Story /> para conocer los principios del curso.
      </p>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'la guía de diseño accesible de Autiblog' });
    await expect(enlace).toHaveFocus();
    // Un trozo por línea: el contorno sigue a cada uno porque el enlace es parte del texto.
    await expect(enlace.getClientRects().length).toBeGreaterThan(1);
    await expect(getComputedStyle(enlace).display).toBe('inline');
    await comprobarAnillo(enlace, 'outline');
    const quitarHover = simularHover(enlace);
    await expect(parseFloat(getComputedStyle(enlace).borderBottomWidth)).toBe(medida('--sizes-borders-4'));
    await comprobarAnillo(enlace, 'outline');
    quitarHover();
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

// ── Reflujo (WCAG 1.4.10): el aviso oculto no ensancha la página, caiga donde caiga el enlace ──

export const ReflujoPestanaNueva = meta.story({
  name: 'Reflujo: pestaña nueva en línea',
  render: () => (
    <div data-testid="hueco" style={{ inlineSize: 'var(--size-260)', overflow: 'auto' }}>
      {['Lee', 'Antes de empezar, lee', 'Antes de empezar el curso, lee', 'Antes de empezar el curso completo, lee'].map(
        (inicio) => (
          <p key={inicio} className="body-xs">
            {inicio}{' '}
            <Link type="En línea" href="https://www.w3.org/WAI/ARIA/apg/" target="_blank">
              la guía APG
            </Link>{' '}
            de la W3C.
          </p>
        ),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const hueco = canvas.getByTestId('hueco');
    await expect(hueco.scrollWidth).toBeLessThanOrEqual(hueco.clientWidth);
  },
});

/** Una palabra que no cabe, como un correo, se parte en vez de salirse de la pantalla. */
export const ReflujoPalabraLarga = meta.story({
  name: 'Reflujo: palabra larga en línea',
  args: {
    type: 'En línea',
    href: 'mailto:suscripciones.y.colaboraciones@autiblog.example',
    children: 'suscripciones.y.colaboraciones@autiblog.example',
  },
  decorators: [
    (Story) => (
      <div data-testid="hueco" style={{ inlineSize: 'var(--size-260)', overflow: 'auto' }}>
        <p className="body-xs">
          Escríbenos a <Story /> y te respondemos.
        </p>
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const hueco = canvas.getByTestId('hueco');
    await expect(hueco.scrollWidth).toBeLessThanOrEqual(hueco.clientWidth);
  },
});

// ── Tamaño: En línea toma el del párrafo; el icono de externo no cambia ──

const PARRAFOS = ['body-xxs', 'body-xs', 'body-s', 'body-m', 'body-l', 'body-xl'];

export const EnLineaTamanos = meta.story({
  name: 'En línea: tamaño del párrafo',
  render: () => (
    <>
      {PARRAFOS.map((estilo) => (
        <p key={estilo} className={estilo}>
          Antes de empezar, lee{' '}
          <Link type="En línea" href="https://www.w3.org/WAI/ARIA/apg/" target="_blank">
            la guía APG
          </Link>
          .
        </p>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const enlaces = canvas.getAllByRole('link');
    await expect(enlaces).toHaveLength(PARRAFOS.length);
    for (const [i, enlace] of enlaces.entries()) {
      const propio = getComputedStyle(enlace);
      const parrafo = getComputedStyle(enlace.closest('p')!);
      await expect(parseFloat(propio.fontSize)).toBe(medida(`--sizes-type-font-size-${PARRAFOS[i]}`));
      await expect(propio.lineHeight).toBe(parrafo.lineHeight);
      await expect(propio.fontFamily).toBe(parrafo.fontFamily);
      await expect(parseFloat(propio.fontWeight)).toBe(medida('--type-font-weight-bold'));
      const icono = enlace.querySelector('svg')!.getBoundingClientRect();
      await expect([icono.width, icono.height]).toEqual([medida('--size-24'), medida('--size-24')]);
    }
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
    children: 'Guía APG de la W3C',
  },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Guía APG de la W3C (se abre en una pestaña nueva), enlace');
  },
});

/** Un `aria-label` sustituye al texto del enlace: el aviso se tiene que oír igual. */
export const LectorPestanaNuevaConAriaLabel = meta.story({
  name: 'Lector: pestaña nueva con aria-label',
  args: {
    type: 'Secondary',
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    target: '_blank',
    'aria-label': 'Guía APG de la W3C, en inglés',
    children: 'Guía APG de la W3C',
  },
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Guía APG de la W3C, en inglés (se abre en una pestaña nueva), enlace');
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

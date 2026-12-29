import type { ComponentProps } from 'react';
import { expect } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { SkipToContent } from './SkipToContent';
import { contraste } from './SkipToContent.contraste';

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

// ── Foco: se llega con el teclado y aparece flotando por encima de la cabecera, que no se mueve ──

export const Focus = meta.story({
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    const cabecera = canvas.getByRole('banner');
    const antes = cabecera.getBoundingClientRect().top;
    await userEvent.tab();
    await expect(salto).toHaveFocus();
    await expect(getComputedStyle(salto).clipPath).toBe('none');
    await expect(salto).toBeVisible();
    await comprobarAnillo(salto, 'outline');
    // La cabecera no se mueve, y el enlace queda por delante de ella.
    await expect(cabecera.getBoundingClientRect().top).toBe(antes);
    const caja = salto.getBoundingClientRect();
    const delante = document.elementFromPoint(caja.left + caja.width / 2, caja.top + caja.height / 2);
    await expect(salto.contains(delante)).toBe(true);
  },
});

/** Con una cabecera fija arriba, que va por delante del contenido, el enlace también se ve entero (WCAG 2.4.11). */
export const FocusCabeceraFija = meta.story({
  name: 'Focus con cabecera fija',
  render: (args) => (
    <>
      <SkipToContent {...args} />
      <header className="body-s" style={{ position: 'sticky', insetBlockStart: 0, zIndex: 100 }}>
        <a href="#inicio">Inicio</a>
      </header>
      <main id="contenido-principal" className="body-s">
        Contenido principal de la página.
      </main>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    const cabecera = canvas.getByRole('banner').getBoundingClientRect();
    const caja = salto.getBoundingClientRect();
    // Un punto donde coinciden los dos: delante está el enlace.
    const y = (Math.max(caja.top, cabecera.top) + Math.min(caja.bottom, cabecera.bottom)) / 2;
    await expect(y).toBeLessThan(cabecera.bottom);
    await expect(salto.contains(document.elementFromPoint(caja.left + caja.width / 2, y))).toBe(true);
  },
});

/** Con el puntero encima se mantiene igual. */
export const FocusHover = meta.story({
  name: 'Focus con el puntero encima',
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    const salto = canvas.getByRole('link', { name: NOMBRE });
    const aspecto = () => {
      const { backgroundColor, color, outline, textDecorationLine } = getComputedStyle(salto);
      const { width, height } = salto.getBoundingClientRect();
      return { backgroundColor, color, outline, textDecorationLine, width, height };
    };
    await userEvent.tab();
    const antes = aspecto();
    await userEvent.hover(salto);
    await expect(aspecto()).toEqual(antes);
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

/** Más alta que la pantalla: el contenido empieza fuera de la vista y tiene un enlace dentro. */
const PaginaLarga = (args: ComponentProps<typeof SkipToContent>) => (
  <>
    <SkipToContent {...args} />
    <header className="body-s" style={{ minBlockSize: 'var(--sizes-layout-max-width)' }}>
      <a href="#inicio">Inicio</a>
    </header>
    <main id="contenido-principal" className="body-s" style={{ minBlockSize: 'var(--sizes-layout-max-width)' }}>
      <a href="#articulo">Leer el artículo</a>
    </main>
  </>
);

/** Tras el salto la página baja hasta el <main>, y el siguiente Tab sigue desde ahí: no vuelve a la cabecera. */
export const TecladoTrasElSalto = meta.story({
  name: 'Teclado: Tab después del salto',
  render: PaginaLarga,
  play: async ({ canvas, userEvent }) => {
    const principal = canvas.getByRole('main');
    await expect(principal.getBoundingClientRect().top).toBeGreaterThan(window.innerHeight);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    // El contenido queda arriba del todo.
    await expect(Math.abs(principal.getBoundingClientRect().top)).toBeLessThan(1);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Leer el artículo' })).toHaveFocus();
  },
});

/** Espacio no activa el enlace: el foco se queda en él. */
export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  render: Pagina,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('link', { name: NOMBRE })).toHaveFocus();
    await expect(canvas.getByRole('main')).not.toHaveAttribute('tabindex');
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

// ── Contraste (WCAG 1.4.3 y 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  args: { visible: true },
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Reflujo (WCAG 1.4.10): donde el texto no cabe en una línea, salta y no se corta ──

export const Reflujo = meta.story({
  args: { visible: true },
  render: (args) => (
    <div data-testid="estrecho" style={{ inlineSize: 'var(--size-200)' }}>
      <SkipToContent {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const estrecho = canvas.getByTestId('estrecho');
    const texto = canvas.getByText(NOMBRE);
    // Más de una línea, y dentro del ancho disponible.
    await expect(texto.getBoundingClientRect().height).toBeGreaterThan(parseFloat(getComputedStyle(texto).lineHeight));
    await expect(estrecho.scrollWidth).toBeLessThanOrEqual(estrecho.clientWidth);
  },
});

// ── Página traducida: el navegador cambia el texto por otro más largo y el enlace no ensancha la página ──

export const TextoTraducido = meta.story({
  name: 'Texto traducido',
  render: (args) => (
    <div data-testid="estrecho" style={{ position: 'relative', inlineSize: 'var(--size-200)' }}>
      <SkipToContent {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const estrecho = canvas.getByTestId('estrecho');
    const texto = canvas.getByText(NOMBRE);
    // Lo mismo que hace el traductor del navegador: cambia el texto en la propia página.
    texto.textContent = 'Zum Hauptinhalt dieser Seite springen und die Navigation überspringen';
    await expect(estrecho.scrollWidth).toBeLessThanOrEqual(estrecho.clientWidth);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /^Zum Hauptinhalt/ })).toHaveFocus();
    await expect(estrecho.scrollWidth).toBeLessThanOrEqual(estrecho.clientWidth);
    texto.textContent = NOMBRE;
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

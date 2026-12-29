import type { MouseEvent } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarContraste } from '../../docs/contraste';
import { Logo } from './Logo';
import { contraste } from './Logo.contraste';

const NOMBRE = 'Autiblog - Ir a la página de inicio';

const meta = preview.meta({
  component: Logo,
  args: {
    href: '#inicio',
    'aria-label': NOMBRE,
    // Las historias no navegan: así el lienzo no cambia de página al pulsar.
    onClick: fn((evento: MouseEvent<HTMLAnchorElement>) => evento.preventDefault()),
  },
  argTypes: {
    children: { control: false },
  },
});

/** Status=Default: un enlace a la página de inicio con la imagen de la marca. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    // El nombre sale de aria-label y empieza por la marca que se ve (WCAG 2.5.3).
    const enlace = canvas.getByRole('link', { name: NOMBRE });
    await expect(enlace).toHaveAttribute('href', '#inicio');
    // La imagen es decorativa: no añade un segundo nombre. Lleva las dos protecciones de la ficha.
    await expect(canvas.queryByRole('img')).toBeNull();
    const imagen = enlace.querySelector('img');
    await expect(imagen).toHaveAttribute('alt', '');
    await expect(imagen?.closest('[aria-hidden="true"]')).not.toBeNull();
  },
});

/** Sin `href`, el logo lleva a la página de inicio. */
export const DestinoPorDefecto = meta.story({
  name: 'Destino por defecto',
  args: { href: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: NOMBRE })).toHaveAttribute('href', '/');
  },
});

/** Cabecera y pie: los dos logotipos van al mismo destino, así que llevan el mismo nombre. */
export const CabeceraYPie = meta.story({
  name: 'Cabecera y pie',
  render: (args) => (
    <>
      <header>
        <Logo {...args} />
      </header>
      <footer>
        <Logo {...args} />
      </footer>
    </>
  ),
  play: async ({ canvas }) => {
    const [cabecera, pie, ...resto] = canvas.getAllByRole('link', { name: NOMBRE });
    await expect(resto).toHaveLength(0);
    await expect(pie).toHaveAttribute('href', cabecera.getAttribute('href'));
  },
});

// ── Foco: se llega con el teclado, así se ve el anillo :focus-visible ──

/** El valor en píxeles de un token de medida. */
const medida = (token: string) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token));

/** El color de un token, como lo da el navegador, para compararlo con lo que se pinta. */
const colorDeToken = (token: string) => {
  const muestra = document.createElement('div');
  muestra.style.color = `var(${token})`;
  document.body.append(muestra);
  const { color } = getComputedStyle(muestra);
  muestra.remove();
  return color;
};

/** Status=Focus: anillo de sizes/borders/2 dentro del componente, a sizes/spacing/2 de la imagen. */
export const Focus = meta.story({
  play: async ({ canvas, userEvent }) => {
    const enlace = canvas.getByRole('link', { name: NOMBRE });
    const antes = enlace.getBoundingClientRect();
    await userEvent.tab();
    await expect(enlace).toHaveFocus();
    const estilo = getComputedStyle(enlace);
    await expect(estilo.outlineStyle).toBe('solid');
    await expect(parseFloat(estilo.outlineWidth)).toBe(medida('--sizes-borders-2'));
    await expect(estilo.outlineColor).toBe(colorDeToken('--color-borders-button-on-button-focus'));
    // El anillo no mueve nada: la caja mide lo mismo con foco y sin él.
    const despues = enlace.getBoundingClientRect();
    await expect(despues.width).toBe(antes.width);
    await expect(despues.height).toBe(antes.height);
    // El anillo no sale del componente y queda a sizes/spacing/2 de la imagen por los cuatro lados.
    const desplazamiento = parseFloat(estilo.outlineOffset);
    await expect(desplazamiento + parseFloat(estilo.outlineWidth)).toBeLessThanOrEqual(0);
    const imagen = enlace.querySelector('img')!.getBoundingClientRect();
    const separaciones = [
      imagen.top - despues.top,
      despues.right - imagen.right,
      despues.bottom - imagen.bottom,
      imagen.left - despues.left,
    ].map((hueco) => hueco + desplazamiento);
    for (const separacion of separaciones) {
      await expect(separacion).toBeCloseTo(medida('--sizes-spacing-2'));
    }
  },
});

// ── Teclado: una historia por fila de la tabla del contrato ──

export const TecladoShiftTab = meta.story({
  name: 'Teclado: Shift+Tab',
  play: async ({ canvas, userEvent }) => {
    const enlace = canvas.getByRole('link', { name: NOMBRE });
    await userEvent.tab();
    await expect(enlace).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(enlace).not.toHaveFocus();
  },
});

export const TecladoEnter = meta.story({
  name: 'Teclado: Enter',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: NOMBRE })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    // Enter sigue el enlace (aquí la navegación se cancela en onClick).
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const TecladoEspacio = meta.story({
  name: 'Teclado: Espacio',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: NOMBRE })).toHaveFocus();
    // El teclado de las pruebas es simulado y no mueve la página: se comprueba que el logo no
    // cancela la tecla, que es lo único que impediría al navegador desplazarla.
    const alPulsar = fn((evento: KeyboardEvent) => evento.defaultPrevented);
    window.addEventListener('keydown', alPulsar);
    await userEvent.keyboard('{ }');
    window.removeEventListener('keydown', alPulsar);
    await expect(alPulsar).toHaveBeenCalledOnce();
    await expect(alPulsar).toHaveReturnedWith(false);
    // Espacio no sigue un enlace.
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// ── Contraste (WCAG 1.4.11): falla si un token baja del mínimo ──

export const Contraste = meta.story({
  play: async () => {
    await comprobarContraste(contraste);
  },
});

// ── Área táctil (WCAG 2.5.8): medida contra el token ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: NOMBRE });
    const minimo = medida('--sizes-target-min');
    const caja = enlace.getBoundingClientRect();
    await expect(caja.height).toBeGreaterThanOrEqual(minimo);
    await expect(caja.width).toBeGreaterThanOrEqual(minimo);
    // La imagen, que es la parte que se ve, mide sizes/target/min de alto.
    const imagen = enlace.querySelector('img');
    await expect(imagen?.getBoundingClientRect().height).toBe(minimo);
  },
});

// ── Lector de pantalla: lo que se anuncia (pestaña «Lector de pantalla») ──

export const LectorNombre = meta.story({
  name: 'Lector: nombre y rol',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    // La imagen es decorativa: el nombre se oye una sola vez.
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Autiblog - Ir a la página de inicio, enlace');
    await lector.leerTodo();
    await lector.esperarAnuncio('Autiblog - Ir a la página de inicio, enlace');
  },
});

export const LectorHaciaAtras = meta.story({
  name: 'Lector: hacia atrás',
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Shift+Tab', () => userEvent.tab({ shift: true }));
    await lector.esperarAnuncio(`${NOMBRE}, enlace`);
  },
});

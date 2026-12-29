import { useState } from 'react';
import type { KeyboardEventHandler } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { color, comprobarAnillo, medida } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { cajas, simularHover } from '../../docs/hover';
import { v } from '../../tokens/tokens';
import { Link } from '../Link';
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

/** Un NavItem de texto sin `href`: despliega una lista de enlaces. */
function BotonCursos({ alPulsarTecla }: { alPulsarTecla?: KeyboardEventHandler }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <NavItem
      aria-expanded={abierto}
      aria-controls="panel-cursos"
      onClick={() => setAbierto((valor) => !valor)}
      panel={
        <div id="panel-cursos" hidden={!abierto}>
          <Link type="Ghost" href="#accesibilidad" onKeyDown={alPulsarTecla}>
            Diseño accesible
          </Link>
          <Link type="Ghost" href="#tipografia">
            Tipografía
          </Link>
        </div>
      }
    >
      Cursos
    </NavItem>
  );
}

/** Dónde se pinta la barra: en Text e Icon, en la parte pulsable; en CTA, bajo el texto. */
const conBarra = (enlace: HTMLElement) =>
  enlace.dataset.type === 'CTA' ? enlace.querySelector<HTMLElement>('.ab-nav-item__text')! : enlace;

const colorDeBarra = (enlace: HTMLElement) => getComputedStyle(conBarra(enlace), '::before').backgroundColor;

/** Sin barra, su sitio es transparente, igual que el `<li>`, que no tiene fondo. */
const comprobarSinBarra = (enlace: HTMLElement) =>
  expect(colorDeBarra(enlace)).toBe(getComputedStyle(enlace.closest('li')!).backgroundColor);

/**
 * Regla: la página actual (y Hover en Text e Icon) lleva una barra, no solo otro color (WCAG 1.4.1).
 * Falla si la barra no se ve, no ocupa todo el ancho, no está abajo, o cambia de grosor o de color.
 */
async function comprobarBarra(enlace: HTMLElement, token: string) {
  const parte = conBarra(enlace);
  const barra = getComputedStyle(parte, '::before');
  await expect(barra.content).not.toBe('none');
  await expect(barra.display).not.toBe('none');
  await expect(barra.visibility).toBe('visible');
  await expect(barra.opacity).toBe('1');
  await expect(parseFloat(barra.height)).toBe(medida('--sizes-borders-4'));
  await expect(parseFloat(barra.width)).toBeCloseTo(parte.getBoundingClientRect().width, 0);
  await expect(parseFloat(barra.bottom)).toBe(0);
  await expect(barra.backgroundColor).toBe(color(token));
}

/** El icono es decorativo: un lector de pantalla no llega a él. */
const comprobarIconoOculto = (elemento: HTMLElement) =>
  expect(elemento.querySelector('svg')!.closest('[aria-hidden="true"]')).not.toBeNull();

/** Todos los tipos, en reposo y como página actual, y como botón. */
const Todos = () => (
  <>
    <NavItem href="#inicio">Inicio</NavItem>
    <NavItem href="#tienda" current>
      Tienda
    </NavItem>
    <BotonCursos />
    <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito" />
    <NavItem type="Icon" href="#perfil" icon={<Carrito />} aria-label="Pedidos" current />
    <BotonBuscar />
    <NavItem type="CTA" href="#suscripcion">
      Suscríbete
    </NavItem>
    <NavItem type="CTA" href="#planes" current>
      Planes
    </NavItem>
  </>
);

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
    const enlace = canvas.getByRole('link', { name: 'Carrito' });
    await expect(enlace).toBeVisible();
    await comprobarIconoOculto(enlace);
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
    await comprobarIconoOculto(boton);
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
    const enlace = canvas.getByRole('link', { name: 'Tienda' });
    await expect(enlace).toHaveAttribute('aria-current', 'page');
    await comprobarBarra(enlace, '--color-borders-button-on-button-primary-active');
  },
});

export const IconActive = meta.story({
  name: 'Icon Active',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito', current: true },
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Carrito' });
    await expect(enlace).toHaveAttribute('aria-current', 'page');
    await comprobarBarra(enlace, '--color-borders-button-on-button-primary-active');
  },
});

export const CTAActive = meta.story({
  name: 'CTA Active',
  args: { type: 'CTA', href: '#suscripcion', children: 'Suscríbete', current: true },
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Suscríbete' });
    await expect(enlace).toHaveAttribute('aria-current', 'page');
    await comprobarBarra(enlace, '--color-borders-button-on-button-primary-light');
  },
});

/** Sin `current`, el enlace no lleva `aria-current` (ni siquiera `"false"`). */
export const SinCurrent = meta.story({
  name: 'Sin current',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  play: async ({ canvas }) => {
    const enlace = canvas.getByRole('link', { name: 'Inicio' });
    await expect(enlace).not.toHaveAttribute('aria-current');
    // La barra es la señal de la página actual: en las demás no se ve.
    await comprobarSinBarra(enlace);
  },
});

// ── Hover: el puntero está encima ──

export const Hover = meta.story({
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => (
    <>
      <NavItem href="#inicio">Inicio</NavItem>
      <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito" />
      <BotonCursos />
      <NavItem type="CTA" href="#suscripcion">
        Suscríbete
      </NavItem>
    </>
  ),
  play: async ({ canvas }) => {
    const elementos = [...canvas.getAllByRole('link'), canvas.getByRole('button', { name: 'Cursos' })];
    await expect(elementos).toHaveLength(4);
    for (const elemento of elementos) {
      const antes = cajas(elemento);
      const sombra = getComputedStyle(elemento).boxShadow;
      await comprobarSinBarra(elemento);

      const quitarHover = simularHover(elemento);
      const estilo = getComputedStyle(elemento);
      if (elemento.dataset.type === 'CTA') {
        await expect(estilo.backgroundColor).toBe(color('--color-surface-button-on-button-hover'));
        await expect(estilo.boxShadow).not.toBe('none');
        await expect(estilo.boxShadow).not.toBe(sombra);
        // En CTA, la barra es solo para la página actual.
        await comprobarSinBarra(elemento);
      } else {
        await comprobarBarra(elemento, '--color-borders-button-on-button-secondary-default');
        if (elemento.dataset.type === 'Icon') {
          await expect(getComputedStyle(elemento.querySelector('svg')!).color).toBe(
            color('--color-icons-button-on-button-secondary-default'),
          );
        } else {
          await expect(estilo.color).toBe(color('--color-text-button-on-button-default-colored'));
        }
      }
      // Nada se mueve ni cambia de tamaño.
      await expect(cajas(elemento)).toEqual(antes);
      quitarHover();
    }
  },
});

/** La página actual no cambia con el puntero encima: conserva su barra y su color. */
export const HoverPaginaActual = meta.story({
  name: 'Hover: página actual',
  args: { type: 'Text', href: '#tienda', children: 'Tienda', current: true },
  render: () => (
    <>
      <NavItem href="#tienda" current>
        Tienda
      </NavItem>
      <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito" current />
      <NavItem type="CTA" href="#suscripcion" current>
        Suscríbete
      </NavItem>
    </>
  ),
  play: async ({ canvas }) => {
    const aspecto = (enlace: HTMLElement) => {
      const { color: texto, backgroundColor, boxShadow } = getComputedStyle(enlace);
      const icono = enlace.querySelector('svg');
      return { texto, backgroundColor, boxShadow, icono: icono && getComputedStyle(icono).color, barra: colorDeBarra(enlace) };
    };
    for (const enlace of canvas.getAllByRole('link')) {
      const antes = aspecto(enlace);
      const quitarHover = simularHover(enlace);
      await expect(aspecto(enlace)).toEqual(antes);
      quitarHover();
    }
  },
});

// ── Destino: misma pestaña, salvo que se indique otra cosa ──

export const MismaPestana = meta.story({
  name: 'Misma pestaña',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => (
    <>
      <NavItem href="#inicio">Inicio</NavItem>
      <NavItem type="Icon" href="#carrito" icon={<Carrito />} aria-label="Carrito" />
      <NavItem type="CTA" href="#suscripcion">
        Suscríbete
      </NavItem>
      <NavItem href="#blog" target="_blank">
        Blog (pestaña nueva)
      </NavItem>
    </>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Inicio', 'Carrito', 'Suscríbete']) {
      await expect(canvas.getByRole('link', { name })).not.toHaveAttribute('target');
    }
    // Solo se abre otra pestaña si se pide.
    await expect(canvas.getByRole('link', { name: 'Blog (pestaña nueva)' })).toHaveAttribute('target', '_blank');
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

/** El anillo es solo para el teclado: con el foco que deja el ratón, no se ve. */
export const FocoConRaton = meta.story({
  name: 'Foco con el ratón: sin anillo',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => <Todos />,
  play: async ({ canvas }) => {
    for (const elemento of [...canvas.getAllByRole('link'), ...canvas.getAllByRole('button')]) {
      // Las pruebas no pueden mover el ratón de verdad: se da el foco como lo hace él, sin `:focus-visible`.
      elemento.focus({ focusVisible: false });
      await expect(elemento).toHaveFocus();
      await expect(elemento.matches(':focus-visible')).toBe(false);
      await expect(getComputedStyle(elemento, '::after').display).toBe('none');
      await expect(getComputedStyle(elemento).outlineStyle).toBe('none');
    }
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

export const TecladoEnterDestino = meta.story({
  name: 'Teclado: Enter lleva al destino',
  args: { type: 'Text', href: '#inicio', children: 'Inicio', onClick: fn() },
  play: async ({ canvas, userEvent }) => {
    // Se frena en el último momento, cuando el navegador ya iba a seguir el enlace: así la prueba no sale de la página.
    const destinos: string[] = [];
    const frenar = (event: Event) => {
      const enlace = (event.target as Element).closest('a');
      if (enlace && !event.defaultPrevented) destinos.push(enlace.getAttribute('href')!);
      event.preventDefault();
    };
    window.addEventListener('click', frenar);
    try {
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: 'Inicio' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(destinos).toEqual(['#inicio']);
    } finally {
      window.removeEventListener('click', frenar);
    }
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
    // aria-controls señala el panel, que va justo detrás del botón.
    const panel = canvas.getByText('Panel de búsqueda');
    await expect(boton).toHaveAttribute('aria-controls', panel.id);
    await expect(boton.nextElementSibling).toBe(panel);
    // Cada tecla abre y cierra.
    for (const tecla of ['{Enter}', '{ }']) {
      await userEvent.keyboard(tecla);
      await expect(boton).toHaveAttribute('aria-expanded', 'true');
      await expect(panel).toBeVisible();
      await userEvent.keyboard(tecla);
      await expect(boton).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).not.toBeVisible();
      await expect(boton).toHaveFocus();
    }
  },
});

/** Con el panel abierto, Escape lo cierra desde el botón o desde dentro, y el foco vuelve al botón. */
export const TecladoEscape = meta.story({
  name: 'Teclado: Escape como botón',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => <BotonCursos />,
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: 'Cursos' });
    await userEvent.tab();
    await expect(boton).toHaveFocus();

    // Cerrado, Escape no hace nada: no lo abre.
    await userEvent.keyboard('{Escape}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');

    // Con el foco en el botón.
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('link', { name: 'Diseño accesible' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('link', { name: 'Diseño accesible' })).toBeNull();
    await expect(boton).toHaveFocus();

    // Con el foco dentro del panel.
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Tipografía' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(boton).toHaveFocus();
    await comprobarAnillo(boton, '::after');
  },
});

/** Safari no da el foco al botón al pulsarlo con el ratón: Escape tiene que cerrar el panel igual. */
export const EscapeConRaton = meta.story({
  name: 'Escape tras abrir con el ratón',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => <BotonCursos />,
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: 'Cursos' });
    // Un clic sin foco, como el de Safari.
    boton.click();
    await waitFor(() => expect(boton).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Escape}');
    await expect(boton).toHaveAttribute('aria-expanded', 'false');
    await expect(boton).toHaveFocus();
  },
});

/** Si algo de dentro del panel ya usa Escape, una pulsación no cierra las dos cosas. */
export const EscapeUsadoDentro = meta.story({
  name: 'Escape usado dentro del panel',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => <BotonCursos alPulsarTecla={(event) => event.key === 'Escape' && event.preventDefault()} />,
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: 'Cursos' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    const enlace = canvas.getByRole('link', { name: 'Diseño accesible' });
    await expect(enlace).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
    await expect(enlace).toHaveFocus();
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

// ── Área táctil (WCAG 2.5.8): todas las variantes, medidas contra el token ──

export const AreaTactil = meta.story({
  name: 'Area tactil',
  args: { type: 'Icon', href: '#carrito', icon: <Carrito />, 'aria-label': 'Carrito' },
  render: () => <Todos />,
  play: async ({ canvas }) => {
    const minimo = medida('--sizes-target-min');
    const elementos = [...canvas.getAllByRole('link'), ...canvas.getAllByRole('button')];
    await expect(elementos).toHaveLength(8);
    for (const elemento of elementos) {
      const caja = elemento.getBoundingClientRect();
      await expect(caja.height).toBeGreaterThanOrEqual(minimo);
      await expect(caja.width).toBeGreaterThanOrEqual(minimo);
    }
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
  render: (args) => (
    <>
      <NavItem {...args} />
      <NavItem href="#guias" style={args.style}>
        Guías prácticas de accesibilidad para equipos
      </NavItem>
    </>
  ),
  play: async ({ canvas }) => {
    for (const enlace of canvas.getAllByRole('link')) {
      const texto = enlace.querySelector<HTMLElement>('.ab-nav-item__text')!;
      // Ocupa varias líneas y ni el enlace ni el texto esconden nada (tampoco con puntos suspensivos).
      await expect(texto.getBoundingClientRect().height).toBeGreaterThan(parseFloat(getComputedStyle(texto).lineHeight));
      for (const parte of [enlace, texto]) {
        await expect(parte.scrollWidth).toBeLessThanOrEqual(parte.clientWidth);
        await expect(parte.scrollHeight).toBeLessThanOrEqual(parte.clientHeight);
      }
    }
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

export const LectorEscape = meta.story({
  name: 'Lector: Escape como botón',
  args: { type: 'Text', href: '#inicio', children: 'Inicio' },
  render: () => <BotonCursos />,
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.paso('Enter', () => userEvent.keyboard('{Enter}'));
    await lector.esperarAnuncio('Cursos, botón, expandido');
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Diseño accesible, enlace');
    await lector.paso('Escape', () => userEvent.keyboard('{Escape}'));
    await lector.esperarAnuncio('Cursos, botón, contraído');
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

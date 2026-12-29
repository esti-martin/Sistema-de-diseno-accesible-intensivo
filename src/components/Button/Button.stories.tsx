import type { MouseEventHandler } from 'react';
import { expect, fn } from 'storybook/test';
import { iniciarLector } from '../../../.storybook/lector/lector';
import preview from '../../../.storybook/preview';
import { comprobarAnillo, medida } from '../../docs/anillo';
import { comprobarContraste } from '../../docs/contraste';
import { cajas, simularHover } from '../../docs/hover';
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

/** Las cuatro variantes juntas, para comprobar lo que todas tienen que cumplir. */
const Variantes = (props: { disabled?: boolean; onClick?: MouseEventHandler<HTMLButtonElement> }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sizes-spacing-24)' }}>
    <Button {...props} type="Primary" icon={<Carrito />}>
      Añadir al carrito
    </Button>
    <Button {...props} type="Secondary" icon={<Carrito />}>
      Guardar para luego
    </Button>
    <Button {...props} type="Ghost" icon={<Carrito />}>
      Vaciar el carrito
    </Button>
    <Button {...props} type="Icon" icon={<Carrito />} aria-label="Ver el carrito" />
  </div>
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
    boton.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** En ninguna variante recibe el foco, ni con el teclado ni al pulsarlo, y pulsarlo no hace nada. */
export const DisabledVariantes = meta.story({
  name: 'Disabled: todas las variantes',
  args: { children: 'Añadir al carrito' },
  render: ({ onClick }) => <Variantes disabled onClick={onClick} />,
  play: async ({ canvas, userEvent, args }) => {
    const botones = canvas.getAllByRole('button');
    await expect(botones).toHaveLength(4);
    for (const boton of botones) {
      await expect(boton).toBeDisabled();
      await userEvent.tab();
      await expect(boton).not.toHaveFocus();
      boton.focus();
      await expect(boton).not.toHaveFocus();
      boton.click();
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

/** `aria-disabled` cuenta como `disabled`: no hay botones deshabilitados que reciban el foco. */
export const AriaDisabled = meta.story({
  name: 'Disabled: con aria-disabled',
  args: { children: 'Suscríbete', 'aria-disabled': 'true' },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Suscríbete' });
    await expect(boton).toBeDisabled();
    await userEvent.tab();
    await expect(boton).not.toHaveFocus();
    boton.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

// ── Hover: ni el tamaño ni las separaciones cambian, tampoco con el foco a la vez ──

export const HoverSinSaltos = meta.story({
  name: 'Hover: sin cambios de tamaño',
  render: () => <Variantes />,
  play: async ({ canvas, userEvent }) => {
    const [primary, ...conLinea] = canvas.getAllByRole('button');
    for (const boton of [primary, ...conLinea]) {
      await userEvent.tab();
      await expect(boton).toHaveFocus();
      await comprobarAnillo(boton, '::after');
      await expect(parseFloat(getComputedStyle(boton, '::after').borderTopLeftRadius)).toBe(
        medida('--sizes-radius-8'),
      );
      const antes = cajas(boton);
      const { backgroundColor: fondo, boxShadow: sombra } = getComputedStyle(boton);

      const quitarHover = simularHover(boton);
      const linea = getComputedStyle(boton, '::before');
      // El Hover se ve de verdad: sin esto, la prueba pasaría aunque no se aplicara.
      if (boton === primary) {
        await expect(getComputedStyle(boton).backgroundColor).not.toBe(fondo);
        await expect(getComputedStyle(boton).boxShadow).not.toBe(sombra);
        await expect(linea.display).toBe('none');
      } else {
        await expect(linea.display).toBe('block');
        await expect(parseFloat(linea.borderBottomWidth)).toBe(
          medida(boton.dataset.type === 'Secondary' ? '--sizes-borders-2' : '--sizes-borders-4'),
        );
      }
      await expect(cajas(boton)).toEqual(antes);
      await comprobarAnillo(boton, '::after');
      quitarHover();
    }
  },
});

// ── Atributo `type` nativo: no envía formularios sin querer ──

export const TipoNativo = meta.story({
  name: 'Tipo nativo',
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--sizes-spacing-24)' }}>
      <Button>Guardar borrador</Button>
      <Button htmlType="submit">Publicar</Button>
      <Button htmlType="reset" type="Ghost">
        Vaciar el formulario
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Guardar borrador' })).toHaveAttribute('type', 'button');
    await expect(canvas.getByRole('button', { name: 'Publicar' })).toHaveAttribute('type', 'submit');
    await expect(canvas.getByRole('button', { name: 'Vaciar el formulario' })).toHaveAttribute('type', 'reset');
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

// ── Área táctil (WCAG 2.5.8): todas las variantes, medidas contra el token ──

export const AreaTactil = meta.story({
  name: 'Área táctil',
  render: () => <Variantes />,
  play: async ({ canvas }) => {
    const minimo = medida('--sizes-target-min');
    for (const boton of canvas.getAllByRole('button')) {
      const caja = boton.getBoundingClientRect();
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
    const boton = canvas.getByRole('button', {
      name: 'Suscríbete al boletín mensual de Autiblog sobre diseño accesible',
    });
    // Cabe en su hueco y ocupa varias líneas.
    await expect(boton.offsetWidth).toBeLessThanOrEqual(boton.parentElement!.clientWidth);
    await expect(boton.scrollWidth).toBeLessThanOrEqual(boton.clientWidth);
    const texto = boton.querySelector('.ab-button__text')!;
    await expect(texto.getBoundingClientRect().height).toBeGreaterThan(
      parseFloat(getComputedStyle(texto).lineHeight),
    );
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

export const LectorDescripcion = meta.story({
  name: 'Lector: descripción',
  render: () => (
    <div>
      <Button aria-describedby="aviso-borrar">Borrar la cuenta</Button>
      <p id="aviso-borrar" className="body-s">
        Esta acción no se puede deshacer
      </p>
    </div>
  ),
  play: async ({ userEvent }) => {
    const lector = await iniciarLector();
    await lector.paso('Tab', () => userEvent.tab());
    await lector.esperarAnuncio('Borrar la cuenta, botón, Esta acción no se puede deshacer');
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
